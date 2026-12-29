import { COLS, ROWS, TILE } from '../data/config';
import type { PropId } from '../data/maps';
import type { Game } from '../sim/types';
import { OUTLINE, rect } from './pixel';

// A new scenery type does not compile until it has a look here.
const PROPS: Record<PropId, (g: CanvasRenderingContext2D, x: number, y: number) => void> = {
  tree: (g, x, y) => { rect(g, x + 7, y + 9, 3, 5, '#6b4a2b'); rect(g, x + 3, y + 2, 11, 8, OUTLINE); rect(g, x + 4, y + 3, 9, 6, '#2f6b35'); rect(g, x + 5, y + 3, 4, 2, '#57a04a'); },
  cactus: (g, x, y) => { rect(g, x + 6, y + 2, 5, 12, OUTLINE); rect(g, x + 7, y + 3, 3, 11, '#4d8a4a'); rect(g, x + 3, y + 6, 3, 4, '#4d8a4a'); rect(g, x + 11, y + 4, 3, 4, '#4d8a4a'); },
  crystal: (g, x, y) => { rect(g, x + 6, y + 2, 4, 12, '#9fe8ff'); rect(g, x + 3, y + 7, 3, 7, '#6bb0e0'); rect(g, x + 10, y + 6, 3, 8, '#c9a6ff'); rect(g, x + 7, y + 3, 1, 8, '#fff'); },
};

export function paintBackground(game: Game): HTMLCanvasElement {
  const m = game.map;
  const canvas = document.createElement('canvas');
  canvas.width = COLS * TILE;
  canvas.height = ROWS * TILE;
  const g = canvas.getContext('2d')!;
  let seed = 7 + game.mapIndex * 97;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  rect(g, 0, 0, canvas.width, canvas.height, m.ground[0]);
  for (let i = 0; i < 700; i++) rect(g, rnd() * canvas.width, rnd() * canvas.height, rnd() < .5 ? 2 : 1, 1, m.ground[1 + (i % 2)]);
  for (const k of game.road) {
    const [x, y] = k.split(',').map(Number);
    rect(g, x * TILE, y * TILE, TILE, TILE, m.road[0]);
    for (let i = 0; i < 7; i++) rect(g, x * TILE + rnd() * 14, y * TILE + rnd() * 14, 2, 1, m.road[1]);
    const edges = [[0, -1, 0, 0, TILE, 2], [0, 1, 0, TILE - 2, TILE, 2], [-1, 0, 0, 0, 2, TILE], [1, 0, TILE - 2, 0, 2, TILE]];
    for (const [dx, dy, ex, ey, w, h] of edges)
      if (!game.road.has((x + dx) + ',' + (y + dy)) && x + dx >= 0 && x + dx < COLS) rect(g, x * TILE + ex, y * TILE + ey, w, h, m.road[1]);
  }
  for (const [x, y] of m.props) {
    rect(g, x * TILE + 3, y * TILE + 13, 10, 2, '#0004');
    PROPS[m.prop](g, x * TILE, y * TILE);
  }
  const path = m.paths[0], X = (COLS - 1) * TILE, Y = path[path.length - 1][1] * TILE;
  rect(g, X + 1, Y - 6, 15, 21, OUTLINE); rect(g, X + 2, Y - 2, 13, 16, '#a7a2b8');
  for (const i of [2, 7, 12]) rect(g, X + i, Y - 5, 3, 3, '#a7a2b8');
  rect(g, X + 5, Y + 6, 6, 8, '#4a3426'); rect(g, X + 4, Y + 1, 2, 3, OUTLINE); rect(g, X + 11, Y + 1, 2, 3, OUTLINE);
  return canvas;
}
