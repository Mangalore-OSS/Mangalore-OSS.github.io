// Malemar Road, Malemar to Derebail, 800 to 1175 m from NH 66 at Kottara Chowki: what a map file has no field for yet. Marks on the ground, vehicles that stood there. added.js puts it on top of place.json.
// Read from the aerial pictures and the Street View positions whose links stand in place.json. ESTIMATED, 1 to 2 m. s, t as in ../malemarroad/line.js. Words on boards are invented or say only what is sold.
import { dress, strip, lane, EARTH, GREEN } from '../malemarroad/line.js';
import { words } from '../../real-names/index.js';

// General words of the boards that may show a real name: it stands in its own file in src/real-names, and nowhere here.
const names = {
  mm3h11: { 'JUICE': words('mm3h11.juice', { en: 'JUICE' }) },
};
const marks = [
  ...strip(EARTH, 800.0, 880.0, -7.0, -3.5),
  ...strip(GREEN, 880.0, 940.0, -7.0, -3.5),
  ...strip(EARTH, 940.0, 980.0, -7.0, -3.5),
  ...strip(GREEN, 980.0, 1040.0, -7.8, -4.3),
  ...strip(EARTH, 1040.0, 1100.0, -7.8, -4.3),
  ...strip(GREEN, 1100.0, 1120.0, -7.8, -4.3),
  ...strip(EARTH, 1120.0, 1175.1, -7.8, -4.3),
  ...strip(GREEN, 800.0, 920.0, 3.5, 7.0),
  ...strip(EARTH, 920.0, 940.0, 3.5, 7.0),
  ...strip(GREEN, 940.0, 980.0, 3.5, 7.0),
  ...strip(GREEN, 980.0, 1040.0, 4.3, 7.8),
  ...strip(EARTH, 1040.0, 1060.0, 4.3, 7.8),
  ...strip(GREEN, 1060.0, 1080.0, 4.3, 7.8),
  ...strip(EARTH, 1080.0, 1120.0, 4.3, 7.8),
  ...strip(GREEN, 1120.0, 1140.0, 4.3, 7.8),
  ...strip(EARTH, 1140.0, 1175.1, 4.3, 7.8),
  ...lane(800.0, 987.5, 0, 3.6, { lanes: 1, o: 0.14 }), ...lane(800.0, 987.5, 0, -3.6, { lanes: 1, o: 0.14 }),
  ...lane(987.5, 1175.1, 0, 4.4, { lanes: 1, o: 0.14 }), ...lane(987.5, 1175.1, 0, -4.4, { lanes: 1, o: 0.14 }),
];
const vehicles = [
  ['scooter', 1051.1, -5.9, 170],
  ['ace', 1151.1, 5.7, 180],
  ['scooter', 861.6, -6.8, 100],
  ['bike', 929.0, -6.8, 100],
  ['scooter', 942.6, 6.8, 100],
  ['scooter', 952.6, -6.8, 180],
  ['bike', 957.2, 6.8, 0],
  ['auto', 948.8, -6.8, 100],
  ['auto', 853.2, -6.8, 180],
  ['scooter', 878.6, -6.8, 0],
  ['bike', 1031.4, -7.6, 80],
];
const tufts = [
  [880.0, 940.0, -8.6, -4.2, 66],
  [980.0, 1040.0, -9.4, -5.0, 66],
  [1100.0, 1120.0, -9.4, -5.0, 22],
  [800.0, 920.0, 4.2, 8.6, 132],
  [940.0, 980.0, 4.2, 8.6, 44],
  [980.0, 1040.0, 5.0, 9.4, 66],
  [1060.0, 1080.0, 5.0, 9.4, 22],
  [1120.0, 1140.0, 5.0, 9.4, 22],
];
/** The land around the road: squares of 40 m, [column, row, height]. */
const land = [[-4, 79, -12.1], [-4, 80, -12.1], [-4, 81, -12.1], [-4, 82, -12.1], [-3, 80, -12.1], [-3, 81, -12.1], [-3, 82, -12.1], [-3, 83, -12.1], [-3, 84, -12.1], [-3, 85, -12.1], [-2, 80, -13.0], [-2, 81, -12.9], [-2, 82, -12.7], [-2, 83, -12.1], [-2, 84, -12.1], [-2, 85, -12.1], [-2, 86, -12.1], [-1, 81, -13.1], [-1, 82, -13.0], [-1, 83, -12.9], [-1, 84, -12.7], [-1, 85, -12.4], [-1, 86, -12.3], [-1, 87, -12.2], [-1, 88, -12.2], [0, 81, -13.2], [0, 82, -13.2], [0, 83, -13.2], [0, 84, -13.2], [0, 85, -13.1], [0, 86, -12.7], [0, 87, -12.5], [0, 88, -12.4], [0, 89, -12.3], [0, 90, -12.3], [1, 82, -13.4], [1, 83, -13.4], [1, 84, -13.4], [1, 85, -13.5], [1, 86, -13.5], [1, 87, -13.5], [1, 88, -13.5], [1, 89, -13.5], [1, 90, -12.4], [2, 82, -13.4], [2, 83, -13.4], [2, 84, -13.4], [2, 85, -13.4], [2, 86, -13.4], [2, 87, -13.4], [2, 88, -13.4], [2, 89, -13.4], [2, 90, -13.5], [3, 83, -13.2], [3, 84, -13.2], [3, 85, -13.3], [3, 86, -13.3], [3, 87, -13.3], [3, 88, -13.3], [3, 89, -13.3], [3, 90, -13.3], [4, 83, -12.8], [4, 84, -12.8], [4, 85, -12.9], [4, 86, -12.9], [4, 87, -13.0], [4, 88, -13.0], [4, 89, -13.1], [4, 90, -13.1], [5, 83, -12.6], [5, 84, -12.6], [5, 85, -12.6], [5, 86, -12.6], [5, 87, -12.7]];

export const withStreet = (p) => dress(p, { from: 800.0, to: 1175.1, seed: 6311 /* parked vehicles: src/traffic.js */, wide: 18, land, marks, vehicles, tufts, names });
