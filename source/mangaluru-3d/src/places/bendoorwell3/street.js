// What place.json has no field for: stains, dust, worn paint, and vehicles that stood there. added.js puts it on top of the map file. Read from Street View of May 2025: ESTIMATED, about half a metre near the road and 1 to 2 m further off.
import { MAIN } from '../bendoorwell1/line.js';
import { landOf } from '../georgefernandeschurch/draw.js';
const EARTH = '146,104,74', LEAF = '122,104,72', silt = (a, b, t, w, c = EARTH) => ({ k: 'silt', pts: MAIN.run(a, b, t), w, c }), stain = (a, b, t, w = 0.6) => ({ k: 'stain', pts: MAIN.run(a, b, t), w });
const joint = (a, b, step, t0, t1) => Array.from({ length: Math.floor((b - a) / step) }, (_, i) => a + i * step).map((s) => ({ k: 'crack', pts: [MAIN.at(s, t0), MAIN.at(s, (t0 + t1) / 2), MAIN.at(s, t1)] }));
const marks = [silt(686, 792, -1.7, 0.5, LEAF), silt(686, 792, 1.7, 0.5, LEAF), silt(808, 860, -1.7, 0.5, LEAF), silt(808, 860, 1.7, 0.5, LEAF), silt(662, 736, 7.6, 1.2), silt(684, 740, -7.8, 0.7), silt(738, 794, -7.8, 0.9, LEAF), silt(738, 802, 7.8, 0.7), silt(844, 860, 7.4, 1.4, LEAF),
  ...[-6.2, -4, 4, 6.2].map((t) => stain(637, 860, t)), stain(640, 670, 0.6, 2), { k: 'crack', pts: MAIN.run(637, 860, -5) }, { k: 'crack', pts: MAIN.run(684, 860, 5.1) }, ...joint(690, 858, 11.2, -7.8, -1.5), ...joint(694, 858, 11.2, 1.5, 7.8)];
/** Vehicles as they stood: [kind, e, n, compass, extras]. */
const by = (kind, s, t, turn, o) => [kind, ...MAIN.at(s, t), Math.round((MAIN.way(s) + turn + 360) % 360), ...(o ? [o] : [])], W = '#eceded';
const row = (n, s, t, d, turn) => Array.from({ length: n }, (_, i) => by(i % 3 === 1 ? 'bike' : 'scooter', s + i * d, t, turn + (i % 4) * 4, { i: i % 5 }));
const standing = [by('suv', 710.6, -6.9, 0, { color: '#17191b' }), by('suv', 721, -15, 92, { color: W }), ...row(6, 740, -7.4, 1.6, 262), ...[758, 763, 768.2, 773.4, 778.6, 783.6].map((s, i) => by('auto', s, -7.3, i % 2 ? 2 : -2)),
  by('suv', 716, 7.2, 180, { color: '#17191b' }), by('hatch', 699, 7.2, 182, { color: '#8f2a28' }), by('suv', 742, 11.4, 178, { color: W }), by('hatch', 748, 11.4, 180, { color: '#8d9093' }), by('auto', 762, 11, 120), by('hatch', 767, 12, 92, { color: W }), ...row(4, 786, 11.4, 1.5, 86), by('hatch', 811, 13, 92, { color: W }), by('hatch', 816, 13.2, 90, { color: '#c9cccd' }),
  by('suv', 817, -12, 2, { color: W }), by('suv', 834, -26, 92, { color: '#23262a' }), by('hatch', 840, -28, 90, { color: W }), ...row(5, 843, -27, 1.5, 262), by('hatch', 831.6, 9.8, 182, { color: W })];
export function withStreet(p) {
  for (const R of p.roads) if (R.median) R.median = { ...R.median, own: true }; // plain kerbs round the hedge, without the black and yellow paint: build.js draws them
  p.lands = [landOf(MAIN.run(590, 910, 0, 10).map(([e, n], i, a) => [e, n, MAIN.high(590 + i * 320 / (a.length - 1))]), [904, -248, 1272, 88], 8, 34)]; // the height of the road carried on to both sides: what lies behind the houses was not seen
  return Object.assign(p, { marks, standing, seed: 11220 /* parked vehicles: src/traffic.js */, late: true /* guessed trees of the far town: src/far.js */ }); }
