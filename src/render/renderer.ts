import { TILE } from '../data/config';
import { TOWERS, type TowerId } from '../data/towers';
import { canBuild } from '../sim/game';
import type { Game, Tower } from '../sim/types';
import { paintBackground } from './background';
import { Effects } from './effects';
import { OUTLINE, rect } from './pixel';
import { drawFoe } from './slimes';
import { drawTower } from './towers';

/** What the player is pointing at or has chosen: only the screen cares. */
export interface View { pick: TowerId | null; selected: Tower | null; hover: [number, number] | null; paused: boolean }

export class Renderer {
  readonly effects = new Effects();
  private cx: CanvasRenderingContext2D;
  private background: { game: Game; image: HTMLCanvasElement } | null = null;

  constructor(canvas: HTMLCanvasElement) { this.cx = canvas.getContext('2d')!; }

  draw(game: Game, view: View, dt: number): void {
    const cx = this.cx;
    if (this.background?.game !== game) this.background = { game, image: paintBackground(game) };
    cx.drawImage(this.background.image, 0, 0);
    for (const t of game.towers) drawTower(cx, t.type, t.lvl, t.x, t.y, t.aim, t.kick);
    for (const f of [...game.foes].sort((a, b) => a.y - b.y)) drawFoe(cx, f, game.t);
    for (const s of game.shots) {
      if (s.kind === 'bolt') rect(cx, s.x - 1, s.y - 1, 2, 2, '#fff1c4');
      if (s.kind === 'splash') { rect(cx, s.x - 2, s.y - 2, 5, 5, OUTLINE); rect(cx, s.x - 1, s.y - 1, 2, 2, '#aaa'); }
      if (s.kind === 'burn') { rect(cx, s.x - 2, s.y - 2, 4, 4, '#ff8a3d'); rect(cx, s.x - 1, s.y - 1, 2, 2, '#ffe27a'); }
    }
    this.effects.draw(cx, dt);
    const { selected, pick, hover } = view;
    if (selected) this.circle(selected.x, selected.y, TOWERS[selected.type].levels[selected.lvl].range * TILE, '#ffd75e');
    if (pick && hover) {
      const [x, y] = hover, level = TOWERS[pick].levels[0], ok = canBuild(game, x, y) && game.gold >= level.cost;
      const mx = x * TILE + TILE / 2, my = y * TILE + TILE / 2;
      rect(cx, x * TILE, y * TILE, TILE, TILE, ok ? '#ffffff44' : '#ff000066');
      if (ok) { cx.globalAlpha = .7; drawTower(cx, pick, 0, mx, my); cx.globalAlpha = 1; }
      this.circle(mx, my, level.range * TILE, ok ? '#fff' : '#f66');
    }
    if (view.paused) {
      rect(cx, 0, 0, 320, 176, '#0007');
      cx.fillStyle = '#fff';
      cx.font = 'bold 16px monospace';
      cx.textAlign = 'center';
      cx.fillText('PAUSED', 160, 90);
    }
  }

  private circle(x: number, y: number, r: number, color: string): void {
    this.cx.strokeStyle = color;
    this.cx.lineWidth = 1;
    this.cx.beginPath();
    this.cx.arc(x, y, r, 0, 7);
    this.cx.stroke();
  }
}
