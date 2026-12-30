// Bajpe Road, Kavoor, 1890 to 2251 m from the bend above Derebail: what a map file has no field for yet. Marks on the ground, vehicles that stood there. added.js puts it on top of place.json.
// Read from the aerial pictures and the Street View positions whose links stand in place.json. ESTIMATED, 1 to 2 m. s, t as in ../bajperoad/line.js. Words on boards are invented or say only what is sold.
import { dress, strip, lane, EARTH, GREEN } from '../bajperoad/line.js';
import { words } from '../../real-names/index.js';

// General words of the boards that may show a real name: it stands in its own file in src/real-names, and nowhere here.
const names = {
  bj6h30: { 'STORE': words('bj6h30.store', { en: 'STORE' }) },
  bj6h1: { 'VEG RESTAURANT': words('bj6h1.veg-restaurant', { en: 'VEG RESTAURANT' }) },
  bj6h2: { 'BEAUTY PARLOUR': words('bj6h2.beauty-parlour', { en: 'BEAUTY PARLOUR' }) },
  bj6h5: { 'HOME PRODUCTS': words('bj6h5.home-products', { en: 'HOME PRODUCTS' }) },
  bj6h14: { 'SALON': words('bj6h14.salon', { en: 'SALON' }), 'FASHION STORE': words('bj6h14.fashion-store', { en: 'FASHION STORE' }) },
  bj6h16: { 'MEDICALS': words('bj6h16.medicals', { en: 'MEDICALS' }), 'LEARNING CENTRE': words('bj6h16.learning-centre', { en: 'LEARNING CENTRE' }) },
};
const marks = [
  ...strip(EARTH, 1890.0, 1950.0, -8.0, -4.5),
  ...strip(GREEN, 1950.0, 2030.0, -8.0, -4.5),
  ...strip(GREEN, 2030.0, 2050.0, -11.6, -8.1),
  ...strip(EARTH, 2050.0, 2070.0, -11.6, -8.1),
  ...strip(GREEN, 2070.0, 2110.0, -11.6, -8.1),
  ...strip(EARTH, 2110.0, 2150.0, -11.6, -8.1),
  ...strip(EARTH, 2150.0, 2170.0, -14.2, -8.1),
  ...strip(EARTH, 2170.0, 2190.0, -11.6, -8.1),
  ...strip(EARTH, 2190.0, 2210.0, -14.2, -8.1),
  ...strip(EARTH, 2210.0, 2251.4, -11.6, -8.1),
  ...strip(EARTH, 1890.0, 1970.0, 4.5, 8.0),
  ...strip(GREEN, 1970.0, 1990.0, 4.5, 8.0),
  ...strip(EARTH, 1990.0, 2010.0, 4.5, 8.0),
  ...strip(GREEN, 2010.0, 2030.0, 4.5, 8.0),
  ...strip(EARTH, 2030.0, 2090.0, 8.1, 11.6),
  ...strip(EARTH, 2090.0, 2170.0, 8.1, 14.2),
  ...strip(EARTH, 2170.0, 2190.0, 8.1, 11.6),
  ...strip(GREEN, 2190.0, 2230.0, 8.1, 11.6),
  ...strip(EARTH, 2230.0, 2250.0, 8.1, 14.2),
  ...lane(2052.0, 2070.7, 0.7, 4.6, { o: 0.35 }), ...lane(2052.0, 2070.7, -0.7, -4.6, { o: 0.35 }), ...strip(GREEN, 2052.0, 2070.7, -0.5, 0.5),
  ...lane(2070.7, 2236.0, 0.7, 8.2, { o: 0.35 }), ...lane(2070.7, 2236.0, -0.7, -8.2, { o: 0.35 }), ...strip(GREEN, 2070.7, 2236.0, -0.5, 0.5),
];
const vehicles = [
  ['sedan', 1922.6, -7.3, 80, '#8a3a34'],
  ['truck', 1960.6, -8.9, 60, '#e8e8e6'],
  ['truck', 1966.4, -8.9, 60, '#3a5a9a'],
  ['ace', 1972.4, -7.2, 60],
  ['scooter', 1937.2, 6.3, 80],
  ['scooter', 1939.2, 6.3, 80],
  ['bike', 1942.8, 6.3, 80],
  ['hatch', 2008.3, -6.3, 0, '#4a4d52'],
  ['auto', 2022.2, -6.3, 0],
  ['truck', 2016.3, 7.5, 20, '#3a5a9a'],
  ['suv', 2076.8, 11.0, 80, '#e8e8e6'],
  ['ace', 2085.8, -13.4, 150],
  ['suv', 2133.0, -9.9, 0, '#e8e8e6'],
  ['hatch', 2145.1, -9.9, 0, '#e8e8e6'],
  ['sedan', 2152.8, -9.9, 0, '#b9bcc0'],
  ['hatch', 2161.2, -9.9, 0, '#e8e8e6'],
  ['bike', 1952.8, 7.8, 80],
  ['bike', 1961.0, -7.8, 180],
  ['scooter', 1982.8, -7.8, 180],
  ['bike', 2149.5, -11.4, 0],
  ['bike', 2181.8, -11.4, 80],
  ['auto', 2024.7, -7.8, 80],
  ['auto', 2122.5, -11.4, 100],
  ['scooter', 1977.7, -7.8, 180],
  ['scooter', 2170.7, -11.4, 0],
];
const tufts = [
  [1950.0, 2030.0, -9.6, -5.2, 88],
  [2030.0, 2050.0, -13.2, -8.8, 22],
  [2070.0, 2110.0, -13.2, -8.8, 44],
  [1970.0, 1990.0, 5.2, 9.6, 22],
  [2010.0, 2030.0, 5.2, 9.6, 22],
  [2190.0, 2230.0, 8.8, 13.2, 44],
  [2052.0, 2070.7, -0.5, 0.5, 14],
  [2070.7, 2236.0, -0.5, 0.5, 132],
];
/** The land around the road: squares of 40 m, [column, row, height]. */
const land = [[30, 129, 33.4], [30, 130, 33.5], [31, 127, 32.9], [31, 128, 33.2], [31, 129, 33.4], [31, 130, 33.5], [31, 131, 33.7], [32, 126, 32.5], [32, 127, 32.8], [32, 128, 33.1], [32, 129, 33.3], [32, 130, 33.4], [32, 131, 33.7], [32, 132, 34.2], [33, 127, 32.6], [33, 128, 33.0], [33, 129, 33.3], [33, 130, 33.4], [33, 131, 33.7], [33, 132, 34.2], [33, 133, 35.0], [33, 134, 36.9], [34, 127, 32.5], [34, 128, 32.8], [34, 129, 33.2], [34, 130, 33.4], [34, 131, 33.7], [34, 132, 34.3], [34, 133, 35.1], [34, 134, 36.9], [34, 135, 38.3], [35, 128, 32.5], [35, 129, 33.1], [35, 130, 33.4], [35, 131, 33.7], [35, 132, 34.3], [35, 133, 35.3], [35, 134, 36.8], [35, 135, 38.1], [35, 136, 39.0], [35, 137, 39.3], [36, 129, 32.8], [36, 130, 33.3], [36, 131, 33.7], [36, 132, 34.4], [36, 133, 35.4], [36, 134, 36.8], [36, 135, 38.0], [36, 136, 38.9], [36, 137, 39.3], [37, 130, 33.2], [37, 131, 33.7], [37, 132, 34.5], [37, 133, 35.5], [37, 134, 36.7], [37, 135, 37.9], [37, 136, 38.7], [38, 130, 32.8], [38, 131, 33.7], [38, 132, 34.6], [38, 133, 35.5], [38, 134, 36.6], [38, 135, 37.8], [39, 131, 33.7], [39, 132, 34.7], [39, 133, 35.5], [40, 132, 34.8]];

export const withStreet = (p) => dress(p, { from: 1890.0, to: 2251.4, seed: 7622 /* parked vehicles: src/traffic.js */, wide: 24, land, marks, vehicles, tufts, names });
