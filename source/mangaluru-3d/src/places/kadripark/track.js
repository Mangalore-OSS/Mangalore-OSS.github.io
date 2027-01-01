// The toy train of Kadri Park: where its track lies, where it stops, its tunnel, its timetable. Only numbers, no drawing: read by draw.js, rails.js, train.js and the generator of the data.
// Metres of the park (u, v): plan.js. The train goes round clockwise, so the middle of the park is always on its right.
//
// HOW THE LINE WAS FOUND. Trees hide the track from the air, and nobody has it on a map.
//   A whole round was filmed from a coach by day (youtube JtQG5-mKgjM, looked at 2026-12-30): what passes on the left and on the right, second by second. Those things can be seen from the air or from the road:
//   0:59 main gate, 1:26 to 1:50 open ground with the stage on the right, 2:02 small white house on the left, 2:32 pond on the left, 3:26 fence of NH 66 on the left, 3:38 behind the flagpole, 4:14 playground on the right,
//   4:56 to 5:09 the tunnel, 5:40 bend, 5:50 fence of Kadri Park Road on the left, 6:36 a pillar of lattice blocks and a stair on the right, 6:48 the station. At 2.5 m/s every one of them comes out where it stands, within some 15 s; it is kept inside the outline that the map gives the park.
//   So the line is right within some 5 m near the road, the stage and the gate, and within some 10 to 15 m on the west, north and east side: ESTIMATED. So are all heights, the gauge and the sizes of the train.
import { at, fall, roadside } from './plan.js';

const POINTS = [[7, 6.3], [-1, 6.3], [-13, 5], [-33, 2.9], [-53, 3.7], [-73, 6], [-93, 9], [-113, 13.4], [-130, 18.6], [-143, 24.8], [-154, 32], [-162.5, 42], [-166, 55], [-166, 72], [-162, 90], [-153, 105], [-143.5, 118], [-138.5, 131], [-133.5, 143], [-124, 152], [-110, 156], [-90, 157.3], [-50, 157], [0, 156], [50, 155.3], [92, 155.3], [114, 153], [127, 146], [133.5, 133], [138, 117], [142, 100], [146.5, 82], [151, 64], [153.5, 49], [150.5, 38.8], [141, 31.8], [126, 26.8], [104, 21.4], [83, 16.6], [62, 11.9], [49, 9], [38, 7.4], [24, 6.6]];
const n = POINTS.length, raw = [];
for (let i = 0; i < n; i++) { // centripetal Catmull-Rom
  const p = [-1, 0, 1, 2].map((k) => POINTS[(i + k + n) % n]), t = [0]; for (let k = 1; k < 4; k++) t.push(t[k - 1] + Math.sqrt(Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1])));
  const L = (a, b, x, y, q) => [0, 1].map((j) => (a[j] * (y - q) + b[j] * (q - x)) / (y - x)); for (let k = 0; k < 40; k++) { const q = t[1] + (t[2] - t[1]) * k / 40, A = L(p[0], p[1], t[0], t[1], q), C = L(p[1], p[2], t[1], t[2], q), D = L(p[2], p[3], t[2], t[3], q); raw.push(L(L(A, C, t[0], t[2], q), L(C, D, t[1], t[3], q), t[1], t[2], q)); }
}
let len = 0; const sums = raw.map((q, i) => { const v = len, r = raw[(i + 1) % raw.length]; len += Math.hypot(r[0] - q[0], r[1] - q[1]); return v; });
/** Metres once round, number of points on the line, metres between them. s counts from the place where the front of the engine stops. */
export const ROUND = len, N = Math.round(len * 2), STEP = len / N;
const mod = (i, m) => ((i % m) + m) % m, turn = (a) => Math.atan2(Math.sin(a), Math.cos(a)), soft = (f, r) => f.map((_, i) => { let s = 0; for (let k = -r; k <= r; k++) s += f[mod(i + k, N)]; return s / (2 * r + 1); });
let P = []; for (let i = 0, j = 0; i < N; i++) { const s = i * STEP; while (j < raw.length - 1 && sums[j + 1] <= s) j++; const a = raw[j], b = raw[(j + 1) % raw.length], q = (s - sums[j]) / ((sums[j + 1] ?? len) - sums[j]); P.push([a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q]); }
{ const U = soft(P.map((p) => p[0]), 6), V = soft(P.map((p) => p[1]), 6); P = U.map((u, i) => [u, V[i]]); } // no corner sharper than a small engine takes
/** The line in metres of the park, a point every half metre. */
export const LINE = P; const E = P.map(([u, v]) => at(u, v)), W = E.map((_, i) => { const a = E[mod(i - 1, N)], b = E[mod(i + 1, N)]; return Math.atan2(b[0] - a[0], b[1] - a[1]); });
const bend = soft(W.map((_, i) => turn(W[mod(i + 1, N)] - W[mod(i - 1, N)]) / (2 * STEP)), 5);
/** Top of the rails over the ground, gauge: ESTIMATED. */
export const RAIL = 0.14, GAUGE = 0.61;
/** Height of the ground of the park, also outside the ring: like the road along its south side, falling to the north. */
export const land = (u, v) => fall(v) + roadside(u);
const Y = soft(P.map(([u, v]) => land(u, v) + RAIL), 50); // the slope to the north spread over a longer way: an engine like this climbs no steep bank. The ground beside the track follows it (draw.js)
/** Where one is s metres along: e, n, y (top of the rails), h (compass, radians), k (bend, 1/m, plus: to the right). */
export const on = (s, q = {}) => { const f = mod(s, len) / STEP, i = Math.floor(f) % N, j = (i + 1) % N, t = f - Math.floor(f); q.e = E[i][0] + (E[j][0] - E[i][0]) * t; q.n = E[i][1] + (E[j][1] - E[i][1]) * t; q.y = Y[i] + (Y[j] - Y[i]) * t; q.h = W[i] + turn(W[j] - W[i]) * t; q.k = bend[i] + (bend[j] - bend[i]) * t; return q; };
/** The nearest point of the track: s, and d metres from its middle. */
export const near = (u, v) => { let b = 0, d = 1e9; for (let i = 0; i < N; i++) { const q = (P[i][0] - u) ** 2 + (P[i][1] - v) ** 2; if (q < d) { d = q; b = i; } } return { s: b * STEP, d: Math.sqrt(d) }; };
/** Is this spot within r metres of the track? Quick, for questions about thousands of plants. */
const cells = new Set(); for (const [u, v] of P) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) cells.add((Math.floor(u / 6) + a) * 4096 + Math.floor(v / 6) + b);
export const onTrack = (u, v, r = 2.2) => cells.has(Math.floor(u / 6) * 4096 + Math.floor(v / 6)) && near(u, v).d < r;

const sAt = (u, v) => near(u, v).s;
/** The tunnel: about 30 m, because the coach was inside for 12 to 13 s. Clear width and height by eye from its mouth. */
export const TUNNEL = (() => { const a = sAt(138.8, 114); return { a, b: a + 30, w: 2.5, h: 2.9, thick: 0.42 }; })();
/** The way in from the main gate crosses the track here. */
export const CROSSING = sAt(-0.4, 6.3);

/** Engine and coaches: metres over the buffers, and between them. ESTIMATED from people beside them; six coaches can be told apart, there may be more. */
export const ENGINE = 4.5, COACH = 4.1, GAP = 0.35, COACHES = 6, TRAIN = ENGINE + COACHES * (COACH + GAP);
/** Middle of coach i (0 is behind the engine), metres behind the front of the engine. */
export const middle = (i) => ENGINE + GAP + i * (COACH + GAP) + COACH / 2;

/** Hours: a visitor's page of 2019 gives Monday to Saturday 16 to 19 h, on Sundays the whole day. No newer source was found: ESTIMATED. The whole day is taken as 10 to 19 h. */
export const HOURS = (day) => (day === 0 ? [10, 19] : [16, 19]);
/** Metres per second as in the video; how it speeds up and slows down; how long it stands at the station. */
export const PACE = 2.45, SLOWLY = 1.5, GO = 0.22, BRAKE = 0.32, STAND = 75;
/** Fastest at s: slower over the crossing at the gate, in sharp bends and before the station. */
export const most = (s) => { const q = mod(s, len), c = Math.abs(turn((q - CROSSING) / len * 2 * Math.PI)) * len / 2 / Math.PI; return Math.min(PACE, c < 9 ? SLOWLY : 9, Math.sqrt(0.42 / Math.max(1e-3, Math.abs(on(q).k))), len - q < 60 ? 1.7 : 9); };
/** Where it sounds its horn: before the crossing, the small white house, the tunnel, the station. */
export const HORNS = [Math.max(3, CROSSING - 7), sAt(-128, 18), TUNNEL.a - 24, len - 62];
/** The station east of the main gate, in metres of the park. ESTIMATED: what there is and in which order comes from the two videos, the roof at u 28 to 38 from the air. */
export const STATION = {
  hall: [[25.2, 9.6], [40.4, 11.2], [40.7, 8.9], [25.4, 7.9]], // the row of pillars north of the track
  beams: [6.2, 16.4], // u of the pergola over the engine
  portal: 21.6, // u of the beam with a tiled roof across the track
  wall: [18, 41], // u of the low wall between the track and the fence of the road
  stair: [43, 48.5], // u of the stair and the pillar of lattice blocks
};
/** Where trees stand close together, as seen from the air, and what lies open among them: red earth of the stage, the west garden and the playground, the green shed, the pond, houses. In metres of the park. */
export const WOOD = [[-172, 32], [-160, 26], [-134, 16], [-93, 7], [-62, 3.5], [62, 9.5], [83, 15], [111, 21], [134, 26], [168, 33], [172, 168], [-150, 167], [-198, 150], [-196, 60]];
export const OPEN = { stage: [[-134, 20], [-76, 12], [-76, 34], [-104, 46], [-134, 46]], garden: [[-136, 60], [-118, 42], [-93, 38], [-82, 58], [-84, 112], [-100, 130], [-116, 122], [-133, 96]], play: [[80, 72], [120, 72], [120, 122], [86, 132]], shed: [[72, 26], [79, 26], [82, 46], [108, 46], [108, 66], [74, 66]], house: [[-162, 14], [-145, 14], [-145, 27], [-162, 27]], pond: [[-184, 114], [-150, 112], [-139, 128], [-142, 144], [-168, 158], [-186, 146]] };
/** The pond in the north-west, seen from the air: round, with a wall across it; the train passes it on its left. Its rim is pale; how deep the water stands below it: ESTIMATED. */
export const POND = { water: 39.3, rim: [[-181, 138], [-179.5, 146], [-175.5, 151.5], [-169, 154], [-160, 154.5], [-151.5, 152], [-145.5, 147.5], [-143, 142], [-143.5, 132], [-146.5, 124], [-152, 118], [-160, 115.5], [-168, 118], [-174, 124], [-177, 129]], across: [[-176.5, 128.5], [-143.3, 141]] };
