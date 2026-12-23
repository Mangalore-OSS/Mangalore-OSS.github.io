// City Centre mall: how people get about in it. WAYS lists the stairs and escalators in the form of src/ways.js. Pure data: the dataset reads it. The shapes a walker stands on: citycentre.walk.js.
import { PORCH as D, DOWN, ESC, DAIS, world, local } from './citycentre.in.data.js';
import { level, UP, BASE } from './citycentre.levels.js';
import { TURNS, flight, next, BESIDE, GLASS, door, liftWays } from './citycentre.up.data.js';
import { DOORS } from './citycentre.back.data.js';

/** Every pair: { id, x, u0 foot, u1 head, y0, y1, a, b: where the slope begins and ends }. The drawing (citycentre.stairs.js) and the walk (citycentre.walk.js) read the same list. */
export const PAIRS = ['west', 'east'].flatMap((w) => ESC[w].floors.map((f, i) => { const y0 = level(f).y + (w === 'east' && !i ? DAIS.h : 0), y1 = level(`f${i + 1}`).y, u0 = ESC[w].u, u1 = u0 + ESC.run; return { id: `citycentre.${f}.escalator.${w}`, floor: f, to: `f${i + 1}`, x: ESC[w].x, u0, u1, y0, y1, a: u0 + ESC.flat, b: u1 - ESC.flat }; }));
/** The pair up to the fifth floor turns away to the north: its u runs from x = turn backwards, its x is the u of the hall [W 19:09 to 19:32]. */
PAIRS.push({ id: 'citycentre.f4.escalator.north', floor: 'f4', to: 'f5', x: 15.1, turn: 21.3, u0: 0, u1: 8.9, y0: level('f4').y, y1: level('f5').y, a: ESC.flat, b: 8.9 - ESC.flat });
/** Plan point [x, u] of a point of a pair: across, along. */ export const spot = (p, x, u) => (p.turn ? [p.turn - u, x] : [x, u]);
/** Belts: the one on the left of somebody going up carries up, the other down [W: up on the left everywhere]. x: middle of the belt; way: +1 up. Speed along the slope, usual for malls. */
export const BELT = { wide: 0.98, speed: 0.5, side: 0.3 }, BELTS = PAIRS.flatMap((p) => [1, -1].map((way) => ({ p, way, x: p.x - way * (ESC.wide / 2 - BELT.side - BELT.wide / 2) })));
/** Height over f0 at depth u. */ export const climb = (p, u) => p.y0 + (p.y1 - p.y0) * Math.max(0, Math.min(1, (u - p.a) / (p.b - p.a)));

/** Metres a second, east and north, by which a belt carries whoever stands at a point of the city with feet at height y; null off the belts. */
export function carry(e, n, y) { const [x, u] = local(e, n), h = y - BASE; for (const { p, way, x: m } of BELTS) { const a = p.turn ? u : x, s = p.turn ? p.turn - x : u; if (Math.abs(a - m) > BELT.wide / 2 + 0.05 || s < p.u0 + 0.35 || s > p.u1 - 0.35 || Math.abs(h - climb(p, s)) > 0.5) continue; const v = BELT.speed * (s > p.a && s < p.b ? Math.cos(Math.atan2(p.y1 - p.y0, p.b - p.a)) : 1) * way, [e0, n0] = world(...spot(p, m, s)), [e1, n1] = world(...spot(p, m, s + 1)); return [(e1 - e0) * v, (n1 - n0) * v]; } return null; }

const mid = (a, b) => (a + b) / 2, P3 = (x, u, y) => [...world(x, u).map((v) => +v.toFixed(2)), +(BASE + y).toFixed(2)];
export const WAYS = [
  { id: 'citycentre.steps', kind: 'steps', joins: ['citycentre.terrace', 'citycentre.f0'], who: 'all', risers: 9, rise: +(UP / 9).toFixed(3), line: [P3(30, D.low[0], -UP), P3(30, D.low[1], -UP * 5 / 9), P3(30, D.high[0], -UP * 5 / 9), P3(30, D.high[1], 0)], basis: 'seen', note: 'risers counted in the walk of Oct 2025, sizes estimated' },
  ...PAIRS.map((p) => ({ id: p.id, kind: 'stair', joins: [`citycentre.${p.floor}`, `citycentre.${p.to}`], who: 'all', line: [[p.u0, p.y0], [p.a, p.y0], [p.b, p.y1], [p.u1, p.y1]].map(([u, y]) => P3(...spot(p, p.x, u), y)), basis: 'seen', note: p.turn ? 'pair of escalators, running; its place on the plan is estimated' : 'pair of escalators, running, the left one up; that the upper ones stand exactly over the lowest is estimated' })),
  ...TURNS.flatMap((t) => t.from.map((f) => { const q = flight(t, f), a = mid(...t.first), b = mid(...t.second), m = mid(q.xl, q.end); return { id: `citycentre.${f}.stair.${t.id}`, kind: 'stair', joins: [`citycentre.${f}`, `citycentre.${next(f)}`], who: 'all', risers: 2 * q.n, rise: +q.rise.toFixed(3), line: [P3(q.x0, a, q.y0), P3(q.xl, a, q.mid), P3(m, a, q.mid), P3(m, b, q.mid), P3(q.xl, b, q.mid), P3(q.x0, b, q.y1)], basis: t.basis, note: t.id === 'south' ? 'turns once; risers counted roughly in the walk' : 'told by the project owner that there are stairs in many places; where this one stands is estimated' }; })),
  { id: 'citycentre.f4.stair.beside', kind: 'stair', joins: ['citycentre.f4', 'citycentre.f5'], who: 'all', risers: BESIDE.n, rise: +((level('f5').y - level('f4').y) / BESIDE.n).toFixed(3), line: [P3(BESIDE.x[0], mid(...BESIDE.u), level('f4').y), P3(BESIDE.x[1], mid(...BESIDE.u), level('f5').y)], basis: 'seen', note: 'beside the escalators' },
  { id: 'citycentre.f5.stair.glass', kind: 'stair', joins: ['citycentre.f5', 'citycentre.f4.back'], who: 'all', shut: true, line: [P3(...door(mid(...GLASS.s), GLASS.d[0]), level('f5').y), P3(...door(mid(...GLASS.s), GLASS.d[1]), level('f5').y - GLASS.down)], basis: 'seen', note: 'seen from the lane through the glass; it ends at a closed door here, because nobody has shown where it goes' },
  { id: 'citycentre.f5.backdoors', kind: 'door', joins: ['citycentre.f5', 'citycentreroad'], who: 'all', line: [P3(...door(mid(...DOORS.open), 1), level('f5').y), P3(...door(mid(...DOORS.open), -1), level('f5').y)], basis: 'seen', note: 'two leaves of glass, drawn open; that they lead to the fifth floor is estimated from the height of the lane' },
  ...liftWays(P3),
  { id: 'citycentre.f0.waydown', kind: 'stair', joins: ['citycentre.f0', 'citycentre.b1'], who: 'all', shut: true, line: [P3(mid(...DOWN.x), DOWN.u[1], 0), P3(mid(...DOWN.x), DOWN.u[0], 0)], basis: 'seen', note: 'escalator; only its head is seen, the basement shop is not built' },
];
