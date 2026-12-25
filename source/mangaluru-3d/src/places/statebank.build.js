// The houses of State Bank and of the streets round the new Central Market. Most fronts are lists of storeys in statebank.data.js (`look`), drawn by mgroad.kit.js; here stands what a list cannot say:
// the market block, the water tank, gables, arches, hoardings on roofs. The street with the bus stand is in statebank.street.js.
// Coarse so far: place, size, floors and colours; sizes good to about 1 m along the street and one floor in height. Read from Street View of May 2025 and films of 2025 and 2026 (src/places/statebank.records.js).
import * as THREE from 'three';
import { rr, pick, setSeed } from '../textures.js';
import { arch, plate, prism } from '../route/shape.js';
import { on, mast, win } from '../route/parts.js';
import DATA from './statebank.data.js';
import { raised, near, board, cyl, streak, local } from './mgroad.kit.js';
import { gabled, long, hoarding } from './clocktower.shapes.js';
import { GROUPS } from './statebank.street.js';
import { MODELS as MAIDAN } from './statebank.maidan.build.js';
import { MODELS as MALL } from './statebank.mall.build.js';
import { MODELS as MARKET } from './statebank.market.build.js';
import { withSides } from './statebank.side.js';
import { MODELS as ROWS_MODELS } from './statebank.rows.build.js';

const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), mid = (p) => [0, 1].map((i) => p.reduce((s, q) => s + q[i], 0) / p.length);
/** Every side of an outline in turn: f(length, number), the kit standing at its first corner, z to the outside. */
const sides = (k, p, h, f) => p.forEach((a, i) => { const b = p[(i + 1) % p.length]; f(on(k, a, b, h), i, a, b); });
const shrink = (p, d) => { const c = mid(p); return p.map((q) => { const l = len(q, c), t = Math.max(0.2, 1 - d / l); return [c[0] + (q[0] - c[0]) * t, c[1] + (q[1] - c[1]) * t]; }); };

/** Water tank: round shaft that widens into a bowl, over it a grey ring of concrete 5 m high with rods standing out at the top, all of it in dense brown scaffolding from the ground to the ring (S1 1vOg_-Lie8_S3kEjR5YCwA, heading 110, May 2025, measured in the picture on 24 December 2026: 37 m high, ring 28 m across, shaft 17.6 m). Only a few strips of net hang on it, green on the left, blue and green on the right; which ones is estimated. Whether the scaffold still stands: film of 12 September 2026. */
function tank(k, S, b, h0) {
  const c = mid(b.p), H = 24.5, T = 32, TOP = 37.2, cy = (r0, r1, y0, y1, col, n = 48) => { const g = new THREE.CylinderGeometry(r1, r0, y1 - y0, n, 1, true); g.translate(0, (y0 + y1) / 2, 0); k.add('conc', g, col); }; k.frame(c[0], h0, c[1]);
  cy(8.8, 8.8, -1, H, '#94806f'); const bowl = Array.from({ length: 7 }, (_, i) => { const t = i / 6; return [8.8 + 5.4 * Math.sin(t * Math.PI / 2) ** 1.15, H + (T - H) * (1 - Math.cos(t * Math.PI / 2)) ** 0.8]; }); for (let i = 1; i < bowl.length; i++) cy(bowl[i - 1][0], bowl[i][0], bowl[i - 1][1], bowl[i][1], ['#94796a', '#9a8172', '#8f7667'][i % 3]);
  cy(14.4, 14.4, T, TOP, '#a19a8f'); cyl(k, 'conc', 0, TOP - 0.3, 0, 14.4, 0.3, '#a8a196', 48); for (const [y, r, h, col] of [[T - 0.15, 14.6, 0.3, '#8d8479'], [T + 2.4, 14.46, 0.12, '#8a8379'], [TOP - 0.25, 14.62, 0.3, '#b0a99e']]) cy(r, r, y, y + h, col); for (let i = 0; i < 60; i++) { const a = i / 60 * 6.2832, x = Math.cos(a), z = Math.sin(a); k.tube('metal', [[x * 14.2, TOP, z * 14.2], [x * 14.2, TOP + rr(0.7, 1.5), z * 14.2]], 0.03, '#6a4a3a', 3); if (i % 2) near(k, 0, 0, 0, a, () => k.box('conc', -0.5, T + rr(0, 1.5), 14.41, rr(0.2, 0.9), rr(1.4, 3.4), 0.01, pick(['#8b857b', '#948d82', '#aaa398', '#7f786d']))); }
  // boards of the shell: fine lines round the shaft and up it
  for (let y = 1.2; y < H; y += 1.2) cy(8.83, 8.83, y, y + 0.07, '#75604f', 40); for (let i = 0; i < 40; i++) near(k, 0, 0, 0, i / 40 * 6.2832, () => k.box('conc', -0.04, 0, 8.8, 0.08, H, 0.03, '#7a6452'));
  // scaffold: three rings of uprights, rails every 1.6 m, struts, planks
  const N = 44, P = (i, r) => [Math.cos(i / N * Math.PI * 2) * r, Math.sin(i / N * Math.PI * 2) * r], RINGS = [[15, TOP - 3.4], [13, T - 1.6], [10.8, 27]], WOOD = ['#5f4a3a', '#6d5543', '#54443a', '#765f4c'];
  RINGS.forEach(([r, up], q) => { for (let i = 0; i < N; i++) { const [x, z] = P(i, r), [x2, z2] = P(i + 1, r); if (q < 2 || i % 2) k.tube('metal', [[x, -0.5, z], [x, up + ((i * 7) % 5) * 0.2, z]], 0.05, WOOD[i % 4], 4); for (let y = 1.6 + q * 0.4; y < up; y += q ? 3.2 : 1.6) k.tube('metal', [[x, y, z], [x2, y, z2]], 0.036, WOOD[(i + 1) % 4], 3); if (!q && i % 3 === 0) for (let y = i % 2; y < up - 5; y += 5) { const [x3, z3] = P(i + 2, r); k.tube('metal', [[x, y, z], [x3, y + 5, z3]], 0.034, WOOD[2], 3); } if (q) { const [xo, zo] = P(i, RINGS[q - 1][0]); for (let y = 3.2; y < up; y += 6.4) k.tube('metal', [[x, y, z], [xo, y, zo]], 0.032, WOOD[0], 3); } } });
  for (let y = 3.3; y < T; y += 3.2) for (let i = 0; i < N; i++) if ((i * 5 + Math.round(y) * 3) % 11 > 3) near(k, 0, 0, 0, i / N * Math.PI * 2, () => k.box('wood', -0.98, y, 13.05, 1.96, 0.05, rr(0.6, 1.4), pick(['#8a7354', '#7b6549', '#6d5a44'])));
  // nets: [share of the way round from the east by the north, height, width, length, colour]
  for (const [t, y, w, h, col] of [[0.44, 24, 2.6, 3, '#3f7d68'], [0.455, 9, 1.8, 6, '#3f7d68'], [0.415, 26.5, 3.4, 1.4, '#46836d'], [0.36, 3, 3, 4, '#47806c'], [0.215, 17, 1.6, 14, '#3b6a8a'], [0.205, 4, 1.8, 11, '#3f7d68'], [0.23, 29, 1.4, 5, '#2f62a5']]) near(k, 0, 0, 0, t * 6.2832 + Math.PI / 2, () => k.box('sheet', -w / 2, y, 15.08, w, h, 0.012, col)); void S;
}
/** Row of round-headed openings with a sill, one storey. */
const arches = (k, L, y, h, n, w, c = '#e0d6bd') => { for (let i = 0; i < n; i++) { const x = (i + 0.5) * L / n - w / 2; plate(k, 'plaster', arch(x - 0.14, y + 0.35, w + 0.28, h - 0.65), 0, 0.05, c); plate(k, 'dark', arch(x, y + 0.45, w, h - 0.9), 0.05, 0.07, '#2b2723'); } };
const gablefront = (n, up, o) => (k, S, L, H) => { for (let i = 0; i < n; i++) gabled(k, i * L / n, (i + 1) * L / n, 10, H, up, o); };

const EXTRA = {
};
export const MODELS = withSides({ sbtank: (k, S, b, h0) => tank(k, S, b, h0), ...Object.fromEntries(DATA.buildings.filter((b) => b.look).map((b) => [b.id, (k, S, r, h0, P) => { raised(k, S, r, h0, P, EXTRA[b.id]); GROUPS[b.id]?.(k, S, P); }])), ...ROWS_MODELS, ...MAIDAN, ...MALL, ...MARKET });
void win; void pick; void shrink;
