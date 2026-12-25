// Mangaladevi Temple Road from its junction with Telecom House Road past the big mall to n -2200, with the mall, the flats and houses on the east side and the school behind it. For computers. Shut until it has been looked at.
// Looked at on 24 December 2026: Street View of May 2025 (three positions) and June 2025 (one); the lines: survey/statebank/s21-mall-front.jsonl, links in statebank.mall.records.js. Course of the road: OpenStreetMap by src/data/city.json, whose points are 5 m apart, moved up to 4 m so that the Street View car drives in a lane.
// Seen and measured: on 24 December 2026 the four Street View pictures were laid out with their positions, headings and lens angle, so that corners seen from two of them give a place. Front of the north block 28 m from the middle of the road, of the south part 25.5 m, their ends, storeys and heights (the roof of the north block comes out level to 0.1 m over 34 m), name pillar, curved wall, porch, kerbs, posts, trees at the kerb. Heights of the road at four places are whole metres.
// Estimated: the back, the roof and the parking ramp of the mall, every house no picture shows, the slope between the junction and n -1877.
// Boards say MALL and invented words: no shop and no brand is named. From 2017 there are pictures of the inside; the inside is not built.
import { coco, open, tree } from './statebank.maidan.data.js';
import { row } from './statebank.maidan.fill.js';
import './statebank.mall.trees.js';
const E = { line: 'mapped', width: 'seen', height: 'measured' }, r1 = (v) => +v.toFixed(1);

/** Middle of the divider, [e, n, height]. n -1875 to -2086 by the four positions of the car and what it saw left and right of itself; north of it by the map and the head of the divider at the junction. */
export const LINE = [[-670.4, -1708.2, 4.95], [-673, -1714.5, 4.9], [-679.2, -1732, 4.5], [-688.4, -1762, 3.6], [-697.2, -1790, 2.5], [-705.6, -1819, 1.2], [-707.8, -1833, 0.6], [-704.4, -1847, 0], [-693, -1875, -1], [-676.5, -1934.3, -3], [-654, -2003.4, -5], [-632, -2086.4, -7], [-620.4, -2120, -7.7], [-593, -2200, -9]];
/** Half of the divider, and of the road to its west and east kerb: 7.5 and 7 m of road beside 3 m of divider. */
export const MID = 1.5, WEST = 9, EAST = 8.5;
/** Height of the west footpath over the road: its kerb is high there and the ground still rises towards the wall. */
export const KERB = 0.26;
/** A spot beside this road: level with northing n on its middle, d metres to the west of it (east: negative). */
export const way = (n, d = 0) => { let i = 1; while (i < LINE.length - 1 && LINE[i][1] > n) i++; const [a, b] = [LINE[i - 1], LINE[i]], t = (a[1] - n) / (a[1] - b[1]), L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; return [r1(a[0] + (b[0] - a[0]) * t + u[1] * d), r1(n - u[0] * d)]; };
/** Compass heading of the road there, going south. */
export const dir = (n) => { let i = 1; while (i < LINE.length - 1 && LINE[i][1] > n) i++; const [a, b] = [LINE[i - 1], LINE[i]]; return Math.round((Math.atan2(b[0] - a[0], b[1] - a[1]) * 180 / Math.PI + 360) % 360); };
/** Metres along the road at northing n. */
export const sOf = (n) => { let s = 0; for (let i = 1; i < LINE.length; i++) { const [a, b] = [LINE[i - 1], LINE[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (n >= b[1]) return r1(s + L * (a[1] - n) / (a[1] - b[1])); s += L; } return r1(s); };

/** The frame of the mall: s metres to the south along its straight front from [-693, -1875], d metres to the west of the middle of the road. */
const A = [-693, -1875], U = [0.2772, -0.9608];
export const at = (s, d) => [r1(A[0] + U[0] * s + U[1] * d), r1(A[1] + U[1] * s - U[0] * d)];
/** A spot m metres beside the middle of the road (west: positive), level with s metres along the mall. */
export const off = (s, m) => way(at(s, 0)[1], m);
/** Level of the forecourt before the south part and the main porch; the floor level with the north forecourt is at -1.2. */
export const FLOOR = -5.7, STOREY = 5.4;
/** Parts of the front from north to south: [from, to] along it, front and back behind the frame's line, height of the roof above the sea like the road's. */
export const PARTS = { north: [45, 68.6, 28, 73, 26.1], tiles: [68.6, 97, 28, 73, 26.1], white: [97, 120.8, 30, 73, 30.8], stair: [120.8, 134.1, 34, 73, 28.4], dark: [134.1, 163, 25.5, 73, 17], boards: [163, 194.3, 25.5, 73, 17.6], corner: [194.3, 206.2, 25.5, 47.4, 22.5], south: [194.3, 206.2, 47.4, 84, 20] };
const block = (id, name, [s0, s1, d0, d1, top], basis = 'seen') => ({ id, name, p: [at(s1, d0), at(s0, d0), at(s0, d1), at(s1, d1)], custom: true, fl: Math.round((top - FLOOR) / STOREY) - 1, gh: STOREY, fh: STOREY, basis });
/** Something small that stands free: middle [s, d], the compass heading its front looks to, how wide and how deep. */
const free = (id, name, s, d, face, w, deep, gh) => { const [e, n] = at(s, d), a = face * Math.PI / 180, F = [Math.sin(a), Math.cos(a)], R = [-F[1], F[0]], q = (x, z) => [r1(e + R[0] * x + F[0] * z), r1(n + R[1] * x + F[1] * z)]; return { id, name, p: [q(-w / 2, deep / 2), q(w / 2, deep / 2), q(w / 2, -deep / 2), q(-w / 2, -deep / 2)], custom: true, fl: 0, gh, fh: 3, basis: 'seen' }; };
/** Gaps in the wall before the mall, [from, to] in northing: at the main porch, and the way in just south of the curved corner (s 14 to 21). */
export const MOUTH = [-2063, -2083], NORTH = [-1889, -1895.6];
/** Openings of the divider: at the side road north of the mall (its nose stands at n -1870 or so), and before the main porch. */
export const GAPS = [[-1846, -1870], [-2077, -2099]];
const oneHouse = (id, name, s, d, w, deep, look, more = {}) => ({ id, name, p: [at(s - w / 2, -d), at(s + w / 2, -d), at(s + w / 2, -d - deep), at(s - w / 2, -d - deep)], custom: true, basis: 'seen', look, ...more }); // on the east side: its front looks west
/** Flats of ten floors and more with balconies, cream, seen from both ends (headings 190 and 320): two houses, width and place estimated. */
const flats = (id, s, d, w, n, seed) => oneHouse(id, 'Cream flats on the east side', s, d, w, 17, { wall: '#e3d6b8', trim: '#c9b48c', seed, age: 0.7, side: 'win', tanks: 3, parapet: 1.1, rows: [['open', 3.4, { in: 5, slab: '#cbbfa4' }], ...Array.from({ length: n }, (_, i) => ['balc', 3.05, { bay: 4.4, d: 1.4, bars: i % 3 === 2 ? '#8d8f8d' : undefined, para: '#d8c9a6' }])] }, { fl: n, gh: 3.4, fh: 3.05 });

const V = { north: '5RtyGxn2uwLXlU3d8bATlw h190', front: 'q55F2uTKBpzHA6vGMGWPtQ h250', middle: 'kXwNTk5lSuqT5A643ujxJg h265', south: 'j6veFS-hnofBqcP_vo39Rw h320' }, leaf = 'a leaf or a flower from close by would settle it';
const guess = ([e, n], shape, s2, H, W, note) => tree(e, n, { kind: 'broad', s: +(H / 11).toFixed(2), shape, s2, basis: 'estimated', map: { height_m: H, crown_radius_m: W, basis_height: 'estimated', basis_position: 'estimated', seen: 'no', seen_on: '2025-05', picture: V.north, note } });
const k5 = (i, a = 0.05) => (i * 3 % 5) * a;
export const TREES = [
  // divider: a young tree with pale yellow flower heads right before the camera, from 8 m on dark feathery trees that reach 9 to 12 m and hang over both carriageways
  open(off(3.4, 0.6), 'mallyoung', 0.72, 4.4, 1.9, V.north, 'may', `young tree of several thin stems at the north end of the divider, pale yellow flower heads, small light leaves; ${leaf}`),
  ...[8.4, 14.6, 21, 28, 35.4, 43, 51, 59].map((s, i) => open(off(s, [0.5, -0.3, 0.2][i % 3]), 'mallfeather', 1.04 + k5(i, 0.04), r1(10.4 + k5(i, 0.4)), 3.4, V.north, 'may', `one of the dark feathery trees on the divider, branches from low down, tips stand out against the sky; ${leaf}`)),
  ...[68, 78, 88, 98, 109, 120, 132, 144, 157].map((s, i) => guess(off(s, [0.1, -0.2, 0.3][i % 3]), 'mallfeather', 0.92 + k5(i, 0.03), r1(9.2 + k5(i, 0.3)), 3, 'the row on the divider goes on out of the picture; kind and place of each estimated')),
  // west footpath: from the way in on large round trees with dark leaves whose crowns close over the road, first trunk 21 m from the camera
  ...[[21.8, 10.4, 1.16], [27.4, 10.6, 1.08], [33.6, 10.3, 1.12], [40.4, 10.6, 1.02], [47.6, 10.4, 1.06]].map(([s, m, z]) => open(off(s, m), 'mallround', z, r1(11.4 * z), r1(5.4 * z), V.north, 'may', `one of the large round trees with dark leaves on the west side, trunk close to the kerb, crown over the road; ${leaf}`)),
  // before the glass front: trunks 20 to 25 cm thick 6 m apart at the kerb, small-leaved crowns high up, the middle one nearly bare
  open(off(56.4, 11.4), 'mallfeather', 1, 10, 3.6, V.front, 'may', `feathery, dark, dense, leans over the road, trunk about 25 cm; ${leaf}`), open(off(62.2, 11.3), 'mallbare', 1.12, 9, 3.2, V.front, 'may', `nearly bare in May, bark light brown, forks at 3 m; ${leaf}`), open(off(67.7, 11), 'mallthin', 1.24, 9.4, 3.6, V.front, 'may', `light green leaves, trunk about 25 cm with a fork at 3 m; ${leaf}`),
  ...[[75, 11, 'mallround', 0.8], [83, 10.8, 'mallthin', 1.15], [91.6, 11, 'mallround', 0.74], [101, 10.8, 'mallthin', 1.1]].map(([s, m, q, z]) => guess(off(s, m), q, z, r1((q === 'mallround' ? 11 : 7.4) * z), r1((q === 'mallround' ? 5.2 : 2.6) * z), 'in the shade that lies over the road here, not told apart in the picture; kind and place estimated')),
  // before the middle part: low, many-stemmed, long narrow light green leaves in tufts at the ends of the branches
  open(off(110.6, 10.8), 'mallumbrella', 0.98, 5, 2.8, V.middle, 'may', `light green, long narrow leaves in tufts, branches from 1 m up, wider than high, about 5 m; ${leaf}`), open(off(121.2, 10.9), 'mallumbrella', 0.94, 4.8, 2.6, V.middle, 'may', `light green, long narrow leaves in tufts, branches from 1 m up, wider than high, about 5 m; ${leaf}`), open(off(131.6, 9.9), 'mallumbrella', 1.08, 5.6, 3, V.middle, 'may', `light green, long narrow leaves in tufts, three stems from 1 m up, wider than high, about 5.5 m; ${leaf}`),
  open(off(141.4, 10.2), 'mallyellow', 1.12, 6.6, 3, V.middle, 'may', 'full of hanging yellow flower clusters among small light green leaves, probably golden shower (Cassia fistula), kind not certain: long round pods would settle it'),
  open(off(163, 10), 'mallround', 1.5, 17, 8.6, V.south, 'june', `very large round dark tree over the west carriageway, about 55 m from the gap in the divider; ${leaf}`), open(off(181, 10.6), 'mallthin', 1.16, 7.4, 2.8, V.south, 'june', `young trees with light leaves before the brown part; ${leaf}`), open(off(174.6, 10.6), 'mallthin', 1.1, 7, 2.6, V.south, 'june', `young trees with light leaves before the brown part; ${leaf}`),
  open(off(150, 0.2), 'mallround', 0.96, 11, 5.2, V.south, 'june', `right part of the large dark crowns over the road, stands in the divider or on the east side; ${leaf}`),
  open(at(6.8, 30.6), 'mallspread', 1, 15.6, 10.5, V.north, 'may', `very large spreading tree behind the curved wall, branches almost level, fills the right of the picture; ${leaf}`),
  open(at(214.6, 22.6), 'mallround', 0.56, 6, 3.4, V.south, 'june', `dense dark tree behind the bars at the left edge of the picture; ${leaf}`), open(at(216, 29), 'mallround', 0.6, 6.4, 3.6, V.south, 'june', `dense dark tree behind the bars at the left edge of the picture; ${leaf}`),
  // south end, east side behind the compound wall: one thick trunk close by whose crown is out of the picture, one leaning over the road, two behind
  coco(at(207.4, -12), 17, V.south, 'june', 'thick leaning trunk close to the camera, crown out of the picture', [-0.4, 0.9]), coco(at(197.4, -11.6), 13.5, V.south, 'june', 'leans over the road, full crown', [-0.9, 0.7]), coco(at(190.4, -12.4), 11.5, V.south, 'june', 'behind the leaning one'), coco(at(199, -27), 13.5, V.south, 'june', 'behind the yellow house, only the crown seen'),
  // not seen: the stretch between the junction and the mall, and beyond the porch
  ...[[-1742, 'bank', 0.8], [-1757, 'mallround', 0.8], [-1776, 'bank', 0.85], [-1801, 'mallround', 0.85]].map(([n, q, s], i) => guess(way(n, i % 2 ? -9.6 : 10.2), q, s, r1(11 * s), r1(4.6 * s), 'no picture between the junction and n -1877: look whether a tree stands here')),
  ...[[-1722, 0.8], [-1737, 0.86], [-1753, 0.82], [-1769, 0.9], [-1785, 0.84], [-1801, 0.88], [-1817, 0.8], [-1831, 0.84]].map(([n, s]) => guess(way(n, 0), 'mallfeather', s, r1(9.4 * s), 2.6, 'no picture of the divider between its head and n -1870: look which trees stand on it')),
  ...[[-2108, 10.4, 0.9], [-2124, 10.6, 0.8], [-2144, 10.4, 0.95], [-2131, -10.4, 0.85], [-2158, -10.4, 0.9]].map(([n, d, s]) => guess(way(n, d), 'mallround', s, r1(10.6 * s), r1(4.8 * s), 'beyond the last picture; look whether a tree stands here')),
];

export const BUILDINGS = [
  block('sbmalln', 'The big mall: north block, glass below, boards and a purple sheet on its north side', PARTS.north), block('sbmalla', 'The big mall: two floors of clear glass, red-brown tiles and boards over them', PARTS.tiles), block('sbmallc', 'The big mall: white block with a wide band of glass', PARTS.white), block('sbmallt', 'The big mall: stair tower of light glass, set back', PARTS.stair), block('sbmalld', 'The big mall: low red-brown part with a white-framed recess', PARTS.dark), block('sbmalle', 'The big mall: low red-brown part with a column of boards', PARTS.boards), block('sbmallf', 'The big mall: corner of dark grey stone over the main porch', PARTS.corner), block('sbmallg', 'The big mall: cream south side behind the corner', PARTS.south),
  block('sbmallr', 'The big mall: the large body behind the front', [75, 194.3, 73, 112, 16.4], 'estimated'),
  free('sbmallpillar', 'Name pillar of the mall', 9.6, 23.6, 20, 2.9, 1, 12.8),
  free('sbmallbooth', 'Lantern of the way in: box of pictures on four legs with a white funnel on top', 11.9, 19.6, 24, 1.5, 1.5, 5), free('sbmallbooth2', 'Second lantern, beside the large tree', 6.6, 26.6, 24, 1.5, 1.5, 5),
  oneHouse('sbmredroof', 'Low house with a red tiled roof behind the large tree', 14, -58, 15, -9, { wall: '#cfc3a8', trim: '#7a5a48', seed: 7920, age: 2, side: 'win', roof: 'hip', roofc: '#a8503c', rows: [['win', 3.4, { bay: 3, hood: '#8a6a52' }]] }, { fl: 0, gh: 3.4, fh: 3 }),
  // east side
  flats('sbmflata', 32, 15.6, 26, 9, 7911), flats('sbmflatc', 58, 17.6, 21, 9, 7913), flats('sbmflatb', 116, 13.4, 29, 7, 7912), // eight to ten floors: the first stands left in the picture from the north, the last closes the view from the south
  oneHouse('sbmoldhouse', 'Old house of two floors with a tiled roof', 205.4, 14.6, 12.6, 11, { wall: '#d2c4a4', trim: '#7a5a48', seed: 7921, age: 2.6, side: 'win', roof: 'hip', roofc: '#9a5540', rows: [['win', 3.5, { bay: 3, hood: '#8a6a52' }], ['win', 3.1, { bay: 3, hood: '#8a6a52' }]] }, { fl: 1, gh: 3.5, fh: 3.1 }),
  oneHouse('sbmbluecorner', 'Yellow-beige house of three floors with a corner of blue glass', 187.4, 13.4, 16.4, 17, { wall: '#dcc48c', trim: '#c7ab70', seed: 7922, age: 1, side: 'win', tanks: 2, rows: [['win', 3.6, { bay: 3.4, hood: '#c7ab70' }], ['balc', 3.2, { bay: 4, para: '#d0b67c' }], ['win', 3.2, { bay: 3.4, hood: '#c7ab70' }]] }, { fl: 2, gh: 3.6, fh: 3.2 }),
  { id: 'sbmgreyhouse', name: 'White-grey house behind the south end of the mall', p: [at(252, 50), at(238, 50), at(238, 64), at(252, 64)], custom: true, fl: 2, gh: 3.6, fh: 3.2, basis: 'seen', look: { wall: '#d3d3cd', trim: '#a9aaa6', seed: 7923, age: 1.4, side: 'win', tanks: 2, rows: [['win', 3.6, { bay: 3.4 }], ['win', 3.2, { bay: 3.4, hood: '#b9bab6' }], ['win', 3.2, { bay: 3.4, hood: '#b9bab6' }]] } },
  // the school south of the mall: that it stands there was told by whoever looked at the map; its houses are laid out by eye until a line describes them
  { id: 'sbmschool', name: 'School south of the mall, only estimated', p: [at(300, 34), at(262, 34), at(262, 46), at(300, 46)], custom: true, fl: 2, gh: 3.6, fh: 3.4, basis: 'estimated', look: { wall: '#e0d3b0', trim: '#8f5f48', seed: 7924, age: 1.3, side: 'win', roof: 'hip', roofc: '#9a5540', rows: [['gallery', 3.6, { in: 2, bay: 3.8 }], ['gallery', 3.4, { in: 2, bay: 3.8 }], ['gallery', 3.4, { in: 2, bay: 3.8 }]] } },
  { id: 'sbmschoolb', name: 'Low house of the school, only estimated', p: [at(318, 62), at(318, 36), at(328, 36), at(328, 62)], custom: true, fl: 0, gh: 3.8, fh: 3.2, basis: 'estimated', look: { wall: '#d9cba8', trim: '#8f5f48', seed: 7925, age: 1.6, side: 'win', roof: 'hip', roofc: '#a0583f', rows: [['win', 3.8, { bay: 3.2, hood: '#8f5f48' }]] } },
  // closed rows no picture shows: beside the divider's opening in the north, along the side road, behind the flats and beyond the porch
  ...row('sbmgw', 7941, [way(-1861.4, 14.4), way(-1837, 14.8)], { fl: [1, 3] }), ...row('sbmgs', 7947, [at(-19, 80), at(-13, 30)], { fl: [1, 2], shops: 0.4 }), ...row('sbmge', 7953, [at(71, -14), at(100, -14)], { fl: [1, 2], shops: 0.3, gap: 1.2 }), ...row('sbmgm', 7955, [at(133, -13.6), at(176, -13.6)], { fl: [1, 2], shops: 0.4, tiled: 0.3, gap: 1.4 }), ...row('sbmgh', 7959, [way(-1843, -13), way(-1888, -12.8)], { fl: [1, 3], shops: 0.6 }),
  ...row('sbmgk', 7967, [at(215, -14), at(330, -14)], { fl: [1, 2], shops: 0.35, tiled: 0.45, gap: 1.6, wide: [10, 16] }), ...row('sbmgb', 7973, [at(30, -56), at(200, -58)], { fl: [1, 3], shops: 0, tiled: 0.4, gap: 2, wide: [11, 17] }),
];

const walk0 = -1896, walk1 = MOUTH[0];
const wallpts = (d, a, b, step = 14) => { const m = Math.max(1, Math.round(Math.abs(b - a) / step)); return Array.from({ length: m + 1 }, (_, i) => way(a + (b - a) * i / m, d)); };
const PAINTS = ['#d8dde0', '#23262b', '#8b9298', '#7a2f2c', '#e6e2d2', '#2f3a48'], K = { surface: 'concrete', slab: true, grey: 0.45, verge: 0.4, flatL: 26, flatR: 30, blend: 30 };
const SLOT = (s, d, i, turn = 0) => [i % 4 === 1 ? 'bike' : 'scooter', ...at(s, d), 74 + turn + (i * 7 % 5) * 4 - 8];
export default {
  roads: [
    { id: 'sb-mangala', name: 'Mangaladevi Temple Road', pts: LINE, left: EAST, right: WEST, median: { w: 3, h: 0.28, own: true, from: 6, to: sOf(-2190), gaps: GAPS.map((g) => g.map(sOf)) }, ...K, foot: { r: { w: 3.7, h: KERB, mat: 'conc', from: sOf(walk0), to: sOf(walk1), gaps: [] } }, basis: E },
    { id: 'sb-mallside', name: 'Side road north of the mall', pts: [[...at(-3.4, 9.4), -1], [...at(-3.6, 20), -1], [...at(-5.4, 40), -1.05], [...at(-9.6, 62), -1.15], [...at(-14, 82), -1.3]], left: 5.2, right: 5.2, ...K, flatL: 16, flatR: 16, foot: {}, basis: { line: 'mapped', width: 'estimated', height: 'estimated' } },
  ],
  areas: [
    { p: [at(-9.6, 8.6), at(8.2, 8.6), at(14.4, 8.8), at(14, 13.6), at(8.4, 15.6), at(5, 17.6), at(2.6, 21), at(1.6, 26), at(-9, 26)], surface: 'concrete' }, // mouth of the side road and the round corner before the wall
    { p: [off(14, 8.8), off(21, 8.8), off(21.4, 13.4), at(47, 14.4), at(59, 14.6), at(58.6, 27.8), at(45, 27.8), at(45, 73), at(24, 73), at(19, 30), at(15.6, 19), off(14.6, 13)], surface: 'concrete' }, // way in and the north forecourt, level with the floor over the lowest one
    { p: [at(112, 14.8), at(196, 14.8), at(196, 25.4), at(134, 25.4), at(134, 33.8), at(121, 33.8), at(121, 29.8), at(112, 29.8)], surface: 'concrete' }, // south forecourt
    { p: [way(MOUTH[0], 8.8), way(MOUTH[1], 8.8), way(MOUTH[1] - 1, 15), at(222, 34), at(206.4, 34), at(206.4, 25.4), at(196, 25.4), at(196, 13.4), way(MOUTH[0], 13.4)], surface: 'concrete' }, // apron before the main porch, rises from the road
  ],
  pads: [{ p: [at(16, 17), at(59, 15.6), at(59, 75), at(16, 75)], h: -1.05 }, { p: [at(59, 19), at(70, 19), at(70, 40), at(59, 40)], h: -2.2 }, { p: [at(70, 19), at(100, 19), at(100, 40), at(70, 40)], h: -4 }, { p: [off(112, 13.2), off(196, 13.2), at(200, 16), at(218, 16.4), at(231.5, 17), at(231.5, 92), at(112, 92)], h: -5.72 }, ...[[10.2, 11.6, -6.42], [11.6, 13, -6.2], [13, 16.6, -5.96]].map(([a, b, h]) => ({ p: [off(197, a), off(216, a), off(216, b), off(197, b)], h })), { p: [at(232, 26), at(338, 26), at(338, 92), at(232, 92)], h: -7.6 }],
  lamps: [
    { e: way(-2075.4)[0], n: way(-2075.4)[1], H: 10, arm: 74, double: true, basis: 'seen' }, // two curved arms, by the nose of the divider
    ...[-1766, -1788, -1810, -1832, -1884, -1905, -1926, -1947, -1968, -1990, -2012, -2033, -2054, -2110, -2132, -2154, -2176].map((n) => ({ e: way(n)[0], n: way(n)[1], H: 10, arm: Math.round((dir(n) + 270) % 360), double: true, basis: 'estimated' })), // of the same kind; the next one to the north stands 21 m on (heading 320), taken for the whole row
  ],
  walls: [
    { pts: wallpts(-9.9, -2050, -2118), h: 1.8, thick: 0.26, mat: 'plaster', color: '#8f897b', cap: '#6d6a5c' }, // compound wall with creepers on the east side (heading 320)
    { pts: wallpts(-10.6, -1894, -2004), h: 0.75, thick: 0.24, mat: 'plaster', color: '#e4e2da', cap: '#cfccc2' }, // low white wall with posts before the flats (heading 190)
    { pts: wallpts(-10.4, -2006, -2048), h: 1.6, thick: 0.24, mat: 'plaster', color: '#b9b09a', cap: '#8f887a' },
    { pts: [at(236, 14.6), at(258, 14.6), at(290, 14.6), at(330, 14.6)], h: 1.7, thick: 0.25, mat: 'plaster', color: '#d9cba8', cap: '#a5583f' }, // of the school, estimated
    { pts: [at(228, 25), at(228, 66)], h: 2, thick: 0.25, mat: 'plaster', color: '#a59f90', cap: '#7f7a6e' },
  ],
  trees: TREES, buildings: BUILDINGS,
  poles: [at(232, -9.8), at(206.4, -10.7), at(172, -10.8), at(140, -10.8)],
  woods: [['sb-mangala', 'L', 4, 120, 27, 60, 9], ['sb-mangala', 'R', 4, 120, 27, 60, 9], ['sb-mangala', 'L', sOf(-1890), sOf(-2060), 44, 60, 7.5], ['sb-mangala', 'R', sOf(-2110), sOf(-2190), 14, 60, 8]],
  marks: [
    // darker mended strips and cracks of the grey concrete (heading 190); round manhole with a cracked concrete collar on the east carriageway, about 5 m north of (-628.1, -2085.1)
    ...[[-1879, 6.4, 9], [-1887, 3.4, 13], [-1901, 7.2, 8]].map(([n, d, L]) => ({ k: 'patch', c: 'rgba(66,63,60,.72)', pts: [way(n, d - 0.35), way(n - L, d - 0.3), way(n - L - 0.2, d + 0.35), way(n + 0.1, d + 0.3)] })),
    { k: 'crack', w: 0.07, pts: Array.from({ length: 11 }, (_, i) => way(-1872 - i * 4.4, 5 + Math.sin(i * 1.9) * 0.4)) }, { k: 'crack', w: 0.06, pts: Array.from({ length: 9 }, (_, i) => way(-1992 - i * 5, 6.2 + Math.sin(i * 1.3) * 0.5)) },
    { k: 'cover', w: 0.36, pts: [way(-2080.2, -6)] }, ...[0.3, 2.1, 3.6, 5.2].map((a) => { const [e, n] = way(-2080.2, -6); return { k: 'crack', w: 0.05, pts: [[r1(e + Math.cos(a) * 0.4), r1(n + Math.sin(a) * 0.4)], [r1(e + Math.cos(a + 0.2) * 0.9), r1(n + Math.sin(a + 0.2) * 0.9)]] }; }),
    ...[[-2068, -5.4, 6], [-2088, -3.6, 5], [-2096, -6.8, 7]].map(([n, d, L]) => ({ k: 'patch', c: 'rgba(52,50,49,.7)', pts: [way(n, d - 0.8), way(n - L, d - 0.6), way(n - L + 0.3, d + 0.7), way(n - 0.3, d + 0.8)] })),
  ],
  standing: [
    // about 20 two-wheelers side by side at right angles before the wall (heading 250), more of them behind it
    ...Array.from({ length: 27 }, (_, i) => { const [k, , , a] = SLOT(0, 0, i); return [k, ...off(48.6 + i * 0.94, 13.05), a]; }), ...Array.from({ length: 9 }, (_, i) => SLOT(48 + i * 1.06, 17.4, i + 3, 180)),
    // by the gap in the divider: silver people carrier, two dark cars (heading 320); cars and rickshaws elsewhere estimated
    ['mpv', ...off(206.6, -6.9), dir(-2058) + 180, { color: '#c3c7c9' }], ['sedan', ...off(197, -7.2), dir(-2050) + 180, { color: '#23262b' }], ['hatch', ...off(185, -7.4), dir(-2044) + 180, { color: '#2f3338' }],
    ...[-1795, -1801.6, -1808].map((n, i) => [['sedan', 'auto', 'ace'][i], ...way(n, 8), dir(n), { color: PAINTS[i] }]), ...[138, 141.4, 148, 154, 157.2, 166, 169].map((s, i) => [['sedan', 'hatch', 'suv', 'tall'][i % 4], ...at(s, 19.8), 254, { color: PAINTS[i % 6] }]),
    ...[238, 242.4, 246.8].map((s) => ['auto', ...at(s, 8.2), 164]),
  ],
};
