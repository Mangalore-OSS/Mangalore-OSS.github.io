// State Highway 101, Down to Kalavar, 6776 to 7058 m from the junction of Kaikamba at Ganeshpura: what a map file has no field for yet. Marks on the ground, vehicles that stood there. added.js puts it on top of place.json.
// Read from the aerial pictures and the Street View positions whose links stand in place.json. ESTIMATED, 1 to 2 m. s, t as in ../kuthethur/line.js. Words on boards are invented or say only what is sold.
import { dress, strip, lane, GREEN } from '../kuthethur/line.js';

const marks = [
  ...strip(GREEN, 6776.0, 7058.0, -7.0, -3.5),
  ...strip(GREEN, 6776.0, 7058.0, 3.5, 7.0),
  ...lane(6776.0, 6917.0, 0, 3.6, { lanes: 1, o: 0.14 }), ...lane(6776.0, 6917.0, 0, -3.6, { lanes: 1, o: 0.14 }),
  ...lane(6917.0, 7058.0, 0, 3.6, { lanes: 1, o: 0.14 }), ...lane(6917.0, 7058.0, 0, -3.6, { lanes: 1, o: 0.14 }),
];
const vehicles = [
  ['hatch', 6998.9, 6.8, 100, '#d9d9d4'],
];
const tufts = [
  [6776.0, 7058.0, -8.6, -4.2, 310],
  [6776.0, 7058.0, 4.2, 8.6, 310],
];
/** The land around the road: squares of 40 m, [column, row, height]. */
const land = [[20, 287, 4.9], [20, 288, 4.7], [20, 289, 4.7], [20, 290, 4.7], [20, 291, 4.7], [21, 285, 4.9], [21, 286, 4.9], [21, 287, 4.9], [21, 288, 4.7], [21, 289, 4.7], [21, 290, 4.7], [21, 291, 4.7], [21, 292, 4.7], [22, 284, 5.1], [22, 285, 4.9], [22, 286, 4.9], [22, 287, 4.9], [22, 288, 4.7], [22, 289, 4.7], [22, 290, 4.7], [22, 291, 4.7], [22, 292, 4.6], [22, 293, 4.5], [23, 285, 5.1], [23, 286, 4.9], [23, 287, 4.9], [23, 288, 4.7], [23, 289, 4.7], [23, 290, 4.7], [23, 291, 4.7], [23, 292, 4.5], [24, 285, 5.1], [24, 286, 5.1], [24, 287, 4.9], [24, 288, 4.9], [24, 289, 4.7], [24, 290, 4.7], [24, 291, 4.5], [24, 292, 4.5], [25, 286, 5.4], [25, 287, 5.1], [25, 288, 4.9], [25, 289, 4.7], [25, 290, 4.5], [25, 291, 4.5], [26, 287, 5.9], [26, 288, 5.2], [26, 289, 4.7], [26, 290, 4.5], [26, 291, 4.3], [27, 288, 6.7], [27, 289, 3.5], [27, 290, 3.8], [27, 291, -1.5], [28, 289, 2.2], [28, 290, -0.2], [28, 291, -1.5], [29, 288, 1.7], [29, 289, 1.3], [29, 290, 0.2], [29, 291, -1.5], [30, 288, 1.5], [30, 289, 1.3], [30, 290, 0.5], [30, 291, -1.7], [31, 288, 1.5], [31, 289, 1.3], [31, 290, 0.7], [31, 291, -1.7], [32, 289, 1.3], [32, 290, 0.8], [32, 291, 0.1], [33, 289, 1.3], [33, 290, 0.8], [34, 290, 0.9]];

export const withStreet = (p) => dress(p, { from: 6776.0, to: 7058.0, seed: 12003 /* parked vehicles: src/traffic.js */, wide: 18, land, marks, vehicles, tufts });
