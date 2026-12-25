// People at the stops of the long tram line: they wait, go to the doors when a tram comes in, let the others out first and get on. Numbers only, nothing is drawn, so scripts/check-tram.mjs can test it.
// All of them are imagined, like the line itself; how many there would be is not known. Only the stop nearest to the viewer has people: stops are 280 m and more apart, so no one sees the next one empty.
import { MODULES, JOIN, tramLength } from './run.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), stream = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const CAB = 2.56, HUNG = [1.48, 4.52]; // middle of the doors from the front of a module (PLAN in tram.js)
/** Middle of every door from the middle of the tram, metres. */
export function doorsOf(n) { const M = MODULES[n], half = tramLength(n) / 2, o = []; let d = 0; M.forEach(([l], i) => { if (i === 0) o.push(d + CAB); else if (i === M.length - 1) o.push(d + l - CAB); else if (l === 6) for (const c of HUNG) o.push(d + c); d += l + JOIN; }); return o.map((v) => v - half); }
export const EDGE = 0.55, SIZE_OF = 0.23, PACE = 1.15; // m kept from the edge while waiting; half a person; walking pace

export class Passengers {
  /** plan: layout() of the long line; trams: () => the Trams of run.js; n: how many people there are in all. */
  constructor(plan, trams, n = 26, seed = 7) {
    this.P = plan; this.trams = trams; this.r = stream(seed); this.doors = doorsOf(plan.T.modules); this.stop = null; this.sides = []; this.done = { on: 0, off: 0, late: 0 };
    this.list = Array.from({ length: n }, (_, i) => ({ i, state: 'away', x: 0, v: 0, tx: 0, tv: 0, sp: 0, face: 0, pf: null, door: -1, t: 0, pace: PACE * (0.85 + 0.3 * this.r()) }));
  }
  /** Depth of a platform where people stand: from the edge to the benches of the shelter (things.js). */
  static room(p) { const w = p.w - 0.02, deep = clamp(w * 0.92, 1.5, 2.4); return [EDGE, Math.max(EDGE + 0.45, w * 0.56 + 0.36 * deep - 0.44 - SIZE_OF - 0.05)]; }
  spot(pf) { const [a, b] = Passengers.room(pf), all = this.list.filter((q) => q.pf === pf && q.state !== 'away'), mine = [...all.filter((q) => q.state === 'wait').map((q) => [q.tx, q.tv]), ...all.map((q) => [q.x, q.v])]; let best = null, far = -1; for (let k = 0; k < 24; k++) { const x = pf.x + (this.r() + this.r() - 1) * (pf.b - pf.a - 4) / 2, v = a + this.r() * (b - a), d = Math.min(9, ...mine.map((q) => Math.hypot(q[0] - x, q[1] - v))); if (d > far) { far = d; best = [x, v]; } if (d > 0.9) break; } return best; }
  wait(q, pf) { const [x, v] = this.spot(pf); q.pf = pf; q.state = 'wait'; q.tx = x; q.tv = v; q.door = -1; q.t = 0; q.look = (this.r() - 0.5) * 2.4; }
  /** near: the stop with people, or null. many: share of all the people who are out (night and rain). */
  go(stop, many = 1) { this.stop = stop; this.sides = stop ? this.P.T.platforms.filter((p) => p.stop === stop) : []; for (const q of this.list) q.state = 'away'; if (!stop) return; const n = Math.round(this.list.length * 0.72 * many); for (let i = 0; i < n; i++) { const q = this.list[i]; this.wait(q, this.sides[i % this.sides.length]); q.x = q.tx; q.v = q.tv; q.sp = 0; q.face = -Math.PI / 2 + q.look; } }
  /** The tram that stands at a platform or is coming in. */
  tramAt(pf) { const R = this.trams(); for (const t of R?.list || []) { if (pf.dir !== 0 && pf.dir !== (t.way === 'down' ? 1 : -1)) continue; if (t.stop === pf.stop && !['run', 'go'].includes(t.phase)) return { t, here: t.phase === 'dwell' }; const h = R.ways[t.way].halts[t.next]; if (t.phase === 'run' && h?.stop === pf.stop && h.s - t.s < 45) return { t, here: false }; } return null; }
  /** unseen(x, pf, v): nobody looks at this place now. */
  step(dt, many = 1, unseen = () => false) {
    if (!this.stop) return; const L = this.list;
    for (const pf of this.sides) {
      const A = this.tramAt(pf), mine = L.filter((q) => q.pf === pf && q.state !== 'away'); pf.seen ??= null;
      if (!A) { pf.seen = null; for (const q of mine) if (q.state === 'queue') this.wait(q, pf); }
      else {
        const { t, here } = A, last = t.stop?.end && here && !t.turned, key = t.id + t.way; if (pf.seen !== key) { pf.seen = key; pf.off = null; for (const q of mine) if (q.state === 'wait' && this.r() < 0.85) { let d = 0; this.doors.forEach((c, i) => { const n = mine.filter((o) => o.state === 'queue' && o.door === i).length; const cost = Math.abs(pf.x + c - q.x) + n * 2.2; if (cost < Math.abs(pf.x + this.doors[d] - q.x) + mine.filter((o) => o.state === 'queue' && o.door === d).length * 2.2) d = i; }); q.state = 'queue'; q.door = d; q.rank = mine.filter((o) => o !== q && o.state === 'queue' && o.door === d).length; } }
        for (const q of mine) if (q.state === 'queue') { const s = q.rank % 2 ? 1 : -1; q.tx = pf.x + this.doors[q.door] + s * (0.95 + Math.floor(q.rank / 2) * 0.62); q.tv = 0.62 + 0.1 * (q.i % 3); }
        if (here && t.door > 0.85) {
          if (!pf.off) { pf.off = []; const free = L.filter((q) => q.state === 'away'), n = Math.min(free.length, Math.round((last ? 7 : 3) * (0.5 + this.r())) * (many > 0.3 ? 1 : 0)); for (let k = 0; k < n; k++) pf.off.push({ q: free[k], door: Math.floor(this.r() * this.doors.length) }); pf.clock = 0; }
          pf.clock += dt; const busy = new Set(L.filter((q) => q.pf === pf && (q.state === 'on' || (q.state === 'off' && q.v < 0.7))).map((q) => q.door));
          for (const o of pf.off) if (o.q && !busy.has(o.door) && t.t > 2.2) { const q = o.q; o.q = null; busy.add(o.door); if (q.state !== 'away') continue; q.state = 'off'; q.pf = pf; q.door = o.door; q.x = pf.x + this.doors[o.door]; q.v = -0.85; q.sp = 0; q.face = Math.PI / 2; q.tx = q.x; q.tv = 1.0; this.done.off++; }
          for (const q of mine.filter((o) => o.state === 'queue').sort((a, b) => a.rank - b.rank)) if (!busy.has(q.door) && !pf.off.some((o) => o.q && o.door === q.door) && t.t > 2.4 && Math.hypot(q.x - q.tx, q.v - q.tv) < 1.6) { q.state = 'on'; busy.add(q.door); }
          // the doors wait for whoever stands in them; who has not got that far stays behind
          if (t.t < 0.8) for (const q of mine) if (q.state === 'on') { if (q.v > 0.5) { this.done.late++; this.wait(q, pf); } else t.t = Math.max(t.t, 0.15); } else if (q.state === 'off' && q.v < 0.5) t.t = Math.max(t.t, 0.15);
        } else if (!here && t.phase === 'close') for (const q of mine) if (q.state === 'queue') { this.done.late++; this.wait(q, pf); }
      }
      for (const q of mine) { if (q.state === 'on') { const c = pf.x + this.doors[q.door]; if (q.v > 0.35 && Math.abs(q.x - c) > 0.16) { q.tx = c; q.tv = 0.5; } else { q.tx = c; q.tv = -0.95; } if (q.v < -0.8) { q.state = 'away'; this.done.on++; } }
        if (q.state === 'off' && q.v > 0.8) { q.state = 'leave'; const end = q.x > pf.x ? 1 : -1; q.tx = pf.x + end * ((pf.b - pf.a) / 2 + 1.2 + 1.6 * this.r()); q.tv = clamp(0.8 + 0.5 * this.r(), 0.6, Passengers.room(pf)[1] + 0.1); }
        if (q.state === 'leave' && Math.abs(q.x - q.tx) < 0.4 && unseen(q)) q.state = 'away'; }
      // who comes to the stop comes while nobody looks: there is no way over the lane for cars worked out yet
      const n = L.filter((q) => q.pf === pf && (q.state === 'wait' || q.state === 'queue')).length, goal = Math.round(L.length * 0.72 * many / this.sides.length); if (!A && n < goal) { const q = L.find((o) => o.state === 'away'); if (q) { this.wait(q, pf); q.x = q.tx; q.v = q.tv; q.sp = 0; q.face = -Math.PI / 2 + q.look; if (!unseen(q)) q.state = 'away'; } }
      if (n > goal + 1) { const q = L.find((o) => o.pf === pf && o.state === 'wait' && unseen(o)); if (q) q.state = 'away'; }
    }
    for (const q of L) {
      if (q.state === 'away') continue; const pf = q.pf, dx = q.tx - q.x, dv = q.tv - q.v, D = Math.hypot(dx, dv), door = q.state === 'on' || q.state === 'off'; let want = D < 0.06 ? 0 : Math.min(q.pace * (q.state === 'on' ? 0.95 : 1), 0.25 + D * 1.6), ux = D > 1e-3 ? dx / D : 0, uv = D > 1e-3 ? dv / D : 0, px = 0, pv = 0;
      for (const o of L) { if (o === q || o.state === 'away' || o.pf !== pf) continue; const ex = q.x - o.x, ev = q.v - o.v, d = Math.hypot(ex, ev), near = 0.95; if (d > near || d < 1e-4) continue; const ah = -(ex * ux + ev * uv) / d, k = (near - d) / near; if (want > 0.1 && ah > 0.3 && !(door && q.v < 0.6)) { const s = ex * uv - ev * ux >= 0 ? 1 : -1; px += uv * s * k * 1.3; pv -= ux * s * k * 1.3; if (d < 0.55) want *= 0.45; } if (d < 2 * SIZE_OF) { const g = (2 * SIZE_OF - d) / d * 0.5; q.x += ex * g; if (!door) q.v += ev * g; } }
      let vx = ux * want + (want > 0.1 ? px : 0), vv = uv * want + (want > 0.1 ? pv : 0); const m = Math.hypot(vx, vv); if (m > q.pace) { vx *= q.pace / m; vv *= q.pace / m; } const goal = Math.min(m, q.pace); q.sp += clamp(goal - q.sp, -3 * dt, 1.8 * dt); if (m > 1e-3) { const k = Math.min(q.sp, D > 0.05 ? 9 : 0) / m * (m > q.pace ? m / q.pace : 1); q.x += vx * k * dt; q.v += vv * k * dt; }
      const lo = door ? -1 : 0.3, hi = Passengers.room(pf)[1] + 0.25; q.v = clamp(q.v, lo, hi); q.x = clamp(q.x, pf.a - 4, pf.b + 4); if (door && q.v < 0.25) { const c = pf.x + this.doors[q.door]; q.x = clamp(q.x, c - 0.28, c + 0.28); }
      // which way they look, 0 = along the line, a quarter turn = away from the track: walkers where they go, those who wait toward the track or up the line
      const face = q.sp > 0.25 && m > 0.05 ? Math.atan2(vv, vx) : -Math.PI / 2 + (q.look || 0) * (q.state === 'wait' ? 1 : 0.15); let a = (face - q.face) % (2 * Math.PI); if (a > Math.PI) a -= 2 * Math.PI; if (a < -Math.PI) a += 2 * Math.PI; q.face += clamp(a, -3.2 * dt, 3.2 * dt);
    }
  }
  /** Where a person is on the map: [e, n, heading, x, q]. The heading is 0 to the north and grows to the east. */
  place(q) { const pf = q.pf, s = pf.side ? 1 : -1, T = this.P.T, inner = pf.side ? T.qu(q.x) + (pf.q0 - T.qu(pf.x)) : T.qd(q.x) + (pf.q1 - T.qd(pf.x)), c = inner + s * q.v, L = this.P.line, a = L.at(q.x, c), b = L.at(q.x + 0.5, c), ex = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...ex) || 1, r = L.at(q.x, c + 0.5), er = [(r[0] - a[0]) * 2, (r[1] - a[1]) * 2], co = Math.cos(q.face), si = Math.sin(q.face) * s; return [a[0], a[1], Math.atan2(co * ex[0] / l + si * er[0], co * ex[1] / l + si * er[1]), q.x, inner + s * Math.max(0.05, q.v)]; }
}
