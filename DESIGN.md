# Gooward: design

## The core decision
The path is fixed, so the player's questions are **where** (how much road a tile covers),
**what** (each slime type punishes a one-turret army) and **when** (build wide now or upgrade).

## Content
- 3 maps: Meadow (12 waves), Dunes (15), Hollow (18, two entrances)
- 6 turrets, 3 levels each, selectable targeting (first / strong / close)
- 8 slimes, each asking for an answer:
  | Slime | Trait | Answer |
  |---|---|---|
  | Green | basic | anything |
  | Blue | fast | Frost |
  | Stone | armor (flat reduction per hit) | Sniper, Flame |
  | Pink | splits in two | Cannon, Tesla |
  | Violet | heals neighbours | target "strong", burst |
  | Frost | cannot be slowed | raw damage |
  | Ember | cannot burn | anything but Flame |
  | King | boss | focused upgrades |
- Progression: up to 3 stars per map; stars unlock maps and buy permanent perks; saved locally.

## Art brief (fixed before building)
Original pixel art drawn in code, 320x176 canvas, 16 px tiles, nearest-neighbour scaling.
Top-down, one palette per map, dark outlines, slimes squash and stretch, splats on death.
Chiptune sound synthesised in the browser. No art or audio files, no network requests while playing.

## Gates (written before tuning)
1. No console errors.
2. Building nothing loses on every map.
3. A bot using a mix of turrets wins every map.
4. A bot building only Arrow turrets does not win Dunes or Hollow.
5. Progress survives a reload.
