// The one ground level everything stands on: hand-measured near the first junction, shaped by the roads along the routes,
// and a 30 m satellite survey everywhere else.
import DATA from './data/around.json' with { type: 'json' };
import { height as siteHeight, meshHeight as siteMesh } from './site.js';
import { beyond } from './data/north.js';
import { roadGround } from './route/roads.js';
import { rise } from './route/rises.js';
import { aside } from './route/aside.js';
import { PADS, DIPS, BUILDINGS, PAVES, MOUNDS, LANDS } from './places/index.js';

export const SITE = { e0: -152, e1: 112, n0: -98, n1: 74 }; // inside this box src/site.js decides
const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** The land without the roads: the satellite survey, which ends at n 800; where a place brings a grid of its own (`lands`: { e, n, step, nx, ny, edge, h: [...] } from the south-west, row by row), that one, faded in over its `edge` metres; where two such grids overlap, the first fades into the next. For hills between the streets. */
/* Satellite heights include roofs and tree tops, so high ground is taken down a little. */
function survey(e, n, from = 0) { for (let c = from; c < LANDS.length; c++) { const L = LANDS[c], x = (e - L.e) / L.step, y = (n - L.n) / L.step; if (x <= 0 || y <= 0 || x >= L.nx - 1 || y >= L.ny - 1) continue; const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, g = (a, b) => L.h[b * L.nx + a], h = (g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - v) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * v, w = ss(0, L.edge, Math.min(x, y, L.nx - 1 - x, L.ny - 1 - y) * L.step); return w === 1 ? h : survey(e, n, c + 1) * (1 - w) + h * w; } return satellite(e, n); }
function satellite(e, n) { const G = DATA.grid, x = Math.max(0, Math.min(G.n - 1.001, (e - G.from) / G.step)), y = Math.max(0, Math.min(G.n - 1.001, (n - G.from) / G.step)), i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, g = (a, b) => G.h[b * G.n + a], h = (g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - v) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * v; const d = h - 27; return (d > 0 ? d * 0.78 : d * 0.9) + beyond(n); }
const inPoly = (p, e, n) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > n) !== (p[j][1] > n) && e < (p[j][0] - p[i][0]) * (n - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const pads = PADS.map((q) => ({ ...q, b: [Math.min(...q.p.map((v) => v[0])), Math.max(...q.p.map((v) => v[0])), Math.min(...q.p.map((v) => v[1])), Math.max(...q.p.map((v) => v[1]))] }));

/** A yard that falls away from its gate: from [e, n] in the compass direction `deg` it sinks by `drop` metres over `run`, stays there for `keep` and comes back over `back`; full over `wide` to each side, gone `edge` further out. */
/** The pads near a point, in their old order, kept in 40 m cells: this is asked for every wheel, foot and corner of the ground, and there are many hundred pads. */
const padCells = new Map(), NONE = [], padsAt = (e, n) => padCells.get(Math.floor(e / 40) * 4096 + Math.floor(n / 40)) || NONE; for (const q of pads) for (let x = Math.floor(q.b[0] / 40); x <= Math.floor(q.b[1] / 40); x++) for (let y = Math.floor(q.b[2] / 40); y <= Math.floor(q.b[3] / 40); y++) { const k = x * 4096 + y; (padCells.get(k) || padCells.set(k, []).get(k)).push(q); }
const dips = DIPS.map((q) => ({ ...q, x: Math.sin(q.deg * Math.PI / 180), y: Math.cos(q.deg * Math.PI / 180), r: q.run + q.keep + q.back + q.wide + q.edge }));
const sunk = (e, n) => { let d = 0; for (const q of dips) { const u = e - q.at[0], v = n - q.at[1]; if (Math.abs(u) > q.r || Math.abs(v) > q.r) continue; const s = u * q.x + v * q.y, t = Math.abs(u * q.y - v * q.x); if (s > 0) d += q.drop * Math.min(1, s / q.run) * (1 - ss(q.run + q.keep, q.run + q.keep + q.back, s)) * (1 - ss(q.wide, q.wide + q.edge, t)); } return d; };

// Under a building the ground is kept below the floor, so no earth pokes up inside a shop. A metre in from the wall, so the edge outside stays as it is.
const cellOf = (e, n) => Math.floor(e / 40) * 4096 + Math.floor(n / 40), under = new Map(); let bases = null;
const inset = (p, d) => { const c = [0, 1].map((k) => p.reduce((s, v) => s + v[k], 0) / p.length); return p.map((v) => { const L = Math.hypot(v[0] - c[0], v[1] - c[1]) || 1, k = Math.max(0.2, 1 - d / L); return [c[0] + (v[0] - c[0]) * k, c[1] + (v[1] - c[1]) * k]; }); };
/** Floor level of a building: level with the higher end of its front, so a sloping street leaves a plinth at the lower end. */
export const floorOf = (b) => { const [p, q] = b.p, a = level(p[0], p[1], true, true), c = level(q[0], q[1], true, true); return Math.max(a, c) - Math.min(0.25, Math.abs(a - c) * 0.3) + 0.12 + (b.dh || 0); };
function floors() { bases = 1; for (const b of BUILDINGS) { if (b.onPosts) continue; /* a roof on posts: one walks on the ground under it */ const h = floorOf(b), p = inset(b.p, 1.3), E = p.map((v) => v[0]), N = p.map((v) => v[1]); for (let x = Math.floor(Math.min(...E) / 40); x <= Math.floor(Math.max(...E) / 40); x++) for (let y = Math.floor(Math.min(...N) / 40); y <= Math.floor(Math.max(...N) / 40); y++) { const k = x * 4096 + y; (under.get(k) || under.set(k, []).get(k)).push({ p, h: h - 0.45 }); } } }

function level(e, n, slab, raw) {
  const h = open(e, n, slab); if (raw) return h; if (!bases) floors(); const U = under.get(cellOf(e, n)); if (U) for (const u of U) if (h > u.h && inPoly(u.p, e, n)) return u.h; return h;
}
function open(e, n, slab) {
  const ce = Math.max(SITE.e0, Math.min(SITE.e1, e)), cn = Math.max(SITE.n0, Math.min(SITE.n1, n)), d = Math.hypot(e - ce, n - cn);
  if (d < 0.01) return slab ? siteHeight(e, n) : siteMesh(e, n);
  for (const q of padsAt(e, n)) if (e >= q.b[0] && e <= q.b[1] && n >= q.b[2] && n <= q.b[3] && inPoly(q.p, e, n)) { const r = roadGround(e, n, slab); if (q.grade) return q.grade(e, n, r.h); return r.near?.R.holds ? q.h + (r.h - q.h) * r.w : q.h; } // a side road that holds its ground lies through the pads of another place
  const k = ss(0, 60, d), base = (k < 1 ? siteMesh(ce, cn) * (1 - k) : 0) + survey(e, n) * k, r = roadGround(e, n, slab), w = r.w * ss(0, 5, d + (r.near && r.near.gap < 2 ? 5 : 0)); return base * (1 - w) + r.h * w - sunk(e, n);
}

// Pavements that a place lays itself, stone by stone, beside or over the strip a road calls its footpath (`paves` in the place's data; the drawing reads the same lines). Kept in 32 m cells.
const PAVE = 32, laid = new Map(); for (const q of PAVES) { const p = [...(q.rim ? aside(q.a, q.rim) : q.a), ...[...q.b].reverse()], E = p.map((v) => v[0]), N = p.map((v) => v[1]), o = { p, h: q.h }; for (let i = Math.floor(Math.min(...E) / PAVE); i <= Math.floor(Math.max(...E) / PAVE); i++) for (let j = Math.floor(Math.min(...N) / PAVE); j <= Math.floor(Math.max(...N) / PAVE); j++) { const k = i * 4096 + j; (laid.get(k) || laid.set(k, []).get(k)).push(o); } }
const paved = (e, n) => { const L = laid.get(Math.floor(e / PAVE) * 4096 + Math.floor(n / PAVE)); let h = 0; if (L) for (const q of L) if (q.h > h && inPoly(q.p, e, n)) h = q.h; return h; };
/** Ground with the footpaths that roads.js knows, but without the pavements a place lays itself and without humps. For the code that lays such a pavement: what it puts there carries the height of the paving already. */
export const belowPaving = (e, n) => level(e, n, true);

/** How far the soil of a raised traffic island lies above the ground here, 0 elsewhere (`mounds` in the place's data). Only for who walks over it: what stands on an island was placed by the code that draws it. */
const KERB = 0.1, heaps = MOUNDS.map((q) => { const E = q.p.map((v) => v[0]), N = q.p.map((v) => v[1]); return { p: q.p, h: q.h, b: [Math.min(...E) - KERB, Math.max(...E) + KERB, Math.min(...N) - KERB, Math.max(...N) + KERB] }; }), onRim = (p, e, n) => p.some((a, i) => { const b = p[(i + 1) % p.length], x = b[0] - a[0], y = b[1] - a[1], t = Math.max(0, Math.min(1, ((e - a[0]) * x + (n - a[1]) * y) / (x * x + y * y || 1))); return Math.hypot(e - a[0] - x * t, n - a[1] - y * t) < KERB; });
export const mound = (e, n) => { for (const q of heaps) if (e >= q.b[0] && e <= q.b[1] && n >= q.b[2] && n <= q.b[3] && (inPoly(q.p, e, n) || onRim(q.p, e, n))) return q.h; return 0; };

let flat = false;
/** The same height without humps and raised crossings: for the ground meshes, which are too coarse for them (src/route/raise.js cuts the rise in), and for whoever adds rise(e, n) at the end. */
export const without = (height) => (e, n) => { const was = flat; flat = true; try { return height(e, n); } finally { flat = was; } };
export { rise };
/** Where feet and wheels rest: the ground, the footpaths, the humps. */
export const groundHeight = (e, n) => { const p = paved(e, n); return (p ? level(e, n, false) + p : level(e, n, true)) + (flat ? 0 : rise(e, n)); };
/** The bare ground: footpaths are separate slabs that lie on it. */
export const terrainHeight = (e, n) => level(e, n, false) + (flat ? 0 : rise(e, n));
