// Driver by driver: who keeps out of the tram's lane, who cuts in to get past a jam, and what happens when they cannot get back.
// One lane for cars and one track each way (long.js). Every vehicle has a length, a speed, a temper. A driver who cuts in looks first whether the track is free and no tram is near; to come back they need a gap, and in a jam there is none unless somebody lets them in. Until then the tram waits behind them.
// Numbers only, always the same for the same seed. A what-if: how people drive is assumed (LANE below).
import { CELL, stream } from './sim.js';
import { MIX, WEATHER } from './sim.seed.js';

/** What the drivers are like. All assumed: nobody has counted this here. */
export const LANE = {
  patience: { value: 20, low: 8, high: 45, note: 'Seconds in a crawling lane before a driver who does not mind the rule cuts in, on average' },
  sight: { value: 60, low: 35, high: 100, note: 'Metres to a tram behind at which a driver no longer dares to cut in, and wants back out' },
  courtesy: { value: 0.12, low: 0.04, high: 0.3, note: 'Chance each second that somebody in the lane leaves a gap for a driver who wants back in' },
  turn: { value: 0.35, low: 0.2, high: 0.5, note: 'Share of the vehicles that turn off at each big junction; as many come in there' },
};
const KIND = { two: [1.1, 0.35, 0.4], auto: [2.8, 0.8, 0.95], car: [4.2, 1.2, 1.35], van: [4.8, 1.3, 1.5], bus: [11, 2, 3.2] }; // length, gap when standing, seconds to the one in front
const LONG = 32.4, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** One direction for an hour. cut: share of drivers who cut in when it pays. want: vehicles (counted in cars) an hour that want along each piece. kerb: a kerb beside the track that can only be crossed at the mouths of streets. */
export function lane(R, Q, A, { d = 0, cut = 0.3, want = 900, headway = 300, riders = 600, minutes = 60, warm = 20, weather = 'dry', kerb = false, seed = 1, watch = null } = {}) {
  const C = R.ways[d].filter((c) => !c.none), N = C.length, L = N * CELL, dt = 0.5, r = stream(seed * 977 + d), w = WEATHER[weather], v0 = Q.free / 3.6 / w.road, slow = 1 + 0.35 * (w.road - 1), at = (s) => C[clamp(Math.floor(s / CELL), 0, N - 1)], kinds = ['two', 'car', 'auto', 'van'];
  const per = kinds.reduce((s, k) => s + MIX[k].share * MIX[k].pcu, 0), buses = Math.min(Q.buses * 0.5, want / MIX.bus.pcu * 0.3), rate = Math.max(0, want - buses * MIX.bus.pcu) / per / 3600, rateB = buses / 3600; // half of the buses are left: many of their people are in the tram
  const gates = C.flatMap((c, i) => (c.gate ? [{ name: c.gate, a: i * CELL, b: (i + 1) * CELL, o: r() * Q.cycle, q: 0 }] : [])), edges = C.map((c, i) => (c.shared && !(C[i - 1]?.shared) ? i * CELL : -1)).filter((x) => x > 0), mouth = C.map((c) => !!c.gate || R.line.inJunction(c.x, d, 4)), dwell = Q.doorsDead + 2 * riders / Math.max(1, R.stops.length - 1) / 3600 * headway * Q.board / R.doors;
  const lanes = [[], []], T = 1; // 0 the cars' lane, 1 the track: both sorted, the first in front
  const out = { trips: [], lost: 0, lostCut: 0, held: [], heldCut: [], cuts: 0, obey: [0, 0], cutters: [0, 0], stuck: 0, spots: new Float64Array(N), done: 0 }; let id = 0, tnext = 0, clock = 0, wait = 0, waitB = 0;
  const red = (g, t) => ((t + g.o) % Q.cycle) > Q.green * Q.cycle, thin = (s) => { const c = at(s); return c.shared ? 1 : clamp(3.2 / c.plan, 0.45, 1); };
  const born = (k, s) => ({ id: ++id, k, s, v: v0 * 0.6, len: KIND[k][0], s0: KIND[k][1], T: KIND[k][2] * slow, mind: r() < cut && k !== 'bus' ? 1 : 0, nerve: -Math.log(1 - r() * 0.98) * A.patience, crawl: 0, on: false, stand: 0, last: -1, t0: 0, ds: 0, out: false });
  const slot = (l, s) => { let a = 0, b = l.length; while (a < b) { const m = (a + b) >> 1; if (l[m].s > s) a = m + 1; else b = m; } return a; };
  /** Room for u in list l at its own place? rear: how much the one behind must have. */
  const fits = (l, u, sure = 1) => { const i = slot(l, u.s), f = l[i - 1], b = l[i], m = thin(u.s); if (f && f.s - f.len * m - u.s < u.s0 * m * 0.7 + Math.max(0, u.v - f.v) * 1.2) return -1; if (b && u.s - u.len * m - b.s < (b.tram ? 14 + b.v * 2 : b.s0 * m * 0.7) * sure + Math.max(0, b.v - u.v) * 1.3) return -1; return i; };
  const move = (u, from, to, i) => { lanes[from].splice(lanes[from].indexOf(u), 1); lanes[to].splice(slot(lanes[to], u.s), 0, u); void i; };
  /** The first one behind u that can still leave it room does so for a while: one after the other, like a zip. */
  const askFor = (l, u, t) => { const m = thin(u.s); for (let i = slot(l, u.s); i < l.length; i++) { const q = l[i]; if (q.tram) return; if (u.s - q.s > 45) return; if (u.s - u.len * m - q.s >= q.s0 * m) { if (!q.yield) { q.yield = u.id; q.until = t + 12; } return; } } };
  const steps = Math.round((minutes + warm) * 60 / dt), t1 = warm * 60;
  for (let n = 0; n < steps; n++) { const t = n * dt, full = t >= t1; clock = t;
    // who comes in: at the start and out of the side streets
    wait += rate * dt; waitB += rateB * dt; const kind = () => { let q = r(); for (const k of kinds) if ((q -= MIX[k].share) < 0) return k; return 'car'; }, first = at(1).shared ? T : 0, enter = (k, s, li) => { const u = born(k, s), i = fits(lanes[li], u); if (i < 0) return false; u.t0 = t; lanes[li].splice(i, 0, u); return true; };
    if (waitB >= 1 && enter('bus', 12, first)) waitB--; else for (let k = 0; k < 2 && wait >= 1; k++) { if (!enter(kind(), 6 - k * 4, first)) break; wait--; } wait = Math.min(wait, 40); waitB = Math.min(waitB, 3);
    for (const g of gates) { g.q = Math.min(30, g.q + rate * A.turn * dt); if (g.q >= 1 && (red(g, t) || r() < 0.2) && enter(kind(), g.b + 4, at(g.b + 4).shared ? T : 0)) g.q--; }
    if (t >= tnext) { const u = { id: ++id, tram: true, k: 'tram', s: LONG, v: 3, len: LONG, s0: 2, T: 1.6, last: -1, stand: 0, t0: t, hold: 0, free: 0, ds: 0 }; if (fits(lanes[T], u, 0.3) >= 0) { lanes[T].splice(slot(lanes[T], u.s), 0, u); tnext = t + headway; } }
    // who changes over
    for (const u of lanes[0].slice()) { const c = at(u.s), edge = edges.find((x) => x > u.s - 1), far = edge === undefined ? 1e9 : edge - u.s; if (far < 45) { const i = slot(lanes[T], u.s), b = lanes[T][i]; if (b?.tram && u.s - u.len - b.s < 22 + b.v * 3 && far > 2 && !(b.stand > 0)) continue; /* let the tram go first */ if (fits(lanes[T], u) >= 0) { move(u, 0, T); u.on = false; } else if (far < 6 && !(lanes[0][slot(lanes[0], u.s) - 1]?.s < edge + 1) && !lanes[T].some((q) => q.yield === u.id)) askFor(lanes[T], u, t); continue; }
      if (!u.mind) continue; u.crawl = u.v < v0 * 0.35 ? u.crawl + dt : Math.max(0, u.crawl - dt * 0.5); if (u.crawl < u.nerve || c.stop || c.shared || (kerb && !mouth[Math.floor(u.s / CELL)])) continue; const i = slot(lanes[T], u.s), f = lanes[T][i - 1], b = lanes[T][i]; if (f && f.s - f.len - u.s < 25 && f.v < v0 * 0.5) continue; if (b?.tram && u.s - b.s < A.sight) continue; if (fits(lanes[T], u) < 0) continue; move(u, 0, T); u.on = true; u.since = t; u.crawl = 0; if (full) out.cuts++; }
    for (const u of lanes[T].slice()) { if (u.tram) continue; const c = at(u.s); if (c.shared) { u.on = false; continue; } if (c.stop) continue; /* beside a platform there is no way across */ const edge = edges.find((x) => x > u.s - 1); if (edge !== undefined && edge - u.s < 45) continue; const i = slot(lanes[T], u.s), b = lanes[T][i], f = lanes[T][i - 1], near = b?.tram && u.s - b.s < A.sight, behind = f && f.s - f.len - u.s < 12 && f.v < 1.5, j = slot(lanes[0], u.s), g = lanes[0][j - 1], open = !g || g.s - u.s > 45 || g.v > v0 * 0.8;
      if (u.on && !near && !behind && !open) continue; if (!u.on && u.mind && !near && !open && !behind) { u.on = true; u.since = t; if (full) out.cuts++; continue; } if (kerb && !mouth[Math.floor(u.s / CELL)]) continue; if (fits(lanes[0], u) >= 0) { move(u, T, 0); u.on = false; u.crawl = 0; continue; } if (r() < A.courtesy * dt && !lanes[0].some((q) => q.yield === u.id)) askFor(lanes[0], u, t); }
    // drive
    for (const li of [T, 0]) { const l = lanes[li]; for (let i = 0; i < l.length; i++) { const u = l[i], c = at(u.s), m = u.tram ? 1 : thin(u.s), f = l[i - 1]; let lim = u.tram ? CELL / c.tram * (weather === 'heavy' ? 0.87 : 1) : v0, gap = f ? f.s - f.len * (f.tram ? 1 : m) - u.s - u.s0 * m : 1e9, vl = f ? f.v : 0; const stop = (x) => { const g = x - u.s; if (g > -0.5 && g < gap) { gap = Math.max(0, g); vl = 0; } };
        if (u.yield) { const o = lanes[1 - li].find((q) => q.id === u.yield); if (!o || t > u.until || o.s < u.s) u.yield = 0; else { const mo = thin(o.s); stop(o.s - o.len * mo - u.s0 * mo - 0.1); } }
        for (const g of gates) if (g.a > u.s - 0.5 && g.a - u.s < 60 && red(g, t) && g.a - u.s > u.v * u.v / 7 - 0.5) { if (u.tram) { u.pass ??= {}; u.pass[g.name] ??= r() < Q.priority; if (u.pass[g.name]) continue; } stop(g.a); }
        if (li === 0) { const e = edges.find((x) => x > u.s - 0.5); if (e !== undefined) stop(e); }
        if (u.stand > 0) { u.stand -= dt; u.v = 0; if (u.tram && c.shared && full) void 0; continue; }
        if (u.tram && c.stop && u.last !== c.stop) { const x = (Math.floor(u.s / CELL) + 1) * CELL - 2; if (x - u.s < 1.2 || u.s > x) { u.last = c.stop; u.stand = dwell; u.v = 0; continue; } stop(x); }
        if (u.k === 'bus' && c.bus && u.last !== c.x) { u.last = c.x; u.stand = Q.busStop; u.v = 0; continue; }
        const b = 3, Th = u.T * m, safe = Math.max(0, -b * Th + Math.sqrt(b * b * Th * Th + vl * vl + 2 * b * Math.max(0, gap))); u.v = Math.max(0, Math.min(u.v + (u.tram ? 1 : 1.6) * dt, lim, safe, Math.max(0, gap) / dt)); u.s += u.v * dt; if (full) u.ds += u.v * dt;
        if (u.tram && full && !c.shared && f && !f.tram && gap < 14 && u.v < lim * 0.6) { const x = dt * (1 - u.v / lim); const by = f.on || l.slice(Math.max(0, i - 6), i).some((q) => q.on && q.s - u.s < 40); out.lost += x; if (by) { out.lostCut += x; u.by = true; } u.hold += x; out.spots[clamp(Math.floor(u.s / CELL), 0, N - 1)] += x; u.free = 0; } else if (u.tram && u.hold && (u.free += dt) > 6) { if (u.hold > 4) (u.by ? out.heldCut : out.held).push(u.hold); u.by = false; u.hold = 0; } } }
    // who has gone
    for (const li of [0, T]) { const l = lanes[li]; for (let i = l.length - 1; i >= 0; i--) { const u = l[i]; if (!u.tram && !u.gone) for (const g of gates) if (u.last !== g.name && u.s > g.b && u.s < g.b + 12 && u.k !== 'bus') { u.last = g.name; if (r() < A.turn) u.gone = true; } if (u.s > L || u.gone) { l.splice(i, 1); if (full) { if (u.tram) { if (u.hold > 4) (u.by ? out.heldCut : out.held).push(u.hold); u.by = false; out.trips.push((t - u.t0) / 60); } else out.done++; } } else if (full && !u.tram && u.k !== 'bus') { const q = u.mind ? out.cutters : out.obey; q[0] += dt; q[1] += u.v * dt; } } }
    if (watch && full) watch(t - t1, lanes, dt);
  }
  const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN), km = L / 1000, pace = (q) => (q[1] > 0 ? q[0] / 60 / (q[1] / 1000) * km : NaN);
  return { tram: mean(out.trips), slowest: out.trips.length ? Math.max(...out.trips) : NaN, obey: pace(out.obey), cutters: pace(out.cutters), cuts: out.cuts * 60 / minutes, held: out.held.length * 60 / minutes, heldCut: out.heldCut.length * 60 / minutes, long: out.heldCut.length ? Math.max(...out.heldCut) : 0, lost: out.lost, lostCut: out.lostCut, trips: out.trips.length, done: out.done * 60 / minutes, spots: out.spots, km, clock };
}
