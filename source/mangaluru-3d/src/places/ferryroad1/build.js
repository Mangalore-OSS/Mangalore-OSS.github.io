// Kulur Ferry Road, Kottara Chowki to the old office campus: buildings and things that have a model of their own. All other houses are drawn by the general builder from place.json and street.js.
import { altars, banners, beds, block, blocks, framed, gablehouse, glasshouse, heaps, lattice, lightboxes, longhouse, lowhouse, part, pavilion, pickets, planters, plates, railing, shed, signs, stacks, stairtower, templefront, terraces, words as letter } from '../ferryroad/kit.js';
import { station } from '../nhsouth/kit.js';
import { on } from '../../route/parts.js';
import { raise } from '../../route/facade.js';
import { words } from '../../real-names/index.js';

// General words of the boards that may show a real name: it stands in its own file in src/real-names, and nowhere here.
const names = {
  h44a: words('kfr1h44.finance', { en: 'FINANCE' }), h44b: words('kfr1h44.optician', { en: 'OPTICIAN' }), h12a: words('kfr1h12.salon', { en: 'SALON' }), h14a: words('kfr1h14.clothes', { en: 'CLOTHES' }), h14b: words('kfr1h14.riding-gear', { en: 'RIDING GEAR' }),

  h37: words('kfr1h37.bank', { en: 'BANK' }), h7c: words('kfr1h7.furniture', { en: 'FURNITURE' }), h7d: words('kfr1h7.restaurant', { en: 'RESTAURANT' }), h18a: words('kfr1h18.car-parts', { en: 'CAR PARTS' }), h19a: words('kfr1h19.software', { en: 'SOFTWARE' }),
};
/** White house of a bank: open pillars below, two bands of squares of glass between red boards, two white floors with windows on top. */
function bankhouse(k, S, b, h) {
  const L = on(k, b.p[0], b.p[1], h), D = Math.hypot(b.p[2][0] - b.p[1][0], b.p[2][1] - b.p[1][1]), W = L - 3.4;
  k.box('plaster', 0, 3.6, -D, L, 15.6, D, '#dfe0de'); k.box('plaster', 0, -0.3, -D, L, 4, D - 2.2, '#cfd0cc'); for (let i = 0; i <= 4; i++) k.box('conc', i * (L - 0.5) / 4, -0.3, -0.5, 0.5, 4, 0.5, '#c9cac6');
  for (let i = 0; i < 4; i++) k.box('glass', 0.7 + i * (L - 0.5) / 4, 0.1, -2.18, (L - 0.5) / 4 - 0.9, 2.8, 0.05, '#4a5a64');
  for (const y of [5.1, 8.1]) { const n = Math.round(W / 0.8), w = W / n; for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) k.box('glass', i * w, y + j * 0.86, 0.02, w - 0.03, 0.83, 0.08, (i + j) % 2 ? '#23508a' : '#a9c4d6'); }
  k.box('plaster', 0, 7.7, 0, W, 0.4, 0.5, '#8a8d90'); for (const x of [W * 0.3, W * 0.72]) k.box('plaster', x, 5.1, 0.1, 0.5, 5.6, 0.2, '#b9bcbd', [0, 0, 0.2]);
  k.box('paint', -0.2, 3.7, 0, W + 0.3, 1.35, 0.6, '#c4303a'); k.box('paint', -0.2, 10.8, 0, W + 0.3, 1.2, 0.6, '#c4303a');
  letter(k, S, [[W * 0.3, 3.85, W * 0.62, 1.05, names.h37.en, '#c4303a', '#f2efe8', 0.62], [W * 0.5, 10.95, W * 0.3, 0.9, 'BANK', '#c4303a', '#f2efe8', 0.62]]);
  for (const y of [13, 16.2]) for (let i = 0; i < 5; i++) { const x = 0.8 + i * (L - 1.2) / 5; k.box('glass', x, y, 0.01, (L - 1.2) / 5 - 0.9, 1.6, 0.06, '#4a5864'); k.box('plaster', x - 0.2, y + 1.7, 0, (L - 1.2) / 5 - 0.5, 0.12, 0.5, '#d4d5d2'); }
}
/** Things beside the road and in the divider that no list has a field for. Called once, by the sheds. */
const things = (k, S) => {
  planters(k, [[115.5, 121, -18.2, 1.15, 3]]);
  pickets(k, [[466, -18.1, 480.4, -18.4, 1.7, '#e9e8e0']]);
  beds(k, [[236, 246.6, 10.6, 13.8]]);
  stacks(k, [[4, 14.4, -10.9, 1], [15, 22, -9.7, 0.9], [27, 36, -9.7, 0.9]]); lightboxes(k, [16, 60.8, 121.7, 227.8, 256.3, 288.6, 347.3, 444.5]); banners(k, [[103.5, 4.6, '#e2e4e4'], [135, 4.4, '#dfe6ea'], [160.8, 4.4, '#dfe6ea'], [176.8, 4.6, '#8a3a34'], [207, 4.4, '#8a3a34'], [241, 4.6, '#c9d6e2'], [272, 4.6, '#6a2c2a'], [340.5, 4.6, '#6a2c2a']]);
  lattice(k, [[9, 14.3, 8.6], [51.6, 15.6, 9], [104.4, 11.3, 8.2], [171.6, 13.8, 11.2], [223.6, -12.1, 17.2]]); heaps(k, [[47.6, 17.6, 2.6, 1.2, '#75787c'], [221.6, -12.3, 1.3, 0.5, '#c9c6be']]);
  altars(k, [[64.4, 12.3, 1.8, '#e0b84a', '#b5383a', 270], [62.6, 11.3, 1.2, '#a5342e', '#d9b84a', 270], [170.6, 12.1, 2.4, '#8a3a5a', '#a54a6a', 270], [112, 13.1, 1.4, '#a5342e', '#a5342e', 270]]);
  railing(k, [[438.6, -9.7], [448.8, -9.9], [448.8, -6.6], [438.6, -6.4], [438.6, -9.7]]); blocks(k, [[463.6, -11.8, 20], [482, -13.1, 80], [483.8, -13.6, 80]]);
  signs(k, S, [[196.4, 13.1, 1.5, 1.9, 0.5, 'SERVICE REPAIR', '#c9c6b0', '#a5302a', 90, 1], [141.3, 16.5, 1.3, 6, 0.3, 'PETROL', '#d9602c', '#f0f0ea', 0, 1], [241.6, 10.9, 0.9, 4.3, 3.4, 'FUELS', '#dcdedd', '#b5302c', 0, 1], [288, -11.3, 1.5, 1.5, 1.4, 'MEDICINES', '#2a3f9a', '#f0d04a', 0, 1], [353.4, 10.9, 1.2, 2.2, 1.2, 'MATTRESSES', '#1c1e20', '#e4e2da', 0, 1]]);
};

export function kfr1h2(k, S, b, h) { shed(k, b, h, { H: 2.6 }); k.box('wood', 3, 0, 0.4, 2.2, 1.9, 0.08, '#c9a24a'); k.box('paint', 8.6, 0.7, 0.35, 3.4, 1, 0.1, '#d8d6cc'); part(k, -30, 50, () => things(k, S)); }
export function kfr1h5(k, S, b, h) { gablehouse(k, b, h, { H: 2.4, up: 2, c: '#d9dad4', base: '#a9c4d0', windows: [[3.2, 0.9, 0.9, 0.9]] }); }
export function kfr1h6(k, S, b, h) { shed(k, b, h, { H: 2.5, c: '#5a4a40' }); k.box('paint', 0.4, 1.2, 0.5, b.p.length ? 6.4 : 6, 1.3, 0.05, '#2f8a76'); }
export function kfr1h7(k, S, b, h) { glasshouse(k, S, b, h, { floors: 2, gh: 5.5, fh: 5.2, shops: [['WALL PAPER', '#e6e4de', '#a5302a'], ['LIGHTING', '#b5302e', '#f2ece0'], [names.h7c.en, '#5a4420', '#e0b23a'], ['SHOP', '#5a3f8a', '#f0ece4'], ['SHOP', '#2c4a3a', '#ece8dc'], [names.h7d.en, '#6a4028', '#efe2c4']] }); }
export function kfr1h11(k, S, b, h) { lowhouse(k, b, h, { H: 2.6, c: '#dcc994', roofc: '#e0c0ae', panels: [[2.2, 1, 0.9, 0.8], [7.6, 1, 0.9, 0.8]] }); }
export function kfr1h12(k, S, b, h) { longhouse(k, S, b, h, { floors: 5, shops: [['BICYCLES', '#26282c', '#efe9dc'], ['SPORTS WEAR', '#3a2420', '#e8a05a'], [names.h12a.en, '#1e1c1c', '#d9b25a'], ['LIGHTS', '#2a2c2e', '#d5d8da']], boards: [[0.8, 4.7, 4.4, 1.1, 'BICYCLES', '#2a62b8', '#f0f2f4'], [5.8, 4.7, 4, 1.1, 'SPORTS WEAR', '#1f1d20', '#e07a3a'], [10.8, 4.7, 5, 1.1, names.h12a.en, '#1c1a1a', '#d9b25a'], [16.4, 4.7, 4, 1, 'LIGHTS', '#e4e6e4', '#3a4a5a']] }); }
export function kfr1h13(k, S, b, h) { stairtower(k, b, h, 0, { w: 2.9, z: 0, H: 24.9 }); }
export function kfr1h14(k, S, b, h) { longhouse(k, S, b, h, { floors: 5, shops: [['PRINTING', '#3a3c3e', '#efe9dc'], [names.h14a.en, '#e4e2e4', '#5a3f7a'], ['BEAUTY', '#e4e0d4', '#4a7a3a'], [names.h14b.en, '#1c1e20', '#efece4']], boards: [[0.6, 4.7, 3.6, 1.1, 'PRINTING', '#1c1e22', '#8ac24a'], [4.6, 4.7, 4.2, 1.1, names.h14a.en, '#1c1e22', '#e4e2dc'], [9.4, 4.7, 4.6, 1.1, 'BEAUTY', '#dfe2de', '#4a7a3a'], [14.6, 4.7, 5.4, 1.1, names.h14b.en, '#1c1e20', '#efece4'], [1, 8.9, 6.4, 1.2, 'DENTIST', '#23201c', '#e0a83a'], [12, 8.9, 5, 1, 'OFFICES', '#e4e6e4', '#3a4a6a']] }); }
export function kfr1h16(k, S, b, h) { templefront(k, b, h, { gates: [2.2, 13.8] }); k.box('paint', 0.6, 4.35, 0.35, 10.6, 1.05, 0.1, '#c4252e'); k.box('metal', 0.6, 4.3, 0.33, 10.6, 0.05, 0.14, '#5a4a40'); for (const [x, c] of [[4.7, '#cfc9c4'], [8.6, '#d3cdc2']]) { k.box('paint', x, 1, 0.4, 2.7, 2, 0.03, '#b9434a'); k.box('paint', x + 0.12, 1.1, 0.42, 2.46, 1.5, 0.03, c); } part(k, 300, 350, () => things(k, S)); }
export function kfr1h18(k, S, b, h) { framed(k, S, b, h, { gh: 2.8, fh: 3.5, shops: [[names.h18a.en, '#1c1e20', '#efece4'], ['E-SCOOTERS', '#17181a', '#efece4']] }); }
export function kfr1h19(k, S, b, h) { plates(k, S, b, h, { H: 25.4, sign: names.h19a.en }); part(k, 350, 400, () => things(k, S)); }
export function kfr1h23(k, S, b, h) { terraces(k, b, h); }
export function kfr1h30(k, S, b, h) { block(k, S, b, h, { floors: 5, fh: 2.9, panel: [0.3, 6.6], porch: 4.3, sign: 'HOTEL' }); }
export function kfr1h31(k, S, b, h) { pavilion(k, b, h); part(k, 50, 100, () => things(k, S)); }
export function kfr1h32(k, S, b, h) { lowhouse(k, b, h, { H: 2.4, c: '#aeb0b2', panels: [[1.4, 0.4, 0.7, 0.6], [6.2, 0.4, 0.7, 0.6], [11, 0.4, 0.7, 0.6]] }); }
export function kfr1h34(k, S, b, h) { station(k, S, b, h, { c: '#24305f', c2: '#d9602c', n: 3, post: '#d9602c' }); k.box('paint', 0.1, 5.36, -14.9, 20, 0.04, 14.8, '#efede6'); }
export function kfr1h37(k, S, b, h) { bankhouse(k, S, b, h); }
export function kfr1h38(k, S, b, h) { station(k, S, b, h, { eave: 5.2, band: 0.9, c: '#b5302c', c2: '#d9dad8', n: 2, post: '#e4e2dc' }); }
export function kfr1h40(k, S, b, h) { lowhouse(k, b, h, { H: 3.5, up: 2, c: '#c4d8e4', panels: [[0, 0, 2.2, 3.3, '#6fb4d8'], [11.2, 0, 1.8, 3.3, '#6fb4d8'], [2.6, 1.8, 0.9, 1.3], [6.2, 1.8, 0.9, 1.3], [9.8, 1.8, 0.9, 1.3], [2.6, 1.8, 0.9, 0.6, '#d9d6cc'], [6.2, 1.8, 0.9, 0.6, '#d9d6cc'], [9.8, 1.8, 0.9, 0.6, '#d9d6cc']] }); part(k, 250, 300, () => things(k, S)); }
export function kfr1h44(k, S, b, h) { longhouse(k, S, b, h, { floors: 5, gh: 4.2, fh: 3, c: '#e0ddd6', glass: '#39474e', top: '#a5523c', shops: [[names.h44a.en, '#c43032', '#f4f0e8'], ['PERFUME', '#7a2a34', '#f0dcc0'], [names.h44b.en, '#c4302c', '#f0c040'], ['GLASSES', '#c4302c', '#f0c040']], boards: [[0.4, 3.8, 8.4, 1.3, 'MATTRESSES', '#dfe6ec', '#2a5fa8'], [9, 3.8, 9.6, 1.3, 'EYE CLINIC', '#a5282c', '#f0c84a'], [3, 6.9, 3, 0.8, 'OFFICE', '#e8e6e0', '#c4302e'], [7, 6.9, 3, 0.8, 'OFFICE', '#e8e6e0', '#c4302e'], [11, 6.9, 3, 0.8, 'OFFICE', '#e8e6e0', '#c4302e']] }); }
export function kfr1h45(k, S, b, h) { lowhouse(k, b, h, { H: 2.8, up: 2, c: '#8fb0d6', panels: [[0, 0, 12, 0.45, '#8a4a40'], [1.6, 1.1, 0.9, 0.9], [5.8, 1.3, 0.6, 0.8], [9.4, 1.3, 0.6, 0.8]] }); }
export function kfr1h33(k, S, b, h) { raise(k, S, b, h); part(k, 100, 150, () => things(k, S)); }
export function kfr1h35(k, S, b, h) { raise(k, S, b, h); part(k, 150, 200, () => things(k, S)); }
export function kfr1h39(k, S, b, h) { raise(k, S, b, h); part(k, 200, 250, () => things(k, S)); }
export function kfr1h51(k, S, b, h) { raise(k, S, b, h); part(k, 400, 450, () => things(k, S)); }
export function kfr1h50(k, S, b, h) { raise(k, S, b, h); part(k, 450, 500, () => things(k, S)); }
