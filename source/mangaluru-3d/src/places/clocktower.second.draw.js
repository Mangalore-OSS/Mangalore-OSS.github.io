// What the second-row houses of clocktower.second.js have besides their storeys: the green board and the stalls of the closed row at the corner, green net on raw walls, starter bars, water tanks.
// Lines: survey/statebank/s15, J19 heading 280 and W2 heading 330 (Street View, May 2025). Estimated: sizes against the floors, how the goods hang.
import { rr, rnd, pick } from '../textures.js';
import { tank } from '../route/parts.js';
import { near, board, streak } from './mgroad.kit.js';
import { shutter, tarp, hung, heaps, tube, pipe } from './clocktower.things.js';

/** Bars that stick out of the columns of a house that was never finished. */
const bars = (k, L, H, D = 0) => { for (let x = 0.2; x < L; x += 4) for (let q = 0; q < 4; q++) k.tube('metal', [[x + (q % 2) * 0.16, H - 0.1, D - 0.2 - (q > 1 ? 0.16 : 0)], [x + (q % 2) * 0.18 + rr(-0.07, 0.07), H + rr(0.6, 1.2), D - 0.2 - (q > 1 ? 0.18 : 0)]], 0.012, '#6b3f2a', 4); };
/** Raw wall or green net in some bays of a frame. */
const infill = (k, L, floors, c = '#8c5a44') => { for (let f = 0; f < floors; f++) for (let x = 0.4; x < L - 3; x += 4) if (rnd() < 0.45) k.box('laterite', x, 0.12 + f * 3.2, -1.2, 3.4, rnd() < 0.5 ? 2.9 : rr(1, 2), 0.2, c); };
/** Closed mass of blue sheet with clothes and bags to the ground: x0 to x1 on the frame's x, z = how far before it. */
export function bluerow(k, S, x0, x1, z, c = ['#2f6fc0', '#2b62a8', '#3a7fca']) {
  for (let x = x0; x < x1 - 1; x += 3.2) { const w = Math.min(3.15, x1 - x), t = pick(c), y = rr(2.35, 2.6); tarp(k, x, x + w, [y + 0.5, z], [y, z + 2.1], t, { posts: 2, sag: rr(0.14, 0.26) }); k.box('paint', x, 0, z + 0.05, w, y + 0.35, 0.03, t); hung(k, x + 0.1, x + w - 0.1, y - 0.12, z + 1.7, { long: [0.7, 1.15] }); hung(k, x + 0.1, x + w - 0.2, y - 0.2, z + 0.9); k.box('wood', x + 0.1, 0, z + 0.9, w - 0.3, 0.62, 0.95, '#6f5a42'); k.box('paint', x + 0.08, 0.02, z + 1.87, w - 0.26, 0.6, 0.02, pick(['#2f6fc0', '#d9d2bd', '#8c2f2c'])); heaps(k, x + 0.1, 0.63, z + 0.95, w - 0.3, 0.8, 8);
    for (let i = 0; i < 4; i++) { const u = x + rr(0.2, w - 0.5), v = rr(1.2, 1.9); k.box('paint', u, v - 0.4, z + 1.95 + i * 0.013, rr(0.26, 0.38), rr(0.3, 0.44), 0.12, pick(['#2b2b2d', '#7a3a2a', '#c2356f', '#2f5a3c', '#d9a22e'])); } if (rnd() < 0.5) tube(k, S, x + w * 0.3, y - 0.06, z + 1.2, 0.9); }
}
export const SECOND = {
  ctlongroof(k, S, L, H) { for (let x = 0.2; x < L; x += 0.5) k.box('wood', x, H - 0.14, 0, 0.06, 0.09, 0.68, '#4a3529'); shutter(k, L / 3 + 0.2, 0.25, L / 3 - 0.4, 2.6, 0.02, { c: '#6f5a4a' }); streak(k, 0.1, L - 0.1, H - 0.2, 1.2, 0.02, 40, ['#8a8374', '#6f685a']); void S; },
  ctbalcony(k, S, L, H) { for (const y of [4.6, 7.8]) for (let i = 0; i < 6; i++) k.box('paint', 0.9 + i * 0.9, y - rr(0, 0.3), 1.24, rr(0.35, 0.6), rr(0.6, 0.95), 0.02, pick(['#d9d2c4', '#8c2f2c', '#4a6f95', '#c9a04a', '#5d8a6a'])); streak(k, 0.2, L - 0.2, H, 3.4, 0.02, 60, ['#8f897b', '#78725f']); pipe(k, 0.3, 0, H - 0.4); bluerow(k, S, 0.2, L - 0.2, 1); },
  /** The board hides the whole house over its shops (J19, heading 280). */
  ctgreenboard(k, S, L, H) { board(S, k, -0.4, 3.7, 0.5, L + 0.8, 4.9, 'ಬಣ್ಣಗಳು', { art: 'ctcolour', word2: 'PAINTS', bg: '#2fa04a', bg2: '#2fa04a', fg: '#fff', fg2: '#f3f0dc', lit: true }); for (let x = 0; x < L; x += 2.4) k.tube('metal', [[x, H, -2.4], [x, 8.3, 0.36]], 0.035, '#5b5751', 5); bluerow(k, S, 0, L - 0.4, 1.4); void H; },
  ctframe5(k, S, L, H) { infill(k, L, 5); bars(k, L, H, 0); for (const f of [2, 3]) k.box('paint', 0.2, f * 3.2 + 0.2, 0.05, L * 0.55, 2.8, 0.02, '#4f8f68'); void S; },
  ctframe2(k, S, L, H) { infill(k, L, 3, '#7a4a3a'); bars(k, L, H, 0); k.box('laterite', -1, -0.4, 1.6, L + 3, 5.4, 0.24, '#7a4a3a'); for (let x = -1; x < L + 1; x += 3.4) k.box('paint', x, rr(2.2, 3), 1.87, 3.3, rr(2.6, 3.4), 0.02, pick(['#3f8a5e', '#4a9668', '#377a53'])); void S; },
  ctwhite4(k, S, L, H) { tank(k, 2, H + 0.1, -3, 0.6, 1.3); streak(k, 0.2, L - 0.2, H, 4, 0.02, 60, ['#a39f92', '#8b8778']); void S; },
  ctb5(k, S, L, H) { infill(k, L, 4, '#99654c'); bars(k, L, H, 0); void S; },
  ctb3(k, S, L, H) { board(S, k, L * 0.2, H - 2.4, 0.3, L * 0.6, 1.5, 'ROOMS', { word2: 'ವಸತಿ ಗೃಹ', bg: '#23407f', bg2: '#23407f', fg: '#fff', fg2: '#fff', split: 0.6, lit: true }); near(k, L * 0.7, H, -4, 0, () => tank(k, 0, 0.9, 0, 0.7, 1.5)); },
};
