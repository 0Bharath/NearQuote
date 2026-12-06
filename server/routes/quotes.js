/* /api/quotes  –  price quotes
 *   GET    /api/quotes/search?type=car&brand=Hyundai&model=Creta&variant=&lat=12.98&lng=80.21&radius=5
 *          -> [{ quote, branch, distanceKm }]  live quotes from showrooms near that point
 *   GET    /api/quotes/:id     -> one quote with its branch
 *   POST   /api/quotes         (logged in) { quote, replace }  -> 201 new quote
 *   PUT    /api/quotes/:id     (logged in) { quote, replace }  -> updated quote
 *   DELETE /api/quotes/:id     (logged in)                     -> 204
 *   POST   /api/quotes/bulk    (logged in) { ids, action: 'extend' | 'cash' | 'stock', amount }
 */
const express = require('express');
const { col, nextId } = require('../db');
const { requireShowroom } = require('../auth');
const { haversineKm } = require('../frontend-code');
const { HttpError, publicBranch, clean, today, addDays, cleanQuoteInput } = require('../util');

const router = express.Router();

/* ----- Buyer search ----- */
router.get('/search', async (req, res) => {
  const { type, brand, model, variant } = req.query;
  const lat = Number(req.query.lat), lng = Number(req.query.lng);
  const radius = Math.min(Number(req.query.radius) || 5, 100);
  if (!type || !brand || !model) throw new HttpError(400, 'type, brand and model are required.');
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) throw new HttpError(400, 'lat and lng are required.');

  // 1. MongoDB finds verified, unblocked branches of this brand within the radius ($geoNear uses the 2dsphere index)
  const branches = await col('branches').aggregate([
    { $geoNear: {
      near: { type: 'Point', coordinates: [lng, lat] },
      distanceField: 'meters',
      maxDistance: radius * 1000 * 1.01, // small margin; the exact distance check is below
      spherical: true,
      query: { type: String(type), brand: String(brand), verified: true, blocked: { $ne: true } },
    } },
  ]).toArray();

  // 2. keep branches within the radius AND within the distance each showroom serves
  const byId = new Map();
  for (const b of branches) {
    const d = haversineKm(lat, lng, b.lat, b.lng);
    if (d <= radius && d <= (b.serviceKm || 25)) byId.set(b.id, { branch: b, d });
  }

  // 3. their live quotes for this model (and variant, if chosen)
  const filter = { branchId: { $in: [...byId.keys()] }, model: String(model), validTo: { $gte: today() } };
  if (variant) filter.variant = String(variant);
  const quotes = await col('quotes').find(filter).toArray();

  res.json(quotes.map(q => {
    const { branch, d } = byId.get(q.branchId);
    const { meters, ...b } = branch;
    return { quote: clean(q), branch: publicBranch(b), distanceKm: d };
  }));
});

router.get('/:id', async (req, res) => {
  const quote = await col('quotes').findOne({ id: req.params.id });
  if (!quote) throw new HttpError(404, 'Quote not found.');
  const branch = await col('branches').findOne({ id: quote.branchId });
  res.json({ quote: clean(quote), branch: publicBranch(branch) });
});

/* ----- Showroom: create, edit, delete ----- */
function assertNotBlocked(branch) {
  if (branch.blocked) throw new HttpError(403, 'Your showroom is blocked, so you cannot publish quotes.');
}

// One quote per variant + colour per branch. With replace=true the older one is deleted, otherwise 409 Conflict.
async function handleClash(branchId, q, ownId, replace) {
  const clash = await col('quotes').findOne({ branchId, model: q.model, variant: q.variant, colour: q.colour, id: { $ne: ownId } });
  if (!clash) return;
  if (!replace) throw new HttpError(409, `You already have quote ${clash.id} for ${q.model} ${q.variant} (${q.colour}).`, { clashId: clash.id });
  await col('quotes').deleteOne({ id: clash.id });
}

router.post('/', requireShowroom, async (req, res) => {
  assertNotBlocked(req.branch);
  const q = cleanQuoteInput(req.body.quote, req.branch);
  await handleClash(req.branch.id, q, '', !!req.body.replace);
  const quote = { id: await nextId('quote', 'Q'), branchId: req.branch.id, ...q, updatedAt: new Date().toISOString() };
  await col('quotes').insertOne(quote);
  res.status(201).json(clean(quote));
});

router.put('/:id', requireShowroom, async (req, res) => {
  assertNotBlocked(req.branch);
  const existing = await col('quotes').findOne({ id: req.params.id, branchId: req.branch.id });
  if (!existing) throw new HttpError(404, 'Quote not found.');
  const q = cleanQuoteInput(req.body.quote, req.branch);
  await handleClash(req.branch.id, q, existing.id, !!req.body.replace);
  const quote = { id: existing.id, branchId: req.branch.id, ...q, updatedAt: new Date().toISOString() };
  await col('quotes').replaceOne({ id: existing.id }, quote);
  res.json(clean(quote));
});

router.delete('/:id', requireShowroom, async (req, res) => {
  const r = await col('quotes').deleteOne({ id: req.params.id, branchId: req.branch.id });
  if (!r.deletedCount) throw new HttpError(404, 'Quote not found.');
  res.status(204).end();
});

/* ----- Showroom: change many quotes at once ----- */
router.post('/bulk', requireShowroom, async (req, res) => {
  assertNotBlocked(req.branch);
  const { ids, action } = req.body || {};
  if (!Array.isArray(ids) || !ids.length || ids.length > 500) throw new HttpError(400, 'Select between 1 and 500 quotes.');
  const amount = Math.round(Number(req.body.amount) || 0);
  if (action === 'cash' && (amount <= 0 || amount > 1e8)) throw new HttpError(400, 'Enter the cash discount amount first.');
  if (!['extend', 'cash', 'stock'].includes(action)) throw new HttpError(400, 'action must be extend, cash or stock.');

  const quotes = await col('quotes').find({ id: { $in: ids.map(String) }, branchId: req.branch.id }).toArray();
  const now = new Date().toISOString(), t = today();
  const ops = quotes.map(q => {
    const set = { updatedAt: now };
    if (action === 'extend') {
      // +15 days from the current end date (or today if expired), never more than 31 days from today
      const base = q.validTo < t ? t : q.validTo;
      set.validTo = [addDays(base, 15), addDays(t, 31)].sort()[0];
    } else if (action === 'cash') {
      const discounts = q.discounts.map(d => ({ ...d }));
      const cash = discounts.find(d => d.name === 'Cash discount');
      if (cash) cash.amount = amount; else discounts.unshift({ name: 'Cash discount', amount, conditional: false });
      set.discounts = discounts;
    } else {
      set.stock = 'In stock';
    }
    return { updateOne: { filter: { id: q.id }, update: { $set: set } } };
  });
  if (ops.length) await col('quotes').bulkWrite(ops);
  res.json({ updated: ops.length });
});

module.exports = router;
