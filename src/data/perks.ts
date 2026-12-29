export const PERK_MAX = 3;
export const PERKS = {
  purse: { name: 'Fat Purse', desc: '+40 starting gold per rank' },
  walls: { name: 'Thick Walls', desc: '+5 lives per rank' },
  sharp: { name: 'Sharp Ammo', desc: '+6% damage per rank' },
};
export type PerkId = keyof typeof PERKS;
export type Ranks = Partial<Record<PerkId, number>>;
