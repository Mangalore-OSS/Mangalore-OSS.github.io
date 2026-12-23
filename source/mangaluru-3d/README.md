# Mangaluru in 3D: the code

A true-scale 3D copy of one part of Mangaluru that runs in a web browser: Bunts Hostel, KRR Road, Court Road, KS Rao Road from PVS Circle to City Centre, the outside of the St Aloysius campus, and Light House Hill. You can drive an auto-rickshaw, a car or a bus, walk, or race to City Centre. It is a **work in progress**: about 0.19 % of the city's streets so far. A phone gets one route for now, Bunts Hostel to City Centre; a computer gets everything.

- The page: `visualization/mangaluru-3d/` (built from this folder, do not edit it by hand)
- The dataset, kept apart from the game: `data/mangaluru-3d/`. Its README says how to correct something without programming.

## Run it

Needs Node 22 or newer and pnpm.

```bash
pnpm install
pnpm dev
pnpm build     # writes visualization/mangaluru-3d
```

| Address | What opens |
| --- | --- |
| `?race` | the race; choose a vehicle or go on foot |
| `?race=auto`, `car`, `bus`, `walk` | the race at once |
| `?view=krrwest`, `pvs`, `xavier`, `hill` | a free look at the city |
| `&hour=20`, `&sky=3`, `&detail=light` | time of day, weather 0 to 3, amount of detail |

Keys: W A S D or arrows, C for inside and outside, R to be put back on the road.

Vehicles dent and people bounce only while you play. That is part of the game, not of the record of the street: when you leave the game everything is whole again, and none of it is in the dataset.

## What is real and what is not

Roads, buildings, trees, lamps and walls follow pictures and videos of the place. Sources with links and dates are in `src/data/sources.js`, and for people in `src/people/SOURCES.js`. Many sizes are estimates. People, traffic, advertisements and bus names are invented. Trams and cycle lanes are ideas and are off unless you turn them on.

`docs/MEASUREMENTS.md` tells how things were measured, `docs/PLACE-FORMAT.md` how a place is described in code.

## Checks

```bash
node scripts/check-site.mjs       # roads, buildings, poles stand where they should
node scripts/check-race.mjs       # the race can be driven from start to finish
node scripts/check-traffic.mjs    # vehicles keep apart
node scripts/check-feet.mjs       # everybody stands on the ground, not on a wall
node scripts/check-crash.mjs      # dents are where the knock was, and whoever is bumped into gets up again
node scripts/check-jumps.mjs      # sudden jumps, and things no driver would do
node scripts/check-people.mjs     # people cross the road safely
node scripts/check-clothes.mjs    # hands or legs through cloth
node scripts/check-dataset.mjs    # the dataset is in order
```

`check-jumps` still finds some faults. It prints where.
