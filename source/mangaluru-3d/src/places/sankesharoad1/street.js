// Kottara Sankesha Road, Past the old campus of Infosys, 0 to 380 m from Kulur Ferry Road at Kottara: what a map file has no field for yet. Marks on the ground, vehicles that stood there. added.js puts it on top of place.json.
// Read from the aerial pictures and the Street View positions whose links stand in place.json. ESTIMATED, 1 to 2 m. s, t as in ../sankesharoad/line.js. Words on boards are invented or say only what is sold.
import { dress, strip, lane, EARTH, GREEN } from '../sankesharoad/line.js';

const marks = [
  ...strip(GREEN, 0.0, 40.0, -7.7, -4.2),
  ...strip(EARTH, 40.0, 80.0, -7.7, -4.2),
  ...strip(GREEN, 80.0, 160.0, -7.7, -4.2),
  ...strip(EARTH, 160.0, 180.0, -7.7, -4.2),
  ...strip(GREEN, 180.0, 340.0, -7.7, -4.2),
  ...strip(EARTH, 340.0, 380.0, -7.7, -4.2),
  ...strip(GREEN, 0.0, 40.0, 4.2, 7.7),
  ...strip(EARTH, 40.0, 80.0, 4.2, 7.7),
  ...strip(GREEN, 80.0, 100.0, 4.2, 7.7),
  ...strip(EARTH, 100.0, 120.0, 4.2, 7.7),
  ...strip(GREEN, 120.0, 260.0, 4.2, 7.7),
  ...strip(EARTH, 260.0, 280.0, 4.2, 7.7),
  ...strip(GREEN, 280.0, 380.0, 4.2, 7.7),
  ...lane(0.0, 190.0, 0, 4.3, { lanes: 1, o: 0.14 }), ...lane(0.0, 190.0, 0, -4.3, { lanes: 1, o: 0.14 }),
  ...lane(190.0, 380.0, 0, 4.3, { lanes: 1, o: 0.14 }), ...lane(190.0, 380.0, 0, -4.3, { lanes: 1, o: 0.14 }),
];
const vehicles = [
  ['hatch', 34.5, 6.0, 0, '#4a4d52'],
  ['hatch', 60.5, 6.0, 0, '#3a5a9a'],
  ['hatch', 116.5, 6.0, 0, '#8a3a34'],
  ['truck', 209.8, -6.0, 0, '#4a4d52'],
  ['auto', 240.8, -7.5, 80],
  ['scooter', 104.8, -7.5, 0],
  ['scooter', 313.1, 7.5, 100],
  ['auto', 116.9, -7.5, 80],
];
const tufts = [
  [0.0, 40.0, -9.3, -4.9, 44],
  [80.0, 160.0, -9.3, -4.9, 88],
  [180.0, 340.0, -9.3, -4.9, 176],
  [0.0, 40.0, 4.9, 9.3, 44],
  [80.0, 100.0, 4.9, 9.3, 22],
  [120.0, 260.0, 4.9, 9.3, 154],
  [280.0, 380.0, 4.9, 9.3, 110],
];
/** The land around the road: squares of 40 m, [column, row, height]. */
const land = [[-24, 79, 0.6], [-23, 76, -6.2], [-23, 77, -6.1], [-23, 78, -2.0], [-23, 79, -1.0], [-23, 80, -0.5], [-23, 81, 0.1], [-23, 82, 0.7], [-22, 73, -4.9], [-22, 74, -4.9], [-22, 75, -4.9], [-22, 76, -5.3], [-22, 77, -6.4], [-22, 78, -6.0], [-22, 79, -4.6], [-22, 80, -2.7], [-22, 81, -1.8], [-22, 82, -1.0], [-21, 72, -4.9], [-21, 73, -4.9], [-21, 74, -4.9], [-21, 75, -4.9], [-21, 76, -4.9], [-21, 77, -5.8], [-21, 78, -6.2], [-21, 79, -5.8], [-21, 80, -4.7], [-21, 81, -3.5], [-21, 82, -2.8], [-21, 83, -2.3], [-20, 73, -4.9], [-20, 74, -4.9], [-20, 75, -4.9], [-20, 76, -4.9], [-20, 77, -5.3], [-20, 78, -6.1], [-20, 79, -6.1], [-20, 80, -5.7], [-20, 81, -4.9], [-20, 82, -3.7], [-20, 83, -3.1], [-19, 74, -4.9], [-19, 75, -4.9], [-19, 76, -4.9], [-19, 77, -4.9], [-19, 78, -5.7], [-19, 79, -6.4], [-19, 80, -5.9], [-19, 81, -5.7], [-18, 76, -5.0], [-18, 77, -4.9], [-18, 78, -5.3], [-17, 78, -5.0]];

export const withStreet = (p) => dress(p, { from: 0.0, to: 380.0, seed: 5337 /* parked vehicles: src/traffic.js */, wide: 18, land, marks, vehicles, tufts });
