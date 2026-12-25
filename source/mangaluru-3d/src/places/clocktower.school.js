// The brick-red school houses under old tiles behind the painted wall (`ctcollege`, `ctcollege4`).
// The southern one is read from https://www.google.com/maps/@?api=1&map_action=pano&pano=noxJQVkH60q5jZwr96ahlA&heading=120 (-492.5, -1123), picture of May 2025, looked at on 24 December 2026: its front runs along 197 degrees, 16 m from the camera;
// lower eave 3.9 m, upper windows 6.8 to 7.7 m, upper eave 8.5 m, ridge 12.8 m over the road, arches 3.6 m apart; good to about 0.4 m. How far it goes south behind the trees (30 m), its depth and its back are ESTIMATED.
// The northern one shows only through two gaps in the crowns (pano ONKcHByL2_US85RVYo2QZA heading 130): where it ends in the south is seen, the rest is drawn like the other one, ESTIMATED.
import * as THREE from 'three';
import { rr, pick, setSeed } from '../textures.js';
import { on } from '../route/parts.js';
import { bush, plate, worldOf } from '../route/shape.js';
import { terrainHeight } from '../terrain.js';
import { near, full } from './mgroad.kit.js';
import { pipe, tongues } from './statebank.market.kit.js';

const RED = '#a03a2b', DARK = '#7d3024', TILE = ['#a65a3f', '#9c5038', '#ad6548'];
/** Opening with a low pointed head whose sides swing in: half width w, foot y0, springing y1, tip y2. */
const ogee = (x, w, y0, y1, y2) => { const h = y2 - y1, side = [[1, 0], [0.98, 0.28], [0.86, 0.5], [0.62, 0.68], [0.36, 0.78], [0.14, 0.88]]; return [[x - w, y0], [x + w, y0], ...side.map(([a, b]) => [x + a * w, y1 + b * h]), [x, y2], ...side.slice().reverse().map(([a, b]) => [x - a * w, y1 + b * h])]; };
/** One face of a tiled roof (three or four corners), with single tiles in another tone and, at level full, rows that stand up a little. */
const face = (k, p, c) => { const g = new THREE.BufferGeometry(), v = [], u = [], q = p.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2]; for (const i of q) { v.push(...p[i]); u.push(p[i][0] + p[i][2], p[i][1] * 1.8); } g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.computeVertexNormals(); k.add('tile', g, c); };
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/** Rows of round tiles running up a face a-b (eave) to d-c (top). */
const ribs = (k, a, b, c, d, step = 0.27) => { if (!full) return; const L = Math.hypot(b[0] - a[0], b[2] - a[2]); for (let x = step / 2; x < L; x += step) { const p = lerp(a, b, x / L), q = lerp(d, c, x / L); k.tube('tile', [[p[0], p[1] + 0.03, p[2]], [q[0], q[1] + 0.03, q[2]]], 0.045, pick(TILE), 4); } };

export function school(k, S, P, a, b, D = 10, seed = 6224) {
  setSeed(seed); void S; const B = Math.min(terrainHeight(...a), terrainHeight(...b)) + 0.05, L = on(k, a, b, B), V = 2.7, n = Math.floor((L - 0.6) / 3.6);
  // upper storey and its windows: pale green panes in a pointed frame of moulded brick
  k.box('plaster', 0, 3.4, -D, L, 5.2, D, RED); k.box('plaster', -0.06, 5.95, -0.02, L + 0.12, 0.28, 0.12, DARK); k.box('plaster', -0.06, 8.05, -0.02, L + 0.12, 0.16, 0.1, DARK);
  for (let i = 0; i < n; i++) { const x = 1.95 + i * 3.6; plate(k, 'plaster', ogee(x, 1.12, 6.35, 7.05, 7.98), 0, 0.12, '#b1503b'); plate(k, 'dark', ogee(x, 0.86, 6.4, 7, 7.72), 0.12, 0.13, '#2c2f2b'); plate(k, 'glass', ogee(x, 0.8, 6.45, 7, 7.64), 0.13, 0.145, '#93a08f'); for (let u = -0.6; u <= 0.61; u += 0.3) k.box('paint', x + u - 0.015, 6.45, 0.145, 0.03, 0.62, 0.02, '#c5c2b4'); k.box('paint', x - 0.8, 7.05, 0.145, 1.6, 0.04, 0.02, '#c5c2b4'); }
  // verandah wall with wide low arches, dark panes with bars behind them, on the north and the west side
  const wall = (len, m, x0) => { k.box('plaster', -0.1, -1, -0.28, len + 0.2, 1.95, 0.3, RED); k.box('plaster', 0, 3.42, -0.28, len, 0.48, 0.3, RED); k.box('plaster', -0.06, 0.95, 0, len + 0.12, 0.14, 0.09, DARK);
    for (let i = 0; i < m; i++) { const x = x0 + i * 3.6, W = 1.8, O = ogee(x, 1.36, 1.05, 2.72, 3.46); plate(k, 'plaster', [[x - W, 3.46], [x - W, 1.05], O[0], ...O.slice(1).reverse().slice(0, 7), [x, 3.46]], -0.28, 0.02, RED); plate(k, 'plaster', [[x + W, 1.05], [x + W, 3.46], [x, 3.46], ...O.slice(1, 9).reverse()], -0.28, 0.02, RED);
      for (const [q, t] of [[1.52, 0.02]]) { const R = ogee(x, q, 2.5, 2.78, 3.62).slice(1); for (let j = 1; j < R.length; j++) k.tube('plaster', [[R[j - 1][0], R[j - 1][1], t], [R[j][0], R[j][1], t]], 0.07, '#b1503b', 5); }
      k.box('dark', x - 1.36, 1.05, -0.24, 2.72, 2.4, 0.04, '#20211e'); for (let u = -1.3; u <= 1.3; u += 0.43) k.box('paint', x + u - 0.02, 1.05, -0.18, 0.04, 2.35, 0.03, '#5d6258'); for (const y of [1.9, 2.75]) k.box('paint', x - 1.36, y, -0.18, 2.72, 0.04, 0.03, '#5d6258'); if (full && i % 3 === 0) for (let u = -1.3; u < 1.3; u += 0.11) k.box('wood', x + u, 1.05, -0.12, 0.022, 2.3, 0.02, '#6a3326'); } };
  near(k, -V, 0, V, 0, () => wall(L + V * 2, n + 1, V - 1.1)); near(k, -V, 0, V, -Math.PI / 2, () => near(k, -D * 0.7 - V, 0, 0, 0, () => wall(D * 0.7 + V, 2, 2.4)));
  // lean-to roof of old tiles round the north end, eave board, gutter; hip roof above with a wide eave
  { const y0 = 3.86, y1 = 6.1, q = V + 0.65, E = [[-q, y0, q], [L + q, y0, q], [L, y1, 0], [0, y1, 0]]; face(k, E, TILE[0]); ribs(k, [0, y0, q], [L, y0, q], E[2], E[3]); for (let i = 0; i < 12 && full; i++) { const t = i / 12; k.tube('tile', [[-q * (1 - t), y0 + 0.03, q], [0, lerp([y0], [y1], 1 - (1 - t))[0], q * (1 - t)]].map((p, j) => (j ? [-q * (1 - t), y0 + (y1 - y0) * t + 0.03, q * (1 - t)] : p)), 0.045, pick(TILE), 4); }
    face(k, [[-q, y0, -D], [-q, y0, q], [0, y1, 0], [0, y1, -D]], TILE[1]); face(k, [[L + q, y0, q], [L + q, y0, -D], [L, y1, -D], [L, y1, 0]], TILE[1]); k.tube('tile', [[-q, y0 + 0.05, q], [0, y1 + 0.05, 0]], 0.11, '#8f4a35', 6);
    k.box('wood', -q, y0 - 0.14, q - 0.05, L + q * 2, 0.17, 0.06, '#5b5148'); k.box('wood', -q - 0.01, y0 - 0.14, -D, 0.06, 0.17, D + q, '#5b5148'); k.tube('metal', [[-q, y0 - 0.02, q + 0.07], [L + q, y0 - 0.1, q + 0.07]], 0.05, '#77716a', 6); }
  { const y0 = 8.35, y1 = 12.7, o = 0.95, r = 3.1, z = -D / 2, A = [-o, y0, o], C = [L + o, y0, o], F = [r, y1, z], G = [L - r, y1, z], H = [-o, y0, -D - o], I = [L + o, y0, -D - o]; face(k, [A, C, G, F], TILE[0]); face(k, [I, H, F, G], TILE[1]); face(k, [H, A, F], TILE[2]); face(k, [C, I, G], TILE[2]); ribs(k, [r, y0, o], [L - r, y0, o], G, F);
    if (full) { for (let i = 1; i < 14; i++) { const t = i / 14, p = [-o + (r + o) * t, y0 + 0.03, o]; k.tube('tile', [p, lerp(A, F, t).map((v, j) => (j === 1 ? v + 0.03 : v))], 0.045, pick(TILE), 4); const h = [-o, y0 + 0.03, o + (z - o) * t]; k.tube('tile', [h, lerp(A, F, t).map((v, j) => (j === 1 ? v + 0.03 : v))], 0.045, pick(TILE), 4); } }
    for (const [p, q] of [[F, G], [A, F], [H, F], [C, G], [I, G]]) k.tube('tile', [[p[0], p[1] + 0.06, p[2]], [q[0], q[1] + 0.06, q[2]]], 0.13, '#8f4a35', 6); k.box('dark', -o, y0 - 0.06, -D - o, L + 2 * o, 0.05, D + 2 * o, '#4a352b'); k.box('wood', -o, y0 - 0.12, o - 0.05, L + 2 * o, 0.16, 0.05, '#4d3a2f'); k.box('wood', -o, y0 - 0.12, -D - o, 0.05, 0.16, D + 2 * o, '#4d3a2f'); for (let x = -0.4; x < L + o; x += 0.6) k.box('wood', x, y0 - 0.2, 0, 0.07, 0.12, o, '#5b4436'); }
  near(k, 0, 0, V, 0, () => { for (const x of [0.4, L * 0.45, L * 0.8]) pipe(k, x, -0.4, 3.7, '#7b5a4e', 0.05, 0.08); }); if (full) { tongues(k, 0, L, 8.3, 1.5, 0.014, L * 1.6, ['#7a3024', '#6a2a20', '#8c3a2b']); near(k, 0, 0, V, 0, () => tongues(k, 0, L, 1, 1, 0.03, L * 1.5, ['#5f2a20', '#4a2a22', '#6d4a34'])); }
  // creeper over the edge of the lower roof between the first two arches
  if (P) for (let i = 0; i < 9; i++) { const [e, m] = worldOf(k, 1.9 + rr(-0.4, 0.4), V + 0.75); bush(P, e, B + 1.6 + i * 0.27, m, rr(0.25, 0.45), { h: 0.5, N: 12, size: 0.26, kind: 'vine', tone: rr(0.9, 1.25) }); }
}
