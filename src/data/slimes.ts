export interface SlimeDef<Id extends string = string> {
  name: string;
  hp: number;
  /** tiles per second */
  speed: number;
  gold: number;
  /** body, shade, highlight */
  colors: [string, string, string];
  armor?: number;
  /** fraction of max health restored to neighbours per second */
  heal?: number;
  noSlow?: boolean;
  noBurn?: boolean;
  split?: { into: Id; count: number };
  boss?: boolean;
  size?: number;
  /** lives lost if it reaches the gate (default 1) */
  lives?: number;
  /** seconds between spawns in a wave (default 0.7) */
  spawnGap?: number;
}

const defs = {
  green:  { name: 'Green',  hp: 30,   speed: 1.15, gold: 6,   colors: ['#8ee66b', '#4cb04a', '#d6ffc4'] },
  blue:   { name: 'Blue',   hp: 24,   speed: 2.2,  gold: 7,   colors: ['#6bb8ff', '#3b74cc', '#cfe8ff'], spawnGap: .45 },
  stone:  { name: 'Stone',  hp: 80,   speed: .8,   gold: 11,  colors: ['#b4b0a8', '#767269', '#e6e3da'], armor: 11 },
  pink:   { name: 'Pink',   hp: 60,   speed: 1.0,  gold: 8,   colors: ['#ff9ac8', '#cc5a92', '#ffd9ec'], split: { into: 'mini' as const, count: 2 } },
  mini:   { name: 'Mini',   hp: 16,   speed: 1.5,  gold: 2,   colors: ['#ffb8d8', '#cc5a92', '#ffe6f2'], size: .65 },
  violet: { name: 'Violet', hp: 90,   speed: .95,  gold: 14,  colors: ['#b07cff', '#6f45b8', '#e3d0ff'], heal: .05 },
  frost:  { name: 'Frost',  hp: 75,   speed: 1.35, gold: 11,  colors: ['#d8f6ff', '#8fc3d9', '#ffffff'], noSlow: true },
  ember:  { name: 'Ember',  hp: 95,   speed: 1.2,  gold: 12,  colors: ['#ff7a45', '#b83a22', '#ffd28a'], noBurn: true },
  king:   { name: 'King',   hp: 1100, speed: .6,   gold: 120, colors: ['#ffd75e', '#c28f1d', '#fff3bd'], armor: 7, size: 2, boss: true, lives: 5, spawnGap: 3 },
} satisfies Record<string, SlimeDef>;

export type SlimeId = keyof typeof defs;
// Fails to compile if a slime splits into one that does not exist.
export const SLIMES: Record<SlimeId, SlimeDef<SlimeId>> = defs;
