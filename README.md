# NearQuote – Showroom quotes near you (web prototype)

Buyers in Chennai compare itemised on-road quotes for cars and bikes from every showroom within a radius they choose (default 5 km, extendable). Showrooms post quotes vehicle by vehicle, with discounts.

## Run it

The app has a Node.js server (REST API) and stores its data in MongoDB. You need Node.js 18+ and a MongoDB database: a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) cluster, or MongoDB installed locally.

```bash
cd NearQuote_Vehicle_Quotation_App
cp .env.example .env      # then set MONGODB_URI in .env
npm install
npm start
```

Open http://localhost:8765. On the first start the server fills the empty database with demo showrooms and quotes. An internet connection is needed for fonts and the map.

Step-by-step guides in plain English are in [docs/](docs/):

| Guide | What's in it |
| --- | --- |
| [01_OVERVIEW.txt](docs/01_OVERVIEW.txt) | How the browser, server and MongoDB fit together; words explained |
| [02_RUN_ON_YOUR_COMPUTER.txt](docs/02_RUN_ON_YOUR_COMPUTER.txt) | Install, start, check, fix common errors |
| [03_MONGODB_AND_HOSTING.txt](docs/03_MONGODB_AND_HOSTING.txt) | Collections and indexes, MongoDB Atlas setup, hosting on Render / Railway / a VPS |
| [04_REST_API.txt](docs/04_REST_API.txt) | Every API endpoint with examples |
| [05_WHAT_I_CHANGED_STEP_BY_STEP.txt](docs/05_WHAT_I_CHANGED_STEP_BY_STEP.txt) | Each change next to the reason for it |

## Try it

| Who | Where | What to do |
| --- | --- | --- |
| Buyer | Home page | Pick Car → Hyundai → Creta, type `Velachery`, keep 5 km, tap **Find best quotes**. Tap **Extend to 10 km**, open a quote, toggle optional lines, tick 2–4 quotes and **Compare**, tap **Show map**. |
| Showroom | **For showrooms** | Pick any branch, tap **Send OTP**, enter `1234`. Add a quote, try **Copy** to another variant, select quotes for bulk **Extend validity** or **Set cash discount**. Buyer visit requests appear under **Leads**. |
| Showroom location | **For showrooms → Branch profile** (or the **Register** form) | Paste the showroom's Google Maps link (in Google Maps: **Share → Copy link**), or tap **I'm at the showroom** to use the device's location. A link with coordinates moves the showroom's pin, so distances and the map are exact. Buyers then tap **Directions** on a quote to open Google Maps navigation. |
| Price report | Open any quote → **Showroom asked a different price? Report it with a photo** | Enter the price asked, your mobile and a photo of the showroom's quotation. One report per mobile per showroom. A showroom with **more than 3 reports is blocked**: its quotes are hidden and it can't publish. Showrooms see each report with the photo under **Reports**. |
| New showroom | **For showrooms → Register** | Fill the form; the demo approves the branch immediately. |

**Reset demo data** (footer of the home page) restores the starting data for everyone. Set `ALLOW_RESET=false` on a public server.

**Black-and-white mode** is on by default: greyscale background video and neutral greys, with the orange brand colour kept for buttons and highlights. The half-circle **B&W** button in the top bar switches to the colour version, and the browser remembers the choice.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page shell |
| `css/styles.css` | All styles (dark theme, mobile first) |
| `assets/video/race-drift.webm` | Home page background: real drifting footage, 1080p VP9, 10.7 s loop, 7 MB. Plays muted and looped, pauses off the home page and when the tab is hidden; reduced-motion users see the poster still |
| `assets/video/race-drift-poster.jpg` | Still frame shown before the video loads |
| `js/race.js` | Original canvas racing animation, now the fallback when the browser can't play WebM or the video fails to load |
| `js/vehicles.js` | Vehicle catalogue: cars and two-wheelers sold in India, one line per variant (`Name|Fuel|Gearbox|Ex-showroom ₹`). Edit this file to add or change vehicles. Showrooms can also add a missing model or variant from the quote form (**+ Add a model/variant not listed**) |
| `js/data.js` | Chennai areas, demo showroom and quote generator (the server runs it to fill an empty database) |
| `js/shared.js` | Price maths, distance (haversine) and Indian number formatting, used by both the browser and the server |
| `js/store.js` | API client: every call the browser makes to the server, plus the showroom's login token |
| `js/app.js` | Screens and routing: home search, results, quote detail, compare, map, showroom portal, quote form |
| `server/index.js` | Server entry point: connects to MongoDB, seeds demo data if empty, serves the API and the site |
| `server/db.js` | MongoDB connection, indexes (2dsphere geo index, unique keys, login expiry), id counters |
| `server/routes/` | REST API, one file per resource: `auth`, `branches`, `me`, `quotes`, `leads`, `reports`, `catalogue`, `misc`, plus `seo` (robots.txt, sitemap.xml and plain-HTML price pages under `/on-road-price` for search engines) |
| `server/auth.js`, `server/util.js`, `server/seed.js`, `server/frontend-code.js` | Login tokens, input checks, demo data, reuse of the browser's catalogue and price code |
| `.env.example` | Settings template: MongoDB address, port, demo OTP, reset switch |

## Credits

Background video: [“Drifting”](https://commons.wikimedia.org/wiki/File:Drifting.webm) by High Resolution Database, licensed [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Cut to 39.7–50.4 s (lossless, no re-encode). The credit also appears in the home page footer; keep it if the video stays.

## Demo vs production

- Showroom names are fictional and prices are illustrative.
- Data lives in MongoDB behind the REST API, so every buyer and showroom shares it. Showroom searches use a MongoDB 2dsphere index.
- OTP is fixed (`DEMO_OTP`, default `1234`). Production needs a real SMS/WhatsApp OTP provider, and rate limits on login and reports.
- Report photos are stored in MongoDB. With many reports, move them to file storage (S3, Cloudinary) and keep only the link.
- Map tiles come from OpenStreetMap's free servers, which are for light use only. Production needs a paid tile provider.
- Short Google Maps share links (`maps.app.goo.gl/...`) can't be read in the browser, so buyers open the link itself and tap Directions there. A backend can follow the redirect to get exact coordinates.
- Catalogue prices are approximate and the list reflects models on sale as of late 2025; review it before launch. The base catalogue is `js/vehicles.js`; showroom-added variants are stored in MongoDB and go live straight away. In production they should wait for admin approval.
- Price reports block a showroom automatically here. In production, verify the buyer's number by OTP and have an admin review the photos before blocking, so a competitor can't get a showroom removed with fake reports.
- Showroom verification is automatic here; production needs admin review of GSTIN and dealer code.

The full requirements are in the Business Requirements Document (shared separately).
