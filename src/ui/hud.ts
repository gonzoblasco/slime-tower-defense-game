import { SLIMES } from '../data/slimes';
import { TOWER_IDS, TOWERS, type TowerId } from '../data/towers';
import { refund } from '../sim/game';
import type { Game } from '../sim/types';
import { drawTower } from '../render/towers';
import type { View } from '../render/renderer';

export type Action = 'up' | 'mode' | 'sell';
export const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

export class Hud {
  private toolbar = $('turrets');
  private lastInfo = '';

  constructor(onPick: (t: TowerId) => void, onAction: (a: Action) => void) {
    TOWER_IDS.forEach((id, i) => {
      const def = TOWERS[id], b = document.createElement('button'), icon = document.createElement('canvas');
      b.dataset.t = id;
      icon.width = icon.height = 16;
      drawTower(icon.getContext('2d')!, id, 0, 8, 9, -.8);
      b.append(icon);
      b.insertAdjacentHTML('beforeend', `<span>${i + 1} ${def.name}<br>${def.levels[0].cost}g</span>`);
      b.onclick = () => onPick(id);
      this.toolbar.append(b);
    });
    $('info').onclick = e => {
      const b = (e.target as HTMLElement).closest('button');
      if (b) onAction(b.dataset.a as Action);
    };
  }

  update(g: Game, view: View): void {
    $('hGold').textContent = 'Gold ' + Math.floor(g.gold);
    $('hLives').textContent = 'Lives ' + g.lives;
    $('hWave').textContent = `Wave ${g.wave}/${g.map.waves.length}`;
    $<HTMLButtonElement>('bWave').disabled = g.active || !!g.over;
    $('bPause').classList.toggle('on', view.paused);
    for (const b of this.toolbar.children as HTMLCollectionOf<HTMLElement>) {
      const id = b.dataset.t as TowerId;
      b.classList.toggle('on', id === view.pick);
      b.style.opacity = g.gold < TOWERS[id].levels[0].cost ? '.5' : '1';
    }
    const html = this.info(g, view);
    // Only rewrite on change, so buttons are not replaced under the pointer.
    if (html !== this.lastInfo) { $('info').innerHTML = html; this.lastInfo = html; }
  }

  reset(): void { this.lastInfo = ''; }

  private info(g: Game, { selected, pick }: View): string {
    if (selected) {
      const def = TOWERS[selected.type], l = def.levels[selected.lvl], next = def.levels[selected.lvl + 1];
      return `${def.name} Lv${selected.lvl + 1} · damage ${l.damage} · range ${l.range} · every ${l.cooldown}s<br>
        <button data-a="up" ${!next || g.gold < next.cost ? 'disabled' : ''}>${next ? `Upgrade ${next.cost}g [U]` : 'Max level'}</button>
        <button data-a="mode">Target: ${selected.mode} [T]</button> <button data-a="sell">Sell +${refund(selected)}g [S]</button>`;
    }
    if (pick) return `<b>${TOWERS[pick].name}</b>: ${TOWERS[pick].desc}<br>Click a free tile to build. Esc cancels.`;
    const wave = g.map.waves[g.wave];
    const next = wave ? 'Next wave: ' + wave.map(([k, n]) => n + ' ' + SLIMES[k].name).join(', ') : 'Last wave!';
    return next + '<br>Pick a turret (1-6) or click a built one.';
  }
}
