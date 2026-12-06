/* MongoDB connection.
 * MongoDB stores "documents" (JSON-like objects) inside "collections" (like tables).
 * NearQuote uses these collections:
 *   branches   showrooms (one document per branch), with a map point for "near me" searches
 *   quotes     price quotes posted by showrooms
 *   leads      buyers who tapped Call / WhatsApp / Directions or booked a visit
 *   reports    buyer price-mismatch reports, with the photo
 *   catalogue  models and variants that showrooms added
 *   sessions   showroom login tokens (deleted automatically after 30 days)
 *   counters   running numbers for ids like B12, Q1500, L7, R3
 */
const { MongoClient } = require('mongodb');

let client = null;
let db = null;

async function connect(uri, dbName) {
  client = new MongoClient(uri, { serverSelectionTimeoutMS: 10000 });
  await client.connect();
  db = client.db(dbName);
  await createIndexes();
  return db;
}

// Shortcut: col('quotes') is the quotes collection
function col(name) {
  if (!db) throw new Error('Database is not connected yet');
  return db.collection(name);
}

// Indexes make lookups fast and enforce rules (unique = no duplicates allowed)
async function createIndexes() {
  await col('branches').createIndexes([
    { key: { id: 1 }, unique: true },
    { key: { location: '2dsphere' } },              // geo index: lets MongoDB find branches near a point
    { key: { type: 1, brand: 1 } },
  ]);
  await col('quotes').createIndexes([
    { key: { id: 1 }, unique: true },
    { key: { branchId: 1 } },
    { key: { type: 1, brand: 1, model: 1, variant: 1 } },
  ]);
  await col('leads').createIndexes([{ key: { id: 1 }, unique: true }, { key: { branchId: 1, at: -1 } }]);
  await col('reports').createIndexes([
    { key: { id: 1 }, unique: true },
    { key: { branchId: 1, phone: 1 }, unique: true }, // one report per mobile number per showroom
  ]);
  await col('catalogue').createIndexes([{ key: { type: 1, brand: 1, model: 1, vKey: 1 }, unique: true }]);
  await col('sessions').createIndexes([
    { key: { token: 1 }, unique: true },
    { key: { createdAt: 1 }, expireAfterSeconds: 30 * 24 * 3600 }, // TTL index: MongoDB deletes old logins itself
  ]);
}

// Next id in a series, e.g. nextId('quote', 'Q') -> 'Q1501'. $inc is atomic, so two requests never get the same number.
async function nextId(series, prefix) {
  const doc = await col('counters').findOneAndUpdate(
    { _id: series }, { $inc: { seq: 1 } }, { upsert: true, returnDocument: 'after' },
  );
  return prefix + doc.seq;
}

async function ping() {
  await db.command({ ping: 1 });
}

async function close() {
  if (client) await client.close();
}

module.exports = { connect, col, nextId, ping, close };
