// Lobo Prabhu Court, the building: two wings of six floors with a slot between them, white-railed balconies, recesses between two rooms, glazing put in flat by flat.
// Outside only, and the open landings as far as the lane shows them [L5 L6]. Every size: lobo.data.js. Letters in square brackets name the picture a thing was copied from.
import * as THREE from 'three';
import { rr, rnd, pick } from '../textures.js';
import { ac, turnedTank } from './lobo.parts.js';
import { block, plain, north, south, east, west, drip, W, Hx, wire } from './lobo.kit.js';
import { WEST, EAST, BACK, LINK, SLABS, ROOF, OUT, BAYS, NORTH, FILL, SPLIT, EASTF, EASTBAY, SOUTH, SOUTHBAY, TANKS, GLAZED, ACS, PIPES, FLOOR } from './lobo.data.js';

const WALL = '#a09c89', WARM = '#bb9f80', EDGE = '#dcd4bf', FASCIA = '#aba590', WHITE = '#f3f0e6', D = BAYS.deep, TOPS = [FLOOR + 0.2, ...SLABS];
const FR = { brown: '#5b3a2a', dark: '#23262a', white: '#dcdad2', slats: '#2b2f33', open: '#4a3024', grille: '#cfc9b9' };
/** One window as the flats have them. */
function pane(k, x, y, w, h, kind, z = 0.01) {
  const f = FR[kind], bar = (a, b, c, d, t = 0.05, c1 = f) => k.box('metal', a, b, z + 0.02, c, d, t, c1), glass = kind === 'white' ? pick(['#5d6a6c', '#6c7674', '#50595d']) : pick(['#2b3236', '#343b3d', '#3a4245']);
  k.box('dark', x, y, z - 0.04, w, h, 0.045, '#17191b'); const n = kind === 'brown' ? 2 : w > 1.6 ? 3 : 2;
  if (kind === 'slats') { for (let q = y + 0.03; q < y + h - 0.06; q += 0.1) k.box('glass', x + 0.03, q, z + 0.03, w - 0.06, 0.085, 0.012, pick(['#4d5a60', '#3d474d', '#5c686c']), [0.5, 0, 0]); for (let i = 0; i <= 2; i++) bar(x + (w - 0.04) * i / 2, y, 0.04, h); bar(x, y, w, 0.04); bar(x, y + h - 0.04, w, 0.04); return; }
  if (kind === 'open') { // timber casements, both leaves standing open [L6 L4]
    for (const [a, s] of [[x, 1], [x + w, -1]]) { const m = k.m, o = rr(1.7, 2.3) * s; k.m = m.clone().multiply(new THREE.Matrix4().makeTranslation(a, 0, z + 0.04)).multiply(new THREE.Matrix4().makeRotationY(-o)); const q = s > 0 ? 0 : -w / 2; k.box('glass', q + 0.04, y + 0.04, 0, w / 2 - 0.08, h - 0.08, 0.012, '#77807c'); for (const u of [q, q + w / 2 - 0.05]) k.box('wood', u, y, -0.015, 0.05, h, 0.04, f); for (const v of [y, y + h * 0.48, y + h - 0.05]) k.box('wood', q, v, -0.015, w / 2, 0.05, 0.04, f); k.m = m; }
    bar(x - 0.05, y - 0.05, w + 0.1, 0.05); bar(x - 0.05, y + h, w + 0.1, 0.05); k.box('paint', x + w * 0.1, y + 0.05, z - 0.02, w * 0.34, h - 0.1, 0.03, '#8d8577'); return;
  }
  k.box('glass', x + 0.03, y + 0.03, z, w - 0.06, h - 0.06, 0.02, glass); if (rnd() < 0.55) k.box('paint', x + 0.05 + rr(0, w * 0.4), y + 0.05, z - 0.012, w * rr(0.25, 0.45), h - 0.1, 0.01, pick(['#a89a86', '#8d7f74', '#b9b3a4', '#7f8d92'])); // a curtain behind the glass
  for (let i = 0; i <= n; i++) bar(x + (w - 0.055) * i / n, y, 0.055, h); bar(x, y, w, 0.055); bar(x, y + h - 0.055, w, 0.055); if (kind === 'brown') bar(x, y + h * 0.5, w, 0.05); if (kind === 'white' && h > 1.2) bar(x, y + h * 0.68, w, 0.045);
  if (kind === 'grille') for (let u = x; u < x + w; u += 0.11) k.tube('metal', [[u, y, z + 0.1], [u + 0.05, y + h * 0.25, z + 0.13], [u, y + h * 0.5, z + 0.1], [u + 0.05, y + h * 0.75, z + 0.13], [u, y + h, z + 0.1]], 0.008, '#d8d2c4', 3);
  k.box('plaster', x - 0.07, y - 0.08, z - 0.02, w + 0.14, 0.08, 0.12, '#b3ab93');
}
/** Railing along x from a to b on the slab top h: white beam, thin black bars, white posts. */
function rail(k, a, b, h, z = 0, o = {}) {
  const top = h + (o.top || 1.18), c = o.color || WHITE; k.box('plaster', a, top - 0.15, z - 0.07, b - a, 0.15, 0.14, c); const n = Math.max(1, Math.round((b - a) / 4.7)); for (let i = o.first ? 0 : 1; i < n + (o.last ? 1 : 0); i++) k.box('plaster', a + (b - a) * i / n - 0.1, h, z - 0.065, 0.2, top - h - 0.14, 0.13, c);
  if (!o.solid) for (let u = a + 0.07; u < b; u += 0.135) k.box('metal', u, h, z - 0.008, 0.016, top - h - 0.14, 0.016, '#2a2a2b');
  for (let i = 0; i < (b - a) / 2.6; i++) { const x = rr(a, b - 0.3); drip(k, x, top - 0.02, rr(0.12, 0.4), 0.13, z + 0.073, '#5a5446', c); }
}
/** Square black bars before an opening. */
const grid = (k, a, b, y0, y1, z, s = 0.19, c = '#1b1c1e') => { for (let u = a; u <= b; u += s) k.box('metal', u - 0.007, y0, z, 0.014, y1 - y0, 0.014, c); for (let v = y0; v <= y1; v += s) k.box('metal', a, v - 0.007, z + 0.002, b - a, 0.014, 0.014, c); };
/** What a flat has put into the front of its balcony. x from a to b, slab top h, underside of the next one t. */
function fill(k, kind, a, b, h, t) {
  const w = b - a, dark = '#1d2023', back = (y0, y1, c = '#15171a') => k.box('dark', a, y0, -0.16, w, y1 - y0, 0.03, c), frames = (y0, y1, n, m, c, g = '#39434a', z = -0.04) => { k.box('glass', a, y0, z - 0.02, w, y1 - y0, 0.03, g); for (let i = 0; i <= n; i++) k.box('metal', a + (w - 0.06) * i / n, y0, z, 0.06, y1 - y0, 0.07, c); for (let i = 0; i <= m; i++) k.box('metal', a, y0 + (y1 - y0 - 0.06) * i / m, z, w, 0.06, 0.065, c); };
  const inner = () => { k.box('wood', a + w * 0.12, h, -D + 0.02, 0.9, 2.1, 0.06, pick(['#5d3c28', '#4d3324', '#6b4a33'])); pane(k, a + w * 0.45, h + 0.95, w * 0.4, 1.25, 'brown', -D + 0.02); if (rnd() < 0.5) { wire2(k, a + 0.2, b - 0.2, t - 0.5, -0.5); for (let i = 0; i < 4; i++) if (kind === 'open' && rnd() < 0.3) k.box('paint', a + 0.5 + i * w * 0.2, t - 1.25 - rr(0, 0.3), -0.51, rr(0.35, 0.7), rr(0.6, 0.8), 0.02, pick(['#9fb3bd', '#c4a9a0', '#d3cdbd', '#6e7f90', '#a56a5a'])); } };
  if (kind === 'open' || kind === 'lattice') { inner(); rail(k, a, b, h, -0.06, { solid: kind === 'lattice' }); if (kind === 'lattice') { for (let u = a - 1; u < b; u += 0.2) for (const s of [1, -1]) { const p = [Math.max(a, u), Math.min(b, u + 1)]; if (p[1] > p[0]) k.tube('metal', [[p[0], s > 0 ? h + (p[0] - u) : h + 1 - (p[0] - u), -0.06], [p[1], s > 0 ? h + (p[1] - u) : h + 1 - (p[1] - u), -0.06]], 0.008, '#26272a', 3); } } return; }
  if (kind === 'glazed') { back(h, t); frames(h + 0.95, t, 3, 2, '#6b5a47', '#3a4344'); k.box('plaster', a, h, -0.12, w, 0.95, 0.12, WALL); return; }
  if (kind === 'glazedT') { frames(h + 1.05, t - 0.05, 4, 1, dark, '#2f3b3a'); k.box('plaster', a, h, -0.12, w, 1.05, 0.12, WALL); k.box('plaster', a, h + 0.92, 0, w, 0.13, 0.02, WHITE); k.box('plaster', a + w * 0.52, h, 0, 0.13, 0.95, 0.02, WHITE); return; } // [L6]
  if (kind === 'glazedW') { frames(h + 1.05, t - 0.05, 4, 2, '#d9d7cf', '#4f5c60'); k.box('plaster', a, h, -0.12, w, 1.05, 0.12, WALL); k.box('plaster', a, h + 0.92, 0, w, 0.13, 0.02, WHITE); k.box('plaster', a + w * 0.48, h, 0, 0.13, 0.95, 0.02, WHITE); return; }
  if (kind === 'grille') { back(h, t); grid(k, a, b, h + 1.15, t, -0.05); rail(k, a, b, h, -0.06); return; }
  if (kind === 'panels') { back(h + 1.1, t); grid(k, a, b, h + 1.2, t, -0.05); for (let i = 0; i < 5; i++) k.box('paint', a + w * i / 5 + 0.03, h + 0.1, -0.12, w / 5 - 0.08, 0.92, 0.02, pick(['#b98a7a', '#c09483', '#a87c6e'])); rail(k, a, b, h, -0.05); grid(k, a, b, h, h + 1, 0.02, 0.27); return; } // black squares over a white beam, pink sheets behind bars below [L6 L4]
  if (kind === 'sliding') { frames(h + 1.18, t, 6, 1, dark, '#333f43', -0.05); back(h, h + 1.1, '#232528'); rail(k, a, b, h, 0.02, { first: 1 }); grid(k, a, b, h, h + 1, -0.05, 0.16); return; } // [L6]
  if (kind === 'door') { back(h, t); frames(h + 0.9, t, 4, 2, '#8a745a', '#343c3e'); k.box('plaster', a, h, -0.12, w - 1.25, 0.9, 0.12, WALL); k.box('dark', b - 1.2, h, -0.02, 1.1, 2.15, 0.05, '#141517'); grid(k, b - 1.2, b - 0.1, h, h + 2.15, 0.04, 0.14, '#26272a'); return; } // [L6 L5]
  if (kind === 'cage') { back(h, t); grid(k, a, b, h + 0.9, t, -0.04, 0.16); k.box('coursed', a, h, -0.14, w, 0.9, 0.14, '#9a6a52'); k.box('plaster', a, h + 0.9, -0.15, w, 0.07, 0.17, WHITE); return; } // [L4]
}
const wire2 = (k, a, b, y, z) => k.tube('dark', [[a, y, z], [(a + b) / 2, y - 0.07, z], [b, y, z]], 0.006, '#3b3b3b', 3);
/** Glazing above the railings of the two top floors. */
function glazing(k, a, b, h, t, kind) {
  const w = b - a, y = h + 1.18; if (kind === 'posts') { const n = Math.round(w / 1.18); for (let i = 0; i <= n; i++) k.box('metal', a + (w - 0.05) * i / n, h + (i % 4 ? 1.1 : 0), -0.03, 0.05, t - h - (i % 4 ? 1.1 : 0), 0.05, '#d9d6cb'); k.box('metal', a, y + 0.42, -0.02, w, 0.035, 0.035, '#cbc8bd'); return; } // thin white posts, a rail between them, dark behind [J3 R4]
  const n = Math.max(1, Math.round(w / 1.05)), c = kind === 'mesh' ? '#d6d3c8' : '#c4c8c8'; for (let i = 0; i < n; i++) { const x = a + w * i / n, q = w / n; if (kind === 'slats') { k.box('dark', x, y, -0.06, q, t - y, 0.02, '#2a2624'); for (let u = x + 0.05; u < x + q; u += 0.1) k.box('metal', u, y, -0.03, 0.035, t - y, 0.03, '#8a7f74'); } else k.box('glass', x, y, -0.05, q, t - y, 0.02, kind === 'mesh' ? pick(['#4a3e39', '#41363a', '#544740']) : pick(['#7f8f95', '#94a3a6', '#5f6d72'])); } for (let i = 0; i <= n; i++) k.box('metal', a + (w - 0.05) * i / n, y - 0.05, -0.035, 0.05, t - y + 0.05, 0.055, c); for (const v of [y, t - 0.06, y + (t - y) * (kind === 'clear' ? 0.55 : 0.999)]) k.box('metal', a, Math.min(v, t - 0.05), -0.035, w, 0.045, 0.05, c);
}
/** Drain pipe with collars, down the wall of the current frame. */
const pipe = (k, x, y0, y1, c = '#7f7867', r = 0.055) => { k.tube('conc', [[x, y0, 0.08], [x, y1, 0.08]], r, c, 7); for (let y = y0 + 1; y < y1; y += 3.15) k.tube('conc', [[x, y, 0.08], [x, y + 0.12, 0.08]], r * 1.35, c, 7); };

export function* building(k, S) {
  const H0 = FLOOR - 1.2, H1 = ROOF[0], wall = (x0, x1, z0, z1, c = WALL, h0 = H0, h1 = H1) => block(k, 'plaster', x0, x1, z0, z1, h0, h1, c);
  // ---- walls. Between two rooms the front steps back and leaves the balconies free
  wall(WEST[0], WEST[1], BACK + D, -D, WALL); wall(EAST[0], EAST[1] - D, BACK + D, -D, WALL);
  for (const [a, b] of [[WEST[0], BAYS.wn[0]], [BAYS.wn[1], WEST[1]], [EAST[0], BAYS.en[0]], [BAYS.en[1], EAST[1]]]) wall(a, b, -D, 0); for (const [a, b] of [[WEST[0], BAYS.ws[0]], [BAYS.ws[1], WEST[1]], [EAST[0], BAYS.es[0]], [BAYS.es[1], EAST[1]]]) wall(a, b, BACK, BACK + D);
  { const x = EAST[1] - D, X = EAST[1]; wall(x, X, BACK + D, SPLIT[0]); wall(x, X, SPLIT[1], EASTBAY[0]); wall(x, X, EASTBAY[1], -D); for (const f of [0, 3]) wall(x, X, EASTBAY[0], EASTBAY[1], WALL, f ? TOPS[3] : H0, f ? TOPS[3] + 0.95 : TOPS[1]); }
  for (const [a, b] of [BAYS.wn, BAYS.en]) { block(k, 'plaster', a, b, -D, -D + 0.015, FLOOR, H1, WARM); } for (const [a, b] of [BAYS.ws, BAYS.es]) block(k, 'plaster', a, b, BACK + D - 0.015, BACK + D, FLOOR, H1, WARM); yield null;
  // ---- slabs: narrow ledges round the three lower ones, broad balconies on the two upper ones and all along the south
  const slab = (h, x0, x1, z0, z1, t = 0.2) => { block(k, 'conc', x0, x1, z0, z1, h - t, h, EDGE); block(k, 'plaster', x0 + 0.04, x1 - 0.04, z0 + 0.04, z1 - 0.04, h - t - 0.02, h - t + 0.01, '#b9ac93'); };
  SLABS.forEach((h, i) => { const up = i > 2, n = up ? OUT.ns : 0.5, e = up ? OUT.ends : 0.36;
    slab(h, WEST[0] - e, WEST[1] + e, -D, n); slab(h, EAST[0] - e, EAST[1] + e, -D, n); // north
    slab(h, EAST[1] - D, EAST[1] + e, SPLIT[1] + 0.01, -D - 0.001); slab(h, EAST[1] - D, EAST[1] + (up ? OUT.ends : 0.98), BACK - 0.001, SPLIT[0] - (up ? -1.6 : 0)); // east
    slab(h, EAST[0] - e, EAST[1] + 0.98, BACK - OUT.ns, BACK + D); slab(h, WEST[0] - e, WEST[1] + e, BACK - OUT.ns, BACK + D); // south
    slab(h, WEST[1] - 0.2, WEST[1] + e, LINK[1], -D - 0.001); slab(h, EAST[0] - e, EAST[0] + 0.2, LINK[1], -D - 0.001); slab(h, WEST[0] - e, WEST[0] + 0.2, BACK + D + 0.001, -D - 0.001); }); yield null; // slot, west
  // ---- north front
  north(k, 45.35); const X = (x) => 45.35 - x; for (const [, a, b, h0, h1, kind] of NORTH) pane(k, X(b), h0, b - a, h1 - h0, kind); yield null;
  for (const [f, a, b, kind] of FILL) { north(k, 45.35); fill(k, kind, X(b), X(a), TOPS[f], TOPS[f + 1] - 0.21); } yield null;
  north(k, 45.35); for (const f of [4, 5]) for (const [a, b] of [BAYS.wn, BAYS.en]) for (const u of [0.1, 0.42, 0.7]) { const x = X(b) + (b - a) * u; if (u < 0.2 || u > 0.6) { k.box('wood', x, TOPS[f], -D + 0.02, 0.95, 2.1, 0.06, '#5a3a28'); } else pane(k, x, TOPS[f] + 0.95, 1.7, 1.25, 'dark', -D + 0.03); }
  for (const f of [4, 5]) for (const [a, b] of [[WEST[0] - OUT.ends, WEST[1] + OUT.ends], [EAST[0] - OUT.ends, EAST[1] + OUT.ends]]) rail(k, X(b) + 0.05, X(a) - 0.05, SLABS[f - 1], OUT.ns - 0.08, { first: 1, last: 1, color: f === 5 ? '#d3ccb4' : WHITE });
  for (const [face, f, a, b, kind] of GLAZED) { const h = SLABS[f - 1], t = f === 5 ? ROOF[0] : SLABS[f] - 0.2; if (face === 'n') { north(k, 45.35, OUT.ns - 0.08); glazing(k, X(b), X(a), h, t, kind); } else if (face === 'e') { east(k, EAST[1] + OUT.ends - 0.08, 0); glazing(k, a, b, h, t, kind); } else { south(k, 0, BACK - OUT.ns + 0.08); glazing(k, a, b, h, t, kind); } } yield null;
  north(k, 45.35); for (const x of PIPES.n) { pipe(k, X(x), FLOOR, SLABS[3] - 0.2); pipe(k, X(x), SLABS[3], ROOF[0]); } for (const x of [0.25, 19.9, 25.1, 45.1]) pipe(k, X(x), SLABS[2], ROOF[0], '#8e8774', 0.04); for (const [x, h] of ACS.n) ac(k, X(x), h, 0.02);
  // the two rooms of each wing: water marks under every ledge and at the corners, heavier low down [L4 L5 L6]
  for (const h of [...SLABS.slice(0, 3)]) for (const [a, b] of [[0, 6.4], [15.4, 20.2], [24.9, 29.7], [39, 45.3]]) for (let i = 0; i < 4; i++) { const w = rr(0.3, 1.3); drip(k, X(rr(a + w, b)), h - 0.2, w, rr(0.4, 1.7), 0.006, '#4b473b', WALL); } for (const [a, b] of [[0, 20.2], [24.9, 45.3]]) for (let x = a; x < b - 1.6; x += 1.6) { const h = rr(0.5, 1.2); k.box('plaster', X(x + 1.6), FLOOR - 0.2, 0.004, 1.6, h, 0.004, pick(['#877d67', '#80765f', '#8d846c'])); }
  yield null;
  // ---- east front, to the road
  const y0 = (z) => z; east(k, EAST[1], 0); for (const [, a, b, h0, h1, kind] of EASTF) pane(k, y0(a), h0, b - a, h1 - h0, kind);
  { const [a, b] = EASTBAY; fill(k, 'grille', a, b, TOPS[2], TOPS[3] - 0.2); k.box('glass', a, TOPS[3] + 0.95, -0.06, b - a, 1.35, 0.03, '#6f8bb8'); for (let i = 0; i <= 4; i++) k.box('metal', a + (b - a - 0.05) * i / 4, TOPS[3] + 0.95, -0.03, 0.05, 1.35, 0.05, '#20242c'); k.box('plaster', a, TOPS[3] + 0.9, -0.02, b - a, 0.09, 0.08, WHITE); // blue-framed glazing of the third floor [L3 J3]
    for (const f of [1, 4, 5]) { k.box('plaster', a, TOPS[f], -D + 0.005, b - a, 2.9, 0.01, WARM); k.box('wood', a + 0.2, TOPS[f], -D + 0.02, 0.9, 2.1, 0.05, '#5a3a28'); pane(k, a + 1.35, TOPS[f] + 0.95, 1.4, 1.2, 'dark', -D + 0.03); } rail(k, a, b, TOPS[1], -0.06); fill(k, 'cage', a, b, FLOOR + 0.1, TOPS[1] - 0.2); }
  { const [a, b] = SPLIT; for (let f = 0; f < 6; f++) { k.box('plaster', a, TOPS[f], -D + 0.005, b - a, 2.95, 0.01, '#a78f70'); k.box('wood', a + 0.35, TOPS[f], -D + 0.02, 0.95, 2.1, 0.06, '#3f2b20'); if (f && f < 4) rail(k, a, b, TOPS[f], -0.06); } } // a step back between the two flats, brown door at the end [J3]
  east(k, EAST[1] + OUT.ends - 0.05, 0); for (const f of [1, 2, 3, 4, 5]) { const h = SLABS[f - 1]; rail(k, BACK - OUT.ns + 0.05, f > 3 ? (f === 5 ? SPLIT[0] : OUT.ns - 0.05) : SPLIT[0], h, 0, { last: 1 }); if (f === 5) rail(k, SPLIT[1], OUT.ns - 0.05, h, 0, { first: 1 }); }
  east(k, EAST[1], 0); for (const z of PIPES.e) { pipe(k, z, FLOOR, SLABS[3] - 0.2); pipe(k, z + 0.1, SLABS[3], ROOF[0], '#8e8774', 0.045); } for (const [z, h] of ACS.e) ac(k, z, h, 0.02); for (const h of SLABS.slice(0, 3)) for (let i = 0; i < 9; i++) drip(k, rr(-13.8, -1), h - 0.2, rr(0.3, 1.4), rr(0.5, 1.9), 0.006, '#4b473b', WALL); for (let i = 0; i < 5; i++) pane(k, [-13.3, -9.6, -7.8, -24, -19.4][i], FLOOR + 1.35, [1.8, 0.9, 1.9, 1.5, 1.6][i], 1.3, pick(['brown', 'dark'])); yield null; // ground floor windows: hidden by wall and trees, g
  // ---- south front: east wing from J7 and R6, west wing the same way because no picture shows it straight on
  south(k, 0, BACK); for (const w of [0, -1]) for (let f = 0; f < 6; f++) for (const [a, b] of w ? [[1.1, 2.4], [4.2, 6], [16.2, 18]] : [...SOUTH, [27, 28.8]]) { const h = TOPS[f]; pane(k, a, h + (f === 5 && a > 42 ? 1.5 : 1.1), b - a, f === 5 && a > 42 ? 0.9 : 1.4, f === 2 || f === 1 ? 'white' : pick(['brown', 'dark'])); }
  for (const [f, kind] of [...SOUTHBAY, [0, 'cage']]) for (const [a, b] of [BAYS.es, BAYS.ws]) { const m = (a + b) / 2, h = TOPS[f], t = (f === 5 ? ROOF[0] : TOPS[f + 1]) - 0.2; k.box('plaster', m - 0.1, h, -D, 0.2, t - h, D, WALL); fill(k, kind === 'green' ? 'glazedW' : kind, a, m - 0.1, h, t); fill(k, kind === 'panels' ? 'sliding' : f === 2 ? 'grille' : kind === 'green' ? 'open' : kind, m + 0.1, b, h, t); }
  south(k, 0, BACK - OUT.ns + 0.06); for (const h of SLABS) for (const [a, b] of [[WEST[0] - 0.36, WEST[1] + 0.36], [EAST[0] - 0.36, EAST[1] + 0.93]]) rail(k, a + 0.04, b - 0.04, h, 0, { first: 1, last: 1 }); south(k, 0, BACK); for (const x of PIPES.s) pipe(k, x, FLOOR, ROOF[0]); for (const [x, h] of ACS.s) ac(k, x, h, 0.02); yield null;
  // ---- west front: only its lane end is in pictures [L8]; the rest is guessed like the east one, plain
  west(k, WEST[0], 0); for (let f = 0; f < 6; f++) for (const [a, b] of [[3.2, 4.6], [7.4, 8.1], [9.9, 11.5], [17.4, 19], [22.4, 23.6], [26, 27.6]]) pane(k, a, TOPS[f] + (b - a < 1 ? 1.8 : 1.1), b - a, b - a < 1 ? 0.75 : 1.4, pick(['brown', 'dark', 'white'])); west(k, WEST[0] - OUT.ends + 0.08, 0); for (const f of [4, 5]) rail(k, -OUT.ns + 0.05, -BACK + 0.3, SLABS[f - 1], 0, { first: 1, last: 1 }); west(k, WEST[0], 0); for (const x of [0.2, 5.6, 12.6, 21]) pipe(k, x, FLOOR, ROOF[0]); yield null;
  yield* slot(k, S); yield* roof(k);
}

/** The driveway side: both slot walls, the open landings at its end, the fire pipe. [L5 L6, the straight look down the driveway from L6] */
function* slot(k) {
  east(k, WEST[1], 0); const F = (f) => TOPS[f]; // wall of the west wing, on the right when you look in
  for (const [z, w] of [[-2.9, 0.95], [-6.6, 0.95]]) { k.box('wood', z - w, FLOOR + 0.3, 0.01, w, 2.1, 0.06, '#4f3021'); k.box('conc', z - w - 0.15, FLOOR - 0.2, 0, w + 0.3, 0.48, 0.42, '#8f8677'); k.box('conc', z - w - 0.15, FLOOR - 0.2, 0.42, w + 0.3, 0.26, 0.34, '#978e7e'); k.box('plaster', z - w - 0.25, FLOOR + 2.55, 0, w + 0.5, 0.07, 0.5, '#b5ac95'); } for (const [z, w] of [[-5.2, 1.2], [-8.9, 1.1]]) pane(k, z, FLOOR + 1.35, w, 1.35, 'white');
  for (let f = 1; f < 6; f++) for (const [z, w, d] of [[-2.9, 1.15, 1.1], [-5.3, 0.8, 1.8], [-8.3, 1.3, 1.1]]) pane(k, z, F(f) + d, w, d > 1.5 ? 0.75 : 1.4, pick(['brown', 'dark', 'brown'])); for (const [z, h] of [[-4.2, 34.9], [-6.7, 35.1], [-4.4, 38.2]]) ac(k, z, h, 0.02);
  for (const z of [-0.35, -4.6, -9.3]) pipe(k, z, FLOOR, ROOF[0], '#847c69'); for (const f of [4, 5]) { east(k, WEST[1] + OUT.ends - 0.08, 0); rail(k, LINK[1], OUT.ns - 0.05, F(f), 0, { last: 1 }); glazing(k, LINK[1], OUT.ns - 0.1, F(f), f === 5 ? ROOF[0] : F(5) - 0.2, 'mesh'); }
  west(k, EAST[0], 0); for (let f = 0; f < 6; f++) for (const [z, w, d] of [[2.3, 0.7, 1.75], [5.6, 1.2, 1.1]]) pane(k, z, F(f) + d, w, d > 1.5 ? 0.7 : 1.35, 'dark'); pipe(k, 0.5, FLOOR, ROOF[0]); pipe(k, 7.6, FLOOR, ROOF[0]); for (const f of [4, 5]) { west(k, EAST[0] - OUT.ends + 0.08, 0); rail(k, -OUT.ns + 0.05, -LINK[1], F(f), 0, { first: 1 }); } yield null; // this wall is in no picture but for its edge, g
  // open landings with white beams, one over the other, dark stair behind; below the stair hall and a wall of cement screen blocks
  const [z0, z1] = LINK, a = WEST[1], b = EAST[0]; block(k, 'plaster', a, b, z0, z1 - 2.4, FLOOR - 0.5, ROOF[0], '#8f8670'); for (let f = 0; f < 6; f++) { const h = F(f); if (f) block(k, 'conc', a, b, z1 - 2.4, z1 + 0.02, h - 0.22, h, '#cfc7b0'); north(k, b, z1); if (f) { k.box('plaster', 0, h + 0.86, -0.16, b - a, 0.3, 0.14, WHITE); for (let u = 0.1; u < b - a; u += 0.17) k.box('metal', u, h, -0.1, 0.016, 0.88, 0.016, '#2a2a2b'); } k.box('dark', 0.5, h, -2.36, 1.5, 2.3, 0.04, '#17181a'); k.box('wood', 3, h, -2.36, 1, 2.1, 0.05, '#4a2f21'); }
  north(k, b, z1); for (let i = 0; i < 6; i++) for (let j = 0; j < 9; j++) { const s = 0.27, x = 0.1 + i * s, y = FLOOR + 0.15 + j * s; for (const [u, v, w, h] of [[0, 0, s, 0.05], [0, 0, 0.05, s], [s / 2 - 0.02, 0, 0.04, s], [0, s / 2 - 0.02, s, 0.04]]) k.box('conc', x + u, y + v, -0.2, w, h, 0.09, '#c9bfa6'); } for (let i = 0; i < 5; i++) k.box('conc', 2.1, FLOOR + i * 0.16, -1.1 - i * 0.28, 1.3, 0.16, 0.28, '#8d8474');
  // red fire main: out of the hydrant box at the corner, along the wall at 33 m, up beside the landings [L6]
  const R = '#a32a22', z = 0.16; east(k, WEST[1], 0); k.box('metal', -1.15, FLOOR + 0.35, 0.1, 0.75, 0.75, 0.32, '#b03128'); for (const u of [-1.08, -0.74]) k.box('dark', u, FLOOR + 0.42, 0.425, 0.29, 0.6, 0.012, '#5d4a48'); k.tube('metal', [[-0.55, FLOOR + 1.1, z], [-0.55, 32.9, z], [-0.62, 33.02, z], [-0.8, 33.04, z], [-5, 33, z], [-9.6, 32.9, z]], 0.055, R, 8); k.tube('metal', [[-1, FLOOR + 1.1, z], [-1, 32.2, z], [-1.4, 32.5, z], [-1.4, 32.98, z]], 0.045, R, 7); for (const q of [[-0.55, 31.9], [-1, 31.7]]) k.tube('metal', [[q[0], q[1], z], [q[0], q[1] + 0.2, z]], 0.1, R, 9); k.tube('metal', [[-9.6, 32.9, z], [-9.7, 33.6, z + 0.1], [-9.7, 48.6, z + 0.1]], 0.05, R, 7);
  // lamp on a bent arm at the corner and a sheaf of loose wires [L6]
  north(k, 20.2); k.tube('metal', [[0.05, 34.5, 0.04], [0.02, 35, 0.3], [-0.2, 35.1, 0.55], [-0.35, 34.92, 0.62]], 0.02, '#8d8a80', 5); { const g = new THREE.SphereGeometry(0.11, 10, 8); g.translate(-0.37, 34.83, 0.63); k.add('paint', g, '#e7dfc8'); } for (let i = 0; i < 7; i++) k.tube('dark', [[rr(-0.1, 0.2), rr(33.4, 34), 0.05], [rr(1, 2), rr(33.1, 33.7), 0.12], [rr(3, 4.6), rr(33.5, 34.1), 0.05]], 0.009, '#1b1b1c', 3); yield null;
  for (let i = 0; i < 6; i++) wire(k, [...W(24.8, rr(-0.4, 0.3)), rr(33.3, 34.2)], [...W(20.3, rr(-3, 0.2)), rr(33.2, 34.6)], rr(0.15, 0.5), 0.008); void Hx;
}

/** Roof with its broad edge, tanks, the aerials and pipes that stand over it. [L5 J3 J7, satellite] */
function* roof(k) {
  const [h0, h1] = ROOF, e = OUT.ends, n = OUT.ns; for (const [a, b] of [[WEST[0] - e, WEST[1] + e], [EAST[0] - e, EAST[1] + e]]) { const z0 = BACK - n, z1 = n; block(k, 'conc', a, b, z0, z1, h0, h0 + 0.18, '#b7ab8f'); block(k, 'conc', a + 0.15, b - 0.15, z0 + 0.15, z1 - 0.15, h0 + 0.17, h0 + 0.62, '#857d6e');
    for (const [p, q, r, s] of [[a, b, z1 - 0.14, z1], [a, b, z0, z0 + 0.14], [a, a + 0.14, z0 + 0.14, z1 - 0.14], [b - 0.14, b, z0 + 0.14, z1 - 0.14]]) { block(k, 'conc', p, q, r, s, h0 + 0.005, h1, FASCIA); block(k, 'conc', p - 0.03, q + 0.03, r - 0.03, s + 0.03, h1, h1 + 0.06, '#5f594b'); }
    north(k, b, z1); for (let i = 0; i < 15; i++) drip(k, rr(0.2, b - a - 1.2), h1, rr(0.2, 1), rr(0.4, 1.25), 0.008, '#4a463a', FASCIA); south(k, a, z0); for (let i = 0; i < 12; i++) drip(k, rr(0.2, b - a - 1.2), h1, rr(0.2, 1), rr(0.4, 1.25), 0.008, '#4a463a', FASCIA); east(k, b, z0); for (let i = 0; i < 18; i++) drip(k, rr(0.2, z1 - z0 - 1.2), h1, rr(0.2, 1), rr(0.4, 1.25), 0.008, '#4a463a', FASCIA); }
  block(k, 'conc', WEST[1], EAST[0], LINK[0], LINK[1] + 0.4, h0, h0 + 0.35, '#9d957f'); block(k, 'plaster', 21, 28.6, -17.6, -11, h0 + 0.3, h0 + 2.9, '#a59d88'); block(k, 'conc', 20.7, 28.9, -17.9, -10.7, h0 + 2.9, h0 + 3.05, '#8d8573'); for (const [x, z] of TANKS) { plain(k); turnedTank(k, x, h0 + 3.05, -z, 1.05, 1.7); }
  yield null; plain(k); for (const [x, z] of [[8.6, 1.2], [13.2, 1.2], [31, 1.2], [46.2, -8.2], [46.2, -20.6]]) k.tube('metal', [[x, h1 - 0.7, -z - 0.03], [x, h1 + rr(0.5, 1), -z - 0.03]], 0.035, '#d8d5ca', 6); // short white pipes over the edge [J3 J7]
  for (const [x, z] of [[4, -8], [14, -20], [33, -7], [41, -23], [37, -14]]) { k.tube('metal', [[x, h0 + 0.5, -z], [x, h0 + 3.4, -z]], 0.02, '#8d8f8e', 4); for (let i = 0; i < 4; i++) k.tube('metal', [[x - 0.45 + i * 0.05, h0 + 2.7 + i * 0.18, -z - 0.3 + i * 0.2], [x + 0.45 - i * 0.05, h0 + 2.7 + i * 0.18, -z - 0.3 + i * 0.2]], 0.008, '#9a9c9b', 3); }
}
