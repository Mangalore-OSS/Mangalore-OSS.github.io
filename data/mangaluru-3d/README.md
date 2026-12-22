# Mangaluru city centre: the open dataset

This folder lists what stands along one route in Mangaluru: Bunts Hostel, KRR Road, Court Road, KS Rao Road and City Centre. It holds 732 things: roads, footpaths, street lights, poles, buildings, trees, walls, signs and more. Each thing has its own line, its own id, its place on the map, and a note of how well it is known.

**Where it comes from today.** The app code is the source, and this folder is written out from it by a script. The plan is to turn this round: the app will read this folder, and the numbers will be kept only here. That has not been done yet. Until then, corrections made here are kept (see `overrides.json`), but the 3D app does not show them by itself.

**How good it is.** Nobody has measured this on the street. It was read from Street View pictures, mostly of May 2025, and from videos up to December 2026, on 22 December 2026. About a quarter of the values are marked measured and three quarters estimated. "Measured" here means read from two or more camera positions, or named as measured in the code. Near the junction that is good to about 5 percent, and it gets worse beyond 40 m. Street View and OpenStreetMap lie about 7 m apart here, and we do not know which one is right.

## Real, estimated or made up

Four kinds of things are kept apart, so that nobody mistakes one for another:

| Part | What it is | How to tell |
| --- | --- | --- |
| Seen | It stands there: seen in a picture or a video | in `layers/`, `"seen":"yes"`, with `sources` |
| Estimated | The thing is there, but this number was judged by eye | in `layers/`, the field's `basis_...` says `estimated` |
| Proposed | An idea for the future, such as a tram or a cycle lane | only in `proposals/`, `"status":"proposed"` |
| Invented | Made up for play, such as a stall in the way of a race | only in `creative/`, `"status":"invented"` |

Only the first two are counted. People, moving traffic, shop names and advertisements in the app are invented too; they are typical of the place, not records, and they are not in this dataset.

## What is in the folder

```
data/mangaluru-3d/
  README.md                       this page
  dataset.json                    the index: version, coordinates, list of layers with counts
  layers/                         ONE file for each kind of thing
    roads.geojson                 centre lines, width, surface, height
    road-widths.geojson           places where the width of KS Rao Road was read
    footpaths.geojson
    crossings-and-dividers.geojson
    street-lights.geojson         one line is one pole; "heads" is the number of lamps on it
    poles.geojson                 power poles, transformers, traffic signals
    buildings.geojson
    trees.geojson                 trees placed one by one
    woods.geojson                 patches with many trees, not counted
    walls.geojson
    signs-and-hoardings.geojson
    parking.geojson               kerbs where rows of vehicles stand
    stops-and-stands.geojson      bus shelters, autorickshaw stands, police kiosks
  observations/traffic-counts.csv things that change with time. Empty: nobody has counted traffic yet
  proposals/                      ideas for the future, kept apart from what is there
  creative/                       things made up for play, kept apart from both. Empty today
  corrections.csv                 the simple way in: one row for one correction
  data_dictionary.csv             what every field means and what it may hold
  source_manifest.csv             every picture, video and map that was looked at
  summary.json                    counts and totals, worked out from the layers
  overrides.json                  written by a script: corrections already taken in
  id_ledger.csv                   written by a script: which id belongs to which thing in the app
```

Open a layer in [geojson.io](https://geojson.io), QGIS or any map program. The CSV files open in any spreadsheet.

## One thing, explained

A street light on the divider of KS Rao Road. In the file this is one single line:

```json
{"type":"Feature",
 "properties":{
  "id":"mlr-light-0040",            its name for good
  "area":"bishop",                  part of the route
  "kind":"street-light",
  "status":"present",               present or removed
  "seen":"yes",                     it was seen in a picture
  "road":"KS Rao Road",
  "side":"divider",                 left, right or divider
  "height_m":8.7,                   the unit is in the name of the field
  "heads":2,                        two lamps on this pole
  "arm_deg":45,                     the arm points north-east
  "basis_position":"measured",      how the place is known
  "basis_height":"measured",        how the height is known
  "sources":["sv-050","sv-061","sv-051"],   see source_manifest.csv
  "checked":"2026-12-22"},          last compared with a source
 "geometry":{"type":"Point","coordinates":[74.8419338,12.8733424]}}   longitude, then latitude
```

The rules are the same everywhere:

- **An id is never changed and never used again.** When a lamp is taken away its line stays, with `"status":"removed"`.
- **basis** says how a value is known: `measured`, `mapped` (taken from a map) or `estimated` (judged by eye).
- **seen** `no` means that the thing was filled in and may not exist. `unknown` means that the code does not say.
- **sources** of things from the app are the nearest pictures that were looked at. The app did not write down which picture was used for which thing.
- An empty field is left out. It means "not known", not "none".

## How to correct something (no programming)

1. Find the id. Open the layer in a map program and click the thing.
2. Add one row to `corrections.csv`, with `open` under `state`.
3. Send the file, or open an issue or a pull request with the row in it.

These are examples. They are not in the file.

| What you want | id | layer | field | was | should_be | lon | lat |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Correct a value | mlr-light-0040 | street-lights | height_m | 8.7 | 9.2 | | |
| Move something | mlr-light-0040 | street-lights | position | | | 74.8419400 | 12.8733500 |
| Say it is gone | mlr-light-0040 | street-lights | status | present | removed | | |
| Add something new | *(empty)* | street-lights | new | | kind=street-light; height_m=8; heads=1 | 74.8437000 | 12.8759000 |
| Add a line or outline | *(empty)* | walls | new | | kind=wall; height_m=2; geometry=[[74.8437,12.8759],[74.8439,12.8759]] | | |

In the file itself a whole row looks like this:

```
2026-12-22,mlr-light-0040,street-lights,height_m,8.7,9.2,,,https://example.org/photo,your-nickname,open,measured with a laser
```

- `was` is the value in the file now. If it does not match, the row is not taken. This protects us when two people correct the same thing.
- `source_url` is a link to a picture or page. Leave it empty if you went there yourself, and say so in `note`.
- `by` can be a nickname. Do not write names, phone numbers or number plates of private persons anywhere.
- If you measured something, add a second row that sets its basis field to `measured`.

The person who looks after the dataset then runs:

```
node source/mangaluru-3d/scripts/apply-corrections.mjs            shows what would change
node source/mangaluru-3d/scripts/apply-corrections.mjs --write    does it
node source/mangaluru-3d/scripts/check-dataset.mjs                says if anything is wrong
```

A row that was taken gets the state `applied`. If a row is not wanted, write `declined` and the reason in `note`.

## How to add more

**Many things at once.** Add lines to a layer file: one thing on one line, with the next free number as its id. Add your pictures or your visit to `source_manifest.csv`. Then run `node source/mangaluru-3d/scripts/apply-corrections.mjs --adopt`, which keeps the edit safe from the next export and works out the totals again.

**A new field.** Add a row to `data_dictionary.csv` first. The checker reads its rules from there.

**A new kind of thing** (benches, drains, bins). Add its fields to `data_dictionary.csv`, add one entry to `LAYERS` in `source/mangaluru-3d/scripts/export-dataset.mjs`, and run the export. An empty layer is fine.

**A traffic count.** One row in `observations/traffic-counts.csv` for one place and one stretch of time. Only real counts, never guesses. The traffic in the app is a guess and is not in this dataset.

**The version** in `dataset.json` is raised by hand: the last number for corrections, the middle one for new things or fields, the first one when old files can no longer be read the same way.

## What is missing or weak

- **Traffic:** never counted. The parked vehicles in the app are typical for the place, not records, so they are left out.
- **Street lights:** 66 poles with 100 lamps. One of them (`mlr-light-0031`) was filled in and may not exist. KRR Road west of Court Road was not looked at for lights, and the far ends of the roads were not looked at closely. Six more lamps and two lights on the mall are listed as other kinds.
- **Dark gaps** in `summary.json` are distances between lights along a road. Nobody has measured how dark it is, or whether every lamp works.
- **Footpaths:** where none is listed, there may still be one. "No footpath recorded" is not "no footpath".
- **Storeys** are given for 31 of 124 buildings. For the others the code uses its floor number in two different ways.
- **Building heights** were read from the finished 3D models, in steps of about half a metre. The depth and back of most buildings are guesses.
- **Trees:** 286 placed one by one, mostly by eye. The eight wooded patches hold many more that nobody has counted.
- **Shop boards:** only place and size. The pictures on them in the app are invented.
- **Not in here:** gutters, drain covers, cracks, and paved areas beside the roads.

## Not settled yet

- **No licence has been chosen yet.** Without one, others may look but do not know what they may use.
- **OpenStreetMap:** six buildings started from its outlines (`basis_front` is `mapped`), and some others may have too. Its licence (ODbL) asks to name "OpenStreetMap contributors" and to share a changed database under the same licence.
- **Google Street View and Maps:** no picture is stored here, but most places and sizes were read from its pictures. Google's terms may not allow this kind of use. This is not settled. In `source_manifest.csv` these rows say `check`.
- **Videos and photos** belong to their makers. Only what can be seen was noted.
- **The clean way forward** is to go there. A lamp counted and measured on the street by a person needs nobody's permission, and it is better data.
- One video used for City Centre is left out of the source list, because its address holds the name of a private person. One building goes by a plain description for the same reason.

## For programmers

```
node source/mangaluru-3d/scripts/export-dataset.mjs     app code -> dataset. A second run changes nothing
node source/mangaluru-3d/scripts/check-dataset.mjs      exit 1 when something is wrong. Needs only this folder
```

- Coordinates are WGS84, longitude first, 7 decimals (about 1 cm; the data is not that exact).
- Metres in the app: `x = (lon - 74.8450592) * 108530` to the east, `y = (lat - 12.87586) * 110620` to the north. Point 0, 0 is the junction of Court Road and KRR Road. Height 0 is the road there.
- The first edge of a building outline is its front.
- `left` and `right` are seen along the direction of the road line.
- All scripts take `--dir path` to work on another copy.
