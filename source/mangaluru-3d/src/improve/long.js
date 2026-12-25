// The long line, an imagined street: two tram tracks from the State Bank bus stand to the KSRTC bus stand near Lalbagh. Pure numbers, no drawing.
// Nothing here exists or is planned by anybody. It is laid between today's kerbs as src/places has them, so every width, bend and slope can be checked: scripts/check-tram.mjs, docs/TRAM-LINE.md.
// x = metres along the line from State Bank, q = metres to the RIGHT of it. "down" = toward KSRTC on q < 0 (traffic keeps left), "up" = back to State Bank on q > 0.
// The rule: the tram takes the room in the middle, divider included; cars get what is left on both sides. Where less than a lane is left, they follow the tram's line.
// Why not round by Maidan Road: Telecom House Road is reached there by a bend of 7 to 10 m, and a tram needs 25 m. Bunder Road has 15 m and leads past the bus stand.
import { Road, roads as ROADS, around } from '../route/roads.js';
import { groundHeight } from '../terrain.js';
import { BUILDINGS } from '../places/index.js';
import { Line, ROUND, inPoly } from './section.js';
import { SIZE, swing } from './sizes.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), HALF = SIZE.track + SIZE.tramW / 2 + SIZE.envelope + 0.05, LP = 36, NEED = 2.95; // HALF: from the middle of the two tracks to where cars may begin. NEED: the narrowest lane cars get for themselves
export const RADIUS = 28.5; // the line's own middle never bends tighter, so that the inner track keeps 25 m
/** The clock tower: its island stays, one track on each side. at = middle of its ring; side = metres from the middle of the line to each track there. */
const TOWER = { at: [-522.4, -1151.9], side: 10.6, flat: 8, len: [44, 60] }; // len: metres before and behind it where the tracks begin to part; behind it the island runs out in a long tip

/** A bend laid as one true arc: radius of the line's middle, and how far the line swings out to its right before and after it, so that the inner track clears the corner. */
const bend = (r, before = 0, after = 0) => ({ r, before, after });
/** Road pieces from State Bank to KSRTC: [road, from, to]; [e, n] = a point between two roads. hug = the tracks lie along the right kerb (Bunder Road is one-way, so all cars pass on the left). */
const pieces = () => { const R = (id) => ROADS.find((r) => r.id === id), all = (id, back) => { const r = R(id); return back ? [r, r.length, 0] : [r, 0, r.length]; };
  return [[R('sb-bunder'), 262, 0, 'hug'], [R('ct-bunder'), R('ct-bunder').length, 44, 'hug'], TOWER.at, [-515.8, -1141.8], [-507.6, -1129.4], [R('ct-bal3'), R('ct-bal3').length - 2, 0], all('ct-bal2', 1), all('ct-bal', 1), all('ct-bal0', 1), all('hampan-mallya', 1), [R('hampan-mid'), 67, 30], bend(30.5, 2.2, 1.2), [R('hampan-ksr2'), 44, 0], all('hampan-ksr', 1), all('ksr-3', 1), all('ksr-2', 1), all('ksr-1', 1), all('orn-4', 1), all('orn-3', 1), ...[...ROUND.pts].reverse().slice(1, -1), all('orn-1', 1), [R('pvs-ksr'), 69, 20], bend(30.5, 1.4, 4), [R('pvs-mg'), 14, R('pvs-mg').length], ...[2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => all('pvs-mg-' + i)), [R('pvs-mg-12'), 0, 44], bend(30.5, -3.8, -2.8), [R('pvs-fern'), 16, 236]]; };
/** Kerbs beside the middle of a road as they are drawn: [left, right] at s. */
const kerbs = (R, s) => R.widthAt(clamp(s, 0, R.length));

/** Middle of the two tracks as points every 2 m, bends eased until a tram can take them. */
function align(list) {
  const P = [], map = [], arcs = []; list.forEach((p, k) => { if (p.r) return arcs.push({ ...p, i: P.length }); if (typeof p[0] === 'number') return P.push({ e: p[0], n: p[1] }); const [R, a, b, how] = p, d = Math.sign(b - a), L = Math.abs(b - a), n = Math.max(1, Math.round(L / 2)), into = list[k + 1]?.r ? list[k + 1].before : 0, from = list[k - 1]?.r ? list[k - 1].after : 0;
    for (let i = 0; i <= n; i++) { const s = a + (b - a) * i / n, [l, r] = kerbs(R, s), right = d > 0 ? r : l, left = d > 0 ? l : r, stand = how && R.id === 'sb-bunder' ? swing(176, 212, s) : 0, u = L * i / n, w = Math.min(36, L), q = (how ? right - HALF - 0.15 - 2.6 * stand : (right - left) / 2) + into * swing(L - w, L, u) + from * (1 - swing(0, w, u)), o = R.at(s, d * q); P.push({ e: o[0], n: o[1] }); } map.push({ R, a, b, d }); });
  // True arcs: where the two straight ends would meet, rounded with the wanted radius; the points in between make way.
  for (const A of arcs.reverse()) { const i = A.i - 1, j = A.i, dir = (a, b) => { const l = Math.hypot(b.e - a.e, b.n - a.n); return [(b.e - a.e) / l, (b.n - a.n) / l]; }, u = dir(P[i - 4], P[i]), v = dir(P[j], P[j + 4]), D = u[0] * v[1] - u[1] * v[0], t = ((P[j].e - P[i].e) * v[1] - (P[j].n - P[i].n) * v[0]) / D, V = [P[i].e + u[0] * t, P[i].n + u[1] * t], turn = Math.atan2(D, u[0] * v[0] + u[1] * v[1]), T = A.r * Math.tan(Math.abs(turn) / 2), g = Math.sign(turn), s0 = [V[0] - u[0] * T, V[1] - u[1] * T], c = [s0[0] - u[1] * A.r * g, s0[1] + u[0] * A.r * g], n = Math.ceil(Math.abs(turn) * A.r / 2), arc = [];
    for (let k = 0; k <= n; k++) { const f = turn * k / n, x = s0[0] - c[0], y = s0[1] - c[1]; arc.push({ e: c[0] + x * Math.cos(f) - y * Math.sin(f), n: c[1] + x * Math.sin(f) + y * Math.cos(f), arc: true }); } let a = i, b = j; while (a > 0 && (P[a].e - s0[0]) * u[0] + (P[a].n - s0[1]) * u[1] > -1) a--; const s1 = arc[n]; while (b < P.length - 1 && (P[b].e - s1.e) * v[0] + (P[b].n - s1.n) * v[1] < 1) b++; P.splice(a + 1, b - a - 1, ...arc); }
  const even = () => { const o = [P[0]]; let acc = 0; for (let i = 1; i < P.length; i++) { const A = P[i - 1], B = P[i], l = Math.hypot(B.e - A.e, B.n - A.n); let t = 2 - acc; while (t <= l) { o.push({ e: A.e + (B.e - A.e) * t / l, n: A.n + (B.n - A.n) * t / l, arc: A.arc && B.arc }); t += 2; } acc = (acc + l) % 2; } return o; };
  const Q = even(), curve = (i) => { const a = Q[i - 3], b = Q[i], c = Q[i + 3], h = Math.atan2(c.e - b.e, c.n - b.n) - Math.atan2(b.e - a.e, b.n - a.n); return Math.abs(Math.atan2(Math.sin(h), Math.cos(h))) / 6; };
  const ease = (hot, n) => { for (let k = 0; k < n; k++) { const old = Q.map((p) => [p.e, p.n]); for (let i = 1; i < Q.length - 1; i++) if (hot[i]) { Q[i].e = old[i][0] + ((old[i - 1][0] + old[i + 1][0]) / 2 - old[i][0]) * 0.8 * hot[i]; Q[i].n = old[i][1] + ((old[i - 1][1] + old[i + 1][1]) / 2 - old[i][1]) * 0.8 * hot[i]; } } };
  ease(Q.map((_, i) => (Q.slice(Math.max(0, i - 4), i + 5).some((q) => q.arc) ? 0.12 : 1)), 60); // the small steps where two roads meet
  for (let k = 0; k < 400; k++) { const hot = new Float64Array(Q.length); let any = false; for (let i = 3; i < Q.length - 3; i++) if (curve(i) > 1 / RADIUS) { any = true; for (let j = -14; j <= 14; j++) if (Q[i + j]) hot[i + j] = Math.max(hot[i + j], 1 - Math.abs(j) / 15); } if (!any) break; ease(hot, 6); }
  return { pts: Q.filter((_, i) => i % 2 === 0 || i === Q.length - 1).map((p) => [p.e, p.n, groundHeight(p.e, p.n)]), map };
}

export const STOPS = [ // near: a place the middle of the platform lies beside
  { id: 'statebank', en: 'State Bank', kn: 'ಸ್ಟೇಟ್ ಬ್ಯಾಂಕ್', near: [-841, -1306], end: true }, { id: 'clock', en: 'Clock Tower', kn: 'ಗಡಿಯಾರ ಗೋಪುರ', near: [-449, -1034] }, { id: 'hampan', en: 'Hampankatta', kn: 'ಹಂಪನಕಟ್ಟೆ', near: [-332, -760] }, { id: 'centre', en: 'City Centre', kn: 'ಸಿಟಿ ಸೆಂಟರ್', near: [-316, -452] },
  { id: 'nava', en: 'Navabharath Circle', kn: 'ನವಭಾರತ ವೃತ್ತ', near: [-436, -240] }, { id: 'pvs', en: 'PVS Circle', kn: 'ಪಿ.ವಿ.ಎಸ್. ವೃತ್ತ', near: [-333.7, 86.5] }, { id: 'mg', en: 'MG Road', kn: 'ಎಂ.ಜಿ. ರಸ್ತೆ', near: [-512, 526] }, { id: 'corp', en: 'City Corporation', kn: 'ಮಹಾನಗರ ಪಾಲಿಕೆ', near: [-645, 950] }, { id: 'ksrtc', en: 'KSRTC Bus Stand', kn: 'ಕೆ.ಎಸ್.ಆರ್.ಟಿ.ಸಿ.', near: [-452, 1106], end: true } ];

let line = null;
/** Metres from the middle of the line to each track. */
const gapAt = (d) => SIZE.track + (TOWER.side - SIZE.track) * (1 - swing(TOWER.flat, TOWER.len[d < 0 ? 0 : 1], Math.abs(d)));
export function longLine() {
  if (line) return line; const { pts, map } = align(pieces()), L = Object.create(Line.prototype); L.id = 'long'; L.road = new Road({ id: 'long', pts, left: 8, right: 8 }); L.L = L.road.length; L.n = Math.floor(L.L) + 1; L.medians = []; L.map = [];
  for (const m of map) { const a = L.road.near(...m.R.at(m.a).slice(0, 2)), b = L.road.near(...m.R.at(m.b).slice(0, 2)); L.map.push({ ...m, x0: a.s, x1: b.s }); } for (let i = 1; i < L.map.length; i++) { const v = (L.map[i - 1].x1 + L.map[i].x0) / 2; L.map[i - 1].x1 = L.map[i].x0 = v; } L.map[0].x0 = 0; L.map[L.map.length - 1].x1 = L.L;
  L.tower = L.road.near(...TOWER.at).s; L.gap = (x) => gapAt(x - L.tower); L.stops = STOPS.map((s) => ({ ...s, x: Math.round(L.road.near(...s.near).s) }));
  // Kerb to kerb as it is today, measured from the line: outward until no road is under it any more. A wide open mouth counts as 12 m.
  const house = (p) => BUILDINGS.some((b) => b.p && Math.abs(b.p[0][0] - p[0]) < 70 && Math.abs(b.p[0][1] - p[1]) < 70 && inPoly(b.p, p[0], p[1]));
  L.W = [-1, 1].map((g) => Array.from({ length: L.n }, (_, x) => { const half = L.gap(x) + HALF - SIZE.track; let q = 0.5, last = 0; for (; q < 18; q += 0.25) { const p = L.at(x, g * q); if (q > 5 && house(p)) return Math.max(HALF, q - 0.5); if (around(p[0], p[1]).some((o) => o.over < 0.3 && o.d <= kerbs(o.R, o.s)[o.r > 0 ? 1 : 0] + 0.02)) last = q; else if (q > half + 1.5) break; } return Math.min(L.gap(x) > 1.9 ? 18 : 12, last); }));
  L.junctions(ROADS.filter((r) => r.id !== 'orn-2')); L.oneWay = (x) => x < L.tower - 30; return (line = L);
}

/** Pieces of today's divider that a car can drive through: the tracks are paved there instead of grass. */
const openings = (L) => L.map.flatMap((m) => (m.R.median?.gaps || []).map((g) => g.map((s) => L.fromRoad(m.R.id, clamp(s, Math.min(m.a, m.b), Math.max(m.a, m.b)))).sort((p, q) => p - q))).filter(([a, b]) => b - a > 1);

let plan = null;
/** Where the rails lie: the same form as tracks() in section.js gives. Both ends have one platform, on the "up" track, beside the bus stands; trams change over to it. */
export function longTracks() {
  if (plan) return plan; const L = longLine(), S = L.stops, last = S[S.length - 1], half = LP / 2, x0 = S[0].x - half - 3, x1 = last.x + half + 3, T = SIZE.track, qd = (x) => -L.gap(x), qu = (x) => L.gap(x), cross = [{ a: S[0].x + half + 5, b: S[0].x + half + 37, end: 0 }, { a: last.x - half - 37, b: last.x - half - 5, end: 1 }];
  const pathDown = (x) => qd(x) + (qu(x) - qd(x)) * Math.max(1 - swing(cross[0].a, cross[0].b, x), swing(cross[1].a, cross[1].b, x)), m = SIZE.tramW / 2 + SIZE.gap, platforms = [];
  for (const s of S) for (const side of s.end ? [1] : [0, 1]) { const x = s.x + (side ? s.up || 0 : s.down || 0); platforms.push({ stop: s, x, a: x - half, b: x + half, side, dir: s.end ? 0 : side ? -1 : 1, ...(side ? { q0: qu(x) + m } : { q1: qd(x) - m }) }); }
  const open = openings(L), own = (x) => x > x0 + 3 && x < x1 - 3 && L.gap(x) < T + 0.02 && !open.some(([a, b]) => x > a - 3 && x < b + 3);
  return (plan = { mode: 'long', line: L, lp: LP, x0, x1, gates: [], qd, qu, pathDown, pathUp: qu, cross, loops: [], platforms, modules: 5, own, tail: null, single: null, count: 8, grass: true, inner: (x) => Math.max(0, L.gap(x) - SIZE.tramW / 2 - SIZE.envelope) });
}

const slope = (A, k) => { const o = Float64Array.from(A); for (let i = 1; i < o.length; i++) o[i] = Math.min(o[i], o[i - 1] + k); for (let i = o.length - 2; i >= 0; i--) o[i] = Math.min(o[i], o[i + 1] + k); return o; };
let laid = null;
/** Edges of every strip once a metre, as layout() in section.js gives them. Outward from the middle: tracks, platform, lane for cars. */
export function longLayout() {
  if (laid) return laid; const T = longTracks(), L = T.line, N = L.n, on = (x) => x >= T.x0 - 3 && x <= T.x1 + 3, kerb = L.W.map((A) => slope(A.map((v) => v - 0.1), 0.35)), notes = [], tram = [0, 1].map(() => Array.from({ length: N }, (_, x) => (on(x) ? L.gap(x) + HALF - SIZE.track : 0)));
  const ramp = (p, x) => Math.min(clamp((x - p.a + 5) / 4.4, 0, 1), clamp((p.b + 5 - x) / 4.4, 0, 1)), E = [0, 1].map((g) => { const o = { tram: tram[g], plat: [], lane: [] }; for (let x = 0; x < N; x++) { const lim = Math.max(kerb[g][x], tram[g][x]); let w = 0; for (const p of T.platforms) if (p.side === g && x > p.a - 5 && x < p.b + 5) w = Math.max(w, (p.w ??= platform(p)) * ramp(p, x)); o.plat.push(tram[g][x] + w); o.lane.push(Math.max(lim, tram[g][x] + w)); } for (const k of ['bay', 'rest', 'buf', 'cyc', 'foot']) o[k] = o.lane; o.X = o.lane; return o; });
  /** As wide as the road allows beside a lane for cars; else 2.4 m, and the cars wait behind the tram. Never over today's kerb. */
  function platform(p) { let r = 99; for (let x = Math.ceil(p.a); x <= p.b; x++) r = Math.min(r, kerb[p.side][x] - tram[p.side][x]); return r - NEED >= SIZE.platformMin ? Math.min(3, r - NEED) : Math.min(2.4, r); }
  // Is there a lane left for cars? Short changes of mind are smoothed away: a lane counts only where it goes on for 30 m.
  const lane = [0, 1].map((g) => { const A = Array.from({ length: N }, (_, x) => (!on(x) || E[g].lane[x] - E[g].plat[x] >= NEED ? 1 : 0)); for (const p of T.platforms) if (p.side === g) { let few = 0; for (let x = Math.ceil(p.a); x <= p.b; x++) if (!A[x]) few++; if (few > 2) for (let x = Math.floor(p.a - 6); x <= p.b + 6; x++) if (A[x] !== undefined) A[x] = 0; } /* nobody can change over beside a platform */ for (let a = 0; a < N; ) { let b = a; while (b < N && A[b] === A[a]) b++; if (A[a] && b - a < 30 && a > 0 && b < N) for (let k = a; k < b; k++) A[k] = 0; a = b; } return A; }), shared = (x, g) => on(x) && !lane[g][clamp(Math.round(x), 0, N - 1)];
  const at = (x, g, k) => { const A = E[g][k], i = clamp(Math.floor(x), 0, N - 2), t = clamp(x - i, 0, 1); return A[i] + (A[i + 1] - A[i]) * t; }, green = T.own; T.own = (x) => { if (!green(x)) return false; for (let k = -46; k <= 46; k += 2) if (shared(clamp(x + k, 0, N - 1), 0) || shared(clamp(x + k, 0, N - 1), 1)) return false; return true; }; // grass only where no car is on its way onto the rails or off them (lanes.js)
  return (laid = { state: { tram: 'long', cycle: false, foot: false }, key: 'long', ease: [0.16, 0.3], line: L, T, E, cells: [], notes, on, shared, pass: () => false, heart: () => false, divided: () => false, at, cycAt: () => 'none', /** The island of the clock tower between the tracks stays as it is. */ keeps: (x, q) => Math.abs(q) < T.inner(x) - 0.1 && T.inner(x) > 0.6, all: true });
}
/** The plan in words and numbers, for people: scripts/check-tram.mjs writes docs/TRAM-LINE.md from it. */
export function longFacts() { const P = longLayout(), L = P.line, T = P.T, n = [0, 1].map((g) => { let own = 0, all = 0; for (let x = Math.ceil(T.x0); x < T.x1; x++) { all++; if (!P.shared(x, g)) own++; } return own / all; }); return { length: T.x1 - T.x0, stops: L.stops.map((s) => ({ id: s.id, en: s.en, x: s.x, platforms: T.platforms.filter((p) => p.stop === s).map((p) => p.w) })), own: n }; }
