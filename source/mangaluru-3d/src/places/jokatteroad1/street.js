// Road along the railway, Beside the railway, 0 to 360 m from the railway crossing at Thokur: what a map file has no field for yet. Marks on the ground, vehicles that stood there. added.js puts it on top of place.json.
// Read from the aerial pictures and the Street View positions whose links stand in place.json. ESTIMATED, 1 to 2 m. s, t as in ../jokatteroad/line.js. Words on boards are invented or say only what is sold.
import { dress, strip, lane, EARTH, GREEN } from '../jokatteroad/line.js';

const marks = [
  ...strip(GREEN, 0.0, 320.0, -7.4, -3.9),
  ...strip(GREEN, 320.0, 340.0, -10.0, -3.9),
  ...strip(GREEN, 340.0, 360.0, -7.4, -3.9),
  ...strip(GREEN, 0.0, 300.0, 3.9, 7.4),
  ...strip(GREEN, 300.0, 340.0, 3.9, 10.0),
  ...strip(EARTH, 340.0, 360.0, 3.9, 7.4),
  ...lane(0.0, 180.0, 0, 4, { lanes: 1, o: 0.14 }), ...lane(0.0, 180.0, 0, -4, { lanes: 1, o: 0.14 }),
  ...lane(180.0, 360.0, 0, 4, { lanes: 1, o: 0.14 }), ...lane(180.0, 360.0, 0, -4, { lanes: 1, o: 0.14 }),
];
const vehicles = [
  ['sedan', 352.0, -7.4, 0, '#b9bcc0'],
  ['truck', 330.0, -7.6, 0, '#b9bcc0'],
];
const tufts = [
  [0.0, 320.0, -9.0, -4.6, 352],
  [320.0, 340.0, -9.0, -4.6, 22],
  [340.0, 360.0, -9.0, -4.6, 22],
  [0.0, 300.0, 4.6, 9.0, 330],
  [300.0, 340.0, 4.6, 9.0, 44],
];
/** The land around the road: squares of 40 m, [column, row, height]. */
const land = [[-12, 236, -16.4], [-12, 237, -16.5], [-12, 238, -16.4], [-11, 236, -16.4], [-11, 237, -16.5], [-11, 238, -16.4], [-11, 239, -16.4], [-10, 235, -16.2], [-10, 236, -16.3], [-10, 241, -16.2], [-9, 235, -16.0], [-8, 235, -15.9], [-6, 237, -15.8], [-6, 238, -15.9]];

export const withStreet = (p) => dress(p, { from: 0.0, to: 360.0, seed: 11537 /* parked vehicles: src/traffic.js */, wide: 18, land, marks, vehicles, tufts });
