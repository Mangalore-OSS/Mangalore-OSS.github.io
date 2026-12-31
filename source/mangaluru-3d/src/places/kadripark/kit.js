// Small helpers for the models of Kadri Park, all in metres of the park (u, v): plan.js. Used by build.js and outer.js.
import * as THREE from 'three';
import { kerb } from '../../route/shape.js';
import { groundHeight } from '../../terrain.js';
import { rr, pick, rnd } from '../../surfaces.js';
import { at, U } from './plan.js';

export const YAW = Math.atan2(U[1], U[0]);
export const STEEL = '#c6cacb', DARK = '#4a4e51';
/** Frame at a point of the park: x to the right, z towards the gate. turn in radians, to the left. */
export const stand = (k, u, v, turn = 0, up = 0, y) => { const [e, n] = at(u, v); k.frame(e, (y ?? groundHeight(e, n)) + up, n, YAW + turn); };
/** The same, with z towards another point of the park. */
export const facing = (k, u, v, x, y) => stand(k, u, v, Math.atan2(x - u, v - y));
export const high = (u, v) => groundHeight(...at(u, v)), M2 = (p) => p.map((q) => at(...q));
/** Paving with any outline and one hole, lying lift metres over the ground. */
export function lay(k, mat, P, hole, lift, color, cell = 2, zoom = 1) {
  const pos = [], uv = [], V2 = (L, way) => { const s = L.map(([u, v]) => new THREE.Vector2(u, v)); return THREE.ShapeUtils.isClockWise(s) === way ? s : s.reverse(); }, S = V2(P, false), H = hole ? [V2(hole, true)] : [], all = [S, ...H].flat(), put = (q) => { const [e, n] = at(q[0], q[1]); pos.push(e, groundHeight(e, n) + lift, -n); uv.push(q[0] * zoom, q[1] * zoom); };
  const cut = (a, b, c, d) => { const T = [a, b, c], L = [0, 1, 2].map((i) => Math.hypot(T[i][0] - T[(i + 1) % 3][0], T[i][1] - T[(i + 1) % 3][1])), m = Math.max(...L); if (m < cell || d > 14) { T.forEach(put); return; } const i = L.indexOf(m), x = T[i], y = T[(i + 1) % 3], z = T[(i + 2) % 3], q = [(x[0] + y[0]) / 2, (x[1] + y[1]) / 2]; cut(x, q, z, d + 1); cut(q, y, z, d + 1); };
  for (const f of THREE.ShapeUtils.triangulateShape(S, H)) cut(...f.map((i) => [all[i].x, all[i].y]), 0);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); if (g.attributes.normal.getY(0) < 0) { for (let i = 0; i < pos.length; i += 9) for (let j = 0; j < 3; j++) [pos[i + 3 + j], pos[i + 6 + j]] = [pos[i + 6 + j], pos[i + 3 + j]]; g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); } k.frame(); k.add(mat, g, color);
}
/** Lines cut into short steps, without what lies in the mouth of a path. Hands back pieces of park points. */
export const pieces = (P, step, gone) => { const out = []; let now = []; const end = () => { if (now.length > 1) out.push(now); now = []; }; for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); for (let j = i === 1 ? 0 : 1; j <= n; j++) { const q = [a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]; if (gone(...q)) end(); else now.push(q); } } end(); return out; };
export const edge = (k, P, colors, gone, o = {}) => { for (const L of pieces(P, 0.8, gone)) kerb(k, M2(L), { h: 0.13, w: 0.17, len: 0.8, colors, ...o }); };
/** Upright block over an outline of the park, with an opening. Heights absolute. */
export const block = (k, mat, P, hole, y0, y1, color) => { const o = P[0], c = (L) => L.map(([u, v]) => new THREE.Vector2(u - o[0], v - o[1])), s = new THREE.Shape(c(P)); if (hole) s.holes = [new THREE.Path(c(hole))]; const g = new THREE.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false }); g.rotateX(-Math.PI / 2); stand(k, ...o, 0, 0, y0); k.add(mat, g, color); };
export const FLOWER = { orange: ['#d9742a', '#e08a35', '#c95f26'], yellow: ['#dcb93a', '#e6c84e', '#cfa52c'], red: ['#b5343a', '#c84a4e', '#d9742a'], pink: ['#c2356f', '#b02d5e', '#d25a86'] };
/** Blossoms strewn over a bush. */
export const bloom = (k, u, v, r, h, m, c) => { const [e, n] = at(u, v), y = groundHeight(e, n); k.frame(e, y, n); for (let i = 0; i < m; i++) { const a = rr(0, 6.283), q = r * Math.sqrt(rnd()), g = new THREE.TetrahedronGeometry(rr(0.035, 0.065)); g.rotateY(rr(0, 3)); g.translate(Math.cos(a) * q, h * (1.05 - 0.45 * (q / r) ** 2) + rr(-0.05, 0.08), Math.sin(a) * q); k.add('paint', g, pick(FLOWER[c])); } };
