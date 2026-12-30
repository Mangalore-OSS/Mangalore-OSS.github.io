// State Highway 101, Up to Bajpe, 9565 to 9818 m from the junction of Kaikamba at Ganeshpura: what a map file has no field for yet. Marks on the ground, vehicles that stood there. added.js puts it on top of place.json.
// Read from the aerial pictures and the Street View positions whose links stand in place.json. ESTIMATED, 1 to 2 m. s, t as in ../kuthethur/line.js. Words on boards are invented or say only what is sold.
import { dress, strip, lane, GREEN } from '../kuthethur/line.js';

const marks = [
  ...strip(GREEN, 9565.0, 9818.1, -7.4, -3.9),
  ...strip(GREEN, 9565.0, 9818.1, 3.9, 7.4),
  ...lane(9565.0, 9691.6, 0, 4, { lanes: 1, o: 0.14 }), ...lane(9565.0, 9691.6, 0, -4, { lanes: 1, o: 0.14 }),
  ...lane(9691.6, 9818.1, 0, 4, { lanes: 1, o: 0.14 }), ...lane(9691.6, 9818.1, 0, -4, { lanes: 1, o: 0.14 }),
];
const vehicles = [
  ['auto', 9761.6, -7.2, 180],
  ['hatch', 9699.0, -7.2, 0, '#3a5a9a'],
  ['bike', 9735.3, 7.2, 180],
  ['bike', 9677.7, -7.2, 100],
];
const tufts = [
  [9565.0, 9818.1, -9.0, -4.6, 278],
  [9565.0, 9818.1, 4.6, 9.0, 278],
];
/** The land around the road: squares of 40 m, [column, row, height]. */
const land = [[74, 270, 59.0], [74, 271, 58.8], [75, 270, 59.8], [75, 271, 59.6], [75, 272, 59.4], [75, 273, 59.2], [75, 274, 59.0], [76, 270, 60.6], [76, 271, 60.4], [76, 272, 60.2], [76, 273, 60.0], [76, 274, 59.8], [76, 275, 59.6], [76, 276, 59.4], [76, 277, 59.2], [76, 278, 59.0], [77, 271, 61.2], [77, 272, 61.0], [77, 273, 60.8], [77, 274, 60.6], [77, 275, 60.4], [77, 276, 60.2], [77, 277, 60.1], [77, 278, 59.9], [78, 274, 61.5], [78, 275, 61.3], [78, 276, 61.1], [78, 277, 60.9], [78, 278, 60.7], [79, 274, 62.3], [79, 275, 62.1], [79, 276, 61.9], [79, 277, 61.8], [79, 278, 61.6], [80, 274, 62.9], [80, 275, 62.9], [80, 276, 62.7], [80, 277, 62.5], [80, 278, 62.3]];

export const withStreet = (p) => dress(p, { from: 9565.0, to: 9818.1, seed: 12299 /* parked vehicles: src/traffic.js */, wide: 18, land, marks, vehicles, tufts });
