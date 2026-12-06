/* /api/reports  –  a buyer reports that the showroom asked a different price
 *   POST /api/reports  { quoteId, asked, phone, note, photo }   photo: "data:image/jpeg;base64,..."
 *   -> 201 { count, blocked, limit }
 * Rules (checked here on the server, so nobody can skip them):
 *   - one report per mobile number per showroom (unique index in MongoDB)
 *   - a showroom with more than REPORT_LIMIT reports is blocked: its quotes are hidden
 * Production: verify the buyer's number by OTP and let an admin review photos before blocking.
 */
const express = require('express');
const { col, nextId } = require('../db');
const { Calc } = require('../frontend-code');
const { HttpError, MOBILE, text, money } = require('../util');

const router = express.Router();
const REPORT_LIMIT = 3;
const MAX_PHOTO_CHARS = 3 * 1024 * 1024; // about 2 MB of image
const PHOTO = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;

router.post('/', async (req, res) => {
  const body = req.body || {};
  const quote = await col('quotes').findOne({ id: String(body.quoteId || '') });
  if (!quote) throw new HttpError(404, 'Quote not found.');
  const asked = money(body.asked, 'Price asked');
  if (!asked) throw new HttpError(400, 'Enter the price the showroom asked.');
  const phone = String(body.phone || '');
  if (!MOBILE.test(phone)) throw new HttpError(400, 'Enter a valid 10-digit mobile number.');
  const photo = String(body.photo || '');
  if (!PHOTO.test(photo) || photo.length > MAX_PHOTO_CHARS) throw new HttpError(400, 'Add a photo of the showroom\'s quotation (JPEG, PNG or WebP, up to 2 MB).');

  const report = {
    id: await nextId('report', 'R'),
    branchId: quote.branchId,
    quoteId: quote.id,
    quoted: Calc.final(quote),   // worked out here, not taken from the browser
    asked,
    phone,
    note: text(body.note, 300, 'Note'),
    photo,
    at: new Date().toISOString(),
  };
  try {
    await col('reports').insertOne(report);
  } catch (err) {
    if (err.code === 11000) throw new HttpError(409, 'You have already reported this showroom. One report per buyer.');
    throw err;
  }

  const count = await col('reports').countDocuments({ branchId: quote.branchId });
  let blocked = false;
  if (count > REPORT_LIMIT) {
    await col('branches').updateOne({ id: quote.branchId, blocked: { $ne: true } }, { $set: { blocked: true, blockedAt: new Date().toISOString() } });
    blocked = true;
  }
  res.status(201).json({ count, blocked, limit: REPORT_LIMIT });
});

module.exports = router;
