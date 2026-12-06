/* NearQuote server: start here.
 *   1. reads settings from .env (MongoDB address, port, ...)
 *   2. connects to MongoDB and fills it with demo data if it is empty
 *   3. serves the REST API under /api/... and the website (index.html, css, js, assets)
 * Run:  npm start   then open http://localhost:8765
 */
require('dotenv').config();
const path = require('path');
const express = require('express');
const db = require('./db');
const { seedIfEmpty } = require('./seed');

const ROOT = path.join(__dirname, '..');

function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1); // behind Render's proxy: lets req.protocol be "https"
  app.use(express.json({ limit: '4mb' })); // report photos are sent as text, so allow a few MB

  // REST API
  app.use('/api', require('./routes/misc'));
  app.use('/api/auth', require('./routes/auth'));
  app.use('/api/branches', require('./routes/branches'));
  app.use('/api/me', require('./routes/me'));
  app.use('/api/quotes', require('./routes/quotes'));
  app.use('/api/leads', require('./routes/leads'));
  app.use('/api/reports', require('./routes/reports'));
  app.use('/api/catalogue', require('./routes/catalogue'));
  app.use('/api', (req, res) => res.status(404).json({ error: `No API route for ${req.method} ${req.path}` }));

  // Pages for Google: robots.txt, sitemap.xml and /on-road-price/... (see server/routes/seo.js)
  app.use(require('./routes/seo'));

  // Website: only these folders are public (never server/, .env or node_modules)
  app.get('/', (req, res) => res.sendFile(path.join(ROOT, 'index.html')));
  for (const dir of ['css', 'js', 'assets']) app.use('/' + dir, express.static(path.join(ROOT, dir)));

  // Errors: send { error: "message" } with the right status code
  app.use((err, req, res, next) => {
    let status = err.status || err.statusCode || 500;
    let message = err.message;
    if (err.type === 'entity.too.large') message = 'That upload is too big.';
    else if (err.type === 'entity.parse.failed') message = 'The request body is not valid JSON.';
    else if (status >= 500) { console.error(err); message = 'Something went wrong on the server. Please try again.'; }
    res.status(status).json({ error: message, ...(err.extra || {}) });
  });
  return app;
}

async function main() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017';
  const dbName = process.env.DB_NAME || 'nearquote';
  const port = Number(process.env.PORT) || 8765;

  console.log(`Connecting to MongoDB (${uri.replace(/\/\/[^@]*@/, '//***@')}) ...`);
  await db.connect(uri, dbName);
  const seeded = await seedIfEmpty();
  if (seeded) console.log(`Empty database: added ${seeded.branches} demo showrooms and ${seeded.quotes} quotes.`);

  const server = createApp().listen(port, () => console.log(`NearQuote is running at http://localhost:${port}`));
  const stop = () => server.close(() => db.close().then(() => process.exit(0)));
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
}

if (require.main === module) {
  main().catch(err => {
    console.error('\nCould not start NearQuote:', err.message);
    console.error('Is MongoDB running, and is MONGODB_URI in .env correct? See docs/02_RUN_ON_YOUR_COMPUTER.txt\n');
    process.exit(1);
  });
}

module.exports = { createApp };
