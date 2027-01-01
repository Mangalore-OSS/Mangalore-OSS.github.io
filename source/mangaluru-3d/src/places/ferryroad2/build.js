// Kulur Ferry Road, Old office campus to Kodikal Road: buildings and things that have a model of their own. All other houses are drawn by the general builder from place.json and street.js.
import { archway, banded, banners, bays, blocks, galleries, glasshouse, heaps, lattice, lightboxes, longhouse, lowhouse, part, pavilion, pickets, pillars, portal, scaffold, shed, shelter, signs, spot, stacks, stairgate, tarps, tents, words as shopboards } from '../ferryroad/kit.js';
import { on } from '../../route/parts.js';
import { raise } from '../../route/facade.js';
import { words } from '../../real-names/index.js';

// General words of the boards that may show a real name: it stands in its own file in src/real-names, and nowhere here.
const names = {
  h14a: words('kfr2h14.hotel', { en: 'HOTEL' }), h9a: words('kfr2h9.offices', { en: 'OFFICES' }), h1a: words('kfr2h1.restaurant', { en: 'RESTAURANT' }),
gate: words('kfr2k1.district-office', { en: 'DISTRICT OFFICE' }) };
/** Things beside the road and in the divider that no list has a field for. Called once, by the building in scaffolding. */
const things = (k, S) => {
  pickets(k, [[759.6, -12.7, 791, -13.1, 1.25, '#2a2c2e', 0.03, 0.14]]); pillars(k, [[759.4, 791.6, 4.6, -12.9, 0.5, 1.5, '#e4d6cc']]);
  for (const s of [821.7, 820]) spot(k, s, 12.7, () => k.box('metal', -0.05, 0, -0.05, 0.1, 4.4, 0.1, '#5a5d60'));
  spot(k, 817.8, -8.9, () => { k.box('metal', -0.04, -0.2, -0.04, 0.08, 2.9, 0.08, '#e0902c'); for (const y of [1.7, 2.35]) k.box('paint', -0.06, y, -0.24, 0.12, 0.5, 0.48, '#e0902c'); });
  tents(k, [[582, 18.6, 7.4, 4.6, 3, 1.7, '#c3c7c9']]);
  pickets(k, [[527, -19.6, 538, -19.3, 1.7, '#e9e8e0']]);
  tarps(k, [[649.8, -9.9, 1.9, 1.3, 1.15, '#3a7fc4']]); spot(k, 650, -11.6, () => { k.box('paint', 0, 1.9, -1.9, 0.05, 0.95, 3.8, '#1d469c', [0, 0, 0.35]); for (const z of [-1.9, 1.85]) k.box('wood', 0, 0, z, 0.06, 2.8, 0.06, '#7a6248'); });
  heaps(k, [[887, -10.6, 2.2, 0.8, '#8a7650'], [877.6, -9.7, 0.8, 0.6, '#cfcfca'], [711, 14.6, 2.4, 0.8, '#a58a66'], [612.4, 12.4, 1.2, 0.4, '#8a8272']]);
  lightboxes(k, [534, 756, 878, 936]); banners(k, [[552, 4.6, '#d9dcdc'], [647, 4.6, '#6a2c2a'], [767.5, 5, '#3a4a6a'], [867, 4.6, '#6a2c2a'], [944, 4.6, '#d9dcdc'], [967, 4.6, '#6a2c2a']]);
  heaps(k, [[533, 13.1, 3.4, 1.3, '#a58a66'], [708, 13.4, 3.2, 1.1, '#a58a66'], [816, -13.1, 3, 1.2, '#a5452c'], [744, 17.3, 1.8, 1, '#6a4c38']]); lattice(k, [[755, -18.5, 13.8]]); blocks(k, [[533.6, -13.4, 80], [695, -12.9, 90], [697, -12.9, 90]]);
  signs(k, S, [[565.4, 14.6, 1.4, 1.4, 2.1, 'WAY TO FLATS', '#e4e2d8', '#2a3a6a', 90, 1], [610.6, 13.1, 2.4, 0.9, 1.6, 'SHOP', '#4a2f7a', '#e8d27a', 90], [738, 14.8, 1.2, 1, 1.9, 'PLOT', '#dfe0da', '#2a3a6a', 90, 1], [962.4, 11.3, 1.3, 1.2, 1.9, 'RESTAURANT', '#c4362c', '#f0ece0', 0, 1], [799.4, -11.8, 1.3, 1, 1.5, 'WAY', '#2a4a9a', '#f0f2f4', 270, 1]]);
};

export function kfr2h1(k, S, b, h) { raise(k, S, b, h); bays(k, b, h, { x: 8.4, r: 3.9, out: 1.5, y0: 7.6, n: 3, fh: 3.3 }); shopboards(k, S, [[5.2, 7.3, 6.4, 1.2, names.h1a.en, '#b5342c', '#f0e6d0', 1.7]]); }
export function kfr2h2(k, S, b, h) { raise(k, S, b, h); on(k, b.p[0], b.p[1], h); k.box('plaster', -0.02, 10.4, 0.02, 9.24, 8.6, 0.12, '#d6d0c2'); k.box('plaster', -0.1, 10, 0, 9.4, 0.45, 0.5, '#8a5a50'); for (const x of [0, 8.2]) k.box('plaster', x, 10.4, 0.1, 1, 8.9, 0.12, '#7f8c94'); k.box('plaster', -0.1, 18.4, 0, 9.4, 0.8, 0.5, '#7f8c94'); for (const y of [5.2]) for (const x of [0.8, 3.2, 6.6]) k.box('glass', x, y, 0.06, x === 3.2 ? 2.8 : 1.7, 1.7, 0.06, '#33414c'); bays(k, b, h, { x: 4.6, r: 1.8, out: 1.1, y0: 7.6, n: 3, fh: 3, c: '#dcc98a', open: true }); part(k, 500, 550, () => things(k, S)); }
export function kfr2h3(k, S, b, h) { banded(k, b, h, { floors: 4, scaff: 4.6, c: '#8a6654' }); k.box('plaster', 0.4, 9.2, 0.5, 6.4, 3.8, 0.7, '#e2e4e4'); k.box('glass', 0.9, 9.6, 1.18, 5.4, 3, 0.06, '#7d93a5'); scaffold(k, 17.6, 4.3, -1.4); scaffold(k, 17.6, 4.3, -4.6); }
export function kfr2h6(k, S, b, h) { raise(k, S, b, h); on(k, b.p[0], b.p[1], h); k.box('plaster', 2.5, 3.4, 0.02, 2.8, 6.4, 0.2, '#e6deb0'); k.box('glass', 3, 3.8, 0.2, 1.8, 4.6, 0.06, '#1f2935'); { const x = 3.9; for (let i = 0; i < 5; i++) k.box('glass', x - 0.9 * Math.cos(i * 0.3), 8.4 + i * 0.16, 0.2, 1.8 * Math.cos(i * 0.3), 0.17, 0.06, '#1f2935'); } for (const x of [0.1, 5.6]) k.box('plaster', x, 9.3, 0, 2.1, 0.7, 0.4, '#e0d698'); }
export function kfr2h9(k, S, b, h) { longhouse(k, S, b, h, { floors: 3, gh: 3.1, fh: 2.75, c: '#c4c5c1', glass: '#5a6a72', top: '#b9bab6', shops: [['OFFICE', '#3a3d40', '#e4e2dc'], ['OFFICE', '#c9cac6', '#2a2c2e'], ['STAIRS', '#c9cac6', '#8a8c8a']], boards: [[3.4, 9, 6, 0.8, names.h9a.en, '#c9cac6', '#2a2c2e']] }); for (const [x, y, w, q] of [[0.8, 3.1, 9.4, 0.5], [0.8, 8.2, 9.4, 0.5], [0.8, 3.1, 0.5, 5.4], [9.7, 3.1, 0.5, 5.4]]) k.box('clad', x, y, 0.3, w, q, 0.8, '#b08a64'); }
export function kfr2h10(k, S, b, h) { glasshouse(k, S, b, h, { floors: 1, gh: 3.8, fh: 3.3, glass: '#8fa3a8', bar: '#c9cdce', wall: '#d9dcdc', edge: '#d9dcdc', side: '#d6b9a4', out: 1.2, shops: [['MOTORCYCLES', '#d9dbdb', '#b5303c'], ['SERVICE', '#d9dbdb', '#b5303c']] }); k.box('paint', -0.3, 6.2, 0.4, 17.2, 1.15, 0.4, '#dfe1e1'); k.box('paint', 8.6, 6.2, 0.8, 8, 1.15, 0.05, '#c42a3a'); }
export function kfr2h12(k, S, b, h) { lowhouse(k, b, h, { H: 2.7, c: '#dcd3c2', panels: [[0.6, 0.2, 2.6, 2.1, '#8f887c'], [0.4, 2.2, 3, 0.4, '#c9b54a'], [6.6, 1.2, 0.7, 0.9], [4.2, 0, 5.8, 0.5, '#8a5a44']] }); }
export function kfr2h13(k, S, b, h) { glasshouse(k, S, b, h, { floors: 4, gh: 4.6, fh: 4, glass: '#3f7a7a', bar: '#b5b8b4', wall: '#a9a69c', edge: '#c9c6be', side: '#b9b5aa', out: 0.4, shops: [] }); scaffold(k, 17, 20.6); }
export function kfr2h14(k, S, b, h) { longhouse(k, S, b, h, { floors: 4, gh: 4, fh: 3.4, c: '#dfce7c', glass: '#4a3029', top: '#dfce7c', roof: false, shops: [['LODGE', '#d9d2c8', '#a5303a'], [names.h14a.en, '#d9d2c8', '#a5303a']] }); for (let i = 0; i < 6; i++) k.box('plaster', i * 1.12, 16.1 + i * 0.26, 0, 13.4 - i * 2.24, 0.27, 0.4, '#d6c46a'); k.box('sheet', -0.5, 16, -30, 14.4, 0.1, 30, '#4a4a4e'); }
export function kfr2h20(k, S, b, h) { raise(k, S, b, h); on(k, b.p[0], b.p[1], h); k.box('paint', 0.2, 3.35, 0.62, 6.6, 0.85, 0.08, '#a83f3c'); for (const x of [0.2, 2.3, 4.5, 6.5]) k.box('paint', x, 4.2, 0.62, 0.34, 1.5, 0.08, '#a83f3c'); k.box('paint', -0.2, 5.9, 0.4, 7.4, 0.55, 0.3, '#e6e4da'); for (let i = 0; i < 5; i++) k.box('sheet', -0.3 + i * 0.74, 6.6 + i * 0.26, 0.4, 7.6 - i * 1.48, 0.27, 0.12, '#3f7d5c'); }
export function kfr2h22(k, S, b, h) { stairgate(k, b, h); }
export function kfr2h23(k, S, b, h) { pavilion(k, b, h, { c: '#8a8f8c', c2: '#6a7f8a' }); }
export function kfr2h27(k, S, b, h) { raise(k, S, b, h); galleries(k, b, h, { from: 2, to: 32, y0: 3.4, n: 3, fh: 2.95 }); }
export function kfr2h28(k, S, b, h) { raise(k, S, b, h); on(k, b.p[0], b.p[1], h); for (let i = 0; i < 5; i++) k.box('paint', -0.4 + i * 0.86, 6 + i * 0.2, 0.3, 8.6 - i * 1.72, 0.21, 0.5, '#d9472c'); k.box('paint', -0.2, 3.1, 0.3, 0.5, 2.9, 0.3, '#2f62b5'); k.box('paint', 7.5, 3.1, 0.3, 0.5, 2.9, 0.3, '#2f62b5'); part(k, 950, 1000, () => things(k, S)); }
export function kfr2k1(k, S, b, h) { portal(k, S, b, h, { t: names.gate.en }); }
export function kfr2k3(k, S, b, h) { shed(k, b, h, { H: 2, c: '#4a7a9a', wall: '#3a6a8a' }); }
export function kfr2k4(k, S, b, h) { shed(k, b, h, { H: 2.5, c: '#5a6f8a', back: false }); k.box('paint', 0.2, 1.7, 0.5, 2.6, 0.9, 0.05, '#7a6248'); k.box('paint', 5.4, 2.1, 0.4, 2.8, 0.7, 1, '#2f62b8'); part(k, 600, 650, () => things(k, S)); }
export function kfr2k5(k, S, b, h) { shed(k, b, h, { H: 2, c: '#a9a69c', wall: '#b9b6ac' }); }
export function kfr2k8(k, S, b, h) { shelter(k, S, b, h); part(k, 650, 700, () => things(k, S)); }
export function kfr2k9(k, S, b, h) { raise(k, S, b, h); on(k, b.p[0], b.p[1], h); k.box('paint', -0.8, 6.35, -11, 18.2, 0.3, 12.4, '#c4503e'); for (const [x, y, w, q] of [[1.8, 5, 1.7, 0.7], [3.9, 4.2, 0.6, 1.5], [5.5, 4.2, 0.6, 1.5], [1.2, 1, 0.9, 1.3], [4.4, 1, 0.9, 1.3], [14.4, 1, 0.9, 1.3]]) { k.box('dark', x, y, 0.02, w, q, 0.04, '#33353a'); k.box('plaster', x - 0.25, y + q, 0, w + 0.5, 0.08, 0.6, '#c9716a'); } for (let y = 1.2; y < 5.8; y += 0.24) for (const x of [12.4, 12.7, 13]) k.box('dark', x, y, 0.02, 0.17, 0.14, 0.03, '#3a3d42'); k.box('paint', -0.02, 3, 0.02, 16.7, 0.2, 0.05, '#b5303a'); bays(k, b, h, { x: 8.7, r: 1.45, out: 1.2, y0: 0.1, n: 2, fh: 2.9, c: '#c4454e', glass: '#b5404a' }); part(k, 700, 750, () => things(k, S)); }
export function kfr2k11(k, S, b, h) { archway(k, b, h); }
export function kfr2k12(k, S, b, h) { shed(k, b, h, { H: 3.4, c: '#b9a59c', post: '#8d9294', wall: '#c9c6bc' }); }
export function kfr2k15(k, S, b, h) { shed(k, b, h, { H: 3.8, rise: -0.7, c: '#9aa2a6', back: false, post: '#6a6e70' }); k.box('sheet', -0.1, 0, -5, 0.06, 3.2, 5, '#a5443f'); part(k, 850, 900, () => things(k, S)); }
export function kfr2h33(k, S, b, h) { shed(k, b, h, { H: 2.4, c: '#b5a08a', back: false }); k.box('paint', 0.2, 0, 0, 3.6, 0.95, 0.5, '#e0b62a'); k.box('paint', 0.2, 2, 0.5, 4.2, 0.7, 0.06, '#c4392e'); }
export function kfr2h31(k, S, b, h) { shed(k, b, h, { H: 1.9, c: '#dcdcd8', wall: '#8a8f92', back: false }); }
export function kfr2h5(k, S, b, h) { raise(k, S, b, h); part(k, 550, 600, () => things(k, S)); }
export function kfr2k10(k, S, b, h) { raise(k, S, b, h); part(k, 750, 800, () => things(k, S)); }
export function kfr2h19(k, S, b, h) { raise(k, S, b, h); part(k, 800, 850, () => things(k, S)); }
export function kfr2k17(k, S, b, h) { raise(k, S, b, h); part(k, 900, 950, () => things(k, S)); }
