// What stands in and beside Balmatta Road and Collector's Gate Circle: weeds and dirt on the divider, fences, stalls, signals, paving, the blue fence of the building site.
// Every group hangs on a house in the same square of the map (GROUPS, at the end). What stands where: survey/balmatta/b1-jyoti-collector.jsonl; sizes, plants, dirt and everything marked estimated are laid out by eye.
import * as THREE from 'three';
import { rr, rnd, pick, setSeed } from '../textures.js';
import { groundHeight } from '../terrain.js';
import { road } from '../route/roads.js';
import { ribbon } from '../route/props.js';
import { bush, kerb } from '../route/shape.js';
import { on, ball, mast } from '../route/parts.js';
import { near, cyl, board } from './mgroad.kit.js';
import { bundle } from './clocktower.things.js';
import { at, arm, by, row, rowOn, way } from './balmatta.line.js';

const g = groundHeight, len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), YB = ['#2a2825', '#b98a34', '#35312b', '#a77c38'];
/** Puts the kit on the ground at a spot; its front looks towards the compass heading `face`. */
const stand = (k, [e, n], face = 180, up = 0) => k.frame(e, g(e, n) + up, n, Math.PI - face * Math.PI / 180);
/** Pieces of about `step` metres along a line: f(length, number, drop of the ground). */
const along = (k, pts, step, f) => { let i = 0; for (let q = 1; q < pts.length; q++) { const [a, b] = [pts[q - 1], pts[q]], n = Math.max(1, Math.round(len(a, b) / step)); for (let j = 0; j < n; j++) { const p = (t) => [a[0] + (b[0] - a[0]) * t / n, a[1] + (b[1] - a[1]) * t / n], A = p(j), B = p(j + 1), h = Math.max(g(...A), g(...B)); on(k, A, B, h); f(len(A, B), i++, h - Math.min(g(...A), g(...B))); } } };
/** Weeds in the divider and dirt over its paint. */
function divider(k, P, id, from = 0, to = 1e9) {
  const R = road(id), m = R.median, a = Math.max(from, m.from || 0), b = Math.min(to, m.to ?? 1e9, R.length), w = m.w / 2 + 0.008; for (let s = a + 0.4; s < b - 0.5; s += rr(0.8, 2.6)) { const [e, n] = R.at(s, rr(-0.16, 0.16)); if (rnd() < 0.7) bush(P, e, g(...R.at(s).slice(0, 2)) + m.h - 0.06, n, rr(0.14, 0.32), { h: rr(0.18, 0.45), N: 7, size: 0.22, kind: rnd() < 0.7 ? 'vine' : 'broad', tone: rr(0.75, 1.1) }); }
  for (let s = a; s < b - 0.3;) { const t = Math.min(b, s + rr(0.4, 1.8)); if (rnd() < 0.42) ribbon(k, 'conc', R, { a: s, b: t, l: -w, r: w, lift: m.h + 0.012, taper: 0.09, color: pick(['#2f2a25', '#453c33', '#575046', '#6b5a45']), step: 1 }); s = t + rr(0, 0.6); }
}
/** Old concrete slabs over the north footpath, some sunk or tipped, grass between them; a second strip of grass behind (e 588.5). */
function slabs(k, P, e0, e1) {
  setSeed(8501); for (let e = e0; e < e1; e += 0.62) for (let q = 0; q < 3; q++) { if (e > 591 && e < 597.4) continue; const d = -(8.36 + q * 0.7), [x, y] = by(e + rr(-0.02, 0.02), d - 0.33), lost = rnd(); if (lost < 0.13) { if (rnd() < 0.7) P.tuft(x, y, rr(0.2, 0.5)); continue; } k.frame(x, g(x, y), y, (90 - way(e)) * Math.PI / 180); k.box('flag', -0.3, -0.05, -0.33, 0.6, 0.075 + rr(0, 0.02), 0.66, pick(['#8f8a80', '#9a958a', '#827d73', '#a29c90']), lost > 0.9 ? [rr(-0.06, 0.06), 0, rr(-0.06, 0.06)] : undefined); }
  for (let e = e0; e < e1; e += rr(0.25, 0.7)) { const [x, y] = by(e, -rr(10.7, 12)); if (e > 591 && e < 597.4) continue; P.tuft(x, y, rr(0.25, 0.65)); if (rnd() < 0.12) bush(P, x, g(x, y), y, rr(0.3, 0.5), { h: rr(0.4, 0.8), N: 12, size: 0.3 }); }
}
/** Dark steel fence of upright bars between grey stone posts. */
const steel = (k, pts) => along(k, pts, 3, (L, i, d) => { k.box('coursed', -0.2, -0.4 - d, -0.2, 0.4, 2.4 + d, 0.4, pick(['#8f8b83', '#9a968d', '#86827a'])); k.box('conc', -0.24, 2, -0.24, 0.48, 0.09, 0.48, '#a39e93'); k.box('coursed', 0, -0.4 - d, -0.12, L, 0.8 + d, 0.24, '#8b877e'); for (const y of [0.55, 1.7]) k.box('metal', 0.2, y, -0.02, L - 0.4, 0.04, 0.04, '#232528'); for (let x = 0.3; x < L - 0.2; x += 0.13) k.box('metal', x, 0.4, -0.012, 0.022, 1.45, 0.022, '#232528'); });
/** Tea and fruit stall under a blue and white umbrella. */
function umbrella(k, p, face) {
  stand(k, p, face); k.tube('metal', [[0, -0.1, 0], [0, 2.5, 0]], 0.024, '#8f9598', 6); for (let i = 0; i < 10; i++) { const c = new THREE.ConeGeometry(1.35, 0.55, 3, 1, true, i / 10 * Math.PI * 2, Math.PI / 5); c.translate(0, 2.3, 0); k.add('sheet', c, i % 2 ? '#e8eaec' : '#2f63a8'); }
  k.box('wood', -0.9, 0.62, 0.2, 1.8, 0.05, 0.8, '#8b6a48'); for (const x of [-0.85, 0.79]) for (const z of [0.24, 0.92]) k.box('wood', x, 0, z, 0.06, 0.62, 0.06, '#7a5c3e'); for (let i = 0; i < 26; i++) ball(k, 'paint', -0.75 + (i % 9) * 0.19, 0.74 + (i > 17 ? 0.12 : 0), 0.36 + Math.floor((i % 18) / 9) * 0.22, rr(0.06, 0.09), pick(['#d9a62c', '#d9762c', '#7d9a3c', '#a5352c'])); cyl(k, 'metal', 0.6, 0.67, 0.75, 0.13, 0.32, '#b9bdbd', 10); k.box('paint', -0.95, 0, -0.75, 0.5, 0.42, 0.4, '#b7402f');
}
/** Black and yellow signal post with its lamps. arm: metres of the arm to the right of somebody who looks at the lamps (negative: left). */
function signal(k, p, face, reach = 0) {
  stand(k, p, face); k.box('conc', -0.3, -0.3, -0.3, 0.6, 0.42, 0.6, '#a39b8e'); const H = reach ? 5.8 : 3.4; for (let i = 0; i < 9; i++) if (0.1 + i * H / 9 < H) cyl(k, 'paint', 0, 0.1 + i * (H - 0.1) / 9, 0, reach ? 0.1 : 0.075, (H - 0.1) / 9, i % 2 ? '#26241f' : '#c9992f', 10);
  const heads = (x, y) => { k.box('paint', x - 0.18, y, 0.06, 0.36, 1.04, 0.2, '#151618'); ['#8e2620', '#7d6420', '#1f6e45'].forEach((c, i) => { ball(k, 'glass', x, y + 0.84 - i * 0.32, 0.25, 0.105, c); k.box('paint', x - 0.14, y + 0.95 - i * 0.32, 0.26, 0.28, 0.02, 0.17, '#151618'); }); }; heads(0, 2.3);
  if (reach) { const n = 8, d = Math.sign(reach), s = Math.abs(reach) / n; for (let i = 0; i < n; i++) k.box('paint', Math.min(d * i * s, d * (i + 1) * s), 5.62, -0.06, s, 0.12, 0.12, i % 2 ? '#26241f' : '#c9992f'); heads(reach * 0.94, 4.9); heads(reach * 0.5, 4.9); }
}
/** Bright blue corrugated sheets with posters, one time taller, one time lower. */
function blueFence(k, S, pts) { along(k, pts, 1.1, (L, i, d) => { const h = 2.5 + rr(-0.05, 0.07), c = pick(['#2a63ae', '#2f6cb8', '#285ca2', '#336fb8']); k.box('sheet', 0, -0.15 - d, -0.03, L + 0.02, h + 0.15 + d, 0.03, c); for (let x = 0.06; x < L; x += 0.17) k.box('sheet', x, -0.1 - d, 0, 0.06, h + 0.05 + d, 0.022, c); if (i % 2 === 0) k.box('metal', 0, -0.4 - d, -0.12, 0.07, h + 0.5 + d, 0.07, '#5b5751'); if ((i * 7) % 5 === 1) { const [t, bg, fg] = [['EXHIBITION', '#e6e2d6', '#a5232a'], ['ಜಾತ್ರೆ', '#c9922e', '#3a1d12'], ['ADMISSIONS', '#1f7a5a', '#fff'], ['CONCERT', '#e9e6dc', '#24407f']][(i * 3) % 4]; for (let q = 0; q < 2; q++) S.add(k.m, 0.06 + q * 0.5, 1 + (q % 2) * 0.05, 0.028, 0.46, 0.68, { word: t, art: 'word', bg, fg, unlit: true, sharp: 0.7 }); } }); }

/** The bundle of wires hangs from lamp to lamp over the divider (all five pictures). */
const wires = (k, ...E) => { for (let i = 1; i < E.length; i++) { const [a, b] = [by(E[i - 1]), by(E[i])]; bundle(k, [a[0], g(...a) + 8.3, a[1]], [b[0], g(...b) + 8.3, b[1]], 5, 0.7); } };
/** North side from the end of jyoti-e to the shop house (e 514.7, heading 75). */
function west(k, S, P) {
  setSeed(8511); wires(k, 538.2, 574); divider(k, P, 'bm-1'); divider(k, P, 'bm-2', 0, 60); steel(k, row(503, 519, -13.4, 6)); umbrella(k, by(524.6, -13.2), 165);
  { const f = way(529) + 90; stand(k, by(524.4, -15.4), f + 15); for (const x of [-0.95, 0.95]) k.tube('metal', [[x, -0.3, -0.06], [x, 2.9, -0.06]], 0.04, '#aeb3b5', 7); board(S, k, -1.05, 1.75, 0, 2.1, 1.1, 'PARKING', { word2: 'ವಾಹನ ನಿಲುಗಡೆ', split: 0.55, bg: '#eceae3', bg2: '#2f63a8', fg: '#2f63a8', fg2: '#fff' }); }
  { const a = by(526, -15.6), b = by(533, -15.6), L = on(k, a, b, g(...a)); for (const x of [0, L - 0.3]) k.box('plaster', x, -0.4, -0.3, 0.3, 4, 0.3, '#a8a59c'); board(S, k, 0, 3.6, 0.02, L, 0.95, 'SAW MILL ROAD', { word2: 'ಮರದ ಮಿಲ್', bg: '#24508f', bg2: '#24508f', fg: '#fff', fg2: '#fff', lit: true }); for (const s of [0, 1]) for (let i = 0; i < 13; i++) k.box('metal', s ? L - 0.45 - i * 0.24 : 0.36 + i * 0.24, 0.08, -0.16, 0.035, 2.1, 0.035, '#2f3336'); for (const y of [0.1, 1.1, 2.1]) k.box('metal', 0.3, y, -0.17, L - 0.6, 0.05, 0.05, '#2f3336'); }
  for (let i = 0; i < 7; i++) { stand(k, by(526 + i * 1.7, -14.4), rr(0, 20)); for (let j = 0; j < 5; j++) for (let q = 0; q < 2; q++) k.box('paint', -0.13 + q * 0.13, j * 0.15, -0.13, 0.13, 0.15, 0.26, (j + q) % 2 ? '#1d1c1b' : '#e6e4dc'); }
  slabs(k, P, 588.4, 590.6); for (let i = 0; i < 40; i++) { const [e, n] = by(rr(503, 521), -rr(14, 20)); P.tuft(e, n, rr(0.25, 0.6)); }
  for (const e of [504.6, 509, 515.6, 522.4, 533, 541.4, 549, 560]) potOrStep(k, by(e, 14.2));
}
/** Small things on the south footpath before the shops: steps, crates, boards; estimated. */
function potOrStep(k, p) { stand(k, p, 345 + rr(-12, 12)); const t = rnd(); if (t < 0.4) for (let i = 0; i < 3; i++) k.box('paint', -0.25, 0.01 + i * 0.27, -0.18, 0.5, 0.25, 0.36, pick(['#b7402f', '#2f62a3', '#c79a2e'])); else if (t < 0.7) { k.box('metal', -0.32, 0.01, -0.02, 0.64, 1, 0.04, pick(['#c3262b', '#f0c330', '#1f5fa8'])); } else cyl(k, 'conc', 0, 0, 0, 0.22, 0.5, '#a3583c', 10); }
/** From the ribbed house to Juice Junction. */
function middle(k, S, P) {
  setSeed(8521); wires(k, 574, 610, 645); divider(k, P, 'bm-2', 60); divider(k, P, 'bm-3', 0, 45); slabs(k, P, 597.6, 633);
  // green corrugated sheet gate between weathered red and white pillars (e 588.5)
  { const a = by(591.4, -14.7), b = by(597.2, -14.5), L = on(k, a, b, g(...a)); for (const x of [-0.45, L]) for (let j = 0; j < 5; j++) k.box('plaster', x, j ? j * 0.55 : -0.5, -0.25, 0.45, j ? 0.55 : 1.05, 0.45, j % 2 ? '#c9c4b8' : '#8f3f34'); for (let x = 0.02; x < L - 0.1; x += 0.2) { k.box('sheet', x, 0.08, -0.05, 0.2, 2.4, 0.03, '#3a7a56'); k.box('sheet', x + 0.05, 0.1, -0.02, 0.09, 2.36, 0.025, '#357050'); } }
  // torn posters on the mossy wall, moss at its foot
  along(k, [by(598.4, -14.08), by(601.6, -12.98)], 1.5, (L, i) => { if ((i * 5) % 7 < 3) k.box('paint', 0.2, rr(0.8, 1.2), 0.012, rr(0.4, 0.7), rr(0.5, 0.75), 0.008, pick(['#d9d4c6', '#b8a98c', '#a5564a', '#8fa0a8']), [0, 0, rr(-0.05, 0.05)]); k.box('conc', 0, 0, 0.006, L, rr(0.3, 0.6), 0.006, pick(['#4f5a3c', '#5a6344', '#474f38'])); });
  // turquoise advertising board of about 9 x 5 m on a steel frame, and two lattice masts, 25 to 30 m
  { const p = [608.1, -282], f = 255; stand(k, p, f); for (let i = 0; i <= 4; i++) { const x = -4.5 + i * 2.25; k.box('metal', x - 0.07, -0.6, -0.36, 0.14, 13, 0.14, '#5b5148'); k.tube('metal', [[x, -0.3, -2.4], [x, 10, -0.36]], 0.05, '#5b5148', 5); } board(S, k, -4.5, 7.2, 0, 9, 5, 'VILLA PLOTS', { word2: 'ನಿವೇಶನಗಳು', split: 0.62, bg: '#1d9a98', bg2: '#1d9a98', fg: '#fff', fg2: '#fff', lit: true }); }
  for (const [p, H] of [[[608, -273.4], 30], [[619.3, -278.9], 28]]) { stand(k, p, 20); mast(k, 0, -0.2, 0, H, 2, '#a5a9aa'); }
  // short post in the divider beside the lamp (e 652.1)
  stand(k, by(656, 0), 0, 0.4); cyl(k, 'paint', 0, 0, 0, 0.05, 1.1, '#c9992f', 8);
}
/** From Juice Junction to the second petrol station. */
function junction(k, S, P) {
  setSeed(8531); wires(k, 645, 678.5, 711); divider(k, P, 'bm-3', 45); divider(k, P, 'bm-4', 0, 12); void S;
  for (const [e, d] of [[701.4, 13.2], [702.6, 13.8], [703.8, 13.1]]) { stand(k, by(e, d), 345); k.box('paint', -0.24, 0, -0.24, 0.48, 0.44, 0.48, pick(['#a92b26', '#2f5fa3'])); }
  for (let i = 0; i < 12; i++) { const [e, n] = by(rr(699, 707), rr(24, 30)); P.tuft(e, n, rr(0.3, 0.7)); }
}
/** The south corner: grey paving with dark red bands, stall, blue advertising wall, hedge, signals, kerbed nose of the divider. */
function circle(k, S, P) {
  setSeed(8541); wires(k, 711, 744, 762.4); divider(k, P, 'bm-4', 12);
  // kerbed nose with the lamp and a signal (heading 10 from the middle)
  { const c = by(763, 0), R = [[-3.4, -0.95], [-0.6, -0.95], [0.5, -0.62], [0.95, 0], [0.5, 0.62], [-0.6, 0.95], [-3.4, 0.95]].map(([x, y]) => [c[0] + x, c[1] + y]); kerb(k, [...R, R[0]], { h: 0.3, w: 0.2, len: 0.45, colors: YB }); k.frame(c[0], g(...c), c[1]); k.box('conc', -3.4, -0.1, -0.8, 3.7, 0.36, 1.6, '#8f897e'); signal(k, by(762.6, 0.05), 270); }
  // bands of dark red stones in the grey paving, 6 to 7 m deep
  for (let e = 729; e < 751.6; e += 2.6) { const a = by(e, 10.6), b = by(e, 17), L = on(k, a, b, Math.max(g(...a), g(...b)) + 0.004); k.box('flag', 0, -0.05, -0.15, L, 0.068, 0.3, pick(['#6e3a34', '#74413a', '#683731'])); }
  // juice stall in a dark green and black container, black awning, pictures, dustbin, stool
  { stand(k, by(733.4, 14.6), 0); k.box('sheet', -2.1, 0, -2.2, 4.2, 2.6, 2.2, '#1f3a2c'); k.box('paint', -2.15, 2.6, -2.25, 4.3, 0.08, 2.3, '#16181a'); k.box('dark', -1.8, 1, -0.02, 3.1, 1.2, 0.04, '#1a1715'); k.box('wood', -1.9, 0.95, 0, 3.3, 0.06, 0.4, '#5d4533'); const a = new THREE.BoxGeometry(4.3, 0.05, 1.5); a.rotateX(0.24); a.translate(0, 2.4, 0.7); k.add('sheet', a, '#1a1a1c'); for (let i = 0; i < 3; i++) { ball(k, 'paint', -1.5 + i * 0.35, 1.1, 0.2, 0.09, ['#d9762c', '#7d9a3c', '#d9a62c'][i]); S.add(k.m, -1.85 + i * 0.98, 0.14, 0.02, 0.9, 0.74, { word: ['MANGO', 'LIME', 'GRAPE'][i], art: 'word', bg: ['#d9a62c', '#4a8a4a', '#5a2f6a'][i], fg: '#fff', unlit: true }); } cyl(k, 'paint', 2.7, 0, 0.2, 0.26, 0.8, '#2f6e3f', 12); cyl(k, 'paint', 1.2, 0, 1.2, 0.17, 0.5, '#a92b26', 10); }
  // big blue advertising board on the west side of the showroom, from 2.3 to 9 m (measured by the line of sight, e 720.6)
  { const a = [736.7, -284.8], b = [737.9, -297.6], L = on(k, a, b, g(...a)); k.box('sheet', 0, 2.3, -0.1, L, 6.7, 0.1, '#2f7fb8'); for (let x = 0.3; x < L; x += 3) k.box('metal', x, -0.4, -0.16, 0.12, 2.9, 0.12, '#5b5751'); board(S, k, 0.4, 3.4, 0.06, L - 0.8, 4.4, 'OPENING SOON', { word2: 'ಶೀಘ್ರದಲ್ಲಿ', split: 0.62, bg: '#24508f', bg2: '#24508f', fg: '#fff', fg2: '#f0c84a' }); }
  // hedge about 1 m high at the corner
  for (let i = 0; i <= 22; i++) { const e = 745 + i * 0.36, [x, y] = by(e, 16.6); bush(P, x, g(x, y), y, 0.42, { h: 0.55, N: 24, size: 0.3, tone: 0.85 }); bush(P, x, g(x, y) + 0.4, y, 0.38, { h: 0.5, N: 14, size: 0.3, tone: 0.95 }); }
  signal(k, [777.6, -288.8], 10); // black and yellow post at the left corner of the small road (heading 190); one before the panelled house (heading 140 to 160)
  signal(k, [784.7, -293.2], 330);
  for (let i = 0; i < 40; i++) { const [e, n] = at('south', rr(26, 58), pick([-1, 1]) * rr(3, 5)); P.tuft(e, n, rr(0.2, 0.5)); }
}
/** Between the two roads: closed building site. */
function site(k, S, P) {
  setSeed(8551); divider(k, P, 'bm-kankanadi'); const F = [...rowOn('kadri', 74, 34, 7.6, 9), [791.3, -257.1], [793, -265.8], [802.4, -271], [820, -277.4], [846, -285.4]]; /* foot measured from the middle of the circle at three points */ blueFence(k, S, F);
  { stand(k, [791, -262.4], 262); k.box('paint', -0.9, 0, -1.6, 1.8, 2.35, 1.6, '#2a63ae'); k.box('paint', -1.05, 2.35, -1.75, 2.1, 0.1, 1.95, '#dfe2e2'); k.box('dark', -0.55, 1.05, 0, 1.1, 0.8, 0.03, '#23282b'); board(S, k, -0.8, 1.95, 0.05, 1.6, 0.34, 'POLICE', { word2: 'ಪೊಲೀಸ್', bg: '#eeece5', bg2: '#eeece5', fg: '#24407f', fg2: '#24407f' }); }
  for (let i = 0; i < 90; i++) { const s = rr(26, 74), k1 = rnd() < 0.5, [e, n] = k1 ? at('kankanadi', s, -rr(8.5, 9.3)) : at('kadri', s, rr(6.4, 7.3)); P.tuft(e, n, rr(0.25, 0.6)); }
  signal(k, at('kadri', 19.6, -6.9), 245, 5.2); // yellow and black arm over the faded zebra
  { stand(k, at('kadri', 24, -7.4), 240); k.tube('metal', [[0, -0.3, 0], [0, 3.6, 0]], 0.05, '#8d9294', 7); for (const [y, t] of [[2.8, 'KADRI'], [2.15, 'BEJAI']]) board(S, k, -0.95, y, 0.09, 1.9, 0.56, t, { word2: t === 'KADRI' ? 'ಕದ್ರಿ' : 'ಬಿಜೈ', bg: '#1f55a5', bg2: '#1f55a5', fg: '#fff', fg2: '#fff' }); }
}
/** Apron of the glass house: guard's booth. */
function apron(k, S) { setSeed(8561); void S; const [e, n] = [763.6, -253.4]; stand(k, [e, n], 170); k.box('paint', -0.65, 0, -1.3, 1.3, 2.3, 1.3, '#d9d6cc'); k.box('glass', -0.5, 1, 0.005, 1, 0.9, 0.02, '#4a5a62'); k.box('paint', -0.8, 2.3, -1.45, 1.6, 0.08, 1.6, '#7a2f2a'); }
void arm;
export const GROUPS = { bmgrey: west, bmribs: middle, bmlow: junction, bmcurve: circle, bmhull: site, bmglass: apron };
