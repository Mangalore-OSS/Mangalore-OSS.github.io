// Small pieces shared by the outside of Xavier Block, LCRI, the pool and the ground round them. x along a wall from left to right as seen from outside, y up, z outwards.
import * as THREE from 'three';
import { plate, bush, worldOf } from '../route/shape.js';
import { on } from '../route/parts.js';
import { O, YAW, world } from './aloysius.area.js';
import { LEVELS } from './aloysius.xavier.levels.js';

/** Names a part of the outside of Xavier Block (src/tags.js): xavierblock.<floor>.<wall>.<kind><number>. y: a height on it, above the entrance floor, which gives its floor; null for what runs over several floors. The wall stands between floor and number, so that a window of the outside never takes the name of one drawn by the inside. */
export function named(k, wall, y, kind, f, more = {}) {
  const f0 = LEVELS.find((l) => l.id === 'f0').y, id = y === null ? 'outside' : [...LEVELS].sort((a, b) => b.y - a.y).find((l) => l.y - f0 <= y + 0.3)?.id || 'outside', was = k.place; k.place = `xavierblock.${id}`;
  try { return k.tag('facade', { name: wall }, () => k.tag(kind, more, f)); } finally { k.place = was; }
}

/** Flat piece through any points in one plane, seen from both sides, texture in metres. */
export function face(k, mat, P, c, t = 0.1) {
  const v = P.map((p) => new THREE.Vector3(...p)), n = new THREE.Vector3().crossVectors(v[1].clone().sub(v[0]), v[2].clone().sub(v[0])).normalize(); if (n.y < 0 || (Math.abs(n.y) < 1e-6 && n.z < 0)) { v.reverse(); n.negate(); }
  const u = new THREE.Vector3(0, 1, 0).cross(n); if (u.lengthSq() < 1e-6) u.set(1, 0, 0); u.normalize(); const w = n.clone().cross(u), pos = [], uv = [], id = [], put = (q, d) => { const p = q.clone().addScaledVector(n, d); pos.push(p.x, p.y, p.z); uv.push(q.dot(u), q.dot(w)); };
  v.forEach((q) => put(q, 0)); v.forEach((q) => put(q, -t)); const N = v.length; for (let i = 1; i < N - 1; i++) id.push(0, i, i + 1, N, N + i + 1, N + i); for (let i = 0; i < N; i++) { const j = (i + 1) % N; id.push(i, N + i, N + j, i, N + j, j); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(id); const s = g.toNonIndexed(); s.computeVertexNormals(); k.add(mat, s, c);
}
/** The tile texture is red already: a tint is what is left of a colour once that red is taken out. */
export const tint = (c) => { const q = new THREE.Color(c); return new THREE.Color(q.r / 0.62, q.g / 0.1, q.b / 0.07); };
/** Frame x = s, y = height above y0, z = -t. */
export const plan = (k, y0 = 0) => k.frame(O[0], y0, O[1], YAW);
/** Frame along a wall from a to b (s, t), left to right as seen from outside. Returns its length. */
export const side = (k, a, b, y0 = 0) => on(k, world(...a), world(...b), y0);
/** Thin wall with openings cut right through. holes: [x0, y0, x1, y1]. Its outer face lies at z. */
export const thin = (k, mat, [x0, x1], [y0, y1], holes, c, z = 0, t = 0.23) => plate(k, mat, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z - t, z, c, holes.map(([a, b, d, e]) => [[a, b], [a, e], [d, e], [d, b]]));
/** Glass with its bars, set into an opening. It is the only thing in the opening, so the room behind stays free. nx: number of lights, top: height of the fixed top lights. */
export function pane(k, x, y, w, h, z, { nx = 3, top = 0, frame = '#8f8c86', glass = '#33404a', bars = 0 } = {}) {
  k.box('glass', x, y, z, w, h, 0.02, glass); const f = 0.05; for (let i = 0; i <= nx; i++) k.box('metal', x + (w - f) * i / nx, y, z + 0.018, f, h, 0.035, frame); for (const v of [0, ...(top ? [(h - top) / h] : []), 1]) k.box('metal', x, y + (h - f) * v, z + 0.016, w, f, 0.034, frame);
  for (let i = 1; i < bars; i++) k.box('metal', x, y + h * i / bars, z + 0.07, w, 0.014, 0.014, '#5a5d5f');
}
/** Facing of thin red bricks: a block with its joints standing 14 mm deep. */
export function brick(k, x, y, z, w, h, d, c = '#b2604c', joint = '#7d4034') { k.box('plaster', x, y, z, w, h, d, joint); const n = Math.max(1, Math.round(h / 0.2)), s = h / n; for (let i = 0; i < n; i++) k.box('plaster', x - 0.014, y + s * i + 0.012, z, w + 0.028, s - 0.024, d + 0.014, c); }
/** Square red pot, wider at the top, with a plant. */
export function redpot(k, P, x, y, z, s = 1, kind = 'broad', { N = 22, h = 0.8, c = '#a9503f', size = 0.34 } = {}) {
  const g = new THREE.CylinderGeometry(0.36 * s, 0.27 * s, 0.5 * s, 4, 1); g.rotateY(Math.PI / 4); g.translate(x, y + 0.25 * s, z); k.add('plaster', g, c); k.box('plaster', x - 0.27 * s, y + 0.44 * s, z - 0.27 * s, 0.54 * s, 0.07 * s, 0.54 * s, c);
  const [e, n] = worldOf(k, x, z); bush(P, e, k.m.elements[13] + y + 0.5 * s, n, 0.42 * s, { h: h * s, kind, N, size: size * s });
}
/** Rail: posts and bars along points [x, y, z]. */
export function rail(k, pts, { h = 1, bars = [0.33, 0.66, 1], r = 0.024, c = '#a9bcc6', gap = 1.7 } = {}) {
  for (const f of bars) for (let i = 1; i < pts.length; i++) k.tube('metal', [pts[i - 1], pts[i]].map(([a, b, d]) => [a, b + h * f, d]), f === 1 ? r : r * 0.8, c, 5);
  for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(1, Math.round(L / gap)); for (let q = i === 1 ? 0 : 1; q <= n; q++) { const p = a.map((v, j) => v + (b[j] - v) * q / n); k.tube('metal', [[p[0], p[1] - 0.05, p[2]], [p[0], p[1] + h, p[2]]], r, c, 5); } }
}
/** Curved sheet roof: arc from (x0, y0) to (x1, y1) rising `up` above the line between them, from z0 back to z1. */
export function barrel(k, mat, [x0, y0], [x1, y1], up, z0, z1, c, { n = 14, t = 0.05, sides = null } = {}) {
  const L = Math.hypot(x1 - x0, y1 - y0), R = (L * L / 4 + up * up) / (2 * up), a = Math.asin(Math.min(1, L / 2 / R)), P = []; for (let i = 0; i <= n; i++) { const q = -a + 2 * a * i / n, u = Math.sin(q) * R / L + 0.5, v = Math.cos(q) * R - (R - up); P.push([x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + v]); }
  for (let i = 0; i < n; i++) face(k, mat, [[...P[i], z0], [...P[i + 1], z0], [...P[i + 1], z1], [...P[i], z1]], c, t); if (sides) plate(k, 'plaster', [...P, [x1, Math.min(y0, y1) - 0.01], [x0, Math.min(y0, y1) - 0.01]], z0 - 0.35, z0 - 0.15, sides); return P;
}
