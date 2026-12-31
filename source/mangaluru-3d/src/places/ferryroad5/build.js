// Kulur Ferry Road, Building sites to Ladyhill Circle: buildings and things that have a model of their own. All other houses are drawn by the general builder from place.json and street.js.
import { heaps, hedge, lightboxes, part, pickets, pillars, portal, roundfront, shed, signs, spot, stacks, umbrellas } from '../ferryroad/kit.js';
import { raise } from '../../route/facade.js';
import { words } from '../../real-names/index.js';

// General words of the boards that may show a real name: each stands in its own file in src/real-names, and nowhere here.
const names = { hill: words('kfr5k4.flats', { en: 'FLATS' }) };
/** Things beside the road and in the divider that no list has a field for. Called once, by the gate roof. */
const things = (k, S) => {
  pickets(k, [[2000, -0.52, 2170, -0.52, 1.1, '#26282a', 0.1, 0.19], [2170, -0.52, 2212, -0.45, 1.05, '#26282a', 0.1, 0.19]]);
  hedge(k, [[2056, 2170, -0.2, 0.4, 0.74], [2178, 2196, -0.2, 0.4, 0.72]]);
  pillars(k, [[2057.8, 2149, 6.5, -12.2, 0.62, 3, '#7d4a42'], [2155.8, 2180, 6.05, -12.05, 0.62, 2.9, '#7d4a42'], [2196.8, 2213.6, 4.2, -11.7, 0.5, 2.3, '#7d4a42']]);
  spot(k, 2000.4, -12.2, () => { for (const x of [-2.6, 0.9, 3]) k.box('paint', 0, 0.45, x, 0.05, 0.42, 0.42, '#8a2a30', [Math.PI / 4, 0, 0]); });
  umbrellas(k, [[2167.6, 11.4, 2.3, '#c4302e', '#e4e0d8'], [2163.4, 11.9, 2.1, '#2a5ab0', '#d9a23a']]);
  spot(k, 2171.6, 11.3, () => { k.box('paint', -1.6, 0.45, -0.8, 3.2, 1.7, 1.6, '#e6b82a'); k.box('paint', -1.2, 0.8, 0.8, 1.6, 1.2, 0.04, '#c4392e'); for (const x of [-1.1, 0.9]) k.box('dark', x, 0, -0.7, 0.35, 0.55, 1.4, '#222222'); }, 270);
  spot(k, 2119, 13.9, () => { k.box('dark', -1.8, -0.05, -1, 3.6, 1.9, 2, '#23282a'); }, 270);
  heaps(k, [[2174.6, -9.6, 1.1, 0.4, '#7a5a40'], [2092, -9.7, 3.4, 0.35, '#8a4a34'], [2104, -9.6, 3, 0.35, '#8a4a34'], [2130, -9.6, 3, 0.35, '#8a4a34']]);
  lightboxes(k, [2004.4, [2071.6, 24, '#3a2f33', 1.15], [2178.3, -24, '#3a2f33', 1.15], [2202.2, 24, '#3a2f33', 1.15]], 0.55);
  heaps(k, [[2017.8, -9.4, 1.7, 0.9, '#7a4a34'], [2076.6, -9.1, 1.8, 0.6, '#b5a082'], [2083, -9.2, 2, 0.4, '#9a9a9a'], [2140, -9.1, 2, 0.8, '#8f9296'], [2150.6, -9.6, 1.6, 0.6, '#7a4a38'], [2125, 11.4, 2.4, 0.9, '#a5927a'], [2057, 9.9, 2.4, 0.8, '#8f9092']]);
  stacks(k, [[2068, 2072.4, -11.3, 0.9, '#c4c4be'], [2122.6, 2125.4, -9.9, 0.55, '#a5503c']]);
  spot(k, 2049, -9.9, () => { k.box('dark', -7, -0.05, -0.9, 13.6, 0.08, 1.8, '#3a2a22'); for (let i = 0; i < 34; i++) k.box('metal', -7 + i * 0.4, 0, 0.85, 0.03, 0.8, 0.03, '#5a4438'); for (const y of [0.25, 0.55]) k.box('metal', -7, y, 0.86, 13.4, 0.03, 0.03, '#5a4438'); }, 270);
  spot(k, 2148.3, 9.9, () => { k.box('paint', -1.5, 0.7, -0.8, 3, 1.5, 1.6, '#2a5aa8'); k.box('paint', -1.6, 2.2, -0.9, 3.2, 0.1, 1.8, '#3a6ab8'); for (const x of [-1.2, 1]) k.box('dark', x, 0, -0.7, 0.2, 0.7, 1.4, '#2a2a2a'); }, 270);
  spot(k, 2160.6, 9.7, () => { for (let i = 0; i < 5; i++) k.box('paint', -1.8 + i * 0.8, 0, -0.4 + (i % 2) * 0.5, 0.6, 0.35, 0.45, i % 2 ? '#2f7a4a' : '#2a4a9a'); }, 270);
  spot(k, 1999.4, -11.4, () => { k.box('metal', -0.05, -0.2, -0.05, 0.1, 3, 0.1, '#e0902c'); k.box('paint', -0.28, 1.9, 0.05, 0.56, 0.45, 0.04, '#e0902c'); k.box('paint', -0.28, 2.45, 0.05, 0.56, 0.45, 0.04, '#e0902c'); }, 270);
  signs(k, S, [[2021.4, 13.4, 1, 4, 0.7, 'BANK', '#2a5ab8', '#f0e04a', 0], [2214, -10.6, 1.3, 1, 1.5, 'SCHOOL', '#2a4a9a', '#f0f2f4', 0], [2003.6, -12.8, 0.1, 0.1, 0.4, ' ', '#dcc0b0', '#dcc0b0', 270, 1]].slice(0, 2));
};

export function kfr5h3(k, S, b, h) { roundfront(k, S, b, h, { floors: 4, gh: 3.8, fh: 3.1, sign: 'FURNITURE' }); }
export function kfr5k2(k, S, b, h) { shed(k, b, h, { H: 2.1, c: '#a5563c', post: '#d6b8a4', back: false }); }
export function kfr5k4(k, S, b, h) { portal(k, S, b, h, { H: 6.2, t: names.hill.en, c: '#cbbd98' }); }
export function kfr5h1(k, S, b, h) { raise(k, S, b, h); part(k, 2000, 2054.225, () => things(k, S)); }
export function kfr5h4(k, S, b, h) { raise(k, S, b, h); part(k, 2054.225, 2108.45, () => things(k, S)); }
export function kfr5h5(k, S, b, h) { raise(k, S, b, h); part(k, 2108.45, 2162.675, () => things(k, S)); }
export function kfr5h6(k, S, b, h) { raise(k, S, b, h); part(k, 2162.675, 2246.9, () => things(k, S)); }
