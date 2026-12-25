// Reads src/data/town-osm.json (building outlines of the open map, OpenStreetMap contributors, ODbL) into what src/data/town.far.js lays out: [{ p: [[e, n] ...], l: floors or 0, known, kind }].
import { SHIFT } from './town.js';

/** Metres from the open map to our own measured ground: the same as for the outlines of around.json. */
export function read(J) {
  const out = []; for (const b of J.buildings || []) { const flat = Array.isArray(b) ? b.slice(1) : b.p, l = Array.isArray(b) ? b[0] : b.l, known = !Array.isArray(b) && !!b.k, p = []; for (let i = 0; i + 1 < flat.length; i += 2) p.push([flat[i] + SHIFT[0], flat[i + 1] + SHIFT[1]]); if (p.length > 2) out.push({ p, l: known ? l : 0, known, kind: b.t || b.c || '' }); }
  return out;
}
