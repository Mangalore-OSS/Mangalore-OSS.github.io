// Industrial Area Road, The level crossing at Jokatte, 360 to 680 m from the railway crossing at Thokur: what a map file has no field for yet. Marks on the ground, vehicles that stood there. added.js puts it on top of place.json.
// Read from the aerial pictures and the Street View positions whose links stand in place.json. ESTIMATED, 1 to 2 m. s, t as in ../jokatteroad/line.js. Words on boards are invented or say only what is sold.
import { dress, strip, lane, EARTH, GREEN } from '../jokatteroad/line.js';

const marks = [
  ...strip(EARTH, 360.0, 580.0, -7.4, -3.9),
  ...strip(GREEN, 580.0, 620.0, -7.4, -3.9),
  ...strip(EARTH, 620.0, 660.0, -7.4, -3.9),
  ...strip(GREEN, 660.0, 680.0, -7.4, -3.9),
  ...strip(EARTH, 360.0, 660.0, 3.9, 7.4),
  ...strip(GREEN, 660.0, 680.0, 3.9, 10.0),
  ...lane(360.0, 520.0, 0, 4, { lanes: 1, o: 0.14 }), ...lane(360.0, 520.0, 0, -4, { lanes: 1, o: 0.14 }),
  ...lane(520.0, 680.0, 0, 4, { lanes: 1, o: 0.14 }), ...lane(520.0, 680.0, 0, -4, { lanes: 1, o: 0.14 }),
];
const vehicles = [
  ['auto', 538.0, -9.4, 60],
  ['truck', 637.0, -12.6, 170, '#4a4d52'],
  ['auto', 606.0, -7.0, 0],
  ['auto', 610.0, -7.0, 0],
  ['auto', 550.3, -7.2, 100],
  ['hatch', 448.5, -7.2, 0, '#d9d9d4'],
  ['bike', 604.1, -7.2, 0],
  ['auto', 540.3, -7.2, 180],
];
const tufts = [
  [580.0, 620.0, -9.0, -4.6, 44],
  [660.0, 680.0, -9.0, -4.6, 22],
  [660.0, 680.0, 4.6, 9.0, 22],
];
/** The land around the road: squares of 40 m, [column, row, height]. */
const land = [[-7, 234, -15.7], [-7, 235, -15.8], [-6, 233, -16.6], [-6, 234, -15.5], [-6, 235, -15.6], [-6, 236, -15.7], [-5, 227, -16.6], [-5, 228, -16.5], [-5, 229, -16.4], [-5, 230, -16.3], [-5, 231, -16.2], [-5, 232, -16.1], [-5, 233, -16.0], [-5, 234, -15.4], [-5, 235, -15.4], [-5, 237, -15.6], [-5, 238, -15.7], [-4, 226, -16.1], [-4, 227, -16.1], [-4, 228, -16.0], [-4, 229, -15.9], [-4, 230, -15.8], [-4, 231, -15.7], [-4, 232, -15.6], [-4, 238, -15.5], [-4, 239, -15.6], [-3, 227, -15.7], [-3, 228, -15.6], [-3, 229, -15.5], [-3, 230, -15.4], [-3, 231, -15.3], [-2, 227, -15.4], [-2, 228, -15.3], [-2, 229, -15.2], [-2, 230, -15.1], [-2, 231, -15.0], [-2, 232, -14.9], [-1, 227, -15.2], [-1, 228, -15.1], [-1, 229, -15.0], [-1, 230, -14.9], [-1, 231, -14.9], [-1, 232, -14.9], [-1, 233, -15.0], [0, 228, -15.0], [0, 229, -14.9], [0, 230, -14.9], [0, 231, -14.9], [0, 232, -15.0], [1, 228, -14.9], [1, 229, -14.9], [1, 230, -14.9], [1, 231, -14.9], [1, 232, -15.0], [2, 229, -14.9], [2, 230, -14.9], [2, 231, -15.0]];

export const withStreet = (p) => dress(p, { from: 360.0, to: 680.0, seed: 11574 /* parked vehicles: src/traffic.js */, wide: 18, land, marks, vehicles, tufts });
