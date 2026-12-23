// Observatory on the roof of Xavier Block, outside: small tower, its terrace, the steel drum with the dome, the spiral stair in the open air. Numbers and what is seen or guessed: OBSERVATORY in aloysius.xavier.data.js.
import * as THREE from 'three';
import { ART } from '../route/art.js';
import { text } from '../buildings.js';
import { XAVIER as X, OBSERVATORY as O, J } from './aloysius.xavier.data.js';
import { level } from './aloysius.xavier.levels.js';
import { TOP5, PAINT } from './aloysius.xavier.back.data.js';
import { plan, rail, pane, named } from './aloysius.xavier.tools.js';

const BLACK = '#22232a', CREAM = PAINT.cream, COLUMN = '#cb7a52', STEEL = '#bcc1c1', SKIN = '#c6c8c2';
/** Only these letters can be read on the band; it is cut off on both sides in the picture. */
const BAND = 'AL-SOLARIU'; [...BAND].forEach((c, i) => { ART[`xavsolar${i}`] = (x, W, h) => text(x, c, W / 2, h / 2, h * 0.8, '#7fa8da', 'Arial, sans-serif', 700); });

/** Faces between two rows of points, turned away from the point `from`. */
function skin(k, mat, A, B, from, c) {
  const T = [], put = (a, b, d) => { const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(d, a)), m = new THREE.Vector3().addVectors(a, b).add(d).divideScalar(3).sub(from); const q = n.dot(m) > 0 ? [a, b, d] : [a, d, b]; for (const v of q) T.push(v.x, v.y, v.z); };
  for (let i = 1; i < A.length; i++) { put(A[i - 1], A[i], B[i]); put(A[i - 1], B[i], B[i - 1]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(T, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((T.length / 3) * 2), 2)); g.computeVertexNormals(); k.add(mat, g, c);
}
/** Drum and dome are thin shells, open to the inside: the inside is drawn in aloysius.xavier.f4.observatory.js. Lower ring fixed; skirt, dome, shutters turn together, so where the slit looks is one position out of many. */
function drum(k, S, x, y, z) {
  const R = O.radius, a = O.door.turn, half = O.door.width / 2 / R, D = O.door.height, r = R + 0.07, y1 = y + O.spring, shell = (r0, h, y0, t0, len, c, n = 32) => { const g = new THREE.CylinderGeometry(r0, r0, h, n, 1, true, t0, len); g.translate(x, y0 + h / 2, z); k.add('paint', g, c); }, at = (r0, q) => [x + r0 * Math.sin(q), z + r0 * Math.cos(q)];
  shell(R, D, y, a + half, Math.PI * 2 - 2 * half, STEEL); shell(r, O.spring - D, y + D, 0, Math.PI * 2, SKIN);
  { const u = new THREE.RingGeometry(R - 0.03, r, 32); u.rotateX(Math.PI / 2); u.translate(x, y + D, z); k.add('paint', u, '#77756d'); }
  for (const q of [a - half, a + half]) { const [e, n] = at(R + 0.005, q); k.box('dark', e, y, n, 0.025, D, 0.025, BLACK, [0, q, 0]); }
  for (let i = 1; i < 9; i++) { const q = a + half + (i * (Math.PI * 2 - 2 * half)) / 9, [e, n] = at(R + 0.003, q); k.box('metal', e, y, n, 0.03, D, 0.012, '#a5a398', [0, q, 0]); }
  // seam between the two rows of sheets of the lower ring, seen just above the rail
  { const P = []; for (let i = 0; i <= 28; i++) { const q = a + half + (i / 28) * (Math.PI * 2 - 2 * half), [e, n] = at(R, q); P.push([e, y + 1.2, n]); } k.tube('metal', P, 0.012, '#a5a398', 3); }
  // dome: half a ball in rows of sheets
  { const g = new THREE.SphereGeometry(r, 32, 10, 0, Math.PI * 2, 0, Math.PI / 2); g.translate(x, y1, z); k.add('paint', g, '#dad4c1'); }
  const row = (p) => { const P = []; for (let i = 0; i <= 28; i++) { const [e, n] = at((r + 0.004) * Math.cos(p), (i / 28) * Math.PI * 2); P.push([e, y1 + (r + 0.004) * Math.sin(p), n]); } return P; }; for (const p of [0.02, 0.27, 0.53, 0.82]) k.tube('metal', row(p), 0.011, '#a8a28e', 3);
  for (let i = 0; i < 18; i++) { const q = (i * Math.PI) / 9, P = []; for (let j = 0; j <= 5; j++) { const p = (j / 5) * 1.05, [e, n] = at((r + 0.004) * Math.cos(p), q); P.push([e, y1 + (r + 0.004) * Math.sin(p), n]); } k.tube('metal', P, 0.009, '#aaa490', 3); }
  // two curved shutters over the slit, closed; a ledge at their foot, a flared box at the back end
  const q = a + O.slit, U = [Math.sin(q), Math.cos(q)], V = [Math.cos(q), -Math.sin(q)], pt = (p, r0, s) => new THREE.Vector3(x + U[0] * r0 * Math.cos(p) + V[0] * s, y1 + r0 * Math.sin(p), z + U[1] * r0 * Math.cos(p) + V[1] * s), W = 0.72, c0 = '#c6c0ab';
  for (const s of [-1, 1]) { const m = [s * 0.012, s * W].sort((e, f) => e - f), N = 14, line = (r0, v) => Array.from({ length: N + 1 }, (_, i) => pt((i / N) * 1.78, r0 + (i > N - 3 ? (i - N + 3) * 0.13 : 0), v)), lo = (v) => Array.from({ length: N + 1 }, (_, i) => pt((i / N) * 1.78, r + 0.02, v)), mid = new THREE.Vector3(x, y1, z).add(new THREE.Vector3(V[0], 0, V[1]).multiplyScalar(s * W / 2));
    skin(k, 'paint', line(r + 0.24, m[0]), line(r + 0.24, m[1]), mid, c0); for (const v of m) skin(k, 'paint', line(r + 0.24, v), lo(v), mid, '#b5af9b'); const e = [pt(1.78, r + 0.63, m[0]), pt(1.78, r + 0.63, m[1])], f = [pt(1.78, r + 0.02, m[0]), pt(1.78, r + 0.02, m[1])]; skin(k, 'paint', e, f, mid, '#8d8878'); }
  { const [e, n] = at(r + 0.13, q); k.box('paint', e, y1 - 0.1, n, 2 * W + 0.1, 0.16, 0.34, '#a29d8c', [0, q, 0]); }
  // two rods on the top
  { const [e, n] = [x - U[0] * 0.25, z - U[1] * 0.25]; k.tube('metal', [[e, y1 + r, n], [e, y1 + r + 1.1, n]], 0.014, BLACK, 4); k.tube('metal', [[e + 0.12, y1 + r - 0.05, n], [e + 0.12, y1 + r + 0.8, n]], 0.022, BLACK, 4); const g = new THREE.SphereGeometry(0.07, 8, 6); g.scale(1, 1.4, 1); g.translate(e + 0.12, y1 + r + 0.84, n); k.add('metal', g, BLACK); }
  { const h = 0.42, w = 0.36; [...BAND].forEach((c, i) => { const b = a + (i - (BAND.length - 1) / 2) * 0.155, [e, n] = at(r + 0.015, b), m = k.m.clone().multiply(new THREE.Matrix4().makeRotationY(b).setPosition(e, y + (D + O.spring) / 2 - h / 2, n)); S.add(m, -w / 2, 0, 0, w, h, { art: `xavsolar${i}`, clear: true, unlit: true }); }); }
}

/** Spiral stair: going up it turns clockwise seen from above. Where it starts is not shown: it is drawn from the floor of f4, in an open well. */
function spiral(k, x, z, y0, y1) {
  const Q = O.stair, n = Math.round((y1 - y0) / Q.rise), rise = (y1 - y0) / n, step = (Math.PI * 2) / Q.turn, end = Math.PI * 0.93, phi = (i) => end - (n - 1 - i) * step, R = Q.radius, on = (r, q) => [x + r * Math.cos(q), z + r * Math.sin(q)];
  const col = (r, a, b, c) => { const g = new THREE.CylinderGeometry(r, r, b - a, 16, 1, true); g.translate(x, (a + b) / 2, z); k.add('plaster', g, c); };
  col(Q.column, y0, y1 - 0.12, COLUMN); { const g = new THREE.CylinderGeometry(Q.column / 2, Q.column, 0.12, 16, 1, true); g.translate(x, y1 - 0.06, z); k.add('plaster', g, '#a9532f'); } col(Q.column / 2, y1, y1 + 1, COLUMN); { const g = new THREE.SphereGeometry(Q.column / 2, 12, 4, 0, 6.2832, 0, 1.5708); g.translate(x, y1 + 1, z); k.add('plaster', g, COLUMN); }
  const hand = [], low = [];
  for (let i = 0; i < n; i++) k.tag('step', {}, () => {
    const p = phi(i), y = y0 + rise * (i + 1) - (i === n - 1 ? 0.012 : 0), a = on(Q.column - 0.02, p - step * 0.52), b = on(Q.column - 0.02, p + step * 0.52), c = on(R, p + step * 0.52), d = on(R, p - step * 0.52), top = [a, d, c, b].map(([e, m]) => [e, y, m]), foot = [a, d, c, b].map(([e, m]) => [e, y - 0.05, m]);
    const T = [], tri = (A, B, C) => T.push(...A, ...B, ...C), put = (c0) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(T.splice(0), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((g.attributes.position.count) * 2), 2)); g.computeVertexNormals(); k.add('paint', g, c0); };
    tri(top[0], top[2], top[1]); tri(top[0], top[3], top[2]); put('#7d463c'); tri(foot[0], foot[1], foot[2]); tri(foot[0], foot[2], foot[3]); put('#b9623f'); for (let j = 0; j < 4; j++) { const m = (j + 1) % 4; tri(foot[j], top[j], top[m]); tri(foot[j], top[m], foot[m]); } put(BLACK);
    if (i % 2 === 0 || i === n - 1) { const [e, m] = on(R - 0.03, p); k.tube('metal', [[e, y, m], [e, y + 0.98, m]], 0.016, BLACK, 5); }
    const [e, m] = on(R - 0.03, p); hand.push([e, y + 0.98, m]); low.push([e, y + 0.45, m]);
  });
  k.tag('rail', {}, () => { k.tube('metal', hand, 0.032, BLACK, 7); k.tube('metal', low, 0.01, BLACK, 4); });
}

export function* tower(k, S) {
  plan(k, J); const x = X.s[0] + O.at[0], z = -(X.t[0] + O.at[1]), y = O.floor - J, F4 = level('f4').y - level('f0').y, A = O.base / 2, B = O.terrace / 2, sx = X.s[0] + O.stair.at[0], sz = -(X.t[0] + O.stair.at[1]);
  // the tower is a closed box on four columns over the roof slab, with one window in its back and a small one to the north [film 2025, 34.5 s, 4.6 s]
  const slab = F4 + TOP5.slab, y0 = F4 + 4.6; k.box('plaster', x - A, y0, z - A, 2 * A, y - 0.4 - y0, 2 * A, PAINT.salmon); for (const e of [x - A + 0.1, x + A - 0.5]) for (const n of [z - A + 0.1, z + A - 0.5]) k.box('plaster', e, slab, n, 0.4, y0 - slab, 0.4, PAINT.salmon); for (const e of [x - A + 0.5, x - 0.15, x + A - 0.8]) k.box('plaster', e, y0 - 0.22, z - A, 0.3, 0.22, 2 * A, PAINT.salmon); k.box('conc', x - B, y - 0.4, z - B, 2 * B, 0.4, 2 * B, CREAM);
  { const keep = k.m; k.m = keep.clone().multiply(new THREE.Matrix4().makeRotationY(Math.PI).setPosition(x, 0, z - A)); pane(k, -0.45, F4 + 6.35, 1, 1, 0.01, { nx: 2, frame: '#c9c7c0', glass: '#2b3033' }); k.m = keep.clone().multiply(new THREE.Matrix4().makeRotationY(-Math.PI / 2).setPosition(x - A, 0, z)); pane(k, 0.6, F4 + 6.3, 0.5, 0.9, 0.01, { nx: 1, frame: '#c9c7c0', glass: '#2b3033' }); k.m = keep; }
  yield null;
  // parapet, cream outside, salmon inside, with a black rail; one opening at its end is seen, others may be hidden
  const t = 0.16, h = O.parapet, c = CREAM, g0 = sz - 1.1, g1 = sz + 0.2; k.box('plaster', x - B, y, z - B, 2 * B, h, t, c); k.box('plaster', x - B, y, z + B - t, 2 * B, h, t, c);
  k.box('plaster', x - B, y, z - B + t + 0.75, t, h, 2 * B - 2 * t - 0.75, c); k.box('plaster', x - B, y, z - B + t, t, 0.28, 0.75, c); k.box('plaster', x - B, y + 0.7, z - B + t, t, h - 0.7, 0.75, c);
  k.box('plaster', x + B - t, y, g1, t, h, z + B - t - g1, CREAM); if (g0 > z - B + t) k.box('plaster', x + B - t, y, z - B + t, t, h, g0 - z + B - t, CREAM);
  for (const [e, n, w0, d0] of [[x - B + t, z - B + t, 2 * B - 2 * t, 0.012], [x - B + t, z + B - t - 0.012, 2 * B - 2 * t, 0.012]]) k.box('plaster', e, y, n, w0, h, d0, '#ecc99c'); for (const e of [x - B + 0.5, x + B - 0.9]) k.box('dark', e, y + 0.02, z - B - 0.006, 0.36, 0.3, 0.012, '#8d6f4e');
  const r = B - t / 2, line = (P) => { for (let i = 1; i < P.length; i++) k.tube('metal', [P[i - 1], P[i]].map(([e, m]) => [e, y + h + 0.2, m]), 0.03, BLACK, 6); P.forEach(([e, m], i) => { const [e2, m2] = P[i + 1] || P[i], L = Math.hypot(e2 - e, m2 - m), N = Math.max(1, Math.round(L / 1.3)); for (let j = 0; j < N; j++) k.box('metal', e + ((e2 - e) * j) / N - 0.02, y + h, m + ((m2 - m) * j) / N - 0.02, 0.04, 0.2, 0.04, BLACK); }); };
  named(k, 'observatory', null, 'rail', () => line([[x + r, g1 + 0.05], [x + r, z + r], [x - r, z + r], [x - r, z - r], [x + r, z - r]]));
  yield null;
  named(k, 'observatory', null, 'drum', () => drum(k, S, x, y, z));
  yield null;
  // lamp post with two arms at the corner by the stair [film]
  named(k, 'observatory', null, 'lamp', () => { const e = x + B - 0.3, n = g1 + 0.3; k.tube('metal', [[e, y, n], [e, y + 2.85, n]], 0.035, BLACK, 6); for (const [d, u] of [[0.75, 0.3], [-0.3, 0.12]]) { k.tube('metal', [[e, y + 2.75, n], [e, y + 2.85 + u, n + d]], 0.022, BLACK, 5); k.box('metal', e - 0.09, y + 2.8 + u, n + d - (d > 0 ? 0 : 0.25), 0.18, 0.09, 0.42, '#d8d6cc'); } });
  // landing of open steel bars between the terrace and the column
  for (let e = x + B; e < sx; e += 0.075) k.box('metal', e, y - 0.05, g0, 0.012, 0.05, g1 - g0, '#4a4038'); for (let m = g0; m <= g1 + 0.01; m += 0.13) k.box('metal', x + B, y - 0.045, m, sx - x - B, 0.04, 0.012, '#4a4038');
  rail(k, [[x + B, y, g0], [sx - 0.02, y, g0]], { h: 1, bars: [1], r: 0.03, c: BLACK, gap: 0.6 }); rail(k, [[sx - 0.02, y, g0], [sx - 0.02, y, sz - 0.26]], { h: 1, bars: [1], r: 0.03, c: BLACK, gap: 0.6 });
  named(k, 'observatory', null, 'spiral', () => spiral(k, sx, sz, F4, y), { risers: Math.round((y - F4) / O.stair.rise), foot: 'estimated' });
}
