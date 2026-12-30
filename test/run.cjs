// npm test: serves the test build (production build plus window.__td) and runs every check against it.
// node test/run.cjs --update   re-records golden.json after an intended rule change.
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { record, diff } = require('./scenarios.cjs');
const balance = require('./balance.cjs');
const ui = require('./ui.cjs');

const GOLDEN = path.join(__dirname, 'golden.json');

(async () => {
  const { preview } = await import('vite');
  const server = await preview({ root: path.join(__dirname, '..'), build: { outDir: 'dist-test' }, preview: { port: 4173 }, logLevel: 'silent' });
  const url = server.resolvedUrls.local[0];
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1100, height: 760 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  let ok = false;
  try {
    await page.goto(url);
    const now = await record(page);
    if (process.argv.includes('--update')) {
      fs.writeFileSync(GOLDEN, JSON.stringify(now));
      console.log('golden.json updated: review why before committing it');
    }
    const changes = diff(JSON.parse(fs.readFileSync(GOLDEN, 'utf8')), now);
    changes.forEach(c => console.log('  ', c));
    const checks = {
      'behaviour matches the golden trace': changes.length === 0,
      ...await balance(page),
      ...await ui(page, url),
      'no console errors': errors.length === 0,
    };
    for (const [name, passed] of Object.entries(checks)) console.log(passed ? 'PASS' : 'FAIL', name);
    if (errors.length) console.log(errors);
    ok = Object.values(checks).every(Boolean);
  } finally {
    await browser.close();
    await server.close();
  }
  process.exit(ok ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
