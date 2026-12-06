/* Showroom login.
 * After the OTP is checked the server creates a random token and saves it in the "sessions" collection.
 * The browser sends it back on every showroom request:   Authorization: Bearer <token>
 */
const crypto = require('crypto');
const { col } = require('./db');

async function createSession(branchId) {
  const token = crypto.randomBytes(24).toString('hex');
  await col('sessions').insertOne({ token, branchId, createdAt: new Date() });
  return token;
}

// Put this in front of a route to allow only logged-in showrooms. It sets req.branch.
async function requireShowroom(req, res, next) {
  const m = /^Bearer ([a-f0-9]{48})$/.exec(req.get('authorization') || '');
  const session = m && await col('sessions').findOne({ token: m[1] });
  const branch = session && await col('branches').findOne({ id: session.branchId });
  if (!branch) return res.status(401).json({ error: 'Please log in again.' });
  req.branch = branch;
  req.token = m[1];
  next();
}

module.exports = { createSession, requireShowroom };
