// Where things are. The city map world uses units of 100 m with x east, y up and z south, centred near
// Bunder so that every checked point from Kallapu to Surathkal fits on the table.
import { heightfield } from 'explainerkit/maps';
import { clamp } from 'explainerkit/core';

export const UNIT = 100; // metres per map unit
export const ORIGIN = { lat: 12.895, lon: 74.842 };
const M_LAT = 110574;
const M_LON = 111320 * Math.cos((ORIGIN.lat * Math.PI) / 180);

/** Longitude and latitude to map units: [x east, z south]. */
export const toMap = (lon, lat) => [((lon - ORIGIN.lon) * M_LON) / UNIT, (-(lat - ORIGIN.lat) * M_LAT) / UNIT];

/** The table: everything outside it is left off the map. */
export const TABLE = { west: 74.775, east: 74.925, south: 12.815, north: 12.99 };
export const TABLE_BOX = (() => {
  const [x0, z0] = toMap(TABLE.west, TABLE.north);
  const [x1, z1] = toMap(TABLE.east, TABLE.south);
  return { x0, x1, z0, z1, width: x1 - x0, depth: z1 - z0 };
})();

/** Ray-cast point-in-polygon on a flat [lon, lat, lon, lat, …] ring. */
export function inside(ring, lon, lat) {
  let hit = false;
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
    const xi = ring[i], yi = ring[i + 1], xj = ring[j], yj = ring[j + 1];
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

/** Heights from the baked elevation grid, sampled by longitude and latitude, in metres. */
export function makeTerrain(geo) {
  const e = geo.elevation;
  const bytes = Uint8Array.from(atob(e.data), (c) => c.charCodeAt(0));
  const land = heightfield({
    columns: e.cols, rows: e.rows, values: Array.from(bytes),
    bounds: { x0: 0, y0: -(e.rows - 1) * e.step, x1: (e.cols - 1) * e.step, y1: 0 },
  });
  const maxX = (e.cols - 1) * e.step, maxY = (e.rows - 1) * e.step;
  const metres = (lon, lat) => {
    const x = (lon - e.west) * e.cos * e.k;
    const y = (e.north - lat) * e.k;
    return land.sample(clamp(x, 0, maxX), clamp(-y, -maxY, 0));
  };
  const seaRing = geo.sea;
  const isSea = (lon, lat) => inside(seaRing, lon, lat);
  return { metres, isSea };
}

/** Map units back to longitude and latitude. */
export const toLonLat = (x, z) => [ORIGIN.lon + (x * UNIT) / M_LON, ORIGIN.lat - (z * UNIT) / M_LAT];

/** A small seeded random generator, so every layout is the same on every load. */
export function rng(seed = 1) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}
