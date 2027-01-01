# The game

Racing, driving, crashing, and everything else that is made up. It stands on top of the real city and never changes it.

**This is the part to be creative in.** You may use any model; say which one in `made_by` and in your pull request.

## What is where

| Folder or file | What it does |
| --- | --- |
| `content/routes/` | Race routes: start, checkpoints, finish, closed roads |
| `content/things/` | Sets of things in the way, switched on in the race menu |
| `content/looks/` | How the picture looks while driving. Try one with `?race&look=<id>` |
| `content/memories/` | Something of long ago that is seen again for a minute when somebody asks for it: how near the icon appears, how long it lasts, what is written |
| `content/vehicles.json` | Mass, power, gears, steering and grip. `race` holds what is different, and invented, while somebody races |
| `content/index.js` | The list of all of these. A new file needs a line here |
| `things.js` | Drawings of the things in the way (`KINDS`) |
| `race/` | Menu, countdown, clock, checkpoints, best times |
| `handling.js` | How a vehicle speeds up, turns, climbs and brakes |
| `spill.js` | Falling off a motorbike or a scooter, harmlessly, and getting up again |
| `play.js` | Steering, walking, cameras |
| `kambala/` | The remembered Kadri Kambala, on request: [docs/KAMBALA.md](../../docs/KAMBALA.md) |
| `kalasha/` | Pumpwell as it was before the flyover, with the Kalasha in the middle, on request: [docs/KALASHA.md](../../docs/KALASHA.md) |
| `crash/` | Dents, glass, loose parts, people who bounce and get up again |

Next to it, and shared with the city: the light and weather (`src/env.js`), the camera effects (`src/cinema.js`), the traffic (`src/traffic.js`).

## Five rules

1. **The city stays as it is.** Nothing in this folder may move, change or remove a real thing. When the race ends, everything of the game goes away.
2. **Invented things stay here.** They never go into the dataset. Their ids begin with `play-`.
3. **Fun, not gore.** Vehicles may dent and lose parts. People bounce, get up and walk on.
4. **It stays fast.** Measure with `node scripts/check-cost.mjs` before and after; the limits stand there. Draw many equal things as one (`InstancedMesh`), as `things.js` does.
5. **Say whether phones get it:** `phones` and `phones_because` in every route, set of things and look. If in doubt, `false`. For `true` the measurement has to pass with `--phone` too.

## Add things in the way

1. Copy `content/things/street-stalls.json` and give it a new `id`.
2. Write where each thing stands: `lon`, `lat`, and `heading_deg`, the direction in which its front looks (0 north, 90 east).
   Things that belong to one route only, such as the lanterns on the lane, name it in `comes_with`: they are there whenever that route is raced and are not in the menu.
3. Need something new to stand there? Add its size and its drawing to `KINDS` in `things.js`.
4. Add a line to `content/index.js`.
5. `node scripts/check-files.mjs` tells you if a thing blocks a lane or stands in a parked vehicle.

## Add a route

1. Copy `content/routes/court.json`. Write the checkpoints in driving order.
2. `follows` names the way of the traffic that it runs along: `climb` or `thru`. For other streets, a way has to be added to `src/traffic.js` first.
3. `saved_as` is the name under which best times are kept. It must be new.
4. `node scripts/check-race.mjs` drives the route with every vehicle.

## Before you send it

```bash
node scripts/check-files.mjs
node scripts/check-race.mjs
node scripts/check-handling.mjs
node scripts/check-crash.mjs
```

The form of every file is in `schemas/game-*.schema.json`, and explained in `docs/FILE-GUIDE.md`.

## A new vehicle to drive

1. Its numbers in `content/vehicles.json`, and where they come from at the top of `handling.js`.
2. How far it may go: `LIMITS` in `src/route/fence.js`.
3. Its outside in `src/vehicle/`. Its inside is one more line in `src/vehicle/insides.js`, which phones never fetch, or for a car in `src/vehicle/carinsides.js`, where phones keep one at a time.
4. Which kind of the traffic it is: `DRIVES`, `KIND` and `WORD` in `swap.js`. Its weight in a knock: `HEAVY` in `crash/index.js`.
5. Its engine and horn in `src/sound/`, its icon in `src/ui/icons.js`, its line in `MODES` of `src/ui/index.js` and in `KINDS` of `src/ui/controls.js`.
6. `node scripts/check-handling.mjs` and `node scripts/check-fence.mjs` try every vehicle in the file.
