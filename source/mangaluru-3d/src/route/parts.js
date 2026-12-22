// Building parts used by more than one place: frames to work in, windows, shops, sign boards, screens, pots.
// Everything works in the kit's current frame: x along the front from left to right as the viewer sees it, y up, z toward the viewer.
import * as THREE from 'three';
import { rr, pick } from '../textures.js';
import { bush, hexa, worldOf } from './shape.js';
import { stock } from './goods.js';

export const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), yaw = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
export const on = (k, a, b, h) => { k.frame(a[0], h, a[1], yaw(a, b)); return len(a, b); };
export const at = (k, dx, dy, dz, ry = 0) => k.m.clone().multiply(new THREE.Matrix4().makeTranslation(dx, dy, dz)).multiply(new THREE.Matrix4().makeRotationY(ry));
export const ball = (k, mat, x, y, z, r, c) => { const g = new THREE.SphereGeometry(r, 12, 8); g.translate(x, y, z); k.add(mat, g, c); };
export const pot = (k, P, x, y, z, s = 1, kind = 'banana') => { const g = new THREE.CylinderGeometry(0.24 * s, 0.17 * s, 0.4 * s, 12); g.translate(x, y + 0.2 * s, z); k.add('conc', g, pick(['#8f4434', '#7d3a2e', '#97503c'])); const [e, n] = worldOf(k, x, z); bush(P, e, k.m.elements[13] + y + 0.4 * s, n, 0.45 * s, { h: 0.95 * s, kind, N: 13, size: 0.75 * s }); };
export const side = (k, L, f) => { const m = k.m; k.m = at(k, L, 0, 0, Math.PI / 2); f(); k.m = m; }; // work on the wall that faces right
export const word = (S, k, x, y, z, w, h, t, o = {}) => { k.box('metal', x - 0.04, y - 0.04, z - 0.12, w + 0.08, h + 0.08, 0.11, '#4a4a4a'); S.add(k.m, x, y, z, w, h, { word: t, art: 'word', ...o }); };
/** Steel or timber window with bars. */
export const win = (k, x, y, w, h, { frame = '#e6e2d8', glass = '#33393c', nx = 2, ny = 1, z = 0 } = {}) => { k.box('dark', x, y, z - 0.03, w, h, 0.05, '#1f2122'); k.box('glass', x + 0.03, y + 0.03, z + 0.02, w - 0.06, h - 0.06, 0.02, glass); for (let i = 0; i <= nx; i++) k.box('paint', x + (w - 0.06) * i / nx, y, z + 0.03, 0.06, h, 0.05, frame); for (let i = 0; i <= ny; i++) k.box('paint', x, y + (h - 0.06) * i / ny, z + 0.03, w, 0.06, 0.045, frame); };
/** Open shop, or a shutter (open = false). open = a trade from goods.js (stores, nuts, bakery, chips, wine, juice, auto, paint, cloth, medical, mobile) gives that trade's own shelves and counter. */
export const shop = (k, x, y, w, h, open = true, back) => {
  if (typeof open === 'string' && k.signs) { stock(k, k.signs, x, y, w, h, open, back); return; }
  if (!open) { k.box('metal', x, y, -0.12, w, h, 0.08, '#8f8f8a'); for (let q = y + 0.12; q < y + h; q += 0.14) k.box('metal', x + 0.03, q, -0.04, w - 0.06, 0.05, 0.025, '#73736e'); return; }
  k.box('dark', x, y, -2.4, w, h, 0.1, '#2a2420'); k.box('conc', x, y - 0.05, -2.4, w, 0.06, 2.4, '#8b8275'); for (let r = 0; r < 4; r++) { const q = y + 0.55 + r * 0.52; k.box('wood', x + 0.1, q, -2.3, w - 0.2, 0.04, 0.4, '#6b5038'); for (let u = x + 0.15; u < x + w - 0.35;) { const s = rr(0.14, 0.34); k.box('paint', u, q + 0.04, -2.2, s * 0.9, rr(0.14, 0.4), 0.22, pick(['#c8452f', '#e0b23a', '#3b7f55', '#2f5fa0', '#e6e0d2', '#8c3f6a', '#d67a35'])); u += s; } }
  k.box('wood', x + 0.2, y, -0.7, w * 0.55, 0.95, 0.55, pick(['#7b5a3a', '#8f8a80', '#5b6b78'])); for (let i = 0; i < 6; i++) k.tube('paint', [[x + 0.3 + i * (w - 0.6) / 5, y + h - 0.02, -0.15], [x + 0.3 + i * (w - 0.6) / 5, y + h - rr(0.35, 0.9), -0.15]], 0.045, pick(['#d9a03a', '#c33f34', '#3f8f5a', '#e4dccb']), 5);
};
export const lattice = (k, x, y, w, h, z, c = '#4d3a3c') => { k.box('dark', x, y, z - 0.04, w, h, 0.05, '#2a2022'); for (let q = y; q < y + h - 0.1; q += 0.3) k.box('paint', x, q, z + 0.01, w, 0.09, 0.05, c); for (let u = x; u < x + w - 0.03; u += 0.24) k.box('paint', u, y, z + 0.015, 0.07, h, 0.05, c); };
/** Outdoor unit of an air conditioner, lower left corner at x, y, standing z in front of the wall. */
export const ac = (k, x, y, z = 0, w = 0.82) => { k.box('paint', x, y, z, w, 0.58, 0.32, pick(['#dcd9d0', '#cfcbc0', '#e4e2da'])); const g = new THREE.CircleGeometry(0.22, 16); g.translate(x + w * 0.36, y + 0.29, z + 0.325); k.add('dark', g, '#3b3d3d'); for (let i = 0; i < 3; i++) { const r = new THREE.TorusGeometry(0.07 + i * 0.065, 0.006, 4, 16); r.translate(x + w * 0.36, y + 0.29, z + 0.33); k.add('metal', r, '#bdbbb4'); } k.box('metal', x, y - 0.05, z, w, 0.04, 0.36, '#6a6259'); };
/** Glazed wall: panes in a grid with thin bars. */
export const glaze = (k, x, y, w, h, nx, ny, { glass = '#33424d', frame = '#c9ccca', z = 0, t = 0.07 } = {}) => { k.box('glass', x, y, z - 0.02, w, h, 0.04, glass); for (let i = 0; i <= nx; i++) k.box('acp', x + (w - t) * i / nx, y, z + 0.02, t, h, 0.06, frame); for (let i = 0; i <= ny; i++) k.box('acp', x, y + (h - t) * i / ny, z + 0.02, w, t, 0.055, frame); };
/** Sloping sheet or slab: from the front edge (y0, z0) up to the back edge (y1, z1), t thick. */
export const slope = (k, mat, x0, x1, y0, z0, y1, z1, t, color, cut0 = 0, cut1 = 0) => hexa(k, mat, [[x0, y0, z0], [x0, y0 + t, z0], [x0 + cut0, y1 + t, z1], [x0 + cut0, y1, z1]], [[x1, y0, z0], [x1, y0 + t, z0], [x1 - cut1, y1 + t, z1], [x1 - cut1, y1, z1]], color);
/** Water tank of black plastic. */
export const tank = (k, x, y, z, r = 0.55, h = 1.2) => { const g = new THREE.CylinderGeometry(r, r, h, 18); g.translate(x, y + h / 2, z); k.add('paint', g, '#1d1e20'); const t = new THREE.CylinderGeometry(r * 0.35, r * 0.95, h * 0.2, 18); t.translate(x, y + h * 1.1, z); k.add('paint', t, '#222326'); for (let i = 1; i < 4; i++) { const q = new THREE.TorusGeometry(r + 0.01, 0.02, 5, 18); q.rotateX(Math.PI / 2); q.translate(x, y + h * i / 4, z); k.add('paint', q, '#17181a'); } };
/** Lattice tower for phone antennas, square, foot at x, y, z. */
export const mast = (k, x, y, z, H, w = 1.6, c = '#8f7b70') => { const P = (t) => { const r = w / 2 * (1 - t * 0.55); return [[-r, -r], [r, -r], [r, r], [-r, r]].map(([a, b]) => [x + a, y + H * t, z + b]); }, n = Math.round(H / 1.7); for (let i = 0; i < n; i++) { const a = P(i / n), b = P((i + 1) / n); for (let q = 0; q < 4; q++) { const r = (q + 1) % 4; k.tube('metal', [a[q], b[q]], 0.05, c, 4); k.tube('metal', [a[q], b[r]], 0.028, c, 3); k.tube('metal', [b[q], b[r]], 0.028, c, 3); } } for (let i = 0; i < 10; i++) { const a = i * 1.26 + rr(-0.2, 0.2), t = rr(0.72, 0.99), r = w * 0.45; k.box('paint', x + Math.cos(a) * r - 0.13, y + H * t, z + Math.sin(a) * r - 0.1, 0.26, rr(1.2, 2), 0.16, '#d8d7d0'); } for (const t of [0.62, 0.7]) { const g = new THREE.CylinderGeometry(0.4, 0.4, 0.22, 16); g.rotateX(Math.PI / 2); g.translate(x + 0.3, y + H * t, z + w * 0.35); k.add('paint', g, '#e2e0da'); } };
