// The foot of the painted wall of the college between its gate and the clock tower: bare trodden earth in place of a paved footpath, no kerb line, and the bin cage.
// Read from the second comparison (survey/statebank/s19, lines 1 and 2; Street View of May 2025, looked at on 24 December 2026):
// https://www.google.com/maps/@?api=1&map_action=pano&pano=ONKcHByL2_US85RVYo2QZA&heading=130 and pano AcmmqH5DabML5geb8fsKAA, heading 130.
// Seen: earth and gravel with leaves, cars half on it, cage about 2 x 1 x 1 m in grey-white and blue behind the rail. Estimated: how far along the road the earth goes on beyond the picture, where exactly the cage stands.
import * as THREE from 'three';
import { rr, rnd, pick } from '../textures.js';
import { terrainHeight } from '../terrain.js';
import { bush } from '../route/shape.js';
import { near } from './mgroad.kit.js';
import { stand } from './hampan.street.js';
import { g, BAL, beside } from './clocktower.things.js';

const LEAF = ['#8a6a3c', '#a58248', '#6d5230', '#9a7a3a', '#7d6a44', '#6b5a35'];
/** Dry leaves lying flat, n of them, each where at(i) says [e, n, height over the ground]; two triangles each. */
export function litter(k, n, at, size = [0.05, 0.11]) {
  const pos = [], col = [], c = new THREE.Color(); for (let i = 0; i < n; i++) { const p = at(i); if (!p) continue; const [e, m, y] = p, a = rr(0, 6.283), l = rr(...size) / 2, w = l * rr(0.4, 0.7), t = rr(-0.25, 0.25), u = [Math.cos(a), Math.sin(a)], q = [[-l, 0], [0, -w], [l, 0], [0, w]].map(([x, z]) => [e + u[0] * x - u[1] * z, y + 0.014 + Math.abs(t) * l + t * x + 0.012 * (z ? 1 : 0), -(m + u[1] * x + u[0] * z)]); c.set(pick(LEAF)).multiplyScalar(rr(0.8, 1.15));
    for (const j of [0, 1, 2, 0, 2, 3]) { pos.push(...q[j]); col.push(c.r, c.g, c.b); } }
  const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); m.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); m.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); m.computeVertexNormals(); { const N = m.attributes.normal; for (let i = 0; i < N.count; i++) N.setXYZ(i, 0, 1, 0); } k.frame(); k.add('paint', m);
}
/** Earth from the wall out under the parked cars, s = metres along the whole road, with a ragged edge on the concrete. */
export function earthside(k, P, s0 = 157.6, s1 = 221) {
  const O = [-17.15, -16.6, -16, -15.5, -15, -14.4, -13.7, -13], rows = [], c = new THREE.Color(); // metres right of the middle
  for (let s = s0; s <= s1 + 0.01; s += 0.6) { const f = Math.min(1, (s - s0) / 2.5, (s1 - s) / 2.5), last = O.length - 1; rows.push(O.map((o, j) => { const r = j === last ? o - 0.9 * (1 - f) + 0.4 * Math.sin(s * 0.63) + 0.2 * Math.sin(s * 2.3) + rr(-0.08, 0.08) : o + (j && j < last ? 0.1 * Math.sin(s * 1.3 + j) : 0), [e, n] = BAL.at(s, r), base = j < 5 ? g(e, n) : terrainHeight(e, n); c.set('#7d6350').multiplyScalar((j === last ? 0.8 : j > 4 ? 0.9 : 1) * rr(0.86, 1.1)); return { p: [e, base + (j === last ? 0.012 : j === 5 ? 0.09 : j === 6 ? 0.045 : 0.045 + rr(0, 0.02)) * (j === last ? 1 : Math.max(0.35, f)), -n], u: [e, n], c: [c.r, c.g, c.b] }; })); }
  const pos = [], uv = [], col = [], put = (q) => { pos.push(...q.p); uv.push(...q.u); col.push(...q.c); }; for (let i = 1; i < rows.length; i++) for (let j = 1; j < O.length; j++) { const [A, B, C, D] = [rows[i - 1][j - 1], rows[i - 1][j], rows[i][j], rows[i][j - 1]]; for (const q of [A, B, C, A, C, D]) put(q); }
  const m = new THREE.BufferGeometry(); for (const [a, v, q] of [['position', pos, 3], ['uv', uv, 2], ['color', col, 3]]) m.setAttribute(a, new THREE.Float32BufferAttribute(v, q)); m.computeVertexNormals(); { const N = m.attributes.normal; if (N.getY(3) < 0) for (let i = 0; i < N.count; i++) N.setXYZ(i, -N.getX(i), -N.getY(i), -N.getZ(i)); } k.frame(); k.add('conc', m);
  for (let i = 0; i < 260; i++) { const [e, n] = BAL.at(rr(s0 + 1, s1 - 1), rr(-17, -13.6)), v = rr(0.015, 0.05); k.frame(e, g(e, n) + 0.045, n, rr(0, 6)); k.box('conc', 0, 0, 0, v * 1.5, v * 0.8, v, pick(['#8d8478', '#a0968a', '#7a5242', '#6f665b'])); }
  litter(k, 2400, () => { const r = rnd() < 0.7 ? rr(-17.1, -14) : rr(-14, -6.5), [e, n] = BAL.at(rr(s0, s1), r); return [e, n, g(e, n) + (r < -14.4 ? 0.07 : r < -13 ? 0.05 : 0)]; }); void P;
}
/** Bin cage by the rail: angle iron and mesh painted grey-white, blue frame, sacks and paper in it. */
export function cage(k, s = 176.4) {
  const p = beside('bal', s, -16.86); /* close to the wall, so that the way between it and the rail stays 1 m wide */ stand(k, p.e, p.n, p.face); const w = 2, h = 1, d = 0.95, y = 0.06, B = '#3f6f9f', G = '#c9ccca'; for (const x of [0, 1, 2]) for (const z of [0, d]) k.box('metal', x - w / 2 - 0.02, y, z - 0.42, 0.04, h, 0.04, x === 1 ? G : B); for (const v of [0.1, h]) { for (const z of [0, d]) k.box('metal', -w / 2, y + v - 0.02, z - 0.42, w, 0.04, 0.04, B); for (const x of [0, w]) k.box('metal', x - w / 2 - 0.02, y + v - 0.02, -0.42, 0.04, 0.04, d, B); }
  for (const z of [0.004, d + 0.018]) { for (let x = 0.08; x < w; x += 0.09) k.box('metal', x - w / 2, y + 0.1, z - 0.42, 0.012, h - 0.1, 0.01, G); for (let v = 0.2; v < h; v += 0.13) k.box('metal', -w / 2, y + v, z - 0.42, w, 0.012, 0.01, G); } for (const x of [0, w]) near(k, x - w / 2, 0, -0.42, -Math.PI / 2, () => { for (let u = 0.08; u < d; u += 0.09) k.box('metal', u, y + 0.1, -0.005, 0.012, h - 0.1, 0.01, G); for (let v = 0.2; v < h; v += 0.13) k.box('metal', 0, y + v, -0.005, d, 0.012, 0.01, G); });
  k.box('paint', -w / 2 + 0.03, y, -0.38, w - 0.06, 0.09, d - 0.06, '#6f665b'); for (let i = 0; i < 9; i++) { const q = new THREE.SphereGeometry(rr(0.14, 0.24), 8, 6); q.scale(1.15, 0.8, 1); q.translate(rr(-0.75, 0.75), y + rr(0.18, 0.42), rr(-0.18, 0.28)); k.add('sheet', q, pick(['#24262a', '#2f3338', '#b9bdbb', '#7d8a94', '#3a4a3c'])); }
}
/** Between the gate and the painted wall (J5, heading 130): dark soil and a light green clump over the first painting, a strip of light green plants at the foot of the red wall left of the gate. */
export function gatefoot(k, P) {
  const row = (a, b, n, off, r, o) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n * l, q = off * rr(0.85, 1.15), e = a[0] + u[0] * t + u[1] * q, m = a[1] + u[1] * t - u[0] * q; bush(P, e, g(e, m), m, r * rr(0.8, 1.25), { ...o, tone: o.tone * rr(0.88, 1.12) }); } };
  row([-433.6, -1039], [-438, -1047.6], 16, 0.42, 0.32, { h: 0.55, N: 15, size: 0.32, kind: 'vine', tone: 1.35 });
  for (const [t, off, y, r, h] of [[0.6, -0.4, 1.2, 0.95, 1.5], [1.8, -0.2, 1.5, 1.1, 1.6], [3.1, -0.4, 1.1, 1, 1.6], [2.2, 0.4, 0.5, 0.7, 1.2], [1, 0.45, 0.3, 0.6, 1], [3.4, 0.4, 0.3, 0.55, 0.9]]) { const e = -447.8 - 0.451 * t - 0.893 * off, m = -1065 - 0.893 * t + 0.451 * off; bush(P, e, g(e, m) + y, m, r, { h, N: 40, size: 0.5, kind: 'broad', tone: rr(1.35, 1.6) }); }
  for (let i = 0; i < 14; i++) { const s = rr(150.5, 157.5), [e, n] = BAL.at(s, -16.1 + rr(-0.4, 0.5)); k.frame(e, g(e, n) + 0.012 + i * 0.0014, n, rr(0, 3)); const q = new THREE.CircleGeometry(rr(0.5, 1), 9); q.rotateX(-Math.PI / 2); k.add('conc', q, pick(['#4a3a2f', '#54433a', '#433429'])); }
}
