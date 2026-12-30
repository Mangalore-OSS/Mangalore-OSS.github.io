// Bajpe Road, North of Kavoor junction, 0 to 360 m from Kavoor junction to the north: what a map file has no field for yet. Marks on the ground, vehicles that stood there. added.js puts it on top of place.json.
// Read from the aerial pictures and the Street View positions whose links stand in place.json. ESTIMATED, 1 to 2 m. s, t as in ../bajpenorth/line.js. Words on boards are invented or say only what is sold.
import { dress, strip, lane, EARTH, GREEN } from '../bajpenorth/line.js';
import { words } from '../../real-names/index.js';

// General words of the boards that may show a real name: it stands in its own file in src/real-names, and nowhere here.
const names = {
  bn1h1: { 'BEAUTY STUDIO': words('bn1h1.beauty-studio', { en: 'BEAUTY STUDIO' }) },
  bn1h3: { 'HOTEL': words('bn1h3.hotel', { en: 'HOTEL' }) },
  bn1h8: { 'CAR WASH': words('bn1h8.car-wash', { en: 'CAR WASH' }) },
};
const marks = [
  ...strip(EARTH, 0.0, 20.0, -11.8, -8.3),
  ...strip(EARTH, 20.0, 40.0, -14.4, -8.3),
  ...strip(EARTH, 40.0, 80.0, -11.8, -8.3),
  ...strip(GREEN, 80.0, 100.0, -11.8, -8.3),
  ...strip(EARTH, 100.0, 200.0, -11.8, -8.3),
  ...strip(GREEN, 200.0, 260.0, -11.8, -8.3),
  ...strip(EARTH, 260.0, 280.0, -11.8, -8.3),
  ...strip(GREEN, 280.0, 300.0, -11.8, -8.3),
  ...strip(EARTH, 300.0, 340.0, -14.4, -8.3),
  ...strip(GREEN, 340.0, 360.0, -11.8, -8.3),
  ...strip(EARTH, 0.0, 40.0, 8.3, 11.8),
  ...strip(GREEN, 40.0, 100.0, 8.3, 11.8),
  ...strip(EARTH, 100.0, 180.0, 8.3, 11.8),
  ...strip(GREEN, 180.0, 200.0, 8.3, 11.8),
  ...strip(EARTH, 200.0, 220.0, 8.3, 11.8),
  ...strip(GREEN, 220.0, 320.0, 8.3, 11.8),
  ...strip(EARTH, 320.0, 340.0, 8.3, 11.8),
  ...strip(GREEN, 340.0, 360.0, 8.3, 11.8),
  ...lane(45.4, 180.0, 0.7, 8.4, { o: 0.35 }), ...lane(45.4, 180.0, -0.7, -8.4, { o: 0.35 }), ...strip(GREEN, 45.4, 180.0, -0.5, 0.5),
  ...lane(180.0, 224.8, 0.7, 8.4, { o: 0.35 }), ...lane(180.0, 224.8, -0.7, -8.4, { o: 0.35 }), ...strip(GREEN, 180.0, 224.8, -0.5, 0.5),
  ...lane(249.5, 360.0, 0.7, 8.4, { o: 0.35 }), ...lane(249.5, 360.0, -0.7, -8.4, { o: 0.35 }), ...strip(GREEN, 249.5, 360.0, -0.5, 0.5),
];
const vehicles = [
  ['bus', 95.0, -13.3, 0],
  ['ace', 132.7, -12.3, 0],
  ['auto', 143.3, -12.1, 0],
  ['auto', 124.8, 11.2, 175],
  ['suv', 155.8, 11.2, 60, '#4a4d52'],
  ['suv', 161.7, 11.5, 60, '#4a4d52'],
  ['truck', 254.3, -11.9, 0, '#4a4d52'],
  ['bus', 279.8, -10.1, 0],
  ['hatch', 343.7, -13.0, 60, '#8a3a34'],
  ['auto', 126.4, 11.6, 180],
  ['bike', 259.8, -11.6, 180],
  ['auto', 277.6, -11.6, 180],
  ['bike', 300.3, 11.6, 0],
  ['scooter', 197.7, -11.6, 0],
  ['auto', 126.3, -11.6, 80],
  ['scooter', 317.3, 11.6, 100],
  ['bike', 97.8, 11.6, 80],
  ['scooter', 129.4, 11.6, 80],
];
const tufts = [
  [80.0, 100.0, -13.4, -9.0, 22],
  [200.0, 260.0, -13.4, -9.0, 66],
  [280.0, 300.0, -13.4, -9.0, 22],
  [340.0, 360.0, -13.4, -9.0, 22],
  [40.0, 100.0, 9.0, 13.4, 66],
  [180.0, 200.0, 9.0, 13.4, 22],
  [220.0, 320.0, 9.0, 13.4, 110],
  [340.0, 360.0, 9.0, 13.4, 22],
  [45.4, 180.0, -0.5, 0.5, 107],
  [180.0, 224.8, -0.5, 0.5, 35],
  [249.5, 360.0, -0.5, 0.5, 88],
];
/** The land around the road: squares of 40 m, [column, row, height]. */
const land = [[28, 144, 30.8], [28, 145, 30.7], [29, 143, 30.9], [29, 144, 30.7], [29, 145, 30.5], [29, 146, 30.3], [30, 141, 31.8], [30, 142, 31.2], [30, 143, 30.9], [30, 144, 30.7], [30, 145, 30.5], [30, 146, 30.3], [30, 147, 30.0], [31, 140, 32.6], [31, 141, 31.9], [31, 142, 31.2], [31, 143, 30.7], [31, 144, 30.5], [31, 145, 30.3], [31, 146, 30.0], [31, 147, 29.8], [32, 140, 32.8], [32, 141, 32.0], [32, 142, 31.1], [32, 143, 30.6], [32, 144, 30.3], [32, 145, 30.0], [32, 146, 29.8], [32, 147, 29.6], [33, 140, 33.2], [33, 141, 32.0], [33, 142, 30.9], [33, 143, 30.3], [33, 144, 29.8], [33, 145, 29.6], [33, 146, 29.3], [34, 141, 32.2], [34, 142, 30.4], [34, 143, 29.7], [34, 144, 29.3], [34, 145, 28.9], [34, 146, 26.9], [35, 141, 33.0], [35, 142, 29.0], [35, 143, 28.5], [35, 144, 27.7], [35, 145, 26.7], [35, 146, 26.2], [36, 140, 36.9], [36, 141, 28.4], [36, 142, 28.0], [36, 143, 27.5], [36, 144, 26.5], [36, 145, 25.9], [36, 146, 25.5], [37, 140, 38.2], [37, 141, 27.9], [37, 142, 27.4], [37, 143, 25.8], [38, 141, 27.3]];

export const withStreet = (p) => dress(p, { from: 0.0, to: 360.0, seed: 8937 /* parked vehicles: src/traffic.js */, wide: 24, land, marks, vehicles, tufts, names });
