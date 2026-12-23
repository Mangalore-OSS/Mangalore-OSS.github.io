// People on bicycles and electric kick scooters in the cycle lane. Numbers only, nothing is drawn, so scripts/check-cycles.mjs can test it. The drawing: cyclists.js.
// All of them are imagined, like the lane itself: how many there would be is not known. They exist only near the viewer.
import { overlap } from '../traffic.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), WINDOW = 170, TOP = 25 / 3.6; // 25 km/h: the usual cap of these scooters
const stream = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** Where they ride on one plan: for each way (1 toward City Centre, -1 back) the metres right of the line at every metre, how far they may move aside, and where they are among cars.
 *  Everybody keeps left: in a lane on both sides, in a two-way lane on one side, and at the edge of the road where it is a slow street. The same places as the painted marks in build.js. */
export function ways(P) {
  const L = P.line, N = L.n, W = P.ways; if (W) return W; const make = (d) => {
    const q = new Float32Array(N), room = new Float32Array(N), open = new Uint8Array(N), edges = [];
    for (let x = 0; x < N; x++) { const c = P.cycAt(x), g = c === 'left' ? 0 : c === 'right' ? 1 : d > 0 ? 0 : 1, s = g ? 1 : -1, a = P.at(x, g, 'buf'), w = P.at(x, g, 'cyc') - a; // left of the way they go is outward for those on their own side, inward for the others
      if (c === 'slow' || w < 1.1) { const G = d > 0 ? 0 : 1; q[x] = (G ? 1 : -1) * (Math.max(P.at(x, G, 'lane'), 1.5) - 0.6); room[x] = 0.15; open[x] = 1; } else { const two = c !== 'both', own = g === (d > 0 ? 0 : 1); q[x] = s * (a + w * (two ? (own ? 0.74 : 0.26) : 0.5)); room[x] = Math.max(0.1, (two ? w / 4 : w / 2) - 0.36); if (L.inJunction(x, g, 1)) open[x] = 1; } }
    for (let x = 1, last = 0; x < N; x++) { if (Math.abs(q[x] - q[x - 1]) > 2.2) last = x; if (last === x) edges.push(x); }
    // change sides on a slant of about 14 m, small steps in 6 m
    let A = q; for (const R of [4, 4]) { const B = new Float32Array(N); for (let x = 0; x < N; x++) { let t = 0, n = 0; for (let k = Math.max(0, x - R); k <= Math.min(N - 1, x + R); k++) { t += A[k]; n++; } B[x] = t / n; } A = B; }
    for (let x = 0; x < N; x++) if (Math.abs(A[x] - q[x]) > 0.2) open[x] = 1; // the lane itself moves over here
    for (const x of edges) for (let k = Math.max(0, x - 9); k < Math.min(N, x + 9); k++) { open[k] = 1; room[k] = 0; } return { q: A, room, open, edges };
  }; return (P.ways = { 1: make(1), '-1': make(-1) });
}

export class Riders {
  /** look: { cars() boxes with v, people() [{e, n}], height(e, n) }. many: how many exist on each line at most. */
  constructor(look, many = [22, 10], seed = 5) { this.look = look; this.plans = []; this.list = []; const r = stream(seed * 7919); many.forEach((n, line) => { for (let i = 0; i < n; i++) { const kind = i % 5 < 3 ? 'cycle' : 'scooter', d = i % 2 ? 1 : -1; this.list.push({ id: this.list.length, line, kind, d, slot: ((i + r() * 0.7) / n) * 2 * WINDOW, x: null, v: 0, v0: kind === 'cycle' ? 3.1 + 1.7 * r() : 4 + 2.2 * r(), side: 0, roll: 0, crank: r(), rank: r(), wait: 0, sway: r() * 6, box: { rider: true, e: 0, n: 0, c: 1, s: 0, l: kind === 'cycle' ? 0.88 : 0.58, w: 0.3, v: 0 } }); } }); }
  set(plans) { this.plans = plans; for (const r of this.list) { r.x = null; r.on = false; } }
  at(r, x, side = r.side) { const P = this.plans[r.line], W = ways(P)[r.d], i = clamp(Math.floor(x), 0, P.line.n - 2), t = clamp(x - i, 0, 1), q = W.q[i] + (W.q[i + 1] - W.q[i]) * t; return P.line.at(x, q + side); }
  /** eye: {e, n} of the viewer. amount 0..1: how many are out (fewer at night and in the rain). */
  step(dt, eye, amount = 1) {
    if (!this.plans.length) return; const all = this.look.cars(), folk = this.look.people?.() || [], X = this.plans.map((P) => { const o = P.line.road.near(eye.e, eye.n); return o.d > 260 ? null : o.s; });
    for (const r of this.list) {
      const P = this.plans[r.line], c = X[r.line]; if (!P || c === null || c === undefined) { r.on = false; r.x = null; continue; } const N = P.line.n, W = ways(P)[r.d];
      let fresh = false; if (r.x === null) { r.x = c - WINDOW + r.slot; fresh = true; } if (r.x > c + WINDOW) { r.x = r.x - c > 2.2 * WINDOW ? c - WINDOW + r.slot : r.x - 2 * WINDOW; fresh = true; } else if (r.x < c - WINDOW) { r.x = c - r.x > 2.2 * WINDOW ? c - WINDOW + r.slot : r.x + 2 * WINDOW; fresh = true; }
      if (r.x < 3 || r.x > N - 4) { r.on = false; r.v = r.v0; r.x += r.d * r.v * dt; continue; } // past the end of the line: comes back into it later
      const far = Math.hypot(r.box.e - eye.e, r.box.n - eye.n), want0 = r.rank < amount; if (!r.on || fresh) { // appears only where there is room
        if (!want0) { r.on = false; r.x += r.d * r.v0 * dt; continue; } r.side = 0; r.v = r.v0; r.wait = 0; this.pose(r, dt); const b = { ...r.box, l: r.box.l + 2, w: 0.5 }; r.on = !all.some((o) => overlap(b, o)) && !this.list.some((o) => o !== r && o.on && r.look !== undefined && o.look === r.look && Math.hypot(o.box.e - r.box.e, o.box.n - r.box.n) < 45) && !this.list.some((o) => o !== r && o.on && overlap(b, o.box)); if (!r.on) { r.x += r.d * r.v0 * dt; continue; } r.fresh = true; } else if (!want0 && far > 60) { r.on = false; continue; }
      const b = r.box, ix = clamp(Math.round(r.x), 0, N - 1), quick = W.open[ix] ? Math.min(r.v0, 4.2) : r.v0; let want = quick, push = 0, shy = 0, tight = false, folkAhead = false;
      // what lies ahead: a box as long as the way needed to stop
      const reach = 0.7 + r.v * 0.75 + r.v * r.v / 3.6, A = { e: b.e + b.c * (b.l + reach / 2), n: b.n + b.s * (b.l + reach / 2), c: b.c, s: b.s, l: reach / 2, w: b.w + 0.12 }, Z = { ...b, l: b.l + 0.15, w: b.w + 0.3 };
      const see = (o) => { if (Math.abs(o.e - b.e) > 16 || Math.abs(o.n - b.n) > 16) return; const f = (o.e - b.e) * b.c + (o.n - b.n) * b.s, s = (o.e - b.e) * b.s - (o.n - b.n) * b.c; if (!o.rider && overlap(Z, o)) shy += s > 0 ? -1 : 1; if (f < 0 || !overlap(A, o)) return; if (Math.abs(s) > 0.3 && overlap({ ...b, w: b.w + 0.05 }, o)) { tight = true; return; } /* side by side already: roll on out of it */ const along = (o.v || 0) * (o.c * b.c + o.s * b.s), gap = Math.max(0, f - b.l - (Math.abs(o.c * b.c + o.s * b.s) * o.l + Math.abs(o.c * b.s - o.s * b.c) * o.w) - 0.5); want = Math.min(want, Math.max(0, along) + Math.sqrt(2 * 1.5 * gap) * 0.8); };
      for (const o of all) see(o); for (const o of this.list) if (o !== r && o.on && (o.line !== r.line || o.d === r.d || W.open[ix])) see(o.box);
      // people on foot: round them if the lane has room, slowly past them if not
      for (const p of folk) { const re = p.e - b.e, rn = p.n - b.n; if (re * re + rn * rn > 110) continue; const f = re * b.c + rn * b.s, s = re * b.s - rn * b.c; if (f < -0.3 || f > b.l + reach + 1.5 || Math.abs(s) > 0.95) continue; push += (s > 0 ? -1 : 1) * (0.95 - Math.abs(s)); if (Math.abs(s) < 0.62) { folkAhead = true; want = Math.min(want, f > b.l + 0.9 ? 0.9 + 0.8 * Math.max(0, f - b.l - 0.9) : r.wait > 2.5 ? 0.8 : 0); } }
      // before going over to the other side: wait for a gap, but not for ever; the cars see whoever is on the road and stop
      for (const x of W.edges) { const to = (x - r.d * 9 - r.x) * r.d; if (to < -1 || to > 7) { if (r.gave === x && (to < -20 || to > 9)) r.gave = null; continue; } if (r.gave === x) continue; const m = P.line.at(x, 0), busy = all.some((o) => (o.v || 0) > 0.8 && !o.rider && Math.hypot(o.e - m[0], o.n - m[1]) < 19); if (busy && r.wait < 5 && !shy) want = Math.min(want, Math.max(0, to - 0.4) * 0.9); else r.gave = x; }
      if (tight) want = Math.max(Math.min(want, 1.2), 0.8); r.wait = r.v < 0.35 ? r.wait + dt : folkAhead ? r.wait : Math.max(0, r.wait - 2 * dt); r.v = clamp(r.v + clamp(want - r.v, -3.2 * dt, (r.kind === 'cycle' ? 0.8 : 1.2) * dt), 0, TOP);
      const roomy = W.room[ix], /* a vehicle right beside: over to the other side, as far as the road allows */ give = shy && W.open[ix] ? 0.85 : roomy, goal = clamp(push * 0.9 + clamp(shy, -1, 1) * 0.85 + 0.12 * roomy * Math.sin(r.sway + r.x * 0.07), -give, give); r.side += clamp(goal * r.d - r.side, -0.7 * dt, 0.7 * dt) * (shy ? 1 : clamp(r.v, 0, 1)); r.x += r.d * r.v * dt; r.roll += r.v * dt; this.pose(r, dt);
      if (r.wait > 14 && far > 30) { r.on = false; r.x += r.d * 12; } // stuck out of sight
    }
  }
  pose(r, dt) { const p = this.at(r, r.x), f = this.at(r, clamp(r.x + r.d * 0.6, 0, this.plans[r.line].line.n - 1)), de = f[0] - p[0], dn = f[1] - p[1], D = Math.hypot(de, dn) || 1, b = r.box, h = Math.atan2(de, dn); r.lean = r.h === undefined || r.fresh ? 0 : (r.lean || 0) + (clamp(Math.atan2(Math.sin(h - r.h), Math.cos(h - r.h)) / Math.max(dt, 0.008) * r.v / 9.8, -0.3, 0.3) - (r.lean || 0)) * Math.min(1, dt * 5); r.fresh = false; r.h = h; b.e = p[0]; b.n = p[1]; b.c = de / D; b.s = dn / D; b.v = r.v; }
  /** Boxes for the traffic: whoever is out, on the lane or among the cars. */
  boxes() { return this.list.filter((r) => r.on).map((r) => r.box); }
}
