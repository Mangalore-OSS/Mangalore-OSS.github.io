# Mangaluru city centre: the open dataset

This folder lists what stands in one part of Mangaluru: Bunts Hostel, KRR Road, Court Road, KS Rao Road with PVS Circle, City Centre and Hampankatta Junction, Light House Hill with Lobo Prabhu Court, Balmatta Road down to the clock tower, and the St Aloysius campus between them. Most buildings are known from outside only; the halls and floors of the City Centre mall are listed too. It holds more than 3,100 things: roads, footpaths, street lights, poles, buildings, trees, walls, signs and more. Each thing has its own line, its own id, its place on the map, and a note of how well it is known.

**How it fits with the 3D city.** This folder and the [3D city](https://mangalore-oss.github.io/visualization/mangaluru-3d/) describe the same streets. A correction you send is kept here first. It does not appear in the 3D city by itself yet; we add it there by hand.

**How good it is.** Nobody has measured this on the street. It was read from Street View pictures, mostly of May 2025, and from videos up to December 2026, on 22 December 2026. About a quarter of the values are marked measured and three quarters estimated. "Measured" here means read from two or more camera positions, or noted as measured when the place was built. Near the junction that is good to about 5 percent, and it gets worse beyond 40 m. Street View and OpenStreetMap lie about 7 m apart here, and we do not know which one is right.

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
    street-things.geojson          parking places, wires, advertising, road markings, building ages, drains, ground
    road-humps.geojson             speed humps, bumps and tables, with how well they are painted
    road-damage.geojson            potholes, broken or missing footpaths; seen or reported, with the date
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
- **seen** `no` means that the thing was filled in and may not exist. `unknown` means that nobody wrote it down.
- **sources** of things from the app are the nearest pictures that were looked at. We did not note which picture was used for which thing.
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
- **Street lights:** the numbers are in `summary.json`. One pole (`mlr-light-0031`) was filled in and may not exist. KRR Road west of Court Road was looked at for lights only in front of the ITI (one found), and the far ends of the roads were not looked at closely. Floodlights and lights on buildings are listed as other kinds.
- **Dark gaps** in `summary.json` are distances between lights along a road. Nobody has measured how dark it is, or whether every lamp works.
- **Footpaths:** where none is listed, there may still be one. "No footpath recorded" is not "no footpath".
- **Storeys** are given only where we are sure of the number. Elsewhere the field is left out.
- **Building heights** were read from the finished 3D models, in steps of about half a metre. The depth and back of most buildings are guesses.
- **Trees:** placed one by one, mostly by eye. The wooded patches hold many more that nobody has counted.
- **Inland Ornate** (area `ornate`): not confirmed yet. Not every look at it, by day and by night, has been finished. `passes.json` says what is open.
- **St Aloysius High School** (area `aloysius`): no Street View exists there. Places come from one picture from the air that leans, the 360 degree picture from the school tower and the school's own photos, so they are good to about 2 m. The level of the yard above Court Road is estimated, about 3 m either way. The back of the school, the security cabin's place, and the trunks under the crowns are marked as unknown or judged by eye. No lamp is recorded because no picture shows one clearly.
- **Shop boards:** only place and size. The pictures on them in the app are invented.
- **St Aloysius PU college:** the courtyard was seen in one picture of December 2016; the backs of the General Block and Loyola Hall and the walls of the canteen building are in no picture.
- **Not in here:** gutters, drain covers, cracks, and paved areas beside the public roads. Courtyards and playgrounds of the campus are in `open-ground`.

## Using this data

You are welcome to look around, check it and correct it. Please read these four points before you use it in work of your own.

- **It is free to use.** What we made is under the [MIT licence](../../LICENSE): use it, change it, build a game on it, also for money. Keep the licence text with it. The points below are the parts that are not ours to give. The whole list is in [THIRD-PARTY.md](../../THIRD-PARTY.md).
- **Please credit OpenStreetMap.** Some building outlines come from OpenStreetMap. Write "© OpenStreetMap contributors" next to anything you make with them. If you change those outlines and share the result, its [Open Database Licence](https://www.openstreetmap.org/copyright) asks you to share it under the same terms.
- **Most sizes were read from Google Street View.** No Google picture is in this folder, only the numbers we read from them. We have not yet confirmed that Google's terms allow this, so take care before you build on it, above all for paid work.
- **Photos and videos belong to the people who made them.** `source_manifest.csv` links to them, so you can see what we looked at.

### The best way to help

Go and look. A street light that you counted yourself, or a footpath you measured with a tape, is better than anything read from a picture, and it is yours to share. [How to correct something](#how-to-correct-something-no-programming) shows how to send it in. No programming is needed.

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
