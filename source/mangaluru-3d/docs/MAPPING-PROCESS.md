# How a street gets into the city

The same ten steps for every stretch, in this order. A step is finished when its last column is true. Nobody starts a later step to make up for an earlier one: a wrong outline does not get better with more windows.

A stretch is about 150 metres of road with both sides. Longer roads are cut into such pieces, and one piece is finished before the next is begun.

| Step | What is done | Finished when |
| --- | --- | --- |
| 1 Sources | Street View position by position, newer photos and videos, the satellite picture. Night and rain are looked for from the beginning. | Every position is in `src/data/sources.js` with link and date. Videos also have their title, channel and times. |
| 2 Measuring | Line and width of the road, heights every few metres, corners of the buildings (`scripts/triangulate.mjs`). | The height of the road in the model differs from Street View by less than half a metre. |
| 3 Simple pass | Road, land, all buildings with outline, height and floors, walls, big trees, every street lamp. | One can walk from end to end without a hole, and it joins the streets on both sides. |
| 4 Thorough pass | Fronts, boards, shops with shutters and shelves, gates, wires, drains, road marks, patches, what is parked. Plants by species, each kind matched to its picture first (`PLANTS.md`). | Every front that Street View shows has been drawn from it, and every plant that stands out has its kind, height and place from it. |
| 5 Comparing | Picture and model side by side from the same place, the same heading, the same field of view. List what differs, mend the largest first. | Two rounds are done, and nothing big differs any more. |
| 6 Ground pass | Once along both sides at eye level: broken slabs, kerbs, dirt, leaves, uneven gaps, things not in line. | Nothing floats, sinks in, flickers or stands in something else. |
| 7 Night | Which lamps, windows and boards are lit, and in which colour. | Compared with a night picture, or marked as estimated. |
| 8 Rain | Where water stands and runs, what gets wet, what stays dry. | Compared with a picture in rain, or marked as estimated. |
| 9 Walking and driving | Every path on foot, by the keys. Every lane with every vehicle that uses it. | `check-feet`, `check-loop`, `check-race` and `check-traffic` pass. |
| 10 Records | Passes (`src/data/passes.js`), dataset, light version for far away (`scripts/bake-light.mjs`), memory on the computer. | `node scripts/check-site.mjs` and `node scripts/check-dataset.mjs` pass. |

Insides come after step 10, as a stretch of their own, and only where pictures show them.

## Three words for how sure we are

- **measured**: worked out from two or more pictures, or read off a source with numbers.
- **seen**: a picture shows it, but its size or place is judged by eye.
- **estimated**: no picture shows it. Say so in the code and in the record. Never leave it out silently.

## Who does it

Models work on the real city only when they are Claude Opus 5.6 or GPT-6.3 Astra, set to high. One helper has one stretch and its own files.

## Sparing the computer

- One hidden browser and one build at a time, for everybody together. Whoever wants it waits for the lock.
- Find mistakes in the code without a browser first: `node --check`, then a dry run.
- Take many pictures in one go, then close the browser.
- Not more than four or five helpers at once. A helper who has finished gets the next stretch, instead of a new one being started.
- What is far from the walker is not in memory. A new stretch must not raise what is loaded at one time.

## Going public

Not after each step and not after each stretch, but when a whole area is finished: `docs/PUBLISHING.md`.
