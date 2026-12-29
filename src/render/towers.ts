import { TOWERS, type TowerId } from '../data/towers';
import { OUTLINE, rect } from './pixel';

interface Parts {
  x: number; y: number; color: string;
  head: (color: string, size?: number) => void;
  barrel: (length: number, width: number, color: string) => void;
  box: (x: number, y: number, w: number, h: number, color: string) => void;
}

// A new tower does not compile until it has a look here.
const PAINT: Record<TowerId, (p: Parts) => void> = {
  arrow: p => { p.head(p.color); p.barrel(9, 1, '#f4efe1'); },
  cannon: p => { p.head(p.color, 9); p.barrel(10, 4, '#4b4e60'); },
  sniper: p => { p.head('#7d7a4a', 7); p.barrel(12, 2, p.color); },
  flame: p => { p.head('#a33b2a', 9); p.barrel(8, 3, p.color); p.box(p.x - 1, p.y - 4, 3, 3, '#ffe27a'); },
  frost: ({ x, y, color, box }) => {
    box(x - 4, y - 7, 8, 10, OUTLINE); box(x - 3, y - 10, 6, 14, OUTLINE); box(x - 2, y - 9, 4, 12, color);
    box(x - 3, y - 6, 6, 7, color); box(x - 1, y - 8, 1, 7, '#fff');
  },
  tesla: ({ x, y, color, box, head }) => {
    box(x - 2, y - 7, 4, 9, '#6a5c86'); box(x - 5, y - 5, 10, 2, color); box(x - 4, y - 2, 8, 2, color);
    head(color, 5); box(x - 1, y - 12, 3, 3, '#fff');
  },
};

export function drawTower(g: CanvasRenderingContext2D, type: TowerId, lvl: number, x: number, y: number, aim = -Math.PI / 2, kick = 0): void {
  const dx = Math.cos(aim), dy = Math.sin(aim), recoil = kick > 0 ? 2 : 0;
  const box: Parts['box'] = (bx, by, w, h, c) => rect(g, bx, by, w, h, c);
  box(x - 7, y - 3, 14, 10, OUTLINE); box(x - 6, y - 2, 12, 8, '#8d8799'); box(x - 6, y + 3, 12, 3, '#625c70');
  PAINT[type]({
    x, y, color: TOWERS[type].color, box,
    head: (c, s = 8) => {
      box(x - s / 2 - 1, y - 2 - s / 2 - 1, s + 2, s + 2, OUTLINE);
      box(x - s / 2, y - 2 - s / 2, s, s, c);
      box(x - s / 2 + 1, y - 2 - s / 2 + 1, 3, 2, '#ffffff66');
    },
    barrel: (len, w, c) => {
      for (let i = 2; i < len - recoil; i++) box(x + dx * i - w / 2 - 1, y - 2 + dy * i - w / 2 - 1, w + 2, w + 2, OUTLINE);
      for (let i = 2; i < len - recoil; i++) box(x + dx * i - w / 2, y - 2 + dy * i - w / 2, w, w, c);
    },
  });
  for (let i = 0; i <= lvl; i++) box(x - 6 + i * 4, y + 5, 3, 2, '#ffd75e');
}
