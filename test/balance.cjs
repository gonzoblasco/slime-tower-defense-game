// Difficulty rules from DESIGN.md, played by simple bots through window.__td.
function play([map, plan]) {
  const td = window.__td;
  td.newGame(map, {});
  const road = td.road().map(k => k.split(',').map(Number));
  const spots = [];
  for (let x = 0; x < 20; x++) for (let y = 0; y < 11; y++) {
    if (td.canBuild(x, y)) spots.push({ x, y, n: road.filter(([a, b]) => Math.hypot(a - x, b - y) <= 2.4).length });
  }
  spots.sort((a, b) => b.n - a.n);
  let i = 0;
  const shop = () => {
    if (!plan.length) return;
    for (;;) {
      const towers = td.state().towers;
      const up = towers.map((t, i) => ({ i, lvl: t.lvl })).filter(t => t.lvl < 2).sort((a, b) => a.lvl - b.lvl)[0];
      if (up && towers.length >= 6 + up.lvl * 4) { if (!td.upgrade(up.i)) return; continue; }
      const s = spots.find(s => td.canBuild(s.x, s.y));
      if (!s || !td.build(plan[i % plan.length], s.x, s.y)) return;
      i++;
    }
  };
  for (let tick = 0; tick < 60 * 60 * 40 && !td.state().over; tick += 30) {
    shop();
    if (!td.state().active) td.startWave();
    for (let k = 0; k < 30; k++) td.step();
    td.clearFx();
  }
  const s = td.state();
  return { result: s.over || 'timeout', wave: s.wave, lives: s.lives };
}

const BOTS = {
  nothing: [],
  arrowOnly: ['arrow'],
  mixed: ['arrow', 'arrow', 'cannon', 'frost', 'flame', 'tesla', 'arrow', 'sniper', 'cannon', 'tesla'],
};

module.exports = async function balance(page) {
  const res = {};
  for (let m = 0; m < 3; m++) for (const [bot, plan] of Object.entries(BOTS)) {
    res[m + bot] = await page.evaluate(play, [m, plan]);
    console.log(['Meadow', 'Dunes', 'Hollow'][m].padEnd(7), bot.padEnd(10), JSON.stringify(res[m + bot]));
  }
  return {
    'building nothing loses': [0, 1, 2].every(m => res[m + 'nothing'].result === 'lose'),
    'mixed bot wins every map': [0, 1, 2].every(m => res[m + 'mixed'].result === 'win'),
    'arrow-only fails Dunes and Hollow': [1, 2].every(m => res[m + 'arrowOnly'].result === 'lose'),
  };
};
