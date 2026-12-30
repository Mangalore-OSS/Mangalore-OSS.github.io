// Airport Road, Up to the circle at Bondel, 760 to 1107 m from Kavoor junction: what a map file has no field for yet. Marks on the ground, vehicles that stood there. added.js puts it on top of place.json.
// Read from the aerial pictures and the Street View positions whose links stand in place.json. ESTIMATED, 1 to 2 m. s, t as in ../kavoorbondel/line.js. Words on boards are invented or say only what is sold.
import { dress, strip, lane, EARTH, GREEN } from '../kavoorbondel/line.js';
import { words } from '../../real-names/index.js';

// General words of the boards that may show a real name: it stands in its own file in src/real-names, and nowhere here.
const names = {
  bw3h8: { 'ICE CREAM': words('bw3h8.ice-cream', { en: 'ICE CREAM' }), 'RESTAURANT': words('bw3h8.restaurant', { en: 'RESTAURANT' }) },
};
const marks = [
  ...strip(GREEN, 760.0, 820.0, -11.8, -8.3),
  ...strip(EARTH, 820.0, 860.0, -11.8, -8.3),
  ...strip(GREEN, 860.0, 980.0, -11.8, -8.3),
  ...strip(EARTH, 980.0, 1000.0, -11.8, -8.3),
  ...strip(GREEN, 1000.0, 1020.0, -11.8, -8.3),
  ...strip(EARTH, 1020.0, 1080.0, -11.8, -8.3),
  ...strip(GREEN, 1080.0, 1100.0, -11.8, -8.3),
  ...strip(GREEN, 760.0, 780.0, 8.3, 11.8),
  ...strip(EARTH, 780.0, 800.0, 8.3, 11.8),
  ...strip(GREEN, 800.0, 820.0, 8.3, 11.8),
  ...strip(EARTH, 820.0, 840.0, 8.3, 11.8),
  ...strip(GREEN, 840.0, 1000.0, 8.3, 11.8),
  ...strip(EARTH, 1000.0, 1040.0, 8.3, 11.8),
  ...strip(GREEN, 1040.0, 1100.0, 8.3, 11.8),
  ...lane(765.8, 933.4, 0.7, 8.4, { o: 0.35 }), ...lane(765.8, 933.4, -0.7, -8.4, { o: 0.35 }), ...strip(GREEN, 765.8, 933.4, -0.5, 0.5),
  ...lane(933.4, 1081.8, 0.7, 8.4, { o: 0.35 }), ...lane(933.4, 1081.8, -0.7, -8.4, { o: 0.35 }), ...strip(GREEN, 933.4, 1081.8, -0.5, 0.5),
];
const vehicles = [
  ['suv', 851.7, -11.0, 175, '#3a5a9a'],
  ['auto', 839.7, -10.1, 175],
  ['auto', 993.7, -11.4, 0],
  ['sedan', 985.7, -11.5, 0, '#4a4d52'],
  ['auto', 999.6, -11.4, 0],
  ['sedan', 1005.6, 11.6, 0, '#3a5a9a'],
  ['hatch', 997.6, 11.6, 0, '#4a4d52'],
  ['scooter', 1036.6, 11.6, 80],
  ['bike', 909.6, -11.6, 0],
  ['scooter', 922.5, -11.6, 100],
  ['auto', 1005.6, 11.6, 0],
  ['scooter', 869.7, -11.6, 0],
  ['scooter', 992.6, 11.6, 100],
  ['bike', 856.4, -11.6, 100],
  ['auto', 869.7, -11.6, 180],
];
const tufts = [
  [760.0, 820.0, -13.4, -9.0, 66],
  [860.0, 980.0, -13.4, -9.0, 132],
  [1000.0, 1020.0, -13.4, -9.0, 22],
  [1080.0, 1100.0, -13.4, -9.0, 22],
  [760.0, 780.0, 9.0, 13.4, 22],
  [800.0, 820.0, 9.0, 13.4, 22],
  [840.0, 1000.0, 9.0, 13.4, 176],
  [1040.0, 1100.0, 9.0, 13.4, 66],
  [765.8, 933.4, -0.5, 0.5, 134],
  [933.4, 1081.8, -0.5, 0.5, 118],
];
/** The land around the road: squares of 40 m, [column, row, height]. */
const land = [[54, 127, 51.4], [54, 128, 51.3], [54, 129, 51.3], [54, 130, 51.2], [54, 131, 51.2], [54, 132, 51.1], [55, 126, 52.0], [55, 127, 52.0], [55, 128, 51.9], [55, 129, 51.8], [55, 130, 51.7], [55, 131, 51.6], [55, 132, 51.5], [55, 133, 51.4], [55, 134, 51.3], [55, 135, 51.3], [56, 126, 52.8], [56, 127, 52.7], [56, 128, 52.5], [56, 129, 52.4], [56, 130, 52.3], [56, 131, 52.2], [56, 132, 52.1], [56, 133, 52.0], [56, 134, 51.9], [56, 135, 51.8], [57, 127, 53.6], [57, 128, 53.5], [57, 129, 53.3], [57, 130, 53.2], [57, 131, 53.0], [57, 132, 52.9], [57, 133, 52.8], [57, 134, 52.6], [58, 128, 54.4], [58, 129, 54.2], [58, 130, 54.1], [58, 131, 54.0], [58, 132, 53.8], [58, 133, 53.7], [59, 129, 55.2], [59, 130, 55.0], [59, 131, 54.9], [59, 132, 54.7], [59, 133, 54.6], [60, 130, 55.5], [60, 131, 55.5], [64, 133, 55.3], [65, 133, 55.3], [65, 134, 55.3], [66, 133, 55.3], [66, 134, 55.3], [66, 135, 55.2], [67, 134, 55.3], [67, 135, 55.3], [67, 136, 55.2], [68, 134, 55.3]];

export const withStreet = (p) => dress(p, { from: 760.0, to: 1106.9, seed: 8811 /* parked vehicles: src/traffic.js */, wide: 24, land, marks, vehicles, tufts, names });
