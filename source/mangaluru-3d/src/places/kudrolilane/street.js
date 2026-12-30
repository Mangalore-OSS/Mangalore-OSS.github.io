// What place.json has no field for: stains, dust, and vehicles that stood there. added.js puts it on top of the map file. Read from Street View of May 2025: ESTIMATED, about half a metre near the lane and 1 to 2 m further off.
import { MAIN } from './line.js';
const EARTH = '150,104,78', silt = (a, b, t, w) => ({ k: 'silt', pts: MAIN.run(a, b, t), w, c: EARTH }), stain = (a, b, t, w = 0.6) => ({ k: 'stain', pts: MAIN.run(a, b, t), w });
const marks = [silt(2, 34, 3.1, 0.7), silt(38, 78, -3, 1.1), silt(48, 92, 3.2, 0.5), stain(2, 146, 1.2), stain(2, 146, -1.2), ...[14, 31, 47, 66, 84].map((s) => ({ k: 'crack', pts: [MAIN.at(s, -3.3), MAIN.at(s + 0.1, 0), MAIN.at(s, 3.3)] }))];
/** Vehicles as they stood: [kind, e, n, compass, extras]. */
const W = '#eceded', along = (kind, s, t, turn, o) => [kind, ...MAIN.at(s, t), Math.round((MAIN.way(s) + turn + 360) % 360), ...(o ? [o] : [])];
const standing = [along('van', 40, 4.9, 180, { color: W }), along('scooter', 12, -6, 80, { i: 1 }), along('scooter', 14, -6, 85, { i: 2 }), along('bike', 20, -6.2, 80, { i: 0 }), ['auto', -1414.4, 36.8, 135], ['auto', -1416.4, 39.4, 130], ['auto', -1418.6, 42, 128], ['hatch', -1421, 47.6, 118, { color: W }], ['sedan', -1422.8, 51.8, 112, { color: W }], ['suv', -1428.2, 66, 150, { color: '#2a3038' }], ['hatch', -1400.6, 29.4, 330, { color: W }],
  ...Array.from({ length: 5 /* two more would stand on the lane at the bend */ }, (_, i) => [i % 3 === 1 ? 'bike' : 'scooter', +(-1402.9 + i * 0.95).toFixed(2), +(50.3 - i * 1.76).toFixed(2), 62 + (i % 3) * 5, { i: i % 5 }]), ['sedan', -1395.6, 19.4, 10, { color: '#a52a26' }], ['hatch', -1392.8, 20, 12, { color: '#2b3f73' }], ['hatch', -1390, 20.8, 10, { color: W }]];
export function withStreet(p) {
  for (const l of p.lamps) Object.assign(l, { drawn: true, heads: [[0.8, 0, 0]] }); p.gates = p.gates.filter((g) => !/^Side gate/.test(g.map.note)); // build.js draws the old lamp posts and the side gate of the temple
  return Object.assign(p, { marks, standing, seed: 8300 /* parked vehicles: src/traffic.js */, late: true /* guessed trees of the far town: src/far.js */ }); }
