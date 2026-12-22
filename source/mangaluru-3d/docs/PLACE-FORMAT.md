# How a place is built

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

## Data fields (metres; points are [east, north])
- **roads** `{id, name, pts:[[e,n,h]], left, right, surface:'worn'|'concrete'|'asphalt', slab, grey, verge, edge, median:{w,h,paint,from,to,gaps}, foot:{l:{w,mat,from,to,gaps,h}, r}, flatL, flatR, blend, basis}`. left and right are half widths seen along the line. The divider sits on the line itself. Heights come from Street View camera altitudes: 41 m is height 0, whole metres only.
- **buildings** `{id, name, p:[outline], ...}`. `p[0]` to `p[1]` is the front, left to right as seen from the street. `custom: true` means the model comes from CUSTOM; give `fl, gh, fh` (floors, ground and floor height) anyway for the counts. General builder: `faces` (main, side, blank per edge), `fl, gh, fh, dh, style, bay, wall, trim, frame, glass, roof, roofc, old, curve, step, clad, band, net, shops, signs, hoard, mast, porch`. Styles: punched, highwindow, ribbon, balcony, fins, grid, glass, chequer, panels, arch, pilaster, blank, verandah. Roofs: tile, gable, overhang, flat, sheet. Anything near the road should get its own model.
- **lamps** `{e, n, H, arm, double, warm, basis}` (arm = compass direction). Only real ones: they will be counted. **poles** `[[e,n]]`, strung with wires in order.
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

## Before you say it is done
Compare every heading by day and one by night; `node scripts/check-traffic.mjs` (no overlaps, no parking faults); no errors in the console; links in `sources.js`; say plainly what is measured, seen, estimated or not checked.
