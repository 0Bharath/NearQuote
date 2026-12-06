/* /api/branches  –  showroom branches (public information)
 *   GET  /api/branches        -> all branches (for the login list)
 *   GET  /api/branches/:id    -> one branch
 *   POST /api/branches        -> register a new branch; logs it in -> 201 { branch, token }
 */
const express = require('express');
const { col, nextId } = require('../db');
const { createSession } = require('../auth');
const { CATALOGUE, AREAS } = require('../frontend-code');
const { HttpError, MOBILE, publicBranch, withLocation, text, oneOf, validLatLng } = require('../util');

const router = express.Router();
const SERVICE_KM = [10, 15, 25, 40];

router.get('/', async (req, res) => {
  const list = await col('branches').find({}).sort({ _id: 1 }).toArray();
  res.json(list.map(publicBranch));
});

router.get('/:id', async (req, res) => {
  const branch = await col('branches').findOne({ id: req.params.id });
  if (!branch) throw new HttpError(404, 'Showroom branch not found.');
  res.json(publicBranch(branch));
});

router.post('/', async (req, res) => {
  const body = req.body || {};
  const type = oneOf(body.type, ['car', 'bike'], 'Vehicle type');
  const brand = oneOf(body.brand, Object.keys(CATALOGUE[type]), 'Brand');
  const area = AREAS.find(a => a.name === body.area);
  if (!area) throw new HttpError(400, 'Choose an area from the list.');
  const phone = String(body.phone || '').replace(/^\+91\s*/, '');
  if (!MOBILE.test(phone)) throw new HttpError(400, 'Enter a valid 10-digit mobile number.');
  const dealer = text(body.dealer, 80, 'Dealer name');
  const address = text(body.address, 200, 'Address');
  const gst = text(body.gst, 15, 'GSTIN');
  const code = text(body.code, 40, 'Dealer code');
  if (!dealer || !address || !gst || !code) throw new HttpError(400, 'Fill in every field.');
  const serviceKm = Number(body.serviceKm);
  if (!SERVICE_KM.includes(serviceKm)) throw new HttpError(400, `Service distance must be one of ${SERVICE_KM.join(', ')} km.`);

  // Use the pin from the Google Maps link if one was given, else the centre of the chosen area
  let lat = Number(body.lat), lng = Number(body.lng);
  if (!validLatLng(lat, lng)) { lat = area.lat; lng = area.lng; }
  const mapsUrl = text(body.mapsUrl, 500, 'Google Maps link');
  if (mapsUrl && !/^https?:\/\//.test(mapsUrl)) throw new HttpError(400, 'That is not a Google Maps link.');

  const branch = {
    id: await nextId('branch', 'B'),
    dealer, brand, type, area: area.name, address, lat, lng,
    phone: '+91 ' + phone, hours: '9:30 AM – 8:00 PM', serviceKm,
    verified: true,          // Production: false until an admin checks the GSTIN and dealer code
    rating: '4.5', gst, code,
    createdAt: new Date().toISOString(),
  };
  if (mapsUrl) { branch.mapsUrl = mapsUrl; branch.mapsExact = !!body.mapsExact; }
  await col('branches').insertOne(withLocation(branch));
  const token = await createSession(branch.id);
  res.status(201).json({ branch: publicBranch(branch), token });
});

module.exports = router;
