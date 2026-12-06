/* Demo data. On the first start (empty database) the server fills MongoDB with fictional
 * showrooms and quotes, built by buildSeedData() in js/data.js. "Reset demo data" runs it again.
 */
const { col } = require('./db');
const { buildSeedData } = require('./frontend-code');
const { withLocation } = require('./util');

const ALL_COLLECTIONS = ['branches', 'quotes', 'leads', 'reports', 'catalogue', 'sessions', 'counters'];

async function seed({ wipe = false } = {}) {
  if (wipe) {
    for (const name of ALL_COLLECTIONS) await col(name).deleteMany({});
  }
  // JSON round trip turns the sandbox's objects into plain ones for the MongoDB driver
  const { branches, quotes } = JSON.parse(JSON.stringify(buildSeedData()));
  const now = new Date().toISOString();
  await col('branches').insertMany(branches.map(b => withLocation({ ...b, createdAt: now })));
  await col('quotes').insertMany(quotes);

  // continue numbering after the demo ids (B1..Bn, Q1001..Qn)
  const maxNum = (list) => Math.max(0, ...list.map(x => parseInt(x.id.slice(1), 10) || 0));
  await col('counters').updateOne({ _id: 'branch' }, { $set: { seq: maxNum(branches) } }, { upsert: true });
  await col('counters').updateOne({ _id: 'quote' }, { $set: { seq: maxNum(quotes) } }, { upsert: true });
  return { branches: branches.length, quotes: quotes.length };
}

async function seedIfEmpty() {
  if (await col('branches').estimatedDocumentCount() > 0) return null;
  return seed();
}

module.exports = { seed, seedIfEmpty };
