// The three busy spots of the Jyoti stretch in detail: the two shelters on the west side of Balmatta Road, the red one opposite the Trade Centre, and what stands on Jyoti Circle.
// Street View of May and June 2025, read closely on 23 Dec 2026 (positions N3 heading 325, N4 headings 70 and 222, N5 heading 122, C1 headings 20 and 200, C3 heading 35, C4 heading 245;
// links in src/data/sources.js, `jyoti`). Ends of the shelters: crossing sight lines, good to about 1 m. Heights by eye against people and buses. Advertisers are invented, the name of a donor on one board is left out.
import * as THREE from 'three';
import { rr, rnd, pick, setSeed } from '../textures.js';
import { groundHeight } from '../terrain.js';
import { on, at, side } from '../route/parts.js';
import { ribbon } from '../route/props.js';
import { road } from '../route/roads.js';

const g = (e, n) => groundHeight(e, n), flat = (t, bg, fg, o = {}) => ({ word: t, art: 'word', bg, bg2: bg, fg, fg2: fg, ...o });
const near = (k, dx, dy, dz, ry, f) => { const m = k.m; k.m = at(k, dx, dy, dz, ry); f(); k.m = m; };
const cyl = (k, mat, x, y, z, r, h, c, seg = 12, r2 = r) => { const q = new THREE.CylinderGeometry(r2, r, h, seg); q.translate(x, y + h / 2, z); k.add(mat, q, c); };
/** Steel frame before a shelter, where people queue; w wide, with one or two bars, a little out of line as they stand. */
function hurdle(k, x, z, w, c = '#b9bcbb') { near(k, x, 0, z + rr(-0.05, 0.05), rr(-0.03, 0.03), () => { k.tube('metal', [[0, 0, 0], [0, 0.93, 0], [0.05, 0.98, 0], [w - 0.05, 0.98, 0], [w, 0.93, 0], [w, 0, 0]], 0.026, c, 6); k.tube('metal', [[0, 0.5, 0], [w, 0.5, 0]], 0.02, c, 5); k.tube('metal', [[w / 2, 0, 0], [w / 2, 0.98, 0]], 0.02, c, 5); }); }
/** Half-round board on top of a shelter with the name of the circle. */
function crest(k, S, x, y, z, r) { const q = new THREE.CylinderGeometry(r, r, 0.07, 22, 1, false, -Math.PI / 2, Math.PI); q.rotateX(Math.PI / 2); q.rotateZ(Math.PI); q.translate(x, y, z); k.add('acp', q, '#e9e8e2'); S.add(k.m, x - r * 0.78, y + 0.06, z + 0.045, r * 1.56, r * 0.42, flat('ಡಾ. ಬಿ.ಆರ್. ಅಂಬೇಡ್ಕರ್ ವೃತ್ತ', '#e9e8e2', '#4a4f58', { unlit: true })); }
/** Tube light under a roof, off by day. */
const tube = (k, x, y, z, w = 1.2) => { k.box('metal', x, y, z, w, 0.05, 0.09, '#d9d9d4'); k.box('lit', x + 0.03, y - 0.03, z + 0.02, w - 0.06, 0.03, 0.05, '#f2f1ea'); };
const bench = (k, x, z, w, c = '#a9acab') => { k.box('metal', x, 0.58, z, w, 0.045, 0.4, c); for (const q of [0.15, w - 0.2]) k.box('metal', x + q, 0.1, z + 0.06, 0.05, 0.48, 0.26, '#7d8081'); };
/** Paper, tickets, a cup: along the foot of a stop. */
const litter = (k, L, z0, z1, n) => { for (let i = 0; i < n; i++) near(k, rr(0.2, L - 0.2), 0.165, rr(z0, z1), rr(0, 6), () => k.box('paint', 0, 0, 0, rr(0.05, 0.14), 0.012, rr(0.04, 0.1), pick(['#d9d4c6', '#c9b89a', '#8aa3b8', '#b86a4a', '#e6e3da']))); };

/** West side: the long shelter whose advert band goes on round its north end, and the older one with a red roof next to it. */
export function stopWest(k, S, b, h) {
  setSeed(9109); const L = on(k, b.p[0], b.p[1], h), D = 3.4, X = (i) => 0.12 + i * (L - 0.24) / 6; k.box('conc', 0, -0.4, -D, L, 0.56, D + 0.5, '#9a9185'); for (let i = 0; i < 9; i++) k.box('conc', 0.3 + i * L / 9, 0.16, rr(-2.4, 0.1), rr(0.5, 1.3), 0.006 + i * 0.0012, rr(0.2, 0.7), pick(['#857c70', '#a69c8d', '#7b7266'])); // worn slab
  k.box('acp', 0, 0.2, -D, L, 2.65, 0.08, '#39424a'); for (let i = 0; i < 5; i++) S.add(k.m, 0.25 + i * (L - 0.3) / 5, 0.75, -D + 0.1, (L - 0.3) / 5 - 0.25, 1.75, { art: ['jybikes', 'jyfunds', 'jybikes', 'jyhomes', 'jybikes'][i], unlit: true });
  for (let i = 0; i <= 6; i++) { k.box('metal', X(i) - 0.045, 0.1, 0.05, 0.09, 2.85, 0.09, '#4d6472'); if (i % 2 === 0) k.box('metal', X(i) - 0.04, 0.1, -D + 0.14, 0.08, 2.75, 0.08, '#4d6472'); }
  k.box('sheet', -0.1, 2.86, -D - 0.1, L + 0.2, 0.06, D + 0.6, '#83898b'); k.box('metal', -0.06, 2.92, 0.34, L + 0.14, 1.5, 0.12, '#37444c'); for (let i = 0; i < 4; i++) S.add(k.m, i * L / 4 + 0.03, 2.97, 0.475, L / 4 - 0.06, 1.4, i === 2 ? flat('TWO WHEELER SALE', '#c9ccd0', '#2f3a5a', { word2: 'ದ್ವಿಚಕ್ರ ವಾಹನ ಮಾರಾಟ', split: 0.6 }) : { art: 'jybikes' });
  side(k, L + 0.07, () => { k.box('metal', -0.46, 2.92, -0.1, D + 0.5, 1.5, 0.1, '#37444c'); S.add(k.m, -0.42, 2.97, 0.02, D + 0.42, 1.4, { art: 'jybikes' }); }); // the band goes round the end (N4, heading 222)
  crest(k, S, 6.2, 4.44, 0.3, 0.95); for (const x of [1.2, 4.6, 8.2]) tube(k, x, 2.78, -1.3); for (let i = 0; i < 3; i++) bench(k, 0.7 + i * 3.4, -D + 0.45, 2.7);
  for (const [x, w] of [[0.9, 1.6], [3.3, 1.7], [5.8, 1.6], [8.3, 1.6]]) hurdle(k, x, 0.42, w); // room between them to get on
  k.box('acp', L - 0.36, 1.2, 0.16, 0.42, 0.62, 0.24, '#d8dad6'); k.tube('metal', [[L - 0.16, 0.1, 0.28], [L - 0.16, 1.2, 0.28]], 0.02, '#3a3d40', 5); S.add(k.m, L - 2.1, 2.36, 0.12, 1.1, 0.42, flat('ಬಸ್ ನಿಲ್ದಾಣ', '#efeee8', '#2a4a8a', { word2: 'BUS STOP', unlit: true })); litter(k, L, -2.6, 0.3, 22);
  // the older one: red roof, a white board with the name, a low wall at its back
  const M = on(k, [378.7, -268.6], [380.9, -261.2], h), E = 2.4; k.box('conc', 0, -0.4, -E, M, 0.56, E + 0.4, '#8f867a'); k.box('plaster', 0, 0.1, -E, M, 2.5, 0.18, '#b7ae9e'); for (let i = 0; i < 12; i++) k.box('conc', rr(0.1, M - 0.2), 0.2, -E + 0.185, rr(0.05, 0.2), rr(0.3, 1.7), 0.004 + (i % 4) * 0.0013, pick(['#8b8272', '#7a7161'])); for (let i = 0; i <= 3; i++) k.box('conc', 0.02 + i * (M - 0.3) / 3, 0.1, 0.02, 0.26, 2.6, 0.26, '#c2b9a8');
  k.box('conc', -0.2, 2.6, -E - 0.1, M + 0.4, 0.16, E + 0.7, '#a89f90'); k.box('paint', -0.24, 2.7, 0.5, M + 0.48, 0.55, 0.1, '#a5332d'); k.box('sheet', -0.24, 3.22, -E - 0.15, M + 0.48, 0.06, E + 0.8, '#9c3a32'); k.box('metal', M * 0.3, 3.28, 0.42, M * 0.66, 0.62, 0.08, '#4a4d50'); S.add(k.m, M * 0.3 + 0.03, 3.31, 0.51, M * 0.66 - 0.06, 0.56, flat('Dr B.R. Ambedkar Circle Bus Stand', '#e9e8e2', '#2f3a5a', { unlit: true })); crest(k, S, 1.15, 3.28, 0.46, 0.9);
  k.box('conc', 0.4, 0.1, -E + 0.3, M - 0.8, 0.46, 0.44, '#7d7468'); k.box('conc', 0.35, 0.56, -E + 0.26, M - 0.7, 0.05, 0.52, '#5f5a54'); for (const x of [1.4, 4.6]) tube(k, x, 2.52, -1); for (const [x, w] of [[0.9, 1.6], [4.2, 1.6]]) hurdle(k, x, 0.36, w); litter(k, M, -1.8, 0.2, 9);
}

/** East side: the red shelter on the footpath before the painted wall, opposite the Trade Centre. */
export function stopEast(k, S) {
  setSeed(9210); const L = on(k, [419.05, -222.2], [415.3, -237], g(417.2, -229.6)), D = 1.7, R = '#c3282c'; k.box('conc', 0, -0.3, -D, L, 0.46, D + 0.35, '#8f8578'); for (let i = 0; i < 7; i++) k.box('conc', 0.3 + i * L / 7, 0.16, rr(-1.2, 0), rr(0.5, 1.4), 0.006 + i * 0.0013, rr(0.2, 0.6), pick(['#7d7468', '#9c9284']));
  for (let i = 0; i <= 5; i++) { const x = 0.1 + i * (L - 0.2) / 5; k.tube('metal', [[x, 0, 0], [x, 2.55, 0]], 0.05, '#3a4f7a', 7); k.tube('metal', [[x, 0, -D + 0.1], [x, 2.55, -D + 0.1]], 0.05, '#3a4f7a', 7); }
  k.box('paint', -0.1, 2.5, -D - 0.1, L + 0.2, 1.02, D + 0.32, '#b5262a'); k.box('paint', 0.02, 1.38, -D - 0.02, L - 0.04, 1.08, 0.08, '#a82327'); // the lower cloth hangs behind the bench
  const ad = (w, i) => (i % 3 === 1 ? flat('ಮಾವಿನ ರಸ', R, '#f7efe2', { word2: 'JUICE  SODA  LASSI  ICE CREAM', split: 0.62 }) : i % 3 === 2 ? flat('10', R, '#f1d9a6', { word2: 'YEARS FRESH', split: 0.66 }) : flat('MAAVU', R, '#f7efe2')); for (let i = 0; i < 6; i++) { const w = L / 6; S.add(k.m, i * w + 0.04, 2.55, 0.235, w - 0.08, 0.92, ad(w, i)); S.add(k.m, i * w + 0.06, 1.44, -D + 0.075, w - 0.12, 0.96, { ...ad(w, i + 1), unlit: true }); }
  for (const [x, ry, z] of [[-0.115, -Math.PI / 2, -D - 0.06], [L + 0.115, Math.PI / 2, 0.18]]) near(k, x, 0, z, ry, () => S.add(k.m, 0.04, 2.55, 0.01, D + 0.16, 0.92, flat('MAAVU', R, '#f7efe2')));
  k.box('metal', 0.3, 0.58, -D + 0.28, L - 0.6, 0.045, 0.36, '#8d9091'); for (let i = 0; i < 6; i++) k.box('metal', 0.6 + i * (L - 1.3) / 5, 0.14, -D + 0.36, 0.06, 0.44, 0.22, '#7f8283'); k.tube('metal', [[0.1, 1.02, -D + 0.16], [L - 0.1, 1.02, -D + 0.16]], 0.025, '#b9bcbb', 5);
  for (const [x, w] of [[0.9, 1.9], [4, 1.5], [7.2, 1.5], [10.4, 1.6], [13, 1.4]]) hurdle(k, x, 0.24, w, '#cfd1cd'); for (const x of [2, 6.8, 11.8]) tube(k, x, 2.47, -0.9);
  k.box('acp', -0.42, 1.75, -0.4, 0.4, 0.62, 0.24, '#d2d4d0'); k.tube('metal', [[-0.22, 0, -0.28], [-0.22, 1.75, -0.28]], 0.025, '#9da09f', 5); k.box('metal', L * 0.4, 3.52, -0.6, 1.7, 0.42, 0.05, '#5b5751'); S.add(k.m, L * 0.4 + 0.03, 3.55, -0.54, 1.64, 0.36, flat('ಬಸ್ ನಿಲ್ದಾಣ  BUS STOP', '#e6e6e0', '#3a4660', { unlit: true })); // the small white plate on its roof
  near(k, L * 0.72, 0.63, -D + 0.44, 0.4, () => k.box('paint', 0, 0, 0, 0.55, 0.16, 0.28, '#d8b23a')); near(k, L * 0.78, 0.16, -D + 0.5, 0.2, () => cyl(k, 'paint', 0, 0, 0, 0.14, 0.26, '#c8392f', 10, 0.16)); litter(k, L, -1.3, 0.2, 14); // a yellow bag and a red pot left on the bench
}

/** Police booth in the middle of the circle: adverts at its foot, a blue band, open windows, a white roof slab with a small lantern of orange panes above it (C1, heading 200). */
export function booth(k, S) {
  setSeed(9211); const e = 387.2, n = -367.4, W = 0.95; k.frame(e, g(e, n), n, 0.2); k.box('conc', -1.15, -0.2, -1.15, 2.3, 0.36, 2.3, '#9a9184'); k.box('paint', -W, 0.16, -W, 2 * W, 0.8, 2 * W, '#d9d5ca'); k.box('paint', -W - 0.012, 0.96, -W - 0.012, 2 * W + 0.024, 0.66, 2 * W + 0.024, '#27408e'); for (const x of [-W, W - 0.09]) for (const z of [-W, W - 0.09]) k.box('metal', x, 1.62, z, 0.09, 0.98, 0.09, '#4a4f8a'); k.box('dark', -0.5, 0.16, -0.5, 1, 1.5, 1, '#24272c'); for (const [x, z, w, d] of [[-W, -W, 2 * W, 0.04], [-W, W - 0.04, 2 * W, 0.04], [-W, -W, 0.04, 2 * W], [W - 0.04, -W, 0.04, 2 * W]]) k.box('metal', x, 2.08, z, w, 0.03, d, '#5b5f96');
  for (let i = 0; i < 4; i++) near(k, 0, 0, 0, i * Math.PI / 2, () => { S.add(k.m, -W + 0.04, 0.2, W + 0.012, W - 0.06, 0.72, flat('ನಿಧಾನ', '#c3282c', '#fff3e6', { word2: 'DRIVE SLOWLY', unlit: true })); S.add(k.m, 0.03, 0.2, W + 0.012, W - 0.06, 0.72, flat('ಹೆಲ್ಮೆಟ್', '#ebe7dc', '#b3262e', { word2: 'WEAR A HELMET', unlit: true })); S.add(k.m, -W + 0.03, 1, W + 0.026, 2 * W - 0.06, 0.56, flat('ಸಂಚಾರ ಪೊಲೀಸ್', '#27408e', '#f2d24a', { unlit: true })); });
  k.box('acp', -1.35, 2.6, -1.35, 2.7, 0.14, 2.7, '#e2ded2'); k.box('conc', -1.2, 2.74, -1.2, 2.4, 0.08, 2.4, '#b8ab96'); for (const x of [-0.62, 0.55]) for (const z of [-0.62, 0.55]) k.box('metal', x, 2.82, z, 0.07, 0.62, 0.07, '#8b8f90'); k.box('paint', -0.55, 2.86, -0.55, 1.1, 0.52, 1.1, '#d9792c'); k.box('acp', -0.85, 3.42, -0.85, 1.7, 0.09, 1.7, '#dcd8cc', [0.05, 0, 0]); tube(k, -0.5, 2.55, 0, 1);
}

/** What else is on the crossing: cable coil at the yellow post, the name of the circle on the school's wall, the grey cabinet, the poster of the bus stop east of it. */
export function crossing(k, S) {
  setSeed(9212); for (const [e, n, y0, r0] of [[397, -350.2, 1.1, 0.24], [418.8, -361.6, 0.55, 0.3]]) { k.frame(e, g(e, n), n, 1.2); for (let i = 0; i < 6; i++) { const q = new THREE.TorusGeometry(r0 * rr(0.85, 1.15), 0.016, 5, 18); q.rotateY(rr(-0.5, 0.5)); q.translate(rr(-0.1, 0.04), y0 + rr(-0.07, 0.07), 0.16 + i * 0.02); k.add('paint', q, '#1d1e20'); } k.tube('paint', [[0, 1.3, 0.1], [0.05, 2.1, 0.09], [0, 2.9, 0.09]], 0.014, '#1d1e20', 4); }
  const plate = (a, b, x, w, y, h, o) => { const L = on(k, a, b, g(...a)); S.add(k.m, Math.min(x, L - w), y, 0.2, w, h, { unlit: true, ...o }); };
  plate([396, -340.6], [400, -344.6], 0.4, 4.6, 0.35, 1, flat('ಡಾ. ಬಿ.ಆರ್. ಅಂಬೇಡ್ಕರ್ ವೃತ್ತ', '#d6d3c8', '#46505e', { word2: 'Dr B.R. Ambedkar Circle', split: 0.52 })); plate([400, -344.6], [406, -347], 2.4, 3.6, 0.35, 1, flat('SMART CITY', '#b9bcb6', '#23262b')); plate([400, -344.6], [406, -347], 0.2, 1.5, 0.35, 1, flat('ಸ್ವಚ್ಛ', '#2d5cb0', '#eef1f4', { word2: 'ಮಂಗಳೂರು' }));
  { const L = on(k, [394.5, -335.6], [396, -340.6], g(395.2, -338)); for (const x of [0.5, 2.8]) { k.box('coursed', x, 0.3, 0.176, 1.9, 0.85, 0.02, '#c08a66'); const q = new THREE.CylinderGeometry(0.34, 0.34, 0.02, 20); q.rotateX(Math.PI / 2); q.translate(x + 0.95, 0.74, 0.212); k.add('paint', q, '#a8432f'); } void L; } // two painted panels with a red disc
  { const [e, n] = [402.6, -347]; k.frame(e, g(e, n) + 0.1, n, -0.32); k.box('conc', -0.6, -0.2, -0.28, 1.2, 0.34, 0.56, '#a39a8b'); k.box('acp', -0.52, 0.14, -0.24, 1.04, 1.25, 0.48, '#c9ccc6'); k.box('metal', -0.01, 0.2, 0.242, 0.02, 1.12, 0.01, '#6b6e6c'); }
  { const [e, n] = [436.4, -340.2]; k.frame(e, g(e, n) + 0.15, n, 0.42); k.tube('metal', [[0, 0, 0], [0, 2.4, 0]], 0.035, '#d6d6d0', 6); k.box('paint', -0.34, 1.2, 0.03, 0.68, 1.15, 0.02, '#e9e6da'); S.add(k.m, -0.32, 1.22, 0.06, 0.64, 1.1, { art: 'jyfair', unlit: true }); }
  // divider of the east arm: narrow worn stripes, a round end, a post with a box and two camera arms (C2 headings 65 and 115, C3 heading 200)
  { const R = road('jyoti-e'), a = 31, B = ['#a08558', '#453d34', '#917650', '#4f463b', '#ab9064', '#3c352e', '#857052', '#574c40']; ribbon(k, 'paint', R, { a, b: 104, l: -0.3, r: 0.3, lift: 0.435, step: 0.36, taper: 0.05, wob: 0.008, colorAt: (i) => B[i * 5 % 8 & 6 | i & 1] }); const [e, n] = R.at(a, 0); k.frame(e, g(e, n), n); cyl(k, 'paint', 0, -0.3, 0, 0.3, 0.728, '#978362', 18, 0.27);
    const [x, y, , d] = [...R.at(47, 0)], [x2, y2] = R.at(48, 0); void d; k.frame(x, g(x, y) + 0.4, y, Math.atan2(y2 - y, x2 - x)); cyl(k, 'paint', 0, -0.4, 0, 0.09, 7.6, '#9da1a2', 10, 0.07); k.box('paint', -0.3, 4.6, 0.1, 0.6, 0.9, 0.34, '#b9bcba'); k.tube('metal', [[0, 6.6, 0], [0, 6.7, 2.6]], 0.045, '#8b8f90', 6); k.tube('metal', [[0, 6.6, 0], [0, 6.7, -2.6]], 0.045, '#8b8f90', 6); for (const z of [-2.5, -1.4, 1.4, 2.5]) near(k, 0, 6.86, z, z > 0 ? 1.57 : -1.57, () => { k.box('paint', -0.06, -0.06, -0.2, 0.12, 0.12, 0.42, '#2c2e30', [0.2, 0, 0]); }); }
  for (let i = 0; i < 40; i++) { const e = rr(392, 401), n = -351.4 + rr(-1.2, 1.2) - (e - 392) * 0.24; k.frame(e, g(e, n) + 0.08, n, rr(0, 6)); if (rnd() < 0.7) k.box('conc', 0, 0, 0, rr(0.08, 0.32), rr(0.06, 0.2), rr(0.08, 0.26), pick(['#a58a73', '#8f7a68', '#b7aa97', '#a5614c']), [rr(-0.4, 0.4), 0, rr(-0.4, 0.4)]); else k.box('paint', 0, 0.1, 0, rr(0.06, 0.14), 0.01, rr(0.05, 0.1), pick(['#dcd8cc', '#9ab0c4', '#c9a45a'])); }
}
