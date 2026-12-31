// Models of the buildings along Kadri Kambala Road between Kadri Road and the clinic: matched by eye to Street View (May 2025, looked at 2026-12-31), positions A to T in place.json.
// Only what can be seen from the road is built; there are no insides, and backs are plain. The words on the boards are general ones, not the names that hang there; pictures, brands, faces, name plates and signs of companies are left out.
import * as THREE from 'three';
import { on, side, win, slope, glaze, ac, tank, shop, mast, pot, lattice } from '../../route/parts.js';
import { plate, prism, steps, handrail } from '../../route/shape.js';
import { damp, wash } from '../../route/weathering.js';
import { rr, pick, setSeed } from '../../surfaces.js';
import { left, hole, cyl } from '../lcpairoad/kit.js';
import { B, rail, roll } from '../georgefernandes2/kit.js';
import { begin, saddle, disc, tiled, wood, ribbed, leafy, sheet, letters, TILES } from './kit.js';
import { roadAt } from './draw.js';
import { street } from './street.js';

const BLUE = () => pick(['#3f73a3', '#4a80b0', '#386894', '#5488b6', '#43749f']), SLATE = () => pick(['#6f8a9b', '#7f98a7', '#64808f', '#8ba2ae', '#76909f']), NIGHT = () => pick(['#26292c', '#2c2f31', '#222527']);

/** Corner building: blue glass over shops on a raised floor, a basement below it. */
export function kksglass(k, S, b, h, P) {
  street(k, S); const [L, d] = begin(k, b, 9041), W = '#eeebe2', F = 1.3, top = 19.4; k.box('plaster', 0.2, -1.5, -d, L - 0.4, top + 1.3, d - 0.4, W);
  // basement, slab, stairs, rail
  k.box('conc', 0, F - 0.25, -1.4, L, 0.25, 2.5, '#9a9184'); hole(k, 0.3, -0.6, 7, 1.65, -0.35, '#24211f'); for (const x of [0.5, 3.9]) roll(k, x, -0.5, 3, 1.5, -0.3, '#6b6e70'); hole(k, 13.8, -0.6, L - 14.2, 1.65, -0.35, '#24211f'); roll(k, 15, -0.5, 3.2, 1.5, -0.3, '#74777a'); roll(k, 19, -0.5, 3, 1.5, -0.3, '#686b6d');
  steps(k, 'conc', 7.6, 5.8, 3.2, 0, 1.05, F, '#7d5a48', '#5f4236'); for (const x of [7.6, 10.5, 13.4]) handrail(k, [[x, 0.05, 3.2], [x, F, 1.05]], 0.9, { color: '#3a3b3d' }); rail(k, 0.1, 7.5, F, 1.05, 0.95, '#2b2c2e'); rail(k, 13.5, L, F, 1.05, 0.95, '#2b2c2e');
  // shops: glass, wooden shutter, boards
  for (const [x, w, t] of [[0.4, 3.4, 0], [4, 3.3, 'mobile'], [7.6, 1.7, 0], [14.4, 3, 0], [17.6, 3, 'stores'], [20.8, 2.9, 0]]) if (t) shop(k, x, F, w, 2.3, t); else glaze(k, x, F, w, 2.4, 3, 1, { z: -0.36, frame: '#8f9294', glass: '#2b3338' }); k.box('wood', 9.5, F, -0.4, 4.7, 2.4, 0.08, '#6b4330'); for (let x = 9.6; x < 14.2; x += 0.32) k.box('dark', x, F, -0.315, 0.03, 2.4, 0.004, '#3f271c');
  for (const x of [0, 3.8, 7.4, 14.25, 17.45, 20.65, L - 0.3]) k.box('plaster', x, -0.5, -0.4, 0.3, 5.2, 0.42, W);
  for (const [x, y, w, h1, t, bg, fg] of [[0.2, 3.85, 3.5, 0.95, 'TUITION', '#c93f34', '#f4efe2'], [4, 3.85, 3.3, 0.95, 'MOBILES', '#e4c53a', '#26272a'], [7.6, 3.8, 6.6, 1.15, 'LANGUAGE CLASSES', '#2d4a86', '#f2f0ea'], [14.4, 3.85, 3, 0.95, 'TAILOR', '#e9e6dc', '#8a2f3a'], [17.6, 3.85, 3, 0.95, 'STORES', '#3f7a4a', '#f2efdc'], [20.8, 3.85, 2.9, 0.95, 'HAIR', '#5a3f78', '#efe6f4'], [0.2, 4.95, 7.1, 0.95, 'STUDY ABROAD', '#e8e6df', '#b8322f'], [14.4, 4.95, 9.3, 0.85, 'COMPUTERS', '#2b2d30', '#d9b84a']]) B(S, k, x, y, 0.2, w, h1, t, bg, fg);
  k.box('acp', -0.05, 4.8, -0.4, L + 0.1, 0.14, 0.75, '#b9b6ad');
  // curtain wall
  const y0 = 5.95, nx = 16, ny = 9, cw = (L - 0.3) / nx, ch = (top - y0) / ny, wall = (n, W0) => { for (let i = 0; i < n; i++) for (let j = 0; j < ny; j++) { const x = 0.15 + i * W0, y = y0 + j * ch; k.box('glass', x + 0.03, y + 0.03, -0.12, W0 - 0.06, ch - 0.06, 0.05, SLATE()); if (rr(0, 1) < 0.07) k.box('glass', x + 0.08, y + 0.1, 0.02, W0 - 0.16, ch - 0.25, 0.04, '#93aab8', [-0.35, 0, 0]); } for (let i = 0; i <= n; i++) k.box('acp', 0.13 + i * W0, y0, -0.1, 0.05, top - y0, 0.09, '#8f9ca3'); for (let j = 0; j <= ny; j++) k.box('acp', 0.13, y0 + j * ch - 0.02, -0.1, n * W0, 0.05, 0.09, '#8f9ca3'); };
  k.box('dark', 0.1, y0, -0.45, L - 0.2, top - y0, 0.3, '#33424c'); wall(nx, cw); k.box('acp', 0, top, -d, L, 0.45, d + 0.05, '#c9ccca');
  side(k, L, () => { k.box('dark', 0.1, y0, -0.45, d - 0.6, top - y0, 0.3, '#33424c'); wall(5, (d - 0.6) / 5); wash(k, 0.02, -0.4, 0.003 - 0.2, d - 0.4, 3.2, W, { splash: 0.6, mildew: 0.35, seed: 4 }); for (let i = 0; i < 5; i++) S.add(k.m, 0.35 + i * 1.18, 1.75, -0.17, 1.05, 1, { t: pick(['CLASSES', 'ROOMS', 'MUSIC', 'DANCE']), bg: pick(['#c9a24a', '#a8423a', '#dcd8cc', '#4a6a86']), fg: pick(['#26272a', '#3a2620']), unlit: true }); B(S, k, 0.1, 2.95, -0.02, d - 0.6, 1.05, 'HAIR AND BEAUTY', '#5a3f78', '#efe6f4'); k.box('conc', -0.2, 4.4, -0.4, d, 0.16, 0.8, '#b9b2a4'); for (let y = 4.62; y < 5.6; y += 0.13) k.box('metal', 0.2, y, -0.2, d - 0.8, 0.05, 0.14, '#2b2c2e'); });
  left(k, d, () => { S.add(k.m, 0.3, 6.5, 0.02 - 0.18, d - 1, 9, { t: 'JEWELLERY', bg: '#7a2430', fg: '#e6c25a', unlit: true }); });
  for (const x of [5, 18]) tank(k, x, top + 0.4, -4, 0.7, 1.4); mast(k, 11, top + 0.4, -4, 7, 1.2);
}

/** Offices behind a deep concrete grid; the ground floor stands back. */
export function kkscream(k, S, b) {
  const [L, d] = begin(k, b, 9042), C = '#efe8cf', C2 = '#e2dabd', Y = [5.35, 8.5, 11.65, 14.8, 17.95]; k.box('plaster', 0, 4.1, -d, L, 15, d - 0.9, C); k.box('plaster', 0.3, -0.6, -d, L - 0.6, 4.9, d - 0.9, C); wash(k, 0.3, -0.3, -0.892, L - 0.6, 4.2, C, { splash: 0.5, mildew: 0.4, seed: 6 });
  roll(k, 6.4, -0.25, 2.5, 1.75, -0.84, '#8a5a4a'); hole(k, 3.95, -0.05, 1.6, 1.75, -0.86, '#2b2725'); win(k, 1.5, 1.9, 2.5, 1.1, { nx: 4, z: -0.86, frame: '#7a7368' }); B(S, k, 6, 1.75, -0.7, 2.5, 0.75, 'OFFICES', '#26272a', '#d9d6cc'); ac(k, 8.7, 2.85, -0.86); ac(k, L - 1.05, 1.9, -0.86);
  k.box('conc', -0.2, 3.85, -1.2, L + 0.4, 0.55, 1.5, C2); damp(k, 0, 3.86, 0.302, L, -0.5, '#6b5a3c', 0.5); damp(k, 0, 4.38, 0.302, L, 0.5, '#5f5138', 0.8);
  const n = 6, w = L / n; for (const [f, y] of Y.entries()) { for (let i = 0; i < n; i++) { k.box('dark', i * w + 0.12, y, -0.88, w - 0.24, 1.35, 0.04, '#2a2723'); k.box('glass', i * w + 0.16, y + 0.05, -0.85, w - 0.32, 1.25, 0.03, NIGHT()); k.box('metal', i * w + w / 2 - 0.02, y, -0.83, 0.04, 1.3, 0.03, '#8a857a'); if (f < 4 && rr(0, 1) < 0.22) ac(k, i * w + 0.25, y - 0.9, -0.86); } k.box('plaster', 0, y - 0.98, -0.95, L, 0.86, 0.95, C); k.box('conc', 0, y - 0.14, -0.95, L, 0.14, 1.05, C2); wash(k, 0, y - 0.97, 0.003, L, 0.84, C, { mildew: 0.45, splash: 0.15, fade: 0.6, seed: 20 + f, soot: '#6b5030' }); damp(k, 0, y - 0.14, 0.008, L, 0.55, '#8a6a44', 0.4); }
  for (let i = 0; i <= n; i++) { k.box('plaster', Math.min(L - 0.16, Math.max(0, i * w - 0.08)), 4.35, -0.95, 0.16, 15.1, 1.12, i % 2 ? C : C2); } k.box('plaster', 0, 19.1, -d, L, 0.4, d + 0.1, C2);
  side(k, L, () => { for (const y of Y) for (let x = 2.4; x < d - 2; x += 3.3) { win(k, x, y, 1.5, 1.2, { nx: 3, z: 0.02, frame: '#8a8478' }); k.box('conc', x - 0.15, y + 1.3, 0, 1.8, 0.08, 0.45, C2); } wash(k, 0, -0.4, 0.004, d - 1, 5, C, { splash: 0.8, seed: 9 }); damp(k, 0, 19, 0.01, d, 3, '#7a6444', 0.6); });
  left(k, d, () => { for (const y of Y) for (let x = 1.4; x < d - 2; x += 3.3) win(k, x, y, 1.4, 1.2, { nx: 3, z: 0.02, frame: '#8a8478' }); damp(k, 0, 19, 0.01, d, 3, '#7a6444', 0.6); });
  // sheet roof on posts
  slope(k, 'sheet', -0.8, L + 0.8, 19.95, 0.7, 21.3, -d / 2, 0.06, '#5b4d44'); slope(k, 'sheet', -0.8, L + 0.8, 19.95, -d - 0.5, 21.3, -d / 2, 0.06, '#54473f'); for (const x of [0.2, L / 2, L - 0.2]) for (const z of [-0.1, -d + 0.4]) k.box('metal', x - 0.04, 19.4, z - 0.04, 0.08, 0.65, 0.08, '#4a4038'); k.box('dark', 0.2, 19.5, -d + 0.5, L - 0.4, 0.6, d - 1.2, '#3b342e');
}

/** White house: wide low gable, balcony, red tiled porch, garage. */
export function kkswhite(k, S, b, h, P) {
  const [L, d] = begin(k, b, 9043), W = '#ffffff', R = [4.6, 7.4]; plate(k, 'plaster', [[0, -0.8], [L, -0.8], [L, 4.9], [R[0], 7.25], [0, 5.7]], -d, 0, W); wash(k, 0, -0.5, 0.004, L, 5.2, W, { splash: 0.3, mildew: 0.1, fade: 0.1, seed: 2 }); saddle(k, 'conc', [-0.9, 5.45], R, [L + 1, 4.6], -d - 0.4, 0.9, 0.16, '#f4f3ee'); damp(k, 0, 5.4, 0.92, 4.5, 0.2, '#6f6a5e', 0.4);
  wood(k, 1, 3.4, 1.9, 1.5, 4, 0.02); k.box('plaster', 4.4, 2.93, 0.004, 5, 2.1, 0.02, '#a5623f'); hole(k, 5.6, 2.95, 1, 2.05, 0.05, '#4a2e22'); wood(k, 7, 3.4, 2, 1.4, 4, 0.02); wood(k, 10.6, 3.2, 1.8, 1.2, 3, 0.02); wood(k, 1.2, 0.7, 2, 1.4, 4, 0.02); hole(k, 4.4, 0, 1.1, 2.1, 0.02, '#8a5236'); wood(k, 6.2, 0.7, 2.2, 1.4, 4, 0.02);
  // balcony with its flowers and pergola
  k.box('conc', 4.2, 2.75, 0, 5.4, 0.18, 1.35, '#f4f3ee'); rail(k, 4.3, 9.5, 2.93, 1.3, 0.9, '#4a3a32'); leafy(k, 4.4, 9.4, 3.05, 1.25, ['#5f8a42', '#4f7a3a', '#c9506a', '#d97a9a', '#6b9a4a'], 50); for (const x of [4.3, 9.4]) k.box('plaster', x, 2.9, 1.15, 0.14, 2.1, 0.14, W); for (let i = 0; i < 7; i++) k.box('plaster', 4.2 + i * 0.85, 5, 0, 0.1, 0.16, 1.5, W);
  tiled(k, [[3.6, 1.95, 2.5], [L - 1.2, 1.95, 2.5], [L - 1.2, 3, 0.02], [3.6, 3, 0.02]], '#c4664c'); for (const x of [3.8, 7.6, L - 1.5]) k.box('plaster', x, -0.6, 2.05, 0.28, 2.65, 0.28, W);
  roll(k, 10.4, -0.1, 2.9, 2.2, 0.04, '#b9b6ad'); k.box('plaster', L - 0.2, -0.6, -d + 1, 4.4, 5.4, 5, W); k.box('plaster', L + 0.6, 4.8, -d + 2, 2.6, 1.9, 2.6, W); damp(k, L + 0.6, 6.6, -d + 4.61, 2.6, 1.2, '#6f6a5e', 0.8); tank(k, L + 3.7, 4.8, -d + 3, 0.5, 1.1);
  for (let i = 0; i < 6; i++) pot(k, P, 1 + i * 0.7, -0.1, 0.8, 0.8, 'broad'); side(k, L, () => { for (const x of [2, 6]) wood(k, x, 0.8, 1.6, 1.3, 3, 0.02); }); left(k, d, () => { for (const y of [0.8, 3.5]) for (const x of [2, 6.4]) wood(k, x, y, 1.6, 1.3, 3, 0.02); });
}

/** A long tiled house whose ridge runs along the street; g = its floor, yE, yR = eave and ridge over the road. */
function longhouse(k, L, d, g, yE, yR, C, o = {}) {
  { const f = o.cut ?? L; k.box('plaster', 0, g - 0.6, -d, f, yE - g + 0.5, d, C); if (o.cut) { k.box('plaster', f, g - 0.6, -d, L - f, yE - g + 0.5, d - 1.9, C); k.box('plaster', L - 0.14, g - 0.6, -1.9, 0.14, yE - g + 0.2, 1.65, C); } wash(k, 0, g, 0.004, f, yE - g, C, { splash: 0.6, mildew: 0.45, seed: 5, soot: '#6b6250' }); } { const cut = o.cut ?? L + 0.6, t = (0.35 + 1.75) / (0.35 + d / 2), yc = yE - 0.02 + (yR - yE + 0.02) * t; tiled(k, [[-0.6, yE - 0.02, 0.35], [cut, yE - 0.02, 0.35], [cut, yR, -d / 2], [-0.6, yR, -d / 2]], TILES[1]); if (o.cut) tiled(k, [[cut, yc, -1.75], [L + 0.6, yc, -1.75], [L + 0.6, yR, -d / 2], [cut, yR, -d / 2]], TILES[0]); } tiled(k, [[L + 0.6, yE - 0.18, -d - 0.75], [-0.6, yE - 0.18, -d - 0.75], [-0.6, yR, -d / 2], [L + 0.6, yR, -d / 2]], TILES[2]); k.tube('tile', [[-0.6, yR + 0.08, -d / 2], [L + 0.6, yR + 0.08, -d / 2]], 0.13, '#8a4a34', 7);
  for (const f of [side, left]) f(k, f === side ? L : d, () => { plate(k, 'plaster', [[0, yE - 0.1], [d, yE - 0.1], [d / 2, yR - 0.05]], -0.2, 0, C); wash(k, 0, g, 0.004, d, yE - g, C, { splash: 0.6, mildew: 0.4, seed: 8, soot: '#6b6250' }); for (const x of [d / 2 - 0.9, d / 2 + 0.6]) hole(k, x, yE + 0.55, 0.28, 0.4, 0.02); if (o.blue) win(k, 2.2, g + 0.9, 1.3, 1.1, { nx: 3, z: 0.03, frame: '#4a7aa0' }); });
}
export function kkstiled(k, S, b) { const [L, d] = begin(k, b, 9044); longhouse(k, L, d, -1.35, 0.8, 2.75, '#e9ddb0', { blue: true }); for (const x of [1.6, 5.4, 10.6]) wood(k, x, -0.7, 1.3, 1, 3, 0.02, '#6b4a36'); hole(k, 8, -1.3, 1, 1.8, 0.02, '#4a3226'); for (const [x, z] of [[4, -2.4], [9.6, -1.6]]) k.box('paint', x, 1.5 - z * -0.0 + (-z) * 0.12, z, 0.5, 0.04, 0.7, '#6f7a80', [0.43, 0, 0]); }

/** Second tiled house; a lean-to of red sheets reaches to the walk. */
export function kkslean(k, S, b) {
  const [L, d] = begin(k, b, 9045), C = '#e9ddb0'; longhouse(k, L, d, -1.2, 1.05, 3.2, C, { cut: 4.4 }); wood(k, 1.4, -0.4, 1.2, 1, 3, 0.02, '#6b4a36');
  ribbed(k, 4.2, L + 0.2, 0.62, 0.35, 1.72, -1.95, '#b4604e', 0.22); k.box('plaster', 4.4, -0.5, -0.25, L - 4.4, 0.95, 0.14, '#e6dcbc'); for (const x of [4.3, 6.6, 8.9, L]) k.box('conc', x - 0.06, -0.4, -0.28, 0.13, 1.1, 0.2, '#8f8674'); hole(k, 4.5, 0.45, L - 4.7, 0.25, -0.3, '#2b2521'); damp(k, 4.4, 0.42, -0.105, L - 4.4, 0.8, '#6b5a40', 0.6);
}

/** Yellow boarded house with solar panels and a corner room of dark glass. */
export function kksyellow(k, S, b) {
  const [L, d] = begin(k, b, 9046), Y = '#f6e3b0', BR = '#8a6250'; plate(k, 'plaster', [[0, -0.6], [L, -0.6], [L, 4.6], [13.2, 5.1], [9.3, 7.4], [5, 5.6], [3.2, 5.3], [1.6, 6.2], [0, 5.4]], -d, 0, Y); for (let y = 0.2; y < 5; y += 0.24) k.box('dark', 0, y, 0.002, L, 0.02, 0.006, '#d9c48e');
  saddle(k, 'sheet', [-0.7, 5.05], [1.6, 6.35], [3.9, 5.05], -d, 0.8, 0.08, '#6b4a3a'); saddle(k, 'sheet', [3.6, 4.95], [9.3, 7.6], [L + 0.4, 4.65], -d, 0.9, 0.1, '#7a4a3a'); k.box('plaster', 0, 2.75, 0, L, 0.16, 0.1, BR); for (const x of [0, 4.2, 13.1, L - 0.2]) k.box('plaster', x, -0.6, 0, 0.2, 5.6, 0.1, BR);
  for (const x of [0.7, 5, 7.1, 9.2, 11.2]) wood(k, x, 3.3, x < 1 ? 2 : 1.7, 1.3, x < 1 ? 4 : 3, 0.03); for (const x of [5, 9.6]) wood(k, x, 0.7, 2, 1.4, 4, 0.03); hole(k, 7.7, 0, 1.2, 2.2, 0.03, '#4a2e22'); roll(k, 0.7, 0, 2.6, 2.1, 0.04, '#7f98a0');
  // scalloped awning, tiled porch
  slope(k, 'paint', 0.4, 3.9, 2.3, 1, 2.8, 0.05, 0.04, '#b8473c'); for (let i = 0; i < 9; i++) disc(k, 'paint', 0.6 + i * 0.39, 2.28, 1, 0.19, 0.03, i % 2 ? '#e6dcc4' : '#b8473c', 12); tiled(k, [[4, 1.95, 2.7], [13.4, 1.95, 2.7], [13.4, 2.95, 0.05], [4, 2.95, 0.05]], '#c0644e'); for (const x of [4.3, 8.6, 13]) k.box('plaster', x, -0.6, 2.3, 0.3, 2.65, 0.3, Y);
  // corner room of glass
  k.box('dark', 13.2, 2.2, -2, L - 13.2, 2.7, 4.4, '#1f1d1b'); glaze(k, 13.2, 2.2, L - 13.2, 2.7, 4, 2, { z: 2.45, frame: '#2b2826', glass: '#26313a' }); side(k, L, () => { glaze(k, -2.4, 2.2, 4.4, 2.7, 4, 2, { z: 0.05, frame: '#2b2826', glass: '#2b363e' }); for (const x of [3, 6]) wood(k, x, 0.8, 1.6, 1.3, 3, 0.03); }); k.box('plaster', 13, 4.85, -2, L - 12.8, 0.2, 4.7, BR); k.box('plaster', 13.2, -0.6, -1.9, L - 13.2, 2.8, 4.1, Y); roll(k, 13.7, 0, 2.8, 2, 2.24, '#8f8a7c');
  // solar panels on the south slope of the main roof
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) k.box('paint', 5 + i * 1.05, 5.72 + i * 0.49, -2.6 - j * 1.9, 1.02, 0.05, 1.8, '#1d2a48', [0, 0, 0.435]); mast(k, 12, 5.6, -5, 2.2, 0.3);
}

/** Pink house with a mouldy parapet and a small shop at its north end. */
export function kkspink(k, S, b) {
  const [L, d] = begin(k, b, 9047), C = '#f3d0bb', g = 0; k.box('plaster', 0, g - 0.8, -d, L, 5.2, d, C); k.box('conc', -0.15, 3.35, -d, L + 0.3, 0.16, d + 0.5, '#b9a08c'); k.box('plaster', 0, 3.5, -0.2, L, 1, 0.22, C); wash(k, 0, 3.5, 0.024, L, 1, C, { mildew: 1, splash: 0.4, fade: 0.8, seed: 3, soot: '#4a443b', blotch: 0.9 }); damp(k, 0, 4.48, 0.03, L, 0.6, '#6b5f52', 0.35); wash(k, 0, -0.3, 0.004, 9.2, 3.6, C, { mildew: 0.25, splash: 0.7, seed: 4 });
  for (const x of [0.8, 3.2]) { win(k, x, 1.1, 1.4, 1.3, { nx: 3, z: 0.03, frame: '#8a5a44' }); k.box('conc', x - 0.2, 2.5, 0, 1.8, 0.1, 0.55, '#b0957f'); for (let q = 0; q < 6; q++) k.box('metal', x + 0.15 + q * 0.22, 1.1, 0.07, 0.02, 1.3, 0.02, '#4a3a32'); }
  // porch behind bars
  hole(k, 5.6, -0.1, 3, 2.7, 0.02, '#3a2c26'); for (let x = 5.7; x < 8.6; x += 0.17) k.box('metal', x, 0, 0.1, 0.03, 2.5, 0.03, '#4a4440'); for (const y of [0.1, 1.2, 2.45]) k.box('metal', 5.6, y, 0.09, 3, 0.05, 0.05, '#4a4440'); k.box('plaster', 5.3, -0.4, 0, 0.3, 3.8, 0.35, C);
  // shop, up to the walk
  const x0 = 9; k.box('plaster', x0, -0.6, 0, L - x0, 3.7, 1.15, '#e8c6ac'); for (let i = 0; i < 6; i++) { k.box('metal', x0 + 0.35 + i * 0.5, 0.1, 1.16 + (i % 2) * 0.03, 0.48, 1.25, 0.05, pick(['#a8603c', '#b0683f', '#9c5838'])); k.box('dark', x0 + 0.35 + i * 0.5, 1.35, 1.16, 0.48, 0.9, 0.03, '#34363c'); for (const q of [0, 0.45]) k.box('metal', x0 + 0.35 + i * 0.5 + q, 1.35, 1.18, 0.04, 0.9, 0.04, '#a8603c'); k.box('metal', x0 + 0.35 + i * 0.5, 1.78, 1.18, 0.48, 0.04, 0.04, '#a8603c'); } B(S, k, x0 + 0.1, 2.35, 1.3, L - x0 - 0.2, 0.6, 'STORES', '#2d5a9a', '#f2f0ea'); S.add(k.m, x0 + 0.2, 3.05, 1.2, 2.9, 0.75, { t: 'TEA', bg: '#e2d23a', fg: '#a8322f', unlit: true }); slope(k, 'sheet', x0 - 0.2, L + 0.2, 2.95, 2, 3.2, 1, 0.04, '#8d8a83');
  tank(k, 2.4, 3.5, -3, 0.6, 1.2); tank(k, 7, 3.5, -4, 0.55, 1.1); disc(k, 'metal', 5.4, 4.9, -0.8, 0.4, 0.05, '#b9bbb9'); side(k, L, () => { wash(k, 0, 0.8, 0.012, d, 3.5, C, { mildew: 0.9, splash: 0, fade: 0.4, seed: 14, soot: '#5b5146', blotch: 0.9 }); win(k, 3, 1.1, 1.3, 1.2, { nx: 3, z: 0.03, frame: '#8a5a44' }); }); left(k, d, () => { wash(k, 0, 0.8, 0.012, d, 3.5, C, { mildew: 0.9, splash: 0, fade: 0.4, seed: 14, soot: '#5b5146', blotch: 0.9 }); win(k, 3, 1.1, 1.3, 1.2, { nx: 3, z: 0.03, frame: '#8a5a44' }); });
}

/** Pale yellow cube without a window to the road, a porch behind bars beside it, a tilted sheet roof over both. */
export function kkspale(k, S, b) {
  const [L, d] = begin(k, b, 9048), C = '#f4e8bd', RED = '#a5493f'; k.box('plaster', 0, -0.7, -d, 4.4, 3.9, d, C); wash(k, 0, -0.3, 0.004, 4.4, 3.3, C, { splash: 0.5, mildew: 0.2, seed: 7 }); k.box('plaster', -0.08, 2.95, -d, 4.56, 0.12, d + 0.1, RED); k.box('plaster', -0.03, 3.07, -d, 4.46, 0.45, d + 0.05, C); k.box('plaster', 4.2, -0.7, -d, L - 4.2, 3.6, d - 2.4, C); wood(k, 5, 0.8, 1.4, 1.3, 3, -2.36);
  // porch: band of arrows, bars
  k.box('plaster', 4.4, 2.35, -0.25, L - 4.4, 0.6, 0.22, RED); for (let i = 0, m = Math.floor((L - 4.6) / 0.34); i < m; i++) for (const s of [-1, 1]) k.add('paint', (() => { const g = new THREE.BoxGeometry(0.3, 0.09, 0.02); g.rotateZ(s * 0.8); g.translate(4.72 + i * 0.34, 2.65 + s * 0.1, -0.015); return g; })(), '#efe6c8');
  for (let x = 4.5; x < L; x += 0.15) k.box('metal', x, 0, -0.14, 0.022, 2.35, 0.022, '#5a4f46'); for (const y of [0.1, 0.8, 1.6]) k.box('metal', 4.4, y, -0.15, L - 4.4, 0.04, 0.04, '#5a4f46');
  // roof: low in the south, high in the north
  const y = (x) => 3.95 + (x + 1.6) * 0.2, X = [-1.6, L + 1.2]; sheet(k, 'sheet', [[X[0], y(X[0]), 1.2], [X[1], y(X[1]), 1.2], [X[1], y(X[1]), -d - 0.6], [X[0], y(X[0]), -d - 0.6]], '#a08a7c', 0.05); for (let z = 1.1; z > -d - 0.6; z -= 1.5) k.tube('metal', [[X[0], y(X[0]) - 0.05, z], [X[1], y(X[1]) - 0.05, z]], 0.035, '#6b6258', 4); for (let x = X[0] + 0.1; x < X[1]; x += 1.7) k.tube('metal', [[x, y(x) - 0.08, 1.15], [x, y(x) - 0.08, -d - 0.5]], 0.025, '#6b6258', 4);
  for (const [x, z, a] of [[0.2, -0.3, 3.4], [0.2, -d + 0.3, 3.4], [L + 0.3, 0.6, -0.3], [L + 0.3, -d + 0.3, 2.8], [4.2, -0.3, 3.4]]) k.tube('metal', [[x, a, z], [x, y(x), z]], 0.045, '#6b6258', 6); tank(k, 5.6, 2.9, -3.4, 0.6, 1.1);
}

/** Low tiled house with a wide roof of red sheets down to the wall at the walk. */
export function kksred(k, S, b) {
  const [L, d] = begin(k, b, 9049), C = '#f3e6ae'; k.box('plaster', 0, -0.7, -d, L, 3.6, d - 1.6, C); wash(k, 0, -0.3, -1.596, L, 2.6, C, { splash: 0.6, mildew: 0.3, seed: 7 }); wood(k, 1, 0.7, 1.5, 1.2, 3, -1.58); hole(k, 3.6, 0, 1, 2, -1.58, '#4a2e22'); wood(k, 5.6, 0.7, 1.5, 1.2, 3, -1.58);
  tiled(k, [[-0.4, 2.7, -2.4], [L + 0.4, 2.7, -2.4], [L - 1.6, 5.7, -d / 2 - 1], [1.6, 5.7, -d / 2 - 1]], TILES[1]); tiled(k, [[L + 0.4, 2.7, -d - 0.5], [-0.4, 2.7, -d - 0.5], [1.6, 5.7, -d / 2 - 1], [L - 1.6, 5.7, -d / 2 - 1]], TILES[2]); for (const s of [0, 1]) { const x = s ? L + 0.4 : -0.4, q = s ? L - 1.6 : 1.6; plate(k, 'plaster', [[0, 0], [0.01, 0], [0.01, 0.01]], 0, 0.01, C); const P4 = [[x, 2.7, s ? -2.4 : -d - 0.5], [x, 2.7, s ? -d - 0.5 : -2.4], [q, 5.7, -d / 2 - 1], [q, 5.7, -d / 2 - 1 + 0.01]]; tiled(k, P4, TILES[0]); }
  ribbed(k, -0.3, L + 0.3, 2.05, 1.7, 3.1, -2.6, '#bd5c4e', 0.24); k.box('metal', -0.3, 1.94, 1.68, L + 0.6, 0.12, 0.05, '#8f3a32'); for (const x of [0.2, 2.8, 5.4, L - 0.2]) k.tube('metal', [[x, -0.4, 1.35], [x, 2.1, 1.35]], 0.045, '#6b6258', 6); k.tube('paint', [[L - 0.1, 2, 1.62], [L - 0.1, -0.1, 1.45]], 0.055, '#e4e2dc', 7); k.box('paint', -0.3, 1.86, 1.72, L + 0.6, 0.13, 0.13, '#dcdad2');
}

/** Low orange house with shutters, white and red sheets over the walk. */
export function kksorange(k, S, b) {
  const [L, d] = begin(k, b, 9050), C = '#eab08e', m = 3.1; k.box('plaster', 0, -0.6, -d, L, 2.9, d, C); wash(k, 0, -0.3, 0.004, L, 2.6, C, { splash: 0.9, mildew: 0.35, seed: 11, soot: '#4a382e', mud: '#5b4030' }); for (const x of [1.4]) { k.box('metal', x, 0.75, 0.01, 1.3, 1.1, 0.05, '#7f4c38'); for (let q = 0; q < 3; q++) k.box('dark', x + 0.42 * q + 0.02, 0.78, 0.062, 0.03, 1.04, 0.004, '#3a241a'); } S.add(k.m, 0.2, 0.35, 0.03, 0.95, 0.5, { t: 'TO LET', bg: '#dcd3ba', fg: '#5b4a3a', unlit: true });
  ribbed(k, -0.2, m, 2.02, 0.75, 2.45, -0.4, '#d9d7d0', 0.2); ribbed(k, m, L + 0.2, 1.72, 0.7, 2.4, -0.8, '#bd6452', 0.22); win(k, 4.2, 0.7, 1.2, 0.9, { nx: 3, z: 0.03, frame: '#6b4330' });
  tiled(k, [[-0.4, 2.3, 0], [L + 0.3, 2.3, 0], [L - 1.6, 3.6, -d / 2], [0.8, 3.6, -d / 2]], TILES[0]); tiled(k, [[L + 0.3, 2.3, -d - 0.4], [-0.4, 2.3, -d - 0.4], [0.8, 3.6, -d / 2], [L - 1.6, 3.6, -d / 2]], TILES[2]); tiled(k, [[L + 0.3, 2.3, 0], [L + 0.3, 2.3, -d - 0.4], [L - 1.6, 3.6, -d / 2 - 0.01], [L - 1.6, 3.6, -d / 2]], TILES[1]); tiled(k, [[-0.4, 2.3, -d - 0.4], [-0.4, 2.3, 0], [0.8, 3.6, -d / 2], [0.8, 3.6, -d / 2 - 0.01]], TILES[1]);
}

/** Glass pavilion of the clinic. */
export function kksclinic(k, S, b, h, P) {
  const [L, d] = begin(k, b, 9051), F = '#2b2d30'; k.box('conc', -0.6, -0.6, -d, L + 1.2, 0.75, d + 1.4, '#a09c94'); k.box('dark', 0.1, 0.1, -d, L - 0.2, 3.5, d - 0.15, '#2a2c2e'); glaze(k, 0, 0.15, L, 3.35, 8, 2, { z: -0.08, frame: F, glass: '#38464e', t: 0.1 }); side(k, L, () => glaze(k, 0, 0.15, d, 3.35, 5, 2, { z: -0.05, frame: F, glass: '#33414a', t: 0.1 })); left(k, d, () => glaze(k, 0, 0.15, d, 3.35, 5, 2, { z: -0.05, frame: F, glass: '#33414a', t: 0.1 }));
  k.box('acp', -0.9, 3.55, -d - 0.5, L + 1.8, 0.5, d + 1.6, '#d6d6d2'); k.box('acp', -0.92, 3.5, 1.06, L + 1.84, 0.06, 0.06, F); B(S, k, 3.4, 2.75, 0.06, 4.6, 0.6, 'CLINIC', F, '#e6e8e8'); for (let i = 0; i < 5; i++) pot(k, P, 0.6 + i * 0.9, 0.15, 0.7, 0.9, 'broad');
}
export function kkscabin(k, S, b) { const [L, d] = begin(k, b, 9052), W = '#ecebe7'; k.box('paint', 0, -0.4, -d, L, 2.95, d, W); k.box('paint', -0.35, 2.5, -d - 0.3, L + 0.7, 0.14, d + 0.75, '#d9d8d3'); for (const f of [0, 1]) { const go = () => { hole(k, 0.35, 1, 1.45, 1, 0.02, '#23282c'); win(k, 0.35, 1, 1.45, 1, { nx: 2, z: 0.02, frame: '#c9ccca', glass: '#39474f' }); }; if (f) side(k, L, go); else go(); } B(S, k, -0.1, 2.75, 0.3, L + 0.2, 0.95, 'CLINIC', '#ecebe7', '#2d5a8a'); }

/** High flats: upright bands of beige, white and olive, dark balconies between them. */
function tower(k, p, H, seed) {
  setSeed(seed); const y = roadAt(p[0][1]), o = p[0], F = 3.2; k.frame(o[0], y, o[1], 0); prism(k, 'plaster', p.map(([e, n]) => [e - o[0], -(n - o[1])]), -2, H, '#cdc6b4'); prism(k, 'plaster', p.map(([e, n]) => [(e - o[0]) * 0.5 - 6, -(n - o[1]) * 0.5 - 8]), H, H + 5, '#d6d1c2');
  for (let i = 0; i < p.length; i++) { const L = on(k, p[i], p[(i + 1) % p.length], y), n = Math.max(1, Math.round(L / 7.6)), w = L / n; for (let j = 0; j < n; j++) { const x = j * w; k.box('dark', x + 0.6, 4, 0, w * 0.5, H - 6, 0.06, '#3f3f3d'); k.box('plaster', x + w * 0.5 + 0.7, 0, 0, w * 0.2, H + (j % 2 ? 1.6 : 0), 0.7, pick(['#7f8064', '#8a8a6c'])); k.box('plaster', x - 0.35, 0, 0, 0.8, H + 0.8, 1.3, '#ebe8df'); k.box('glass', x + w * 0.74 + 0.6, 4, 0.02, w * 0.16, H - 6, 0.05, '#4a5a64'); for (let f = 1; f * F + 1 < H; f++) { const v = f * F + 0.6; k.box('plaster', x + 0.45, v, 0, w * 0.5 + 0.3, 0.95, 1.15, f % 6 === 5 ? '#c9b48e' : '#e2ddd0'); k.box('plaster', x + w * 0.72 + 0.5, v, 0, w * 0.2, 0.9, 0.1, '#cdc6b4'); if (rr(0, 1) < 0.3) k.box('glass', x + 0.9, v + 1, 0.07, w * 0.2, 1.7, 0.03, '#5b6a72'); } } }
}
export function kkstowera(k, S, b) { tower(k, b.p, 72, 9053); }
export function kkstowerb(k, S, b) { tower(k, b.p, 72, 9054); }

/** Orange house with a room that stands out, under a very large green sheet roof on steel. */
export function kksgreen(k, S, b) {
  const [L, d] = begin(k, b, 9055), O = '#f0b98a', V = '#8a6476'; k.box('plaster', 0, -0.6, -d, L, 6.4, d, O); wash(k, 0, -0.3, 0.004, L, 3, O, { splash: 0.8, seed: 3 }); k.box('plaster', 3.4, 2.75, 0, 5.2, 3.1, 1.5, '#f3c096'); k.box('plaster', 3.3, 2.6, 0, 5.4, 0.18, 1.6, V); k.box('plaster', 3.3, 5.8, 0, 5.4, 0.18, 1.6, V); for (const x of [3.36, 8.46]) k.box('plaster', x, 2.7, 1.38, 0.18, 3.1, 0.16, V); win(k, 4.4, 3.5, 3.2, 1.5, { nx: 4, z: 1.54, frame: '#6b4a5a' }); k.box('plaster', 4.2, 5.1, 1.5, 3.6, 0.1, 0.5, V);
  win(k, 0.9, 3.5, 1.6, 1.4, { nx: 3, z: 0.03, frame: '#6b4a5a' }); win(k, 0.9, 0.9, 1.6, 1.3, { nx: 3, z: 0.03, frame: '#6b4a5a' }); win(k, 6, 0.9, 1.9, 1.3, { nx: 3, z: 0.03, frame: '#6b4a5a' }); hole(k, 4, 0, 1.1, 2.2, 0.03, '#4a2e22'); k.box('plaster', -0.1, 2.75, -d, L + 0.2, 0.16, d + 0.25, V); k.box('plaster', -0.15, 5.7, -d, L + 0.3, 0.2, d + 0.3, V);
  left(k, d, () => { for (const y of [0.9, 3.5]) for (const x of [1.8, 5.4, 9.6]) { win(k, x, y, 1.6, 1.35, { nx: 3, z: 0.03, frame: '#6b4a5a' }); k.box('plaster', x - 0.2, y + 1.5, 0, 2, 0.1, 0.5, V); } for (const [x, y] of [[4, 2.95], [7.6, 3.6], [8, 2.95]]) ac(k, x, y, 0.02); damp(k, 0, 5.6, 0.02, d, 0.8, '#b0805c', 0.25); steps(k, 'conc', 0.2, 1.1, 5.4, 0, 0.6, 2.9, '#a89c8a'); rail(k, 0.2, 2.6, 2.9, 1.1, 0.9, '#8a8478'); });
  side(k, L, () => { for (const y of [0.9, 3.5]) for (const x of [2, 6, 10]) win(k, x, y, 1.6, 1.35, { nx: 3, z: 0.03 }); });
  const G = '#7f9087', A = [-1.9, 6.9], R = [4.6, 11.3], Z = [L + 1.7, 7.4]; saddle(k, 'sheet', A, R, Z, -d - 1.4, 2.3, 0.05, G); for (let z = 2.1; z > -d - 1.4; z -= 1.6) { k.tube('metal', [[A[0], A[1] - 0.05, z], [R[0], R[1] - 0.05, z], [Z[0], Z[1] - 0.05, z]], 0.04, '#6b7a70', 4); k.tube('metal', [[0, 8.1, z], [L, 8.1, z]], 0.035, '#6b7a70', 4); } for (const x of [0.1, 4.6, L - 0.1]) for (const z of [0, -d / 2, -d]) k.box('metal', x - 0.05, 5.8, z - 0.05, 0.1, x === 4.6 ? 5.4 : 2.4, 0.1, '#5f6b64'); for (let q = 0; q <= 9; q++) for (const [U, W] of [[A, R], [R, Z]]) k.tube('metal', [[U[0] + (W[0] - U[0]) * q / 9, U[1] + (W[1] - U[1]) * q / 9 + 0.07, 2.3], [U[0] + (W[0] - U[0]) * q / 9, U[1] + (W[1] - U[1]) * q / 9 + 0.07, -d - 1.4]], 0.02, '#6b7c72', 4); rail(k, 0, L, 5.9, 0.1, 0.8, '#8a8478');
}

/** White house: low gable of concrete, a tall red wall in its middle, bent bars before the balconies. */
export function kksgable(k, S, b, h, P) {
  const [L, d] = begin(k, b, 9056), W = '#ffffff', RED = '#b8604f', R = [5.3, 7.1]; plate(k, 'plaster', [[0, -0.6], [L, -0.6], [L, 4.5], [R[0], 6.95], [0, 6]], -3.4, 0, W); plate(k, 'plaster', [[0, -0.6], [L, -0.6], [L, 4.5], [R[0], 6.95], [0, 4.7]], -d, -3.4, W); wash(k, 0, 2.7, 0.004, L, 2.6, W, { mildew: 0.12, splash: 0.1, fade: 0.1, seed: 5 }); saddle(k, 'conc', [-0.8, 5.95], R, [L + 1, 4.35], -3.4, 1.5, 0.2, '#f0ede4'); tiled(k, [[-0.8, 4.5, -d - 0.4], [-0.8, 4.5, -3.4], [R[0], R[1], -3.4], [R[0], R[1], -d - 0.4]], '#cf7f58'); tiled(k, [[L + 1, 4.35, -3.4], [L + 1, 4.35, -d - 0.4], [R[0], R[1], -d - 0.4], [R[0], R[1], -3.4]], '#c97650'); damp(k, 0, 5.9, 1.52, 5, 0.25, '#6f6a5e', 0.4);
  k.box('plaster', 5.2, -0.6, 0, 2.3, 6.4, 0.75, RED); for (let y = 0.2; y < 5.6; y += 0.32) k.box('dark', 5.2, y, 0.752, 2.3, 0.02, 0.004, '#a04436'); win(k, 5.7, 3.7, 1.3, 0.75, { nx: 3, z: 0.77, frame: '#6b4330' });
  const belly = (x0, x1, y, z) => { k.box('conc', x0, y - 0.16, 0, x1 - x0, 0.16, z, '#e6e3da'); for (let x = x0 + 0.06; x < x1; x += 0.15) k.tube('metal', [[x, y, z - 0.08], [x, y + 0.25, z + 0.14], [x, y + 0.55, z + 0.06], [x, y + 0.95, z - 0.06]], 0.012, '#3a3b3d', 4); k.box('metal', x0, y + 0.95, z - 0.1, x1 - x0, 0.05, 0.07, '#3a3b3d'); }; belly(0.3, 5, 3, 1.3); belly(7.7, 11.6, 3, 1.3);
  for (const [x, w] of [[1, 2.2], [8.4, 2.2]]) { hole(k, x, 3, w, 2.1, 0.02, '#4a2e22'); wood(k, x, 3, w, 2.1, 4, 0.04); } k.box('plaster', 0, -0.5, 0.01, 5.1, 3.2, 0.03, RED); k.box('plaster', 7.6, -0.5, 0.01, L - 7.6, 3.2, 0.03, RED); wood(k, 1, 0.7, 2.4, 1.5, 4, 0.05); wood(k, 8.6, 0.7, 2.4, 1.5, 4, 0.05); hole(k, 3.8, 0, 1, 2.2, 0.05, '#3a241a');
  slope(k, 'conc', -0.6, 4.8, 2.3, 3, 2.75, 0.02, 0.14, '#b9b4a8'); for (const x of [-0.3, 4.5]) k.box('plaster', x - 0.12, -0.5, 2.6, 0.24, 2.85, 0.24, W); for (let i = 0; i < 6; i++) pot(k, P, 7.8 + i * 0.7, -0.05, 1.7, 0.8, 'broad'); left(k, d, () => { for (const y of [0.8, 3.1]) for (const x of [2, 6]) wood(k, x, y, 1.6, 1.3, 3, 0.03); }); side(k, L, () => { for (const x of [2, 6]) wood(k, x, 0.8, 1.6, 1.3, 3, 0.03); });
}

/** Flats that are only seen past others: floors with balconies, a stair tower, a sheet roof. */
function flats(k, L, d, n, F, C, C2, o = {}) {
  k.box('plaster', 0, -1, -d, L, n * F + 1.6, d, C); const face = (W) => { const m = Math.max(2, Math.round(W / 4)), w = W / m; for (let f = 0; f < n; f++) { const y = f * F + 0.5; k.box('conc', 0, y - 0.3, 0, W, 0.2, 0.18, C2); for (let j = 0; j < m; j++) { const x = j * w; if (j % 2 === (o.odd ? 1 : 0)) { hole(k, x + 0.4, y, w - 0.8, 2.3, 0.02, '#4a4540'); k.box('conc', x + 0.2, y - 0.15, 0, w - 0.4, 0.15, 1.1, C2); if (o.bars) rail(k, x + 0.25, x + w - 0.25, y, 1.05, 0.95, '#6b6e70', 0.3); else k.box('plaster', x + 0.2, y, 1, w - 0.4, 0.95, 0.1, C2); k.box('glass', x + 0.7, y + 0.1, 0.05, w * 0.35, 2, 0.03, '#3a464c'); } else { win(k, x + w / 2 - 0.8, y + 0.9, 1.6, 1.2, { nx: 3, z: 0.03, frame: '#dcdad2' }); if (rr(0, 1) < 0.4) ac(k, x + w / 2 - 0.4, y + 0.15, 0.02); } } } }; face(L); side(k, L, () => face(d)); left(k, d, () => face(d));
}
export function kksflatsc(k, S, b) { const [L, d] = begin(k, b, 9057); flats(k, L, d, 7, 3.2, '#f3ece0', '#e2d8c8', { bars: true }); slope(k, 'sheet', -0.8, L + 0.8, 23.2, 0.9, 24.6, -d / 2, 0.06, '#6b4a3c'); slope(k, 'sheet', -0.8, L + 0.8, 23.2, -d - 0.9, 24.6, -d / 2, 0.06, '#6b4a3c'); }
export function kksflatsw(k, S, b) { const [L, d] = begin(k, b, 9058); flats(k, L, d, 7, 3, '#f6f6f4', '#a9aeb2', { odd: true }); k.box('plaster', 4, 21.6, -10, 4.4, 3.4, 5, '#d6d6d2'); for (const x of [2, 11]) tank(k, x, 21.6, -5, 0.8, 1.5); }

/** Grey office building: large blue windows, round chequered corners, the upper floors standing out over the shops. */
export function kksoffice(k, S, b, h, P) {
  const [L, d] = begin(k, b, 9059), G = '#9b9da1', LG = '#b9bbbe', DG = '#85878b', PL = '#e2d8c8', y0 = 7, top = 22.4, r = 2; const slab = (y1, y2, c, q = 0) => { const pts = []; for (const [cx, s] of [[r, -1], [L - r, 1]]) for (let i = 0; i <= 8; i++) { const a = (s < 0 ? Math.PI / 2 * (1 - i / 8) : Math.PI / 2 * (i / 8)); pts.push([cx + s * Math.cos(a) * (r + q) * (s < 0 ? 1 : 1), -r + Math.sin(a) * (r + q)]); } const l = pts.slice(0, 9).sort((u, v) => u[0] - v[0]), R = pts.slice(9).sort((u, v) => u[0] - v[0]); prism(k, 'plaster', [[-q, -d], ...l, ...R, [L + q, -d]].reverse(), y1, y2, c); };
  slab(y0, top, G); slab(top, top + 0.5, LG, 0.15); slab(y0 - 0.25, y0, DG, 0.05);
  // chequer round both corners
  for (const s of [-1, 1]) for (let j = 0; j < 14; j++) for (let i = 0; i < 4; i++) { const a = (i + 0.5) / 4 * Math.PI / 2, cx = s < 0 ? r : L - r, x = cx + s * Math.cos(a) * (r + 0.01), z = -r + Math.sin(a) * (r + 0.01), m = k.m; if ((i + j) % 2) continue; k.m = m.clone().multiply(new THREE.Matrix4().makeTranslation(x, 0, z)).multiply(new THREE.Matrix4().makeRotationY(s * (Math.PI / 2 - a))); k.box('acp', -0.39, y0 + 0.02 + j * 1.1, -0.03, 0.78, 1.08, 0.05, pick(['#a9abae', '#a2a4a8', '#b0b2b4'])); k.m = m; }
  // windows in deep frames; from the south end: the pitch is that of the pictures
  const BAY = [[2.3, 3.3], [6.2, 3.5], [10.3, 3.7], [14.7, 3.5], [18.8, 3]]; for (const [f, y] of [8.4, 12.25, 16.1, 19.6].entries()) { const hh = f === 3 ? 2 : 2.8; for (const [x, w] of BAY) { k.box('acp', x - 0.12, y - 0.12, -0.02, w + 0.24, hh + 0.24, 0.08, DG); glaze(k, x, y, w, hh, 3, 2, { z: 0.06, frame: '#5f6468', glass: BLUE() }); } k.box('acp', r, y - 0.62, 0.0, L - 2 * r, 0.05, 0.02, DG); }
  damp(k, r, top, 0.02, L - 2 * r, 1, '#7a7c7e', 0.15); letters(S, k, 8.6, 7.42, 0.03, 6.6, 0.62, 'BUSINESS CENTRE', '#a3a5a8', '#f4f4f2');
  // ground floor and mezzanine stand back under brackets
  const z = -2; k.box('plaster', 0.3, -0.6, -d, L - 0.6, y0 + 0.4, d + z, PL); for (const x of [0.2, 4.1, 8, 12, 16, 20, L - 0.7]) { k.box('plaster', x, -0.6, z, 0.5, 7.4, 0.55, PL); plate(k, 'plaster', [[0, 6.3], [2, y0 - 0.2], [0, y0 - 0.2]], -0.2, 0.2, PL); const m = k.m; k.m = m.clone().multiply(new THREE.Matrix4().makeTranslation(x + 0.25, 0, z)).multiply(new THREE.Matrix4().makeRotationY(-Math.PI / 2)); plate(k, 'plaster', [[0.4, 6.25], [2, y0 - 0.25], [0.4, y0 - 0.25]], -0.18, 0.18, PL); k.m = m; }
  for (const x of [0.75, 4.65, 8.55, 12.55, 16.55, 20.55]) glaze(k, x, 4.65, x > 20 ? 2.7 : 3.3, 2, 3, 1, { z: z + 0.05, frame: '#5f6468', glass: pick(['#4d6a72', '#56747c', '#466068']) }); for (const x of [0.75, 4.65, 8.55, 12.55]) glaze(k, x, 0.15, 3.3, 2.9, 3, 1, { z: z + 0.05, frame: '#8f9294', glass: '#39464e' }); B(S, k, 0.7, 3.25, z + 0.7, 8.8, 1.1, 'BANK', '#a8322f', '#f4efe2'); B(S, k, 9.7, 3.1, z + 0.7, 8.6, 1.35, 'PLANTS AND POTS', '#232427', '#e9e6df'); k.box('wood', 18.5, -0.2, z + 0.05, L - 19, 3.8, 0.2, '#7a5238'); for (let x = 18.6; x < L - 0.6; x += 0.3) k.box('dark', x, 0, z + 0.255, 0.03, 3.6, 0.005, '#4f3423'); glaze(k, 20, 0.1, 2.4, 2.5, 2, 1, { z: z + 0.3, frame: '#4a3a2e', glass: '#39464e' });
  k.box('conc', 0, -0.4, z, L, 0.5, 1.1, '#8f8d88'); for (let i = 0; i < 9; i++) pot(k, P, 1 + i * 0.75, 0.1, z + 0.75, rr(0.7, 1.2), pick(['banana', 'broad', 'palm']));
  // south and north sides
  for (const f of [side, left]) f(k, f === side ? L : d, () => { const u = f === side ? 0 : 3; for (const y of [8.4, 12.25, 16.1, 19.6]) for (let x = 3.4 - u; x < d - 6; x += 5.2) { k.box('acp', x - 0.1, y - 0.1, 0, 3.6, 2.4, 0.05, DG); glaze(k, x, y, 3.4, 2.2, 3, 1, { z: 0.04, frame: '#5f6468', glass: SLATE() }); } for (let x = 4; x < d - 3; x += 5.2) glaze(k, x, 0.8, 3, 2, 2, 1, { z: 0.02 - 0.3, frame: '#8f9294', glass: '#39464e' }); damp(k, 0, top - 0.2, 0.01, d, 2, '#6f6d67', 0.3); });
  k.box('plaster', 7, top + 0.4, -14, 6, 3, 6, G); tank(k, 16, top + 0.5, -8, 0.9, 1.7); tank(k, 18.4, top + 0.5, -8, 0.9, 1.7);
}

/** White flats over a high shop: brown slats at the corners, yellow walls behind the balconies. */
export function kksflats(k, S, b) {
  const [L, d] = begin(k, b, 9061), W = '#fbfaf6', BR = '#4f362a', Y = '#d9b45a', y0 = 5.9, F = 3.4, N = 4, top = y0 + N * F + 0.3; k.box('plaster', 0, y0, -d, L, top - y0, d - 0.2, W); k.box('plaster', 0.2, -0.6, -d, L - 0.4, y0 + 0.7, d - 1.3, '#8f8a80'); k.box('acp', 0, y0 - 0.35, -1.6, L, 0.4, 1.7, W);
  glaze(k, 0.6, 0.1, L - 1.2, 3.4, 6, 2, { z: -1.25, frame: '#3a3b3d', glass: '#36434b' }); k.box('acp', 0.3, 3.5, -1.3, L - 0.6, 1.25, 0.25, '#232427'); S.add(k.m, 1, 3.65, -1.03, 4, 0.9, { t: 'MUSIC', bg: '#232427', fg: '#e6e4de' }); S.add(k.m, 5.8, 3.65, -1.03, 4, 0.9, { t: 'HAIR', bg: '#232427', fg: '#d9b84a' }); k.box('conc', 0.1, -0.4, -1.4, L - 0.2, 0.5, 1.2, '#7d7a74'); for (const x of [0.1, L - 0.6]) k.box('plaster', x, -0.5, -0.7, 0.5, 6.4, 0.5, W);
  k.box('acp', 0.2, y0 + 0.35, 0.36, L - 0.4, 1.3, 0.14, '#26282b'); S.add(k.m, 2.4, y0 + 0.55, 0.51, 6, 0.9, { t: 'DANCE STUDIO', bg: '#232427', fg: '#e6e4de' });
  for (let f = 0; f < N; f++) { const y = y0 + f * F; hole(k, 1.9, y + (f ? 0.1 : 1.65), L - 3.8, f ? 2.8 : 1.3, -0.18, '#3a332c'); k.box('plaster', 2, y + (f ? 0.1 : 1.65), -0.16, L - 4, f ? 2.8 : 1.3, 0.02, Y); if (f) { for (const x of [2.5, 6.2]) { win(k, x, y + 0.2, 2.1, 2.2, { nx: 3, z: -0.12, frame: '#4a3a30' }); } k.box('plaster', 1.7, y - 0.25, -0.2, L - 3.4, 0.3, 1.45, W); k.box('glass', 1.8, y + 0.05, 1.15, L - 3.6, 0.85, 0.03, '#7f9296'); k.box('metal', 1.75, y + 0.9, 1.12, L - 3.5, 0.05, 0.07, '#8f9294'); } k.box('plaster', 5.1, y, -0.2, 0.5, F, 0.5, W); }
  const slats = (x0, x1) => { k.box('dark', x0, y0 + 0.1, -0.18, x1 - x0, top - y0 - 0.2, 0.06, '#2b2019'); for (let y = y0 + 0.2; y < top - 0.2; y += 0.2) k.box('wood', x0, y, -0.1, x1 - x0, 0.09, 0.1, BR); for (const x of [x0 - 0.12, x1]) k.box('plaster', x, y0, -0.2, 0.14, top - y0, 0.4, W); }; slats(0.2, 1.6); slats(L - 1.6, L - 0.2); k.box('plaster', -0.2, top, -d, L + 0.4, 0.5, d + 0.9, W); damp(k, 0, top + 0.48, 0.91, L, 0.4, '#8a857a', 0.4);
  for (const f of [side, left]) f(k, f === side ? L : d, () => { const s = f === side; for (let q = 0; q < N; q++) { const y = y0 + q * F; for (let x = 3.5; x < d - 2; x += 5) { const X = s ? x : d - x - 2; if (Math.round((x - 3.5) / 5) % 2) { hole(k, X - 0.4, y + 0.2, 2.8, 2.5, 0.02, '#4a3f33'); k.box('plaster', X - 0.6, y, 0, 3.2, 0.2, 1.1, W); k.box('plaster', X - 0.6, y + 0.2, 1, 3.2, 0.85, 0.1, BR); } else { win(k, X, y + 1, 1.8, 1.3, { nx: 3, z: 0.03, frame: '#4a3a30' }); ac(k, X + 2, y + 0.4, 0.02); } } } for (let x = 5; x < d - 2; x += 5) win(k, x, 1, 1.8, 1.4, { nx: 3, z: 0.03, frame: '#4a3a30' }); damp(k, 0, top - 0.1, 0.01, d, 2, '#8a857a', 0.4); }); tank(k, 3, top + 0.5, -6, 0.9, 1.6); tank(k, 7, top + 0.5, -6, 0.9, 1.6); k.box('plaster', 3, top + 0.4, -20, 4.6, 2.8, 5, W);
}

/** White house behind the old high wall: tiled roofs in steps, a high part at the south end. */
export function kksvilla(k, S, b) {
  const [L, d] = begin(k, b, 9062), W = '#e6e3dc'; k.box('plaster', 0, -0.6, -d, L, 5.2, d, W); k.box('plaster', 8.6, 4.4, -d + 3, L - 8.6, 4.4, d - 3.4, W); win(k, 10.4, 6, 1.6, 1.4, { nx: 3, z: -0.36, frame: '#6b5a4a' }); for (let i = 0; i < 6; i++) k.box('metal', 10.55 + i * 0.26, 6, -0.28, 0.02, 1.4, 0.02, '#3a3b3d'); damp(k, 8.6, 8.7, -0.38, L - 8.6, 2, '#6f6a5e', 0.7);
  tiled(k, [[-0.6, 4.5, 0.9], [8.6, 4.5, 0.9], [8.6, 5.9, -2.6], [1.4, 5.9, -2.6]], '#a5624a'); tiled(k, [[8, 4.5, 0.9], [L + 0.5, 4.5, 0.9], [L + 0.5, 5.2, -0.3], [8, 5.2, -0.3]], '#a5624a'); k.box('plaster', 1, 4.5, -d, 7.6, 3.2, d - 3, W); tiled(k, [[0.4, 7.4, -2.3], [9, 7.4, -2.3], [8, 9.4, -7], [2, 9.4, -7]], '#b0755c'); tiled(k, [[9, 7.4, -d], [0.4, 7.4, -d], [2, 9.4, -7.2], [8, 9.4, -7.2]], '#b0755c');
  tiled(k, [[8, 8.7, 0.5], [L + 0.7, 8.7, 0.5], [L - 1.6, 10.3, -4.2], [10.2, 10.3, -4.2]], '#a5624a'); tiled(k, [[L + 0.7, 8.7, 0.5], [L + 0.7, 8.7, -d], [L - 1.6, 10.3, -7], [L - 1.6, 10.3, -4.2]], '#9c5a44'); tiled(k, [[8, 8.7, -d], [8, 8.7, 0.5], [10.2, 10.3, -4.2], [10.2, 10.3, -7]], '#9c5a44'); tiled(k, [[L + 0.7, 8.7, -d], [8, 8.7, -d], [10.2, 10.3, -7], [L - 1.6, 10.3, -7]], '#a5624a'); wood(k, 2.4, 5.9, 1.5, 1.1, 3, -2.98); void S;
}
