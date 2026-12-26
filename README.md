# The Modern American Trail

A satirical Oregon Trail. Three friends escape the Liberal Paradise of Portland in a van and drive about 4,000 miles through a hostile regime, stopping at other safe havens, to reach the Safe Haven of Vermont. Manage food, cash, health and morale; make choices at checkpoints and roadside events; get at least one person across the state line.

The game is 3D (Three.js through react-three-fiber), built for phones first, and runs entirely in the browser. There is no server code, no AI and no outside network calls: every line is hand-written.

React + Vite + TypeScript, hosted on Cloudflare Pages (free tier).

## Quick start

```bash
npm install
npm run dev          # Vite dev server at http://localhost:5173
```

To run it the way Cloudflare serves it:

```bash
npm run pages:dev    # builds, then `wrangler pages dev` at http://localhost:8788
```

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Vite dev server with hot reload |
| `npm run build` | Type-check, then build to `dist/` |
| `npm run pages:dev` | Build and serve with Wrangler, as on Cloudflare |
| `npm test` | Vitest engine tests |
| `npm run validate` | Check event content (schema, effect bounds, chains, flags) and print a coverage report |
| `npm run sim` | 10,000 seeded headless runs per difficulty with four bots; reports win rates against targets |
| `npm run map` | Rebuild the 3D map data from US Census boundaries |
| `npm run check` | Typecheck + validate + test |

`npm run sim -- --runs 2000 --bot casual --difficulty normal` narrows a run. Add `--strict` to exit non-zero if the casual bot misses a target.

## How it's built

```
src/engine/        Pure game engine: no React, no Math.random, no DOM
  engine.ts        applyAction(state, action) reducer, newGame()
  day.ts           A day on the road; encounter.ts: events; town.ts: stops
  play.ts          Turns minigame scores into results
  selectors.ts     Read-only queries shared by UI, bots and tests
  save.ts          Versioned, validated saves with migrations (v3 and later load)
  data/            Route, characters, items, events, decrees, hazards, talks, billboards, epilogues
src/three/         The 3D layer, lazy-loaded
  Stage.tsx        Canvas, camera, lights, stop scenes, driving and crate games
  World.tsx        Scrolling road, seasons and weather; MapScene.tsx: the US map
  models.ts        Every model, as lists of colored primitives; dioramas.ts: the 15 stops
  cast.ts, spec.ts What to stage for a given game state (pure, no three.js)
src/ui/            HUD, sheets, minigames, postcards, sound, settings, 2D fallback
scripts/           sim.ts, bots.ts, validate-content.ts, build-map.ts
```

**The engine is the game.** The UI and the 3D scenes only dispatch actions and render state. Given the same seed and actions, a run is identical everywhere. Minigames hand a score from 0 to 1 to the engine as part of the action, so saves and tests still work.

**Graphics settings:** Full 3D, Light 3D (no shadows, less scenery, lower resolution) and 2D. Weak devices start on Light, devices without WebGL get 2D, resolution drops by itself if frames do, and reduced-motion settings are honored.

## How a run works

You start in Portland with a van, three travelers and some supplies, and drive about 4,000 miles to Vermont. A run takes roughly 25 minutes. One survivor is enough to win.

- **Travel setting:** Scenic heals people and spares the van, Steady is normal, Floor it is 30% faster and wears everything out.
- **Decrees:** each run has one regime decree that bends a rule.
- **Paradises** have a market, a garage and a safe house. **Landmarks** give you two of: talk, scavenge, odd jobs, lie low, motel. One button fills up for the next stretch.
- **Road hazards** can be dodged by hand or left to the odds.
- **Heat** rises at checkpoints. At 60 you're wanted; at 100 you're arrested.
- **Factions** (Resistance, Faithful, Militia) remember you.

**Minigames:** Take the Wheel (dodging), Beat the Beagle (hiding contraband), What's in the Box (scavenging), Talk Your Way Past (checkpoint small talk) and Patch the Van (matching parts). All are optional. A score of 50% succeeds without a roll and 85% earns a bonus. Below that you get the same roll you'd have had by skipping. A party member with the right skill makes the game easier.

**Second chances:** shortages are flagged before they're fatal, and the hotline brings supplies once between paradises. The first time each person would die, they hang on. No single event kills someone in decent shape, and the first failed jailbreak is a final warning.

## Balance

Tuned with `npm run sim`. **Casual** is a first-timer who skips every minigame and never changes the travel setting; the targets are set for them. **Smart** plays carefully. **Tapper** presses the big buttons and picks event choices at random. Before is the previous release.

| Difficulty | Casual target | Casual before | Casual now | Smart now | Tapper now |
|---|---|---|---|---|---|
| Easy | 80–90% | 32.2% | 86.6% | 98.4% | 51.9% |
| Normal | 60–70% | 11.3% | 62.7% | 89.5% | 26.5% |
| Hard | 25–35% | 4.0% | 34.6% | 63.7% | 7.5% |

Winning runs take about 32–38 days, down from about 46–53.

## Content

All content is data in `src/engine/data/`, checked by `npm run validate` and the tests:

- **Events** (`events/`): 309, including 12 quest chains of 3–4 beats. A run shows about 20.
- **Decrees** 16, **road hazards** 9, **checkpoint conversations** 26, **items** 60, plus billboards, headlines, party banter, reactions and epilogues.
- **Staying fresh:** the game remembers the last 150 events you saw across runs and makes them about 16 times less likely.

An event has an `id`, `where` (`road`, `paradise`, or `chain` for beats reached only via `next`), optional `regions` and `conditions`, `tags`, and up to four `choices`. A choice can require a skill or item, cost something, roll a `check`, or have weighted `outcomes`. Text tokens: `{stop}`, `{leader}`, `{member}`, `{skilled}`. Read `docs/tone.md` before writing any. New events are staged in 3D automatically from their text; override the cast in `src/three/cast.ts`.

## Assets

- **Models, art and sound:** original, made in code. No downloaded files.
- **Map:** US Census Bureau boundaries (public domain) from the `us-atlas` package.
- **Font:** Overpass, SIL Open Font License, bundled from `@fontsource-variable/overpass`.

## Deploying

The Pages project is connected to GitHub. Pushing to `main` deploys production. Pushing any other branch deploys a preview at `https://<branch>.modern-american-trail.pages.dev`.

Build settings: build command `npm run build`, output directory `dist`. `wrangler.toml` is the source of truth for Pages configuration.

### Environment variables

None. If `OPENROUTER_API_KEY` is still set in the Cloudflare dashboard, nothing reads it and it can be deleted.
