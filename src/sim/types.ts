import type { MapDef } from '../data/maps';
import type { Ranks } from '../data/perks';
import type { SlimeDef, SlimeId } from '../data/slimes';
import type { TowerId } from '../data/towers';

export interface Path { seg: { a: Vec; b: Vec; l: number; at: number }[]; len: number }
export interface Vec { x: number; y: number }

export interface Foe extends Vec {
  id: number; kind: SlimeId; def: SlimeDef<SlimeId>; path: number; d: number;
  hp: number; max: number; slow: number; slowT: number; burn: number; burnT: number;
  flash: number; wave: number;
}

export type TargetMode = 'first' | 'strong' | 'close';

export interface Tower extends Vec {
  type: TowerId; tx: number; ty: number; lvl: number; cd: number;
  mode: TargetMode; spent: number; aim: number; kick: number;
}

export type Shot = Vec & { target: Foe; tx: number; ty: number; damage: number; speed: number; done?: boolean } & (
  | { kind: 'bolt' }
  | { kind: 'splash'; radius: number }
  | { kind: 'burn' }
);

export interface Game {
  mapIndex: number; map: MapDef; perks: Ranks; paths: Path[];
  road: Set<string>; blocked: Set<string>;
  gold: number; lives: number; maxLives: number; wave: number;
  towers: Tower[]; foes: Foe[]; shots: Shot[];
  queue: { kind: SlimeId; at: number }[];
  t: number; spawnT: number; active: boolean; over: 'win' | 'lose' | null;
  nextId: number; spawned: number;
  /** what just happened, for whoever draws or plays sounds */
  emit: (e: GameEvent) => void;
}

/** The rules never draw or play anything: they report, and the outside reacts. */
export type GameEvent =
  | { type: 'build' | 'upgrade' | 'sell' | 'wave' | 'leak' }
  | { type: 'fire'; tower: TowerId }
  | { type: 'death'; x: number; y: number; kind: SlimeId }
  | { type: 'pulse'; x: number; y: number; radius: number }
  | { type: 'chain' | 'beam'; points: [number, number][] }
  | { type: 'explosion'; x: number; y: number; radius: number };
