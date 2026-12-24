// The way the fronts of MG Road are drawn: a building is its outline and a list of storeys, from the ground up.
// Each storey is [kind, height, {options}]; the record sits in mgroad.data.js as `look`, so a front can be changed there without touching any drawing code.
//
// look: { wall, trim, rows, side, back, roof, roofc, parapet, tanks, boards, steps, seed }
//   rows    the front, from the ground up. Kinds:
//             shops   open shops and shutters under name boards: list (a trade of route/goods.js, 'glass', or 0 for a shutter), t (one board per shop), bh board height, awn colour of a sheet awning
//             win     windows: n or bay, w, ht, sill, hood (colour of the sunshade), frame, glass, nx, dep (metres the shade stands out), ac (share with an air conditioner)
//             band    one long strip of glass between solid bands: ht, sill, frame, glass
//             glass   curtain wall: nx, ny, glass, frame
//             gallery open corridor: in (depth), bay, para (colour of the parapet) or bars (colour of a railing), col (colour of the posts), door
//             balc    balconies: n, w (share of the bay), para or bars
//             fins    upright fins over glass: bay, fin (colour), d (depth), glass
//             sheet   corrugated sheet with small dark openings: c (colour), n
//             open    an open floor: slab and columns, nothing between: bay, in
//             panel   flat cladding in plates: c, nx, ny
//             blank   plain wall
//           every row also takes: in (metres it stands back), out (metres it stands out), wall (its own colour), line (colour of a ledge at its foot)
//   side    'win' (default: windows wherever the front has them), 'same' (the same rows; shops become plain wall), 'blank'
//   roof    'flat' (parapet, stair head, tanks), 'sheet' (a sheet roof on posts), 'hip' (tiles), 'none'
//   boards  [[x, y, w, h, text, {word2, bg, fg, ...}]] on the front, x from the left end, y over the floor
import * as THREE from 'three';
import { rr, rnd, pick, setSeed } from '../textures.js';
import { groundHeight } from '../terrain.js';
import { prism, plate, steps, handrail } from '../route/shape.js';
import { on, at, word, shop, ac, tank } from '../route/parts.js';
import { LEAN } from '../lean.js';

export const lvl = (e, n) => groundHeight(e, n), full = !LEAN.on;
export const shade = (c, k) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();
export const near = (k, dx, dy, dz, ry, f) => { const m = k.m; k.m = at(k, dx, dy, dz, ry); f(); k.m = m; };
export const cyl = (k, mat, x, y, z, r, h, c, seg = 14, r2 = r) => { const g = new THREE.CylinderGeometry(r2, r, h, seg); g.translate(x, y + h / 2, z); k.add(mat, g, c); };
export const board = (S, k, x, y, z, w, h, t, o = {}) => word(S, k, x, y, z, w, h, t, { unlit: !o.lit, ...o });
export const art = (S, k, x, y, z, w, h, a, o = {}) => { k.box('metal', x - 0.05, y - 0.05, z - 0.14, w + 0.1, h + 0.1, 0.12, '#5b5751'); S.add(k.m, x, y, z, w, h, { art: a, ...o }); };
/** A window with somebody behind it: a pale pane by day, lit at night. */
export const lit = (S, k, x, y, z, w, h, c) => S.add(k.m, x, y, z, w, h, { word: ' ', art: 'word', bg: c || pick(['#a89c80', '#8f9a94', '#b5a67f', '#7f8f98']), sharp: 0.12 });
/** Rain streaks and dirt below a ledge. */
export const streak = (k, x0, x1, top, len, z, n, c = ['#6f685b', '#5d574c', '#857b69']) => { if (full) for (let i = 0; i < n * 0.6; i++) { const l = len * rr(0.12, 0.8); k.box('conc', rr(x0, x1), top - l, z + (i % 5) * 0.0012, rr(0.02, 0.09), l, 0.005, pick(c)); } };
/** A window kept light: dark opening, glass, bars, sill. */
export function pane(k, S, x, y, w, h, { frame = '#8f8a80', glass, nx = 2, sill, glow = 0.3, office } = {}, z = 0) { // office: nobody is there in the evening, so the panes do not light up by themselves
  k.box('dark', x - 0.05, y - 0.05, z, w + 0.1, h + 0.1, 0.035, frame); k.box(office ? 'panel' : 'glass', x, y, z + 0.02, w, h, 0.03, glass || pick(['#39444a', '#46525a', '#2f393f'])); for (let i = 1; i < nx; i++) k.box('paint', x + w * i / nx - 0.025, y, z + 0.055, 0.05, h, 0.02, frame);
  if (rnd() < glow) lit(S, k, x + (rnd() < 0.5 || nx < 2 ? 0 : w / nx) + 0.03, y + 0.03, z + 0.066, w / (nx < 2 ? 1 : nx) - 0.07, h - 0.06); if (sill) k.box('plaster', x - 0.12, y - 0.13, z, w + 0.24, 0.08, 0.14, sill);
}
const every = (L, o, bay, f) => { const n = o.n || Math.max(1, Math.round(L / (o.bay || bay))), w = L / n; for (let i = 0; i < n; i++) f(i * w, w, i, n); };

/** One storey on the wall that the kit's frame stands on: L wide, y its floor, h its height. */
export const ROW = {
  blank() {},
  shops(k, S, L, y, h, o, b) {
    const list = o.list || [0], n = list.length, bh = o.bh ?? 1, st = o.step ?? 0.32, W = L / n, H = Math.min(2.75, h - bh - st - 0.12); k.box('conc', 0, y - 0.9, -2.6, L, 0.9 + st, 2.75, '#9a9184'); k.box('plaster', 0, y + st + H, -2.6, L, h - st - H, 2.62, o.wall || b.wall);
    for (let i = 0; i <= n; i++) { const p = i === 0 || i === n ? 0.34 : 0.24; k.box('plaster', Math.max(0, Math.min(L - p, i * W - p / 2)), y + st, -2.6, p, H, 2.66, o.pier || shade(b.wall, 0.9)); }
    list.forEach((t, i) => { const x = i * W + 0.14, w = W - 0.28; if (t === 'glass') { k.box('dark', x, y + st, -1.6, w, H, 0.06, '#33383b'); lit(S, k, x + 0.1, y + st + 0.2, -1.5, w - 0.2, H - 0.4, pick(['#cfd3cf', '#d9cfb8', '#b9c7cd'])); for (let q = 0; q < 3; q++) k.box(q % 2 ? 'wood' : 'paint', x + 0.2 + q * w * 0.3, y + st, -1.2 - q * 0.1, w * 0.22, rr(0.8, 1.5), 0.4, pick(['#8b6f52', '#cfcac0', '#53606a', '#a03b34'])); for (const q of [0, 0.34, 0.66, 1]) k.box('acp', x + (w - 0.06) * q, y + st, -0.12, 0.06, H, 0.06, '#c9ccca'); k.box('acp', x, y + st + H - 0.1, -0.12, w, 0.08, 0.06, '#c9ccca'); k.box('glass', x + w * 0.34, y + st, -0.1, w * 0.32, H - 0.1, 0.02, '#5b6a70'); } else shop(k, x, y + st, w, H, t || false, 1.9); });
    (o.t || []).forEach((q, i) => { if (!q) return; const [t, k2, bg, fg, more] = q, x = i * W + 0.05, z = 0.14 + (i % 3) * 0.02; k.box('metal', x - 0.03, y + h - bh - 0.08, 0, W - 0.04, bh, 0.1 + (i % 3) * 0.02, '#4a4a4a'); S.add(k.m, x, y + h - bh - 0.05, z, W - 0.1, bh - 0.06, { t, k: k2 || undefined, bg: bg || '#dcd7ca', fg: fg || '#2b3a63', ...more }); });
    if (o.awn) { const g = new THREE.BoxGeometry(L, 0.04, 1.6); g.rotateX(0.3); g.translate(L / 2, y + st + H + 0.02, 0.72); k.add('sheet', g, o.awn); for (let x = 0.3; x < L; x += 3.4) k.tube('metal', [[x, y + st + H + 0.15, 0], [x, y + st + H - 0.18, 1.42]], 0.025, '#6f6a62', 5); }
  },
  win(k, S, L, y, h, o, b) {
    const ht = o.ht ?? Math.min(1.45, h - 1.3), sill = o.sill ?? 0.95; every(L, o, 3.2, (x, w, i) => { if (o.skip?.includes(i)) return; const W = o.w ?? Math.min(2, w * 0.56), a = x + (w - W) / 2; pane(k, S, a, y + sill, W, ht, { frame: o.frame || '#6b655c', glass: o.glass, nx: o.nx ?? Math.max(1, Math.round(W / 0.75)), sill: o.sillc || shade(b.trim || b.wall, 0.95), glow: o.glow, office: o.office });
      if (o.hood) k.box('plaster', a - 0.22, y + sill + ht + 0.1, 0, W + 0.44, 0.1, o.dep ?? 0.5, o.hood); if (o.box) for (const [X, Y, A, B] of [[a - 0.2, y + sill - 0.2, W + 0.4, 0.14], [a - 0.2, y + sill + ht + 0.06, W + 0.4, 0.14], [a - 0.2, y + sill - 0.2, 0.14, ht + 0.4], [a + W + 0.06, y + sill - 0.2, 0.14, ht + 0.4]]) k.box('plaster', X, Y, 0, A, B, o.dep ?? 0.4, o.box);
      if (rnd() < (o.ac ?? 0.16) && full) ac(k, a + W * 0.5, y + 0.16, 0.05); if (full && rnd() < 0.5) streak(k, a - 0.1, a + W + 0.1, y + sill - 0.12, 0.8, 0.012, 5); });
    if (o.shade) k.box('plaster', 0, y + sill + ht + 0.1, 0, L, 0.1, o.dep ?? 0.6, o.shade);
  },
  band(k, S, L, y, h, o) { const ht = o.ht ?? 1.5, s = o.sill ?? 0.9; k.box('glass', 0.15, y + s, 0, L - 0.3, ht, 0.05, o.glass || '#3a4850'); every(L, o, 1.5, (x, w, i) => { k.box('acp', Math.min(L - 0.2, x + 0.13), y + s, 0.03, 0.05, ht, 0.05, o.frame || '#c9ccca'); if (rnd() < 0.28) lit(S, k, x + 0.2, y + s + 0.05, 0.058, w - 0.1, ht - 0.1); void i; }); for (const q of [s - 0.08, s + ht]) k.box('acp', 0.1, y + q, 0, L - 0.2, 0.08, 0.1, o.frame || '#c9ccca'); },
  glass(k, S, L, y, h, o) { const nx = o.nx || Math.max(2, Math.round(L / 1.5)), ny = o.ny || 2, w = L / nx, H = h / ny, C = o.glass ? [o.glass, shade(o.glass, 1.12), shade(o.glass, 0.88)] : ['#2f4a63', '#36536d', '#2a4258']; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { k.box('glass', i * w, y + j * H, 0, w, H, 0.06, C[(i * 7 + j * 5 + Math.floor(rnd() * 2)) % 3]); if (j === ny - 1 && rnd() < 0.2) lit(S, k, i * w + 0.06, y + j * H + 0.05, 0.074, w - 0.12, H - 0.1, pick(['#6f8795', '#8c9da3', '#a39f8a'])); } for (let i = 0; i <= nx; i++) k.box('acp', Math.min(L - 0.05, i * w), y, 0.05, 0.05, h, 0.05, o.frame || '#8d9aa3'); for (let j = 0; j <= ny; j++) k.box('acp', 0, y + Math.min(h - 0.05, j * H), 0.05, L, 0.05, 0.045, o.frame || '#8d9aa3'); },
  gallery(k, S, L, y, h, o, b) {
    const d = o.in ?? 1.6, t = o.para || b.trim || b.wall; k.box('conc', 0, y - 0.1, 0, L, 0.2, d + 0.12, shade(t, 0.82)); near(k, 0, 0, 0, 0, () => every(L, o, 3.4, (x, w, i) => { if (rnd() < 0.55) pane(k, S, x + w * 0.5, y + 1, w * 0.38, 1.25, { glow: 0.35 }); k.box('wood', x + w * 0.14, y + 0.1, 0, w * 0.26, 2.05, 0.05, o.door || pick(['#4a5a68', '#5d4838', '#6d6a60'])); k.box('plaster', x, y, d - 0.3, 0.3, h, 0.3, o.col || b.wall); void i; })); k.box('plaster', L - 0.3, y, d - 0.3, 0.3, h, 0.3, o.col || b.wall);
    if (o.bars) { k.box('metal', 0, y + 1, d - 0.12, L, 0.06, 0.06, o.bars); for (let x = 0.1; x < L; x += 0.2) k.box('metal', x, y + 0.1, d - 0.1, 0.025, 0.92, 0.025, o.bars); } else { k.box('plaster', 0, y + 0.1, d - 0.12, L, 0.95, 0.12, t); streak(k, 0.1, L - 0.1, y + 1.02, 0.9, d + 0.001, L * 1.2); } k.box('plaster', 0, y + h - 0.45, d - 0.22, L, 0.45, 0.2, o.beam || t);
  },
  balc(k, S, L, y, h, o, b) { const d = o.d ?? 1.2, t = o.para || b.trim || b.wall; every(L, o, 4, (x, w) => { const W = w * (o.w ?? 0.7), a = x + (w - W) / 2; pane(k, S, a + W * 0.48, y + 0.85, W * 0.42, 1.35, { glow: 0.35, glass: o.glass }); k.box('wood', a + W * 0.1, y + 0.06, 0, W * 0.27, 2.1, 0.05, pick(['#5a4030', '#6d5443', '#4a4b48'])); k.box('plaster', a, y - 0.12, 0, W, 0.18, d, shade(t, 0.9)); if (o.bars) { for (const [X, A, D] of [[a, W, 1], [a, 0.05, 0], [a + W - 0.05, 0.05, 0]]) k.box('metal', X, y + 0.98, D ? d - 0.05 : 0, A, 0.05, D ? 0.05 : d, o.bars); for (let u = a; u < a + W; u += 0.17) k.box('metal', u, y + 0.06, d - 0.04, 0.025, 0.92, 0.025, o.bars); } else { k.box('plaster', a, y + 0.06, d - 0.1, W, 0.95, 0.1, t); for (const X of [a, a + W - 0.1]) k.box('plaster', X, y + 0.06, 0, 0.1, 0.95, d - 0.1, t); } if (full && rnd() < 0.22) for (let i = 0; i < 4; i++) k.box('paint', a + 0.2 + i * 0.45, y + 1.02 - rr(0.4, 0.7), d + 0.005, 0.36, rr(0.4, 0.7), 0.02, pick(['#b8473d', '#d9d2c4', '#4a6f95', '#c9a04a', '#5d8a6a'])); if (full && rnd() < 0.25) ac(k, a + W * 0.1, y + 2.25, 0.03); }); },
  fins(k, S, L, y, h, o, b) { k.box('glass', 0.2, y + 0.8, 0, L - 0.4, h - 1.1, 0.05, o.glass || '#3d484c'); k.box('plaster', 0, y - 0.05, 0, L, 0.3, (o.d ?? 0.6) * 0.7, shade(o.fin || b.trim || b.wall, 0.92)); every(L, o, 1.6, (x, w, i) => { k.box('plaster', x - 0.07, y, 0, 0.14, h, o.d ?? 0.6, o.fin || b.trim || b.wall); if (rnd() < 0.24) lit(S, k, x + 0.12, y + 0.85, 0.06, w - 0.24, h - 1.2); void i; }); k.box('plaster', L - 0.07, y, 0, 0.14, h, o.d ?? 0.6, o.fin || b.trim || b.wall); },
  sheet(k, S, L, y, h, o) { k.box('sheet', 0, y, 0, L, h, 0.07, o.c || '#6d5646'); every(L, o, 2.6, (x, w) => { k.box('dark', x + w * 0.3, y + h * 0.38, 0.05, w * 0.4, h * 0.3, 0.04, '#191817'); }); },
  open(k, S, L, y, h, o, b) { const d = o.in ?? 4; k.box('conc', 0, y - 0.12, -0.02, L, 0.22, d, o.slab || shade(b.wall, 0.85)); every(L, o, 4.4, (x) => k.box('plaster', x, y, d - 0.5, 0.36, h, 0.36, o.col || b.wall)); k.box('plaster', L - 0.36, y, d - 0.5, 0.36, h, 0.36, o.col || b.wall); if (o.para) k.box('plaster', 0, y + 0.1, d - 0.16, L, 0.9, 0.12, o.para); },
  panel(k, S, L, y, h, o, b) { const nx = o.nx || Math.max(1, Math.round(L / 1.5)), ny = o.ny || 2; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) k.box('clad', L * i / nx + 0.012, y + h * j / ny + 0.012, 0, L / nx - 0.024, h / ny - 0.024, 0.06, shade(o.c || b.wall, 0.94 + rnd() * 0.1)); },
};

/** Outline of a record in the frame of its own front: [x along the front, z toward the viewer]. */
export const local = (b) => { const [a, c] = b.p, L = Math.hypot(c[0] - a[0], c[1] - a[1]), u = [(c[0] - a[0]) / L, (c[1] - a[1]) / L]; return b.p.map(([e, n]) => [(e - a[0]) * u[0] + (n - a[1]) * u[1], (e - a[0]) * u[1] - (n - a[1]) * u[0]]); };
export const height = (o) => o.rows.reduce((s, r) => s + r[1], 0);

/** The building of one record. more(k, S, L, H, o, P) adds what only this one has, in the frame of the front. */
export function raised(k, S, b, h0, P, more) {
  const o = b.look, wall = o.wall, Q = local(b), N = b.p.length; setSeed(o.seed || 5000 + Math.round(Math.abs(b.p[0][0] * 7 + b.p[0][1] * 13))); let lo = 1e9; for (const p of b.p) lo = Math.min(lo, lvl(...p)); const L = on(k, b.p[0], b.p[1], h0), H = height(o), back = (d) => Q.map(([x, z]) => [x, Math.min(z, -d)]);
  let y = 0; if (h0 - lo > 0.1 && !o.nobase) prism(k, 'conc', back(0.02), Math.min(0, lo - h0) - 0.6, 0.02, '#8d857a');
  const M = { wall, trim: o.trim }; for (const [t, h, q = {}] of o.rows) { const d = t === 'shops' ? 2.62 : t === 'gallery' ? (q.in ?? 1.6) : t === 'open' ? (q.in ?? 4) : (q.in || 0), hollow = t === 'open' && !q.in; if (!hollow) prism(k, 'plaster', q.out ? Q.map(([x, z]) => [x, z > -0.5 ? z + q.out : z]) : back(d), y, y + h, q.wall || wall); else { k.box('conc', 0.2, y, -9, L - 0.4, h, 0.2, '#4d4842'); }
    near(k, 0, 0, t === 'shops' ? 0 : -d + (q.out || 0), 0, () => ROW[t](k, S, L, y, h, q, { ...M, wall: q.wall || wall })); if (q.line) k.box('plaster', -0.05, y - 0.1, -d + (q.out || 0), L + 0.1, 0.22, 0.34, q.line); y += h; }
  if (full && o.age !== 0) streak(k, 0.2, L - 0.2, H - 0.1, 1.6, 0.011, L * (o.age ?? 0.8));
  // the other walls
  const m0 = k.m; for (let i = 1; i < N; i++) { const a = b.p[i], c = b.p[(i + 1) % N], w = Math.hypot(c[0] - a[0], c[1] - a[1]), way = o.walls?.[i] || (i === 1 || i === N - 1 ? o.side || 'win' : 'blank'); if (w < 2.5 || way === 'blank') continue; on(k, a, c, h0); let v = 0; for (const [t, h, q = {}] of o.rows) { const d = q.out || 0; if (way === 'same' && !['shops', 'gallery', 'open'].includes(t)) near(k, 0, 0, 0.004, 0, () => ROW[t](k, S, w, v, h, { ...q, n: undefined, bay: q.bay || (q.n ? L / q.n : undefined) }, { ...M, wall: q.wall || wall })); else if (!['shops', 'blank', 'open', 'sheet'].includes(t)) near(k, 0, 0, 0.004, 0, () => ROW.win(k, S, w, v, h, { bay: 4.2, w: 1.4, hood: q.hood || o.trim, frame: q.frame, ac: 0.2 }, M)); void d; v += h; } if (full) streak(k, 0.2, w - 0.2, H - 0.05, 2.4, 0.011, w * 0.9); }
  k.m = m0;
  // roof
  if (o.roof === 'hip') { const x0 = -0.7, x1 = L + 0.7, z1 = 0.7, z0 = Math.min(...Q.map((q) => q[1])) - 0.7, D = z1 - z0, up = Math.min(3.6, D * 0.3), c = o.roofc || '#ffffff', r = Math.min(D / 2, (x1 - x0) / 2 - 0.4), zc = (z0 + z1) / 2, T = [[x0 + r, H + up, zc], [x1 - r, H + up, zc]]; const face = (...p) => { const g = new THREE.BufferGeometry(), v = [], u = [], q = p.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2]; for (const i of q) { v.push(...p[i]); u.push(p[i][0] + p[i][2], p[i][1] * 1.8); } g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.computeVertexNormals(); k.add('tile', g, c); }; face([x0, H, z1], [x1, H, z1], T[1], T[0]); face([x1, H, z0], [x0, H, z0], T[0], T[1]); face([x0, H, z0], [x0, H, z1], T[0]); face([x1, H, z1], [x1, H, z0], T[1]); k.box('wood', x0, H - 0.12, z1 - 0.08, x1 - x0, 0.14, 0.08, '#5b4436'); }
  else if (o.roof !== 'none') {
    prism(k, 'conc', Q, H, H + 0.1, '#8f897d'); const p = o.parapet ?? 0.9; if (p) for (let i = 0; i < N; i++) { const a = Q[i], c = Q[(i + 1) % N], w = Math.hypot(c[0] - a[0], c[1] - a[1]); near(k, a[0], H, a[1], -Math.atan2(c[1] - a[1], c[0] - a[0]), () => k.box('plaster', 0, 0, -0.16, w, p, 0.16, o.paraC || shade(wall, 0.96))); }
    const cx = Q.reduce((s, q) => s + q[0], 0) / N, cz = Q.reduce((s, q) => s + q[1], 0) / N, D = -Math.min(...Q.map((q) => q[1]));
    if (o.roof === 'sheet') { const up = o.up ?? 2.6, c = o.roofc || '#6f7a80'; for (let x = 0.2; x <= L; x += (L - 0.4) / Math.max(1, Math.round(L / 4.5))) for (const z of [-0.25, -D + 0.3]) k.box('metal', x - 0.04, H, z, 0.08, up, 0.08, '#6b665f'); const g = new THREE.BoxGeometry(L + 1.2, 0.05, D + 1.4); g.rotateX(0.09); g.translate(L / 2, H + up + 0.12, -D / 2); k.add('sheet', g, c); if (o.dim !== 0) k.box('dark', 0.6, H, -D + 0.8, L - 1.2, up - 0.3, 0.05, '#3a3733'); }
    else if (o.tanks !== 0 && L > 7) { k.box('plaster', cx - 1.7, H, cz - 2, 3.4, 2.5, 3.8, shade(wall, 0.94)); for (let i = 0; i < (o.tanks ?? 2); i++) tank(k, cx + 2.8 + i * 1.5, H + 0.1, cz + rr(-1, 1), 0.6, 1.3); }
  }
  for (const [x, by, w, h, t, q = {}] of o.boards || []) if (q.art && q.art !== 'word') art(S, k, x, by, q.z ?? 0.2, w, h, q.art, q); else board(S, k, x, by, q.z ?? 0.2, w, h, t, q);
  // steps down to the footpath where the floor lies higher than the ground before it
  if (o.steps) { const [x, w, d = 1.4, c = '#a59c8e'] = o.steps, g = Math.min(...[x, x + w].map((q) => { const v = new THREE.Vector3(q, 0, d + 0.4).applyMatrix4(k.m); return lvl(v.x, -v.z); })) - h0, up = o.rows[0][2]?.step ?? 0.3; steps(k, 'conc', x, w, 0.12 + d, g, 0.12, up, c); }
  // a few short steps before a shop whose floor lies high: that there is a way up is certain, its place and size are estimated
  else if (o.rows[0]?.[0] === 'shops' && o.doorsteps !== false) { const q = o.rows[0][2] || {}, n = (q.list || []).length, up = q.step ?? 0.3, w = L / Math.max(1, n); for (let i = 0; i < n; i++) if (q.list[i] && (i + (o.seed || 0)) % 2 === 0) { const x = i * w + w / 2 - 0.65, v = new THREE.Vector3(x + 0.65, 0, 0.7).applyMatrix4(k.m), g = lvl(v.x, -v.z) - h0, H2 = up - g; if (H2 < 0.36 || H2 > 1.6) continue; const d = Math.min(1.1, Math.max(1, Math.round(H2 / 0.19)) * 0.24); steps(k, 'conc', x, 1.3, 0.1 + d, g, 0.1, up, pick(['#a59c8e', '#968e81', '#8f8172'])); } }
  more?.(k, S, L, H, o, P); return { L, H };
}
void plate; void handrail; void cyl;
