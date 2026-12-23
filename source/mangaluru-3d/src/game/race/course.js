// The optional race: Bunts Hostel to City Centre, over Court Road or the long way by PVS Circle. Only numbers and rules here, no drawing, so it can be tested: scripts/check-race.mjs.
// Each course follows one of the traffic's own ways, so start, checkpoints and finish are places on that line.

import { road } from '../../route/roads.js';
import { LEAN } from '../../lean.js';
import { ROUTES_ALL } from '../content/index.js';

/** The routes to choose from: src/game/content/routes/*.json. path: the traffic's way it follows. marks: [name, a point near it]; the first is the start, the last the finish line.
 *  wrong: where a racer could take the wrong road: [road, metres along it, 1 if the closed side is further along it or -1 if it is back, what the sign says, true for a sign alone, without barricades]. */
/** Phones only get the routes marked for them (their open roads: src/route/fence.js). */
export const ROUTES = Object.fromEntries(Object.entries(ROUTES_ALL).filter(([, r]) => !LEAN.on || r.phones));

/** D: a route of src/game/content/routes whose follows is "free". ground(e, n): height of the street. */
export function freeCourse(id, D) {
  const marks = D.marks.map(([name, [e, n], x], i) => ({ name, e, n, s: i, h: x.facing || 0, y: x.y, reach: x.reach || 10, foot: x.foot })); let length = 0; for (let i = 1; i < marks.length; i++) length += Math.hypot(marks[i].e - marks[i - 1].e, marks[i].n - marks[i - 1].n);
  return { id, name: D.name, free: true, wrong: [], P: null, marks, start: marks[0], finish: marks[marks.length - 1], length, modes: D.modes, vehicles: D.vehicles || [] };
}
export function course(paths, id = 'court') {
  const D = ROUTES[id]; if (D.path === 'free') return freeCourse(id, D); const P = paths[D.path], marks = D.marks.map(([name, at]) => { const s = P.nearest(...at).s, [e, n] = P.at(s); return { name, s, e, n, h: P.heading(s) }; });
  return { id, name: D.name, wrong: D.wrong, P, marks, start: marks[0], finish: marks[marks.length - 1], length: marks[marks.length - 1].s - marks[0].s };
}
/** Barricades across each of them from edge to edge: {name, side: 1 if the right way is to the right of the barricades for whoever comes along, -1 left, e, n, yaw, bars: [{e, n, yaw, w}]}. Vehicles of the ordinary traffic that would drive through them stay away during a race: see closed(). */
export function wrongWays(C) {
  return C.wrong.map(([id, s, out, name, bare]) => { const R = road(id), bars = [], w = 1.6, L = R.left + (id === 'krr-1' ? 3.6 : 1.9), W = L + R.right + (id === 'krr-1' ? 3.6 : 1.9), N = Math.ceil(W / (w + 0.22)), gap = W / N; if (!bare) for (let i = 0; i < N; i++) { const j = Math.sin((i + s) * 12.9) * 0.22, [e, n, , h] = R.at(s + j, -L + gap * (i + 0.5)); if (C.P.nearest(e, n).d < 4.4) continue; bars.push({ e, n, yaw: h + (out > 0 ? 0 : Math.PI) + Math.sin((i + s) * 7.7) * 0.09, w }); }
    const [e, n, , h] = R.at(s), q = C.P.nearest(e, n), a = C.P.at(q.s - 22), b = C.P.at(q.s + 16), to = (p) => Math.atan2(p[0] - a[0], p[1] - a[1]), d = to(b) - to([e, n]); return { id, name, e, n, yaw: h + (out > 0 ? 0 : Math.PI), side: Math.sin(d) > 0 ? 1 : -1, bars }; });
}
/** Names of the traffic's paths that run through the barricades. */
export const closed = (ways, paths, own) => Object.keys(paths).filter((k) => paths[k] !== own && ways.some((g) => g.bars.some((b) => paths[k].p.some(([e, n]) => (e - b.e) ** 2 + (n - b.n) ** 2 < 2.6))));
export const clockText = (t) => { const m = Math.floor(t / 60), s = t - m * 60; return `${m}:${s < 10 ? '0' : ''}${s.toFixed(1)}`; };

export class Race {
  /** best: {time, splits, trail: [[e, n, h], ...] every 0.25 s} or null */
  constructor(C, best = null) { this.C = C; this.best = best; this.reset(); }
  reset() { this.state = 'ready'; this.left = 3.6; this.t = 0; this.s = this.C.start.s; this.next = 1; this.splits = []; this.trail = []; this.kept = 0; this.off = 0; this.record = false; }
  /** Move on by dt with the vehicle at e, n, h. Returns what just happened: 'count', 'go', 'mark', 'finish' or ''. */
  update(dt, { e, n, h }) {
    if (this.state === 'ready') { const a = Math.ceil(this.left); this.left -= dt; if (this.left <= 0) { this.state = 'run'; return 'go'; } return Math.ceil(this.left) !== a && this.left < 3 ? 'count' : ''; }
    if (this.state !== 'run') return '';
    this.t += dt; const P = this.C.P; let best = 1e9, s = this.s; for (let x = Math.max(this.C.start.s - 20, this.s - 30); x < this.s + 45; x += 1) { const [a, b] = P.at(x), d = (a - e) ** 2 + (b - n) ** 2; if (d < best) { best = d; s = x; } }
    this.off = Math.sqrt(best); if (this.off < 16) this.s = s; if (this.t >= this.kept * 0.25) { this.kept++; this.trail.push([+e.toFixed(2), +n.toFixed(2), +h.toFixed(3)]); }
    const M = this.C.marks[this.next]; if (this.off < 16 && this.s >= M.s) { this.splits.push(this.t); this.next++; if (this.next >= this.C.marks.length) { this.state = 'done'; this.record = !this.best || this.t < this.best.time; if (this.record) this.best = { time: this.t, splits: this.splits, trail: this.trail }; return 'finish'; } return 'mark'; }
    return '';
  }
  /** Seconds ahead (below 0) or behind the best run at the last checkpoint passed. */
  get gap() { const i = this.splits.length - 1, b = this.best?.splits?.[i]; return i < 0 || b === undefined || this.record ? null : this.splits[i] - b; }
  get todo() { return this.C.marks[Math.min(this.next, this.C.marks.length - 1)]; }
  get far() { return Math.max(0, this.todo.s - this.s); }
  /** Where the best run was at this moment. */
  ghost() { const T = this.best?.trail; if (!T || this.state !== 'run' || this.record) return null; const f = this.t / 0.25, i = Math.floor(f), a = T[i], b = T[i + 1]; if (!a || !b) return null; const k = f - i; let d = b[2] - a[2]; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return { e: a[0] + (b[0] - a[0]) * k, n: a[1] + (b[1] - a[1]) * k, h: a[2] + d * k }; }
}
