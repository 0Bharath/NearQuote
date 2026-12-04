/* NearQuote vehicle catalogue: cars and two-wheelers sold in India.
 * Edit this file to add or change vehicles; no other code changes are needed.
 * Each variant is 'Name|Fuel|Gearbox|Ex-showroom price in ₹' (Chennai, approximate, for the demo).
 *   Fuel: P Petrol, D Diesel, C CNG, E Electric, H Strong hybrid   Gearbox: M Manual, A Automatic
 * Variant names must be unique within a model. Showrooms can also add a missing model or variant
 * from the quote form; those additions are merged in at the bottom.
 */
const VEHICLES = {
  car: {
    'Maruti Suzuki': {
      'Alto K10': ['STD|P|M|370000', 'VXi|P|M|450000', 'VXi CNG|C|M|540000'],
      'S-Presso': ['STD|P|M|350000', 'VXi AGS|P|A|500000'],
      Celerio: ['LXi|P|M|470000', 'ZXi AGS|P|A|600000', 'VXi CNG|C|M|620000'],
      'Wagon R': ['LXi|P|M|500000', 'ZXi Plus AGS|P|A|680000', 'LXi CNG|C|M|590000'],
      Ignis: ['Sigma|P|M|520000', 'Alpha AGS|P|A|700000'],
      Swift: ['LXi|P|M|649000', 'VXi|P|M|729000', 'ZXi AMT|P|A|879000'],
      Dzire: ['LXi|P|M|630000', 'ZXi|P|M|800000', 'ZXi Plus AGS|P|A|930000'],
      Baleno: ['Sigma|P|M|666000', 'Zeta|P|M|826000', 'Alpha AGS|P|A|920000'],
      Fronx: ['Sigma|P|M|690000', 'Delta Plus|P|M|820000', 'Alpha Turbo AT|P|A|1180000'],
      Brezza: ['LXi|P|M|834000', 'VXi CNG|C|M|1029000', 'ZXi AT|P|A|1264000'],
      Ertiga: ['LXi|P|M|880000', 'VXi CNG|C|M|1070000', 'ZXi Plus AT|P|A|1300000'],
      XL6: ['Zeta|P|M|1160000', 'Alpha Plus AT|P|A|1460000'],
      'Grand Vitara': ['Sigma|P|M|1080000', 'Zeta CNG|C|M|1350000', 'Alpha Plus Hybrid|H|A|1950000'],
      Victoris: ['LXi|P|M|1050000', 'ZXi Plus AT|P|A|1650000', 'ZXi Plus Hybrid|H|A|1990000'],
      Jimny: ['Zeta|P|M|1270000', 'Alpha AT|P|A|1480000'],
      Invicto: ['Zeta Plus Hybrid|H|A|2490000', 'Alpha Plus Hybrid|H|A|2850000'],
      Eeco: ['5 Seater STD|P|M|520000', '5 Seater CNG|C|M|620000'],
    },
    Hyundai: {
      'Grand i10 Nios': ['Era|P|M|550000', 'Sportz AMT|P|A|750000', 'Sportz CNG|C|M|770000'],
      i20: ['Magna|P|M|750000', 'Asta|P|M|930000', 'Asta (O) IVT|P|A|1100000'],
      Aura: ['E|P|M|600000', 'S CNG|C|M|770000', 'SX(O)|P|M|850000'],
      Exter: ['EX|P|M|560000', 'SX AMT|P|A|830000', 'SX CNG|C|M|860000'],
      Venue: ['E|P|M|794000', 'S(O)|P|M|1000000', 'SX(O) Turbo DCT|P|A|1350000'],
      Verna: ['EX|P|M|1100000', 'SX IVT|P|A|1450000', 'SX(O) Turbo DCT|P|A|1700000'],
      Creta: ['E|P|M|1100000', 'SX|P|M|1539000', 'SX(O) Diesel AT|D|A|2015000'],
      'Creta Electric': ['Executive|E|A|1799000', 'Excellence LR|E|A|2450000'],
      Alcazar: ['Executive|P|M|1500000', 'Platinum Diesel AT|D|A|2050000', 'Signature Turbo DCT|P|A|2150000'],
      Tucson: ['Platinum|P|A|2900000', 'Signature Diesel AWD|D|A|3600000'],
    },
    Tata: {
      Tiago: ['XE|P|M|500000', 'XZ Plus|P|M|690000', 'XM CNG|C|M|680000'],
      'Tiago EV': ['XE MR|E|A|800000', 'XZ Plus LR|E|A|1100000'],
      Tigor: ['XE|P|M|600000', 'XZ Plus CNG|C|M|860000'],
      Altroz: ['Smart|P|M|690000', 'Accomplished DCA|P|A|1000000', 'Pure Diesel|D|M|900000'],
      Punch: ['Pure|P|M|600000', 'Adventure AMT|P|A|780000', 'Accomplished CNG|C|M|860000'],
      'Punch EV': ['Smart MR|E|A|990000', 'Empowered Plus LR|E|A|1450000'],
      Nexon: ['Smart|P|M|800000', 'Creative DCA|P|A|1150000', 'Fearless Plus Diesel|D|M|1400000'],
      'Nexon EV': ['Creative MR|E|A|1250000', 'Empowered Plus LR|E|A|1700000'],
      Curvv: ['Smart|P|M|1000000', 'Accomplished Diesel|D|M|1650000', 'Accomplished Plus A DCA|P|A|1800000'],
      'Curvv EV': ['Creative 45|E|A|1750000', 'Empowered Plus A 55|E|A|2200000'],
      Harrier: ['Smart|D|M|1500000', 'Fearless Plus AT|D|A|2550000'],
      'Harrier EV': ['Adventure 65|E|A|2150000', 'Empowered QWD 75|E|A|2850000'],
      Safari: ['Smart|D|M|1550000', 'Accomplished Plus AT|D|A|2600000'],
    },
    Mahindra: {
      'XUV 3XO': ['MX1|P|M|760000', 'AX5 Diesel|D|M|1200000', 'AX7 L Turbo AT|P|A|1500000'],
      Bolero: ['B4|D|M|880000', 'B6 (O)|D|M|980000'],
      'Bolero Neo': ['N4|D|M|900000', 'N10 (O)|D|M|1100000'],
      Thar: ['AX (O) Diesel|D|M|1150000', 'LX Petrol AT|P|A|1550000', 'LX Diesel 4x4 AT|D|A|1700000'],
      'Thar Roxx': ['MX1|P|M|1300000', 'AX5L Diesel AT|D|A|1900000', 'AX7L Diesel 4x4 AT|D|A|2300000'],
      'Scorpio Classic': ['S|D|M|1300000', 'S11|D|M|1650000'],
      'Scorpio N': ['Z2|P|M|1350000', 'Z8 Diesel AT|D|A|2100000', 'Z8L Diesel 4x4 AT|D|A|2400000'],
      XUV700: ['MX|P|M|1400000', 'AX5 Diesel|D|M|1900000', 'AX7L Diesel AT|D|A|2450000'],
      'BE 6': ['Pack One|E|A|1890000', 'Pack Three 79|E|A|2690000'],
      'XEV 9e': ['Pack One|E|A|2190000', 'Pack Three 79|E|A|3100000'],
    },
    Kia: {
      Sonet: ['HTE|P|M|800000', 'HTX Diesel|D|M|1150000', 'GTX Plus Turbo DCT|P|A|1450000'],
      Syros: ['HTK|P|M|900000', 'HTX Plus Diesel AT|D|A|1500000'],
      Seltos: ['HTE|P|M|1100000', 'HTX IVT|P|A|1550000', 'GTX Plus Diesel AT|D|A|2050000'],
      'Carens Clavis': ['HTE|P|M|1100000', 'HTX Plus Diesel AT|D|A|2000000'],
      Carnival: ['Limousine Plus|D|A|6390000'],
      EV6: ['GT Line AWD|E|A|6590000'],
    },
    Toyota: {
      Glanza: ['E|P|M|680000', 'G CNG|C|M|860000', 'V AMT|P|A|960000'],
      'Urban Cruiser Taisor': ['E|P|M|770000', 'V Turbo AT|P|A|1300000'],
      Rumion: ['S|P|M|1050000', 'V AT|P|A|1380000'],
      'Urban Cruiser Hyryder': ['E|P|M|1130000', 'S CNG|C|M|1360000', 'V Hybrid|H|A|2000000'],
      'Innova Crysta': ['GX|D|M|1990000', 'ZX|D|M|2670000'],
      'Innova Hycross': ['GX|P|A|1980000', 'VX Hybrid|H|A|2700000', 'ZX (O) Hybrid|H|A|3150000'],
      Fortuner: ['4x2 Petrol AT|P|A|3500000', '4x2 Diesel AT|D|A|3800000', 'Legender 4x4 AT|D|A|4800000'],
      Hilux: ['Standard 4x4|D|M|3100000', 'High 4x4 AT|D|A|3800000'],
      Camry: ['Elegant Hybrid|H|A|4800000'],
    },
    Honda: {
      Amaze: ['V|P|M|810000', 'VX CVT|P|A|1000000', 'ZX CVT|P|A|1120000'],
      City: ['SV|P|M|1200000', 'VX CVT|P|A|1500000', 'ZX CVT|P|A|1650000'],
      'City e:HEV': ['ZX Hybrid|H|A|2050000'],
      Elevate: ['SV|P|M|1190000', 'VX CVT|P|A|1500000', 'ZX CVT|P|A|1690000'],
    },
    Skoda: {
      Kylaq: ['Classic|P|M|790000', 'Signature AT|P|A|1150000', 'Prestige AT|P|A|1400000'],
      Kushaq: ['Classic|P|M|1100000', 'Signature AT|P|A|1550000', 'Prestige 1.5 DSG|P|A|1950000'],
      Slavia: ['Classic|P|M|1050000', 'Signature AT|P|A|1500000', 'Prestige 1.5 DSG|P|A|1900000'],
      Kodiaq: ['Sportline|P|A|4600000', 'L&K|P|A|4800000'],
    },
    Volkswagen: {
      Virtus: ['Comfortline|P|M|1150000', 'Highline AT|P|A|1550000', 'GT Plus DSG|P|A|1950000'],
      Taigun: ['Comfortline|P|M|1150000', 'Highline AT|P|A|1600000', 'GT Plus DSG|P|A|1950000'],
      'Tiguan R-Line': ['R-Line|P|A|4900000'],
    },
    MG: {
      'Comet EV': ['Executive|E|A|700000', 'Exclusive FC|E|A|950000'],
      'Windsor EV': ['Excite|E|A|1400000', 'Essence Pro|E|A|1830000'],
      Astor: ['Sprint|P|M|1000000', 'Sharp Pro CVT|P|A|1500000'],
      Hector: ['Style|P|M|1400000', 'Sharp Pro CVT|P|A|2100000', 'Savvy Pro Diesel|D|M|2250000'],
      'ZS EV': ['Executive|E|A|1800000', 'Essence|E|A|2450000'],
      Gloster: ['Sharp 4x2|D|A|3900000', 'Savvy 4x4|D|A|4400000'],
    },
    Renault: {
      Kwid: ['RXE|P|M|430000', 'Climber AMT|P|A|600000'],
      Triber: ['Authentic|P|M|600000', 'Emotion AMT|P|A|850000'],
      Kiger: ['Authentic|P|M|600000', 'Emotion Turbo CVT|P|A|1100000'],
    },
    Nissan: {
      Magnite: ['Visia|P|M|600000', 'Acenta CVT|P|A|900000', 'Tekna Plus Turbo CVT|P|A|1150000'],
    },
    Citroen: {
      C3: ['Live|P|M|600000', 'Shine Turbo AT|P|A|1000000'],
      Basalt: ['You|P|M|830000', 'Max Turbo AT|P|A|1400000'],
      Aircross: ['You|P|M|850000', 'Max Turbo AT|P|A|1450000'],
      eC3: ['Feel|E|A|1250000', 'Shine|E|A|1350000'],
    },
    Jeep: {
      Compass: ['Sport|D|M|1900000', 'Limited (O) AT|D|A|2900000'],
      Meridian: ['Longitude|D|M|2500000', 'Overland 4x4 AT|D|A|3700000'],
    },
    BYD: {
      'Atto 3': ['Dynamic|E|A|2500000', 'Superior|E|A|3400000'],
      'eMAX 7': ['Premium|E|A|2650000', 'Superior|E|A|2950000'],
      Seal: ['Dynamic|E|A|4100000', 'Performance AWD|E|A|5300000'],
      'Sealion 7': ['Premium|E|A|4900000', 'Performance AWD|E|A|5500000'],
    },
    'Mercedes-Benz': {
      'A-Class Limousine': ['A 200|P|A|4600000'],
      'C-Class': ['C 200|P|A|5900000', 'C 220d|D|A|6200000'],
      'E-Class LWB': ['E 200|P|A|7900000', 'E 220d|D|A|8100000'],
      GLA: ['200|P|A|5100000', '220d 4MATIC|D|A|5500000'],
      GLC: ['300 4MATIC|P|A|7600000', '220d 4MATIC|D|A|7700000'],
    },
    BMW: {
      '2 Series Gran Coupe': ['218 M Sport|P|A|4600000'],
      '3 Series LWB': ['330Li M Sport|P|A|6200000'],
      X1: ['sDrive18i M Sport|P|A|5100000', 'sDrive18d M Sport|D|A|5300000'],
      X3: ['20 xDrive M Sport|P|A|7500000', '20d xDrive M Sport|D|A|7700000'],
      '5 Series LWB': ['530Li M Sport|P|A|7300000'],
    },
    Audi: {
      A4: ['Premium Plus|P|A|4700000', 'Technology|P|A|5500000'],
      Q3: ['Premium Plus|P|A|4500000', 'Technology|P|A|5200000'],
      A6: ['Premium Plus|P|A|6500000'],
      Q5: ['Premium Plus|P|A|6600000', 'Technology|P|A|7300000'],
      Q7: ['Premium Plus|P|A|8800000'],
    },
  },
  bike: {
    Hero: {
      'Splendor Plus': ['Drum|P|M|79000', 'i3S Drum|P|M|81000'],
      'HF Deluxe': ['Kick Drum|P|M|60000', 'Self Drum|P|M|67000'],
      'Passion Plus': ['Drum|P|M|80000'],
      'Super Splendor XTEC': ['Drum|P|M|85000', 'Disc|P|M|89000'],
      Glamour: ['Drum|P|M|85000', 'Disc|P|M|90000'],
      'Xtreme 125R': ['IBS|P|M|97000', 'ABS|P|M|101000'],
      'Xtreme 160R 4V': ['Standard|P|M|130000', 'Pro|P|M|138000'],
      'Xpulse 200 4V': ['Standard|P|M|148000', 'Pro|P|M|160000'],
      'Destini 125': ['VX|P|A|80000', 'ZX Plus|P|A|91000'],
      'Pleasure Plus': ['LX|P|A|71000', 'ZX|P|A|80000'],
      'Vida V2': ['Lite|E|A|75000', 'Pro|E|A|120000'],
    },
    Honda: {
      'Shine 100': ['Standard|P|M|67000'],
      'Shine 125': ['Drum|P|M|81000', 'Disc|P|M|86000'],
      'SP 125': ['Drum|P|M|88000', 'Disc|P|M|95000'],
      Unicorn: ['Standard|P|M|112000'],
      'Hornet 2.0': ['Standard|P|M|145000'],
      'CB350 H\'ness': ['DLX|P|M|200000', 'DLX Pro|P|M|205000'],
      Activa: ['STD|P|A|76000', 'DLX|P|A|86000', 'H-Smart|P|A|90000'],
      'Activa 125': ['DLX|P|A|86000', 'H-Smart|P|A|90000'],
      Dio: ['STD|P|A|72000', 'DLX|P|A|78000'],
      'Activa e:': ['Standard|E|A|117000', 'RoadSync Duo|E|A|152000'],
    },
    TVS: {
      Jupiter: ['Drum|P|A|74000', 'SmartXonnect Disc|P|A|88000'],
      'Jupiter 125': ['Drum|P|A|82000', 'SmartXonnect|P|A|92000'],
      'Ntorq 125': ['Disc|P|A|86000', 'Race XP|P|A|98000'],
      XL100: ['Comfort|P|M|47000', 'Heavy Duty i-Touch|P|M|60000'],
      Radeon: ['Base Edition|P|M|62000', 'Digi Drum|P|M|78000'],
      'Raider 125': ['Drum|P|M|85000', 'SX|P|M|96000'],
      'Apache RTR 160 4V': ['Drum|P|M|120000', 'Dual Channel ABS|P|M|134000'],
      'Apache RTR 200 4V': ['Dual Channel ABS|P|M|148000'],
      'Apache RR 310': ['Standard|P|M|275000', 'BTO|P|M|300000'],
      Ronin: ['SS|P|M|135000', 'TD|P|M|170000'],
      iQube: ['2.2 kWh|E|A|95000', '3.4 kWh|E|A|120000', 'S 3.4 kWh|E|A|132000'],
    },
    Bajaj: {
      'Platina 100': ['Kick Start|P|M|66000', 'Electric Start|P|M|70000'],
      'CT 110X': ['Standard|P|M|71000'],
      'Freedom 125': ['Drum|C|M|90000', 'Disc LED|C|M|105000'],
      'Pulsar 125': ['Neon|P|M|82000', 'Carbon Fibre|P|M|92000'],
      'Pulsar N160': ['Single Channel ABS|P|M|126000', 'Dual Channel ABS|P|M|136000'],
      'Pulsar NS200': ['Standard|P|M|155000'],
      'Pulsar N250': ['Standard|P|M|153000'],
      'Avenger Street 160': ['Standard|P|M|119000'],
      'Dominar 400': ['Standard|P|M|235000'],
      Chetak: ['3001|E|A|100000', '3502|E|A|125000', '3503|E|A|115000'],
    },
    'Royal Enfield': {
      'Hunter 350': ['Retro|P|M|150000', 'Metro Dapper|P|M|170000', 'Metro Rebel|P|M|175000'],
      'Classic 350': ['Heritage|P|M|195000', 'Signals|P|M|210000', 'Chrome|P|M|230000'],
      'Bullet 350': ['Military|P|M|175000', 'Standard|P|M|200000', 'Black Gold|P|M|220000'],
      'Meteor 350': ['Fireball|P|M|205000', 'Supernova|P|M|230000'],
      'Goan Classic 350': ['Single Tone|P|M|235000', 'Dual Tone|P|M|238000'],
      'Guerrilla 450': ['Analogue|P|M|239000', 'Flash|P|M|254000'],
      'Himalayan 450': ['Base|P|M|285000', 'Summit|P|M|300000'],
      'Interceptor 650': ['Standard|P|M|303000', 'Chrome|P|M|335000'],
      'Continental GT 650': ['Standard|P|M|319000', 'Chrome|P|M|350000'],
      'Super Meteor 650': ['Astral|P|M|364000', 'Celestial|P|M|394000'],
    },
    Yamaha: {
      'Fascino 125': ['Drum|P|A|80000', 'Disc Hybrid|P|A|94000'],
      'RayZR 125': ['Drum|P|A|80000', 'Street Rally|P|A|93000'],
      'Aerox 155': ['Standard|P|A|142000', 'S|P|A|152000'],
      'FZ-S Fi V4': ['Standard|P|M|129700'],
      'FZ-X': ['Standard|P|M|133000'],
      'MT-15 V2': ['Standard|P|M|165000', 'DLX|P|M|170000'],
      'R15 V4': ['Metallic Red|P|M|182000', 'M|P|M|197000'],
    },
    Suzuki: {
      'Access 125': ['Standard|P|A|80000', 'Ride Connect|P|A|90000'],
      'Burgman Street 125': ['Standard|P|A|95000', 'Ride Connect|P|A|98000'],
      'Avenis 125': ['Standard|P|A|93000'],
      Gixxer: ['Standard|P|M|138000'],
      'Gixxer SF 250': ['Standard|P|M|190000'],
      'V-Strom SX': ['Standard|P|M|212000'],
    },
    KTM: {
      '125 Duke': ['Standard|P|M|180000'],
      '200 Duke': ['Standard|P|M|198000'],
      '250 Duke': ['Standard|P|M|240000'],
      '390 Duke': ['Standard|P|M|295000'],
      'RC 390': ['Standard|P|M|318000'],
      '390 Adventure': ['X|P|M|290000', 'S|P|M|368000'],
    },
    Ather: {
      Rizta: ['S 2.9 kWh|E|A|109999', 'Z 3.7 kWh|E|A|144999'],
      '450S': ['2.9 kWh|E|A|130000'],
      '450X': ['2.9 kWh|E|A|147000', '3.7 kWh|E|A|160000'],
      '450 Apex': ['3.7 kWh|E|A|190000'],
    },
    'Ola Electric': {
      'S1 X': ['2 kWh|E|A|75000', '4 kWh|E|A|100000'],
      'S1 Pro': ['3 kWh|E|A|130000', '4 kWh|E|A|155000'],
      'Roadster X': ['2.5 kWh|E|A|100000', '4.5 kWh|E|A|125000'],
    },
    'Jawa Yezdi': {
      'Jawa 42': ['Standard|P|M|180000', 'Dual Tone|P|M|195000'],
      'Jawa 350': ['Standard|P|M|200000'],
      'Yezdi Roadster': ['Standard|P|M|210000'],
      'Yezdi Adventure': ['Standard|P|M|215000'],
    },
    Triumph: {
      'Speed 400': ['Standard|P|M|245000'],
      'Scrambler 400 X': ['Standard|P|M|265000'],
    },
    'Harley-Davidson': {
      X440: ['Denim|P|M|240000', 'S|P|M|280000'],
    },
    Kawasaki: {
      'Ninja 500': ['Standard|P|M|525000'],
      Z900: ['Standard|P|M|930000'],
    },
  },
};

// Expand the compact lines into the catalogue the app uses, then add showroom-submitted models and variants
const CATALOGUE_ADDITIONS_KEY = 'nearquote_catalogue_additions_v1';
const CATALOGUE = (() => {
  const FUEL = { P: 'Petrol', D: 'Diesel', C: 'CNG', E: 'Electric', H: 'Hybrid' };
  const TX = { M: 'Manual', A: 'Automatic' };
  const out = { car: {}, bike: {} };
  for (const type of Object.keys(VEHICLES)) {
    for (const [brand, models] of Object.entries(VEHICLES[type])) {
      out[type][brand] = {};
      for (const [model, lines] of Object.entries(models)) {
        out[type][brand][model] = lines.map(line => {
          const [v, f, t, ex] = line.split('|');
          return { v, fuel: FUEL[f], tx: TX[t], ex: Number(ex) };
        });
      }
    }
  }
  let additions = [];
  try { additions = JSON.parse(localStorage.getItem(CATALOGUE_ADDITIONS_KEY) || '[]'); } catch (e) { /* storage blocked */ }
  for (const a of additions) {
    const brand = (out[a.type][a.brand] ||= {});
    const list = (brand[a.model] ||= []);
    if (!list.some(x => x.v === a.v)) list.push({ v: a.v, fuel: a.fuel, tx: a.tx, ex: a.ex, added: true });
  }
  return out;
})();

// Called by the quote form when a showroom adds a model or variant that is missing
function addCatalogueVariant(a) {
  const list = (CATALOGUE[a.type][a.brand][a.model] ||= []);
  if (list.some(x => x.v.toLowerCase() === a.v.toLowerCase())) return false;
  list.push({ v: a.v, fuel: a.fuel, tx: a.tx, ex: a.ex, added: true });
  try {
    const saved = JSON.parse(localStorage.getItem(CATALOGUE_ADDITIONS_KEY) || '[]');
    saved.push(a);
    localStorage.setItem(CATALOGUE_ADDITIONS_KEY, JSON.stringify(saved));
  } catch (e) { /* storage blocked: kept for this visit only */ }
  return true;
}
