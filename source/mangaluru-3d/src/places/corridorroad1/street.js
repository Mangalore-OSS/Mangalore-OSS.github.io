// MSEZL Corridor Road, North from the railway, 0 to 362 m from the railway at Jokatte: what a map file has no field for yet. Marks on the ground, vehicles that stood there. added.js puts it on top of place.json.
// Read from the aerial pictures and the Street View positions whose links stand in place.json. ESTIMATED, 1 to 2 m. s, t as in ../corridorroad/line.js. Words on boards are invented or say only what is sold.
import { dress, strip, lane, GREEN } from '../corridorroad/line.js';

const marks = [
  ...strip(GREEN, 0.0, 220.0, -7.1, -3.6),
  ...strip(GREEN, 220.0, 240.0, -9.7, -3.6),
  ...strip(GREEN, 240.0, 362.0, -7.1, -3.6),
  ...strip(GREEN, 0.0, 362.0, 3.6, 7.1),
  ...lane(0.0, 181.0, 0, 3.7, { lanes: 1, o: 0.14 }), ...lane(0.0, 181.0, 0, -3.7, { lanes: 1, o: 0.14 }),
  ...lane(181.0, 362.0, 0, 3.7, { lanes: 1, o: 0.14 }), ...lane(181.0, 362.0, 0, -3.7, { lanes: 1, o: 0.14 }),
];
const vehicles = [
  ['truck', 300.0, -11.0, 40, '#e8e8e6'],
  ['scooter', 8.0, 6.9, 100],
  ['scooter', 96.4, 6.9, 0],
];
const tufts = [
  [0.0, 220.0, -8.7, -4.3, 242],
  [220.0, 240.0, -8.7, -4.3, 22],
  [240.0, 362.0, -8.7, -4.3, 134],
  [0.0, 362.0, 4.3, 8.7, 398],
];
/** The land around the road: squares of 40 m, [column, row, height]. */
const land = [[-10, 248, -17.0], [-10, 249, -17.0], [-9, 239, -16.8], [-9, 240, -16.8], [-9, 241, -16.9], [-9, 242, -16.9], [-9, 243, -17.0], [-9, 244, -17.0], [-9, 245, -17.1], [-9, 246, -17.1], [-9, 247, -17.0], [-9, 248, -17.0], [-8, 238, -16.7], [-8, 239, -16.8], [-8, 240, -16.8], [-8, 241, -16.9], [-8, 242, -17.0], [-8, 243, -17.0], [-8, 244, -17.1], [-8, 245, -17.1], [-8, 246, -17.0], [-8, 247, -17.0], [-7, 238, -16.7], [-7, 239, -16.8], [-7, 240, -16.8], [-7, 241, -16.9], [-7, 242, -17.0], [-7, 243, -17.0], [-7, 244, -17.1], [-7, 245, -17.1], [-7, 246, -17.0], [-6, 239, -16.8], [-6, 240, -16.9], [-6, 241, -16.9], [-6, 242, -17.0], [-6, 243, -17.1], [-6, 244, -17.1], [-6, 245, -17.0], [-5, 239, -16.8], [-5, 240, -16.9], [-5, 241, -17.0], [-5, 242, -17.1], [-5, 243, -17.1], [-5, 244, -17.0], [-4, 240, -16.9], [-4, 241, -17.0], [-4, 242, -17.1], [-4, 243, -17.0], [-4, 244, -17.0], [-3, 240, -16.9], [-3, 241, -17.1], [-3, 242, -17.1], [-3, 243, -17.0], [-2, 241, -17.1], [-2, 242, -17.0], [-1, 241, -17.0]];

export const withStreet = (p) => dress(p, { from: 0.0, to: 362.0, seed: 11737 /* parked vehicles: src/traffic.js */, wide: 18, land, marks, vehicles, tufts });
