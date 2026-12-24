// Lobo Prabhu Court, the flats on Light House Hill Road where City Centre Road goes down to the west, with the yard, both streets before it and the houses next to it.
// Measured 2026-12-23 from Google Street View by crossing sight lines (scripts/triangulate.mjs), camera 2.1 m above the road. Which pictures: src/data/sources.js, entry "lobo".
//   Road pictures May 2025, from the top down: A0 R1 R2 R3 R4 R5 R6 R7 R8 R9 R10. Lane pictures May 2025, from the road westward: L1 ... L8, lower lane L9 L10. January 2023: J2 J3 J5 J7 (some fronts stand free of trees and buses only there).
// Marks behind a number or a line: m = measured from two or more pictures, s = seen, size taken from one picture, g = guessed because no picture shows it.
// It is people's home: outside, yard and open landings only, as the street pictures show them. No name, no number, nothing of the inside of a flat.
import { campusHeight } from './aloysius.data.js';
import { TOP as HILL } from './aloysius.hill.data.js';
import { terrainHeight, groundHeight } from '../terrain.js';
import { A, B, M1, M2, M3, W4, W3 } from './citycentre.back.data.js';

/** Own square axes: x along the lane to the east, z toward the lane (the building stands on negative z), both in metres from the north-west corner of the west wing. m */
export const O = [-195.6, -550.9], U = [0.9432, 0.3322], N = [-0.3322, 0.9432], YAW = Math.atan2(U[1], U[0]);
export const W = (x, z) => [O[0] + U[0] * x + N[0] * z, O[1] + U[1] * x + N[1] * z], at = (e, n) => { const a = e - O[0], b = n - O[1]; return [a * U[0] + b * U[1], a * N[0] + b * N[1]]; }, line = (P) => P.map(([x, z]) => W(x, z));

// ---- ground: heights are what Street View gives for its own car, less 41 m, as everywhere in this project
const ROAD = [[-109.9, -516.5, 31.3], [-114.8, -525, 31], [-119, -534.6, 30.6], [-122.1, -544.4, 30.1], [-124.6, -554.8, 29.65], [-125.4, -564.3, 29], [-125, -572.8, 28.3], [-124.4, -582.5, 27.8], [-123.9, -592.5, 26.5], [-123.4, -602.8, 25.9], [-122.4, -613, 25], [-121.3, -623, 24]]; // m; from A2 and A3 on hampan.data.js, `hampan-hill`, has the road
const LANE = [[-128.2, -520.5, 30.9], [-136.6, -522.3, 30.9], [-145.1, -525.8, 30.6], [-154.5, -529.6, 30.5], [-163.8, -533.7, 30.3], [-173.4, -537.1, 30.2], [-183, -540.4, 30.1], [-192.7, -543.5, 29.9], [-202.5, -546.4, 29.85], [-212.5, -549.2, 29.5], [-219.6, -546, 29.1], [-219.4, -538.8, 28.6], [-214.8, -532, 27.9], [-207.7, -526.7, 26.9], [-199.4, -521, 25.4], [-191.1, -515.1, 23.8], [-182.6, -508.8, 22.4]]; // m; from the second bend on it is City Centre Road (ksr.data.js, mall-lane), the same points
const FORE = [[44.6, -36.5, 29.1], [43.6, -45, 28.3], [42, -53, 27.7], [44, -66, 26.2], [47, -80, 25.3]].map(([x, z, h]) => [...W(x, z), h]); // forecourt of the houses down the road, a step above the kerb. s
export const FLOOR = 30.35, YARD = [[-7, -31], [50.4, -31], [51.6, -24], [53, -18.6], [54.2, -14.6], [55.4, 3.4], [-7, 3.4]]; // level of the paved yard, m at the gate and at the north front
/** Ground that is ours; outside it runs over into the hill (north-east) or eases down to the rough survey, which lies about eight metres too low here. */
export const OURS = [[-24, -34], [-24, 14], [2, 17], [100, 24], [104, -14], [84, -50], [84, -82], [34, -82], [30, -36]], EASE = 20;
const seg = (p, a, b) => { const x = b[0] - a[0], y = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y || 1))); return [Math.hypot(a[0] + x * t - p[0], a[1] + y * t - p[1]), t]; };
export const inside = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
const ring = (P, x, y) => { let d = 1e9; for (let i = 0; i < P.length; i++) d = Math.min(d, seg([x, y], P[i], P[(i + 1) % P.length])[0]); return d; };
const strand = (P, e, n) => { let d = 1e9, h = 0; for (let i = 1; i < P.length; i++) { const [q, t] = seg([e, n], P[i - 1], P[i]); if (q < d) { d = q; h = P[i - 1][2] + (P[i][2] - P[i - 1][2]) * t; } } return [d, h]; };
const ease = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }, near = (d) => 1 / (d * d + 0.35) ** 1.6;
const own = (e, n) => { const [a, ha] = strand(ROAD, e, n), [b, hb] = strand(LANE, e, n), [f, hf] = strand(FORE, e, n), [x, z] = at(e, n), c = inside(YARD, x, z) ? 0 : ring(YARD, x, z), s = near(Math.max(0, f - 1.5)), p = near(Math.max(0, a - 5)), q = near(Math.max(0, b - 2.6)), r = near(c) * 1.6; return (ha * p + hb * q + FLOOR * r + hf * s) / (p + q + r + s); };
const toHill = (e, n) => { let d = 1e9, at1 = null; for (let i = 0; i < HILL.length; i++) { const a = HILL[i], b = HILL[(i + 1) % HILL.length], [q, t] = seg([e, n], a, b); if (q < d) { d = q; at1 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; } } return [d, at1]; };
const MALL = [A, B, W4, W3, [-260, -480], M3, M2, M1]; // under the mall there is no hill: its rooms are there
/** Down the road Hampankatta begins (hampan.data.js, `hampan-hill`): what lies there is not ours. */
const DOWN = [W(8, -78), W(116, -78), [-60, -660], [-165, -660]];
/** Metres outside our own ground, 0 inside it; the level hilltop itself belongs to the hill, the mall to itself. */
export const beyond = (e, n) => { if (inside(HILL, e, n) || inside(MALL, e, n) || inside(DOWN, e, n)) return 1e3; const [x, z] = at(e, n); return inside(OURS, x, z) ? 0 : ring(OURS, x, z); };
export const mine = (e, n) => beyond(e, n) < EASE;
const over = (e, n, base) => { const d = beyond(e, n); if (d > 900) return base + (inside(OURS, ...at(e, n)) && inside(HILL, e, n) ? 0.08 : 0); if (d >= EASE) return base; const [q, p] = toHill(e, n), rise = q < 26 ? (campusHeight(...p) - own(...p)) * (1 - ease(q / 26)) : 0, h = own(e, n) + rise; return Math.max(h + (base - h) * ease(d / EASE), q < 20 ? base + 0.08 + 0.1 * Math.min(1, q / 2) : -1e9); };
/** Ground as drawn, and as felt under feet and wheels. */
export const H = (e, n) => over(e, n, campusHeight(e, n)), Hx = (x, z) => H(...W(x, z));
export const felt = (e, n) => over(e, n, Math.max(campusHeight(e, n), groundHeight(e, n) - terrainHeight(e, n) + campusHeight(e, n)));
export const BOX = (() => { const P = OURS.map((p) => W(...p)), g = EASE + 2; return { e0: Math.min(...P.map((p) => p[0])) - g, e1: Math.max(...P.map((p) => p[0])) + g, n0: Math.min(...P.map((p) => p[1])) - g, n1: Math.max(...P.map((p) => p[1])) + g }; })();

// ---- the building: two wings side by side, an open slot between them with the driveway, joined by the stair half way back
export const WEST = [0, 20.2], EAST = [24.85, 45.35], BACK = -29, LINK = [-19.4, -9.8]; // m (back wall: from the road only, R6 J7)
export const SLABS = [33.55, 36.7, 39.9, 43, 46.1], ROOF = [48.9, 50.2], OUT = { ns: 1.3, ends: 0.95 }; // tops of the floor slabs over ground to fourth floor; roof edge. m
export const BAYS = { wn: [6.5, 15.3], en: [29.8, 38.9], ws: [6.5, 15.3], es: [29.8, 38.1], deep: 1.6 }; // balconies between two rooms. North m, south-east m (J7), south-west g like the north
/** North front. [floor, x0, x1, h0, h1, kind]. m from L4 L5 L6 L7 L8. Kinds: brown timber, white and dark sliding, slats of glass, open casement, grille. */
export const NORTH = [
  [0, 3.6, 5.5, 32.3, 33.3, 'grille'], [0, 0.7, 1.8, 32.5, 33.4, 'dark'], [1, 3.6, 5.5, 34.8, 36.2, 'dark'], [1, 0.8, 1.8, 35.7, 36.2, 'slats'], [2, 3.6, 5.5, 37.6, 39, 'white'], [2, 0.7, 1.8, 37.7, 39, 'brown'], [3, 0.7, 1.8, 40.6, 42, 'white'], [3, 3.6, 5.5, 40.8, 42.2, 'dark'],
  [0, 18.2, 19.6, 31.6, 33.3, 'brown'], [0, 16.1, 17.4, 31.9, 33.2, 'white'], [1, 16.1, 17.4, 34.9, 36.2, 'brown'], [2, 18, 18.9, 38.5, 39.2, 'slats'], [2, 16.2, 17.9, 37.9, 39.4, 'open'], [3, 17.9, 19.3, 41, 42.3, 'white'], [3, 16.1, 17.4, 40.8, 42.3, 'dark'],
  [0, 28, 28.95, 31.6, 33.2, 'white'], [0, 25.9, 27.1, 32.4, 33.1, 'white'], [1, 27.8, 28.95, 34.8, 36.2, 'dark'], [1, 25.9, 26.95, 35.5, 36.2, 'slats'], [2, 27.8, 28.95, 37.9, 39.3, 'white'], [2, 25.8, 26.9, 38.9, 39.3, 'brown'], [3, 27.7, 28.9, 41, 42.5, 'dark'], [3, 25.8, 26.9, 41, 42.4, 'dark'],
  [0, 43.2, 44.5, 31.9, 33.3, 'brown'], [0, 39.7, 41.3, 31.8, 33.3, 'dark'], [1, 43.4, 44.5, 35.2, 36.3, 'brown'], [1, 39.6, 41.5, 34.8, 36.3, 'grille'], [2, 43.4, 44.5, 38.6, 39.3, 'slats'], [2, 39.6, 40.9, 37.9, 39.3, 'open'], [3, 43.4, 43.95, 41.9, 42.6, 'dark'], [3, 39.7, 41.2, 41.1, 42.5, 'white'],
  ...[4, 5].flatMap((f) => [[f, 0.8, 2], [f, 3.6, 5.4], [f, 16.2, 17.8], [f, 18.4, 19.4], [f, 25.8, 26.8], [f, 27.6, 28.9], [f, 39.8, 41.4], [f, 43.2, 44.4]].map(([q, a, b]) => [q, a, b, SLABS[f - 1] + 1, SLABS[f - 1] + 2.35, 'dark']))]; // the two top floors: behind the railings only bits show, s
/** What fills each half of a north balcony. [floor, x0, x1, kind]. s from L3 ... L8. */
export const FILL = [
  [0, 6.5, 10.8, 'glazed'], [0, 10.95, 15.3, 'grille'], [1, 6.5, 10.8, 'glazedT'], [1, 10.95, 15.3, 'panels'], [2, 6.5, 10.8, 'glazedW'], [2, 10.95, 15.3, 'grille'], [3, 6.5, 15.3, 'sliding'],
  [0, 29.8, 34.2, 'door'], [0, 34.35, 38.9, 'cage'], [1, 29.8, 34.2, 'glazedT'], [1, 34.35, 38.9, 'open'], [2, 29.8, 34.2, 'lattice'], [2, 34.35, 38.9, 'grille'], [3, 29.8, 34.2, 'open'], [3, 34.35, 38.9, 'open']];
/** East front by distance south of the north wall. North-east flat: flush walls below, railings only on the two top floors; from SPLIT on railings run round the corner on every floor. m from J3, checked in J5 R4. */
export const SPLIT = [-15.7, -14];
export const EASTF = [
  ...[1, 2, 3, 4].flatMap((f) => { const h = SLABS[f - 1]; return [[f, -13.35, -11.4, h + 1.15, h + 2.55, f > 2 ? 'white' : 'dark'], [f, -10.4, -9.8, h + 1.9, h + 2.6, 'dark'], [f, -9.15, -8.5, h + (f > 3 ? 1.1 : 1.9), h + 2.6, 'dark'], [f, -7.8, -5.7, h + 1.1, h + 2.6, f > 2 ? 'white' : f === 2 ? 'open' : 'brown']]; }),
  ...[2, 3, 4, 5].flatMap((f) => { const h = SLABS[f - 1]; return [[f, -27.6, -25.9, h + 1.05, h + 2.4, f === 5 ? 'open' : 'dark'], [f, -24.1, -22.7, h + 1.4, h + 2.5, 'dark'], [f, -21.1, -20.4, h + 1.7, h + 2.45, 'dark'], [f, -20.1, -19.5, h + 1.7, h + 2.45, 'dark'], [f, -18.3, -16.5, h + 1.1, h + 2.45, 'brown']]; })];
export const EASTBAY = [-5.1, -2.1]; // blue glazing on the third floor, black grille on the second, open on first and fourth. m
/** South front of the east wing, x and floor. m from J7. */
export const SOUTH = [[43, 44.25], [39.25, 41.1]], SOUTHBAY = [[5, 'open'], [4, 'green'], [3, 'panels'], [2, 'open'], [1, 'open']];
export const TANKS = [[25.9, -12.6], [26.6, -15.2]]; // two round white tanks over the stair, satellite picture
/** Glazing over the railings of the two top floors. [front, floor, from, to, kind]. s from L6 J3 J5. */
export const GLAZED = [['e', 5, -13.8, 1.1, 'posts'], ['n', 5, 25, 34, 'mesh'], ['n', 5, 16, 21.1, 'mesh'], ['n', 4, 15.8, 21.1, 'mesh'], ['n', 5, 9.8, 15.8, 'clear'], ['n', 4, 9.4, 13, 'mesh'], ['n', 4, 6.4, 9.4, 'slats'], ['s', 4, 30.6, 37.6, 'clear'], ['s', 5, 26, 30, 'clear']];
export const ACS = { n: [[2.1, 32.55], [1.9, 40], [17.45, 40.55], [28.95, 41.7], [41.3, 40.5], [38, 44.2]], e: [[-10.9, 40.3], [-25.3, 44.6], [-22.2, 47.3], [-12.2, 47]], s: [[42.1, 39.1], [41.9, 41.9], [38.4, 41]] }; // s
export const PIPES = { n: [6.25, 15.45, 29.45, 39.05], e: [-29, -15.9, -10.6, -9.4, -1.2, 0.02], s: [44.8, 38.4] }; // s

// ---- lane side: boundary wall 1.2 m with maroon coping and green chain-link on rusty posts, gates. x along the lane, z of the wall face. m from L2 ... L8
export const LANEWALL = [[[1.9, 4.45], [20.7, 4.4]], [[26.3, 4.3], [47.1, 4.2]], [[52.6, 4.2], [61.5, 4.3]]], WESTWALL = [[-4, 4.45], [-6.5, 4.45], [-10.8, 4.9]];
export const GATE = { w: [21.3, 4.4], e: [24.5, 3.9], leaf: [20.9, 24.3] }, GATE2 = [47.1, 52.6], GATE3 = [-4, 1.9];
export const BEDS = [[[1.9, 1.1], [20.3, 1.1], [20.3, 0.15], [1.9, 0.15]], [[25, 2.4], [28.6, 2.4], [29.4, 1.3], [45.3, 1.3], [45.3, 0.15], [25, 0.15]]]; // planted earth along the foot of the north wall, low kerb. s
// ---- north side of the lane. s from L1 ... L8 and R2, corners m
export const NLANE = [[-14, 9.4], [1.2, 9.1], [4, 9.8], [21, 10.4], [24.5, 9.7], [40, 9.7], [52, 10.4], [60.2, 10.9], [63.9, 11.7], [67.5, 11.6], [75.8, 13.4], [79.4, 14.7]], SLANE = [[-14, 4.6], [1.9, 4.2], [20.7, 4.15], [26.3, 4.05], [47.1, 3.95], [61.6, 5], [67, 5.3], [69, 4.9], [70.3, 4.5], [72.3, 2.6], [73, 0], [73, -3], [72.4, -4.3]];
export const ISLAND = [[78.6, 8.4], [79.6, 5.6], [81.6, 5], [83.4, 7], [83.6, 9.5], [80.4, 9.8]]; // m from L1 R2 J2
// ---- road front. m from R4 ... R8, J3 J5 J7
export const WKERB = [[72.4, -4.3], [70.9, -4.5], [68.6, -6], [64.5, -7.4], [61.5, -9.4], [59.6, -12.4], [57.8, -16.4], [56.2, -20.9], [54.7, -26], [53.9, -31], [53.2, -36], [50.9, -46], [48.6, -56], [45.6, -66], [42.5, -78]];
export const WALLR = [[51.3, -31.4], [52, -24], [53.2, -18.6], [54.6, -14.6]], EDGE = [[42, -78], [45.4, -66], [51.6, -46], [53.4, -39], [54.6, -34], [57.8, -27.6], [60.2, -21.5], [63.5, -14.6], [67.4, -8.7]];
export const EKERB = [[84, -5], [79.1, -11.1], [74.4, -17.3], [70.3, -23], [69.8, -24.8], [70.6, -26.4]], EKERB2 = [[78.5, -31.6], [69.6, -35.1], [66.2, -36], [63, -36.8], [61.4, -44], [58.8, -54], [55.6, -64], [52, -78]];
export const HOARDINGS = [ // [left foot, right foot as seen from the road, lower edge, upper edge, picture]. m
  { a: [52.55, -21.6], b: [55.25, -16.05], h0: 31.75, h1: 34.65, art: 'loboSaree', from: 'R4 J3' }, { a: [47.4, -31.1], b: [51.1, -27.4], h0: 32.5, h1: 38.7, art: 'loboZari', from: 'R6 J7' }, { a: [41.5, -34.5], b: [46.9, -34.3], h0: 32.6, h1: 38, art: 'loboTower', from: 'J7 R7' },
  { a: [57.4, -1.6], b: [57.6, 4.6], h0: 34.3, h1: 40.6, art: 'loboFood', from: 'R3 J2' }, { a: [66.3, -2.9], b: [60.7, -5], h0: 36.6, h1: 39.5, art: 'loboOld', from: 'R3 J3' }, { a: [60.9, -5.6], b: [66.3, -3.4], h0: 35, h1: 40.2, art: 'loboMba', from: 'R3 J3' }, { a: [84.8, -14.6], b: [89.8, -19.5], h0: 39, h1: 41.6, art: 'resort', from: 'R5, distance g' }];
export const POLES = [[52.5, -27.3, 8.6, 'mass'], [55.2, -6.3, 10.5, 'pair'], [58.2, -4.1, 10.5, 'pair'], [62.3, -9.75, 9, 'thin'], [69.65, 2.4, 8.5, 'coils'], [61.55, 4.7, 9.5, 'dark'], [23.5, 9.5, 8.4, 'mass'], [51.8, -37.4, 8.6, 'mass'], [72.5, -19, 8.8, 'steel'], [85.3, 15.1, 7.5, 'steel']]; // x, z, height, look. feet m, heights s
/** The street lamps among them, for the light at night: heads stand 0.6 m over the pole and reach away from the lane. That they burn is estimated: no night picture of this spot was found. */
export const LAMPS = POLES.filter((p) => p[3] === 'steel').map(([x, z, h]) => { const [e, n] = W(x, z); return { e, n, H: h + 0.55, arm: Math.atan2(U[1], -U[0]) * 180 / Math.PI, basis: 'estimated' }; });
export const STRANDS = [[[23.5, 9.5], [61.55, 4.7]], [[61.55, 4.7], [69.65, 2.4]], [[69.65, 2.4], [58.2, -4.1]], [[55.2, -6.3], [52.5, -27.3]], [[52.5, -27.3], [51.8, -37.4]], [[23.5, 9.5], [-9, 10]], [[69.65, 2.4], [98.9, -1.4]]]; // wires from pole to pole, s; the last goes over to the first pole of the hill
export const TREES = [['own', 51.2, -20.8, 1, 'dark crown to 46 m, stands before the building [R4 J3]'], ['own', 53.3, -14.6, 1, 'light green [R4]'], ['rain', 72.6, -1.3, 0.62, 'corner [R3 J2]'], ['fine', 81.2, 7.4, 0.34, 'traffic island [L1]'], ['broad', -15, -8, 1.1, 'behind the west yard [L8 sat]'], ['broad', -17, -20, 1.2, 'sat'], ['broad', 9, 19, 0.8, 'L8'], ['rain', 65, 17.5, 0.95, 'park behind the wavy wall, crowns close to one roof [J5 L3 L1]'], ['rain', 73, 23, 1.05, 'park'], ['banyan', 60.5, 25, 1, 'park'], ['rain', 82, 26, 1, 'park'], ['banyan', 70, 33, 1.1, 'park'], ['broad', 59.6, 15.6, 0.72, 'beside the ramp [L1]']];
export const PALMS = [[50.4, -25.2, 11.6]]; // areca by the wall [R4 J7]; the palms seen in the west from L8 stand in the round bed behind the mall (ksr.back.js)
/** Vehicles that stood there; kinds and colours change by the hour. [kind, x, z, turn in our axes: 0 = nose to the lane]. s */
const P1 = [['scooter', 54.4, -34, 118], ['bike', 54.8, -32.6, 112], ['scooter', 55.2, -30.4, 115], ['bike', 55.6, -29, 118], ['scooter', 55.9, -27.6, 112], ['bike', 56.4, -25.8, 116], ['scooter', 57, -23.6, 112], ['bike', 57.6, -21.6, 114], ['scooter', 58.3, -19.2, 112], ['bike', 59, -17.2, 110], ['scooter', 60, -14.8, 112], ['hatch', 53.2, -41.5, -11], ['suv', 51.9, -47.5, -12], ['hatch', 50.2, -53.8, -12], ['sedan', 48.2, -60.4, -14], ['hatch', 46.4, -66.6, -16], ['hatch', -3.8, 1.5, 100], ['hatch', -6.6, -4.8, 90], ['hatch', -8.4, -10.6, 92], ['sedan', -8.6, -14.6, 90], ['hatch', 7.7, 2.35, 272], ['scooter', 3.2, 2.5, 80], ['bike', 11.6, 2.4, 85], ['scooter', 33, 2.5, 95], ['bike', 34.6, 2.6, 92], ['scooter', 44.2, 2.4, 100], ['scooter', 42.4, 8.8, 60]];
export const STANDING = P1.map(([k, x, z, t]) => [k, ...W(x, z), (t - YAW * 180 / Math.PI + 360) % 360]);
