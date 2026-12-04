# NearQuote – Showroom quotes near you (web prototype)

Buyers in Chennai compare itemised on-road quotes for cars and bikes from every showroom within a radius they choose (default 5 km, extendable). Showrooms post quotes vehicle by vehicle, with discounts.

## Run it

```bash
cd NearQuote_Vehicle_Quotation_App
python3 -m http.server 8765
```

Open http://localhost:8765. No build step and no install. An internet connection is needed for fonts and the map.

## Try it

| Who | Where | What to do |
| --- | --- | --- |
| Buyer | Home page | Pick Car → Hyundai → Creta, type `Velachery`, keep 5 km, tap **Find best quotes**. Tap **Extend to 10 km**, open a quote, toggle optional lines, tick 2–4 quotes and **Compare**, tap **Show map**. |
| Showroom | **For showrooms** | Pick any branch, tap **Send OTP**, enter `1234`. Add a quote, try **Copy** to another variant, select quotes for bulk **Extend validity** or **Set cash discount**. Buyer visit requests appear under **Leads**. |
| Showroom location | **For showrooms → Branch profile** (or the **Register** form) | Paste the showroom's Google Maps link (in Google Maps: **Share → Copy link**), or tap **I'm at the showroom** to use the device's location. A link with coordinates moves the showroom's pin, so distances and the map are exact. Buyers then tap **Directions** on a quote to open Google Maps navigation. |
| Price report | Open any quote → **Showroom asked a different price? Report it with a photo** | Enter the price asked, your mobile and a photo of the showroom's quotation. One report per mobile per showroom. A showroom with **more than 3 reports is blocked**: its quotes are hidden and it can't publish. Showrooms see each report with the photo under **Reports**. |
| New showroom | **For showrooms → Register** | Fill the form; the demo approves the branch immediately. |

**Reset demo data** (footer of the home page) restores the starting data.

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
| `js/data.js` | Chennai areas, demo showroom and quote generator |
| `js/store.js` | Demo data store (browser localStorage), price maths, distance (haversine), Indian number formatting |
| `js/app.js` | Screens and routing: home search, results, quote detail, compare, map, showroom portal, quote form |

## Credits

Background video: [“Drifting”](https://commons.wikimedia.org/wiki/File:Drifting.webm) by High Resolution Database, licensed [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Cut to 39.7–50.4 s (lossless, no re-encode). The credit also appears in the home page footer; keep it if the video stays.

## Demo vs production

- Showroom names are fictional and prices are illustrative.
- Data lives in the browser (localStorage). Production needs a backend API and a database with a geospatial index (PostGIS or MongoDB 2dsphere).
- OTP is fixed at `1234`. Production needs a real SMS/WhatsApp OTP provider.
- Map tiles come from OpenStreetMap's free servers, which are for light use only. Production needs a paid tile provider.
- Short Google Maps share links (`maps.app.goo.gl/...`) can't be read in the browser, so buyers open the link itself and tap Directions there. A backend can follow the redirect to get exact coordinates.
- Catalogue prices are approximate and the list reflects models on sale as of late 2025; review it before launch. In production the catalogue lives in the database, and showroom-added variants wait for admin approval.
- Price reports block a showroom automatically here. In production, verify the buyer's number by OTP and have an admin review the photos before blocking, so a competitor can't get a showroom removed with fake reports.
- Showroom verification is automatic here; production needs admin review of GSTIN and dealer code.

The full requirements are in the Business Requirements Document (shared separately).
