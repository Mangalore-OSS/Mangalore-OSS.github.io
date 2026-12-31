// What the places along Kadri Road share: positions along its divider, kerbs, pavers, shrubs, boards on frames. The house builders are those of Kambala Road.
import { setSeed, rr, pick, bush, spot, word, groundHeight, BY } from '../kambalaroad1/kit.js';
import { kerb, paving } from '../../route/shape.js';
import { MAIN } from './line.js';
export * from '../kambalaroad1/kit.js';
export const m = MAIN.at;
export const shrubs = (P, s0, s1, t0, t1, N, r0, r1, kinds, lift = 0) => { for (let i = 0; i < N; i++) { const [e, n] = m(rr(s0, s1), rr(t0, t1)), r = rr(r0, r1); bush(P, e, groundHeight(e, n) + lift, n, r, { h: r * 1.35, kind: pick(kinds), N: 18, tone: rr(0.7, 1.05) }); } };
export const paved = (k, s0, s1, t0, t1, mat, c, lift = 0.05) => { k.frame(0, 0, 0, 0); for (let s = s0; s < s1; s += 24) { const e = Math.min(s1, s + 24); paving(k, mat, MAIN.run(s, e, t0, 4), MAIN.run(s, e, t1, 4), lift, c); } };
/** Kerb t metres beside the divider, right of it where t is above 0. */
export const edge = (k, s0, s1, t, colors = BY) => { k.frame(0, 0, 0, 0); const P = MAIN.run(s0, s1, t); kerb(k, t > 0 ? P : P.reverse(), { h: 0.2, colors }); };
/** Work at s, t, looking at the road. */
export const by = (k, s, t, f) => spot(k, ...m(s, t), MAIN.way(s) + (t > 0 ? -90 : 90), f);
/** Large board on a steel frame that looks along the compass angle deg, or at the road. */
export const hoarding = (k, S, s, t, w, h, y, text, o = {}) => spot(k, ...m(s, t), o.deg ?? MAIN.way(s) + (t > 0 ? -90 : 90), () => { word(S, k, -w / 2, y, 0, w, h, text, o); for (let u = -w / 2 + 0.4; u < w / 2; u += 1.8) { k.box('metal', u, o.y0 ?? 0, -0.42, 0.08, h + y - (o.y0 ?? 0), 0.08, '#565c60'); k.tube('metal', [[u, y + h * 0.8, -0.42], [u, o.y0 ?? 0, -2]], 0.045, '#565c60', 5); } });
/** Red bands across the grey blocks of a footpath, every step metres. */
export const bands = (k, s0, s1, t0, t1, step = 4.4) => { for (let s = s0; s < s1 - 0.6; s += step) paved(k, s, s + 0.55, t0, t1, 'paver', '#b8584a', 0.09); };
/** Glass wall with frames: from x0 to x1, y0 to y1, a post every dx and a bar every dy. */
export const glazed = (k, x0, x1, y0, y1, dx, dy, c, f, z = 0) => { k.box('glass', x0, y0, z, x1 - x0, y1 - y0, 0.05, c); for (let x = x0; x <= x1 + 0.01; x += dx) k.box('acp', x - 0.03, y0, z + 0.03, 0.06, y1 - y0, 0.07, f); for (let y = y0; y <= y1 + 0.01; y += dy) k.box('acp', x0, y - 0.03, z + 0.03, x1 - x0, 0.06, 0.07, f); };
/** Square pillars at xs. */
export const cols = (k, xs, h, z, w, c) => { for (const x of xs) k.box('plaster', x, -0.5, z, w, h + 0.5, w, c); };
export { setSeed, rr, pick, bush, spot, word, groundHeight };
