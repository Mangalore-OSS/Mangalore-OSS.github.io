// The head. One smooth, plain surface is described by tilted outlines from crown to neck base (millimetres, eye line at y = 0, front to -z).
// There is no face on it, on purpose. Hair lies over the same surface (hair.js), so it always fits.
import { curve } from '../vehicle/hull.js';
import { lerp, clamp, ss, bell, unit, add, sub, cross, stream } from './mesh.js';
import { CELL } from './atlas.js';

// key, y front, y side, y back, half width, z front, z side, z back, roundness at the front
const ROWS = [
  [0, 116, 116, 116, 0.5, 8, 9, 10, 2], [1, 113, 113, 113, 27, -21, 11, 42, 2], [2, 106, 105, 104, 47, -48, 11, 65, 2], [3, 95, 93, 90, 58, -69, 11, 80, 2.1], [4, 78, 75, 72, 67.5, -84, 11, 89, 2.2], [5, 58, 55, 50, 71.5, -92.5, 11, 92, 2.25],
  [6, 38, 35, 28, 73, -96.5, 10, 92, 2.3], [7, 18, 15, 6, 72.5, -96.5, 6, 88, 2.3], [8, 0, -2, -14, 72, -92.5, 0, 81, 2.3], [9, -18, -20, -31, 69.5, -91.5, -5, 72, 2.25], [10, -36, -37, -46, 67, -92, -7, 64, 2.15], [11, -54, -50, -56, 64, -93.5, -8, 60, 2.05],
  [12, -72, -58, -64, 62, -94, -8, 58, 1.95], [13, -90, -65, -72, 59, -93, -7, 57, 1.8], [14, -104, -71, -80, 54, -91, -4, 56, 1.68], [15, -112.5, -77, -88, 50.5, -82, 0, 55, 1.65], [16, -115.5, -85, -96, 48.5, -62, 5, 55, 1.8], [17, -119, -97, -105, 47.5, -46, 9, 56, 2], [18, -130, -115, -116, 47.5, -40, 11, 58, 2], [19, -155, -150, -138, 49, -39, 12, 62, 2], [20, -190, -190, -168, 57, -42, 14, 68, 2],
];
const tab = (R) => { const c = Array.from({ length: 8 }, (_, i) => curve(R.map((r) => [r[0], r[i + 1]]))); return c; };
const CAN = tab(ROWS), keyAt = (c, y) => { let a = 0, b = 20; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; if (c[0](m) > y) a = m; else b = m; } return (a + b) / 2; };
export const keyOf = (y) => keyAt(CAN, y);
const outline = (c, a, k) => { const s = Math.sin(a), e = Math.cos(a), f = e > 0, n = f ? c[7](k) : 2.1, q = Math.sign(s) * Math.abs(s) ** (2 / n), h = Math.abs(e) ** (2 / n), ys = c[1](k), zs = c[5](k); return [c[3](k) * q, ys + ((f ? c[0](k) : c[2](k)) - ys) * e * e, zs + ((f ? c[4](k) : c[6](k)) - zs) * h]; };
export const canon = (a, k) => outline(CAN, a, k);

export const DEFAULT = { w: 1, jaw: 1, chinL: 0, fat: 0, crown: 0, back: 0, neck: 1 };

/** A person's own head surface: plain and smooth, without a face. f: numbers from the record. at(a, k) -> point in mm. */
export function headShape(f0) {
  const f = { ...DEFAULT, ...f0 }, Y = (y) => { let q = y; if (y < -72) q -= f.chinL * clamp((-72 - y) / 35); if (y > 30) q += f.crown * clamp((y - 30) / 80); return q; };
  const M = tab(ROWS.map(([k, a, b, c, w, zf, zs, zb, n]) => { const j = ss(9.5, 13, k) * (1 - ss(15.5, 17.5, k)), nk = ss(16.5, 18, k), up = ss(8, 5, k), W = w * lerp(1, f.w, 1 - nk) * (1 + (f.jaw - 1) * j) * lerp(1, f.neck, nk) + f.fat * (3.5 * j + 1.5 * nk + 1.2 * ss(7, 10, k)); return [k, Y(a) - f.fat * 3 * bell(k - 16.3, 1.2), Y(b) - f.fat * 3 * bell(k - 15.5, 2), Y(c), W, zf * lerp(1, f.neck, nk) - f.fat * 5 * bell(k - 16.4, 1.3), zs, zb * lerp(1, f.neck, nk) + f.back * up, lerp(n, 2.15, clamp(j * (f.jaw - 1) * 2.5))]; }));
  const at = (a, k) => { const p = outline(M, a, k); p[2] -= 2.6 * bell(p[1] + 40, 26) * bell(p[0], 24) * Math.max(0, Math.cos(a)); return p; };
  /** Outward direction, for laying hair over the skin. */
  const out = (a, k) => { const e = 0.03, u = sub(at(a + e, k), at(a - e, k)), v = sub(at(a, Math.min(20, k + 0.12)), at(a, Math.max(0, k - 0.12))); return k < 0.35 ? [0, 1, 0] : unit(cross(u, v)); };
  return { f, at, out };
}

const KEYS = { near: [0, 0.9, 2, 3.3, 4.8, 6.3, 7.8, 9.4, 11, 12.5, 13.7, 14.6, 15.3, 16, 16.8, 17.8, 19.2, 20.5], mid: [0, 1.6, 4, 7, 10, 13, 15, 16.2, 17.8, 20.5], far: [0, 3.4, 8, 13, 15.6, 20] };
/** Skin of the head, neck and ears. put(p mm) -> metres in the rest pose; w = bone weights by key; base = ring inside the collar. */
export function buildHead(b, shape, { level = 'near', skin, put, w, hide = () => false, base, ears = true }) {
  const near = level === 'near', nu = near ? 22 : level === 'mid' ? 10 : 6, K = KEYS[level], ang = (i) => (i / nu) * Math.PI * 2 - Math.PI, n = K.length - 1 + (near && base ? 1 : 0);
  b.ink(skin, skin, 'skin').on(CELL.skin); b.grid(nu, n, (i, j) => { const a = ang(i); if (j === K.length) return [base(a), i / nu, 0.05, w(20, a), 0.95]; return [put(shape.at(a, K[j])), i / nu, 0.95 - 0.85 * (j / n), w(K[j], a), lerp(1, 0.9, ss(15.3, 16.6, K[j]))]; }, { close: true, pole0: true, skip: (i, j) => j + 1 < K.length && hide((ang(i) + ang(i + 1)) / 2, (K[j] + K[j + 1]) / 2) });
  if (ears && level !== 'far') for (const s of [-1, 1]) ear(b, shape, s, { near, put, w });
}
/** A small plain ear: a dished leaf standing a little off the head. */
function ear(b, shape, s, { near, put, w }) {
  const nr = near ? 3 : 1, nt = near ? 10 : 5, q = shape.at(s * 1.62, 8.75), W = w(8.8, 1.6);
  for (const back of near ? [0, 1] : [0]) b.grid(nt, nr, (i, j) => { const t = (i / nt) * Math.PI * 2, r = j / nr, x = 15 * Math.cos(t) * r * (1 - 0.18 * Math.sin(t)), y = 27 * Math.sin(t) * r, h = back ? -3 * (1 - r ** 4) : near ? 2.6 * bell(r - 0.8, 0.25) : 1; return [put([q[0] + s * (h + 0.3 * (x + 14) + 1.5), q[1] + y + x * 0.12, q[2] + x + 5 - y * 0.12]), 0.4, 0.5, W, back ? 0.8 : lerp(0.72, 1, r)]; }, { close: true, pole0: true, flip: (s > 0) === !!back });
}
