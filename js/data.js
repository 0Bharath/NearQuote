/* NearQuote demo data.
 * All showroom names are fictional and all prices are illustrative demo values,
 * not real dealer quotes. Brand and model names are used only to identify vehicles.
 */

// Chennai areas with approximate centre points (lat, lng)
const AREAS = [
  { name: 'Adyar', pin: '600020', lat: 13.0012, lng: 80.2565 },
  { name: 'Ambattur', pin: '600053', lat: 13.1143, lng: 80.1548 },
  { name: 'Anna Nagar', pin: '600040', lat: 13.0850, lng: 80.2101 },
  { name: 'Chromepet', pin: '600044', lat: 12.9516, lng: 80.1462 },
  { name: 'Egmore', pin: '600008', lat: 13.0732, lng: 80.2609 },
  { name: 'Guindy', pin: '600032', lat: 13.0067, lng: 80.2206 },
  { name: 'Kodambakkam', pin: '600024', lat: 13.0524, lng: 80.2255 },
  { name: 'Medavakkam', pin: '600100', lat: 12.9171, lng: 80.1923 },
  { name: 'Mylapore', pin: '600004', lat: 13.0368, lng: 80.2676 },
  { name: 'Nungambakkam', pin: '600034', lat: 13.0569, lng: 80.2425 },
  { name: 'OMR Thoraipakkam', pin: '600097', lat: 12.9416, lng: 80.2362 },
  { name: 'Pallikaranai', pin: '600100', lat: 12.9349, lng: 80.2137 },
  { name: 'Perambur', pin: '600011', lat: 13.1210, lng: 80.2329 },
  { name: 'Perungudi', pin: '600096', lat: 12.9654, lng: 80.2461 },
  { name: 'Porur', pin: '600116', lat: 13.0382, lng: 80.1565 },
  { name: 'Sholinganallur', pin: '600119', lat: 12.9010, lng: 80.2279 },
  { name: 'T. Nagar', pin: '600017', lat: 13.0418, lng: 80.2341 },
  { name: 'Tambaram', pin: '600045', lat: 12.9249, lng: 80.1000 },
  { name: 'Vadapalani', pin: '600026', lat: 13.0500, lng: 80.2121 },
  { name: 'Velachery', pin: '600042', lat: 12.9815, lng: 80.2180 },
];

// Vehicle catalogue. exShowroom values are illustrative (₹).
// The vehicle catalogue (CATALOGUE) lives in js/vehicles.js

// Fictional dealer name parts
const DEALER_PREFIX = ['Sri Murugan', 'Lakshmi', 'Kaveri', 'Marina', 'Pallava', 'Chola Coast', 'Ganga', 'Annamalai',
  'Vaigai', 'Sapthagiri', 'Bharani', 'Kapaleeswarar', 'Meenakshi', 'Thamarai', 'Pongal', 'Senthil', 'Kumaran', 'Nila'];
const DEALER_SUFFIX = ['Motors', 'Automobiles', 'Auto World', 'Wheels', 'Autos', 'Motor Point', 'Drive', 'Mobility'];

// Deterministic random so the demo looks the same every load
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function roundTo(n, step) { return Math.round(n / step) * step; }

function isoDate(d) { return d.toISOString().slice(0, 10); }

function variantKey(type, brand, model, variant) { return [type, brand, model, variant].join('|'); }

// Build demo branches and quotes. The SERVER runs this (server/seed.js) to fill an empty MongoDB database.
function buildSeedData() {
  const rnd = seeded(20261204);
  const branches = [];
  const quotes = [];
  let bId = 1;
  let qId = 1001;
  const today = new Date();

  for (const type of ['car', 'bike']) {
    for (const brand of Object.keys(CATALOGUE[type])) {
      // 5–8 branches per brand across Chennai
      const count = 5 + Math.floor(rnd() * 4);
      const usedAreas = new Set();
      for (let i = 0; i < count; i++) {
        let area;
        do { area = AREAS[Math.floor(rnd() * AREAS.length)]; } while (usedAreas.has(area.name) && usedAreas.size < AREAS.length);
        usedAreas.add(area.name);
        const name = `${DEALER_PREFIX[Math.floor(rnd() * DEALER_PREFIX.length)]} ${DEALER_SUFFIX[Math.floor(rnd() * DEALER_SUFFIX.length)]}`;
        const branch = {
          id: 'B' + (bId++),
          dealer: name,
          brand,
          type,
          area: area.name,
          address: `${10 + Math.floor(rnd() * 180)}, Main Road, ${area.name}, Chennai ${area.pin}`,
          lat: area.lat + (rnd() - 0.5) * 0.018,
          lng: area.lng + (rnd() - 0.5) * 0.018,
          phone: '+91 9' + String(Math.floor(100000000 + rnd() * 899999999)),
          hours: '9:30 AM – 8:00 PM',
          serviceKm: 25,
          verified: true,
          rating: (3.8 + rnd() * 1.1).toFixed(1),
        };
        branches.push(branch);

        // Dealer personality: how generous they are
        const generosity = rnd();
        const pushesAccessories = rnd() > 0.45;
        const chargesHandling = rnd() > 0.55;

        // each demo branch quotes about 8 of its brand's variants, so browser storage stays small
        const brandVariants = Object.values(CATALOGUE[type][brand]).reduce((n, list) => n + list.length, 0);
        const keep = Math.min(0.88, 8 / brandVariants);
        for (const model of Object.keys(CATALOGUE[type][brand])) {
          for (const vr of CATALOGUE[type][brand][model]) {
            if (vr.added || rnd() > keep) continue;
            const ex = vr.ex;
            const isCar = type === 'car';
            const ev = vr.fuel === 'Electric';
            const rtoRate = ev ? 0.0 : isCar ? (ex > 1000000 ? 0.15 : 0.10) : (ex > 100000 ? 0.12 : 0.10);
            const rto = roundTo(ex * rtoRate + (isCar ? 4500 : 1200), 10);
            const insurance = roundTo(ex * (isCar ? 0.028 + rnd() * 0.012 : 0.065 + rnd() * 0.03), 10);
            const accessories = pushesAccessories ? roundTo(isCar ? 12000 + rnd() * 26000 : 1500 + rnd() * 4000, 100) : 0;
            const warranty = rnd() > 0.5 ? roundTo(isCar ? 9000 + rnd() * 9000 : 900 + rnd() * 1200, 100) : 0;
            const handling = chargesHandling ? roundTo(isCar ? 3000 + rnd() * 7000 : 500 + rnd() * 1500, 100) : 0;
            const others = isCar ? [{ name: 'FASTag', amount: 600 }] : [];
            if (isCar && ex > 1000000) others.push({ name: 'TCS (1%)', amount: roundTo(ex * 0.01, 10) });

            const discounts = [];
            const cashMax = isCar ? ex * 0.045 : ex * 0.03;
            const cash = roundTo(cashMax * generosity * (0.5 + rnd() * 0.5), 500);
            if (cash > 0) discounts.push({ name: 'Cash discount', amount: cash, conditional: false });
            if (rnd() > 0.4) discounts.push({ name: 'Exchange bonus', amount: roundTo(isCar ? 10000 + rnd() * 30000 : 1000 + rnd() * 3000, 500), conditional: true, condition: 'When you exchange an old vehicle' });
            if (rnd() > 0.5) discounts.push({ name: 'Corporate discount', amount: roundTo(isCar ? 3000 + rnd() * 9000 : 500 + rnd() * 1500, 500), conditional: true, condition: 'Employees of listed companies' });
            if (rnd() > 0.75) discounts.push({ name: 'Year-end offer', amount: roundTo(isCar ? 5000 + rnd() * 15000 : 500 + rnd() * 2000, 500), conditional: false });

            const updatedDaysAgo = Math.floor(rnd() * 9);
            const updated = new Date(today.getTime() - updatedDaysAgo * 864e5 - rnd() * 864e5 * 0.9);
            const validTo = new Date(today.getTime() + (5 + Math.floor(rnd() * 25)) * 864e5);

            quotes.push({
              id: 'Q' + (qId++),
              branchId: branch.id,
              type, brand, model,
              variant: vr.v,
              fuel: vr.fuel,
              tx: vr.tx,
              colour: 'Standard',
              lines: {
                exShowroom: ex,
                rto,
                insurance,
                insuranceType: isCar ? (rnd() > 0.5 ? 'Comprehensive + Zero-dep' : 'Comprehensive') : 'Comprehensive (1+5 yr)',
                accessories,
                warranty,
                handling,
                others,
              },
              discounts,
              validFrom: isoDate(updated),
              validTo: isoDate(validTo),
              stock: rnd() > 0.2 ? 'In stock' : `${2 + Math.floor(rnd() * 6)} weeks waiting`,
              updatedAt: updated.toISOString(),
            });
          }
        }
      }
    }
  }
  return { branches, quotes };
}
