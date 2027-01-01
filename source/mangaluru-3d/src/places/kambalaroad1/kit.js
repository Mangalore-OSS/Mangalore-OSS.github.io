// What the three streets between Kudroli and Temple Square share: one builder for shop houses, kerbs, pavers, stalls, the old-style lamps of Car Street. Sizes were read from pictures: ESTIMATED.
import { block, spot, word, slope, cylinder, rr, pick, setSeed, groundHeight } from '../balmattaroad/parts.js';
import { kerb, bush, plate, paving, arch } from '../../route/shape.js';
import { MAIN } from './line.js';
export const m = MAIN.at, BY = ['#2b2b26', '#c2a045'], DARK = ['#4a463c', '#a8863a'];
/** A shop house from its measures in place.json and o (see block() in balmattaroad/parts.js); more(k, S, [L, d, H], P, b) adds what only this house has. */
export const house = (k, S, b, P, seed, o, more) => { const N = b.fl + 1, r = block(k, S, b, { seed, N, g: b.gh, F: b.fh, wall: '#ecebe5', trim: '#c9c6bd', bays: 3.4, kind: ['w', 'w', 'b'], roof: 'slab', ...o }); if (more) { more(k, S, r, P, b); } };
/** Plain body H high whose ground floor has openings for shops: [x, width, height], ...; ys: windows of these heights in both end walls. */
export const body = (k, L, d, H, c, holes, ys = [], mat = 'plaster') => { const h = Math.max(...holes.map((q) => q[2])); k.box(mat, 0, h, -d, L, H - h, d, c); k.box(mat, 0, -1, -d, L, h + 1, d - 2.5, c); k.box('conc', 0, -1, -2.5, L, 1, 2.5, '#8b8275'); let x = 0; for (const [a, w, t] of holes) { if (a > x) k.box(mat, x, 0, -2.5, a - x, h, 2.5, c); if (t < h) k.box(mat, a, t, -2.5, w, h - t, 2.5, c); x = a + w; } if (x < L) k.box(mat, x, 0, -2.5, L - x, h, 2.5, c);
  for (const y of ys) for (let z = 1.2; z < d - 1.6; z += 3.1) for (const u of [-0.07, L]) { k.box('wood', u, y - 0.08, -z - 1.38, 0.07, 1.46, 1.46, '#7a6a56'); k.box('glass', u < 0 ? -0.1 : L + 0.05, y, -z - 1.3, 0.05, 1.3, 1.3, '#4a565c'); } };
/** Boards over the shops: [text, ground, letters, trade], ... */
export const shops = (...L) => ({ shops: L });
export const shrubs = (P, s0, s1, t0, t1, N, r0, r1, kinds, lift = 0) => { for (let i = 0; i < N; i++) { const [e, n] = m(rr(s0, s1), rr(t0, t1)), r = rr(r0, r1); bush(P, e, groundHeight(e, n) + lift, n, r, { h: r * 1.35, kind: pick(kinds), N: 18, tone: rr(0.7, 1.05) }); } };
export const paved = (k, s0, s1, t0, t1, mat, c, lift = 0.05) => { k.frame(0, 0, 0, 0); for (let s = s0; s < s1; s += 24) { const e = Math.min(s1, s + 24); paving(k, mat, MAIN.run(s, e, t0, 4), MAIN.run(s, e, t1, 4), lift, c); } };
/** Kerb t metres beside the middle, right of it where t is above 0. */
export const edge = (k, s0, s1, t, colors = BY) => { k.frame(0, 0, 0, 0); const P = MAIN.run(s0, s1, t); kerb(k, t > 0 ? P : P.reverse(), { h: 0.2, colors }); };
/** Work at s, t, looking at the road. */
export const by = (k, s, t, f) => spot(k, ...m(s, t), MAIN.way(s) + (t > 0 ? -90 : 90), f);
/** Large board on a steel frame that looks along the compass angle deg, or at the road. */
export const hoarding = (k, S, s, t, w, h, y, text, o = {}) => spot(k, ...m(s, t), o.deg ?? MAIN.way(s) + (t > 0 ? -90 : 90), () => { word(S, k, -w / 2, y, 0, w, h, text, o); for (let u = -w / 2 + 0.4; u < w / 2; u += 1.8) { k.box('metal', u, o.y0 ?? 0, -0.42, 0.08, h + y - (o.y0 ?? 0), 0.08, '#565c60'); k.tube('metal', [[u, y + h * 0.8, -0.42], [u, o.y0 ?? 0, -2]], 0.045, '#565c60', 5); } });
/** Stall of crates under a cloth, w wide. */
export const stall = (k, w, cloth, goods = ['#d98a2b', '#c9b23a', '#5f8a3a', '#b5502c'], y = 2.3) => { for (const x of [0, w]) for (const z of [0, 2]) k.tube('wood', [[x, 0, z], [x, y - z * 0.12, z]], 0.035, '#8a7350', 5); slope(k, 'sheet', -0.2, w + 0.2, y - 0.25, 2.2, y, -0.1, 0.03, cloth); for (let x = 0.1; x < w - 0.4; x += 0.62) for (let j = 0; j < 2; j++) { const c = pick(goods); k.box('wood', x, 0, 0.4 + j * 0.75, 0.55, 0.42 + (1 - j) * 0.3, 0.6, pick(['#6b5a3e', '#3d5a8a', '#7b6a48'])); for (let i = 0; i < 7; i++) cylinder(k, 'plaster', x + rr(0.08, 0.47), 0.42 + (1 - j) * 0.3, 0.48 + j * 0.75 + rr(0, 0.44), 0.1, 0.05, 0.13, c, 7); } };
/** Black post with a turned brown foot, a small cross bar with ornaments and one hanging lamp towards the road, as they stand along Car Street. */
export const oldLamp = (k, s, t) => by(k, s, t, () => { cylinder(k, 'metal', 0, 0, 0, 0.34, 0.3, 0.35, '#4a3226', 12); cylinder(k, 'metal', 0, 0.35, 0, 0.2, 0.24, 0.5, '#5a3d2d', 12); cylinder(k, 'metal', 0, 0.85, 0, 0.26, 0.14, 0.3, '#4a3226', 12); cylinder(k, 'metal', 0, 1.15, 0, 0.12, 0.1, 2.3, '#5a3d2d', 10); cylinder(k, 'metal', 0, 3.45, 0, 0.1, 0.06, 4.1, '#22252a', 10); k.box('metal', -0.62, 3.5, -0.03, 1.24, 0.07, 0.06, '#8a6a3c'); for (const x of [-0.45, 0, 0.45]) cylinder(k, 'metal', x, 3.57, 0, 0.09, 0.03, 0.2, '#a5814a', 8);
  k.tube('metal', [[0, 7.5, 0], [0, 7.95, 0.25], [0, 8.05, 0.8], [0, 7.95, 1.25]], 0.045, '#22252a', 6); cylinder(k, 'metal', 0, 7.62, 1.25, 0.42, 0.12, 0.3, '#1d2024', 14); cylinder(k, 'lit', 0, 7.55, 1.25, 0.24, 0.34, 0.08, '#f6ecd2', 14); });
/** Two dark bollards. */
export const posts = (k, s, t) => { for (const u of [-0.5, 0.5]) by(k, s + u, t, () => { cylinder(k, 'metal', 0, 0, 0, 0.09, 0.08, 0.85, '#23262a', 10); cylinder(k, 'metal', 0, 0.85, 0, 0.1, 0.03, 0.1, '#23262a', 10); }); };
/** A row of open galleries: floors with a full parapet in band and dark behind, n posts. */
export const gallery = (k, L, g, F, N, band, back, n, z = 1.3, h = 1) => { for (let f = 1; f < N; f++) { const y = g + (f - 1) * F; k.box('dark', 0.2, y + 0.2, 0.01, L - 0.4, F - 0.4, 0.03, back); k.box('conc', 0, y - 0.12, 0, L, 0.2, z, band); k.box('plaster', 0, y, z - 0.12, L, h, 0.12, band); for (let i = 0; i < n; i++) { const x = (i + 0.5) * L / n; k.box('wood', x - 0.5, y + 0.2, 0.03, 1, 2.1, 0.05, i % 3 ? '#6e4a34' : '#d9d2bf'); } for (let i = 0; i <= n / 2; i++) k.box('plaster', Math.min(L - 0.3, i * 2 * L / n), y, z - 0.3, 0.3, F, 0.28, '#e8d9a0'); } };
/** Ledges of concrete over the windows of floors 1 to N. */
export const ledges = (k, L, g, F, N, n, c) => { for (let f = 1; f < N; f++) for (let i = 0; i < n; i++) k.box('conc', (i + 0.12) * L / n, g + (f - 1) * F + 2.35, 0, L / n * 0.76, 0.12, 0.65, c); };
/** Sheets on posts over a flat roof. */
export const shed = (k, L, d, H, c = '#8b8d8c', h = 2.2) => { slope(k, 'sheet', -0.8, L + 0.8, H + h, 1, H + h + 0.7, -d, 0.06, c); for (let x = 0.2; x <= L; x += (L - 0.4) / 4) k.tube('metal', [[x, H, 0], [x, H + h, 0]], 0.05, '#6c7072', 5); };
export { arch, plate, bush, spot, word, slope, cylinder, rr, pick, setSeed, groundHeight };
export * from '../balmattaroad/parts.js';
