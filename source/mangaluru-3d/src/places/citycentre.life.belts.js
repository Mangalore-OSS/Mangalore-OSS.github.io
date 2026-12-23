// City Centre mall: people on the escalators. Each pair of belts has a few who ride up on the left, turn at the head, ride down on the right and turn again at the foot, so nobody appears out of nothing. They keep to the clock of the steps (steps() in citycentre.stairs.js) and stand in the middle of one step.
import { PAIRS, BELT, climb, spot } from './citycentre.ways.js';
import { world, ESC } from './citycentre.in.data.js';
import { BASE } from './citycentre.levels.js';
import { POSES, gait, mix } from '../people/pose.js';
import { passer } from './citycentre.life.data.js';

const COMB = 0.5, D = 0.36, FLAT = BELT.speed * Math.cos(Math.PI / 6), BEAT = D / FLAT, R = ESC.wide / 2 - BELT.side - BELT.wide / 2, WALK = 0.85; // as in citycentre.stairs.js; BEAT: seconds until the next step is where this one was
POSES.rider = (J, t, r, p) => { const s = POSES.stand(J, t, r, r[5] < 0.6 ? 0 : 3); return p.go > 0.02 ? mix(s, gait(J, p.phase || 0, WALK, r), p.go) : s; };
/** The round of one pair: times at which each part begins, counted from the first step up. */
const LOOPS = PAIRS.map((p) => {
  const east = !p.turn && p.x > 29.6, out = east ? 0.12 : p.turn ? 0.5 : 0.7, lo = p.u0 + COMB, hi = p.u1 - COMB, ride = (hi - lo) / FLAT, way = 2 * (COMB + out) + Math.PI * R, on = (min, at) => at + Math.ceil((min - at) / BEAT) * BEAT, from = lo - D / 2, t0 = (lo - from) / FLAT, t1 = on(t0 + ride + way / WALK, (from - hi) / FLAT), t2 = on(t1 + ride + way / WALK, t0); return { p, out, lo, hi, ride, way, t0, t1, all: t2 - t0 };
});
/** Where somebody is t seconds after the round began: [x, u, y, going 0..1]. */
function where(L, t) {
  const { p, out, lo, hi, ride, way } = L, turn = (s, top) => { const a = COMB + out, e = top ? hi : lo, d = top ? 1 : -1; if (s < a) return [p.x - d * R, e + d * s]; if (s > way - a) return [p.x + d * R, e + d * (way - s)]; const q = (s - a) / R; return [p.x - d * R * Math.cos(q), e + d * (a + R * Math.sin(q))]; };
  const up = L.t1 - L.t0, soft = (k) => Math.min(1, k * 9, (1 - k) * 9); if (t < ride) { const u = lo + FLAT * t; return [p.x - R, u, climb(p, u), 0]; } if (t < up) { const k = (t - ride) / (up - ride), [x, u] = turn(k * way, true); return [x, u, p.y1, soft(k)]; } if (t < up + ride) { const u = hi - FLAT * (t - up); return [p.x + R, u, climb(p, u), 0]; } const k = (t - up - ride) / (L.all - up - ride), [x, u] = turn(k * way, false); return [x, u, p.y0, soft(k)];
}
/** Who rides: which pair, and how many steps after the first one. Two who belong together stand two steps apart. */
export const RIDERS = LOOPS.flatMap((L, i) => { const n = Math.round(L.all / BEAT), at = [[2, 4, Math.round(n * 0.52)], [5, Math.round(n * 0.4)], [8, 10, Math.round(n * 0.7)]][i % 3]; return at.map((k) => ({ L, k, opts: { ...passer(), carry: null } })); });
export const riderSpots = () => RIDERS.map((q) => ({ q, e: 0, n: 0, h: 0, up: 0, pose: 'rider', shelter: true, opts: q.opts }));
/** Put everybody where they are at this moment (seconds of performance.now, as the steps). people: of the crowd made from riderSpots. */
export function ride(people, now) {
  for (const x of people) { const { L, k } = x.p.q, at = (t) => where(L, ((t - L.t0 - k * BEAT) % L.all + L.all) % L.all), a = at(now), b = at(now + 0.08), [e, n] = world(...spot(L.p, a[0], a[1])), [e1, n1] = world(...spot(L.p, b[0], b[1])); x.e = e; x.n = n; x.y = BASE + a[2] + 0.004; const h = Math.atan2(e1 - e, n1 - n), d = Math.atan2(Math.sin(h - x.h), Math.cos(h - x.h)); x.h += Math.abs(d) > 1.2 ? d : d * 0.25; x.p.go = a[3]; x.p.phase = (now * WALK / 1.25 + k * 0.37) % 1; }
}
