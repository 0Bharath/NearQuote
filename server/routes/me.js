/* /api/me  –  the logged-in showroom's own data (needs the login token)
 *   GET   /api/me            -> my branch
 *   PATCH /api/me            -> change service distance / Google Maps location
 *   GET   /api/me/quotes     -> my quotes, each with my price rank among showrooms within 10 km
 *   GET   /api/me/leads      -> buyers who contacted me
 *   GET   /api/me/reports    -> price reports against me (with photos, without the buyer's number)
 */
const express = require('express');
const { col } = require('../db');
const { requireShowroom } = require('../auth');
const { Calc, haversineKm } = require('../frontend-code');
const { HttpError, publicBranch, clean, today, text, validLatLng } = require('../util');

const router = express.Router();
router.use(requireShowroom); // every route below needs a login

router.get('/', (req, res) => res.json(publicBranch(req.branch)));

router.patch('/', async (req, res) => {
  const body = req.body || {};
  const set = {}, unset = {};
  if (body.serviceKm !== undefined) {
    const km = Number(body.serviceKm);
    if (![10, 15, 25, 40].includes(km)) throw new HttpError(400, 'Service distance must be 10, 15, 25 or 40 km.');
    set.serviceKm = km;
  }
  if (body.mapsUrl !== undefined) {
    const url = text(body.mapsUrl, 500, 'Google Maps link');
    if (url && !/^https?:\/\//.test(url)) throw new HttpError(400, 'That is not a Google Maps link.');
    if (url) { set.mapsUrl = url; set.mapsExact = !!body.mapsExact; } else { unset.mapsUrl = ''; unset.mapsExact = ''; }
  }
  if (body.lat !== undefined || body.lng !== undefined) {
    const lat = Number(body.lat), lng = Number(body.lng);
    if (!validLatLng(lat, lng)) throw new HttpError(400, 'Those coordinates are not valid.');
    Object.assign(set, { lat, lng, location: { type: 'Point', coordinates: [lng, lat] } });
  }
  const update = {};
  if (Object.keys(set).length) update.$set = set;
  if (Object.keys(unset).length) update.$unset = unset;
  if (!Object.keys(update).length) throw new HttpError(400, 'Nothing to change.');
  const branch = await col('branches').findOneAndUpdate({ id: req.branch.id }, update, { returnDocument: 'after' });
  res.json(publicBranch(branch));
});

router.get('/quotes', async (req, res) => {
  const me = req.branch;
  const mine = await col('quotes').find({ branchId: me.id }).toArray();

  // Rank: compare my final price with live quotes for the same variant from showrooms within 10 km
  const RADIUS_KM = 10;
  const nearby = await col('branches').find({
    type: me.type, brand: me.brand, blocked: { $ne: true },
    location: { $geoWithin: { $centerSphere: [[me.lng, me.lat], RADIUS_KM / 6378.1] } },
  }).project({ id: 1, lat: 1, lng: 1 }).toArray();
  const nearIds = nearby.filter(b => haversineKm(b.lat, b.lng, me.lat, me.lng) <= RADIUS_KM).map(b => b.id);
  const peers = await col('quotes').find({ branchId: { $in: nearIds }, validTo: { $gte: today() } }).toArray();
  const pricesByVariant = new Map();
  for (const p of peers) {
    const key = p.model + '|' + p.variant;
    if (!pricesByVariant.has(key)) pricesByVariant.set(key, []);
    pricesByVariant.get(key).push(Calc.final(p));
  }

  res.json(mine.map(q => {
    const prices = (pricesByVariant.get(q.model + '|' + q.variant) || []).sort((a, b) => a - b);
    const rank = q.validTo >= today() ? { rank: prices.indexOf(Calc.final(q)) + 1, of: prices.length } : null;
    return { ...clean(q), rank };
  }));
});

router.get('/leads', async (req, res) => {
  const leads = await col('leads').find({ branchId: req.branch.id }).sort({ at: -1 }).limit(500).toArray();
  res.json(leads.map(clean));
});

router.get('/reports', async (req, res) => {
  const reports = await col('reports').find({ branchId: req.branch.id }).project({ _id: 0, phone: 0 }).sort({ at: -1 }).toArray();
  res.json(reports);
});

module.exports = router;
