// Road from Jokatte to Porkodi, Uphill to Bajpe Road, 3590 to 3949 m from the level crossing at Jokatte: what a map file has no field for yet. Marks on the ground, vehicles that stood there. added.js puts it on top of place.json.
// Read from the aerial pictures and the Street View positions whose links stand in place.json. ESTIMATED, 1 to 2 m. s, t as in ../porkodiroad/line.js. Words on boards are invented or say only what is sold.
import { dress, strip, lane, GREEN } from '../porkodiroad/line.js';

const marks = [
  ...strip(GREEN, 3590.0, 3910.0, -6.4, -2.9),
  ...strip(GREEN, 3910.0, 3930.0, -9.0, -2.9),
  ...strip(GREEN, 3930.0, 3949.0, -6.4, -2.9),
  ...strip(GREEN, 3590.0, 3949.0, 2.9, 6.4),
  ...lane(3590.0, 3769.5, 0, 3, { lanes: 1, o: 0.14 }), ...lane(3590.0, 3769.5, 0, -3, { lanes: 1, o: 0.14 }),
  ...lane(3769.5, 3949.0, 0, 3, { lanes: 1, o: 0.14 }), ...lane(3769.5, 3949.0, 0, -3, { lanes: 1, o: 0.14 }),
];
const tufts = [
  [3590.0, 3910.0, -8.0, -3.6, 352],
  [3910.0, 3930.0, -8.0, -3.6, 22],
  [3930.0, 3949.0, -8.0, -3.6, 20],
  [3590.0, 3949.0, 3.6, 8.0, 394],
];
/** The land around the road: squares of 40 m, [column, row, height]. */
const land = [[68, 260, 58.7], [68, 261, 60.5], [68, 262, 60.5], [68, 263, 60.5], [69, 255, 29.7], [69, 256, 30.3], [69, 257, 34.5], [69, 258, 36.2], [69, 259, 56.7], [69, 260, 59.0], [69, 261, 60.5], [69, 262, 60.5], [69, 263, 60.5], [70, 256, 36.1], [70, 257, 37.3], [70, 258, 38.2], [70, 259, 57.1], [70, 260, 59.6], [70, 261, 60.5], [70, 262, 60.5], [71, 257, 39.6], [71, 258, 54.7], [71, 261, 60.5], [71, 262, 60.5]];

export const withStreet = (p) => dress(p, { from: 3590.0, to: 3949.0, seed: 12307 /* parked vehicles: src/traffic.js */, wide: 18, land, marks, tufts });
