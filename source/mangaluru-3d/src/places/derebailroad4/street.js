// Bejai Kavoor Road, Uphill beyond Derebail, 1235 to 1575 m from the junction at Kuntikan: what a map file has no field for yet. Marks on the ground, vehicles that stood there. added.js puts it on top of place.json.
// Read from the aerial pictures and the Street View positions whose links stand in place.json. ESTIMATED, 1 to 2 m. s, t as in ../derebailroad/line.js. Words on boards are invented or say only what is sold.
import { dress, strip, lane, EARTH, GREEN } from '../derebailroad/line.js';
import { words } from '../../real-names/index.js';

// General words of the boards that may show a real name: it stands in its own file in src/real-names, and nowhere here.
const names = {
  db4h14: { 'PARTY GOODS': words('db4h14.party-goods', { en: 'PARTY GOODS' }) },
};
const marks = [
  ...strip(EARTH, 1235.0, 1275.0, -11.8, -8.3),
  ...strip(EARTH, 1275.0, 1355.0, -8.4, -4.9),
  ...strip(GREEN, 1355.0, 1555.0, -8.4, -4.9),
  ...strip(EARTH, 1555.0, 1574.8, -8.4, -4.9),
  ...strip(EARTH, 1235.0, 1255.0, 8.3, 11.8),
  ...strip(GREEN, 1255.0, 1275.0, 8.3, 11.8),
  ...strip(GREEN, 1275.0, 1295.0, 4.9, 8.4),
  ...strip(EARTH, 1295.0, 1355.0, 4.9, 8.4),
  ...strip(GREEN, 1355.0, 1375.0, 4.9, 8.4),
  ...strip(EARTH, 1375.0, 1395.0, 4.9, 8.4),
  ...strip(GREEN, 1395.0, 1515.0, 4.9, 8.4),
  ...strip(EARTH, 1515.0, 1535.0, 4.9, 8.4),
  ...strip(GREEN, 1535.0, 1574.8, 4.9, 8.4),
  ...lane(1235.0, 1253.2, 0.7, 5, { o: 0.35 }), ...lane(1235.0, 1253.2, -0.7, -5, { o: 0.35 }), ...strip(GREEN, 1235.0, 1253.2, -0.5, 0.5),
  ...lane(1404.9, 1574.8, 0, 5, { lanes: 1, o: 0.14 }), ...lane(1404.9, 1574.8, 0, -5, { lanes: 1, o: 0.14 }),
];
const vehicles = [
  ['bus', 1552.2, -6.7, 180],
  ['scooter', 1268.1, 11.6, 0],
  ['hatch', 1286.4, 8.2, 80, '#d9d9d4'],
  ['bike', 1553.5, -8.2, 180],
  ['bike', 1366.2, -8.2, 100],
  ['bike', 1277.7, -8.2, 100],
  ['bike', 1389.4, 8.2, 80],
  ['scooter', 1382.8, -8.2, 100],
  ['scooter', 1427.0, -8.2, 0],
  ['auto', 1489.7, -8.2, 180],
];
const tufts = [
  [1355.0, 1555.0, -10.0, -5.6, 220],
  [1255.0, 1275.0, 9.0, 13.4, 22],
  [1275.0, 1295.0, 5.6, 10.0, 22],
  [1355.0, 1375.0, 5.6, 10.0, 22],
  [1395.0, 1515.0, 5.6, 10.0, 132],
  [1535.0, 1574.8, 5.6, 10.0, 43],
  [1235.0, 1253.2, -0.5, 0.5, 14],
];
/** The land around the road: squares of 40 m, [column, row, height]. */
const land = [[9, 92, 7.1], [9, 93, 7.7], [10, 91, 6.6], [10, 92, 7.1], [10, 93, 8.2], [10, 94, 8.8], [10, 95, 9.3], [11, 91, 6.6], [11, 92, 7.7], [11, 93, 8.8], [11, 94, 9.0], [11, 95, 9.3], [12, 90, 5.6], [12, 91, 7.1], [12, 92, 8.2], [12, 93, 8.8], [12, 94, 9.3], [12, 95, 9.9], [13, 90, 5.9], [13, 91, 7.5], [13, 92, 8.8], [13, 93, 9.3], [13, 94, 9.9], [13, 95, 10.9], [14, 90, 6.2], [14, 91, 8.2], [14, 92, 9.3], [14, 93, 10.4], [14, 94, 11.3], [14, 95, 12.2], [15, 89, 4.1], [15, 90, 6.8], [15, 91, 9.5], [15, 92, 11.0], [15, 93, 11.9], [15, 94, 12.9], [15, 95, 15.7], [16, 89, 4.5], [16, 90, 10.1], [16, 91, 11.6], [16, 92, 12.6], [16, 93, 13.7], [16, 94, 15.6], [16, 95, 15.1], [17, 89, 4.7], [17, 90, 12.4], [17, 91, 13.4], [17, 92, 14.3], [17, 93, 15.2], [17, 94, 15.6], [17, 95, 14.9], [18, 88, 3.7], [18, 89, 13.2], [18, 90, 14.0], [18, 91, 14.5], [18, 92, 15.0], [18, 93, 15.8], [18, 94, 15.2], [18, 95, 14.3], [19, 88, 13.9], [19, 89, 14.3], [19, 90, 14.6], [19, 91, 14.9], [19, 92, 15.5], [19, 93, 15.5], [19, 94, 15.0], [19, 95, 13.6], [20, 88, 14.4], [20, 89, 14.6], [20, 90, 14.9], [20, 91, 15.3], [20, 92, 15.7], [20, 93, 15.3], [20, 94, 14.7], [21, 87, 14.4], [21, 88, 14.6], [21, 89, 14.9], [21, 90, 15.1], [21, 91, 15.7], [21, 92, 15.5], [22, 88, 14.9], [22, 89, 15.1], [22, 90, 15.5]];

export const withStreet = (p) => dress(p, { from: 1235.0, to: 1574.8, seed: 6648 /* parked vehicles: src/traffic.js */, wide: 24, land, marks, vehicles, tufts, names });
