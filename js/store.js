/* Local demo store. In production this is replaced by the backend API.
 * Data lives in the browser's localStorage so showroom edits survive a reload.
 */
const STORE_KEY = 'nearquote_demo_v2'; // v2: full India catalogue

const Store = (() => {
  let state = null;

  function load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        state = JSON.parse(raw);
        return;
      }
    } catch (e) { /* storage blocked: fall back to in-memory */ }
    const seed = buildSeedData();
    state = { branches: seed.branches, quotes: seed.quotes, leads: [], reports: [], session: null };
    save();
  }

  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }

  function reset() {
    try { localStorage.removeItem(STORE_KEY); localStorage.removeItem(CATALOGUE_ADDITIONS_KEY); } catch (e) { /* ignore */ }
    state = null;
    load();
  }

  load();

  return {
    get branches() { return state.branches; },
    get quotes() { return state.quotes; },
    get leads() { return state.leads; },
    get reports() { return state.reports || (state.reports = []); },
    get session() { return state.session; },
    set session(s) { state.session = s; save(); },
    branch(id) { return state.branches.find(b => b.id === id); },
    quote(id) { return state.quotes.find(q => q.id === id); },
    upsertQuote(q) {
      const i = state.quotes.findIndex(x => x.id === q.id);
      if (i >= 0) state.quotes[i] = q; else state.quotes.push(q);
      save();
    },
    deleteQuote(id) { state.quotes = state.quotes.filter(q => q.id !== id); save(); },
    addBranch(b) { state.branches.push(b); save(); },
    addLead(l) { state.leads.unshift(l); save(); },
    addReport(r) { state.reports.push(r); save(); },
    nextQuoteId() {
      const max = state.quotes.reduce((m, q) => Math.max(m, parseInt(q.id.slice(1), 10) || 0), 1000);
      return 'Q' + (max + 1);
    },
    nextBranchId() {
      const max = state.branches.reduce((m, b) => Math.max(m, parseInt(b.id.slice(1), 10) || 0), 0);
      return 'B' + (max + 1);
    },
    save,
    reset,
  };
})();

/* ---------- Price maths ---------- */
const Calc = {
  onRoad(q, opts = {}) {
    const l = q.lines;
    const incAcc = opts.accessories !== false;
    const incWar = opts.warranty !== false;
    return l.exShowroom + l.rto + l.insurance + (incAcc ? l.accessories : 0) + (incWar ? l.warranty : 0)
      + l.handling + (l.others || []).reduce((s, o) => s + (+o.amount || 0), 0);
  },
  sureDiscount(q) { return q.discounts.filter(d => !d.conditional).reduce((s, d) => s + (+d.amount || 0), 0); },
  maybeDiscount(q) { return q.discounts.filter(d => d.conditional).reduce((s, d) => s + (+d.amount || 0), 0); },
  final(q, opts) { return Calc.onRoad(q, opts) - Calc.sureDiscount(q); },
};

/* ---------- Geo ---------- */
function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371, toRad = d => d * Math.PI / 180;
  const dLat = toRad(lat2 - lat1), dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

/* ---------- Formatting (Indian) ---------- */
const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
const lakh = n => n >= 100000 ? '₹' + (n / 100000).toFixed(2).replace(/\.?0+$/, '') + ' L' : inr(n);
function timeAgo(iso) {
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 60) return `${Math.max(1, mins)} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr ago`;
  const days = Math.floor(hrs / 24);
  return days === 1 ? 'yesterday' : `${days} days ago`;
}
function niceDate(iso) {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}
function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
