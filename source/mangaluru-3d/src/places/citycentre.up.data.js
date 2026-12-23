// City Centre mall: stairs, lifts and the fifth floor with the way to the back doors on City Centre Road. Pure data; frame as in citycentre.in.data.js (x along the front, u behind it, y above f0).
// SEEN in the walk of Oct 2025 (W): stair and two lifts in an open lobby south of the east well on f0 to f3 (3:34 to 3:42, 4:52, 8:00 to 8:10, 10:51 to 11:05), the same stair at the end of the aisle on f4 (17:21); two more lifts, and escalators with a stair beside them up to the fifth floor, on the north side at the street end of f4 (15:19 to 15:28, 18:19, 19:05 to 19:32);
//   on the fifth floor: a hall with a round pattern on the floor and a round lit ceiling, food stands, a supermarket with trolleys, toys, clothes and one long straight corridor (19:32 to 21:26).
// SEEN from the lane (Street View May 2025, C3): glass front with a stair behind it on the left that goes down.
// TOLD by the project owner, 2026-12-23: several staircases in many places, two or three lifts at least, several escalators.
// ESTIMATED: that the back doors open on the fifth floor (one storey over the food court, and the lane lies just as high); that the lifts at the street end stop on every floor; the way from the long corridor to the back doors; the small stair on the north side; every size without a letter.
import { LEVELS, level } from './citycentre.levels.js';
import { world, local } from './citycentre.in.data.js';
import { A, B, DOORS } from './citycentre.back.data.js';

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
/** Straight stair beside the escalators from f4 to f5, and the one behind the glass by the back doors, which ends at a closed door. */
export const BESIDE = { x: [20.9, 13.42], u: [16.95, 18.6], n: 22 };
export const GLASS = { s: [9.35, 11.25], d: [3.5, 9], land: 10.4, n: 21, down: 3.5 };

// ---- lifts. wall: the line their doors stand in, as somebody in front of them reads it; mid: middle of each door along it
const CAB = { h: 2.25, sill: 0.2 }, DOOR = { h: 2.1, seconds: 1.6 };
export const LIFTS = [
  { id: 'south', wall: [[43.2, 71.3], [43.2, 64.4]], mid: [2, 5], floors: ['f0', 'f1', 'f2', 'f3'], rest: ['f0', 'f2'], who: 'all', basis: 'seen' },
  { id: 'north', wall: [[21, 20.6], [21, 26.4]], mid: [1.45, 4.35], floors: ['f0', 'f1', 'f2', 'f3', 'f4', 'f5'], rest: ['f4', 'f0'], who: 'all', basis: 'seen' },
];
/** Records of the four lifts (src/ways.js, src/lift.js): x along the wall, d behind it. */
const BASE_Y = (f) => level(f).y;
export const liftWays = (P3) => LIFTS.flatMap((L) => L.mid.map((m, i) => { const [a, b] = L.wall, n = Math.hypot(b[0] - a[0], b[1] - a[1]), t = m / n, p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], out = L.id === 'south' ? -0.9 : 0.9;
  return { id: `citycentre.lift.${L.id}${i + 1}`, kind: 'lift', joins: L.floors.map((f) => `citycentre.${f}`), who: L.who, set: L.id, mid: m,
    stops: L.floors.map((f) => ({ place: `citycentre.${f}`, floor: f, button: f[1], y: BASE_Y(f), at: P3(p[0] + out, p[1], BASE_Y(f)) })),
    cabin: { x: [m - 0.95, m + 0.95], d: [0.24, 1.78], h: CAB.h, sill: CAB.sill }, door: { x: [m - 0.52, m + 0.52], d: 0.08, h: DOOR.h, seconds: DOOR.seconds }, speed: 1.4, gain: 0.8, hold: 5, rest: L.rest[i], basis: L.basis, note: L.id === 'south' ? 'doors seen on f0, f2 and f3; cabin estimated' : 'doors seen on f4 only; the other stops and the cabin are estimated' }; }));

// ---- openings in the floors and ceilings that no rail of the halls runs round
const [a, b] = [17.6, 41.6];
/** Outline of a floor or of the ceiling under it, with the lobby of the south lifts and without stairs and shafts. up: the floor whose openings count; what: 'floor' or 'ceiling'. */
export function outline(up, what = 'floor', u0 = 7.25, u1 = 77.6) {
  const n = +up[1], east = n >= 1 && n <= 5, north = n >= 1 && n <= 3, lobby = n <= 4 && !(n === 4 && what === 'floor') && n < 5, escal = n === 5;
  return [[a, u0], [b, u0], ...(lobby ? [[b, 64.4], [43.42, 64.4], [43.42, 71.4]] : []), ...(east ? [[lobby ? 43.42 : b, 71.4], [38.9, 71.4], [38.9, 74.7], [b, 74.7]] : lobby ? [[b, 71.4]] : []), [b, u1], [a, u1], ...(north ? [[a, 30.1], [20.7, 30.1], [20.7, 27], [a, 27]] : []), [a, 26.4], [20.78, 26.4], [20.78, 20.6], [a, 20.6], ...(escal ? [[a, 18.85], [21.3, 18.85], [21.3, 13.3], [a, 13.3]] : [])];
}

// ---- fifth floor
const W = (s) => door(s, 0.12);
export const F5 = { hall: { x: [8.5, 25.5], u: [11, 27] }, walk: { x: [12.5, 20.4], u: [27, 92.3] }, back: { u: [82.5, 92.3] }, round: { x: 16.45, u: 32.4, r: 3.1 } };
export const PLAN5 = [[8.5, 11], [25.5, 11], [25.5, 27], [20.4, 27], [20.4, 82.5], [36, 82.5], [36, 70.8], [38.9, 70.8], [38.9, 82.5], [59.7, 82.5], W(DOORS.s[0] - 0.6), W(DOORS.s[1] + 0.5), [46.3, 92.3], [12.5, 92.3], [12.5, 27], [8.5, 27]];
/** Openings in it: over the escalators, the shafts of the lifts, the stair behind the glass. */
export const WELL5 = [[13.4, 13.3], [13.4, 18.85], [21.3, 18.85], [21.3, 13.3]], SHAFT5 = [[18.9, 20.5], [18.9, 26.5], [20.78, 26.5], [20.78, 20.5]], GLASS5 = [[GLASS.s[0], GLASS.d[0]], [GLASS.s[1], GLASS.d[0]], [GLASS.s[1], GLASS.d[1]], [GLASS.s[0], GLASS.d[1]]].map(([s, d]) => door(s, d));
export { LEVELS, world, local };
