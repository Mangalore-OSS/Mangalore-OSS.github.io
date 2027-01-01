// The outer parts of Kadri Park: loops of paths, stage, playground, exercise sheds, west garden, two small houses. Only numbers, no drawing: read by draw.js, outer.js, src/route/fence.js and the generator of the data.
// Metres of the park (u, v): plan.js.
//
// HOW THE PLACES WERE FOUND
//   [sat]  view from the air (Google, looked at 2026-12-30): roof and floor of the stage, the earth of the west garden with its clumps, two pits and the green roof of the playground, the pale roofs of the exercise sheds, pieces of the outer loop. Right within some 3 m.
//   [osm]  OpenStreetMap: the inner loop, which trees hide from the air.
//   [ride] a round filmed from the toy train (youtube JtQG5-mKgjM): what stands there and what it looks like; where, from the second in the film: right within some 5 to 15 m, ESTIMATED.
//   [tour] a walk through the park (youtube IO_IJdE5Aac) and visitors' photos on Google Maps of June to November 2025: playground, fence, sheds. ESTIMATED.
// Sizes and heights by eye: ESTIMATED.

import { inside } from './plan.js';
import { onTrack, OPEN, WOOD } from './track.js';

/** A bent line through all its points, a point about every `step` metres. */
const round = (p, step = 2.5) => { const o = [], n = p.length; for (let i = 0; i < n - 1; i++) { const [a, b, c, d] = [p[Math.max(0, i - 1)], p[i], p[i + 1], p[Math.min(n - 1, i + 2)]], m = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / step)); for (let j = 0; j < m; j++) { const t = j / m; o.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3))); } } o.push(p[n - 1]); return o; };
/** The paths. w: width; red: metres of red earth laid beside it, on the inner side (+ left of the line, - right of it); kerb: painted or bare. */
export const LOOPS = [
  { id: 'east', name: 'Kadri Park, outer path', w: 3.4, red: 1.3, kerb: true, p: round([[24, 12.9], [34, 14.6], [46, 16], [62, 19.4], [79, 23.6], [96, 28.4], [111, 36], [123, 48], [130, 63], [133.4, 82], [131, 101], [122, 121], [106, 139], [86, 147.4], [60, 148], [24, 147.4]]) },
  { id: 'north', name: 'Kadri Park, outer path', w: 3.4, red: 1.3, kerb: true, p: round([[24, 147.4], [-2, 147.2], [-28, 147], [-56, 146], [-72, 144.6], [-81, 139]]) },
  { id: 'west', name: 'Kadri Park, outer path', w: 3.4, red: 1.3, kerb: true, p: round([[-81, 139], [-84.4, 128], [-85, 112], [-84.6, 92], [-83.4, 72], [-84, 50], [-85, 33], [-82, 21.5], [-72, 15.6], [-58, 13.6], [-42, 12.9], [-24, 12.9]]) },
  { id: 'loop-east', name: 'Kadri Park, inner loop', w: 2.6, osm: true, p: round([[36, 16.6], [51, 28], [66.4, 56], [69.6, 83], [64.4, 108], [50, 129], [29, 144.6]]) },
  { id: 'loop-west', name: 'Kadri Park, inner loop', w: 2.6, osm: true, p: round([[-46, 14.6], [-54, 22], [-67, 37], [-76.4, 59], [-78, 80], [-73, 105], [-61, 127], [-42, 144.4]]) },
  { id: 'garden', name: 'Kadri Park, path round the west garden', w: 2.4, p: round([[-87, 35], [-99, 37.6], [-110, 45.6], [-121, 50], [-130, 59], [-134, 72], [-133.4, 88], [-126.5, 103.6], [-115.9, 117.1], [-102.8, 124], [-87, 122.4]]) },
  { id: 'play', name: 'Kadri Park, path along the playground', w: 5, kerb: true, p: round([[84.6, 27.4], [84.4, 45], [84, 70], [84, 100], [84, 126], [85, 145]]) },
  { id: 'arm-east', name: 'Kadri Park, paths of the plaza', w: 2.4, p: [[43.6, 84], [56, 83.6], [68, 83]] },
  { id: 'arm-west', name: 'Kadri Park, paths of the plaza', w: 2.4, p: [[-44.6, 78], [-60, 78.8], [-76.4, 79.6]] },
  { id: 'arm-far', name: 'Kadri Park, paths of the plaza', w: 2.4, p: [[-79.6, 79.8], [-81.6, 79.8]] },
];
const cells = new Map(); for (const L of LOOPS) for (let i = 1; i < L.p.length; i++) { const [a, b] = [L.p[i - 1], L.p[i]], key = new Set(); for (let t = 0; t <= 1; t += 0.25) for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) key.add((Math.floor((a[0] + (b[0] - a[0]) * t) / 6) + x) * 4096 + Math.floor((a[1] + (b[1] - a[1]) * t) / 6) + y); for (const c of key) { if (!cells.has(c)) cells.set(c, []); cells.get(c).push([a, b, L]); } }
/** How far a spot lies from the edge of the nearest path (below 0: on it), looked for up to 6 m; and which path. skip: the id of a path that does not count. */
export const beside = (u, v, skip) => { let d = 9, w = null; for (const [a, b, L] of cells.get(Math.floor(u / 6) * 4096 + Math.floor(v / 6)) || []) { if (L.id === skip) continue; const x = b[0] - a[0], y = b[1] - a[1], t = Math.max(0, Math.min(1, ((u - a[0]) * x + (v - a[1]) * y) / (x * x + y * y))), q = Math.hypot(a[0] + x * t - u, a[1] + y * t - v) - L.w / 2; if (q < d) { d = q; w = L; } } return { d, path: w }; };

/** The stage: middle of its front edge, the way it looks (towards the seats), its size [sat]; the height of its roof from the road (Street View, src/places/kadriparkmiddle), the rest [ride]. */
export const STAGE = { u: -119.6, v: 31.9, to: [0.952, -0.306], w: 14, deep: 11, up: 1.05, wall: 3, eaves: 5.7, bow: 1.25, band: 1.4 };
/** Floor before the stage, and the red band across it that begins at the stage. */
export const FLOOR = [[-116.6, 39.4], [-105, 35], [-92.6, 28.6], [-84.6, 23.6], [-83.4, 17.4], [-97, 19], [-109, 20.4], [-121.6, 23]], BAND = [[-119, 31.7], [-86, 21.1], 1.9];
/** Small houses beside the track, seen from outside [ride]: the old yellow one on the right of the train, the white one with a barred veranda on its left (its outline from the road: kpmsmall in src/places/kadriparkmiddle). [middle, the point its front looks at, width, depth, height] */
export const OLD = { u: -140.6, v: 36, to: [-141, 20], w: 4.6, d: 3.8, h: 3 }, WHITE = { u: -153.2, v: 20.5, to: [-152.3, 26.4], w: 10.1, d: 5, h: 3.6 };

/** Exercise sheds: long pale roofs, open towards the path beside them [sat]: u of the posts, from v to v, how many roofs. */
export const SHEDS = [{ u: 74.3, a: 35.6, b: 68.2, n: 6 }, { u: 74.3, a: 110.2, b: 122.6, n: 2 }], SHED = { w: 5.2, h: 2.75 };
/** Playground: line of the coloured fence [tour], the strip laid with concrete inside it, two pits of earth with a kerb, open earth in the south [sat]. */
export const FENCE = [[89.2, 113.5], [88.9, 90], [88.9, 66], [89.4, 44.6], [94, 37.8], [106, 41]], STRIP = [[90.6, 108], [95, 108], [94.3, 62], [90.2, 62]], PITS = [[[101.6, 104.6], [108.5, 105], [110.1, 88.4], [102.6, 89.7]], [[101.8, 78.1], [109.1, 79], [109.2, 64.5], [102.8, 63.9]]], SAND = [[90.4, 60], [90.2, 45.4], [94.4, 39.4], [105, 42.4], [107, 49], [96, 50.2]];
/** The green roof [sat]: corners of its eaves; and the small house beside it with a green roof and pale green walls [ride] [tour]. */
export const GREEN = [[90.4, 60.6], [104, 63.4], [106.9, 50.6], [93.4, 48.2]], KIOSK = { u: 114, v: 52.4, w: 3.8, d: 3.2, h: 2.5 };
/** What children play on. The posts in the pits were seen from the air, the tower and the rest placed by eye. k, u, v, turn */
export const TOYS = [['tower', 105.4, 99.4, 0.3], ['round', 104.6, 92.6, 0], ['seesaw', 106.8, 90.8, 1.2], ['swing', 105.6, 74.4, 1.6], ['swing', 105.8, 68, 1.6], ['climber', 97.4, 45.4, 0.5]];
/** Two frames of white pillars with beams beside the path [ride]: middle, turn. */
export const FRAMES = [[61, 30.6, 0.16], [64.6, 31.4, 0.16]];
/** Lamps on slim pale posts along the outer path [ride] [tour]: u, v, compass of the arm. */
export const POSTS = [[-104.6, 17.6, 340], [-122.6, 21, 30], [66, 145, 0], [80, 144.8, 0], [97.4, 141.4, 30], [87.6, 113.8, 250], [48, 19.4, 180], [36, 145.2, 0], [-100, 126.6, 340]];
/** Benches: of white concrete along the south path and before the stage, green ones on the north side and in the sheds. u, v, the point they look at. */
export const WHITES = [[72, 17.9, 71, 21], [63, 15.4, 62, 18.6], [52, 13.3, 51.4, 16.6], [-96.8, 17.4, -99, 30], [-92, 16.8, -96, 28], [-101.6, 18.4, -104, 30]], GREENS = [[44, 142.6, 44, 148], [92, 141.6, 95, 145], [103, 134.6, 107, 138], [76.4, 60, 84, 60], [76.4, 46, 84, 46], [76.4, 118, 84, 118]];
/** Cycads between the south path and the track, tubs, bins [ride]. */
export const CYCADS = [[78, 20.6], [74.4, 19.9], [69.4, 18.6], [59.6, 16.2], [56.4, 15], [49.6, 13.5], [42, 12.9], [57.6, 21.4], [46.8, 19.4], [-100, 15.6], [-98, 14.9]], BINS = [['barrel', 81.4, 26.6], ['stump', -99.4, 16.8], ['rabbit', -106, 17.4]];
/** The low grey wall with a dark fence on the inner side of the south path, at the playground end [ride]. */
export const LOW = [[60.6, 21.8], [70, 24.2], [79.4, 26.6]];
/** Clumps of plants in the red earth of the west garden [sat]: u, v, radius. */
export const CLUMPS = [[-109.8, 104.9, 3.8], [-109.6, 94.4, 2.4], [-100.2, 95.7, 2.4], [-106.5, 79.7, 4.6], [-122.1, 72.3, 2.6], [-117, 64.3, 2.8]];
/** Hedges in flower beside the outer path in the north-west [ride], as lines. */
export const HEDGES = [[[-62, 142.2], [-44, 143]], [[-88.6, 126], [-89, 108]], [[-40, 143.4], [-24, 143.6]]];
/** Is this spot needed inside the park: in its wood, on or beside the track or a path, or in one of the open parts? Then nothing that was made up behind the fence of the street outside stands there. */
export const taken = (u, v, r = 1.6) => (v > 12 && inside(WOOD, u, v)) || onTrack(u, v, 1.6 + r) || beside(u, v).d < r || Object.values(OPEN).some((p) => inside(p, u, v));
/** The whole park is open to walkers: rows from fence to fence, park metres. Each ends EDGE metres before the fence and reaches as far to both sides, so nobody gets out over it. */
const EDGE = 7.5, toFence = (u, v) => Math.min(...WOOD.map((a, i) => { const b = WOOD[(i + 1) % WOOD.length], x = b[0] - a[0], y = b[1] - a[1], t = Math.max(0, Math.min(1, ((u - a[0]) * x + (v - a[1]) * y) / (x * x + y * y))); return Math.hypot(a[0] + t * x - u, a[1] + t * y - v); }));
export const ROWS = Array.from({ length: 16 }, (_, i) => 14 + i * 9.6).flatMap((v) => { const out = []; let a = null; for (let u = -200; u <= 180; u += 2) { const ok = inside(WOOD, u, v) && toFence(u, v) >= EDGE; if (ok && a === null) a = u; if (!ok && a !== null) { if (u - 2 > a) out.push([[a, v], [u - 2, v]]); a = null; } } return out; });
