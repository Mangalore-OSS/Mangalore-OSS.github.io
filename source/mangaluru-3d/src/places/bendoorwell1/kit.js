// What the places along Balmatta Road from the fork with Kadri Road to Collector's Gate Circle share: positions along its divider, kerbs, pavers, shrubs, boards, clipped hedges and walls. The house builders are those of Kambala Road and Kadri Road.
import { rr, pick, bush, spot, word, groundHeight, slope, BY } from '../kambalaroad1/kit.js';
import { kerb, paving } from '../../route/shape.js';
import { MAIN } from './line.js';
export * from '../kambalaroad1/kit.js';
export { glazed, cols } from '../kadriroad1/kit.js';
export const m = MAIN.at;
export const shrubs = (P, s0, s1, t0, t1, N, r0, r1, kinds, lift = 0) => { for (let i = 0; i < N; i++) { const [e, n] = m(rr(s0, s1), rr(t0, t1)), r = rr(r0, r1); bush(P, e, groundHeight(e, n) + lift, n, r, { h: r * 1.35, kind: pick(kinds), N: 18, tone: rr(0.7, 1.05) }); } };
export const paved = (k, s0, s1, t0, t1, mat, c, lift = 0.05) => { k.frame(0, 0, 0, 0); for (let s = s0; s < s1; s += 24) { const e = Math.min(s1, s + 24); paving(k, mat, MAIN.run(s, e, t0, 4), MAIN.run(s, e, t1, 4), lift, c); } };
/** Kerb t metres beside the divider, right of it where t is above 0. */
export const edge = (k, s0, s1, t, colors = BY) => { k.frame(0, 0, 0, 0); const P = MAIN.run(s0, s1, t); kerb(k, t > 0 ? P : P.reverse(), { h: 0.2, colors }); };
/** Work at s, t, looking at the road. */
export const by = (k, s, t, f) => spot(k, ...m(s, t), MAIN.way(s) + (t > 0 ? -90 : 90), f);
/** Large board on a steel frame that looks along the compass angle deg, or at the road. */
export const hoarding = (k, S, s, t, w, h, y, text, o = {}) => spot(k, ...m(s, t), o.deg ?? MAIN.way(s) + (t > 0 ? -90 : 90), () => { word(S, k, -w / 2, y, 0, w, h, text, o); for (let u = -w / 2 + 0.4; u < w / 2; u += 1.8) { k.box('metal', u, o.y0 ?? 0, -0.42, 0.08, h + y - (o.y0 ?? 0), 0.08, '#565c60'); k.tube('metal', [[u, y + h * 0.8, -0.42], [u, o.y0 ?? 0, -2]], 0.045, '#565c60', 5); } });
/** Pieces along the road from s0 to s1, each about step long: f gets the length of the piece and its number; x runs along it, z towards the road. */
export const along = (k, s0, s1, t, step, f) => { const n = Math.max(1, Math.round((s1 - s0) / step)), w = (s1 - s0) / n; for (let i = 0; i < n; i++) by(k, s0 + (i + 0.5) * w, t, () => f(w, i)); };
/** The bed of the divider: two kerbs, earth between them, half a metre to 1.5 m to each side. */
export const bed = (k, s0, s1, t, colors, c = '#86693f') => { for (const q of [-t, t]) edge(k, s0, s1, q, colors); paved(k, s0, s1, -t + 0.1, t - 0.1, 'conc', c, 0.17); };
/** Clipped hedge in the divider, w wide and h high, with gaps [[from, to]]. */
export const hedge = (P, s0, s1, w, h, tones = [0.8, 1], gaps = []) => { for (let s = s0; s < s1; s += 0.62) { if (gaps.some(([a, b]) => s > a && s < b)) continue; for (const t of w > 1.6 ? [-w / 3, 0, w / 3] : [-w / 5, w / 5]) { const [e, n] = m(s + rr(-0.1, 0.1), t); bush(P, e, groundHeight(e, n) + 0.12, n, h * rr(0.62, 0.7), { h: h * rr(0.92, 1.04), kind: 'vine', N: 15, tone: rr(...tones) }); } } };
/** Tiled roof with two slopes over a front L wide and d deep: eave E, ridge R, gables to both sides. */
export const gabled = (k, L, d, E, R, o, a, b) => { slope(k, 'tile', -o, L + o, E, o, R, -d / 2, 0.12, a); slope(k, 'tile', -o, L + o, E, -d - o, R, -d / 2, 0.12, b); };
/** Police or advertising kiosk: a round drum with a box on it. */
export const kiosk = (k, S, s, t, deg, base, top, text) => spot(k, ...m(s, t), deg, () => { k.box('plaster', -0.75, 0, -0.75, 1.5, 1.05, 1.5, base); for (const x of [-0.7, 0.6]) for (const z of [-0.7, 0.6]) k.box('metal', x, 1, z, 0.1, 1.2, 0.1, '#e8eaea'); k.box('acp', -0.85, 2.1, -0.85, 1.7, 1.1, 1.7, top); word(S, k, -0.8, 2.25, 0.87, 1.6, 0.8, text, { bg: top, fg: '#ffffff' }); word(S, k, -0.7, 0.2, 0.77, 1.4, 0.7, 'DRIVE SLOW', { bg: '#e9d23c', fg: '#23262a' }); });
