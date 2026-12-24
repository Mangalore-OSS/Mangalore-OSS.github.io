# How to write files

Which file to write, where it goes, and what stands in it. Every kind of file has a schema: a list of its fields with their units and limits. Editors such as VS Code read the schema through the `$schema` line and help while you type.

## Which part do you want to work on?

| Part | What it is | Folder | Rules |
| --- | --- | --- | --- |
| **The real city** | Streets, buildings, trees and lamps as they stand there | `src/places/<id>/` | Nothing invented. Every thing names its source. For now only by hand, or with Claude Opus 5.6 or GPT-6.3 Astra on high. |
| **The game** | Routes, vehicles, handling, looks, things in the way, effects | `src/game/` | Be creative. Any model; say which one. |

In which order a street is built, from the first picture to the last check: [MAPPING-PROCESS.md](MAPPING-PROCESS.md).

The two never mix. A real banana stall with a source belongs to the city. A banana stall that makes the race more fun belongs to the game.

| You want to add | Write this file | Schema |
| --- | --- | --- |
| A street, or a corner with its buildings | `src/places/<id>/place.json` | `schemas/place.schema.json` |
| A building with its own model | the same, and `src/places/<id>/build.js` | below |
| A race route | `src/game/content/routes/<id>.json` | `schemas/game-route.schema.json` |
| Things in the way | `src/game/content/things/<id>.json` | `schemas/game-things.schema.json` |
| A look (colours, film grain, blur) | `src/game/content/looks/<id>.json` | `schemas/game-look.schema.json` |
| How a vehicle drives | `src/game/content/vehicles.json` | `schemas/game-vehicles.schema.json` |
| Your credit: name or GitHub name, model, and a small placard if you like | `src/contributors/by-<your-name>.json` | `schemas/contributors.schema.json` |

Only one value to correct, or one lamp to add? Then you need none of this: add a row to `corrections.csv` of the dataset.

## Where things are: longitude and latitude

- Every place is written as **`[longitude, latitude]`**, in degrees (WGS84), **longitude first**: `[74.8443122, 12.8757001]`. This is the order of GeoJSON. Most map apps show latitude first, so turn the numbers round.
- Write **7 places after the point**. That is about 1 cm. With 5 places everything jumps by a metre.
- Lengths and heights are in **metres**. Directions are in **degrees**: 0 north, 90 east, 180 south, 270 west.
- Height 0 is the road at the junction of Court Road and KRR Road.

The code turns this into metres from that junction (`src/geo.js`). You never have to.

## A place

```
src/places/corner/
  place.json     what stands where: a map file (GeoJSON). It opens in QGIS and geojson.io
  build.js       models of its special buildings. Only if there are any
```

Begin with a copy of `templates/place/`. It is a small invented street that shows every kind of thing once.

`place.json` has two parts. `place` says who made it, from which sources, and how far it is. `features` are the things themselves. The names of the fields are those of the open dataset.

### A road

```json
{ "type": "Feature",
  "geometry": { "type": "LineString", "coordinates": [[74.8443122, 12.8757001], [74.8440358, 12.8756639]] },
  "properties": {
    "layer": "roads", "code_id": "corner-1", "name": "Corner Road", "kind": "road", "surface": "concrete",
    "width_left_m": 3.6, "width_right_m": 3.4, "line_heights_m": [4.0, 4.3],
    "basis_line": "measured", "basis_width": "measured", "basis_heights": "estimated",
    "seen": "yes", "sources": ["visit-1"] } }
```

- The line runs where the traffic parts, or along the divider. Left and right are seen in the direction in which you drew it.
- `line_heights_m` has one number for every point of the line.
- Start a new piece where the width or the surface changes.

### Things beside the road

| Layer | Shape | You need at least |
| --- | --- | --- |
| `footpaths` | line | the road, its side, width, material. End it where it is broken off, and begin another one |
| `crossings-and-dividers` | line | `zebra-crossing` across the road, `divider-kerb` along it; width |
| `street-lights` | point | height, number of lamps, direction of the arm. Only poles that stand there: they are counted |
| `poles` | point | in the order in which the wires run |
| `trees` | point | kind and size. Only trees that you saw one by one |
| `walls` | line | wall, fence or rail; height, thickness, material |
| `open-ground` | outline | forecourt, parking lot; surface |

### A building

The outline is a ring against the clock, seen from above. **Its first edge is the front, left to right as you stand before it.** The last point is the first one again.

```json
{ "type": "Feature",
  "geometry": { "type": "Polygon", "coordinates": [[[74.7935530, 12.8786625], [74.7937189, 12.8786625], [74.7937189, 12.8787891], [74.7935530, 12.8787891], [74.7935530, 12.8786625]]] },
  "properties": {
    "layer": "buildings", "code_id": "cornerflats", "name": "Corner Flats", "kind": "building",
    "storeys": 4, "ground_floor_height_m": 3.8, "floor_height_m": 3.1,
    "basis_front": "measured", "basis_depth": "estimated", "basis_height": "estimated",
    "seen": "yes", "sources": ["visit-1"],
    "draw": { "style": "balcony", "roof": "flat", "wall": "#e3d9c4", "shops": [{ "name": "TEA AND SNACKS", "board": "#e2c04e", "letters": "#2b2b2b", "open": true }, { "open": false }] } } }
```

`draw` is only for the picture: the pattern of the front, colours, shops. It never becomes data. With it, the general builder draws the house for you.

### A building with its own model

Write `"draw": { "model": true }`, and in `build.js` a function with the name of the `code_id`:

```js
import { on, word, shop } from '../../route/parts.js';

export function cornershop(k, S, b, h) {
  on(k, b.p[0], b.p[1], h);                                  // stand at the front, on the floor
  k.box('plaster', 0, 0, -9, 12, 3.6, 0.23, '#e8dfca');      // material, x, y, z, width, height, depth, colour
  shop(k, 0.5, 0, 7.1, 2.9, 'stores');
  word(S, k, 0.9, 2.96, 0.03, 6.2, 0.56, 'CORNER TEA', { bg: '#1f5f4a', fg: '#f3ead2' });
}
```

- Here everything is in **metres from the building's own front**: x along the front from left to right, y up, z towards you. The back of the house has a negative z. There is no longitude and latitude in a model.
- Models are code, not `.glb` files. Night light, rain, dirt and the light version for phones come from the materials, and a finished file would not have them.
- Use the materials that are there (`plaster`, `conc`, `tile`, `glass`, `metal`, `wood`, `paint` and more, see `docs/PLACE-FORMAT.md`). Text goes on with `word`.
- For anything by chance use `rr` and `rnd` from `src/surfaces.js`, never `Math.random`. The house has to look the same on every visit.
- Insides of public places, such as a mall, are a second part that loads when somebody comes close: see "Parts" in `docs/PLACE-FORMAT.md`. Ask first in an issue. No insides of homes, schools or offices unless they agreed.

### Sources, and how sure you are

Each source has a link, the date of the picture and the day on which you looked. A visit has no link: write what you did and when.

| Word | Use it when |
| --- | --- |
| `measured` | With a tape or a laser on the street, or read from two or more places |
| `mapped` | Taken from a map |
| `estimated` | By eye, or from one picture |

`collected` says for each thing of the collection list, version 2, whether you looked for it at every position. A new place needs `yes` everywhere; the list is in `src/data/collect.js`.

`passes` says how far the place is: `yes`, `part` or `no` for roads, lights, trees, shapes, heights, day and night, and so on. When in doubt write the lower word. An honest `no` is worth more than a wrong `yes`.

### Put it on the map

1. One line in `src/places/added.js`:
   ```js
   import corner from './corner/place.json' with { type: 'json' };
   export const ADDED = [corner].map(fromMap);
   ```
2. If it has models, one line in `src/places/added.models.js`:
   ```js
   import * as corner from './corner/build.js';
   export const ADDED_MODELS = { ...corner };
   ```
3. Look at it: `pnpm dev`, then `?view=<id of your view>&detail=full`.
4. `node scripts/check-files.mjs`, `node scripts/check-site.mjs`, then `node scripts/export-dataset.mjs` and `node scripts/check-dataset.mjs`. The export puts your street into the open dataset.

The older places (`<id>.data.js`) hold the same things in metres instead of longitude and latitude. Leave them in that form when you correct them.

## The game

See `src/game/README.md`. In short: a route, a look or a set of things is one JSON file and one line in `src/game/content/index.js`. Places are written as `lon` and `lat`, like in the city. Ids of invented things begin with `play-`, so that nobody takes them for real ones.

## Check

```bash
node scripts/check-files.mjs                      # every file
node scripts/check-files.mjs src/places/corner    # only yours
```

It says what is wrong, and where. `wrong` has to be put right. `look at` is a question to you.
