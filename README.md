# Sunny Plot 🌻

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/dazhisun17-oss/gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/dazhisun17-oss/gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

An original gardening game for the make.fun "best gardening game" bounty.
You tend four beds through four seasons: sow carrot, tomato, pumpkin and
lettuce seeds, water them every day with the can in your hand, pull weeds,
squash aphids, and pick each crop when it is ripe to sell it. Every crop
grows fastest in its favourite season, rain waters the beds for free, and a
crop left thirsty for two days withers. Earn 150 coins by the end of Day 28
to become Harvest Hero.

## How to play

- **Move:** Arrow keys / WASD, or click a plot to work it directly.
- **Tools:** click the sidebar or press 1–4 (seeds), 5/W (watering can),
  6/E (harvest basket), 7/Q (weeding fork).
- **Plant:** pick a seed, click an empty plot. **Water:** click a planted
  plot — crops only grow on watered days. **Harvest:** click a ripe crop
  (gold ring) to pick and sell it.
- **Seeds:** click a seed row to plant it, click `+price` to buy one more.
- **End Day:** N or the red button — crops grow overnight, weeds may sprout,
  it may rain, and the season turns every 7 days.
- **Pause the sound:** M. **Play again:** R on the results panel.

## The screen

The 28-day season calendar runs across the top (Spring, Summer, Autumn,
Winter — the current day is outlined), coins and weather sit above it, the
four beds fill the garden, and the sidebar holds your tools, the seed shop
with its counts, the harvest basket, and the 150-coin goal bar.

## Run it

Static files only — no build step, no network requests, no libraries:

```sh
# serve game/ with any static server, then open it in desktop Chrome
python3 -m http.server --directory game 8080
```

Or `node serve.ts`, then open http://localhost:8080.
`?seed=N` fixes the overnight dice; `?shot=start|play|harvest|end`
stages a screenshot scene instead of running the loop.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with `buildDossier` from the vendored make.fun
library (`vendor/makefun-game.ts`, the kit's copy, unchanged).

## Layout

- `game/index.html` — the page; the canvas and the status line.
- `game/src/config.js` — tuning, crops, seasons, board geometry.
- `game/src/random.js` — seeded RNG (mulberry32).
- `game/src/world.js` — garden state: planting, watering, harvest, weeds,
  bugs, seasons, the day cycle and the shop.
- `game/src/input.js` — keyboard and mouse.
- `game/src/render.js` — every pixel: beds, crops at each stage, the
  gardener with the watering can, the calendar, the sidebar.
- `game/src/shots.js` — the four staged screenshot scenes.
- `game/src/audio.js` — synthesized WebAudio bleeps, no audio files.
- `game/src/main.js` — the game loop and `?shot=` staging.
