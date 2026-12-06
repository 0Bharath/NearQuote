/* Small endpoints
 *   GET  /api/health        -> { ok: true, db: 'connected' }   (hosting platforms call this to check the app is up)
 *   GET  /api/stats         -> { showrooms, liveQuotes }       numbers on the home page
 *   POST /api/admin/reset   -> wipe and reload the demo data   (turn off with ALLOW_RESET=false)
 */
const express = require('express');
const { col, ping } = require('../db');
const { seed } = require('../seed');
const { HttpError, today } = require('../util');

const router = express.Router();

router.get('/health', async (req, res) => {
  await ping();
  res.json({ ok: true, db: 'connected' });
});

router.get('/stats', async (req, res) => {
  const blockedIds = await col('branches').distinct('id', { blocked: true });
  const [showrooms, liveQuotes] = await Promise.all([
    col('branches').countDocuments({ verified: true, blocked: { $ne: true } }),
    col('quotes').countDocuments({ validTo: { $gte: today() }, branchId: { $nin: blockedIds } }),
  ]);
  res.json({ showrooms, liveQuotes });
});

router.post('/admin/reset', async (req, res) => {
  if (process.env.ALLOW_RESET === 'false') throw new HttpError(403, 'Resetting is turned off on this server.');
  const counts = await seed({ wipe: true });
  res.json({ ok: true, ...counts });
});

module.exports = router;
