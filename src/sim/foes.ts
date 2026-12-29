import { TILE } from '../data/config';
import { SLIMES, type SlimeId } from '../data/slimes';
import { posAt } from './path';
import type { Foe, Game } from './types';

export function spawn(g: Game, kind: SlimeId, path: number, d: number, wave: number): void {
  const def = SLIMES[kind];
  const hp = def.hp * (1 + g.map.scale * (wave - 1) + .012 * (wave - 1) * (wave - 1));
  g.foes.push({ id: g.nextId++, kind, def, path, d, hp, max: hp, slow: 0, slowT: 0, burn: 0, burnT: 0, flash: 0, wave, ...posAt(g.paths[path], d) });
}

export function hurt(g: Game, f: Foe, damage: number, pierce = false): void {
  if (f.hp <= 0) return;
  const real = pierce ? damage : Math.max(damage * .15, damage - (f.def.armor || 0));
  f.hp -= real;
  f.flash = .08;
  if (f.hp > 0) return;
  g.gold += f.def.gold;
  g.emit({ type: 'death', x: f.x, y: f.y, kind: f.kind });
  const split = f.def.split;
  if (split) for (let i = 0; i < split.count; i++) spawn(g, split.into as SlimeId, f.path, Math.max(0, f.d - i * TILE * 7 / 16), f.wave);
}
