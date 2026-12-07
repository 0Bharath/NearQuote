/* Dynamic quotation-request email template for NearQuote Chennai showrooms.
 *
 * Uses NearQuote's live vehicle catalogue (js/vehicles.js via server/frontend-code.js)
 * so every showroom receives an email tailored to its exact brand, vehicle type
 * (car vs two-wheeler), Chennai area(s), and flagship models.
 */
const { CATALOGUE } = require('../server/frontend-code');

function escHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

/**
 * Pick up to `max` representative models for a brand from NearQuote's catalogue.
 */
function getBrandModels(type, brand, max = 6) {
  const brandMap = CATALOGUE[type] && CATALOGUE[type][brand];
  if (!brandMap) return [];
  return Object.keys(brandMap).slice(0, max);
}

/**
 * Format a list of Chennai areas cleanly:
 *   ['Velachery'] -> 'Velachery'
 *   ['Guindy', 'Velachery'] -> 'Guindy & Velachery'
 *   ['Guindy', 'Velachery', 'Ambattur'] -> 'Guindy, Velachery & Ambattur'
 */
function formatList(items) {
  const clean = [...new Set(items.map(s => String(s || '').trim()).filter(Boolean))];
  if (clean.length === 0) return 'Chennai';
  if (clean.length === 1) return clean[0];
  if (clean.length === 2) return `${clean[0]} & ${clean[1]}`;
  return `${clean.slice(0, -1).join(', ')} & ${clean[clean.length - 1]}`;
}

/**
 * Build a personalized { subject, text, html } email for one showroom (or one
 * consolidated dealer group sharing a single email address).
 *
 * @param {object} target
 * @param {string} target.dealer          Primary dealership name
 * @param {string[]} [target.dealers]     All outlet names if consolidated
 * @param {string} target.brand           e.g. 'Hyundai', 'Royal Enfield'
 * @param {string} target.type            'car' | 'bike'
 * @param {string[]} target.areas         Chennai area(s)
 * @param {string} [target.contactName]   Optional named recipient
 * @param {string} [target.customModels]  Optional comma-separated models override
 * @param {object} sender
 * @param {string} sender.senderName      Your name
 * @param {string} sender.senderRole      e.g. 'Founder, NearQuote'
 * @param {string} sender.senderPhone     Your phone / WhatsApp
 * @param {string} sender.replyTo         Reply-to email
 * @param {string} sender.siteUrl         Public NearQuote URL
 */
function cleanGroupName(dealer, dealers) {
  if (!Array.isArray(dealers) || dealers.length <= 1) return dealer;
  // Strip trailing " - Branch" or " (Location)" when addressing multiple outlets of a group
  const base = String(dealer || '')
    .replace(/\s*[-–—]\s*.*$/, '')
    .replace(/\s*\([^)]*\)\s*$/, '')
    .trim();
  return base.length >= 4 ? base : dealer;
}

function buildQuotationEmail(target, sender) {
  const isCar = target.type === 'car';
  const vehicleNoun = isCar ? 'cars' : 'two-wheelers';
  const vehicleSingular = isCar ? 'car' : 'bike / scooter';
  const areas = Array.isArray(target.areas) ? target.areas : [target.area].filter(Boolean);
  const areaText = formatList(areas);
  const multiBranch = areas.length > 1 || (Array.isArray(target.dealers) && target.dealers.length > 1);
  const displayDealer = cleanGroupName(target.dealer, target.dealers);

  const catalogModels = target.customModels
    ? target.customModels.split(',').map(s => s.trim()).filter(Boolean)
    : getBrandModels(target.type, target.brand, 6);

  const modelsInline = catalogModels.length
    ? catalogModels.join(', ')
    : `${target.brand} ${vehicleNoun}`;

  const siteUrl = (sender.siteUrl || 'https://nearquote.in').replace(/\/+$/, '');
  const portalUrl = `${siteUrl}/#/showroom`;

  const greetingName = target.contactName
    ? target.contactName
    : `${displayDealer} Sales Team`;

  const alreadyHasChennai = /chennai/i.test(areaText);
  const branchPhrase = multiBranch
    ? `your ${target.brand} showrooms in ${areaText}${alreadyHasChennai ? '' : ', Chennai'}`
    : `your ${target.brand} showroom${areaText !== 'Chennai' ? ` in ${areaText}${alreadyHasChennai ? '' : ', Chennai'}` : ' in Chennai'}`;

  const subjectArea = areas.length === 1 && areas[0] && areas[0].toLowerCase() !== 'chennai'
    ? areas[0]
    : 'Chennai';

  const subject = `Request for ${target.brand} On-Road Price Quotations (${subjectArea}) — NearQuote`;

  const insuranceExample = isCar
    ? 'Comprehensive / Zero-Dep'
    : 'Comprehensive 1+5 yr';

  const text = [
    `Dear ${greetingName},`,
    '',
    `Hope you are doing well.`,
    '',
    `I am reaching out from NearQuote (${siteUrl}), a Chennai-based on-road price comparison platform built specifically for local ${vehicleSingular} buyers. Buyers enter their Chennai locality (such as ${areaText}) and compare itemised, genuine on-road quotes from nearby authorised showrooms before calling or booking a showroom visit.`,
    '',
    `We are onboarding authorised ${target.brand} dealerships across Chennai and would love to feature ${branchPhrase} — completely free of listing charges.`,
    '',
    `Could you please share your latest Chennai on-road price sheet / quotations for your popular ${target.brand} models (for example: ${modelsInline}, along with any other models/variants currently available)?`,
    '',
    `To help buyers compare accurately without confusion, an itemised breakup works best:`,
    `  1. Model, Variant, Fuel & Transmission`,
    `  2. Ex-showroom price (Chennai)`,
    `  3. RTO / Road tax & registration charges`,
    `  4. Insurance amount & policy type (e.g., ${insuranceExample})`,
    `  5. Optional items (Accessories pack, Extended warranty, Handling / other charges)`,
    `  6. Current offers & discounts (Cash / festive offers, plus conditional Exchange / Corporate discounts)`,
    `  7. Stock / approximate waiting period & quote validity date`,
    '',
    `Two quick ways to get listed:`,
    `  - Option A (Fastest): Simply reply to this email with your existing PDF / Excel / WhatsApp price list and your branch address, Google Maps link, and sales contact number — our team will upload your quotes for you.`,
    `  - Option B (Self-serve Showroom Portal): Register and update your quotes, discounts, and validity dates anytime at ${portalUrl} (buyers get direct Call, WhatsApp, Directions & Visit Booking leads straight to your showroom, plus you can see how your quote ranks within 10 km).`,
    '',
    `Thank you for your time — we look forward to sending high-intent local ${target.brand} buyers directly to ${displayDealer}.`,
    '',
    `Warm regards,`,
    sender.senderName || 'NearQuote Dealer Onboarding Team',
    sender.senderRole ? sender.senderRole : 'NearQuote — Chennai',
    sender.senderPhone ? `Phone / WhatsApp: ${sender.senderPhone}` : null,
    `Website: ${siteUrl}`,
    sender.replyTo ? `Email: ${sender.replyTo}` : null,
    '',
    `---`,
    `You received this business enquiry because ${displayDealer} is listed publicly as an authorised ${target.brand} dealership in Chennai. If you prefer not to receive quotation requests from NearQuote, reply with "Unsubscribe" and we will remove your email immediately.`,
  ].filter(line => line !== null).join('\n');

  const modelPillsHtml = catalogModels.length
    ? `<p style="margin:12px 0 16px;">${catalogModels.map(m =>
        `<span style="display:inline-block;margin:0 6px 6px 0;padding:4px 10px;border-radius:999px;background:#fff4ec;border:1px solid #ffd5b8;color:#9a3412;font-size:13px;font-weight:600;">${escHtml(m)}</span>`
      ).join('')}</p>`
    : '';

  const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f6f7f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1f2937;line-height:1.6;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f6f7f9;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;background:#ffffff;border:1px solid #e5e7eb;border-radius:10px;overflow:hidden;">
          <tr>
            <td style="padding:20px 28px;background:#111827;border-bottom:3px solid #f97316;">
              <span style="font-size:20px;font-weight:700;color:#ffffff;letter-spacing:-0.02em;">Near<span style="color:#f97316;">Quote</span></span>
              <span style="float:right;font-size:12px;color:#9ca3af;padding-top:4px;">Chennai Showroom Quotes</span>
            </td>
          </tr>
          <tr>
            <td style="padding:26px 28px;font-size:15px;">
              <p style="margin:0 0 14px;">Dear <strong>${escHtml(greetingName)}</strong>,</p>
              <p style="margin:0 0 14px;">Hope you are doing well.</p>
              <p style="margin:0 0 14px;">
                I am reaching out from <a href="${escHtml(siteUrl)}" style="color:#ea580c;text-decoration:none;font-weight:600;">NearQuote</a>,
                a Chennai platform where local ${escHtml(vehicleSingular)} buyers compare itemised, genuine on-road price quotes from nearby authorised showrooms
                (within 5&ndash;40 km of their locality) before calling or booking a showroom visit.
              </p>
              <p style="margin:0 0 14px;">
                We are onboarding authorised <strong>${escHtml(target.brand)}</strong> dealerships across Chennai and would like to feature
                <strong>${escHtml(branchPhrase)}</strong> &mdash; completely free of listing charges.
              </p>
              <p style="margin:0 0 8px;">
                Could you please share your latest Chennai on-road price list / quotations for your popular <strong>${escHtml(target.brand)}</strong> ${escHtml(vehicleNoun)}?
              </p>
              ${modelPillsHtml}
              <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:16px 18px;margin:16px 0;">
                <p style="margin:0 0 8px;font-weight:600;color:#111827;font-size:14px;">Itemised breakup that helps buyers decide faster:</p>
                <ul style="margin:0;padding-left:18px;font-size:14px;color:#374151;">
                  <li>Model, Variant, Fuel &amp; Transmission</li>
                  <li>Ex-showroom price (Chennai)</li>
                  <li>RTO / Road tax &amp; registration</li>
                  <li>Insurance amount &amp; policy type (e.g., ${escHtml(insuranceExample)})</li>
                  <li>Optional items: Accessories, Extended warranty, Handling / other charges</li>
                  <li>Current offers &amp; discounts (Cash / festive + conditional Exchange / Corporate)</li>
                  <li>Stock / approximate waiting period &amp; quote validity date</li>
                </ul>
              </div>
              <p style="margin:16px 0 8px;font-weight:600;color:#111827;">Two quick ways to get listed:</p>
              <p style="margin:0 0 10px;font-size:14px;">
                <strong>Option A (Fastest):</strong> Reply directly to this email with your existing PDF / Excel / price sheet along with your branch address, Google Maps link, and sales phone number &mdash; we will upload your quotes for you.
              </p>
              <p style="margin:0 0 18px;font-size:14px;">
                <strong>Option B (Self-serve Showroom Portal):</strong> Register and manage your quotes, discounts, and buyer leads directly at
                <a href="${escHtml(portalUrl)}" style="color:#ea580c;font-weight:600;">${escHtml(portalUrl)}</a>.
                Buyers connect via direct Call, WhatsApp, Directions &amp; Visit Bookings, and you can view your live price rank within 10 km.
              </p>
              <p style="margin:0 0 18px;">
                Thank you for your time &mdash; we look forward to sending high-intent local ${escHtml(target.brand)} buyers directly to ${escHtml(displayDealer)}.
              </p>
              <p style="margin:0;font-size:14px;">
                Warm regards,<br>
                <strong>${escHtml(sender.senderName || 'NearQuote Dealer Onboarding Team')}</strong><br>
                ${sender.senderRole ? `${escHtml(sender.senderRole)}<br>` : ''}
                ${sender.senderPhone ? `Phone / WhatsApp: ${escHtml(sender.senderPhone)}<br>` : ''}
                <a href="${escHtml(siteUrl)}" style="color:#ea580c;text-decoration:none;">${escHtml(siteUrl)}</a>
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:14px 28px;background:#f9fafb;border-top:1px solid #e5e7eb;font-size:12px;color:#6b7280;">
              You received this business enquiry because ${escHtml(displayDealer)} is publicly listed as an authorised ${escHtml(target.brand)} dealership in Chennai.
              To opt out, simply reply with &ldquo;Unsubscribe&rdquo; and we will remove your address immediately.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { subject, text, html, models: catalogModels, areaText };
}

module.exports = { buildQuotationEmail, getBrandModels, formatList };
