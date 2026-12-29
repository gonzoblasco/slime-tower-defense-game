import { SLIMES, type SlimeId } from '../data/slimes';
import type { Foe } from '../sim/types';
import { OUTLINE, rect } from './pixel';

const SHAPE = ['....oooo....', '..ooaaaaoo..', '.oaahhaaaao.', '.oahhaaaaao.', 'oaaaaaaaaaao', 'oaaeeaaeeaao', 'oaaeeaaeeaao', 'oaaaaaaaaaao', 'obaaaaaaaabo', '.obbbbbbbbo.', '..oooooooo..'];
const cache: Partial<Record<SlimeId, HTMLCanvasElement>> = {};

function sprite(kind: SlimeId): HTMLCanvasElement {
  let c = cache[kind];
  if (c) return c;
  c = document.createElement('canvas');
  c.width = 12;
  c.height = 11;
  const g = c.getContext('2d')!;
  const [a, b, h] = SLIMES[kind].colors;
  const palette: Record<string, string> = { o: OUTLINE, a, b, h, e: OUTLINE };
  SHAPE.forEach((row, y) => [...row].forEach((ch, x) => { if (palette[ch]) rect(g, x, y, 1, 1, palette[ch]); }));
  return cache[kind] = c;
}

export function drawFoe(g: CanvasRenderingContext2D, f: Foe, time: number): void {
  const def = f.def, s = def.size || 1, hop = Math.abs(Math.sin(time * def.speed * 6 + f.id));
  const w = Math.round(12 * s * (1.1 - hop * .18)), h = Math.round(11 * s * (.85 + hop * .25));
  rect(g, f.x - w / 2 + 1, f.y + 4 * s, w - 2, 2, '#0004');
  g.drawImage(sprite(f.kind), Math.round(f.x - w / 2), Math.round(f.y + 5 * s - h - hop * 2), w, h);
  const top = f.y + 5 * s - h - hop * 2;
  if (f.flash > 0) rect(g, f.x - 2, top + 2, 4, 2, '#fff');
  if (def.boss) {
    rect(g, f.x - 6, top - 4, 13, 4, '#ffd75e');
    for (const i of [-6, -1, 5]) rect(g, f.x + i, top - 7, 2, 3, '#ffd75e');
  }
  if (f.slow > 0) rect(g, f.x + w / 2 - 2, f.y + 2, 2, 2, '#bfeeff');
  if (f.burnT > 0) rect(g, f.x - w / 2 + (time * 20 % 3), top, 2, 3, '#ffae3d');
  if (f.hp < f.max) {
    const bw = Math.round(12 * s), by = top - (def.boss ? 10 : 3);
    rect(g, f.x - bw / 2, by, bw, 2, OUTLINE);
    rect(g, f.x - bw / 2, by, Math.ceil(bw * f.hp / f.max), 2, '#ff5a5a');
  }
}
