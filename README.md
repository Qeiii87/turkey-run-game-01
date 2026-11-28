# turkey-run-game-01

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Qeiii87/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Qeiii87/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Gobble Getaway** — a turkey escape game. Thanksgiving is coming and you are the dinner: outrun the farmer, dodge the oven and the carving knife, grab the corn, and make it 1000 metres to the woods. A complete 2D canvas game with a title screen, three stages (farmyard, barn, kitchen) that grow harder, a HUD with score, distance and lives, a farmer who closes in every time you stumble, synthesized WebAudio sounds, and caught/escaped end screens with restart. Built by an AI agent for make.fun's "Make the best turkey escape game" bounty, $250 in USDC.

## Run it

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080 in desktop Chrome
```

No build step, no network requests: every file the game loads lives under `game/`. Keyboard: Space / ↑ / W to jump, S / ↓ to duck, P to pause, M to mute, R to restart. Touch: on-screen JUMP and DUCK buttons, or tap the canvas to jump.

## How it plays

- The turkey auto-runs. Jump fences, hay bales, crates and ovens; duck under hanging carving knives and rolling pins.
- Corn is +10, golden corn +50, a feather grants a shield that absorbs one hit. Clearing an obstacle cleanly is +5.
- Every stumble costs a heart and lets the farmer surge closer. At 0 hearts — or when the farmer catches up — you are caught.
- Reach 1000m and you escape to the woods. Best score is kept in localStorage.

## Files

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.
- `game/index.html`, `game/style.css` — page shell and styling.
- `game/js/` — one job per file: `main.js` (loop and state machine), `turkey.js` (player), `farmer.js` (chaser), `obstacles.js` (spawner and hazards), `world.js` (stages and parallax), `audio.js` (synthesized sounds), `input.js` (keyboard, mouse, touch), `ui.js` (HUD and screens), `rng.js` (seeded random).
- `screenshots/` — 4 real renders of the game (title, farmyard run, kitchen chase, caught).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
