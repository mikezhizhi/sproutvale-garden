# Sproutvale Garden

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/mikezhizhi/sproutvale-garden/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/mikezhizhi/sproutvale-garden/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

A complete, original gardening game for the [make.fun best gardening game bounty](https://make.fun/c/best-gardening-game-20261201-2200). It runs offline in a desktop browser from static files — no build step, no network requests.

## Play

Plant seeds in four garden beds, keep them watered with the can (refill at the pond), harvest ripe crops and sell them. Reach **500 coins in 28 days** — four seasons of seven days each.

- **6 crops, 6 schedules:** Radish (2 days) to Pumpkin (7 days). Crops grow twice as fast in their own season and stall in winter — except Frostberry, which only wakes in the cold.
- **Water and soil carry between days:** a watered bed feeds growth overnight; two dry days in a row and the crop withers.
- **Rain** soaks every bed for free — watch the season calendar's forecast dots.
- **Keyboard + mouse:** click plots to use the selected tool, `1–4` pick tools, `Tab` cycles seeds, `R` refills the can, `N` ends the day, `M` mutes.

## Run it

```sh
node serve.ts   # serves game/ at http://localhost:8080
```

## Layout

- `game/` — the playable game (plain HTML + ES modules, no libraries)
  - `game/src/crops.js` — crop catalogue, growth stages, seasonal speed
  - `game/src/seasons.js` — the 28-day, four-season calendar
  - `game/src/garden.js` — beds, planting, watering, growth, harvest
  - `game/src/inventory.js` — seeds, harvest basket, coins, shop
  - `game/src/render.js` — all canvas drawing
  - `game/src/input.js` — keyboard and mouse
  - `game/src/audio.js` — synthesized WebAudio effects
  - `game/src/shots.js` — deterministic screenshot scenes
  - `game/src/main.js` — state, actions, main loop
- `main.ts` — the make.fun entry program (Node 22): copies `game/` + `screenshots/` to `/output` and writes `dossier.json`
- `screenshots/` — four real renders of the game in a browser
