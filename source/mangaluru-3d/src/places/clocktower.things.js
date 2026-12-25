// Pieces for the clock tower road that no other place has: wires, sheets that sag between their posts, clothes on a rail, shutters with their box and rails,
// long-armed street lamps, drain gratings and plates. Only drawing; where they stand is said in clocktower.kerb.js and clocktower.fronts.js. Computers only, like the whole place.
import * as THREE from 'three';
import { rr, rnd, pick } from '../textures.js';
import { groundHeight, terrainHeight } from '../terrain.js';
import { kerb } from '../route/shape.js';
import { road } from '../route/roads.js';
import { on } from '../route/parts.js';
import { near } from './mgroad.kit.js';
import { stand } from './hampan.street.js';

export const g = (e, n) => groundHeight(e, n);
/** Balmatta Road from Hampankatta to the island as one line, though it is kept in four pieces: s = metres along the whole, r = metres to the right. */
const BITS = (() => { let s = 0; return ['ct-bal0', 'ct-bal', 'ct-bal2', 'ct-bal3'].map((id) => { const R = road(id), q = { R, id, a: s, b: s + R.length }; s = q.b; return q; }); })();
export const BAL = { id: 'bal', length: BITS[3].b, piece: (s) => BITS.find((q) => s < q.b) || BITS[3], at(s, r = 0) { const q = this.piece(Math.max(0, s)); return q.R.at(Math.max(0, Math.min(q.R.length, s - q.a)), r); }, near(e, n) { return BITS.map((q) => { const o = q.R.near(e, n); return { ...o, s: o.s + q.a }; }).sort((x, y) => x.d - y.d)[0]; },
  /** f(road, its id, from, to) for every piece between a and b. */ each(a, b, f) { for (const q of BITS) { const x = Math.max(0, a - q.a), y = Math.min(q.R.length, b - q.a); if (y - x > 0.5) f(q.R, q.id, x, y, q.a); } } };
const way = (id) => (id === 'bal' ? BAL : road(id));
/** Point beside a road: s metres along it, r metres to the right of its line. face = compass direction that looks across to the middle of the road. */
export const beside = (id, s, r) => { const R = way(id), p = R.at(s, r), q = R.at(s, 0); return { e: p[0], n: p[1], face: Math.atan2(q[0] - p[0], q[1] - p[1]) * 180 / Math.PI }; };
/** A wire between two points [e, height, n], hanging d metres in the middle. */
export const wire = (k, a, b, d = 0.5, r = 0.011, c = '#17181a') => { k.frame(); const P = [0, 0.25, 0.5, 0.75, 1].map((t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - d * 4 * t * (1 - t), -(a[2] + (b[2] - a[2]) * t)]); k.tube('dark', P, r, c, 3); };
/** Several wires that run together, each hanging a little differently, as cable television and telephone do here. */
export const bundle = (k, a, b, n = 3, d = 0.6) => { for (let i = 0; i < n; i++) wire(k, [a[0], a[1] - i * 0.07, a[2]], [b[0], b[1] - i * rr(0.04, 0.12), b[2]], d * rr(0.7, 1.35), rr(0.008, 0.016), pick(['#17181a', '#1d1e20', '#26221f'])); };
/** Ring of spare cable. */
export const coil = (k, x, y, z, r = 0.2) => { for (let q = 0; q < 4; q++) { const t = new THREE.TorusGeometry(r + q * 0.016, 0.011, 4, 14); t.rotateZ(q * 0.5); t.translate(x + rr(-0.03, 0.03), y + rr(-0.03, 0.03), z + q * 0.012); k.add('dark', t, '#151517'); } };

/** Cloth or plastic sheet from its high edge (y0, z0) to its low edge (y1, z1), sagging between its posts; the low edge has a hem that hangs. posts = how many along the front. */
export function tarp(k, x0, x1, [y0, z0], [y1, z1], c, { posts = 3, sag = 0.2, hem = 0.14, poles = true, pole = '#7c6248', foot = 0, mat = 'paint' } = {}) {
  const bays = Math.max(1, posts - 1), N = bays * 5, M = 6, pos = [], id = [], shift = rr(0, 6), Y = (i, t) => y0 + (y1 - y0) * t - sag * Math.abs(Math.sin(Math.PI * i / 5)) * (0.25 + 0.75 * t) - sag * 0.5 * Math.sin(Math.PI * t) + 0.02 * Math.sin(i * 2.1 + t * 7 + shift);
  for (const s of [0, 1]) for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const h = j === M, t = h ? 1 : j / (M - 1); pos.push(x0 + (x1 - x0) * i / N, Y(i, t) - (h ? hem * (0.75 + 0.3 * Math.sin(i * 1.7 + shift)) : 0) - s * 0.012, z0 + (z1 - z0) * t + (h ? 0.015 * Math.sin(i * 2.3) - s * 0.01 : 0)); }
  const W = N + 1, H = (M + 1) * W; for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * W + i, b = a + 1, d = a + W, e = d + 1; id.push(a, d, b, b, d, e); const [A, B, D, E] = [a, b, d, e].map((q) => q + H); id.push(A, B, D, B, E, D); }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(pos.flatMap((v, i) => (i % 3 === 0 ? [v, pos[i + 2]] : [])), 2)); q.setIndex(id); q.computeVertexNormals(); k.add(mat, q, c);
  if (poles) for (let i = 0; i < posts; i++) { const x = x0 + (x1 - x0) * i / bays, l = rr(-0.06, 0.06); k.tube('wood', [[x + l, foot, z1 + rr(-0.08, 0.04)], [x, y1 + 0.03, z1]], rr(0.026, 0.036), pole, 5); }
}
const CLOTH = ['#c2356f', '#2f79b5', '#e2c03a', '#e9e6dc', '#3f9a4d', '#2b2b2d', '#d86a2c', '#7a4a9c', '#8c2f2c', '#6f8fa8', '#d9a9b6', '#345a46'];
/** One piece of clothing on its hanger, w wide, l long, t thick: shoulders that fall off, short sleeves on some, sides that go in at the waist, folds and an uneven hem. */
function garment(k, w, l, t, c) {
  const M = 4, N = 5, sleeves = rnd() < 0.55, waist = rr(0.68, 0.9), wide = rr(0.8, 1.08), f = rr(0, 6), pos = [], col = [], id = [], q = new THREE.Color();
  for (const s of [1, -1]) for (let j = 0; j <= N; j++) for (let i = 0; i <= M; i++) { const u = i / M * 2 - 1, v = j / N, half = w / 2 * (v < 0.25 ? (sleeves ? 1.12 : 0.92) : v < 0.5 ? waist + (sleeves && v < 0.3 ? 0.2 : 0) : waist + (wide - waist) * (v - 0.4) / 0.6), fold = Math.sin(u * 5.2 + f + v * 1.4) * 0.5 + 0.5;
    pos.push(u * half, -0.07 - v * l - (j === 0 ? Math.abs(u) * 0.05 : 0) + (j === N ? Math.sin(u * 4 + f) * 0.018 : 0), s * (t / 2 + 0.016 * v * (fold - 0.3)) + Math.sin(v * 2.4 + f) * 0.014 * v); q.set(c).multiplyScalar(0.74 + 0.3 * fold); col.push(q.r, q.g, q.b); }
  const W = M + 1, H = (N + 1) * W; for (let j = 0; j < N; j++) for (let i = 0; i < M; i++) { const a = j * W + i, d = a + W; id.push(a, d, a + 1, a + 1, d, d + 1, a + H, a + 1 + H, d + H, a + 1 + H, d + 1 + H, d + H); } for (let j = 0; j < N; j++) for (const [i, o] of [[0, 1], [M, -1]]) { const a = j * W + i, b = a + W; o > 0 ? id.push(a, a + H, b, b, a + H, b + H) : id.push(a, b, a + H, b, b + H, a + H); }
  const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); m.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); m.setIndex(id); m.computeVertexNormals(); k.add('paint', m);
}
/** Shirts, trousers and frocks on hangers along a rail at height y: every one its own width and length, now and then a gap. */
export function hung(k, x0, x1, y, z, { rail = true, long = [0.55, 1.05] } = {}) {
  if (rail) k.tube('metal', [[x0, y, z], [x1, y - 0.02, z]], 0.014, '#8f9294', 5); let x = x0 + rr(0.05, 0.2), c = pick(CLOTH), left = 3;
  while (x < x1 - 0.12) { if (left-- < 1) { c = pick(CLOTH); left = Math.floor(rr(1, 5)); if (rnd() < 0.2) x += rr(0.15, 0.5); } const l = rr(...long), w = rr(0.36, 0.5), t = rr(0.03, 0.055), a = rr(-0.35, 0.35); // seen from the front one looks at the narrow side, turned a little
    near(k, x, y, z, Math.PI / 2 + a, () => { k.box('wood', -w * 0.42, -0.07, -0.006, w * 0.84, 0.018, 0.012, '#5b4a3a'); garment(k, w, l, t, c); }); x += rr(0.07, 0.15); }
}
/** Tube light w metres long on its batten, shining forwards and down; as a lit board it is bright after dark and pale by day. Its light on the ground is in clocktower.light.js. */
export const tube = (k, S, x, y, z, w = 1.2) => { k.box('metal', x - 0.04, y + 0.03, z - 0.05, w + 0.08, 0.035, 0.05, '#c9ccca'); for (const [pitch, dy, dz] of [[0, 0, 0.012], [Math.PI / 2, 0, 0]]) { const m = k.m; k.m = m.clone().multiply(new THREE.Matrix4().makeTranslation(x, y + dy, z + dz)); if (pitch) k.m.multiply(new THREE.Matrix4().makeRotationX(pitch)); S.add(k.m, 0, pitch ? -0.03 : -0.028, 0, w, 0.06, { art: 'ctlittle', bg: '#fdfefb', fg: '#fdfefb', word: '' }); k.m = m; } };
/** Things folded and heaped on a cloth or a table, w by d metres. */
export const heaps = (k, x, y, z, w, d, n = 9) => { for (let i = 0; i < n; i++) { let h = y; const u = x + rr(0.05, Math.max(0.06, w - 0.42)), v = z + rr(0.02, Math.max(0.03, d - 0.36)); for (let q = 0, m = Math.floor(rr(1, 5)); q < m; q++) { const t = rr(0.03, 0.07); k.box('paint', u + rr(-0.03, 0.03), h, v + rr(-0.03, 0.03), rr(0.3, 0.4), t, rr(0.26, 0.34), pick(CLOTH), [0, rr(-0.15, 0.15), 0]); h += t; } } };

/** Roller shutter in front of an opening: box above, rails at the sides, slats, a lock, a stained lower edge. up = share that is rolled up (then it is dark behind). */
export function shutter(k, x, y, w, h, z = 0, { c = '#8d8f8c', up = 0 } = {}) {
  const b = y + h * up; k.box('metal', x - 0.04, y + h - 0.24, z, w + 0.08, 0.26, 0.24, '#7b7d79'); for (const q of [x - 0.03, x + w - 0.04]) k.box('metal', q, y, z, 0.07, h - 0.2, 0.09, '#6c6e6b'); const t = new THREE.Color(c);
  for (let q = b; q < y + h - 0.24; q += 0.105) { const f = 0.93 + 0.1 * rnd() - (q - b < 0.35 ? 0.12 : 0); k.box('metal', x + 0.02, q, z + 0.02, w - 0.04, 0.09, 0.03, '#' + t.clone().multiplyScalar(f).getHexString()); } k.box('metal', x + 0.02, b - 0.02, z + 0.015, w - 0.04, 0.06, 0.05, '#5c5e5b');
  if (!up) { k.box('metal', x + w / 2 - 0.05, y + 0.05, z + 0.06, 0.1, 0.09, 0.05, '#c9b26a'); if (rnd() < 0.6) k.box('paint', x + rr(0.2, w * 0.5), y + rr(0.9, 1.5), z + 0.052, rr(0.2, 0.4), rr(0.28, 0.5), 0.004, pick(['#d9d4c4', '#c9b98f', '#b8c4cc'])); } else k.box('dark', x + 0.03, y, z - 0.012, w - 0.06, h * up, 0.03, '#1d1a18');
}
/** Drain pipe of a house: down the wall with its clips, a bend at the foot, a wet streak beside it. */
export const pipe = (k, x, y0, y1, z = 0.09, c = '#8f8b80') => { k.tube('paint', [[x, y1, z], [x, y0 + 0.3, z], [x + 0.04, y0 + 0.08, z + 0.16]], 0.052, c, 7); for (let y = y0 + 0.9; y < y1; y += rr(1.6, 2.3)) k.box('metal', x - 0.075, y, 0, 0.15, 0.05, z + 0.06, '#6d6a62'); for (let i = 0; i < 4; i++) k.box('conc', x + rr(-0.22, 0.2), y0 + rr(0, 1.5), 0.004 + i * 0.0013, rr(0.05, 0.13), rr(0.8, 2.2), 0.004, pick(['#59604a', '#5d574c', '#4e5243'])); };

/** Street lamp of this road: grey pole on a concrete block, one long bent arm, a flat black head (J16, heading 150; J17, heading 190). L: a record of `lamps`, arm = where it points. */
export function curved(k, L) {
  const H = L.H, y = g(L.e, L.n), lean = rr(-0.05, 0.05); k.frame(L.e, y, L.n, -L.arm * Math.PI / 180 + Math.PI); k.box('conc', -0.27, -0.35, -0.27, 0.54, 0.6, 0.54, pick(['#a39b8c', '#968e80'])); k.box('metal', -0.17, 0.25, -0.17, 0.34, 0.03, 0.34, '#7c7f7f'); k.tube('metal', [[0, 0.2, 0], [lean * 0.5, H * 0.52, 0]], 0.105, '#8d908e', 10, 0.095); k.tube('metal', [[lean * 0.5, H * 0.505, 0], [lean * 0.5, H * 0.53, 0]], 0.115, '#7d807e', 10);
  { const R = L.reach ?? 2.8, B = Array.from({ length: 13 }, (_, i) => { const u = i / 12; return [lean * (0.5 + u * 0.5), H * (0.52 + 0.48 * Math.sin(u * 1.36) / Math.sin(1.36)), R * (1 - Math.cos(u * 1.36)) / (1 - Math.cos(1.36))]; }); k.tube('metal', B, 0.055, '#6b6f70', 8, 0.03); near(k, lean, H, R, 0, () => { k.box('metal', -0.14, -0.05, -0.08, 0.28, 0.09, 0.66, '#1e2022', [-0.32, 0, 0]); k.box('paint', -0.1, -0.066, 0.02, 0.2, 0.016, 0.48, '#e9e6d8', [-0.32, 0, 0]); }); } // the pole ends at half its height, from there one long slender bow (c12 heading 245, c13 heading 330, c14 heading 150)
  k.box('metal', -0.11, 1.15, 0.07, 0.22, 0.36, 0.09, '#a9aba6'); k.box('paint', -0.06, 2.35, 0.088, 0.12, 0.2, 0.006, '#d9b83a'); if (rnd() < 0.6) k.box('paint', -0.09, rr(1.6, 1.9), 0.094, 0.17, 0.24, 0.004, pick(['#d8d3c4', '#c4cedd', '#c9b26a']));
}

/** Earth inside a painted kerb. It lies only `up` above the road, well below the top of the kerb, so whoever steps over the kerb stands on it and not in it (feet go by the ground, which knows nothing of the island). plant(e, n) is asked for `n` places inside. */
export function earth(k, ring, { up = 0.05, h = 0.26, soil = '#94694a', colors, n = 0, plant = () => {}, edge = 0.9, low, gap } = {}) { // low: [edge of the ring, from, to (parts of it)], where the kerb lies flat because one walks over it
  if (low) { const [i, t0, t1] = low, p = ring[i], q = ring[(i + 1) % ring.length], at = (t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; for (const part of gap ? [[at(t1), ...ring.slice(i + 1, gap[0] + 1)], [...ring.slice(gap[1]), ...ring.slice(0, i + 1), at(t0)]] : [[at(t1), ...ring.slice(i + 1), ...ring.slice(0, i + 1), at(t0)]]) kerb(k, part, { h, w: 0.24, len: 0.62, colors }); kerb(k, [at(t0), at(t1)], { h: 0.09, w: 0.24, len: 0.62, colors }); } else kerb(k, [...ring, ring[0]], { h, w: 0.24, len: 0.62, colors }); const pos = [], uv = [], len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), put = (p) => { pos.push(p[0], terrainHeight(...p) + up, -p[1]); uv.push(...p); };
  const cut = (a, b, c, d) => { if (d > 5 || Math.max(len(a, b), len(b, c), len(c, a)) < 2.6) return [a, b, c].forEach(put); const M = (u, v) => [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2], x = M(a, b), y = M(b, c), z = M(c, a); cut(a, x, z, d + 1); cut(x, b, y, d + 1); cut(z, y, c, d + 1); cut(x, y, z, d + 1); }; // small pieces, so that it follows the ground
  for (const t of THREE.ShapeUtils.triangulateShape(ring.map((p) => new THREE.Vector2(...p)), [])) { let [A, B, C] = t.map((i) => ring[i]); if ((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]) < 0) [B, C] = [C, B]; cut(A, B, C, 0); }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); q.computeVertexNormals(); k.frame(); k.add('conc', q, soil);
  const E = ring.map((p) => p[0]), N = ring.map((p) => p[1]); for (let made = 0, t = 0; made < n && t < n * 9; t++) { const e = rr(Math.min(...E), Math.max(...E)), m = rr(Math.min(...N), Math.max(...N)); if (within(ring, e, m, edge) && plant(e, m) !== false) made++; }
}
/** Inside a ring of corners, and at least m metres from its edge. */
export const within = (p, e, n, m = 0) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = [p[i], p[j]], x = b[0] - a[0], y = b[1] - a[1], t = Math.max(0, Math.min(1, ((e - a[0]) * x + (n - a[1]) * y) / (x * x + y * y))); if (Math.hypot(a[0] + x * t - e, a[1] + y * t - n) < m) return false; if ((a[1] > n) !== (b[1] > n) && e < x * (n - a[1]) / y + a[0]) c = !c; } return c; };
/** Iron grating over a drain, from a to b, w wide: frame and bars a little below the road, dark underneath, laid in pieces that follow the ground. */
export function grating(k, a, b, w = 0.46) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 0.95)); for (let i = 0; i < n; i++) { const p = (t) => [a[0] + (b[0] - a[0]) * t / n, a[1] + (b[1] - a[1]) * t / n], A = p(i), B = p(i + 1), c = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], l = on(k, A, B, g(...c)) - 0.02; k.m.multiply(new THREE.Matrix4().makeRotationZ(Math.atan2(g(...B) - g(...A), l)));
  k.box('dark', 0, -0.058, -w / 2, l, 0.064, w, '#121213'); for (const z of [-w / 2, w / 2 - 0.045]) k.box('metal', 0, -0.008, z, l, 0.028, 0.045, '#5a4a40'); for (let x = 0; x < l; x += 0.085) k.box('metal', x, -0.01, -w / 2 + 0.04, 0.03, 0.028 + rr(0, 0.004), w - 0.08, i % 2 ? '#55463d' : '#4b4541'); } }
/** Concrete plates over the drain beside the road, w across: uneven, chipped, one or two gone. */
export function plates(k, a, b, w = 0.7, gone = 0.08) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let s = 0; s < L - 0.3;) { const l = rr(0.44, 0.56), t = (s + l / 2) / L, e = a[0] + (b[0] - a[0]) * t, n = a[1] + (b[1] - a[1]) * t; s += l + rr(0.015, 0.05); k.frame(e, g(e, n), n, Math.atan2(b[1] - a[1], b[0] - a[0]) + rr(-0.03, 0.03)); if (rnd() < gone) { k.box('dark', -l / 2, -0.06, -w / 2 + 0.04, l, 0.075, w - 0.08, '#171614'); continue; } k.box('conc', -l / 2, -0.08, -w / 2 + rr(-0.02, 0.02), l, 0.11 + rr(-0.012, 0.018), w, pick(['#9a9284', '#8b8376', '#a79f90', '#7f786c']), [rr(-0.014, 0.014), 0, rr(-0.012, 0.012)]); if (rnd() < 0.4) k.box('dark', -0.05, 0.006, w * 0.2, 0.1, 0.034, 0.035, '#1b1a18'); } }
/** Mouths of the drain in the face of a kerb, every `step` metres, with two or three bars. side -1 left, 1 right of the road. */
export function mouths(k, id, side, s0, s1, off, step = 14) { const R = road(id); for (let s = s0 + rr(1, 4); s < s1; s += step * rr(0.75, 1.3)) { const [e, n] = R.at(s, side * (off - 0.02)), [a, b] = R.at(s, 0); k.frame(e, g(...R.at(s, side * (off - 0.4)).slice(0, 2)), n, Math.PI - Math.atan2(a - e, b - n)); k.box('dark', -0.32, 0.01, -0.03, 0.64, 0.115, 0.045, '#121212'); for (const x of [-0.17, 0, 0.17]) k.box('metal', x - 0.012, 0.01, 0.012, 0.024, 0.115, 0.02, '#4b4038'); k.box('conc', -0.42, -0.01, 0.02, 0.84, 0.014, 0.42, '#6b6257'); } }
/** Steel barricade on two feet, red and white panel, leaning a little. */
export function barricade(k, e, n, face, w = 1.7) { stand(k, e, n, face); const c = pick(['#d2b24a', '#c9c4b6', '#c8a83e']), t = rr(-0.05, 0.05); k.m.multiply(new THREE.Matrix4().makeRotationX(t)); for (const x of [0, w]) { k.box('metal', x - w / 2 - 0.022, 0.04, -0.022, 0.044, 1.1, 0.044, c); k.box('metal', x - w / 2 - 0.022, 0.01, -0.28, 0.044, 0.044, 0.56, c); } for (const y of [0.22, 1.08]) k.box('metal', -w / 2, y, -0.02, w, 0.04, 0.04, c); k.box('paint', -w / 2 + 0.05, 0.42, -0.012, w - 0.1, 0.5, 0.024, '#a9332b'); for (let x = -w / 2 + 0.12; x < w / 2 - 0.3; x += 0.42) k.box('paint', x, 0.43, -0.016, 0.19, 0.48, 0.032, '#e2ded2'); }
