// Kulur Ferry Road, Urva Store to the high wall: buildings and things that have a model of their own. All other houses are drawn by the general builder from place.json and street.js.
import { banners, glasshouse, heaps, lattice, lightboxes, longhouse, lowhouse, part, portal, shed, shelter, signs, spot, stacks, tarps, umbrellas, words as letter } from '../ferryroad/kit.js';
import { station } from '../nhsouth/kit.js';
import * as THREE from 'three';
import { on, slope } from '../../route/parts.js';
import { raise } from '../../route/facade.js';
import { words } from '../../real-names/index.js';

// General words of the boards that may show a real name: each stands in its own file in src/real-names, and nowhere here.
const names = {
  k17a: words('kfr3k17.house', { en: 'HOUSE' }), k17b: words('kfr3k17.plywood', { en: 'PLYWOOD' }), h3a: words('kfr3h3.meals', { en: 'MEALS' }),
kfc: words('kfr3h11.chicken', { en: 'CHICKEN' }), wine: words('kfr3h11.clothes', { en: 'CLOTHES' }), sai: words('kfr3h21.flats', { en: 'FLATS' }), smart: words('kfr3k18.supermarket', { en: 'SUPERMARKET' }) };
const deep = (b) => Math.hypot(b.p[2][0] - b.p[1][0], b.p[2][1] - b.p[1][1]);
/** Bare floors on pillars: a house that is being built. */
function skeleton(k, b, h, n, fh, c = '#8f8a80') { const L = on(k, b.p[0], b.p[1], h), D = deep(b); for (let i = 1; i <= n; i++) k.box('conc', 0, i * fh - 0.2, -D, L, 0.22, D, c); for (let x = 0; x <= L; x += (L - 0.4) / 4) for (let z = 0; z <= D; z += (D - 0.4) / 3) k.box('conc', x, -0.3, -z - 0.4, 0.4, n * fh + 0.9, 0.4, c); }
/** Waiting hall: a roof of tiles with two slopes on pillars, a bench on three sides. */
function waiting(k, b, h) { const L = on(k, b.p[0], b.p[1], h), D = deep(b); k.box('conc', -0.2, -0.3, -D - 0.2, L + 0.4, 0.42, D + 0.4, '#a59a8a'); for (let i = 0; i <= 4; i++) for (const z of [0, -D + 0.3]) k.box('plaster', i * (L - 0.3) / 4, 0, z - 0.3, 0.3, 2.5, 0.3, '#d9c9a8'); slope(k, 'tile', -0.6, L + 0.6, 2.4, 0.7, 3.8, -D / 2, 0.09, '#a5503a'); slope(k, 'tile', L + 0.6, -0.6, 2.4, -D - 0.7, 3.8, -D / 2, 0.09, '#a5503a'); for (const z of [-0.75, -D + 0.45]) k.box('conc', 0.4, 0.45, z, L - 0.8, 0.1, 0.4, '#8a5a48'); }
/** Kiosk with walls of round stones and a tank for water on its roof. */
function stonekiosk(k, b, h) { const L = on(k, b.p[0], b.p[1], h), D = deep(b); k.box('coursed', 0, -0.3, -D, L, 2.9, D, '#9a9084'); k.box('dark', 0.5, 0.9, -0.02, L - 1.4, 1.2, 0.05, '#2a2c2c'); k.box('conc', -0.3, 2.6, -D - 0.3, L + 0.6, 0.18, D + 0.7, '#b9b2a4'); { const g = new THREE.CylinderGeometry(0.55, 0.55, 1.1, 18); g.translate(L * 0.6, 3.33, -D * 0.6); k.add('paint', g, '#e0b020'); }; }
/** Things beside the road and in the divider that no list has a field for. Called once, by the building that is not finished. */
const things = (k, S) => {
  umbrellas(k, [[1334, 9.1, 2.3, '#d9402c', '#e6c62a'], [1328.6, 9.6, 2.2, '#2a62b8', '#e4e4e0']]);
  heaps(k, [[1279, -10.9, 2.6, 0.8, '#a5583c'], [1171, -8.6, 0.9, 0.5, '#b9b5ac'], [1157.6, -8.2, 1.1, 0.4, '#a59a8c'], [1456, -8.9, 1.2, 0.4, '#d5d2cc'], [1310.6, 8.2, 0.9, 0.25, '#8a8074']]);
  tarps(k, [[1279.6, 9.9, 3.8, 1.8, 1.9, '#1f5fb0'], [1283.4, 10.2, 3, 1.8, 1.7, '#2f7cc4']]);
  spot(k, 1245, -11.3, () => { for (let i = 0; i < 9; i++) k.box('paint', i * 0.62 - 2.8, 0, (i % 3) * 0.4, 0.42, 0.8, 0.42, ['#a5302c', '#2a5aa0', '#3a3c3e'][i % 3]); }, 90);
  lightboxes(k, [1060.4]); banners(k, [[1070, 5, '#d9dcdc'], [1212, 5, '#d9dcdc']]); lattice(k, [[1097, 23.4, 22.4]]); heaps(k, [[1061, 23.4, 5, 2.4, '#a5603c'], [1306, -10.6, 2.6, 1.5, '#a5522e'], [1110, -9.2, 1.6, 0.5, '#8a7a5a'], [1124, 10.6, 1.2, 0.8, '#b9b0a4']]);
  stacks(k, [[1230, 1232, 10.6, 0.8, '#2a5aa0']]);
  spot(k, 1077.8, -8.7, () => { k.box('laterite', -0.9, -0.2, -0.45, 1.8, 0.95, 0.9, '#8a5540'); k.box('conc', -0.75, 0.75, -0.2, 1.5, 2.3, 0.4, '#8a8c8a'); k.box('paint', -0.6, 0.85, 0.2, 1.2, 2.1, 0.02, '#1f2122'); }, 260);
  spot(k, 1106.8, -11.3, () => { k.box('metal', -0.04, -0.2, -0.04, 0.08, 2.4, 0.08, '#e0902c'); k.box('paint', -0.22, 1.6, 0.04, 0.44, 0.44, 0.03, '#e0902c'); }, 270);
  spot(k, 1324, 10.1, () => { k.box('wood', -0.9, 0.7, -0.4, 1.8, 0.08, 0.9, '#8a6a4a'); for (const x of [-0.8, 0.7]) k.box('wood', x, -0.1, -0.3, 0.1, 0.8, 0.7, '#8a6a4a'); k.box('paint', 1.2, 0, -0.3, 1.2, 0.35, 0.7, '#1f4fb0'); }, 90);
  signs(k, S, [[1196.4, -9.6, 1.1, 0.9, 1.2, 'PLOT', '#2a6ab0', '#f0f2f4', 270], [1185.6, -9.7, 0.8, 1.2, 1, 'WAY', '#2a5aa0', '#f0f2f4', 0], [1370.8, 11.9, 2, 1.5, 2.4, 'ART', '#2a4a9a', '#f0d060', 90, 1], [1379, 16, 3, 0.9, 2.2, 'ART', '#c4302e', '#f4efe8', 90], [1398.6, 11.3, 0.8, 1.1, 1, 'WAY', '#2f6a5a', '#f0f2ec', 90, 1], [1383.4, -14.1, 1.3, 5.5, 1.2, 'CARS', '#1f5a3a', '#e8f0ea', 300, 1], [1462.4, 11.3, 1.7, 1.4, 1.9, 'SPICES', '#e0c02c', '#a5302e', 20], [1492, 12.6, 1.3, 1.4, 2.2, 'PIZZA', '#1f4a9a', '#f2f2f0', 20, 1], [1468, 12.3, 1.5, 1.4, 1.7, 'FOOD', '#d9d62c', '#2a2c2e', 20, 1]]);
};

export function kfr3h3(k, S, b, h) { raise(k, S, b, h); on(k, b.p[0], b.p[1], h); k.box('clad', 3.6, 3.1, 0.2, 4.6, 4.9, 0.9, '#7a5040'); k.box('glass', 4.1, 4.4, 1.1, 3.6, 1.9, 0.05, '#2c3236'); k.box('paint', 3.4, 8, 0.1, 5, 0.25, 1.2, '#2a62b8'); k.box('plaster', -0.2, 3, 0, 19.6, 0.7, 0.8, '#e4e2dc'); k.box('plaster', -0.2, 7, 0, 19.6, 0.5, 0.7, '#e4e2dc'); letter(k, S, [[3.8, 6.6, 4.2, 0.9, names.h3a.en, '#7a5040', '#e6c02c', 1.12], [3.8, 3.3, 4.2, 0.8, names.h3a.en, '#7a5040', '#e6c02c', 1.12]]); part(k, 1000, 1050, () => things(k, S)); }
export function kfr3h5(k, S, b, h) { skeleton(k, b, h, 4, 2.92); }
export function kfr3h9(k, S, b, h) { shelter(k, S, b, h, { c: '#e4e2dc', c2: '#2f7a42' }); }
export function kfr3h11(k, S, b, h) { longhouse(k, S, b, h, { floors: 5, gh: 4.3, fh: 3.5, c: '#e4e3e0', glass: '#56666e', top: '#e0dfdb', roof: false, shops: [[names.kfc.en, '#c4242c', '#f4f0ea'], ['STAIRS', '#5f6265', '#8a8c8e'], [names.wine.en, '#6a6e70', '#c4302e']], boards: [[1, 4.6, 9, 1.1, 'KITCHENS', '#e0b92e', '#26282a']] }); for (const x of [5.6, 15.4]) k.box('clad', x, 7.6, 0.2, 1.7, 10.6, 0.8, '#8a5444'); k.box('paint', -0.3, 3.7, 0.72, 11, 0.5, 0.08, '#c4242c'); }
export function kfr3h20(k, S, b, h) { raise(k, S, b, h); on(k, b.p[0], b.p[1], h); for (const y of [3.9, 7.4]) k.box('plaster', -0.4, y, 0, 15.2, 0.6, 1.1, '#dedbd3'); k.box('paint', -0.9, 10.7, -3, 17, 0.95, 5.2, '#4a2f42'); k.box('plaster', 1, 14.2, -6, 9, 1.8, 5, '#dedbd3'); k.box('sheet', 8, 15.6, -7, 7.4, 0.1, 7, '#8a7f74'); }
export function kfr3h21(k, S, b, h) { portal(k, S, b, h, { H: 3.6, t: names.sai.en, c: '#d98a3a' }); }
export function kfr3h23(k, S, b, h) { station(k, S, b, h, { eave: 4.8, band: 0.9, c: '#e8b820', c2: '#e8e6e0', fg: '#a5302c', n: 2, post: '#c4362c' }); }
export function kfr3h28(k, S, b, h) { raise(k, S, b, h); on(k, b.p[0], b.p[1], h); for (const x of [-0.1, 18.1]) { k.box('plaster', x, 4.3, 0, 4.7, 17.4, 1.35, '#a5443c'); for (let i = 0; i < 6; i++) { k.box('glass', x + 0.8, 4.9 + i * 2.85, 1.33, 3.1, 1.6, 0.05, '#6a7a82'); k.box('plaster', x + 0.6, 4.72 + i * 2.85, 1.2, 3.5, 0.16, 0.4, '#dcdad6'); } } k.box('paint', 0.4, 0.8, 0.5, 3.2, 0.8, 0.06, '#d9d62c'); part(k, 1450, 1500, () => things(k, S)); }
export function kfr3h29(k, S, b, h) { lowhouse(k, b, h, { H: 6.2, up: 2, c: '#d2c4a4', roofc: '#bfae9c', panels: [[1.6, 4.4, 1, 1.3], [5, 4.4, 1, 1.3], [8.4, 4.4, 1, 1.3], [11.8, 4.4, 1, 1.3], [1.5, 0.8, 2.2, 1.8, '#e6e4da'], [1.7, 1, 0.8, 1.4, '#6a7478'], [2.7, 1, 0.8, 1.4, '#6a7478'], [4.7, 0, 2.2, 2.7, '#2a2420'], [8.8, 1.5, 1.2, 0.8], [11.4, 1.5, 1.2, 0.8]] }); k.box('plaster', 0.2, 2.85, 0, 13.8, 0.85, 1.7, '#d8cbae'); for (const [x, w] of [[0.2, 0.7], [7.4, 0.4], [13.3, 0.7]]) k.box('plaster', x, -0.3, 0, w, 3.2, 1.7, '#d8cbae'); k.box('conc', 0.2, -0.3, 0, 13.8, 0.45, 1.9, '#b9ad96'); }
export function kfr3k3(k, S, b, h) { waiting(k, b, h); }
export function kfr3k4(k, S, b, h) { stonekiosk(k, b, h); }
export function kfr3k8(k, S, b, h) { lowhouse(k, b, h, { H: 3.8, up: 2, c: '#d98a66', roofc: '#d9b8a4', panels: [[1.4, 2, 1, 1.1], [5, 1.5, 0.9, 1.9, '#6a4a38'], [8.6, 2, 1, 1.1]] }); }
export function kfr3k9(k, S, b, h) { lowhouse(k, b, h, { H: 4.2, up: 2, c: '#e2d5ae', roofc: '#d9c0ac', panels: [[2, 2.4, 1, 1.1], [5.6, 1.7, 0.9, 2, '#6a4a38'], [10.4, 2.4, 1, 1.1]] }); k.box('plaster', 4.4, 0, 0, 0.35, 3.9, 1.9, '#e2d5ae'); k.box('plaster', 7.4, 0, 0, 0.35, 3.9, 1.9, '#e2d5ae'); k.box('sheet', 7.8, 3.3, 0, 5.6, 0.06, 1.8, '#d5d8da', [0.2, 0, 0]); k.box('tile', 4, 3.9, -0.4, 4.2, 0.12, 2.8, '#d9c0ac', [0.32, 0, 0]); }
export function kfr3k10(k, S, b, h) { lowhouse(k, b, h, { H: 4.2, up: 2, c: '#e2d5ae', roofc: '#d9c0ac', panels: [[1.2, 2.4, 1, 1.1], [4.3, 1.7, 0.9, 2, '#6a4a38'], [7.2, 2.4, 1, 1.1]] }); k.box('plaster', 3.2, 0, 0, 0.35, 3.9, 1.9, '#e2d5ae'); k.box('plaster', 6.1, 0, 0, 0.35, 3.9, 1.9, '#e2d5ae'); k.box('tile', 2.8, 3.9, -0.4, 4.1, 0.12, 2.8, '#d9c0ac', [0.32, 0, 0]); part(k, 1150, 1200, () => things(k, S)); }
export function kfr3k17(k, S, b, h) { raise(k, S, b, h); on(k, b.p[0], b.p[1], h); for (const x of [0.9, 6.7, 12.5]) for (const [y, q] of [[0.2, 2.7], [4.2, 2]]) { k.box('sheet', x, y, 0.05, 4.5, q, 0.06, '#c49a34'); k.box('plaster', x - 0.15, y + q, 0, 4.8, 0.14, 0.5, '#e6e4de'); } k.box('plaster', -0.1, 3.1, 0, 18, 1, 0.9, '#e6e4de'); k.box('plaster', 2.6, 6.9, 0, 14.6, 0.2, 0.3, '#4a5058'); k.box('glass', 2.8, 7.1, 0.06, 14.2, 1.7, 0.06, '#33434f'); for (let x = 2.8; x < 17.2; x += 1.18) k.box('metal', x, 7.1, 0.12, 0.06, 1.7, 0.05, '#d9d9d4'); for (const [x, w] of [[1.6, 7], [9.6, 6.4]]) k.box('dark', x, 9.4, 0.04, w, 0.3, 0.05, '#4a6a8a'); k.box('paint', -0.1, 11.75, -0.1, 18, 0.35, 0.3, '#e0b84a'); letter(k, S, [[10, 10.4, 6.4, 0.8, names.k17a.en, '#e6e4de', '#b58a2c', 0.08], [10.8, 3.2, 6.4, 0.8, names.k17b.en, '#e6e4de', '#a5402c', 0.98]]); }
export function kfr3k18(k, S, b, h) { glasshouse(k, S, b, h, { floors: 4, gh: 4.3, fh: 3.2, glass: '#3f525c', bar: '#6a7478', wall: '#4a4f52', edge: '#c4302e', side: '#55595a', out: 0.8, shops: [[names.smart.en, '#c4302e', '#f4f0ea'], ['SUPERMARKET', '#c4302e', '#f4f0ea']] }); letter(k, S, [[0.4, 4.6, 10, 3.4, names.smart.en, '#e0702c', '#f4efe4', 0.9], [10.8, 4.6, 9.4, 3.4, ' ', '#3a8ac0', '#f4efe4', 0.9], [1, 8.9, 15, 6, 'ENGINEERS', '#2a3f8a', '#f0f2f4', 0.9]]); }
export function kfr3h30(k, S, b, h) { shed(k, b, h, { H: 2.3, c: '#5a5d60', back: false, post: '#6a6e70' }); }
export function kfr3k5(k, S, b, h) { raise(k, S, b, h); part(k, 1050, 1100, () => things(k, S)); }
export function kfr3h8(k, S, b, h) { raise(k, S, b, h); part(k, 1100, 1150, () => things(k, S)); }
export function kfr3h13(k, S, b, h) { raise(k, S, b, h); part(k, 1200, 1250, () => things(k, S)); }
export function kfr3h18(k, S, b, h) { raise(k, S, b, h); part(k, 1250, 1300, () => things(k, S)); }
export function kfr3k14(k, S, b, h) { raise(k, S, b, h); part(k, 1300, 1350, () => things(k, S)); }
export function kfr3k16(k, S, b, h) { raise(k, S, b, h); part(k, 1350, 1400, () => things(k, S)); }
export function kfr3h26(k, S, b, h) { raise(k, S, b, h); part(k, 1400, 1450, () => things(k, S)); }
