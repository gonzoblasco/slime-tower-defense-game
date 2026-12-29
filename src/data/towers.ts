export interface Level { cost: number; damage: number; range: number; cooldown: number }

/** How a tower hurts. Each kind has its own extra numbers per level. */
export type Attack =
  | { kind: 'bolt'; levels: Level[] }
  | { kind: 'splash'; levels: (Level & { radius: number })[] }
  | { kind: 'burn'; levels: Level[] }
  | { kind: 'hitscan'; levels: Level[] }
  | { kind: 'slowPulse'; levels: (Level & { slow: number })[] }
  | { kind: 'chain'; levels: (Level & { jumps: number })[] };

export type TowerDef = { name: string; color: string; desc: string } & Attack;

const lv = (cost: number, damage: number, range: number, cooldown: number): Level => ({ cost, damage, range, cooldown });

// Order here is the order in the toolbar and of the 1-6 keys.
const defs = {
  arrow: {
    name: 'Arrow', color: '#c98d4f', desc: 'Cheap, quick, single target. Weak against armor.',
    kind: 'bolt', levels: [lv(50, 9, 2.6, .55), lv(55, 16, 2.9, .48), lv(90, 28, 3.3, .40)],
  },
  cannon: {
    name: 'Cannon', color: '#8b8fa3', desc: 'Splash damage for crowds. Slow reload.',
    kind: 'splash', levels: [{ ...lv(100, 22, 2.4, 1.5), radius: 1.0 }, { ...lv(90, 42, 2.6, 1.4), radius: 1.2 }, { ...lv(150, 80, 2.9, 1.3), radius: 1.4 }],
  },
  frost: {
    name: 'Frost', color: '#7fd8ff', desc: 'Slows everything nearby. Frost slimes resist.',
    kind: 'slowPulse', levels: [{ ...lv(80, 3, 2.0, 1.0), slow: .35 }, { ...lv(70, 6, 2.3, .9), slow: .48 }, { ...lv(110, 10, 2.7, .8), slow: .6 }],
  },
  flame: {
    name: 'Flame', color: '#ff8a3d', desc: 'Burns over time and ignores armor. Ember slimes resist.',
    kind: 'burn', levels: [lv(120, 14, 2.1, .8), lv(110, 26, 2.3, .75), lv(170, 48, 2.6, .7)],
  },
  tesla: {
    name: 'Tesla', color: '#d9a6ff', desc: 'Lightning jumps between slimes.',
    kind: 'chain', levels: [{ ...lv(150, 18, 2.4, 1.0), jumps: 3 }, { ...lv(130, 30, 2.6, .9), jumps: 4 }, { ...lv(200, 52, 2.9, .8), jumps: 6 }],
  },
  sniper: {
    name: 'Sniper', color: '#e8e2a0', desc: 'Huge range and damage, pierces armor. Very slow.',
    kind: 'hitscan', levels: [lv(170, 70, 5.5, 2.2), lv(150, 150, 6.5, 2.0), lv(230, 320, 8, 1.8)],
  },
} satisfies Record<string, TowerDef>;

export type TowerId = keyof typeof defs;
export const TOWERS: Record<TowerId, TowerDef> = defs;
export const TOWER_IDS = Object.keys(defs) as TowerId[];
