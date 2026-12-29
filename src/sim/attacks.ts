import { TILE } from '../data/config';
import { TOWERS } from '../data/towers';
import { hurt } from './foes';
import type { Foe, Game, Shot, Tower } from './types';

function pickTarget(g: Game, t: Tower, range: number): Foe | null {
  let best: Foe | null = null, score = -Infinity;
  for (const f of g.foes) {
    if (f.hp <= 0 || f.x < 0) continue;
    const d = Math.hypot(f.x - t.x, f.y - t.y);
    if (d > range) continue;
    const s = t.mode === 'strong' ? f.hp : t.mode === 'close' ? -d : f.d - g.paths[f.path].len;
    if (s > score) { score = s; best = f; }
  }
  return best;
}

/** Fires once if something is in range. Every attack kind must be handled: the compiler checks. */
export function fire(g: Game, t: Tower): void {
  const def = TOWERS[t.type];
  const level = def.levels[t.lvl];
  const damage = level.damage * (1 + .06 * (g.perks.sharp || 0)), range = level.range * TILE;
  const f = pickTarget(g, t, range);
  if (!f) return;
  t.aim = Math.atan2(f.y - t.y, f.x - t.x);
  t.cd = level.cooldown;
  t.kick = .12;
  // tx/ty are filled in on the shot's first move, while its target is still alive.
  const shot = { x: t.x, y: t.y, target: f, tx: NaN, ty: NaN, damage };
  switch (def.kind) {
    case 'bolt': g.shots.push({ ...shot, kind: 'bolt', speed: 190 }); break;
    case 'splash': g.shots.push({ ...shot, kind: 'splash', speed: 120, radius: def.levels[t.lvl].radius * TILE }); break;
    case 'burn': g.shots.push({ ...shot, kind: 'burn', speed: 150 }); break;
    case 'hitscan':
      hurt(g, f, damage, true);
      g.emit({ type: 'beam', points: [[t.x, t.y], [f.x, f.y]] });
      break;
    case 'slowPulse': {
      const slow = def.levels[t.lvl].slow;
      for (const o of g.foes) if (o.hp > 0 && Math.hypot(o.x - t.x, o.y - t.y) <= range) {
        if (!o.def.noSlow) {
          o.slow = Math.max(o.slow, o.def.boss ? slow * .5 : slow);
          o.slowT = 1.3;
        }
        hurt(g, o, damage);
      }
      g.emit({ type: 'pulse', x: t.x, y: t.y, radius: range });
      break;
    }
    case 'chain': {
      const jumps = def.levels[t.lvl].jumps;
      const hit = [f], points: [number, number][] = [[t.x, t.y], [f.x, f.y]];
      let cur = f, power = damage;
      hurt(g, f, power);
      for (let i = 1; i < jumps; i++) {
        const next = g.foes.filter(o => o.hp > 0 && !hit.includes(o) && Math.hypot(o.x - cur.x, o.y - cur.y) < TILE * 1.8)[0];
        if (!next) break;
        power *= .8;
        hurt(g, next, power);
        hit.push(next);
        points.push([next.x, next.y]);
        cur = next;
      }
      g.emit({ type: 'chain', points });
      break;
    }
    default: def satisfies never;
  }
  g.emit({ type: 'fire', tower: t.type });
}

export function land(g: Game, s: Shot): void {
  switch (s.kind) {
    case 'bolt': hurt(g, s.target, s.damage); break;
    case 'splash':
      for (const o of g.foes) if (Math.hypot(o.x - s.tx, o.y - s.ty) <= s.radius) hurt(g, o, s.damage);
      g.emit({ type: 'explosion', x: s.tx, y: s.ty, radius: s.radius });
      break;
    case 'burn':
      if (s.target.hp > 0 && !s.target.def.noBurn) {
        s.target.burn = Math.max(s.target.burn, s.damage);
        s.target.burnT = 2.5;
      }
      break;
    default: s satisfies never;
  }
}
