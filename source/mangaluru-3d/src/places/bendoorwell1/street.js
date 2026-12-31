// What place.json has no field for: stains, dust, worn paint, and vehicles that stood there. added.js puts it on top of the map file. Read from Street View of May 2025: ESTIMATED, about half a metre near the road and 1 to 2 m further off.
import { MAIN } from './line.js';
import { landOf } from '../georgefernandeschurch/draw.js';
const EARTH = '146,104,74', LEAF = '122,104,72', silt = (a, b, t, w, c = EARTH) => ({ k: 'silt', pts: MAIN.run(a, b, t), w, c }), stain = (a, b, t, w = 0.6) => ({ k: 'stain', pts: MAIN.run(a, b, t), w });
const joint = (a, b, step, t0, t1) => Array.from({ length: Math.floor((b - a) / step) }, (_, i) => a + i * step).map((s) => ({ k: 'crack', pts: [MAIN.at(s, t0), MAIN.at(s, (t0 + t1) / 2), MAIN.at(s, t1)] }));
const marks = [silt(66, 330, -0.9, 0.5), silt(66, 330, 0.9, 0.5), silt(164, 182, 0, 1.4), silt(66, 104, 6.8, 1.2, LEAF), silt(118, 192, -7, 0.9, LEAF), silt(192, 250, -7, 1), silt(292, 330, -7, 0.8, LEAF), silt(118, 150, 6.9, 1.4, LEAF), silt(150, 262, 7.1, 0.7), silt(262, 330, 7, 0.8),
  ...[-5.4, -3.2, 3.2, 5.4].map((t) => stain(66, 331, t)), { k: 'crack', pts: MAIN.run(66, 331, -4.2) }, { k: 'crack', pts: MAIN.run(66, 331, 4.3) }, ...joint(70, 330, 11.2, -7.2, -0.6), ...joint(74, 330, 11.2, 0.6, 7.2)];
/** Vehicles as they stood: [kind, e, n, compass, extras]. */
const by = (kind, s, t, turn, o) => [kind, ...MAIN.at(s, t), Math.round((MAIN.way(s) + turn + 360) % 360), ...(o ? [o] : [])], W = '#eceded';
const row = (n, s, t, d, turn) => Array.from({ length: n }, (_, i) => by(i % 3 === 1 ? 'bike' : 'scooter', s + i * d, t, turn + (i % 4) * 4, { i: i % 5 }));
const standing = [by('hatch', 74, -11, 180, { color: W }), by('suv', 85.4, -13.6, 92, { color: W }), by('sedan', 88.6, -13.4, 88, { color: '#c9cccd' }), by('hatch', 91.8, -13.8, 92, { color: '#26407a' }), by('suv', 95, -13.6, 90, { color: '#23262a' }), by('hatch', 98.4, -13.4, 90, { color: W }), by('truck', 120.6, -10, 182),
  ...[[122, W], [125, '#8d9093'], [131, '#9d2a28'], [134, W], [142, '#33405a'], [145, '#c9cccd']].map(([s, color]) => by('hatch', s, 11.4, 88, { color })), ...[[129, '#23262a'], [132.4, W], [143, W], [146.4, '#4a5a4a']].map(([s, color]) => by('suv', s, 18.6, 92, { color })), ...row(6, 111, -10.4, 1.4, 262),
  by('hatch', 162, -17, 92, { color: W }), by('suv', 180, -18, 92, { color: '#8f2a28' }), by('bus', 176, 6.4, 0, { color: '#e3b52c' }), by('van', 254, 6.6, 0, { color: W }), by('hatch', 261, 6.6, 2, { color: '#c9cccd' }), ...row(9, 259, -12.4, 1.3, 264), by('hatch', 274, -12, 182, { color: W }),
  ...row(20, 268, 11.4, 1.2, 82), ...row(24, 296, 11.2, 1.25, 84), ...row(22, 298, 14.6, 1.25, 86), ...row(12, 295, -16, 1.5, 262), ...row(12, 296, -20, 1.6, 258), ...row(8, 299, -24, 1.7, 264)];
export function withStreet(p) {
  for (const R of p.roads) if (R.median) R.median = { ...R.median, own: true }; // plain broken kerbs, without the black and yellow paint: build.js draws them
  p.lands = [landOf(MAIN.run(20, 380, 0, 10).map(([e, n], i, a) => [e, n, MAIN.high(20 + i * 360 / (a.length - 1))]), [1288, 144, 1624, 520], 8, 34)]; // the height of the road carried on to both sides: what lies behind the houses was not seen
  return Object.assign(p, { marks, standing, seed: 11020 /* parked vehicles: src/traffic.js */, late: true /* guessed trees of the far town: src/far.js */ }); }
