// Backs and sides of the campus buildings that no picture shows: small tools for a wall. Everything works in the kit's frame: x along the wall from left to right as seen from outside, y up, z outwards.
// These walls stand in the second row, so what is flat is drawn flat: a window costs about 30 triangles. WHAT stands where is ESTIMATED unless the caller says otherwise; which wall that is: docs/CAMPUS-LOOK.md.
import * as THREE from 'three';
import { world, campusHeight as H } from './aloysius.data.js';
import { on } from '../route/parts.js';

/** Flat piece on a wall, seen from the front only. */
export const quad = (k, mat, x, y, z, w, h, c) => { const g = new THREE.PlaneGeometry(w, h), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, u.getX(i) * w, u.getY(i) * h); g.translate(x + w / 2, y + h / 2, z); k.add(mat, g, c); };
/** The same with a round top: h is the full height. */
export const quadArch = (k, mat, x, y, z, w, h, c, n = 7) => { const r = w / 2, s = new THREE.Shape([[x, y], [x + w, y], ...Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * i / n; return [x + r + Math.cos(a) * r, y + h - r + Math.sin(a) * r]; })].map(([a, b]) => new THREE.Vector2(a, b))), g = new THREE.ShapeGeometry(s); g.translate(0, 0, z); k.add(mat, g, c); };
/** Frame along a wall between two points of the campus frame (s, t), y counted from y0. Returns the length. */
export const wallOn = (k, a, b, y0) => on(k, world(...a), world(...b), y0);

/** Window. nx: lights side by side, top: height of the fixed lights above, arch: round top, shade: depth of the slab over it, sill, bars: steel rods before it, open: one light stands open and shows the dark. */
export function win(k, x, y, w, h, { nx = 2, top = 0, arch = false, shade = 0, sill = 0.1, bars = 0, frame = '#dcdcd4', glass = '#35424b', rim = null, open = 0, wall = '#cfcac0' } = {}) {
  const f = 0.06, flat = arch ? h - w / 2 : h;
  if (rim) { if (arch) quadArch(k, 'plaster', x - 0.13, y - 0.02, 0.014, w + 0.26, h + 0.15, rim); else quad(k, 'plaster', x - 0.12, y - 0.02, 0.014, w + 0.24, h + 0.14, rim); }
  if (arch) quadArch(k, 'glass', x, y, 0.028, w, h, glass); else quad(k, 'glass', x, y, 0.028, w, h, glass);
  if (open) quad(k, 'dark', x + w * (open - 1) / nx + f, y + f, 0.04, w / nx - f, flat - top - 2 * f, '#1b1f22');
  for (let i = 0; i <= nx; i++) quad(k, 'paint', x + (w - f) * i / nx, y, 0.054, f, flat, frame);
  for (const v of [0, ...(top ? [flat - top] : []), flat - f]) quad(k, 'paint', x, y + v, 0.054, w, f, frame);
  for (let i = 0; i < bars; i++) quad(k, 'metal', x + f, y + (h - 0.03) * (i + 0.5) / bars, 0.07, w - 2 * f, 0.024, '#5b6062');
  if (sill) k.box('plaster', x - 0.1, y - 0.09, -0.02, w + 0.2, 0.09, sill + 0.02, wall);
  if (shade) k.box('conc', x - 0.22, y + h + 0.12, -0.02, w + 0.44, 0.08, shade + 0.02, wall);
}
/** Door with a step before it. */
export function door(k, x, y, w, h, { c = '#6b5a4c', shade = 0, step = 0.16, leaf = 2, wall = '#cfcac0' } = {}) {
  const dark = new THREE.Color(c).multiplyScalar(0.78); quad(k, 'plaster', x - 0.1, y, 0.014, w + 0.2, h + 0.1, wall); quad(k, 'paint', x, y, 0.028, w, h, c); for (let i = 0; i < leaf; i++) { const a = x + w * i / leaf + 0.09, q = w / leaf - 0.18; quad(k, 'paint', a, y + 0.15, 0.042, q, h * 0.36, dark); quad(k, 'paint', a, y + h * 0.36 + 0.3, 0.042, q, h * 0.64 - 0.45, dark); }
  if (step) k.box('conc', x - 0.25, y - 0.5, 0, w + 0.5, 0.5 + step * 0.2, 0.7, '#8f8a80'); if (shade) k.box('conc', x - 0.3, y + h + 0.14, -0.02, w + 0.6, 0.09, shade + 0.02, wall);
}
/** Grid of openings with fixed bricks between, as for stairs and wash rooms. */
export function grille(k, x, y, w, h, { nx = 5, ny = 4, c = '#c9c6bb', dark = '#2a2f31' } = {}) { quad(k, 'dark', x, y, 0.014, w, h, dark); for (let i = 0; i <= nx; i++) quad(k, 'conc', x + (w - 0.07) * i / nx, y, 0.03, 0.07, h, c); for (let i = 0; i <= ny; i++) quad(k, 'conc', x, y + (h - 0.07) * i / ny, 0.044, w, 0.07, c); }
/** Rain pipe with its collars, from y1 down to y0. */
export function pipe(k, x, y0, y1, { c = '#8d9296', r = 0.05, z = 0.09 } = {}) { k.tube('paint', [[x, y0, z], [x, y1, z]], r, c, 5); for (let y = y0 + 0.4; y < y1; y += 2.4) k.box('metal', x - r - 0.03, y, 0, 2 * r + 0.06, 0.05, z + r + 0.02, c); }
/** Gutter under an eave with a pipe at each place in at. */
export function gutter(k, x0, x1, y, z, { c = '#9aa0a2' } = {}) { k.box('metal', x0, y, z, x1 - x0, 0.13, 0.14, c); }
/** Band at the foot of a wall: darker where the rain splashes. */
export const foot = (k, x0, x1, y0, y1, c, z = 0.014) => quad(k, 'plaster', x0, y0, z, x1 - x0, y1 - y0, c);
/** Moulding or slab edge along a wall. */
export const ledge = (k, x0, x1, y, { h = 0.16, d = 0.12, c = '#d9d4c8', mat = 'plaster' } = {}) => k.box(mat, x0, y, -0.02, x1 - x0, h, d + 0.02, c);
/** Outdoor unit of an air conditioner on its two irons: plainer than the one in src/route/parts.js. */
export function cooler(k, x, y, { c = '#d9d7ce' } = {}) { k.box('paint', x, y, 0.08, 0.8, 0.55, 0.3, c); quad(k, 'dark', x + 0.08, y + 0.07, 0.394, 0.44, 0.41, '#43474a'); k.box('metal', x + 0.05, y - 0.05, 0, 0.7, 0.05, 0.36, '#6a6259'); k.tube('paint', [[x + 0.75, y + 0.1, 0.03], [x + 0.95, y - 0.4, 0.03], [x + 0.95, y - 2, 0.03]], 0.02, '#d5d2c8', 4, 0.02, 3); }
/** Drain along the foot of a wall: a gutter of cement with slabs over part of it. y: ground. */
export function drain(k, x0, x1, y, { z = 0.35, w = 0.42, lid = 3 } = {}) { k.box('conc', x0, y - 0.3, z, x1 - x0, 0.36, 0.09, '#8a867c'); k.box('conc', x0, y - 0.3, z + w - 0.09, x1 - x0, 0.36, 0.09, '#8a867c'); k.box('dark', x0, y - 0.3, z + 0.09, x1 - x0, 0.12, w - 0.18, '#4b4a42'); const n = Math.floor((x1 - x0) / 0.62); for (let i = 0; i < n; i++) if (i % 7 < lid) k.box('conc', x0 + i * 0.62, y + 0.06, z - 0.03, 0.6, 0.06, w + 0.06, i % 2 ? '#8f8b81' : '#99958a'); }
/** Flight of steps between two points [s, t, height] of the campus frame with a low wall and a rail on each side. The lower end comes first. */
export function flight(k, a, b, w, { c = '#98938a', rail = '#8c9296', nose = '#7d7a73' } = {}) {
  const A = world(a[0], a[1]), B = world(b[0], b[1]), L = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.max(1, Math.round((b[2] - a[2]) / 0.16)), r = (b[2] - a[2]) / n, d = L / n; k.frame(A[0], a[2], A[1], Math.atan2(B[1] - A[1], B[0] - A[0]));
  for (let i = 0; i < n; i++) { k.box('conc', d * i, r * i - 0.9, -w / 2, d, r + 0.9, w, c); k.box('conc', d * i - 0.02, r * (i + 1) - 0.04, -w / 2, 0.04, 0.045, w, nose); }
  for (const q of [-1, 1]) { const z = q * (w / 2 + 0.05); k.tube('metal', [[0, r + 0.92, z], [L, r * n + 0.92, z]], 0.028, rail, 5); k.tube('metal', [[0, r + 0.5, z], [L, r * n + 0.5, z]], 0.02, rail, 4); for (let i = 0; i <= n; i += Math.max(3, Math.round(1.8 / d))) k.tube('metal', [[d * i, r * i - 0.1, z], [d * i, r * i + r + 0.92, z]], 0.024, rail, 5); }
}
/** Strip of cement along the foot of a wall, as it lies round most houses here: it closes the ground against the wall and is wide enough to walk on. From a to b (s, t) with the wall on the left, w wide. It follows the ground that lies beyond it, so it never dips into a cellar. */
export function apron(k, a, b, w = 1.3, { c = '#97928a', lift = 0.07, mat = 'conc', out = 0.5 } = {}) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / 1.2)), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], v = [u[1], -u[0]], p = [], q = [], id = [];
  for (let i = 0; i <= n; i++) { const s = a[0] + u[0] * L * i / n, t = a[1] + u[1] * L * i / n, h = Math.max(H(...world(s + v[0] * (w + out), t + v[1] * (w + out))), H(...world(s + v[0] * w, t + v[1] * w))) + lift; for (const [d, y] of [[-0.06, h + 0.05], [w, h], [w + 0.02, h - 0.9]]) { const [e, no] = world(s + v[0] * d, t + v[1] * d); p.push(e, y, -no); q.push(L * i / n, d + (y < h ? 0.9 : 0)); } }
  for (let i = 0; i < n; i++) for (const j of [0, 1]) { const o = i * 3 + j; id.push(o, o + 1, o + 3, o + 1, o + 4, o + 3); } sheet(k, p, q, id, mat, c);
}
/** Way of a given width along points [s, t], 8 cm over the campus ground, each piece no longer than 1.5 m. Corners are mitred. */
export function way(k, P, w = 2, { mat = 'paver', c = '#a8a196', lift = 0.09 } = {}) {
  const D = P.slice(1).map((b, i) => { const a = P[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / L, (b[1] - a[1]) / L, L]; }), p = [], q = [], id = []; let run = 0;
  const put = (i, x) => { const a = P[i], d = D[Math.min(i, D.length - 1)], e = x === 0 && i ? D[i - 1] : x === d[2] && i < D.length - 1 ? D[i + 1] : d, m = [-(d[1] + e[1]), d[0] + e[0]], l = Math.hypot(...m) || 1, g = Math.min(1.8, 1 / Math.max(0.4, (m[0] * -d[1] + m[1] * d[0]) / l)); for (const z of [-1, 0, 1]) { const s = a[0] + d[0] * x + m[0] / l * z * w / 2 * g, t = a[1] + d[1] * x + m[1] / l * z * w / 2 * g, [E, N] = world(s, t); p.push(E, H(E, N) + lift, -N); q.push(z * w / 2, run + x); } };
  D.forEach((d, i) => { const n = Math.max(1, Math.ceil(d[2] / 1.5)); for (let j = i ? 1 : 0; j <= n; j++) put(i, j === n ? d[2] : d[2] * j / n); run += d[2]; });
  for (let i = 0; i < p.length / 9 - 1; i++) for (const j of [0, 1]) { const o = i * 3 + j; id.push(o, o + 1, o + 3, o + 1, o + 4, o + 3); } sheet(k, p, q, id, mat, c);
}
function sheet(k, p, q, id, mat, c) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(q, 2)); g.setIndex(id); g.computeVertexNormals(); if (g.attributes.normal.getY(1) < 0) { for (let i = 0; i < id.length; i += 3) [id[i], id[i + 1]] = [id[i + 1], id[i]]; g.setIndex(id); g.computeVertexNormals(); } k.frame(); k.add(mat, g, c); }
