// Second look at the houses round Hampankatta, after the fault lines of 24 December 2026 (survey/statebank/s15-hampan-clock-faults.jsonl, Street View of May 2025; the links stand there line by line).
// Each entry adds to what hampan.build.js draws for that house. Places and sizes of these parts are estimated by eye against the floors.
import { rr, rnd, pick } from '../textures.js';
import { groundHeight } from '../terrain.js';
import { on, mast, tank } from '../route/parts.js';
import DATA from './hampan.data.js';
import { near, board, cyl, streak } from './mgroad.kit.js';
import { stand } from './hampan.street.js';
import { shutter, bundle } from './clocktower.things.js';
import './clocktower.scenes.js';

const ring = (id) => DATA.buildings.find((b) => b.id === id).p, g = (e, n) => groundHeight(e, n);
const walls = (k, id, list) => { const p = ring(id), h = k.m.elements[13]; return (f) => { for (const i of list) f(on(k, p[i], p[(i + 1) % p.length], h), i); }; };
export const SECOND = {
  /** (-257.6, -899.2) heading 280: concrete hoods and bars at every window; dark blue and orange pictures on the wall, an orange board leaning over it; slim lattice mast at the far corner. */
  hpwenlock(k, S) {
    walls(k, 'hpwenlock', [0, 1, 2, 3])((L) => { const n = Math.max(1, Math.round(L / 3.1)), w = L / n; for (const y of [0, 4.2, 8.2]) for (let i = 0; i < n; i++) { const x = i * w + w / 2; k.box('plaster', x - 0.85, y + 3.02, 0, 1.7, 0.09, 0.55, '#dad8d1'); for (let u = -0.52; u < 0.6; u += 0.21) k.box('metal', x + u, y + 1.12, 0.1, 0.022, 1.76, 0.022, '#5d5a55'); for (const v of [1.5, 2.3]) k.box('metal', x - 0.6, y + v, 0.095, 1.2, 0.03, 0.03, '#5d5a55'); if (rnd() < 0.5) k.box('plaster', x + rr(-0.6, 0.3), y + rr(0.2, 0.5), 0.012, rr(0.1, 0.3), rr(0.4, 0.8), 0.006, '#b9b5aa'); } });
    { const a = [-256.4, -905.6], L = on(k, a, [-277.2, -905.6], Math.max(g(-256, -905), g(-277, -905))); for (let i = 0, w = L / 5; i < 5; i++) { k.box('metal', i * w + 0.1, 0.25, 0.13, w - 0.2, 1.95, 0.03, '#2b2b2d'); S.add(k.m, i * w + 0.16, 0.3, 0.172, w - 0.32, 1.85, { art: 'folk', unlit: true, ...[{ p: '#1f2f6b', q: '#e08a3c', f: ['king', 'dance'] }, { p: '#d8692c', q: '#23306b', f: ['tiger', 'king'] }, { p: '#1b2a5c', q: '#c9b98f', f: ['dance', 'dance'] }, { p: '#d9762c', q: '#e9d9a8', f: ['king', 'king'] }, { p: '#24336f', q: '#d9502c', f: ['dance', 'tiger'] }][i] }); } }
    for (const [e, n, t] of [[-272.6, -907, 0.1], [-259.4, -907.1, 0.07]]) { stand(k, e, n, 0); near(k, 0, 0, 0, t, () => { for (const x of [-1.8, 0, 1.8]) k.tube('metal', [[x, -0.3, -0.3], [x, 7.2, 0.05]], 0.05, '#5b5751', 5); board(S, k, -2, 2.6, 0.12, 4, 4.8, 'HEALTH CAMP', { art: 'hporange' }); }); } // the same board or two alike: each is seen from one place only
    stand(k, -309.4, -910.4, 20); mast(k, 0, -0.3, 0, 27, 0.72, '#8d8f8e');
  },
  /** (-297.5, -882.2) heading 20: one cloth from the first floor to above the roof at the corner; cream concrete boxes, maroon only upright. (-316.2, -851.3) heading 20: dark maroon tiles below, a long white board, two large pictures. */
  hpdhanya(k, S, L, H) {
    streak(k, 5.4, L - 0.2, H, 9, 1.12, 90, ['#8f8370', '#7a6c5a', '#a59880']); const p = ring('hpdhanya'), h = k.m.elements[13];
    on(k, p[7], p[0], h); near(k, 1.3, 0, 1.25, 0.12, () => { for (const x of [-2.4, 0, 2.4]) k.tube('metal', [[x, 5, -0.8], [x, H + 1.6, -0.1]], 0.05, '#5b5751', 5); k.box('acp', -2.5, 4.3, -0.05, 5, 14, 0.08, '#d9d4ca'); S.add(k.m, -2.45, 4.35, 0.045, 4.9, 13.9, { art: 'hpcloth', lit: true, sharp: 0.7 }); });
    const V = on(k, p[4], p[5], h); k.box('tile', 0.02, 0, 0.012, V - 0.04, 4.05, 0.3, '#4a1f22'); for (const [x, a] of [[0.5, 'ctwedding'], [V - 3.6, 'ctsaree']]) { k.box('metal', x - 0.06, 1.1, 0.31, 3.12, 2.72, 0.05, '#2b2b2d'); S.add(k.m, x, 1.16, 0.375, 3, 2.6, { art: a, unlit: true }); }
    // tea stall that leans against the lodge, pole with a bundle of wires before it
    stand(k, -306.2, -853.2, 223); /* flat against the lodge, clear of the way from the crossing to KS Rao Road */ k.box('metal', -1.4, 0, -0.9, 2.8, 2.2, 0.05, '#5d7f8f'); for (const x of [-1.4, 1.35]) k.box('metal', x, 0, -0.9, 0.05, 2.1, 1.7, '#5d7f8f'); k.box('wood', -1.3, 0, 0.3, 2.6, 0.95, 0.5, '#7a5f45'); k.box('sheet', -1.6, 2.2, -1, 3.2, 0.04, 2.5, '#8f9598', [0.12, 0, 0]); board(S, k, -1.4, 2.35, 0.95, 2.8, 0.75, 'TEA', { word2: 'ಚಹಾ · ತಿಂಡಿ', bg: '#eceae2', fg: '#a5232a', fg2: '#2b2b2d', split: 0.55 }); for (let i = 0; i < 6; i++) cyl(k, 'metal', -1 + i * 0.38, 0.95, 0.5, 0.07, rr(0.12, 0.3), pick(['#c9c9c4', '#8f9294', '#b58a35']), 8);
    const q = [-313, -845.7], y = g(...q); k.frame(q[0], y, q[1]); k.tube('conc', [[0, -0.4, 0], [0, 7.8, 0]], 0.13, '#938b7d', 7, 0.1); for (const v of [6.6, 7.4]) k.box('metal', -0.7, v, -0.05, 1.4, 0.1, 0.1, '#5a463a'); bundle(k, [q[0], y + 6.4, q[1]], [-312.2, y + 6.2, -844.4], 5, 0.3); bundle(k, [q[0], y + 6.7, q[1]], [-319.6, g(-319.6, -826) + 6.9, -826], 4, 0.6);
  },
  /** (-316.2, -851.3) heading 20: narrow corner house, boards one above the other, open stair, black tank, slanting steel roof. */
  hpmayuri(k, S, L, H) {
    board(S, k, L - 4, 9.4, 1.18, 3.8, 1.5, 'ROOMS', { word2: 'ವಸತಿ', bg: '#a5232a', fg: '#fff', lit: true }); S.add(k.m, L - 2.3, 5.1, 1.12, 2.1, 2.3, { word: 'XEROX', word2: 'ಜೆರಾಕ್ಸ್', art: 'word', bg: '#e6c23a', fg: '#7a1a14', fg2: '#23407f', lit: true }); board(S, k, L - 4, 3.05, 1.5, 3.8, 0.8, 'JUICE', { word2: 'ಹಣ್ಣಿನ ರಸ', bg: '#2a7a4c', fg: '#fff', fg2: '#ffe9b0', lit: true });
    for (let i = 0; i < 9; i++) k.box('conc', L - 0.35 - i * 0.27, i * 0.36 - 0.05, 0.06, 0.3, 0.09, 0.6, '#8f887c'); /* along the wall, so that the footpath stays free; how it runs is ESTIMATED */ tank(k, L - 2.2, H + 1.4, -3, 0.8, 1.5); for (const x of [2, 7, 12]) k.tube('metal', [[x, H, -0.3], [x, H + 2.6, -0.3]], 0.05, '#5b5751', 5); k.box('sheet', 0.6, H + 2.5, -5.4, L - 5, 0.05, 6.2, '#7d6a5c', [-0.2, 0, 0]);
  },
  /** (-325.2, -800.4) heading 185, left: white pierced screens, a long maroon sheet over closed brown shutters. */
  hpsalmon(k, S, L) {
    for (let x = 34.8; x < L - 4; x += 5.2) { k.box('plaster', x + 0.1, 4.52, 0.975, 3.4, 0.78, 0.014, '#ebe8df'); for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) k.box('dark', x + 0.22 + i * 0.275, 4.6 + j * 0.22, 0.99, 0.15, 0.14, 0.008, '#5a4438'); }
    for (let x = 34.4; x < L - 3; x += 3.45) shutter(k, x, 0.12, 3.2, 2.75, 0.14, { c: '#6d4632' }); k.box('sheet', 33.6, 3.38, 0.2, L - 33.6, 0.05, 1.9, '#5f2326', [0.35, 0, 0]); for (let x = 34; x < L; x += 3.45) k.tube('metal', [[x, 2.9, 1.9], [x, 3.7, 0.1]], 0.025, '#4a4543', 4); void S;
  },
  /** The same view, right: smooth cream bands with small windows, a high slanting sheet roof. */
  hpkulya(k, S, L, H) {
    const X = L - 23; for (const y of [4.25, 7.65]) { k.box('plaster', 0, y + 0.12, 0.94, X, 1.25, 0.12, '#e2d9bf'); k.box('plaster', 0, y + 1.42, 0.3, X, 1.95, 0.08, '#d9cfb3'); for (let x = 1; x < X - 1; x += 2.3) { k.box('dark', x, y + 1.75, 0.38, 0.95, 1.05, 0.02, '#3a342e'); k.box('metal', x + 0.45, y + 1.75, 0.4, 0.05, 1.05, 0.02, '#8a8172'); } streak(k, 0.2, X - 0.2, y + 1.3, 1.1, 1.065, 40, ['#a99c7c', '#8f8466']); }
    for (let x = 0.4; x < X; x += 4.2) k.tube('metal', [[x, H, 0.3], [x, H + 1.4, 0.3]], 0.05, '#5b5751', 5); k.box('sheet', -0.4, H + 1.3, 1.2 - 9, X + 0.8, 0.06, 9, '#8a5a4a', [-0.22, 0, 0]); void S;
  },
  /** The next front on the right in that view: squares of dark glass in maroon bars, four storeys. */
  hpadarsh(k, S, L, H) { k.box('glass', 0.1, 4.25, 0.1, L - 0.2, H - 4.3, 0.05, '#28323a'); const n = Math.round(L / 1.55); for (let i = 0; i <= n; i++) k.box('acp', Math.min(L - 0.16, i * L / n - 0.08), 4.2, 0.1, 0.16, H - 4.1, 0.14, '#6a2329'); for (let y = 4.2; y < H + 0.1; y += (H - 4.2) / 6) k.box('acp', 0, y - 0.07, 0.1, L, 0.14, 0.135, '#6a2329'); void S; },
  /** (-354.2, -934.3) heading 225, right: wide overhanging sheet roof, open concrete stair at the corner towards the road. That it is this house is estimated. */
  hpsuraj(k, S, L, H) {
    const p = ring('hpsuraj'), h = k.m.elements[13]; for (const [i, D] of [[0, 1.7], [1, 1.5], [2, 1.5]]) { const W = on(k, p[i], p[i + 1], h); k.box('sheet', -1, H + 0.1, 0, W + 2, 0.06, D, '#7f7a74', [0.22, 0, 0]); for (let x = 0.3; x < W; x += 2.6) k.tube('wood', [[x, H - 0.9, 0], [x, H - 0.05, D - 0.4]], 0.04, '#5b4638', 4); }
    on(k, p[1], p[2], h); for (let i = 0; i < 12; i++) k.box('conc', 0.2 + i * 0.34, i * 0.29 + 0.05, 0.05, 0.36, 0.14, 1.1, '#9a9184'); k.tube('metal', [[0.2, 1, 1.1], [4.2, 4.4, 1.1]], 0.025, '#5b5751', 5); streak(k, 0.1, L - 0.1, H, 2, 0.02, 30, ['#7a3426', '#5f2a20']); void S;
  },
};
