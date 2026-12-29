// The only door the tests use. It drives the same code the player does.
import type { App } from './app';
import type { Ranks } from './data/perks';
import type { TowerId } from './data/towers';
import * as sim from './sim/game';
import type { TargetMode } from './sim/types';

export function installTestHook(app: App): void {
  const g = () => app.game!;
  const hook = {
    newGame: (map: number, perks: Ranks) => { app.newGame(map, perks); },
    canBuild: (x: number, y: number) => sim.canBuild(g(), x, y),
    build: (t: TowerId, x: number, y: number) => !!sim.build(g(), t, x, y),
    upgrade: (i: number) => sim.upgrade(g(), g().towers[i]),
    sell: (i: number) => sim.sell(g(), g().towers[i]),
    setMode: (i: number, m: TargetMode) => { g().towers[i].mode = m; },
    startWave: () => sim.startWave(g()),
    forceWin: () => { g().over = 'win'; },
    step: () => sim.step(g()),
    clearFx: () => app.renderer.effects.clear(),
    road: () => [...g().road],
    snapshot: () => {
      app.renderer.effects.clear();
      app.renderer.draw(g(), { pick: null, selected: null, hover: null, paused: false }, 0);
      return app.canvas.toDataURL();
    },
    state: () => {
      const s = g();
      return {
        gold: s.gold, lives: s.lives, wave: s.wave, active: s.active, over: s.over,
        towers: s.towers.map(t => ({ type: t.type, x: t.tx, y: t.ty, lvl: t.lvl, mode: t.mode, spent: t.spent, cd: t.cd })),
        foes: s.foes.map(f => ({ id: f.id, kind: f.kind, path: f.path, d: f.d, hp: f.hp, slow: f.slow, slowT: f.slowT, burn: f.burn, burnT: f.burnT })),
        shots: s.shots.map(o => ({ type: ({ bolt: 'arrow', splash: 'cannon', burn: 'flame' } as const)[o.kind], x: o.x, y: o.y, dmg: o.damage })),
      };
    },
  };
  (window as unknown as { __td: typeof hook }).__td = hook;
}
