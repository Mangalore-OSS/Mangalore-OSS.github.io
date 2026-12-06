// Bake the sea and the two rivers for Mangalore in the News 2 from the OpenStreetMap layers that
// ExplainerKitJS ships with its Mangaluru streets example (OpenStreetMap contributors, ODbL).
// The example stores them in its own map projection; this turns them back into longitude and latitude.
// It also copies the example's elevation grid (AWS Terrain Tiles, including SRTM) with the numbers needed to
// sample it by longitude and latitude.
//
// Run from the repository root:
//   node visualization/mangalore-in-the-news/tools/bake-geo.mjs /path/to/ExplainerKitJS
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const kit = resolve(process.argv[2] || '/Volumes/Untitled/GitHub/ExplainerKitJS');
const { MAP } = await import(pathToFileURL(`${kit}/examples/mangaluru-streets/map-data.js`).href);
const { ELEVATION } = await import(pathToFileURL(`${kit}/examples/mangaluru-streets/elevation.js`).href);
const [west, , , north] = MAP.bounds;
const toLonLat = (flat) => {
  const out = [];
  for (let i = 0; i < flat.length; i += 2) {
    out.push(+(west + flat[i] / (MAP.cos * MAP.k)).toFixed(5), +(north - flat[i + 1] / MAP.k).toFixed(5));
  }
  return out;
};
const geo = {
  note: 'Sea and rivers from OpenStreetMap (ODbL), via the ExplainerKitJS Mangaluru streets example.',
  bounds: MAP.bounds,
  sea: toLonLat(MAP.sea),
  rivers: MAP.roads.river.map(toLonLat),
  // Heights in metres on a grid of `cols` by `rows`; cell (c, r) sits at longitude west + c*step/(cos*k)
  // and latitude north - r*step/k.
  elevation: { note: 'AWS Terrain Tiles (Terrarium), sources include SRTM.', cols: ELEVATION.cols, rows: ELEVATION.rows,
    step: ELEVATION.step, k: MAP.k, cos: MAP.cos, west, north, data: ELEVATION.data },
};
const out = fileURLToPath(new URL('../data/geo.json', import.meta.url));
writeFileSync(out, JSON.stringify(geo));
console.log('sea points', geo.sea.length / 2, 'rivers', geo.rivers.length, 'top of sea', geo.sea.slice(0, 8));
