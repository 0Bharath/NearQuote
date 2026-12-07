#!/usr/bin/env node
/* NearQuote Dynamic Showroom Outreach Sender
 *
 * Sends SEPARATE, dynamically personalised quotation-request emails to each
 * Chennai showroom (never CC/BCC bulk blasts).
 *
 * Safety-first defaults:
 *   - Runs in --dry-run mode by default (renders HTML + text previews into
 *     outreach/previews/ and prints a plan without sending any email).
 *   - Requires --send to actually dispatch via SMTP.
 *   - Deduplicates dealer groups that share one central email across branches
 *     (consolidating their Chennai areas into one clean email) unless --per-branch is set.
 *   - Records every sent email in outreach/sent-log.json so re-runs never double-send.
 *
 * Usage:
 *   node outreach/send.js                                  # dry-run preview of all rows with emails
 *   node outreach/send.js --brand Hyundai --limit 5        # preview up to 5 Hyundai emails
 *   node outreach/send.js --verify-smtp                    # test SMTP credentials in .env
 *   node outreach/send.js --send --to-test you@gmail.com --limit 3
 *   node outreach/send.js --send --brand Tata --limit 10   # send up to 10 live Tata emails
 *   node outreach/send.js --send --delay-ms 4000           # send all pending emails, 4s apart
 */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { parseCsv } = require('./csv');
const { buildQuotationEmail } = require('./template');

const DIR = __dirname;
const DEFAULT_CSV = path.join(DIR, 'showrooms.csv');
const DEFAULT_LOG = path.join(DIR, 'sent-log.json');
const PREVIEW_DIR = path.join(DIR, 'previews');
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function parseArgs(argv) {
  const opts = {
    send: false,
    verifySmtp: false,
    perBranch: false,
    force: false,
    retryFailed: false,
    file: DEFAULT_CSV,
    logFile: DEFAULT_LOG,
    type: null,
    brands: null,
    area: null,
    confidence: null,
    limit: Infinity,
    delayMs: 3500,
    toTest: null,
    help: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const next = () => {
      if (i + 1 >= argv.length) throw new Error(`Missing value after ${a}`);
      return argv[++i];
    };
    if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--send') opts.send = true;
    else if (a === '--dry-run') opts.send = false;
    else if (a === '--verify-smtp') opts.verifySmtp = true;
    else if (a === '--per-branch') opts.perBranch = true;
    else if (a === '--force') opts.force = true;
    else if (a === '--retry-failed') opts.retryFailed = true;
    else if (a === '--file') opts.file = path.resolve(next());
    else if (a === '--log') opts.logFile = path.resolve(next());
    else if (a === '--type') opts.type = next().toLowerCase();
    else if (a === '--brand') opts.brands = next().split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
    else if (a === '--area') opts.area = next().toLowerCase();
    else if (a === '--confidence') opts.confidence = next().split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
    else if (a === '--limit') opts.limit = Math.max(0, Number(next()));
    else if (a === '--delay-ms') opts.delayMs = Math.max(0, Number(next()));
    else if (a === '--to-test') opts.toTest = next().trim();
    else throw new Error(`Unknown option: ${a} (run with --help)`);
  }
  return opts;
}

function printHelp() {
  console.log(`NearQuote Dynamic Showroom Outreach Sender

Usage:
  node outreach/send.js [options]

Modes:
  (default) / --dry-run    Render every email to outreach/previews/ without sending
  --verify-smtp            Verify SMTP connection & credentials from .env
  --send                   Send emails individually via SMTP (one To: per showroom)

Filters & controls:
  --type car|bike          Only cars or only two-wheelers
  --brand "Hyundai,Tata"   Comma-separated brand names (case-insensitive)
  --area "Velachery"       Match Chennai locality substring
  --confidence list        Filter email_confidence (e.g. official_site,dealer_site)
  --limit N                Max emails to process in this run (useful for daily batching)
  --to-test you@mail.com   Redirect live --send emails to your own address for testing
  --delay-ms 3500          Delay between live emails in ms (default: 3500 + small jitter)
  --per-branch             Send per CSV row instead of consolidating branches sharing an email
  --force                  Re-send even if already logged as sent in sent-log.json
  --retry-failed           Only process recipients whose previous attempt failed
  --file path/to.csv       Use a custom showroom directory CSV
`);
}

function loadSentLog(logPath) {
  if (!fs.existsSync(logPath)) return {};
  try {
    return JSON.parse(fs.readFileSync(logPath, 'utf8'));
  } catch {
    return {};
  }
}

function saveSentLog(logPath, log) {
  fs.writeFileSync(logPath, JSON.stringify(log, null, 2) + '\n', 'utf8');
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function slug(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'item';
}

/**
 * Group CSV rows into individual send targets.
 * By default, multiple branches of the same brand sharing one central email
 * are consolidated into ONE email mentioning all of their Chennai areas,
 * preventing duplicate spam to the same dealership inbox.
 */
function buildTargets(rows, perBranch) {
  if (perBranch) {
    return rows.map((r, idx) => ({
      key: `${r.email.toLowerCase()}|${r.type}|${r.brand}|${r.dealer}|${r.area}|${idx}`,
      email: r.email.trim(),
      dealer: r.dealer,
      dealers: [r.dealer],
      brand: r.brand,
      type: r.type,
      areas: [r.area].filter(Boolean),
      contactName: r.contact_name || '',
      customModels: r.models_override || '',
      confidence: r.email_confidence || '',
      phones: [r.phone].filter(Boolean),
    }));
  }

  const map = new Map();
  for (const r of rows) {
    const emailKey = r.email.trim().toLowerCase();
    const key = `${emailKey}|${r.type}|${r.brand}`;
    if (!map.has(key)) {
      map.set(key, {
        key,
        email: r.email.trim(),
        dealer: r.dealer,
        dealers: [r.dealer],
        brand: r.brand,
        type: r.type,
        areas: r.area ? [r.area] : [],
        contactName: r.contact_name || '',
        customModels: r.models_override || '',
        confidence: r.email_confidence || '',
        phones: r.phone ? [r.phone] : [],
      });
    } else {
      const t = map.get(key);
      if (r.dealer && !t.dealers.includes(r.dealer)) t.dealers.push(r.dealer);
      if (r.area && !t.areas.includes(r.area)) t.areas.push(r.area);
      if (r.phone && !t.phones.includes(r.phone)) t.phones.push(r.phone);
      if (!t.contactName && r.contact_name) t.contactName = r.contact_name;
    }
  }
  return [...map.values()];
}

function createTransporter() {
  const nodemailer = require('nodemailer');
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;

  if (!host || !user || !pass) {
    throw new Error(
      'Missing SMTP settings in .env. Set SMTP_HOST, SMTP_PORT, SMTP_USER, and SMTP_PASS (see outreach/README.md).'
    );
  }
  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });
}

function getSenderConfig() {
  const fromEmail = process.env.OUTREACH_FROM_EMAIL || process.env.SMTP_USER || 'hello@nearquote.in';
  const fromName = process.env.OUTREACH_FROM_NAME || 'NearQuote Chennai';
  return {
    fromHeader: `"${fromName.replace(/"/g, '')}" <${fromEmail}>`,
    replyTo: process.env.OUTREACH_REPLY_TO || fromEmail,
    senderName: process.env.OUTREACH_SENDER_NAME || fromName,
    senderRole: process.env.OUTREACH_SENDER_ROLE || 'Dealer Partnerships, NearQuote',
    senderPhone: process.env.OUTREACH_SENDER_PHONE || '',
    siteUrl: process.env.SITE_URL || 'https://nearquote.in',
  };
}

function writePreviewGallery(previews) {
  fs.mkdirSync(PREVIEW_DIR, { recursive: true });
  const rowsHtml = previews.map((p, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>${p.type}</td>
      <td><strong>${p.brand}</strong></td>
      <td>${p.dealer}</td>
      <td>${p.areaText}</td>
      <td><code>${p.email}</code></td>
      <td><a href="${p.htmlFile}">HTML</a> &middot; <a href="${p.txtFile}">Text</a></td>
    </tr>`).join('');

  const indexHtml = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>NearQuote Outreach Previews (${previews.length})</title>
<style>
  body { font-family: system-ui, sans-serif; margin: 24px; color: #111827; background: #f9fafb; }
  h1 { margin: 0 0 8px; }
  p { color: #4b5563; margin: 0 0 18px; }
  table { border-collapse: collapse; width: 100%; background: #fff; border: 1px solid #e5e7eb; font-size: 14px; }
  th, td { padding: 10px 12px; border-bottom: 1px solid #e5e7eb; text-align: left; }
  th { background: #111827; color: #fff; }
  tr:hover td { background: #fff7ed; }
  a { color: #ea580c; font-weight: 600; text-decoration: none; }
</style></head>
<body>
  <h1>NearQuote Outreach Previews (${previews.length} separate emails)</h1>
  <p>Generated on ${new Date().toLocaleString('en-IN')}. Every showroom gets its own individually addressed email.</p>
  <table>
    <thead><tr><th>#</th><th>Type</th><th>Brand</th><th>Dealer</th><th>Area(s)</th><th>Recipient Email</th><th>Preview</th></tr></thead>
    <tbody>${rowsHtml}</tbody>
  </table>
</body></html>`;
  fs.writeFileSync(path.join(PREVIEW_DIR, 'index.html'), indexHtml, 'utf8');
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) return printHelp();

  if (opts.verifySmtp) {
    const transporter = createTransporter();
    await transporter.verify();
    console.log('SMTP connection verified successfully.');
    return;
  }

  if (!fs.existsSync(opts.file)) {
    throw new Error(`Showroom directory not found: ${opts.file}`);
  }

  const allRows = parseCsv(fs.readFileSync(opts.file, 'utf8'));
  const validRows = allRows.filter(r => {
    if ((r.status || '').toLowerCase() === 'skip' || (r.status || '').toLowerCase() === 'unsubscribed') return false;
    if (!r.email || !EMAIL_RE.test(r.email.trim())) return false;
    if (opts.type && (r.type || '').toLowerCase() !== opts.type) return false;
    if (opts.brands && !opts.brands.includes((r.brand || '').toLowerCase())) return false;
    if (opts.area && !(r.area || '').toLowerCase().includes(opts.area)) return false;
    if (opts.confidence && !opts.confidence.includes((r.email_confidence || '').toLowerCase())) return false;
    return true;
  });

  const missingEmailCount = allRows.filter(r => !r.email || !EMAIL_RE.test(r.email.trim())).length;
  const targets = buildTargets(validRows, opts.perBranch);
  const sentLog = loadSentLog(opts.logFile);

  const queue = targets.filter(t => {
    const prev = sentLog[t.key];
    if (opts.retryFailed) return prev && prev.status === 'failed';
    if (!opts.force && !opts.toTest && prev && prev.status === 'sent') return false;
    return true;
  }).slice(0, opts.limit);

  console.log(`Directory: ${path.relative(process.cwd(), opts.file)}`);
  console.log(`Rows total: ${allRows.length} | Rows without email: ${missingEmailCount} | Matching rows with email: ${validRows.length}`);
  console.log(`Unique outreach emails (${opts.perBranch ? 'per-branch' : 'consolidated by email+brand'}): ${targets.length} | Queued for this run: ${queue.length}`);

  if (queue.length === 0) {
    console.log('Nothing to process (all matching recipients already sent, or none matched filters).');
    return;
  }

  const sender = getSenderConfig();

  if (!opts.send) {
    // DRY-RUN MODE: write individual previews to outreach/previews/
    fs.rmSync(PREVIEW_DIR, { recursive: true, force: true });
    fs.mkdirSync(PREVIEW_DIR, { recursive: true });

    const previews = [];
    for (let i = 0; i < queue.length; i++) {
      const t = queue[i];
      const mail = buildQuotationEmail(t, sender);
      const base = `${String(i + 1).padStart(3, '0')}_${slug(t.type)}_${slug(t.brand)}_${slug(t.dealer)}`;
      const htmlFile = `${base}.html`;
      const txtFile = `${base}.txt`;

      fs.writeFileSync(path.join(PREVIEW_DIR, htmlFile), mail.html, 'utf8');
      fs.writeFileSync(
        path.join(PREVIEW_DIR, txtFile),
        `From: ${sender.fromHeader}\nTo: ${t.email}\nReply-To: ${sender.replyTo}\nSubject: ${mail.subject}\n\n${mail.text}\n`,
        'utf8'
      );
      previews.push({ ...t, areaText: mail.areaText, htmlFile, txtFile });
    }
    writePreviewGallery(previews);

    console.log(`\nDRY RUN complete — NO emails were sent.`);
    console.log(`Generated ${previews.length} individual email previews in: ${path.relative(process.cwd(), PREVIEW_DIR)}/index.html`);
    console.log(`Sample (first 5):`);
    for (const p of previews.slice(0, 5)) {
      console.log(`  - [${p.type}/${p.brand}] ${p.dealer} (${p.areaText}) -> ${p.email}`);
    }
    console.log(`\nNext steps:`);
    console.log(`  1. Open outreach/previews/index.html in a browser to review the personalised emails.`);
    console.log(`  2. Configure SMTP_* and OUTREACH_* variables in .env and run: npm run outreach:verify`);
    console.log(`  3. Test on your own inbox first: node outreach/send.js --send --to-test your@email.com --limit 2`);
    console.log(`  4. Send in batches: node outreach/send.js --send --limit 25`);
    return;
  }

  // LIVE SEND MODE
  if (opts.toTest && !EMAIL_RE.test(opts.toTest)) {
    throw new Error(`Invalid --to-test email address: ${opts.toTest}`);
  }
  const transporter = createTransporter();
  await transporter.verify();
  console.log(`\nSMTP verified. Sending ${queue.length} separate email(s)${opts.toTest ? ` [TEST REDIRECT -> ${opts.toTest}]` : ''}...\n`);

  let sentCount = 0;
  let failCount = 0;

  for (let i = 0; i < queue.length; i++) {
    const t = queue[i];
    const mail = buildQuotationEmail(t, sender);
    const to = opts.toTest || t.email;
    const subject = opts.toTest ? `[TEST -> ${t.email}] ${mail.subject}` : mail.subject;

    try {
      const info = await transporter.sendMail({
        from: sender.fromHeader,
        to,
        replyTo: sender.replyTo,
        subject,
        text: mail.text,
        html: mail.html,
        headers: {
          'X-NearQuote-Brand': t.brand,
          'X-NearQuote-Type': t.type,
        },
      });
      sentCount++;
      console.log(`[${i + 1}/${queue.length}] SENT   ${to}  (${t.brand} — ${t.dealer}, ${mail.areaText}) id=${info.messageId}`);

      if (!opts.toTest) {
        sentLog[t.key] = {
          status: 'sent',
          email: t.email,
          brand: t.brand,
          type: t.type,
          dealer: t.dealer,
          areas: t.areas,
          subject: mail.subject,
          messageId: info.messageId,
          at: new Date().toISOString(),
        };
        saveSentLog(opts.logFile, sentLog);
      }
    } catch (err) {
      failCount++;
      console.error(`[${i + 1}/${queue.length}] FAILED ${to}  (${t.brand} — ${t.dealer}): ${err.message}`);
      if (!opts.toTest) {
        sentLog[t.key] = {
          status: 'failed',
          email: t.email,
          brand: t.brand,
          type: t.type,
          dealer: t.dealer,
          areas: t.areas,
          error: err.message,
          at: new Date().toISOString(),
        };
        saveSentLog(opts.logFile, sentLog);
      }
    }

    if (i < queue.length - 1 && opts.delayMs > 0) {
      const jitter = Math.floor(Math.random() * 1200);
      await sleep(opts.delayMs + jitter);
    }
  }

  console.log(`\nDone. Sent: ${sentCount}, Failed: ${failCount}.`);
  if (!opts.toTest) console.log(`Log saved to ${path.relative(process.cwd(), opts.logFile)}`);
}

main().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
