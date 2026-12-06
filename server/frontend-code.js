/* Reuse the browser's own files on the server, so there is only one copy of:
 *   js/vehicles.js  the vehicle catalogue
 *   js/data.js      Chennai areas and the demo data generator
 *   js/shared.js    price maths and distance
 * Node's "vm" module runs those files in a sandbox and hands back what they define.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const FILES = ['js/vehicles.js', 'js/data.js', 'js/shared.js'];

const code = FILES.map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n;\n')
  + '\n;({ CATALOGUE, AREAS, buildSeedData, Calc, haversineKm, inr });';

module.exports = vm.runInNewContext(code, {}, { filename: 'frontend-code.js' });
