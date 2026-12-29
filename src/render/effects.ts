import { SLIMES } from '../data/slimes';
import type { GameEvent } from '../sim/types';
import { rect } from './pixel';

type Effect = { life: number; color: string } & (
  | { type: 'bit'; x: number; y: number; vx: number; vy: number }
  | { type: 'ring'; x: number; y: number; r: number }
  | { type: 'line' | 'bolt'; points: [number, number][] }
);

/** Short-lived decoration. Randomness is fine here: it never feeds back into the rules. */
export class Effects {
  private list: Effect[] = [];

  clear(): void { this.list = []; }

  on(e: GameEvent): void {
    if (e.type === 'death') {
      for (let i = 0; i < 9; i++)
        this.list.push({ type: 'bit', x: e.x, y: e.y, vx: (Math.random() - .5) * 70, vy: -Math.random() * 60, color: SLIMES[e.kind].colors[i % 2], life: .45 });
    } else if (e.type === 'pulse') this.list.push({ type: 'ring', x: e.x, y: e.y, r: e.radius, color: '#bfeeff', life: .3 });
    else if (e.type === 'explosion') this.list.push({ type: 'ring', x: e.x, y: e.y, r: e.radius, color: '#ffc46b', life: .2 });
    else if (e.type === 'beam') this.list.push({ type: 'line', points: e.points, color: '#fff7c0', life: .14 });
    else if (e.type === 'chain') this.list.push({ type: 'bolt', points: e.points, color: '#e9c8ff', life: .13 });
  }

  draw(g: CanvasRenderingContext2D, dt: number): void {
    for (const p of this.list) {
      p.life -= dt;
      if (p.type === 'bit') { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 220 * dt; rect(g, p.x, p.y, 2, 2, p.color); }
      else if (p.type === 'ring') { for (let a = 0; a < 6.28; a += .25) rect(g, p.x + Math.cos(a) * p.r, p.y + Math.sin(a) * p.r, 2, 2, p.color); }
      else for (let i = 1; i < p.points.length; i++) {
        const [ax, ay] = p.points[i - 1], [bx, by] = p.points[i], n = Math.ceil(Math.hypot(bx - ax, by - ay) / 2);
        for (let j = 0; j <= n; j++) {
          const z = p.type === 'bolt' && j % 3 === 1 ? 3 : 0;
          rect(g, ax + (bx - ax) * j / n + z, ay + (by - ay) * j / n - z, 2, 2, p.color);
        }
      }
    }
    this.list = this.list.filter(p => p.life > 0);
  }
}
