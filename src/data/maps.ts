import type { SlimeId } from './slimes';

export type Point = [x: number, y: number];
export type PropId = 'tree' | 'cactus' | 'crystal';
/** A wave is a list of groups that arrive one after another. */
export type Wave = [SlimeId, number][];

export interface MapDef {
  /** stable key used by saved progress: never change or reuse it */
  id: string;
  name: string;
  starsNeeded: number;
  gold: number;
  /** health growth per wave */
  scale: number;
  ground: [string, string, string];
  road: [string, string];
  prop: PropId;
  /** one or more routes, as tile waypoints; all must end at the gate */
  paths: Point[][];
  props: Point[];
  waves: Wave[];
}

export const MAPS: MapDef[] = [
  {
    id: 'meadow', name: 'Meadow', starsNeeded: 0, gold: 200, scale: .154,
    ground: ['#4f8f45', '#468040', '#5fa352'], road: ['#c9a36a', '#a98450'], prop: 'tree',
    paths: [[[-1, 2], [4, 2], [4, 8], [9, 8], [9, 3], [14, 3], [14, 8], [20, 8]]],
    props: [[1, 0], [2, 6], [7, 1], [7, 5], [12, 10], [17, 1], [18, 5], [0, 9], [11, 0], [16, 5]],
    waves: [
      [['green', 8]], [['green', 12]], [['green', 8], ['blue', 5]], [['blue', 14]],
      [['green', 10], ['stone', 4]], [['pink', 8]], [['stone', 8], ['blue', 10]], [['green', 20], ['pink', 6]],
      [['violet', 4], ['green', 16]], [['stone', 12], ['blue', 14]], [['pink', 14], ['violet', 5]],
      [['stone', 8], ['king', 1], ['green', 14]],
    ],
  },
  {
    id: 'dunes', name: 'Dunes', starsNeeded: 1, gold: 220, scale: .196,
    ground: ['#d9b46c', '#cfa75e', '#e6c580'], road: ['#a9774a', '#8c5f39'], prop: 'cactus',
    paths: [[[-1, 5], [3, 5], [3, 1], [10, 1], [10, 9], [16, 9], [16, 4], [20, 4]]],
    props: [[1, 2], [6, 4], [7, 7], [12, 0], [13, 5], [18, 7], [1, 8], [5, 10], [18, 1]],
    waves: [
      [['green', 12]], [['blue', 10]], [['green', 10], ['stone', 5]], [['ember', 7]], [['pink', 10], ['blue', 8]],
      [['stone', 12]], [['ember', 10], ['blue', 14]], [['violet', 6], ['stone', 8]], [['king', 1], ['green', 20]],
      [['pink', 18]], [['ember', 16], ['violet', 5]], [['blue', 30]], [['stone', 18], ['violet', 6]],
      [['pink', 16], ['ember', 14]], [['king', 2], ['violet', 6], ['ember', 10]],
    ],
  },
  {
    id: 'hollow', name: 'Hollow', starsNeeded: 3, gold: 300, scale: .14,
    ground: ['#4a4466', '#413c5c', '#575078'], road: ['#8d86a3', '#6f6887'], prop: 'crystal',
    paths: [
      [[-1, 1], [6, 1], [6, 5], [13, 5], [13, 8], [20, 8]],
      [[-1, 9], [6, 9], [6, 5], [13, 5], [13, 8], [20, 8]],
    ],
    props: [[2, 4], [2, 6], [9, 1], [10, 9], [16, 3], [17, 10], [9, 3], [18, 5], [0, 0]],
    waves: [
      [['green', 14]], [['blue', 12]], [['stone', 8], ['green', 10]], [['frost', 8]], [['pink', 12]],
      [['ember', 12], ['blue', 10]], [['violet', 6], ['stone', 10]], [['frost', 16]], [['king', 1], ['pink', 12]],
      [['stone', 16], ['blue', 20]], [['ember', 18], ['violet', 6]], [['frost', 20], ['pink', 10]],
      [['king', 2], ['green', 20]], [['stone', 22], ['violet', 8]], [['blue', 30], ['frost', 16]],
      [['pink', 24], ['ember', 16]], [['violet', 10], ['stone', 20], ['frost', 14]],
      [['king', 4], ['violet', 8], ['ember', 16]],
    ],
  },
];
