/* Helpers used by BOTH the browser and the server.
 * The server loads this same file (see server/frontend-code.js), so the price a buyer sees
 * and the price the server checks are always worked out the same way.
 */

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
