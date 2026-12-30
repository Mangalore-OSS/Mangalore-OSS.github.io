// Kotekani Road, Kotekani, 290 to 579 m from Kulur Ferry Road at Urva Store: what a map file has no field for yet. Marks on the ground, vehicles that stood there. added.js puts it on top of place.json.
// Read from the aerial pictures and the Street View positions whose links stand in place.json. ESTIMATED, 1 to 2 m. s, t as in ../kotekaniroad/line.js. Words on boards are invented or say only what is sold.
import { dress, strip, lane, EARTH, GREEN } from '../kotekaniroad/line.js';

const marks = [
  ...strip(EARTH, 290.0, 370.0, -6.7, -3.2),
  ...strip(GREEN, 370.0, 390.0, -6.7, -3.2),
  ...strip(EARTH, 390.0, 410.0, -6.7, -3.2),
  ...strip(GREEN, 410.0, 430.0, -6.7, -3.2),
  ...strip(EARTH, 430.0, 450.0, -6.7, -3.2),
  ...strip(GREEN, 450.0, 510.0, -6.7, -3.2),
  ...strip(EARTH, 510.0, 570.0, -6.7, -3.2),
  ...strip(GREEN, 570.0, 579.5, -6.7, -3.2),
  ...strip(GREEN, 290.0, 350.0, 3.2, 6.7),
  ...strip(EARTH, 350.0, 370.0, 3.2, 6.7),
  ...strip(GREEN, 370.0, 579.5, 3.2, 6.7),
  ...lane(290.0, 434.7, 0, 3.3, { lanes: 1, o: 0.14 }), ...lane(290.0, 434.7, 0, -3.3, { lanes: 1, o: 0.14 }),
  ...lane(434.7, 579.5, 0, 3.3, { lanes: 1, o: 0.14 }), ...lane(434.7, 579.5, 0, -3.3, { lanes: 1, o: 0.14 }),
];
const vehicles = [
  ['ace', 336.8, -4.6, 180],
  ['ace', 330.7, 4.6, 0],
  ['hatch', 392.5, 6.7, 30, '#b9bcc0'],
  ['suv', 510.7, 5.4, 10, '#b9bcc0'],
  ['scooter', 303.8, -6.5, 0],
  ['scooter', 550.7, 6.5, 0],
  ['auto', 571.0, 6.5, 80],
];
const tufts = [
  [370.0, 390.0, -8.3, -3.9, 22],
  [410.0, 430.0, -8.3, -3.9, 22],
  [450.0, 510.0, -8.3, -3.9, 66],
  [570.0, 579.5, -8.3, -3.9, 10],
  [290.0, 350.0, 3.9, 8.3, 66],
  [370.0, 579.5, 3.9, 8.3, 230],
];
/** The land around the road: squares of 40 m, [column, row, height]. */
const land = [[-20, 66, 8.1], [-20, 67, 7.3], [-20, 68, 6.5], [-19, 64, 8.4], [-19, 65, 7.8], [-19, 66, 7.1], [-19, 67, 6.4], [-19, 68, 5.6], [-18, 63, 8.1], [-18, 64, 7.6], [-18, 65, 6.9], [-18, 66, 6.2], [-18, 67, 5.5], [-18, 68, 5.3], [-17, 61, 8.4], [-17, 62, 7.9], [-17, 63, 7.4], [-17, 64, 6.7], [-17, 65, 6.0], [-17, 66, 5.5], [-17, 67, 5.2], [-16, 60, 8.1], [-16, 61, 7.7], [-16, 62, 7.2], [-16, 63, 6.5], [-16, 64, 5.9], [-16, 65, 5.4], [-16, 66, 5.1], [-16, 67, 4.7], [-15, 59, 7.9], [-15, 60, 7.5], [-15, 61, 7.0], [-15, 62, 6.4], [-15, 63, 5.8], [-15, 64, 5.3], [-15, 65, 4.9], [-15, 66, 4.7], [-15, 67, 4.5]];

export const withStreet = (p) => dress(p, { from: 290.0, to: 579.5, seed: 5674 /* parked vehicles: src/traffic.js */, wide: 18, land, marks, vehicles, tufts });
