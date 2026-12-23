// The yard before the main blocks: blocks with red crosses, ball courts, clipped hedges and flowers, gate, signs, the edge of the Peace Park. Where each measurement comes from: aloysius.xavier.main.data.js.
import * as THREE from 'three';
import { prism, bush } from '../route/shape.js';
import { ART } from '../route/art.js';
import { text } from '../buildings.js';
import { rr, rnd } from '../textures.js';
import { world } from './aloysius.area.js';
import { campusHeight } from './aloysius.data.js';
import { YARDLEVEL as Y, GARDEN as G, COURTS as C, PARK, TREELINE, STAIR } from './aloysius.xavier.main.data.js';
import { plan, side, redpot } from './aloysius.xavier.tools.js';

const RED = '#b0523f', KERB = '#b4513c', BRICKRED = '#8c3f38', IRON = '#d9dcda';
Object.assign(ART, {
  xvways(x, W, h) { x.fillStyle = '#2462b4'; x.fillRect(0, 0, W, h); ['PG OFFICE', 'PG LIBRARY', 'M.S.W.', 'COMPUTER CENTRE', 'CANTEEN', 'CENTENARY GROUND', 'ARRUPE BLOCK'].forEach((q, i) => { x.font = `700 ${h * 0.105}px Poppins`; x.fillStyle = '#eef2f8'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(q, W * 0.16, h * (0.12 + i * 0.128)); }); },
  xvgate1(x, W, h) { text(x, 'ST ALOYSIUS COLLEGE', W / 2, h / 2, h * 0.86, '#5d666c', 'Poppins', 600); }, xvgate2(x, W, h) { text(x, 'MANGALORE', W / 2, h / 2, h * 0.86, '#5d666c', 'Poppins', 600); },
  xvboard(x, W, h) { x.strokeStyle = '#e8eaea'; x.lineWidth = h * 0.05; x.strokeRect(h * 0.03, h * 0.03, W - h * 0.06, h * 0.94); x.lineWidth = h * 0.04; x.strokeRect(W * 0.34, h * 0.42, W * 0.32, h * 0.4); },
});
const strip = (k, mat, s0, s1, t0, t1, up, c) => prism(k, mat, [[s0, -t0], [s1, -t0], [s1, -t1], [s0, -t1]], up - 0.02, up, c);
const line = (k, a, b, w, c, up = 0.034) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), g = new THREE.PlaneGeometry(L, w); g.rotateX(-Math.PI / 2); g.rotateY(Math.atan2(b[1] - a[1], b[0] - a[0])); g.translate((a[0] + b[0]) / 2, up, -(a[1] + b[1]) / 2); k.add('paint', g, c); };
const box4 = (k, s0, s1, t0, t1, c, up) => { for (const [a, b] of [[[s0, t0], [s1, t0]], [[s0, t1], [s1, t1]], [[s0, t0], [s0, t1]], [[s1, t0], [s1, t1]]]) line(k, a, b, 0.06, c, up); };

function* paving(k) {
  plan(k, Y); prism(k, 'cobble', [[163, 13], [262, 13], ...PARK.wall.slice(0, 3).map(([s, t]) => [s, -t]), [253.3, 31.8], [163, 31.8]].map(([s, z]) => [s, z === 13 ? 1 : z]), 0, 0.02, '#efe3cf'); prism(k, 'cobble', [[262, 1], [292, 1], [292, 16.8], [262, 16.8]], 0, 0.02, '#efe3cf'); yield null;
  prism(k, 'tar' in k.mats ? 'tar' : 'conc', C.tar.map(([s, t]) => [s, -t]), 0, 0.015, '#8b8681'); yield null;
  // red crosses with a dark stone in the middle
  for (let i = -4; i < 12; i++) for (let j = 0; j < 3; j++) { const s = 189.4 + i * 6.17, t = -17.9 - j * 3.75 - (i % 2 ? 0 : 1.1); if (s > 258 || t < -30.5 || (t > -18.6 && (s < 186 || (s > 194 && s < 235.6)))) continue; for (const [w, d] of [[1.55, 0.32], [1.2, 0.75], [0.75, 1.15], [0.32, 1.5]]) k.box('cobble', s - w / 2, 0.018, -t - d / 2, w, 0.008 + 0.002 * w, d, '#c1604f'); k.box('conc', s - 0.17, 0.03, -t - 0.12, 0.34, 0.012, 0.24, '#5c5a57'); }
  yield null;
  for (const q of [C.a, C.b]) { const [s0, s1] = q.s, [t1, t0] = q.t, m = (s0 + s1) / 2, w = '#e6e2da', y = '#d6b24a'; box4(k, s0, s1, t0, t1, w); for (const s of [m, m - 3, m + 3]) line(k, [s, t0], [s, t1], 0.06, w); box4(k, s0 - 0.5, s1 + 0.5, t0 - 0.7, t1 + 0.7, y); line(k, [m + 4.5, t0], [m + 4.5, t1], 0.06, y); line(k, [m - 4.5, t0], [m - 4.5, t1], 0.06, y); }
  // keys of the basketball courts in faded blue, arcs
  for (const [s, o] of [[164.4, 1], [190.6, -1], [196.2, 1], [237.4, -1]]) { const t = s < 180 ? -37.4 : -42.6; strip(k, 'paint', Math.min(s, s + o * 5.8), Math.max(s, s + o * 5.8), t + 2.45, t - 2.45, 0.022, '#6f93b8'); const g = new THREE.CircleGeometry(1.8, 24); g.rotateX(-Math.PI / 2); g.translate(s + o * 5.8, 0.024, -t); k.add('paint', g, '#8aa7c2'); const r = new THREE.RingGeometry(6.7, 6.76, 40, 1, o > 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI); r.rotateX(-Math.PI / 2); r.translate(s + o * 1.5, 0.028, -t); k.add('paint', r, '#dfe3e4'); }
  yield null;
}
function* courts(k, S) {
  // net between two posts, hoops on trusses, four-armed lamps
  plan(k, Y); { const s = C.b.net, a = C.b.t[0] + 0.7, b = C.b.t[1] - 0.3; for (const t of [a, b]) k.tube('paint', [[s, 0, -t], [s, 2.35, -t]], 0.05, '#d9d2c2', 8); for (let i = 0; i <= 56; i++) { const z = -a + (a - b) * i / 56, d = 0.12 * Math.sin(Math.PI * i / 56); k.box('dark', s - 0.004, 1.3 - d, z, 0.008, 0.95, 0.008, '#5a574f'); } for (let j = 0; j <= 7; j++) for (let i = 0; i < 8; i++) { const u = (q) => -0.12 * Math.sin(Math.PI * q / 8); k.tube('dark', [[s, 1.3 + j * 0.135 + u(i), -a + (a - b) * i / 8], [s, 1.3 + j * 0.135 + u(i + 1), -a + (a - b) * (i + 1) / 8]], j % 7 ? 0.005 : 0.028, j % 7 ? '#5a574f' : '#a98f63', 4); } }
  yield null;
  for (const [s, t, o, c, d] of C.hoops) {
    plan(k, Y); k.box('conc', s - 0.7, 0, -t - 0.7, 1.4, 0.22, 1.4, '#8f8b84'); const p = (u, y, z) => [s + o * u, y, -t + z]; for (const z of [-0.45, 0.45]) { k.tube('metal', [p(-0.5, 0.2, z), p(-0.35, 2.5, z), p(0.6, 3.25, z * 0.8), p(2.6, 3.3, z * 0.45)], 0.05, c, 6); k.tube('metal', [p(0.4, 0.2, z), p(0.3, 2.2, z), p(1, 2.75, z * 0.8), p(2.6, 2.95, z * 0.45)], 0.04, c, 6); for (let i = 0; i < 5; i++) { k.tube('metal', [p(-0.48 + i * 0.03, 0.4 + i * 0.45, z), p(0.38, 0.75 + i * 0.4, z)], 0.024, c, 4); } }
    for (let i = 0; i < 5; i++) k.tube('metal', [p(0.6 + i * 0.4, 3.25, 0.34 - i * 0.03), p(0.8 + i * 0.4, 2.75 + i * 0.05, 0.34 - i * 0.03)], 0.02, d, 4); const a = world(s + o * 2.75, t + o * 0.9), b = world(s + o * 2.75, t - o * 0.9); void a; void b; side(k, [s + o * 2.75, t + o * -0.9], [s + o * 2.75, t + o * 0.9], Y); S.add(k.m, 0, 2.9, 0.02, 1.8, 1.05, { art: 'xvboard', clear: true, unlit: true }); k.box('glass', 0, 2.9, -0.02, 1.8, 1.05, 0.02, '#aab6ba'); const r = new THREE.TorusGeometry(0.225, 0.012, 6, 18); r.rotateX(Math.PI / 2); r.translate(0.9, 3.05, 0.4); k.add('metal', r, '#c4532f');
  }
  yield null; plan(k, Y); for (const [s, t] of C.lamps) { k.box('conc', s - 0.25, 0, -t - 0.25, 0.5, 0.45, 0.5, '#d5d2ca'); k.tube('metal', [[s, 0.4, -t], [s, 7.6, -t]], 0.06, '#b9bcbb', 8); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.5, x = Math.cos(a), z = Math.sin(a); k.tube('metal', [[s, 7.2, -t], [s + x * 1.3, 8, -t + z * 1.3]], 0.03, '#b9bcbb', 5); k.box('acp', s + x * 1.4 - 0.2, 7.95, -t + z * 1.4 - 0.2, 0.4, 0.2, 0.4, '#8d9294'); } }
  // red wall behind the courts, chain-link fence
  const w = [[163.4, -41], [187, -51], [217, -53], [247.6, -56.5]]; for (let i = 1; i < w.length; i++) { const L = side(k, w[i], w[i - 1], Y); k.box('plaster', 0, 0, -0.35, L, 0.5, 0.35, BRICKRED); k.box('plaster', 0, 0.5, -0.42, L, 0.08, 0.45, '#9c4a41'); for (let x = 0; x < L; x += 3) k.box('metal', x, 0.5, -0.24, 0.05, 2.2, 0.05, '#8c918f'); for (const y of [1.2, 1.9, 2.65]) k.box('metal', 0, y, -0.23, L, 0.02, 0.02, '#8c918f'); } yield null;
}
function* garden(kg, k, S, P) {
  plan(k, Y); const kerb = (P0) => { for (let i = 1; i < P0.length; i++) { const [a, b] = [P0[i - 1], P0[i]], L = side(k, a, b, Y); k.box('plaster', -0.08, 0, -0.16, L + 0.16, 0.16, 0.16, KERB); } plan(k, Y); };
  const clip = (s, t, r, h, y0, N = 30) => { const [e, n] = world(s, t); bush(P, e, Y + y0, n, r, { h, N, size: 0.2, tone: 1.12 }); };
  const n0 = Y + 0.05; const flowers = (s, t, r, y0, n, c) => { for (let i = 0; i < n; i++) { const a = rr(0, 6.28), q = rr(-0.1, 1), g = new THREE.OctahedronGeometry(rr(0.045, 0.08), 0); g.translate(s + Math.cos(a) * r * Math.sqrt(1 - q * q * 0.8), y0 + r * q * 0.9, -t + Math.sin(a) * r * Math.sqrt(1 - q * q * 0.8)); k.add('paint', g, c); } };
  // earth of the bed along the end wing up to the chapel's tar: the ground of the land dips here by metres (hole marked by the project owner, 2026-12-23). What grows there is ESTIMATED
  k.box('soil', 151.6, -4.2, 12.4, 12.6, 4.2, 4.75, '#7c6549'); kerb([[151.7, -17.1], [158.4, -17.25], [160, -17.35]]); for (let i = 0; i < 9; i++) clip(152.4 + i * 0.9, -16.3 + 0.3 * Math.sin(i * 2), 0.34, 0.5, 0.05, 16); yield null;
  for (const [s0, s1] of [G.north, G.south]) {
    const o = G.outer, i = G.inner; kerb([[s0, o], [s1, o]]); kerb([[s0, i], [s1, i]]); kerb(s0 < 190 ? [[s1, o], [s1, o + 1.4]] : [[s0, o + 1.4], [s0, o]]); plan(k, Y); k.box('soil', s0, 0.02, -o - 1.45, s1 - s0, 0.1, 1.3, '#7c6549'); k.box('soil', s0, 0.02, 2.6, s1 - s0, 0.1, -i - 2.8, '#7c6549');
    // clipped hedge: a dark core under leaves, a ball every two metres
    yield* hedge(k, P, s0 + 0.2, s1 - 0.2, () => o + 0.35, 0.95, 0.85); for (let s = s0 + 1, j = 0; s < s1 - 0.4; s += 1.55, j++) { ball(k, P, s, 1.06, -o - 0.82, 0.3); if (j % 9 === 0) yield null; }
    for (let s = s0 + 0.8, j = 0; s < s1 - 0.4; s += 1.55, j++) for (const t of [i + 1, i + 2.5, i + 4]) { if (s1 > 224 && s > 222 && t > i + 2) continue; const h = rr(1.7, 2.7), kind = ['broad', 'fine', 'vine'][(j + (t > i + 2 ? 1 : 0)) % 3], [e, n] = world(s, t + rr(-0.3, 0.3)); bush(P, e, Y + 0.1, n, rr(1, 1.35), { h, kind, N: 46, size: 0.52, tone: 1.15 }); const c = s1 > 224 && s > 203 && s < 217 ? (j % 2 ? '#c93f8d' : '#d8589b') : j % 4 === 3 ? '#c73a3a' : '#e3cf3a'; flowers(s, t, 1.2, h * 0.45, 13, c); if (t < i + 2) bush(P, ...world(s + 0.4, i + 0.35), n0, 0.55, { h: 0.7, kind: 'broad', N: 12, size: 0.5, tone: 1.25 }); if (j % 5 === 0) yield null; }
  }
  // hedge of the Administrative Block south of the porch, down to the south blocks
  for (const [a, b, d] of [[244.2, 254, 1.3], [255.4, 286, 1]]) { const t = a < 250 ? -11 : -9.4; kerb([[a, t], [b, t + (a < 250 ? 0.4 : 2.6)]]); plan(k, Y); k.box('soil', a, 0.01, 2.6, b - a, 0.08, -t - 3.4, '#7c6549'); yield* hedge(k, P, a + 0.2, b - 0.2, (s) => t + (s - a) / (b - a) * (a < 250 ? 0.4 : 2.6) + 0.35, 0.9 * d, 1); yield null; }
  // pots
  for (const [s, t] of G.pots) { redpot(k, P, s, 0.02, -t, 1.05, 'broad', { N: 44, h: 1.5, c: RED, size: 0.42 }); k.tube('bark', [[s, 0.5, -t], [s + 0.05, 1.3, -t]], 0.045, '#7a6853', 5); } for (const [i, s] of G.topiary.entries()) { redpot(k, P, s, 0.02, 13.45, 0.95, 'fine', { N: 6, h: 0.1, c: RED, size: 0.1 }); ball(k, P, s, 0.86, 13.45, 0.27); if (i === 1) ball(k, P, s, 1.24, 13.45, 0.2); } for (const [s, t] of [[236.6, -14.6], [237.4, -15.6], [242.1, -15.7], [243, -15.6], [243.7, -15.3]]) { redpot(k, P, s, 0.02, -t, 0.7, 'fine', { N: 6, h: 0.1, c: RED, size: 0.1 }); if (s > 243.5) clip(s, t, 0.3, 0.8, 0.45, 40); else { ball(k, P, s, 0.74, -t, 0.27); if (s < 242.5) ball(k, P, s, 1.08, -t, 0.17); } } yield null;
  pine(P, ...G.pine, 15.5);
}
/** Clipped ball and clipped hedge: a green body under a close coat of small leaves. */
function ball(k, P, x, y, z, r) { const g = new THREE.SphereGeometry(r * 0.88, 9, 7); g.translate(x, y, z); k.add('paint', g, '#4d6b2c'); const L = [], [e, n] = world(x, -z); for (let i = 0, N = Math.round(420 * r * r) + 12; i < N; i++) { const v = 1 - 2 * (i + 0.5) / N, a = i * 2.39996, q = Math.sqrt(1 - v * v), d = new THREE.Vector3(q * Math.cos(a), v, q * Math.sin(a)); L.push({ x: e + d.x * r, y: Y + y + v * r, z: -n + d.z * r, n: d, s: rr(0.2, 0.28), c: rr(0.95, 1.25) }); } P.cards('fine', L); }
function* hedge(k, P, s0, s1, t0, h, w) {
  const L = [], [dx, dn] = [world(0, -1)[0] - world(0, 0)[0], world(0, -1)[1] - world(0, 0)[1]], side = new THREE.Vector3(dx, 0.35, -dn).normalize(), back = new THREE.Vector3(-dx, 0.35, dn).normalize(), up = new THREE.Vector3(0, 1, 0);
  for (let s = s0; s < s1 - 0.01; s += 2) { const e = Math.min(s1, s + 2), t = t0((s + e) / 2); k.box('paint', s, 0.05, -t - w + 0.05, e - s, h - 0.1, w - 0.1, '#4d6b2c'); }
  for (let i = 0, N = Math.round((s1 - s0) * 62); i < N; i++) { const s = s0 + (s1 - s0) * rnd(), t = t0(s), q = rnd(), [dt, y, d] = q < 0.4 ? [0, rr(0.08, h), side] : q < 0.78 ? [w * rnd(), h, up] : [w, rr(0.08, h), back], [e, n] = world(s, t + dt); L.push({ x: e, y: Y + y + 0.02, z: -n, n: d, s: rr(0.42, 0.62), c: rr(0.95, 1.35) }); if (i % 700 === 699) yield null; } P.cards('fine', L); yield null;
}
/** Norfolk pine: tiers of level arms. */
function pine(P, s, t, H) {
  const [e, n] = world(s, t), L = [], k = P.wood; k.frame(); k.tube('bark', [[e, Y, -n], [e, Y + H, -n]], 0.17, '#a0917f', 8, 0.03);
  for (let y = 2.2, w = 0; y < H - 0.2; y += 0.66, w++) { const r = 3.3 * (1 - y / (H + 0.4)) ** 0.9 + 0.12; for (let j = 0; j < 6; j++) { const a = w * 0.55 + j * Math.PI / 3 + rr(-0.12, 0.12), q = r * rr(0.85, 1.06), m = (u) => [e + Math.cos(a) * q * u, Y + y - 0.18 * Math.sin(u * 3) + 0.3 * u ** 3, -n + Math.sin(a) * q * u]; k.tube('bark', [m(0), m(0.5), m(1)], 0.028, '#7d6d5e', 4, 0.012); const N = Math.ceil(q * 6); for (let i = 1; i <= N; i++) { const b = m(0.12 + 0.88 * i / N); L.push({ x: b[0], y: b[1] + 0.05, z: b[2], n: new THREE.Vector3(Math.cos(a) * 0.3, 1, Math.sin(a) * 0.3).normalize(), s: 0.62, c: rr(0.55, 0.8) }); } } } P.cards('fine', L);
}
function* gate(k, S) {
  // two half suns of white rods over a low pale wall, with the college's name
  const [s0, s1] = G.gate.s, L = side(k, [s0, G.gate.t], [s1, G.gate.t], Y), m = L * 0.24; k.box('plaster', m, 0, -0.2, L - m, 0.5, 0.2, '#b9c9cd'); const w = (L - m) / 2; for (const x of [0, m - 0.06, L - 0.06]) k.box('metal', x, 0, -0.13, 0.07, 1.85, 0.07, IRON); k.box('metal', 0, 1.8, -0.12, L, 0.05, 0.05, IRON); k.box('metal', m, 0.52, -0.12, L - m, 0.05, 0.05, IRON); k.box('metal', 0, 0.12, -0.12, m, 0.05, 0.05, IRON);
  for (const i of [0, 1]) { const c = m + w * (i + 0.5), r = w / 2 - 0.03; for (const q of [r, r * 0.3]) k.tube('metal', Array.from({ length: 21 }, (_, j) => { const a = Math.PI * j / 20; return [c + Math.cos(a) * q, 1.83 + Math.sin(a) * q * 0.9, -0.1]; }), 0.024, IRON, 5); for (let j = 1; j < 14; j++) { const a = Math.PI * j / 14; k.tube('metal', [[c + Math.cos(a) * r * 0.3, 1.83 + Math.sin(a) * r * 0.27, -0.1], [c + Math.cos(a) * r, 1.83 + Math.sin(a) * r * 0.9, -0.1]], 0.012, IRON, 4); } for (let j = -4; j < 12; j++) { const a = c - w / 2 + j * w / 10, d = 1.28, p = Math.max(a, m + w * i), q = Math.min(a + d * 0.8, m + w * (i + 1)); if (q > p) k.tube('metal', [[p, 0.55 + (p - a) / 0.8, -0.1], [q, 0.55 + (q - a) / 0.8, -0.1]], 0.011, IRON, 4); } }
  for (let j = 0; j < 12; j++) k.tube('metal', [[m * j / 12, 0.15, -0.1], [Math.min(m, m * j / 12 + 0.5), Math.min(1.8, 0.15 + (Math.min(m, m * j / 12 + 0.5) - m * j / 12) * 1.8), -0.1]], 0.011, IRON, 4); S.add(k.m, m + 0.15, 1.5, -0.06, L - m - 0.3, 0.26, { art: 'xvgate1', clear: true, unlit: true }); S.add(k.m, m + 0.75, 1.13, -0.06, L - m - 1.5, 0.26, { art: 'xvgate2', clear: true, unlit: true }); k.tube('metal', [[m + w + 0.05, 0, -0.35], [m + w + 0.05, 4.7, -0.35]], 0.035, '#e4e6e5', 7);
  // sign with the ways, by the porch; street lamp on an old pole
  plan(k, Y); k.box('conc', 244.4, 0, 13.4, 1, 0.1, 0.7, '#a34c42'); side(k, [244, -13.7], [246, -13.7], Y); k.box('dark', 0.82, 0, -0.1, 0.18, 1.1, 0.16, '#26272a'); S.add(k.m, 0.4, 0.92, 0.08, 1.2, 0.72, { art: 'xvways', unlit: true }); k.box('acp', 0.38, 0.9, -0.02, 1.24, 0.76, 0.08, '#a9423c');
  plan(k, Y); k.tube('metal', [[256.4, 0, 9.5], [256.45, 7.4, 9.5]], 0.075, '#6d5f55', 8); k.box('metal', 256.1, 7.1, 8.7, 0.08, 0.08, 1.7, '#5d544d'); k.tube('metal', [[256.4, 5.6, 9.5], [256.6, 6.3, 11], [256.7, 6.5, 12.2]], 0.035, '#8c8a86', 6); k.box('acp', 256.55, 6.45, 12, 0.3, 0.12, 0.7, '#c3c5c2'); yield null;
}
function* park(kg, k, P) {
  // Peace Park: red wall and steps to the yard, sand and stone behind it, round and square beds with benches of brick, big trees
  const pos = [], uv = [], id = [], O = PARK.wall, edge = (t) => { for (let i = 1; i < O.length; i++) if (t >= O[i][1]) { const [a, b] = [O[i - 1], O[i]]; return a[0] + (b[0] - a[0]) * (t - a[1]) / (b[1] - a[1]); } return O[O.length - 1][0]; }, W = 26, D = 27;
  for (let j = 0; j <= D; j++) for (let i = 0; i <= W; i++) { const t = -17.5 - j * 1.5, s = edge(t) + 0.3 + i * 1.5 * Math.max(0.4, 1 - j * 0.02), [e, n] = world(s, t); pos.push(e, campusHeight(e, n) + 0.03, -n); uv.push(s, t); if (i < W && j < D) { const a = j * (W + 1) + i, b = a + W + 1; id.push(a, a + 1, b, b, a + 1, b + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals(); if (g.attributes.normal.getY(0) < 0) { g.setIndex(id.map((v, i) => id[i % 3 === 0 ? i : i % 3 === 1 ? i + 1 : i - 1])); g.computeVertexNormals(); } kg.frame(); kg.add('conc', g, '#a3917a'); yield null;
  for (let i = 1; i < O.length; i++) { const L = side(k, O[i], O[i - 1], Y); k.box('plaster', 0, 0, -0.4, L, PARK.up + 0.06, 0.4, BRICKRED); k.box('plaster', 0, PARK.up + 0.06, -0.46, L, 0.07, 0.5, '#a5493c'); } plan(k, Y); k.box('plaster', 260.4, 0, 17, 26, 0.55, 0.35, BRICKRED);
  for (const [s, t, w] of PARK.steps) { const i = t > -39 ? 2 : 3, a = O[i], b = O[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / d * w / 2, (b[1] - a[1]) / d * w / 2]; side(k, [s + u[0], t + u[1]], [s - u[0], t - u[1]], Y); for (let j = 0; j < 3; j++) k.box('plaster', 0, 0, -0.3, w, 0.17 * (3 - j), 0.35 + j * 0.34, j % 2 ? '#9b443b' : '#a74e42'); for (const x of [-1.3, w]) k.box('plaster', x, 0.3, -1.05, 1.3, 0.62, 0.9, '#94403a'); }
  yield null; const bed = (e, n, r, c = '#b8693f') => { const h = campusHeight(e, n), o = new THREE.CylinderGeometry(r, r, 0.6, 26, 1, true); k.frame(); o.translate(e, h + 0.25, -n); k.add('plaster', o, c); const q = new THREE.RingGeometry(r - 0.28, r + 0.05, 26); q.rotateX(-Math.PI / 2); q.translate(e, h + 0.552, -n); k.add('plaster', q, '#c27a4c'); const m = new THREE.CircleGeometry(r - 0.2, 22); m.rotateX(-Math.PI / 2); m.translate(e, h + 0.47, -n); k.add('soil', m, '#7c6549'); for (let j = 0; j < 8; j++) { const a = j * 0.8 + rnd(); bush(P, e + Math.cos(a) * (r - 0.55), h + 0.5, n + Math.sin(a) * (r - 0.55), 0.42, { h: rr(0.4, 1), kind: ['broad', 'fine'][j % 2], N: 14, size: 0.42 }); } };
  for (const [s, t, kind, z, r] of PARK.beds) { const [e, n] = world(s, t); bed(e, n, r); P.grow(kind, e, n, z); yield null; }
  // the old leaning tree with bare arms over the lawn
  { const [e, n] = world(...PARK.old), h = campusHeight(e, n); bed(e, n, 2.7); const a = Math.PI * 0.19, U = [Math.cos(a), Math.sin(a)]; void U; void h; P.tree(e, n, { r: 0.75, fork: 5.2, leaf: 'fine', size: 1.15, density: 2.4, twigs: 12, tone: 0.85, bark: '#8d7c6c', branch: 0.34, lean: [0.6, 0.4], crown: [[1.5, 16.5, 1, 4.6, 3.6], [-5.2, 11.5, -2.6, 3.8, 2.2], [6.4, 13, 3.6, 4, 2.6], [-2.4, 14.5, -1.6, 3.4, 2.4], [8.6, 6.6, 5, 2.8, 0.9], [3, 12, -3, 3, 2]] }); yield null; }
  for (const [i, [e, n, kind, z]] of PARK.trees.entries()) { if (i % 3 === 0) bed(e, n, 1.7); P.grow(kind, e, n, z, i < 3); yield null; }
  for (const [s, t] of [[262, -20.2], [259.6, -28.6], [256.2, -36.8], [253.8, -41.2]]) { const [e, n] = world(s, t); bush(P, e, Y + 0.6, n, 1.1, { h: 2.6, kind: 'broad', N: 34, size: 0.55 }); }
}
export function* yard({ kg, kb, S, P }) {
  yield* paving(kg); yield* courts(kb, S); yield* garden(kg, kb, S, P); yield* gate(kb, S); yield* park(kg, kb, P);
  for (const [s, t, kind, z] of TREELINE) { const [e, n] = world(s, t); if (kind === 'palm') P.palm(e, n, z, [0.3, 0.4]); else P.grow(kind, e, n, z, false); yield null; } for (let i = 0; i < 40; i++) { const s = rr(166, 246), t = -(43 + (s - 166) * 0.17 + rr(1, 7) + (s > 187 ? 0 : (s - 166) * 0.25)); P.shrub(...world(s, t), rr(0.6, 1.4), ['broad', 'fine', 'vine'][i % 3], 16); if (i % 8 === 0) yield null; } void STAIR;
}
