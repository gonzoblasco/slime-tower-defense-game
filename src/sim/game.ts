import { COLS, DT, ROWS, TILE } from '../data/config';
import { MAPS } from '../data/maps';
import type { Ranks } from '../data/perks';
import { SLIMES } from '../data/slimes';
import { TOWERS, type TowerId } from '../data/towers';
import { fire, land } from './attacks';
import { hurt, spawn } from './foes';
import { buildPath, posAt, roadTiles } from './path';
import type { Game, Tower } from './types';

export function newGame(mapIndex: number, perks: Ranks = {}, emit: Game['emit'] = () => {}): Game {
  const map = MAPS[mapIndex];
  const lives = 20 + 5 * (perks.walls || 0);
  return {
    mapIndex, map, perks, emit, paths: map.paths.map(buildPath), road: roadTiles(map),
    blocked: new Set(map.props.map(p => p.join(','))),
    gold: map.gold + 40 * (perks.purse || 0), lives, maxLives: lives,
    wave: 0, towers: [], foes: [], shots: [], queue: [], t: 0, spawnT: 0, active: false, over: null, nextId: 1, spawned: 0,
  };
}

export function canBuild(g: Game, x: number, y: number): boolean {
  const k = x + ',' + y;
  return x >= 0 && y >= 0 && x < COLS && y < ROWS && !g.road.has(k) && !g.blocked.has(k) && !g.towers.some(t => t.tx === x && t.ty === y);
}

export function build(g: Game, type: TowerId, x: number, y: number): Tower | null {
  const cost = TOWERS[type].levels[0].cost;
  if (g.over || g.gold < cost || !canBuild(g, x, y)) return null;
  g.gold -= cost;
  const t: Tower = { type, tx: x, ty: y, x: x * TILE + TILE / 2, y: y * TILE + TILE / 2, lvl: 0, cd: 0, mode: 'first', spent: cost, aim: -Math.PI / 2, kick: 0 };
  g.towers.push(t);
  g.emit({ type: 'build' });
  return t;
}

export function upgrade(g: Game, t: Tower): boolean {
  const next = TOWERS[t.type].levels[t.lvl + 1];
  if (g.over || !next || g.gold < next.cost) return false;
  g.gold -= next.cost;
  t.spent += next.cost;
  t.lvl++;
  g.emit({ type: 'upgrade' });
  return true;
}

export const refund = (t: Tower): number => Math.floor(t.spent * .7);

export function sell(g: Game, t: Tower): void {
  g.gold += refund(t);
  g.towers.splice(g.towers.indexOf(t), 1);
  g.emit({ type: 'sell' });
}

export function startWave(g: Game): boolean {
  if (g.over || g.active || g.wave >= g.map.waves.length) return false;
  g.queue = [];
  let at = 0;
  for (const [kind, count] of g.map.waves[g.wave]) {
    const gap = SLIMES[kind].spawnGap ?? .7;
    for (let i = 0; i < count; i++) { g.queue.push({ kind, at }); at += gap; }
    at += 1.2;
  }
  g.wave++;
  g.spawnT = 0;
  g.active = true;
  g.emit({ type: 'wave' });
  return true;
}

/** Advances the game by one fixed tick. */
export function step(g: Game): void {
  if (g.over) return;
  g.t += DT;
  if (g.active) {
    g.spawnT += DT;
    while (g.queue.length && g.queue[0].at <= g.spawnT) {
      const q = g.queue.shift()!;
      spawn(g, q.kind, g.spawned++ % g.paths.length, 0, g.wave);
    }
  }
  for (const f of g.foes) {
    if (f.hp <= 0) continue;
    if (f.burnT > 0) { f.burnT -= DT; hurt(g, f, f.burn * DT, true); if (f.hp <= 0) continue; }
    if (f.slowT > 0) f.slowT -= DT; else f.slow = 0;
    const heal = f.def.heal;
    if (heal) for (const o of g.foes)
      if (o !== f && o.hp > 0 && !o.def.boss && Math.hypot(o.x - f.x, o.y - f.y) < TILE * 1.6) o.hp = Math.min(o.max, o.hp + o.max * heal * DT);
    f.d += f.def.speed * TILE * (1 - f.slow) * DT;
    f.flash -= DT;
    Object.assign(f, posAt(g.paths[f.path], f.d));
    if (f.d >= g.paths[f.path].len) { f.hp = 0; g.lives -= f.def.lives || 1; g.emit({ type: 'leak' }); }
  }
  for (const t of g.towers) { t.cd -= DT; t.kick -= DT; if (t.cd <= 0) fire(g, t); }
  for (const s of g.shots) {
    if (s.target.hp > 0) { s.tx = s.target.x; s.ty = s.target.y; }
    const dx = s.tx - s.x, dy = s.ty - s.y, d = Math.hypot(dx, dy), m = s.speed * DT;
    if (d <= m) { s.done = true; land(g, s); }
    else { s.x += dx / d * m; s.y += dy / d * m; }
  }
  g.shots = g.shots.filter(s => !s.done);
  g.foes = g.foes.filter(f => f.hp > 0);
  if (g.lives <= 0) { g.lives = 0; g.over = 'lose'; g.active = false; return; }
  if (g.active && !g.queue.length && !g.foes.length) {
    g.active = false;
    g.gold += 25 + g.wave * 4;
    if (g.wave >= g.map.waves.length) g.over = 'win';
  }
}

export function stars(g: Game): number {
  const r = g.lives / g.maxLives;
  return r >= .9 ? 3 : r >= .5 ? 2 : 1;
}
