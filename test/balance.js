// Plays the real game code headlessly with simple bots and checks the gates in DESIGN.md.
const path = require('path');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await page.goto('file://' + path.resolve(__dirname, '../index.html'));

  const run = (mi, plan) => page.evaluate(([mi, plan]) => {
    newGame(mi);
    // spots ordered by how much road an average turret would cover from there
    const spots = [];
    for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) {
      if (!canBuild(x, y)) continue;
      let n = 0;
      for (const k of G.road) { const [a, b] = k.split(',').map(Number); if (Math.hypot(a - x, b - y) <= 2.4) n++; }
      spots.push({ x, y, n });
    }
    spots.sort((a, b) => b.n - a.n);
    let i = 0;
    const shop = () => {
      if (!plan.length) return;
      for (;;) {
        const up = G.towers.filter(t => TOWERS[t.type].lv[t.lvl + 1]).sort((a, b) => a.lvl - b.lvl)[0];
        if (up && G.towers.length >= 6 + up.lvl * 4) { if (!upgrade(up)) return; continue; }
        const type = plan[i % plan.length];
        const s = spots.find(s => canBuild(s.x, s.y));
        if (!s || !build(type, s.x, s.y)) return;
        i++;
      }
    };
    let ticks = 0;
    while (!G.over && ticks < 60 * 60 * 40) {
      shop();
      if (!G.active) startWave();
      for (let k = 0; k < 30; k++) step();
      ticks += 30; fx.length = 0;
    }
    return { result: G.over || 'timeout', wave: G.wave, of: G.map.waves.length, lives: G.lives };
  }, [mi, plan]);

  const bots = {
    nothing: [],
    arrowOnly: ['arrow'],
    mixed: ['arrow', 'arrow', 'cannon', 'frost', 'flame', 'tesla', 'arrow', 'sniper', 'cannon', 'tesla'],
  };
  const names = ['Meadow', 'Dunes', 'Hollow'], res = {};
  for (let m = 0; m < 3; m++) for (const [bot, plan] of Object.entries(bots)) {
    res[m + bot] = await run(m, plan);
    console.log(names[m].padEnd(7), bot.padEnd(10), JSON.stringify(res[m + bot]));
  }

  await page.evaluate(() => { save.stars = [2, 0, 0]; store(); });
  await page.reload();
  const kept = await page.evaluate(() => save.stars[0] === 2);

  const gates = {
    'no console errors': errors.length === 0,
    'building nothing loses': [0, 1, 2].every(m => res[m + 'nothing'].result === 'lose'),
    'mixed bot wins every map': [0, 1, 2].every(m => res[m + 'mixed'].result === 'win'),
    'arrow-only fails Dunes and Hollow': [1, 2].every(m => res[m + 'arrowOnly'].result === 'lose'),
    'progress survives reload': kept,
  };
  for (const [g, ok] of Object.entries(gates)) console.log(ok ? 'PASS' : 'FAIL', g);
  if (errors.length) console.log(errors);
  await browser.close();
  process.exit(Object.values(gates).every(Boolean) ? 0 : 1);
})();
