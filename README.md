# THE LAST LIGHT — a lighthouse keeper's final night

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/nocteaquilaeking/makefun-point-and-click-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/nocteaquilaeking/makefun-point-and-click-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A point-and-click adventure for the make.fun competition
**best-point-and-click-game-20261206-2000** — "Build the best point-and-click game".

You are Mara, keeper of the Gull Rock lighthouse, on the last night before
the lamp is decommissioned. A storm is coming; a ship is out there. Light the
great lamp before dawn.

## The game

Three scenes, one chained story — no combine-everything guessing:

1. **The keeper's cottage** — take the storm lantern, light it, and its flame
   reveals the brass key hidden under the rug. The key opens the oil cabinet.
2. **The cliff path** — Finn, the ghost sailor who drowned off this rock
   forty years ago, remembers everything you did and his words change with
   it. Fill the oil can at the drum; the lantern's light also finds a lost
   brass compass in the rocks.
3. **The lamp room** — pour the oil, wind the clockwork with the crank, and
   light the great lamp with your lantern. The beam sweeps the sea, and the
   ship answers.

Signature mechanic: **light and darkness**. The lantern reveals hidden
hotspots that are invisible in the dark. Hotspots glow and the cursor tells
you what will answer back (Look / Take / Talk / Use / Go). The dialogue bar
always carries the story; the inventory strip is always visible.

## Play it

Open `game/index.html` in a desktop browser — no build step, no network
requests, all art drawn procedurally on canvas 2D, all sounds synthesised
live with the WebAudio API.

Serve locally for testing:

```sh
node serve.ts   # serves game/ on http://localhost:8080
```

Screenshots are deterministic staged states of the game's own code:
`?shot=start|play|hidden|end&seed=1`.

## Structure

- `main.ts` — entrypoint: copies `game/` + `screenshots/` to the output
  directory and writes `dossier.json` (stdlib only, Node 22).
- `game/index.html` — the page; `game/src/` — one file per job:
  `config.js` (palette & layout), `random.js` (seeded scatter),
  `audio.js` (WebAudio synth), `dialogue.js` (lines & typewriter),
  `inventory.js` (what Mara carries), `puzzles.js` (state & puzzle rules),
  `scenes.js` (hotspots & painted backgrounds), `render.js` (one frame),
  `input.js` (mouse → actions), `shots.js` (staged screenshot states),
  `main.js` (boot & frame loop).
- `vendor/makefun-game.ts` — the kit's vendored make.fun library, unchanged.
- `screenshots/` — 4 renders of the game's own code (cover first by name).

## License

MIT — see `LICENSE`.
