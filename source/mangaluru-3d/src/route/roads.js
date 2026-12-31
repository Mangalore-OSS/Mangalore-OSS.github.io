// Roads as numbers: where they run, how wide they are, how high they lie. No drawing.
// A road is a centre line [e, n, h] with a half width to each side. s = metres along it, r = metres to the right of it.
import { PLACES, ROADS } from '../places/index.js';
import { curve } from './curve.js';
import { Road } from './road.js';
export { curve, Road };
/** The roads on the ground. Whoever goes through them, or asks `around` below, means the ground: the land, drains, holes, humps, trees, wires and the traffic. */
export const roads = ROADS.filter((r) => !r.level).map((r) => new Road(r));
/** Roads above it, `level` 1 and more: flyovers, bridges and their ramps. They shape and colour nothing below them. What it means to stand on one: decks.js. */
export const RAISED = ROADS.filter((r) => r.level).map((r) => Object.assign(new Road(r), { base: 950000 }));
const byId = new Map([...RAISED].reverse().concat([...roads].reverse()).map((r) => [r.id, r])); /* asked for thousands of times while driving */
export const road = (id) => byId.get(id);
/** Side streets that are only placeholders (`side` of a place, src/places/statebank.side.data.js): they shape and colour the ground, nothing else knows them; no list, count, fence or traffic. */
export const SIDE = PLACES.flatMap((p) => p.side || []).map((r) => Object.assign(new Road(r), { base: 900000 }));

// Pieces of one road that meet end to end share one running length, so slab joints and flowing water carry on across the join. Each road gets its own thousand.
{ let k = 0; const named = new Map(); for (const R of roads) named.get(R.name)?.push(R) || named.set(R.name, [R]); const from = (R) => named.get(R.name).find((q) => q !== R && Math.hypot(q.line[q.line.length - 1][0] - R.line[0][0], q.line[q.line.length - 1][1] - R.line[0][1]) < 1.5); for (const R of roads) if (!from(R)) { let q = R, b = 1000 * k++; while (q) { q.base = b; b += q.length; const p = q; q = named.get(p.name).find((o) => o.base === undefined && from(o) === p); } } for (const R of roads) R.base ??= 1000 * k++; }

// ---- which roads are close to a point: segments kept in 40 m cells
const CELL = 40, REACH = 64, cells = new Map(), beside = new Map(), key = (i, j) => i * 4096 + j;
const sort = (L, cells) => L.forEach((R) => { for (let i = 0; i < R.line.length - 1; i++) { const [a, b] = [R.line[i], R.line[i + 1]], q = [Math.min(a[0], b[0]) - REACH, Math.max(a[0], b[0]) + REACH, Math.min(a[1], b[1]) - REACH, Math.max(a[1], b[1]) + REACH].map((v) => Math.floor(v / CELL)); for (let x = q[0]; x <= q[1]; x++) for (let y = q[2]; y <= q[3]; y++) { const k = key(x, y); let m = cells.get(k); if (!m) cells.set(k, (m = new Map())); const w = m.get(R); if (w) { w[0] = Math.min(w[0], i); w[1] = Math.max(w[1], i + 1); } else m.set(R, [i, i + 1]); } } }); sort(roads, cells); sort(SIDE, beside);
/** For a square of 8 m, made when it is first asked for: the same roads, each only with the pieces that can be the nearest to a point in it. A piece can only be that if it lies no further from the middle of the square than the nearest one does, plus twice the way from there to a corner. So every answer stays the same, with a fifth of the work. */
const FINE = 8, SLACK = FINE * Math.SQRT2 + 0.01, fine = new Map([[cells, new Map()], [beside, new Map()]]);
const close = (cells, e, n) => { const x = Math.floor(e / FINE), y = Math.floor(n / FINE), F = fine.get(cells), k = x * 32768 + y; let L = F.get(k); if (L) return L; if (F.size > 30000) F.clear();
  const m = cells.get(key(Math.floor(e / CELL), Math.floor(n / CELL))), ce = (x + 0.5) * FINE, cn = (y + 0.5) * FINE; L = []; const all = []; let nearest = 1e9; if (m) for (const [R, [a, b]] of m) { const D = []; let least = 1e9; for (let i = a; i < b; i++) { const p = R.line[i], q = R.line[i + 1], u = q[0] - p[0], v = q[1] - p[1], t = Math.max(0, Math.min(1, ((ce - p[0]) * u + (cn - p[1]) * v) / (u * u + v * v || 1e-9))), d = Math.hypot(ce - p[0] - u * t, cn - p[1] - v * t); D.push(d); if (d < least) least = d; } let i = 0, j = D.length - 1; while (D[i] > least + SLACK) i++; while (D[j] > least + SLACK) j--; const o = [R, a + i, a + j + 1]; L.push(o); all.push([o, least]); nearest = Math.min(nearest, least + SLACK / 2 - Math.min(R.left, R.right)); }
  // `few`: of these the ones that can shape the ground anywhere in the square. The others end too far off to weigh anything (see roadGround), and another road is nearer all over it.
  L.few = all.filter(([[R], least]) => { const gap = least - SLACK / 2 - Math.max(R.left, R.right); return R.joins || R.placeholder || gap <= nearest || gap <= Math.max(R.flatL ?? 9, R.flatR ?? 9) + (R.blend ?? 24); }).map(([o]) => o);
  F.set(k, L); return L; };
/** Every road on the ground within reach of a point, as [{R, s, r, d, h, over}], nearest edge first. */
const find = (cells, e, n, few = false) => { const c = close(cells, e, n), m = few ? c.few : c; if (!m.length) return []; const out = []; for (const [R, a, b] of m) { const q = R.near(e, n, a, b); q.R = R; q.gap = q.d - (q.r > 0 ? R.right : R.left); out.push(q); } return out.length > 1 ? out.sort((a, b) => a.gap - b.gap) : out; };
export const around = (e, n) => find(cells, e, n);
/** The same with the placeholders among them. */
export const alongside = (e, n) => { const B = find(beside, e, n); return B.length ? around(e, n).concat(B).sort((a, b) => a.gap - b.gap) : around(e, n); };

const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Footpath at this point? Returns its height above the road edge, or 0. gaps = driveways [[s0, s1], ...] */
/** Metres from the middle of the road to the kerb. own: the kerb follows the measured `widths` and the place draws this footpath itself. */
export const footEdge = (R, f, s) => (f.own ? R.widthAt(s)[f === R.foot.l ? 0 : 1] : f === R.foot.l ? R.left : R.right);
/** Width of a footpath s metres along its road. thin: [from, to, width], where it was seen narrower; both ends lie in a gap or at an end of the footpath. deep: [[from, to, width], ...] one after the other. */
export const footWide = (f, s) => (f.deep ? f.deep[Math.max(0, f.deep.findIndex(([, b]) => s <= b))][2] : f.thin && s >= f.thin[0] && s <= f.thin[1] ? f.thin[2] : f.w);
export function footAt(q) { const f = q.r > 0 ? q.R.foot.r : q.R.foot.l; if (!f || q.over > 0.2) return 0; const x = q.d - footEdge(q.R, f, q.s), k = f.from !== undefined && q.s < f.from ? 0 : f.to !== undefined && q.s > f.to ? 0 : 1; if (!k || x < 0 || x > footWide(f, q.s)) return 0; for (const [a, b] of f.gaps || []) if (q.s > a && q.s < b) return 0; return f.h ?? 0.15; }
/** Ground level shaped by the roads: {h, w}, w = how firmly the roads decide it (1 on and beside a road, 0 far away). */
/** The same for roads that meet on a hill under different names or at a corner: they carry the same word in `joins`. On such a road, and fading out over 3 m beside it, the others beyond their own ends do not count. */
const fade = (A, q) => { if (typeof q.R.joins !== 'string' || !(q.over > 0)) return 1; let g = 3; for (const p of A) if (p.R.joins === q.R.joins && !p.over) g = Math.min(g, p.gap); return ss(0, 3, g); };
/** Only for roads with `joins: true`, pieces of one steep road: past its own end a piece no longer pulls the ground to the height it ended with, once the next piece lies there. */
const nextOn = (A) => { if (!A.some((q) => q.R.joins === true && q.over > 0)) return A; const on = new Set(A.filter((q) => q.R.joins === true && !q.over).map((q) => q.R.name)); return A.filter((q) => !(q.R.joins === true && q.over > 0 && on.has(q.R.name))); };
export function roadGround(e, n, slab = false) {
  const A = nextOn(find(cells, e, n, true)), B = find(beside, e, n, true), room = A.length ? ss(0, 3, A[0].gap) : 1; if (!A.length && !B.length) return { h: 0, w: 0, near: null }; let H = 0, S = 0, W = 0; for (const q of B.length ? A.concat(B) : A) { const side = q.r > 0 ? q.R.flatR ?? 9 : q.R.flatL ?? 9, w = 1 - ss(side, side + (q.R.blend ?? 24), Math.max(0, q.gap)) * (q.R.placeholder ? room : 1); /* a finished road stays as it is */ if (w <= 0) continue; const k = w * fade(A, q) / (Math.max(0, q.gap) + 0.25) ** 2; if (k <= 0) continue; H += k * (q.h - 0.012 * Math.min(q.d, q.R.half)); S += k; W = Math.max(W, w); }
  if (!S) return { h: 0, w: 0, near: A[0] || null }; let h = H / S; if (slab && (A[0]?.gap > 0 || A[0]?.R.foot.r?.own)) h += footAt(A[0]); if (slab && B[0]?.gap > 0 && !(A[0]?.gap < 0.3)) h += footAt(B[0]); return { h, w: W, near: A[0] || null };
}
/** The counts behind the digital twin. Lengths in metres. */
export function inventory(lamps) { return { roads: roads.map((R) => ({ id: R.id, name: R.name, place: R.place, length: +R.length.toFixed(1), width: +(R.left + R.right).toFixed(1), ...(R.widths ? { measuredWidths: R.widths.map(([n, l, q]) => ({ n, left: l, right: q })) } : {}), footpath: { left: R.foot.l?.w || 0, right: R.foot.r?.w || 0 }, median: R.median?.w || 0, surface: R.surface, basis: R.basis })), lamps: { count: lamps.length, heads: lamps.reduce((s, l) => s + (l.double ? 2 : 1), 0), seen: lamps.filter((l) => l.basis === 'seen').length, estimated: lamps.filter((l) => l.basis !== 'seen').length } }; }
