// Finds what no walker, rider or driver could or would do: sudden jumps in place, height, direction and speed; vehicles in one another, in people, on the footpath,
// on the wrong side, or standing for no reason. Every finding says what, who, where, when and how much.
// The same watch is used without drawing (scripts/check-jumps.mjs) and in the running scene (__drive.jumps(seconds)).
//
//   const W = new Watch(); each step: W.see('person', id, {e, n, y, h, v}, dt); W.gone('person', id) when it leaves; W.report()

import { overlap } from './traffic.js';

/** place: metres a second at most (beyond its own speed); rise: metres gained or lost within half a second beyond what the slope explains; turn: radians a second; push: metres a second of speed gained or lost within a sixth of a second. */
export const LIMITS = {
  person: { place: 2.2, rise: 0.24, slope: 0.4, turn: 3.4, push: 0.95 },
  vehicle: { place: 1.2, rise: 0.22, slope: 0.3, turn: 1.9, push: 2.6 },
};
const shrink = (b) => ({ ...b, l: b.l - 0.06, w: b.w - 0.04 });
const turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

const NAMES = { place: 'thrown sideways or ahead', height: 'jumps up or down', turn: 'snaps round', speed: 'stops or starts dead', air: 'not on the ground, but on a wall or in the air' };
export class Watch {
  constructor(limits = LIMITS) { this.limits = limits; this.was = new Map(); this.found = []; this.t = 0; this.time = { person: 0, vehicle: 0 }; }
  gone(kind, id) { this.was.delete(kind + id); }
  note(what, kind, id, p, much, name) { const last = this.found.find((f) => f.what === what && f.kind === kind && f.id === id && this.t - f.last < 2); if (last) { last.last = this.t; last.much = Math.max(last.much, much); return; } this.found.push({ what, kind, id, name, e: +p.e.toFixed(1), n: +p.n.toFixed(1), t: +this.t.toFixed(1), last: this.t, much }); }
  /** p: e, n, y (height), h (heading, radians), v (speed), ground (the true height there, if known). name: anything that helps to find it. */
  see(kind, id, p, dt, name = '') {
    if (!(dt > 0)) return; const k = kind + id, L = this.limits[kind], o = this.was.get(k); this.time[kind] += dt; if (!o) { this.was.set(k, { ...p, trail: [[this.t, p.y, 0, p.v || 0]], far: 0 }); return; }
    const lift = p.ground === undefined ? 0 : Math.abs(p.y - p.ground); o.lift = lift > 0.35 ? (o.lift || 0) + dt : 0; if (o.lift > 0.3) this.note('air', kind, id, p, lift, name);
    const d = Math.hypot(p.e - o.e, p.n - o.n), fast = d / dt - Math.max(p.v || 0, o.v || 0); if (fast > L.place + 0.2 * (p.v || 0) && fast * dt > 0.08 /* less than a hand's width in one picture is not seen */) this.note('place', kind, id, p, d, name);
    const w = Math.abs(turnTo(o.h, p.h)) / dt; if (w > L.turn) this.note('turn', kind, id, p, w, name);
    o.far += d; const T = o.trail; T.push([this.t, p.y, o.far, p.v || 0]); for (let i = T.length - 2; i >= 0 && this.t - T[i][0] < 0.16; i--) { const a = Math.abs((p.v || 0) - T[i][3]); if (a > L.push) { this.note('speed', kind, id, p, a, name); break; } } while (T.length > 2 && this.t - T[0][0] > 0.5) T.shift(); const up = Math.abs(p.y - T[0][1]) - L.slope * (o.far - T[0][2]); if (up > L.rise) this.note('height', kind, id, p, Math.abs(p.y - T[0][1]), name);
    Object.assign(o, p);
  }
  /** What a driver would not do. c: a vehicle of src/traffic.js, T: the Traffic it belongs to, people: [{e, n}] out on the street. */
  drive(T, c, dt, people = [], name = `${c.kind} on ${c.path}`) {
    const id = c.id, say = (what, much) => this.note(what, 'vehicle', id, c, much, name), m = (this.long ||= new Map()).get(id) || { wrong: 0, stood: 0, path: 0 }; this.long.set(id, m); if (c.out) { m.wrong = m.stood = m.path = 0; return; }
    for (const o of T.cars) if (o.id < id && !o.out && Math.abs(o.e - c.e) < 9 && Math.abs(o.n - c.n) < 9 && overlap(shrink(c.box), shrink(o.box))) say('in another vehicle', 1);
    if (c.v > 0.4) for (const p of people) if (Math.abs(p.e - c.e) < 7 && Math.abs(p.n - c.n) < 7 && overlap(c.box, { e: p.e, n: p.n, c: 1, s: 0, l: 0.14, w: 0.14 })) say('through a person', c.v);
    const P = c.P, i = Math.max(0, Math.min((P.roomL?.length || 1) - 1, Math.round(c.s / 2)));
    if (P.roomL && !P.band?.[i] && !c.hero) { /* measured against the road itself (edgeL, edgeR), not against the room the drivers leave themselves before a junction */ const l = c.W / 2 - c.off - Math.max(P.edgeL[i], c.W / 2 + 0.1), r = c.W / 2 + c.off - Math.max(P.edgeR[i], c.W / 2 + 0.1); m.path = l > 0.35 ? m.path + dt : 0; if (m.path > 0.4) say('over the edge of the road', l); m.wrong = r > 0.6 ? m.wrong + dt : 0; if (m.wrong > 1.5) say('on the wrong side', r); }
    if (c.v < 0.05) { m.stood += dt; if (T.red?.(c)) m.stood = 0; /* a round of the signals is longer than 25 s */ if (m.stood > 25 && !c.stop && T.jam < 0.3 && !T.shut?.some(Boolean) && T.ahead(c).gap > 8 && !T.give.some((G) => G.P === P && Math.abs(c.s + c.L / 2 - G.stop) < 3) && !P.holds.some((h) => Math.abs(h.s - c.s) < 8)) say('standing for no reason', m.stood); } else m.stood = 0;
  }
  tick(dt) { this.t += dt; }
  /** How many of each, the worst first. */
  report() { const by = {}; for (const f of this.found) { const k = `${f.kind}: ${NAMES[f.what] || f.what}`; (by[k] ||= []).push(f); } for (const l of Object.values(by)) l.sort((a, b) => b.much - a.much); return { minutes: { person: +(this.time.person / 60).toFixed(1), vehicle: +(this.time.vehicle / 60).toFixed(1) }, total: this.found.length, by }; }
}
