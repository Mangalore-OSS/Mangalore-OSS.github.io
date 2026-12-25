// What stands along the side streets round State Bank: PLACEHOLDERS, ESTIMATED through and through (statebank.side.data.js says why and how to replace one).
// Plain houses in rows, yard walls where no house has room, big trees behind them, lamps, footpaths, a police barricade at each mouth. Only drawn: no record, no list, no count, no data set. Computers only.
// Light on purpose: a house has about 170 triangles, a tree about 600. Every piece hangs on the nearest house of State Bank and comes and goes with its square of the map.
import { rr, setSeed, getSeed } from '../textures.js';
import { groundHeight } from '../terrain.js';
import { SIDE, alongside } from '../route/roads.js';
import { edges, lamp } from '../route/props.js';
import { barrier } from '../route/barrier.js';
import { on } from '../route/parts.js';
import { lit } from './mgroad.kit.js';
import { house, yardwall, yardHouses, yardTrees } from './statebank.maidan.yards.js';
import { BUILDINGS, PLACES } from './index.js';

const WALLS = ['#d8cbab', '#cdbf9f', '#e0d9c8', '#c6a78a', '#b8beb4', '#d8c498', '#c4b5a5', '#d3d0c5', '#a9b2b3', '#ddcfb2'], TILE = ['#9a5840', '#8c4f40', '#a4614a', '#7f4a3c'], SHUT = ['#7f8a8c', '#5f7f8f', '#8f8a7c', '#4f7a68', '#8a5a48', '#6d7f96'];
const BOX = [-1120, -400, -1860, -960], near = (p) => p[0] > BOX[0] && p[0] < BOX[1] && p[1] > BOX[2] && p[1] < BOX[3], len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), mid = (p) => [0, 1].map((i) => p.reduce((s, v) => s + v[i], 0) / p.length);
const inside = (p, e, n) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > n) !== (p[j][1] > n) && e < (p[j][0] - p[i][0]) * (n - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const edge = (p, e, n) => p.reduce((d, a, i) => { const b = p[(i + 1) % p.length], x = b[0] - a[0], y = b[1] - a[1], t = Math.max(0, Math.min(1, ((e - a[0]) * x + (n - a[1]) * y) / (x * x + y * y || 1))); return Math.min(d, Math.hypot(a[0] + x * t - e, a[1] + y * t - n)); }, 1e9);
/** Points about 1.5 m apart round an outline, and its middle: enough to see whether two houses touch. */
const round = (p) => { const o = [mid(p)]; p.forEach((a, i) => { const b = p[(i + 1) % p.length], m = Math.max(1, Math.round(len(a, b) / 1.5)); for (let j = 0; j < m; j++) o.push([a[0] + (b[0] - a[0]) * j / m, a[1] + (b[1] - a[1]) * j / m]); }); return o; };

let ALL = null;
/** Every piece once: {t: 'house' | 'wall' | 'tree' | 'edge' | 'lamp' | 'bar', at: [e, n], ...}. Its own row of random numbers, so that nothing else moves. */
export function pieces() {
  if (ALL) return ALL; ALL = []; if (!SIDE.length) return ALL;
  const real = [...BUILDINGS.map((b) => b.p), ...yardHouses()].filter((p) => near(p[0])), trees = [...PLACES.flatMap((p) => p.trees || []).map((t) => [t.e, t.n]), ...yardTrees()].filter(near), made = [], balls = new Map(), ball = (p) => { let b = balls.get(p); if (!b) { const c = mid(p); balls.set(p, (b = [...c, Math.max(...p.map((v) => len(v, c)))])); } return b; };
  const hits = (p, e, n, m) => { const b = ball(p); return Math.hypot(b[0] - e, b[1] - n) < b[2] + m && (inside(p, e, n) || edge(p, e, n) < m); }, taken = (e, n, m) => real.some((p) => hits(p, e, n, m)) || made.some((p) => hits(p, e, n, m));
  const road = (e, n, m) => alongside(e, n).slice(0, 3).some((q) => q.over < 1 && q.gap < (q.R.edge ?? 2) + m); // a footpath or a strip of earth counts as road
  const fits = (p, m) => { const c = ball(p); return round(p).every(([e, n]) => !road(e, n, 0.1) && !taken(e, n, m)) && ![...real, ...made].some((q) => len(ball(q), c) < c[2] + ball(q)[2] && q.some(([e, n]) => inside(p, e, n))) && !trees.some(([e, n]) => inside(p, e, n) || edge(p, e, n) < 1); };
  for (const R of SIDE) {
    let s0 = R.seed * 7919; const r = () => { s0 = (s0 * 16807) % 2147483647; return s0 / 2147483647; }, one = (A) => A[Math.floor(r() * A.length)]; for (let i = 0; i < 9; i++) r();
    if (R.foot.l || R.foot.r) for (let s = 0; s < R.length; s += 40) ALL.push({ t: 'edge', at: R.at(Math.min(R.length, s + 20)), R, a: s, b: Math.min(R.length, s + 40) });
    const plot = (a, b, x) => { // a house on the left hand of the line a to b; x: its measures
      const W = len(a, b), u = [(b[0] - a[0]) / W, (b[1] - a[1]) / W], q = (i, j) => [a[0] + u[0] * i - u[1] * j, a[1] + u[1] * i + u[0] * j], p = [q(0, x.set), q(W, x.set), q(W, x.set + x.d), q(0, x.set + x.d)]; return { p, W, q }; };
    const put = (p, d, fl, wall) => { made.push(p); const w = len(p[0], p[1]), shop = r() < R.shops && fl > 0; ALL.push({ t: 'house', at: mid(p), p, w, d, fl, wall, shop, k: r(), roof: !shop && fl < 2 && r() < 0.5 ? 'hip' : r() < 0.2 ? 'sheet' : 'flat', tile: one(TILE), shut: one(SHUT), glow: r(), seed: 1 + Math.floor(r() * 90000) }); };
    if (R.rows !== false) for (const sd of [-1, 1]) {
      const off = sd * ((sd < 0 ? R.left : R.right) + R.edge + 0.15), line = (x, y) => (sd < 0 ? [R.at(x, off), R.at(y, off)] : [R.at(y, off), R.at(x, off)]).map((v) => v.slice(0, 2)); let free = null; const c = one(WALLS);
      const close = (to) => { // where no house had room: a yard wall along the street, as far as nothing stands there
        if (free === null) return; for (let s = free; s < to - 0.5; s += 6) { const [a, b] = line(s, Math.min(to, s + 6)); if (len(a, b) > 1.2 && [0, 0.25, 0.5, 0.75, 1].every((t) => { const e = a[0] + (b[0] - a[0]) * t, n = a[1] + (b[1] - a[1]) * t; return !taken(e, n, 0.35) && !road(e, n, 0); })) ALL.push({ t: 'wall', at: mid([a, b]), a, b, c, gate: 1 }); } free = null; };
      for (let s = R.from ?? 0.5; s < R.length - 4;) {
        const w = Math.min(R.length - s, 7.5 + r() * 6), x = { set: R.shops > 0.3 ? 0.1 + r() * 0.5 : 0.3 + r() * 2.2, d: 8 + r() * 3.5 }, [a, b] = line(s, s + w); let q = plot(a, b, x), ok = fits(q.p, 0.35); if (!ok) { x.d = 6; q = plot(a, b, x); ok = fits(q.p, 0.35); }
        if (!ok) { free ??= s; s += 2; continue; }
        close(s); put(q.p, x.d, Math.round(R.floors[0] + r() * (R.floors[1] - R.floors[0])), one(WALLS)); if (x.set > 1.2) ALL.push({ t: 'wall', at: mid(q.p), a: q.q(0.1, 0.15), b: q.q(q.W - 0.1, 0.15), c, gate: 0.2 + r() * 0.5 });
        if (r() < 0.5) { const [e, n] = q.q(q.W * r(), x.set + x.d + 4 + r() * 5); if (!taken(e, n, 1.6) && !road(e, n, 3) && !trees.some((t) => len(t, [e, n]) < 8)) { trees.push([e, n]); const H = 10 + r() * 6; ALL.push({ t: 'tree', at: [e, n], H, leaf: one(['broad', 'broad', 'fine', 'banyan']), tone: 0.8 + r() * 0.4 }); } }
        const gap = R.shops > 0.3 ? 0.4 : 0.6 + (r() < 0.3 ? 3 + r() * 3 : r() * 1.4); if (gap > 2.5) free = s + w; s += w + gap;
      } close(R.length);
    }
    for (const L of [R.begin ? 0 : null, R.end ? R.length : null]) if (L !== null) { const [e, n, , h0] = R.at(L, 0), h = L ? h0 : h0 + Math.PI, f = [Math.sin(h), Math.cos(h)], z = (x, y) => [e + f[0] * y + f[1] * x, n + f[1] * y - f[0] * x], w = R.right + R.edge + 1.5, p = [z(-w, 2.5), z(w, 2.5), z(w, 11), z(-w, 11)]; if (!taken(...mid(p), 5)) put(p, 8.5, 1, one(WALLS)); /* nobody knows how the street goes on; a house stands across its end, so that nobody looks out on bare land */ for (const x of [-w - 5, w + 5]) { const t = z(x, 9); if (!taken(...t, 1.5) && !road(...t, 2)) ALL.push({ t: 'tree', at: t, H: 13 + r() * 3, leaf: 'broad', tone: 0.9 }); } }
    for (let s = 14, i = 0; s < R.length - 6; s += 34, i++) { const sd = i % 2 ? 1 : -1, w = (sd < 0 ? R.left : R.right) + (R.foot.l ? 0.5 : 0.35), [e, n, , h] = R.at(s, sd * w); if (taken(e, n, 0.3) || alongside(e, n).some((q) => !q.R.placeholder && q.over < 1 && q.gap < 0.4)) continue; ALL.push({ t: 'lamp', at: [e, n], e, n, H: 7, arm: ((h * 180 / Math.PI - sd * 90) + 360) % 360 }); }
    for (const [k, d] of Object.entries(R.mouth || {})) { const [e, n, , h] = R.at(k === 'end' ? R.length - d : d, 0), W = R.left + R.right, m = Math.max(1, Math.round(W / 2.7)), w = Math.min(2.3, W / m - 0.45); for (let i = 0; i < m; i++) { const x = (i - (m - 1) / 2) * W / m; ALL.push({ t: 'bar', at: [e, n], e: e + Math.cos(h) * x, n: n - Math.sin(h) * x, yaw: -h, w, kind: 1 - (i % 2) }); } }
  }
  return ALL;
}
/** The lamps among them, for the light at night: they are in no list, so statebank.maidan.light.js hands them over. */
export const sideLamps = () => pieces().filter((o) => o.t === 'lamp').map((o) => { const a = o.arm * Math.PI / 180, h = groundHeight(o.e, o.n); return { e: o.e + Math.sin(a) * 1.5, n: o.n + Math.cos(a) * 1.5, y: h + o.H - 0.05, g: h, k: 0.8, warm: false, phase: Math.abs(o.e * 7.3 + o.n * 3.1) % 1 }; });

/** A plain house of the back rows with a little more on the side of the street: shutters where shops may be, a window or two kept lit. */
function front(k, S, o) {
  house(k, o); const hi = Math.max(...o.p.map((q) => groundHeight(...q))), W = on(k, o.p[0], o.p[1], hi + 0.15);
  if (o.shop) { const m = Math.max(1, Math.round(W / 3.4)), w = W / m; for (let i = 0; i < m; i++) k.box('sheet', i * w + 0.25, 0, 0.034, w - 0.5, 2.4, 0.05, (i + Math.floor(o.k * 9)) % 3 ? o.shut : '#8b9092'); }
  const m = Math.max(1, Math.round(W / 3.1)); if (o.glow < 0.55) { const f = o.shop || o.glow < 0.2 ? o.fl : 0, i = Math.floor(o.k * 7) % m; if (f || !o.shop) lit(S, k, W * (i + 0.5) / m - 0.58, f * 3 + 1.04, 0.036, 1.16, 1.17); }
}
/** What hangs on which house. ids: the houses that can carry something. */
let HUNG = null;
const hung = (ids) => { if (HUNG) return HUNG; HUNG = new Map(); if (!SIDE.length) return HUNG; const H = BUILDINGS.filter((b) => b.place === 'statebank' && ids.has(b.id)).map((b) => [b.id, mid(b.p)]); for (const o of pieces()) { let best = null, d = 1e9; for (const h of H) { const q = len(h[1], o.at); if (q < d) { d = q; best = h[0]; } } (HUNG.get(best) || HUNG.set(best, []).get(best)).push(o); } return HUNG; };
function draw(L, k, S, P) {
  const was = getSeed(), m = k.m; for (const o of L) {
    setSeed(o.seed || 1 + Math.round(Math.abs(o.at[0] * 31 + o.at[1] * 17)));
    if (o.t === 'house') front(k, S, o); else if (o.t === 'wall') yardwall(k, o); else if (o.t === 'edge') edges(k, o.R, o.a, o.b); else if (o.t === 'lamp') lamp(k, o); else if (o.t === 'bar') barrier(k, S, { ...o, road: '' });
    else { const w = o.H * rr(0.3, 0.38); P.tree(...o.at, { r: 0.024 * o.H, fork: o.H * 0.38, leaf: o.leaf, size: 2.5, density: 1.35, twigs: 0, tone: o.tone, bark: '#8a7a68', crown: [[0, o.H * 0.78, 0, w, o.H * 0.22], [w * 0.75, o.H * 0.62, rr(-1, 1), w * 0.8, o.H * 0.18], [-w * 0.7, o.H * 0.6, rr(-1, 1), w * 0.8, o.H * 0.18]] }); }
  } k.m = m; setSeed(was); // whatever is built next looks as it did without us
}
/** The same models, each drawing what hangs on it as well. */
export const withSides = (M) => { const ids = new Set(Object.keys(M)); return SIDE.length ? Object.fromEntries(Object.entries(M).map(([id, f]) => [id, (k, S, b, h0, P) => { f(k, S, b, h0, P); const L = hung(ids).get(id); if (L) draw(L, k, S, P); }])) : M; };
