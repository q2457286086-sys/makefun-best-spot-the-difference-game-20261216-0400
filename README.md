# Paper Cranes: Spot the Difference

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/q2457286086-sys/makefun-best-spot-the-difference-game-20261216-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/q2457286086-sys/makefun-best-spot-the-difference-game-20261216-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

A spot-the-difference game across four paper seasons, built for the make.fun
bounty `best-spot-the-difference-game-20261216-0400`. Every scene is painted
procedurally with Canvas 2D — no images, no audio files, no network requests.

## How to play

Two near-identical pictures sit side by side. Click a change on either panel
to mark it. Find all of them before the clock runs out:

- **Level 1 · Sakura Garden** (spring) — 5 differences, 2:30
- **Level 2 · Summer Beach Market** — 6 differences, 2:50
- **Level 3 · Maple Tea House** (autumn) — 7 differences, 3:10
- **Level 4 · Snow-Lit Town** (winter) — 8 differences, 3:30

Scoring: +100 per find, −20 and −5 seconds per wrong tap, −40 per hint, plus
a time bonus for finishing early. Restarting a level refunds that level's
points, so scores cannot be farmed.

Controls: mouse or touch to spot; arrow keys move the keyboard crosshair,
Enter/Space confirms, Tab switches panel, H hints, P pauses, R restarts.
Pausing freezes the clock and covers both pictures.

## Layout

- `game/index.html`, `game/styles.css` — page frame
- `game/differences.js` — level and difference data
- `game/scenes.js` — procedural scene painting for both panels
- `game/game.js` — state machine, input, scoring, rendering
- `game/audio.js` — WebAudio synth sound effects
- `game/main.js` — bootstrap and screenshot presets
- `main.ts` — copies `game/` and `screenshots/` to the output and writes
  `dossier.json` via `vendor/makefun-game.ts`

## Run locally

```sh
node serve.ts            # serves game/ at http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots live in `screenshots/`; the first by name is the cover. They are
staged with `?shot=cover`, `?shot=hint`, `?shot=winter` and `?shot=title`.

Licensed under the MIT License (see `LICENSE`).
