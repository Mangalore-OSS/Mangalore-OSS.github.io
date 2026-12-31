// Kadri Park, the inside: where everything lies. Only numbers, no drawing: read by draw.js, build.js, alive.js and src/route/fence.js.
// Measured in the park itself: u metres to the right of the way in, v metres along it from the main gate (0, 0) to the flagpole (v 120).
//
// HOW THE PLACES WERE FOUND
//   [sat]  the picture from the air (Google, looked at 2026-12-30): paths, basins, beds, crowns of trees. Fits the sighted flagpole within 2 m.
//   [sv]   Street View of May 2025 from the main gate and from two spots on NH 66: the flagpole (three bearings that cross) and the tall light mast before the fountain.
//   [vid]  videos of 2024 to 2026 (links in place.json): what things look like, not exactly where. What was put in place that way is ESTIMATED.
// Heights: the gate from the road (44.7); the fall to the north from Google's altitudes (gate 86 m, NH 66 81 to 82 m), its shape and the steps of the basins by eye: ESTIMATED.
export const GATE = [1186.5, 1375.5], U = [0.93, -0.367], V = [0.367, 0.93];
/** Park metres -> metres of the city, and back. */
export const at = (u, v) => [GATE[0] + u * U[0] + v * V[0], GATE[1] + u * U[1] + v * V[1]];
export const back = (e, n) => { const a = e - GATE[0], b = n - GATE[1]; return [a * U[0] + b * U[1], a * V[0] + b * V[1]]; };
const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Height of the ground, v metres from the gate. */
export const fall = (v) => 44.7 - 0.25 * ss(0, 36, v) - 0.3 * ss(36, 60, v) - 2.35 * ss(58, 110, v) - 0.4 * ss(108, 118, v) - 0.9 * ss(124, 180, v);

/** How much lower than at the gate the ground lies along Kadri Park Road, u metres from it: from the heights of the road. */
const ROADSIDE = [[-190, -1.6], [-160, -1.1], [-120, -0.8], [-80, -0.3], [-62, 0], [62, 0], [80, -0.25], [100, -0.6], [135, -1], [165, -1.5]];
export const roadside = (u) => { const L = ROADSIDE; if (u <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (u < L[i][0]) return L[i - 1][1] + (L[i][1] - L[i - 1][1]) * ss(L[i - 1][0], L[i][0], u); return L[L.length - 1][1]; };

/** Ring path [sat]: middle, half axes, width. It is a little longer than wide. ring(t): t from 0 at the south, on to the east. */
export const RING = { u: -0.5, v: 81.6, a: 43.2, b: 42, w: 3.4 };
export const ring = (t, off = 0) => [RING.u + (RING.a + off) * Math.sin(t), RING.v - (RING.b + off) * Math.cos(t)];
/** How far from the middle line of the ring, outside positive; good enough beside it. */
export const offRing = (u, v) => { const x = (u - RING.u) / RING.a, y = (v - RING.v) / RING.b, r = Math.hypot(x, y); return (r - 1) * Math.hypot(u - RING.u, v - RING.v) / (r || 1); };

/** Straight paths: [from, to, width]. The way in, and the four arms of the plaza [sat]. */
export const WAYS = { gate: [[-0.4, 1], [-0.9, 38], 5.2], south: [[-0.9, 41.2], [-1.6, 59.4], 2.7], west: [[-13.6, 79], [-42, 78], 2.6], east: [[10.2, 83.6], [41, 84], 2.6], north: [[-1.4, 107.6], [-1.7, 115], 2.8] };
/** The path round the fountain: outer and inner edge [sat]. */
export const OUTER = [[-10.1, 107.2], [5.1, 108.3], [6, 97.4], [9.2, 95.6], [10.2, 84.8], [9.9, 74.6], [6.3, 70.6], [5.8, 60], [-9, 59], [-10.8, 72], [-12.9, 72.8], [-13.6, 80.4], [-14.1, 91.2], [-13.8, 95.2], [-10.4, 96.2]];
export const INNER = [[-7.6, 104.5], [3.3, 105.6], [4.1, 97], [4.25, 93.9], [7.1, 93.2], [7.9, 83], [7.9, 76], [4.3, 74.2], [4.6, 70], [4.5, 64], [-6.8, 62.9], [-7.3, 72.4], [-10.6, 74.2], [-11.3, 81], [-12, 91.5], [-8.2, 93.4], [-7.4, 95.8]];
/** The three basins of the fountain: outline of the ledge, height of its top, sides without a ledge because the next basin up stands there. South is highest. */
export const BASINS = [
  { id: 's', p: [[-5.4, 64.4], [3.1, 65.4], [2.9, 75.7], [-5.6, 75.6]], top: 44.45, shut: [] },
  { id: 'm', p: [[-9.1, 75.6], [6.2, 75.8], [5.6, 91.5], [-10, 91.2]], top: 43.6, shut: [0] },
  { id: 'n', p: [[-5.9, 91.3], [2.7, 91.4], [1.9, 103.6], [-5.9, 102.9]], top: 42.8, shut: [0] },
];
export const LEDGE = 1.1, WATER = 0.2 /* below the ledge */, DEEP = 0.75;
/** Flagpole [sv]: about 73 m by three sight lines, 75 m by the reports. The flag: about 1.5 times as long as high, by eye. */
export const POLE = { u: -0.7, v: 119.6, foot: 41.42, top: 114.5, r: 0.62, r2: 0.2 }, FLAG = { h: 9.6, w: 14.4 };
export const PLATFORM = { p: [[-5.2, 115], [3.6, 115.2], [3.6, 120.7], [-5.2, 120.4]], up: 0.16 };
/** Tall light masts [sv] [vid]: the first stands between the path and the south basin. */
export const MASTS = [{ u: -0.9, v: 63.5, H: 28, crown: true }, { u: -9.7, v: 74.9, H: 17 }], CABINET = [-8.3, 74.9];

/** What sends the water up. k: ball, column (foaming), thin; H = height of the jet. What there is comes from [vid], the spot and the height are estimated. */
export const JETS = [
  { k: 'ball', b: 'm', u: -2.2, v: 84.4, r: 0.72, H: 1.75 },
  ...[[-5.2, 78], [2.2, 78.2]].map(([u, v]) => ({ k: 'column', b: 'm', u, v, H: 4.6 })),
  ...Array.from({ length: 5 }, (_, i) => ({ k: 'bell', b: 'm', u: -6.4 + i * 2.5, v: 76.5, H: 0.5 })),
  ...[[-7.4, 88.4], [3.4, 88.4], [3.8, 81.6], [-7.6, 82]].map(([u, v]) => ({ k: 'thin', b: 'm', u, v, H: 1 })),
  ...Array.from({ length: 16 }, (_, i) => ({ k: 'thin', b: 's', u: -1.3 + 1.9 * Math.sin(i * Math.PI / 8), v: 70.2 + 2.5 * Math.cos(i * Math.PI / 8), H: 1.7, lean: [-0.35 * Math.sin(i * Math.PI / 8), -0.35 * Math.cos(i * Math.PI / 8)] })),
  { k: 'column', b: 's', u: -1.3, v: 70.2, H: 3 },
  ...Array.from({ length: 19 }, (_, i) => { const t = (i / 18 - 0.5) * 2.5; return { k: 'thin', b: 'n', u: -2 + 2.7 * Math.sin(t), v: 100.8 - 2.6 * Math.cos(t), H: 1.5, lean: [-0.4 * Math.sin(t), 0.4 * Math.cos(t)] }; }),
  ...[[-4, 93.6], [0.8, 93.6]].map(([u, v]) => ({ k: 'column', b: 'n', u, v, H: 2.6 })),
];
/** Lamps under water: [basin, u, v]. */
export const GLOWS = [['m', -5.2, 78.9], ['m', 2.2, 79.1], ['m', -2.2, 86.4], ['m', -7, 87], ['m', 3.2, 87], ['s', -3.9, 67.2], ['s', 1.4, 67.6], ['s', -1.3, 73.6], ['n', -4.2, 95.4], ['n', 0.6, 95.4], ['n', -2, 101.4]];
/** Long beds beside the arms [sat]: [from, to, width, plants]; the plants from [vid]. */
export const BEDS = [[[12.4, 71.9], [35, 71.6], 2.2, 'orange'], [[11, 62.6], [23.4, 57.6], 2, 'yellow'], [[11.4, 95.3], [31, 95.2], 2.2, 'orange'], [[12, 101], [26, 105], 1.8, 'yellow'], [[-32, 86], [-17, 87.4], 1.8, 'orange'], [[-31, 71.4], [-17, 70.6], 1.8, 'yellow'], [[-30.5, 103.1], [-17, 105.4], 1.8, 'red']];
/** Benches of brown slats: [u, v, u and v of the point they look at]. By eye from [vid]. */
export const BENCHES = [[12.6, 80.6, 9, 80.6], [-16.4, 82.4, -10, 82.4], [8.2, 66.6, 5, 66.6], [-11.2, 64.6, -7, 64.6], [15.4, 87.4, 15.4, 84], [-20.6, 75.4, -20.6, 78], [-5.2, 21, 0, 21], [-5.6, 30, 0, 30]];
/** Red blocks inside the main gate, and the cream path that crosses the way in there. By eye from [vid], width from [sat]. */
export const COURT = [[-9, 0.8], [6, 0.8], [6, 3.7], [13, 3.7], [13, 11], [-13, 11], [-13, 2]], CROSS = [[-24, 11], [24, 11], [24, 14.8], [-24, 14.8]];
export const GATEPOSTS = [[-2.35, -0.03], [2.29, 0.11]]; // as measured from the road (src/places/kadriparkmiddle)
/** Does a spot lie inside an outline? */
export const inside = (p, u, v) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > v) !== (p[j][1] > v) && u < (p[j][0] - p[i][0]) * (v - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
