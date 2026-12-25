// Storeys that only one or two of the old houses of State Bank have, added to the list of kinds in statebank.rows.kit.js, and roofs over outlines that are not square.
// Which line of the survey each is drawn after stands with it; sizes by eye, estimated to about 0.3 m.
import * as THREE from 'three';
import { rr, rnd, pick } from '../textures.js';
import { arch, plate, trim, hexa, steps } from '../route/shape.js';
import { shop } from '../route/parts.js';
import { near, shade, board } from './mgroad.kit.js';
import { ROW, pl, stain, pane, leafOf, glow, tube, unit, rail, shutter, LEAF } from './statebank.rows.kit.js';

Object.assign(ROW, {
  /** Upper floor of dark wood with ochre posts (W8, heading 325). */
  timber(k, S, L, y, h, o) {
    const n = o.n, w = L / n, c = o.c; k.box('paint', 0, y, 0, L, h, 0.05, c); for (let x = 0.15; x < L; x += 0.19) pl(k, 'paint', x, y + 0.1, 0.0505 + 0.0125, 0.02, 0.72, shade(c, 0.6)); k.box('paint', 0, y + 0.86, 0, L, 0.09, 0.14, o.post); k.box('paint', 0, y + h - 0.32, 0, L, 0.12, 0.14, o.post); k.box('paint', 0, y, 0, L, 0.14, 0.16, shade(o.post, 0.8));
    for (let i = 0; i <= n; i++) k.box('paint', Math.min(L - 0.13, Math.max(0, i * w - 0.065)), y + 0.14, 0, 0.13, h - 0.2, 0.17, o.post);
    for (let i = 0; i < n; i++) { const x = i * w + 0.1, W = w - 0.2; if (i % 4 === 2) { for (const q of [0, 0.5]) leafOf(k, x + W * q + 0.01, y + 0.98, W / 2 - 0.02, h - 1.32, 0.08, '#5d4a3a'); continue; } pl(k, 'panel', x, y + 0.96, 0.066, W, h - 1.3, pick(['#2b2723', '#33302b', '#272523'])); for (let q = 1; q < 4; q++) k.box('paint', x + W * q / 4 - 0.015, y + 0.96, 0.05, 0.03, h - 1.3, 0.05, '#7d6236'); k.box('paint', x, y + 0.96 + (h - 1.3) * 0.62, 0.05, W, 0.03, 0.051, '#7d6236'); if (rnd() < 0.1) glow(S, k, x + 0.02, y + 1, 0.0785, W * 0.45, h * 0.3); }
  },
  /** Plates of aluminium over two storeys with tall strips of glass (W20, heading 340). */
  clad(k, S, L, y, h, o, b) {
    const n = o.strips, sw = 1.7, gap = (L - n * sw) / (n + 1), ny = 6; k.box('dark', 0, y, 0, L, h, 0.06, '#54585a');
    for (let i = 0; i <= n; i++) { const x0 = i * (gap + sw), nx = Math.round(gap / 1.25); for (let a = 0; a < nx; a++) for (let c = 0; c < ny; c++) pl(k, 'clad', x0 + a * gap / nx + 0.015, y + c * h / ny + 0.015, 0.0745, gap / nx - 0.03, h / ny - 0.03, shade(b.wall, rr(0.9, 1.05))); if (i === n) break; const x = x0 + gap; k.box('acp', x - 0.06, y - 0.05, 0.02, 0.06, h + 0.05, 0.14, '#8a8e90'); k.box('acp', x + sw, y - 0.05, 0.02, 0.06, h + 0.05, 0.14, '#8a8e90'); for (let c = 0; c < 8; c++) { for (const q of [0, 1]) pl(k, 'panel', x + q * sw / 2 + 0.02, y + c * h / 8 + 0.02, 0.0745, sw / 2 - 0.04, h / 8 - 0.04, shade('#36424a', rr(0.85, 1.15))); if (rnd() < 0.05) glow(S, k, x + 0.04, y + c * h / 8 + 0.04, 0.0885, sw / 2 - 0.08, h / 8 - 0.08); } }
    k.box('acp', 0, y - 0.1, 0, L, 0.16, 0.2, '#9a9ea0');
  },
  /** Way into the hotel: steps, wooden doors with glass, a lit board, a narrow shop beside it (W20 to W22). */
  porch(k, S, L, y, h, o, b) {
    const W = L * 0.55, H = 2.75, z = -2.2; k.box('conc', 0, y - 0.9, -2.6, L, 1.2, 2.7, '#a59b8c'); k.box('plaster', 0, y + 0.3 + H, -2.6, L, h - 0.3 - H, 2.6, b.wall); for (const [x, w] of [[0.002, 0.34], [W, 0.3], [L - 0.302, 0.3]]) k.box('plaster', x, y + 0.3, -2.6, w, H, 2.64, shade(b.trim, 1.15)); k.box('plaster', 0.34, y + 0.3, z - 0.1, W - 0.34, H, 0.1, '#e0d5b8');
    for (const q of [0, 1]) { const x = 0.75 + q * 0.95; k.box('paint', x, y + 0.31, z, 0.9, 2.1, 0.06, '#6a4530'); pl(k, 'panel', x + 0.14, y + 1.15, z + 0.075, 0.62, 1.05, '#7f8a88'); k.box('metal', x + (q ? 0.06 : 0.8), y + 1.15, z + 0.06, 0.03, 0.5, 0.05, '#c9b26a'); } glow(S, k, 0.8, y + 2.52, z + 0.014, 1.75, 0.36, '#dfe8ec'); tube(S, k, 0.9, y + 2.95, -0.8, 1.3); k.box('paint', W - 0.75, y + 0.31, -1.9, 0.5, 1.05, 1.2, '#5a3f30');
    steps(k, 'conc', 0.34, W - 0.4, 0.95, y - 0.3, 0.12, y + 0.3, '#b3a998'); board(S, k, 0.12, y + h - 0.95, 0.16, W + 0.05, 0.85, o.t, { word2: o.k, bg: o.bg, bg2: o.bg, fg: o.fg, fg2: o.fg, split: 0.6, lit: true }); const [t, q] = o.side, x = W + 0.3, w = L - 0.3 - x; shop(k, x, y + 0.3, w, H, t, 1.6); tube(S, k, x + 0.2, y + 0.2 + H, -0.9, 0.9); board(S, k, W + 0.22, y + h - 0.95, 0.18, L - W - 0.27, 0.85, q.t, { word2: q.k, bg: q.bg, bg2: q.bg, fg: q.fg, fg2: q.fg, split: 0.62, lit: q.lit });
  },
  /** Open stair that crosses the front in a zigzag behind sloping grey walls, one turn to a floor, rooms beside it (S2, heading 345). The row stands 1.5 m back, so the stair has its own depth. */
  zigzag(k, S, L, y, h, o, b) {
    const a = 0.2, c = L * 0.6, D = 1.5, G = '#8f918f', m = (a + c) / 2, r = 1.05; k.box('plaster', 0, y, 0, a, h, D - 0.002, b.wall); k.box('plaster', c, y, 0, L - c, h, D - 0.002, b.wall); pl(k, 'plaster', a, y, 0.013, c - a, h, shade(b.wall, 0.72)); k.box('paint', a + 0.35, y + 0.12, 0.014, 0.9, 2.05, 0.05, pick(LEAF));
    // floor landing on the left, half landing on the right, two flights between them: the back one up to the right, the front one up to the left
    const F = (x0, y0, x1, y1, z0, z1, t, up, col) => hexa(k, 'plaster', [[x0, y0 - t, z1], [x0, y0 + up, z1], [x0, y0 + up, z0], [x0, y0 - t, z0]], [[x1, y1 - t, z1], [x1, y1 + up, z1], [x1, y1 + up, z0], [x1, y1 - t, z0]], col);
    k.box('conc', a, y - 0.12, 0, r, 0.2, D - 0.06, '#7d7a74'); k.box('conc', c - r, y + h / 2 - 0.12, 0, r, 0.2, D - 0.06, '#7d7a74');
    F(a + r, y + 0.08, c - r, y + h / 2 + 0.08, 0.08, 0.7, 0.16, 0, '#76736d'); F(c - r, y + h / 2 + 0.08, a + r, y + h + 0.08, 0.76, 1.36, 0.16, 0, '#7d7a74');
    F(c - r, y + h / 2, a + r, y + h, 1.36, D - 0.004, 0.18, 0.98, G); k.box('plaster', c - r, y + h / 2 - 0.18, D - 0.144, r, 1.16, 0.14, G); k.box('plaster', a, y - 0.18, D - 0.144, r, 1.16, 0.14, G); F(a + r, y, c - r, y + h / 2, 0.7, 0.76, 0.1, 0.9, shade(G, 0.8));
    stain(k, G, a + 0.03, a + r - 0.02, y + 0.97, 1, D + 0.0135, { dark: 0.55, step: 0.18 }); stain(k, G, c - r + 0.02, c - 0.03, y + h / 2 + 0.97, 1, D + 0.0135, { dark: 0.55, step: 0.18 }); void m; if (rnd() < 0.7) glow(S, k, c - r + 0.2, y + h - 0.4, 0.03, 0.6, 0.05, '#f2f7fa');
    near(k, 0, 0, D, 0, () => { const x = c + 0.45, w = L - c - 0.9; pane(k, S, x, y + 0.95, w, 1.4, { nx: 3, frame: '#d2cdc0', sill: '#8b8d8b', hood: '#8b8d8b', wall: b.wall }); if (rnd() < 0.5) unit(k, x + 0.3, y + 0.12, 0, b.wall); });
  },
  /** Windows with round heads, a moulding round them, wooden leaves below a fan of glass (S2, S3, film 4:03). */
  arches(k, S, L, y, h, o, b) { const n = o.n, w = o.w, y0 = y + 0.75, H = 2; for (let i = 0; i < n; i++) { const x = (i + 0.5) * L / n - w / 2; plate(k, 'plaster', arch(x - 0.16, y0 - 0.02, w + 0.32, H + 0.18), -0.02, 0.05, b.trim); plate(k, 'dark', arch(x, y0, w, H), 0.02, 0.064, '#241f1b'); trim(k, 'plaster', x - 0.08, y0, w + 0.16, H + 0.08, 0.06, 0.05, shade(b.trim, 0.92)); const s = H - w / 2 - 0.05; for (const q of [0, 1]) { if (i === 1 && q) { pl(k, 'panel', x + w / 2 + 0.03, y0 + 0.03, 0.078, w / 2 - 0.05, s - 0.05, '#2f3230'); continue; } leafOf(k, x + q * w / 2 + 0.02, y0 + 0.02, w / 2 - 0.04, s, 0.09, '#5f6a58'); } for (let q = 1; q < 4; q++) { const t = Math.PI * q / 4; k.tube('paint', [[x + w / 2, y0 + H - w / 2, 0.085], [x + w / 2 + Math.cos(t) * w * 0.48, y0 + H - w / 2 + Math.sin(t) * w * 0.48, 0.085]], 0.022, '#d2c39c', 4); } k.box('paint', x, y0 + s + 0.02, 0.06, w, 0.06, 0.06, '#d2c39c'); k.box('plaster', x - 0.24, y0 - 0.16, -0.02, w + 0.48, 0.13, 0.22, b.trim); stain(k, b.wall, x - 0.3, x + w + 0.3, y0 - 0.16, 0.6, 0.0135, { dark: 0.4 }); } },
  /** Balcony in one band round the corner: it runs along the front and the west side (S3, heading 20). */
  wide(k, S, L, y, h, o, b) {
    const D = 14.8, d = 1.15, t = b.trim; k.box('plaster', -d, y - 0.16, -D, L + d, 0.2, D + d, shade(t, 0.82));
    const face = (w, z, over) => { k.box('plaster', over ? -d : 0, y + 0.04, z - 0.11, w + (over ? d : 0), 1.02, 0.11, t); k.box('plaster', (over ? -d : 0) - 0.03, y + 1.06, z - 0.15, w + (over ? d : 0) + 0.06, 0.07, 0.2, '#c9c6ba'); stain(k, t, over ? -d + 0.02 : 0.02, w - 0.02, y + 1.04, 1.05, z + 0.0135, { dark: 0.5, step: 0.3 }); };
    face(L, d, true); near(k, 0, 0, -D, -Math.PI / 2, () => face(D + d - 0.002, d, false)); k.box('plaster', L - 0.11, y + 0.04, 0, 0.11, 1.02, d - 0.11, t);
    const back = (w) => { const n = Math.round(w / 3.3); for (let i = 0; i < n; i++) { const x = i * w / n; k.box('paint', x + 0.45, y + 0.06, -0.02, 0.9, 2.05, 0.06, pick(LEAF)); pane(k, S, x + 1.65, y + 0.95, w / n - 2.05, 1.2, { nx: 2, lit: 0.12, frame: '#8a857a' }); } stain(k, b.wall, 0.05, w - 0.05, y + h - 0.17, 0.9, 0.0145, { dark: 0.42 }); }; back(L); near(k, 0, 0, -D, -Math.PI / 2, () => back(D));
    for (const [x, z] of [[-d + 0.02, d - 0.27], [L * 0.5, d - 0.27], [L - 0.28, d - 0.27], [-d + 0.02, -D * 0.5]]) k.box('plaster', x, y + 0.04, z, 0.25, h - 0.2, 0.25, '#cfccc0');
  },
  /** Verandah of a low tiled house: wooden posts, low wall, doors (M12, heading 20). */
  verandah(k, S, L, y, h, o, b) { const d = o.in, n = o.n, w = L / n; k.box('conc', 0, y - 0.9, 0, L, 1.05, d, '#8f8171'); for (let i = 0; i <= n; i++) { const x = Math.min(L - 0.16, i * w); k.box('paint', x, y + 0.15, d - 0.18, 0.16, h - 0.2, 0.16, '#5a4636'); k.box('plaster', x - (i && i < n ? 0.08 : 0), y + 0.15, d - 0.26, 0.32, 0.8, 0.26, shade(b.wall, 0.92)); } for (let i = 0; i < n; i++) { if (i !== 2) k.box('plaster', i * w + 0.24, y + 0.15, d - 0.2, w - 0.4, 0.55, 0.14, b.wall); if (i % 2) pane(k, S, i * w + 0.9, y + 1.05, w - 1.8, 1.5, { nx: 3, leaf: ['#4f6470', 0.6], bars: '#4a4844', lit: 0.2 }); else k.box('paint', i * w + w / 2 - 0.55, y + 0.15, -0.02, 1.1, 2.2, 0.07, '#5a4030'); } },
});

/** Tiled roof over any outline Q ([x, z] in the frame of the front): each edge of the eaves is joined to the nearer end of the ridge a-b. */
export function anyroof(k, Q, H, up, a, b, c, over = 0.6) {
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], E = Q.map(([x, z]) => { const l = Math.hypot(x - m[0], z - m[1]); return [x + (x - m[0]) / l * over, z + (z - m[1]) / l * over]; }), N = E.length, to = (p) => (Math.hypot(p[0] - a[0], p[1] - a[1]) <= Math.hypot(p[0] - b[0], p[1] - b[1]) ? a : b);
  for (let i = 0; i < N; i++) { const p = E[i], q = E[(i + 1) % N], s = to(p), t = to(q), V = [[p[0], H, p[1]], [q[0], H, q[1]], [t[0], H + up, t[1]], ...(s === t ? [] : [[s[0], H + up, s[1]]])], T = V.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2], g = new THREE.BufferGeometry(), o = new THREE.Vector3(...V[0]), ex = new THREE.Vector3(...V[1]).sub(o).normalize(), uv = T.flatMap((j) => { const w = new THREE.Vector3(...V[j]).sub(o), u = w.dot(ex); return [u, w.addScaledVector(ex, -u).length()]; }); g.setAttribute('position', new THREE.Float32BufferAttribute(T.flatMap((j) => V[j]), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); k.add('tile', g, shade(c, rr(0.94, 1.05)));
    k.tube('tile', [[p[0], H + 0.03, p[1]], [s[0], H + up + 0.02, s[1]]], 0.09, shade(c, 0.82), 5); k.tube('paint', [[p[0], H - 0.05, p[1]], [q[0], H - 0.05, q[1]]], 0.06, '#4a3a2e', 4); const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute([q[0], H - 0.02, q[1], p[0], H - 0.02, p[1], m[0], H - 0.02, m[1]], 3)); g2.computeVertexNormals(); k.add('paint', g2, '#4a3a2e'); }
  k.tube('tile', [[a[0], H + up + 0.03, a[1]], [b[0], H + up + 0.03, b[1]]], 0.11, shade(c, 0.82), 6);
}
/** Small gable standing on the front slope of a tiled roof. */
export function gablet(k, x, w, H, up, back, wall, c) { plate(k, 'plaster', [[x - w / 2, H - 0.1], [x + w / 2, H - 0.1], [x + w / 2, H + 0.15], [x, H + up], [x - w / 2, H + 0.15]], 0.25, 0.42, wall); plate(k, 'dark', [[x - 0.22, H + 0.32], [x + 0.22, H + 0.32], [x, H + 0.32 + up * 0.3]], 0.42, 0.434, '#2b2723'); const l = Math.hypot(w / 2 + 0.25, up), a = Math.atan2(up - 0.15, w / 2); for (const s of [-1, 1]) { const g = new THREE.BoxGeometry(l, 0.07, back + 0.4); g.rotateZ(-s * a); g.translate(x + s * Math.cos(a) * l / 2, H + up - Math.sin(a) * l / 2 + 0.05, 0.6 - (back + 0.4) / 2); k.add('tile', g, shade(c, 0.94)); } k.tube('tile', [[x, H + up + 0.08, 0.6], [x, H + up + 0.08, 0.2 - back]], 0.08, shade(c, 0.8), 5); }
void rail; void shutter;
