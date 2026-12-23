// Lobo Prabhu Court: small tools. Things that lie or stand on the ground take our own height (lobo.data.js); what needs no ground comes from the kit of the hill.
import * as THREE from 'three';
import { V, wall } from '../kit.js';
import { rr, rnd, pick } from '../textures.js';
import { YAW, W, at, H, Hx, line, beyond, BOX, EASE } from './lobo.data.js';
import { walk, shift, dist, mix, tint, face, turned, window, KN, BOTH } from './aloysius.hill.kit.js';

export { V, wall, H, Hx, W, at, line, walk, shift, dist, mix, tint, face, turned, window, KN, BOTH };
const D90 = Math.PI / 2;
/** Frames on the building and along our axes. Heights stay absolute. plain: x east, -z north. */
export const plain = (k) => k.frame(...((p) => [p[0], 0, p[1]])(W(0, 0)), YAW);
export const north = (k, x, z = 0) => { const p = W(x, z); k.frame(p[0], 0, p[1], YAW + Math.PI); }; // seen from the lane: x grows to the west, so [x0, x1] of the plan starts at x - x1
export const south = (k, x, z) => { const p = W(x, z); k.frame(p[0], 0, p[1], YAW); };
export const east = (k, x, z) => { const p = W(x, z); k.frame(p[0], 0, p[1], YAW + D90); }; // x grows to the north
export const west = (k, x, z) => { const p = W(x, z); k.frame(p[0], 0, p[1], YAW - D90); };
/** Block over a piece of the plan, between two absolute heights. */
export const block = (k, mat, x0, x1, z0, z1, h0, h1, c) => { plain(k); k.box(mat, Math.min(x0, x1), h0, -Math.max(z0, z1), Math.abs(x1 - x0), h1 - h0, Math.abs(z1 - z0), c); };
/** Stand at x, z of the plan with the x axis turned by deg to the left of ours; y = 0 is the ground there, or `h`. */
export const stood = (k, x, z, deg = 0, h) => { const p = W(x, z); k.frame(p[0], h ?? H(...p), p[1], YAW + deg * Math.PI / 180); };
/** Frame along two points of the plan, seen from the side where a is left. */
export const along = (k, a, b, h) => { const p = W(...a), q = W(...b); k.frame(p[0], h ?? H(...p), p[1], Math.atan2(q[1] - p[1], q[0] - p[0])); return dist(p, q); };

const tri = (k, mat, pos, uv, color) => { const g = new THREE.BufferGeometry(); if (typeof color === 'function') { const c = []; for (let i = 0; i < pos.length; i += 3) c.push(...color(pos[i], -pos[i + 2]).toArray()); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); } g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); k.frame(); k.add(mat, g, color); };
/** Colours for sheets whose picture is brown or red already: give the tone it shall come out as. */
export const earth = (c) => { const q = new THREE.Color(c); return new THREE.Color(Math.min(1.7, q.r / 0.31), Math.min(1.9, q.g / 0.145), Math.min(2.1, q.b / 0.085)); };
/** Worn colour for big sheets: patches and dirt in large soft shapes round one tone. */
export const worn = (c, k = 0.12, s = 1) => { const q = new THREE.Color(); return (e, n) => q.set(c).multiplyScalar(1 + k * (Math.sin(e * 0.61 * s + 1.7 * Math.sin(n * 0.37 * s)) * 0.6 + Math.sin(n * 1.3 * s - e * 0.7 * s) * 0.4)).clone(); };
/** Sheet with any outline [x, z] of the plan, lying `lift` over the ground. deg: turn of the pattern in our axes. */
export function lay(k, mat, P, lift, color, { cell = 3.2, deg = 0 } = {}) {
  const pos = [], uv = [], a = YAW + deg * Math.PI / 180, cs = Math.cos(a), sn = Math.sin(a), put = (p) => { pos.push(p[0], H(p[0], p[1]) + lift, -p[1]); uv.push(p[0] * cs + p[1] * sn, p[1] * cs - p[0] * sn); };
  const cut = (a1, b, c, d) => { const L = [dist(a1, b), dist(b, c), dist(c, a1)], m = Math.max(...L); if (m < cell || d > 18) { put(a1); put(b); put(c); return; } const i = L.indexOf(m), T = [[a1, b, c], [b, c, a1], [c, a1, b]][i], q = [(T[0][0] + T[1][0]) / 2, (T[0][1] + T[1][1]) / 2]; cut(T[0], q, T[2], d + 1); cut(q, T[1], T[2], d + 1); };
  let S = P.map((p) => new THREE.Vector2(...W(...p))); if (THREE.ShapeUtils.isClockWise(S)) S = S.reverse(); for (const [i, j, l] of THREE.ShapeUtils.triangulateShape(S, [])) cut([S[i].x, S[i].y], [S[j].x, S[j].y], [S[l].x, S[l].y], 0); tri(k, mat, pos, uv, color);
}
/** Painted line, crack or gutter on the ground along points of the plan. */
export function stripe(k, mat, Q, w, lift, color, { dash = 0, gap = 0, step = 1.6 } = {}) {
  const P = line(Q), [L, a] = walk(P), pos = [], uv = []; for (let s = 0; s < L;) { const e = Math.min(L, dash ? s + dash : s + step), p = a(s), q = a(e), r = [[p, 1], [p, -1], [q, -1], [q, 1]].map(([v, g], i) => { const x = v[0] - v[3] * w / 2 * g, y = v[1] + v[2] * w / 2 * g; return [x, H(x, y) + lift, -y, (i > 1 ? e : s), g * w / 2]; }); for (const i of [0, 1, 2, 0, 2, 3]) { pos.push(r[i][0], r[i][1], r[i][2]); uv.push(r[i][3], r[i][4]); } s = dash ? e + gap : e; } if (pos.length) tri(k, mat, pos, uv, color);
}
/** Kerb of cement blocks along points of the plan, not two alike, some sunk or bare. */
export function kerb(k, Q, { h = 0.17, w = 0.2, len = 0.6, colors = ['#24231f', '#c99a35'], bare = 0.14, lost = 0.02, skip = [] } = {}) { let c = 0; const [L, a] = walk(line(Q)), n = Math.round(L / len), l = L / n; for (let i = 0; i < n; i++) { const p = a((i + 0.5) * l), t = colors[c++ % colors.length]; if (rnd() < lost || skip.some(([x, z, r]) => dist(W(x, z), p) < r)) continue; k.frame(p[0], H(p[0], p[1]), p[1], Math.atan2(p[3], p[2]) + rr(-0.025, 0.025)); k.box('conc', -l / 2, -0.2, -w / 2 + rr(-0.014, 0.014), l - 0.014, h + 0.2 - (rnd() < 0.08 ? rr(0.02, 0.07) : rr(0, 0.014)), w, rnd() < bare ? pick(['#8d877b', '#7d776c', '#99917f']) : t); } }
/** Wall on the ground along points of the plan, h high, with an optional coping. */
export function stand(k, Q, h, thick, mat, color, { cap, capH = 0.1, over = 0.1, step = 2, sink = 0.6, top } = {}) { const P = line(Q), t = top ? () => top : (s, e, n) => H(e, n) + h; wall(k, P, { top: t, base: (e, n) => H(e, n) - sink, thick, mat, color, step }); if (cap) wall(k, P, { top: (...q) => t(...q) + capH, base: (e, n) => t(0, e, n) - 0.01, thick: thick + over, mat: 'conc', color: cap, step }); }
/** f(e, n, yaw, i, s) every gap metres along points of the plan, both ends included. */
export function every(Q, gap, f) { const [L, a] = walk(line(Q)), n = Math.max(1, Math.round(L / gap)); for (let i = 0; i <= n; i++) { const p = a(L * i / n); f(p[0], p[1], Math.atan2(p[3], p[2]), i, L * i / n); } }
const hang = (k, a, b, d, r = 0.011, c = '#17181a') => { const p = (t) => { const m = a.clone().lerp(b, t); m.y -= d * 4 * t * (1 - t); return m; }; k.frame(); k.tube('dark', [a, p(0.25), p(0.5), p(0.75), b], r, c, 3); };
export const wire = (k, a, b, d = 0.4, r = 0.011, c) => hang(k, V(...a), V(...b), d, r, c);
/** Upright soft-edged stain on a wall: dark at y1, gone at y0. In the frame of the wall. */
export function drip(k, x, y1, w, len, z = 0.012, dark = '#3d392f', base = '#8f8973', y2 = y1) { const g = new THREE.BufferGeometry(), m = x + w * rr(0.3, 0.7), c0 = new THREE.Color(base), c1 = c0.clone().lerp(new THREE.Color(dark), rr(0.45, 0.8)), P = [[x, y1, c0], [m, (y1 + y2) / 2, c1], [x + w, y2, c0], [x + w * 0.9, y2 - len * 0.8, c0], [m, y1 - len, c0], [x + w * 0.1, y1 - len * 0.7, c0]], pos = [], col = [], uv = []; for (const i of [0, 5, 1, 5, 4, 1, 1, 4, 3, 1, 3, 2]) { const [u, v, c] = P[i]; pos.push(u, v, z); col.push(c.r, c.g, c.b); uv.push(u, v); } g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3)); k.add('plaster', g); }
/** Water marks all along a wall that follows the ground, seen from the side where a is left. h: height they start at. */
export function marks(k, a, b, h, z, { gap = 0.8, w = [0.4, 1], len = [0.5, 1.4], dark = ['#3b352c'], base } = {}) { const L = along(k, a, b, 0); for (let x = 0.05; x < L - w[1]; x += gap) { const u = rr(...w), q = (t) => Hx(a[0] + (b[0] - a[0]) * t / L, a[1] + (b[1] - a[1]) * t / L) + h; drip(k, x, q(x), u, rr(...len), z, pick(dark), base, q(x + u)); } }
/** Green chain-link between two points of the plan: diagonal wires in a frame of rusty posts. */
export function mesh(k, a, b, y0, y1, c = '#5f9a72', gap = 0.16, post = 2.4) {
  const L = along(k, a, b, 0), h = y1 - y0, n = Math.floor(L / gap), pos = [], seg = (x0, z0, x1, z1) => { const t = 0.0065; pos.push(x0 - t, z0, 0, x0 + t, z0, 0, x1 + t, z1, 0, x0 - t, z0, 0, x1 + t, z1, 0, x1 - t, z1, 0); };
  for (let i = -Math.ceil(h / gap); i < n; i++) for (const s of [1, -1]) { let x0 = i * gap, y = y0, x1 = x0 + h, q = y1; if (x0 < 0) { y = y0 - x0; x0 = 0; } if (x1 > L) { q = y1 - (x1 - L); x1 = L; } if (q <= y) continue; if (s > 0) seg(x0, y, x1, q); else seg(L - x0, y, L - x1, q); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos.concat(Array.from({ length: pos.length / 9 }, (_, t) => [0, 2, 1].flatMap((v) => [pos[t * 9 + v * 3], pos[t * 9 + v * 3 + 1], -0.004])).flat()), 3)); g.computeVertexNormals(); k.add('metal', g, c);
  const m = Math.max(1, Math.round(L / post)); for (let i = 0; i <= m; i++) k.box('metal', L * i / m - 0.03, y0 - 0.1, -0.05, 0.06, h + 0.18 + rr(0, 0.06), 0.06, pick(['#5a3f33', '#6b4a3a', '#4d3a32'])); for (const y of [y0 + 0.02, y1]) k.tube('metal', [[0, y, 0], [L, y - 0.02, 0]], 0.012, '#6f8f7a', 4);
}
/** Pole with cables. look: mass = a thick tangle at the top, coils, thin, steel, dark, pair. */
export function pole(k, x, z, T, look) {
  stood(k, x, z, 0); const steel = look === 'steel', c = steel ? '#8d908e' : look === 'dark' ? '#4a443e' : look === 'thin' ? '#8b8d8a' : pick(['#7d7468', '#766c60', '#857b6d']); k.tube(steel || look === 'thin' ? 'metal' : 'conc', [[0, -0.4, 0], [rr(-0.05, 0.05), T, rr(-0.05, 0.05)]], steel ? 0.085 : look === 'thin' ? 0.05 : 0.16, c, 8, steel ? 0.06 : look === 'thin' ? 0.045 : 0.1);
  if (['mass', 'dark', 'pair'].includes(look)) for (const y of look === 'pair' ? [0.3, 1.5, 3] : [0.35, 1.1]) { k.box('metal', -0.8, T - y, -0.05, 1.6, 0.09, 0.09, '#5a463a'); for (const u of [-0.7, 0, 0.7]) { const g = new THREE.CylinderGeometry(0.045, 0.06, 0.2, 5); g.translate(u, T - y + 0.18, 0); k.add('paint', g, '#6b4a3a'); } }
  const coils = look === 'mass' ? 11 : look === 'coils' ? 8 : look === 'pair' ? 3 : look === 'dark' ? 4 : 0; for (let j = 0; j < coils; j++) { const g = new THREE.TorusGeometry(rr(0.16, 0.34), rr(0.012, 0.03), 4, 11); g.rotateX(rr(-0.3, 0.3)); g.rotateY(rr(-0.6, 0.6)); g.translate(rr(-0.18, 0.18), T * (look === 'mass' ? rr(0.62, 0.86) : rr(0.45, 0.8)), 0.17); k.add('dark', g, pick(['#141415', '#1d1e20', '#26262a'])); }
  for (let j = 0; j < coils; j++) { const y = T * rr(0.6, 0.85); k.tube('dark', [[rr(-0.2, 0.2), y, 0.16], [rr(-0.4, 0.4), y - rr(0.5, 1.2), 0.24], [rr(-0.3, 0.3), y - rr(0.1, 0.4), 0.2]], 0.012, '#18181a', 3); }
  if (look === 'mass') { k.box('metal', -0.2, T * 0.6, 0.12, 0.42, 0.3, 0.16, '#8e8b82'); k.box('paint', 0.16, T * 0.7, 0.14, 0.22, 0.32, 0.12, '#2c2d30'); }
  if (steel) { k.tube('metal', [[0, T, 0], [0.1, T + 0.5, 0.5], [0.15, T + 0.7, 1.5]], 0.045, c, 6, 0.032); k.box('metal', 0.03, T + 0.62, 1.4, 0.24, 0.08, 0.6, '#5d6062'); k.box('paint', 0.06, T + 0.6, 1.5, 0.18, 0.02, 0.4, '#e9e6d8'); }
}
/** Bar gate leaf of length L in the current frame, turned by swing at its hinge x = 0. */
export function leaf(k, L, h, color, { swing = 0, gap = 0.13, bars = 0.022, base = 0.08, x = 0, z = 0 } = {}) { const m = k.m; k.m = m.clone().multiply(new THREE.Matrix4().makeTranslation(x, 0, z)).multiply(new THREE.Matrix4().makeRotationY(swing)); for (let u = 0; u <= L; u += gap) k.box('metal', u, base, 0, bars, h - base, bars, color); for (const y of [base, h * 0.5, h - 0.06]) k.box('metal', 0, y, -0.012, L, 0.05, 0.045, color); for (const u of [0, L - 0.05]) k.box('metal', u, base, -0.015, 0.06, h - base, 0.055, color); k.m = m; }
/** Fallen leaves and scraps. list: [x, z, r, how many]. */
export function litter(k, list) { const pos = [], col = [], c = new THREE.Color(); for (const [x, z, r, N] of list) for (let i = 0; i < N; i++) { const a = rr(0, 6.283), d = Math.sqrt(rnd()) * r, [e, n] = W(x + Math.cos(a) * d, z + Math.sin(a) * d), h = H(e, n) + 0.185, q = rr(0, 6.283), l = rr(0.035, 0.085), w = l * 0.45, P = [[Math.cos(q) * l, Math.sin(q) * l], [-Math.sin(q) * w, Math.cos(q) * w], [-Math.cos(q) * l, -Math.sin(q) * l], [Math.sin(q) * w, -Math.cos(q) * w]]; for (const j of [0, 1, 2, 0, 2, 3]) pos.push(e + P[j][0], h + (j % 2 ? 0.012 : 0), -n - P[j][1]); if (rnd() < 0.09) c.set(pick(['#d8d6cf', '#b9c4cc', '#c9b48a', '#6f93b8'])); else c.setHSL(rr(0.07, 0.15), rr(0.3, 0.55), rr(0.26, 0.46)); for (let j = 0; j < 6; j++) col.push(c.r, c.g, c.b); }
  const g = new THREE.BufferGeometry(), M = pos.length / 3; g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Array.from({ length: M * 3 }, (_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(M * 2), 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); k.frame(); k.add('wood', g); }
/** Bare earth over all our ground, a sheet of squares, so that nothing is ever open below. Sinks at the outer edge under what lies there. */
export function* soil(k, { cell = 1.6, up, color }) {
  const nx = Math.ceil((BOX.e1 - BOX.e0) / cell) + 1, nz = Math.ceil((BOX.n1 - BOX.n0) / cell) + 1, pos = [], uv = [], col = [], id = [], to = new Int32Array(nx * nz).fill(-1);
  const corner = (i, j) => { const q = j * nx + i; if (to[q] < 0) { const e = BOX.e0 + i * cell, n = BOX.n0 + j * cell, b = beyond(e, n); to[q] = pos.length / 3; pos.push(e, H(e, n) + (b > 900 ? -0.12 : up(e, n) - 0.18 * Math.max(0, Math.min(1.5, (b - EASE + 2) / 2))), -n); uv.push(e * 0.94 + n * 0.33 + 2.2 * Math.sin(n * 0.23), n * 0.94 - e * 0.33 + 2.2 * Math.sin(e * 0.19)); const c = color(e, n); col.push(c.r, c.g, c.b); } return to[q]; };
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { if (i === 0 && j % 16 === 0) yield null; if (![[0, 0], [1, 0], [0, 1], [1, 1]].some(([a, b]) => beyond(BOX.e0 + (i + a) * cell, BOX.n0 + (j + b) * cell) < EASE)) continue; const a = corner(i, j), b = corner(i + 1, j), d = corner(i, j + 1), e = corner(i + 1, j + 1); id.push(a, b, d, b, e, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(id); g.computeVertexNormals(); k.frame(); k.add('soil', g);
}
