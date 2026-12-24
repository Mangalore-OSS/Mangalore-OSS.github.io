// City Centre mall: stairs, lifts, washrooms, the fifth floor with the way to the back doors on City Centre Road, and the long escalators to the car park on the roof. Pure data; frame as in citycentre.in.data.js (x along the front, u behind it, y above f0).
// SEEN in the walk of Oct 2025 (W), followed step by step on 2026-12-23: stair and two lifts in an open lobby south of the east well on every floor (3:34 to 3:42, 4:52, 8:00 to 8:10, 10:51 to 11:05, 15:19 to 15:28, 17:21, 18:19); escalators with a stair on their right from the hill end of the fourth floor up to the fifth (19:05 to 19:32);
//   on the fifth floor: one arrives in a round hall with a lit ring in the ceiling, right by the back doors (19:32 to 19:44); behind the food stands the dark undersides of two long escalators that rise to the right along the back wall and leave through the ceiling (19:34 to 19:39; J 0:03 to 0:12); a supermarket beside the way down; a straight corridor of over 60 m toward the street (19:44 to 21:26).
// SEEN on the red signs that hang in the halls: on f2 (10:13) lift, washrooms, drinking water and a lift for trolleys to the left, lift and stair to the other side; on f4 (19:05) lift and escalator to the left, a lift, washrooms, water and the food court ahead; on f5 (19:38) escalator and cars to the right, (19:44) lift, stair, water and washrooms to the left. So the washrooms and a second group of lifts lie on the north side, away from the stair.
// SEEN from the lane (Street View May 2025, C3): glass front with a stair behind it on the left that goes down. SEEN from the air: the roof, see ROOF.
// TOLD by the project owner, 2026-12-23: several staircases in many places, two or three lifts at least, several escalators; from the food court one escalator to the fifth floor, from there a very long one to the bowling alley, where the parking lots also are.
// ESTIMATED: that the back doors open on the fifth floor (one storey over the food court, and the lane lies just as high); where exactly the second lifts and the washrooms stand on the north side and what the washrooms look like; the small stair on the north side; every size without a letter.
import { LEVELS, level } from './citycentre.levels.js';
import { world, local } from './citycentre.in.data.js';
import { A, B, DOORS, OUTLINE } from './citycentre.back.data.js';

const LA = local(...A), LB = local(...B), LL = Math.hypot(LB[0] - LA[0], LB[1] - LA[1]), D = [(LB[0] - LA[0]) / LL, (LB[1] - LA[1]) / LL], IN = [-D[1], D[0]].map((v) => v * ((D[0] * (30 - LA[1]) - D[1] * (30 - LA[0])) > 0 ? 1 : -1));
/** Plan point s metres along the wall of the back doors (from A) and d metres inside it. */ export const door = (s, d = 0) => [LA[0] + D[0] * s + IN[0] * d, LA[1] + D[1] * s + IN[1] * d];

// ---- stairs that turn once. x0: where the first flight begins and the second ends; s: way it goes in x; end: wall behind the landing; first, second: the two flights in u
export const TURNS = [
  { id: 'south', x0: 38.9, s: 1, end: 43.64, first: [73.12, 74.62], second: [71.5, 73], from: ['f0', 'f1', 'f2', 'f3', 'f4'], basis: 'seen' },
  { id: 'north', x0: 20.7, s: -1, end: 15.9, first: [27.1, 28.5], second: [28.6, 30], from: ['f0', 'f1', 'f2'], basis: 'told' },
];
export const next = (f) => `f${+f[1] + 1}`;
/** One storey of such a stair: heights, risers in a flight, depth of a tread, edge of the landing. */
export const flight = (t, f) => { const y0 = level(f).y, y1 = level(next(f)).y, n = Math.round((y1 - y0) / 2 / 0.163), go = 0.27; return { y0, y1, mid: (y0 + y1) / 2, n, go, rise: (y1 - y0) / 2 / n, x0: t.x0, xl: t.x0 + t.s * go * (n - 1), end: t.end, s: t.s }; };
/** Escalators from f4 to f5: middle, foot; the straight stair on their right; and the stair behind the glass by the back doors, which ends at a closed door. */
export const RISE5 = { x: 42.4, u: 84, run: 8.9, wall: [40.6, 45.95] }, BESIDE = { x: [44.15, 45.75], u: [85.2, 92.85], n: 22 };
/** The long pair from f5 to the roof along the wall of the back doors: s of its foot and head (metres from A), distance of its middle from the wall. 30 degrees over two storeys give 13.3 m of slope; its hut on the roof, seen from the air, ends where this ends. */
export const LONG = { foot: 40.2, head: 24.4, d: 2.05, shaft: { s: [23.4, 39.6], d: [0.12, 3.95] }, open: { s: [25, 33.4], d: [0.3, 3.8] } };
/** The hut over its head, on the roof: along the wall from s, from the wall inwards. From the air, about 2 m. gate: the way out to the cars. */ export const HUT = { s: [22, 44], d: [0, 9.2], h: 3.3, gate: [25.4, 29.4] };
/** The roof from the air (Google Maps satellite picture, 2026, looked at 2026-12-23), about 3 m: two long sheds with sheet roofs along the street side, machines, two flat blocks in the south, the rest one open deck with rows of marks. Which shed or block holds the bowling alley nobody has shown: here the north end of the shed next to the deck (ESTIMATED). */
export const ROOF = { sheds: [[17, 84, 17.5, 29.5], [17, 84, 29.5, 41]], h: [2.6, 4], machines: [50.5, 65, 43, 61], blocks: [[66, 76, 43, 60], [70, 93, 61, 80]], deck: { x: [3, 65.5], u: [41, 116] } };
/** Rows of bays on the deck: [x, u of the first, how many, step], 2.5 m wide and 5 m deep along x. Rows of marks are SEEN from the air, their number is ESTIMATED. */ export const BAYS = [[8, 66, 8, 2.5], [18, 56, 14, 2.5], [23, 56, 14, 2.5], [35, 56, 12, 2.5], [40, 56, 12, 2.5]];
/** Edge of the roof as pieces [a, b] in the plan, without the part that lies inside the sheds. */
export const EDGE = OUTLINE.map((p, i) => [local(...p), local(...OUTLINE[(i + 1) % OUTLINE.length])]).flatMap(([a, b]) => { const c = (p) => p[1] > 30 && p[1] < 34; return c(a) && c(b) ? [] : [[c(a) && b[1] < 30 ? [a[0], 17.5] : a, c(b) && a[1] < 30 ? [b[0], 17.5] : b]]; });
/** Bowling alley: room, line where the lanes begin, how they run (toward small x), door to the deck. Six lanes of the usual size, 18.3 m from the line to the first pin. */ export const BOWL = { x: [20.4, 50.6], u: [29.8, 40.7], line: 43, pins: 24.7, lanes: 6, door: [46.2, 48.2] };
export const GLASS = { s: [9.35, 11.25], d: [3.5, 9], land: 10.4, n: 21, down: 3.5 };

// ---- lifts. wall: the line their doors stand in, as somebody in front of them reads it; mid: middle of each door along it
const CAB = { h: 2.25, sill: 0.2 }, DOOR = { h: 2.1, seconds: 1.6 };
export const LIFTS = [
  { id: 'south', wall: [[43.2, 71.3], [43.2, 64.4]], mid: [2, 5], floors: ['f0', 'f1', 'f2', 'f3', 'f4', 'f5'], rest: ['f0', 'f2'], who: 'all', basis: 'seen' },
  { id: 'north', wall: [[21, 20.6], [21, 26.4]], mid: [1.45, 4.35], floors: ['f0', 'f1', 'f2', 'f3', 'f4'], rest: ['f4', 'f0'], who: 'all', basis: 'told' },
];
/** Records of the four lifts (src/ways.js, src/lift.js): x along the wall, d behind it. */
const BASE_Y = (f) => level(f).y;
export const liftWays = (P3) => LIFTS.flatMap((L) => L.mid.map((m, i) => { const [a, b] = L.wall, n = Math.hypot(b[0] - a[0], b[1] - a[1]), t = m / n, p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], out = L.id === 'south' ? -0.9 : 0.9;
  return { id: `citycentre.lift.${L.id}${i + 1}`, kind: 'lift', joins: L.floors.map((f) => `citycentre.${f}`), who: L.who, set: L.id, mid: m,
    stops: L.floors.map((f) => ({ place: `citycentre.${f}`, floor: f, button: f[1], y: BASE_Y(f), at: P3(p[0] + out, p[1], BASE_Y(f)) })),
    cabin: { x: [m - 0.95, m + 0.95], d: [0.24, 1.78], h: CAB.h, sill: CAB.sill }, door: { x: [m - 0.52, m + 0.52], d: 0.08, h: DOOR.h, seconds: DOOR.seconds }, speed: 1.4, gain: 0.8, hold: 5, rest: L.rest[i], basis: L.basis, note: L.id === 'south' ? 'doors seen on f0, f2, f3 and f4; that they go on to f5 is taken from the signs there; cabin estimated' : 'only seen on the signs, which point to lifts beside the washrooms on the north side; place, stops and cabin are estimated' }; }));

// ---- openings in the floors and ceilings that no rail of the halls runs round
const [a, b] = [17.6, 41.6];
/** The fourth floor: to the hill end, with the hall before the cinema. */
export const PLAN4 = [[a, 7.25], [b, 7.25], [b, 43.6], [54.6, 43.6], [54.6, 60.5], [b, 60.5], [b, 64.4], [43.42, 64.4], [43.42, 71.4], [38.9, 71.4], [38.9, 74.7], [46.2, 74.7], [46.2, 98.8], [a, 98.8], [a, 26.4], [20.78, 26.4], [20.78, 20.6], [a, 20.6]];
/** Outline of a floor or of the ceiling under it, with the lobby of the south lifts and without stairs and shafts. up: the floor whose openings count; what: 'floor' or 'ceiling'. The ceiling over f4 has the opening WELL5 too. */
export function outline(up, what = 'floor', u0 = 7.25, u1 = 77.6) {
  const n = +up[1], north = n >= 1 && n <= 3; if (n === 5 || (n === 4 && what === 'floor')) return PLAN4;
  return [[a, u0], [b, u0], [b, 64.4], [43.42, 64.4], [43.42, 71.4], ...(n >= 1 ? [[38.9, 71.4], [38.9, 74.7], [b, 74.7]] : [[b, 71.4]]), [b, u1], [a, u1], ...(north ? [[a, 30.1], [20.7, 30.1], [20.7, 27], [a, 27]] : []), [a, 26.4], [20.78, 26.4], [20.78, 20.6], [a, 20.6]];
}

// ---- washrooms: a passage, on its right hand (somebody going in) the women's and then the men's room. o: middle of its mouth; d: way in; along s, across q to the right
export const WC = { wide: 2, long: 15.6, deep: 7.2, women: [3.7, 9.5], men: [9.7, 15.5], door: 0.95, at: [{ floors: ['f1', 'f2', 'f3', 'f4'], o: [21, 31.5], d: [-1, 0] }, { floors: ['f5'], o: [36.3, 78.6], d: [-1, 0] }] };
/** Plan point q metres to the right and s metres into a frame { o, d }. */ export const inFrame = ({ o, d }, q, s) => [o[0] + d[0] * s + d[1] * q, o[1] + d[1] * s - d[0] * q];

// ---- fifth floor
const W = (s) => door(s, 0.12);
export const F5 = { hall: { x: [18, 47], u: [88, 113] }, walk: { x: [12.5, 20.4], u: [27, 92] }, south: { x: [36.3, 38.9], u: [64.4, 88] }, round: { x: 33, u: 102, r: 5 } };
export const PLAN5 = [[12.5, 27], [20.4, 27], [20.4, 88], [36.3, 88], [36.3, 64.4], [43.42, 64.4], [43.42, 71.4], [38.9, 71.4], [38.9, 88], [39.6, 88], [39.6, 82.5], [59.7, 82.5], W(DOORS.s[0] - 0.6), W(43), [27.5, 112.4], [18, 103.5], [12.5, 92]];
/** Openings in it: over the escalators from f4 and the stair beside them; over the stair behind the glass. SHAFT7: in the ceiling, for the long escalators. */
const rect = ({ s, d }) => [[s[0], d[0]], [s[1], d[0]], [s[1], d[1]], [s[0], d[1]]].map(([p, q]) => door(p, q));
export const WELL5 = [[40.7, 84.1], [40.7, RISE5.u + RISE5.run], [45.95, RISE5.u + RISE5.run], [45.95, 84.1]], GLASS5 = rect({ s: GLASS.s, d: GLASS.d }), SHAFT7 = rect(LONG.shaft), OPEN7 = rect(LONG.open);
export { LEVELS, world, local };
