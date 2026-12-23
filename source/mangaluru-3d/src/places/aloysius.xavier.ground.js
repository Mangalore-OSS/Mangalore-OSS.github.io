// The ground round Xavier Block and LCRI: tar at the junction, interlocking blocks up to LCRI, the drain and its slab, railing with red pots, retaining wall, steps down to the pool, lamp, trees.
// NOT SHOWN by any picture: the bottom of the drop between the road and the two blocks, the middle of the steps, the ground behind both blocks.
import * as THREE from 'three';
import { prism, bush, worldOf } from '../route/shape.js';
import { ART } from '../route/art.js';
import { text } from '../buildings.js';
import { rr } from '../textures.js';
import { wall } from '../kit.js';
import { world, local, along } from './aloysius.area.js';
import { DOWN, POOLMID, TURN, J, J2, SUNK, EDGE, STEPS, TREES, roadLevel, XAVIER } from './aloysius.xavier.data.js';
import { plan, redpot, rail, brick } from './aloysius.xavier.tools.js';

Object.assign(ART, { xavierpool(x, W, h) { x.fillStyle = '#1f63b0'; x.fillRect(0, 0, W, h); text(x, 'WAY TO', W * 0.42, h * 0.28, h * 0.3, '#f2f4f6', 'Poppins', 700); text(x, 'SWIMMING POOL', W * 0.5, h * 0.58, h * 0.3, '#f2f4f6', 'Poppins', 700); x.strokeStyle = '#f2f4f6'; x.fillStyle = '#f2f4f6'; x.lineWidth = h * 0.05; x.beginPath(); x.moveTo(W * 0.3, h * 0.84); x.lineTo(W * 0.68, h * 0.84); x.stroke(); x.beginPath(); x.moveTo(W * 0.78, h * 0.84); x.lineTo(W * 0.66, h * 0.73); x.lineTo(W * 0.66, h * 0.95); x.fill(); } });
/** Road edge: t of the railing for a given s, and points along it every `d` metres. */
const edgeT = (s) => { for (let i = 1; i < EDGE.length; i++) if (s <= EDGE[i][0]) { const a = EDGE[i - 1], b = EDGE[i]; return a[1] + (b[1] - a[1]) * (s - a[0]) / (b[0] - a[0]); } return EDGE[EDGE.length - 1][1]; };
/** Sheet of paving between two lines t0(s) and t1(s) that follows the road's level. */
function sheet(k, mat, s0, s1, t0, t1, up, c, cell = 1.5) {
  const pos = [], uv = [], id = [], n = Math.ceil((s1 - s0) / cell), m = 14, f = (g, s) => (typeof g === 'function' ? g(s) : g); for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const s = s0 + (s1 - s0) * i / n, t = f(t0, s) + (f(t1, s) - f(t0, s)) * j / m, [e, no] = world(s, t); pos.push(e, roadLevel(s, t) + up, -no); uv.push(s, t); }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; id.push(a, b, a + 1, b, b + 1, a + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals(); k.frame(); k.add(mat, g, c);
}
export function* ground({ kg, kb, S, P, soil }) {
  const paved = (s, t) => { const a = s - POOLMID[0], b = t - POOLMID[1], u = a * Math.cos(TURN) + b * Math.sin(TURN), v = b * Math.cos(TURN) - a * Math.sin(TURN); return (u > -32.4 && u < 41 && v > -19.2 && v < 34) || (u > 40 && u < 43 && v > -18.8 && v < 3) || (u > 40 && u < 55 && v > -12.2 && v < 3 && v < 14.85 - (u - 40.2) * 2.86 + 12); };
  const under = (e, n) => { const [s, t] = local(e, n); if (s > 136 && s < 165.8 && t > 26.7 && t < 71) return -6; /* under Xavier Block: else the bank comes through the wall of its basement */ return paved(s, t) ? -0.5 : (s > 163.6 && s < 292 && t < 13 && (t > -17.2 || s < 252.6 + (t + 34) * 0.46) && t > -57 && !(s < 200 && t < -42)) ? -0.2 : (s > 136 && s < 217 && t < edgeT(s) + 0.6) || (s > 128 && s < 137.5 && t > 14 && t < 18) ? -0.09 : along(STEPS, s, t)[0] < 1.6 || along(DOWN.steps, e, n)[0] < 1.8 || along(DOWN.lane, e, n)[0] < 2.4 ? -0.12 : 0.03; };
  yield* soil({ cell: 1.6, up: under, tint: (e, n) => new THREE.Color('#8fbf86').lerp(new THREE.Color('#b9b08c'), 0.5 + 0.5 * Math.sin(e * 0.31 + Math.sin(n * 0.23) * 2)) }); yield null;
  // tar at the junction, a pale joint, then interlocking blocks with a red line down the middle [xav] [lcri]
  sheet(kg, 'conc', 136.7, 157, -14, (s) => edgeT(s), 0.02, '#77726b'); sheet(kg, 'cobble', 157, 216, 11.5, (s) => edgeT(s) + 0.3, 0.02, '#f4ebe6'); sheet(kg, 'conc', 156.7, 157.3, 11.5, 18.6, 0.036, '#a39c90'); sheet(kg, 'cobble', 180, 200, 19.1, 19.5, 0.034, '#b0706a');
  { const k = kg; plan(k); for (let i = 0; i < 26; i++) { const s = rr(138, 156), t = rr(-10, 14); const L = rr(0.8, 3), a = rr(0, 3.14); k.add('dark', new THREE.PlaneGeometry(L, 0.02).rotateX(-Math.PI / 2).rotateY(a).translate(s, roadLevel(s, t) + 0.034, -t), '#4d4945'); } for (let i = 0; i < 9; i++) { const s = rr(138, 156), t = rr(-10, 13); k.add('conc', new THREE.CircleGeometry(rr(0.3, 0.9), 9).rotateX(-Math.PI / 2).translate(s, roadLevel(s, t) + 0.033, -t), '#7d776f'); } }
  yield null;
  // slab along the edge with a ribbed drain before it [xav]
  { const k = kg; for (const [a, b] of [[128.4, 137.2], [141, 157]]) for (let s = a; s < b - 0.1; s += 1.6) { const e = Math.min(b, s + 1.6), t = Math.min(edgeT(s), edgeT(e)), y = roadLevel(Math.max(137, s), t), T = a < 130 ? 17.1 : t; plan(k); k.box('conc', s, y - 0.4, -T - 0.12, e - s - 0.012, 0.47, a < 130 ? 1.15 : 0.95, '#a49b89'); for (let i = 0; i < 4; i++) k.box('conc', s, y - 0.02, -T + (a < 130 ? 1.1 : 0.92) + i * 0.13, e - s, 0.045, 0.06, '#8c8474'); } }
  // bed of the drain and the strip of tar up to it: between the chapel's tar and the bars the bare ground had a hole (note of the project owner, 2026-12-23). Its look is ESTIMATED
  plan(kg, J); kg.box('conc', 131.2, -0.5, -16.75, 6.2, 0.46, 0.9, '#5d574c'); kg.box('conc', 131.2, -0.5, -15.9, 5.75, 0.512, 1.3, '#45454a');
  // rubber mats before the ramp
  plan(kg, J); for (const [s, t, w, d] of [[137.4, 15.4, 2.1, 1.1], [140.2, 15.6, 2, 1.1]]) { kg.box('dark', s, 0.03, -t - d / 2, w, 0.018, d, '#2c2b29'); for (let i = 0; i < 12; i++) kg.box('dark', s + w * i / 12, 0.046, -t - d / 2, 0.05, 0.008, d, '#3a3937'); }
  yield null;
  // wall that holds the road up
  wall(kg, EDGE.map((p) => world(p[0], p[1] + 0.18)), { mat: 'coursed', color: '#a39a8c', thick: 0.36, step: 2, top: (i, e, n) => { const [s, t] = local(e, n); return roadLevel(Math.max(137, s), t) - 0.02; }, base: () => SUNK - 1.5 });
  // railing: pale blue pipes from the ramp to the tree, black ones before LCRI; red pots along it
  { const k = kb; plan(k); const line = (a, b, o, d = 1.7) => { const p = []; for (let s = a; s < b - 0.01; s += d) p.push(s); p.push(b); rail(k, p.map((s) => [s, roadLevel(s, edgeT(s)) + 0.05, -edgeT(s) - 0.02]), o); };
    line(141.1, 181.4, { h: 1.05, bars: [0.36, 0.68, 1], r: 0.032, c: '#9fc0d3', gap: 1.7 }, 5.1); line(185.4, 189.9, { h: 1, bars: [0.4, 0.7, 1], c: '#26282a' }, 6); line(196.9, 215, { h: 1, bars: [0.4, 0.7, 1], c: '#26282a' }, 6);
    rail(k, [[133.1 + 2, J + 0.07, -17], [137.02, J + 0.07, -17.3]], { h: 1.05, bars: [0.36, 0.68, 1], r: 0.032, c: '#7e8789', gap: 1.4 });
    // it runs straight on to the first post of the ramp [xav, compass 38]
    const pots = [142.5, 145.4, 147.6, 149.4, 151.2, 153.4, 155.4, 157.6, 159.8, 162, 164.4, 166.8, 169.2, 171.8, 174.4, 177, 179.6]; pots.forEach((s, i) => { plan(k); redpot(k, P, s, roadLevel(s, 17) + 0.06, -edgeT(s) + 0.5, i < 2 ? 0.95 : 0.75, ['fine', 'broad', 'vine'][i % 3], { N: i < 1 ? 90 : 18, h: i < 1 ? 0.9 : 0.7, size: i < 1 ? 0.22 : 0.34 }); }); plan(k); redpot(k, P, 137.55, J + 0.02, -16.95, 0.72, 'fine', { N: 110, h: 0.85, size: 0.2 }); }
  yield null;
  // brick ring with pots round the big tree
  { const k = kb, s0 = 181.6, s1 = 185.2, y = roadLevel(183, 19); plan(k, y); brick(k, s0, 0, -21.2, s1 - s0, 0.42, 2.4, '#8f4a3c', '#5e332a'); k.box('soil', s0 + 0.2, 0.42, -21, s1 - s0 - 0.4, 0.04, 2, '#8c7a62'); for (let i = 0; i < 8; i++) redpot(k, P, s0 + 0.25 + i * 0.45, 0.44, -18.95, 0.5, i % 2 ? 'broad' : 'vine', { N: 14, h: 1 }); }
  // small grey-blue shed with a flat roof beside the steps [xav]
  { const k = kb; plan(k, J); k.box('rubble', 126.55, -8.4, -29.05, 4.7, 5.5, 4.1, '#8f8a80'); /* its foot down to the ground: ESTIMATED */ k.box('plaster', 126.6, -3, -29, 4.6, 5.2, 4, '#8fa3b0'); k.box('conc', 126.2, 2.2, -29.4, 5.4, 0.16, 4.9, '#7d90a0'); k.box('dark', 128, 0, -24.99, 0.9, 2, 0.02, '#23272b'); }
  yield* steps(kg, kb); yield* lamp(kb); board(kb, S);
  for (const [s, t, kind, z, lean] of TREES) { const [e, n] = world(s, t); if (along(DOWN.steps, e, n)[0] < 2.2) continue; if (kind === 'palm') P.palm(e, n, z, lean || [0.4, 0.3]); else P.grow(kind, e, n, z); yield null; }
  for (let i = 0; i < 70; i++) { const s = rr(114, 134), t = rr(28, 60); if (along(STEPS, s, t)[0] < 2.2) continue; P.shrub(...world(s, t), rr(0.6, 1.4), ['broad', 'fine', 'vine', 'banana'][i % 4], 18); if (i % 8 === 0) yield null; }
  for (let i = 0; i < 60; i++) { const s = rr(140, 212), t = rr(68, 86); P.shrub(...world(s, t), rr(0.6, 1.5), ['broad', 'fine', 'vine'][i % 3], 16); if (i % 8 === 0) yield null; } void bush; void worldOf; void J2; void prism; void XAVIER;
}
/** Steps down to the pool, with a laterite wall on the garden side that comes down with them and pipes on the other. */
function* steps(k, kb) {
  const N = STEPS.length, pt = STEPS.map(([s, t]) => world(s, t)), head = (i) => Math.atan2(pt[i][1] - pt[i - 1][1], pt[i][0] - pt[i - 1][0]), bend = (j) => (j < 1 || j > N - 2 ? 0 : Math.atan2(Math.sin(head(j + 1) - head(j)), Math.cos(head(j + 1) - head(j)))), corner = (j) => Math.abs(bend(j)) > 0.8, pipe = { h: 0.95, bars: [0.5, 1], c: '#7e8789', gap: 1.3 };
  for (let i = 1; i < N; i++) { const y0 = STEPS[i - 1][2], y1 = STEPS[i][2], a = pt[i - 1], b = pt[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round((y0 - y1) / 0.165)), d = L / n, r = (y0 - y1) / n; k.frame(a[0], y0, a[1], head(i));
    // square landing where the steps turn: rail on the open sides of a left turn, wall on the outer sides of a right turn
    if (corner(i)) { k.frame(b[0], y1, b[1], head(i)); kb.m = k.m.clone(); k.box('conc', -1.3, -1.6, -1.3, 2.6, 1.61, 2.6, '#97907f'); if (bend(i) > 0) rail(kb, [[-1.25, 0, 1.25], [1.25, 0, 1.25], [1.25, 0, -1.25]], pipe); else { kb.box('rubble', 1.3, -1.6, -1.62, 0.32, 2.9, 2.92, '#8f8a80'); kb.box('rubble', -1.3, -1.6, -1.62, 2.6, 2.9, 0.32, '#8f8a80'); } yield null; continue; }
    if (corner(i - 1)) continue;
    if (y0 === y1) k.box('conc', 0, -0.3, -1.3, L, 0.31, 2.6, '#97907f'); else for (let q = 0; q < n; q++) { k.box('coursed', d * q, -r * (q + 1) - 1.1, -1.3, d + 0.02, 1.1, 2.6, q % 3 ? '#a59c8c' : '#968d7d'); k.box('conc', d * (q + 1) - 0.05, -r * (q + 1) + 0.002, -1.3, 0.05, 0.012, 2.6, '#7f786b'); }
    kb.m = k.m.clone(); if (i < N - 1) rail(kb, [[0.1, 0, 1.25], [L - 0.05, y1 - y0, 1.25]], { h: 0.95, bars: [0.5, 1], c: '#7e8789', gap: 2.2 });
    // the wall beside them goes down in level pieces, each reaching into the ground, from a plastered post at its near end [xav]
    const old = i < 5, m = Math.max(1, Math.round(L / 2.6)), last = i === N - 1 ? m - 3 : m, up = old ? 1.5 : 1.3; for (let q = i > 1 ? 0 : 1; q < last; q++) { const top = (y1 - y0) * q / m + up, foot = (y1 - y0) * (q + 1) / m - 1.6; kb.box(old ? 'laterite' : 'rubble', L * q / m, foot, -1.62, L / m + 0.02, top - foot, 0.32, old ? '#b99a86' : '#8f8a80'); }
    if (i === 1) { const x = L / m; kb.box('plaster', x - 0.3, -1.6, -1.68, 0.32, 3.55, 0.44, '#a9a294'); // small landing with a dark door towards the shed, its railing of four bars; sizes read by eye [xav]
      kb.box('conc', 0, -1.6, -3.7, x, 1.62, 2.4, '#a49b89'); kb.box('dark', x - 0.16, 0.02, -2.7, 0.05, 1.9, 1.02, '#3a3630'); kb.box('plaster', x - 0.3, 0, -3.7, 0.2, 1.35, 1, '#9fb4bd'); rail(kb, [[0.75, 0.02, -1.36], [x - 0.35, 0.02, -1.36]], { h: 0.95, bars: [0.25, 0.48, 0.72, 1], c: '#7e8789', gap: 1.2 }); }
    yield null; }
}
/** Old concrete lamp post by the entrance: square, with a street lamp and its wires. [xav] */
function* lamp(k) {
  plan(k, J); const x = 136.7, z = -16.75; k.add('conc', new THREE.CylinderGeometry(0.085, 0.13, 7.6, 4, 1).rotateY(Math.PI / 4).translate(x, 3.8, z), '#8d8570'); for (const y of [1.95, 2.7, 3.4, 4.5]) k.box('metal', x - 0.105, y, z - 0.105, 0.21, 0.02, 0.21, '#a9a69a'); k.tube('metal', [[x, 5, z], [x + 0.3, 5.2, z + 0.1], [x + 0.6, 5.1, z + 0.25]], 0.03, '#8d8f8c', 6); k.box('acp', x + 0.42, 4.95, z + 0.1, 0.55, 0.14, 0.28, '#b9bbb6', [0, -0.7, 0]); k.add('glow' in k.mats ? 'glow' : 'glass', new THREE.SphereGeometry(0.15, 12, 8).scale(1.4, 0.8, 1).translate(x + 0.76, 4.9, z + 0.26), '#c9cfcf'); k.box('acp', x - 0.5, 4.35, z + 0.05, 0.5, 0.18, 0.2, '#8d9189'); yield null;
}
/** Blue board on the chapel's south-east corner that points to the pool. Its place is on the chapel part's wall. [xav] */
function board(k, S) { void k; void S; }
