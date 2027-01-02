// The long low roof of palm leaves: a sagging shell, and on it courses of plaited mats, leaflet over leaflet, with loose tips and a hanging, uneven edge. In the photograph the roof is smooth and pale, in flat courses with a fine broken pattern: plaited leaf, not loose straw.
// After one photograph (field.js). The lines of the ridge and the eaves are read from it, the back of the roof is GUESSED.
import { recipe } from '../ready.js';
import * as THREE from 'three';
import { noise } from '../../textures.js';
import { stream } from '../../people/mesh.js';
import { place } from '../../reveal.js';
import { LEAN } from '../../lean.js';
import { ground } from './field.js';
import { Sheet, THROUGH, add, unit, lerp, ss, clamp } from './soft.js';

const V = (u, d, h) => new THREE.Vector3(u, h, -d);
// eaves and ridge as [u, d, height above the photographer's ground]: read from the picture at the distances of field.js
const FL = [-1.72, 17.3, 1.17], FR = [4.42, 17.05, 1.04], BL = [-3.95, 22.1, 1.68], BR = [4.7, 24.1, 1.15], RL = [-1.1, 20.3, 2.98], RR = [4.86, 20.1, 2.79];
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
/** The four faces: [eave left, eave right, top right, top left] as one looks at them from outside. */
const FACES = [[FL, FR, RR, RL], [BL, FL, RL, RL], [BR, BL, RL, RR], [FR, BR, RR, RR]];
/** A point of a face: s along the eave, t from the eave (0) to the ridge (1). It sags between the rafters, bulges where the leaf lies thick, and is round at the ridge. */
function point(F, s, t, i) {
  const a = mix(F[0], F[1], s), b = mix(F[3], F[2], s), q = Math.max(0, t), [u, d, h] = mix(a, b, t), w = i * 17 + s * 7;
  const sag = -0.13 * Math.sin(Math.PI * s) * q - 0.05 * Math.sin(Math.PI * Math.min(1, q)) * (0.6 + Math.sin(s * 9 + i)), lump = 0.1 * (noise(w, t * 3.1 + i * 5, 256) - 0.5) + 0.05 * (noise(w * 3.3 + 40, t * 9, 256) - 0.5), edge = t < 0.25 ? 0.07 * (noise(w * 2.1 + 80, 3, 256) - 0.5) * (1 - t * 4) : 0;
  return V(u, d, h + (sag + lump + edge) * (i === 1 || i === 3 ? 0.6 : 1) - 0.16 * ss(q, 0.86, 1.02) ** 2);
}
const frameAt = (F, s, t, i) => { const e = 0.02, p = point(F, s, t, i), x = point(F, Math.min(1, s + e), t, i).sub(point(F, Math.max(0, s - e), t, i)).normalize(), y = point(F, s, Math.min(1, t + e), i).sub(point(F, s, Math.max(-0.1, t - e), i)).normalize(), n = x.clone().cross(y).normalize(); return { p, x: y.clone().cross(n).normalize(), y, n }; };

/** Plaited leaf: half fronds of the coconut palm, their leaflets plaited over and under each other into mats, laid in courses from the eaves up. Each course lies on the one below, is a little askew, and ends in loose tips.
 *  f(s, t) -> { p, n } a surface (s along, t up, both 0 to 1), W, H: its size in metres. tone(x, y): how light. row: what one sees of a course, wide: breadth of a mat, strip: of a leaflet. */
export function plait(S, f, W, H, r, { row = 0.15, wide = 0.86, strip = 0.031, tone = () => 1, top = 1, tips = [0.008, 0.045], base = [0.262, 0.214, 0.15] } = {}) {
  if (LEAN.on) strip *= 2; // phones: half as many leaves, twice as broad
  const rows = Math.ceil(H * top / row), on = (x, y, z) => { const { p, n } = f(clamp(x / W, 0, 1), y / H); return [p.x + n.x * z, p.y + n.y * z, p.z + n.z * z]; };
  for (let b = 0; b < rows; b++) { const y0 = b * row, off = (b % 2 ? 0.5 : 0) * wide + r.range(-0.12, 0.12); for (let a = -1; a * wide + off < W; a++) {
    const x0 = a * wide + off, slip = r.range(-0.022, 0.018) - (r() < 0.05 ? 0.05 : 0), skew = r.near(0, 0.016), mat = r.range(0.86, 1.1) * (r() < 0.07 ? 1.16 : r() < 0.09 ? 0.78 : 1), n = Math.round(wide * 1.1 / strip), high = row + 0.055, lift = 0.012 + 0.012 * r();
    for (const g of [-1, 1]) for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * strip * 1.02 + r.near(0, 0.003); if (x < -0.05 || x > W + 0.05 || r() < 0.025) continue; const lean = g * r.range(0.62, 0.74), tip = r.range(...tips) * (r() < 0.05 ? 2.1 : 1), Q = [], V = [], K = [], T = tone(x, y0) * mat * r.range(0.84, 1.13);
      for (const [k, y] of [high, high * 0.6, high * 0.24, -tip].entries()) { const X = x + lean * (y - high * 0.3), over = ((i + k + (g > 0 ? 0 : 1)) % 2 ? 0.0075 : -0.002) + lift + 0.03 * (1 - y / high) - (k === 3 ? 0.25 * tip : 0), Y = y0 + y + slip + skew * (x - x0), q = on(X, Y, over), z = on(X + 0.03, Y, over); Q.push(q); K.push(k === 3 ? strip * 0.1 : strip * 0.47); V.push(unit([z[0] - q[0] + 1e-6, z[1] - q[1], z[2] - q[2]])); }
      S.blade(Q, K, V, (t) => { const w = T * lerp(0.62, 1.06, ss(t, 0.05, 0.5)); return [base[0] * w, base[1] * w * lerp(1, 0.985, t), base[2] * w * lerp(1, 0.95, t)]; }, 0.35); }
  } }
}
/** Loose ends that hang from an edge: E(s) -> { p, n } along it, L metres long. */
export function fringe(S, E, L, r, { each = 0.017, long = [0.05, 0.19], tone = () => 1, base = [0.235, 0.19, 0.13] } = {}) {
  const fat = LEAN.on ? 1.9 : 1; each *= LEAN.on ? 2.2 : 1;
  for (let i = 0, n = Math.round(L / each); i < n; i++) { const s = (i + r()) / n, { p, n: m } = E(s), h = r.range(...long) * (0.45 + 1.1 * noise(s * L * 1.7 + 50, 7, 256)) * (r() < 0.03 ? 1.9 : 1), o = r.range(-0.05, 0.035), a = [p.x + m.x * o, p.y - 0.01 + 0.05 * r(), p.z + m.z * o], w = r.near(0, 0.35), side = unit([m.z, 0, -m.x]), b = [a[0] + side[0] * w * h * 0.4 + m.x * 0.02, a[1] - h * 0.55, a[2] + side[2] * w * h * 0.4 + m.z * 0.02], c = [a[0] + side[0] * w * h, a[1] - h, a[2] + side[2] * w * h], v = tone(s) * r.range(0.6, 1.15); S.blade([a, b, c], [0.0032 * fat, 0.0036 * fat, 0.0008], [side], (t) => base.map((q) => q * v * lerp(0.75, 1.1, t)), 0.3); }
}
export const leafStuff = recipe('thatch', () => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, side: THREE.DoubleSide, envMapIntensity: 0.75 }); m.name = 'then-thatch'; m.userData = { key: 'then-thatch', patch(sh) { sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_begin>', THROUGH([0.35, 0.28, 0.16])); } }; return m; });

export function* thatchSteps(root) {
  const r = stream(77), S = new Sheet();
  // the shell under the leaves: what one sees between them, and from below
  { const pos = [], idx = [], col = []; FACES.forEach((F, i) => { const A = i === 0 || i === 2 ? 26 : 14, T = 12, k0 = pos.length / 3; for (let a = 0; a <= A; a++) for (let b = 0; b <= T; b++) { const p = point(F, a / A, b / T, i); pos.push(p.x, p.y - 0.05, p.z); const v = 0.8 + 0.3 * noise(a, b, 256); col.push(0.12 * v, 0.09 * v, 0.058 * v); if (a < A && b < T) { const k = k0 + a * (T + 1) + b; idx.push(k, k + T + 1, k + 1, k + 1, k + T + 1, k + T + 2); } } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = place(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide })), 'buildings'); m.name = 'then-thatch-shell'; root.add(m); yield null; }
  for (const [i, F] of FACES.entries()) {
    const W = Math.hypot(F[1][0] - F[0][0], F[1][1] - F[0][1]), H = Math.hypot(...[0, 1, 2].map((k) => (F[3][k] + F[2][k] - F[0][k] - F[1][k]) / 2)), far = i > 1; let N = 0;
    // a grid of the curved surface, read between its corners: working it out for every leaflet would take too long
    const A = 70, B = 30, G = []; for (let a = 0; a <= A; a++) for (let b = 0; b <= B; b++) { const q = frameAt(F, a / A, -0.06 + 1.08 * b / B, i); G.push([q.p.x, q.p.y, q.p.z, q.n.x, q.n.y, q.n.z]); if (++N % 700 === 0) yield null; }
    const f = (s, t) => { const x = clamp(s, 0, 1) * A, y = clamp((t + 0.06) / 1.08, 0, 1) * B, a = Math.min(A - 1, Math.floor(x)), b = Math.min(B - 1, Math.floor(y)), u = x - a, v = y - b, q = [0, 1, 2, 3, 4, 5].map((k) => lerp(lerp(G[a * (B + 1) + b][k], G[a * (B + 1) + b + 1][k], v), lerp(G[(a + 1) * (B + 1) + b][k], G[(a + 1) * (B + 1) + b + 1][k], v), u)); return { p: { x: q[0], y: q[1] + (t < -0.06 ? (t + 0.06) * H * 0.6 : 0), z: q[2] }, n: { x: q[3], y: q[4], z: q[5] } }; };
    // old grey leaf low down and where water stands, newer pale mats where it was mended
    const tone = (x, y) => { const p = noise(x * 0.55 + i * 30, y * 0.6 + 60, 256), q = noise(x * 1.9 + 11, y * 2.6 + i * 9, 256); return (0.7 + 0.3 * ss(y / H, 0, 0.55)) * (0.84 + 0.3 * p + 0.16 * q) * (noise(x * 0.8 + 90, y * 1.1 + i, 256) > 0.74 ? 1.14 : 1); };
    plait(S, f, W, H, r, { tone, row: far ? 0.3 : 0.15, strip: far ? 0.07 : 0.031, wide: far ? 1.3 : 0.86, top: 1.0 }); yield null;
    fringe(S, (s) => f(s, -0.01), W, r, { each: far ? 0.03 : 0.0042, long: i === 1 ? [0.03, 0.16] : [0.015, 0.1], tone: () => 0.78 }); yield null;
  }
  // the ridge: leaves bent over it from both sides, a roll of leaf on top, tied down with cord; at the right end the wind has pulled some loose
  { const n = 420, top = (s) => frameAt(FACES[0], s, 0.985, 0), P = []; for (let a = 0; a < n; a++) { const s = (a + r()) / n, q = top(s), l = r.range(0.16, 0.34), w = r.near(0, 0.5), x = [q.x.x, q.x.y, q.x.z], o = [q.p.x, q.p.y + 0.055, q.p.z], v = r.range(0.72, 1.12); S.blade([add(add(o, [0, -0.42 * l, l]), x, w * l), add(o, [0, 0.01, 0.06]), add(o, [0, 0, -0.08]), add(add(o, [0, -0.5 * l, -l]), x, -w * l)], [0.004, 0.017, 0.017, 0.006], [x], () => [0.27 * v, 0.22 * v, 0.152 * v], 0.3); }
    for (let i = 0; i <= 40; i++) { const q = top(i / 40); P.push([q.p.x, q.p.y + 0.075 + r.range(-0.008, 0.01), q.p.z - 0.01]); } S.stem(P, P.map(() => 0.05 * r.range(0.85, 1.15)), 8, (t, a) => { const v = 0.75 + 0.35 * Math.abs(Math.sin(t * 160 + a * 9)); return [0.24 * v, 0.19 * v, 0.13 * v]; }); for (let i = 1; i < 14; i++) { const q = top(i / 14), o = [q.p.x, q.p.y + 0.075, q.p.z - 0.01], L = []; for (let k = 0; k <= 8; k++) { const w = k / 8 * 6.283; L.push(add(o, [0.008 * Math.sin(w * 2), 0.06 * Math.cos(w), 0.06 * Math.sin(w)])); } S.stem(L, L.map(() => 0.006), 4, () => [0.16, 0.12, 0.07]); }
    for (let i = 0; i < 46; i++) { const q = frameAt(FACES[i % 3 ? 0 : 3], i % 3 ? r.range(0.9, 1) : r(), r.range(0.55, 1), i % 3 ? 0 : 3), o = [q.p.x, q.p.y + 0.03, q.p.z], d = unit([r.range(0.1, 1), r.range(0.1, 0.8), r.range(-0.5, 0.6)]), l = r.range(0.14, 0.42); S.blade([o, add(o, d, l * 0.6), add(add(o, d, l), [0, -0.3 * l, 0])], [0.012, 0.01, 0.001], [unit([d[2], 0, -d[0]])], () => [0.27, 0.215, 0.145], 0.3); } }
  const m = place(new THREE.Mesh(S.done(), leafStuff()), 'buildings'); m.name = 'then-thatch'; root.add(m); yield null;
}

/** A dressed stone of laterite: pitted, with worn and broken edges. */
export function block(w, h, t, r, rough = 0.016) { const g = new THREE.BoxGeometry(w, h, t, 7, 4, 5), p = g.attributes.position, o = r() * 90; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), e = [Math.abs(x) / w, Math.abs(y) / h, Math.abs(z) / t].filter((v) => v > 0.49).length, n = noise(x * 13 + o, y * 13 + z * 11, 256) - 0.5, k = 1 - (e > 1 ? 0.045 + 0.09 * Math.max(0, n) : 0); p.setXYZ(i, x * k + n * rough, y * (e > 1 ? 1 - 0.07 - 0.1 * Math.max(0, n) : 1) + (noise(x * 17 + 5, z * 17 + o, 256) - 0.5) * rough, z * k + (noise(y * 15 + o, x * 15, 256) - 0.5) * rough); } g.computeVertexNormals(); return g; }
/** What stands under it: a whitewashed end wall, posts, and the dark room with its things. k: the kit of houses.js, in the frame of the picture. */
export function under(k) {
  const r = stream(12), G = (u, d) => ground(u, d), post = (u, d, top, w = 0.05, c = '#8c7156') => { k.frame(u, G(u, d), d); k.tube('pole', [[0, -0.2, 0], [r.range(-0.03, 0.03), top * 0.5, 0], [r.range(-0.02, 0.02), top, 0]], w, c, 7, w * 0.85); };
  // the floor, a hand's breadth above the square, with a worn edge of laterite before it
  k.frame(); for (let u = -1.95; u < 4.1; u += 0.48) { const w = Math.min(0.46, 4.12 - u), h = 0.13 + r.range(-0.02, 0.03); k.frame(u, G(u, 18.2), 18.2, r.range(-0.03, 0.03)); k.add('conc', block(w + 0.012, 0.12 + h, 0.36, r, 0.022), r.pick(['#a08268', '#917259', '#ac8e74', '#87694f']), new THREE.Matrix4().makeTranslation(w / 2, h / 2 - 0.05, -0.14)); }
  k.frame(-1.95, G(1, 20), 18.6); k.box('conc', 0, -0.1, -3.9, 6.1, 0.2, 3.9, '#5f4d3c');
  // walls: the end at the left is lime-washed and catches the sun; the back wall lies in the dark
  k.frame(-2.1, G(-1.4, 18.3), 18.35, Math.atan2(3.9, -1.5)); k.box('plaster', 0, -0.1, -0.09, 4.1, 1.3, 0.18, '#cabfa7'); k.frame(-2.12, G(-1.4, 18.3), 18.35); k.box('plaster', 0, -0.1, -0.18, 0.5, 1.2, 0.2, '#cfc4ac');
  k.frame(-1.4, 0, 22.4); k.box('dark', 0, 0, 0, 5.9, 1.55, 0.12, '#2a211a'); k.frame(4.28, 0, 18.4, Math.PI / 2); k.box('dark', 0, 0, 0, 4.1, 1.42, 0.12, '#1c1510'); k.frame(-1.3, 1.1, 22.3); k.box('dark', 0, 0.42, 0, 5.6, 0.04, 3.5, '#17110c');
  for (const [u, top] of [[-1.08, 1.13], [0.32, 1.1], [1.72, 1.06], [2.95, 1.05], [4.05, 1.03]]) post(u, 18.12, top); k.frame(-1.5, 1.16, 18.08); k.tube('wood', [[0, 0, 0], [2.8, -0.03, 0.05], [5.7, -0.05, 0.12]], 0.05, '#4a3828', 6);
  // two low heaps of dressed laterite, as they stand beside the first opening
  for (const [u, d, n] of [[-1.62, 17.72, 3], [-1.24, 17.8, 2], [-0.62, 17.72, 3]]) for (let i = 0; i < n; i++) { k.frame(u + r.range(-0.03, 0.03), G(u, d) + i * 0.17, d, r.range(-0.22, 0.22)); k.add('conc', block(0.38, 0.155, 0.24, r), r.pick(['#8a6550', '#775643', '#916d55', '#6b4d3c']), new THREE.Matrix4().makeTranslation(0.19, 0.078, 0)); }
  // inside: shelves, a bench, pots, baskets, a cloth hung up to dry, a mat of leaf let down against the sun
  for (const [u, d, w, h] of [[0.0, 20.6, 1.5, 0.45], [1.9, 20.9, 1.7, 0.5], [2.9, 19.4, 1, 0.42]]) { k.frame(u, G(u, d) + 0.13, d); k.box('wood', 0, h, -0.4, w, 0.04, 0.42, '#6d5238'); for (const x of [0.05, w - 0.1]) k.box('wood', x, 0, -0.3, 0.05, h, 0.05, '#4d3a28'); }
  for (let i = 0; i < 17; i++) { const u = r.range(-0.3, 3.9), d = r.range(18.7, 19.6), s = r.range(0.09, 0.19), pot = r() < 0.55, g = new THREE.LatheGeometry((pot ? [[0.35, 0], [0.8, 0.3], [1, 0.75], [0.8, 1.2], [0.45, 1.42], [0.6, 1.6]] : [[0.6, 0], [0.85, 0.4], [1, 0.95], [0.94, 0.95], [0.75, 0.4], [0, 0.12]]).map(([x, y]) => new THREE.Vector2(x * s, y * s)), 22); k.frame(u, G(u, d) + 0.13, d); k.add('paint', g, pot ? r.pick(['#5f3a2b', '#6d4733', '#3a2c25', '#9a8b75']) : r.pick(['#8a6b44', '#a3845a', '#6f5436'])); }
  // a counter of boards with flat baskets on it, sacks, mats rolled up and one hung aslant against the sun: the slanting pale thing and small pale pots are seen, the rest is added by us
  { k.frame(0.15, G(0.15, 18.75) + 0.13, 18.75); k.box('wood', 0, 0, -0.42, 1.75, 0.5, 0.04, '#57412d'); k.box('wood', -0.05, 0.5, -0.46, 1.86, 0.045, 0.5, '#7b5f41'); for (const x of [0, 0.85, 1.7]) k.box('wood', x, 0, 0, 0.055, 0.5, 0.05, '#4a3725');
    for (const [x, s, c] of [[0.25, 0.17, '#a98a58'], [0.68, 0.19, '#94764a'], [1.12, 0.16, '#b2935f'], [1.5, 0.15, '#8c6e46']]) { const g = new THREE.LatheGeometry([[0, 0.02], [0.7, 0], [1, 0.32], [0.95, 0.34], [0.66, 0.1], [0, 0.1]].map(([a, b]) => new THREE.Vector2(a * s, b * s)), 16); k.frame(0.15 + x, G(0.15, 18.75) + 0.13 + 0.545, 18.95); k.add('paint', g, c); const heap = new THREE.SphereGeometry(s * 0.72, 12, 6, 0, 6.29, 0, 1.4); heap.scale(1, 0.5, 1); k.frame(0.15 + x, G(0.15, 18.75) + 0.13 + 0.56, 18.95); k.add('soil', heap, r.pick(['#b8a27a', '#8c4f33', '#6d5a3c', '#c7b48c'])); }
    for (const [u, d, h, c] of [[2.45, 19.3, 0.56, '#9a8460'], [2.86, 19.42, 0.5, '#8d7753'], [2.62, 19.75, 0.6, '#a08a66'], [3.75, 18.9, 0.46, '#93805d']]) { const g = new THREE.LatheGeometry([[0.02, 0], [0.19, 0.01], [0.225, h * 0.3], [0.21, h * 0.7], [0.13, h * 0.9], [0.07, h * 0.97], [0.12, h * 1.08]].map(([a, b]) => new THREE.Vector2(a, b)), 14), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), q = 1 + 0.07 * Math.sin(a * 3 + u * 9) + 0.03 * Math.sin(a * 7 + p.getY(i) * 30); p.setX(i, p.getX(i) * q); p.setZ(i, p.getZ(i) * q * 0.86); } g.computeVertexNormals(); k.frame(u, G(u, d) + 0.13, d); k.add('paint', g, c); }
    for (let i = 0; i < 5; i++) { k.frame(3.3 + i * 0.13, G(3.4, 20) + 0.13, 20.1, 0.1); k.tube('wood', [[0, 0, 0], [0.05 + i * 0.02, 1.05, -0.16]], 0.055, r.pick(['#a78e62', '#94794f']), 9); }
    k.frame(0.62, G(0.6, 18.4) + 0.84, 18.42, 0); k.box('wood', 0, 0, 0, 1.24, 0.24, 0.012, '#a8946f', [0.55, 0, -0.085]); /* the pale mat, hung aslant */ for (const x of [0.05, 1.1]) k.tube('wood', [[x, 0.2, 0.05], [x + 0.01, 0.36, 0.1]], 0.005, '#4a3a28', 4); }
  const cloth = (u, d, y, w, h, c) => { k.frame(u, G(u, d) + y, d); const g = new THREE.PlaneGeometry(w, h, 10, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + w / 2, p.getY(i) - h / 2, 0.03 * Math.sin(p.getX(i) * 26) * (0.6 - p.getY(i) / h)); g.computeVertexNormals(); const b = g.clone(); b.setIndex([...g.index.array].map((_, i, A) => A[i - i % 3 + [0, 2, 1][i % 3]])); b.computeVertexNormals(); k.add('paint', g, c); k.add('paint', b, c); };
  cloth(1.16, 18.02, 0.86, 0.17, 0.6, '#b3a893'); cloth(1.5, 18.3, 0.95, 0.3, 0.42, '#3a2c26'); cloth(3.42, 18.05, 0.8, 0.24, 0.5, '#c4b79d'); cloth(2.32, 18.25, 0.92, 0.36, 0.5, '#5b3a2c');
}
