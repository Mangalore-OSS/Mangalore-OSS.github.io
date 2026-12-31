// What place.json has no field for: stains, dust, worn paint, and vehicles that stood there. added.js puts it on top of the map file. Read from Street View of May 2025: ESTIMATED, about half a metre near the road and 1 to 2 m further off.
import { MAIN } from '../bendoorwell1/line.js';
import { landOf } from '../georgefernandeschurch/draw.js';
const EARTH = '146,104,74', LEAF = '122,104,72', silt = (a, b, t, w, c = EARTH) => ({ k: 'silt', pts: MAIN.run(a, b, t), w, c }), stain = (a, b, t, w = 0.6) => ({ k: 'stain', pts: MAIN.run(a, b, t), w });
const joint = (a, b, step, t0, t1) => Array.from({ length: Math.floor((b - a) / step) }, (_, i) => a + i * step).map((s) => ({ k: 'crack', pts: [MAIN.at(s, t0), MAIN.at(s, (t0 + t1) / 2), MAIN.at(s, t1)] }));
const marks = [silt(861, 916, -1.7, 0.5, LEAF), silt(861, 916, 1.7, 0.5, LEAF), silt(860, 886, 7.4, 1.6, LEAF), silt(945, 996, -6.4, 1), silt(962, 996, 6, 0.8), silt(910, 940, 6.8, 0.8, LEAF),
  ...[-6, -3.8, 3.8, 6].map((t) => stain(861, 996, t)), { k: 'crack', pts: MAIN.run(918, 996, 0) }, { k: 'crack', pts: MAIN.run(861, 996, 3) }, { k: 'crack', pts: MAIN.run(861, 996, -3.2) }, ...joint(864, 996, 9.6, 1.5, 6.6), ...joint(868, 996, 9.6, -6.6, -1.5)];
/** Vehicles as they stood: [kind, e, n, compass, extras]. */
const by = (kind, s, t, turn, o) => [kind, ...MAIN.at(s, t), Math.round((MAIN.way(s) + turn + 360) % 360), ...(o ? [o] : [])], W = '#eceded';
const row = (n, s, t, d, turn) => Array.from({ length: n }, (_, i) => by(i % 3 === 1 ? 'bike' : 'scooter', s + i * d, t, turn + (i % 4) * 4, { i: i % 5 }));
const standing = [by('hatch', 866, 11, 60, { color: '#6e4b3c' }), by('hatch', 880, 11.6, 150, { color: W }), by('scooter', 893, 10.4, 60, { i: 2 }), by('hatch', 889, -7.4, 182, { color: '#c9cccd' }), by('auto', 908.4, -11, 150), ...row(3, 917, -11.6, 1.5, 262), by('auto', 951.6, -21, 92), by('hatch', 957.4, -20, 180, { color: W }), by('scooter', 939, -10, 80, { i: 1 }),
  by('hatch', 967.6, -9, 170, { color: '#b9bcbd' }), by('suv', 975, -9.2, 184, { color: '#b9bcbd' }), by('suv', 987, -21, 92, { color: W }), by('hatch', 991, -21, 90, { color: '#8d9093' }), by('hatch', 976.6, 5.6, 0, { color: W }), by('suv', 967.4, 5.8, 2, { color: W }), by('auto', 986, 5.6, 0), ...row(13, 967.6, 12.4, 1.45, 84), by('hatch', 948, 10.6, 182, { color: W }),
  ...row(5, 1005, -8.4, 1.4, 262), by('suv', 1015.6, -8.6, 178, { color: '#c2522e' }), by('auto', 1021, -8.7, 100), by('auto', 1032, -8.4, 182), ...row(2, 1037, -8.4, 1.6, 262), ...row(3, 1004.6, 11, 1.8, 84), by('bike', 1066, 8.4, 170, { i: 1 })];
export function withStreet(p) {
  for (const R of p.roads) if (R.median) R.median = { ...R.median, own: true }; // plain kerbs round the hedge, without the black and yellow paint: build.js draws them
  p.lands = [landOf(MAIN.run(820, 1098, 0, 10).map(([e, n], i, a) => [e, n, MAIN.high(820 + i * 278 / (a.length - 1))]), [744, -336, 1064, -24], 8, 34)]; // the height of the road carried on to both sides: what lies behind the houses was not seen
  return Object.assign(p, { marks, standing, seed: 11320 /* parked vehicles: src/traffic.js */, late: true /* guessed trees of the far town: src/far.js */ }); }
