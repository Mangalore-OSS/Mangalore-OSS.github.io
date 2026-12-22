// One shared sheet for everybody, drawn in code: cloth with folds, seams and prints, hair, leather.
// Three maps: colour (multiplies the dye), mask (R = use the second dye, G = roughness, B = keep the drawing's own colour), and folds as normals.
import * as THREE from 'three';
import { PIXELS, SHEET } from './atlas.js';
import { clamp, lerp, ss, bell, stream } from './mesh.js';

const R = stream(20261222), H = new Float32Array(65536); for (let i = 0; i < 65536; i++) H[i] = R();
const n2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b), h = (p, q) => H[(p * 157 + q * 1009) & 65535]; return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; };
const fb = (x, y, o = 3) => { let s = 0, a = 0.5, t = 0; for (let i = 0; i < o; i++) { s += a * n2(x, y); t += a; a *= 0.5; x = x * 2.03 + 17.1; y = y * 2.03 + 5.3; } return s / t; };
const ridge = (x, y) => { const n = 1 - Math.abs(2 * n2(x, y) - 1); return n * n * n; };
const line = (x, w) => Math.exp(-(x * x) / (w * w));

// ---- cloth: fold height (about -1..1) for a body wrapped in cloth
export const trunkFold = (u, v, k = 1) => { const c = Math.cos((u - 0.5) * Math.PI * 2), s = Math.abs(Math.sin((u - 0.5) * Math.PI * 2)), m = Math.abs(u - 0.5) * 2, w = fb(u * 5 + 3, v * 4, 2) * 1.3; let h = 0.8 * ridge(m * 9 + v * 6.5 + w, v * 1.7 + w * 0.5 + 3) * ss(0.95, 0.6, v) * (0.35 + 0.65 * s); h += 0.6 * ridge(u * 17 + w * 1.5, v * 1.5 + 7) * ss(0.75, 0.2, v); h += 0.75 * bell(v - 0.27, 0.13) * ridge(u * 4 + 2 + w, v * 21 + w * 2.2) * (0.4 + 0.6 * s); h += 0.25 * (c > 0 ? 1 : 0.6) * ridge(u * 6 + 5, v * 9 + w); return h * k; };
export const legFold = (u, v) => { const w = fb(u * 4 + 7, v * 5, 2) * 1.5; return 0.8 * bell(v - 0.47, 0.09) * ridge(u * 3 + w, v * 26 + w) + 1.1 * bell(v - 0.05, 0.075) * ridge(u * 2.5 + 3 + w, v * 34 + w * 2) + 0.7 * bell(v - 0.93, 0.1) * ridge(u * 5 + w, v * 17 + 5 * u) + 0.4 * ridge(u * 5 + w, v * 2.2 + 3); };
export const armFold = (u, v) => { const w = fb(u * 4 + 2, v * 4 + 6, 2) * 1.6; return 0.75 * ridge(u * 2.6 + w + v * 2, v * 11 + w) + 0.5 * ridge(u * 5 + w, v * 3 + 8); };
const pleat = (u, n, k = 1) => { const t = (u * n) % 1; return k * (0.5 + 0.5 * Math.cos(t * Math.PI * 2)) ** 1.5; };
const cloth = (h, seam = 0, x = {}) => { const s = 0.9 + 0.1 * clamp(h) - 0.34 * seam; return { r: s, g: s, b: s, m: 0, k: 0.92, o: 0, h: h * 1.5 - seam * 0.9, ...x }; };
const h2 = (x, y) => H[((Math.imul(x + 7, 73856093) ^ Math.imul(y + 3, 19349663)) >>> 7) & 65535], weave = (x, y) => (h2(x, y) - 0.5) * 0.05;

const trunk = {
  shirt(u, v, look) { const h = trunkFold(u, v), c = Math.abs(u - 0.5), front = c < 0.25; let seam = 0, up = 0; if (front && v < 0.97) { seam = Math.max(seam, 0.9 * line(c - 0.0175, 0.0022)); up += 0.5 * ss(0.019, 0.017, c); } seam = Math.max(seam, 0.55 * line(v - 0.018, 0.0045), 0.5 * line(c - 0.25, 0.0025)); if (!front) seam = Math.max(seam, 0.6 * line(v - 0.855, 0.005)); if (look !== 'plainfront') { const pu = (u - 0.405) / 0.044, pv = (v - 0.655) / 0.078, q = Math.max(Math.abs(pu), Math.abs(pv) + (pv < 0 ? 0.12 * Math.abs(pu) : 0)); seam = Math.max(seam, 0.75 * line((q - 1) * 0.04, 0.0025), pv < 1 && Math.abs(pu) < 1 ? 0.45 * line(pv - 0.72, 0.03) : 0); up += 0.35 * ss(1.02, 0.97, q); } const o = cloth(h, seam); o.h += up; const by = ((v * 8.4 + 0.35) % 1) - 0.5, bd = Math.hypot((u - 0.5) * 1.02, by * 0.078); if (v < 0.96 && bd < 0.0068) { const f = ss(0.0068, 0.0052, bd); const t = 0.62 + 0.3 * ss(0.002, 0.005, bd); o.r = lerp(o.r, t, f); o.g = lerp(o.g, t, f); o.b = lerp(o.b, t * 0.97, f); o.h += f * 1.6; o.k = 0.5; o.o = f * 0.75; } return o; },
  tee(u, v) { const h = trunkFold(u, v, 1.15), c = Math.abs(u - 0.5); return cloth(h, Math.max(0.35 * line(c - 0.25, 0.0025), 0.6 * line(v - 0.02, 0.004), 0.7 * line(v - 0.965, 0.004))); },
  kurti(u, v) { const h = trunkFold(u, v * 0.8 + 0.1, 0.8) + 0.45 * ss(0.5, 0.1, v) * pleat(u, 13) * ridge(u * 9, 1.2), c = Math.abs(u - 0.5); const o = cloth(h, Math.max(0.4 * line(c - 0.25, 0.0025), 0.35 * line(c - 0.105, 0.0022) * ss(0.35, 0.5, v))); const yoke = c < 0.036 && v > 0.74 ? 1 : 0, pat = yoke * (0.55 + 0.45 * Math.sin(v * 420) * Math.sin(u * 700)) + 0.95 * line(c - 0.036, 0.003) * (v > 0.74 ? 1 : 0) + 0.95 * ss(0.045, 0.04, v); o.m = clamp(pat); return o; },
  kurtiprint(u, v) { const o = trunk.kurti(u, v); o.m = Math.max(o.m * 0.8, motif(u * 26, v * 20)); return o; },
};
const motif = (x, y) => { const j = Math.floor(y), i = Math.floor(x + (j & 1) * 0.5), a = x + (j & 1) * 0.5 - i - 0.5, b = y - j - 0.5, r = Math.hypot(a, b), t = Math.atan2(b, a) + H[(i * 7 + j * 131) & 65535] * 6; return Math.max(ss(0.31, 0.27, r / (0.72 + 0.28 * Math.cos(t * 5))) * ss(0.05, 0.08, r), ss(0.05, 0.02, Math.hypot(Math.abs(a) - 0.5, Math.abs(b) - 0.5))); };
const check = (x, y) => { const s = (t) => { const f = t - Math.floor(t); return (f < 0.42 ? 0.5 : 0) + (Math.abs(f - 0.7) < 0.035 ? 0.45 : 0); }; return clamp(s(x) + s(y)); };
// ---- sari patterns, in metres of cloth
const border = (y, x) => Math.max(ss(0.03, 0.028, y) * (0.88 + 0.12 * Math.sin(x * 330) * line(y - 0.015, 0.006)), line(y - 0.036, 0.0018) * 0.9, line(y - 0.042, 0.0014) * 0.55);
const band = (y, x) => { const s = (y / 0.24) * 5, f = s - Math.floor(s); return f < 0.16 ? 1 : f > 0.3 && f < 0.86 ? 0.35 + 0.5 * ss(0.32, 0.22, Math.hypot(((x * 26) % 1) - 0.5, (f - 0.58) * 1.6)) : 0.1; };
const grid2 = (x, y) => { const f = (t) => { const q = t / 0.052 - Math.floor(t / 0.052); return Math.abs(q - 0.5) < 0.036 ? 0.42 : 0; }; return Math.max(f(x), f(y)); };
const butta = (x, y, s) => { const j = Math.floor(y / s), i = Math.floor(x / s + (j & 1) * 0.5), a = x / s + (j & 1) * 0.5 - i - 0.5, b = y / s - j - 0.5, r = Math.hypot(a, b * 0.8), t = Math.atan2(b, a); return ss(0.2, 0.16, r / (0.75 + 0.25 * Math.cos(t * 4))); };
/** Large loose flowers with leaves, scattered, like a digital print. */
const blossom = (x, y) => { let m = 0; const s = 0.17, I = Math.floor(x / s), J = Math.floor(y / s); for (let j = J - 1; j <= J + 1; j++) for (let i = I - 1; i <= I + 1; i++) { const h = (k) => H[(i * 73 + j * 317 + k * 1013 + 9000) & 65535], big = 0.028 + 0.034 * h(3), dx = x - (i + 0.5 + 0.7 * (h(1) - 0.5)) * s, dy = y - (j + 0.5 + 0.7 * (h(2) - 0.5)) * s, r = Math.hypot(dx, dy), t = Math.atan2(dy, dx) + h(4) * 6; const p = big * (0.72 + 0.28 * Math.abs(Math.cos(t * 2.5))); m = Math.max(m, ss(p, p * 0.86, r) * (0.55 + 0.45 * ss(0.1, 0.9, r / p)) * (r < big * 0.16 ? 0.2 : 1)); for (const q of [0.4, 2.7]) { const c = Math.cos(t - q), l = r * c / (big * 1.9), w = Math.abs(r * Math.sin(t - q)) / (big * 0.32); if (l > 0.45 && l < 1) m = Math.max(m, 0.42 * ss(1, 0.8, w / Math.sin(Math.PI * clamp((l - 0.45) / 0.55)))); } } return m; };
const CLOTH = {
  shirt: (u, v) => trunk.shirt(u, v), shirtcheck: (u, v) => ({ ...trunk.shirt(u, v), m: check(u * 34, v * 22) }), shirtstripe: (u, v) => ({ ...trunk.shirt(u, v), m: ss(0.12, 0.06, Math.abs(((u * 58) % 1) - 0.5)) * 0.85 }), tee: trunk.tee, kurti: trunk.kurti, kurtiprint: trunk.kurtiprint,
  sleeve: (u, v) => cloth(armFold(u, v) * ss(1, 0.7, v), Math.max(0.6 * line(v - 0.035, 0.005), 0.4 * line(Math.min(u, 1 - u), 0.004))), sleevecheck: (u, v) => ({ ...CLOTH.sleeve(u, v), m: check(u * 13, v * 14) }), sleevestripe: (u, v) => ({ ...CLOTH.sleeve(u, v), m: ss(0.12, 0.06, Math.abs(((u * 22) % 1) - 0.5)) * 0.85 }), sleeveprint: (u, v) => ({ ...CLOTH.sleeve(u, v), m: Math.max(motif(u * 11, v * 13), 0.95 * ss(0.1, 0.09, v)) }),
  trouser(u, v) { const c = Math.abs(u - 0.5), side = Math.min(Math.abs(u - 0.25), Math.abs(u - 0.75)); const o = cloth(legFold(u, v), Math.max(0.55 * line(side, 0.005), 0.5 * line(v - 0.018, 0.004), v > 0.84 ? 0.8 * line((u - 0.68) - (v - 0.84) * 0.35, 0.006) : 0, v > 0.84 ? 0.8 * line((0.32 - u) - (v - 0.84) * 0.35, 0.006) : 0)); o.h += 1.3 * line(Math.min(c, 0.5 - c), 0.014) * ss(0.95, 0.75, v); return o; },
  jeans(u, v) { const c = Math.abs(u - 0.5), side = Math.min(Math.abs(u - 0.25), Math.abs(u - 0.75)), h = legFold(u, v), seam = Math.max(0.5 * line(side, 0.005), 0.5 * line(v - 0.02, 0.004)), o = cloth(h * 1.1, seam), f = 0.2 * bell(c, 0.16) * bell(v - 0.66, 0.2) + 0.16 * bell(c, 0.13) * bell(v - 0.44, 0.08), g = fb(u * 60, v * 130, 2) * 0.14; o.r += f * 0.85 + g - 0.1; o.g += f + g - 0.08; o.b += f * 0.95 + g - 0.05; const st = line(side - 0.012, 0.0028) * 0.6 + (v > 0.86 ? 0.7 * line(Math.abs(u - 0.5) - 0.16 - (v - 0.86) * 0.5, 0.004) : 0); if (st > 0.3) { o.r = lerp(o.r, 0.62, st); o.g = lerp(o.g, 0.42, st); o.b = lerp(o.b, 0.2, st); o.o = st * 0.8; } return o; },
  // saris: u round the body, v from hem to waist, drawn for 1.1 m by 0.95 m. A slim woven border with a hairline above it, not a chequered band.
  saree(u, v) { const o = cloth(0.3 * ridge(u * 9 + v * 0.8, v * 1.1) + 0.2 * ridge(u * 17, v * 1.6 + 4)); o.k = 0.52; o.m = border(v * 0.95, u * 1.1); return o; },
  sareeprint(u, v) { const o = CLOTH.saree(u, v); o.m = Math.max(o.m, 0.9 * blossom(u * 1.1, v * 0.95)); return o; },
  sareecheck(u, v) { const o = CLOTH.saree(u, v); o.m = Math.max(o.m, grid2(u * 1.1, v * 0.95)); return o; },
  sareework(u, v) { const o = CLOTH.saree(u, v); o.m = Math.max(o.m, butta(u * 1.1, v * 0.95, 0.075)); if (o.m > 0.4) o.k = 0.32; return o; },
  // the end: u across 0.9 m of cloth (folded narrow), v along 1.95 m, a richer panel at the loose end
  pallu(u, v) { const y = v * 1.95, x = Math.min(u, 1 - u) * 0.62, o = cloth(0.2 * ridge(u * 7, v * 5)); o.k = 0.52; const p = y < 0.24 ? 0.85 * band(y, u * 0.62) : 0; o.m = Math.max(border(x, y), p); return o; },
  palluprint(u, v) { const o = CLOTH.pallu(u, v); if (v * 1.95 > 0.05) o.m = Math.max(border(Math.min(u, 1 - u) * 0.62, v * 1.95), 0.9 * blossom(u * 0.62 + 3, v * 1.95)); return o; },
  pallucheck(u, v) { const o = CLOTH.pallu(u, v); o.m = Math.max(o.m, grid2(u * 0.62, v * 1.95)); return o; },
  palluwork(u, v) { const o = CLOTH.pallu(u, v); o.m = Math.max(o.m, butta(u * 0.62, v * 1.95, lerp(0.045, 0.085, ss(0.1, 0.6, v)))); if (o.m > 0.4) o.k = 0.32; return o; },
  work(u, v) { const o = cloth(0.25 * ridge(u * 5, v * 3)); o.k = 0.5; o.m = Math.max(butta(u * 0.95, v * 0.32, 0.03), 0.9 * ss(0.05, 0.04, Math.min(v, 1 - v))); if (o.m > 0.4) o.k = 0.32; return o; },
  mundu(u, v) { const h = 0.7 * ridge(u * 8 + v * 1.3, v * 1.3) + 0.5 * pleat(u, 17) * ridge(u * 6, 2) + 0.4 * bell(v - 0.9, 0.1) * ridge(u * 12, v * 5), o = cloth(h, 0.7 * line(u - 0.56, 0.004)); o.m = (v < 0.05 && v > 0.012 ? 1 : 0) || (Math.abs(u - 0.575) < 0.012 ? 1 : 0); return o; },
  lungi(u, v) { const o = CLOTH.mundu(u, v); o.m = check(u * 26, v * 22); return o; },
  plain: (u, v) => cloth(0.8 * ridge(u * 3 + fb(u * 4, v * 4) * 2, v * 4) + 0.5 * ridge(u * 6 + 4, v * 2 + 3)), weave: (u, v) => cloth(0.35 * (0.5 + 0.5 * Math.sin(u * 220)) + 0.2 * ridge(u * 3, v * 3)),
  shoe(u, v) { const s = 0.86 + 0.14 * fb(u * 9, v * 14); return { r: s, g: s, b: s, m: 0, k: 0.55, o: 0, h: fb(u * 40, v * 50, 2) * 0.5 }; },
  bag(u, v) { const h = 0.5 * ridge(u * 4, v * 3 + 2), z = Math.max(line(v - 0.52, 0.006), line(v - 0.9, 0.006) * 0.8, line(Math.min(u, 1 - u) - 0.03, 0.006) * 0.6); const o = cloth(h, z); o.k = 0.8; o.m = ss(0.5, 0.49, v) * 0.35; return o; },
  umbrella(u, v) { const o = cloth(0.3 * pleat(u, 8), 0.7 * line((((u * 8) % 1) - 0.5) / 8, 0.004)); o.k = 0.55; o.m = v < 0.08 && v > 0.05 ? 1 : 0; return o; },
  tie(u, v) { const o = cloth(0.2, 0); o.k = 0.6; o.m = Math.abs((((u + v * 2.4) * 5) % 1) - 0.5) < 0.12 ? 1 : 0; return o; },
  blank: () => ({ r: 1, g: 1, b: 1, m: 0, k: 0.75, o: 0, h: 0 }),
  hair(u, v) { const a = fb(u * 120, v * 3, 3), b = fb(u * 34 + v * 1.2, v * 2 + 9, 2), s = 0.3 + 0.95 * a * (0.45 + 0.9 * b), t = fb(u * 130 + 60, v * 2.2 + 30, 2); return { r: s, g: s * 0.98, b: s * 0.96, m: ss(0.3, 0.75, t), k: 0.6 + 0.25 * b, o: 0, h: a * 7 + b * 8 }; },
  plait(u, v) { const x = ((u * 2) % 1) - 0.5, t = (v * 9 + (u < 0.25 || u > 0.75 ? 0.5 : 0) + Math.abs(x) * 1.6) % 1, h = Math.sin(Math.PI * t) ** 0.6, s = (0.25 + 0.7 * h) * (0.72 + 0.4 * fb(u * 40 + v * 60, v * 20)); return { r: s, g: s, b: s, m: H[(Math.floor(u * 60) * 733) & 65535] > 0.5 ? 1 : 0, k: 0.45, o: 0, h: h * 9 }; },
  skin(u, v) { const s = 0.955 + 0.07 * fb(u * 22, v * 30); return { r: s, g: s * (0.99 + 0.02 * fb(u * 6, v * 6)), b: s, m: 0, k: 0.62, o: 0, h: fb(u * 60, v * 90, 2) * 0.22 }; },
};

const cache = {};
/** The shared sheet. size = its width: 2048 for desktops, 1024 for phones. */
export function sheet(size = 2048) {
  if (cache[size]) return cache[size]; const S = size / SHEET[0], W = size, Hh = Math.round(SHEET[1] * S), n = W * Hh, C = new Uint8ClampedArray(n * 4).fill(255), M = new Uint8ClampedArray(n * 4), E = new Float32Array(n), Z = new Float32Array(n); for (let i = 0; i < M.length; i += 4) { M[i + 1] = 200; M[i + 3] = 255; }
  const put = (name, fn, depth) => { const [x, y, w, h] = PIXELS[name].map((v) => Math.round(v * S)); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const o = fn((i + 0.5) / w, 1 - (j + 0.5) / h), q = (y + j) * W + x + i, k = q * 4, z = weave(i, j) * (o.o === 1 ? 0 : 1); C[k] = 255 * (o.r + z); C[k + 1] = 255 * (o.g + z); C[k + 2] = 255 * (o.b + z); M[k] = 255 * o.m; M[k + 1] = 255 * o.k; M[k + 2] = 255 * o.o; E[q] = o.h; Z[q] = depth; } };
  for (const [name, fn] of Object.entries(CLOTH)) put(name, fn, name === 'hair' || name === 'plait' ? 0.42 : name === 'skin' ? 0.5 : 0.85);
  // folds to normals, inside each drawing only
  const N = new Uint8ClampedArray(n * 4); for (let q = 0; q < n; q++) { const i = q % W, d = Z[q] * S, l = i ? q - 1 : q, r = i < W - 1 ? q + 1 : q, u = q >= W ? q - W : q, b = q < n - W ? q + W : q, f = (p) => (Z[p] === Z[q] ? E[p] : E[q]), dx = (f(l) - f(r)) * d, dy = (f(b) - f(u)) * d, len = Math.hypot(dx, dy, 1), k = q * 4; N[k] = 127.5 + 127.5 * dx / len; N[k + 1] = 127.5 + 127.5 * dy / len; N[k + 2] = 127.5 + 127.5 / len; N[k + 3] = 255; }
  const tex = (D, srgb) => { const c = document.createElement('canvas'); c.width = W; c.height = Hh; c.getContext('2d').putImageData(new ImageData(D, W, Hh), 0, 0); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  return (cache[size] = { map: tex(C, true), mask: tex(M), normal: tex(N), size });
}
