// Furniture of Bunts Hostel circle: the small island with the signal column, arched name board and advert box, the hedge divider of
// Light House Hill Road with its flower bowl, the Kadri Road divider with the signal arm, and the bus shelter.
// Placed by crossing sight lines from Street View Q (heading 88), Y (205, 80) and Z (4, 157), all 40 or 80 degrees wide, May and June 2025, looked at 22 Dec 2026
// (links in src/data/sources.js, `bunts`). The column agrees from all three to 0.1 m. The same things stand there in the November 2025 walk video, 0:00 to 0:28.
import * as THREE from 'three';
import { rr, rnd, pick, setSeed } from '../textures.js';
import { belowPaving as groundHeight } from '../terrain.js';
import { plate, hexa, bush, stones } from '../route/shape.js';
import { on, at, ball } from '../route/parts.js';
import { hill } from './bunts.hill.js';

export const ISLAND = [[339.9, 90.9], [339, 91.5], [337.9, 90.8], [336.3, 87.6], [335.3, 85.3], [335.7, 84.2], [337, 84.1], [338.4, 85.4], [339.6, 88.3]];
export const HEDGE = [[332.9, 71.6], [333.6, 69], [335.5, 63.4], [339.2, 55.5], [341.8, 46.8], [344.8, 37.6], [350.6, 19], [358.2, -6], [366.4, -32]]; // middle of the planted divider
const GREY = '#8d9293', YEL = '#c98f2b';
const turned = (k, dx, dz, a, f) => { const m = k.m; k.m = at(k, dx, 0, dz, a); f(); k.m = m; };
const drum = (k, mat, x, y, z, r0, r1, h, c, n = 18) => { const g = new THREE.CylinderGeometry(r1, r0, h, n); g.translate(x, y + h / 2, z); k.add(mat, g, c); };

function column(k) { // grey smart pole: tall head with a slotted light, cameras, a dark number board, a cabinet at the foot
  k.frame(338.8, groundHeight(338.8, 89.7), 89.7, -0.1); drum(k, 'conc', 0, -0.2, 0, 0.42, 0.42, 0.45, '#8b867c'); drum(k, 'paint', 0, 0.2, 0, 0.16, 0.13, 7.2, GREY);
  drum(k, 'paint', 0, 7.2, 0, 0.36, 0.42, 0.25, '#a9adad', 8); drum(k, 'paint', 0, 7.45, 0, 0.44, 0.44, 1.95, '#c3c6c5', 8); drum(k, 'paint', 0, 9.4, 0, 0.5, 0.12, 0.3, '#b3b6b5', 8);
  for (let i = 0; i < 4; i++) turned(k, 0, 0, i * Math.PI / 2, () => { k.box('dark', -0.11, 7.7, 0.4, 0.22, 1.5, 0.03, '#7a7f80'); k.box('glass', -0.075, 7.8, 0.42, 0.15, 1.3, 0.02, '#dfe5e6'); });
  for (const [y, a, l] of [[6.75, 0.5, 0.8], [6.75, 2.7, 0.8], [6.3, -1.3, 0.55], [6.1, 1.7, 0.6]]) turned(k, 0, 0, a, () => { k.tube('metal', [[0, y - 0.2, 0], [0, y, l]], 0.025, '#b9bcbc', 6); k.box('paint', -0.07, y - 0.02, l - 0.1, 0.14, 0.13, 0.42, '#e6e7e5', [0.25, 0, 0]); });
  ball(k, 'paint', -0.55, 5.85, 0.1, 0.13, '#e2e3e1'); k.tube('metal', [[0, 6, 0], [-0.55, 6, 0.1]], 0.02, '#a9acac', 5);
  turned(k, 0.4, 0, 1.15, () => { k.box('paint', -0.45, 4, -0.1, 0.9, 1.5, 0.2, '#6d7273'); k.box('dark', -0.38, 4.07, 0.1, 0.76, 1.36, 0.02, '#2b2a1c'); for (let i = 0; i < 9; i++) k.box('paint', -0.32, 4.16 + i * 0.14, 0.12, 0.64, 0.035, 0.004, '#8c7a2a'); });
  k.box('paint', -0.85, 0.55, 0.14, 0.62, 1.15, 0.42, '#8f9596'); k.box('metal', -0.8, 0.1, 0.2, 0.52, 0.45, 0.3, '#6f7576'); k.box('dark', -0.79, 1.4, 0.565, 0.5, 0.14, 0.008, '#565b5c'); k.box('paint', 0.2, 1.3, 0.12, 0.4, 0.75, 0.3, '#a2a7a7');
}
function nameboard(k, S) { // yellow arched board between two square yellow posts, 2.2 m wide, top at 3 m
  const y0 = groundHeight(338.3, 87.4), L = on(k, [338.55, 88.5], [338.05, 86.3], y0); for (const x of [-0.12, L - 0.12]) { k.box('paint', x, -0.2, -0.13, 0.26, 2.5, 0.26, YEL); k.box('paint', x - 0.03, 2.3, -0.16, 0.32, 0.07, 0.32, '#b07a22'); }
  const p = [[0.05, 1.62], [L - 0.05, 1.62], [L - 0.05, 2.3]]; for (let i = 0; i <= 14; i++) { const t = i / 14; p.push([L - 0.05 - (L - 0.1) * t, 2.3 + Math.sin(Math.PI * t) ** 1.6 * 0.6]); } plate(k, 'paint', p, -0.05, 0.05, '#dcae4a');
  for (const s of [0, 1]) turned(k, s ? L : 0, 0, s * Math.PI, () => { S.add(k.m, 0.15, 1.7, 0.056, L - 0.3, 0.72, { word: 'ಬಂಟ್ಸ್ ಹಾಸ್ಟೆಲ್ ವೃತ್ತ', word2: 'BUNTS HOSTEL CIRCLE', art: 'word', bg: '#dcae4a', bg2: '#d3a440', fg: '#4a2e14', fg2: '#4a2e14', unlit: true }); const g = new THREE.CylinderGeometry(0.17, 0.17, 0.02, 20); g.rotateX(Math.PI / 2); g.translate(L / 2, 2.6, 0.062); k.add('paint', g, '#f1ead6'); });
}
function advertbox(k, S) { // yellow lit cube on four legs with small boards below
  k.frame(336.8, groundHeight(336.8, 85.6), 85.6, 0.42); for (const x of [-0.6, 0.55]) for (const z of [-0.6, 0.55]) k.box('metal', x, -0.2, z, 0.05, 2.75, 0.05, '#c9cbc8');
  k.box('paint', -0.62, 2.55, -0.62, 1.24, 1.25, 1.24, '#e8d14a'); hexa(k, 'paint', [[-0.66, 3.8, 0.66], [-0.66, 3.8, -0.66], [-0.4, 4, -0.4], [-0.4, 4, 0.4]], [[0.66, 3.8, 0.66], [0.66, 3.8, -0.66], [0.4, 4, -0.4], [0.4, 4, 0.4]], '#dedbd0');
  for (let i = 0; i < 4; i++) turned(k, 0, 0, i * Math.PI / 2, () => { S.add(k.m, -0.6, 2.58, 0.63, 1.2, 1.18, { word: 'SUNRISE', word2: 'TILES · BATH · KITCHEN', art: 'word', bg: '#efe06a', bg2: '#e2cc3c', fg: '#24509f', fg2: '#3c3a2a', split: 0.6 }); S.add(k.m, -0.58, 1.05, 0.61, 1.16, 0.55, { word: 'DRIVE SAFE', art: 'word', bg: '#efe06a', fg: '#b3282a', unlit: true }); });
  drum(k, 'paint', 0, 0, 0, 0.3, 0.3, 0.85, '#b9342c');
}
function island(k, S, P) { // low broken kerb round rough grass
  const ring = [...ISLAND, ISLAND[0]], c = [337.6, 87.9], g = (e, n) => groundHeight(e, n); stones(k, ring, { h: 0.24, len: 0.5, w: 0.26, lost: 0.09, tone: ['#4f473f', '#6a5f53', '#5b5148', '#77695a'], gaps: [[335.9, 84.1, 0.5]] });
  for (let i = 0; i < ISLAND.length; i++) { const a = ISLAND[i], b = ring[i + 1], q = ([e, n], t) => [e + (c[0] - e) * t, n + (c[1] - n) * t], f = ([e, n], y) => [e, g(e, n) + y, -n]; k.frame(0, 0, 0); hexa(k, 'conc', [f(q(a, 0.06), -0.1), f(q(b, 0.06), -0.1), f(c, 0), f(c, -0.1)], [f(q(a, 0.06), 0.15), f(q(b, 0.06), 0.15), f(c, 0.27), f(c, 0.2)], pick(['#6b5a44', '#75624a', '#63543f'])); }
  const inside = () => { const i = Math.floor(rnd() * ISLAND.length), a = ISLAND[i], b = ring[i + 1], t = rnd(), u = Math.sqrt(rnd()) * 0.92; return [c[0] + (a[0] + (b[0] - a[0]) * t - c[0]) * u, c[1] + (a[1] + (b[1] - a[1]) * t - c[1]) * u]; };
  for (let i = 0; i < 130; i++) { const [e, n] = inside(); P.tuft(e, n, rr(0.22, 0.55)); } for (let i = 0; i < 5; i++) { const [e, n] = inside(); P.shrub(e, n, rr(0.3, 0.5), 'vine', 12, 0.8); }
  column(k); nameboard(k, S); advertbox(k, S);
}
function hedge(k, S, P) { // Light House Hill Road divider: black and ochre blocks, thick mixed hedge, a dark plaque, a pillar with a brass bowl of flowers
  const W = 0.72, off = (d) => HEDGE.map((q, i) => { const a = HEDGE[Math.max(0, i - 1)], c = HEDGE[Math.min(HEDGE.length - 1, i + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]); return [q[0] - (c[1] - a[1]) / l * d, q[1] + (c[0] - a[0]) / l * d]; }), R = off(W), Q = off(-W), nose = [Q[0], [332.75, 72.3], R[0]];
  const blocks = (line) => { let n = 0; for (let i = 1; i < line.length; i++) { const [a, b] = [line[i - 1], line[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), N = Math.max(1, Math.round(L / 0.62)); for (let q = 0; q < N; q++) { const t = (q + 0.5) / N, e = a[0] + (b[0] - a[0]) * t, m = a[1] + (b[1] - a[1]) * t; k.frame(e, groundHeight(e, m), m, Math.atan2(b[1] - a[1], b[0] - a[0]) + rr(-0.03, 0.03)); if (rnd() < 0.03) continue; k.box('conc', -L / N / 2, -0.15, -0.1, L / N - 0.015, 0.52 + rr(-0.03, 0.02), 0.2, n++ % 2 ? pick(['#c39a63', '#b98f58', '#cfa972']) : pick(['#33312e', '#3d3a36']), [rr(-0.05, 0.05), 0, 0]); } } }; blocks(R); blocks(Q); blocks(nose);
  for (let i = 1; i < HEDGE.length; i++) { const [a, b] = [HEDGE[i - 1], HEDGE[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); k.frame(a[0], groundHeight(...a), a[1], Math.atan2(b[1] - a[1], b[0] - a[0])); k.box('conc', 0, -0.2, -W + 0.1, L, 0.5, W * 2 - 0.2, '#5b4533');
    for (let s = 0.7; s < L; s += i > 6 ? rr(1.2, 2) : i > 4 ? rr(0.6, 1) : rr(0.5, 0.75)) { const t = s / L, e = a[0] + (b[0] - a[0]) * t + rr(-0.3, 0.3), n = a[1] + (b[1] - a[1]) * t + rr(-0.3, 0.3); if (Math.hypot(e - 333.4, n - 70.1) < 0.7 || (n < 59 && rnd() < 0.07)) continue; const r = rr(0.5, 0.8); bush(P, e, groundHeight(e, n) + 0.3, n, r * 1.12, { h: rr(0.75, 1.35), N: i > 5 ? 26 : 34, size: rr(0.3, 0.5), tone: pick([1, 1.15, 1.3, 0.85]) }); if (rnd() < 0.3) P.shrub(e, n, r * 0.7, 'vine', 10, 1.25); } }
  // the taller plant with hand-shaped leaves right behind the pillar, the low rail round the nose
  bush(P, 334, groundHeight(334, 68.6) + 0.7, 68.6, 0.95, { h: 1.6, N: 46, size: 0.55, tone: 0.95 }); { k.frame(0, 0, 0); const p = [[332, 70.3], [331.95, 71.4], [332.6, 72.2], [333.4, 72.1], [334, 71.2]].map(([e, n]) => [e, groundHeight(e, n) + 0.75, -n]); k.tube('metal', p, 0.03, '#3a3734', 6); for (const [x, y, z] of p) k.tube('metal', [[x, y - 0.55, z], [x, y, z]], 0.025, '#3a3734', 5); }
  { const L = on(k, [332.9, 68], [334.3, 64.7], groundHeight(333.6, 66.4)); k.box('coursed', 0, 0.2, 0.02, L, 0.62, 0.12, '#3c352f'); k.box('conc', -0.04, 0.8, 0, L + 0.08, 0.05, 0.17, '#4a4139'); S.add(k.m, 0.3, 0.3, 0.145, L - 0.6, 0.42, { word: 'ಸ್ವಚ್ಛ ಮಂಗಳೂರು · ಹಸಿರು ಮಂಗಳೂರು', art: 'word', bg: '#3c352f', fg: '#cfa84d', unlit: true }); }
  k.frame(333.4, groundHeight(333.4, 70.1), 70.1, 0.4); k.box('conc', -0.35, -0.2, -0.35, 0.7, 2.95, 0.7, '#d9d7ce'); for (const [y, w, h] of [[2.35, 0.78, 0.09], [2.72, 0.8, 0.1], [2.82, 0.96, 0.16], [2.98, 0.84, 0.06]]) k.box('conc', -w / 2, y, -w / 2, w, h, w, '#7d2f33'); k.box('conc', -0.42, 0.1, -0.42, 0.84, 0.35, 0.84, '#7d2f33');
  { const g = new THREE.LatheGeometry([[0.16, 0], [0.22, 0.05], [0.42, 0.14], [0.55, 0.28], [0.6, 0.36], [0.55, 0.37], [0, 0.33]].map(([x, y]) => new THREE.Vector2(x, y)), 26); g.translate(0, 3.04, 0); k.add('metal', g, '#a58242'); }
  for (let i = 0; i < 120; i++) { const a = rr(0, 6.28), r = Math.sqrt(rnd()) * 0.58, g = new THREE.IcosahedronGeometry(rr(0.025, 0.055), 0); g.translate(Math.cos(a) * r, 3.42 + (0.6 - r) * 0.35 + rr(-0.05, 0.1), Math.sin(a) * r); k.add('paint', g, pick(['#d9566a', '#c6324c', '#e98a99', '#efd9d6', '#4d6b36', '#5e7a3e', '#3f5a30'])); }
}
function kadri(k, S) { // signal arm on the divider, banner on the lamp post, a loose block on the kerb
  const signal = (y) => { k.box('paint', -0.17, y, 0.1, 0.34, 1, 0.2, '#17181a'); for (const [i, c] of [[0, '#1f6e45'], [1, '#8a6a1e'], [2, '#a02a22']]) { ball(k, 'glass', 0, y + 0.18 + i * 0.32, 0.3, 0.1, c); k.box('paint', -0.13, y + 0.29 + i * 0.32, 0.3, 0.26, 0.02, 0.16, '#17181a'); } };
  const strip = (z, y) => { for (const a of [Math.PI / 2, -Math.PI / 2]) turned(k, 0, z, a, () => { k.box('paint', -0.5, y, 0.06, 1, 0.32, 0.2, '#17181a'); for (const [i, c] of [[0, '#1f6e45'], [1, '#8a6a1e'], [2, '#a02a22']]) { ball(k, 'glass', -0.32 + i * 0.32, y + 0.16, 0.26, 0.1, c); k.box('paint', -0.45 + i * 0.32, y + 0.27, 0.26, 0.26, 0.02, 0.16, '#17181a'); } }); };
  // bent yellow post on the divider, its arm over the lane that leaves the circle, two flat signal heads under the arm, a camera at the tip
  { const e = 344.5, n = 103.9; k.frame(e, groundHeight(e, n), n, Math.PI + 0.41); drum(k, 'paint', 0, 0, 0, 0.12, 0.1, 4.9, YEL); k.tube('metal', [[0, 4.8, 0], [0, 5.2, 0.12], [0, 5.42, 0.5], [0, 5.62, 4.4]], 0.085, YEL, 9); for (const [y, z] of [[3.9, 1.5], [4.3, 1.05]]) k.tube('metal', [[0, y, 0.05], [0, 5.38 + z * 0.05, z]], 0.035, YEL, 6); strip(2.2, 5.1); strip(3.5, 5.16); k.box('paint', -0.06, 5.35, 4.2, 0.12, 0.12, 0.34, '#dcdedd'); k.tube('dark', [[0.02, 5.7, 4.1], [0.05, 5.9, 2.4], [0.02, 5.6, 0.6], [0.1, 3, 0.08]], 0.018, '#1b1b1c', 4); }
  // smaller signal at the corner of Abhiman Plaza, on a concrete stump with bills
  { const e = 346.4, n = 91; k.frame(e, groundHeight(e, n), n, 0.7); drum(k, 'paint', 0, -0.2, 0, 0.09, 0.07, 4.7, YEL); signal(3.3); turned(k, 0, 0, Math.PI, () => signal(3.3)); k.box('conc', 0.9, -0.2, -0.3, 0.7, 1.7, 0.6, '#9a9284'); k.box('paint', 0.98, 0.5, 0.305, 0.5, 0.65, 0.01, '#d9cfa8'); }
  { const e = 342.4, n = 102.2; k.frame(e, groundHeight(e, n) + 0.4, n, 0.62); }
for (const s of [0, Math.PI]) turned(k, 0, 0, s, () => { k.box('paint', -0.18, 0.15, 0.1, 0.36, 3.1, 0.012, '#dfe9dc'); S.add(k.m, -0.18, 1.7, 0.116, 0.36, 1.5, { word: '25', word2: 'ಸಂಭ್ರಮ', art: 'word', bg: '#cfe6c4', bg2: '#7db35f', fg: '#1f6b34', fg2: '#a3262a', unlit: true }); });
  k.frame(349.6, groundHeight(349.6, 107.4) + 0.42, 107.4, 0.9); k.box('conc', -0.16, 0, -0.1, 0.34, 0.13, 0.2, '#8f8778');
}
function shelter(k, S) { // bus shelter against the stone wall: thin posts, black advert band, long bench
  const L = on(k, [354.2, 123.4], [360.6, 127], groundHeight(356.4, 123.6)); k.box('conc', 0, -0.2, -0.6, L, 0.36, 2.5, '#8c8478'); for (const x of [0.1, L / 2, L - 0.15]) for (const z of [-0.45, 1.6]) k.tube('metal', [[x, 0.1, z], [x, 2.35, z]], 0.04, '#6e6a63', 7);
  k.box('sheet', -0.15, 2.32, -0.6, L + 0.3, 0.06, 2.5, '#7d766a'); for (const [x, w, t, c] of [[0, L * 0.45, 'ಸ್ವರ್ಣ', '#1f1d1b'], [L * 0.45, L * 0.3, 'JEWELLERS', '#2a2623'], [L * 0.75, L * 0.25, 'ಸ್ವರ್ಣ', '#a52b34']]) { k.box('metal', x, 2.3, 1.82, w - 0.03, 1, 0.06, '#33302d'); S.add(k.m, x + 0.03, 2.33, 1.89, w - 0.1, 0.94, { word: t, art: 'word', bg: c, fg: '#e6d2a0' }); }
  k.box('conc', 0.3, 0.55, -0.4, L - 0.6, 0.07, 0.42, '#7a7168'); for (const x of [0.6, L / 2, L - 0.8]) k.box('conc', x, 0.1, -0.35, 0.2, 0.46, 0.32, '#6d655c'); k.box('rubble', -0.4, -0.2, -0.95, L + 0.8, 2.1, 0.35, '#b5a184');
}
export function circle(k, S, P) { setSeed(6301); island(k, S, P); hedge(k, S, P); kadri(k, S); shelter(k, S); hill(k, S, P); }
