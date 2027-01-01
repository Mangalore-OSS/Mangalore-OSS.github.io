// Small helpers for the models along Kadri Kambala Road at Kadri Road. Nothing here says where something stands.
import * as THREE from 'three';
import { on, win } from '../../route/parts.js';
import { plate } from '../../route/shape.js';
import { rr, pick, setSeed } from '../../surfaces.js';
import { depth } from '../lcpairoad/kit.js';
import { groundHeight } from '../../terrain.js';
import { roadAt, mid } from './draw.js';

/** Sets the frame to the front of a building: x from left to right, y = height over the road before it. Returns the length of the front and the depth. */
/** Stands a house on the height of the street before it; one far back from the street on its own ground. */
export const begin = (k, b, seed) => { setSeed(seed); const e = (b.p[0][0] + b.p[1][0]) / 2, n = (b.p[0][1] + b.p[1][1]) / 2; return [on(k, b.p[0], b.p[1], Math.abs(e - mid(n)) > 20 ? groundHeight(e, n) : roadAt(n)), depth(b)]; };
/** Two sheets of a roof whose ridge runs from the front to the back: outline [x, y] of the left eave, the ridge, the right eave. */
export const saddle = (k, mat, A, R, Z, z0, z1, t, c) => { plate(k, mat, [A, R, [R[0], R[1] + t], [A[0], A[1] + t]], z0, z1, c); plate(k, mat, [R, Z, [Z[0], Z[1] + t], [R[0], R[1] + t]], z0, z1, c); };
export const disc = (k, mat, x, y, z, r, t, c, n = 22) => { const g = new THREE.CylinderGeometry(r, r, t, n); g.rotateX(Math.PI / 2); g.translate(x, y, z); k.add(mat, g, c); };
/** One flat piece of a roof with four corners [x, y, z], seen from above and below. */
export function sheet(k, mat, P, c, t = 0.05) { const pos = [], uv = [], u = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1], P[1][2] - P[0][2]), v = Math.hypot(P[3][0] - P[0][0], P[3][1] - P[0][1], P[3][2] - P[0][2]), U = [[0, 0], [u, 0], [u, v], [0, v]]; for (const [d, L] of [[t, [0, 1, 2, 0, 2, 3]], [0, [0, 2, 1, 0, 3, 2]]]) for (const i of L) { pos.push(P[i][0], P[i][1] + d, P[i][2]); uv.push(...U[i]); } for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4]; for (const [q, d] of [[a, 0], [b, 0], [b, t], [a, 0], [b, t], [a, t]]) { pos.push(q[0], q[1] + d, q[2]); uv.push(0, d); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); k.add(mat, g, c); }
export const TILES = ['#b56a4c', '#ad6248', '#bd7354'], WORN = ['#c47e5e', '#a55c43', '#94553f', '#b87052', '#83594a'];
/** Roof of old Mangalore tiles over four corners: front left, front right, back right, back left; laid course by course, each stretch of a course a little different in colour. */
export function tiled(k, P, c = TILES[0]) {
  const at = (s, t, up = 0) => [0, 1, 2].map((q) => (P[0][q] * (1 - s) + P[1][q] * s) * (1 - t) + (P[3][q] * (1 - s) + P[2][q] * s) * t + (q === 1 ? up : 0)), len = (a, b) => Math.hypot(...[0, 1, 2].map((q) => a[q] - b[q])), n = Math.max(2, Math.round(len(P[0], P[3]) / 0.32)), base = new THREE.Color(c); sheet(k, 'sheet', P, '#6f4334', 0.03);
  for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, m = Math.max(1, Math.round(len(at(0, a), at(1, a)) / 1.5)); for (let j = 0; j < m; j++) sheet(k, 'sheet', [at(j / m, a, 0.075), at((j + 1) / m, a, 0.075), at((j + 1) / m, b, 0.035), at(j / m, b, 0.035)], rr(0, 1) < 0.6 ? c : base.clone().lerp(new THREE.Color(pick(WORN)), 0.6).getStyle(), 0.012); k.tube('sheet', [at(0, a, 0.07), at(1, a, 0.07)], 0.02, pick(['#8a4f3a', '#7a4635', '#96573f']), 4); }
}
/** Brown window of several leaves with a pane behind each. */
export const wood = (k, x, y, w, h, n = 3, z = 0, c = '#8a5a42') => win(k, x, y, w, h, { frame: c, glass: pick(['#3b4042', '#443f39', '#363c3f']), nx: n, z });
/** Corrugated sheet: [x0, x1] wide, from its lower edge (y0, z0) to its upper one (y1, z1), ribs along the slope. */
export const ribbed = (k, x0, x1, y0, z0, y1, z1, c, step = 0.3) => { sheet(k, 'sheet', [[x0, y0, z0], [x1, y0, z0], [x1, y1, z1], [x0, y1, z1]], c, 0.03); const d = new THREE.Color(c).multiplyScalar(0.72).getStyle(); for (let x = x0 + step / 2; x < x1; x += step) k.tube('sheet', [[x, y0 + 0.04, z0], [x, y1 + 0.04, z1]], 0.018, d, 4); };
/** Letters that stand on a wall, without a board behind them. */
export const letters = (S, k, x, y, z, w, h, t, bg, fg) => S.add(k.m, x, y, z, w, h, { t, bg, fg, unlit: true });
export const leafy = (k, x0, x1, y, z, colors, m) => { for (let i = 0; i < m; i++) { const s = rr(0.05, 0.12); k.box('paint', rr(x0, x1), y + rr(-0.05, 0.22), z + rr(-0.1, 0.12), s, s * 0.8, s, pick(colors)); } };
