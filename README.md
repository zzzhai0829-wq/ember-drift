# Ember Drift

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/zzzhai0829-wq/ember-drift/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/zzzhai0829-wq/ember-drift/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

A paper lantern adrift in the night. **Ember Drift** is a complete arcade
game that runs offline in a desktop browser from static files: steer Luma
the lantern, catch falling embers, dodge gloomy purple shards, and flare-dash
straight through them.

## How to play

- **Move:** `←` `→` or `A` `D`, or glide after the mouse.
- **Flare dash:** `Space` or click. A 0.22s burst at 3.1x speed that smashes
  every shard inside its ring for **+25** each. Cooldown 1.4s.
- **Catch embers:** each catch raises the combo (up to **x8**) and pays
  **10 x combo**. Miss one, or wait 3 seconds, and the combo breaks.
- **Golden novas** pay **50 x combo**. **Hearts** restore a life (max 5).
- **Waves** rise every 25 seconds: falls get faster, spawns get denser,
  shards get more common.
- **3 lives.** A shard hit costs one and leaves Luma invincible for 1.5s.
- `Enter` starts, `R` restarts instantly, `P` pauses, `M` mutes.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Hand it in (writes `game/`, `screenshots/` and `dossier.json` to `/output`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Files

- `game/index.html` — the page, one canvas, no network requests.
- `game/src/config.js` — every tuning number.
- `game/src/random.js` — seeded random (mulberry32) for replays and shots.
- `game/src/world.js` — the rules, pure data, no DOM.
- `game/src/render.js` — all art, drawn by hand on canvas.
- `game/src/audio.js` — synthesized WebAudio sound, no audio files.
- `game/src/input.js` — keyboard and mouse.
- `game/src/shots.js` — deterministic screenshot scenes (`?shot=...&seed=1`).
- `game/src/main.js` — frame loop, screens, test hook.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

Made for the make.fun best arcade game bounty
(`best-arcade-game-20261201-2000`). Original art, sounds and names.
