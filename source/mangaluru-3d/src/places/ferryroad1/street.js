// Kulur Ferry Road, South of Kottara Chowki, 0 to 440 m from the junction at Kottara Chowki: what a map file has no field for yet. Marks on the ground, vehicles that stood there. added.js puts it on top of place.json.
// Read from the aerial pictures and the Street View positions whose links stand in place.json. ESTIMATED, 1 to 2 m. s, t as in ../ferryroad/line.js. Words on boards are invented or say only what is sold.
import { dress, strip, lane, EARTH, GREEN } from '../ferryroad/line.js';
import { words } from '../../real-names/index.js';

// General words of the boards that may show a real name: it stands in its own file in src/real-names, and nowhere here.
const names = {
  kf1h23: { 'ACCESSORIES': words('kf1h23.accessories', { en: 'ACCESSORIES' }), 'SPORTS': words('kf1h23.sports', { en: 'SPORTS' }) },
  kf1h50: { 'BICYCLES': words('kf1h50.bicycles', { en: 'BICYCLES' }), 'SALON': words('kf1h50.salon', { en: 'SALON' }), 'LIGHTS': words('kf1h50.lights', { en: 'LIGHTS' }) },
  kf1h51: { 'FURNISHINGS': words('kf1h51.furnishings', { en: 'FURNISHINGS' }), 'BEAUTY SALON': words('kf1h51.beauty-salon', { en: 'BEAUTY SALON' }), 'RIDING GEAR': words('kf1h51.riding-gear', { en: 'RIDING GEAR' }) },
  kf1h7: { 'FURNITURE': words('kf1h7.furniture', { en: 'FURNITURE' }) },
  kf1h12: { 'BANK': words('kf1h12.bank', { en: 'BANK' }) },
  kf1h19: { 'BAR': words('kf1h19.bar', { en: 'BAR' }), 'WINE': words('kf1h19.wine', { en: 'WINE' }), 'HAIRDRESSER': words('kf1h19.hairdresser', { en: 'HAIRDRESSER' }) },
  kf1h20: { 'OPTICIAN': words('kf1h20.optician', { en: 'OPTICIAN' }), 'HOTEL': words('kf1h20.hotel', { en: 'HOTEL' }), 'SWEETS': words('kf1h20.sweets', { en: 'SWEETS' }) },
};
const signs = {
  kf1h3: [{ x: 14.5, y: 11.9, w: 9, h: 0.85, t: words('kf1h3.hotel', { en: 'HOTEL' }).en, bg: '#8d9096', fg: '#3a2a26' }],
};
const marks = [
  ...strip(GREEN, 0.0, 40.0, -8.6, -5.1),
  ...strip(GREEN, 40.0, 120.0, -11.2, -7.7),
  ...strip(EARTH, 120.0, 160.0, -11.2, -7.7),
  ...strip(GREEN, 160.0, 220.0, -11.2, -7.7),
  ...strip(EARTH, 220.0, 260.0, -11.2, -7.7),
  ...strip(GREEN, 260.0, 300.0, -11.2, -7.7),
  ...strip(EARTH, 300.0, 340.0, -11.2, -7.7),
  ...strip(GREEN, 340.0, 440.0, -11.2, -7.7),
  ...strip(EARTH, 0.0, 40.0, 5.1, 8.6),
  ...strip(EARTH, 40.0, 200.0, 7.7, 11.2),
  ...strip(EARTH, 200.0, 220.0, 7.7, 13.8),
  ...strip(EARTH, 220.0, 260.0, 7.7, 11.2),
  ...strip(GREEN, 260.0, 280.0, 7.7, 11.2),
  ...strip(EARTH, 280.0, 300.0, 7.7, 13.8),
  ...strip(EARTH, 300.0, 420.0, 7.7, 11.2),
  ...strip(GREEN, 420.0, 440.0, 7.7, 11.2),
  ...lane(0.0, 34.0, 0, 5.2, { lanes: 1, o: 0.14 }), ...lane(0.0, 34.0, 0, -5.2, { lanes: 1, o: 0.14 }),
  ...lane(48.0, 237.0, 0.7, 7.8, { o: 0.35 }), ...lane(48.0, 237.0, -0.7, -7.8, { o: 0.35 }), ...strip(GREEN, 48.0, 237.0, -0.5, 0.5),
  ...lane(237.0, 404.0, 0.7, 7.8, { o: 0.35 }), ...lane(237.0, 404.0, -0.7, -7.8, { o: 0.35 }), ...strip(GREEN, 237.0, 404.0, -0.5, 0.5),
  ...lane(424.0, 440.0, 0.7, 7.8, { o: 0.35 }), ...lane(424.0, 440.0, -0.7, -7.8, { o: 0.35 }), ...strip(GREEN, 424.0, 440.0, -0.5, 0.5),
];
const vehicles = [
  ['hatch', 126.2, -11.0, 180, '#4a4d52'],
  ['bike', 324.9, 11.0, 180],
  ['hatch', 186.2, 11.0, 80, '#3a5a9a'],
  ['hatch', 366.7, 11.0, 100, '#8a3a34'],
  ['scooter', 125.5, 11.0, 0],
  ['bike', 152.0, -11.0, 180],
  ['bike', 166.3, -11.0, 100],
  ['bike', 270.0, 11.0, 0],
  ['auto', 228.5, 11.0, 0],
  ['scooter', 245.9, 11.0, 100],
  ['bike', 204.5, 11.0, 80],
  ['scooter', 302.7, 11.0, 180],
  ['bike', 269.6, 11.0, 0],
  ['scooter', 246.7, 11.0, 80],
];
const tufts = [
  [0.0, 40.0, -10.2, -5.8, 44],
  [40.0, 120.0, -12.8, -8.4, 88],
  [160.0, 220.0, -12.8, -8.4, 66],
  [260.0, 300.0, -12.8, -8.4, 44],
  [340.0, 440.0, -12.8, -8.4, 110],
  [260.0, 280.0, 8.4, 12.8, 22],
  [420.0, 440.0, 8.4, 12.8, 22],
  [48.0, 237.0, -0.5, 0.5, 151],
  [237.0, 404.0, -0.5, 0.5, 133],
  [424.0, 440.0, -0.5, 0.5, 12],
];
/** The land around the road: squares of 40 m, [column, row, height]. */
const land = [[-31, 91, -14.1], [-30, 89, -10.4], [-30, 90, -12.4], [-30, 91, -14.3], [-30, 92, -15.4], [-29, 88, -8.1], [-29, 89, -10.4], [-29, 90, -12.5], [-29, 91, -14.5], [-29, 92, -15.4], [-28, 87, -5.5], [-28, 88, -8.1], [-28, 89, -10.5], [-28, 90, -12.6], [-28, 91, -14.8], [-28, 92, -15.5], [-27, 85, -1.4], [-27, 86, -3.5], [-27, 87, -5.5], [-27, 88, -8.1], [-27, 89, -10.5], [-27, 90, -12.7], [-27, 91, -15.0], [-26, 83, 1.2], [-26, 84, 0.2], [-26, 85, -1.6], [-26, 86, -3.6], [-26, 87, -5.6], [-26, 88, -8.2], [-26, 89, -10.6], [-26, 90, -12.9], [-25, 82, 1.7], [-25, 83, 1.1], [-25, 84, 0.1], [-25, 85, -1.8], [-25, 86, -3.7], [-25, 87, -5.7], [-25, 88, -8.2], [-25, 89, -10.6], [-24, 82, 1.6], [-24, 83, 1.0], [-24, 84, -0.1], [-24, 85, -2.0], [-24, 86, -3.8], [-24, 87, -5.7], [-24, 88, -8.2], [-24, 89, -10.7], [-23, 83, 0.9], [-23, 84, -0.2], [-23, 85, -2.1], [-23, 86, -3.8], [-23, 87, -5.8], [-23, 88, -8.3], [-22, 83, 0.8], [-22, 84, -0.4], [-22, 85, -2.3], [-22, 86, -3.9], [-21, 84, -0.5], [-21, 85, -2.4]];

export const withStreet = (p) => dress(p, { from: 0.0, to: 440.0, seed: 5037 /* parked vehicles: src/traffic.js */, wide: 24, land, marks, vehicles, tufts, names, signs });
