// What place.json has no field for: stains, dust, worn paint, and vehicles that stood there. added.js puts it on top of the map file. Read from Street View of May 2025: ESTIMATED, about half a metre near the road and 1 to 2 m further off.
import { MAIN } from '../bendoorwell1/line.js';
import { landOf } from '../georgefernandeschurch/draw.js';
const EARTH = '146,104,74', LEAF = '122,104,72', silt = (a, b, t, w, c = EARTH) => ({ k: 'silt', pts: MAIN.run(a, b, t), w, c }), stain = (a, b, t, w = 0.6) => ({ k: 'stain', pts: MAIN.run(a, b, t), w });
const joint = (a, b, step, t0, t1) => Array.from({ length: Math.floor((b - a) / step) }, (_, i) => a + i * step).map((s) => ({ k: 'crack', pts: [MAIN.at(s, t0), MAIN.at(s, (t0 + t1) / 2), MAIN.at(s, t1)] }));
const marks = [silt(358, 632, -1.5, 0.5, LEAF), silt(358, 632, 1.5, 0.5, LEAF), silt(334, 352, 6, 2), silt(394, 430, -7.6, 1, LEAF), silt(462, 520, -7.8, 0.7, LEAF), silt(528, 598, -7.8, 0.7), silt(598, 636, -7.4, 1.8), silt(470, 632, 7.8, 0.8, LEAF), silt(352, 400, 7.8, 0.8),
  ...[-6, -3.8, 3.8, 6].map((t) => stain(333, 636, t)), stain(336, 352, 0.4, 1.6), { k: 'crack', pts: MAIN.run(333, 636, -4.8) }, { k: 'crack', pts: MAIN.run(333, 636, 4.9) }, ...joint(338, 634, 11.2, -7.8, -1.3), ...joint(342, 634, 11.2, 1.3, 7.8)];
/** Vehicles as they stood: [kind, e, n, compass, extras]. */
const by = (kind, s, t, turn, o) => [kind, ...MAIN.at(s, t), Math.round((MAIN.way(s) + turn + 360) % 360), ...(o ? [o] : [])], W = '#eceded';
const row = (n, s, t, d, turn) => Array.from({ length: n }, (_, i) => by(i % 3 === 1 ? 'bike' : 'scooter', s + i * d, t, turn + (i % 4) * 4, { i: i % 5 }));
const standing = [by('scooter', 341, -12, 92, { i: 2 }), by('hatch', 336.6, -19, 92, { color: W }), ...[[393.4, 2], [398, -2], [402.4, 0], [406.8, 3], [411.4, 0], [416, -3]].map(([s, a]) => by('auto', s, -7.5, a)), by('auto', 483, -7.6, 2), by('hatch', 460, -13, 92, { color: '#c9cccd' }),
  by('hatch', 355, 10.6, 180, { color: W }), ...row(6, 360, 10.8, 1.4, 86), by('suv', 372, 10.6, 178, { color: '#23262a' }), ...row(4, 378, 11, 1.4, 88), by('hatch', 388, 11, 92, { color: '#d9d2b4' }), by('bike', 394, 11, 88, { i: 1 }), by('truck', 403, 11.8, 182), by('sedan', 408.6, 13.4, 92, { color: W }), ...row(5, 427, -12.4, 1.4, 262), by('scooter', 637, -9.8, 30, { i: 3 })];
export function withStreet(p) {
  for (const R of p.roads) if (R.median) R.median = { ...R.median, own: true }; // plain kerbs round the hedge, without the black and yellow paint: build.js draws them
  p.lands = [landOf(MAIN.run(290, 690, 0, 10).map(([e, n], i, a) => [e, n, MAIN.high(290 + i * 400 / (a.length - 1))]), [1144, -88, 1480, 304], 8, 34)]; // the height of the road carried on to both sides: what lies behind the houses was not seen
  return Object.assign(p, { marks, standing, seed: 11120 /* parked vehicles: src/traffic.js */, late: true /* guessed trees of the far town: src/far.js */ }); }
