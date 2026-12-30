// Road from Jokatte to Porkodi, The shops at Jokatte, 718 to 1077 m from the level crossing at Jokatte: what a map file has no field for yet. Marks on the ground, vehicles that stood there. added.js puts it on top of place.json.
// Read from the aerial pictures and the Street View positions whose links stand in place.json. ESTIMATED, 1 to 2 m. s, t as in ../porkodiroad/line.js. Words on boards are invented or say only what is sold.
import { dress, strip, lane, EARTH, GREEN } from '../porkodiroad/line.js';

const marks = [
  ...strip(EARTH, 718.0, 778.0, -6.8, -3.3),
  ...strip(GREEN, 778.0, 818.0, -6.8, -3.3),
  ...strip(EARTH, 818.0, 898.0, -6.8, -3.3),
  ...strip(EARTH, 898.0, 918.0, -9.0, -2.9),
  ...strip(GREEN, 918.0, 1077.0, -6.4, -2.9),
  ...strip(EARTH, 718.0, 758.0, 3.3, 6.8),
  ...strip(GREEN, 758.0, 778.0, 3.3, 6.8),
  ...strip(EARTH, 778.0, 798.0, 3.3, 6.8),
  ...strip(EARTH, 798.0, 818.0, 3.3, 9.4),
  ...strip(GREEN, 818.0, 858.0, 3.3, 6.8),
  ...strip(EARTH, 858.0, 898.0, 3.3, 6.8),
  ...strip(EARTH, 898.0, 978.0, 2.9, 6.4),
  ...strip(GREEN, 978.0, 1077.0, 2.9, 6.4),
  ...lane(718.0, 897.5, 0, 3.4, { lanes: 1, o: 0.14 }), ...lane(718.0, 897.5, 0, -3.4, { lanes: 1, o: 0.14 }),
  ...lane(897.5, 1077.0, 0, 3, { lanes: 1, o: 0.14 }), ...lane(897.5, 1077.0, 0, -3, { lanes: 1, o: 0.14 }),
];
const vehicles = [
  ['auto', 813.5, 6.6, 180],
];
const tufts = [
  [778.0, 818.0, -8.4, -4.0, 44],
  [918.0, 1077.0, -8.0, -3.6, 174],
  [758.0, 778.0, 4.0, 8.4, 22],
  [818.0, 858.0, 4.0, 8.4, 44],
  [978.0, 1077.0, 3.6, 8.0, 108],
];
/** The land around the road: squares of 40 m, [column, row, height]. */
const land = [[1, 250, -7.6], [1, 251, -7.8], [1, 252, -8.0], [2, 249, -7.5], [2, 250, -7.6], [2, 251, -7.8], [2, 252, -8.0], [2, 253, -8.2], [2, 254, -8.2], [3, 249, -7.6], [3, 250, -7.6], [3, 251, -7.8], [3, 252, -8.1], [3, 253, -8.2], [3, 254, -8.3], [3, 255, -8.4], [4, 249, -7.6], [4, 250, -7.6], [4, 251, -7.7], [4, 252, -8.1], [4, 253, -8.3], [4, 254, -8.5], [4, 255, -8.6], [5, 249, -7.6], [5, 250, -7.6], [5, 251, -7.7], [5, 252, -8.4], [5, 253, -8.6], [5, 254, -8.7], [5, 255, -8.8], [5, 256, -8.8], [6, 249, -7.6], [6, 250, -7.6], [6, 251, -7.7], [6, 252, -9.0], [6, 253, -9.0], [6, 254, -9.1], [6, 255, -9.1], [6, 256, -9.1], [7, 249, -7.6], [7, 250, -7.7], [7, 251, -9.6], [7, 252, -9.5], [7, 253, -9.5], [7, 254, -9.5], [7, 255, -9.5], [7, 256, -9.4], [8, 248, -7.6], [8, 249, -10.7], [8, 250, -10.5], [8, 251, -10.2], [8, 252, -10.1], [8, 253, -9.9], [8, 254, -9.9], [8, 255, -9.8], [8, 256, -9.7], [9, 251, -10.7], [9, 252, -10.6], [9, 253, -10.4], [9, 254, -10.2], [9, 255, -10.1], [9, 256, -10.0], [10, 253, -10.7], [10, 254, -10.6], [10, 255, -10.5], [10, 256, -10.3]];

export const withStreet = (p) => dress(p, { from: 718.0, to: 1077.0, seed: 12011 /* parked vehicles: src/traffic.js */, wide: 18, land, marks, vehicles, tufts });
