# Finished streets for phones

On a phone, open the page for the Court Road entrance or use `?race`
for Bunts Hostel. Try `?view=citycentre` or `?at=-192_-72_-1.7_auto`.
Headings in `at=` are radians. View names come from the regular phone page.
The old `?fast` links still work. Computer starts use the existing page
unless you explicitly preview with `?fast&detail=phone`.

Use `?slow` or add `&slow` for the regular game. Unknown game options,
unavailable views and other races go there directly. The first HTML
checks coordinates against the road lines with a 50 m margin for verges
and rounding. The area index then checks for a nearby starting piece.
If an essential piece fails, use **Open the regular drive**. It keeps
the requested location and adds `slow` to avoid retrying the same file.

Look around first or press gas to drive. Run both exports for a race. The first makes the opening
at Bunts Hostel. The second extends the drive along Court Road to City
Centre (1,104 m).
Tap Race by auto for a timed run. The flag leaves or restarts the race.
The curved arrow returns to the road. Tap the vehicle icon in free drive to change how you travel. You can also
end an address with auto, car, bus, truck, ace, ape, bike, scooter or walk.
Only the chosen body loads. The auto, car and bus interiors load later.
The bus passengers have a separate file. Other races use the regular game.
The fast page has its own local record, kept apart from the regular race.
An early tap requests fullscreen and starts the 3.6 s countdown over the
loading picture. It holds at 1 if necessary. Ready measures the first
rendered street. GO needs both the countdown and that street.

In tall portrait views only the 3D surface scales to keep about the
same pixel count as a 1:1.7 screen of the same width. Text and touch
controls stay at browser resolution. Detail can raise the 3D resolution.

The round map opens the map of the whole city (`map.js`, `src/map3d/`).
It loads on the first press, about 290 KB packed, with a canvas of its
own that shrinks to one point when the map is shut. Tap a street of the
phone's part, say Yes, and the picture flies there and comes down. The
street stands still under the map while its files go on arriving. Other
streets say "On a computer for now". What a phone can reach comes from
`ON_PHONES` in `src/route/fence.js` through `scripts/bake-mapgo.mjs`.

## Make the files

Before rebuilding, unlink the previous build’s phone-city symlink if present.
From the checkout root, check the system disk and wait for any other
hidden browser job to finish. Use the existing dependencies.

```sh
export TMPDIR="$PWD/film-out/tmp"
mkdir -p "$TMPDIR"
node scripts/bake-phone-city.mjs
node scripts/check-phone-city.mjs
node scripts/bake-phone-city.mjs --route
node scripts/check-phone-city.mjs --route
node scripts/bake-phone-city.mjs --city
for kind in car bus truck ace ape bike scooter walk; do
  node scripts/bake-phone-city.mjs --player="$kind" || break
done
node scripts/check-phone-starts.mjs
# Make the street pictures as described below before building a fresh copy.
node scripts/phone-poster-index.mjs
node scripts/check-phone-entry.mjs
node node_modules/vite/bin/vite.js build --configLoader native --base ./ --outDir film-out/tmp/city-build --emptyOutDir
ln -s "$PWD/film-out/phone-city" film-out/tmp/city-build/phone-city
```

The development server reads `film-out/phone-city/` directly. The
production build needs the link above beside index.html. Keep the
generated folder out of Git. The baker uses the hidden Chrome helper,
the round-one heights and parking, and the light street files. On a
machine without GPU canvas support, include
`--disable-accelerated-2d-canvas` in FLAGS. A blank sheet fails the bake.

## What arrives

* `bunts.webp` is the loading picture. `bunts.json` lists byte lengths and
  SHA-256 digests. Each .pcz is gzip with a directory of typed array views.
* `drive` holds the auto exterior, wheels, ground, half-metre heights,
  20 cm wall cells, parking boxes and the start. `surfaces` holds shared
  WebP sheets. `2_0` and `1_0` contain the opening shapes and lettering.
* The two `rest-` files share their square's pictures. Together they add
  the sides, rear, and detail behind opaque walls. Portrait starts fetch
  them after the ground in the distance. Wider starts need both parts up
  front. The cabin, adjacent squares and remaining distance files follow.
* `far-` files use the existing light models. A rejected near square uses
  its far file. Without the essential drive or surface pack the Start
  button offers the regular drive.
* After the opening, `court.json` lists the route files. The five road
  tiles visible in the poster come first. The route file supplies
  the guide, checkpoints, collision cells, parking and extra shared sheet.
  `floor-` tiles and `crossing` carry the road. `junction` contains the
  hand-built junction. The phone loads up to two files at a time, with
  ground first. It releases distant buffers and images behind the driver.
* The exporter writes differences for indices, positions and texture
  coordinates. It checks every restored value. For repeated objects it
  uses the smallest tested precision within the 2 mm error bound. A
  worker restores the arrays, decodes WebP and sends back transferable
  buffers. No street geometry is constructed in the browser at play time.
* The `race` piece supplies the original gates, flags and turn signs. Only
  the race draws them and closes side roads. `traffic` arrives after the
  opening and the route. It carries lane samples, give-way rules and
  finished bodies. TrafficRules is shared with the regular player.
* The last piece, `people`, holds four walkers, 16 poses per stride and
  short footpaths. Only walkers within 48 m are drawn.
* The worker turns pictures into rows of pixels. The renderer sends
  pixels and geometry in chunks up to 256 KiB at opening and 128 KiB
  while driving. It checks the elapsed time after each chunk and stops
  the batch at 1 ms, 768 KiB at opening or 384 KiB while driving.
  Free drive uses half those byte limits. After entry, the first
  detailed street and its shared sheets yield to input after every
  batch and wait for the GPU at least every twelve batches. Texture
  allocation, mipmap generation and the end of a piece always end a
  batch and wait for the GPU. Each wait is asynchronous.
  `window.__drive.stats` records the longest synchronous batch before and
  after ready, including command submission. One graphics call can still
  exceed the budget on a busy device.
* If the route, traffic or people cannot load, the page offers the
  regular drive. Single damaged near squares can use their far versions.
* The route check verifies both manifests, collision grids, parking and
  image references. It drives with steering and pedals through every
  checkpoint, then repeats the drive with moving traffic, checking for
  overlaps and junction waits. It does not measure phone performance.

For cold Pixel tests use the shared phone-serve.mjs and phone-city.mjs
from docs/PHONE-CITY.md. The shared lock has to stay first in any copy
of a phone script. A driving test needs to press Start before the pedals.


## Other openings

Run the city export after both race exports. It reads their files and
adds only the missing ground, street and collision cells. It also makes
a separate sky and map, vehicle, Bunts ground and a lighter junction
with leaves. city.json indexes all three exports. It keeps the original
view positions and headings and identifies 14 areas along the phone
roads. Each area carries nearby collision and height samples. Multiple
views share an area. No file is needed for an individual address.

The first requests use the nearest area, ground under the camera and
light squares in front of it. The view stays at the requested coordinates.
After ready the full route
and extensions supply the remaining cells and shared textures. Detailed
squares replace the light ones as the driver moves. A street can have
plain signs during that handover.


## Street pictures

To refresh only the WebPs after the city files exist, run the following
from the checkout. The index script copies the camera positions and road
names into the first HTML so it can request exactly one picture. Run
without --write to check the HTML and images.

```sh
export TMPDIR="$PWD/film-out/tmp"
for group in 0 1 2 3 4 5; do
  node scripts/bake-phone-posters.mjs "$group" || break
done
node scripts/phone-poster-index.mjs --write
node scripts/phone-poster-index.mjs
```

Each group uses a fresh hidden browser. It opens up to four scenes,
one at a time, using the existing packed streets, renderer and camera
positions. It releases each scene after writing the WebP. Check for
another hidden browser first. Keep the profile on the external volume.
Start with more than 3 GiB free on the system disk. If it drops to
2 GiB, stop, wait two minutes and check the space before restarting.

The 21 named cameras include entrance. The default has its own file for
the same view. The race keeps its original Bunts picture. Coordinates
use the nearest camera only within 40 m and 15 degrees. Where several
cameras share a position, the closest heading wins. Other starts use
the nearest road name on a plain background.

## First street detail

After the first draw, the free-drive loader aims 22 m along the initial
heading. It tries 12 m and then the starting point if the first tile
has no detailed version. Inside the hand-built junction it uses that
model. Around Gate 6 the wall and school occupy two files, so both count.
The forward file is requested before shared route paint. Bunts also
needs the rest of the split square. Other streets wait for these pieces.
A failed detail request keeps the light substitute.

For a stationary start with Start pressed during loading, read
`window.__drive.stats`. Times are in milliseconds. `entered` is when the
poster disappears, `front` names the first square, and `frontDraw` is
the first draw after installation, including the second part if needed.
`bareMs` is the difference. It measures the first detailed square only.
The side streets, more distant signs and moving traffic can arrive later.
