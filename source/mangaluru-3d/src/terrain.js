// The one ground level everything stands on: hand-measured near the first junction, shaped by the roads along the routes,
// and a 30 m satellite survey everywhere else.
import DATA from './data/around.json' with { type: 'json' };
import { height as siteHeight, meshHeight as siteMesh } from './site.js';
import { beyond } from './data/north.js';
import { roadGround } from './route/roads.js';
import { PADS, DIPS, BUILDINGS } from './places/index.js';

export const SITE = { e0: -152, e1: 112, n0: -98, n1: 74 }; // inside this box src/site.js decides
const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Satellite heights include roofs and tree tops, so high ground is taken down a little. */
function survey(e, n) { const G = DATA.grid, x = Math.max(0, Math.min(G.n - 1.001, (e - G.from) / G.step)), y = Math.max(0, Math.min(G.n - 1.001, (n - G.from) / G.step)), i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, g = (a, b) => G.h[b * G.n + a], h = (g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - v) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * v; const d = h - 27; return (d > 0 ? d * 0.78 : d * 0.9) + beyond(n); }
const inPoly = (p, e, n) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > n) !== (p[j][1] > n) && e < (p[j][0] - p[i][0]) * (n - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const pads = PADS.map((q) => ({ ...q, b: [Math.min(...q.p.map((v) => v[0])), Math.max(...q.p.map((v) => v[0])), Math.min(...q.p.map((v) => v[1])), Math.max(...q.p.map((v) => v[1]))] }));

/** A yard that falls away from its gate: from [e, n] in the compass direction `deg` it sinks by `drop` metres over `run`, stays there for `keep` and comes back over `back`; full over `wide` to each side, gone `edge` further out. */
const dips = DIPS.map((q) => ({ ...q, x: Math.sin(q.deg * Math.PI / 180), y: Math.cos(q.deg * Math.PI / 180), r: q.run + q.keep + q.back + q.wide + q.edge }));
const sunk = (e, n) => { let d = 0; for (const q of dips) { const u = e - q.at[0], v = n - q.at[1]; if (Math.abs(u) > q.r || Math.abs(v) > q.r) continue; const s = u * q.x + v * q.y, t = Math.abs(u * q.y - v * q.x); if (s > 0) d += q.drop * Math.min(1, s / q.run) * (1 - ss(q.run + q.keep, q.run + q.keep + q.back, s)) * (1 - ss(q.wide, q.wide + q.edge, t)); } return d; };

// Under a building the ground is kept below the floor, so no earth pokes up inside a shop. A metre in from the wall, so the edge outside stays as it is.
const cellOf = (e, n) => Math.floor(e / 40) * 4096 + Math.floor(n / 40), under = new Map(); let bases = null;
const inset = (p, d) => { const c = [0, 1].map((k) => p.reduce((s, v) => s + v[k], 0) / p.length); return p.map((v) => { const L = Math.hypot(v[0] - c[0], v[1] - c[1]) || 1, k = Math.max(0.2, 1 - d / L); return [c[0] + (v[0] - c[0]) * k, c[1] + (v[1] - c[1]) * k]; }); };
/** Floor level of a building: level with the higher end of its front, so a sloping street leaves a plinth at the lower end. */
export const floorOf = (b) => { const [p, q] = b.p, a = level(p[0], p[1], true, true), c = level(q[0], q[1], true, true); return Math.max(a, c) - Math.min(0.25, Math.abs(a - c) * 0.3) + 0.12 + (b.dh || 0); };
function floors() { bases = 1; for (const b of BUILDINGS) { const h = floorOf(b), p = inset(b.p, 1.3), E = p.map((v) => v[0]), N = p.map((v) => v[1]); for (let x = Math.floor(Math.min(...E) / 40); x <= Math.floor(Math.max(...E) / 40); x++) for (let y = Math.floor(Math.min(...N) / 40); y <= Math.floor(Math.max(...N) / 40); y++) { const k = x * 4096 + y; (under.get(k) || under.set(k, []).get(k)).push({ p, h: h - 0.45 }); } } }

function level(e, n, slab, raw) {
  const h = open(e, n, slab); if (raw) return h; if (!bases) floors(); const U = under.get(cellOf(e, n)); if (U) for (const u of U) if (h > u.h && inPoly(u.p, e, n)) return u.h; return h;
}
function open(e, n, slab) {
  const ce = Math.max(SITE.e0, Math.min(SITE.e1, e)), cn = Math.max(SITE.n0, Math.min(SITE.n1, n)), d = Math.hypot(e - ce, n - cn);
  if (d < 0.01) return slab ? siteHeight(e, n) : siteMesh(e, n);
  for (const q of pads) if (e >= q.b[0] && e <= q.b[1] && n >= q.b[2] && n <= q.b[3] && inPoly(q.p, e, n)) return q.h;
  const k = ss(0, 60, d), base = (k < 1 ? siteMesh(ce, cn) * (1 - k) : 0) + survey(e, n) * k, r = roadGround(e, n, slab), w = r.w * ss(0, 5, d + (r.near && r.near.gap < 2 ? 5 : 0)); return base * (1 - w) + r.h * w - sunk(e, n);
}
/** Where feet and wheels rest. */
export const groundHeight = (e, n) => level(e, n, true);
/** The bare ground mesh: footpaths are separate slabs that lie on it. */
export const terrainHeight = (e, n) => level(e, n, false);
