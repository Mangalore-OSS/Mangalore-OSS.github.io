// State Highway 101, Ganeshpura, 0 to 289 m from the junction of Kaikamba at Ganeshpura: what a map file has no field for yet. Marks on the ground, vehicles that stood there. added.js puts it on top of place.json.
// Read from the aerial pictures and the Street View positions whose links stand in place.json. ESTIMATED, 1 to 2 m. s, t as in ../kuthethur/line.js. Words on boards are invented or say only what is sold.
import { dress, strip, lane, EARTH, GREEN } from '../kuthethur/line.js';
import { words } from '../../real-names/index.js';

// General words of the boards that may show a real name: it stands in its own file in src/real-names, and nowhere here.
const names = {
  kc1h1: { 'BANK': words('kc1h1.bank', { en: 'BANK' }) },
};
const marks = [
  ...strip(EARTH, 0.0, 80.0, -10.6, -4.5),
  ...strip(GREEN, 80.0, 120.0, -8.0, -4.5),
  ...strip(EARTH, 120.0, 140.0, -8.0, -4.5),
  ...strip(GREEN, 140.0, 160.0, -8.0, -4.5),
  ...strip(EARTH, 160.0, 280.0, -10.6, -4.5),
  ...strip(EARTH, 280.0, 289.0, -8.0, -4.5),
  ...strip(EARTH, 0.0, 100.0, 4.5, 8.0),
  ...strip(GREEN, 100.0, 160.0, 4.5, 8.0),
  ...strip(EARTH, 160.0, 180.0, 4.5, 8.0),
  ...strip(GREEN, 180.0, 200.0, 4.5, 8.0),
  ...strip(EARTH, 200.0, 220.0, 4.5, 8.0),
  ...strip(EARTH, 220.0, 240.0, 4.5, 10.6),
  ...strip(EARTH, 240.0, 289.0, 4.5, 8.0),
  ...lane(0.0, 144.5, 0, 4.6, { lanes: 1, o: 0.14 }), ...lane(0.0, 144.5, 0, -4.6, { lanes: 1, o: 0.14 }),
  ...lane(144.5, 289.0, 0, 4.6, { lanes: 1, o: 0.14 }), ...lane(144.5, 289.0, 0, -4.6, { lanes: 1, o: 0.14 }),
];
const vehicles = [
  ['bike', 58.6, -10.6, 70],
  ['hatch', 68.2, 10.6, 170, '#e8e8e6'],
  ['scooter', 38.4, 13.6, 70],
  ['scooter', 28.4, 13.6, 70],
  ['bike', 24.3, 13.5, 70],
  ['scooter', 18.2, 13.5, 70],
  ['bike', 14.2, 13.4, 70],
  ['bike', 34.6, 7.8, 180],
  ['scooter', 35.5, -7.8, 80],
  ['bike', 74.2, 7.8, 180],
  ['scooter', 209.7, -7.8, 180],
  ['scooter', 51.7, 7.8, 80],
  ['bike', 236.1, 7.8, 0],
  ['bike', 227.9, 7.8, 0],
];
const tufts = [
  [80.0, 120.0, -9.6, -5.2, 44],
  [140.0, 160.0, -9.6, -5.2, 22],
  [100.0, 160.0, 5.2, 9.6, 66],
  [180.0, 200.0, 5.2, 9.6, 22],
];
/** The land around the road: squares of 40 m, [column, row, height]. */
const land = [[-26, 329, 31.5], [-26, 330, 31.4], [-26, 331, 31.4], [-25, 328, 31.3], [-25, 329, 31.2], [-25, 330, 31.2], [-25, 331, 29.6], [-25, 332, 29.0], [-24, 320, 31.4], [-24, 321, 31.3], [-24, 322, 31.3], [-24, 323, 31.2], [-24, 327, 30.9], [-24, 328, 30.3], [-24, 329, 29.6], [-24, 330, 29.1], [-24, 331, 28.8], [-24, 332, 28.7], [-23, 322, 30.9], [-23, 323, 30.7], [-23, 324, 30.6], [-23, 325, 30.4], [-23, 326, 30.1], [-23, 327, 29.7], [-23, 328, 29.2], [-23, 329, 28.8], [-23, 330, 28.5], [-23, 331, 28.4], [-23, 332, 28.4], [-23, 333, 28.2], [-22, 323, 30.3], [-22, 324, 30.0], [-22, 325, 29.7], [-22, 326, 29.3], [-22, 327, 28.8], [-22, 328, 28.4], [-22, 329, 28.2], [-22, 330, 28.2], [-22, 331, 28.2], [-22, 332, 28.2], [-22, 333, 28.2], [-21, 324, 25.9], [-21, 325, 26.4], [-21, 326, 27.2], [-21, 327, 27.7], [-21, 328, 27.9], [-21, 329, 27.9], [-21, 330, 27.9], [-21, 331, 27.9], [-21, 332, 27.9], [-21, 333, 27.9], [-20, 324, 24.7], [-20, 325, 25.3], [-20, 326, 25.9], [-20, 327, 26.7], [-20, 328, 27.3], [-20, 329, 27.5], [-20, 330, 27.7], [-20, 331, 27.7], [-20, 332, 27.7], [-20, 333, 27.7], [-19, 326, 24.6], [-19, 327, 25.2], [-19, 328, 26.0], [-19, 329, 27.0], [-19, 330, 27.4], [-19, 331, 27.4], [-19, 332, 27.7], [-19, 333, 27.7], [-18, 327, 24.1], [-18, 328, 24.5], [-18, 329, 25.0], [-18, 330, 26.5], [-18, 331, 27.2]];

export const withStreet = (p) => dress(p, { from: 0.0, to: 289.0, seed: 11337 /* parked vehicles: src/traffic.js */, wide: 18, land, marks, vehicles, tufts, names });
