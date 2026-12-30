// Industrial Area Road, Towards Jokatte, 3544 to 3784 m from NH 66 at Baikampady: what a map file has no field for yet. Marks on the ground, vehicles that stood there. added.js puts it on top of place.json.
// Read from the aerial pictures and the Street View positions whose links stand in place.json. ESTIMATED, 1 to 2 m. s, t as in ../industrialroad/line.js. Words on boards are invented or say only what is sold.
import { dress, strip, lane, GREEN } from '../industrialroad/line.js';

const marks = [
  ...strip(GREEN, 3544.0, 3784.0, -7.2, -3.7),
  ...strip(GREEN, 3544.0, 3784.0, 3.7, 7.2),
  ...lane(3544.0, 3784.0, 0, 3.8, { lanes: 1, o: 0.14 }), ...lane(3544.0, 3784.0, 0, -3.8, { lanes: 1, o: 0.14 }),
];
const tufts = [
  [3544.0, 3784.0, -8.8, -4.4, 263],
  [3544.0, 3784.0, 4.4, 8.8, 263],
];
/** The land around the road: squares of 40 m, [column, row, height]. */
const land = [[-21, 229, -19.7], [-21, 230, -19.7], [-21, 231, -19.7], [-21, 232, -19.7], [-21, 233, -19.7], [-21, 234, -19.7], [-21, 235, -19.7], [-20, 226, -19.7], [-20, 227, -19.7], [-20, 228, -19.7], [-20, 229, -19.7], [-20, 230, -19.7], [-20, 231, -19.7], [-20, 232, -19.7], [-20, 233, -19.7], [-20, 234, -19.7], [-20, 235, -19.7], [-19, 226, -19.7], [-19, 227, -19.7], [-19, 228, -19.7], [-19, 229, -19.7], [-19, 230, -19.7], [-19, 231, -19.7], [-19, 232, -19.7], [-19, 233, -19.7], [-19, 234, -19.7], [-19, 235, -19.7], [-18, 226, -19.7], [-18, 227, -19.7], [-18, 228, -19.7], [-18, 229, -19.7], [-18, 230, -19.7], [-18, 231, -19.7], [-18, 232, -19.7], [-18, 233, -19.7], [-18, 234, -19.7], [-18, 235, -19.7], [-17, 226, -19.7], [-17, 227, -19.7], [-17, 228, -19.7], [-17, 229, -19.7], [-17, 230, -19.7], [-17, 231, -19.7], [-17, 232, -19.7], [-17, 233, -19.7], [-17, 234, -19.7], [-17, 235, -19.7], [-16, 226, -19.7], [-16, 227, -19.7], [-16, 228, -19.7], [-16, 229, -19.7], [-16, 230, -19.7], [-16, 231, -19.7], [-16, 232, -19.7], [-16, 233, -19.7], [-16, 234, -19.7], [-16, 235, -19.7], [-15, 226, -19.7], [-15, 227, -19.7], [-15, 228, -19.7]];

export const withStreet = (p) => dress(p, { from: 3544.0, to: 3784.0, seed: 9981 /* parked vehicles: src/traffic.js */, wide: 18, land, marks, tufts });
