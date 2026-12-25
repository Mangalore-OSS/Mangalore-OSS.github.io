// The land behind the rows of houses round the maidan: back lanes, small houses, yard walls, sheds and garden trees, so that no bare earth is seen from the air or through a gap.
// ESTIMATED through and through. The map from the air (map data 2026) shows houses close together with trees between them on all sides of the maidan; not one of these houses, lanes or trees was looked at.
// That is why they are only drawn: none has a record, so they are in no list of houses or trees and in no data set. Seen once from the air or over a wall, so they are light: a house has about 150 triangles, a tree about 600.
import * as THREE from 'three';
import { rr, pick, setSeed } from '../textures.js';
import { groundHeight } from '../terrain.js';
import { alongside } from '../route/roads.js';
import { covered } from '../route/ground.js';
import { on } from '../route/parts.js';
import { by } from './statebank.maidan.data.js';
import { BUILDINGS, PLACES } from './index.js';

const WALLS = ['#d8cbab', '#cdbf9f', '#e0d9c8', '#c6a78a', '#b8beb4', '#d8c498', '#c4b5a5', '#d3d0c5', '#a9b2b3', '#ddcfb2'], TILE = ['#9a5840', '#8c4f40', '#a4614a', '#7f4a3c'], SHEET = ['#7c8487', '#8b6a55', '#6f7f88', '#8f918c'];
const L = (d, ...N) => N.map((n) => by(n, d));
/** Fronts of the back rows, left to right for somebody who looks at them; the houses lie on the left hand. */
const ROWS = [
  // east of Maidan Road: three rows with two lanes between them
  L(-63, -1296, -1330, -1400, -1474, -1541, -1604), L(-91, -1604, -1541, -1474, -1400, -1330, -1300), L(-98, -1304, -1400, -1474, -1541, -1604), [[-538, -1598], [-530, -1676]],
  // between the short arm to the east and the temple road
  [[-528, -1741], [-640, -1757]], [[-652, -1781], [-534, -1768]], [[-534, -1775], [-654, -1788]], [[-668, -1812], [-540, -1800]], [[-556, -1727], [-600, -1721], [-644, -1735]],
  // behind the cream office house at the junction
  [[-594, -1632], [-589, -1674]],
  // between Telecom House Road, the temple road and the road going south at Hamilton Circle
  [[-722, -1706], [-836, -1682]], [[-836, -1713], [-732, -1736]], [[-734, -1743], [-836, -1720]], [[-836, -1751], [-742, -1773]], [[-744, -1780], [-836, -1758]], [[-836, -1790], [-752, -1810]],
  // west of that road
  [[-906, -1726], [-903, -1646]], [[-892.6, -1646], [-895, -1724]],
];
/** Middle of the lanes between them, 3 m wide. */
const LANES = [L(-60, -1296, -1330, -1400, -1474, -1541, -1604), L(-94.5, -1302, -1400, -1474, -1541, -1604), [[-526, -1737.6], [-640, -1753.6]], [[-534, -1771.5], [-654, -1784.5]], [[-733, -1739.5], [-836, -1716.5]], [[-743, -1776.5], [-836, -1754.5]], [[-899.4, -1646], [-901, -1725]]];
/** Where vehicles drive on beyond the open streets, so that nobody vanishes in plain sight (TO_SOUTH and FROM_SOUTH in statebank.stand.traffic.js): kept free. */
const THROUGH = [[-930, -1727.8], [-780, -1727.8]];
const inside = (p, e, n) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > n) !== (p[j][1] > n) && e < (p[j][0] - p[i][0]) * (n - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const seg = (a, b, e, n) => { const x = b[0] - a[0], y = b[1] - a[1], t = Math.max(0, Math.min(1, ((e - a[0]) * x + (n - a[1]) * y) / (x * x + y * y || 1))); return Math.hypot(a[0] + x * t - e, a[1] + y * t - n); }, edge = (p, e, n) => p.reduce((d, a, i) => Math.min(d, seg(a, p[(i + 1) % p.length], e, n)), 1e9);
const BOX = [-960, -430, -1830, -1280], near = (p) => p[0] > BOX[0] && p[0] < BOX[1] && p[1] > BOX[2] && p[1] < BOX[3];

/** All pieces, laid out once: {t: 'house' | 'shed' | 'wall' | 'tree', e, n, ...}, each with the house of the lists it is built together with. */
let ALL = null;
function layout() {
  if (ALL) return ALL; ALL = new Map(); let s = 9301; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, one = (A) => A[Math.floor(r() * A.length)]; for (let i = 0; i < 9; i++) r();
  const real = BUILDINGS.filter((b) => near(b.p[0])).map((b) => b.p), trees = PLACES.flatMap((p) => p.trees || []).filter((t) => near([t.e, t.n])).map((t) => [t.e, t.n]), made = [], out = [], green = [];
  const street = (e, n, m) => (alongside(e, n)[0]?.gap ?? 99) < m || seg(...THROUGH, e, n) < m + 2, /* the side streets nobody has looked at stay free too: statebank.side.data.js */ ball = new Map(), round = (p) => { let b = ball.get(p); if (!b) { const c = [0, 1].map((i) => p.reduce((q, v) => q + v[i], 0) / p.length); ball.set(p, (b = [...c, Math.max(...p.map((v) => Math.hypot(v[0] - c[0], v[1] - c[1])))])); } return b; }, by1 = (p, e, n, m) => { const b = round(p); return Math.abs(b[0] - e) < b[2] + m && Math.abs(b[1] - n) < b[2] + m; }, // a circle round each house first: most lie far off
    hits = (p, e, n, m) => by1(p, e, n, m) && (inside(p, e, n) || edge(p, e, n) < m), free = (e, n, m) => !real.some((p) => hits(p, e, n, m)) && !made.some((p) => hits(p, e, n, m)) && !street(e, n, m + 2);
  const fits = (p, m) => { const c = [0, 1].map((i) => p.reduce((q, v) => q + v[i], 0) / 4), P = [...p, c, ...p.map((v, i) => { const w = p[(i + 1) % 4]; return [(v[0] + w[0]) / 2, (v[1] + w[1]) / 2]; })]; return P.every(([e, n]) => free(e, n, m)) && ![real, made].some((B) => B.some((b) => by1(b, c[0], c[1], 14) && b.some(([e, n]) => inside(p, e, n)))) && !trees.some(([e, n]) => inside(p, e, n) || edge(p, e, n) < 1.2); };
  for (const pts of ROWS) for (let q = 1; q < pts.length; q++) {
    const [a, b] = [pts[q - 1], pts[q]], W = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / W, (b[1] - a[1]) / W], at = (x, y) => [a[0] + u[0] * x - u[1] * y, a[1] + u[1] * x + u[0] * y];
    for (let x = r() * 3; x < W - 6;) { const w = 7.5 + r() * 6.5, d = 8 + r() * 4, set = 0.6 + r() * 2.2, p = [at(x, set), at(x + w, set), at(x + w, set + d), at(x, set + d)]; if (x + w > W + 2) break; if (!fits(p, 0.5)) { x += 3; continue; }
      made.push(p); const m = at(x + w / 2, set + d / 2), fl = r() < 0.42 ? 0 : r() < 0.72 ? 1 : 2; out.push({ t: 'house', e: m[0], n: m[1], p, w, d, fl, roof: fl < 2 && r() < 0.5 ? 'hip' : r() < 0.22 ? 'sheet' : 'flat', wall: one(WALLS), tile: one(TILE), k: r() });
      if (set > 1.3) out.push({ t: 'wall', e: m[0], n: m[1], a: at(x, 0.15), b: at(x + w, 0.15), gate: 0.2 + r() * 0.5, c: one(WALLS) });
      if (r() < 0.3) { const y = set + d + 0.4, z = [at(x + 0.6, y), at(x + 4.2, y), at(x + 4.2, y + 2.6), at(x + 0.6, y + 2.6)]; if (fits(z, 0.2)) { made.push(z); out.push({ t: 'shed', e: z[0][0], n: z[0][1], p: z, w: 3.6, d: 2.6, c: one(SHEET), wall: one(WALLS) }); } }
      x += w + 0.6 + (r() < 0.3 ? 2 + r() * 5 : r() * 1.2); }
  }
  // garden trees where room is left, close to a house so that none stands alone in a field
  for (let i = 0; i < 2600 && green.length < 150; i++) { const e = BOX[0] + r() * (BOX[1] - BOX[0]), n = BOX[2] + r() * (BOX[3] - BOX[2]); if (!made.some((p) => hits(p, e, n, 9)) || !free(e, n, 1.3) || street(e, n, 9) || LANES.some((l) => l.some((v, j) => j && seg(l[j - 1], v, e, n) < 2.4)) || trees.some((t) => Math.hypot(t[0] - e, t[1] - n) < 6) || green.some((t) => Math.hypot(t[0] - e, t[1] - n) < 7)) continue; green.push([e, n]); out.push({ t: 'tree', e, n, H: 6 + r() * 6, leaf: one(['broad', 'broad', 'fine', 'banyan']), tone: 0.8 + r() * 0.4 }); }
  const hosts = BUILDINGS.filter((b) => /^sbmf[a-n]\d/.test(b.id)).map((b) => [b.id, (b.p[0][0] + b.p[2][0]) / 2, (b.p[0][1] + b.p[2][1]) / 2]);
  const host = (e, n) => hosts.reduce((m, h) => (Math.hypot(h[1] - e, h[2] - n) < Math.hypot(m[1] - e, m[2] - n) ? h : m))[0]; for (const o of out) { const h = host(o.e, o.n); if (!ALL.has(h)) ALL.set(h, []); ALL.get(h).push(o); }
  for (const l of LANES) for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]], m = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 24)); for (let j = 0; j < m; j++) { const at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], p = at(j / m), q = at((j + 1) / m); if (street(...at((j + 0.5) / m), 5)) continue; const h = host((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); if (!ALL.has(h)) ALL.set(h, []); ALL.get(h).push({ t: 'lane', a: p, b: q }); } }
  return ALL;
} // about 0.1 s, once
const flat = (k, mat, c, ...P) => { for (let i = 0; i < P.length; i++) { const g = new THREE.BufferGeometry(), v = [], u = [], q = P[i].length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2]; for (const j of q) { v.push(...P[i][j]); u.push(P[i][j][0] + P[i][j][2], P[i][j][1] * 1.6); } g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.computeVertexNormals(); k.add(mat, g, c); } };
/** Rows of windows on one side as single panes: x along it, z in front of it. */
const panes = (k, x0, w, z, fl, way, door) => { const m = Math.max(1, Math.round(w / 3.1)); for (let f = 0; f <= fl; f++) for (let i = 0; i < m; i++) { const x = w * (i + 0.5) / m, y = f * 3 + 1, d = door === i && !f, a = d ? 0.5 : 0.62, y0 = d ? 0.05 : y, y1 = y + 1.25, c = d ? '#5a4030' : pick(['#39454a', '#444c4c', '#2f3a40']); if (way === 'x') flat(k, d ? 'wood' : 'glass', c, [[x0 + x - a, y0, z], [x0 + x + a, y0, z], [x0 + x + a, y1, z], [x0 + x - a, y1, z]]); else flat(k, 'glass', c, z > 0 ? [[z, y0, -x + a], [z, y0, -x - a], [z, y1, -x - a], [z, y1, -x + a]] : [[z, y0, -x - a], [z, y0, -x + a], [z, y1, -x + a], [z, y1, -x - a]]); } };
const base = (p) => { let lo = 1e9, hi = -1e9; for (const q of p) { const h = groundHeight(...q); lo = Math.min(lo, h); hi = Math.max(hi, h); } return [lo, hi]; };
function house(k, o) {
  const [lo, hi] = base(o.p), W = on(k, o.p[0], o.p[1], hi + 0.15), D = o.d, H = (o.fl + 1) * 3 + 0.2; k.box('plaster', 0, lo - hi - 0.6, -D, W, H + hi - lo + 0.6, D, o.wall); panes(k, 0, W, 0.02, o.fl, 'x', Math.floor(o.k * 3) % Math.max(1, Math.round(W / 3.1))); panes(k, 0, D, W + 0.02, o.fl, 'z'); panes(k, 0, D, -0.02, o.fl, 'z');
  for (let f = 0; f <= o.fl; f++) k.box('conc', 0.3, f * 3 + 2.4, 0, W - 0.6, 0.08, 0.45, '#9a9488');
  if (o.roof === 'hip') { const x0 = -0.6, x1 = W + 0.6, z0 = -D - 0.6, z1 = 0.6, up = Math.min(2.8, (D + 1.2) * 0.3), r = Math.min((D + 1.2) / 2, (W + 1.2) / 2 - 0.3), z = (z0 + z1) / 2, a = [x0 + r, H + up, z], b = [x1 - r, H + up, z]; flat(k, 'tile', o.tile, [[x0, H, z1], [x1, H, z1], b, a], [[x1, H, z0], [x0, H, z0], a, b], [[x0, H, z0], [x0, H, z1], a], [[x1, H, z1], [x1, H, z0], b]); }
  else { k.box('conc', -0.15, H, -D - 0.15, W + 0.3, 0.14, D + 0.3, '#8f897d'); if (o.roof === 'sheet') { for (const x of [0.2, W - 0.3]) for (const z of [-0.3, -D + 0.2]) k.box('metal', x, H, z, 0.1, 2.2, 0.1, '#6b665f'); k.box('sheet', -0.5, H + 2.2, -D - 0.5, W + 1, 0.05, D + 1, SHEET[Math.floor(o.k * 4)], [0.05, 0, 0]); } else { for (const z of [-0.14, -D]) k.box('plaster', 0, H + 0.14, z, W, 0.75, 0.14, o.wall); for (const x of [0, W - 0.14]) k.box('plaster', x, H + 0.14, -D + 0.14, 0.14, 0.75, D - 0.28, o.wall); if (o.k > 0.35) { k.box('conc', W * 0.55, H + 0.14, -D * 0.6, 1.5, 1.5, 1.5, '#2b2d2f'); } } }
}
function shed(k, o) { const [lo, hi] = base(o.p); on(k, o.p[0], o.p[1], hi); k.box('plaster', 0, lo - hi - 0.4, -o.d, o.w, 2.1 + hi - lo + 0.4, o.d, o.wall); k.box('sheet', -0.3, 2.16, -o.d - 0.3, o.w + 0.6, 0.05, o.d + 0.7, o.c, [0.1, 0, 0]); k.box('dark', 0.5, 0, 0.005, 0.8, 1.8, 0.02, '#4a3a2e'); }
function yardwall(k, o) { const [lo, hi] = base([o.a, o.b]), W = on(k, o.a, o.b, lo), g = W * o.gate, top = hi - lo + 1.35; k.box('plaster', 0, -0.4, -0.14, g, top + 0.4, 0.14, o.c); if (W - g > 2) k.box('plaster', g + 1.6, -0.4, -0.14, W - g - 1.6, top + 0.4, 0.14, o.c); }
function lane(k, o) { const d = Math.hypot(o.b[0] - o.a[0], o.b[1] - o.a[1]), u = [(o.b[0] - o.a[0]) / d, (o.b[1] - o.a[1]) / d], m = Math.max(1, Math.round(d / 6)); k.frame(); for (let i = 0; i < m; i++) { const q = [i, i + 1].flatMap((j) => [-1.5, 1.5].map((w) => { const e = o.a[0] + u[0] * d * j / m - u[1] * w, n = o.a[1] + u[1] * d * j / m + u[0] * w; return [e, groundHeight(e, n) + (covered(e, n) ? 0.12 : 0.14), -n]; })); flat(k, 'conc', pick(['#8a857a', '#938d81', '#827d73']), [q[0], q[2], q[3], q[1]]); } }
/** The houses among them, for whoever builds beside them. */
export const yardHouses = () => [...layout().values()].flat().filter((o) => o.t === 'house' || o.t === 'shed').map((o) => o.p), yardTrees = () => [...layout().values()].flat().filter((o) => o.t === 'tree').map((o) => [o.e, o.n]);
export { house, yardwall };
/** What hangs on this house of the lists; called when its square is built. */
export function yards(id, k, P) {
  const L0 = layout().get(id); if (!L0) return; setSeed(9000 + L0.length * 17 + Math.round(Math.abs(L0[0].e ?? L0[0].a[0]))); const m = k.m;
  for (const o of L0) if (o.t === 'house') house(k, o); else if (o.t === 'shed') shed(k, o); else if (o.t === 'wall') yardwall(k, o); else if (o.t === 'lane') lane(k, o);
    else { const w = o.H * rr(0.26, 0.36); P.tree(o.e, o.n, { r: 0.02 * o.H, fork: o.H * 0.4, leaf: o.leaf, size: 2.5, density: 1.35, twigs: 0, tone: o.tone, bark: '#8a7a68', crown: [[0, o.H * 0.76, 0, w, o.H * 0.22], [w * 0.7, o.H * 0.62, rr(-1, 1), w * 0.8, o.H * 0.18], [-w * 0.7, o.H * 0.6, rr(-1, 1), w * 0.8, o.H * 0.18]] }); }
  k.m = m;
}
