// The grounds of the District and Sessions Court at the top of Court Road: yards, drives, parking, the building below the south drive, the cleared site of the old court.
// Looked at 23 Dec 2026; every link is in src/data/sources.js, entry "courts". Street View never drove in here, so most of it is measured from the air and compared with videos taken inside.
// Marks: m = measured from Street View on Court Road; a = from the air, moved 3.7 m south to fit the measured gable of the court block; v = seen in a video or picture, size taken from it; e = estimated, no picture shows it.
// Nothing of the inside is shown. No names, no notices of cases, no numbers of vehicles.
import { campusHeight } from './aloysius.data.js';
import { groundHeight, terrainHeight } from '../terrain.js';
import { road, around } from '../route/roads.js';
import { DRIVE } from './courts.line.js';

export const YARD = 25.2; // m: level of the yard round the block. Its heights in Street View fit 25.2 to 26.6; this one joins the lane and the yard of the college beside it
// ---- ways [e, n, h]
export const LANE = [[-190, -98.2, 25], [-175, -102.3, 25.2], [-160, -106.6, 25.2], [-144, -109.8, 25.2]]; // a: the same line as courts-lane-2 in court.data.js
export const VERGE = [[-196, -92.4, 24.9], [-186, -95, 25.1], [-172, -98.2, 25.2], [-160, -99.2, 25.2], [-147, -98.8, 25.2], [-138, -98.6, 25.2]]; // trodden strip behind the parked cars, to the yard of the college. e
export { DRIVE }; // courts.line.js
export const PASS = [[-201.6, -101.8, 24.9], [-204.7, -107, 24.8], [-206.6, -113, 24.6], [-208.9, -121, 24.3], [-211.6, -130, 24], [-213.4, -137.6, 23.9]]; // between the old court and the block. a
const FRONT = [[-196, -105, 25.1], [-176, -109.5, 25.2], [-150, -113, 25.2], [-139, -113, 25.2]], EASTW = [[-136, -106, 25.2], [-136, -125, 25.2], [-135, -142, 25.2], [-133, -153, 25.2]];
/** From the end of St Aloysius College Road to the gate of the yard. The line is seen from the air in the years before the crowns closed over it (Esri Wayback, releases of 2018, 2019 and 2020; moved 4 m east and 1.5 m north to fit), good to 1 to 2 m; levels e, a straight fall. */
export const COLLEGE = [[-100.6, -135.72, 26.8], [-107, -135, 26.6], [-112.8, -133.2, 26.35], [-117.6, -130.6, 26.05], [-120.7, -126.4, 25.7], [-121.7, -121.6, 25.45], [-121.8, -116.2, 25.3]];
/** Gate between the yard and College Road, standing open. That there is one: local knowledge (24 December 2026). Its north post and the leaf that points east: worked out from the angles in the picture of The Hindu of 15 February 2026, about 2 m either way. Width e. The kind, thin upright bars in a yellow-brown frame, is that of the gate beside the ITI in 2017 [tqWDL5Upqqs 3:03]: e here. */
export const GATE = { a: [-124.8, -116.5], b: [-124.8, -120.7], h: 2.3 };
/** Dark wall along the east end of the yard, about 2 m high, line and height from the same picture; south of the gate the block hides it: e. */
export const EASTWALL = [[[-126.6, -103.6], [-125.4, -109], [-124.8, -114.5], GATE.a], [GATE.b, [-124.9, -127], [-126.4, -134], [-129.4, -141.6]]];
/** South of College Road: lawn, and the concrete drive below it to the north door of the college. Edges from the same pictures from the air; levels e. */
export const LAWN = [[-121.8, -134.4], [-114.6, -136.3], [-107.4, -138.3], [-101.2, -138.9], [-97.2, -141.6], [-98.4, -148.6], [-100.6, -154.4], [-108, -152.4], [-114.6, -149.8], [-121.2, -145.4], [-123.4, -140]], TOCOLLEGE = [[-124.4, -148.2, 25.4], [-113.4, -153.4, 25], [-104.4, -157.4, 24.5], [-97, -157.8, 24.2]];
export const WIDE = { drive: 2.9, pass: 2.1 };
/** Site of the old court, cleared by December 2026: a hollow in red earth. a, depth v */
export const SITE = [[-250.4, -87.2], [-224.6, -98.2], [-206.6, -105.8], [-208.9, -112.6], [-213.2, -121.8], [-231, -114], [-255.4, -103]], PIT = 23.1;
/** All that is ours; outside it runs over into the survey or the campus within EASE metres. */
export const OURS = [[-236, -80.6], [-222, -80.6], [-210, -84.6], [-199, -88.6], [-186, -89.4], [-170, -92.2], [-158, -94], [-146, -95.4], [-141, -94.6], [-131, -95.4], [-125.6, -101], [-122.6, -112], [-118, -121], [-114, -127.6], [-106.4, -131], [-100.8, -132.2], [-99.8, -139.4], [-96, -142.6], [-96.6, -150], [-95.4, -157.4], [-97.6, -161.4], [-108, -160.4], [-118, -157.4], [-126.4, -159], [-139, -164], [-160, -158.4], [-190, -151.4], [-214, -145.4], [-222, -142.6], [-240, -133.4], [-256, -127.8], [-271, -122], [-281, -118], [-288.6, -114.6], [-286.4, -109.6], [-270, -114.2], [-255, -119], [-240, -124], [-229, -127.4], [-236, -114.4], [-256.6, -103.6], [-251, -86.2], [-240, -88.2]], EASE = 11;
/** Long building below the south drive: one storey over the drive, two below; its stair with the pierced screens stands at the near end. a, screens v */
export const SOUTH = { p: [[-221, -145], [-206, -144.8], [-157, -156.4], [-160, -166.6], [-180.5, -165.8], [-216.5, -154.8]], foot: 11, floor: 24.9, top: 28.6 }, STAIR = [[-221.6, -139.8], [-215.4, -141.2], [-216.5, -146], [-222.7, -144.6]];
export const SHELTER = [[-206.3, -143], [-191.6, -146.4]], WHITEWALL = [[-188.3, -147.2], [-155.6, -155.4]]; // roof over two-wheelers, low white wall with cars along it. a
export const LOWWALL = [[-262, -124.4], [-250, -128.2], [-240, -131.7], [-230, -135.2], [-222.4, -138.2]]; // stained wall over the drop. v, its line a

// ---- what stands about: [kind, e, n, compass]. Places from the air, kinds made up
const KINDS = ['hatch', 'suv', 'hatch', 'sedan', 'mpv', 'hatch', 'suv', 'sedan'], along = (a, b, n, deg, skip = []) => Array.from({ length: n }, (_, i) => [KINDS[(i * 3 + n) % 8], a[0] + (b[0] - a[0]) * i / (n - 1), a[1] + (b[1] - a[1]) * i / (n - 1), deg + (i % 3 === 1 ? 180 : 0)]).filter((_, i) => !skip.includes(i));
const wheels = (a, b, n, deg) => Array.from({ length: n }, (_, i) => [i % 3 ? 'scooter' : 'bike', a[0] + (b[0] - a[0]) * i / (n - 1), a[1] + (b[1] - a[1]) * i / (n - 1), deg + (i % 4) * 3 - 4]);
export const STANDING = [
  ...along([-219.8, -84.6], [-200.4, -92.8], 9, 22, [3]), ...wheels([-198.4, -93.6], [-194.6, -95], 7, 24), ['hatch', -192.6, -95.6, 20], ['suv', -189.8, -96.3, 199], ...along([-184.8, -93.7], [-157.6, -97.8], 11, 8, [3, 8]), // north row, noses to the trees; it ends where people come over from the college
  ['hatch', -232.6, -90.3, 115], ['sedan', -228, -92.2, 293], ...[[-222.2, -94], [-219.7, -95.2], [-217.1, -96.2], [-214.6, -97.3], [-212, -98.6], [-209.4, -99.7]].map(([e, n], i) => [KINDS[(i * 5) % 8], e, n, 356 + (i % 2) * 176]), // before the old court
  ...wheels([-177.2, -108.5], [-171.1, -109.4], 9, 190), ['hatch', -183.2, -107.4, 98], // before the block [2018]
  ['hatch', -162.6, -109.4, 190], ['mpv', -165.6, -109, 8], ['hatch', -153.6, -98.4, 190], ['hatch', -148.2, -99.2, 7], ['hatch', -145.4, -99.6, 187], ['suv', -142.4, -100, 6], ['suv', -127.9, -112.4, 98], ...wheels([-133.2, -109.9], [-129.4, -110.3], 6, 188), ...wheels([-137.6, -140.4], [-137.4, -146], 6, 95), // the yard as full as on one day of February 2026 (The Hindu): how dense and which kinds are seen, not where each stood; numbers and colours made up
  ['hatch', -134.4, -117.6, 188], // beside the bay of the east side [CYVSF4q8abU 0:42]
  ...wheels([-205.4, -144.1], [-192.4, -147.1], 19, 14), ['hatch', -185.8, -146.2, 283], ['suv', -181.2, -147.6, 104], ['sedan', -176.4, -148.8, 104], ['hatch', -162.6, -152.3, 283], ['mpv', -157.8, -153.6, 104], ...wheels([-128.4, -150.6], [-127.6, -145.4], 6, 100), // south side
  ...[[-224, -167.9], [-221.5, -168.5], [-219, -169.6], [-215.4, -169.6], [-212.8, -169.7], [-210, -170.4], [-207.3, -170.7], [-201.3, -170.7], [-198.4, -170.8], [-195.8, -170.9], [-190.1, -171.3], [-185.5, -171.7]].map(([e, n], i) => [KINDS[(i * 3 + 1) % 8], e, e < -197 ? n + 3.4 : n, 8 + (i % 3 === 0 ? 180 : 0)]), // lower yard, the west half 3.4 m further north, clear of the coarse block south of it
  ['suv', -262.4, -116.6, 110], ['hatch', -249, -128, 109]]; // under the trees by the lower mouth [RBS781]
export const LAMPS = [[-172.4, -96.8], [-142.2, -105.8], [-198.6, -101.4], [-224.6, -137.8], [-246, -130.4], [-189.8, -147.6], [-137.2, -157.6], [-206.6, -118.6], [-155.4, -101], [-128.2, -129.4]].map(([e, n]) => ({ e, n, H: 4.6, arm: 0, heads: [[0, 0, -0.15]] /* the light burns in the bucket, not on an arm beside it */, basis: 'estimated' })); // dark green posts with a bucket head: the first three, the two on the low wall and the last two v (the row along the north side of the yard also in 2017, tqWDL5Upqqs 3:15), rest e
export const POLES = [[-283.2, -116.6, 8.6], [-252, -130, 8.2], [-227, -139.4, 8.4], [-189.4, -150.6, 8]]; // the first m, rest e
/** [kind, e, n, size, seen]. The two copperpods bloom yellow over the lane in Street View, May 2025 (1Fk67, 130 degrees). Trees that shade the yards; places from the air, sizes v or e. */
export const TREES = [
  ['copperpod', -217, -79, 1.2, 'm v'], ['broad', -209, -81.6, 1.05, 'a'], ['copperpod', -201.6, -85.4, 1.1, 'm v'], ['banyan', -193, -87.4, 0.95, 'a'], ['broad', -184.6, -86, 1.2, 'a'], ['fine', -176.4, -90.2, 1.15, 'a v'], ['broad', -168.6, -90.4, 1.1, 'a'], ['rain', -159, -91.6, 0.9, 'a v'], ['fine', -150.6, -92.8, 1.15, 'a'], ['broad', -144, -96.4, 0.9, 'a'],
  ['broad', -199.8, -106.4, 0.82, 'a v'], ['fine', -240.6, -120.4, 1.05, 'a v'], ['broad', -231, -124.4, 0.9, 'a v'], ['banyan', -252, -114.2, 1, 'a'], ['fine', -222.4, -128.6, 0.7, 'a'],
  ['fine', -260.4, -129.4, 1.15, 'a m'], ['banyan', -248, -134.6, 1, 'a v'], ['broad', -236.6, -139, 1.15, 'a v'], ['fine', -229.6, -146, 1.1, 'a v'], ['broad', -226.4, -156, 1.1, 'a'], ['fine', -238, -152, 1.2, 'a'], ['rain', -207.6, -176.6, 0.9, 'a'], ['broad', -192, -177, 1.1, 'a'], ['fine', -172, -174.6, 1.2, 'a'], ['broad', -161, -176, 1.1, 'a'], ['fine', -150.6, -166.6, 1.1, 'a'], ['broad', -147.4, -174, 1.2, 'a'], ['fine', -131, -164.6, 1.1, 'a'], ['broad', -122.4, -158, 1.05, 'a'],
  // along College Road and on the lawn: a closed roof of leaves from the air, so the trunks stand for it; the round dark crown behind the wall is seen from the yard (The Hindu 2026)
  ['mango', -112.6, -108.4, 1.2, 'v'], ['rain', -113.4, -121, 1.05, 'a'], ['rain', -109.6, -127.6, 1.1, 'a'], ['fine', -102.8, -129.4, 1.05, 'a'], ['broad', -108.4, -117.4, 1.1, 'a'], ['fine', -119.8, -103.6, 1, 'a'], ['rain', -124.4, -137.6, 0.85, 'a'], ['fine', -118.6, -142.6, 0.8, 'a'], ['broad', -110.4, -146.4, 0.85, 'a'], ['fine', -101.8, -145.4, 0.75, 'a']];

/** Young garden palms on the lawn below College Road, seen from the yard in 2020 [CYVSF4q8abU 0:13]: [e, n, height]. Places about 3 m, kind not settled. */
export const GARDENPALMS = [[-113.4, -140.8, 3.2], [-104.8, -148.4, 2.6], [-119.6, -148.8, 3]];

const seg = (p, a, b) => { const x = b[0] - a[0], y = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y || 1))); return [Math.hypot(a[0] + x * t - p[0], a[1] + y * t - p[1]), t]; };
export const inside = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
const ring = (P, x, y) => { let d = 1e9; for (let i = 0; i < P.length; i++) d = Math.min(d, seg([x, y], P[i], P[(i + 1) % P.length])[0]); return d; };
export const strand = (P, e, n) => { let d = 1e9, h = 0; for (let i = 1; i < P.length; i++) { const [q, t] = seg([e, n], P[i - 1], P[i]); if (q < d) { d = q; h = P[i - 1][2] + (P[i][2] - P[i - 1][2]) * t; } } return [d, h]; };
const ease = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }, near = (d) => 1 / (Math.max(0, d) ** 2 + 0.35) ** 1.6;
const L1 = road('courts-lane'), L2 = road('courts-lane-2'), C3 = road('court-3'), C4 = road('court-4');
/** Metres from the carriageway of the street that lies on our ground already, and its height. */
export const street = (e, n) => { let d = 1e9, h = 0; for (const R of [L1, L2, C3, C4]) { const q = R.near(e, n), w = q.d - Math.max(R.left, R.right) - 0.2; if (w < d) { d = w; h = R.at(q.s, 0)[2]; } } return [d, h]; };
/** Metres from the edge of the nearest street that keeps its own painted ground: every road but the upper lane, which we pave ourselves. */
export const tar = (e, n) => { for (const q of around(e, n)) if (q.R.id !== 'courts-lane-2') return q.gap; return 1e9; };
const own = (e, n) => { let a = 0, s = 0; const add = (d, h, w = 1) => { const q = near(d) * w; a += q * h; s += q; }; add(...street(e, n)); for (const [P, w] of [[VERGE, 1.6], [FRONT, 3.5], [EASTW, 3], [DRIVE, 3.4], [PASS, 1.6], [COLLEGE, 3], [TOCOLLEGE, 2]]) { const [d, h] = strand(P, e, n); add(d - w, h); } const h = a / s, c = inside(SITE, e, n) ? ring(SITE, e, n) : 0; return (c > 0 ? h + (PIT - h) * ease(c / 2.6) : h) + (n > -150 ? 0.07 * ease((e + 152) / 8) : 0); }; // a little higher towards the college, whose earth reaches in under our paving
/** Metres outside our own ground, 0 on it. */
export const beyond = (e, n) => (inside(OURS, e, n) ? 0 : ring(OURS, e, n));
export const mine = (e, n) => beyond(e, n) < EASE;
const over = (e, n, base) => { const d = beyond(e, n); if (d >= EASE) return base; const h = own(e, n), t = ease(d / EASE); return d > 0 ? Math.max(h + (base - h) * t, base + 0.06 * (1 - t)) : e > -141 && n > -160 ? Math.max(h, base + 0.06) : h; }; // east of the block our ground never dips under the earth of the college
/** Ground as drawn, and as felt under feet and wheels. */
export const H = (e, n) => over(e, n, campusHeight(e, n));
export const felt = (e, n) => { const g = groundHeight(e, n); if (street(e, n)[0] < 0) return Math.max(g, H(e, n)); return over(e, n, Math.max(campusHeight(e, n), g - terrainHeight(e, n) + campusHeight(e, n))); };
export const BOX = (() => { const g = EASE + 2, E = OURS.map((p) => p[0]), F = OURS.map((p) => p[1]); return { e0: Math.min(...E) - g, e1: Math.max(...E) + g, n0: Math.min(...F) - g, n1: Math.max(...F) + g }; })();
