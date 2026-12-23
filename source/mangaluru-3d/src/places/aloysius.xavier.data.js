// St Aloysius campus, part "xavier": measurements of Xavier Block, LCRI Block, the swimming pool and the ground round them. Pure data, no drawing.
// Frame: s along compass 148, t along compass 58, as in the school (world() and local() in aloysius.area.js). Xavier Block, LCRI, the pool and the administrative block are square to it.
// Looked at 2026-12-23:
// [xav]   vtour.aloysiuscampus.com/?scene=60bf4c6ffbc1a8432142eb34 "Xavier Block" (about 2020-21): from the road junction, s 137.2, t 13.9. compass = hlookat + 339.4
// [lcri]  .../?scene=60bf4d1bb75c7562332b0855 "LCRI Block" (about 2020-21): from s 193.3, t 17.8. compass = hlookat + 333
// [lane]  .../?scene=60bf4cb11aa2a751d6129eb3 "St Aloysius Swimming Pool" (about 2020-21): from the lane before the pool building. from u 40.3, v 0.6 (pool axes). compass = hlookat + 64
// [pool]  .../?scene=60bf4cd8b75c7562332b0854 (about 2020-21): from the south-east end of the pool. from u 26.4, v 0. compass = hlookat, about
// [tower] .../?scene=60caffa5adff395ed2092ee5 "Aloysius Tower" (about 2020-21): north wall, roofs, how deep the pool lies. compass = hlookat + 303.7
// [film]  youtube.com/watch?v=xLbXG3Nbcbo "Campus Tour | St Aloysius deemed to be University Mangalore", channel St Aloysius University Mangaluru, about 2025: 0:20-0:27, 2:38-2:46
// [sat]   Google satellite picture (imagery 2026), 12.8739,74.8460 and 12.8744,74.8459: outlines. Roofs moved back 0.457 m along t for each metre above the yard; places below the yard the other way.
import { YARD, world, local, off, along, track } from './aloysius.area.js';
import { AREAS as LOWER } from './aloysius.xavier.field.data.js';
import { LEVELS, level } from './aloysius.xavier.levels.js';

/** Level of the entrance floor of Xavier Block and of the junction in front of it. */
export const J = YARD + level('f0').y;
/** Pool lane and pool edge: ESTIMATED to about 1.5 m. The storeys of Xavier Block counted from the lane give YARD - 16, the top of the pool house seen from the school tower YARD - 19. */
export const LANE = YARD - 17.5;
/** Road before LCRI: it rises about 1.45 m from the junction. MEASURED to 0.3 m [xav] [lcri]. */
export const J2 = J + 1.45;

/** Xavier Block as an empty shell, for the inside too (aloysius.xavier.in.js). Walls are thin and open at the doors; nothing solid fills the building.
 * Each wall is given by its two ends a, b, left to right as seen from OUTSIDE; x runs from a along the wall, y is the height above the entrance floor (= J). Use on(k, a, b, J). [e, n] in metres.
 * MEASURED ([xav], [sat], about 0.3 m): front wall and its bays, doors.front, front windows. MEASURED less well ([tower], [lane], about 1.5 m): depth, north wall. ESTIMATED: the end part (`end`), east wall, all windows below the entrance. UNKNOWN: south wall away from the front, everything inside.
 * Pictures of the inside: none looked at here. */
const S0 = 136.3, S1 = 165.5, T0 = 26.4, T1 = 71, y = (id) => level(id).y - level('f0').y;
const N1 = [1.63, 3.65], N3 = [7.75, 9.7], N2 = [4.75, 6.65], flip = ([a, b]) => [29.2 - b, 29.2 - a], F = LEVELS.map((l) => l.id);
const STAIR = [[-8.18, -7.18], [-4.63, -3.63], [-1.08, -0.08], [2.65, 3.6], [6.35, 7.35], [9.9, 10.9], [13.45, 14.45]].map(([a, b], i) => ({ id: F[i + 1], holes: i < 2 ? [[15.45, a, 17, b], [14, a + 0.42, 15.1, b], ...(i ? [] : [[12.2, y('b3') + 0.95, 13.5, y('b3') + 2]])] : [[14.2, a, 17, b]] }));
/** Opening at the second landing, high in the road wall: through it one looks up to the walkway behind the balconies. Stands in `holes` of the storey below that floor, marked 'head' as fifth value. MEASURED on the plane of the wall in https://www.instagram.com/p/CqCH7hPtysO/ at 54.65 and 54.7 s, against the landing and its dado (1.45 m): x 11.9 to 13.7, sill 0.57 over the upper floor, rail at 0.86 to 0.94; the top is hidden from 1.98 on, 2.2 is ESTIMATED. Seen again at 33.7 and 73.4 s; at 24.8 s with bars. sill, top, rail: over the upper floor. */
const HEAD = { x: [11.95, 13.7], sill: 0.55, top: 2.2, rail: 0.9, floors: ['b2', 'b1', 'f1', 'f2', 'f3'], barred: ['b2'] };
for (const id of HEAD.floors) STAIR.find((q) => q.id === F[F.indexOf(id) - 1]).holes.push([HEAD.x[0], y(id) + HEAD.sill, HEAD.x[1], y(id) + HEAD.top, 'head']);
/** Walkway behind the balconies, level with the floor of its storey: x along the front, z behind the front wall. door: opening in its south side to the way round the stair. TOLD by the project owner on 2026-12-23, SEEN through the openings above; ESTIMATED: width and height of the door. */
const WALK = { x: [11.6, 17.8], z: [-2.6, -0.77], door: { x: [17.6, 17.8], z: [-2.2, -0.7], h: 2.3 }, floors: ['b2', 'b1', 'f0', 'f1', 'f2', 'f3'] };
export const XAVIER = {
  base: J, s: [S0, S1], t: [T0, T1], wall: 0.23, storey: y('f2') - y('f1'),
  outline: [world(S0, T0), world(S1, T0), world(S1, T1), world(S0, T1)],
  /** Floor levels above the sea, lowest first, in the order of LEVELS; `entrance` is the index of f0. The last is the roof terrace in front and the rooms under the tiled roof behind. */
  floors: LEVELS.map((l) => YARD + l.y), entrance: F.indexOf('f0'), ids: F,
  walls: { front: { a: world(S0, T0), b: world(S1, T0), length: S1 - S0 }, north: { a: world(S0, T1), b: world(S0, T0), length: T1 - T0 }, east: { a: world(S1, T1), b: world(S0, T1), length: S1 - S0 }, south: { a: world(S1, T0), b: world(S1, T1), length: T1 - T0 } },
  /** The front has three parts: entrance block, open balconies set back between two brick piers, south block. x along the front wall. */
  parts: { entrance: [0, 11.5], balconies: [11.5, 17.7], south: [17.7, 29.2] }, balconyDepth: 2.6,
  /** The east end of the north wall stands out a little, x along the north wall. out: 0.35 to 0.9 m by the drone picture of aloysius.xavier.back.data.js (it was 1.6 from [tower], blurred). */
  end: { x: [0, 14], out: 0.6 },
  doors: [{ wall: 'front', x: [1.4, 4.75], y: [0, 2.68], floor: F.indexOf('f0'), note: 'main entrance: green folding grille gates, always open by day', basis: 'measured' }],
  // floor: index in floors; y above the entrance floor
  windows: [
    ...[N1, N3, flip(N3), flip(N1)].map((x) => ({ wall: 'front', floor: F.indexOf('f3'), x, y: [y('f3') + 1.75, y('f3') + 3.02], basis: 'measured' })),
    ...[N2, flip(N2)].flatMap((x) => [{ wall: 'front', floor: F.indexOf('f2'), x, y: [y('f2') + 1.3, y('f2') + 2.68], basis: 'measured' }, { wall: 'front', floor: F.indexOf('f1'), x, y: [y('f1') + 1.3, y('f1') + 2.53], basis: 'measured' }]),
    { wall: 'front', floor: F.indexOf('f0'), x: [5.4, 9.85], y: [1.4, 2.77], basis: 'measured', note: 'grille above a low brick wall with slits' },
    // north wall, x from its east end
    ...['b2', 'b1', 'f0', 'f1', 'f2', 'f3'].flatMap((id) => [[27.8, 30.1], [31.5, 33.9], [35.2, 37.5], [39.4, 41.6], [43, 45.3], [46.3, 48.5], [50, 52.4], [53.9, 56.2], [58.6, 60.9], [62.8, 65.2], [67, 69.2]].filter(([t]) => id !== 'f3' || t < 31 || t > 35).map(([t0, t1]) => ({ wall: 'north', floor: F.indexOf(id), x: [T1 - t1, T1 - t0], y: [y(id) + 1.15, y(id) + 3.05], basis: id[0] === 'f' ? 'measured' : 'estimated' }))),
  ],
  /** stair: the real holes in the road wall of the main stair, 2.6 m behind the front, [x0, y0, x1, y1], x along the front, y above the entrance floor. MEASURED against the landings in https://www.instagram.com/p/CqCH7hPtysO/ (2023-03-21, looked at 2026-12-23): 22.6 s low barred window of b3; 24.3, 24.65 and 33, 33.5 s on b3 and b2 a wide barred window with a smaller one beside it, same top, higher sill; 39.9, 54, 54.5 s above that one wide opening with a rail.
   * One more opening high up at the second landings: HEAD.
   * Openings without glass. `balcony` = back wall of the balconies, 2.6 m behind the front wall: x along the front, y above the entrance floor; they look into the main stair at its half landings. From the reel named in aloysius.xavier.levels.js, asked for by the inside part. `cheek`: arch from the lobby to the counter in the balcony recess, z behind the front wall. `terrace`: hole in the slab under f4 for the stair. `foot`: door on the east wall at b4, ESTIMATED: from the lane trees hide it. */
  open: { stair: STAIR, head: HEAD, walk: WALK, balcony: { x: [12.2, 17], y: [[-8.18, -7.18], [-4.63, -3.63], [-1.08, -0.08], [2.65, 3.6], [6.35, 7.35], [9.9, 10.9], [13.45, 14.45]] }, cheek: { x: 11.5, z: [-0.4, -2.45], y: [0, 2.75] }, terrace: { x: [11.8, 17.4], z: [-2.85, -8.05] }, foot: { x: [11.65, 14.15], y: [y('b4'), y('b4') + 2.4] } },
  stairs: [], // drawn in aloysius.xavier.stairs.js
};

/** Observatory on the roof: a round drum of steel sheets under a turning skirt and dome, on the terrace of a small square tower, and the spiral stair up to that terrace.
 * [film] https://www.youtube.com/watch?v=88Y5BBJvmks "Making of Imprints 2015-16", channel IMPRINTS 2K16, posted 2016-02-25: 47.5-52 s, the whole observatory against the sunset, the dome turning, people beside it. [reel] https://www.instagram.com/reel/DgFYoDusr_1/ (page staloysiusmangaluru): 0-4 s stair head, terrace, door; 50-61 s the spiral stair. [tower] scene, hlookat 177: tower, wall, drum and dome from the north-west, about 100 m off. All looked at 2026-12-23.
 * MEASURED: every share of the drum's width in [film] (joint, spring line, ball, shutters) to 3 percent; terrace floor, tower, terrace and the top on [tower] to about 0.4 m. ESTIMATED: the drum's width, 3.3 m on [tower] (blurred), 3.4 to 4.3 m against the people in [film]; column, treads, rails against a grown person in [reel], to 0.1 m; place of the stair to about 1.5 m: on the south-east side, as [film] shows it left of the drum when one looks at the sunset, [tower] does not show it, and in [reel] the solar panels lie behind it; where the door looks, to about 35 degrees.
 * CORRECTED with the drone picture named in aloysius.xavier.back.data.js (2025, 34.5 s): drum 4.1 m wide, terrace 6.6 m square, tower 4.9 m, its underside 4.6 m over the floor of f4 so that it stands free over the roof slab; place to about 0.7 m, checked on the satellite picture; stair column 4.4 m south of the middle of the drum, there on the south side of the terrace.
 * UNKNOWN: the foot of the stair (the ridge of the tiled roof hides it). ESTIMATED since 2026-12-23: it stands on f4 in an open well (stair.well: x, d; open: hole in the slab above; way: opening in the back wall of the terrace, x from, to, height), because the project owner says one goes from the gate on f4 to the observatory. lift: shaft of the lift through the floor of f4. ALSO UNKNOWN: the letters before and after "AL-SOLARIU" on the skirt; where the slit looks on any day (it turns).
 * at, stair.at: metres along s and t from the corner of the front (XAVIER.s[0], XAVIER.t[0]). radius: outside of the lower ring. floor: above the sea. door.height (= joint between ring and skirt), spring (foot of the dome), top (of the ball): above that floor. door.compass: the way it looks; door.turn: the same in the frame of plan(), from its z axis towards x; slit: the same, from the door. */
export const OBSERVATORY = { at: [17.5, 15.35], centre: world(S0 + 17.5, T0 + 15.35), radius: 2.05, floor: 50.6, spring: 3.05, top: 5.2, base: 4.9, terrace: 6.6, parapet: 0.85, slit: 0.6, door: { compass: 170, turn: (68 * Math.PI) / 180, width: 1.7, height: 2.3, basis: 'estimated' }, stair: { at: [21.95, 15.7], radius: 1.15, column: 0.21, rise: 0.21, turn: 14, foot: 'f4', well: { x: [19.65, 23.4], d: [12.8, 17.25], open: [20.2, 23.4, 12.95, 17.25], way: [19.75, 20.75, 2.1] } }, lift: { x: [18.05, 19.55], d: [12.5, 14.06] } };

/** LCRI Block: `t` starts at its orange wall, columns, belts and the porch stand before it as far as `line`; `door` is the back of the porch. Front from north to south, MEASURED from [lcri] and [sat] to about 0.4 m. Heights above the road before it (J2). Its storeys: 3.2 m. */
export const LCRI = { s: [175.5, 209.6], t: [29, 58.5], line: 28.05, base: J2, floors: [0.3, 3.4, 6.6, 9.8], parapet: [12.9, 14.1], roof: { s: [188, 208.4], t: [28.1, 58], eave: 14.2, crown: 16.6 }, porch: { s: [188.6, 197.5], way: [189.9, 196.9], door: 30.65 }, frame: { s: [189.4, 196.8], top: 10.35 }, columns: [[175.5, 177.2], [185.6, 187.2], [198.9, 199.6], [202.35, 202.8], [204.3, 205.1], [207.6, 209.6]] };

/** Swimming pool and its house, in the pool's own axes u (along the lanes, from the far end to the house) and v (to the north-east): it lies turned by 5.7 degrees against the school. Zero is the middle of the water.
 * MEASURED [sat] [lane] [pool]: water 50 x 25 m with ten lanes (nine dark lines), deck 5.8 m wide before the house, the house's two long sides, to about 0.5 m. ESTIMATED: the small pool, the shed beyond it, far ends of the walls. */
export const TURN = 0.0993, POOLMID = [70, 73.4], poolOf = (s, t) => { const a = s - POOLMID[0], b = t - POOLMID[1]; return [a * Math.cos(TURN) + b * Math.sin(TURN), b * Math.cos(TURN) - a * Math.sin(TURN)]; }, inPool = (s, t, m = 0) => { const [u, v] = poolOf(s, t); return u > -25 - m && u < 25 + m && v > -12.5 - m && v < 12.5 + m; }, poolAt = (u, v) => [POOLMID[0] + u * Math.cos(TURN) - v * Math.sin(TURN), POOLMID[1] + u * Math.sin(TURN) + v * Math.cos(TURN)];
export const POOL = { u: [-25, 25], v: [-12.5, 12.5], deep: 1.5, house: { u: [30.8, 37.6], v: [-13.3, 15.5], over: 2.75, top: 6.9 }, stand: -17.2, back: -19, small: { u: [16, 33], v: [24, 30] }, gate: [[44.6, 2.6], [46.2, -3.6]], post: [48.5, -8.7], greywall: [[38.2, 16.9], [40.2, 14.85], [44.5, 2.55]], stone: [[42.5, -18.8], [42.5, -12.8], [49.2, -11.9], [55.5, -12.3]], shed: { u: [-26, 21], v: [38, 56] } };

/** The way from the pool lane down to the Medicare block. TOLD by the project owner on 2026-12-23 (note on the spot): stairs go down here, all the way to Medicare, and then there is a turn. SEEN on Google Maps satellite (12.87495,74.84615, 145 m high, image of 2026, looked at 2026-12-23): a pale line leaves the lane beside the pool, runs north-east between the pool's deck and the trees, and further down a lane passes the long building and turns north to KRR Road.
 * ESTIMATED: place to about 4 m (the picture is shifted there by the slope), number and length of the flights, width, rail, all levels between the lane and the road. NOT SHOWN: how the lane comes out on KRR Road; it ends behind the Medicare block. steps, lane: [e, n, height]. */
export const DOWN = (() => { const at = (u, v, h) => [...world(...poolAt(u, v)), h], y = LANE; return { wide: 2, lanewide: 2.6,
  steps: [at(47.3, 2.3, y), at(45.6, 6, y), at(43.9, 10.6, y - 1.15), at(43, 13.6, y - 1.15), at(42.7, 18.4, y - 2.31), at(42.7, 22, y - 2.31), at(42.7, 26.8, y - 3.46), at(42.7, 31, y - 3.46), at(42.2, 36, y - 4.62), at(40.4, 39.8, y - 4.62), at(37.4, 43.8, y - 5.77)],
  lane: [at(37.4, 43.8, y - 5.77), [131, -118.5, y - 5.9], [139.5, -105, y - 6.1], [148, -92, y - 6.4], [153.5, -86.5, y - 6.6], [157.5, -81, y - 6.7], [159.5, -73, y - 6.9], [160, -62, y - 7.4], [160.5, -52, y - 8.2]] }; })();

const T = (P) => P.map((p) => world(...p));
/** Long tiled house between the school and the pool. Its west side and roof: [tower]; its wall to the pool: [pool], headings 230, 245 and 275. MEASURED on [sat] and [tower] to about 1.5 m: outline, ridge. The two pictures disagree by 3 m on its height (eaves at the yard or 4 m above it): 1 m above is ESTIMATED.
 * NOT SHOWN: its south end, the wall under the west eaves, any door. s, t; heights above YARD. */
export const LONGHOUSE = { s: [78.8, 116.6], t: [30.8, 41.4], eave: 1, ridge: 5.6, over: 0.7, west: -3.3, east: -8.6, bay: 4.2, first: 80.1, up: [-2.7, 2.35], low: [-8, 1.5], dormer: [97, 4.2] };
/** The road from the chapel's cross to the junction and up to LCRI, middle line with levels, s, t. It joins the chapel part along s 136.6, which falls there from YARD - 0.7 at t -10 to YARD - 1.5 at t 9. */
export const ROAD = [[143, -13, YARD - 0.65], [143, -10, YARD - 0.7], [143.5, 0, YARD - 1.12], [144, 9, J], [150, 14.6, J + 0.02], [162, 16.6, J + 0.25], [176, 17, J + 0.95], [188, 17, J2], [203, 17, J2 + 0.1], [216, 17, J2 + 0.15]];
/** Where the road stops at a railing and the ground drops, s, t. The north end is the slab by the chapel's corner. [xav] [lcri] */
export const EDGE = [[128, 17.1], [139.8, 17.1], [141, 17.7], [183, 21.1], [190.5, 21.9], [201.8, 22.4], [215, 22.8]];
/** The way down to the pool: steps between the chapel's garden wall and Xavier Block. Top from [xav], foot from [lane]; the middle lies in the dark under trees in both. TOLD by the project owner on 2026-12-23: coming from the top they turn left. That fits the foot, which lies 10 m to that side of the top. ESTIMATED: that the turn comes just past the small shed, the length and drop of every flight, and the turn back to the right further down. s, t, level; where the direction changes the point is the middle of a square landing. */
export const STEPS = [[134, 17.3, J], [134, 25.6, J - 3.8], [134, 27.4, J - 3.8], [134, 29.3, J - 4.46], [134, 30.6, J - 4.46], [132.7, 30.6, J - 4.46], [127.3, 30.6, J - 7.1], [126, 30.6, J - 7.1], [126, 31.9, J - 7.1], [125.6, 37.9, J - 8.42], [125.5, 39.9, J - 8.42], [124.2, 68.2, LANE + 0.05]];

const st = (P, h, ease) => { const d = off(P); return { d: (e, n) => d(...local(e, n)), h: typeof h === 'function' ? (e, n) => h(...local(e, n)) : () => h, ease, P: T(P) }; };
const mix = (a, b, k) => a + (b - a) * Math.max(0, Math.min(1, k));
export const roadLevel = (s, t) => along(ROAD, s, t)[1];
/** Foot of the drop beside the road, level: seen about 7 m down on [sat] and as open air behind the railing in [xav]. ESTIMATED. */
export const SUNK = J - 6.9;
/** Ground with its own height, in e, n. In order: the slope east of the road down to the pool; the pool and its lane; the steps; the road on top. */
const slope = (s, t) => mix(SUNK + mix(0, 1.6, (s - 150) / 50), LANE + mix(0, 2.5, (s - 160) / 40), (t - 34) / 32);
/** Peace Park: level behind its red wall, then up to the parking lot on top of the hill (33, see aloysius.hill.data.js). ESTIMATED between the two. */
const parkLevel = (s, t) => { const e = -24.97 + s * 0.52992 + t * 0.84805, n = -108.23 - s * 0.84805 + t * 0.52992, d = (e - 48) * 0.498 + (n + 355) * 0.867, k = Math.max(0, Math.min(1, 1 - (d + 2) / 17)); return YARD + 0.05 + (33 - YARD - 0.05) * k * k * (3 - 2 * k); };
export const AREAS = [
  st([[118, 20], [214, 25], [214, 88], [118, 88]], slope, 12),
  st([[214, 26], [300, 23], [300, 30], [214, 36]], (s) => mix(27.5, 18, (s - 222) / 70), 4.9), // edge above the cliff [field] 93, ESTIMATED to 2 m
  ...LOWER,
  st([[77, 27], [118, 27], [118, 43], [77, 43]], (s, t) => YARD + mix(LONGHOUSE.west, LONGHOUSE.east, (t - 30.8) / 10.6), 3.5),
  st([poolAt(-28, -19.5), poolAt(43.6, -19.5), poolAt(43.6, -24), poolAt(-28, -24)], LANE + 7, 5),
  st([poolAt(-28.2, -16.9), poolAt(-17.4, -19.25), poolAt(43.2, -19.25), poolAt(43.2, -12.3), poolAt(54, -12.3), poolAt(54, 12), poolAt(42, 34), poolAt(-31, 34), poolAt(-31, -5), poolAt(-28.2, -5)], LANE, 1.2),
  st([poolAt(-27, -14.5), poolAt(27, -14.5), poolAt(27, 14.5), poolAt(-27, 14.5)], LANE - 2.6, 1), // under the basin of the pool
  track(DOWN.steps.map(([e, n, h]) => [e, n, h - 0.22]), 2.4, 1.6), track(DOWN.lane.map(([e, n, h]) => [e, n, h - 0.06]), 3, 4),
  st([[131.8, 17.3], [136.2, 17.3], [136.2, 32.6], [128, 32.6], [127.6, 40], [126.4, 69], [122.2, 67.6], [123.4, 40], [123.9, 29.2], [131.8, 28.6]], (s, t) => along(STEPS, s, t)[1] - 0.25, 1.4),
  st([[163, -31], [262, -31], [262, 14], [163, 14]], YARD - 0.4, 4.9),
  st([[163, -31.8], [251, -31.8], [247.8, -57], [217, -53.6], [187, -51.6], [163, -41.6]], YARD - 0.4, 3),
  st([[262, -16.8], [292, -16.8], [306, -14], [306, 3], [298, 14], [262, 15]], YARD - 0.4, 4.9),
  st([[261, -17.6], [299, -17.6], [294, -39], [277, -50], [262, -60], [249, -63], [248, -57], [251.4, -39], [254.6, -30], [256.8, -26]], parkLevel, 0.4),
  st([[136.7, -14], [216, -14], ...EDGE.slice(1).reverse(), [136.7, 17.1]], (s, t) => (t > 8 ? roadLevel(s, t) : mix(roadLevel(s, t), YARD - 0.4, (s - 152) / 12)), 0.5),
  st([[128.4, 15], [137, 15], [137, 17.1], [128.4, 17.1]], J, 0.5),
  st([[136.6, 29.4], [165.2, 29.4], [165.2, 70.8], [136.6, 70.8]], (s, t) => Math.min(slope(s, t), J + y('b4') - 0.4), 0.3), // under Xavier Block, so that no hill stands in its lower floors
];
/** Circles [e, n, radius] where the guessed blocks and trees of the far view have to go, besides those on AREAS. */
export const CLEAR = [[143, -285, 15], [144, -306, 15], [150, -330, 15], [165, -360, 17], [186, -374, 17], [206, -380, 17], [226, -380, 14], [158, -254, 12], [128, -375, 15], [150, -395, 25], [175, -400, 25], [185, -422, 18]];
/** Trees and palms, s, t, kind, size. Crowns from [sat], kinds from [xav], [lane], [tower]. */
/** For palms the fourth number is the height in metres and the fifth how far the top leans, e and n. */
export const TREES = [
  [183.4, 20, 'rain', 1.15], // in the brick ring between the two blocks [xav] [lcri]
  [143.6, 23.7, 'palm', 21, [-0.5, 1.2]], [136.6, 20.2, 'palm', 22, [-0.6, 0.9]], // the two beside the entrance, their feet down in the drop [xav]
  [122.3, 36, 'broad', 2], [122, 32, 'broad', 1.6], [128.4, 46.4, 'broad', 1.5], [120, 50, 'rain', 1], [128.6, 57.4, 'broad', 1.5], [128.4, 64, 'broad', 1.5], [127.6, 51, 'rain', 1], [121.8, 56, 'broad', 1.5], // over the steps [xav] [lane]
  [121, 39.5, 'palm', 13], [119.6, 44.5, 'palm', 14], [75, 34, 'broad', 1.5], [74, 42, 'broad', 1.3], [128.6, 41, 'palm', 13], [122, 55, 'palm', 13], [127.6, 72, 'palm', 13], [126, 78, 'palm', 15], [131, 75, 'palm', 11], [132, 82, 'broad', 1.3], // [lane] [tower]
  [148, 84, 'broad', 0.8], [186, 78, 'rain', 1], [200, 72, 'broad', 1.3], [208, 80, 'palm', 13], [142, 82, 'palm', 12], // behind both blocks only [sat] shows crowns: kinds ESTIMATED. None before the back wall of Xavier Block, the drone picture of aloysius.xavier.back.data.js sees it free
  [218, 26, 'broad', 1.6], // beyond the south corner of LCRI [lcri]
];
