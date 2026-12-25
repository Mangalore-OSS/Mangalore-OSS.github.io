// The side streets round State Bank that nobody has looked at yet. PLACEHOLDERS, every one of them: ESTIMATED through and through, except for their course, which follows the map (src/data/city.json, good to about 5 m).
// They keep the area in one piece until somebody looks (docs/STATEBANK-LOOK-side.md). They are in no list of roads, houses, lamps or trees and so in no count and no data set; the place carries them as `side`, which only the ground (src/route/roads.js) and the drawing (statebank.side.js) read.
// To put a real street in: write it as a road with its houses in the data of the place, like every other street, and take its line out of SIDE here. Its houses, walls, trees and lamps go with it.
import { LEAN } from '../lean.js';

/** main: a street that goes on from a finished one (group 1 of the map: broader, kerb and footpath); lane: the others, with a strip of earth on both sides. Widths by class only, nobody measured one. */
const main = (w = 4.2, foot = 1.6) => ({ left: w, right: w, surface: 'concrete', slab: true, grey: 0.42, verge: 0.5, foot: { l: { w: foot }, r: { w: foot } }, edge: foot }), lane = (w = 2.9, edge = 1.2) => ({ left: w, right: w, surface: 'worn', grey: 0.34, verge: edge, edge });
const street = (id, name, pts, kind, o = {}) => ({ id, name, pts, ...kind, flatL: 7, flatR: 7, blend: 16, basis: 'estimated', placeholder: true, floors: [0, 2], shops: 0, seed: 100, ...o });
/** pts: [e, n, height]; heights join the streets there. mouth: where a barricade closes it, metres from its start or its end; rows: false where the closed rows of statebank.stand.fill.js stand there already; from: metres from the start without houses, where gardens were seen; begin, end: the far end is only the edge of the list, houses and trees close it. */
export const SIDE = LEAN.on ? [] : [
  // PLACEHOLDER: street east of Maidan Road, from Railway Station Road to the short arm of Telecom House Road. Course from the map, the rest estimated.
  street('sbs-east', 'Street east of Maidan Road', [[-431, -1252, 4.4], [-446, -1290, 4.6], [-461, -1350, 4.7], [-493.5, -1465, 4.75], [-526, -1580, 4.8], [-532, -1608, 4.8], [-533, -1631, 4.8], [-541.5, -1648, 4.8], [-551, -1664, 4.85], [-556, -1692, 5]], lane(3.2), { seed: 131, shops: 0.15, begin: true, mouth: { end: 3 } }),
  // PLACEHOLDER: Railway Station Road past the piece that stands (sb-station), first of the four cross streets. The map draws it 13 m further north-west; it is laid where the finished piece ends.
  street('sbs-station', 'Railway Station Road, going on', [[-481, -1263.6, 4.6], [-462, -1275, 4.6], [-444, -1290, 4.6], [-430, -1305, 4.4]], main(5, 1.8), { seed: 141, end: true, shops: 0.5, floors: [1, 2], mouth: { start: 2.5 } }),
  // PLACEHOLDER: second cross street, out of Maidan Road. Course from the map, the rest estimated.
  street('sbs-cross2', 'Second cross street east of Maidan Road', [[-577, -1412.4, 5], [-560, -1417.2, 4.95], [-487, -1439, 4.75], [-481, -1440.6, 4.75]], lane(2.8), { seed: 151, from: 36, mouth: { start: 1.2 } }),
  // PLACEHOLDER: third cross street. Course from the map, the rest estimated.
  street('sbs-cross3', 'Third cross street east of Maidan Road', [[-494, -1470.5, 4.75], [-462, -1480, 4.5], [-432, -1489, 4]], lane(2.8), { seed: 161, end: true }),
  // PLACEHOLDER: fourth cross street. Course from the map, the rest estimated.
  street('sbs-cross4', 'Fourth cross street east of Maidan Road', [[-541.5, -1648, 4.8], [-515, -1662, 4.8], [-482, -1679, 4.8]], lane(2.8), { seed: 171, end: true }),
  // PLACEHOLDER: Telecom House Road going on to the east, from where the finished arm ends. Course from the map, the rest estimated.
  street('sbs-telecom', 'Telecom House Road, going on to the east', [[-520.6, -1705.8, 5], [-505, -1715, 5], [-470, -1754, 4.6], [-431, -1795, 4.1]], main(5.4, 1.8), { seed: 181, shops: 0.6, floors: [1, 2], end: true, mouth: { start: 3 } }),
  // PLACEHOLDER: lane from 4th Cross to the west, first of two. Course from the map; the way in between two standing houses is the only gap there.
  street('sbs-west1', 'First street west of Hamilton Circle', [[-901, -1551.2, 3.8], [-914, -1551.4, 3.6], [-923.6, -1550, 3.4], [-931, -1544.6, 3], [-951, -1530, 2.2], [-998, -1474, -0.4], [-1048, -1431, -1.8]], lane(2.6, 1), { seed: 191, end: true, mouth: { start: 1.4 } }),
  // PLACEHOLDER: lane from Hamilton Circle to the west, second of two. Course from the map; narrow at its mouth, because the houses there stand 4 m apart.
  street('sbs-west2', 'Second street west of Hamilton Circle', [[-914, -1582.6, 4.8], [-925, -1582.8, 4.6], [-935, -1582.7, 4.3], [-951, -1582.8, 3.7], [-972, -1576, 2.4], [-1010, -1567.6, 0], [-1047, -1562, -1.8]], lane(1.5, 0.2), { seed: 201, end: true, mouth: { start: 1.4 } }),
  // PLACEHOLDER: the road going south at Hamilton Circle, past the piece that stands (sb-southwest). Course from the map, the rest estimated.
  street('sbs-south', 'Road south of Hamilton Circle, going on', [[-857.2, -1721.4, 5.6], [-859.4, -1745, 5.3], [-871, -1797, 4.5]], main(5, 1.6), { seed: 211, shops: 0.35, floors: [1, 2], end: true, mouth: { start: 2.5 } }),
  // PLACEHOLDER: Rao and Rao Circle to the west, past the piece that stands (sb-west). Course from the map, the rest estimated.
  street('sbs-west', 'Road west of Rao and Rao Circle, going on', [[-966, -1325.7, -2.4], [-985, -1324, -2.4], [-1016, -1321.6, -2.1], [-1047, -1320, -1.8]], main(5.4, 1.8), { seed: 221, rows: false, shops: 0.6, floors: [1, 2], end: true, mouth: { start: 2.5 } }),
  // PLACEHOLDER: the street north of Rao and Rao Circle, past the piece that stands (sb-nellikai). Course from the map, the rest estimated.
  street('sbs-north', 'Street north of Rao and Rao Circle, going on', [[-917.8, -1272.6, -1.6], [-920, -1257, -1.6], [-926, -1190, -1.7], [-930, -1124, -1.8]], lane(3.4), { seed: 231, shops: 0.2, mouth: { start: 1.6 } }),
  // PLACEHOLDER: Bibi Alabi Road going on to the west, past the piece that stands (sb-bibi). Course from the map, the rest estimated.
  street('sbs-bibi', 'Bibi Alabi Road, going on to the west', [[-855.4, -1124, -1.9], [-900, -1122, -1.8], [-965, -1122.6, -1.8], [-1005, -1129, -1.8], [-1047, -1138, -1.8]], lane(3.6), { seed: 241, shops: 0.3, end: true, mouth: { start: 1.6 } }),
  // PLACEHOLDER: from there round to Central Market Road, where it ends in the yard behind the green gate (statebank.market.data.js). Course from the map, the rest estimated.
  street('sbs-loop', 'Street behind Central Market Road', [[-965, -1120, -1.8], [-972, -1090, -1.8], [-974, -1066, -1.8], [-960, -1056, -1.8], [-900, -1041, -1.8], [-828, -1023, -1.8], [-817, -1010, -1.8], [-800, -1003, -1.8], [-759, -1002.6, -1.8]], lane(2.8), { seed: 251 }),
  // PLACEHOLDER: from the temple road to the east. Course from the map, the rest estimated.
  street('sbs-temple', 'Lane east of the temple road', [[-676, -1755.2, 5], [-655, -1759, 5], [-610, -1759.6, 5], [-562, -1755, 4.9]], lane(2.6), { seed: 261, end: true, mouth: { start: 2 } }),
];
// Two more lines of the map need no street here: (-631, -1049) to (-675, -1080) is Market Road and (-524, -1133) to (-505, -1104) is Balmatta Road; both stand (sb-market, ct-mid, ct-bal3), the map only draws them 5 to 15 m beside the pictures.

const seg = (a, b, e, n) => { const x = b[0] - a[0], y = b[1] - a[1], t = Math.max(0, Math.min(1, ((e - a[0]) * x + (n - a[1]) * y) / (x * x + y * y || 1))); return Math.hypot(a[0] + x * t - e, a[1] + y * t - n); };
const BOX = SIDE.map((r) => [0, 1].flatMap((i) => [Math.min(...r.pts.map((p) => p[i])), Math.max(...r.pts.map((p) => p[i]))]));
/** How far this spot is from the edge of the nearest side street, footpath or strip of earth counted in; minus = in it; 99 = far. */
export const sideGap = (e, n) => { let d = 99; SIDE.forEach((r, k) => { const b = BOX[k]; if (e < b[0] - 40 || e > b[1] + 40 || n < b[2] - 40 || n > b[3] + 40) return; for (let i = 1; i < r.pts.length; i++) d = Math.min(d, seg(r.pts[i - 1], r.pts[i], e, n) - r.left - r.edge); }); return d; };
/** Houses of the closed rows that are only estimated give way where a side street runs through them (statebank.data.js). A house somebody looked at never does. */
export const gives = (b) => /only estimated/.test(b.name) && b.p.some((a, i) => { const c = b.p[(i + 1) % b.p.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]); for (let s = 0; s <= L; s += 1) if (sideGap(a[0] + (c[0] - a[0]) * s / L, a[1] + (c[1] - a[1]) * s / L) < 0.05) return true; return false; });
