// St Aloysius campus, Light House Hill: measurements. Pure data and heights, no drawing, so the checks and the dataset can read it too.
// Loaded only on computers and only when somebody goes near (src/places/aloysius.join.js). The geofence stays shut until the campus is finished.
//
// Looked at 2026-12-22:
// [sat]   Google satellite picture, 60 m view, 12.87485,74.84482 / 12.87441,74.845075 / 12.87405,74.84529 / 12.87478,74.84452 ("Map data 2026", picture date not given).
//         It is taken at a slant: a roof 13 m up lies about 5.5 m east and 2.5 m north of the foot of its wall. Everything here is moved back by that.
// [tower] vtour.aloysiuscampus.com, scene "Aloysius Tower" (about 2020-21): roofs, yard, red building, tower top, east side from above.
// [front] www.staloysiushighschool.com/wp-content/uploads/2020/05/slider1-1.jpg (posted May 2020): the whole west front.
// [yard]  .../2021/09/slider3.jpg and .../2020/05/campus-700x450.jpg: the front from the first floor of the opposite side.
// [day]   .../2026/12/DSC_4750-1, 4748-1, 4754, 4767, 4933 .jpg (Annual Day, December 2026): newest; porch, south part of the front, paving, red building.
// [team]  .../2026/06/DSC_0045, 0037, 0021 .jpg (June 2026): colours of the arcade close up.
import { terrainHeight, groundHeight } from '../terrain.js';
import { AREAS as PU } from './aloysius.pu.data.js';
import { AREAS as BACK, POOLSIDE } from './aloysius.out.data.js';
import { AREAS as CHAPEL, CLEAR as C1 } from './aloysius.chapel.data.js';
import { AREAS as XAVIER, CLEAR as C2 } from './aloysius.xavier.data.js';
import { AREAS as HILL, CLEAR as C3 } from './aloysius.hill.data.js';
import { AREAS as ROAD, CLEAR as C4 } from './aloysius.campus.data.js';
import { YARD, world, local, inside } from './aloysius.area.js';
import { inStreet } from './jyoti.line.js';
import { courtFrame, EDGE } from '../site.js';
export { O, A, T, YAW, YARD, world, local } from './aloysius.area.js';

/** The level top of the hill, in s, t. Outside it the ground runs down to the surveyed slope over EASE metres. */
export const TOP = [[-25, -52], [3, -52], [15, -49.5], [24, -45.6], [43, -40], [58, -39.5], [106, -39.5], [112, -46], [122, -46], [122, 14], [-20, 14], [-25, 4]], EASE = 18;
/** Metres from the level top: 0 on it. */
export const beyond = (e, n) => { const [x, y] = local(e, n); if (inside(TOP, x, y)) return 0; let d = 1e9; for (let i = 0; i < TOP.length; i++) { const a = TOP[i], b = TOP[(i + 1) % TOP.length], u = b[0] - a[0], v = b[1] - a[1], q = Math.max(0, Math.min(1, ((x - a[0]) * u + (y - a[1]) * v) / (u * u + v * v))); d = Math.min(d, Math.hypot(a[0] + u * q - x, a[1] + v * q - y)); } return d; };
/** Ground with its own height, part by part. d and h take s, t where st is set, else e, n. */
const GROUND = { school: [...PU, ...BACK].map((a) => ({ ...a, st: true })), chapel: CHAPEL, xavier: [...POOLSIDE, ...XAVIER], hill: HILL, road: ROAD }, ALL = Object.values(GROUND).flat();
/** Metres outside the walls of Court Road, where it climbs below the high school: 0 on the road and its footpaths, 99 far away. The campus ends at that wall; its own height eases out over the last WALL metres before it. */
const WALL = 6, street = (e, n) => { if (e < -215 || e > -60 || n < -125 || n > -30) return 99; const { r } = courtFrame(e, n); return Math.max(0, r < 0 ? EDGE.wallL - 0.25 - r : r - EDGE.pathR - 0.5); };
const blend = (k, h, base) => (k >= 1 ? base : h + (base - h) * k * k * (3 - 2 * k));
const lay = (a, e, n, x, y, base) => { const u = a.st ? x : e, v = a.st ? y : n, k = a.d(u, v) / a.ease; return k >= 1 ? base : blend(k, a.h(u, v), base); };
const mixed = (e, n, base) => { const w = street(e, n); if (w <= 0) return base; if (w < WALL) { const k = w / WALL; return base + (whole(e, n, base) - base) * k * k * (3 - 2 * k); } return whole(e, n, base); }, whole = (e, n, base) => { const [x, y] = local(e, n); for (const a of ALL) if (a.ease > 5) base = lay(a, e, n, x, y, base); base = blend(beyond(e, n) / EASE, YARD, base); for (const a of ALL) if (a.ease <= 5) base = lay(a, e, n, x, y, base); return base; };
/** Like beyond, but for everything in one part of the campus that has its own height: below EASE the ground is ours. */
export const reach = (e, n, part) => { const [x, y] = local(e, n); let d = part === 'school' ? beyond(e, n) : 1e9; for (const a of GROUND[part]) d = Math.min(d, (a.st ? a.d(x, y) : a.d(e, n)) * EASE / a.ease); const w = street(e, n); return w < WALL ? Math.max(d, EASE * (1 - w / WALL)) : d; };
/** Which part a piece of ground belongs to: the one that reaches it best. The high school gives way to the others. */
export const owner = (e, n) => { if (inStreet(e, n) || street(e, n) <= 0) return null; let best = null, d = EASE + 1; for (const p of ['road', 'chapel', 'xavier', 'hill', 'school']) { const q = reach(e, n, p); if (q < d) { d = q; best = p; } } return best; };
export const cleared = (part, e, n) => ({ chapel: C1, xavier: C2, hill: C3, road: C4 }[part] || []).some(([a, b, r]) => Math.hypot(e - a, n - b) < r);
/** Bare ground on the campus, whether or not all of it is built yet. */
export const campusHeight = (e, n) => mixed(e, n, terrainHeight(e, n));
/** What the finished parts add to the height where feet rest. */
const ready = new Set(); export const open = (part) => { ready.add(part); };
export const lift = (e, n) => (ready.has(owner(e, n)) ? mixed(e, n, groundHeight(e, n)) - groundHeight(e, n) : 0);

/** Heights above the yard, in metres, read off [front] and [yard] with the 4.4 m bays (satellite), people and a parked car as rulers, and checked with the angles from the tower. Good to about half a metre. */
export const H = { string: 6.7, cornice: 11.8, parapet: 13.2, apex: 17.4, ridge: 17.8, turret: 22.4 };
/** Outer walls at the ground, in s, t. */
export const PARTS = {
  north: { s: [0, 48.5], t: [-7.5, 11] }, wingN: { s: [-17.4, -0.4], t: [-14.9, 17] }, wingS: { s: [48.5, 68], t: [-14.5, 11] }, arm: { s: [53, 62.5], t: [11, 21] }, south: { s: [68, 117.4], t: [-7.5, 11] },
  stair: { s: [44.9, 49.6], t: [-10.8, -7.5] }, turret: { s: [53.9, 62.5], t: [-6.9, -2.7] }, porch: { s: [55, 61.6], t: [-22.6, -14.5] }, hall: { s: [2, 50], t: [28, 45.5] },
};
/** The red building of the Institute of Konkani: front wall, left to right as seen from the yard. [sat], [tower], [day] */
export const KONKANI = { a: [-72.6, -121.9], b: [-51, -109.2], depth: 9.4 };
export const HOOPS = [[9.5, -27.5], [25.2, -27.5]]; // the two yellow stands, s, t [sat]
export const CANOPY = { s: [20.8, 28.4], t: [-18, -12.6] }; // red roof before the centre of the front: only [sat] shows it
export const YARD_EDGE = [[-12.5, -47], [3, -47], [8, -37.2], [33, -37.2], [42, -33], [80, -32.4], [104, -33.4], [110, -44.5], [118, -44.5], [118, -22], [119, -22], [119, -7.5], [68, -7.5], [68, -14.5], [48.5, -14.5], [48.5, -7.5], [-0.4, -7.5], [-0.4, -14.9], [-13.5, -14.9]];
export const COURT = { s: [7, 30.5], t: [-36.4, -18.6] }; // outer lines of the ball court [sat]
export const ROADWALL = [[15, -49.3], [24, -45.4], [43, -39.8]]; // pale line between the yard and St Aloysius College Road [sat]
export const CABIN = { s: [54, 60.4], t: [-36.4, -33] }; // security cabin [day]: it stands under the trees, so [sat] does not show it and its place is a guess
export const ANNEX = [{ s: [24.4, 32], t: [11, 20.4] }, { s: [38.4, 46], t: [11, 19.6] }]; // two low wings with bright red roofs on the east side [sat] [tower]
/** Trees along the west edge of the yard, one by one from [sat] (crowns), kinds from [tower] and [day]. [s, t, kind, size] */
export const TREES = [[13, -41, 'rain', 0.72], [22, -42, 'rain', 0.62], [31, -39.4, 'fine', 1.15], [38, -38, 'rain', 0.78], [47, -35.6, 'fine', 1.3], [52.5, -38.4, 'rain', 0.8], [63, -35.4, 'fine', 1.35], [72, -35.6, 'rain', 0.8], [81, -34.6, 'fine', 1.3], [90, -35.8, 'rain', 0.75], [99, -35, 'fine', 1.2], [107, -38, 'rain', 0.7], [-8, -51, 'fine', 1.1], [2, -50, 'rain', 0.7], [-20, -55, 'broad', 1.1], [-27, -42, 'broad', 1], [-28, -30, 'broad', 1.15], [-27, -18, 'broad', 1.05]];
export const PALMS = [[71.5, -10.4, 7.4], [75.6, -10.9, 8.2], [79.6, -10.5, 7.8], [83.2, -11, 6.9]]; // young palms before the south part [day]
export const BOXES = Object.fromEntries(Object.keys(GROUND).map((part) => { const P = [...(part === 'school' ? TOP.map((p) => world(...p)) : []), ...GROUND[part].flatMap((a) => (a.st ? a.P.map((p) => world(p[0], p[1])) : a.P))], g = EASE + 3; return [part, P.length ? { e0: Math.min(...P.map((p) => p[0])) - g, e1: Math.max(...P.map((p) => p[0])) + g, n0: Math.min(...P.map((p) => p[1])) - g, n1: Math.max(...P.map((p) => p[1])) + g } : null]; })), BOX = BOXES.school;
