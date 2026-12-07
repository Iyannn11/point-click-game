# The Last Lighthouse

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Iyannn11/point-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Iyannn11/point-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A point-and-click adventure for the [make.fun bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000): **"Make the best point and click game"**.

An old lighthouse keeper must light the beacon before the storm swallows the coast. The lamp is dark, the oil is locked away, and forty-seven ships are out there in the dark. One painted cliff-top scene, three usable hotspots, a keeper who remembers everything you have done — and one crank between the dark and the light.

## How to play

1. **Click the Brass Key** on the table — the keeper walks over and takes it.
2. **Select the key** in the inventory strip, then **click the Oil Can** on the shelf to unlock the storeroom and take it.
3. **Select the oil can**, then **click the Lens Crank** at the lighthouse foot to fill the lamp.
4. **Click the crank again** to turn it — **LIGHT THE BEACON: 47 SHIPS SAVED.**

Hover a hotspot to see it glow; the cursor turns into a pointer over anything usable. The keeper talks you through every step, and the discoveries log (top left) remembers what you found. `R` restarts, `1`/`2` select inventory items, `Esc` clears the selection.

## Play it

Serve `game/` with any static server and open `game/index.html` — no build step, no network, no libraries. Every pixel is drawn in canvas code.

```
npx serve game
# or: python3 -m http.server --directory game 8000
```

## Files

- `game/index.html` — the page, canvas + module entry
- `game/src/config.js` — canvas size, palette, hotspot geometry, hook and payoff
- `game/src/world.js` — game state and the puzzle chain
- `game/src/render.js` — the painted scene and all UI panels
- `game/src/input.js` — hover, cursor, clicks, walking to hotspots
- `game/src/dialogue.js` — the keeper's lines and the discovery log
- `game/src/main.js` — the game loop and the `?shot=` screenshot presets

## License

MIT — see [LICENSE](LICENSE).
