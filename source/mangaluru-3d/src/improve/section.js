// What fits where. Pure numbers, no drawing: cross-sections for trams, cycle lanes and wider footpaths along the route.
// One long line runs from Bunts Hostel to City Centre. x = metres along it, q = metres to the RIGHT of it, facing City Centre.
// The rule behind every choice: the road is never widened and no vehicle is made smaller. Trams, platforms, cars and cycles all lie between
// today's road edges, so a tram takes its space from the lanes that cars use now. Only a footpath may use the roadside, where nobody drives.
// Where it does not fit, it is left out or shared, and findings() says so. check.js holds every choice against this.
// Traffic keeps left, so whoever goes toward City Centre ("down") is on q < 0 and whoever comes back ("up") is on q > 0.
// Where each figure comes from: src/improve/SOURCES.js.
import { Road, roads as ROADS } from '../route/roads.js';
import { PLACES, BUILDINGS, LAMPS_ALL, REPLACES } from '../places/index.js';
import { SOUTH_WALL, KRR_ITI_WALL, COURT_LEFT_WALL, COURT_RIGHT_WALL, COURT_RIGHT_WALL_2 } from '../site.js';
import { groundHeight } from '../terrain.js';
import { longLine, longTracks, longLayout } from './long.js';
import AROUND from '../data/around.json' with { type: 'json' };

import { SIZE, swing } from './sizes.js';
export { SIZE, swing };
export const STATES = { tram: ['none', 'one', 'two', 'reserved', 'long'], cycle: [false, true], foot: [false, true] };
export const norm = (s = {}) => ({ tram: STATES.tram.includes(s.tram) ? s.tram : 'none', cycle: !!s.cycle && s.tram !== 'long', foot: !!s.foot && s.tram !== 'long' }); // the long line is planned without cycle lanes and footpaths so far
export const keyOf = (s) => `${s.tram}${s.cycle ? '+cycle' : ''}${s.foot ? '+foot' : ''}`;

// Two short links through the open middle of PVS Circle and Inland Ornate, where no single road runs: they join the measured roads on both sides.
export const LINK = { id: 'krr-west', name: 'KRR Road, west', basis: { line: 'joined', width: 'estimated', height: 'measured beside it' } };
export const ROUND = { name: 'Govinda Pai circle', pts: [[-512, -118.2], [-518, -124.6], [-521.6, -132], [-523.8, -139.6], [-526, -147]] };
const LINKS = [{ ...LINK, left: 8.5, right: 8.5, pts: [[-314, 12.9], [-323, 11.6], [-332, 8.8], [-341, 4.6]] }, { ...LINK, ...ROUND, left: 7.6, right: 7.6 }];

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** Lateral move of d metres spread over a length, shaped like a real reverse curve. */
const blur = (A, w) => { const n = A.length, o = new Float64Array(n), P = new Float64Array(n + 1); for (let i = 0; i < n; i++) P[i + 1] = P[i] + A[i]; for (let i = 0; i < n; i++) { const a = Math.max(0, i - w), b = Math.min(n, i + w + 1); o[i] = (P[b] - P[a]) / (b - a); } return o; };
const erode = (A, w) => A.map((_, i) => { let m = Infinity; for (let k = Math.max(0, i - w); k <= Math.min(A.length - 1, i + w); k++) m = Math.min(m, A[k]); return m; });
export const inPoly = (p, e, n) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > n) !== (p[j][1] > n) && e < (p[j][0] - p[i][0]) * (n - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };

// ---- things that are in the way
/** Mapped buildings that are drawn as they are in the distance (the ones a place replaces are left out). */
export const MAPPED = AROUND.buildings.map((b) => { const p = []; for (let i = 0; i < b.p.length; i += 2) p.push([b.p[i], b.p[i + 1]]); return p; }).filter((p) => { const c = [0, 1].map((k) => p.reduce((s, v) => s + v[k], 0) / p.length); return !REPLACES.some((r) => Math.hypot(r[0] - c[0], r[1] - c[1]) < 6) && !BUILDINGS.some((b) => inPoly(b.p, ...c)); });
const byId = (list, id) => list.find((r) => r.id === id);
function solids(list) { // polylines nothing may cross
  const out = [...BUILDINGS.map((b) => [...b.p, b.p[0]]), SOUTH_WALL, KRR_ITI_WALL, COURT_LEFT_WALL, COURT_RIGHT_WALL, COURT_RIGHT_WALL_2];
  for (const P of PLACES) { for (const w of P.walls || []) if (w.pts) { if (!w.hedge || w.h > 0.8) out.push(w.pts); } else { const R = byId(list, w.along); if (!R) continue; const g = w.side === 'L' ? -1 : 1, o = (g < 0 ? R.left : R.right) + w.off, q = []; for (let s = w.from; s < w.to; s += 2) q.push(R.at(s, g * o)); q.push(R.at(Math.min(w.to, R.length), g * o)); out.push(q); } for (const h of P.hoardings || []) out.push([h.a, h.b]); for (const t of P.stands || []) { const c = Math.cos(t.yaw), s = Math.sin(t.yaw), k = [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]].map(([a, b]) => [t.e + a * t.w / 2 * c - b * t.d / 2 * s, t.n + a * t.w / 2 * s + b * t.d / 2 * c]); out.push(k); } }
  return out;
}
/** Knee-high garden walls stand partly in the road in our data, so they do not decide a width; findings() says where they are in the way. */
const HEDGES = PLACES.flatMap((P) => (P.walls || []).filter((w) => w.pts && w.hedge && w.h <= 0.8));
/** Metres from the middle to the kerb where a road has them point by point: [[metres along, metres], ...]; nothing outside these points. */
const kerbAt = (K, s) => { if (s < K[0][0] || s > K[K.length - 1][0]) return 0; const i = Math.max(1, K.findIndex((p) => p[0] >= s)), a = K[i - 1], b = K[i]; return a[1] + (b[1] - a[1]) * (s - a[0]) / (b[0] - a[0]); };
/** Trunks, poles and lamp posts: footpaths may flow round them, wheels may not. */
export const POSTS = [...PLACES.flatMap((p) => [...(p.trees || []).map((t) => [t.e, t.n, 0.35, 'tree']), ...(p.poles || []).map((t) => [t[0], t[1], 0.25, 'pole'])]), ...LAMPS_ALL.map((l) => [l.e, l.n, 0.25, 'lamp', l.divider])];

/** A line made of road pieces laid end to end. pieces: [[road, from, to], ...]; from > to = driven backwards. */
export class Line {
  constructor(id, pieces, list) {
    this.id = id; const pts = [], joint = []; this.map = []; let x = 0;
    for (const [R, a, b] of pieces) { const d = Math.sign(b - a), L = Math.abs(b - a), n = Math.max(1, Math.round(L / 4)); this.map.push({ R, a, b, d, x0: x, x1: x + L }); for (let i = pts.length ? 1 : 0; i <= n; i++) { const s = a + d * L * i / n, p = R.at(s); pts.push([p[0], p[1], p[2]]); } x += L; joint.push(pts.length - 1); }
    for (let i = 1; i < pts.length - 1; i++) { const u = Math.atan2(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]), v = Math.atan2(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); if (Math.abs(Math.atan2(Math.sin(v - u), Math.cos(v - u))) > 0.2 && !joint.some((j) => Math.abs(j - i) < 4)) joint.push(i); } // nor where one road has a sharp corner: Inland Ornate
    for (let k = 0; k < 10; k++) { const q = pts.map((p) => p.slice()); for (const j of joint) for (let i = Math.max(1, j - 6); i <= Math.min(pts.length - 2, j + 6); i++) for (const c of [0, 1]) { const w = 0.25 * (1 - Math.abs(i - j) / 7); pts[i][c] += (q[i - 1][c] + q[i + 1][c] - 2 * q[i][c]) * w; } } // no kink where two roads meet
    this.road = new Road({ id, pts, left: 8, right: 8 }); const L = this.L = this.road.length, k = L / x; for (const m of this.map) { m.x0 *= k; m.x1 *= k; } this.n = Math.floor(L) + 1;
    const A = (f) => Array.from({ length: this.n }, (_, i) => f(i)), half = (g) => blur(A((i) => { const m = this.piece(i), right = m.d * g > 0; return (!right && m.R.kerbLeft && kerbAt(m.R.kerbLeft, m.a + m.d * (i - m.x0) / k)) || (right ? m.R.right : m.R.left); }), 5);
    this.W = [half(-1), half(1)]; // carriageway half widths: [left, right] when facing City Centre
    this.clearance(list); this.junctions(list);
  }
  piece(x) { return this.map.find((m) => x <= m.x1) || this.map[this.map.length - 1]; }
  /** [road id, s, sign]: where this is on the road itself. sign -1 = the line runs against the road, so r = -q. */
  onRoad(x) { const m = this.piece(x), t = (x - m.x0) / (m.x1 - m.x0); return { id: m.R.id, R: m.R, s: m.a + (m.b - m.a) * t, d: m.d }; }
  fromRoad(id, s) { const m = this.map.find((q) => q.R.id === id && s >= Math.min(q.a, q.b) - 0.01 && s <= Math.max(q.a, q.b) + 0.01); return m ? m.x0 + (m.x1 - m.x0) * (s - m.a) / (m.b - m.a) : null; }
  at(x, q = 0) { return this.road.at(clamp(x, 0, this.L), q); }
  clearance(list) {
    const raw = [0, 1].map(() => new Array(this.n).fill(18)), post = [0, 1].map(() => new Array(this.n).fill(18)), B = this.road.line, box = [0, 1].map((k) => [Math.min(...B.map((p) => p[k])) - 20, Math.max(...B.map((p) => p[k])) + 20]);
    const put = (A, e, n, r, only) => { if (e < box[0][0] || e > box[0][1] || n < box[1][0] || n > box[1][1]) return; const o = this.road.near(e, n); if (o.over > 0.5 || o.d > 18 || (only && this.piece(o.s).R.id !== only)) return; const i = Math.round(o.s), S = A[o.r > 0 ? 1 : 0]; for (let k = Math.max(0, Math.floor(i - r - 1)); k <= Math.min(this.n - 1, i + r + 1); k++) S[k] = Math.min(S[k], o.d - r); };
    // The map lies about 6 m off the surveyed roads, so mapped blocks only count where the road itself comes from the map.
    const trace = (P, only) => { for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L)); for (let k = 0; k <= n; k++) put(raw, a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, 0, only); } }; for (const P of solids(list)) trace(P); for (const P of MAPPED) trace([...P, P[0]], LINK.id);
    for (const [e, n, r, , divider] of POSTS) { const o = this.road.near(e, n); if (o.d > 1.2 && !divider) put(post, e, n, r); } // posts on the divider do not count, nor one that says so, where another road's divider begins
    // A steep bank counts as a wall: no footpath is dug into a slope. The rough map heights of the link are left out.
    for (let x = 0; x < this.n; x++) if (this.piece(x).R.id !== LINK.id) for (const k of [0, 1]) { const y = (q) => { const p = this.at(x, k ? q : -q); return groundHeight(p[0], p[1]); }, W = this.W[k][x], h = y(W - 2.4); for (let q = W - 2.2; q < Math.min(raw[k][x], W + 5); q += 0.3) if (y(q) - h > 0.42 + 0.06 * Math.max(0, q - W)) { raw[k][x] = q - 0.3; break; } }
    this.clear = raw; this.posts = post;
    // Free half width, smoothed so that a kerb line never zigzags: the narrowest spot within 5 m counts.
    this.X = [0, 1].map((k) => blur(erode(raw[k].map((v) => v - 0.25), 5), 4)); this.P = [0, 1].map((k) => blur(erode(post[k].map((v) => v - 0.3), 4), 3));
  }
  junctions(list) { // side roads: where they cross our edges, kerbs stop and paint takes over
    const own = new Set(this.map.map((m) => m.R.id)), J = []; const add = (pts, w, name) => { for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / 2)); for (let k = 0; k <= n; k++) { const e = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n, o = this.road.near(e, y); if (o.over > 0 || o.d > 13 || o.d < 4) continue; const h = this.at(o.s)[3], c = Math.abs(((b[0] - a[0]) * Math.cos(h) - (b[1] - a[1]) * Math.sin(h)) / (L || 1)); if (c < 0.5) continue; const g = o.r > 0 ? 1 : 0, W = this.W[g][Math.round(o.s)] ?? 8; if (Math.abs(o.d - W - 1) < 2.6) J.push({ x: o.s, side: g, w: w / 2 / c + 1.6, name }); } } };
    for (const R of list) if (!own.has(R.id)) add(R.line, R.left + R.right, R.name);
    const built = (e, n) => list.some((R) => R.id !== LINK.id && R.near(e, n).d < 30); for (const r of AROUND.roads) { const p = []; for (let i = 0; i < r.p.length; i += 2) p.push([r.p[i], r.p[i + 1]]); if (r.w >= 5) { const q = p.filter(([e, n]) => !built(e, n)); if (q.length > 1) add(q, Math.min(r.w, 8), 'side road'); } }
    J.sort((a, b) => a.side - b.side || a.x - b.x); this.J = []; for (const j of J) { const l = this.J[this.J.length - 1]; if (l && l.side === j.side && j.x - j.w < l.b + 3) { l.a = Math.min(l.a, j.x - j.w); l.b = Math.max(l.b, j.x + j.w); } else this.J.push({ side: j.side, a: j.x - j.w, b: j.x + j.w, name: j.name }); }
  }
  inJunction(x, side, pad = 0) { return this.J.find((j) => j.side === side && x > j.a - pad && x < j.b + pad); }
}

let cache = null;
/** The two lines everything is planned on, and the stops. Built once, on first use. */
export function lines(list = ROADS) {
  if (cache) return cache; const all = list.filter((r) => r.id !== LINK.id), [west, round] = LINKS.map((l) => new Road({ ...l, pts: l.pts.map(([e, n]) => [e, n, groundHeight(e, n)]) })), R = (id) => byId(all, id), back = (id) => [R(id), R(id).length, 0], along = (id) => [R(id), 0, R(id).length], end = R('ksr-2').length;
  const main = new Line('main', [[R('krr-3'), 36, 0], [R('krr-2'), R('krr-2').length, 0], [R('krr-1'), R('krr-1').length, 0], back('pvs-krr-1'), back('pvs-krr-2'), back('pvs-krr-3'), back('pvs-krr-4'), [west, 0, west.length], along('pvs-ksr'), along('orn-1'), [round, 0, round.length], along('orn-3'), along('orn-4'), [R('ksr-1'), 0, R('ksr-1').length], [R('ksr-2'), 0, end - 14]], all);
  const court = new Line('court', [[R('court-1'), 16, R('court-1').length], ...['court-2', 'court-3'].map((id) => [R(id), 0, R(id).length]), [R('court-4'), 0, R('court-4').length - 12]], all);
  const at = (id, s) => main.fromRoad(id, s); main.ksr = at('ksr-1', 0);
  main.centre = at('ksr-2', 0); main.stops = [ // x = middle of the platform
    { id: 'bunts', en: 'Bunts Hostel', kn: 'ಬಂಟ್ಸ್ ಹಾಸ್ಟೆಲ್', x: 32, end: true }, { id: 'court', en: 'Court Road', kn: 'ಕೋರ್ಟ್ ರಸ್ತೆ', x: at('krr-1', 134) /* 36 m nearer to Court Road than before: opposite the ITI the kerb steps in (kerbLeft of krr-1) and a platform does not fit between the kerbs */ }, { id: 'nava', en: 'Navabharath Circle', kn: 'ನವಭಾರತ ವೃತ್ತ', x: at('orn-1', 100) },
    { id: 'ksr', en: 'KS Rao Road', kn: 'ಕೆ.ಎಸ್. ರಾವ್ ರಸ್ತೆ', x: at('ksr-1', 50) }, { id: 'city', en: 'City Centre', kn: 'ಸಿಟಿ ಸೆಂಟರ್', x: at('ksr-2', 214), end: true } ];
  main.medians = [[0, 36], ...main.map.filter((m) => /^(pvs|orn)-/.test(m.R.id) && m.R.median).map((m) => [m.R.median.from ?? 0, m.R.median.to ?? m.R.length].map((v) => at(m.R.id, v)).sort((p, q) => p - q)), [at('ksr-1', 0), at('ksr-1', 107)], [at('ksr-2', 3), main.L]]; return (cache = { main, court, all });
}
/** The line a choice is planned on: the old short one from Bunts Hostel to City Centre, or the long one from State Bank to KSRTC (long.js). */
export const lineOf = (tram) => (tram === 'long' ? longLine() : lines().main);
export const inMedian = (L, x) => (L.medians || []).some(([a, b]) => x >= a && x <= b);

// ---- where the rails lie
/** Track plan for a tram choice: q of the down and the up track at x, platforms, passing loops.
 *  KS Rao Road is the busy heart of the city: hardly anyone wants to drive there, so cars get no lane of their own, they follow the
 *  tram's line. With cycle lanes as well, the last stretch to City Centre has one line (the tail): on the side toward City Centre,
 *  shared with the cars going that way. A signal holds those cars back while a tram comes the other way. */
export function tracks(mode, cycle = false) {
  if (mode === 'none') return null; if (mode === 'long') return longTracks(); const { main: L } = lines(), S = L.stops, last = S[S.length - 1], one = mode === 'one', res = mode === 'reserved', lp = one ? 24 : 36, T = SIZE.track, K = L.ksr, tail = one || cycle ? { a: Math.round(L.centre) - 40, b: Math.round(L.centre) - 2 } : null;
  const x0 = S[0].x - lp / 2 - 3, x1 = last.x + lp / 2 + 3, loops = one ? S.filter((s) => !s.end).map((s) => ({ stop: s, a: s.x - lp / 2 - 6, b: s.x + lp / 2 + 6 })) : [], G = 22; // G: length of a turnout or a shift of the line
  // Single track: middle of the road where there is no divider, just east of the divider where there is one.
  const single = (x) => -T * Math.max(1 - swing(S[0].x + lp / 2 + 8, S[0].x + lp / 2 + 8 + G, x), swing(K + 4, K + 4 + G, x));
  // Own lane: along the middle of KRR Road only. On KS Rao Road it is shared like the others.
  const own = (x) => res && x < K, START = 0.3, first = (x) => 1 - swing(S[0].x + lp / 2 + 5, S[0].x + lp / 2 + 33, x), /* the last stop at Bunts Hostel: one line, near the middle, so that cars pass on both sides inside the road there is */ qd = (x) => { if (one) { const l = Math.max(0, ...loops.map((o) => swing(o.a - G, o.a, x) * (1 - swing(o.b, o.b + G, x)))); return single(x) * (1 - l) - T * l; } return -T + (T - START) * first(x); }, qu = (x) => { if (one) { const l = Math.max(0, ...loops.map((o) => swing(o.a - G, o.a, x) * (1 - swing(o.b, o.b + G, x)))); return single(x) * (1 - l) + T * l; } return (tail ? T - 2 * T * swing(tail.a + 2, tail.b, x) : T) - (T + START) * first(x); };
  // Ends with two tracks: one platform, on the "up" track, where there is room. A tram crosses to it just before City Centre, and back just after leaving Bunts Hostel.
  const cross = one ? [] : [{ a: S[0].x + lp / 2 + 5, b: S[0].x + lp / 2 + 5 + 28, end: 0 }, tail ? { a: tail.a, b: tail.b, end: 1 } : { a: last.x - lp / 2 - 5 - 28, b: last.x - lp / 2 - 5, end: 1 }];
  const pathDown = (x) => { const [c, d] = cross; return c ? qd(x) + (qu(x) - qd(x)) * Math.max(1 - swing(c.a, c.b, x), tail ? 0 : swing(d.a, d.b, x)) : qd(x); }, pathUp = qu;
  const platforms = []; for (const s of S) { const a = s.x - lp / 2, b = s.x + lp / 2, m = SIZE.tramW / 2 + SIZE.gap; if (!one && s.end && !(tail && s === last)) platforms.push({ stop: s, a, b, side: 1, q0: qu(s.x) + m, dir: 0 }); else if ((one && s.end) || (tail && s === last)) platforms.push({ stop: s, a, b, side: 0, q1: qd(s.x) - m, dir: 0 }); else { platforms.push({ stop: s, a, b, side: 0, q1: qd(s.x) - m, dir: 1 }); platforms.push({ stop: s, a, b, side: 1, q0: qu(s.x) + m, dir: -1 }); } }
  /** Where cars going toward City Centre (g 0) wait at a signal: before the single line. */
  const gates = [...(tail ? [{ id: 'tail', x: tail.a - 3, g: 0, to: tail.b + 20 }] : [])];
  return { mode, line: L, lp, x0, x1, gates, qd, qu, pathDown, pathUp, cross, loops, platforms, modules: one ? 3 : 5, own, tail, single };
}

// ---- the cross-section
/** No edge may turn sharply: walls only ever make the street narrower, gently (metres sideways per metre along). */
const narrow = (A, k) => { const o = Float64Array.from(A); for (let i = 1; i < o.length; i++) o[i] = Math.min(o[i], o[i - 1] + k); for (let i = o.length - 2; i >= 0; i--) o[i] = Math.min(o[i], o[i + 1] + k); return o; }, bulge = (A, k) => narrow(Float64Array.from(A, (v) => -v), k).map((v) => -v), least = (A, w) => Float64Array.from(A, (_, i) => { let m = A[i]; for (let j = Math.max(0, i - w); j <= Math.min(A.length - 1, i + w); j++) m = Math.min(m, A[j]); return m; }), soft = (A) => blur(least(A, 3), 3), softOut = (A) => soft(Float64Array.from(A, (v) => -v)).map((v) => -v); // round the corners, always on the safe side
const EMPTY = ['plat', 'lane', 'rest', 'bay', 'buf', 'cyc', 'foot'], plans = new Map();
/** Edges of every strip, once a metre, for one line and one choice. side 0 = left (toward City Centre), 1 = right. */
export function layout(state, which = 'main') {
  const st = norm(state); if (st.tram === 'long' && which === 'main') return longLayout(); const key = which + keyOf(st); if (plans.has(key)) return plans.get(key); const L = lines()[which], N = L.n, T = which === 'main' ? tracks(st.tram, st.cycle) : null, S = SIZE, F = [], on = (x) => T && x >= T.x0 - 3 && x <= T.x1 + 3;
  const tram = [0, 1].map((g) => Array.from({ length: N }, (_, x) => { if (!on(x)) return inMedian(L, x) ? S.median : 0; const a = T.qd(x), b = T.qu(x), h = S.tramW / 2 + S.envelope + 0.05; return Math.max(inMedian(L, x) ? S.median : 0, g ? Math.max(a, b) + h : -Math.min(a, b) + h); }));
  if (T) for (const A of tram) { const a = Math.ceil(T.x0 - 3), b = Math.floor(T.x1 + 3), R = 16; for (let i = 1; i < R; i++) for (const [x, e] of [[a - i, a], [b + i, b]]) if (x >= 0 && x < N) A[x] = A[x] + (A[e] - A[x]) * (1 - swing(0, R, i)); } // cars ease back to the middle past the last stop
  if (T?.tail && T.mode !== 'one') for (let x = Math.ceil(T.tail.a); x < T.tail.b + 12; x++) { const f = clamp((x + 10 - T.tail.b) / 19, 0, 1); tram[1][x] = (S.tramW / 2 + S.envelope + 0.05 + S.track) * (1 - f) + S.median * f; } // the side the line leaves keeps its kerb where it was
  const plat = [0, 1].map((g) => Array.from({ length: N }, (_, x) => { let w = 0; for (const p of T?.platforms || []) if (p.side === g && x > p.a - 5 && x < p.b + 5) w = Math.max(w, Math.min(ss(p.a - 5, p.a - 1, x), 1 - ss(p.b + 1, p.b + 5, x))); return w; }));
  const inTail = (x) => !!T?.tail && x >= T.tail.b, heart = (x) => !!T && on(x) && (inTail(x) || (T.mode !== 'one' && x >= L.ksr)), /** Room round a tram that stands at the end of its line. */ pass = (x, g) => (!g && inTail(x) && x > T.platforms[T.platforms.length - 1].a - 44) || (!!g && T?.mode === 'two' && on(x) && x < T.cross[0].b + 14), /** Do cars of this side drive on the tram's line here? */ shared = (x, g) => !!T && on(x) && (inTail(x) ? g === 0 : heart(x) || T.mode === 'two' || (T.mode === 'one' && Math.abs(T.qu(x) - T.qd(x)) > 1)), divided = (x) => inMedian(L, x);
  // how far out we may build: to the wall, but no more than a normal verge beyond the road
  const out = [0, 1].map((g) => Array.from({ length: N }, (_, x) => { const W = L.W[g][x], X = L.X[g][x]; return st.foot ? Math.min(X, W + S.shoulder) : Math.min(X, W - 0.1); })).map((A) => soft(narrow(A, 0.24))), solid = [0, 1].map((g) => narrow(L.P[g].map((v, x) => Math.min(on(x) ? v : Math.max(v, S.lane), L.W[g][x])), 0.3)), room = plat.map((A) => softOut(bulge(A.map((v) => v * S.platformMin), 0.26)));
  const laneNeeds = (x, g) => { if (!on(x)) return divided(x) && (!T?.tail || x < T.x1 + 50) && !(st.cycle && T?.tail && x >= T.tail.b) ? [5.75, 3] : [Math.min(S.lane, L.W[g][x] - tram[g][x] - 0.02)]; /* where today's half of the road is narrower than a lane, it stays so */ if (pass(x, g)) return [S.lane, 0]; /* round the tram that stands at its last stop */ if (!shared(x, g)) return [S.lane]; if (heart(x)) return [0]; return divided(x) && !plat[g][x] ? [S.lane, 0] : [0]; };
  // cells of about 12 m, cut at stops
  const cuts = new Set([0, N - 1, ...(T?.tail ? [T.tail.b, Math.round(T.platforms[T.platforms.length - 1].a - 44)] : []), ...(T?.mode === 'two' ? [Math.round(T.cross[0].b + 14)] : [])]); for (let x = 12; x < N - 6; x += 12) cuts.add(x); const C = [...cuts].sort((a, b) => a - b), cells = []; for (let i = 1; i < C.length; i++) cells.push({ a: C[i - 1], b: C[i] });
  for (const c of cells) { c.room = [0, 1].map((g) => { let m = Infinity; for (let x = c.a; x <= c.b; x++) m = Math.min(m, out[g][x] - tram[g][x] - room[g][x]); return m; }); c.hard = [0, 1].map((g) => { let m = Infinity; for (let x = c.a; x <= c.b; x++) m = Math.min(m, Math.min(solid[g][x], out[g][x]) - tram[g][x] - room[g][x]); return m; }); c.mid = Math.round((c.a + c.b) / 2); c.plat = [0, 1].map((g) => { for (let x = c.a; x <= c.b; x++) if (plat[g][x] > 0.02) return true; return false; });
    const foot = st.foot ? S.foot : 0; c.fits = (g, cyc) => { for (const l of laneNeeds(c.mid, g)) for (const f of st.foot ? [foot, 1.2] : [0]) if (l + cyc + f <= c.room[g] + 1e-6 && l + cyc <= c.hard[g] + 1e-6 && !(f === 1.2 && cyc && !pass(c.mid, g)) && !(!l && cyc && pass(c.mid, g))) return { l, f }; for (const l of laneNeeds(c.mid, g)) if (!cyc && l <= Math.max(Math.min(c.room[g], c.hard[g]), 0) + 1e-6) return { l, f: 0 }; return null; };
    c.cost = [0, 4, 4, 14].map((k, m) => (!st.cycle ? (m === 3 ? 0 : Infinity) : m === 3 ? k : c.fits(0, m === 0 ? S.cycleOne + S.buffer : m === 1 ? S.cycleTwo + S.buffer : 0) && c.fits(1, m === 0 ? S.cycleOne + S.buffer : m === 2 ? S.cycleTwo + S.buffer : 0) ? k : Infinity)); }
  // Choose lanes on both sides, one two-way lane, or a slow street; changing side costs, so it does not flip about.
  { const J = 26, D = cells.map(() => []), B = cells.map(() => []); cells.forEach((c, i) => c.cost.forEach((k, m) => { let best = i ? Infinity : 0, from = m; if (i) D[i - 1].forEach((d, p) => { const v = d + (p === m ? 0 : (p === 1 && m === 2) || (p === 2 && m === 1) ? 4 * J : J); if (v < best) { best = v; from = p; } }); D[i][m] = best + k; B[i][m] = from; })); let m = D[D.length - 1].indexOf(Math.min(...D[D.length - 1])); for (let i = cells.length - 1; i >= 0; i--) { cells[i].cyc = st.cycle ? ['both', 'left', 'right', 'slow'][m] : 'none'; m = B[i][m]; } }
  const w = [0, 1].map(() => Object.fromEntries(EMPTY.map((k) => [k, new Float64Array(N)])));
  for (const c of cells) { c.w = [0, 1].map((g) => {
    const cy = c.cyc === 'both' ? S.cycleOne : (c.cyc === 'left' && !g) || (c.cyc === 'right' && g) ? S.cycleTwo : 0, bf = cy ? S.buffer : 0, f = c.fits(g, cy + bf) || { l: on(c.mid) ? 0 : clamp(c.room[g], 0, S.lane) /* a pinch between two walls: cars keep what there is */, f: st.foot ? Math.min(S.foot, Math.max(0, c.room[g] - (on(c.mid) ? 0 : S.lane))) : 0, bad: true }, o = { lane: f.l, cyc: cy, buf: bf, foot: f.f, bay: 0, rest: 0 }; let e = Math.max(0, c.room[g] - f.l - cy - bf - f.f), hard = c.hard[g] - f.l - cy - bf; const give = (k, to, solid) => { const d = clamp(to - o[k], 0, solid ? Math.min(e, Math.max(0, hard)) : e); o[k] += d; e -= d; if (solid) hard -= d; };
    if (f.bad) F.push({ kind: 'tight', a: c.a, b: c.b, side: g }); c.tight = c.tight || f.bad; if (f.l && f.l < 5) give('lane', S.laneGood, true); if (f.f) give('foot', S.footGood); if (cy) give('buf', S.planter, true); if (f.f) give('foot', S.footBest); if (st.foot && st.tram === 'none' /* no parking at the roadside in any plan with a tram: there is no space for it */ && !c.plat[g] && f.l && !pass(c.mid, g) && Math.min(e, hard) >= S.bay ) give('bay', S.bay, true); if (f.l && f.l < 5) give('lane', S.laneBest, true); if (f.f) give('foot', heart(c.mid) ? S.footHeart : S.footCap); o.rest = e; return o; });
    for (const g of [0, 1]) for (const k in c.w[g]) for (let x = c.a; x < c.b + (c.b === N - 1 ? 1 : 0); x++) w[g][k][x] = c.w[g][k]; }
  // Edges: ease every width from one cell to the next, then stack them outward.
  const stack = (wide) => [0, 1].map((g) => { const W = w[g]; if (!wide) for (const k of ['lane', 'bay', 'buf', 'cyc', 'foot', 'rest']) W[k] = blur(W[k], 9); const o = { tram: tram[g], plat: [], lane: [], bay: [], rest: [], buf: [], cyc: [], foot: [], X: out[g] };
    for (let x = 0; x < N; x++) { const lim = out[g][x], hard = Math.max(tram[g][x], Math.min(lim, solid[g][x])), free = Math.max(0, Math.min(out[g][x] - W.foot[x], hard) - tram[g][x] - S.platformMin - W.lane[x] - W.bay[x] - W.buf[x] - W.cyc[x]); let q = tram[g][x]; const p = plat[g][x] ? plat[g][x] * clamp(S.platformMin + Math.min(free, S.platform - S.platformMin), 1, S.platform) : 0, step = (k, d, m = lim) => { q = Math.min(Math.max(m, q), q + Math.max(0, d)); o[k].push(q); }; step('plat', p, hard); step('lane', Math.max(W.lane[x], wide ? wide[g][x] - q : 0), hard); step('bay', W.bay[x] * (1 - Math.min(1, plat[g][x] * 3)), hard); const tail = W.buf[x] + W.cyc[x] + W.foot[x]; step('rest', Math.max(0, Math.min(lim - q - tail, hard - q - W.buf[x] - W.cyc[x]))); step('buf', W.buf[x], Math.max(q, hard)); step('cyc', W.cyc[x], Math.max(q, hard)); q += (lim - q) * ss(0, 1.3, W.foot[x]); o.foot.push(q); } const e = narrow(o.rest, 0.4); o.rest = o.rest.map((v, x) => Math.max(o.bay[x], e[x])); return o; }), E = stack(stack().map((o) => softOut(bulge(o.lane, 0.12)))); // the kerb line swings out well ahead of a platform, 1 m in 8, so that a driver can follow it
  const P = { state: st, key, line: L, T, E, cells, notes: F, on, shared, pass, heart, divided, at: (x, g, k) => { const A = E[g][k], i = clamp(Math.floor(x), 0, N - 2), t = clamp(x - i, 0, 1); return A[i] + (A[i + 1] - A[i]) * t; } };
  P.cycAt = (x) => (cells.find((c) => x <= c.b) || cells[cells.length - 1]).cyc; plans.set(key, P); return P;
}

// ---- answers for people and for the traffic
const round = (v) => Math.round(v * 100) / 100;
function sideStrips(P, x, g) { const o = [], at = (k) => P.at(x, g, k), T = P.at(x, g, 'tram'); let a = T; if (P.on(x) && T > 0.5) o.push({ kind: P.shared(x, g) ? 'tram and cars' : 'tram', w: round(T) }); for (const [k, n] of [['plat', 'platform'], ['lane', 'cars'], ['bay', 'parking'], ['rest', 'road'], ['buf', 'kerb'], ['cyc', 'cycles'], ['foot', 'footpath']]) { const b = at(k); if (b - a > 0.08) o.push({ kind: n, w: round(b - a) }); a = b; } return o; }
/** Cross-section of one road for a choice: stretches [{from, to, cycle, left: [{kind, w}], right: [...]}], from the middle outward, in the road's own metres. */
export function fit(roadOrId, state) {
  const id = roadOrId.id || roadOrId, { main, court } = lines(), which = main.map.some((m) => m.R.id === id) ? 'main' : court.map.some((m) => m.R.id === id) ? 'court' : null; if (!which) return { road: id, planned: false, stretches: [], why: 'This road is not on the planned line.' };
  const P = layout(state, which), L = P.line, out = []; for (const c of P.cells) { const o = L.onRoad(c.mid); if (o.id !== id) continue; const l = sideStrips(P, c.mid, 0), r = sideStrips(P, c.mid, 1), s = [L.onRoad(c.a + 0.01), L.onRoad(c.b - 0.01)].map((q) => (q.id === id ? q.s : q.id && Math.abs(q.s) < 1 ? 0 : o.s)), t = { from: round(Math.min(...s)), to: round(Math.max(...s)), cycle: c.cyc, left: o.d > 0 ? l : r, right: o.d > 0 ? r : l }, z = out[out.length - 1]; const sig = (q) => JSON.stringify([q.cycle, q.left.map((k) => [k.kind, Math.round(k.w * 2)]), q.right.map((k) => [k.kind, Math.round(k.w * 2)])]); if (z && sig(z) === sig(t)) { z.from = Math.min(z.from, t.from); z.to = Math.max(z.to, t.to); } else out.push(t); }
  out.sort((a, b) => a.from - b.from); return { road: id, planned: true, stretches: out };
}
/** Steepest climb of a road over any `run` metres, in percent, from the ground model. */
export function steepest(R, run = 20) { let m = 0, at = 0; for (let s = 0; s + run <= R.length; s += 2) { const a = R.at(s), b = R.at(s + run), g = Math.abs(groundHeight(b[0], b[1]) - groundHeight(a[0], a[1])) / run * 100; if (g > m) { m = g; at = s; } } return { percent: round(m), at }; }
const span = (P, test) => { const o = []; for (let x = 0; x < P.line.n; x++) if (test(x)) { const l = o[o.length - 1]; if (l && x - l.b <= 8) l.b = x; else o.push({ a: x, b: x }); } return o.filter((s) => s.b - s.a > 5).map((s) => { const m = P.line.onRoad((s.a + s.b) / 2); return { ...s, road: m.id, name: m.R.name, metres: Math.round(s.b - s.a) }; }); };
/** Where the choice did not fit and what was done instead: [{kind, road, name, metres, text}]. */
/** Posts and lamps standing today where a tram would pass: they have to move. [{e, n, kind, x, gap}] gap = free space to the tram's side in metres. */
export function inTheWay(state) { const { tram, cycle } = norm(state), T = tracks(tram, cycle), main = lineOf(tram); if (!T) return []; let P0 = null; return POSTS.flatMap(([e, n, r, kind]) => { const o = main.road.near(e, n), x = o.s; if (o.d > 9 || x < T.x0 || x > T.x1) return []; const gap = Math.min(...[T.qd(x), T.qu(x), T.pathDown(x), T.pathUp(x)].map((q) => Math.abs(q - o.r))) - SIZE.tramW / 2 - Math.min(r, 0.12); const g = o.r > 0 ? 1 : 0, P = P0 ||= layout(state), inLane = kind !== 'tree' && (T.mode === 'long' || x > main.ksr) && o.d + r > P.at(x, g, 'plat') + 0.1 && o.d - r < P.at(x, g, 'lane') - 0.1; /* a pole near the divider, where the one lane for deliveries now runs */ return gap < 0.2 || inLane ? [{ e, n, kind, x: round(x), gap: round(gap) }] : []; }); }
export function findings(state) {
  const st = norm(state), F = [], say = (kind, s, text) => F.push({ kind, road: s.road, name: s.name, a: s.a, b: s.b, metres: s.metres, text });
  const { all, court } = lines(), g = ['court-1', 'court-2', 'court-3', 'court-4'].map((id) => steepest(byId(all, id))), top = Math.max(...g.map((v) => v.percent)), narrow = Math.min(...court.W[0].map((v, i) => v + court.W[1][i]));
  if (st.tram !== 'none') { F.push({ kind: 'heart', road: 'ksr-2', name: 'KS Rao Road', metres: Math.round(lines().main.stops[4].x - lines().main.centre), text: `Cars follow the tram's line to City Centre: no lane of their own.${st.cycle || st.tram === 'one' ? ' One line there, and a signal lets a tram coming back go first.' : ''}` }); F.push({ kind: 'route', road: 'court-4', name: 'Court Road', metres: Math.round(court.L), text: `The tram goes round, not up Court Road. Court Road climbs up to ${top.toFixed(0)}% and is only ${narrow.toFixed(1)} m wide at its narrowest. A normal low-floor tram is happy to about 6 to 8%.` }); }
  for (const which of ['main', 'court']) { if (which === 'court' && !st.cycle && !st.foot) continue; const P = layout(st, which), k = (x, g2, n) => P.at(x, g2, n), pos = ['left', 'right'];
    if (st.cycle) for (const s of span(P, (x) => P.cycAt(x) === 'slow')) say('cycle', s, `No room for a cycle lane for ${s.metres} m. Marked as a slow street, 20 km/h.`); if (st.cycle) for (const s of span(P, (x) => ['left', 'right'].includes(P.cycAt(x)))) say('cycle', s, `Room for one two-way cycle lane, not two, for ${s.metres} m.`);
    if (st.foot) for (const h of [0, 1]) { const f = (x) => k(x, h, 'foot') - k(x, h, 'cyc'), side = (s) => (P.line.onRoad((s.a + s.b) / 2).d > 0 ? pos[h] : pos[1 - h]); for (const s of span(P, (x) => f(x) < 1 && !P.line.inJunction(x, h, 1))) say('foot', s, `No room for a footpath on the ${side(s)} for ${s.metres} m.`); for (const s of span(P, (x) => f(x) >= 1 && f(x) < 1.75 && !P.line.inJunction(x, h, 1))) say('foot', s, `Footpath on the ${side(s)} is narrower than the 1.8 m guidance for ${s.metres} m.`); }
    for (const c of P.notes) { const m = P.line.onRoad((c.a + c.b) / 2), l = F[F.length - 1]; if (l?.kind === 'tight' && l.road === m.id && l.b >= c.a - 1) { l.b = c.b; l.metres = Math.round(l.b - l.a); l.text = `Too narrow for ${l.metres} m: cars would have to share the tram lane.`; } else say('tight', { a: c.a, b: c.b, road: m.id, name: m.R.name, metres: Math.round(c.b - c.a) }, `Too narrow for ${Math.round(c.b - c.a)} m: cars would have to share the tram lane.`); }
    if (which === 'main' && (st.cycle || st.foot || st.tram !== 'none')) for (const s of span(P, (x) => P.divided(x) && [0, 1].some((h) => k(x, h, 'lane') - k(x, h, 'plat') < 5) && !P.heart(x))) say('cars', s, `One car lane each way for ${s.metres} m, where two squeeze in today.`); }
  const { main } = lines(), P = layout(st), hit = HEDGES.filter((w) => w.pts.some(([e, n], i) => { const b = w.pts[i + 1] || w.pts[i]; for (let k = 0; k < 8; k++) { const o = main.road.near(e + (b[0] - e) * k / 8, n + (b[1] - n) * k / 8); if (o.over < 0.5 && o.d < P.at(o.s, o.r > 0 ? 1 : 0, 'foot') + 0.2) return true; } return false; })); if (hit.length) F.push({ kind: 'wall', road: 'ksr-2', name: 'KS Rao Road', metres: 0, text: `${hit.length} low garden walls would have to move back.` });
  { const m = inTheWay(st); if (m.length) F.push({ kind: 'post', road: 'ksr-2', name: 'KS Rao Road', metres: 0, text: `${m.length} posts stand too close to the rails or in the car lane and would have to move.` }); }
  // Say the same thing once per road, with the total length.
  const M = new Map(); for (const f of F) { const k = [f.kind, f.name, f.text.replace(/ for \d+ m/, '')].join(), m = M.get(k); if (m) { m.metres += f.metres; m.places.push([f.a, f.b]); } else M.set(k, { ...f, places: f.a === undefined ? [] : [[f.a, f.b]] }); }
  return [...M.values()].map(({ a, b, ...f }) => ({ ...f, text: f.text.replace(/ for \d+ m/, ` for ${f.metres} m${f.places.length > 1 ? ` in ${f.places.length} places` : ''}`) }));
}
/** Lane centres for the traffic every 6 m: [{s, lanes: [{dir, r, w, tram}]}] in the road's own metres; dir +1 = the way s grows. */
export function laneShift(id, state) {
  const { main, court } = lines(), which = main.map.some((m) => m.R.id === id) ? 'main' : court.map.some((m) => m.R.id === id) ? 'court' : null; if (!which) return null; const P = layout(state, which), L = P.line, out = [], m = L.map.find((q) => q.R.id === id);
  for (let x = Math.ceil(m.x0); x < m.x1; x += 6) { const o = L.onRoad(x), lanes = [], add = (dir, q, w, tram) => lanes.push({ dir: dir * o.d, r: round(q * o.d), w: round(w), tram }), t = [0, 1].map((g) => P.at(x, g, 'tram')), a = [0, 1].map((g) => P.at(x, g, 'plat')), b = [0, 1].map((g) => P.at(x, g, 'lane'));
    for (const g of [0, 1]) { const s = g ? 1 : -1, dir = g ? -1 : 1, w = b[g] - a[g]; if (P.shared(x, g)) add(dir, s * SIZE.track, t[g] - (P.divided(x) ? SIZE.median : 0), true); if (w > 5) { add(dir, s * (a[g] + w * 0.25), w / 2, false); add(dir, s * (a[g] + w * 0.75), w / 2, false); } else if (w > 2.6) add(dir, s * (a[g] + w / 2), w, false); else if (P.on(x) && !P.shared(x, g)) add(dir, s * SIZE.track, t[g], true); }
    out.push({ s: round(o.s), lanes }); }
  out.sort((p, q) => p.s - q.s); return out;
}
