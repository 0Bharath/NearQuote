/* /api/leads  –  a buyer contacts a showroom
 *   POST /api/leads  { quoteId, kind }                          kind: WhatsApp | Call | Directions
 *   POST /api/leads  { quoteId, kind, name, phone, date }       kind: Showroom visit | Test drive | Home test drive
 *   -> 201 { id }
 * The showroom reads its leads with GET /api/me/leads.
 */
const express = require('express');
const { col, nextId } = require('../db');
const { HttpError, MOBILE, ISO_DATE, text, oneOf } = require('../util');

const router = express.Router();
const TAP_KINDS = ['WhatsApp', 'Call', 'Directions'];
const VISIT_KINDS = ['Showroom visit', 'Test drive', 'Home test drive'];

router.post('/', async (req, res) => {
  const body = req.body || {};
  const kind = oneOf(body.kind, [...TAP_KINDS, ...VISIT_KINDS], 'kind');
  const quote = await col('quotes').findOne({ id: String(body.quoteId || '') });
  if (!quote) throw new HttpError(404, 'Quote not found.');

  const lead = {
    id: await nextId('lead', 'L'),
    branchId: quote.branchId,
    quoteId: quote.id,
    vehicle: `${quote.model} ${quote.variant}`,
    kind,
    name: 'NearQuote buyer',
    phone: '',
    at: new Date().toISOString(),
  };
  if (VISIT_KINDS.includes(kind)) {
    lead.name = text(body.name, 60, 'Name');
    lead.phone = String(body.phone || '');
    lead.date = String(body.date || '');
    if (!lead.name) throw new HttpError(400, 'Enter your name.');
    if (!MOBILE.test(lead.phone)) throw new HttpError(400, 'Enter a valid 10-digit mobile number.');
    if (!ISO_DATE.test(lead.date)) throw new HttpError(400, 'Choose a date.');
  }
  await col('leads').insertOne(lead);
  res.status(201).json({ id: lead.id });
});

module.exports = router;
