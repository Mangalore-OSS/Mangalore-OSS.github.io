// MSEZL Corridor Road, To Kalavar, 2534 to 2896 m from the railway at Jokatte: what a map file has no field for yet. Marks on the ground, vehicles that stood there. added.js puts it on top of place.json.
// Read from the aerial pictures and the Street View positions whose links stand in place.json. ESTIMATED, 1 to 2 m. s, t as in ../corridorroad/line.js. Words on boards are invented or say only what is sold.
import { dress, strip, lane, GREEN } from '../corridorroad/line.js';

const marks = [
  ...strip(GREEN, 2534.0, 2895.6, -7.8, -4.3),
  ...strip(GREEN, 2534.0, 2895.6, 4.3, 7.8),
  ...lane(2534.0, 2714.8, 0, 4.4, { lanes: 1, o: 0.14 }), ...lane(2534.0, 2714.8, 0, -4.4, { lanes: 1, o: 0.14 }),
  ...lane(2714.8, 2895.6, 0, 4.4, { lanes: 1, o: 0.14 }), ...lane(2714.8, 2895.6, 0, -4.4, { lanes: 1, o: 0.14 }),
];
const vehicles = [
  ['truck', 2744.0, 6.6, 0, '#3a5a9a'],
  ['truck', 2792.0, 6.6, 0, '#4a4d52'],
  ['truck', 2806.0, 6.6, 0, '#e8e8e6'],
];
const tufts = [
  [2534.0, 2895.6, -9.4, -5.0, 397],
  [2534.0, 2895.6, 5.0, 9.4, 397],
];
/** The land around the road: squares of 40 m, [column, row, height]. */
const land = [[18, 291, -0.6], [18, 292, -0.9], [19, 290, -0.7], [19, 291, -0.9], [19, 292, -1.2], [20, 289, -0.7], [20, 290, -0.9], [20, 291, -1.2], [20, 292, -1.4], [20, 293, -1.5], [21, 288, -0.7], [21, 289, -1.0], [21, 290, -1.2], [21, 291, -1.4], [21, 292, -1.5], [21, 293, -1.7], [21, 294, -2.1], [22, 286, -0.4], [22, 287, -0.7], [22, 288, -1.0], [22, 289, -1.2], [22, 290, -1.4], [22, 291, -1.6], [22, 292, -1.9], [22, 293, -2.2], [22, 294, -2.8], [23, 285, -0.4], [23, 286, -0.7], [23, 287, -1.0], [23, 288, -1.3], [23, 289, -1.5], [23, 290, -1.7], [23, 291, -2.0], [23, 292, -2.3], [23, 293, -2.8], [23, 294, -2.9], [24, 284, -0.5], [24, 285, -0.8], [24, 286, -1.1], [24, 287, -1.4], [24, 290, -2.1], [24, 291, -2.4], [24, 292, -2.7], [24, 293, -2.9], [25, 285, -1.1], [25, 291, -2.7], [25, 292, -2.9], [25, 293, -3.1]];

export const withStreet = (p) => dress(p, { from: 2534.0, to: 2895.6, seed: 11996 /* parked vehicles: src/traffic.js */, wide: 18, land, marks, vehicles, tufts });
