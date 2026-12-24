// Tools for the ground of the St Aloysius campus: its two sets of axes, and level areas and roads laid over the surveyed slope. Pure numbers, no drawing.
/** The high school's own axes: s runs along its front to the south-east (compass 148), t to the north-east, away from the yard. Zero is the inner corner of the north wing's roof on the satellite picture. Everything else uses e (east) and n (north). */
export const O = [-24.97, -108.23], A = [Math.sin(148 * Math.PI / 180), Math.cos(148 * Math.PI / 180)], T = [-A[1], A[0]], YAW = Math.atan2(A[1], A[0]);
/** Level of the high school yard. ESTIMATED, about 3 m either way: Street View puts the college gate and Light House Hill Road at 74 m (33 here); the satellite survey, before terrain.js takes it down, gives 28 to 29 for the yard
 *  and reads 1 to 8 m low on the hilltop roads beside it; and from the school tower the roof of the court building (about 52) stands at the level of the eye, 23.7 m above the yard. */
export const YARD = 29.5;
export const world = (s, t) => [O[0] + s * A[0] + t * T[0], O[1] + s * A[1] + t * T[1]], local = (e, n) => [(e - O[0]) * A[0] + (n - O[1]) * A[1], (e - O[0]) * T[0] + (n - O[1]) * T[1]];
export const inside = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
/** Distance from a point to a line piece, and how far along it. */
export const seg = (a, b, x, y) => { const u = b[0] - a[0], v = b[1] - a[1], k = Math.max(0, Math.min(1, ((x - a[0]) * u + (y - a[1]) * v) / (u * u + v * v))); return [Math.hypot(a[0] + u * k - x, a[1] + v * k - y), k]; };
/** Distance from an outline: 0 inside it, 99 where it does not matter. */
export const off = (P, far = 14) => { const x0 = Math.min(...P.map((p) => p[0])) - far, x1 = Math.max(...P.map((p) => p[0])) + far, y0 = Math.min(...P.map((p) => p[1])) - far, y1 = Math.max(...P.map((p) => p[1])) + far; return (x, y) => { if (x < x0 || x > x1 || y < y0 || y > y1) return 99; if (inside(P, x, y)) return 0; let d = 99; for (let i = 0; i < P.length; i++) d = Math.min(d, seg(P[i], P[(i + 1) % P.length], x, y)[0]); return d; }; };
/** Distance from the middle of a road [[e, n, height], ...] and the road's height there. */
export const along = (R, x, y) => { let d = 99, h = 0; for (let i = 0; i < R.length - 1; i++) { const [q, k] = seg(R[i], R[i + 1], x, y); if (q < d) { d = q; h = R[i][2] + (R[i + 1][2] - R[i][2]) * k; } } return [d, h]; };
/** A piece of ground with its own height. P: outline in e, n. h: a number, or a function of e, n. ease: metres over which it runs out into the slope. Later areas lie over earlier ones; wide ones (ease above 5) are laid first. */
export const flat = (P, h, ease = 3) => ({ P, d: off(P), h: typeof h === 'number' ? () => h : h, ease });
/** A road: its middle line with heights in e, n, and its full width. */
export const track = (R, wide, ease = 2.2) => { const x0 = Math.min(...R.map((p) => p[0])) - 14 - wide, x1 = Math.max(...R.map((p) => p[0])) + 14 + wide, y0 = Math.min(...R.map((p) => p[1])) - 14 - wide, y1 = Math.max(...R.map((p) => p[1])) + 14 + wide; return { P: R, d: (x, y) => (x < x0 || x > x1 || y < y0 || y > y1 ? 99 : Math.max(0, along(R, x, y)[0] - wide / 2 - 0.5)), h: (x, y) => along(R, x, y)[1], ease }; };
/** A lamp that is drawn somewhere else and burns at night, as src/env.js reads it: e, n and height of the light itself (src/env.js puts it 1.55 m along the arm). No picture shows which of them burn: ESTIMATED. */
export const burns = (e, n, H, k = 1, warm = false) => ({ e, n: n - 1.55, H, arm: 0, k, warm, basis: 'estimated' });
