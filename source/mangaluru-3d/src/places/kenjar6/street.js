// Bajpe Road, Kenjar, at the foot of the airport hill, 1623 to 1825 m from the bridges over the river: what a map file has no field for yet. Marks on the ground, vehicles that stood there. added.js puts it on top of place.json.
// Read from the aerial pictures and the Street View positions whose links stand in place.json. ESTIMATED, 1 to 2 m. s, t as in ../kenjar/line.js. Words on boards are invented or say only what is sold.
import { dress, strip, lane, EARTH, GREEN } from '../kenjar/line.js';
import { words } from '../../real-names/index.js';

// General words of the boards that may show a real name: it stands in its own file in src/real-names, and nowhere here.
const names = {
  kj6h1: { 'FAMILY RESTAURANT': words('kj6h1.family-restaurant', { en: 'FAMILY RESTAURANT' }) },
  kj6h4: { 'EATING HOUSE': words('kj6h4.eating-house', { en: 'EATING HOUSE' }) },
};
const marks = [
  ...strip(GREEN, 1623.0, 1663.0, -12.6, -9.1),
  ...strip(EARTH, 1663.0, 1683.0, -12.6, -9.1),
  ...strip(GREEN, 1683.0, 1763.0, -12.6, -9.1),
  ...strip(EARTH, 1763.0, 1825.0, -12.6, -9.1),
  ...strip(EARTH, 1623.0, 1683.0, 9.1, 12.6),
  ...strip(GREEN, 1683.0, 1723.0, 9.1, 12.6),
  ...strip(EARTH, 1723.0, 1743.0, 9.1, 12.6),
  ...strip(GREEN, 1743.0, 1783.0, 9.1, 12.6),
  ...strip(EARTH, 1783.0, 1803.0, 9.1, 12.6),
  ...strip(GREEN, 1803.0, 1823.0, 9.1, 12.6),
  ...lane(1639.9, 1721.1, 0.7, 9.2, { o: 0.35 }), ...lane(1639.9, 1721.1, -0.7, -9.2, { o: 0.35 }), ...strip(GREEN, 1639.9, 1721.1, -0.5, 0.5),
  ...lane(1758.5, 1821.0, 0.7, 9.2, { o: 0.35 }), ...lane(1758.5, 1821.0, -0.7, -9.2, { o: 0.35 }), ...strip(GREEN, 1758.5, 1821.0, -0.5, 0.5),
];
const vehicles = [
  ['bus', 1692.4, -12.9, 0],
  ['suv', 1709.3, -12.5, 70, '#8a3a34'],
  ['bike', 1715.0, -12.5, 70],
  ['bike', 1718.0, -12.5, 70],
  ['scooter', 1730.5, -12.6, 70],
  ['suv', 1736.2, -12.4, 70, '#b9bcc0'],
  ['bike', 1755.2, -12.1, 70],
  ['bike', 1757.7, -12.2, 70],
  ['bike', 1760.7, -12.2, 70],
  ['scooter', 1765.2, -12.2, 70],
  ['sedan', 1786.3, 11.7, 5, '#3a5a9a'],
  ['suv', 1794.6, 12.2, 5, '#4a4d52'],
  ['suv', 1801.6, 11.7, 5, '#3a5a9a'],
  ['hatch', 1779.3, 11.7, 5, '#e8e8e6'],
  ['suv', 1795.6, -12.0, 70, '#8a3a34'],
  ['suv', 1811.7, -12.0, 70, '#8a3a34'],
  ['scooter', 1734.4, -12.4, 80],
  ['bike', 1759.8, -12.4, 180],
  ['auto', 1743.8, -12.4, 80],
  ['bike', 1744.7, -12.4, 0],
  ['scooter', 1692.8, 12.4, 180],
];
const tufts = [
  [1623.0, 1663.0, -14.2, -9.8, 44],
  [1683.0, 1763.0, -14.2, -9.8, 88],
  [1683.0, 1723.0, 9.8, 14.2, 44],
  [1743.0, 1783.0, 9.8, 14.2, 44],
  [1803.0, 1823.0, 9.8, 14.2, 22],
  [1639.9, 1721.1, -0.5, 0.5, 64],
  [1758.5, 1821.0, -0.5, 0.5, 49],
];
/** The land around the road: squares of 40 m, [column, row, height]. */
const land = [[66, 219, 9.0], [67, 218, 8.9], [67, 219, 8.7], [68, 216, 9.1], [68, 217, 8.8], [68, 218, 8.7], [69, 215, 9.0], [69, 216, 8.7], [69, 217, 8.6], [69, 218, 8.4], [70, 214, 8.9], [70, 215, 8.6], [70, 216, 8.4], [70, 217, 8.2], [70, 218, 8.0], [71, 213, 8.7], [71, 214, 8.3], [71, 215, 8.0], [71, 216, 7.7], [71, 217, 7.6], [72, 211, 9.1], [72, 212, 7.5], [72, 213, 7.2], [72, 214, 7.0], [72, 215, 6.9], [72, 216, 6.7], [73, 210, 6.1], [73, 211, 6.1], [73, 212, 5.9], [73, 213, 5.7], [73, 214, 5.5], [73, 215, 5.2], [73, 216, 4.5], [74, 209, 5.3], [74, 210, 5.3], [74, 211, 5.0], [74, 212, 5.0], [74, 213, 4.6], [74, 214, 4.2], [74, 215, 3.6], [75, 209, 4.7], [75, 210, 4.6], [75, 211, 4.5], [75, 212, 4.2], [75, 213, 3.9], [75, 214, 3.5], [75, 215, 2.9], [76, 209, 4.2], [76, 210, 4.2], [76, 211, 4.0], [76, 212, 3.9], [76, 213, 3.5], [76, 214, 3.2], [76, 215, 2.8], [77, 210, 3.9], [77, 211, 3.8], [77, 212, 3.5], [77, 213, 3.2], [77, 214, 2.9], [77, 215, 2.5], [78, 211, 3.5], [78, 212, 3.2], [78, 213, 3.2], [78, 214, 2.9], [78, 215, 2.5], [79, 212, 3.2], [79, 213, 2.9], [79, 214, 2.9], [79, 215, 2.5], [80, 213, 2.9], [80, 214, 2.5], [80, 215, 2.5]];

export const withStreet = (p) => dress(p, { from: 1623.0, to: 1825.0, seed: 9522 /* parked vehicles: src/traffic.js */, wide: 24, land, marks, vehicles, tufts, names });
