// Road from Jokatte to Porkodi, Through Jokatte, 359 to 718 m from the level crossing at Jokatte: what a map file has no field for yet. Marks on the ground, vehicles that stood there. added.js puts it on top of place.json.
// Read from the aerial pictures and the Street View positions whose links stand in place.json. ESTIMATED, 1 to 2 m. s, t as in ../porkodiroad/line.js. Words on boards are invented or say only what is sold.
import { dress, strip, lane, EARTH, GREEN } from '../porkodiroad/line.js';
import { words } from '../../real-names/index.js';

// General words of the boards that may show a real name: it stands in its own file in src/real-names, and nowhere here.
const names = {
  pk2h27: { 'ATM': words('pk2h27.atm', { en: 'ATM' }), 'BANK': words('pk2h27.bank', { en: 'BANK' }) },
};
const marks = [
  ...strip(EARTH, 359.0, 379.0, -9.4, -3.3),
  ...strip(EARTH, 379.0, 579.0, -6.8, -3.3),
  ...strip(GREEN, 579.0, 619.0, -6.8, -3.3),
  ...strip(EARTH, 619.0, 718.0, -6.8, -3.3),
  ...strip(GREEN, 359.0, 379.0, 3.3, 6.8),
  ...strip(EARTH, 379.0, 419.0, 3.3, 6.8),
  ...strip(GREEN, 419.0, 479.0, 3.3, 6.8),
  ...strip(EARTH, 479.0, 699.0, 3.3, 6.8),
  ...strip(GREEN, 699.0, 718.0, 3.3, 6.8),
  ...lane(359.0, 538.5, 0, 3.4, { lanes: 1, o: 0.14 }), ...lane(359.0, 538.5, 0, -3.4, { lanes: 1, o: 0.14 }),
  ...lane(538.5, 718.0, 0, 3.4, { lanes: 1, o: 0.14 }), ...lane(538.5, 718.0, 0, -3.4, { lanes: 1, o: 0.14 }),
];
const vehicles = [
  ['hatch', 365.3, -5.0, 0, '#b9bcc0'],
  ['auto', 407.2, 5.0, 0],
  ['bike', 585.7, 6.6, 100],
  ['auto', 670.1, 6.6, 100],
  ['scooter', 495.0, 6.6, 100],
  ['bike', 509.6, 6.6, 100],
];
const tufts = [
  [579.0, 619.0, -8.4, -4.0, 44],
  [359.0, 379.0, 4.0, 8.4, 22],
  [419.0, 479.0, 4.0, 8.4, 66],
  [699.0, 718.0, 4.0, 8.4, 20],
];
/** The land around the road: squares of 40 m, [column, row, height]. */
const land = [[-2, 241, -8.2], [-1, 241, -8.2], [-1, 242, -8.1], [-1, 243, -8.0], [0, 240, -8.4], [0, 241, -8.2], [0, 242, -8.1], [0, 243, -8.0], [0, 244, -7.9], [0, 245, -7.4], [1, 240, -8.4], [1, 241, -8.2], [1, 242, -8.1], [1, 243, -7.9], [1, 244, -7.7], [1, 245, -7.4], [1, 246, -7.3], [1, 247, -7.4], [1, 248, -7.5], [1, 249, -7.5], [2, 240, -8.5], [2, 241, -8.2], [2, 242, -8.0], [2, 243, -7.9], [2, 244, -7.6], [2, 245, -7.4], [2, 246, -7.4], [2, 247, -7.4], [2, 248, -7.5], [3, 240, -8.5], [3, 241, -8.2], [3, 242, -8.0], [3, 243, -7.8], [3, 244, -7.5], [3, 245, -7.3], [3, 246, -7.4], [3, 247, -7.4], [3, 248, -7.5], [4, 240, -8.5], [4, 241, -8.3], [4, 242, -7.9], [4, 243, -7.7], [4, 244, -7.5], [4, 245, -7.3], [4, 246, -7.4], [4, 247, -7.4], [4, 248, -7.5], [5, 240, -8.5], [5, 241, -8.3], [5, 242, -7.8], [5, 243, -7.6], [5, 244, -7.5], [5, 245, -7.3], [5, 246, -7.4], [5, 247, -7.4], [5, 248, -7.5], [6, 241, -8.3], [6, 242, -7.7], [6, 243, -7.6], [6, 244, -7.4], [6, 245, -7.3], [6, 246, -7.4], [6, 247, -7.4], [6, 248, -7.5], [7, 241, -8.3], [7, 242, -7.7], [7, 243, -7.6], [7, 244, -7.3], [7, 245, -7.3], [7, 246, -7.4], [7, 247, -7.4], [7, 248, -7.5], [8, 241, -7.8], [8, 242, -7.6], [8, 243, -7.5], [8, 244, -7.3], [8, 245, -7.4], [8, 246, -7.4], [8, 247, -7.4], [9, 241, -7.7], [9, 242, -7.6], [9, 243, -7.5], [9, 244, -7.3], [9, 245, -7.4], [9, 246, -7.4], [10, 243, -7.5], [10, 244, -7.3], [10, 245, -7.4]];

export const withStreet = (p) => dress(p, { from: 359.0, to: 718.0, seed: 11974 /* parked vehicles: src/traffic.js */, wide: 18, land, marks, vehicles, tufts, names });
