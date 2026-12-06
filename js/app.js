/* NearQuote prototype – UI and routing */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
const app = $('#app');
const modalRoot = $('#modal-root');
const TODAY = new Date().toISOString().slice(0, 10);
const RADIUS_STEPS = [2, 5, 10, 15, 25, 50];
const CHENNAI = { lat: 13.0827, lng: 80.2707 };

const I = {
  pin: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  phone: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>',
  wa: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.4-1.5-.9-.8-1.5-1.8-1.6-2.1-.2-.3 0-.5.1-.6l.4-.5.3-.5c.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3zM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2z"/></svg>',
  car: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17h14M3 13l2-5a2 2 0 0 1 1.9-1.4h10.2A2 2 0 0 1 19 8l2 5v4h-2"/><path d="M3 13v4h2"/><circle cx="7.5" cy="17" r="2"/><circle cx="16.5" cy="17" r="2"/></svg>',
  bike: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="5.5" cy="16.5" r="3.5"/><circle cx="18.5" cy="16.5" r="3.5"/><path d="M5.5 16.5l4-7h5l4 7M9.5 9.5L8 6H6M14.5 9.5L13 6h3"/></svg>',
  target: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>',
  check: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>',
  clock: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  star: '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3 6.9 7.5.7-5.7 5 1.7 7.4L12 18.3 5.5 22l1.7-7.4-5.7-5 7.5-.7z"/></svg>',
  map: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14"/></svg>',
  nav: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 11l18-8-8 18-2-8-8-2z"/></svg>',
  plus: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  search: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
  compare: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h11M11 3l4 4-4 4M20 17H9M13 13l-4 4 4 4"/></svg>',
  shake: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12l5-5 4 2 3-3 8 8-6 6-4-1-4-3-6-4z"/><path d="M11 9l3 3"/></svg>',
};

/* ---------- Helpers ---------- */
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove('show'), 2600);
}
function ordinal(n) { const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
function addDays(iso, d) { const x = new Date(iso + 'T00:00:00'); x.setDate(x.getDate() + d); return x.toISOString().slice(0, 10); }
function daysBetween(a, b) { return Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 864e5); }
function parseHash() {
  const h = location.hash.slice(1) || '/';
  const [path, qs] = h.split('?');
  return { path, params: new URLSearchParams(qs || '') };
}
function go(path, params) {
  const qs = params ? '?' + new URLSearchParams(params).toString() : '';
  location.hash = path + qs;
}
function nearestArea(lat, lng) {
  let best = AREAS[0], bd = Infinity;
  for (const a of AREAS) { const d = haversineKm(lat, lng, a.lat, a.lng); if (d < bd) { bd = d; best = a; } }
  return best;
}
function resolvePlace(text) {
  const t = String(text || '').trim().toLowerCase();
  if (!t) return null;
  return AREAS.find(a => a.name.toLowerCase() === t || a.pin === t || `${a.name} – ${a.pin}`.toLowerCase() === t)
    || AREAS.find(a => a.name.toLowerCase().startsWith(t))
    || AREAS.find(a => a.name.toLowerCase().includes(t) || t.includes(a.name.toLowerCase()));
}
function waDigits(phone) { return String(phone).replace(/\D/g, ''); }
function isLive(q) { return q.validTo >= TODAY; }

/* ---------- Search state ---------- */
const search = { type: 'car', brand: '', model: '', variant: '', place: '', lat: null, lng: null, r: 5, sort: 'price', map: '0' };
function readSearch(params) {
  for (const k of Object.keys(search)) if (params.has(k)) search[k] = params.get(k);
  search.r = Number(search.r) || 5;
  const toNum = v => (v === null || v === '' || isNaN(Number(v))) ? null : Number(v);
  search.lat = toNum(search.lat);
  search.lng = toNum(search.lng);
}
function searchParams(over = {}) {
  const s = { ...search, ...over };
  return { type: s.type, brand: s.brand, model: s.model, variant: s.variant, place: s.place, lat: s.lat ?? '', lng: s.lng ?? '', r: s.r, sort: s.sort, map: s.map };
}

/* ---------- Router ---------- */
let mapInst = null;
const compareSet = new Set();

// Each screen first loads what it needs from the server (REST API), then draws.
// routeSeq makes sure a slow answer for an old screen never draws over a newer one.
let routeSeq = 0;
async function route() {
  const seq = ++routeSeq;
  const { path, params } = parseHash();
  closeModal();
  if (mapInst) { mapInst.remove(); mapInst = null; }
  const home = path === '/' || path === '';
  document.body.className = home ? 'route-home' : 'route-inner';
  const canvas = $('#race');
  // background plays on every screen: the video, or the canvas animation if the video can't play
  canvas.dataset.active = RaceVideo.failed ? '1' : '0';
  if (RaceVideo.failed) {
    if (!home) RaceScene.setFloor(null); // inner screens: default road position (home measures its own)
    RaceScene.resize(); RaceScene.start();
  } else RaceScene.stop();
  RaceVideo.play();
  document.body.classList.toggle('video-failed', RaceVideo.failed);
  $$('.nav a').forEach(a => a.classList.toggle('active', (home && a.dataset.nav === 'home') || (path.startsWith('/showroom') && a.dataset.nav === 'showroom')));

  window.scrollTo(0, 0);
  const loading = setTimeout(() => { if (seq === routeSeq) app.innerHTML = '<div class="wrap page"><p class="hint">Loading…</p></div>'; }, 250);
  const current = () => seq === routeSeq;
  try {
    if (path === '/results') { readSearch(params); await renderResults(current); }
    else if (path === '/showroom/register') renderRegister();
    else if (path.startsWith('/showroom')) {
      if (!Store.session) { await Store.loadBranches(); if (current()) renderLogin(); }
      else {
        await Store.loadPortal();
        if (current()) path === '/showroom/quote' ? renderQuoteForm(params) : renderPortal(params);
      }
    } else {
      if (home) readSearch(params);
      const stats = await Store.stats();
      if (current()) renderHome(stats);
    }
  } catch (err) {
    if (!current()) return;
    if (err.status === 401) { toast('Please log in again.'); route(); return; } // login expired: show the login screen
    renderError(err);
  } finally {
    clearTimeout(loading);
  }
}

function renderError(err) {
  app.innerHTML = `
  <div class="wrap page"><div class="empty">
    <h3>Something went wrong</h3>
    <p>${esc(err.message)}</p>
    <button class="btn btn-primary" id="retry">Try again</button>
  </div></div>`;
  $('#retry').addEventListener('click', route);
}

/* =========================================================
   HOME
   ========================================================= */
function renderHome(stats) {
  const { liveQuotes, showrooms } = stats;
  app.innerHTML = `
  <section class="hero">
    <div class="wrap hero-grid">
      <div>
        <span class="eyebrow"><span class="dot"></span> Live quotes from ${showrooms} Chennai showrooms</span>
        <h1>Every showroom's best price. <span class="grad">Zero showroom visits.</span></h1>
        <p class="lead">Pick your car or bike, set how far you'll travel, and compare itemised on-road quotes from every showroom nearby, side by side.</p>
        <div class="hero-stats">
          <div><b>${showrooms}</b><span>verified showrooms</span></div>
          <div><b>${liveQuotes.toLocaleString('en-IN')}</b><span>live quotes</span></div>
          <div><b>Free</b><span>for buyers, always</span></div>
        </div>
        <p class="hint" style="margin-top:18px">Your number is shared only when you choose to contact a showroom.</p>
      </div>
      <form class="search-card" id="searchForm" novalidate>
        <div class="step-title"><span class="step-num">1</span> What are you buying?</div>
        <div class="seg" role="tablist" aria-label="Vehicle type">
          <button type="button" data-type="car" class="${search.type === 'car' ? 'on' : ''}">${I.car} Car</button>
          <button type="button" data-type="bike" class="${search.type === 'bike' ? 'on' : ''}">${I.bike} Bike / Scooter</button>
        </div>
        <div class="row-3">
          <label class="field"><span>Brand</span><select class="input" id="fBrand"></select></label>
          <label class="field"><span>Model</span><select class="input" id="fModel"></select></label>
          <label class="field"><span>Variant</span><select class="input" id="fVariant"></select></label>
        </div>

        <div class="step-title"><span class="step-num">2</span> Where are you?</div>
        <div class="loc-row">
          <input class="input" id="fPlace" list="areaList" placeholder="Area or pincode, e.g. Velachery" autocomplete="off" value="${esc(search.place)}">
          <button type="button" class="btn" id="btnGps" title="Use my location">${I.target}<span class="sr-only">Use my location</span></button>
        </div>
        <datalist id="areaList">${AREAS.map(a => `<option value="${a.name}">${a.pin}</option>`).join('')}</datalist>

        <div>
          <div class="radius-head"><div class="step-title"><span class="step-num">3</span> How far will you go?</div><b id="rVal">${search.r} km</b></div>
          <div class="radius-row">
            <div class="chips">${[2, 5, 10, 15, 25].map(r => `<button type="button" class="chip ${search.r === r ? 'on' : ''}" data-r="${r}">${r} km</button>`).join('')}</div>
            <input type="range" id="fRadius" min="1" max="50" step="1" value="${search.r}" aria-label="Search radius in km">
          </div>
        </div>
        <button class="btn btn-primary btn-lg btn-block" type="submit">Find best quotes</button>
      </form>
    </div>
  </section>

  <section class="section section-solid">
    <div class="wrap">
      <h2>How NearQuote works</h2>
      <p class="sub">Showrooms post their real, itemised quotes. You compare them in one place and only talk to the ones worth your time.</p>
      <div class="steps">
        <div class="step-card"><div class="ic">${I.search}</div><h3>1. Choose vehicle and radius</h3><p>Start at 5 km around you. Not enough showrooms? Extend to 10, 15 or 25 km in one tap.</p></div>
        <div class="step-card"><div class="ic">${I.compare}</div><h3>2. Compare itemised quotes</h3><p>Ex-showroom, RTO, insurance, accessories, handling and every discount, row by row. Optional extras can be switched off.</p></div>
        <div class="step-card"><div class="ic">${I.shake}</div><h3>3. Contact only the best</h3><p>WhatsApp, call or book a visit with the quote ID, so the showroom knows exactly which price you saw.</p></div>
      </div>
      <div class="cta-band">
        <div><h3>Run a showroom in Chennai?</h3><p>Post your quotes vehicle by vehicle and get serious buyers from your area.</p></div>
        <a class="btn btn-primary" href="#/showroom">Open showroom portal</a>
      </div>
      <div class="footer" style="margin-top:56px">
        <span><a href="/on-road-price">On-road prices by brand and model</a><br>NearQuote prototype · Demo data: showroom names are fictional, prices are illustrative.<br>
          Background video: <a href="https://commons.wikimedia.org/wiki/File:Drifting.webm" target="_blank" rel="noopener">“Drifting”</a> by High Resolution Database, <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener">CC BY 3.0</a>, trimmed.</span>
        <button class="linklike" id="resetDemo">Reset demo data</button>
      </div>
    </div>
  </section>`;

  const form = $('#searchForm');
  // tell the race animation where the content ends, so the road and cars sit below it
  // Desktop: road below the whole hero. Phone: road in the gap between headline and form.
  const measureFloor = () => {
    const grid = $('.hero-grid');
    if (!grid) return;
    const y = window.scrollY;
    if (window.innerWidth <= 980) {
      const top = grid.firstElementChild.getBoundingClientRect().bottom + y;
      const bottom = $('#searchForm').getBoundingClientRect().top + y + 12;
      RaceScene.setFloor(top, bottom);
    } else {
      RaceScene.setFloor(grid.getBoundingClientRect().bottom + y, null);
    }
  };
  measureFloor();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureFloor);
  window.removeEventListener('resize', renderHome._onResize || (() => {}));
  renderHome._onResize = () => { if (document.body.classList.contains('route-home')) measureFloor(); };
  window.addEventListener('resize', renderHome._onResize);

  const fillSelects = () => {
    const brands = Object.keys(CATALOGUE[search.type]);
    if (!brands.includes(search.brand)) search.brand = '';
    $('#fBrand').innerHTML = `<option value="">Select</option>` + brands.map(b => `<option ${b === search.brand ? 'selected' : ''}>${esc(b)}</option>`).join('');
    const models = search.brand ? Object.keys(CATALOGUE[search.type][search.brand]) : [];
    if (!models.includes(search.model)) search.model = '';
    $('#fModel').innerHTML = `<option value="">Select</option>` + models.map(m => `<option ${m === search.model ? 'selected' : ''}>${esc(m)}</option>`).join('');
    $('#fModel').disabled = !search.brand;
    const variants = search.model ? CATALOGUE[search.type][search.brand][search.model] : [];
    if (!variants.some(v => v.v === search.variant)) search.variant = '';
    $('#fVariant').innerHTML = `<option value="">Any</option>` + variants.map(v => `<option value="${esc(v.v)}" ${v.v === search.variant ? 'selected' : ''}>${esc(v.v)} · ${v.fuel} · ${v.tx}</option>`).join('');
    $('#fVariant').disabled = !search.model;
  };
  fillSelects();

  $$('.seg button', form).forEach(b => b.addEventListener('click', () => {
    search.type = b.dataset.type; search.brand = ''; search.model = ''; search.variant = '';
    $$('.seg button', form).forEach(x => x.classList.toggle('on', x === b));
    fillSelects();
  }));
  $('#fBrand').addEventListener('change', e => { search.brand = e.target.value; search.model = ''; search.variant = ''; fillSelects(); });
  $('#fModel').addEventListener('change', e => { search.model = e.target.value; search.variant = ''; fillSelects(); });
  $('#fVariant').addEventListener('change', e => { search.variant = e.target.value; });
  $('#fPlace').addEventListener('input', () => { search.lat = null; search.lng = null; });

  const setRadius = r => {
    search.r = r;
    $('#rVal').textContent = r + ' km';
    $('#fRadius').value = r;
    $$('.chip[data-r]', form).forEach(c => c.classList.toggle('on', Number(c.dataset.r) === r));
  };
  $$('.chip[data-r]', form).forEach(c => c.addEventListener('click', () => setRadius(Number(c.dataset.r))));
  $('#fRadius').addEventListener('input', e => setRadius(Number(e.target.value)));

  $('#btnGps').addEventListener('click', () => {
    if (!navigator.geolocation) return toast('Location is not available in this browser. Type your area instead.');
    toast('Finding your location…');
    navigator.geolocation.getCurrentPosition(pos => {
      const { latitude, longitude } = pos.coords;
      if (haversineKm(latitude, longitude, CHENNAI.lat, CHENNAI.lng) > 60) {
        toast('You seem to be outside Chennai. This demo covers Chennai only, so pick an area.');
        return;
      }
      search.lat = latitude; search.lng = longitude;
      search.place = 'Near ' + nearestArea(latitude, longitude).name;
      $('#fPlace').value = search.place;
      toast('Location set: ' + search.place);
    }, () => toast('Could not get your location. Type your area or pincode instead.'), { enableHighAccuracy: true, timeout: 8000 });
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!search.brand) return toast('Choose a brand first.');
    if (!search.model) return toast('Choose a model.');
    const placeText = $('#fPlace').value;
    if (search.lat === null || !placeText.startsWith('Near ')) {
      const a = resolvePlace(placeText);
      if (!a) return toast('Enter a Chennai area or pincode, or tap the location button.');
      search.place = a.name; search.lat = a.lat; search.lng = a.lng;
    }
    go('/results', searchParams({ sort: 'price' }));
  });

  // two taps instead of confirm(), which embedded viewers (such as a Claude page) block
  $('#resetDemo').addEventListener('click', e => {
    const btn = e.currentTarget;
    if (btn.dataset.armed) {
      btn.disabled = true;
      Store.reset()
        .then(() => { Store.session = null; location.reload(); })
        .catch(err => { btn.disabled = false; toast(err.message); });
      return;
    }
    btn.dataset.armed = '1';
    btn.textContent = 'Tap again to reset all showrooms, quotes and leads';
    setTimeout(() => { delete btn.dataset.armed; btn.textContent = 'Reset demo data'; }, 4000);
  });
}

/* =========================================================
   RESULTS
   ========================================================= */
// Asks the server (GET /api/quotes/search) for live quotes within `radius` km, then adds prices and sorts
async function findQuotes(s, radius) {
  const found = await Store.searchQuotes(s, radius);
  const out = found.map(({ quote: q, branch: b, distanceKm: d }) =>
    ({ q, b, d, final: Calc.final(q), onRoad: Calc.onRoad(q), save: Calc.sureDiscount(q), maybe: Calc.maybeDiscount(q) }));
  const sorters = {
    price: (a, b) => a.final - b.final || a.d - b.d,
    near: (a, b) => a.d - b.d,
    save: (a, b) => (b.save + b.maybe) - (a.save + a.maybe),
    fresh: (a, b) => b.q.updatedAt.localeCompare(a.q.updatedAt),
  };
  return out.sort(sorters[s.sort] || sorters.price);
}

async function renderResults(current) {
  if (!search.model || search.lat === null) { go('/'); return; }
  const nextR = RADIUS_STEPS.find(x => x > search.r);
  // one request covers both the chosen radius and the next step (for the "Extend to" banner)
  const wider = await findQuotes(search, nextR || search.r);
  if (!current()) return;
  const results = wider.filter(r => r.d <= search.r);
  const nextCount = nextR ? wider.length : 0;
  const minFinal = results.length ? Math.min(...results.map(r => r.final)) : 0;
  const variants = CATALOGUE[search.type][search.brand]?.[search.model] || [];
  const showMap = search.map === '1' && window.L;
  const branchesCount = new Set(results.map(r => r.b.id)).size;

  app.innerHTML = `
  <div class="wrap page">
    <div class="summary-bar">
      <div>
        <h1>${esc(search.brand)} ${esc(search.model)}${search.variant ? ' · ' + esc(search.variant) : ''}</h1>
        <div class="meta">${I.pin} ${esc(search.place)} · within ${search.r} km · ${results.length} quote${results.length === 1 ? '' : 's'} from ${branchesCount} showroom${branchesCount === 1 ? '' : 's'}</div>
      </div>
      <a class="btn" href="#/?${new URLSearchParams(searchParams()).toString()}">Edit search</a>
    </div>

    <div class="filters">
      <div class="filters-row">
        <div class="grp"><span class="label">Variant</span>
          <div class="chips">
            <button class="chip ${!search.variant ? 'on' : ''}" data-variant="">All</button>
            ${variants.map(v => `<button class="chip ${search.variant === v.v ? 'on' : ''}" data-variant="${esc(v.v)}">${esc(v.v)}</button>`).join('')}
          </div>
        </div>
      </div>
      <div class="filters-row">
        <div class="grp"><span class="label">Radius</span>
          <div class="chips">${[2, 5, 10, 15, 25].map(r => `<button class="chip ${search.r === r ? 'on' : ''}" data-r="${r}">${r} km</button>`).join('')}</div>
        </div>
        <div class="grp">
          <label class="field" style="flex-direction:row;align-items:center;gap:8px"><span>Sort</span>
            <select class="input small" id="sortSel" style="width:auto">
              <option value="price" ${search.sort === 'price' ? 'selected' : ''}>Lowest final price</option>
              <option value="near" ${search.sort === 'near' ? 'selected' : ''}>Nearest</option>
              <option value="save" ${search.sort === 'save' ? 'selected' : ''}>Biggest savings</option>
              <option value="fresh" ${search.sort === 'fresh' ? 'selected' : ''}>Recently updated</option>
            </select>
          </label>
          ${window.L ? `<button class="btn btn-sm" id="mapToggle">${I.map} ${showMap ? 'Hide map' : 'Show map'}</button>` : ''}
        </div>
      </div>
    </div>

    ${results.length < 3 && nextR ? `
      <div class="banner">
        <p>Only <b>${branchesCount} showroom${branchesCount === 1 ? '' : 's'}</b> within ${search.r} km. ${nextCount > results.length ? `Extending to ${nextR} km shows <b>${nextCount} quotes</b>.` : `Try a wider radius.`}</p>
        <button class="btn btn-primary btn-sm" data-r="${nextR}">Extend to ${nextR} km</button>
      </div>` : ''}

    <div class="results-layout ${showMap ? 'with-map' : ''}">
      <div class="list" id="list">
        ${results.length ? results.map((r, i) => quoteCard(r, i, minFinal)).join('') : `
          <div class="empty">
            <h3>No quotes within ${search.r} km yet</h3>
            <p>Showrooms near ${esc(search.place)} haven't posted a quote for this ${search.variant ? 'variant' : 'model'}.</p>
            ${nextR ? `<button class="btn btn-primary" data-r="${nextR === 2 ? 5 : nextR}">Extend to ${nextR} km</button>` : ''}
            ${search.variant ? `<button class="btn" data-variant="">Show all variants</button>` : ''}
          </div>`}
      </div>
      ${showMap ? `<div class="map-box"><div id="map"></div></div>` : ''}
    </div>
  </div>
  <div class="compare-bar" id="cmpBar">
    <span id="cmpText"></span>
    <button class="btn btn-sm btn-ghost" id="cmpClear">Clear</button>
    <button class="btn btn-sm btn-primary" id="cmpGo">Compare</button>
  </div>`;

  // events
  $$('[data-variant]').forEach(b => b.addEventListener('click', () => go('/results', searchParams({ variant: b.dataset.variant }))));
  $$('[data-r]').forEach(b => b.addEventListener('click', () => go('/results', searchParams({ r: Number(b.dataset.r) }))));
  $('#sortSel').addEventListener('change', e => go('/results', searchParams({ sort: e.target.value })));
  $('#mapToggle')?.addEventListener('click', () => go('/results', searchParams({ map: showMap ? '0' : '1' })));
  $('#list').addEventListener('click', e => {
    const btn = e.target.closest('[data-open]');
    if (btn) { const r = results.find(x => x.q.id === btn.dataset.open); openQuote(r); }
    const contact = e.target.closest('[data-contact]');
    if (contact) {
      const r = results.find(x => x.q.id === contact.dataset.q);
      logContact(r, contact.dataset.contact);
    }
  });
  $('#list').addEventListener('change', e => {
    if (!e.target.matches('[data-cmp]')) return;
    const id = e.target.dataset.cmp;
    if (e.target.checked) {
      if (compareSet.size >= 4) { e.target.checked = false; return toast('You can compare up to 4 quotes.'); }
      compareSet.add(id);
    } else compareSet.delete(id);
    updateCompareBar();
  });
  $('#cmpClear').addEventListener('click', () => { compareSet.clear(); $$('[data-cmp]').forEach(c => c.checked = false); updateCompareBar(); });
  $('#cmpGo').addEventListener('click', () => openCompare(results.filter(r => compareSet.has(r.q.id))));
  // drop compare selections that are no longer in the list
  for (const id of [...compareSet]) if (!results.some(r => r.q.id === id)) compareSet.delete(id);
  $$('[data-cmp]').forEach(c => c.checked = compareSet.has(c.dataset.cmp));
  updateCompareBar();

  if (showMap) drawMap(results, minFinal);
}

function quoteCard(r, i, minFinal) {
  const { q, b, d } = r;
  const best = r.final === minFinal;
  const expSoon = daysBetween(TODAY, q.validTo) <= 3;
  const waiting = q.stock !== 'In stock';
  return `
  <article class="qcard ${best ? 'best' : ''}" style="animation-delay:${Math.min(i, 8) * 45}ms">
    ${best ? '<span class="rank">Lowest price</span>' : ''}
    <div>
      <h3>${esc(b.dealer)} <span class="verified">${I.check} Verified</span></h3>
      <div class="qmeta">
        <span>${I.pin} ${esc(b.area)} · ${d.toFixed(1)} km</span>
        <span style="color:var(--warn)">${I.star} ${b.rating}</span>
        <span>${I.clock} Updated ${timeAgo(q.updatedAt)}</span>
      </div>
      <div class="tags">
        ${!search.variant ? `<span class="tag">${esc(q.variant)}</span>` : ''}
        <span class="tag">${q.fuel} · ${q.tx}</span>
        <span class="tag ${waiting ? 'warn' : 'good'}">${esc(q.stock)}</span>
        <span class="tag ${expSoon ? 'warn' : ''}">Valid till ${niceDate(q.validTo)}</span>
        ${q.lines.handling ? `<span class="tag warn">Handling ${inr(q.lines.handling)}</span>` : `<span class="tag good">No handling charge</span>`}
      </div>
    </div>
    <div class="price-col">
      <div class="lbl">Final price you pay</div>
      <div class="final">${inr(r.final)}</div>
      ${r.save ? `<div class="onroad">${inr(r.onRoad)}</div><div class="save">You save ${inr(r.save)}</div>` : `<div class="hint">No cash discount</div>`}
      ${r.maybe ? `<div class="maybe">+ up to ${inr(r.maybe)} more with exchange/corporate</div>` : ''}
    </div>
    <div class="qactions">
      <button class="btn btn-sm btn-primary" data-open="${q.id}">See full breakdown</button>
      <a class="btn btn-sm btn-wa" data-contact="WhatsApp" data-q="${q.id}" target="_blank" rel="noopener" href="${waLink(r)}">${I.wa} WhatsApp</a>
      <a class="btn btn-sm" data-contact="Call" data-q="${q.id}" href="tel:${waDigits(b.phone)}">${I.phone} Call</a>
      <a class="btn btn-sm" data-contact="Directions" data-q="${q.id}" target="_blank" rel="noopener" href="${esc(directionsUrl(b))}">${I.nav} Directions</a>
      <span class="spacer"></span>
      <label class="cmp-check"><input type="checkbox" data-cmp="${q.id}"> Compare</label>
    </div>
  </article>`;
}

function waLink(r) {
  const msg = `Hi ${r.b.dealer}, I saw your NearQuote quote ${r.q.id} for ${r.q.brand} ${r.q.model} ${r.q.variant} (final price ${inr(r.final)}, valid till ${niceDate(r.q.validTo)}). Is this price still available?`;
  return `https://wa.me/${waDigits(r.b.phone)}?text=${encodeURIComponent(msg)}`;
}

/* ---------- Google Maps location ---------- */
// Showrooms paste a Google Maps share link (or plain "lat, lng"). Only https Google Maps links are kept.
// Coordinates in a full link also move the showroom's pin, so distances and the map are exact.
function parseMapsInput(text) {
  const t = String(text || '').trim();
  if (!t) return { empty: true };
  const toCoords = (a, b) => {
    const lat = Number(a), lng = Number(b);
    return Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat, lng } : null;
  };
  const checkArea = c => haversineKm(c.lat, c.lng, CHENNAI.lat, CHENNAI.lng) > 60
    ? { error: 'That location is outside Chennai. Check that you copied your showroom\'s location.' } : null;
  const plain = t.match(/^(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)$/);
  if (plain) {
    const c = toCoords(plain[1], plain[2]);
    if (!c) return { error: 'Those coordinates are not valid.' };
    return checkArea(c) || { url: `https://www.google.com/maps?q=${c.lat},${c.lng}`, ...c };
  }
  let u;
  try { u = new URL(t); } catch (e) { return { error: 'Paste the link from Google Maps (Share, then Copy link).' }; }
  const host = u.hostname.toLowerCase();
  const isGoogleMaps = (/^(www\.)?google\.[a-z.]+$/.test(host) && u.pathname.startsWith('/maps'))
    || /^maps\.google\.[a-z.]+$/.test(host) || host === 'maps.app.goo.gl' || (host === 'goo.gl' && u.pathname.startsWith('/maps'));
  if (!/^https?:$/.test(u.protocol) || !isGoogleMaps) return { error: 'That is not a Google Maps link. In Google Maps tap Share, then Copy link.' };
  u.protocol = 'https:';
  let full = u.href;
  try { full = decodeURIComponent(u.href); } catch (e) { /* keep encoded */ }
  // most precise first: the place pin (!3d..!4d..), then a query, then the map view centre (@lat,lng)
  const m = full.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/)
    || full.match(/[?&](?:q|query|destination|daddr|ll)=(-?\d+\.\d+),\s*(-?\d+\.\d+)/)
    || full.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  const c = m && toCoords(m[1], m[2]);
  if (c) return checkArea(c) || { url: u.href, ...c };
  return { url: u.href }; // short share link: coordinates can't be read in the browser, the link itself is used
}

// Where the buyer's Directions button goes: Google Maps navigation to the exact pin,
// or the showroom's own short share link (Google Maps opens the place, buyer taps Directions).
function directionsUrl(b) {
  if (b.mapsUrl && !b.mapsExact) return b.mapsUrl;
  return `https://www.google.com/maps/dir/?api=1&destination=${b.lat.toFixed(6)},${b.lng.toFixed(6)}&travelmode=driving`;
}

// Apply a parsed location to a branch. Returns false (with a toast) when the input is not usable.
function applyMapsInput(b, text) {
  const res = parseMapsInput(text);
  if (res.error) { toast(res.error); return false; }
  if (res.empty) { delete b.mapsUrl; delete b.mapsExact; return true; }
  b.mapsUrl = res.url;
  b.mapsExact = res.lat != null;
  if (b.mapsExact) { b.lat = res.lat; b.lng = res.lng; }
  return true;
}

// The location field used in registration and in the branch profile, with a live check under it
function mapsFieldHtml(value = '') {
  return `
    <div class="field maps-field">
      <span>Google Maps location <em class="opt">optional, recommended</em></span>
      <div class="maps-input">
        <input class="input" name="maps" id="mapsIn" inputmode="url" autocomplete="off" value="${esc(value)}" placeholder="https://maps.app.goo.gl/...  or  13.0418, 80.2341">
        <button type="button" class="btn" id="mapsHere" title="Use this device's location (when you are at the showroom)">${I.target}<span>I'm at the showroom</span></button>
      </div>
      <div class="hint">In Google Maps, find your showroom, tap <b>Share</b> then <b>Copy link</b>, and paste it here. Buyers tap <b>Directions</b> on your quotes to navigate to you.</div>
      <div class="maps-status" id="mapsStatus" aria-live="polite"></div>
    </div>`;
}
function wireMapsField() {
  const input = $('#mapsIn'), status = $('#mapsStatus');
  const show = () => {
    const res = parseMapsInput(input.value);
    status.className = 'maps-status' + (res.error ? ' bad' : res.empty ? '' : ' good');
    if (res.empty) status.innerHTML = '';
    else if (res.error) status.textContent = res.error;
    else if (res.lat != null) status.innerHTML = `${I.check} Pin found at ${res.lat.toFixed(5)}, ${res.lng.toFixed(5)}. <a href="https://www.google.com/maps?q=${res.lat},${res.lng}" target="_blank" rel="noopener">Check it on Google Maps</a>`;
    else status.innerHTML = `${I.check} Link accepted. Buyers will open it to get directions. <a href="${esc(res.url)}" target="_blank" rel="noopener">Test the link</a>`;
  };
  input.addEventListener('input', show);
  $('#mapsHere').addEventListener('click', () => {
    if (!navigator.geolocation) return toast('This browser cannot share its location. Paste the Google Maps link instead.');
    toast('Finding your location...');
    navigator.geolocation.getCurrentPosition(
      p => { input.value = `${p.coords.latitude.toFixed(6)}, ${p.coords.longitude.toFixed(6)}`; show(); },
      () => toast('Location permission was refused. Paste the Google Maps link instead.'),
      { enableHighAccuracy: true, timeout: 10000 });
  });
  show();
}

/* ---------- Price reports ---------- */
// A buyer whose quoted price was refused at the showroom reports it with a photo of the showroom's own quotation.
// One report per mobile number per showroom. A showroom with more than REPORT_LIMIT reports is blocked:
// its quotes are hidden from buyers. The server (POST /api/reports) checks both rules.
// (Production: verify the buyer by OTP and let an admin review before blocking.)
const REPORT_LIMIT = 3;
// Shrink a photo to at most 1000 px and JPEG, so the upload stays small
function compressImage(file) {
  return new Promise((resolve, reject) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, 1000 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.72));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('not an image')); };
    img.src = url;
  });
}

// The buyer tapped WhatsApp / Call / Directions: tell the showroom (the tap itself goes ahead either way)
function logContact(r, kind) {
  Store.addLead({ quoteId: r.q.id, kind }).catch(() => {});
}

function updateCompareBar() {
  const bar = $('#cmpBar');
  if (!bar) return;
  bar.classList.toggle('show', compareSet.size > 0);
  $('#cmpText').innerHTML = `<b>${compareSet.size}</b> selected`;
  $('#cmpGo').disabled = compareSet.size < 2;
  $('#cmpGo').textContent = compareSet.size < 2 ? 'Pick 2 or more' : `Compare ${compareSet.size}`;
}

function drawMap(results, minFinal) {
  mapInst = L.map('map', { zoomControl: true, attributionControl: true }).setView([search.lat, search.lng], 12);
  // OpenStreetMap tiles (darkened with CSS). For production, use a paid tile provider.
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(mapInst);
  const circle = L.circle([search.lat, search.lng], { radius: search.r * 1000, color: '#ffb15c', weight: 1.5, fillColor: '#ff6a1a', fillOpacity: 0.07 }).addTo(mapInst);
  L.marker([search.lat, search.lng], { icon: L.divIcon({ className: '', html: '<div class="you-pin"></div>', iconSize: [16, 16], iconAnchor: [8, 8] }) }).addTo(mapInst).bindTooltip('You');
  // one pin per branch: its cheapest quote
  const byBranch = new Map();
  for (const r of results) if (!byBranch.has(r.b.id) || byBranch.get(r.b.id).final > r.final) byBranch.set(r.b.id, r);
  for (const r of byBranch.values()) {
    const m = L.marker([r.b.lat, r.b.lng], { icon: L.divIcon({ className: '', html: `<span class="pin ${r.final === minFinal ? 'best' : ''}">${lakh(r.final)}</span>`, iconSize: [0, 0] }) }).addTo(mapInst);
    m.on('click', () => openQuote(r));
  }
  const fit = () => { if (!mapInst) return; mapInst.invalidateSize(); mapInst.fitBounds(circle.getBounds(), { padding: [24, 24] }); };
  fit();
  setTimeout(fit, 80);
}

/* ---------- Quote detail modal ---------- */
function openModal(html, wide = false) {
  modalRoot.innerHTML = `<div class="modal-back" id="mback"><div class="modal ${wide ? 'wide' : ''}" role="dialog" aria-modal="true">${html}</div></div>`;
  $('#mback').addEventListener('click', e => { if (e.target.id === 'mback' || e.target.closest('[data-close]')) closeModal(); });
  document.body.style.overflow = 'hidden';
  setTimeout(() => $('.modal [data-close]')?.focus(), 30);
}
function closeModal() { modalRoot.innerHTML = ''; document.body.style.overflow = ''; }
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

function breakdownRows(q, opts) {
  const l = q.lines;
  const row = (label, val, cls = '') => `<tr class="${cls}"><td>${label}</td><td>${inr(val)}</td></tr>`;
  const optRow = (key, label, val) => val ? `<tr class="${opts[key] ? '' : 'off'}"><td>${label}<span class="opt">Optional</span>
      <label class="switch"><input type="checkbox" data-opt="${key}" ${opts[key] ? 'checked' : ''} aria-label="Include ${label}"><i></i></label></td><td>${inr(val)}</td></tr>` : '';
  const onRoad = Calc.onRoad(q, opts);
  const sure = q.discounts.filter(d => !d.conditional);
  return `
    ${row('Ex-showroom price', l.exShowroom)}
    ${row('RTO / road tax + registration', l.rto)}
    ${row(`Insurance <div class="hint">${esc(l.insuranceType)}</div>`, l.insurance)}
    ${optRow('accessories', 'Accessories', l.accessories)}
    ${optRow('warranty', 'Extended warranty', l.warranty)}
    ${l.handling ? row('Handling / logistics <div class="warn-text">Ask the showroom to justify or waive this</div>', l.handling) : ''}
    ${(l.others || []).map(o => row(esc(o.name), o.amount)).join('')}
    ${row('On-road price', onRoad, 'total')}
    ${sure.map(d => `<tr class="disc"><td>${esc(d.name)}</td><td>− ${inr(d.amount)}</td></tr>`).join('')}
    <tr class="final"><td>Final price you pay</td><td>${inr(onRoad - Calc.sureDiscount(q))}</td></tr>`;
}

function openQuote(r) {
  const { q, b, d } = r;
  const opts = { accessories: true, warranty: true };
  const cond = q.discounts.filter(x => x.conditional);
  openModal(`
    <div class="modal-head">
      <div>
        <h2>${esc(b.dealer)} <span class="verified">${I.check} Verified</span></h2>
        <div class="meta">${esc(b.address)} · ${d.toFixed(1)} km away · ${b.hours}</div>
      </div>
      <button class="x" data-close aria-label="Close">×</button>
    </div>
    <div class="modal-body">
      <div>
        <div class="label">Quote ${q.id}</div>
        <h3 style="font-size:19px;margin-top:4px">${esc(q.brand)} ${esc(q.model)} ${esc(q.variant)}</h3>
        <div class="tags"><span class="tag">${q.fuel} · ${q.tx}</span><span class="tag">${esc(q.colour)} colour</span>
          <span class="tag ${q.stock === 'In stock' ? 'good' : 'warn'}">${esc(q.stock)}</span>
          <span class="tag">Valid ${niceDate(q.validFrom)} – ${niceDate(q.validTo)}</span><span class="tag">Updated ${timeAgo(q.updatedAt)}</span></div>
      </div>
      <table class="breakdown"><tbody id="bdBody">${breakdownRows(q, opts)}</tbody></table>
      ${cond.length ? `<div class="note"><b style="color:var(--accent-2)">You may save more:</b><br>${cond.map(c => `${esc(c.name)}: <b>${inr(c.amount)}</b> <span class="hint">(${esc(c.condition || 'conditions apply')})</span>`).join('<br>')}</div>` : ''}
      <div class="actions-row" id="actRow">
        <a class="btn btn-wa" data-act="WhatsApp" target="_blank" rel="noopener" href="${waLink(r)}">${I.wa} WhatsApp</a>
        <a class="btn" data-act="Call" href="tel:${waDigits(b.phone)}">${I.phone} Call</a>
        <a class="btn" data-act="Directions" target="_blank" rel="noopener" href="${esc(directionsUrl(b))}">${I.nav} Directions</a>
        <button class="btn btn-primary" id="visitBtn">Book visit / test drive</button>
      </div>
      <div id="visitForm"></div>
      <div class="note">Prices as given by the showroom. Confirm the final amount in writing before you pay. Insurance can also be compared and bought outside the showroom.</div>
      <div style="text-align:center"><button class="linklike" id="reportBtn">Showroom asked a different price? Report it with a photo</button></div>
      <div id="reportForm"></div>
    </div>`);

  $('#bdBody').addEventListener('change', e => {
    if (!e.target.dataset.opt) return;
    opts[e.target.dataset.opt] = e.target.checked;
    $('#bdBody').innerHTML = breakdownRows(q, opts);
  });
  $$('[data-act]').forEach(a => a.addEventListener('click', () => logContact(r, a.dataset.act)));
  $('#visitBtn').addEventListener('click', () => {
    $('#visitForm').innerHTML = `
      <form class="card" id="vf" style="display:flex;flex-direction:column;gap:12px">
        <div class="row-2">
          <label class="field"><span>Your name</span><input class="input" name="name" required autocomplete="name"></label>
          <label class="field"><span>Mobile number</span><input class="input" name="phone" required inputmode="numeric" pattern="[6-9][0-9]{9}" maxlength="10" placeholder="10-digit mobile" autocomplete="tel"></label>
        </div>
        <div class="row-2">
          <label class="field"><span>Preferred date</span><input class="input" type="date" name="date" min="${TODAY}" value="${addDays(TODAY, 1)}" required></label>
          <label class="field"><span>Purpose</span><select class="input" name="kind"><option>Showroom visit</option><option>Test drive</option><option>Home test drive</option></select></label>
        </div>
        <label class="mini-check" style="white-space:normal"><input type="checkbox" name="consent" required> I agree to share my name and number with ${esc(b.dealer)} for this request only.</label>
        <button class="btn btn-primary" type="submit">Send request</button>
      </form>`;
    $('#vf').addEventListener('submit', async e => {
      e.preventDefault();
      const f = new FormData(e.target);
      if (!/^[6-9]\d{9}$/.test(f.get('phone'))) return toast('Enter a valid 10-digit mobile number.');
      const btn = e.target.querySelector('button[type=submit]');
      btn.disabled = true;
      try {
        await Store.addLead({ quoteId: q.id, name: f.get('name'), phone: f.get('phone'), kind: f.get('kind'), date: f.get('date') });
      } catch (err) { btn.disabled = false; return toast(err.message); }
      $('#visitForm').innerHTML = `<div class="note" style="border-color:rgba(53,211,154,.4)"><b style="color:var(--good)">Request sent.</b> ${esc(b.dealer)} will contact you to confirm ${niceDate(f.get('date'))}. Quote ${q.id} is attached to your request.</div>`;
    });
    $('#vf input[name=name]').focus();
  });
  $('#reportBtn').addEventListener('click', () => {
    $('#reportForm').innerHTML = `
      <form class="card report-form" id="rf">
        <h3 style="font-size:17px">Report a price mismatch</h3>
        <p class="hint" style="margin:0">Quote ${q.id} says <b>${inr(r.final)}</b>. Tell us what ${esc(b.dealer)} actually asked, with a photo of their quotation.</p>
        <div class="row-2">
          <label class="field"><span>Price the showroom asked (₹)</span><input class="input" name="asked" inputmode="numeric" required placeholder="e.g. ${r.final + 25000}"></label>
          <label class="field"><span>Your mobile number</span><input class="input" name="phone" inputmode="numeric" maxlength="10" required placeholder="10-digit mobile"></label>
        </div>
        <label class="field"><span>Photo of the showroom's quotation</span>
          <input class="input" type="file" name="photo" accept="image/*" capture="environment" required></label>
        <img id="rfPreview" class="rf-preview" alt="Quotation photo preview" hidden>
        <label class="field"><span>What happened (optional)</span><textarea class="input" name="note" rows="2" maxlength="300" placeholder="e.g. They added ₹20,000 accessories that were not in the quote"></textarea></label>
        <label class="mini-check" style="white-space:normal"><input type="checkbox" name="consent" required> This report is true. ${esc(b.dealer)} will see it with the photo (not my number).</label>
        <button class="btn btn-primary" type="submit">Send report</button>
      </form>`;
    const rf = $('#rf');
    rf.photo.addEventListener('change', async () => {
      const f = rf.photo.files[0];
      if (!f) return;
      try { const src = await compressImage(f); $('#rfPreview').src = src; $('#rfPreview').hidden = false; rf.dataset.photo = src; }
      catch (err) { rf.photo.value = ''; toast('That file is not a photo. Choose a picture of the quotation.'); }
    });
    rf.addEventListener('submit', async e => {
      e.preventDefault();
      const asked = Number(String(rf.asked.value).replace(/\D/g, ''));
      const phone = rf.phone.value.trim();
      if (!asked) return toast('Enter the price the showroom asked.');
      if (!/^[6-9]\d{9}$/.test(phone)) return toast('Enter a valid 10-digit mobile number.');
      if (!rf.dataset.photo) return toast('Add a photo of the showroom\'s quotation.');
      if (!rf.consent.checked) return toast('Please confirm the report is true.');
      const btn = rf.querySelector('button[type=submit]');
      btn.disabled = true;
      let res;
      try {
        res = await Store.addReport({ quoteId: q.id, asked, phone, note: rf.note.value.trim(), photo: rf.dataset.photo });
      } catch (err) { btn.disabled = false; return toast(err.message); }
      const n = res.count;
      if (res.blocked) b.blocked = true;
      $('#reportForm').innerHTML = `<div class="note" style="border-color:rgba(53,211,154,.4)"><b style="color:var(--good)">Report received.</b> Thank you. ${b.blocked
        ? `${esc(b.dealer)} has now been reported by more than ${REPORT_LIMIT} buyers and is hidden from NearQuote.`
        : `${esc(b.dealer)} now has ${n} report${n > 1 ? 's' : ''}. Showrooms with more than ${REPORT_LIMIT} reports are removed from NearQuote.`}</div>`;
    });
    rf.asked.focus();
  });
}

function openCompare(rows) {
  if (rows.length < 2) return;
  const lines = [
    ['Distance', r => r.d, v => v.toFixed(1) + ' km'],
    ['Ex-showroom', r => r.q.lines.exShowroom],
    ['RTO + registration', r => r.q.lines.rto],
    ['Insurance', r => r.q.lines.insurance],
    ['Accessories (optional)', r => r.q.lines.accessories],
    ['Extended warranty (optional)', r => r.q.lines.warranty],
    ['Handling / logistics', r => r.q.lines.handling],
    ['Other charges', r => (r.q.lines.others || []).reduce((s, o) => s + o.amount, 0)],
    ['On-road price', r => r.onRoad],
    ['Sure discounts', r => (r.save ? -r.save : 0)],
    ['Final price', r => r.final, null, 'final'],
    ['Extra with exchange/corporate', r => (r.maybe ? -r.maybe : 0)],
  ];
  const head = rows.map(r => `<th>${esc(r.b.dealer)}<small>${esc(r.b.area)} · ${esc(r.q.variant)}</small></th>`).join('');
  const body = lines.map(([label, get, fmt, cls]) => {
    const vals = rows.map(get);
    const min = Math.min(...vals);
    const allSame = vals.every(v => v === vals[0]);
    return `<tr class="${cls || ''}"><td>${label}</td>${vals.map(v => `<td class="${!allSame && v === min ? 'min' : ''}">${fmt ? fmt(v) : (v < 0 ? '− ' + inr(-v) : inr(v))}</td>`).join('')}</tr>`;
  }).join('') + `<tr><td>Valid till</td>${rows.map(r => `<td>${niceDate(r.q.validTo)}</td>`).join('')}</tr>
    <tr><td>Stock</td>${rows.map(r => `<td>${esc(r.q.stock)}</td>`).join('')}</tr>
    <tr><td></td>${rows.map(r => `<td><button class="btn btn-sm btn-primary" data-pick="${r.q.id}">Choose</button></td>`).join('')}</tr>`;
  openModal(`
    <div class="modal-head"><div><h2>Compare ${rows.length} quotes</h2><div class="meta">Green marks the lowest value in each row.</div></div><button class="x" data-close aria-label="Close">×</button></div>
    <div class="modal-body"><div class="cmp-table-wrap"><table class="cmp-table"><thead><tr><th></th>${head}</tr></thead><tbody>${body}</tbody></table></div></div>`, true);
  $$('[data-pick]').forEach(b => b.addEventListener('click', () => openQuote(rows.find(r => r.q.id === b.dataset.pick))));
}

/* =========================================================
   SHOWROOM PORTAL
   ========================================================= */
function currentBranch() { return Store.session ? Store.me : null; } // loaded by route() via GET /api/me

function renderLogin() {
  const groups = {};
  for (const b of Store.branches) {
    const key = `${b.type === 'car' ? 'Cars' : 'Bikes'} · ${b.brand}`;
    (groups[key] = groups[key] || []).push(b);
  }
  app.innerHTML = `
  <div class="wrap page">
    <div class="login-wrap">
      <div class="card login-card">
        <div><h1 style="font-size:26px">Showroom login</h1><p class="hint" style="margin:6px 0 0">Post vehicle-wise quotes and see buyers from your area.</p></div>
        <label class="field"><span>Your branch (demo)</span>
          <select class="input" id="lBranch">${Object.keys(groups).sort().map(g => `<optgroup label="${esc(g)}">${groups[g].map(b => `<option value="${b.id}">${esc(b.dealer)} – ${esc(b.area)}</option>`).join('')}</optgroup>`).join('')}</select>
        </label>
        <label class="field"><span>Registered mobile</span><input class="input" id="lPhone" readonly></label>
        <div id="otpBox" style="display:none" class="field"><span>OTP</span><input class="input" id="lOtp" inputmode="numeric" maxlength="4" placeholder="4-digit OTP"><span class="hint" id="otpHint"></span></div>
        <button class="btn btn-primary btn-lg" id="lBtn">Send OTP</button>
        <div class="divider">or</div>
        <a class="btn" href="#/showroom/register">Register a new showroom branch</a>
      </div>
    </div>
  </div>`;
  const setPhone = () => { const b = Store.branch($('#lBranch').value); $('#lPhone').value = b ? b.phone.replace(/(\d{2})\d{6}(\d{2})$/, '$1••••••$2') : ''; };
  setPhone();
  $('#lBranch').addEventListener('change', setPhone);
  let sent = false;
  $('#lBtn').addEventListener('click', async () => {
    const btn = $('#lBtn');
    btn.disabled = true;
    try {
      if (!sent) {
        const r = await Store.requestOtp($('#lBranch').value);   // POST /api/auth/otp
        sent = true; $('#otpBox').style.display = ''; btn.textContent = 'Verify and log in'; $('#lOtp').focus();
        $('#otpHint').textContent = r.hint; toast(r.hint);
        return;
      }
      await Store.login($('#lBranch').value, $('#lOtp').value); // POST /api/auth/login
      toast('Welcome back!');
      route();
    } catch (err) { toast(err.message); }
    finally { btn.disabled = false; }
  });
}

function renderRegister() {
  app.innerHTML = `
  <div class="wrap page">
    <div class="login-wrap" style="max-width:640px">
      <form class="card login-card" id="regForm">
        <div><h1 style="font-size:26px">Register your showroom branch</h1><p class="hint" style="margin:6px 0 0">Each branch registers separately, so buyers see the right distance.</p></div>
        <label class="field"><span>Dealer / showroom name</span><input class="input" name="dealer" required></label>
        <div class="row-2">
          <label class="field"><span>Vehicle type</span><select class="input" name="type" id="rType"><option value="car">Cars</option><option value="bike">Bikes / scooters</option></select></label>
          <label class="field"><span>Brand</span><select class="input" name="brand" id="rBrand"></select></label>
        </div>
        <div class="row-2">
          <label class="field"><span>Area</span><select class="input" name="area">${AREAS.map(a => `<option>${a.name}</option>`).join('')}</select></label>
          <label class="field"><span>Showroom mobile</span><input class="input" name="phone" required inputmode="numeric" pattern="[6-9][0-9]{9}" maxlength="10"></label>
        </div>
        <label class="field"><span>Full address</span><input class="input" name="address" required></label>
        ${mapsFieldHtml()}
        <div class="row-2">
          <label class="field"><span>GSTIN</span><input class="input" name="gst" required maxlength="15" placeholder="33XXXXX0000X1Z5"></label>
          <label class="field"><span>OEM dealer code</span><input class="input" name="code" required></label>
        </div>
        <label class="field"><span>Show my quotes to buyers within</span><select class="input" name="service"><option value="10">10 km</option><option value="15">15 km</option><option value="25" selected>25 km</option><option value="40">40 km</option></select></label>
        <div class="note">In the live product our team verifies your GSTIN and dealer code before your quotes go live. In this demo the branch is approved straight away.</div>
        <button class="btn btn-primary btn-lg" type="submit">Register branch</button>
        <a class="btn btn-ghost" href="#/showroom">Back to login</a>
      </form>
    </div>
  </div>`;
  const fillBrands = () => { $('#rBrand').innerHTML = Object.keys(CATALOGUE[$('#rType').value]).map(b => `<option>${esc(b)}</option>`).join(''); };
  fillBrands();
  $('#rType').addEventListener('change', fillBrands);
  wireMapsField();
  $('#regForm').addEventListener('submit', async e => {
    e.preventDefault();
    const f = new FormData(e.target);
    if (!/^[6-9]\d{9}$/.test(f.get('phone'))) return toast('Enter a valid 10-digit mobile number.');
    const area = AREAS.find(a => a.name === f.get('area'));
    const b = {
      dealer: f.get('dealer').trim(), brand: f.get('brand'), type: f.get('type'), area: area.name,
      address: f.get('address').trim(), lat: area.lat + (Math.random() - 0.5) * 0.01, lng: area.lng + (Math.random() - 0.5) * 0.01,
      phone: f.get('phone'), serviceKm: Number(f.get('service')), gst: f.get('gst'), code: f.get('code'),
    };
    if (!applyMapsInput(b, f.get('maps'))) return;
    const btn = e.target.querySelector('button[type=submit]');
    btn.disabled = true;
    try { await Store.register(b); }                            // POST /api/branches
    catch (err) { btn.disabled = false; return toast(err.message); }
    toast('Branch registered. Add your first quote!');
    go('/showroom/quote');
  });
}

function renderPortal(params) {
  const b = currentBranch();
  if (!b) return renderLogin();
  const tab = params.get('tab') || 'quotes';
  // all loaded from the server by route(): GET /api/me/quotes, /api/me/leads, /api/me/reports
  const mine = Store.myQuotes.slice().sort((a, c) => (a.model + a.variant).localeCompare(c.model + c.variant));
  const live = mine.filter(isLive);
  const expiring = live.filter(q => daysBetween(TODAY, q.validTo) <= 3);
  const leads = Store.leads;
  const reportCount = Store.reports.length;
  const firsts = live.filter(q => q.rank && q.rank.rank === 1).length;

  app.innerHTML = `
  <div class="wrap page">
    <div class="portal-head">
      <div>
        <div class="label">${b.type === 'car' ? 'Car' : 'Two-wheeler'} showroom · ${esc(b.brand)}</div>
        <h1>${esc(b.dealer)}</h1>
        <div class="meta">${I.pin} ${esc(b.area)} · Quotes shown to buyers within ${b.serviceKm} km</div>
      </div>
      <div class="grp" style="display:flex;gap:10px">
        ${b.blocked ? '' : `<a class="btn btn-primary" href="#/showroom/quote">${I.plus} Add quote</a>
        <a class="btn" href="#/showroom/quote?newModel=1">${I.plus} Add new model</a>`}
        <button class="btn" id="logout">Log out</button>
      </div>
    </div>
    <div class="kpis">
      <div class="kpi"><b>${live.length}</b><span>live quotes</span></div>
      <div class="kpi ${expiring.length ? 'alert' : ''}"><b>${expiring.length}</b><span>expire in 3 days</span></div>
      <div class="kpi"><b>${leads.length}</b><span>buyer leads</span></div>
      <div class="kpi"><b>${firsts}</b><span>quotes ranked lowest within 10 km</span></div>
      <div class="kpi ${reportCount ? 'alert' : ''}"><b>${reportCount} / ${REPORT_LIMIT}</b><span>buyer price reports</span></div>
    </div>
    ${b.blocked ? `<div class="note blocked-note"><b>Your showroom is blocked.</b> More than ${REPORT_LIMIT} buyers reported that your showroom asked a different price from your NearQuote quote. Your quotes are hidden from buyers. See the Reports tab, then contact NearQuote support to appeal.</div>` : ''}
    ${!b.mapsUrl && !b.blocked && tab !== 'profile' ? `<div class="note maps-nudge">${I.nav}<div><b>Add your Google Maps location</b> so buyers can navigate straight to your showroom.</div><a class="btn btn-sm btn-primary" href="#/showroom?tab=profile">Add location</a></div>` : ''}
    <div class="tabs">
      <button data-tab="quotes" class="${tab === 'quotes' ? 'on' : ''}">My quotes (${mine.length})</button>
      <button data-tab="leads" class="${tab === 'leads' ? 'on' : ''}">Leads (${leads.length})</button>
      <button data-tab="reports" class="${tab === 'reports' ? 'on' : ''}">Reports (${reportCount})</button>
      <button data-tab="profile" class="${tab === 'profile' ? 'on' : ''}">Branch profile</button>
    </div>
    <div id="tabBody"></div>
  </div>`;

  $$('.tabs button').forEach(t => t.addEventListener('click', () => go('/showroom', { tab: t.dataset.tab })));
  $('#logout').addEventListener('click', async () => { await Store.logout(); toast('Logged out'); route(); });

  const body = $('#tabBody');
  if (tab === 'quotes') renderMyQuotes(body, b, mine);
  else if (tab === 'leads') renderLeads(body, leads);
  else if (tab === 'reports') renderReports(body, b);
  else renderProfile(body, b);
}

function renderMyQuotes(body, b, mine) {
  if (!mine.length) {
    body.innerHTML = `<div class="empty"><h3>No quotes yet</h3><p>Add your first vehicle quote. It takes about a minute.</p><a class="btn btn-primary" href="#/showroom/quote">${I.plus} Add quote</a></div>`;
    return;
  }
  body.innerHTML = `
    <div class="toolbar">
      <div class="grp"><span class="hint" id="selCount">Select quotes for bulk actions</span></div>
      <div class="grp">
        <button class="btn btn-sm" data-bulk="extend" disabled>Extend validity 15 days</button>
        <div class="money" style="width:130px"><input class="input small" id="bulkAmt" inputmode="numeric" placeholder="Amount"></div>
        <button class="btn btn-sm" data-bulk="cash" disabled>Set cash discount</button>
        <button class="btn btn-sm" data-bulk="stock" disabled>Mark in stock</button>
      </div>
    </div>
    <div class="table-wrap"><table class="tbl">
      <thead><tr><th><input type="checkbox" id="selAll" aria-label="Select all"></th><th>Vehicle</th><th>Final price</th><th>Discounts</th><th>Valid till</th><th>Your rank (10 km)</th><th>Updated</th><th></th></tr></thead>
      <tbody>${mine.map(q => {
        const left = daysBetween(TODAY, q.validTo);
        const st = left < 0 ? ['expired', 'Expired'] : left <= 3 ? ['soon', `${left}d left`] : ['live', 'Live'];
        const rk = isLive(q) ? q.rank : null; // worked out by the server
        return `<tr>
          <td><input type="checkbox" data-sel="${q.id}" aria-label="Select ${esc(q.model)} ${esc(q.variant)}"></td>
          <td><b>${esc(q.model)} ${esc(q.variant)}</b><div class="hint">${q.fuel} · ${q.tx} · ${esc(q.colour)} · ${esc(q.stock)}</div></td>
          <td class="num">${inr(Calc.final(q))}<div class="hint" style="font-weight:400">On-road ${inr(Calc.onRoad(q))}</div></td>
          <td>${inr(Calc.sureDiscount(q))}${Calc.maybeDiscount(q) ? `<div class="hint">+ ${inr(Calc.maybeDiscount(q))} conditional</div>` : ''}</td>
          <td>${niceDate(q.validTo)} <span class="status ${st[0]}">${st[1]}</span></td>
          <td>${rk && rk.of ? `<b style="color:${rk.rank === 1 ? 'var(--good)' : 'inherit'}">${ordinal(rk.rank)}</b> <span class="hint">of ${rk.of}</span>` : '<span class="hint">–</span>'}</td>
          <td class="hint">${timeAgo(q.updatedAt)}</td>
          <td style="white-space:nowrap">
            <a class="btn btn-sm" href="#/showroom/quote?id=${q.id}">Edit</a>
            <a class="btn btn-sm" href="#/showroom/quote?copy=${q.id}" title="Copy to another variant">Copy</a>
            <button class="btn btn-sm btn-ghost" data-del="${q.id}" aria-label="Delete quote">✕</button>
          </td></tr>`;
      }).join('')}</tbody></table></div>
    <p class="hint" style="margin-top:12px">Rank compares your final price with other showrooms within 10 km for the same variant. Competitors' prices are never shown to you, and yours are never shown to them.</p>`;

  const selected = () => $$('[data-sel]:checked', body).map(c => c.dataset.sel);
  const refresh = () => {
    const n = selected().length;
    $('#selCount').textContent = n ? `${n} selected` : 'Select quotes for bulk actions';
    $$('[data-bulk]', body).forEach(btn => btn.disabled = !n);
  };
  body.addEventListener('change', e => {
    if (e.target.id === 'selAll') $$('[data-sel]', body).forEach(c => c.checked = e.target.checked);
    refresh();
  });
  body.addEventListener('click', async e => {
    const del = e.target.closest('[data-del]');
    if (del) {
      if (!confirm('Delete this quote? Buyers will no longer see it.')) return;
      try { await Store.deleteQuote(del.dataset.del); toast('Quote deleted'); route(); }   // DELETE /api/quotes/:id
      catch (err) { toast(err.message); }
      return;
    }
    const bulk = e.target.closest('[data-bulk]');
    if (!bulk) return;
    const ids = selected();
    const action = bulk.dataset.bulk;
    const amt = Number(String($('#bulkAmt').value).replace(/\D/g, ''));
    if (action === 'cash' && !amt) return toast('Enter the cash discount amount first.');
    bulk.disabled = true;
    try {
      const { updated } = await Store.bulkUpdate(ids, action, amt);                      // POST /api/quotes/bulk
      toast(action === 'cash' ? `Cash discount set to ${inr(amt)} on ${updated} quote(s)`
        : action === 'extend' ? `Validity extended on ${updated} quote(s) (max 31 days from today)`
        : `${updated} quote(s) marked in stock`);
      route();
    } catch (err) { bulk.disabled = false; toast(err.message); }
  });
}

function renderReports(body, b) {
  const list = Store.reports;
  if (!list.length) {
    body.innerHTML = `<div class="empty"><h3>No reports</h3><p>If a buyer is asked a different price from your quote, they can report it with a photo of your quotation. More than ${REPORT_LIMIT} reports and your showroom is removed from NearQuote, so keep quotes accurate.</p></div>`;
    return;
  }
  body.innerHTML = `<div class="card" style="padding:0">${list.map(r => `
    <div class="lead-item report-item">
      <button class="rep-photo" data-photo="${r.id}" aria-label="View quotation photo"><img src="${r.photo}" alt=""></button>
      <div><b>Quote ${esc(r.quoteId)}</b> · quoted ${inr(r.quoted)} · <span style="color:var(--bad)">asked ${inr(r.asked)}</span>
        <div class="hint">${esc(r.note || 'No note')} · ${timeAgo(r.at)}</div></div>
    </div>`).join('')}</div>`;
  body.addEventListener('click', e => {
    const btn = e.target.closest('[data-photo]');
    if (!btn) return;
    const r = list.find(x => x.id === btn.dataset.photo);
    openModal(`<div class="modal-head"><h2>Buyer's photo · Quote ${esc(r.quoteId)}</h2><button class="x" data-close aria-label="Close">×</button></div>
      <div class="modal-body"><img src="${r.photo}" alt="Quotation photo from the buyer" style="width:100%;border-radius:12px"></div>`);
  });
}

function renderLeads(body, leads) {
  if (!leads.length) {
    body.innerHTML = `<div class="empty"><h3>No leads yet</h3><p>When a buyer taps WhatsApp, Call, Directions or Book visit on one of your quotes, it shows up here.</p></div>`;
    return;
  }
  body.innerHTML = `<div class="card" style="padding:0">${leads.map(l => `
    <div class="lead-item">
      <div class="avatar">${esc((l.name || 'B').split(' ').map(x => x[0]).join('').slice(0, 2).toUpperCase())}</div>
      <div><b>${esc(l.name)}</b> · <span style="color:var(--accent-2)">${esc(l.kind)}</span>
        <div class="hint">${esc(l.vehicle || '')} · Quote ${esc(l.quoteId)}${l.date ? ' · wants ' + niceDate(l.date) : ''} · ${timeAgo(l.at)}</div></div>
      ${l.phone ? `<a class="btn btn-sm" href="tel:${esc(l.phone)}">${I.phone} ${esc(l.phone)}</a>` : `<span class="hint">${l.kind === 'Directions' ? 'Buyer is getting directions to you' : 'Buyer contacted you directly'}</span>`}
    </div>`).join('')}</div>`;
}

function renderProfile(body, b) {
  body.innerHTML = `
    <div class="card" style="display:flex;flex-direction:column;gap:14px;max-width:640px">
      <div class="row-2">
        <div class="field"><span>Dealer</span><div>${esc(b.dealer)}</div></div>
        <div class="field"><span>Brand</span><div>${esc(b.brand)} (${b.type === 'car' ? 'Cars' : 'Bikes'})</div></div>
      </div>
      <div class="field"><span>Address</span><div>${esc(b.address)}</div></div>
      ${mapsFieldHtml(b.mapsUrl || '')}
      <div class="row-2">
        <div class="field"><span>Phone</span><div>${esc(b.phone)}</div></div>
        <div class="field"><span>Hours</span><div>${esc(b.hours)}</div></div>
      </div>
      <label class="field"><span>Show my quotes to buyers within</span>
        <select class="input" id="svc">${[10, 15, 25, 40].map(k => `<option value="${k}" ${b.serviceKm === k ? 'selected' : ''}>${k} km</option>`).join('')}</select></label>
      <div><button class="btn btn-primary" id="saveProf">Save</button></div>
    </div>`;
  wireMapsField();
  $('#saveProf').addEventListener('click', async () => {
    const draft = { ...b };
    if (!applyMapsInput(draft, $('#mapsIn').value)) return;
    const patch = { serviceKm: Number($('#svc').value), mapsUrl: draft.mapsUrl || '', mapsExact: !!draft.mapsExact };
    if (draft.mapsExact) Object.assign(patch, { lat: draft.lat, lng: draft.lng });
    try { await Store.updateProfile(patch); }                    // PATCH /api/me
    catch (err) { return toast(err.message); }
    toast(Store.me.mapsUrl ? 'Profile saved. Buyers can now get directions to your showroom.' : 'Profile saved');
    route();
  });
}

/* ---------- Quote form ---------- */
function renderQuoteForm(params) {
  const b = currentBranch();
  if (!b) return renderLogin();
  const editId = params.get('id');
  const copyId = params.get('copy');
  const src = editId ? Store.quote(editId) : copyId ? Store.quote(copyId) : null;
  if (src && src.branchId !== b.id) { go('/showroom'); return; }
  if (b.blocked) { toast('Your showroom is blocked, so you cannot publish quotes.'); go('/showroom'); return; }
  const models = Object.keys(CATALOGUE[b.type][b.brand] || {});
  const q = src ? JSON.parse(JSON.stringify(src)) : {
    type: b.type, brand: b.brand, model: models[0], variant: '', colour: 'Standard', stock: 'In stock',
    lines: { exShowroom: 0, rto: 0, insurance: 0, insuranceType: b.type === 'car' ? 'Comprehensive' : 'Comprehensive (1+5 yr)', accessories: 0, warranty: 0, handling: 0, others: [] },
    discounts: [{ name: 'Cash discount', amount: 0, conditional: false }],
    validFrom: TODAY, validTo: addDays(TODAY, 15),
  };
  if (copyId) { q.variant = ''; q.validFrom = TODAY; q.validTo = addDays(TODAY, 15); }
  const isEdit = !!editId;

  app.innerHTML = `
  <div class="wrap page">
    <div class="portal-head">
      <div><a href="#/showroom" class="hint" style="text-decoration:none">← Back to my quotes</a>
        <h1 style="margin-top:8px">${isEdit ? 'Edit quote ' + q.id : copyId ? 'Copy quote to another variant' : 'Add a quote'}</h1>
        <div class="meta">${esc(b.dealer)} · ${esc(b.brand)}</div></div>
    </div>
    <form id="qf" class="qform" novalidate>
      <div class="card">
        <div class="fsec">
          <h3>1. Vehicle</h3>
          <div class="row-2">
            <label class="field"><span>Model</span><select class="input" id="qModel"></select></label>
            <label class="field"><span>Variant</span><select class="input" id="qVariant"></select></label>
          </div>
          <div class="card add-var" id="addVar" hidden>
            <div class="label" id="addVarTitle">Add a variant</div>
            <label class="field" id="addModelWrap"><span>Model name</span><input class="input" id="avModel" maxlength="40" placeholder="e.g. Swift"></label>
            <div class="row-2">
              <label class="field"><span>Variant name</span><input class="input" id="avName" maxlength="40" placeholder="e.g. ZXi Plus AMT"></label>
              <label class="field"><span>Ex-showroom price (₹)</span><input class="input" id="avEx" inputmode="numeric" placeholder="e.g. 849000"></label>
            </div>
            <div class="row-2">
              <label class="field"><span>Fuel</span><select class="input" id="avFuel">${['Petrol', 'Diesel', 'CNG', 'Electric', 'Hybrid'].map(f => `<option>${f}</option>`).join('')}</select></label>
              <label class="field"><span>Gearbox</span><select class="input" id="avTx"><option>Manual</option><option>Automatic</option></select></label>
            </div>
            <div class="hint">Added vehicles show for buyers straight away in this demo. In the live product the NearQuote team checks them first.</div>
            <div style="display:flex;gap:8px"><button type="button" class="btn btn-primary btn-sm" id="avSave">Add to catalogue</button><button type="button" class="btn btn-sm" id="avCancel">Cancel</button></div>
          </div>
          <div class="row-2">
            <label class="field"><span>Colour group</span><select class="input" id="qColour"><option ${q.colour === 'Standard' ? 'selected' : ''}>Standard</option><option ${q.colour === 'Premium' ? 'selected' : ''}>Premium</option></select></label>
            <label class="field"><span>Availability</span><select class="input" id="qStock">
              ${['In stock', '1 weeks waiting', '2 weeks waiting', '4 weeks waiting', '6 weeks waiting', '8 weeks waiting'].map(s => `<option ${s === q.stock ? 'selected' : ''}>${s}</option>`).join('')}
              ${!['In stock', '1 weeks waiting', '2 weeks waiting', '4 weeks waiting', '6 weeks waiting', '8 weeks waiting'].includes(q.stock) ? `<option selected>${esc(q.stock)}</option>` : ''}
            </select></label>
          </div>
        </div>

        <div class="fsec">
          <h3>2. Price lines <button type="button" class="btn btn-sm" id="autoFill">Auto-fill typical RTO + insurance</button></h3>
          <div class="row-2">
            <label class="field"><span>Ex-showroom price *</span><div class="money"><input class="input" data-line="exShowroom" inputmode="numeric" value="${q.lines.exShowroom || ''}"></div><span class="warn-text" id="exWarn"></span></label>
            <label class="field"><span>RTO / road tax + registration *</span><div class="money"><input class="input" data-line="rto" inputmode="numeric" value="${q.lines.rto || ''}"></div></label>
          </div>
          <div class="row-2">
            <label class="field"><span>Insurance *</span><div class="money"><input class="input" data-line="insurance" inputmode="numeric" value="${q.lines.insurance || ''}"></div></label>
            <label class="field"><span>Insurance type</span><select class="input" id="qInsType">
              ${['Comprehensive', 'Comprehensive + Zero-dep', 'Comprehensive (1+5 yr)', 'Zero-dep (1+5 yr)'].map(s => `<option ${s === q.lines.insuranceType ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
          </div>
          <div class="row-3">
            <label class="field"><span>Accessories (optional)</span><div class="money"><input class="input" data-line="accessories" inputmode="numeric" value="${q.lines.accessories || ''}"></div></label>
            <label class="field"><span>Ext. warranty (optional)</span><div class="money"><input class="input" data-line="warranty" inputmode="numeric" value="${q.lines.warranty || ''}"></div></label>
            <label class="field"><span>Handling / logistics</span><div class="money"><input class="input" data-line="handling" inputmode="numeric" value="${q.lines.handling || ''}"></div></label>
          </div>
          <div class="label">Other charges</div>
          <div class="dyn-list" id="others"></div>
          <div><button type="button" class="btn btn-sm" id="addOther">${I.plus} Add charge (FASTag, TCS…)</button></div>
        </div>

        <div class="fsec">
          <h3>3. Discounts and offers</h3>
          <div class="dyn-list" id="discs"></div>
          <datalist id="discNames">${['Cash discount', 'Exchange bonus', 'Corporate discount', 'Loyalty bonus', 'Scrappage bonus', 'Year-end offer', 'Festival offer', 'Free accessories', 'Free insurance', 'Extended warranty free', 'Women buyer offer', 'Govt employee offer', 'Farmer offer', 'Finance (low interest) offer'].map(n => `<option value="${n}">`).join('')}</datalist>
          <div class="hint">Type any discount name, or pick a suggestion. Tick Conditional if the buyer must qualify (exchange, corporate ID, etc.).</div>
          <div><button type="button" class="btn btn-sm" id="addDisc">${I.plus} Add discount</button></div>
          <span class="hint">Tick "Conditional" for offers that need something from the buyer (exchange, corporate ID). Buyers see these separately, so your headline price stays honest.</span>
        </div>

        <div class="fsec">
          <h3>4. Validity</h3>
          <div class="row-2">
            <label class="field"><span>Valid from</span><input class="input" type="date" id="qFrom" value="${q.validFrom}"></label>
            <label class="field"><span>Valid till (max 31 days)</span><input class="input" type="date" id="qTo" value="${q.validTo}"></label>
          </div>
          <div class="chips">${[7, 15, 31].map(d => `<button type="button" class="chip" data-valid="${d}">${d} days</button>`).join('')}<button type="button" class="chip" data-valid="eom">Till month-end</button></div>
        </div>
      </div>

      <aside class="card preview">
        <div class="label">Buyer preview</div>
        <h3 style="margin:6px 0 2px" id="pvTitle"></h3>
        <div class="hint" id="pvSub"></div>
        <div style="margin:16px 0 4px" class="label">Final price buyers see</div>
        <div class="final-big" id="pvFinal">₹0</div>
        <div class="hint" id="pvSave"></div>
        <table class="breakdown" style="margin-top:14px"><tbody id="pvBody"></tbody></table>
        <div class="form-actions">
          <a class="btn" href="#/showroom">Cancel</a>
          <button class="btn btn-primary" type="submit">${isEdit ? 'Save changes' : 'Publish quote'}</button>
        </div>
      </aside>
    </form>
  </div>`;

  const form = $('#qf');
  const variantsOf = m => (CATALOGUE[b.type][b.brand] || {})[m] || [];
  const fillModels = () => {
    const ms = Object.keys(CATALOGUE[b.type][b.brand] || {});
    $('#qModel').innerHTML = ms.map(m => `<option ${m === q.model ? 'selected' : ''}>${esc(m)}</option>`).join('')
      + `<option value="__new_model__">+ Add a model not listed</option>`;
  };
  const fillVariants = () => {
    const vs = variantsOf(q.model);
    $('#qVariant').innerHTML = `<option value="">Select variant</option>` + vs.map(v => `<option value="${esc(v.v)}" ${v.v === q.variant ? 'selected' : ''}>${esc(v.v)} · ${v.fuel} · ${v.tx}</option>`).join('')
      + `<option value="__new_variant__">+ Add a variant not listed</option>`;
  };
  // showroom adds a missing model or variant to the catalogue
  const openAdd = newModel => {
    $('#addVar').hidden = false;
    $('#addModelWrap').hidden = !newModel;
    $('#addVarTitle').textContent = newModel ? `Add a ${b.brand} model` : `Add a ${q.model} variant`;
    $('#addVar').dataset.newModel = newModel ? '1' : '';
    (newModel ? $('#avModel') : $('#avName')).focus();
  };
  const closeAdd = () => { $('#addVar').hidden = true; ['avModel', 'avName', 'avEx'].forEach(id => { $('#' + id).value = ''; }); };
  fillModels();
  const catalogueEx = () => variantsOf(q.model).find(v => v.v === q.variant)?.ex || 0;
  const num = v => Number(String(v).replace(/[^\d]/g, '')) || 0;

  const drawOthers = () => {
    $('#others').innerHTML = q.lines.others.map((o, i) => `
      <div class="dyn-row other">
        <input class="input small" data-oname="${i}" value="${esc(o.name)}" placeholder="Charge name">
        <div class="money"><input class="input small" data-oamt="${i}" inputmode="numeric" value="${o.amount || ''}"></div>
        <button type="button" class="btn btn-sm btn-ghost" data-orm="${i}" aria-label="Remove">✕</button>
      </div>`).join('') || '<span class="hint">None</span>';
  };
  const drawDiscs = () => {
    $('#discs').innerHTML = q.discounts.map((d, i) => `
      <div class="dyn-row">
        <input class="input small" data-dname="${i}" list="discNames" maxlength="40" value="${esc(d.name)}" placeholder="Type any discount name">
        <div class="money"><input class="input small" data-damt="${i}" inputmode="numeric" value="${d.amount || ''}"></div>
        <label class="mini-check"><input type="checkbox" data-dcond="${i}" ${d.conditional ? 'checked' : ''}> Conditional</label>
        <button type="button" class="btn btn-sm btn-ghost" data-drm="${i}" aria-label="Remove">✕</button>
        ${d.conditional ? `<input class="input small cond" data-dtext="${i}" value="${esc(d.condition || '')}" placeholder="Condition, e.g. on exchange of any old car">` : ''}
      </div>`).join('') || '<span class="hint">No discounts</span>';
  };
  const preview = () => {
    $('#pvTitle').textContent = `${b.brand} ${q.model} ${q.variant || '(choose variant)'}`;
    $('#pvSub').textContent = `${b.dealer} · ${b.area} · valid till ${q.validTo ? niceDate(q.validTo) : '–'}`;
    const onRoad = Calc.onRoad(q), fin = Calc.final(q);
    $('#pvFinal').textContent = inr(fin);
    $('#pvSave').innerHTML = `On-road ${inr(onRoad)} · You save <b style="color:var(--good)">${inr(Calc.sureDiscount(q))}</b>${Calc.maybeDiscount(q) ? ` · + up to ${inr(Calc.maybeDiscount(q))} conditional` : ''}`;
    $('#pvBody').innerHTML = breakdownRows(q, { accessories: true, warranty: true }).replace(/<label class="switch">[\s\S]*?<\/label>/g, '');
    const ce = catalogueEx();
    $('#exWarn').textContent = ce && q.lines.exShowroom && Math.abs(q.lines.exShowroom - ce) / ce > 0.05
      ? `More than 5% away from the catalogue price (${inr(ce)}). Please check; this quote will be reviewed.` : '';
  };

  fillVariants(); drawOthers(); drawDiscs(); preview();
  if (params.get('newModel')) openAdd(true);

  $('#qModel').addEventListener('change', e => {
    if (e.target.value === '__new_model__') { fillModels(); openAdd(true); return; }
    q.model = e.target.value; q.variant = ''; closeAdd(); fillVariants(); preview();
  });
  $('#avCancel').addEventListener('click', closeAdd);
  $('#avSave').addEventListener('click', async () => {
    const newModel = $('#addVar').dataset.newModel === '1';
    const model = newModel ? $('#avModel').value.trim() : q.model;
    const name = $('#avName').value.trim();
    const ex = num($('#avEx').value);
    if (!model) return toast('Enter the model name.');
    if (!name) return toast('Enter the variant name.');
    if (ex < (b.type === 'car' ? 200000 : 30000) || ex > 50000000) return toast('Enter the ex-showroom price in rupees.');
    const a = { model, v: name, fuel: $('#avFuel').value, tx: $('#avTx').value, ex };
    try { await Store.addCatalogueVariant(a); }                  // POST /api/catalogue
    catch (err) { return toast(err.message); }
    q.model = model; q.variant = name; q.fuel = a.fuel; q.tx = a.tx; q.lines.exShowroom = ex;
    $('[data-line=exShowroom]').value = ex;
    closeAdd(); fillModels(); fillVariants(); preview();
    toast(`${model} ${name} added. Buyers can now find it.`);
  });
  $('#qVariant').addEventListener('change', e => {
    if (e.target.value === '__new_variant__') { fillVariants(); openAdd(false); return; }
    closeAdd();
    q.variant = e.target.value;
    const v = variantsOf(q.model).find(x => x.v === q.variant);
    if (v) { q.fuel = v.fuel; q.tx = v.tx; q.lines.exShowroom = v.ex; $('[data-line=exShowroom]').value = v.ex; }
    preview();
  });
  $('#qColour').addEventListener('change', e => { q.colour = e.target.value; });
  $('#qStock').addEventListener('change', e => { q.stock = e.target.value; });
  $('#qInsType').addEventListener('change', e => { q.lines.insuranceType = e.target.value; preview(); });
  $('#qFrom').addEventListener('change', e => { q.validFrom = e.target.value; preview(); });
  $('#qTo').addEventListener('change', e => { q.validTo = e.target.value; preview(); });
  $$('[data-valid]').forEach(c => c.addEventListener('click', () => {
    const from = q.validFrom || TODAY;
    let to;
    if (c.dataset.valid === 'eom') { const d = new Date(from + 'T00:00:00'); to = new Date(d.getFullYear(), d.getMonth() + 1, 0, 12).toISOString().slice(0, 10); }
    else to = addDays(from, Number(c.dataset.valid));
    q.validTo = to; $('#qTo').value = to; preview();
  }));

  form.addEventListener('input', e => {
    const t = e.target;
    if (t.dataset.line) q.lines[t.dataset.line] = num(t.value);
    else if (t.dataset.oname !== undefined) q.lines.others[t.dataset.oname].name = t.value;
    else if (t.dataset.oamt !== undefined) q.lines.others[t.dataset.oamt].amount = num(t.value);
    else if (t.dataset.damt !== undefined) q.discounts[t.dataset.damt].amount = num(t.value);
    else if (t.dataset.dname !== undefined) q.discounts[t.dataset.dname].name = t.value.trim() || 'Discount';
    else if (t.dataset.dtext !== undefined) q.discounts[t.dataset.dtext].condition = t.value;
    else return;
    preview();
  });
  form.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.dname !== undefined) { q.discounts[t.dataset.dname].name = t.value; preview(); }
    if (t.dataset.dcond !== undefined) {
      const d = q.discounts[t.dataset.dcond];
      d.conditional = t.checked;
      if (t.checked && !d.condition) d.condition = d.name === 'Exchange bonus' ? 'When you exchange an old vehicle' : d.name === 'Corporate discount' ? 'Employees of listed companies' : '';
      drawDiscs(); preview();
    }
  });
  form.addEventListener('click', e => {
    const t = e.target.closest('button');
    if (!t) return;
    if (t.id === 'addOther') { q.lines.others.push({ name: '', amount: 0 }); drawOthers(); }
    else if (t.id === 'addDisc') { q.discounts.push({ name: '', amount: 0, conditional: false }); drawDiscs(); $(`[data-dname="${q.discounts.length - 1}"]`).focus(); }
    else if (t.dataset.orm !== undefined) { q.lines.others.splice(Number(t.dataset.orm), 1); drawOthers(); preview(); }
    else if (t.dataset.drm !== undefined) { q.discounts.splice(Number(t.dataset.drm), 1); drawDiscs(); preview(); }
    else if (t.id === 'autoFill') {
      const ex = q.lines.exShowroom;
      if (!ex) return toast('Enter the ex-showroom price first.');
      const isCar = b.type === 'car';
      const ev = (variantsOf(q.model).find(v => v.v === q.variant) || {}).fuel === 'Electric';
      const rate = ev ? 0 : isCar ? (ex > 1000000 ? 0.15 : 0.10) : (ex > 100000 ? 0.12 : 0.10);
      q.lines.rto = Math.round((ex * rate + (isCar ? 4500 : 1200)) / 10) * 10;
      q.lines.insurance = Math.round(ex * (isCar ? 0.032 : 0.075) / 10) * 10;
      $('[data-line=rto]').value = q.lines.rto;
      $('[data-line=insurance]').value = q.lines.insurance;
      preview();
      toast('Filled typical values. Please check against your actual figures.');
    }
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!q.variant) return toast('Choose a variant.');
    if (!q.lines.exShowroom || !q.lines.rto || !q.lines.insurance) return toast('Ex-showroom, RTO and insurance are required.');
    if (!q.validFrom || !q.validTo || q.validTo < q.validFrom) return toast('Check the validity dates.');
    if (daysBetween(q.validFrom, q.validTo) > 31) return toast('A quote can be valid for at most 31 days.');
    if (q.lines.others.some(o => o.amount && !o.name.trim())) return toast('Give each extra charge a name.');
    q.discounts = q.discounts.filter(d => d.amount > 0).map(d => ({ ...d, name: String(d.name || '').trim() || 'Discount' }));
    q.lines.others = q.lines.others.filter(o => o.amount > 0);
    const v = variantsOf(q.model).find(x => x.v === q.variant);
    q.fuel = v.fuel; q.tx = v.tx;
    // one live quote per variant + colour per branch: replace any older one (the server checks this too)
    const clash = Store.myQuotes.find(x => x.model === q.model && x.variant === q.variant && x.colour === q.colour && x.id !== (isEdit ? q.id : ''));
    if (clash && !confirm(`You already have quote ${clash.id} for ${q.model} ${q.variant} (${q.colour}). Replace it with this one?`)) return;
    const btn = form.querySelector('button[type=submit]');
    if (btn) btn.disabled = true;
    let saved;
    try {
      saved = await Store.saveQuote(q, { isNew: !isEdit, replace: !!clash });   // POST /api/quotes or PUT /api/quotes/:id
    } catch (err) {
      // 409: a quote for this variant was added from another device meanwhile
      if (err.status === 409 && confirm(`${err.message} Replace it with this one?`)) {
        try { saved = await Store.saveQuote(q, { isNew: !isEdit, replace: true }); } catch (err2) { err = err2; }
      }
      if (!saved) { if (btn) btn.disabled = false; return toast(err.message); }
    }
    toast(isEdit ? 'Quote updated. Buyers see the new price now.' : `Quote ${saved.id} is live for buyers within ${b.serviceKm} km.`);
    go('/showroom', { tab: 'quotes' });
  });
}

/* ---------- Background video ---------- */
// Real racing footage behind every screen. Reduced-motion users get the still poster.
// If the browser can't play WebM (or the file fails), the original canvas animation takes over.
const RaceVideo = (() => {
  const v = $('#raceVideo');
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const api = { failed: !v || !v.canPlayType('video/webm; codecs="vp9"'), play() {}, pause() {} };
  if (api.failed) return api;
  const fail = () => {
    if (api.failed) return;
    api.failed = true;
    v.pause();
    document.body.classList.add('video-failed');
    $('#race').dataset.active = '1';
    RaceScene.resize(); RaceScene.start();
  };
  v.addEventListener('error', fail);
  v.querySelector('source').addEventListener('error', fail);
  // the source may already have failed before this deferred script ran
  if (v.networkState === HTMLMediaElement.NETWORK_NO_SOURCE || v.error) api.failed = true;
  api.play = () => {
    if (reduceMotion || document.hidden) return;
    const p = v.play();
    if (p && p.catch) p.catch(() => {}); // autoplay refused: the poster stays visible
  };
  api.pause = () => v.pause();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) v.pause();
    else api.play();
  });
  return api;
})();

/* ---------- Black-and-white / colour mode ---------- */
// The class is set before first paint by the inline script in index.html; this keeps the switch in step.
(() => {
  const btn = $('#modeToggle');
  const meta = document.querySelector('meta[name="theme-color"]');
  const sync = () => {
    const bw = document.documentElement.classList.contains('bw');
    btn.setAttribute('aria-pressed', String(bw));
    btn.title = bw ? 'Black-and-white mode is on. Switch to colour' : 'Colour mode is on. Switch to black-and-white';
    if (meta) meta.content = bw ? '#0a0a0a' : '#07081a';
  };
  btn.addEventListener('click', () => {
    const bw = document.documentElement.classList.toggle('bw');
    try { localStorage.setItem('nq-theme', bw ? 'bw' : 'color'); } catch (e) {}
    sync();
  });
  sync();
})();

/* ---------- Boot ---------- */
RaceScene.init($('#race'));
window.addEventListener('hashchange', route);
// Load showroom-added models and variants (GET /api/catalogue), then show the first screen
Store.loadCatalogue()
  .catch(() => toast('Could not load showroom-added vehicles. The main catalogue still works.'))
  .finally(route);
