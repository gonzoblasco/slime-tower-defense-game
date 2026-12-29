import { TILE } from '../data/config';
import type { MapDef, Point } from '../data/maps';
import type { Path, Vec } from './types';

export function buildPath(points: Point[]): Path {
  const P = points.map(([x, y]) => ({ x: x * TILE + TILE / 2, y: y * TILE + TILE / 2 }));
  let len = 0;
  const seg: Path['seg'] = [];
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], b = P[i], l = Math.hypot(b.x - a.x, b.y - a.y);
    seg.push({ a, b, l, at: len });
    len += l;
  }
  return { seg, len };
}

export function posAt(path: Path, d: number): Vec {
  let s = path.seg[0];
  for (const q of path.seg) { if (d >= q.at) s = q; else break; }
  const k = Math.min(1, (d - s.at) / s.l);
  return { x: s.a.x + (s.b.x - s.a.x) * k, y: s.a.y + (s.b.y - s.a.y) * k };
}

export function roadTiles(map: MapDef): Set<string> {
  const set = new Set<string>();
  for (const pts of map.paths) for (let i = 1; i < pts.length; i++) {
    let [x, y] = pts[i - 1];
    const [bx, by] = pts[i];
    for (;;) {
      set.add(x + ',' + y);
      if (x === bx && y === by) break;
      x += Math.sign(bx - x);
      y += Math.sign(by - y);
    }
  }
  return set;
}
