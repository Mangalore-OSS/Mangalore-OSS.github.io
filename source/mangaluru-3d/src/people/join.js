// People on the open route: who walks where, who waits, talks, sits and shops, and where they cross the road.
// Lines to walk on are worked out from the road numbers, the walls and the parked vehicles, so they stay right when those change. Places where people
// gather come from the photos: rickshaw stands, bus shelters, shops, City Centre.
//
//   joinPeople(scene, {height, fleet, night, detail, grid, player}) -> {update(dt, camera), setOn(on), setAmount(0..1), bodies(e, n, r), crossings, stats}
//     grid = play3.grid saves working out the walls twice; player() -> {e, n} while the player is on foot, else null
import { OPEN } from '../route/fence.js';
import { road } from '../route/roads.js';
import { BUILDINGS } from '../places/index.js';
import { Obstacles } from '../game/play.js';
import { crowdSteps } from './crowd.js';
import { Crossing, reach } from './cross.js';
import { stream, clamp } from './mesh.js';

// [e, n, how far it reaches, how much busier than an ordinary stretch]
const BUSY = [[312, 86, 34, 6], [204, 50, 24, 2.4], [262, 62, 26, 2], [126, 2, 34, 1.4], [10, 4, 30, 1.2], [-346, -262, 30, 3], [-408, -248, 40, 1.6], [-318, -345, 40, 2.2], [-314, -400, 36, 2.4], [-318, -478, 44, 7], [-345, -590, 34, 2]];
const inPoly = (p, e, n) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > n) !== (p[j][1] > n) && e < (p[j][0] - p[i][0]) * (n - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };

/** Where a pair of feet can stand. Everything that never moves is worked out once per 20 cm. */
function ground(height, fleet, grid) {
  const near = new Map(), key = (i, j) => i * 8192 + j, add = (e, n, r, o) => { for (let i = Math.floor((e - r) / 4); i <= Math.floor((e + r) / 4); i++) for (let j = Math.floor((n - r) / 4); j <= Math.floor((n + r) / 4); j++) { const k = key(i, j); (near.get(k) || near.set(k, []).get(k)).push(o); } }, seen = new Map();
  for (const P of Object.values(fleet.T.paths)) { P.p.forEach(([e, n], i) => { if (i % 2) return; const h = P.heading(i * 0.5), k = reach(P, i * 0.5, 0.4); add(e, n, Math.max(k.l, k.r) + 0.5, { e, n, lane: true, c: Math.sin(h), s: Math.cos(h), l: k.l, r: k.r }); }); } for (const b of fleet.T.still) add(b.e, b.n, Math.hypot(b.l, b.w) + 0.4, b);
  const homes = BUILDINGS.map((b) => ({ p: b.p, b: [Math.min(...b.p.map((v) => v[0])), Math.max(...b.p.map((v) => v[0])), Math.min(...b.p.map((v) => v[1])), Math.max(...b.p.map((v) => v[1]))] }));
  /** 0 free, 1 on a lane, 2 solid */
  const look = (e, n) => { const k = Math.round(e * 5) * 65536 + Math.round(n * 5); let v = seen.get(k); if (v !== undefined) return v; v = 0; for (const [a, b] of [[0, 0], [0.26, 0], [-0.26, 0], [0, 0.26], [0, -0.26]]) if (grid.at(e + a, n + b)) { v = 2; break; }
    if (!v) for (const h of homes) if (e > h.b[0] && e < h.b[1] && n > h.b[2] && n < h.b[3] && inPoly(h.p, e, n)) { v = 2; break; }
    if (!v) for (const o of near.get(key(Math.floor(e / 4), Math.floor(n / 4))) || []) { if (o.lane) { if (!v) { const x = e - o.e, y = n - o.n, a = x * o.s - y * o.c; if (Math.abs(x * o.c + y * o.s) < 0.9 && a > -o.l && a < o.r) v = 1; } } else { const x = e - o.e, y = n - o.n; if (Math.abs(x * o.c + y * o.s) < o.l + 0.3 && Math.abs(x * o.s - y * o.c) < o.w + 0.3) { v = 2; break; } } } if (!v) { const h = height(e, n); for (const [a, b] of [[0.27, 0], [-0.27, 0], [0, 0.27], [0, -0.27]]) if (Math.abs(height(e + a, n + b) - h) > 0.45) { v = 2; break; } } /* at the foot or on the edge of a wall */ seen.set(k, v); return v; };
  const line = (a, b, ok = (v) => v === 0) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.ceil(L / 0.25)); let h = height(a[0], a[1]); for (let i = 0; i <= m; i++) { const e = a[0] + (b[0] - a[0]) * i / m, n = a[1] + (b[1] - a[1]) * i / m; if (!ok(look(e, n))) return false; const g = height(e, n); if (Math.abs(g - h) > 0.3) return false; h = g; } return true; };
  /** One short step between two free places. */
  const step = (a, b) => look((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) === 0 && Math.abs(height(a[0], a[1]) - height(b[0], b[1])) < 0.35;
  /** No bank or wall foot between two places: nowhere more than 0.22 m up or down within a quarter of a metre. A kerb is less. */
  const even = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.25); let h = height(a[0], a[1]); for (let i = 1; i <= n; i++) { const t = i / n, q = height(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); if (Math.abs(q - h) > 0.22) return false; h = q; } return true; };
  return { look, line, step, height, even };
}

/** The ground under a pair of feet, remembered per 10 cm. Never per half metre (grid.height): beside a wall that one number can be the top of the wall, and whoever passes below is set on it. */
export function footing(height) {
  const M = new Map(), at = (e, n) => { const x = Math.round(e * 10), y = Math.round(n * 10), k = x * 100003 + y; let h = M.get(k); if (h === undefined) { if (M.size > 250000) M.clear(); const a = x / 10, b = y / 10; h = height(a, b); if ([[0.05, 0], [-0.05, 0], [0, 0.05], [0, -0.05]].some(([p, q]) => Math.abs(height(a + p, b + q) - h) > 0.2)) h = null; M.set(k, h); } return h === null ? height(e, n) : h; }; // beside a step nothing is remembered: asked again every time
  at.forget = () => M.clear(); return at;
}

/** The best line along one side of a road, in pieces where something blocks the way. o = metres out from the edge of the road. */
function* sideLines(R, a, b, side, G) {
  const f = side > 0 ? R.foot.r : R.foot.l, edge = side > 0 ? R.right : R.left, offs = []; for (let o = -1.6; o <= 3.4; o += 0.2) offs.push(o); const pt = (s, o) => R.at(s, side * (edge + o)), has = (s) => f && s >= (f.from || 0) && s <= (f.to ?? 1e9) && !(f.gaps || []).some(([p, q]) => s > p && s < q);
  const out = []; let prev = null, rows = []; const finish = () => { if (rows.length > 9) { const p = []; let j = rows[rows.length - 1].cost.reduce((m, v, i, A) => (v < A[m] ? i : m), 0); for (let i = rows.length - 1; i >= 0; i--) { p.push([rows[i].s, offs[j]]); j = rows[i].from[j]; } p.reverse(); const q = p.map(([s, o], i) => [s, (p[Math.max(0, i - 1)][1] + 2 * o + p[Math.min(p.length - 1, i + 1)][1]) / 4]), keep = []; q.forEach(([s, o], i) => { let e = pt(s, o); { const w = pt(s, p[i][1]); if (G.look(e[0], e[1]) || Math.abs(G.height(e[0], e[1]) - G.height(w[0], w[1])) > 0.15) e = w; } if (i % 2 === 0 || i === q.length - 1) keep.push([e[0], e[1], s]); }); out.push({ R, side, pts: keep, foot: !!has(p[p.length >> 1][0]) }); } rows = []; prev = null; };
  for (let s = a + 1; s <= b - 1; s += 1) { if (Math.round(s - a) % 12 === 0) yield null; const ideal = has(s) ? f.w * 0.5 : 0.7, cost = offs.map(() => 1e9), from = offs.map(() => 0); let any = false;
    offs.forEach((o, j) => { const p = pt(s, o); if (G.look(p[0], p[1])) return; const h1 = G.height(p[0], p[1]), own = Math.abs(o - ideal) * (o < 0 ? 1.6 : 0.7); if (!prev) { cost[j] = own; any = true; return; } for (let k = Math.max(0, j - 3); k <= Math.min(offs.length - 1, j + 3); k++) { if (prev.cost[k] > 1e8) continue; const q = pt(prev.s, offs[k]), c = prev.cost[k] + own + Math.abs(k - j) * 0.5 + 25 * Math.max(0, Math.abs(h1 - G.height(q[0], q[1])) - 0.18); /* nobody climbs a bank where there is a way round it */ if (c < cost[j] && G.step(q, p)) { cost[j] = c; from[j] = k; any = true; } } });
    if (!any) { finish(); continue; } prev = { s, cost, from }; rows.push(prev); } finish(); return out;
}
/** How far one can step to the left and right of a line at each of its points: narrow beside a tree or a parked bike. */
function beside(pts, G) { const free = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (b[0] - a[0]) / L, y = (b[1] - a[1]) / L, go = (w) => { let o = 0; while (o < 1 && [-0.7, 0, 0.7].every((t) => { const e = p[0] + y * w * (o + 0.15) + x * t, n = p[1] - x * w * (o + 0.15) + y * t; return !G.look(e, n) && Math.abs(G.height(e, n) - G.height(p[0] + x * t, p[1] + y * t)) < 0.22; /* never up onto the wall beside the road, or down from one */ })) o += 0.15; return o; }; return [-go(-1), go(1)]; }); return free; }
/** Lines whose ends almost meet become one, so people do not turn round at every join of two roads. */
function chain(list, G) { const L = list.map((o) => ({ ...o })); for (let again = true; again;) { again = false; for (let i = 0; i < L.length && !again; i++) for (let j = 0; j < L.length && !again; j++) { if (i === j) continue; for (const [ra, rb] of [[0, 0], [0, 1], [1, 0]]) { const A = ra ? [...L[i].pts].reverse() : L[i].pts, B = rb ? [...L[j].pts].reverse() : L[j].pts, p = A[A.length - 1], q = B[0]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 5 && G.line(p, q) && G.even(p, q)) { L[i] = { ...L[i], pts: [...A, ...B] }; L.splice(j, 1); again = true; break; } } } } return L; }

// ---- where people cross: road, metres along it, how many go over and back. Kept away from the points where turning vehicles wait.
const CROSS = [['kadri', 22, 5, 'Kadri Road, worn zebra before the divider begins'], ['krr-3', 18, 5, 'KRR Road at Bunts Hostel, worn zebra'], ['krr-2', 118, 4, 'KRR Road by the rickshaw stand'], ['krr-2', 80, 2, 'KRR Road between the shops'], ['krr-2', 38, 3, 'KRR Road by AJ Grand'], ['krr-1', 178, 2, 'KRR Road by the junction'], ['court-4', 100, 2, 'Court Road going down'], ['ksr-1', 55.5, 4, 'KS Rao Road by the church, end of the gap in the divider'] /* vehicles turn round in the gap at 60 to 72 m */, ['ksr-2', 94, 5, 'KS Rao Road by Hotel Manorama, gap in the divider'], ['ksr-2', 179, 7, 'KS Rao Road at City Centre, gap in the divider']];
function crossings(lines, G, T) {
  const out = []; for (const [id, s0, count, name] of CROSS) { const R = road(id), pick = (side, s) => { let best = null; for (const l of lines) if (l.R === R && l.side === side) l.pts.forEach((p, i) => { const d = Math.abs(p[2] - s); if (d < 1.6 && (!best || d < best.d)) best = { l, i, p, d }; }); return best; }; let done = null;
    for (const d of [0, 2, -2, 4, -4, 6, -6, 8, -8, 11, -11, 14, -14]) { const A = pick(-1, s0 + d), B = pick(1, s0 + d); if (!A || !B || !G.line(A.p, B.p, (v) => v < 2)) continue; done = { A, B, s: s0 + d }; break; } if (!done) { out.push({ name, road: id, s: s0, missing: true }); continue; }
    const arm = (q, way) => { const o = []; for (let i = q.i, L = 0; i >= 0 && i < q.l.pts.length && L < 13; i += way) { const p = q.l.pts[i]; if (o.length) L += Math.hypot(p[0] - o[o.length - 1][0], p[1] - o[o.length - 1][1]); o.push(p); } return o; }, long = (q) => { const x = arm(q, 1), y = arm(q, -1); return [x, y].sort((a, b) => b.length - a.length); }, [a1, a2] = long(done.A), [b1, b2] = long(done.B);
    for (const [u, v, c] of [[a1, b1, Math.ceil(count / 2)], [a2.length > 3 ? a2 : a1, b2.length > 3 ? b2 : b1, Math.floor(count / 2)]]) { if (!c) continue; const pts = [...[...u].reverse(), ...v].map((p) => [p[0], p[1]]), cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const at = (m) => { let i = 1; while (i < cum.length - 1 && cum[i] < m) i++; const [p, q] = [pts[i - 1], pts[i]], L = cum[i] - cum[i - 1] || 1, t = (m - cum[i - 1]) / L; return { e: p[0] + (q[0] - p[0]) * t, n: p[1] + (q[1] - p[1]) * t, de: (q[0] - p[0]) / L, dn: (q[1] - p[1]) / L }; };
      const X = new Crossing(T, at, cum[u.length - 1], cum[u.length], id.startsWith('ksr')); out.push({ name, road: id, s: done.s, from: pts[u.length - 1].map((x) => +x.toFixed(1)), to: pts[u.length].map((x) => +x.toFixed(1)), paths: X.names, pts, count: c, X }); } } return out;
}

// ---- where people stand and sit
function standing(G, height) {
  const r = stream(40417), S = [], tooClose = (e, n) => S.some((q) => Math.hypot(q.e - e, q.n - n) < 0.62);
  /** The nearest free place to a wished one, or nothing. */
  const put = (e, n, pose, o = {}) => { for (let d = 0; d < (o.reach ?? 3); d += 0.3) for (let k = 0; k < (d ? 9 : 1); k++) { const a = k * 0.7 + d * 2.1, x = e + Math.sin(a) * d, y = n + Math.cos(a) * d; if (G.look(x, y) || tooClose(x, y)) continue; const s = { e: x, n: y, pose, ...o }; S.push(s); return s; } return null; };
  let gid = 0; /** A loose ring of people talking: uneven, never a perfect circle. */
  const knot = (e, n, count, o = {}) => { const g = 'g' + gid++, a0 = r() * 6; let c = null; for (let i = 0; i < count; i++) { const a = a0 + i * 6.283 / count + (r() - 0.5) * 0.9, d = count < 3 ? r.range(0.4, 0.5) : r.range(0.5, 0.8), at = c || [e, n], s = put(at[0] + Math.sin(a) * d, at[1] + Math.cos(a) * d, r() < 0.66 ? 'talk' : r() < 0.6 ? 'stand' : 'phone', { group: g, reach: 2.4, ...o }); if (s && !c) c = [s.e - Math.sin(a) * d, s.n - Math.cos(a) * d]; } };
  /** People in front of a building: t = 0..1 along its front, out = metres before the wall. Outwards is to the right of p[0] to p[1]. */
  const front = (id, list) => { const b = BUILDINGS.find((q) => q.id === id); if (!b) return; const [p, q] = b.p, L = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], o = [u[1], -u[0]], face = Math.atan2(-o[0], -o[1]); for (const [t, out, pose, x] of list) { const e = p[0] + u[0] * L * t + o[0] * out, n = p[1] + u[1] * L * t + o[1] * out; if (pose === 'knot') knot(e, n, x || 2); else put(e, n, pose, { h: face + (x || 0) + (r() - 0.5) * 0.5, reach: 2.2 }); } };
  const OUT = Math.PI, driver = { opts: { role: 'auto' } };
  // Bunts Hostel: the shelter against the stone wall (bench 0.62 m above its slab), people waiting before it, corners of the circle
  { const a = [354.2, 123.4], b = [360.6, 127], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], o = [u[1], -u[0]], h = height(356.4, 123.6), face = Math.atan2(o[0], o[1]); for (const [x, pose] of [[0.75, 'sit'], [1.5, 'sitphone'], [2.75, 'sit'], [4.3, 'sitphone'], [4.95, 'sit'], [6.2, 'sit']]) S.push({ e: a[0] + u[0] * x + o[0] * -0.12, n: a[1] + u[1] * x + o[1] * -0.12, pose, up: h + 0.16, seat: 0.46, h: face + (r() - 0.5) * 0.35, shelter: true }); for (const [x, z, pose] of [[1.1, 1, 'phone'], [3.4, 1.25, 'stand'], [5.6, 0.9, 'call']]) S.push({ e: a[0] + u[0] * x + o[0] * z, n: a[1] + u[1] * x + o[1] * z, pose, up: h + 0.16, h: face + (r() - 0.5) * 0.9, shelter: true }); knot(a[0] + u[0] * 2.4 + o[0] * 3, a[1] + u[1] * 2.4 + o[1] * 3, 2); }
  front('ramakrishna', [[0.12, 1.4, 'stand'], [0.2, 1.8, 'knot', 2], [0.42, 1.3, 'phone', OUT], [0.6, 1.5, 'knot', 3], [0.78, 1.2, 'stand'], [0.92, 1.6, 'call', 1.6]]); front('redframe', [[0.5, 1.3, 'stand'], [0.8, 1.7, 'knot', 2]]); front('abhiman', [[0.2, 2.2, 'phone', OUT], [0.45, 2.4, 'knot', 3], [0.75, 2, 'stand']]); front('curvedbalcony', [[0.3, 1.4, 'stand'], [0.55, 1.6, 'knot', 2], [0.8, 1.3, 'phone', OUT]]); front('tiledshops', [[0.25, 1.1, 'stand'], [0.7, 1.2, 'stand', 0.4]]);
  front('blueglass', [[0.4, 2, 'phone', OUT], [0.7, 2.2, 'knot', 2]]); front('hillflats', [[0.5, 1.6, 'stand', OUT]]); front('terracehouse', [[0.3, 0.8, 'stand'], [0.6, 1.4, 'knot', 2]]); front('zari', [[0.2, 0.7, 'counter'], [0.42, 0.9, 'stand', 0.5], [0.75, 0.8, 'stand']]); front('pavi', [[0.3, 1.5, 'stand'], [0.6, 1.6, 'knot', 2], [0.85, 1.3, 'phone', OUT]]);
  front('jplight', [[0.3, 1.3, 'stand'], [0.7, 1.4, 'knot', 2]]); front('gym', [[0.4, 1.3, 'phone', OUT]]); front('emporium', [[0.25, 1.6, 'stand'], [0.5, 1.8, 'knot', 2], [0.8, 1.5, 'stand', OUT]]); front('finsblock', [[0.2, 1.6, 'stand'], [0.45, 1.8, 'phone', OUT], [0.75, 1.7, 'knot', 2]]); front('miniw', [[0.4, 1.6, 'stand'], [0.7, 1.5, 'stand', OUT]]); front('majestic', [[0.3, 1.7, 'knot', 2], [0.7, 1.4, 'phone', OUT]]);
  // rickshaw stand on Karangalpady Cross Road: drivers between the vehicles, one lot by the rail
  knot(201.2, 48.4, 4, driver); knot(212.6, 50.8, 3, driver); knot(199.6, 53.4, 2, driver); put(203.6, 55.8, 'phone', driver); put(210.4, 43.2, 'stand', driver); put(197.6, 45.6, 'squat', driver); put(215.8, 49.2, 'call', driver);
  // KRR Road to the junction
  front('ajgrand', [[0.3, 2, 'stand', OUT], [0.55, 2.4, 'knot', 2], [0.8, 1.8, 'phone', OUT]]); front('orra', [[0.35, 2, 'stand', OUT], [0.7, 2.2, 'knot', 2]]); front('advocates', [[0.3, 1.8, 'knot', 2], [0.75, 1.5, 'stand']]); front('pramod', [[0.5, 1.5, 'phone', OUT]]); knot(9, 4.8, 2); put(-22, 5.4, 'phone', { h: 2.6 }); put(31, -5.6, 'stand', { h: 0.3 });
  // Court Road: the training institute, the courts on the hilltop, the college gates
  front('itihall', [[0.4, 2.6, 'knot', 3]]); front('courtsoffice', [[0.3, 2.2, 'knot', 3], [0.7, 2, 'stand', OUT]]); knot(-254, -62, 3); knot(-240, -65, 2); put(-248, -68, 'call'); front('balconies', [[0.5, 1.6, 'stand', OUT]]); front('collegegate', [[0.2, 1.8, 'knot', 4], [0.8, 1.9, 'knot', 3], [0.5, 2.6, 'phone', OUT]]);
  // Bishop's House: the stand under its tree, shops towards the church
  knot(-347.4, -254.2, 3, driver); put(-350.8, -257, 'phone', driver); put(-346.8, -260.4, 'stand', driver); front('churchrow', [[0.12, 1.1, 'stand'], [0.3, 1.5, 'knot', 2], [0.52, 1.1, 'counter'], [0.66, 1.2, 'stand', 0.4], [0.86, 1.5, 'knot', 2]]); front('churchbuilding', [[0.3, 1.2, 'stand'], [0.7, 1.4, 'phone', OUT]]); front('cornerhouse', [[0.4, 1.5, 'stand', OUT]]); front('kbankblock', [[0.2, 1.5, 'knot', 2], [0.5, 1.4, 'stand'], [0.8, 1.6, 'knot', 2]]); front('polyclinic', [[0.25, 1.6, 'knot', 2], [0.6, 1.4, 'stand', OUT], [0.85, 1.4, 'call', OUT]]); front('lowshops', [[0.25, 1, 'counter'], [0.5, 1.2, 'stand'], [0.8, 1.4, 'phone', OUT]]); front('silks', [[0.4, 1.8, 'stand'], [0.7, 2, 'knot', 2]]);
  // KS Rao Road
  front('dreamkitchen', [[0.12, 1.2, 'stand'], [0.35, 1.4, 'knot', 2], [0.6, 1.2, 'stand'], [0.85, 1.5, 'phone', OUT]]); front('fourwings', [[0.1, 1.2, 'stand'], [0.25, 1.5, 'knot', 2], [0.45, 1.1, 'counter'], [0.62, 1.3, 'stand', 0.5], [0.8, 1.5, 'knot', 3]]); front('blackstone', [[0.3, 1.6, 'phone', OUT], [0.7, 1.8, 'knot', 2]]); front('lgshop', [[0.4, 1.5, 'stand'], [0.75, 1.7, 'knot', 2]]); front('ramdev', [[0.5, 1.3, 'stand']]); front('manorama', [[0.2, 2, 'knot', 3], [0.6, 2.2, 'stand', OUT], [0.85, 1.6, 'phone', OUT]]); front('juicebites', [[0.25, 1.2, 'counter'], [0.4, 1.5, 'stand', 0.4], [0.65, 1.6, 'knot', 3], [0.9, 1.3, 'phone', OUT]]); front('nammakudla', [[0.3, 1.6, 'stand'], [0.7, 1.8, 'knot', 2]]); front('prabhath', [[0.3, 1.5, 'stand', OUT], [0.65, 1.7, 'knot', 2]]); front('suchitra', [[0.4, 3, 'knot', 3]]);
  // City Centre: before the entrance, along the paving, at the rickshaw file, the tea stall and the hotel over the road
  front('citycentre', [[0.12, 2.4, 'knot', 2], [0.24, 3.4, 'phone', OUT], [0.36, 2.8, 'knot', 4], [0.46, 4.4, 'stand', OUT], [0.55, 3, 'knot', 3], [0.64, 2.2, 'stand'], [0.72, 4.8, 'knot', 3], [0.82, 3, 'call', OUT], [0.92, 2.6, 'knot', 2]]); knot(-311, -462, 3); knot(-306.5, -466, 2); put(-307.5, -474, 'stand', { h: 1.2 }); knot(-313.4, -475.4, 3); put(-316.6, -493, 'call', { h: 4.2 }); put(-310.6, -455.4, 'phone', { h: 5 }); knot(-321, -527, 2); put(-309.4, -470.5, 'phone'); knot(-313.2, -488.4, 2); put(-312.6, -479, 'stand', { h: 4.5 }); put(-305, -441, 'stand', { h: 4.9 }); knot(-309.5, -441, 2);
  knot(-314.6, -501.6, 3, driver); knot(-315.8, -511.6, 2, driver); put(-314.2, -506.4, 'phone', driver); put(-318, -523.6, 'stand', driver); knot(-326, -460.6, 2, driver);
  front('smalltiled', [[0.25, 0.9, 'counter'], [0.55, 1, 'stand'], [0.8, 1.3, 'knot', 2]]); front('saipalace', [[0.2, 2.6, 'stand', OUT], [0.5, 3, 'knot', 3], [0.8, 2.4, 'phone', OUT]]); front('navaratna', [[0.3, 1.5, 'stand'], [0.7, 1.7, 'knot', 2]]);
  // further down: bus shelter under the big tree
  { const a = [-354.3, -608], b = [-352.9, -599.4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], o = [u[1], -u[0]], face = Math.atan2(o[0], o[1]); for (const [x, z, pose] of [[1.2, -0.7, 'stand'], [2.6, -0.2, 'phone'], [3.9, -0.9, 'stand'], [5.3, -0.1, 'call'], [6.6, -0.6, 'stand'], [4.6, 1.4, 'stand']]) put(a[0] + u[0] * x + o[0] * z, a[1] + u[1] * x + o[1] * z, pose, { h: face + (r() - 0.5) * 0.8, reach: 1, shelter: z < 0.5 }); }
  return S;
}

/** In steps, for the background: everything that is worked out before anybody is drawn: lines to walk on, crossings, places to stand. */
export function* planSteps(scene, { height, fleet, grid }) {
  const t0 = performance.now(); yield* grid.fill(scene); const T = fleet.T, G = ground(height, fleet, grid), t1 = performance.now(), raw = []; yield null;
  for (const o of OPEN) { const R = road(o.id), a = (o.from ?? 0) + (o.shut?.includes('from') ? 1.5 : 0), b = (o.to ?? R.length) - (o.shut?.includes('to') ? 1.5 : 0); for (const s of [-1, 1]) { raw.push(...(yield* sideLines(R, a, b, s, G))); yield null; } }
  const lines = chain(raw, G); yield null; const over = crossings(raw, G, T); yield null;
  const busier = (e, n) => BUSY.reduce((m, [x, y, r, k]) => Math.max(m, 1 + k * Math.exp(-((x - e) ** 2 + (y - n) ** 2) / (2 * r * r))), 1), r = stream(977), walks = []; for (const l of lines) { let c = 0; for (let i = 1; i < l.pts.length; i++) { const [p, q] = [l.pts[i - 1], l.pts[i]]; c += Math.hypot(q[0] - p[0], q[1] - p[1]) * 0.024 * busier(p[0], p[1]) * (l.foot ? 1.25 : 1); } const pts = l.pts.map((p) => [p[0], p[1]]); const w = { pts, side: beside(pts, G), count: Math.floor(c + r()), width: l.foot ? 1.4 : 1.1 }; if (w.count > 0) walks.push(w); yield null; }
  for (const c of over) if (c.X) walks.push({ pts: c.pts, count: c.count, width: 0.9, cross: c.X, blocked: (e, n) => G.look(e, n) === 2, speed: 1.3 });
  return { G, lines, over, walks, spots: standing(G, height), t0, t1 };
}
export const plan = (scene, o) => { const g = planSteps(scene, o); for (;;) { const q = g.next(); if (q.done) return q.value; } };
export const joinPeople = (scene, o) => { const g = joinSteps(scene, o); for (;;) { const q = g.next(); if (q.done) return q.value; } };
/** The same in small steps, for the background. */
export function* joinSteps(scene, { height, fleet, night = 0.5, detail = 'balanced', grid = new Obstacles(height), player = () => null } = {}) {
  const made = yield* planSteps(scene, { height, fleet, grid }); yield null;
  const phone = detail === 'phone', T = fleet.T, { G, lines, over, walks, spots, t0, t1 } = made, t2 = performance.now();
  const live = () => { const p = player(); return p ? [p] : []; }, near = (b, e, n, m) => { const x = e - b.e, y = n - b.n; return Math.abs(x) < 8 && Math.abs(y) < 8 && Math.abs(x * b.c + y * b.s) < b.l + m && Math.abs(x * b.s - y * b.c) < b.w + m; };
  const foot = footing(height), crowd = yield* crowdSteps(scene, { height: foot, spots, walks, blocked: (e, n) => G.look(e, n) > 0, night, seed: 5, near: phone ? 2 : 5, nearAt: phone ? 5 : 7, midAt: phone ? 16 : 26, far: phone ? 80 : 130, busy: (e, n) => { for (const c of T.cars) if (!c.out && near(c.box, e, n, 0.3)) return true; for (const g of T.guests) if (!g.person && g.l > 0.6 && near(g, e, n, 0.6)) return true; return false; }, others: live, hard: (e, n) => G.look(e, n) === 2, taken: (e, n, flying) => { for (const c of T.cars) if (!c.out && !c.hero && near(c.box, e, n, 0.22)) return true; for (const g of T.guests) if (!flying && !g.person && g.l > 0.6 && near(g, e, n, 0.4)) return true; return false; }, out: (e, n) => { for (const g of T.guests) if (!g.person && g.l > 0.6 && near(g, e, n, 0.42)) { const x = e - g.e, y = n - g.n, a = x * g.c + y * g.s, b = x * g.s - y * g.c; if (g.l - Math.abs(a) < g.w - Math.abs(b)) { const k = Math.sign(a) || 1; return [g.c * k, g.s * k]; } const k = Math.sign(b) || 1; return [g.s * k, -g.c * k]; } return null; } });
  const share = phone ? 0.45 : detail === 'balanced' ? 0.85 : 1; const seats = new Map(); let on = true, amount = 1; crowd.setAmount(share);
  const show = () => { const v = on && amount > 0; crowd.root.visible = v; if (v) crowd.rethink(); else for (const x of crowd.people) x.cross?.on.leave(x.cross); };
  const api = {
    update(dt, camera) { if (on && amount) crowd.update(dt, camera); if (seats.size || crowd.fallen.length) { for (const [x, b] of seats) if (!x.fall || !on || !amount) { const i = T.guests.indexOf(b); if (i >= 0) T.guests.splice(i, 1); seats.delete(x); } if (on && amount) for (const x of crowd.fallen) { let b = seats.get(x); if (!b) { seats.set(x, (b = { person: true, c: 0, s: 1, l: 0.35, w: 0.35, v: 0 })); T.guests.push(b); } b.e = x.e; b.n = x.n; } } }, // the traffic waits for whoever sits on the road
    /** Whoever drives or runs through the street: see crowd.js. */
    bump: (b, v, soft) => (on && amount ? crowd.bump(b, v, soft) : []), dizzy: () => (on && amount ? crowd.dizzy() : []), /** Whoever was bumped into is back in their place at once. */ settle() { for (const x of crowd.fallen) { const h = x.fall.way[0]; Object.assign(x, { e: h.e, n: h.n, y: h.y, h: h.h, v: 0, fall: null }); } },
    /** Everybody on foot. People inside vehicles belong to the vehicles and stay. */
    setOn(v) { on = !!v; show(); },
    /** 0 nobody .. 1 as many as this device should draw. */
    setAmount(k) { amount = clamp(k); crowd.setAmount(amount * share); show(); },
    /** The street was changed or changed back: feet find the new ground, and bend(e, n) moves people off the new lanes, see crowd.js. */
    street(bend) { foot.forget(); crowd.street(bend); },
    /** Bodies within r metres of a place: for whoever drives. */
    bodies: (e, n, m = 3) => (on && amount ? crowd.people.filter((x) => x.out && Math.hypot(x.e - e, x.n - n) < m) : []),
    get on() { return on; }, get amount() { return amount; }, crowd, lines, spots, crossings: over, look: G.look, stats: Object.assign(crowd.stats, { build: { walls: Math.round(t1 - t0), lines: Math.round(t2 - t1), bodies: Math.round(performance.now() - t2) }, walkers: walks.reduce((s, w) => s + w.count, 0), standing: spots.length }),
  }; return api;
}
