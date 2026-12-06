/* Store: the browser's link to the NearQuote server.
 * Every read and write goes to the REST API (/api/...), and the server keeps the data in MongoDB.
 * The browser only remembers the showroom's login token (localStorage), nothing else.
 */
const SESSION_KEY = 'nearquote_session_v1';

class ApiError extends Error {
  constructor(status, message, data) { super(message); this.status = status; this.data = data; }
}

// One small function for every API call: sends JSON, adds the login token, turns errors into ApiError
async function api(method, path, body) {
  const headers = {};
  const session = Store.session;
  if (session) headers.Authorization = 'Bearer ' + session.token;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  let res;
  try {
    res = await fetch(path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch (e) {
    throw new ApiError(0, 'Cannot reach the NearQuote server. Check your connection and try again.');
  }
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && session) { Store.session = null; Store.me = null; } // login expired
    throw new ApiError(res.status, (data && data.error) || `Server error (${res.status}).`, data);
  }
  return data;
}

const Store = {
  // Showroom portal data, loaded after login (only this showroom's own records)
  me: null,          // the logged-in branch
  myQuotes: [],      // its quotes, each with .rank = { rank, of } among showrooms within 10 km
  leads: [],
  reports: [],
  branches: [],      // all branches, for the login list

  _session: undefined,
  get session() {
    if (this._session === undefined) {
      try { this._session = JSON.parse(localStorage.getItem(SESSION_KEY)) || null; } catch (e) { this._session = null; }
    }
    return this._session;
  },
  set session(s) {
    this._session = s;
    try { s ? localStorage.setItem(SESSION_KEY, JSON.stringify(s)) : localStorage.removeItem(SESSION_KEY); } catch (e) { /* storage blocked */ }
  },

  /* ----- Buyer side ----- */
  stats() { return api('GET', '/api/stats'); },
  // Quotes for one model near a point, from showrooms within `radius` km. Returns [{ quote, branch, distanceKm }]
  searchQuotes(s, radius) {
    const qs = new URLSearchParams({ type: s.type, brand: s.brand, model: s.model, variant: s.variant || '', lat: s.lat, lng: s.lng, radius });
    return api('GET', '/api/quotes/search?' + qs);
  },
  addLead(lead) { return api('POST', '/api/leads', lead); },
  addReport(report) { return api('POST', '/api/reports', report); },   // returns { count, blocked, limit }

  /* ----- Vehicle catalogue: models and variants added by showrooms ----- */
  async loadCatalogue() { mergeCatalogueAdditions(await api('GET', '/api/catalogue')); },
  async addCatalogueVariant(a) { mergeCatalogueAdditions([await api('POST', '/api/catalogue', a)]); },

  /* ----- Showroom login ----- */
  async loadBranches() { this.branches = await api('GET', '/api/branches'); },
  branch(id) { return this.branches.find(b => b.id === id); },
  requestOtp(branchId) { return api('POST', '/api/auth/otp', { branchId }); },
  async login(branchId, otp) {
    const r = await api('POST', '/api/auth/login', { branchId, otp });
    this.session = { token: r.token, branchId: r.branch.id };
    this.me = r.branch;
  },
  async register(branch) {
    const r = await api('POST', '/api/branches', branch);
    this.session = { token: r.token, branchId: r.branch.id };
    this.me = r.branch;
  },
  async logout() {
    try { await api('POST', '/api/auth/logout'); } catch (e) { /* already logged out on the server */ }
    this.session = null; this.me = null;
  },

  /* ----- Showroom portal ----- */
  async loadPortal() {
    const [me, quotes, leads, reports] = await Promise.all([
      api('GET', '/api/me'), api('GET', '/api/me/quotes'), api('GET', '/api/me/leads'), api('GET', '/api/me/reports'),
    ]);
    Object.assign(this, { me, myQuotes: quotes, leads, reports });
  },
  quote(id) { return this.myQuotes.find(q => q.id === id); },
  async updateProfile(patch) { this.me = await api('PATCH', '/api/me', patch); },
  // isNew: POST a new quote, otherwise PUT over the existing one. replace: delete my older quote for the same variant + colour
  saveQuote(q, { isNew, replace }) {
    return isNew ? api('POST', '/api/quotes', { quote: q, replace }) : api('PUT', '/api/quotes/' + encodeURIComponent(q.id), { quote: q, replace });
  },
  deleteQuote(id) { return api('DELETE', '/api/quotes/' + encodeURIComponent(id)); },
  bulkUpdate(ids, action, amount) { return api('POST', '/api/quotes/bulk', { ids, action, amount }); },

  /* ----- Demo ----- */
  reset() { return api('POST', '/api/admin/reset'); },
};
