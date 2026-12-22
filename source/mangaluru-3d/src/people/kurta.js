// Kurta and dupatta as worn in Mangaluru now: knee to calf length, straight with side slits, A-line, or a flared anarkali, over churidar, straight pants or wide pants.
// Looked at on 22 Dec 2026, nothing saved: street walk KS Rao Road (YouTube 5AsG_O7tcNM), market walk (qVt49vgnYZM), photos of college and public programmes; links in SOURCES.js.
import { add, unit, lerp, clamp, ss, bell } from './mesh.js';
import { CELL } from './atlas.js';
const PI = Math.PI, TAU = PI * 2, TOP = 0.86; // below this height the cloth hangs free of the hips
/** Half width, front and back of the hanging part at every height, for drawing it and for what lies on it. */
export function kurtaForm(outline, rec, seated) {
  const k = rec.top, ab = k.kind === 'abaya', o1 = outline(ab ? 0.022 : 0.011, ab ? 0.85 : 0.42), fl = Math.min(seated ? 0.02 : 1, k.flare ?? (ab ? 0.055 : 0.03)), y1 = k.len ?? 0.42, w0 = o1(PI / 2, 1)[0], f0 = o1(0, 1)[2], b0 = o1(PI, 1)[2], T = (y) => clamp((TOP - y) / 0.5, 0, 1.6), short = (k.len ?? 0) > 0.6, Ts = (y) => (short ? 0.014 / fl * clamp((0.9 - y) / 0.15) : 0) + clamp((0.78 - y) / 0.42, 0, 1.6); // at the sides it opens only below the hands
  const find = (a, y) => { let lo = 0, hi = 9; for (let q = 0; q < 16; q++) { const m = (lo + hi) / 2; if (o1(a, m)[1] < y) lo = m; else hi = m; } return o1(a, lo); };
  return { o1, y1, form: [(y) => (y >= TOP ? find(PI / 2, y)[0] : w0 + fl * Ts(y)), (y) => (y >= TOP ? find(0, y)[2] : f0 - fl * 0.75 * T(y)), (y) => (y >= TOP ? find(PI, y)[2] : b0 + fl * 0.65 * T(y))] };
}
/** Weights of cloth that hangs from the hips over walking legs: it follows the thighs; only the back panel is touched by the calves. */
export const loosely = (W, S1, free = 0.35) => (p) => { const l = W.skirt(p), y = p[1] / S1; if (y > 0.56) return l; const up = [p[0], 0.62 * S1, p[2]], T = W.skirt(up), k = ss(0.56, 0.42, y) * lerp(1, free, ss(-0.09, 0.09, p[2] / S1)), m = {}; for (const [b, w] of l) m[b] = (m[b] || 0) + w * (1 - k); for (const [b, w] of T) m[b] = (m[b] || 0) + w * k; return Object.entries(m).map(([b, w]) => [+b, w]).filter((e) => e[1] > 0.004); };
export function kurta(b, rec, { S, W, outline, near, far, body, seated, fold }) {
  const k = rec.top, ab = k.kind === 'abaya', { o1, y1, form: F } = kurtaForm(outline, rec, seated), nu = near ? 56 : far ? 8 : 24, nl = near ? 14 : far ? 2 : 6, nh = near ? 22 : far ? 3 : 8, slit = !ab && !far && k.slit ? k.slit : 0, wt = seated ? W.skirt : loosely(W, S([0, 1, 0])[1]), full = seated ? 0 : k.full || 0, sd = rec.seed % 9;
  // columns run once round from the middle of the back; the two side columns are there twice, so that front and back part at the slits
  const Q = nu / 4, cols = []; for (let i = 0; i <= nu; i++) { const a = (i / nu) * TAU - PI, side = i === Q ? -1 : i === 3 * Q ? 1 : 0; cols.push([a, i / nu, Math.abs(a) < PI / 2 - 1e-6 || side ? (side < 0 ? 1 : 0) : 1]); if (side) cols.push([a, i / nu, side < 0 ? 0 : 1]); } const cut = [Q, 3 * Q + 1], n = cols.length - 1, m = nl + nh, ys = 1.45 - y1; // third number: 1 = back panel
  const puff = !near && (k.len ?? 0) > 0.6 ? 0.01 : 0; b.on(CELL[body]); const id = b.grid(n, m, (i, j) => { const [a, u, bk] = cols[i], sn = Math.sin(a), cs = Math.cos(a); let p, y; const low = j < nl;
    if (low) { const t = 1 - j / nl; y = lerp(TOP, y1, t); const w = F[0](y), z = cs > 0 ? F[1](y) : F[2](y); p = [Math.sign(sn) * Math.abs(sn) ** 0.87 * w, y, Math.abs(cs) ** 0.87 * z]; } else { y = lerp(TOP, 1.45, (j - nl) / nh); let lo = 1, hi = 9; for (let q = 0; q < 18; q++) { const c = (lo + hi) / 2; if (o1(PI / 2, c)[1] < y) lo = c; else hi = c; } if (j === m) lo = 8.85; if (!ab) lo = Math.min(lo, 8.85 - (k.vee ? 1.5 : 0.95) * Math.exp(-((Math.abs(a) / (k.vee ? 0.36 : 0.6)) ** (k.vee ? 1.3 : 2)))); p = o1(a, lo); }
    const v = (y - y1) / ys, down = ss(TOP + 0.06, y1, y), N = unit([p[0] / 0.17, 0, p[2] / 0.12]), q = near ? 1 : 0.5, soft = full ? 0.5 + 0.5 * Math.sin(a * 11 + Math.sin(a * 3 + sd)) : 0; let h = q * (0.007 * Math.sin(a * 5 + 1.3 * Math.sin(a * 2 + sd)) * down + 0.006 * (fold(u, v) - 0.35) * ss(1, 0.8, v)) + puff * down + full * 0.028 * (soft - 0.35) * down * (far ? 0 : 1);
    p = add(p, N, h * (full ? lerp(1, ss(0.8, 0.6, y), Math.abs(sn) ** 4) : 1)); if (slit) { const o = ss(slit, y1, y) * bell(Math.abs(sn) - 1, 0.12); p[2] += (bk ? 0.018 : -0.018) * o; p[0] *= 1 - (bk ? 0.05 : 0.01) * o; } if (j === 0) p[1] += (near ? 0.004 : 0) * Math.sin(a * 7 + sd);
    const P = S(p); return [P, u, v, wt(P), full ? lerp(1, 0.86 + 0.14 * soft, down) : 1]; }, { close: true, skip: (i) => cut.includes(i) });
  for (const c of cut) for (let j = 0; j <= m; j++) { const y = j < nl ? lerp(y1, TOP, j / nl) : 1; if (!slit || y > slit) b.same[id[j * (n + 1) + c + 1]] = id[j * (n + 1) + c]; }
}
/** Hood lying on the back, pocket and cords of a hoodie. */
export function hood(b, rec, { S, W, near, front }) {
  const c = rec.top.color, w = (p) => W.trunk(p); b.ink(c, rec.top.color2, 'cloth').on(CELL.plain); const nu = near ? 30 : 12, nv = near ? 9 : 5;
  b.grid(nu, nv, (i, j) => { const a = (i / nu) * TAU, t = (j / nv) * TAU, bk = 0.5 - 0.5 * Math.cos(a), r = 0.017 + 0.024 * bk, R = 0.068 + 0.012 * bk, x = Math.sin(a) * (R + r * Math.cos(t)), z = 0.012 - Math.cos(a) * (R + 0.012 * bk + r * Math.cos(t)), y = 1.432 + r * (0.9 + 0.5 * bk) * Math.sin(t) - 0.03 * bk * ss(0.2, 1, Math.cos(t)) - 0.016 * (1 - bk), p = S([x, y, z]); return [p, i / nu, j / nv, w(p), 0.86 + 0.14 * Math.sin(t)]; }, { close: true });
  if (near && rec.fine) pouch(b, rec, { S, W, front }); if (near) { b.ink(c, c, 'cloth'); if (!rec.fine) b.grid(10, 3, (i, j) => { const x = lerp(-0.105, 0.105, i / 10) * lerp(1, 0.72, j / 3), y = 1.0 + 0.13 * (j / 3), p = front(y, x), q = S([p[0], y, p[2] - 0.02]); return [q, i / 10, j / 3, w(q), i === 0 || i === 10 || j === 3 ? 0.72 : 0.96]; }); b.ink('#d8d6ce', '#d8d6ce', 'cloth').on(CELL.blank); for (const g of [-1, 1]) b.tube([1.385, 1.33, 1.27].map((y) => { const p = front(y, g * 0.03), q = S([g * 0.03, y, p[2] - 0.016]); return { p: q, a: 0.0024, w: w(q) }; }), rec.fine ? 10 : 5); }
}

/** The pouch pocket of a hoodie seen from close by: slanted openings with a hem, stitched edges, a little open where hands go in. */
function pouch(b, rec, { S, W, front }) {
  const c = rec.top.color, nx = 36, ny = 14; b.ink(c, c, 'cloth').on(CELL.plain);
  b.grid(nx, ny, (i, j) => { const e = (i / nx) * 2 - 1, t = j / ny, half = t < 0.35 ? 0.122 : lerp(0.122, 0.074, (t - 0.35) / 0.65), x = e * half, y = 0.985 + 0.17 * t, p = front(y, x), rim = Math.abs(e) > 0.93 || t > 0.95 || t < 0.04, seam = (Math.abs(e) > 0.86 && Math.abs(e) < 0.93) || (t > 0.88 && t < 0.95), gape = 0.012 * bell((Math.abs(e) - 0.97), 0.16) * ss(0.33, 0.5, t) * ss(1, 0.85, t), sag = 0.006 * Math.sin(e * 5 + 1) * Math.sin(t * Math.PI) + 0.004 * Math.sin(e * 9 + t * 7), q = S([p[0], y, p[2] - 0.019 - gape - sag * 0.6 - (seam ? -0.0016 : 0) + (rim && !gape ? 0.006 : 0)]); return [q, i / nx, t, W.trunk(q), seam ? 0.66 : Math.abs(e) > 0.985 && t > 0.35 ? 0.5 : 1]; });
}
