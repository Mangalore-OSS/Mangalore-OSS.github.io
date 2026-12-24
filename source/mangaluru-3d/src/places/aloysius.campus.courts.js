// St Aloysius campus, part "road": the ball courts beside St Aloysius College Road and the red stage at their south end. Where each measurement comes from: aloysius.campus.data.js.
// SEEN: outlines, colours, lines, hoops, stage. ESTIMATED: the lines of the three small courts in detail, height of the stage.
import * as THREE from 'three';
import { rr, rnd } from '../textures.js';
import { SOUTHCOURT as SC, NORTHCOURT as NC, STAR, HOOPS, COURTMAST, COURTLEVEL as Y, AX, onCourt } from './aloysius.campus.data.js';
import { litter } from './aloysius.hill.kit.js';

const YAW = Math.atan2(AX[1], AX[0]), WHITE = '#d9dcda', RED = '#a9524b', GREENGREY = '#77837c', BLUE = '#5b7088', CENTRE = '#8d959c';
/** Level sheet over points in e, n. */
const sheet = (k, mat, P, up, c, deg = 0.27) => { const g = new THREE.ShapeGeometry(new THREE.Shape(P.map(([e, n]) => new THREE.Vector2(e, n)))), p = g.attributes.position, u = g.attributes.uv; g.rotateX(-Math.PI / 2); g.translate(0, Y + up, 0); for (let i = 0; i < p.count; i++) { const e = p.getX(i), n = -p.getZ(i); u.setXY(i, e * Math.cos(deg) - n * Math.sin(deg), e * Math.sin(deg) + n * Math.cos(deg)); } k.frame(); k.add(mat, g, c); };
/** Painting in a court's own frame: x along it to the south, z to its right hand (west). */
const frame = (k, [e, n]) => k.frame(e, Y, n, YAW), rect = (k, x0, x1, z0, z1, up, c) => { const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, up, (z0 + z1) / 2); k.add('paint', g, c); };
const box = (k, x0, x1, z0, z1, up, c = WHITE, w = 0.06) => { rect(k, x0, x1, z0, z0 + w, up, c); rect(k, x0, x1, z1 - w, z1, up, c); rect(k, x0, x0 + w, z0 + w, z1 - w, up, c); rect(k, x1 - w, x1, z0 + w, z1 - w, up, c); };
const ring = (k, x, z, r0, r1, a, l, up, c) => { const g = new THREE.RingGeometry(r0, r1, 36, 1, a, l); g.rotateX(-Math.PI / 2); g.translate(x, up, z); k.add('paint', g, c); };

function* paint(k) {
  // south: grey-green ground a metre wider than its lines, red keys and middle [sat]
  const [L, W] = SC.half, m = 1.1; sheet(k, 'conc', [[-L - m, -W - m], [L + m, -W - m], [L + m, W + 0.6], [-L - m, W + 0.6]].map(([a, b]) => onCourt(SC.mid, a, b)), 0.035, GREENGREY); frame(k, SC.mid); box(k, -L, L, -W, W, 0.05); rect(k, -0.03, 0.03, -W + 0.06, W - 0.06, 0.05, WHITE); ring(k, 0, 0, 0.001, 1.8, 0, 6.2832, 0.047, RED); ring(k, 0, 0, 1.76, 1.82, 0, 6.2832, 0.052, WHITE);
  for (const o of [-1, 1]) { const x = (q) => o * (L - q), a = Math.min(x(0.06), x(5.8)), b = Math.max(x(0.06), x(5.8)); rect(k, a, b, -2.45, 2.45, 0.047, RED); for (const z of [-2.48, 2.42]) rect(k, a, b, z, z + 0.06, 0.054, WHITE); rect(k, Math.min(x(5.77), x(5.83)), Math.max(x(5.77), x(5.83)), -2.42, 2.42, 0.054, WHITE); const s = o > 0 ? Math.PI / 2 : -Math.PI / 2; ring(k, x(5.8), 0, 0.001, 1.8, s, Math.PI, 0.047, RED); ring(k, x(5.8), 0, 1.76, 1.82, s, Math.PI, 0.054, WHITE); ring(k, x(1.575), 0, 6.69, 6.75, s, Math.PI, 0.05, WHITE); for (const z of [-6.75, 6.69]) rect(k, Math.min(x(0.06), x(1.6)), Math.max(x(0.06), x(1.6)), z, z + 0.06, 0.05, WHITE); }
  yield null;
  // north: blue, three small courts across it with a paler middle [sat]
  sheet(k, 'conc', NC.P, 0.035, BLUE); for (const d of NC.rows) { frame(k, onCourt(NC.mid, d, 0)); rect(k, -2.9, 2.9, -2, 2, 0.047, CENTRE); box(k, -3.05, 3.05, -6.7, 6.7, 0.052, '#c4ccd2', 0.05); for (const z of [-2, 2]) rect(k, -3, 3, z - 0.025, z + 0.025, 0.054, '#c4ccd2'); rect(k, -0.025, 0.025, 2.03, 6.65, 0.054, '#c4ccd2'); rect(k, -0.025, 0.025, -6.65, -2.03, 0.054, '#c4ccd2'); } yield null;
}
/** Hoop on a truss with two bent arms and a heavy foot. */
function hoop(k, S, [e, n, d, c]) {
  k.frame(e, Y, n, YAW + (d > 0 ? 0 : Math.PI)); k.box('conc', -0.8, 0, -0.7, 1.5, 0.26, 1.4, '#8f8b84');
  for (const z of [-0.45, 0.45]) { k.tube('metal', [[-0.5, 0.2, z], [-0.35, 2.4, z], [0.35, 3.2, z * 0.85], [2.3, 3.45, z * 0.5]], 0.055, c, 6); k.tube('metal', [[0.35, 0.2, z], [0.28, 2.1, z], [0.8, 2.75, z * 0.85], [2.3, 3.05, z * 0.5]], 0.045, c, 6); for (let i = 0; i < 6; i++) k.tube('metal', i % 2 ? [[-0.47 + i * 0.02, 0.4 + i * 0.33, z], [0.34, 0.75 + i * 0.3, z]] : [[0.34, 0.45 + i * 0.3, z], [-0.46 + i * 0.02, 0.75 + i * 0.33, z]], 0.022, c, 4); } for (let i = 0; i < 4; i++) k.tube('metal', [[-0.45 + i * 0.03, 0.6 + i * 0.5, -0.45], [-0.45 + i * 0.03, 0.6 + i * 0.5, 0.45]], 0.022, c, 4);
  k.m = k.m.clone().multiply(new THREE.Matrix4().makeTranslation(2.42, 0, 0)).multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2)); k.box('glass', -0.9, 2.9, -0.02, 1.8, 1.05, 0.03, '#aab6ba'); S.add(k.m, -0.9, 2.9, 0.016, 1.8, 1.05, { art: 'campusboard', clear: true, unlit: true }); for (const y of [2.88, 3.93]) k.box('metal', -0.92, y, -0.03, 1.84, 0.04, 0.05, c); const r = new THREE.TorusGeometry(0.225, 0.012, 5, 16); r.rotateX(Math.PI / 2); r.translate(0, 3.05, 0.39); k.add('metal', r, '#c4532f');
  for (let i = 0; i < 10; i++) { const a = i * 0.628; k.tube('paint', [[Math.cos(a) * 0.22, 3.04, 0.39 + Math.sin(a) * 0.22], [Math.cos(a + 0.3) * 0.13, 2.65, 0.39 + Math.sin(a + 0.3) * 0.13]], 0.005, '#e8e6df', 3); }
}
/** Red stage: two steps, the upper one drawn in, a rough edge of brick. */
function stage(k) {
  const c = STAR.reduce((a, p) => [a[0] + p[0] / STAR.length, a[1] + p[1] / STAR.length], [0, 0]), at = (f) => STAR.map((p) => [c[0] + (p[0] - c[0]) * f, c[1] + (p[1] - c[1]) * f]); for (const [f, h, col] of [[1, 0.17, '#a4483c'], [0.86, 0.34, '#b0503f']]) { const g = new THREE.ExtrudeGeometry(new THREE.Shape(at(f).map(([e, n]) => new THREE.Vector2(e, n))), { depth: h + 0.4, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, Y - 0.4, 0); k.frame(); k.add('conc', g, col); } sheet(k, 'cobble', at(0.83), 0.352, '#c06a58');
}
export function* courts({ kg, kb, S, P }) {
  yield* paint(kg); for (const h of HOOPS) hoop(kb, S, h); { const [e, n, T] = COURTMAST; kb.frame(e, Y, n, 0.9); kb.tube('metal', [[0, -0.3, 0], [0, T, 0]], 0.07, '#9aa0a1', 8, 0.045); kb.box('metal', -0.75, T, -0.04, 1.5, 0.06, 0.08, '#8d9294'); for (const x of [-0.75, 0.35]) { kb.box('metal', x, T - 0.16, -0.14, 0.4, 0.14, 0.28, '#5b6164'); kb.box('glass', x + 0.04, T - 0.175, -0.1, 0.32, 0.015, 0.2, '#e6ebe8'); } } yield null; stage(kb); yield null;
  // low red kerb between courts and earth, clumps behind it
  const side = [[26.9, -290.4], [29.3, -295.7], [36.1, -323.2], [34.3, -329.2]]; for (let i = 1; i < side.length; i++) { const [a, b] = [side[i - 1], side[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); kb.frame(a[0], Y, a[1], Math.atan2(b[1] - a[1], b[0] - a[0])); kb.box('plaster', 0, -0.4, -0.13, L, 0.72, 0.26, '#8c3f38'); kb.box('plaster', 0, 0.32, -0.16, L, 0.05, 0.32, '#9c4a41'); for (let x = 0.7; x < L; x += rr(0.9, 1.7)) { const u = x / L; if (rnd() < 0.75) P.shrub(a[0] + (b[0] - a[0]) * u - 0.9, a[1] + (b[1] - a[1]) * u, rr(0.35, 0.75), ['broad', 'fine', 'vine'][Math.floor(rnd() * 3)], 14); } } yield null;
  litter(kg, [[31, -300], [33, -312], [36, -321], [46, -326], [38, -338], [52, -331]], 60, 3.4, () => 0.075);
}
