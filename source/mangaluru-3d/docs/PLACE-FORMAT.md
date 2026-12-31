# How a place is built

New places are written as map files with longitude and latitude: start with [FILE-GUIDE.md](FILE-GUIDE.md). This page is for whoever builds models, or works on the older places, which hold the same things in metres. Everything that is made up lives apart, in `src/game/`.

A place is two or three files in `src/places/`, listed in `src/places/index.js`:
- `<id>.data.js`: numbers only (roads, buildings, lamps, walls, trees). It can be read by the checks and the counts.
- `<id>.build.js`: models of buildings that need more than the general builder. Registered in `CUSTOM` in `src/route/build.js`.
- `src/data/sources.js`: every Street View link used, its picture date, the date it was looked at, the headings compared, and newer photos.

Good examples: `ksr.data.js` + `ksr.north.js` (KS Rao Road) and `krr.build.js` (KRR Road).

## The way of working: photo by photo
1. Make your own browser tab, 1400×1000 (screenshots come out at 1240×886). Open `https://www.google.com/maps/@?api=1&map_action=pano&pano=ID&viewpoint=LAT,LON&heading=H&pitch=12&fov=90`. Always give `pano=`, or it can land inside a shop. The first picture is blurred: wait, take a screenshot, wait again. Drag from [300,500] to [650,500] to turn left by 45 to 65 degrees; the exact heading is then in the tab's address (`...h`). Do not drag while the page is still loading.
2. Look all the way round from every position, 30 to 50 m apart. Note floors, colours, materials, signs, posts, plants, dirt.
3. Measure with `scripts/triangulate.mjs`. The camera stands 2.1 m above the road (checked on parked vehicles of known size); read ground lines from the nearest picture, looking down, at three or more points each. `spot(lat,lon)`, `view(at, heading)`, `both(viewA,[x,y],viewB,[x,y])` gives a point and its height from each side (the two heights must differ only by the ground difference; if not, the two pixels were not the same thing). `onWall(view,x,y,a,b)` reads metres along a known wall and height. `ground(view,x,y)` assumes level ground, so far points on a slope are wrong. Never work out bearings by hand from x: the pitch shifts them.
4. The mapped outlines (`src/data/around.json`) are rough and sit about 4.5 m too far west and 7 m too far south. Add (4.5, 7) and still check against the photos.
5. Write it, then stand at the same spot in our scene: `__drive.sv(e, n, heading)` (pitch 12, view 90, eye 2.1, the true height of the Street View camera) and compare the two pictures side by side. Fix, and compare again, for every heading. A place is done when the two pictures read as the same place, not when it has everything on a list. Look at night too: `__drive.air({hour:20.5},true)`.
6. Look for newer photos than Street View (image search, news, posted videos). Use what they show and put the link in `sources.js`.

## Videos as reference
Walking and driving videos on YouTube are often newer than Street View and show night, rain, shops and traffic. Watch them in the browser (never download), pause at each place, and compare as with a photo. Every video used is cited in the `newer` list of the place in `src/data/sources.js`: `{ kind: 'video', at, title, by, link, posted, looked, times: ['1:24'] }`, `times` being the moments used. Where a newer video differs from Street View, follow the video and say so beside the changed item. Use the pictures for facts only: no copying of advertisements, people, number plates or phone numbers.

## The level of detail that is wanted
The owner's own words: "Mangalore has a lot of detail which is very specific to local people in local area. The way the footpaths are: they're not perfect, they're broken. That has to match. It's the shops, the shelves, the buildings, the markings on the road, the lines in the concrete. It's not always perfect, there are things that are off a little bit. Even though it's procedurally generated, you need to have the wisdom to be smart about things."

The worked example is the shop corner at KRR Road: `__drive.sv(227.6, 43.1, 330, -6, 35)` and `__drive.sv(227.6, 43.1, 0, -25, 80)` in our scene against the pano 2IyNMv7SjADNvsCMXIkMSA. Match that. Its code is `krrbits` and `pavi` in `krr.build.js`, and `marks` in `bunts.data.js`.

From every position look three times: level (pitch 12, fov 90), down (pitch -25, fov 80), and close at each shop and corner (fov 30 to 40). Then ask of every metre:
- **Ground.** What is it made of, and what grey exactly? Where do the joints run and how far apart? Which are filled, which are open? Patches, cuts, broken edges, where water stands, where dust gathers (dividers, kerb feet, gate mouths), oil where autos wait.
- **Footpath.** Tiles, slabs, cobbles, bare earth or nothing? Tile size, coloured bands, sunken and missing pieces, drain plates and open drain mouths, tree roots, ramps poured by shopkeepers, posts in the way. Kerb: stone or painted, how worn, where broken. Weeds grow in the kerb foot and in joints, not in the middle of a path.
- **Shops.** What does each one sell? Counter, glass case, freezer, crates, sachets on strings, stools, shutters half down, name board with its real colours and both scripts, awning of sheet or cloth, what stands out on the step.
- **Buildings.** Not a box with windows: slab edges, sunshades, grilles, patched plaster, rust under fixings, black rain streaks below ledges, pipes, wires, dishes, tanks, washing, air conditioners at odd heights, unfinished tops.
- **Street furniture.** Every pole, lamp, junction box, transformer, police board, parked barricade, coil of cable, handbills on poles.
- **Reasons, not noise.** Things are worn, dirty, crooked or missing for a reason. Put them where the photo shows them; where it does not show enough, put them where the reason is. People park, stack and hang things unevenly. If everything is equally rough, it looks as false as if everything were clean.

A place that is only roughly right is not done. Fewer metres, finished, are better than many metres half done.

## Pieces for ground and shops
- Road `grey: 0..1` (old grey town concrete), `slab: true` (long joints at 4.1 m left and 3.6 m right, a cut every 5 m), `verge` (metres of bare earth at the edge). Without `slab`, `surface: 'concrete'` has a centre joint and a 4.5 m cut. If a road differs, leave `slab` out and place joints with `marks`.
- `marks: [{ k, pts, w, c, a }]` in the data: joint, crack, drain, paint, silt, stain (lines), patch, break (outlines), cover (one point, w = radius).
- `tiles(k, A, B, { holes, weak, bands, tone, red, lift })` lays single 0.3 m footpath tiles between kerb line A and shop line B (walkway on the left of A); `weak: [[e, n, radius, depth]]` is where they have sunk, `holes: [[e, n, r]]` where they are cut away. `stones(k, pts, { gaps, lost })` is a worn cement kerb, road on its right. `paving` for plain concrete aprons, `kerb` for painted blocks. All in `shape.js`.
- `shop(k, x, y, w, h, trade)` with trade = stores, nuts, bakery, chips, wine, juice, auto, paint, cloth, medical, mobile; `false` is a shutter. New trades go in `TRADE` in `route/goods.js` (say so in your report). The building's own wall must leave the shop 2.4 m of depth. `crate`, `freezer` from `goods.js`; sign art `bill` for handbills.

## Pieces for a market
Ready-made stalls with their goods, `src/places/market.*.js`: numbers first, drawn all together as at most twenty repeated shapes. Computers and phones (shorter distances on phones). How to call each part stands at the top of its file.

| To get | Call | Choices | File |
|---|---|---|---|
| one stall | `stall(kind, seed, { w, d, roof, month })` | fruitcart, bananacart, fruitcrates, vegground, vegcrates, onions, greens, gourds, coconuts, maize, nuts, flowers, betel, fishslab, fishbasket, dryfish, spices, clothestable, clothesrail, bags, shoes, plastic, melons | `market.kinds.js`, called in `market.stalls.js` |
| what stands between them | the same `stall` | fencecloth, cratestack, sacks, rubbish, netfence, scaffold | `market.kinds.js` |
| a row of stalls | `row(kinds, seeds, { R: road(id), side, from, to, off }, { gap, miss, depth, walk, others, keep })` or `{ pts, side }` as the line | side -1 left, 1 right | `market.stalls.js` |
| a cart, table, sheet, umbrella, scale, bulb, stool, bin of its own | `cart`, `table`, `crateTable`, `canopy`, `sheetRoof`, `umbrella`, `scale`, `balance`, `bulb`, `stool`, `waterCan`, `bin`, `litter`, `wet`, `mat` | | `market.things.js` |
| goods | `heap`, `crateOf`, `cartonOf`, `basketOf`, `sackOf`, `tubOf`, `lay`, `bananas`, `greens`, `garland`, `rail`, `pile`, `satchel`, `shoes`, `wares` ... | the names in `GOODS` | `market.goods.js` |
| all of it on the screen | `const M = new Market({ height }); M.add(row(...)); for (const _ of M.build()) yield null; root.add(M.root)` | `M.people()`, `M.bulbs()`, `M.blocks()`, `M.dispose()` | `market.draw.js` |

- One `Market` for the whole area, not one for each house or square: each has its own set of up to twenty shapes.
- `seen` in `KINDS` says what a picture showed. Which goods lay where, prices and sizes are estimated; do not write them into the records as seen.
- `node scripts/check-market.mjs` checks that stalls keep to their place and what a row costs.

## Data fields (metres; points are [east, north])
- **roads** `{id, name, pts:[[e,n,h]], left, right, surface:'worn'|'concrete'|'asphalt', slab, grey, verge, edge, median:{w,h,paint,from,to,gaps}, foot:{l:{w,mat,from,to,gaps,h}, r}, flatL, flatR, blend, basis}`. left and right are half widths seen along the line. The divider sits on the line itself. Heights come from Street View camera altitudes: 41 m is height 0, whole metres only.
- **roads above the ground** (flyovers, bridges, ramps; the rules: [FLYOVERS.md](FLYOVERS.md)): the same, and `level` (1 for the first road above the ground, 2 for one above that; nothing or 0 on the ground), `structure:'ramp'|'bridge'`, `clearance` (`clearance_m` in place.json, only for a bridge), `oneway`. The heights are those of the surface one drives on, the widths those between the parapets. They stand in `RAISED` (`src/route/roads.js`), not in `roads`: whoever goes through `roads` or asks `around` gets the ground. What counts for somebody up there or below is answered by `src/route/decks.js`, in the same form as the floors of a house by `src/storeys.js`; a drawing asks it for heights, edges and thickness (`DECKS.all`, `high`, `depth`) and has no table of its own. `height(e, n, y)` of the page: the road that counts for somebody at height y; without y the ground. Lamps up there say `on: <id of the road>`, and their `H` counts from it. Piers are walls of concrete under the bridge.
- **paves** `{a, b, h, rim}` pavements the drawing lays itself (`tiles`, `squares`, `chequer`, slabs), beside or over a road's own footpath strip: a = kerb line with the pavement on its left, b = back line, h = metres above the bare ground, rim = how far the kerb stands outside a. Keep the lines in `PAVED` in the data file and let the drawing read them from there: a pavement that is only drawn is not there for feet, who then stand in it. The file that draws it takes its heights from `belowPaving` (`src/terrain.js`).
- **mounds** `{p:[ring], h}` raised traffic islands: h = how far the soil lies above the ground. Whoever walks over one stands on it.
- **buildings** `{id, name, p:[outline], ...}`. `p[0]` to `p[1]` is the front, left to right as seen from the street. `custom: true` means the model comes from CUSTOM; give `fl, gh, fh` (floors, ground and floor height) anyway for the counts. General builder: `faces` (main, side, blank per edge), `fl, gh, fh, dh, style, bay, wall, trim, frame, glass, roof, roofc, old, curve, step, clad, band, net, shops, signs, hoard, mast, porch`. Styles: punched, highwindow, ribbon, balcony, fins, grid, glass, chequer, panels, arch, pilaster, blank, verandah. Roofs: tile, gable, overhang, flat, sheet. Anything near the road should get its own model.
- **lamps** `{e, n, H, arm, double, warm, basis}` (arm = compass direction). Only real ones: they will be counted. `heads: [[f, r, y], ...]` says where its light really hangs, metres along the arm, to its right and over H: one entry for each head, each as bright as `k`. **poles** `[[e,n]]`, strung with wires in order.
- **walls** `{pts | along, side, from, to, off; h, thick, mat, color, cap, hedge, fence}`, **rails** `{pts,h,color}`, **gates** `{a,b,h,t,k,post}`, **hoardings** `{a,b,h0,h,art,...}`, **areas** `{p, surface}` (paved ground), **pads** `{p,h}` (level ground at a set height), **trees** `{e,n,kind,s,ring}` (broad, fine, banyan, rain, palm, royal), **woods** `[road,side,from,to,near,far,gap]`, **stands**, **zebras** `{road,s,w}`.
- **standing** `[kind,e,n,compass,{color}]` single parked vehicles (auto, eauto, hatch, sedan, suv, mpv, bike, scooter, van, truck): uneven, never overlapping. **parked** `[road,side,from,to,kind]` fills a kerb.
- **replaces** centres of mapped outlines to leave out, in the map's own coordinates (without the 4.5, 7 shift). **views** start points.
- **basis** on everything countable: measured, seen or estimated.

## Building a model (`<id>.build.js`)
`export function name(k, S, b, h0, P)`: `k` kit, `S` signs, `b` the record, `h0` floor height, `P` plants. The function's name is the building's id.
- `const L = on(k, a, b, h)` puts x along the front from left to right as the viewer sees it, y up, z toward the viewer, and returns the length. `side(k, L, f)` works on the wall facing right. A box position is its lower left back corner: `k.box(mat, x, y, z, w, h, d, colour, rotation)`.
- `src/route/parts.js`: on, at, side, word, win, shop, lattice, ac, glaze, slope, tank, mast, pot, ball. `src/route/shape.js`: prism, plate, arch, trim, hexa, steps, handrail, paving, kerb, bush, worldOf.
- Materials: plaster, conc, acp (metal cladding), panel, tile, sheet, wood (darkens a lot), metal, paint, glass, dark, coursed, rubble, laterite, cobble, paver, chequer, algae.
- Signs: `word(S,k,x,y,z,w,h,'NAME',{word2,split,bg,bg2,fg,fg2,font:'script'|'serif'|'flare',big})`, or `S.add(k.m,...,{art:'word',clear:true,deep:.05})` for loose letters. `unlit: true` for anything without a lamp of its own: posters, police boards, painted names. Kannada text where the real sign has it. No phone numbers, no doctors' or other private persons' names; pictures on advertising are invented.
- Start with `setSeed(n)`, use `rr`, `rnd`, `pick`. Flat things at least 12 mm apart so they never flicker.
- Weather and age: rain streaks, moss on ledges, patched plaster, air conditioners, cables, pipes, water tanks, things put down outside shops. Hand-placed things are uneven.

## A building with its inside (Xavier Block)

The public copy leaves the inside of Xavier Block out; there, look at `citycentre.*` for a building that is cut in the same way.

One file per building is not enough once floors and rooms are drawn. The name then goes from big to small: **place . building . floor . room**.

| File | Holds |
|---|---|
| `aloysius.xavier.js`, `.data.js`, `.records.js` | the outside: walls, roof, ground around it |
| `aloysius.xavier.levels.js` | every floor level and ceiling height, for outside, inside and dataset. **No other file writes a floor height** |
| `aloysius.xavier.in.js` | the way in: calls the floors one after the other, nothing else |
| `aloysius.xavier.kit.js` | pieces used on more than one floor: doors, benches, boards, railings |
| `aloysius.xavier.stairs.js` | stairs and shafts that join floors |
| `aloysius.xavier.b3.js` | one floor: its plan, corridor, floor and ceiling; calls its rooms |
| `aloysius.xavier.b3.data.js` | measurements of that floor and of its rooms, with their pictures |
| `aloysius.xavier.b3.x206.js` | one room, once it has more in it than walls and a door |
| `aloysius.xavier.in.records.js` | dataset records of floors and rooms |
| `aloysius.xavier.ways.js` | what its stairs, lift, doors and gates do: what they join, who may use them |

- Floors: `f0` is the floor of the main entrance, `f1`, `f2` above it, `b1`, `b2` below.
- Rooms take the college's own number in small letters (`x206`), and only if a picture shows it. Without a number: a plain name (`lobby`, `lab1`). A room is never given a number that was guessed.
- The first figure of a room number need not be our floor number: X206 is on b3 and X303 on b2. `college` in `levels.js` says which is which, once a picture proves it; until then the room goes where the picture puts it, and the note says so.
- Positions inside use the campus axes `s, t` of `aloysius.area.js`; heights are metres above that floor.
- The same path is the id in the dataset: `xavierblock.b3.x206`.
- **Parts carry tags** (`src/tags.js`), so they can be counted and moved later. They are given while drawing: `const end = k.open('stair', { name: 'stair' }); ... end();` or `k.tag('door', { name: 'door1' }, () => { ... })`. Kinds in use: floor, ceiling, wall, beam, light, room, door, leaf, gate, grille, lift, stair, flight, step, landing, rail, fan, blades, sign, board, screen, and outside facade, window, opening, parapet, pier.
  - `count('step', 'xavierblock.b3.stair')` counts, `find('door', 'xavierblock.f0')` lists, `box(id)` measures, `turn(id, angle)` swings a leaf on its hinge, `slide(id, 0..1)` opens a lift door.
  - Outside parts have `front`, `roof` and so on in their id, so they never take the place of an inside one.
- **A thing with a function has a second record**, beside its shape: a stair joins two floors, a lift carries people, a gate lets them through. The record is pure data in `<building>.ways.js` and has the same id as the tag of the shape. The fields are explained in `src/ways.js`: `id, kind, joins, line, who, basis, note`, for a stair `risers, rise`, for a lift `stops, cabin, door, speed`.
  - `route(WAYS, 'xavierblock.b3', 'xavierblock.observatory')` finds the quickest way on foot; with `{ who: 'staff' }` the lift is used too. `cost()` gives the seconds of one way.
  - `src/lift.js` moves a lift from its record, `src/storeys.js` keeps what moves under one's feet. A second lift needs a record and its drawing, no new code for the movement.
  - The dataset holds them as the layer `ways`.
- What the project owner tells is written as `told by the project owner on <date>`, without a source, and its sizes as estimated.
- A floor nobody has photographed keeps its row in `levels.js` with `seen: 'outside'` or `'text'` and gets no floor file.

## A big place: full, light, gone

A place too heavy to stand all the time is one entry in `src/places/parts.js`. Nothing else has to know about it.

| Version | When it stands | Where it comes from |
|---|---|---|
| rough | until the light one is fetched | the city's own simple shapes |
| light | from any distance; it stays for good, so taking the full one away leaves no hole | `src/places/light/<id>.bin`, made by a script, never by hand |
| full | within `r` metres; goes 45 m further out, or sooner if more than 3 million triangles would stand (12 million at the detail level `full`) | the place's own files |

- `src/nearby.js` is the rule, `src/light.js` reads a light file, `src/lightbake.js` makes one: it looks at the full place from about eighty points around it and keeps what can be seen.
- Until a square of the streets stands, light or full, `src/skeleton.js` shows its houses as plain blocks with a light sweeping over them. They come from the outline `p` and the height (`H`, or `fl`, `gh`, `fh`) in the list of buildings, so a new place gets them without any work. The first screen uses the same blocks.
- An entry has `id`, `on` (the line it lies along), `r`, `load`, `light`. `inside: 'id'` marks the inside of a house: it has no light version and keeps its outside standing. `after: 'id'` marks a part that needs another one's ground first.
- **After changing the outside of a big place, make its light version again**: `node scripts/bake-light.mjs xavier` (about 20 seconds; without a name: all). Look at both from the distance where they change over.
- Whatever a place puts anywhere else than into its own group (lit boards, tags, pictures it paints) has to go with it: `forget()` in `aloysius.join.js`. A texture that must survive for a function gets `userData.own = true`.
- `node scripts/check-nearby.mjs` tries the rule on random walks (part of `npm run check`). `node scripts/check-places.mjs` walks up to every place and away again in a real browser and fails if anything is left in memory; run it after adding a place.

## Layers: from the outline to the inside

The city is covered in passes. Every road that has Street View gets its coarse pass first, satellite pictures and public footage fill the rest, and only then comes the detailed pass. The finest version that exists is always the one that is shown.

| Layer | What is there | Where it lives |
|---|---|---|
| outline | the map's outline of a building, the rest guessed | `src/data/around.json` |
| blocks | place, height, floors, colours and roof looked up; plain painted windows | `src/data/rough.js`, put over the outlines by `src/data/town.js` |
| coarse | every building with the right shape, structure and height; street lights marked and counted; every tree and wood as right as possible; roads with their width. It works by day, at night and in the rain | `src/places/<id>.*` |
| detailed | windows in their true places, boards and banners, surfaces, night and rain matched closely, insides as far as pictures reach | the same files, refined |

- How far each area has come stands in `src/data/passes.js`, one line per area. When in doubt the lower word stands. A new area needs a line with its first drawing.
- Record picture comparisons in `src/data/compared.js`. A place’s own `compared` takes priority. Give `day` (none, part, once or several), `night` and `rain` (none, part or yes), and `why` with the source path and an exact “quote”. Count daytime rounds comparing the model with pictures from the road. A second look at some spots still counts as one round. Use part for spots or a roads letter alone, none for no recorded comparison. Where roads differ, put the same four fields under `roads[roadId]`. The export gives the area’s default level and, where known, `metres_per_picture` from ground length and distinct daytime positions. Spacing never changes the level.
- An area that cannot be confirmed also stands in `UNCONFIRMED` in `src/data/passes.js`, with how far day, night and rain have come (now: Inland Ornate). `passes.json` then says `confirmed: no`, and every thing of that area carries `passes_unfinished` in the dataset. Take the entry out only when all three have been compared with pictures.
- `node scripts/passes.mjs` prints the table and the two percentages of the city's streets (coarse or better, detailed), counts lights and trees, and writes `dataset/passes.json`.
- Ask `src/data/town.js` for the rough town (`TOWN`, already shifted by `SHIFT`), not `around.json`.
- `keep: true` in `rough.js`: a building inside a place that the place itself does not draw, so it stays.
- Trees are much alike. Draw a kind well once in `src/plantkit.js`, then reuse it with other seeds, sizes and leans. The place, kind and height of each tree is what has to be right.

## Streaming: how the city can grow without the page growing

Measured on 2026-12-23: 2.79 km of streets and the campus are 0.9 MB of zipped place code, about 0.3 MB a kilometre, and 3.3 MB of ready-made light shapes for four campus parts. The data set is 0.07 MB zipped. The city has 1255.9 km of streets, so at the same rate the whole of it would be about 0.4 GB as recipes (code and numbers). That is an estimate from a small and dense part of the city. The same places as finished shapes and pictures are many times larger.

GitHub's own limits, read on 2026-12-23: a Pages site may be 1 GB with a soft 100 GB of traffic a month; a repository is best under 1 GB and should stay under 5 GB, a single file under 100 MB, a folder under 3,000 entries; a release takes up to 1,000 files of under 2 GiB each, with no limit on the total. So:

1. **Recipes are kept, results are made.** The repository holds measurements, code and small light files. Finished shapes are made from them and can be thrown away. Source pictures and videos are never stored, only linked.
2. **The page never holds the city.** It loads one small index, then squares of the map near the viewer. Budget: about 1 GB of memory on a computer, whatever the size of the city.
3. **A square has up to five files**: rough, light, full, inside, and data (lights, trees, roads). Each is fetched only when it is needed: rough from far, light nearer, full near by, inside on entering. The rule is the one in `src/nearby.js`.
4. **A file's name carries its content's fingerprint.** A changed square gets a new name, unchanged ones stay in the browser's store.
5. **The storage is one address in one place.** While the whole is below 1 GB the files lie beside the page. After that they move to a file store made for it; the page only gets another address.
6. **Moving things follow the same rule.** Vehicles and people exist near the viewer only.

What stands today: points 1 and 3 for the campus (rough, light, full, inside), and the race address, which opens at Bunts Hostel and builds the rest on the way. The streets work this way too: 35 squares of 120 m. A square stands in full within 200 m of the viewer and goes at 290 m; further off its light version is seen (`src/places/light/street/<i>_<j>.bin`, 4.1 MB together). Vehicles drive only within 300 m of the viewer (240 m on a phone); further off they are counted along their road without being drawn or steered, and come back in out of sight (`roam` in `src/traffic.js`, checked by `scripts/check-near.mjs`). Not built yet: the index and fingerprints.

- **After changing what a street looks like, make its light squares again**: `node scripts/bake-light.mjs streets` (about 40 seconds). After changing anything solid: `node scripts/bake-walls.mjs`, because the walls of far squares come from that file, on computers too.
- `node scripts/check-squares.mjs` goes along the route twice and fails if a square is missing, stands twice, stays too long or leaves memory behind.
- `?all` builds everything in full and keeps it. `?now` does too and also keeps the drawings behind the pictures, for scripts that copy them.
- Measured on one 16 GB Mac at `?view=krrwest`, everything loaded: about 7.3 GB before, 4.6 GB now. The largest parts left are vehicle paint (about 480 MB), boards and the ground pictures. The budget of 1 GB is far from met.

## Race routes and the real street

- A race route is one file in `src/game/content/routes/` (form: `schemas/game-route.schema.json`): the traffic's way it follows, its checkpoints, and where a wrong turn is closed or signed. The menu, the address (`?race&route=pvs`), best times and ghosts follow from it. `node scripts/check-race.mjs` drives every route.
- Outside the race every open road can be driven both ways (`src/route/fence.js` says what is open).
- **The street as it is never shows cycle lanes, tram tracks or new footpaths.** Those belong to the imagined street in `src/improve/`, which is not even loaded until somebody turns it on.
- **Cycle lanes come with cycles.** `src/improve/riders.js` moves people on bicycles and electric kick scooters (numbers only), `src/improve/cyclists.js` draws them. They exist only while cycle lanes are chosen and only within 170 m of the viewer. How many would really ride is not known: the number, the speeds (11 to 22 km/h) and the mix are choices of ours, not a forecast, and none of it goes into the data set. Parked vehicles leave the moment the lane is chosen, people on foot move to the new footpath. `node scripts/check-cycles.mjs` fails if a vehicle is in the lane, or a rider leaves it or touches somebody.
- People shout in Kannada, Tulu and Konkani (`TONGUES` in `src/game/crash/bits.js`); each person keeps to one language.

## Before you say it is done
Compare every heading by day and one by night; `node scripts/check-traffic.mjs` (no overlaps, no parking faults); no errors in the console; links in `sources.js`; say plainly what is measured, seen, estimated or not checked.
