// Kotekani Road, Uphill from Urva Store, 0 to 290 m from Kulur Ferry Road at Urva Store: what a map file has no field for yet. Marks on the ground, vehicles that stood there. added.js puts it on top of place.json.
// Read from the aerial pictures and the Street View positions whose links stand in place.json. ESTIMATED, 1 to 2 m. s, t as in ../kotekaniroad/line.js. Words on boards are invented or say only what is sold.
import { dress, strip, lane, EARTH, GREEN } from '../kotekaniroad/line.js';

const marks = [
  ...strip(EARTH, 0.0, 20.0, -6.7, -3.2),
  ...strip(GREEN, 20.0, 40.0, -6.7, -3.2),
  ...strip(EARTH, 40.0, 60.0, -6.7, -3.2),
  ...strip(GREEN, 60.0, 100.0, -6.7, -3.2),
  ...strip(EARTH, 100.0, 120.0, -6.7, -3.2),
  ...strip(GREEN, 120.0, 140.0, -6.7, -3.2),
  ...strip(EARTH, 140.0, 180.0, -6.7, -3.2),
  ...strip(GREEN, 180.0, 200.0, -6.7, -3.2),
  ...strip(EARTH, 200.0, 220.0, -6.7, -3.2),
  ...strip(EARTH, 220.0, 260.0, -9.3, -3.2),
  ...strip(EARTH, 260.0, 290.0, -6.7, -3.2),
  ...strip(GREEN, 0.0, 160.0, 3.2, 6.7),
  ...strip(EARTH, 160.0, 220.0, 3.2, 6.7),
  ...strip(GREEN, 220.0, 240.0, 3.2, 6.7),
  ...strip(EARTH, 240.0, 280.0, 3.2, 9.3),
  ...strip(GREEN, 280.0, 290.0, 3.2, 6.7),
  ...lane(0.0, 145.0, 0, 3.3, { lanes: 1, o: 0.14 }), ...lane(0.0, 145.0, 0, -3.3, { lanes: 1, o: 0.14 }),
  ...lane(145.0, 290.0, 0, 3.3, { lanes: 1, o: 0.14 }), ...lane(145.0, 290.0, 0, -3.3, { lanes: 1, o: 0.14 }),
];
const vehicles = [
  ['bike', 214.8, 7.6, 80],
  ['scooter', 222.7, 7.4, 90],
  ['bike', 167.5, 6.5, 180],
  ['auto', 234.4, -6.5, 80],
  ['bike', 268.4, 6.5, 180],
  ['scooter', 156.4, -6.5, 180],
  ['scooter', 29.4, 6.5, 80],
  ['bike', 235.5, -6.5, 0],
  ['bike', 267.3, -6.5, 0],
];
const tufts = [
  [20.0, 40.0, -8.3, -3.9, 22],
  [60.0, 100.0, -8.3, -3.9, 44],
  [120.0, 140.0, -8.3, -3.9, 22],
  [180.0, 200.0, -8.3, -3.9, 22],
  [0.0, 160.0, 3.9, 8.3, 176],
  [220.0, 240.0, 3.9, 8.3, 22],
  [280.0, 290.0, 3.9, 8.3, 11],
];
/** The land around the road: squares of 40 m, [column, row, height]. */
const land = [[-23, 58, 9.8], [-23, 59, 11.7], [-23, 60, 14.1], [-22, 58, 11.9], [-22, 59, 14.2], [-22, 60, 13.9], [-22, 61, 13.5], [-22, 62, 13.2], [-22, 64, 12.3], [-21, 57, 11.9], [-21, 58, 13.7], [-21, 59, 13.2], [-21, 60, 12.8], [-21, 61, 12.5], [-21, 62, 11.9], [-21, 63, 11.3], [-21, 64, 10.9], [-21, 65, 10.5], [-21, 66, 10.1], [-20, 57, 12.8], [-20, 58, 12.5], [-20, 59, 12.2], [-20, 60, 11.7], [-20, 61, 11.1], [-20, 62, 10.6], [-20, 63, 10.2], [-20, 64, 9.6], [-20, 65, 8.7], [-19, 56, 12.2], [-19, 57, 11.9], [-19, 58, 11.5], [-19, 59, 10.7], [-19, 60, 10.2], [-19, 61, 9.9], [-19, 62, 9.5], [-19, 63, 9.0], [-18, 56, 10.9], [-18, 57, 10.3], [-18, 58, 10.0], [-18, 59, 9.8], [-18, 60, 9.5], [-18, 61, 9.1], [-18, 62, 8.6], [-17, 56, 9.9], [-17, 57, 9.7], [-17, 58, 9.5], [-17, 59, 9.2], [-17, 60, 8.8], [-16, 57, 9.2], [-16, 58, 8.9], [-16, 59, 8.6]];

export const withStreet = (p) => dress(p, { from: 0.0, to: 290.0, seed: 5637 /* parked vehicles: src/traffic.js */, wide: 18, land, marks, vehicles, tufts });
