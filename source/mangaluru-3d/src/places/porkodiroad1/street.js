// Road from Jokatte to Porkodi, Jokatte, 0 to 359 m from the level crossing at Jokatte: what a map file has no field for yet. Marks on the ground, vehicles that stood there. added.js puts it on top of place.json.
// Read from the aerial pictures and the Street View positions whose links stand in place.json. ESTIMATED, 1 to 2 m. s, t as in ../porkodiroad/line.js. Words on boards are invented or say only what is sold.
import { dress, strip, lane, EARTH, GREEN } from '../porkodiroad/line.js';
import { words } from '../../real-names/index.js';

// General words of the boards that may show a real name: it stands in its own file in src/real-names, and nowhere here.
const names = {
  pk1h20: { 'CREDIT SOCIETY': words('pk1h20.credit-society', { en: 'CREDIT SOCIETY' }), 'FURNITURE': words('pk1h20.furniture', { en: 'FURNITURE' }) },
};
const marks = [
  ...strip(EARTH, 0.0, 80.0, -6.8, -3.3),
  ...strip(EARTH, 80.0, 100.0, -9.4, -3.3),
  ...strip(EARTH, 100.0, 260.0, -6.8, -3.3),
  ...strip(GREEN, 260.0, 280.0, -6.8, -3.3),
  ...strip(EARTH, 280.0, 320.0, -6.8, -3.3),
  ...strip(GREEN, 320.0, 340.0, -6.8, -3.3),
  ...strip(EARTH, 340.0, 359.0, -6.8, -3.3),
  ...strip(EARTH, 0.0, 60.0, 3.3, 6.8),
  ...strip(EARTH, 60.0, 80.0, 3.3, 9.4),
  ...strip(EARTH, 80.0, 240.0, 3.3, 6.8),
  ...strip(GREEN, 240.0, 260.0, 3.3, 6.8),
  ...strip(EARTH, 260.0, 280.0, 3.3, 6.8),
  ...strip(GREEN, 280.0, 300.0, 3.3, 6.8),
  ...strip(EARTH, 300.0, 359.0, 3.3, 6.8),
  ...lane(0.0, 179.5, 0, 3.4, { lanes: 1, o: 0.14 }), ...lane(0.0, 179.5, 0, -3.4, { lanes: 1, o: 0.14 }),
  ...lane(179.5, 359.0, 0, 3.4, { lanes: 1, o: 0.14 }), ...lane(179.5, 359.0, 0, -3.4, { lanes: 1, o: 0.14 }),
];
const vehicles = [
  ['auto', 127.5, 5.1, 60],
  ['bike', 338.6, -6.6, 80],
  ['auto', 273.4, -6.6, 180],
  ['bike', 251.5, -6.6, 180],
  ['auto', 27.3, 6.6, 180],
  ['bike', 270.5, 6.6, 0],
  ['scooter', 109.1, -6.6, 0],
];
const tufts = [
  [260.0, 280.0, -8.4, -4.0, 22],
  [320.0, 340.0, -8.4, -4.0, 22],
  [240.0, 260.0, 4.0, 8.4, 22],
  [280.0, 300.0, 4.0, 8.4, 22],
];
/** The land around the road: squares of 40 m, [column, row, height]. */
const land = [[-3, 237, -14.7], [-3, 238, -14.6], [-3, 239, -14.2], [-3, 240, -13.9], [-2, 236, -14.7], [-2, 237, -14.4], [-2, 238, -14.0], [-2, 239, -13.5], [-2, 240, -12.9], [-1, 235, -14.7], [-1, 236, -14.0], [-1, 237, -13.6], [-1, 238, -13.1], [-1, 239, -12.5], [-1, 240, -11.9], [0, 233, -15.0], [0, 234, -14.2], [0, 235, -13.7], [0, 236, -13.2], [0, 237, -12.7], [0, 238, -12.1], [0, 239, -11.6], [1, 233, -13.7], [1, 234, -13.3], [1, 235, -12.8], [1, 236, -12.4], [1, 237, -11.8], [1, 238, -11.3], [1, 239, -11.0], [2, 232, -13.4], [2, 233, -13.0], [2, 234, -12.6], [2, 235, -12.1], [2, 236, -11.5], [2, 237, -10.9], [2, 238, -10.5], [2, 239, -8.7], [3, 231, -13.1], [3, 232, -12.7], [3, 233, -12.3], [3, 234, -11.7], [3, 235, -10.8], [3, 236, -10.3], [3, 237, -10.0], [3, 238, -9.6], [3, 239, -8.8], [4, 232, -12.0], [4, 233, -10.5], [4, 234, -10.2], [4, 235, -10.0], [4, 236, -9.9], [4, 237, -9.7], [4, 238, -9.4], [4, 239, -8.8], [5, 232, -10.2], [5, 233, -10.0], [5, 234, -10.0], [5, 235, -9.8], [5, 236, -9.8], [5, 237, -9.6], [5, 238, -9.2], [5, 239, -8.8], [6, 233, -10.0], [6, 234, -9.8], [6, 235, -9.8], [6, 236, -9.6], [6, 237, -9.4], [6, 238, -9.2], [6, 239, -8.8], [6, 240, -8.5], [7, 233, -9.8], [7, 234, -9.8], [7, 235, -9.6], [7, 236, -9.5], [7, 237, -9.4], [7, 238, -9.2], [7, 239, -8.8], [7, 240, -8.6], [8, 234, -9.6], [8, 235, -9.6], [8, 236, -9.4], [8, 237, -9.4], [8, 238, -9.2], [8, 239, -8.8], [8, 240, -8.6], [9, 236, -9.4], [9, 237, -9.2], [9, 238, -9.1], [9, 239, -8.8], [9, 240, -8.6]];

export const withStreet = (p) => dress(p, { from: 0.0, to: 359.0, seed: 11937 /* parked vehicles: src/traffic.js */, wide: 18, land, marks, vehicles, tufts, names });
