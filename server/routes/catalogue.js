/* /api/catalogue  –  models and variants added by showrooms (the main list is in js/vehicles.js)
 *   GET  /api/catalogue                                          -> [{ type, brand, model, v, fuel, tx, ex, by, at }]
 *   POST /api/catalogue  (logged in) { model, v, fuel, tx, ex }  -> 201 the new variant (for the showroom's own brand)
 * Production: new variants should wait for admin approval before buyers see them.
 */
const express = require('express');
const { col } = require('../db');
const { requireShowroom } = require('../auth');
const { CATALOGUE } = require('../frontend-code');
const { HttpError, text, oneOf } = require('../util');

const router = express.Router();

router.get('/', async (req, res) => {
  const list = await col('catalogue').find({}).project({ _id: 0, vKey: 0 }).sort({ at: 1 }).toArray();
  res.json(list);
});

router.post('/', requireShowroom, async (req, res) => {
  const b = req.branch, body = req.body || {};
  const model = text(body.model, 60, 'Model');
  const v = text(body.v, 60, 'Variant');
  if (!model) throw new HttpError(400, 'Enter the model name.');
  if (!v) throw new HttpError(400, 'Enter the variant name.');
  const fuel = oneOf(body.fuel, ['Petrol', 'Diesel', 'CNG', 'Electric', 'Hybrid'], 'Fuel');
  const tx = oneOf(body.tx, ['Manual', 'Automatic'], 'Gearbox');
  const ex = Math.round(Number(body.ex));
  if (!(ex >= (b.type === 'car' ? 200000 : 30000) && ex <= 50000000)) throw new HttpError(400, 'Enter the ex-showroom price in rupees.');

  const listed = (CATALOGUE[b.type][b.brand] || {})[model] || [];
  if (listed.some(x => x.v.toLowerCase() === v.toLowerCase())) throw new HttpError(409, 'That variant is already listed.');

  const item = { type: b.type, brand: b.brand, model, v, fuel, tx, ex, by: b.id, at: new Date().toISOString() };
  try {
    await col('catalogue').insertOne({ ...item, vKey: v.toLowerCase() });
  } catch (err) {
    if (err.code === 11000) throw new HttpError(409, 'That variant is already listed.');
    throw err;
  }
  res.status(201).json(item);
});

module.exports = router;
