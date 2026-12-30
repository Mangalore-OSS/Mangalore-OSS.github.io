// Bajpe Road, Down to the bridges at Maravoor, 0 to 349 m from the end of the road built at Marakada: what a map file has no field for yet. Marks on the ground, vehicles that stood there. added.js puts it on top of place.json.
// Read from the aerial pictures and the Street View positions whose links stand in place.json. ESTIMATED, 1 to 2 m. s, t as in ../maravoor/line.js. Words on boards are invented or say only what is sold.
import { place, dress, strip, lane, EARTH, GREEN } from '../maravoor/line.js';

const marks = [
  ...strip(EARTH, 0.0, 100.0, -12.8, -9.3),
  ...strip(GREEN, 100.0, 180.0, -12.8, -9.3),
  ...strip(GREEN, 180.0, 220.0, -13.8, -10.3),
  ...strip(EARTH, 220.0, 260.0, -13.8, -10.3),
  ...strip(GREEN, 260.0, 280.0, -13.8, -10.3),
  ...strip(EARTH, 280.0, 300.0, -13.8, -10.3),
  ...strip(GREEN, 300.0, 340.0, -13.8, -10.3),
  ...strip(EARTH, 340.0, 348.7, -13.8, -10.3),
  ...strip(EARTH, 0.0, 160.0, 9.3, 12.8),
  ...strip(GREEN, 160.0, 180.0, 9.3, 12.8),
  ...strip(EARTH, 180.0, 200.0, 10.3, 13.8),
  ...strip(GREEN, 200.0, 260.0, 10.3, 13.8),
  ...strip(EARTH, 260.0, 280.0, 10.3, 13.8),
  ...strip(GREEN, 280.0, 340.0, 10.3, 13.8),
  ...strip(EARTH, 340.0, 348.7, 10.3, 13.8),
  ...lane(74.7, 174.4, 0.7, 9.4, { o: 0.35 }), ...lane(74.7, 174.4, -0.7, -9.4, { o: 0.35 }), ...strip(GREEN, 74.7, 174.4, -0.5, 0.5),
  ...lane(174.4, 342.7, 0.7, 10.4, { o: 0.35 }), ...lane(174.4, 342.7, -0.7, -10.4, { o: 0.35 }), ...strip(GREEN, 174.4, 342.7, -0.5, 0.5),
];
const vehicles = [
  ['scooter', 158.9, -11.6, 0],
  ['truck', 218.9, -12.1, 0, '#4a4d52'],
];
const tufts = [
  [100.0, 180.0, -14.4, -10.0, 88],
  [180.0, 220.0, -15.4, -11.0, 44],
  [260.0, 280.0, -15.4, -11.0, 22],
  [300.0, 340.0, -15.4, -11.0, 44],
  [160.0, 180.0, 10.0, 14.4, 22],
  [200.0, 260.0, 11.0, 15.4, 66],
  [280.0, 340.0, 11.0, 15.4, 66],
  [74.7, 174.4, -0.5, 0.5, 79],
  [174.4, 342.7, -0.5, 0.5, 134],
];
/** The land around the road: squares of 40 m, [column, row, height]. */
const land = [[45, 176, -5.5], [46, 175, -5.5], [46, 176, -5.6], [46, 177, -5.6], [47, 174, -5.4], [47, 175, -5.6], [47, 176, -5.6], [47, 177, -7.2], [47, 178, -8.7], [48, 173, -5.4], [48, 174, -5.6], [48, 175, -5.7], [48, 176, -7.0], [48, 177, -8.4], [48, 178, -9.7], [48, 179, -10.8], [49, 174, -5.7], [49, 175, -6.9], [49, 176, -8.0], [49, 177, -9.4], [49, 178, -10.5], [49, 179, -11.5], [49, 180, -12.2], [49, 181, -12.7], [50, 174, -6.7], [50, 175, -7.8], [50, 176, -9.1], [50, 177, -10.3], [50, 178, -11.4], [50, 179, -12.0], [50, 180, -12.6], [50, 181, -12.9], [50, 182, -12.9], [51, 173, -6.5], [51, 174, -7.5], [51, 175, -8.8], [51, 176, -10.0], [51, 177, -11.1], [51, 178, -11.9], [51, 179, -12.6], [51, 180, -12.9], [51, 181, -12.9], [52, 170, -5.5], [52, 171, -5.7], [52, 172, -6.3], [52, 173, -7.3], [52, 174, -8.5], [52, 175, -9.8], [52, 176, -10.9], [52, 177, -11.8], [52, 178, -12.4], [52, 179, -12.9], [52, 180, -12.9], [53, 169, -5.4], [53, 170, -5.7], [53, 171, -6.2], [53, 172, -7.1], [53, 173, -8.2], [53, 174, -9.5], [53, 175, -10.6], [53, 176, -11.6], [53, 177, -12.3], [53, 178, -12.8], [53, 179, -12.9], [54, 168, -5.4], [54, 169, -5.7], [54, 170, -6.2], [54, 171, -6.9], [54, 172, -8.0], [54, 173, -9.2], [54, 174, -10.4], [54, 175, -11.4], [54, 176, -12.2], [54, 177, -12.7], [54, 178, -12.9], [55, 168, -5.7], [55, 169, -6.2], [55, 170, -6.7], [55, 171, -7.8], [55, 172, -8.9], [55, 173, -10.1], [55, 174, -11.2], [55, 175, -12.0], [55, 176, -12.7], [55, 177, -12.9], [56, 169, -6.6], [56, 170, -7.5], [56, 171, -8.6], [56, 172, -9.9], [56, 173, -10.9], [56, 174, -11.9], [56, 175, -12.6], [56, 176, -12.9], [56, 177, -12.9], [57, 170, -8.4], [57, 171, -9.6], [57, 172, -10.7], [57, 173, -11.7], [57, 174, -12.4], [57, 175, -12.9], [57, 176, -12.9], [58, 172, -11.5], [58, 173, -12.3], [58, 174, -12.8], [58, 175, -12.9], [59, 173, -12.8], [59, 174, -12.9]];

/** The river and its banks, in metres along (s) and to the right (t) of the straight line over the bridges: the bed under the bridges, low banks, and the slopes from the road down to them. */
const S0 = 348.75, S1 = 525.80, BED = -21, DECK = -12.6, BANK = -17, O = place(S0, 0), Q = place(S0 + 100, 0), U = [(Q[0] - O[0]) / 100, (Q[1] - O[1]) / 100];
const RISE = [[0, -5], [68.7, -5.4], [120.7, -7], [176.9, -9.3], [232.9, -11.2], [283.7, -12.3], [308.7, -12.6], [348.7, -12.6], [525.8, -12.6], [558.8, -12.6], [624.8, -13.66]], lerp = (a, b, k) => a + (b - a) * Math.max(0, Math.min(1, k));
const top = (s) => { for (let i = 1; i < RISE.length; i++) if (s <= RISE[i][0]) return lerp(RISE[i - 1][1], RISE[i][1], (s - RISE[i - 1][0]) / (RISE[i][0] - RISE[i - 1][0])); return RISE.at(-1)[1]; };
const south = (t) => S0 + 10 - Math.min(70, t < 0 ? 0.45 * Math.max(0, -t - 14) : 0), north = (t) => S1 - 10 + Math.min(70, 0.5 * Math.max(0, Math.abs(t) - 14));
const river = (e, n) => {
  const x = e - O[0], y = n - O[1], s = S0 + x * U[0] + y * U[1], t = x * U[1] - y * U[0], w = Math.abs(t), a = south(t), b = north(t);
  if (s > a && s < b) { const d = Math.min(s - a, b - s); return lerp(-18.6, BED, d / 5); }
  const far = s <= a ? S0 - 78 : S1 + 78, low = lerp(top(s), BANK, Math.abs(s - far) / 50), shore = s <= a ? a - s : s - b, land = lerp(-18.6, low, shore / 4);
  return s > S0 && s < S1 && w < 13 ? DECK - 0.012 * Math.min(w, 10.4) - 0.03 * Math.max(0, Math.min(1, (Math.min(s - S0, S1 - s) - 0.2) / 3)) : lerp(top(s) - 0.02, land, (w - 12.4) / 9);
};
const box = (s0, s1, t0, t1) => ({ p: [place(s0, t0), place(s1, t0), place(s1, t1), place(s0, t1)], h: BANK, grade: river });
const banks = [box(S0, S1, -262, 262), ...[[S0 - 78, S0], [S1, S1 + 78]].flatMap(([a, b]) => [box(a, b, -262, -12.4), box(a, b, 12.4, 262)])];
export const withStreet = (p) => { const q = dress(p, { from: 0.0, to: 348.7, seed: 9237 /* parked vehicles: src/traffic.js */, wide: 24, land, marks, vehicles, tufts }); return Object.assign(q, { pads: [...banks, ...q.pads] }); };
