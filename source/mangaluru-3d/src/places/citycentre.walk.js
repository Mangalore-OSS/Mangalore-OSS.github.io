// City Centre mall: solids() makes the plain shapes a walker stands on and bumps into (never drawn, read once by src/storeys.js).
import * as THREE from 'three';
import { PORCH as D, SLAB, HOLES, LINES, RING, DAIS, DOWN, PILLARS, FOOD, ESC, world, local } from './citycentre.in.data.js';
import { LEVELS, level, UP } from './citycentre.levels.js';
import { PAIRS, climb } from './citycentre.ways.js';
import { floor, sheet, slab, circle, railed, BASE } from './citycentre.kit.js';
/** Box in which the floors of the mall count for somebody on foot (src/storeys.js): the terrace and its stairs too. */
export const BOX = { e0: -313, e1: -205, n0: -530, n1: -440 };
export const under = (e, n) => { const [x, u] = local(e, n); return u > D.low[1] && u < SLAB.u[1] && x > (u < D.door ? D.x[0] : SLAB.x[0]) && x < (u < D.door ? D.x[1] : SLAB.x[1]); };

export function solids() {
  const g = new THREE.Group(), geos = [], k = { frame(e, h, n, yaw) { this.m = new THREE.Matrix4().makeRotationY(yaw).setPosition(e, h, -n); return this; }, add(_, q) { geos.push(q.applyMatrix4(this.m)); } }; floor(k);
  const quad = (a, b, c, d) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3)); k.add('', q); }, wall = ([x0, u0], [x1, u1], y0, y1, z0 = y0, z1 = y1) => quad([x0, y0, -u0], [x1, z0, -u1], [x1, z1, -u1], [x0, y1, -u0]), ramp = (x0, x1, u0, u1, y0, y1) => quad([x0, y0, -u0], [x1, y0, -u0], [x1, y1, -u1], [x0, y1, -u1]), block = (x0, x1, u0, u1, y, h = 2) => { const P = [[x0, u0], [x0, u1], [x1, u1], [x1, u0]]; P.forEach((p, i) => wall(p, P[(i + 1) % 4], y, y + h)); };
  // the heads of both outside stairs: between the last step and the terrace floor the outside leaves a slot of 0.2 m
  ramp(10.8, 20.9, -2.75, -2.2, -UP, -UP); ramp(37.3, 45.9, -3.65, -3.1, -UP, -UP);
  // porch
  const [a, b] = D.x, m = -UP * 5 / 9; ramp(a, b, D.low[0] - 0.3, D.low[1], -UP, m); ramp(a, b, D.low[1], D.high[0], m, m); ramp(a, b, D.high[0], D.high[1], m, 0); ramp(a, b, D.high[1], D.door + 0.3, 0, 0); for (const x of [a + 0.15, b - 0.05]) wall([x, 0], [x, D.door], -UP, 2.4); const w = b - a; wall([a, D.door], [a + w / 3, D.door], 0, 2.4); wall([a + w * 5 / 9, D.door], [b, D.door], 0, 2.4);
  for (const x of [a + 4, a + 4.88, a + 5.9, a + 6.78]) block(x, x + 0.12, 2, 2.55, m); for (const x of [a + 1.5, a + 7.9]) for (const q of [0, 2.75]) block(x + q, x + q + 0.42, 5.4, 5.8, 0);
  for (const l of LEVELS) { const y = l.y, H = HOLES[l.id] || [], up = l.id !== 'f0'; sheet(k, '', slab(), up ? [...H, circle(RING.r, 32)] : [], y, '#fff'); for (const q of LINES[l.id]) wall(q.a, q.b, y, y + 2.4);
    for (const [x, u] of PILLARS) if (l.id !== 'f4' && !(l.id === 'f0' && u > 60)) block(x - 0.42, x + 0.42, u - 0.42, u + 0.42, y);
    if (up) { const R = circle(RING.r + 0.17, 40); R.forEach((p, i) => wall(p, R[(i + 1) % 40], y, y + 1.05)); for (const P of H) P.forEach((p, i) => { const q = P[(i + 1) % P.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]), at = (s) => [p[0] + (q[0] - p[0]) * s / L, p[1] + (q[1] - p[1]) * s / L]; for (const [s, t] of railed(p, q)) wall(at(s), at(t), y, y + 1.05); }); wall([20, l.id === 'f1' ? 7.5 : 8], [39.6, l.id === 'f1' ? 7.5 : 8], y, y + 2.4); } }
  for (const p of PAIRS) { const W = ESC.wide / 2, y0 = p.y0, y1 = p.y1; ramp(p.x - W, p.x + W, p.u0 - 0.1, p.a, y0, y0 + 0.02); ramp(p.x - W, p.x + W, p.a, p.b, y0 + 0.02, y1 + 0.02); ramp(p.x - W, p.x + W, p.b, p.u1, y1 + 0.02, y1); for (const x of [p.x - W + 0.15, p.x, p.x + W - 0.15]) { wall([x, p.u0], [x, p.a], y0, y0 + 1); wall([x, p.a], [x, p.b], y0, y0 + 1, y1, y1 + 1); wall([x, p.b], [x, p.u1], y1, y1 + 1); }
    // nobody walks in under the low end (higher up it would catch the head of whoever rides below)
    const s = p.a + (p.b - p.a) * 2.6 / (p.y1 - p.y0); if (p.floor !== 'f0' || p.x < 29.6) { const f = level(p.floor).y; wall([p.x - W, s], [p.x + W, s], f + 0.4, f + 1.9); } } void climb;
  { const { x: [x0, x1], u: [u0, u1], h, step } = DAIS; for (let i = 0; i < 3; i++) ramp(x0 - step * (2 - i), x1 + step * (2 - i), u0 + step * i, u1 - 0.2, h * (i + 1) / 3, h * (i + 1) / 3); block(x0, x0 + 0.45, u0 + 0.65, u0 + 1.1, 0); block(x1 - 0.45, x1, u0 + 0.65, u0 + 1.1, 0); } block(DOWN.x[0], DOWN.x[1], DOWN.u[0], DOWN.u[1] - 0.2, 0); for (const [x, u] of DOWN.pillars) block(x - 0.33, x + 0.33, u - 0.33, u + 0.33, 0); for (const [x, u, q, d] of [[33.2, 30.5, 1.8, 4.6], [25.6, 67, 1.5, 4], [25.7, 72.2, 1.5, 2.6]]) block(x, x + q, u, u + d, 0);
  { const y = level('f4').y, { x: [x0, x1], u: [u0, u1] } = FOOD; wall([x0, u0 + 0.6], [x0, u1], y, y + 2); wall([x0, u1], [x1, u1], y, y + 2); wall([x1, u1], [x1, u0 + 0.8], y, y + 2); wall([21.6, 57.7], [26.4, 58.9], y, y + 1.05); wall([32.4, 58.9], [37, 57.7], y, y + 1.05); for (const [x, u] of FOOD.pillars) block(x - 0.42, x + 0.42, u - 0.42, u + 0.42, y); for (const x of [23.6, 25.6, 32.8, 34.8]) for (let u = u0 + 2; u < u1 - 3.4; u += 2.15) block(x - 0.35, x + 0.35, u - 0.7, u + 0.7, y, 1); block(28.2, 33.8, 14.4, 18.8, y, 1); }
  for (const q of geos) g.add(new THREE.Mesh(q, FLAT)); return g;
}
const FLAT = new THREE.MeshBasicMaterial();
