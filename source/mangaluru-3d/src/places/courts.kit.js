// The court grounds: small tools. Everything that lies or stands on the ground takes our own height (courts.data.js). What needs no ground comes from the kit of the hill.
import * as THREE from 'three';
import { V, wall } from '../kit.js';
import { rr, rnd, pick } from '../textures.js';
import { H, BOX, EASE, beyond } from './courts.data.js';
import { walk, shift, dist, mix, tint, face, turned, window, KN, BOTH } from './aloysius.hill.kit.js';
export { V, wall, H, walk, shift, dist, mix, tint, face, turned, window, KN, BOTH };

const tri = (k, mat, pos, uv, color) => { const g = new THREE.BufferGeometry(); if (typeof color === 'function') { const c = []; for (let i = 0; i < pos.length; i += 3) c.push(...color(pos[i], -pos[i + 2]).toArray()); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); } g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); k.frame(); k.add(mat, g, color); };
/** The soil picture is brown already: colour to give so that it comes out as c. */
export const earth = (c) => { const q = new THREE.Color(c); return new THREE.Color(Math.min(1.7, q.r / 0.31), Math.min(1.9, q.g / 0.145), Math.min(2.1, q.b / 0.085)); };
/** One tone with soft worn patches in it. */
export const worn = (c, k = 0.12, s = 1) => { const q = new THREE.Color(); return (e, n) => q.set(c).multiplyScalar(1 + k * (Math.sin(e * 0.61 * s + 1.7 * Math.sin(n * 0.37 * s)) * 0.6 + Math.sin(n * 1.3 * s - e * 0.7 * s) * 0.4)).clone(); };
/** Sheet with any outline on the ground, lift metres up. deg: compass angle its pattern is squared to. */
export function lay(k, mat, P, lift, color, { cell = 2.4, deg = 0, scale = 1 } = {}) {
  const pos = [], uv = [], cs = Math.cos(deg * Math.PI / 180) * scale, sn = Math.sin(deg * Math.PI / 180) * scale, put = (p) => { pos.push(p[0], H(p[0], p[1]) + lift, -p[1]); uv.push(p[0] * cs - p[1] * sn, p[0] * sn + p[1] * cs); };
  const cut = (a, b, c, d) => { const L = [dist(a, b), dist(b, c), dist(c, a)], m = Math.max(...L); if (m < cell || d > 18) { put(a); put(b); put(c); return; } const i = L.indexOf(m), T = [[a, b, c], [b, c, a], [c, a, b]][i], q = [(T[0][0] + T[1][0]) / 2, (T[0][1] + T[1][1]) / 2]; cut(T[0], q, T[2], d + 1); cut(q, T[1], T[2], d + 1); };
  let S = P.map(([x, y]) => new THREE.Vector2(x, y)); if (THREE.ShapeUtils.isClockWise(S)) S = S.reverse(); for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(S, [])) cut([S[a].x, S[a].y], [S[b].x, S[b].y], [S[c].x, S[c].y], 0); tri(k, mat, pos, uv, color);
}
/** Painted line, joint or gutter along points on the ground. */
export function stripe(k, mat, P, w, lift, color, { dash = 0, gap = 0, step = 1.6 } = {}) {
  const [L, a] = walk(P), pos = [], uv = []; for (let s = 0; s < L;) { const e = Math.min(L, dash ? s + dash : s + step), p = a(s), q = a(e), r = [[p, 1], [p, -1], [q, -1], [q, 1]].map(([v, g], i) => { const x = v[0] - v[3] * w / 2 * g, y = v[1] + v[2] * w / 2 * g; return [x, H(x, y) + lift, -y, (i > 1 ? e : s), g * w / 2]; }); for (const i of [0, 1, 2, 0, 2, 3]) { pos.push(r[i][0], r[i][1], r[i][2]); uv.push(r[i][3], r[i][4]); } s = dash ? e + gap : e; } if (pos.length) tri(k, mat, pos, uv, color);
}
/** Kerb of cement blocks, not two alike, some sunk, some lost. */
export function kerb(k, P, { h = 0.17, w = 0.2, len = 0.6, colors = ['#24231f', '#c99a35'], bare = 0.14, lost = 0.02 } = {}) { let c = 0; const [L, a] = walk(P), n = Math.max(1, Math.round(L / len)), l = L / n; for (let i = 0; i < n; i++) { const p = a((i + 0.5) * l), t = colors[c++ % colors.length]; if (rnd() < lost) continue; k.frame(p[0], H(p[0], p[1]), p[1], Math.atan2(p[3], p[2]) + rr(-0.025, 0.025)); k.box('conc', -l / 2, -0.25, -w / 2 + rr(-0.014, 0.014), l - 0.014, h + 0.25 - (rnd() < 0.08 ? rr(0.02, 0.07) : rr(0, 0.014)), w, rnd() < bare ? pick(['#8d877b', '#7d776c', '#99917f']) : t); } }
/** Wall on the ground, h high, with an optional coping. */
export function stand(k, P, h, thick, mat, color, { cap, capH = 0.1, over = 0.1, step = 2, sink = 0.6, low } = {}) { wall(k, P, { top: (s, e, n) => H(e, n) + h, base: (e, n) => (low ? low(e, n) : H(e, n) - sink), thick, mat, color, step }); if (cap) wall(k, P, { top: (s, e, n) => H(e, n) + h + capH, base: (e, n) => H(e, n) + h - 0.01, thick: thick + over, mat: 'conc', color: cap, step }); }
/** f(e, n, yaw, i, s) every gap metres along points, both ends included. */
export function every(P, gap, f) { const [L, a] = walk(P), n = Math.max(1, Math.round(L / gap)); for (let i = 0; i <= n; i++) { const p = a(L * i / n); f(p[0], p[1], Math.atan2(p[3], p[2]), i, L * i / n); } }
/** Stand on the ground at a point, x axis turned by deg to the left of east. */
export const stood = (k, e, n, deg = 0, h) => k.frame(e, h ?? H(e, n), n, deg * Math.PI / 180);
/** Upright soft-edged stain on a wall in the frame of that wall: dark at y1, gone after len. */
export function drip(k, x, y1, w, len, z = 0.012, dark = '#4a463c', base = '#b9b2a0') { const g = new THREE.BufferGeometry(), m = x + w * rr(0.3, 0.7), c0 = new THREE.Color(base), c1 = c0.clone().lerp(new THREE.Color(dark), rr(0.45, 0.8)), P = [[x, y1, c0], [m, y1, c1], [x + w, y1, c0], [x + w * 0.9, y1 - len * 0.8, c0], [m, y1 - len, c0], [x + w * 0.1, y1 - len * 0.7, c0]], pos = [], col = [], uv = []; for (const i of [0, 5, 1, 5, 4, 1, 1, 4, 3, 1, 3, 2]) { const [u, v, c] = P[i]; pos.push(u, v, z); col.push(c.r, c.g, c.b); uv.push(u, v); } g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); k.add('plaster', g); }
/** Fallen leaves and scraps. list: [e, n, r, how many]. */
export function litter(k, list, up = 0.075) { const pos = [], col = [], c = new THREE.Color(); for (const [e0, n0, r, N] of list) for (let i = 0; i < N; i++) { const a = rr(0, 6.283), d = Math.sqrt(rnd()) * r, e = e0 + Math.cos(a) * d, n = n0 + Math.sin(a) * d, h = H(e, n) + up, q = rr(0, 6.283), l = rr(0.035, 0.085), w = l * 0.45, P = [[Math.cos(q) * l, Math.sin(q) * l], [-Math.sin(q) * w, Math.cos(q) * w], [-Math.cos(q) * l, -Math.sin(q) * l], [Math.sin(q) * w, -Math.cos(q) * w]]; for (const j of [0, 1, 2, 0, 2, 3]) pos.push(e + P[j][0], h + (j % 2 ? 0.012 : 0), -n - P[j][1]); if (rnd() < 0.07) c.set(pick(['#d8d6cf', '#b9c4cc', '#c9b48a'])); else c.setHSL(rr(0.07, 0.15), rr(0.3, 0.55), rr(0.26, 0.46)); for (let j = 0; j < 6; j++) col.push(c.r, c.g, c.b); }
  const g = new THREE.BufferGeometry(), M = pos.length / 3; g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Array.from({ length: M * 3 }, (_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(M * 2), 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); k.frame(); k.add('wood', g); }
/** Bare earth over all our ground, a sheet of squares. Sinks at the outer edge under what lies there. hole(e, n): no earth there. */
export function* soil(k, { cell = 1.5, up, color, hole }) {
  const nx = Math.ceil((BOX.e1 - BOX.e0) / cell) + 1, nz = Math.ceil((BOX.n1 - BOX.n0) / cell) + 1, pos = [], uv = [], col = [], id = [], to = new Int32Array(nx * nz).fill(-1);
  const corner = (i, j) => { const q = j * nx + i; if (to[q] < 0) { const e = BOX.e0 + i * cell, n = BOX.n0 + j * cell, b = beyond(e, n); to[q] = pos.length / 3; pos.push(e, H(e, n) + (b > 900 ? -0.12 : up(e, n) - 0.18 * Math.max(0, Math.min(1.5, (b - EASE + 2) / 2))), -n); uv.push(e * 0.94 + n * 0.33 + 2.2 * Math.sin(n * 0.23), n * 0.94 - e * 0.33 + 2.2 * Math.sin(e * 0.19)); const c = color(e, n); col.push(c.r, c.g, c.b); } return to[q]; };
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { if (i === 0 && j % 16 === 0) yield null; const e0 = BOX.e0 + i * cell, n0 = BOX.n0 + j * cell; if (hole?.(e0 + cell / 2, n0 + cell / 2) || ![[0, 0], [1, 0], [0, 1], [1, 1]].some(([a, b]) => beyond(e0 + a * cell, n0 + b * cell) < EASE)) continue; const a = corner(i, j), b = corner(i + 1, j), d = corner(i, j + 1), e = corner(i + 1, j + 1); id.push(a, b, d, b, e, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(id); g.computeVertexNormals(); k.frame(); k.add('soil', g);
}
