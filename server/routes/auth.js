/* /api/auth  –  showroom login with an OTP
 *   POST /api/auth/otp      { branchId }        -> "OTP sent"
 *   POST /api/auth/login    { branchId, otp }   -> { token, branch }
 *   POST /api/auth/logout   (logged in)         -> 204 No Content
 */
const express = require('express');
const { col } = require('../db');
const { createSession, requireShowroom } = require('../auth');
const { HttpError, publicBranch } = require('../util');

const router = express.Router();
const DEMO_OTP = () => process.env.DEMO_OTP || '1234';

async function findBranch(branchId) {
  const branch = await col('branches').findOne({ id: String(branchId || '') });
  if (!branch) throw new HttpError(404, 'Showroom branch not found.');
  return branch;
}

router.post('/otp', async (req, res) => {
  await findBranch(req.body.branchId);
  // Production: send a real OTP by SMS/WhatsApp to the branch's registered mobile here.
  res.json({ sent: true, hint: `OTP sent (demo: ${DEMO_OTP()})` });
});

router.post('/login', async (req, res) => {
  const branch = await findBranch(req.body.branchId);
  if (String(req.body.otp || '') !== DEMO_OTP()) throw new HttpError(401, `Wrong OTP. In this demo the OTP is ${DEMO_OTP()}.`);
  const token = await createSession(branch.id);
  res.json({ token, branch: publicBranch(branch) });
});

router.post('/logout', requireShowroom, async (req, res) => {
  await col('sessions').deleteOne({ token: req.token });
  res.status(204).end();
});

module.exports = router;
