// Roads above roads: flyovers, bridges and their ramps (`level` 1 and more in place.json; the rules: docs/FLYOVERS.md). Pure numbers, no drawing.
// The same questions as src/storeys.js answers for the floors of a house (height, hit, blocked), here from the numbers of the road: its line, its heights, the width between its parapets. The game asks both in the same way (`many` and `under` in src/game/play.js).
// The one rule: the surface that counts is the highest one that is not more than UP above the feet or wheels. So whoever comes over the ramp is on the flyover, and whoever comes along the ground is under it.
import { RAISED } from './roads.js';
import { Road } from './road.js';
import { groundHeight } from '../terrain.js';
import { PLACES } from '../places/index.js';
import { LEAN } from '../lean.js';

/** Metres: how far a surface may lie above the feet and still count; thickness of a parapet, its height over the road, thickness of the slab one drives on. */
export const UP = 0.6, RAIL = 0.45, RAIL_HIGH = 0.98, SLAB = 0.36;
const CELL = 16, EASE = 8, FEET = 0.22, SLICES = [0.5, 0.9, 1.3, 1.62], WHEELS = [0.3, 0.9, 1.4], TALL = [2, 2.6, 3.1], smooth = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

/** One flyover from end to end: all pieces of road that go on from one another. s = metres along it, r = metres to the right, as for every road. */
export class Deck {
  constructor(parts) {
    const width = (k) => Math.max(...parts.map((p) => p[k])); this.level = parts[0].level; this.name = parts[0].name; this.oneway = !!parts[0].oneway;
    this.road = new Road({ id: parts[0].id, name: this.name, left: width('left'), right: width('right'), pts: parts.flatMap((p, i) => (i ? p.pts.slice(1) : p.pts)) }); this.length = this.road.length; let a = 0;
    this.parts = parts.map((R, i) => { const e = R.pts.at(-1), b = i === parts.length - 1 ? this.length : this.road.near(e[0], e[1]).s, o = { R, a, b, bridge: R.structure === 'bridge' }; a = b; return o; });
    const L = this.road.line, m = this.road.half + RAIL + 2, C = (this.cells = new Map()); // which pieces of the line are close to a point, in 16 m cells: this is asked many times in every picture
    for (let i = 0; i < L.length - 1; i++) { const [a, b] = [L[i], L[i + 1]], [x0, x1, y0, y1] = [Math.min(a[0], b[0]) - m, Math.max(a[0], b[0]) + m, Math.min(a[1], b[1]) - m, Math.max(a[1], b[1]) + m].map((v) => Math.floor(v / CELL)); for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) { const w = C.get(x * 65536 + y); if (w) w[1] = i + 1; else C.set(x * 65536 + y, [i, i + 1]); } }
  }
  part(s) { return this.parts.find((p) => s <= p.b) || this.parts.at(-1); }
  /** Where a point lies, or null when it is further than `more` metres outside the outer faces of the parapets or the ends. out: metres past the inner face of the parapet, below 0 on the road. */
  near(e, n, more = 0) { const w = this.cells.get(Math.floor(e / CELL) * 65536 + Math.floor(n / CELL)); if (!w) return null; const q = this.road.near(e, n, w[0], w[1]); if (q.over > more) return null; const p = this.part(q.s), out = Math.abs(q.r) - (q.r > 0 ? p.R.right : p.R.left); if (out > RAIL + more) return null; return { D: this, s: q.s, r: q.r, over: q.over, part: p, out, line: q.h }; }
  /** The ends that meet the ground, each with the shape the ground has across the road there: over the first metres the ramp takes it over, so that there is no step from one edge to the other. */
  get feet() { if (this._feet) return this._feet; const R = this.road, W = Math.ceil(R.half) + 1; return (this._feet = [0, this.length].map((s) => { const c = R.at(s), g = groundHeight(c[0], c[1]); if (Math.abs(g - c[2]) > 0.1) return null; const T = []; for (let r = -W; r <= W; r += 0.5) { const p = R.at(s, r); T.push(groundHeight(p[0], p[1]) - c[2]); } return { s, W, T }; }).filter(Boolean)); }
  /** Height of the road one drives on. */
  high(s, r = 0, line = this.road.at(s)[2]) { let h = line; for (const f of this.feet) { const k = 1 - smooth(Math.abs(s - f.s) / EASE); if (k <= 0) continue; const x = Math.max(0, Math.min(f.T.length - 1.001, (r + f.W) * 2)), i = Math.floor(x); h += k * (f.T[i] + (f.T[i + 1] - f.T[i]) * (x - i)); } return h; }
  /** How far the lowest edge of a bridge lies below its road: the free height at the lowest place is written in the data, the rest is what is built. A ramp goes down to the ground. */
  depth(p) { if (!p.bridge) return Infinity; if (p.depth === undefined) p.depth = Math.max(SLAB, this.free(p) - (p.R.clearance ?? 0)); return p.depth; }
  /** The least height of the road of a bridge over the ground below it. */
  free(p) { let m = 1e9; for (let s = p.a + 0.5; s < p.b; s += 1) for (const r of [-p.R.left, 0, p.R.right]) { const q = this.road.at(s, r); m = Math.min(m, this.high(s, r) - groundHeight(q[0], q[1])); } return m; }
}

/** Pieces that go on from one another, first to last. */
function chains(list) {
  const joins = (a, b) => a !== b && a.level === b.level && Math.hypot(a.pts.at(-1)[0] - b.pts[0][0], a.pts.at(-1)[1] - b.pts[0][1]) < 1, first = list.filter((b) => !list.some((a) => joins(a, b)));
  return first.map((p) => { const o = [p]; for (let q = p; (q = list.find((b) => joins(q, b) && !o.includes(b)));) o.push(q); return o; });
}

const NONE = [];
export class Decks {
  constructor(list) { this.every = chains(list).map((p) => new Deck(p)); }
  /** Set while somebody sees a place as it was before there were flyovers (src/game/kalasha): then none counts. */ away = false;
  get all() { return this.away ? NONE : this.every; }
  /** Piers and end walls: walls of concrete that a place puts under a bridge, as [end, end, half their thickness]. */
  get posts() { return (this._posts ||= PLACES.flatMap((p) => [...(p.walls || []), ...(p.drawnWalls || [])]).filter((w) => w.pts && w.map?.material === 'concrete').flatMap((w) => { const a = w.pts[0], b = w.pts.at(-1), D = this.all.map((d) => d.near((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)).find((q) => q?.part.bridge && q.out < -1); return D ? [{ D: D.D, s: D.s, r: D.r, a, b, half: w.thick / 2 }] : []; })); }
  has(e, n) { return this.all.some((D) => D.near(e, n)); }
  /** The flyover that counts for somebody whose feet or wheels are at height y: {D, s, r, out, h: height of the road}, or null: they are on the ground, beside it or under it. */
  on(e, n, y) { let b = null; for (const D of this.all) { const q = D.near(e, n); if (!q) continue; q.h = D.high(q.s, q.r, q.line); if (q.h <= y + UP && (!b || q.h > b.h)) b = q; } return b; }
  level(e, n, y) { return this.on(e, n, y)?.D.level || 0; }
  /** The road of this level at a place, or null. For whoever is set down there. */
  top(e, n, level) { for (const D of this.all) { const q = D.level === level && D.near(e, n); if (q) return D.high(q.s, q.r, q.line); } return null; }
  /** The surface under somebody at height y; land(e, n) where that is the ground. */
  height(e, n, y, land) { const q = this.on(e, n, y); return q ? q.h : land(e, n); }
  /** Is something solid nearer than r metres to a point at height y? Parapets, the slab and girders of a bridge, the body of a ramp, piers. */
  hit(e, n, y, r = 0) {
    for (const D of this.all) { const q = D.near(e, n, r); if (!q) continue; const h = D.high(q.s, q.r, q.line); if (q.out > -r && y > h - SLAB && y < h + RAIL_HIGH) return true; if (y >= h) continue; const d = D.depth(q.part); if (y > h - d) return true;
      for (const w of this.posts) { if (w.D !== D || Math.abs(w.s - q.s) > 9) continue; const x = w.b[0] - w.a[0], z = w.b[1] - w.a[1], t = Math.max(0, Math.min(1, ((e - w.a[0]) * x + (n - w.a[1]) * z) / (x * x + z * z || 1))); if (Math.hypot(w.a[0] + x * t - e, w.a[1] + z * t - n) < w.half + r) return true; } }
    return false;
  }
  /** Height of the lowest edge of the bridge over somebody at height y, or no end. */
  over(e, n, y) { let m = Infinity; for (const D of this.all) { const q = D.near(e, n); if (!q) continue; const h = D.high(q.s, q.r, q.line), d = D.depth(q.part); if (h > y + UP && Number.isFinite(d)) m = Math.min(m, h - d); } return m; }
  /** No room for somebody whose feet are at height y. Nobody jumps over a parapet. */
  blocked(e, n, y) { const q = this.on(e, n, y); return q ? q.out > -FEET : SLICES.some((s) => this.hit(e, n, y + s, FEET)); }
  /** The same for the edge of a vehicle whose wheels are at height y. tall: a bus or a lorry, which needs more room under a bridge. */
  shut(e, n, y, tall = false) { const q = this.on(e, n, y); return q ? q.out > 0 : WHEELS.some((s) => this.hit(e, n, y + s)) || (tall && TALL.some((s) => this.hit(e, n, y + s))); }
  /** Does no rain fall on the ground here, because a bridge lies over it? */
  dry(e, n) { return this.all.some((D) => { const q = D.near(e, n); return !!q && q.part.bridge; }); }
  /** Outlines of the bridges with the height of their road, in pieces about 5 m long: what lies below stays dry, and the lamps on top do not reach it. */
  get roofs() { return (this._roofs ||= this.all.flatMap((D) => D.parts.filter((p) => p.bridge).flatMap((p) => { const n = Math.max(1, Math.round((p.b - p.a) / 5)); return Array.from({ length: n }, (_, i) => { const s = p.a + (p.b - p.a) * i / n, t = p.a + (p.b - p.a) * (i + 1) / n, c = (v, r) => D.road.at(v, r).slice(0, 2), l = -p.R.left - RAIL, r = p.R.right + RAIL; return { p: [c(s, l), c(s, r), c(t, r), c(t, l)], top: D.high((s + t) / 2) }; }); }))); }
}
/** All flyovers, or null where there are none. Phones do not get the streets that have them. */
export const DECKS = RAISED.length && !LEAN.on ? new Decks(RAISED) : null;
/** The surface that counts at a place for somebody at height y, over the ground that `land(e, n)` gives. Without y: the ground. */
export const surface = (land) => (DECKS ? (e, n, y) => (y === undefined ? land(e, n) : DECKS.height(e, n, y, land)) : land);
