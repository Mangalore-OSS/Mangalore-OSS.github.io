// What happens at the edge of the open streets, for each way of going. Whoever pushes on against the edge is brought back in a way that fits:
// on foot you run to the nearest open street and on to a vehicle that stands or waits there, and get in; in a vehicle you are turned round on the nearest lane that leads back in.
// Any key or finger on the controls takes over again at once. The edge itself is src/route/fence.js: a street that is opened there moves it, for every way of going.
import { nearestStreet, room, CLOSED, LIMITS } from '../route/fence.js';

const PUSH = 1.5, SIGHT = 45, GIVEUP = 2.2;
/** Headings to try, nearest to the wanted one first. side: which way round the last obstacle it went, so that nobody dithers in front of a wall. */
const FAN = [0, 0.35, 0.7, 1.05, 1.4, 1.75, 2.1];
export function around(want, free, side = 1) { for (const f of FAN) for (const s of f ? [side, -side] : [side]) if (free(want + f * s)) return { h: want + f * s, side: f ? s : side }; return null; }

/** Metres left to the barricades of the closed end that somebody at e, n goes towards (h: which way), or null. Below 0: past them already, through a gap. Beside a wide road the ground behind the barricades still counts
 *  as its verge, so the edge alone does not tell that a street ends there: the barricades hold one back, and nothing followed. An end through which a way for this kind of going leads on is none. stuck: on foot and held up by something, a post for one; then the last 6 m count, not only the last 2.5. */
const through = new Map();
/** Does a way for this kind of going lead on through this closed end? */
export const goesOn = (c, how) => { const k = c.R.id + c.s + how; if (!through.has(k)) { const p = c.R.at(Math.max(0, Math.min(c.R.length, c.s + c.out * 6))); through.set(k, room(p[0], p[1], how) > 0); } return through.get(k); };
export function endAhead(e, n, h, how, stuck = false) {
  const reach = how === 'walk' ? (stuck ? 6 : 2.5) : (LIMITS[how] || LIMITS.car).short + 3; let best = null;
  for (const c of CLOSED) { const { R, s, out } = c, p = R.at(s); if (Math.hypot(p[0] - e, p[1] - n) > 24 || Math.cos(h - p[3]) * out < 0.5) continue; const q = R.near(e, n), left = (s - q.s) * out; if (left < reach && left > -8 && q.d < (q.r > 0 ? R.right : R.left) + 1.4 && (best === null || left < best) && !goesOn(c, how)) best = left; }
  return best;
}

/** The lane that leads back in: near, with open road ahead of it for a while, and with room for this vehicle. paths: those of the traffic; clear(e, n, h): could it stand there. */
export function laneBack(paths, at, how, clear, shut = null) {
  const found = []; for (const k in paths) { const P = paths[k]; if (shut?.has(P)) continue; const q = P.nearest(at.e, at.n); if (q.d > 90) continue;
    for (let d = 0; d < 100; d += 5) for (const s of d ? [q.s - d, q.s + d] : [q.s]) { if (s < 4 || s > P.L - 70) continue; const [e, n] = P.at(s), here = room(e, n, how), on = room(...P.at(s + 30), how), far = room(...P.at(s + 60), how); if (here < 4 || on < 3 || far < 2) continue; const h = P.heading(s); found.push({ P, s, e, n, h, cost: Math.hypot(e - at.e, n - at.n) + Math.max(0, here < 12 ? 6 : 0) }); break; } }
  found.sort((a, b) => a.cost - b.cost); return found.find((q) => clear(q.e, q.n, q.h)) || null;
}

/** o: {play, town, traffic, hint(text)} */
export function buildWayHome(o) {
  const { play, town } = o; let edge = 0, close = null, seen = -9, run = null, last = null, still = 0, side = 1, t = 0;
  const end = (say) => { run = null; play.lead = null; still = 0; edge = 0; if (say) o.hint(say); };
  const api = {
    /** Called by the edge itself when it holds somebody back. */ held() { seen = t; },
    get on() { return !!run; }, /** Is somebody pushing against the edge just now? */ get pushing() { return edge > 0; },
    /** Run back to the street, and into a vehicle if ride. */
    start(ride = true) { const me = play.me; if (!me || play.kind !== 'walk') return false; const S = nearestStreet(me.e, me.n); if (!S) return false; run = { S, ride, since: t, to: null }; last = { e: me.e, n: me.n }; still = 0; return true; },
    /** Straight to a vehicle that stands or waits nearby, and in. */
    fetch(v) { if (play.kind !== 'walk' || !v) return false; run = { S: null, ride: true, since: t, to: v }; last = { e: play.me.e, n: play.me.n }; still = 0; return true; },
    stop() { if (run) end(); edge = 0; seen = -9; },
    update(dt, now) {
      t = now; const me = play.me; if (!me) { if (run) end(); return; } const walk = play.kind === 'walk', w = play.wish;
      if (run) return walk ? go(dt, me) : end();
      if (me.auto || play.kind === 'ride') { edge = 0; return; } // the traffic's own way back: turnBack() in play.js
      const how = walk ? 'walk' : me.type, left = play.indoors ? 99 : room(me.e, me.n, how), off = left < -0.5 && (walk || Math.abs(me.v) < 0.3 || room(me.e + Math.sin(me.h) * 2 * Math.sign(me.v), me.n + Math.cos(me.h) * 2 * Math.sign(me.v), how) < left); // whoever drives back in by themselves is left alone
      // a vehicle may be stopped by what stands before the edge: a barricade, a parked car
      const blocked = !walk && left < 9 && Math.abs(me.v) < 0.3 && w.y > 0.3 && room(me.e + Math.sin(me.h) * 3, me.n + Math.cos(me.h) * 3, how) < left - 1;
      // before the barricades of a closed end: whoever gets no nearer although they go on, also backwards, also slowly along them
      const end = (walk ? w.x || w.y : Math.abs(w.y) > 0.3) && !play.indoors ? endAhead(me.e, me.n, walk ? me.dir : me.h + (w.y < 0 ? Math.PI : 0), how, walk && Math.abs(me.v) < 0.4) : null, nearer = end !== null && (close === null || end < close - 0.3 || end > close + 2); if (end === null || nearer) close = end; if (nearer && !off) edge = 0;
      const pushing = off || blocked || (end !== null && !nearer) || (t - seen < 0.3 && (w.x || w.y)); edge = pushing ? edge + dt : Math.max(0, edge - dt * 2); if (edge < PUSH) return; edge = 0;
      if (walk) { if (api.start(true)) o.hint('The open streets end here. Running back; steer to take over'); return; }
      const q = laneBack(o.traffic.paths, me, me.type, play.clear, o.traffic.closed); if (q) { play.turnRound(q); o.hint('The open streets end here. Turned round for you'); } else if (o.back()) o.hint('The open streets end here. Back on the road');
    },
  };
  function go(dt, me) {
    if (!play.asked) run.free = true; else if (run.free) return end(); // whoever steers takes over; the key that was still held at the edge does not count, only a new touch
    if (!run.to && run.ride && (run.look = (run.look || 0) - dt) <= 0) { run.look = 0.5; if (room(me.e, me.n, 'walk') > 2.5) run.to = town.best(me, SIGHT, (s) => room(s.e, s.n, s.type) > 0); } // not one that stands over the edge itself
    if (run.to && !town.takes(run.to)) { run.to = null; if (!run.S) return end(); }
    if (run.to && town.next(run.to, me)) { const v = run.to; end(); town.take(v); return; }
    const S = run.S, e = run.to ? run.to.e : S.e, n = run.to ? run.to.n : S.n, d = Math.hypot(e - me.e, n - me.n); if (!run.to && d < 1.2) return end('Back on the street');
    const r = around(Math.atan2(e - me.e, n - me.n), (h) => play.freeTo(h, Math.min(1.6, d)), side); if (r) side = r.side; play.lead = { h: r ? r.h : me.h + 2.4, run: d > 3, sure: !run.free };
    if (Math.hypot(me.e - last.e, me.n - last.n) > 1) { last = { e: me.e, n: me.n }; still = 0; } else still += dt;
    if (still > GIVEUP || t - run.since > 40) { const to = S || nearestStreet(me.e, me.n); end('Back on the street'); if (to && !play.setDown(to)) o.back(); } // something is in the way: set down there instead
  }
  return api;
}
