/* Pages for Google (SEO).
 * The main app draws its screens with JavaScript after the page loads, which search engines read poorly.
 * These pages are plain HTML made on the server, one per brand and per model, so Google can read them:
 *   GET /robots.txt                               rules for search engines + where the sitemap is
 *   GET /sitemap.xml                              list of every page below
 *   GET /on-road-price                            all brands
 *   GET /on-road-price/cars/tata                  one brand: its models with price ranges
 *   GET /on-road-price/cars/tata/nexon            one model: variants, lowest showroom quotes, showrooms
 * Settings (.env or Render): SITE_URL = your public address (optional), DEMO_DATA=false once showrooms are real.
 */
const express = require('express');
const { col } = require('../db');
const { CATALOGUE, Calc, inr } = require('../frontend-code');
const { today } = require('../util');

const router = express.Router();
const TYPE_FROM_SLUG = { cars: 'car', bikes: 'bike' };
const TYPE_SLUG = { car: 'cars', bike: 'bikes' };

const slug = s => String(s).toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const baseUrl = req => (process.env.SITE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/+$/, '');
const brandPath = (type, brand) => `/on-road-price/${TYPE_SLUG[type]}/${slug(brand)}`;
const modelPath = (type, brand, model) => `${brandPath(type, brand)}/${slug(model)}`;
const appLink = (type, brand, model) => '/#/?' + new URLSearchParams({ type, brand, model: model || '' });

// The catalogue from js/vehicles.js plus models/variants that showrooms added
async function fullCatalogue() {
  const out = { car: {}, bike: {} };
  for (const type of ['car', 'bike']) {
    for (const [brand, models] of Object.entries(CATALOGUE[type])) {
      out[type][brand] = {};
      for (const [model, list] of Object.entries(models)) out[type][brand][model] = list.map(v => ({ v: v.v, fuel: v.fuel, tx: v.tx, ex: v.ex }));
    }
  }
  for (const a of await col('catalogue').find({}).toArray()) {
    const models = out[a.type] && out[a.type][a.brand];
    if (!models) continue;
    const list = (models[a.model] ||= []);
    if (!list.some(x => x.v.toLowerCase() === a.v.toLowerCase())) list.push({ v: a.v, fuel: a.fuel, tx: a.tx, ex: a.ex });
  }
  return out;
}

// Live quotes that buyers can see (showroom verified and not blocked), with the final price worked out
async function liveQuotes(filter) {
  const hidden = await col('branches').distinct('id', { $or: [{ blocked: true }, { verified: { $ne: true } }] });
  const quotes = await col('quotes').find({ ...filter, validTo: { $gte: today() }, branchId: { $nin: hidden } }).toArray();
  return quotes.map(q => ({ ...q, final: Calc.final(q) }));
}

const range = nums => nums.length ? [Math.min(...nums), Math.max(...nums)] : null;
const rangeText = r => !r ? '–' : r[0] === r[1] ? inr(r[0]) : `${inr(r[0])} – ${inr(r[1])}`;

/* ----- Page frame ----- */
function page(req, { title, description, path, crumbs, body }) {
  const base = baseUrl(req);
  const breadcrumbLd = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: base + c.path })),
  };
  const demo = process.env.DEMO_DATA !== 'false'
    ? '<p class="demo">Demo listings: showroom names are fictional and quote prices are illustrative.</p>' : '';
  return `<!doctype html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(base + path)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(base + path)}">
<meta name="theme-color" content="#0a0a0a">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath d='M16 2c-6 0-11 4.8-11 10.8C5 20.6 16 30 16 30s11-9.4 11-17.2C27 6.8 22 2 16 2z' fill='%23ff6a1a'/%3E%3Ccircle cx='16' cy='13' r='4.5' fill='%2307081a'/%3E%3C/svg%3E">
<script type="application/ld+json">${JSON.stringify(breadcrumbLd).replace(/</g, '\\u003c')}</script>
<style>
  :root { --bg:#0b0b0f; --card:#15151c; --line:#2a2a35; --text:#ececf1; --muted:#9a9aa8; --accent:#ff6a1a; --good:#35d39a; }
  * { box-sizing: border-box; }
  body { margin:0; background:var(--bg); color:var(--text); font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif; }
  a { color:var(--accent); }
  header { display:flex; justify-content:space-between; align-items:center; padding:14px 20px; border-bottom:1px solid var(--line); }
  header .logo { color:var(--text); font-weight:700; font-size:20px; text-decoration:none; }
  header .logo b { color:var(--accent); }
  main { max-width:960px; margin:0 auto; padding:20px; }
  nav.crumbs { font-size:14px; color:var(--muted); }
  nav.crumbs a { color:var(--muted); }
  h1 { font-size:clamp(26px,4vw,36px); line-height:1.2; margin:12px 0; }
  h2 { font-size:22px; margin-top:36px; }
  .lead { color:#cfcfd8; font-size:18px; }
  .btn { display:inline-block; background:var(--accent); color:#111; font-weight:700; padding:12px 20px; border-radius:10px; text-decoration:none; margin:8px 0 4px; }
  .table-wrap { overflow-x:auto; }
  table { width:100%; border-collapse:collapse; background:var(--card); border-radius:12px; overflow:hidden; }
  th, td { padding:10px 12px; text-align:left; border-bottom:1px solid var(--line); white-space:nowrap; }
  th { color:var(--muted); font-weight:600; font-size:14px; }
  td.num { font-variant-numeric:tabular-nums; }
  .best { color:var(--good); font-weight:700; }
  ul.links { columns:3 200px; padding-left:18px; }
  .muted, .demo { color:var(--muted); font-size:14px; }
  .demo { border:1px solid var(--line); border-radius:10px; padding:8px 12px; }
  footer { max-width:960px; margin:40px auto; padding:20px; color:var(--muted); font-size:14px; border-top:1px solid var(--line); }
</style>
</head>
<body>
<header><a class="logo" href="/">Near<b>Quote</b></a><a href="/">Find quotes near you</a></header>
<main>
<nav class="crumbs" aria-label="Breadcrumb">${crumbs.map((c, i) => i === crumbs.length - 1 ? esc(c.name) : `<a href="${esc(c.path)}">${esc(c.name)}</a>`).join(' › ')}</nav>
${body}
${demo}
</main>
<footer>NearQuote compares itemised on-road quotes from car and bike showrooms in Chennai. Ex-showroom prices are approximate; the final price depends on the showroom, variant, colour and offers on the day.</footer>
</body>
</html>`;
}

const HOME = { name: 'NearQuote', path: '/' };
const ALL = { name: 'On-road prices', path: '/on-road-price' };

function notFound(req, res) {
  res.status(404).type('html').send(page(req, {
    title: 'Page not found | NearQuote', description: 'This page does not exist.', path: req.path,
    crumbs: [HOME, ALL], body: '<h1>Page not found</h1><p><a href="/on-road-price">See all brands</a></p>',
  }));
}

/* ----- robots.txt and sitemap.xml ----- */
router.get('/robots.txt', (req, res) => {
  res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${baseUrl(req)}/sitemap.xml\n`);
});

router.get('/sitemap.xml', async (req, res) => {
  const base = baseUrl(req), cat = await fullCatalogue();
  const urls = ['/', '/on-road-price'];
  for (const type of ['car', 'bike']) {
    for (const brand of Object.keys(cat[type])) {
      urls.push(brandPath(type, brand));
      for (const model of Object.keys(cat[type][brand])) urls.push(modelPath(type, brand, model));
    }
  }
  res.type('application/xml').set('Cache-Control', 'public, max-age=3600').send(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + urls.map(u => `  <url><loc>${esc(base + u)}</loc></url>`).join('\n') + '\n</urlset>\n');
});

/* ----- All brands ----- */
router.get('/on-road-price', async (req, res) => {
  const cat = await fullCatalogue();
  const section = type => `
    <h2>${type === 'car' ? 'Cars' : 'Bikes and scooters'}</h2>
    <ul class="links">${Object.keys(cat[type]).sort().map(b =>
      `<li><a href="${brandPath(type, b)}">${esc(b)} ${type === 'car' ? 'cars' : 'two-wheelers'}</a> <span class="muted">(${Object.keys(cat[type][b]).length} models)</span></li>`).join('')}</ul>`;
  res.set('Cache-Control', 'public, max-age=600').send(page(req, {
    title: 'Car and bike on-road prices in Chennai – compare showroom quotes | NearQuote',
    description: 'On-road prices for every car and bike brand in Chennai. Compare itemised quotes from showrooms near you: ex-showroom, RTO, insurance and discounts.',
    path: '/on-road-price', crumbs: [HOME, ALL],
    body: `<h1>Car and bike on-road prices in Chennai</h1>
      <p class="lead">Pick a brand to see each model's price range and the lowest quotes Chennai showrooms have posted on NearQuote.</p>
      <a class="btn" href="/">Find quotes near you</a>
      ${section('car')}${section('bike')}`,
  }));
});

/* ----- One brand ----- */
router.get('/on-road-price/:type/:brand', async (req, res) => {
  const type = TYPE_FROM_SLUG[req.params.type];
  const cat = await fullCatalogue();
  const brand = type && Object.keys(cat[type]).find(b => slug(b) === req.params.brand);
  if (!brand) return notFound(req, res);

  const quotes = await liveQuotes({ type, brand });
  const rows = Object.entries(cat[type][brand]).map(([model, variants]) => {
    const mq = quotes.filter(q => q.model === model);
    return { model, variants, ex: range(variants.map(v => v.ex)), low: mq.length ? Math.min(...mq.map(q => q.final)) : null, showrooms: new Set(mq.map(q => q.branchId)).size };
  });
  const showrooms = new Set(quotes.map(q => q.branchId)).size;
  const kind = type === 'car' ? 'cars' : 'bikes and scooters';
  const path = brandPath(type, brand);
  res.set('Cache-Control', 'public, max-age=600').send(page(req, {
    title: `${brand} ${kind} on-road price in Chennai – compare showroom quotes | NearQuote`,
    description: `${brand} ${kind} prices in Chennai: ${rows.length} models with ex-showroom prices and the lowest on-road quotes from ${showrooms} ${brand} showrooms.`,
    path, crumbs: [HOME, ALL, { name: brand, path }],
    body: `<h1>${esc(brand)} ${kind} on-road price in Chennai</h1>
      <p class="lead">${rows.length} ${esc(brand)} models. ${showrooms ? `${showrooms} ${esc(brand)} showrooms in Chennai have live quotes on NearQuote.` : 'No showroom has posted a quote yet.'} Tap a model for its variants and the showrooms quoting it.</p>
      <a class="btn" href="${esc(appLink(type, brand, ''))}">Compare ${esc(brand)} quotes near you</a>
      <div class="table-wrap"><table>
        <thead><tr><th>Model</th><th>Variants</th><th>Ex-showroom (approx.)</th><th>Lowest on-road quote</th><th>Showrooms quoting</th></tr></thead>
        <tbody>${rows.map(r => `<tr>
          <td><a href="${modelPath(type, brand, r.model)}">${esc(brand)} ${esc(r.model)}</a></td>
          <td>${r.variants.length}</td>
          <td class="num">${rangeText(r.ex)}</td>
          <td class="num">${r.low ? inr(r.low) : '–'}</td>
          <td>${r.showrooms || '–'}</td></tr>`).join('')}</tbody>
      </table></div>`,
  }));
});

/* ----- One model ----- */
router.get('/on-road-price/:type/:brand/:model', async (req, res) => {
  const type = TYPE_FROM_SLUG[req.params.type];
  const cat = await fullCatalogue();
  const brand = type && Object.keys(cat[type]).find(b => slug(b) === req.params.brand);
  const model = brand && Object.keys(cat[type][brand]).find(m => slug(m) === req.params.model);
  if (!model) return notFound(req, res);

  const variants = cat[type][brand][model];
  const quotes = await liveQuotes({ type, brand, model });
  const branches = await col('branches').find({ id: { $in: [...new Set(quotes.map(q => q.branchId))] } }).toArray();
  const branchById = new Map(branches.map(b => [b.id, b]));
  const name = `${brand} ${model}`;
  const ex = range(variants.map(v => v.ex));
  const low = quotes.length ? Math.min(...quotes.map(q => q.final)) : null;

  // cheapest quote per showroom, cheapest first
  const perShowroom = new Map();
  for (const q of quotes) if (!perShowroom.has(q.branchId) || perShowroom.get(q.branchId).final > q.final) perShowroom.set(q.branchId, q);
  const topShowrooms = [...perShowroom.values()].sort((a, b) => a.final - b.final).slice(0, 10);

  const others = Object.keys(cat[type][brand]).filter(m => m !== model);
  const path = modelPath(type, brand, model);
  res.set('Cache-Control', 'public, max-age=600').send(page(req, {
    title: `${name} on-road price in Chennai – compare showroom quotes | NearQuote`,
    description: `${name} on-road price in Chennai${low ? ` from ${inr(low)}` : ''}. Ex-showroom ${rangeText(ex)} across ${variants.length} variants. Compare itemised quotes from ${perShowroom.size || 'local'} showrooms: RTO, insurance and discounts.`,
    path, crumbs: [HOME, ALL, { name: brand, path: brandPath(type, brand) }, { name: model, path }],
    body: `<h1>${esc(name)} on-road price in Chennai</h1>
      <p class="lead">The ${esc(name)} comes in ${variants.length} variant${variants.length > 1 ? 's' : ''} with ex-showroom prices of about ${rangeText(ex)}.
      ${low ? `${perShowroom.size} Chennai showroom${perShowroom.size > 1 ? 's have' : ' has'} posted on-road quotes on NearQuote, the lowest at <b>${inr(low)}</b> after discounts.` : 'No showroom has posted a quote for it yet.'}</p>
      <a class="btn" href="${esc(appLink(type, brand, model))}">Compare ${esc(name)} quotes near you</a>

      <h2>${esc(name)} variants and prices</h2>
      <div class="table-wrap"><table>
        <thead><tr><th>Variant</th><th>Fuel</th><th>Gearbox</th><th>Ex-showroom (approx.)</th><th>Lowest on-road quote</th><th>Showrooms</th></tr></thead>
        <tbody>${variants.map(v => {
          const vq = quotes.filter(q => q.variant === v.v);
          const vlow = vq.length ? Math.min(...vq.map(q => q.final)) : null;
          return `<tr><td>${esc(v.v)}</td><td>${esc(v.fuel)}</td><td>${esc(v.tx)}</td><td class="num">${inr(v.ex)}</td>
            <td class="num ${vlow && vlow === low ? 'best' : ''}">${vlow ? inr(vlow) : '–'}</td><td>${new Set(vq.map(q => q.branchId)).size || '–'}</td></tr>`;
        }).join('')}</tbody>
      </table></div>

      ${topShowrooms.length ? `<h2>Showrooms quoting the ${esc(name)} in Chennai</h2>
      <div class="table-wrap"><table>
        <thead><tr><th>Showroom</th><th>Area</th><th>Variant</th><th>Final price</th></tr></thead>
        <tbody>${topShowrooms.map(q => { const b = branchById.get(q.branchId) || {}; return `<tr>
          <td>${esc(b.dealer)}</td><td>${esc(b.area)}</td><td>${esc(q.variant)}</td><td class="num ${q.final === low ? 'best' : ''}">${inr(q.final)}</td></tr>`; }).join('')}</tbody>
      </table></div>
      <p class="muted">Final price = on-road price minus the discounts every buyer gets. Exchange and corporate offers can lower it further.</p>` : ''}

      <h2>What makes up the ${esc(name)} on-road price?</h2>
      <p>The on-road price is what you pay to drive the ${type === 'car' ? 'car' : 'bike'} home: the <b>ex-showroom price</b>, plus <b>RTO</b> road tax and registration,
      <b>insurance</b>, and any <b>accessories</b>, <b>extended warranty</b>, <b>handling charges</b> or other items${type === 'car' ? ' such as FASTag' : ''} the showroom adds.
      Showrooms then take off <b>discounts</b>, such as a cash discount for everyone, or exchange and corporate offers if you qualify.
      Because each showroom prices these lines differently, the same ${esc(name)} variant can cost noticeably more at one showroom than another.
      NearQuote shows every line of each quote side by side, so you can see where the difference comes from before you visit.</p>

      ${others.length ? `<h2>Other ${esc(brand)} models</h2>
      <ul class="links">${others.map(m => `<li><a href="${modelPath(type, brand, m)}">${esc(brand)} ${esc(m)} on-road price</a></li>`).join('')}</ul>` : ''}`,
  }));
});

module.exports = router;
