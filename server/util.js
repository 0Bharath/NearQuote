/* Small helpers shared by the API routes. */

// Throw one of these to send an error to the browser: throw new HttpError(400, 'Enter a valid mobile number.')
class HttpError extends Error {
  constructor(status, message, extra) { super(message); this.status = status; this.extra = extra; }
}

const MOBILE = /^[6-9]\d{9}$/;           // Indian 10-digit mobile
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;  // 2026-12-31

// Dates as 'YYYY-MM-DD' text, same as the browser (UTC)
const today = () => new Date().toISOString().slice(0, 10);
function addDays(iso, d) { const x = new Date(iso + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + d); return x.toISOString().slice(0, 10); }
function daysBetween(a, b) { return Math.round((new Date(b + 'T00:00:00Z') - new Date(a + 'T00:00:00Z')) / 864e5); }

// MongoDB's geo index needs the point as GeoJSON: [longitude, latitude] (longitude first!)
function withLocation(b) {
  return { ...b, location: { type: 'Point', coordinates: [b.lng, b.lat] } };
}

// What anyone may see about a branch: hide MongoDB's _id, the geo field, GSTIN and dealer code
function publicBranch(b) {
  if (!b) return null;
  const { _id, location, gst, code, ...rest } = b;
  return rest;
}

// Remove MongoDB's internal _id before sending a document to the browser
function clean(doc) {
  if (!doc) return null;
  const { _id, ...rest } = doc;
  return rest;
}

/* ----- Reading values from a request safely ----- */
function text(v, max, field) {
  const s = String(v ?? '').trim();
  if (s.length > max) throw new HttpError(400, `${field} is too long (max ${max} characters).`);
  return s;
}
function money(v, field) {
  const n = Number(v ?? 0);
  if (!Number.isFinite(n) || n < 0 || n > 1e9) throw new HttpError(400, `${field} must be an amount in rupees.`);
  return Math.round(n);
}
function oneOf(v, allowed, field) {
  if (!allowed.includes(v)) throw new HttpError(400, `${field} must be one of: ${allowed.join(', ')}.`);
  return v;
}
function validLatLng(lat, lng) {
  return Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
}

// Check a quote sent by a showroom and keep only the fields we expect
function cleanQuoteInput(input, branch) {
  if (!input || typeof input !== 'object') throw new HttpError(400, 'Send the quote as JSON: { "quote": { ... } }.');
  const lines = input.lines || {};
  const q = {
    type: branch.type,
    brand: branch.brand,
    model: text(input.model, 60, 'Model'),
    variant: text(input.variant, 60, 'Variant'),
    fuel: text(input.fuel, 20, 'Fuel'),
    tx: text(input.tx, 20, 'Gearbox'),
    colour: text(input.colour, 40, 'Colour') || 'Standard',
    stock: text(input.stock, 40, 'Stock') || 'In stock',
    lines: {
      exShowroom: money(lines.exShowroom, 'Ex-showroom price'),
      rto: money(lines.rto, 'RTO'),
      insurance: money(lines.insurance, 'Insurance'),
      insuranceType: text(lines.insuranceType, 60, 'Insurance type'),
      accessories: money(lines.accessories, 'Accessories'),
      warranty: money(lines.warranty, 'Warranty'),
      handling: money(lines.handling, 'Handling'),
      others: (Array.isArray(lines.others) ? lines.others : []).slice(0, 10)
        .map(o => ({ name: text(o.name, 40, 'Charge name'), amount: money(o.amount, 'Charge amount') }))
        .filter(o => o.amount > 0),
    },
    discounts: (Array.isArray(input.discounts) ? input.discounts : []).slice(0, 12)
      .map(d => {
        const out = { name: text(d.name, 40, 'Discount name') || 'Discount', amount: money(d.amount, 'Discount amount'), conditional: !!d.conditional };
        if (out.conditional) out.condition = text(d.condition, 120, 'Discount condition');
        return out;
      })
      .filter(d => d.amount > 0),
    validFrom: String(input.validFrom || ''),
    validTo: String(input.validTo || ''),
  };
  if (!q.model || !q.variant) throw new HttpError(400, 'Choose a model and variant.');
  if (!q.lines.exShowroom || !q.lines.rto || !q.lines.insurance) throw new HttpError(400, 'Ex-showroom, RTO and insurance are required.');
  if (q.lines.others.some(o => !o.name)) throw new HttpError(400, 'Give each extra charge a name.');
  if (!ISO_DATE.test(q.validFrom) || !ISO_DATE.test(q.validTo) || q.validTo < q.validFrom) throw new HttpError(400, 'Check the validity dates.');
  if (daysBetween(q.validFrom, q.validTo) > 31) throw new HttpError(400, 'A quote can be valid for at most 31 days.');
  return q;
}

module.exports = {
  HttpError, MOBILE, ISO_DATE, today, addDays, daysBetween, withLocation, publicBranch, clean,
  text, money, oneOf, validLatLng, cleanQuoteInput,
};
