# Banana Quest

A 2D run-and-jump platformer built with vanilla JavaScript, Canvas 2D, WebAudio and Vite. Auto-run through 500 deterministic levels, collect bananas, dodge hazards and unlock new biomes.

## Play

```bash
npm install
npm run dev      # start the dev server
npm run build    # production build to dist/
```

Open the dev-server URL and press any key or tap to start. Everything runs client-side; progress is saved to `localStorage`.

## Controls

| Action | Keyboard | Touch / Mouse |
| --- | --- | --- |
| Jump | Space / ArrowUp / W | Tap / click the canvas |
| Double jump | Press again while airborne | Tap again mid-air |
| Pause | P / Esc | Pause button |
| Mute | M | Sound button |

Holding the jump button does nothing special — each press is one jump. Timing is everything: jump as you land to chain obstacles, and use the double jump to clear tall trees or cover extra distance.

## Gameplay

- You run automatically; speed ramps up from 250 to 520 px/s as levels progress.
- **One hit ends the run** — no lives, no checkpoints. A shield power-up absorbs one hit; a rocket power-up makes you invincible for 3 seconds and knocks out obstacles in your path.
- A **magnet** pulls nearby bananas toward you.

### Hazards

| Hazard | Unlocks | Notes |
| --- | --- | --- |
| Stumps, rocks, logs | Level 1 | Low obstacles, jump over them |
| Holes (pits) | Level 5 | Time the jump; falling ends the run |
| Bees | Level 15 | Hover and drift; high ones can be run under |
| Tall trees | Level 20 | Too tall for one jump — use a double jump |
| Spikes | Level 30 | Sit inside pits; do not land on them |
| Double hazards | Level 40 | Two obstacles back to back |
| Obstacle + bee | Level 60 | A ground obstacle with a bee right after |
| Spiked pit | Level 90 | A pit with spikes at the bottom |
| Triple hazards | Level 140 | Three obstacles in a row |
| Bee swarm | Level 220 | A group of drifting bees |

### Scoring

- Banana: 10 points each
- Distance: 1 point per 12 px travelled
- Time bonus: 2 points per second survived
- High scores and best distance are tracked per level.

### Stars

- 1 star: finish the level
- 2 stars: collect at least 50% of the bananas
- 3 stars: collect at least 80% of the bananas

### Progression

- Levels unlock in order; finishing level N unlocks level N+1.
- The level-select screen shows up to 50 levels per page with your best stars and score.
- Biomes rotate every 100 levels: **Jungle** (1–100), **Beach** (101–200), **Canyon** (201–300), **Snow Peak** (301–400), **Volcano** (401–500).
- A "Reset progress" option is available on the help screen.

## Level generation

All 500 levels are generated deterministically from a per-level seed (`levelNumber * 7919 + 13`), so level N is always identical for every player.

- Difficulty scales with level: speed increases, hazard density rises, and the mix of hazard types shifts from flat running to obstacle-heavy.
- **Every level is proven beatable**: an automated skilled-player simulation clears all 500 levels with zero failures (`/tmp/opencode/sim-levels.mjs` is the verification harness used during development; the game itself ships no simulation code).
- Hazard spacing guarantees each obstacle is clearable with a well-timed jump (or a double jump for tall trees), so the game is fair at every speed.
- Bananas are placed along the real jump arc so they are always reachable; a post-pass removes any that would overlap an obstacle.

### Structural validation

The generation is also checked structurally for every level: all biomes appear exactly 100 times each, no pit is too wide to jump, no finish flag lands in a pit, and no banana sits inside an obstacle.

## Save format

Progress is stored in a single `localStorage` key `banana-quest-v1`:

```json
{
  "unlocked": 1,
  "stars": { "1": 3, "2": 1 },
  "bestScore": { "1": 12450 },
  "bestDistance": { "1": 8200 },
  "wallet": 3400,
  "muted": false,
  "version": 1
}
```

- `unlocked`: highest unlocked level number (1-based; 1 = only level 1 playable).
- `stars`: level number -> star count (0–3).
- `bestScore` / `bestDistance`: level number -> best score / distance.
- `wallet`: total banana bank across all runs (a secondary currency for future use).
- `muted`: whether sound is off.

## Tech stack

- Vite + vanilla ES modules
- Canvas 2D rendering with a fixed-timestep game loop (60 Hz logic)
- WebAudio for procedural sound effects and a simple music loop
- No runtime dependencies — no game logic depends on AI or network services

## Project structure

```
src/
  config.js                 # physics, scoring, unlocks, biome themes
  main.js                   # app wiring, input, blur auto-pause
  engine/GameLoop.js        # fixed-timestep loop
  engine/Input.js           # keyboard + pointer input
  engine/Camera.js          # camera follow + shake
  engine/Renderer.js        # parallax backgrounds + biome themes
  entities/Player.js        # player physics (gravity, coyote, double jump)
  entities/Obstacle.js      # obstacles + bees
  entities/Collectible.js   # bananas
  entities/PowerUp.js       # shield / magnet / rocket
  entities/Particle.js      # dust, collect, death particles
  game/Game.js              # gameplay rules, collisions, scoring, win/lose
  level/LevelGenerator.js   # deterministic 500-level generator
  audio/AudioManager.js     # procedural SFX + music
  state/Storage.js          # localStorage persistence
  ui/Screens.js             # menus, level select, HUD, overlays
  utils/RNG.js              # mulberry32 seeded RNG
  utils/math.js             # clamp, lerp, overlap helpers
  utils/draw.js             # canvas shape helpers
```
