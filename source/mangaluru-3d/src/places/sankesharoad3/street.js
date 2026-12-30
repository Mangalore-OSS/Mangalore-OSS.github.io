// Daddalkad Road, Daddalkad to Bejai Kavoor Road, 750 to 1122 m from Kulur Ferry Road at Kottara: what a map file has no field for yet. Marks on the ground, vehicles that stood there. added.js puts it on top of place.json.
// Read from the aerial pictures and the Street View positions whose links stand in place.json. ESTIMATED, 1 to 2 m. s, t as in ../sankesharoad/line.js. Words on boards are invented or say only what is sold.
import { dress, strip, lane, EARTH, GREEN } from '../sankesharoad/line.js';

const marks = [
  ...strip(GREEN, 750.0, 810.0, -7.7, -4.2),
  ...strip(EARTH, 810.0, 830.0, -7.7, -4.2),
  ...strip(GREEN, 830.0, 1110.0, -7.7, -4.2),
  ...strip(EARTH, 1110.0, 1121.5, -7.7, -4.2),
  ...strip(EARTH, 750.0, 770.0, 4.2, 7.7),
  ...strip(GREEN, 770.0, 870.0, 4.2, 7.7),
  ...strip(EARTH, 870.0, 890.0, 4.2, 7.7),
  ...strip(EARTH, 890.0, 930.0, 4.2, 10.3),
  ...strip(GREEN, 930.0, 970.0, 4.2, 7.7),
  ...strip(EARTH, 970.0, 1010.0, 4.2, 7.7),
  ...strip(GREEN, 1010.0, 1030.0, 4.2, 7.7),
  ...strip(EARTH, 1030.0, 1050.0, 4.2, 7.7),
  ...strip(GREEN, 1050.0, 1090.0, 4.2, 7.7),
  ...strip(EARTH, 1090.0, 1121.5, 4.2, 7.7),
  ...lane(750.0, 935.8, 0, 4.3, { lanes: 1, o: 0.14 }), ...lane(750.0, 935.8, 0, -4.3, { lanes: 1, o: 0.14 }),
  ...lane(935.8, 1121.5, 0, 4.3, { lanes: 1, o: 0.14 }), ...lane(935.8, 1121.5, 0, -4.3, { lanes: 1, o: 0.14 }),
];
const vehicles = [
  ['hatch', 772.1, 7.2, 70, '#8a3a34'],
  ['bus', 841.8, 11.6, 80],
  ['bus', 869.5, 7.2, 0],
  ['hatch', 907.5, 7.5, 0, '#3a5a9a'],
  ['auto', 903.4, 8.5, 90],
  ['suv', 921.7, 7.5, 0, '#4a4d52'],
  ['hatch', 975.6, -6.5, 170, '#8a3a34'],
  ['hatch', 983.7, -6.5, 170, '#b9bcc0'],
  ['sedan', 1005.5, 8.4, 80, '#e8e8e6'],
  ['hatch', 1021.5, -7.0, 180, '#4a4d52'],
  ['hatch', 1045.5, -6.2, 170, '#b9bcc0'],
  ['hatch', 1071.5, 7.2, 0, '#3a5a9a'],
  ['scooter', 1067.5, -6.4, 90],
  ['hatch', 1083.4, -6.5, 170, '#e8e8e6'],
  ['scooter', 806.0, 7.5, 180],
  ['bike', 882.5, -7.5, 180],
  ['bike', 908.3, 7.5, 0],
  ['hatch', 938.1, 7.5, 0, '#d9d9d4'],
  ['hatch', 1000.1, 7.5, 0, '#4a4d52'],
  ['bike', 1040.5, -7.5, 0],
  ['bike', 1096.8, 7.5, 100],
  ['bike', 1050.3, -7.5, 100],
  ['hatch', 963.4, 7.5, 100, '#8a3a34'],
  ['scooter', 861.1, 7.5, 100],
];
const tufts = [
  [750.0, 810.0, -9.3, -4.9, 66],
  [830.0, 1110.0, -9.3, -4.9, 308],
  [770.0, 870.0, 4.9, 9.3, 110],
  [930.0, 970.0, 4.9, 9.3, 44],
  [1010.0, 1030.0, 4.9, 9.3, 22],
  [1050.0, 1090.0, 4.9, 9.3, 44],
];
/** The land around the road: squares of 40 m, [column, row, height]. */
const land = [[-14, 59, 2.9], [-14, 60, 2.9], [-14, 61, 2.9], [-13, 59, 2.9], [-13, 60, 2.9], [-13, 61, 2.9], [-13, 62, 3.2], [-13, 63, 3.6], [-13, 67, 1.7], [-12, 60, 2.9], [-12, 61, 2.9], [-12, 62, 3.1], [-12, 63, 3.5], [-12, 64, 3.8], [-12, 65, 3.7], [-12, 66, 3.0], [-12, 67, 2.1], [-12, 68, 1.3], [-11, 62, 3.0], [-11, 63, 3.4], [-11, 64, 3.8], [-11, 65, 3.9], [-11, 66, 3.3], [-11, 67, 2.4], [-10, 63, 3.4], [-10, 64, 3.7], [-10, 65, 4.0], [-10, 66, 3.5], [-10, 67, 2.7], [-9, 64, 3.7], [-9, 65, 3.9], [-9, 66, 3.7], [-8, 65, 3.8], [-6, 60, 2.9]];

export const withStreet = (p) => dress(p, { from: 750.0, to: 1121.5, seed: 5411 /* parked vehicles: src/traffic.js */, wide: 18, land, marks, vehicles, tufts });
