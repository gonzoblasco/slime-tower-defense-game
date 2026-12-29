// Scripted games that exercise the rules through window.__td and reduce them to hashes.
// Same scripts + same rules = same hashes, so any change in behaviour shows up.
const crypto = require('crypto');

const PERKS = { none: {}, maxed: { purse: 3, walls: 3, sharp: 3 } };
const PLANS = {
  mixed: ['arrow', 'arrow', 'cannon', 'frost', 'flame', 'tesla', 'arrow', 'sniper', 'cannon', 'tesla'],
  all: ['sniper', 'tesla', 'flame', 'frost', 'cannon', 'arrow'],
  arrow: ['arrow'],
  nothing: [],
};
const SCENARIOS = [];
for (const map of [0, 1, 2])
  for (const [plan, perks] of [['mixed', 'none'], ['all', 'maxed'], ['arrow', 'none'], ['nothing', 'none']])
    SCENARIOS.push({ name: `map${map}-${plan}-${perks}`, map, plan: PLANS[plan], perks: PERKS[perks] });

// Runs inside the page.
function play({ map, plan, perks }) {
  const td = window.__td;
  td.newGame(map, perks);
  const road = td.road().map(k => k.split(',').map(Number));
  const spots = [];
  for (let x = 0; x < 20; x++) for (let y = 0; y < 11; y++) {
    if (td.canBuild(x, y)) spots.push({ x, y, n: road.filter(([a, b]) => Math.hypot(a - x, b - y) <= 2.4).length });
  }
  spots.sort((a, b) => b.n - a.n);
  const samples = [];
  const used = { built: {}, upgrades: 0, sold: 0, modes: 0, leaks: 0, maxLevel: 0 };
  let next = 0, lastWave = 0, up = 0;
  for (let tick = 0; tick < 60 * 60 * 40 && !td.state().over; tick += 30) {
    if (plan.length) {
      for (let guard = 0; guard < 40; guard++) {
        const n = td.state().towers.length;
        if (n >= 6 && n && td.upgrade(up % n)) { up++; used.upgrades++; continue; }
        up++;
        const type = plan[next % plan.length];
        const s = spots.find(s => td.canBuild(s.x, s.y));
        if (!s || !td.build(type, s.x, s.y)) break;
        used.built[type] = (used.built[type] || 0) + 1;
        next++;
      }
    }
    const st = td.state();
    if (!st.active) {
      // between waves: rotate targeting, and now and then sell one turret
      st.towers.forEach((t, i) => { if ((i + st.wave) % 3 === 0) { td.setMode(i, ['first', 'strong', 'close'][(i + st.wave) % 9 / 3 | 0]); used.modes++; } });
      if (st.wave && st.wave % 4 === 0 && st.wave !== lastWave && st.towers.length > 2) { td.sell(1); used.sold++; lastWave = st.wave; }
      td.startWave();
    }
    for (let k = 0; k < 30; k++) td.step();
    td.clearFx();
    const after = td.state();
    after.towers.forEach(t => { used.maxLevel = Math.max(used.maxLevel, t.lvl); });
    samples.push(JSON.stringify(after));
  }
  const end = td.state();
  return { samples, used, end: { result: end.over || 'timeout', wave: end.wave, lives: end.lives, gold: end.gold } };
}

async function record(page) {
  const out = {};
  for (const s of SCENARIOS) {
    const r = await page.evaluate(play, s);
    out[s.name] = {
      end: r.end,
      used: r.used,
      hashes: r.samples.map(x => crypto.createHash('sha1').update(x).digest('hex').slice(0, 12)),
    };
  }
  return out;
}

function diff(golden, now) {
  const problems = [];
  for (const [name, g] of Object.entries(golden)) {
    const n = now[name];
    if (!n) { problems.push(`${name}: missing`); continue; }
    const i = g.hashes.findIndex((h, i) => h !== n.hashes[i]);
    if (i >= 0) problems.push(`${name}: diverges at sample ${i} (tick ${(i + 1) * 30}); end was ${JSON.stringify(g.end)}, now ${JSON.stringify(n.end)}`);
    else if (g.hashes.length !== n.hashes.length) problems.push(`${name}: length ${g.hashes.length} -> ${n.hashes.length}`);
  }
  return problems;
}

module.exports = { SCENARIOS, record, diff };
