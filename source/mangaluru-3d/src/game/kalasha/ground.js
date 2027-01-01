// The old circle and the old road round it, as it lay before the flyover. A drawing only; nothing here moves.
// REMEMBERED after two films and the newspaper pictures of 2016 (docs/KALASHA.md). Read from them: garden with hedges, three paths, the yellow and black edge with its rail, the lamp mast, boards, the small kerbed islands, the low divider in the north.
// IMAGINED, because no picture shows it well enough: height of the ground (today's is taken), width of the earth beside NH 66, the plants one by one, the marks on the road.
import * as THREE from 'three';
import { Kit } from '../../kit.js';
import { plantKit } from '../../plantkit.js';
import { rr, rnd, pick, setSeed, getSeed, noise } from '../../textures.js';
import { groundHeight } from '../../terrain.js';
import { MID, GARDEN, RING, REACH, BRIDGE, POT, MAST, HERE, PATHS, at, away, place } from './site.js';
import { pot } from './pot.js';

const TAU = Math.PI * 2, mix = THREE.MathUtils.lerp, ss = THREE.MathUtils.smoothstep;
/** Height of the remembered ground: today's, a little above it, so that it covers what lies there; the garden is filled up and rises to the Kalasha. */
export const height = (e, n) => { const d = away(e, n), g = groundHeight(e, n) + 0.05; return d < GARDEN ? g + 0.16 + 0.3 * (1 - ss(Math.hypot(e - POT[0], n - POT[1]), 3, 17)) : g; };
const polar = (a, r) => [MID[0] + Math.sin(a) * r, MID[1] + Math.cos(a) * r];
/** Directions of the five roads from the middle, and half their width where they leave the ring. */
const ROADS = [[345.5, 11.8], [73, 9.5], [152.5, 11.8], [233, 6.5], [278, 9]].map(([d, w]) => [d * Math.PI / 180, w]);
const mouth = (w, r) => w + Math.max(0, 44.5 - r) ** 2 * 0.16;
/** Is there asphalt at least `more` metres round this point of the junction? */
export const paved = (e, n, more = 0) => { const r = away(e, n), a = Math.atan2(e - MID[0], n - MID[1]); return r > GARDEN + more && (r < RING - 1.2 - more || ROADS.some(([b, w]) => Math.cos(a - b) > 0 && Math.abs(Math.sin(a - b)) * r + more < mouth(w, r))); };
/** A sheet of ground in rows of points, [e, n] each; tone(e, n) gives its colour, skin(e, n) where its picture lies. */
function sheet(k, mat, rows, tone, lift = 0, skin = (e, n) => [e, n]) {
  const pos = [], uv = [], col = [], id = [], c = new THREE.Color(), w = rows[0].length; for (const R of rows) for (const [e, n] of R) { pos.push(e, height(e, n) + lift, -n); uv.push(...skin(e, n)); c.set(tone(e, n)); col.push(c.r, c.g, c.b); }
  for (let j = 1; j < rows.length; j++) for (let i = 1; i < w; i++) { const a = (j - 1) * w + i - 1, b = a + 1, d = a + w, f = d + 1; id.push(a, b, f, a, f, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(id); g.computeVertexNormals(); if (g.attributes.normal.getY(0) < 0) { const X = g.index.array; for (let q = 0; q < X.length; q += 3) { const t = X[q]; X[q] = X[q + 1]; X[q + 1] = t; } g.computeVertexNormals(); } k.add(mat, g);
}
const shade = (hex, e, n, by = 0.2, f = 0.13) => new THREE.Color(hex).multiplyScalar(1 - by / 2 + by * noise(e * f + 50, n * f + 90, 256));
const TAR = (e, n) => shade('#a9a49b', e, n, 0.3), /* the shared earth is red laterite; the film shows grey brown dust */ DUST = new THREE.Color().setRGB(0.72, 1.35, 1.9), EARTH = (e, n) => shade(DUST, e, n, 0.35, 0.3), /* dry and short, more brown than the shared grass */ HAY = new THREE.Color().setRGB(1.12, 1.0, 0.85), LAWN = (e, n) => shade(HAY, e, n, 0.3, 0.21);

/** The ring road, the mouths of the five roads and the earth between them. */
function ringRoad(k) { const N = 180, circle = (R) => R.map((r) => Array.from({ length: N + 1 }, (_, i) => polar(i / N * TAU, typeof r === 'number' ? r : r(i % N)))), rim = (i) => RING - 1.2 + 2.2 * noise(i * 0.16, 2.4, N * 0.16);
  sheet(k, 'soil', circle([GARDEN + 11, 36.5, 38, 39.5, 41, 42.5, REACH + 0.3]), EARTH, -0.01); sheet(k, 'tar', circle([GARDEN - 0.4, 25, 27, 29, 31, 33, 35, 37, rim]), TAR, 0.02);
  for (const [a, w] of ROADS) { const u = [Math.sin(a), Math.cos(a)], rows = []; for (let r = 35; r < REACH + 2.6; r += 0.9) { const W = mouth(w, r); rows.push(Array.from({ length: 17 }, (_, i) => i / 8 - 1).map((q) => [MID[0] + u[0] * r + u[1] * q * W, MID[1] + u[1] * r - u[0] * q * W])); } sheet(k, 'tar', rows, TAR, 0.045); } }
/** NH 66 north and south of the circle, where the ramps stand today: earth on both sides; in the north a low divider, as the second film shows it. */
function highway(k) { for (const [a, b] of [[BRIDGE.from - 6, HERE - 38], [HERE + 38, BRIDGE.to + 6]]) { const out = (s) => Math.abs(s - HERE) > REACH - 1, S = Array.from({ length: Math.round((b - a) / 5) + 1 }, (_, i, L) => a + (b - a) * i / Math.round((b - a) / 5)); sheet(k, 'soil', S.filter(out).map((s) => [-15.2, -11, -7, 0, 7, 11, 15.2].map((r) => place(s, r))), EARTH, 0.01); sheet(k, 'tar', S.map((s) => [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1].map((q) => place(s, q * (7.4 + 0.7 * noise(s * 0.13, q * 3 + 5, 64))))), TAR, 0.065);
  if (a < HERE) for (let s = b - 14; s > a + 4; s -= 2) { const [e, n] = place(s, 0), [x, y] = place(s + 1, 0); k.frame(e, groundHeight(e, n), n, Math.atan2(y - n, x - e)); k.box('conc', -0.98, -0.1, -0.22, 1.96, 0.42, 0.44, pick(['#b9b4a6', '#a8a396', '#c4bfb0'])); } k.frame();
  if (a > HERE) for (let s = a + 3; s < b - 4; s += 9) sheet(k, 'paint', [s, s + 3].map((v) => [place(v, -0.06), place(v, 0.06)]), () => '#c9c6ba', 0.062); } }
/** Kerb of round stones that lie end to end. */
function stones(k, P, r = 0.24) { for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 0.95)), turn = Math.atan2(b[1] - a[1], b[0] - a[0]); for (let j = 0; j < n; j++) { const t = (j + 0.5) / n, e = mix(a[0], b[0], t), v = mix(a[1], b[1], t), g = new THREE.CapsuleGeometry(r, L / n - 2 * r + 0.06, 3, 9).rotateZ(Math.PI / 2); k.frame(e, groundHeight(e, v) + 0.17, v, turn); k.add('conc', g, pick(['#a89a80', '#9c8e76', '#b5a78c', '#8f836d'])); } } k.frame(); }
const loop = (r, n) => Array.from({ length: n }, (_, i) => polar(i / n * TAU, r));
/** Edge of the garden: blocks with a round back, yellow and black in turn and worn, and on posts behind them a thin rail. */
function edge(k) {
  const n = 122, R = GARDEN + 0.05, S = new THREE.Shape([[-0.34, -0.1], [-0.33, 0.28], [-0.2, 0.47], [0, 0.53], [0.18, 0.47], [0.28, 0.3], [0.28, -0.1]].map(([x, y]) => new THREE.Vector2(x, y))); for (let i = 0; i < n; i++) { const a = i / n * TAU, [e, v] = polar(a, R), w = R * TAU / n - 0.03, g = new THREE.ExtrudeGeometry(S, { depth: w, bevelEnabled: false }).translate(0, 0, -w / 2); k.frame(e, groundHeight(e, v), v, Math.atan2(Math.cos(a), Math.sin(a)) + Math.PI); k.add('conc', g, i % 2 ? pick(['#3a3935', '#45433d', '#33322f']) : pick(['#d9ab3c', '#cfa03a', '#c79c45'])); }
  const m = 32, P = Array.from({ length: m + 1 }, (_, i) => { const [e, v] = polar(i / m * TAU, GARDEN - 0.42); return [e, groundHeight(e, v), v]; }); k.frame(); for (let i = 0; i < m; i++) { const [e, h, v] = P[i], q = P[i + 1]; k.tube('metal', [[e, h, -v], [e, h + 0.98, -v]], 0.045, '#c9a23e', 6); for (const y of [0.66, 0.92]) k.tube('metal', [[e, h + y, -v], [q[0], q[1] + y, -q[2]]], 0.018, '#3b3a37', 4); }
}
/** A low hedge along a line: clipped, with flowers here and there. */
function* hedge(P, L, { w = 0.36, gap = 0.4 } = {}) { let n = 0; for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], q = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(q / gap)); for (let j = 0; j < m; j++) { const t = (j + 0.5) / m, e = mix(a[0], b[0], t) + rr(-0.06, 0.06), v = mix(a[1], b[1], t) + rr(-0.06, 0.06); P.shrub(e, v, w * rr(0.9, 1.1), rnd() < 0.05 ? 'flower' : 'fine', 14, rr(1.15, 1.4)); if (++n % 40 === 0) yield null; } } }

/** The garden: lawn in three parts, three paths to the paved ring round the Kalasha, hedges on both sides of them and round the edge. */
function* garden(k, P) {
  sheet(k, 'verge', [0.02, 2, 5, 8, 11, 14, 17, 20, 22, GARDEN].map((r) => Array.from({ length: 97 }, (_, i) => polar(i / 96 * TAU, r))), LAWN, 0, (e, n) => [e * 0.27 + n * 0.13 + 1.3 * noise(e * 0.11 + 9, n * 0.11 + 70, 256), n * 0.27 - e * 0.13 + 1.3 * noise(e * 0.11 + 60, n * 0.11 + 20, 256)] /* wide and bent, so that no pattern shows from above */); edge(k); yield null;
  const way = ([u, v], off, a = 5, b = 21.6) => Array.from({ length: 8 }, (_, i) => { const t = mix(a, b, i / 7); return at(u * t - v * off, v * t + u * off); }), ring = (r0, r1) => [r0, (r0 + r1) / 2, r1].map((r) => Array.from({ length: 49 }, (_, i) => at(Math.sin(i / 48 * TAU) * r, Math.cos(i / 48 * TAU) * r)));
  for (const A of PATHS) { const R = [-0.9, 0, 0.9].map((o) => way(A, o, 4.6)); sheet(k, 'flag', R[0].map((_, i) => R.map((L) => L[i])), () => '#b0a695', 0.03); for (const o of [-1.35, 1.35]) yield* hedge(P, way(A, o, 5.8)); }
  sheet(k, 'flag', ring(2.9, 5.3), () => '#b0a695', 0.035);
  const round = (r, n, gap) => { const L = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, x = Math.sin(a), y = Math.cos(a); if (!gap || !PATHS.some(([u, v]) => x * u + y * v > gap)) L.push(at(x * r, y * r)); } return L; };
  for (const q of round(5.75, 60, 0.968)) P.shrub(...q, rr(0.4, 0.5), 'fine', 16, rr(1.3, 1.6)); for (const q of round(2.95, 34)) P.shrub(...q, rr(0.36, 0.46), 'fine', 16, rr(1.3, 1.6)); for (const q of round(1.5, 9)) P.shrub(...q, rr(0.45, 0.7), pick(['broad', 'flower']), 20, rr(0.8, 1)); yield null;
  yield* hedge(P, [...loop(GARDEN - 1.15, 60), polar(0, GARDEN - 1.15)], { w: 0.4 });
  // boards on the lawns: green and dark ones on two posts, dark slabs. What is written on them cannot be read in the films: they stay empty
  for (const [x, y, w, top, c] of [[-16.6, -6.2, 1.7, 2.9, '#2c5a44'], [-18.4, -5.2, 0.9, 1.5, '#2f3330'], [-17.6, -7.6, 0.8, 1.4, '#2f3330'], [17, -5.4, 1.5, 2.1, '#2f3330'], [15.4, -6.6, 1, 1.5, '#2f3330'], [4.4, 15.4, 1.5, 1.8, '#2f3330'], [0.8, 17.2, 1.6, 1.8, '#2f3330']]) { const [e, n] = at(x, y); k.frame(e, height(e, n), n, 0.49 + rr(-0.12, 0.12)); for (const q of [-w / 2 + 0.08, w / 2 - 0.08]) k.tube('metal', [[q, -0.2, 0], [q, top, 0]], 0.035, '#3d3b38', 6); k.box('paint', -w / 2, top - 0.85, -0.03, w, 0.85, 0.06, c); }
  for (const [x, y] of [[-18.6, -2.6], [18.2, -3]]) { const [e, n] = at(x, y); k.frame(e, height(e, n), n, 0.49); k.add('paint', new THREE.ExtrudeGeometry(new THREE.Shape([[-0.5, 0], [0.5, 0], [0.75, 1.5], [-0.65, 1.7]].map(([a, b]) => new THREE.Vector2(a, b))), { depth: 0.3, bevelEnabled: false }), '#34332f'); } k.frame(); yield null;
}
/** Mast with a crown of lamps; its height is read against the Kalasha: about 26 m. */
function mast(k) { const [e, n] = MAST; k.frame(e, height(e, n), n); k.tube('metal', [[0, -0.3, 0], [0, 25.6, 0]], 0.24, '#a7abab', 12, 0.1); k.box('conc', -0.6, -0.2, -0.6, 1.2, 0.55, 1.2, '#b0aca2'); k.add('metal', new THREE.TorusGeometry(0.95, 0.05, 6, 24).rotateX(Math.PI / 2).translate(0, 25.3, 0), '#8f9494'); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, s = Math.sin(a), c = Math.cos(a); k.tube('metal', [[s * 0.1, 25.5, c * 0.1], [s * 0.95, 25.3, c * 0.95]], 0.03, '#8f9494', 5); k.add('paint', new THREE.BoxGeometry(0.5, 0.42, 0.24).rotateX(-0.5).translate(0, 25.15, 1.15).rotateY(a), '#4b4f50'); } k.frame(); }
/** Small kerbed islands between the two directions at the mouths of the roads, and a heap of earth in a ring of stones in the south-west. */
function islets(k) { for (const [d, r, l, w] of [[344, 41.5, 6, 4.4], [278, 41.5, 5.6, 4], [73, 41.8, 5, 3.6]]) { const a = d * Math.PI / 180, [e, n] = polar(a, r), u = [Math.sin(a), Math.cos(a)], P = [[-l / 2, -w / 2], [-l / 2, w / 2], [l / 2, 0]].map(([x, y]) => [e + u[0] * x - u[1] * y, n + u[1] * x + u[0] * y]); stones(k, P, 0.16); } const [e, n] = polar(205 * Math.PI / 180, 39.5); stones(k, Array.from({ length: 9 }, (_, i) => [e + Math.sin(i / 9 * TAU) * 1.5, n + Math.cos(i / 9 * TAU) * 1.5]), 0.16); k.frame(e, groundHeight(e, n), n); k.add('soil', new THREE.SphereGeometry(1.35, 14, 6, 0, TAU, 0, Math.PI / 2).scale(1, 0.55, 1), '#b88f70'); k.frame(); }

/** In steps, for the background. Gives {root, dispose}. mats: materials of the town; gold: of the Kalasha. */
export function* groundSteps(mats, gold) {
  const was = getSeed(); setSeed(20120901); const root = new THREE.Group(); root.name = 'kalasha'; const k = new Kit({ ...mats, gold }), P = plantKit(root, mats, height, true);
  ringRoad(k); yield null; highway(k); yield null; yield* garden(k, P); islets(k); mast(k); k.frame(POT[0], height(...POT), POT[1], -2.653 /* one leg points away from the near path */); pot(k); k.frame(); yield null;
  yield* k.steps(root, 'street'); yield* P.flushSteps(); setSeed(was);
  root.traverse((m) => { const C = m.isInstancedMesh && m.userData.leaves && m.instanceColor; if (C) for (let i = 0; i < C.count; i++) C.setXYZ(i, C.getX(i) * 1.75, C.getY(i) * 1.45, C.getZ(i) * 0.7); }); // the hedges in the films are yellow-green
  return { root, dispose() { root.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); for (const m of [o.material].flat()) m.dispose(); } }); } };
}
