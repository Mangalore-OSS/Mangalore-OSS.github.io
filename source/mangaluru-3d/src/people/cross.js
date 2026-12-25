// Crossing a road the way people do it here: wait for a gap, step out when the near half is safe, pause in the middle, go on. After a long wait
// people step out in front of slow traffic and it lets them pass; between vehicles that stand still they simply walk through.
// Pure numbers, so it can be tested without drawing (scripts/check-people.mjs). T is the Traffic of src/traffic.js.
const PATH = 0.9; // half of the room a walker needs along the road

/** The Bunts Hostel bus shelter juts into the width given for Kadri Road; the traffic keeps clear of it like of a parked vehicle. */
export const SHELTER = { e: 357.72, n: 124.63, c: Math.sin(Math.atan2(6.4, 3.6)), s: Math.cos(Math.atan2(6.4, 3.6)), l: 3.85, w: 1.4 };

/** How far vehicles may come to the left and right of the line they follow, at s metres along it: they spread over all the room there is, and in a bend a bus swings out beyond it. */
export function reach(P, s, air = 0.4) { const i = Math.max(0, Math.min((P.roomL?.length || 1) - 1, Math.round(s / 2))); return { l: Math.max(1.1, P.roomL?.[i] ?? 1.3, P.sweepL?.[i] ?? 0) + air, r: Math.max(1.1, P.roomR?.[i] ?? 1.3, P.sweepR?.[i] ?? 0) + air }; }

export class Crossing {
  /** at(m) -> {e, n, de, dn} along the walker's line, from .. to = the part of it that lies on the road, in metres. refuge: a divider to stand by half way. */
  constructor(T, at, from, to, refuge = true) {
    this.T = T; this.at = at; this.from = from; this.to = to; let strips = [];
    for (const P of Object.values(T.paths)) { let best = null; for (let m = from; m <= to; m += 0.25) { const p = at(m), q = P.nearest(p.e, p.n); if (!best || q.d < best.d) best = { d: q.d, s: q.s, m }; } if (best.d > 0.6) continue; const w = at(best.m), h = P.heading(best.s), k = reach(P, best.s, 0.4), right = w.de * Math.cos(h) - w.dn * Math.sin(h) > 0, a = best.m - (right ? k.l : k.r), b = best.m + (right ? k.r : k.l); let z = strips.find((o) => Math.abs(o.m - best.m) < 1.3); if (!z) strips.push((z = { m: best.m, a, b, on: [] })); z.a = Math.min(z.a, a); z.b = Math.max(z.b, b); z.on.push({ P, s: best.s }); }
    strips.sort((a, b) => a.m - b.m); for (let i = 1; i < strips.length; i++) { const p = strips[i - 1], q = strips[i]; if (q.b < p.b) { q.b = p.b; q.on.push(...p.on); } if (p.a > q.a) { p.a = q.a; p.on.push(...q.on); } if (p.b > q.a) p.b = q.a = (p.b + q.a) / 2; } // a wide lane that reaches past its neighbour keeps its edge: people waited inside it at the gap on MG Road
    if ((!refuge || to - from < 9) && strips.length > 1) strips = [{ m: (from + to) / 2, a: strips[0].a, b: strips[strips.length - 1].b, on: strips.flatMap((z) => z.on) }]; // without a divider nobody stops in the middle: over in one go
    this.strips = strips; this.names = [...new Set(strips.flatMap((z) => z.on.map((o) => o.P.name)))];
  }
  /** May someone step out in front of this lane? 2 yes; 1 everyone coming can stop, but a vehicle is still on the line itself; 0 no.
   *  lead = seconds until they are out of it again. They ask for less the longer they have waited. */
  safe(z, lead, waited) {
    let out = 2; for (const { P, s } of z.on) for (const c of this.T.cars) {
      if (c.out || c.P !== P) continue; const front = c.s + c.L / 2, rear = c.s - c.L / 2, v = Math.max(c.v, 0), d = s - PATH - front; if (rear > s + PATH || d > 60) continue; if (d < 0) { if (rear < s + 0.6) out = 1; continue; }
      if (v < 0.3 && waited > 2) continue; if (d < 0.4 || d < (waited > 20 ? v * 0.35 + v * v / 8 + 0.6 : v * 1.1 + v * v / 3.6 + 2) || (waited < 9 && d < Math.max(v, 0.6 * c.v0) * lead + 3)) return 0;
    }
    for (const g of this.T.guests) if (g.v > 0.5 && !g.person) { const p = this.at(z.m), f = (p.e - g.e) * g.c + (p.n - g.n) * g.s, side = Math.abs((p.e - g.e) * g.s - (p.n - g.n) * g.c); if (f > -g.l - 1 && side < g.w + 1.2 && f - g.l < g.v * 2.2 + 3) return 0; } // someone driving themselves
    return out;
  }
  /** One walker's step. w = {box, got, tired} is kept here, m = where along the line, dir = 1 or -1, want = wished speed. Returns the speed allowed now. */
  step(w, m, dir, want, dt) {
    w.got ||= new Set(); w.held = false; let allow = want; const edge = dir > 0 ? m : -m, list = dir > 0 ? this.strips : [...this.strips].reverse(), side = (z) => (dir > 0 ? [z.a, z.b] : [-z.b, -z.a]); let inside = false, ask = null;
    for (const z of list) { const [a, b] = side(z), to = a - edge; if (edge > b) { w.got.delete(z); continue; } if (to < 0) { inside = true; w.got.add(z); continue; } if (w.got.has(z)) continue; if (to > 1.1) break;
      w.tired = (w.tired || 0) + dt; const ok = this.safe(z, (to + b - a) / Math.max(0.8, want || 1.2), w.tired); if (ok === 2) { w.got.add(z); w.tired = 0; continue; } if (ok && w.tired > (z === list[0] ? 14 : 6)) ask = b; /* a hand up: those still coming wait, whoever is on the line drives off */ allow = Math.min(allow, Math.max(0, (to - (z === list[0] ? 0.35 : 0.12)) * 1.6)); w.held = true; break; }
    if (!list.length) return allow;
    // Traffic sees the walker, and the road ahead of the walker as far as it was found safe.
    const road = [side(list[0])[0], side(list[list.length - 1])[1]]; const stuck = (w.still = (inside || edge > road[0]) && edge < road[1] && Math.abs(m - (w.at ?? m)) < dt * 0.2 ? (w.still || 0) + dt : 0) % 12 > 8.5; w.stood = Math.abs(m - (w.at ?? m)) < dt * 0.05 ? (w.stood || 0) + dt : Math.max(0, (w.stood || 0) - dt * 2); w.at = m; /* wedged for a while: give way for some seconds */ let far = edge + 0.3; if (!stuck) for (const z of w.got) far = Math.max(far, side(z)[1]); const mine = far; if (ask !== null && !stuck) far = Math.max(far, ask);
    if (far > edge + 0.4) for (let x = edge + 0.35; x < far; x += 0.25) { const p = this.at(x * dir); if (this.T.cars.some((c) => !c.out && (x < mine ? this.over(c.box, p.e, p.n, 0.5) : this.soon(c, p.e, p.n, 0.62)))) { far = Math.max(edge + 0.3, x - 0.1); break; } } // never claim the ground under a vehicle: it could not drive off
    if (w.got.size || ask !== null || (inside || (edge > road[0] && edge < road[1]))) { const a = edge - 0.3, l = (far - a) / 2, p = this.at((a + l) * dir); w.box ||= { person: true }; Object.assign(w.box, { e: p.e, n: p.n, c: p.de * dir, s: p.dn * dir, l, w: stuck ? 0.24 : 0.4, v: 0 }); if (!this.T.guests.includes(w.box)) this.T.guests.push(w.box); } else this.leave(w);
    return allow;
  }
  /** Is that place under a vehicle, or so close before it that it could not stop in time? Nobody holds up a hand to those. */
  soon(c, e, n, air) { const b = c.box, x = e - b.e, y = n - b.n, f = x * b.c + y * b.s; return f > -b.l - air && f < b.l + air + c.v * 0.7 + c.v * c.v / 5 && Math.abs(x * b.s - y * b.c) < b.w + air; }
  over(b, e, n, air) { const x = e - b.e, y = n - b.n; return Math.abs(x) < 8 && Math.abs(y) < 8 && Math.abs(x * b.c + y * b.s) < b.l + air && Math.abs(x * b.s - y * b.c) < b.w + air; }
  /** Is a vehicle right in front of someone at m? w = the walker's own record: whoever has been wedged for ten seconds squeezes past the end of a vehicle that stands still. */
  body(m, dir, w = null) { const p = this.at(m + dir * 0.5), tight = (w?.stood || 0) > 10; return this.T.cars.some((c) => !c.out && this.over(c.box, p.e, p.n, tight && c.v < 0.05 ? -0.3 : 0.14)); }
  leave(w) { const i = w.box ? this.T.guests.indexOf(w.box) : -1; if (i >= 0) this.T.guests.splice(i, 1); w.got?.clear(); }
}
