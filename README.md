# Gooward

A pixel art tower defense: place turrets beside the road and stop the slimes before they reach your gate.

## How to play

Play it in the browser at <https://gonzoblasco.github.io/slime-tower-defense-game/>, or run it locally with [Node.js](https://nodejs.org) 22:

```sh
npm install
npm run dev
```

Then open the address it prints.

1. Pick a map. Only Meadow is open at first.
2. Choose a turret and click a free tile. You can't build on the road or on scenery.
3. Start the wave. Kills and cleared waves give you gold for more turrets and upgrades.
4. Survive every wave to win. If your lives reach zero, the gate falls.

| Action | Control |
|---|---|
| Choose a turret | `1`–`6`, or click it in the bar |
| Build | Click a free tile |
| Start the next wave | `Space` |
| Select a built turret | Click it |
| Upgrade / sell / change target | `U` / `S` / `T` |
| Cancel | `Esc` or right-click |
| Pause | `P` |

Speed (1x to 3x), sound and the map menu are buttons at the top.

### Turrets

| Turret | Cost | Use it for |
|---|---|---|
| Arrow | 50 | Cheap single-target damage; weak against armor |
| Cannon | 100 | Splash damage on crowds |
| Frost | 80 | Slowing groups |
| Flame | 120 | Burn damage that ignores armor |
| Tesla | 150 | Lightning that jumps between slimes |
| Sniper | 170 | Long range, heavy damage, ignores armor |

Each turret has three levels and can target the first, strongest or closest slime.

Watch for slimes that change the answer: Stone slimes are armored, Pink ones split, Violet ones heal their neighbors, Frost ones can't be slowed and Ember ones can't burn.

### Stars and perks

Winning earns up to 3 stars per map, based on the lives you have left: 3 for at least 90%, 2 for at least 50%, otherwise 1. Dunes opens at 1 total star and Hollow at 3. Stars also buy permanent perks (more gold, lives or damage), and you can reset them to spend the stars differently. Progress is saved in your browser.

## Project layout

| Folder | What lives there | May use |
|---|---|---|
| `src/data` | Towers, slimes, maps, perks | nothing else |
| `src/sim` | The rules. No screen, no sound | `data` |
| `src/render`, `src/audio`, `src/ui` | Drawing, sound, menu, HUD and saving | `data`, `sim` |
| `src/app.ts` | Connects them: loop and input | everything |

## Adding content

- **Map:** add an entry to `src/data/maps.ts` with a new `id`. Saved stars are tied to the `id`, so never rename one.
- **Slime:** add an entry to `src/data/slimes.ts` and use it in a wave.
- **Tower:** add an entry to `src/data/towers.ts`. The project then won't compile until you give it a look (`src/render/towers.ts`) and a sound (`src/audio/sound.ts`).
- **A new way of attacking:** add its `kind` in `src/data/towers.ts` and handle it in `src/sim/attacks.ts`.

## Tests

```sh
npx playwright install chromium   # once
npm test
```

This type-checks, builds a test version (the public build plus the `window.__td` hook the tests drive) and runs it in a headless browser:

- **Golden trace:** scripted games must produce exactly the recorded states (`test/golden.json`). It catches any change in behaviour, even one that leaves the winner unchanged.
- **Balance:** building nothing loses, a mix of turrets wins every map, and Arrows alone lose on Dunes and Hollow.
- **Interface:** building, targeting, selling, pausing, perks and saved progress.

If you changed the rules on purpose, run `npm run build:test && node test/run.cjs --update` and commit the new `golden.json` with the change. The tests don't cover how it sounds, how it feels to play, or real phones.

See [DESIGN.md](DESIGN.md) for the game design and [docs/adr](docs/adr) for technical decisions.
