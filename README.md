# Gooward

A pixel art tower defense: place turrets beside the road and stop the slimes before they reach your gate.

## How to play

Download or clone the repository and open `index.html` in a modern browser. There is nothing to install or build.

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

## Balance test

`test/balance.js` runs the real game code in a headless browser, with no one playing. Simple bots try every map: one builds nothing, one builds only Arrows, and one mixes turrets. It needs [Node.js](https://nodejs.org) and [Playwright](https://playwright.dev):

```sh
npm install --no-save playwright
npx playwright install chromium
node test/balance.js
```

It prints each bot's result and then these checks, exiting with an error if any fails:

- No console errors.
- Building nothing loses on every map.
- The mixed bot wins every map.
- The Arrow-only bot loses on Dunes and Hollow.
- Progress survives a page reload.

Run it after changing costs, damage, slime stats or waves. Passing means the difficulty rules still hold, not that the game is fun: the bots play crudely and use no perks.

See [DESIGN.md](DESIGN.md) for the design decisions.
