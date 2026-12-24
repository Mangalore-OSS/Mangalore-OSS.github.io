// St Aloysius campus, part "road": St Aloysius College Road from Gate 1 down to the chapel, the bank west of it and Patala Ground below. Pure data, no drawing.
//
// Looked at 2026-12-23.
// [drive]  "St.Aloysius Chapel, Mangalore | #roadtrip #travel #chapel #tourist", channel Travel Traveller, posted 2025-11-21, https://www.youtube.com/watch?v=4K-lEqhjEUw : a car drives in, gate 2:11 to 2:14, road 2:15 to 2:24, forecourt from 2:26.
// [drone]  "St Aloysius College Mangalore | Iconic Hilltop Campus Drone View 2020", channel Drone Shots Only, filmed 2020, posted 2025-06-22, https://www.youtube.com/watch?v=jUvyCh7baH4 : 0:08 to 0:28 from the south.
// [film]   "St Aloysius Institutions Mangalore | Aerial View", channel Eyeperture Studios, posted 2017-01-24, https://www.youtube.com/watch?v=w73v9lvvgHU : 0:58 to 1:05 the ground from the south-west.
// [sat]    Google satellite view at 12.873058,74.844277 and 12.873058,74.844737, 136 m high ("Map data 2026", picture date not given); 0.1455 m a pixel, checked against College Road.
import { off, along, flat, track } from './aloysius.area.js';
import { WAY } from './aloysius.hill.data.js';

export { WAY };
/** Middle line and half the width of the tar, point by point. The tar reaches from wall to wall [drive]. Both lines were 7.2 m apart by the eye height of the car (1.2 m, ESTIMATED), the same as from the air; at the lower end 3.7 m, at the piers 4.6 m. */
export const MID = WAY.map((p) => [p[0], p[1]]), HALF = [2.3, 2.4, 3, 3.4, 3.6, 3.6, 3.6, 3.6, 3.6, 3.6, 3.6, 3.4, 3, 2.4, 1.85];
/** Unit vector across the road at a point, to the west. */
const across = (i) => { const a = MID[Math.max(0, i - 1)], b = MID[Math.min(MID.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; };
/** The line d metres outside the tar's edge. side 1: west, -1: east. */
export const edge = (side, d = 0) => MID.map((p, i) => { const q = across(i), w = (HALF[i] + d) * side; return [p[0] + q[0] * w, p[1] + q[1] * w]; });
export const WEST = edge(1, 0.12), EAST = edge(-1, 0.12);

/** Wall on the east side [drive] 2:15 to 2:24: plain, grey-blue, holes for water, cream pilasters. Height and spacing from the same picture with the eye at 1.2 m: ESTIMATED to 0.2 m. The first metres after the gate carry iron bows like the west side. */
export const WALL = { h: 1.85, bay: 3.35, from: 9.5, net: 3 };
/** Fence on the west side [drive], built like the one round the chapel, only higher. */
export const RAIL = { bay: 4.9, solid: 0.95, post: 1.95 };
/** The ball courts between the road's wall and the paving, by their corners on [sat] (12.872920,74.845450, 68 m high, 0.0726 m a pixel; the big one is 28.7 m long there, 28 in the rules). In e, n; long axis on compass 165, not along the yard.
 * north: one blue ground with three small courts across it, new since [drone] (there it was tar with a painted key). south: a full basketball court, grey-green with red keys. Until 2026-12-23 the model had it 20 m too far south-east. */
export const COURTLEVEL = 29.1, AX = [Math.sin(165.2 * Math.PI / 180), Math.cos(165.2 * Math.PI / 180)], SIDE = [-AX[1], AX[0]]; // AX points south, SIDE east
export const onCourt = ([e, n], a, b) => [e + AX[0] * a + SIDE[0] * b, n + AX[1] * a + SIDE[1] * b];
export const SOUTHCOURT = { mid: [40, -307.2], half: [14, 7.5] }, NORTHCOURT = { P: [[18.2, -259.2], [35.3, -257.2], [42.9, -283], [24.9, -287.6]], mid: [30.6, -272.4], rows: [-8.9, 0.2, 9.2] };
/** Thin lamp mast between the courts and the paved ground, foot and height [drone] 0:16 to 0:24. Place good to about 3 m; height and number of lamps ESTIMATED. */
export const COURTMAST = [44.6, -285.4, 9];
/** Red stage at the south end of the courts, a star with uneven points [sat]; steps round it [drone] 0:20. */
export const STAR = [[31.3, -334.8], [34.9, -332.4], [36.3, -330.8], [38.9, -329.7], [43.6, -328.6], [44.7, -332.6], [45.1, -339.8], [40.3, -342.4], [38.2, -346], [32.4, -345.7], [35.6, -342.4], [36, -339.1], [33.8, -336.2]];
/** Hoops: foot e, n, which way they look (1: south, -1: north), colour of the arms. Feet from [drone] 0:16, checked with [sat]; the yellow arms and a blue board are there in [drive] 2:22 too. */
export const HOOPS = [[36.6, -291.8, 1, '#d9b33c'], [43.6, -323.2, -1, '#d9b33c'], [33.4, -289.9, -1, '#3b56b0']];
/** Earth behind the wall beside the south court, with trees and plants in it [drive] 2:18 to 2:21. The wall has holes for water, so the earth stands higher than the road; how much is ESTIMATED. North of n -291 the blue ground lies right behind the wall [sat]. */
const COURTSIDE = [[26.8, -290.4], [29.2, -295.6], [36.2, -323.4], [34.2, -329.5], [30.6, -334.6], [31.6, -346.4]];
export const BED = [[23.6, -290.4], ...COURTSIDE, [22, -347.5], ...edge(-1, 0.27).slice(6, 11)];
const wall = EAST.map((p, i) => [...p, WAY[i][2]]), court = COURTSIDE.map((p) => [...p, COURTLEVEL + 0.08]);
export const bedLevel = (e, n) => { const [a, h] = along(wall, e, n), [b, g] = along(court, e, n), k = Math.min(1, a / (a + b + 0.01)), fade = Math.max(0, Math.min(1, (n + 351) / 12)) * Math.max(0, Math.min(1, (-289 - n) / 9)); return (h * fade + g * (1 - fade) + 0.75 * fade) * (1 - k) + g * k; };

/** Patala Ground, also APJ Abdul Kalam Ground: red earth, edge from [sat]. Its goals [sat]: the bars, 82 m apart.
 * Level: from [drone] at 0:16, camera worked out from seven roof corners and two points of the south court (9 pixels off on average): the goal line fits the satellite at 13, and the hoops and lamps, not used for it, come out within 2 m. The foot of the Science Block beside it reads 10. The survey says 17, with trees in it. ESTIMATED, 2 m either way. */
export const FIELD = [[-55.5, -261.5], [-40, -262.5], [-22.8, -266], [-18.5, -279], [-17, -287.7], [-11, -302], [-8.6, -312.5], [-9.7, -335.7], [-17, -351.7], [-33, -366], [-54.8, -369], [-62, -350], [-67, -341.5], [-62.5, -308], [-65, -300.8], [-60.6, -280.4]], FIELDLEVEL = 13;
export const GOALS = [[[-39.6, -266], [-32.3, -266]], [[-41.8, -348.5], [-34.5, -348.5]]];

/** Wooded bank between the road and the ground: a straight slope. No picture shows the earth under the trees. */
const BANK = [...FIELD.slice(2, 9), [-6, -366], ...WEST.slice(3)], foot = off(FIELD, 60), top = WEST.map((p, i) => [...p, WAY[i][2]]);
const bankLevel = (e, n) => { const a = foot(e, n), [b, h] = along(top, e, n), k = a / (a + b + 0.01); return FIELDLEVEL + (h - 0.15 - FIELDLEVEL) * k; };
export const AREAS = [flat(FIELD, FIELDLEVEL, 9), flat(BANK, bankLevel, 6), track(WAY, 6, 5.2), flat([...NORTHCOURT.P.slice(0, 2), [47, -283], [50.5, -293], [58, -318], [58, -347], [31.6, -346.4], [36.2, -323.4], [29.2, -295.6], [26.8, -290.4], NORTHCOURT.P[3]], COURTLEVEL, 1.5), flat(BED, bedLevel, 0.12), flat([...edge(1, 0.3), ...edge(-1, 0.05).reverse()], (e, n) => along(WAY, e, n)[1], 0.12)];
/** Guessed blocks and trees of the far view that have to go. */
export const CLEAR = [[-38, -300, 34], [-38, -340, 32], [2, -330, 22], [8, -300, 20], [30, -330, 16], [0, -285, 16]];

/** Trees one by one [e, n, kind, size]. Crowns behind the wall from [drive] and [sat]; those of the bank stand crown to crown [sat] [drone], so their places are ESTIMATED. The kinds cannot be told from these pictures: they are leaf shapes, not species. */
export const TREES = [
[29.4, -299.5, 'broad', 1.05], [31.6, -311, 'broad', 1.3], [32.2, -320, 'broad', 1.15], [27.4, -325.5, 'broad', 1.2], [25.4, -338, 'broad', 1.1], [51.8, -332, 'broad', 1.25], [58, -338, 'broad', 1.2], [48.6, -344, 'broad', 1.1],
  ...[[2.5, -276, 1.5], [-6, -272, 1.4], [7.5, -286, 1.6], [-3, -285, 1.7], [-11, -280, 1.35], [11, -296, 1.7], [1.5, -298, 1.8], [-8, -294, 1.5], [14.6, -307, 1.7], [5.5, -310, 1.9], [-3, -309, 1.55], [13.8, -319, 1.75], [3.5, -322, 1.8], [-3.4, -321, 1.45], [11.6, -331, 1.7], [1, -334, 1.85], [-5, -332, 1.4], [8.6, -343, 1.6], [-2, -345, 1.7], [-10.6, -347, 1.4], [5.4, -353, 1.45], [-6.5, -356, 1.5], [-17, -360, 1.3], [1.6, -363.5, 1.25], [-27, -371, 1.3], [-41, -374, 1.35]].map(([e, n, s], i) => [e, n, ['broad', 'banyan', 'broad', 'fine', 'broad', 'rain'][i % 6], s * (i % 6 === 5 ? 0.62 : i % 6 === 1 ? 0.72 : 0.86)]),
];
/** Palms [e, n, height to the crown]: the first two by their crowns on [sat]; the first is the one over the wall in [drive] 2:15 to 2:20. */
export const PALMS = [[31, -303.6, 11], [28.4, -345, 10], [-7.5, -303, 13], [8.6, -326, 14.5], [-13.5, -339, 12]];
