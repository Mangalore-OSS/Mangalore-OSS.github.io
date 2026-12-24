// City Centre mall, first to fourth floor: what they share. Floor with its openings, edges with rails, ceiling below, shop fronts, pillars, lamps. What only one floor has: f0 citycentre.f0.js, food court citycentre.f4.js.
// SEEN: B (first floor), C (second floor), H (hall, first floor), W 4:30 to 17:30 (all). ESTIMATED: where the bands of the floors lie; that the second and third floor have the same plan as the first.
import * as THREE from 'three';
import { RING, HOLES, HALL, PILLARS, BANNERS, SLAB } from './citycentre.in.data.js';
import { LEVELS, level, DISC } from './citycentre.levels.js';
import { floor, line, sheet, circle, band, ringEdge, ringRail, holeEdge, fronts, pillar, lamps, coffer, C, BASE } from './citycentre.kit.js';
import { outline, PLAN4, PLAN5, WELL5, SHAFT7 } from './citycentre.up.data.js';
import { place } from '../reveal.js';

const G = C.granite, DK = '#4e4c4d', RB = '#7a4636', D2 = Math.PI / 180;
/** Wedge of the floor round an opening: angles as in citycentre.f0.data.js. */
const wedge = (a0, a1, r0, r1, n = 8) => { const p = (a, r) => [RING.x + Math.sin(a * D2) * r, RING.u + Math.cos(a * D2) * r], P = []; for (let i = 0; i <= n; i++) P.push(p(a0 + (a1 - a0) * i / n, r1)); for (let i = n; i >= 0; i--) P.push(p(a0 + (a1 - a0) * i / n, r0)); return P.reverse(); };
/** Bands of the upper floors: dark and red-brown pieces turning round the hall (C, W 16:52). */
const TURN = [[8, 40, 5.35, 6.3, DK], [40, 62, 5.35, 8.6, RB], [62, 100, 6.4, 7.4, DK], [104, 128, 5.35, 8.4, DK], [132, 156, 5.6, 7, RB], [160, 200, 7, 8.2, DK], [204, 228, 5.35, 8.8, RB], [230, 262, 5.35, 6.2, DK], [262, 284, 5.35, 9, DK], [288, 318, 6.2, 7.6, RB], [322, 352, 5.35, 8.4, DK]];
export function* upper(k, S, id) {
  const { y, clear } = level(id), below = level(`f${+id[1] - 1}`), holes = HOLES[id], under = y - (below.y + below.clear); k.place = `citycentre.${id}`; floor(k, y); let end = k.open('floor', { name: 'floor' });
  sheet(k, 'ccfloor', outline(id), [...holes, circle(RING.r)], 0, G); for (const [a, b, r0, r1, c] of TURN) sheet(k, 'ccfloor', wedge(a, b, r0, r1), [], 0.007, c); if (id !== 'f4') for (const [x0, x1, u0, u1, c] of [[21.6, 24.4, 11.4, 12.2, DK], [36.4, 38.9, 11.4, 12.2, DK], [21.6, 24.4, 22.4, 23.2, RB], [25, 35.7, 23.4, 24.4, DK], [36.4, 38.9, 24.6, 25.6, RB], [21.4, 24.4, 31, 32, DK], [36.4, 38.9, 33, 34, DK]]) sheet(k, 'ccfloor', [[x0, u0], [x0, u1], [x1, u1], [x1, u0]].reverse(), [], 0.007, c);
  sheet(k, 'ccwall', outline(id, 'ceiling'), [...holes, circle(RING.out)], -under, C.ceil, false); end();
  end = k.open('ring', { name: 'ring' }); ringEdge(k, id === 'f1'); ringRail(k); end(); yield null;
  end = k.open('edges', { name: 'edges' }); for (const P of holes) { holeEdge(k, P, y, true, P === HALL); yield null; } end();
  end = k.open('shops', { name: 'shops' }); fronts(k, S, id, y); end(); floor(k, y); const near = (x, u) => holes.some((P) => P.some((p) => Math.hypot(p[0] - x, p[1] - u) < 1.3)); for (const [x, u] of PILLARS) if (id === 'f4' ? near(x, u) : true) pillar(k, x, u, clear); yield null;
  // west end over the porch: shops stood there on the second floor in 2019 (H); above it a plain or closed front
  if (id !== 'f1') k.box('ccwall', 20.8, 0, -7.42, 18.8, clear, 0.06, C.cream); else { k.box('ccwall', 20.8, 0, -7.6, 3.1, clear, 0.3, C.cream); k.box('ccwall', 36.8, 0, -7.6, 2.8, clear, 0.3, C.cream); }
  for (const [f, side, c0, c1] of BANNERS.filter((q) => q[0] === id)) { const [p, q] = { n: [HALL[1], HALL[0]], e: [HALL[2], HALL[1]], s: [HALL[3], HALL[2]], w: [HALL[0], HALL[3]] }[side], L = line(k, q, p, y); k.box('ccgloss', 0.5, -0.94, 0.03, L - 1, 0.92, 0.03, '#3a3a3c'); for (let i = 0, n = 3; i < n; i++) k.box('ccgloss', 0.53 + (L - 1) * i / n, -0.91, 0.06, (L - 1) / n - 0.06, 0.86, 0.01, i % 2 ? c1 : c0); void f; }
}
/** Ceiling of the top floor with the cove, the dark ring with lamps and the golden disc; the warm coffers over the entrance hall. E, C, W 2:36, 2:48, 11:08 */
export function top(k) {
  const y4 = level('f4').y, clear = level('f4').clear, yc = y4 + clear; k.place = 'citycentre.f4'; floor(k, y4); const end = k.open('ceiling', { name: 'ceiling' }); sheet(k, 'ccwall', outline('f5', 'ceiling'), [circle(RING.out - 0.6), WELL5], clear, C.ceil, false);
  // from the edge inward (W 2:48): white step, cream cove with eight ribs, dark ring with seven lamps, golden disc with a bright rim
  const R = RING.out - 0.6; band(k, 'ccwall', R, clear, R, clear + 0.16, C.cream); band(k, 'ccwall', R, clear + 0.16, 4.9, clear + 0.16, C.white); band(k, 'cclit', 4.9, clear + 0.16, 4.9, clear + 0.24, C.gold); band(k, 'ccwall', 4.9, clear + 0.24, 3.55, clear + 0.44, '#d0b691'); band(k, 'ccwall', 3.55, clear + 0.44, 3.55, clear + 0.36, C.slot); band(k, 'ccgloss', 3.55, clear + 0.36, 2.62, clear + 0.4, '#1c2027'); band(k, 'cclit', 2.62, clear + 0.4, 2.56, DISC - 0.04, '#ffcf73'); band(k, 'cclit', 2.56, DISC - 0.04, 0.01, DISC, '#a87420');
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28319 + 0.3, m = k.m; k.m = m.clone().multiply(new THREE.Matrix4().makeTranslation(RING.x, 0, -RING.u)).multiply(new THREE.Matrix4().makeRotationY(a)); k.box('ccwall', 3.55, clear + 0.3, -0.05, 1.33, 0.05, 0.1, '#8a6f4e', [0, 0, -0.148]); k.m = m; }
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28319, g = new THREE.CircleGeometry(0.1, 12); g.rotateX(Math.PI / 2); g.translate(RING.x + Math.cos(a) * 3.08, clear + 0.36, -RING.u + Math.sin(a) * 3.08); k.add('cclit', g, '#ffffff'); }
  floor(k, y4 - 1); for (const [x0, x1] of [[25.8, 30], [30.7, 34.9]]) for (const [u0, u1] of [[13.9, 17], [17.7, 20.8]]) coffer(k, x0, x1, u0, u1, -0.02, '#d8c4a0'); // over the entrance hall, under the fourth floor
  for (const id of ['f1', 'f2', 'f3']) { const q = level(id); floor(k, q.y - 1); for (const [x0, x1, u0, u1] of [[26, 28.4, 10.9, 12.7], [29.2, 31.6, 10.9, 12.7], [32.4, 34.8, 10.9, 12.7], [22, 24.2, 14.4, 16.8], [22, 24.2, 18, 20.4], [36.6, 38.8, 14.4, 16.8], [36.6, 38.8, 18, 20.4], [26.4, 29.6, 22.4, 24.6], [31, 34.2, 22.4, 24.6]]) coffer(k, x0, x1, u0, u1, -0.01, '#3a2f2a', null); }
  end(); void yc;
}
/** All small lamps in one instanced mesh. */
export function lights(root, M) {
  const in5 = (P, x, u) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > u) !== (P[j][1] > u) && x < (P[j][0] - P[i][0]) * (u - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; }, all = (P, not) => { const o = []; for (let x = 18.6 - 4 * 2.4; x < 60; x += 2.4) for (let u = 9; u < 114; u += 2.4) if ([[0.4, 0], [-0.4, 0], [0, 0.4], [0, -0.4]].every(([a, b]) => in5(P, x + a, u + b)) && !not(x, u)) o.push([x, u]); return o; };
  const L = LEVELS.flatMap((l, i) => { const at = ([x, u]) => [x, l.y + l.clear - 0.012, u]; if (l.id === 'f7') return []; if (i === 5) return all(PLAN5, (x, u) => in5(SHAFT7, x, u)).map(at); if (i === 4) return all(PLAN4, (x, u) => in5(WELL5, x, u) || Math.hypot(x - RING.x, u - RING.u) < 6.2 || x < 20.4 || (u < 43 && x > 37.6) || (u > 86 && x < 40.8)).map(at); const over = LEVELS[i + 1], H = (over && HOLES[over.id]) || []; return lamps(H, i === 4 ? 6.2 : 6.7).map(([x, u]) => [x, l.y + l.clear - 0.012, u]); }), g = new THREE.CircleGeometry(0.06, 10); g.rotateX(Math.PI / 2); const m = M.cclit.clone(); m.userData = { ...M.cclit.userData }; m.vertexColors = false; m.userData.key = 'cclamp'; m.color.set('#fff3dc'); const I = new THREE.InstancedMesh(g, m, L.length), k = { frame(e, h, n, yaw) { this.m = new THREE.Matrix4().makeRotationY(yaw).setPosition(e, h, -n); return this; } }; floor(k); L.forEach(([x, y, u], i) => I.setMatrixAt(i, k.m.clone().multiply(new THREE.Matrix4().makeTranslation(x, y, -u)))); I.name = 'lamps'; I.frustumCulled = false; root.add(place(I, 'buildings', { cast: false })); void BASE; void SLAB;
}
