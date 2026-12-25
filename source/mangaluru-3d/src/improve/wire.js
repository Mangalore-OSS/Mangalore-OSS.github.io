// The electric line over the long tram line: contact wires, the posts that carry them and the cross wires over junctions. Pure numbers, no drawing.
// Imagined like the rest of the line (docs/TRAM-LINE.md). x = metres along the line, q = metres to the right of it, heights in metres above the rail.
// The rule: one row of posts between the two tracks, which also carries the lamps. Where no post may stand there (mouths of side streets, zebra crossings, the bends), a wire is
// stretched across the road between two posts behind the kerbs, or from a house wall where a post finds no room.
import { around } from '../route/roads.js';
import { BUILDINGS, PLACES } from '../places/index.js';
import { makePaths } from '../traffic.js';
import { inPoly, POSTS } from './section.js';
import { SIZE } from './sizes.js';

/** Heights, zigzag and wire size as the tram networks of Adelaide and Melbourne ask for them (SOURCES.js). h: over the rail where it is held; over: the same at the mouths of streets, where 5.66 m must be left; span: longest piece; weave and off: to the side on straight track and in bends; pull: newtons, a wire fixed at both ends on a warm day; cross: where a cross wire leaves its post. */
export const WIRE = { h: 5.6, over: 5.8, low: 5.66, span: 28, wide: 21, weave: 0.2, off: 0.3, pull: 4500, weight: 9.3, post: 7.8, cross: 6.8, r: 0.0062 };
const HALF = SIZE.tramW / 2 + SIZE.envelope, clamp = (x, a, b) => Math.max(a, Math.min(b, x));

let made = null;
export function longWire(P) {
  if (made) return made; const L = P.line, T = P.T, x0 = T.x0 + 1, x1 = T.x1 - 1, tracks = [{ id: 'up', q: T.qu, a: x0, b: x1 }, { id: 'down', q: T.pathDown, a: T.cross[0].a - 1, b: T.cross[1].b + 1 }];
  const bend = (q, x) => { const [a, b, c] = [-4, 0, 4].map((k) => { const v = clamp(x + k, 0, L.n - 1); return L.at(v, q(v)); }), u = Math.atan2(c[0] - b[0], c[1] - b[1]) - Math.atan2(b[0] - a[0], b[1] - a[1]); return Math.atan2(Math.sin(u), Math.cos(u)) / ((Math.hypot(c[0] - b[0], c[1] - b[1]) + Math.hypot(b[0] - a[0], b[1] - a[1])) / 2); }; // + = to the right
  const mouth = (x) => L.inJunction(x, 0) || L.inJunction(x, 1), crossings = [...L.stops.flatMap((s) => [-1, 1].map((e) => ({ x: s.x + e * (T.lp / 2 + 7), w: 3 }))), ...PLACES.flatMap((p) => (p.zebras || []).map((z) => ({ x: L.fromRoad(z.road, z.s), w: z.w || 3 }))).filter((z) => z.x !== null)];
  const N = L.n, K = tracks.map((t) => Float64Array.from({ length: N }, (_, x) => (x < t.a || x > t.b ? 0 : bend(t.q, x)))), long = Float64Array.from({ length: N }, (_, x) => Math.min(WIRE.span, ...K.map((k) => Math.sqrt(16 * WIRE.off * 0.92 / Math.max(1e-4, Math.abs(k[x])))), mouth(x) ? WIRE.wide : 99, T.cross.some((c) => x > c.a - 2 && x < c.b + 2) ? 11 : 99));
  const reach = (x) => { let m = WIRE.span; for (let d = 0; d <= m; d++) m = Math.min(m, Math.max(d, long[clamp(Math.round(x + d), 0, N - 1)])); return Math.max(8, m); };
  const live = (x) => tracks.filter((t) => x >= t.a - 0.01 && x <= t.b + 0.01), zebra = (x) => crossings.some((z) => Math.abs(z.x - x) < z.w / 2 + 1), house = (p) => BUILDINGS.some((b) => b.p && Math.abs(b.p[0][0] - p[0]) < 70 && Math.abs(b.p[0][1] - p[1]) < 70 && inPoly(b.p, p[0], p[1]));
  // Where cars drive: no post there. Beside the tracks cars are moved aside anyway (lanes.js), so between the tracks only ways that cross count.
  const ways = []; for (const R of Object.values(makePaths())) for (let s = 0; s < R.L; s += 1) { const [e, n] = R.at(s), o = L.road.near(e, n); if (o.d < 26) { const [f, m] = R.at(Math.min(R.L, s + 1)); ways.push([e, n, Math.abs(Math.sin(Math.atan2(f - e, m - n) - L.at(o.s)[3])) > 0.26]); } }
  const driven = (X, q, any) => { const p = L.at(X, q); return ways.some((w) => Math.abs(w[0] - p[0]) < 1.3 && Math.abs(w[1] - p[1]) < 1.3 && (any || w[2]) && Math.hypot(w[0] - p[0], w[1] - p[1]) < 1.3); };
  /** Posts in the middle: free of both trams, of the mouths of side streets and of crossings. */
  const mid = (x) => { if (L.inJunction(x, 0, 1.5) || L.inJunction(x, 1, 1.5) || zebra(x)) return null; if (T.inner(x) > 1.8) { const o = tracks.map((t) => ({ x, q: Math.sign(t.q(x)) * (T.inner(x) - 0.32), to: [t.id] })); return o.some((v) => driven(x, v.q, true)) ? null : o; } const all = [T.qu(x), T.pathDown(x)]; return all.every((q) => Math.abs(q) >= HALF + 0.14) && !driven(x, 0) ? [{ x, q: 0, to: live(x).map((t) => t.id) }] : null; };
  const road = (p) => around(p[0], p[1]).some((o) => o.over < 0.3 && o.d < o.R.widthAt(o.s)[o.r > 0 ? 1 : 0] + 0.3);
  /** Where a cross wire is held on side g: a post behind the kerb, as near as possible, or a house wall. */
  const hold = (x, g) => { const s = g ? 1 : -1; let best = null; for (let d = 0; d <= 9; d += 1) for (const dx of d ? [-d, d] : [0]) { const X = x + dx; if (X < 1 || X > N - 2) continue; const e = P.at(X, g, 'lane'); for (let o = 0.45; o <= 11; o += 0.35) { const p = L.at(X, s * (e + o)), cost = o + d * 0.7; if (best && cost >= best.cost) break; if (house(p)) { if (o < 6 && cost + 4 < (best?.cost ?? 99)) best = { x: X, q: s * (e + o - 0.2), wall: true, cost: cost + 4 }; break; } if (road(p) || driven(X, s * (e + o), true) || POSTS.some((k) => Math.hypot(k[0] - p[0], k[1] - p[1]) < 0.7 + k[2])) continue; best = { x: X, q: s * (e + o), wall: false, cost }; break; } } return best; };
  const spots = [{ x: x0, posts: mid(x0) || [{ x: x0, q: 0, to: ['up'] }] }], none = []; let x = x0;
  while (x < x1 - 0.5) { const c = Math.min(reach(x), x1 - x), rest = x1 - x - c; let next = null; for (let d = c; d >= Math.max(5, c * 0.62); d -= 0.5) { const X = x + d; if (rest > 0 && rest < 5 && x1 - X < 5) continue; const m = mid(X); if (m) { next = { x: X, posts: m }; break; } }
    if (!next) { let best = null; for (let d = c; d >= Math.max(5, c * 0.7); d -= 1) { const X = x + d, A = hold(X, 0), B = hold(X, 1); if (!A || !B) continue; const cost = A.cost + B.cost + (c - d) * 0.25; if (!best || cost < best.cost) best = { x: X, hold: [A, B], cost }; } next = best || { x: x + c, posts: [], bare: true }; if (!best) none.push(x + c); }
    spots.push(next); x = next.x; }
  const over = (a, b) => { for (let v = a; v <= b; v++) if (mouth(v)) return true; return false; };
  // Each wire: a point at every support, pushed outward in a bend, to and fro on straight track.
  const wires = tracks.map((t, j) => { let k = 0; const at = spots.map((s) => s.x).filter((v) => v > t.a + 2 && v < t.b - 2); return { id: t.id, pts: [t.a, ...at, t.b].map((X, i, all) => { const near = Math.max(X - (all[i - 1] ?? X), (all[i + 1] ?? X) - X), c = K[j][clamp(Math.round(X), 0, N - 1)], out = -Math.sign(c) * Math.min(WIRE.off, Math.abs(c) * near * near / 16), w = WIRE.weave * (k++ % 2 ? 1 : -1) * clamp(1 - Math.abs(out) / 0.1, 0, 1), end = i === 0 || i === all.length - 1; return { x: X, q: t.q(X) + (end ? 0 : out + w), h: over(all[i - 1] ?? X, all[i + 1] ?? X) ? WIRE.over : WIRE.h }; }) }; });
  const piece = (id, X) => { const w = wires.find((v) => v.id === id).pts; if (X < w[0].x || X > w[w.length - 1].x) return null; let i = 1; while (i < w.length - 1 && w[i].x < X) i++; const a = w[i - 1], b = w[i]; return { a, b, t: (X - a.x) / (b.x - a.x) }; };
  return (made = { spots, wires, none, piece, /** Which wire a tram is under. */ of: (way, X) => (way === 'down' && X > T.cross[0].a && X < T.cross[1].b ? 'down' : 'up') });
}
/** How far a piece of wire c metres long hangs down at the share t of its length. */
export const sag = (c, t) => WIRE.weight * c * c / (2 * WIRE.pull) * t * (1 - t);
