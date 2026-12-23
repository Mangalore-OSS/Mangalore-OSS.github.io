// City Centre mall: how people get about in it. WAYS lists the stairs and escalators in the form of src/ways.js. Pure data: the dataset reads it. The shapes a walker stands on: citycentre.walk.js.
import { PORCH as D, DOWN, ESC, DAIS, world } from './citycentre.in.data.js';
import { level, UP, BASE } from './citycentre.levels.js';

/** Every pair: { id, x, u0 foot, u1 head, y0, y1, a, b: where the slope begins and ends }. The drawing (citycentre.stairs.js) and the walk (citycentre.walk.js) read the same list. */
export const PAIRS = ['west', 'east'].flatMap((w) => ESC[w].floors.map((f, i) => { const y0 = level(f).y + (w === 'east' && !i ? DAIS.h : 0), y1 = level(`f${i + 1}`).y, u0 = ESC[w].u, u1 = u0 + ESC.run; return { id: `citycentre.${f}.escalator.${w}`, floor: f, to: `f${i + 1}`, x: ESC[w].x, u0, u1, y0, y1, a: u0 + ESC.flat, b: u1 - ESC.flat }; }));
/** Height over f0 at depth u. */ export const climb = (p, u) => p.y0 + (p.y1 - p.y0) * Math.max(0, Math.min(1, (u - p.a) / (p.b - p.a)));

const mid = (a, b) => (a + b) / 2, P3 = (x, u, y) => [...world(x, u).map((v) => +v.toFixed(2)), +(BASE + y).toFixed(2)];
export const WAYS = [
  { id: 'citycentre.steps', kind: 'steps', joins: ['citycentre.terrace', 'citycentre.f0'], who: 'all', risers: 9, rise: +(UP / 9).toFixed(3), line: [P3(30, D.low[0], -UP), P3(30, D.low[1], -UP * 5 / 9), P3(30, D.high[0], -UP * 5 / 9), P3(30, D.high[1], 0)], basis: 'seen', note: 'risers counted in the walk of Oct 2025, sizes estimated' },
  ...PAIRS.map((p) => ({ id: p.id, kind: 'stair', joins: [`citycentre.${p.floor}`, `citycentre.${p.to}`], who: 'all', line: [P3(p.x, p.u0, p.y0), P3(p.x, p.a, p.y0), P3(p.x, p.b, p.y1), P3(p.x, p.u1, p.y1)], basis: 'seen', note: 'pair of escalators, drawn standing still; that the upper ones stand exactly over the lowest is estimated' })),
  { id: 'citycentre.f0.waydown', kind: 'stair', joins: ['citycentre.f0', 'citycentre.b1'], who: 'all', shut: true, line: [P3(mid(...DOWN.x), DOWN.u[1], 0), P3(mid(...DOWN.x), DOWN.u[0], 0)], basis: 'seen', note: 'escalator; only its head is seen, the basement shop is not built' },
];
