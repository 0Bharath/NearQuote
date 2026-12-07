# NearQuote — Chennai Showroom Outreach Kit

Reach every authorised car and two-wheeler showroom in Chennai with **separate, dynamically personalised quotation-request emails** (one `To:` per dealership — never CC/BCC blasts).

## What's inside

| File | Purpose |
| --- | --- |
| `outreach/showrooms.csv` | Master directory of **279 Chennai showroom outlets** across all **32 NearQuote brands** (18 car brands + 14 two-wheeler brands), with **275 verified public emails**, phones, addresses, `email_confidence`, and `source_url`. Open in Excel or Google Sheets to add/edit rows. |
| `outreach/brand-locators.json` | Official India dealer locator URLs for all 32 brands so you can keep adding newly opened Chennai branches. |
| `outreach/template.js` | Dynamic plain-text + HTML email builder. Automatically pulls each brand's real models from `js/vehicles.js` (`CATALOGUE`), personalises dealer name, Chennai area(s), vehicle category (car vs bike/scooter), insurance format, and NearQuote portal links. |
| `outreach/send.js` | Safe CLI sender using `nodemailer`. Defaults to `--dry-run`, deduplicates multi-branch central emails (consolidating areas into one polite email), rate-limits with jitter, and tracks progress in `outreach/sent-log.json` so re-runs never double-email anyone. |
| `outreach/csv.js` | Zero-dependency RFC-4180 CSV parser/writer. |

---

## Step 1: Preview all personalised emails (no SMTP needed)

```bash
npm run outreach:preview
```

This generates individual `.html` and `.txt` previews in `outreach/previews/` plus a browseable table at `outreach/previews/index.html`. **No emails are sent.**

You can preview a subset anytime:

```bash
node outreach/send.js --brand Hyundai
node outreach/send.js --type bike --area Velachery
node outreach/send.js --confidence official_site,dealer_site
```

---

## Step 2: Configure SMTP in `.env`

Copy the outreach settings from `.env.example` into your `.env` file:

```env
SITE_URL=https://your-nearquote-domain.com

# Gmail example (requires 2-Step Verification + a 16-char Google App Password)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=your-email@gmail.com
SMTP_PASS=xxxx xxxx xxxx xxxx

# Zoho Mail India alternative:
# SMTP_HOST=smtp.zoho.in
# SMTP_PORT=465
# SMTP_SECURE=true

OUTREACH_FROM_NAME=NearQuote Chennai
OUTREACH_FROM_EMAIL=your-email@gmail.com
OUTREACH_REPLY_TO=your-email@gmail.com
OUTREACH_SENDER_NAME=Your Name
OUTREACH_SENDER_ROLE=Founder, NearQuote Chennai
OUTREACH_SENDER_PHONE=+91 98XXXXXXXX
```

Verify your credentials without sending any mail:

```bash
npm run outreach:verify
```

---

## Step 3: Send a live test to your own inbox first

```bash
node outreach/send.js --send --to-test your-email@gmail.com --limit 3
```

`--to-test` redirects the emails to your own address and does **not** mark the showrooms as sent in `sent-log.json`.

---

## Step 4: Send to showrooms in safe daily batches

To protect sender reputation and stay comfortably within Gmail / Zoho daily sending limits, send in waves (e.g. 25–40 per day) rather than all 194 unique recipients at once:

```bash
# Day 1: First 25 verified official/dealer-site showrooms
node outreach/send.js --send --confidence official_site,dealer_site --limit 25

# Send a specific brand first
node outreach/send.js --send --brand "Hyundai,Maruti Suzuki" --limit 25

# Next batch (automatically skips anyone already recorded in outreach/sent-log.json)
node outreach/send.js --send --limit 30

# Retry only failed deliveries (if any bounced/timed out)
node outreach/send.js --send --retry-failed
```

### Useful flags

| Flag | What it does |
| --- | --- |
| `--dry-run` | Default mode. Generates previews in `outreach/previews/` without sending. |
| `--send` | Actually dispatches individual emails via SMTP. |
| `--type car\|bike` | Limit to car or two-wheeler showrooms. |
| `--brand "Tata,Kia"` | Comma-separated brand filter (case-insensitive). |
| `--area "OMR"` | Substring match on Chennai area. |
| `--confidence official_site,dealer_site` | Filter by email source confidence (`official_site`, `dealer_site`, `directory`). |
| `--limit N` | Cap emails processed in one run. |
| `--delay-ms 4000` | Base pause between emails in ms (default `3500` + random jitter). |
| `--per-branch` | Send one email per CSV row instead of consolidating branches that share a central email. |
| `--force` | Resend even if already marked `sent` in `outreach/sent-log.json`. |
| `--to-test me@example.com` | Send live test copies to your own inbox. |

---

## Managing `outreach/showrooms.csv`

- **Add a contact person's name**: Fill `contact_name` (e.g. `Mr. Rajesh`) and the greeting changes automatically from `Dear <Dealer> Sales Team` to `Dear Mr. Rajesh`.
- **Override models requested**: Fill `models_override` (e.g. `Creta, Venue, Exter`) if you want to ask a showroom for specific models.
- **Skip / opt-out a showroom**: Change `status` from `ready` to `skip` or `unsubscribed` — the sender will permanently exclude it.
- **Fill missing emails**: Filter `status = needs_email` (currently only 4 of 279 outlets) or check `outreach/brand-locators.json` to discover new branches.
