// Bajpe Road, North of Kenjar, 1825 to 2008 m from the bridges over the river: what a map file has no field for yet. Marks on the ground, vehicles that stood there. added.js puts it on top of place.json.
// Read from the aerial pictures and the Street View positions whose links stand in place.json. ESTIMATED, 1 to 2 m. s, t as in ../kenjar/line.js. Words on boards are invented or say only what is sold.
import { dress, strip, lane, EARTH, GREEN } from '../kenjar/line.js';
import { words } from '../../real-names/index.js';

// General words of the boards that may show a real name: it stands in its own file in src/real-names, and nowhere here.
const names = {
  kj7h1: { 'CAFE': words('kj7h1.cafe', { en: 'CAFE' }) },
};
const marks = [
  ...strip(GREEN, 1825.0, 2005.0, -8.6, -5.1),
  ...strip(EARTH, 1825.0, 1845.0, 5.1, 8.6),
  ...strip(GREEN, 1845.0, 1865.0, 5.1, 8.6),
  ...strip(EARTH, 1865.0, 1925.0, 5.1, 8.6),
  ...strip(GREEN, 1925.0, 1965.0, 5.1, 8.6),
  ...strip(EARTH, 1965.0, 1985.0, 5.1, 8.6),
  ...strip(GREEN, 1985.0, 2005.0, 5.1, 8.6),
  ...lane(1825.0, 2008.1, 0, 5.2, { lanes: 1, o: 0.14 }), ...lane(1825.0, 2008.1, 0, -5.2, { lanes: 1, o: 0.14 }),
];
const vehicles = [
  ['ape', 1830.4, -6.9, 0],
  ['hatch', 1879.7, -6.9, 0, '#e8e8e6'],
];
const tufts = [
  [1825.0, 2005.0, -10.2, -5.8, 198],
  [1845.0, 1865.0, 5.8, 10.2, 22],
  [1925.0, 1965.0, 5.8, 10.2, 44],
  [1985.0, 2005.0, 5.8, 10.2, 22],
];
/** The land around the road: squares of 40 m, [column, row, height]. */
const land = [[71, 218, 1.6], [71, 219, 1.6], [72, 217, 1.1], [72, 218, 1.5], [72, 219, 1.6], [73, 217, 1.2], [73, 218, 1.3], [73, 219, 1.6], [73, 220, 1.6], [74, 216, 2.1], [74, 217, 1.3], [74, 218, 1.2], [74, 219, 1.6], [74, 220, 1.6], [75, 216, 2.1], [75, 217, 1.4], [75, 218, 1.1], [75, 219, 1.4], [75, 220, 1.6], [76, 216, 2.2], [76, 217, 1.5], [76, 218, 1.1], [76, 219, 1.3], [76, 220, 1.6], [76, 221, 1.6], [77, 216, 2.2], [77, 217, 1.5], [77, 218, 1.1], [77, 219, 1.3], [77, 220, 1.5], [77, 221, 1.6], [78, 216, 2.2], [78, 217, 1.5], [78, 218, 1.2], [78, 219, 1.2], [78, 220, 1.4], [78, 221, 1.6], [79, 216, 2.2], [79, 217, 1.5], [79, 218, 1.3], [79, 219, 1.2], [79, 220, 1.4], [79, 221, 1.6], [79, 222, 1.6], [80, 216, 2.2], [80, 217, 1.5], [80, 218, 1.3], [80, 219, 1.1], [80, 220, 1.3]];

export const withStreet = (p) => dress(p, { from: 1825.0, to: 2008.1, seed: 9559 /* parked vehicles: src/traffic.js */, wide: 24, land, marks, vehicles, tufts, names });
