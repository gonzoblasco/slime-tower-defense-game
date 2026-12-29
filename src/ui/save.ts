import { MAPS } from '../data/maps';
import { PERK_MAX, PERKS, type PerkId } from '../data/perks';

// Keep this key: it holds players' progress.
const KEY = 'gooward-save-v1';

export interface Save { stars: Record<string, number>; perks: Record<PerkId, number> }

const empty = (): Save => ({ stars: {}, perks: { purse: 0, walls: 0, sharp: 0 } });

/** Reads any saved shape. The first version stored stars as a list in map order. */
export function load(): Save {
  const save = empty();
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (!raw?.stars || !raw.perks) return save;
    if (Array.isArray(raw.stars)) ['meadow', 'dunes', 'hollow'].forEach((id, i) => { if (raw.stars[i]) save.stars[id] = raw.stars[i]; });
    else save.stars = { ...raw.stars };
    for (const id of Object.keys(PERKS) as PerkId[]) save.perks[id] = Math.min(PERK_MAX, raw.perks[id] || 0);
  } catch { /* storage blocked or corrupt: start fresh */ }
  return save;
}

export function store(save: Save): void {
  try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* storage blocked: progress lasts this visit */ }
}

export const starsFor = (save: Save, mapId: string): number => save.stars[mapId] ?? 0;
export const totalStars = (save: Save): number => MAPS.reduce((a, m) => a + starsFor(save, m.id), 0);
export const spentStars = (save: Save): number => Object.values(save.perks).reduce((a, n) => a + n * (n + 1) / 2, 0);
