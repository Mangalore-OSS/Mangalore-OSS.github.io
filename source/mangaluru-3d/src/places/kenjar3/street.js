// Bajpe Road, Under the railway at Maravoor, 719 to 914 m from the bridges over the river: what a map file has no field for yet. Marks on the ground, vehicles that stood there. added.js puts it on top of place.json.
// Read from the aerial pictures and the Street View positions whose links stand in place.json. ESTIMATED, 1 to 2 m. s, t as in ../kenjar/line.js. Words on boards are invented or say only what is sold.
import { dress, strip, lane, EARTH, GREEN } from '../kenjar/line.js';

const marks = [
  ...strip(GREEN, 719.0, 819.0, -8.2, -4.7),
  ...strip(EARTH, 819.0, 859.0, -8.2, -4.7),
  ...strip(GREEN, 859.0, 879.0, -8.2, -4.7),
  ...strip(EARTH, 879.0, 914.0, -8.2, -4.7),
  ...strip(GREEN, 719.0, 739.0, 4.7, 8.2),
  ...strip(EARTH, 739.0, 759.0, 4.7, 8.2),
  ...strip(GREEN, 759.0, 799.0, 4.7, 8.2),
  ...strip(EARTH, 799.0, 839.0, 4.7, 8.2),
  ...strip(GREEN, 839.0, 879.0, 4.7, 8.2),
  ...strip(EARTH, 879.0, 914.0, 4.7, 8.2),
  ...lane(719.0, 914.0, 0, 4.8, { lanes: 1, o: 0.14 }), ...lane(719.0, 914.0, 0, -4.8, { lanes: 1, o: 0.14 }),
];
const tufts = [
  [719.0, 819.0, -9.8, -5.4, 110],
  [859.0, 879.0, -9.8, -5.4, 22],
  [719.0, 739.0, 5.4, 9.8, 22],
  [759.0, 799.0, 5.4, 9.8, 44],
  [839.0, 879.0, 5.4, 9.8, 44],
];
/** The land around the road: squares of 40 m, [column, row, height]. */
const land = [[52, 196, -9.7], [52, 197, -9.0], [52, 198, -8.2], [52, 199, -7.5], [52, 200, -6.4], [52, 201, -4.4], [52, 202, -2.4], [53, 197, -9.3], [53, 198, -8.2], [53, 199, -7.7], [53, 200, -6.4], [53, 201, -4.4], [53, 202, -2.4], [54, 197, -9.5], [54, 198, -8.6], [54, 199, -7.9], [54, 200, -6.5], [54, 201, -4.5], [54, 202, -2.5], [55, 197, -10.0], [55, 198, -8.8], [55, 199, -7.9], [55, 200, -6.5], [55, 201, -4.5], [55, 202, -2.5], [56, 198, -9.2], [56, 199, -7.9], [56, 200, -6.5], [56, 201, -4.5], [56, 202, -2.7], [57, 198, -9.7], [57, 199, -8.2], [57, 200, -6.5], [57, 201, -4.5], [57, 202, -2.7], [58, 198, -10.3], [58, 199, -8.5], [58, 200, -6.5], [58, 201, -4.6], [58, 202, -2.8], [59, 199, -9.1], [59, 200, -6.5], [59, 201, -4.6], [59, 202, -2.8], [60, 199, -9.9], [60, 200, -6.5], [60, 201, -4.6], [60, 202, -2.9], [61, 199, -10.4], [61, 200, -6.5], [61, 201, -4.6], [61, 202, -2.9], [62, 200, -6.5], [62, 201, -4.7], [62, 202, -2.9], [63, 200, -10.1], [63, 201, -4.7], [64, 200, -10.4], [64, 201, -4.7]];

export const withStreet = (p) => dress(p, { from: 719.0, to: 914.0, seed: 9411 /* parked vehicles: src/traffic.js */, wide: 24, land, marks, tufts });
