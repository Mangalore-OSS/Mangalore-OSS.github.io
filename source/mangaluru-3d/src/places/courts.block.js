// The new court complex: seven storeys, opened in February 2014. It is part of the street, so phones and the race see it too; the yards round it are the place "courts" (courts.js).
// Where it stands. m = Street View (May 2025) at the bend and lower on Court Road, scripts/triangulate.mjs: west corner, west wall, gable peak (two pictures, 50 degrees apart), roof edge, floor height 3.85, porch side.
// a = from the air (Google, "Imagery 2026 Airbus, Maxar"), moved 3.7 m south so that the gable falls on its measured place: south and east walls, wings, recesses, skylights.
// v = the look of each side: videos of 2018, 2020 and 2021 and the pictures in src/data/sources.js, entry "courts". e = no picture shows it: east wall, inner sides of the recesses.
import * as THREE from 'three';
import { rr, rnd, pick, setSeed } from '../textures.js';
import { win, ac, tank } from '../route/parts.js';
import { prism, hexa, steps, handrail } from '../route/shape.js';

import { FLOOR, STOREY, N, ROOF, TOP, PEAK, A, NP, G, S1, SP, FRONT, OUT, WINGS, DEEP, PORCH, OUTLINE, U, SE } from './courts.size.js';
export { NP, SP, A, G, S1, FLOOR, OUT, OUTLINE } from './courts.size.js';

const WHITE = '#e9e6dc', CREAM = '#e3d9c2', SALMON = '#c06a4c', BRICK = '#a8412f', BAND = '#b0604a', TRIM = '#d8d2c4', FRAME = '#3b3d40', GLASS = '#262b30';
const flat = (P) => P.map(([e, n]) => [e, -n]), y = (f) => FLOOR + f * STOREY;
/** x runs from a to b as seen from outside, heights absolute. Gives the length. */
const wallOn = (k, a, b) => { k.frame(a[0], 0, a[1], Math.atan2(b[1] - a[1], b[0] - a[0])); return Math.hypot(b[0] - a[0], b[1] - a[1]); };
const pane = (k, x, h, w, t, z = 0) => win(k, x, h, w, t, { frame: FRAME, glass: GLASS, nx: 2, z });
/** Rain marks below a sill or an edge: dark in the middle, faded into the wall at the rim. c: the wall round it. */
const rain = (k, x, h, z, c, most = 2.4, dark = '#5d584b') => {
  const pos = [], col = [], uv = [], c0 = new THREE.Color(c).multiplyScalar(0.9); for (let i = 0; i < 4; i++) { const w = rr(0.08, 0.34), l = rr(0.4, most), u = x + rr(-0.6, 0.6), m = u + w * rr(0.3, 0.7), v = z + i * 0.0012, c1 = c0.clone().lerp(new THREE.Color(dark), rr(0.12, 0.38)), P = [[u, h, c0], [m, h, c1], [u + w, h, c0], [u + w * 0.8, h - l * 0.7, c0], [m, h - l, c0], [u + w * 0.2, h - l * 0.6, c0]]; for (const q of [0, 5, 1, 5, 4, 1, 1, 4, 3, 1, 3, 2]) { pos.push(P[q][0], P[q][1], v); uv.push(P[q][0], P[q][1]); col.push(P[q][2].r, P[q][2].g, P[q][2].b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); k.add('plaster', g);
};

export function block(k, S) {
  setSeed(7203); k.frame(); const UP = flat(OUTLINE), into = (a, b, d) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / L * d, (b[0] - a[0]) / L * d]; }, q = into(A, S1, 1.3), LOW = flat([[A[0] + q[0], A[1] + q[1]], [S1[0] + q[0], S1[1] + q[1]], ...OUTLINE.slice(3)]);
  prism(k, 'plaster', LOW, 10, y(3), SALMON); prism(k, 'plaster', UP, y(3), ROOF + 0.9, CREAM); prism(k, 'conc', UP, ROOF + 0.9, ROOF + 0.94, '#8f897d');
  north(k, S); bay(k); west(k); south(k); east(k); roof(k); porch(k, S);
}

/** White grid and brick-red panels between the bay tower and the east end. v */
function north(k) {
  const L = wallOn(k, NP(FRONT[1], OUT), NP(FRONT[0], OUT)), X = (s) => FRONT[1] - s; // from the lane x grows to the west
  k.box('plaster', 0, 22, -0.06, L, TOP - 22, 0.08, WHITE);
  const red = [[22.2, 23.4], [30.6, 34.6], [41.8, 44.8], [47.2, 48.6], [50.6, 53.6], [57.2, 59.2], [62.8, 64.2]], grids = [[23.4, 30.6, 2], [34.6, 41.8, 2], [44.8, 47.2, 1], [53.6, 57.2, 1], [59.2, 62.8, 1]];
  for (const [a, b] of red) { const x = X(b), w = b - a; k.box('plaster', x, 22.6, 0, w, TOP - 22.4, 0.95, BRICK); for (let f = 1; f < N; f++) k.box('plaster', x + 0.02, y(f) - 0.02, 0.951, w - 0.04, 0.035, 0.006, '#8d3527'); for (let i = 0; i < w; i++) if (rnd() < 0.7) rain(k, x + rr(0.6, Math.max(0.7, w - 0.6)), rr(38, TOP - 0.4), 0.962, BRICK); }
  for (const [a, b, n] of grids) { const x0 = X(b), w = (b - a) / n; for (let i = 0; i <= n; i++) k.box('plaster', x0 + i * w - 0.24, 24, 0, 0.48, TOP - 24, 0.62, WHITE);
    for (let f = 0; f < N; f++) { k.box('plaster', x0, y(f) - 0.62, 0, b - a, 1.5, 0.5, WHITE); k.box('plaster', x0, y(f) + 0.88, 0, b - a, 0.07, 0.6, TRIM); if (rnd() < 0.8) rain(k, x0 + rr(0.7, b - a - 0.7), y(f) + 0.85, 0.506, WHITE, 1.3); for (let i = 0; i < n; i++) { const m = (w - 0.7) / 2; if (w < 3) pane(k, x0 + i * w + 0.5, y(f) + 1.0, w - 1, 1.75, 0.05); else for (const j of [0, 1]) pane(k, x0 + i * w + 0.3 + j * (m + 0.1), y(f) + 1.0, m, 1.75, 0.05); if (rnd() < (w < 3 ? 0.7 : 0.18)) ac(k, x0 + i * w + rr(0.4, Math.max(0.5, w - 1.4)), y(f) + 0.95, 0.12); } }
    k.box('plaster', x0, ROOF - 0.35, 0, b - a, TOP - ROOF + 0.35, 0.5, WHITE); }
  // blue glazed strip over the door, white bands with a thin red line between the floors
  { const x = X(50.6); k.box('plaster', x, 31, 0, 2, TOP - 31, 0.3, WHITE); for (let f = 1; f < N; f++) { k.box('glass', x + 0.15, y(f) + 0.45, 0.3, 1.7, 2.9, 0.05, '#4d86a4'); for (const u of [0.15, 0.98, 1.78]) k.box('metal', x + u, y(f) + 0.45, 0.34, 0.06, 2.9, 0.03, '#c6cccd'); k.box('plaster', x - 0.02, y(f) - 0.06, 0.3, 2.04, 0.1, 0.04, BAND); } }
  { const a = [0, TOP - 0.1, 1.25], b = [0, TOP + 0.02, 1.25], c = [0, TOP + 0.85, -0.9], d = [0, TOP + 0.72, -0.9]; hexa(k, 'tile', [a, b, c, d], [a, b, c, d].map(([, v, z]) => [L, v, z]), '#b98a72'); } // sloping eave
}

/** Set-back west end of the front: white walls with thin red bands and the half-octagon tower. m, v */
function bay(k) {
  const L = wallOn(k, NP(22.2), A), X = (s) => 22.2 - s; k.box('plaster', 0, 22, -0.05, L, TOP - 22, 0.08, WHITE); for (let f = 1; f <= N; f++) k.box('plaster', 0, y(f) - 0.16, 0.03, L, 0.3, 0.08, BAND); for (let i = 0; i < 26; i++) rain(k, rr(0.6, L - 0.6), rr(30, TOP), 0.034, WHITE);
  const x0 = X(14), x1 = X(4.6), D = 2.7, c = 2.5, Q = [[x0, 0.02], [x0 + c, D], [x1 - c, D], [x1, 0.02]]; prism(k, 'plaster', Q, 22, TOP + 0.5, '#e4e1d6');
  for (let f = 0; f <= N; f++) { const h = f < N ? y(f) + 2.95 : TOP + 0.45, g = 0.42; prism(k, 'plaster', [[x0 - g * 0.6, 0.02], [x0 + c - g * 0.5, D + g], [x1 - c + g * 0.5, D + g], [x1 + g * 0.6, 0.02]], h, h + 0.12, f < N ? '#d9d5c8' : '#8f8b7e'); }
  const m = k.m; for (let i = 0; i < 3; i++) { const [a, b] = [Q[i], Q[i + 1]], w = Math.hypot(b[0] - a[0], b[1] - a[1]); k.m = m.clone().multiply(new THREE.Matrix4().makeTranslation(a[0], 0, a[1])).multiply(new THREE.Matrix4().makeRotationY(-Math.atan2(b[1] - a[1], b[0] - a[0]))); for (let f = 0; f < N; f++) { if (i === 1) for (const x of [0.3, w - 1.25]) pane(k, x, y(f) + 1.05, 0.95, 1.75); else pane(k, w / 2 - 0.55, y(f) + 1.05, 1.1, 1.75); rain(k, w / 2, y(f) + 1, 0.006, WHITE); } } k.m = m;
  k.box('plaster', X(22.2), 22, 0, 0.03, TOP - 22, OUT, WHITE);
}

/** West wall: cream over red, windows at the measured places, then the gable. m */
function west(k) {
  const q = 1.3, w0 = [[0.5, 1.0], [5.8, 2.05], [8.95, 2.1], [12.2, 2.2]]; { const L = wallOn(k, A, G); for (let f = 3; f < N; f++) { for (const [x, w] of w0) { pane(k, x, y(f) + 1.0, w, 1.8); k.box('plaster', x - 0.15, y(f) + 2.88, 0, w + 0.3, 0.08, 0.45, TRIM); if (rnd() < 0.6) rain(k, x + rr(0, w), y(f) + 0.95, 0.006, CREAM); } k.box('plaster', -0.02, y(f) - 0.14, 0, 2.6, 0.26, 0.07, BAND); k.box('plaster', L - 1, y(f) - 0.14, 0, 1.02, 0.26, 0.07, BAND); } k.box('plaster', 0, ROOF + 0.2, 0, L, 0.16, 0.3, TRIM); hexa(k, 'tile', [[-0.3, TOP - 0.15, 0.7], [-0.3, TOP - 0.03, 0.7], [-0.3, TOP + 0.7, -1], [-0.3, TOP + 0.58, -1]], [[L, TOP - 0.15, 0.7], [L, TOP - 0.03, 0.7], [L, TOP + 0.7, -1], [L, TOP + 0.58, -1]], '#b98a72');
    for (let f = 0; f < 3; f++) for (const x of [0.8, 4.2, 7.6, 11]) { pane(k, x, y(f) + 0.95, 2.3, 1.7, -q); k.box('plaster', x - 0.1, y(f) + 2.72, -q, 2.5, 0.09, 0.55, SALMON); if (f === 0) for (let i = 1; i < 6; i++) k.box('metal', x + i * 0.383, y(0) + 0.95, -q + 0.1, 0.03, 1.7, 0.02, '#d5d2c8'); if (rnd() < 0.45) ac(k, x + rr(0, 1.3), y(f) + 0.15, -q); } }
  const L = wallOn(k, G, S1); hexa(k, 'plaster', [[0, ROOF, 0], [L, ROOF, 0], [L / 2 + 0.01, PEAK, 0], [L / 2 - 0.01, PEAK, 0]], [[0, ROOF, -0.3], [L, ROOF, -0.3], [L / 2 + 0.01, PEAK, -0.3], [L / 2 - 0.01, PEAK, -0.3]], CREAM); // blank white gable
  for (let f = 3; f <= N; f++) k.box('plaster', 0, y(f) - 0.14, 0, f === 6 ? L : 1.4, f === 6 ? 0.62 : 0.26, 0.08, BAND); for (const s of [0, 1]) { const x = (t) => (s ? L - t : t); hexa(k, 'tile', [[x(-0.6), TOP - 0.25, 0.6], [x(-0.6), TOP - 0.1, 0.6], [L / 2, PEAK + 0.12, 0.6], [L / 2, PEAK - 0.03, 0.6]], [[x(-0.6), TOP - 0.25, -21], [x(-0.6), TOP - 0.1, -21], [L / 2, PEAK + 0.12, -21], [L / 2, PEAK - 0.03, -21]], '#b08670'); }
  hexa(k, 'plaster', [[0.4, ROOF, -20.6], [L - 0.4, ROOF, -20.6], [L / 2 + 0.01, PEAK - 0.1, -20.6], [L / 2 - 0.01, PEAK - 0.1, -20.6]], [[0.4, ROOF, -20.9], [L - 0.4, ROOF, -20.9], [L / 2 + 0.01, PEAK - 0.1, -20.9], [L / 2 - 0.01, PEAK - 0.1, -20.9]], CREAM);
  for (let f = 0; f < 3; f++) for (const x of [1.4, 5.6, 9.6]) pane(k, x, y(f) + 0.95, 2.1, 1.7, -q); for (let i = 0; i < 14; i++) rain(k, rr(0.6, L - 0.6), rr(44, ROOF + 1), 0.006, CREAM);
}

/** South front: three wings of windows under curved sunshades, open galleries between them. a, v */
function south(k) {
  const cols = [5, 6, 5]; WINGS.forEach(([a, b], w) => { const L = wallOn(k, SP(a), SP(b)), n = cols[w], d = L / n; for (let f = 0; f < N; f++) { const low = f < 3; if (f) k.box('plaster', 0, y(f) - 0.2, 0, L, 0.32, 0.06, low ? '#a9573d' : BAND);
    for (let i = 0; i < n; i++) { const x = i * d + d * 0.14, u = d * 0.72; pane(k, x + 0.1, y(f) + 0.95, u - 0.2, 1.75); hexa(k, 'plaster', [[x - 0.1, y(f) + 2.78, 0], [x + u + 0.1, y(f) + 2.78, 0], [x + u + 0.1, y(f) + 3.14, 0], [x - 0.1, y(f) + 3.14, 0]], [[x, y(f) + 2.72, 0.85], [x + u, y(f) + 2.72, 0.85], [x + u, y(f) + 2.8, 0.85], [x, y(f) + 2.8, 0.85]], (f + i) % 2 ? '#e6dcc4' : '#d59a78'); if (rnd() < 0.3) ac(k, x + rr(0.1, u - 0.95), y(f) + 0.2, 0.02); if (rnd() < 0.5) rain(k, x + rr(0, u), y(f) + 0.9, 0.006, low ? SALMON : CREAM); } }
    k.box('plaster', -0.1, ROOF + 0.75, 0, L + 0.2, 0.2, 0.4, TRIM); });
  for (const [a, b] of [[16, 21.7], [43.5, 52.6]]) { const L = wallOn(k, SP(a, -DEEP), SP(b, -DEEP)); for (let f = 0; f < N; f++) { k.box('dark', 0.1, y(f) + 1, 0.01, L - 0.2, 2.2, 0.03, '#2c2b29'); k.box('plaster', 0, y(f) - 0.25, 0, L, 1.3, 1.5, f < 3 ? SALMON : '#d9cfb9'); k.box('plaster', 0, y(f) + 1.05, 1.32, L, 0.08, 0.24, TRIM); } for (let x = 0; x <= L + 0.01; x += L / Math.round(L / 3)) k.box('plaster', Math.min(x, L - 0.4), 22, 1.05, 0.4, ROOF - 22, 0.45, '#ddd3bd'); }
}

/** East wall. Nobody has shown it: drawn plain, like the west. e */
function east(k) { const L = wallOn(k, SE, NP(64.2, OUT)); for (let f = 0; f < N; f++) { for (let x = 2.4; x < L - 3; x += 5.6) { pane(k, x, y(f) + 1, 2, 1.75); k.box('plaster', x - 0.1, y(f) + 2.82, 0, 2.2, 0.08, 0.5, f < 3 ? SALMON : TRIM); } k.box('plaster', 0, y(f) - 0.15, 0, L, 0.26, 0.05, f < 3 ? '#a9573d' : BAND); } }

/** Flat roof with three glazed barrels over the light wells, a second gable, tanks. a */
function roof(k) {
  const R = ROOF + 0.94; for (const [s, d, w, l] of [[17, 8, 7.6, 10.8], [33, 8.45, 7.6, 14.5], [49, 10, 7.6, 14.5]] /* a: 4 to 6 m behind the north edge */) { const p = NP(s, -d - l / 2 + 4); k.frame(p[0], R, p[1], Math.atan2(U[1], U[0])); k.box('plaster', -w / 2 - 0.3, 0, -l / 2 - 0.3, w + 0.6, 0.9, l + 0.6, '#cfc9ba'); const g = new THREE.CylinderGeometry(w / 2, w / 2, l, 14, 1, false, -Math.PI / 2, Math.PI); g.rotateX(-Math.PI / 2); g.scale(1, 0.42, 1); g.translate(0, 0.9, 0); k.add('sheet', g, '#c3cbc4'); for (let z = -l / 2 + 1.4; z < l / 2; z += 1.4) { const t = new THREE.TorusGeometry(w / 2 + 0.03, 0.05, 4, 12, Math.PI); t.scale(1, 0.42, 1); t.translate(0, 0.9, z); k.add('metal', t, '#9aa09c'); } }
  for (const [s, d, w, l, h] of [[41, 5, 7, 6, 2.9], [24, 33, 5, 5, 2.7], [56, 31, 5, 6, 2.7]]) { const p = NP(s, -d); k.frame(p[0], R, p[1], Math.atan2(U[1], U[0])); k.box('plaster', -w / 2, 0, -l / 2, w, h, l, CREAM); k.box('plaster', -w / 2 - 0.3, h, -l / 2 - 0.3, w + 0.6, 0.18, l + 0.6, TRIM); k.box('paint', -0.5, 0, l / 2, 1, 2.1, 0.04, '#5b4a3c'); for (const x of [-1.3, 1.3]) tank(k, x, h + 0.18, 0, 0.75, 1.5); }
}

/** Car porch: canopy with a pierced parapet on pairs of round pillars, steps, rail and ramp. v, its west side m */
function porch(k, S) {
  const [a, b] = PORCH.s, w = b - a, Y = 25.2; wallOn(k, NP(b, OUT), NP(a, OUT)); const D = PORCH.p - OUT, [h0, h1] = PORCH.h;
  k.box('plaster', -0.5, h0, 0, w + 1, 0.55, D, '#e6e2d6'); for (const [x, z, u, d] of [[-0.5, D - 0.2, w + 1, 0.2], [-0.5, 0.95, 0.2, D - 1.15], [w + 0.3, 0.95, 0.2, D - 1.15]]) k.box('plaster', x, h0, z, u, h1 - h0, d, WHITE);
  const hole = (x, z, r) => { k.box('plaster', ...(r ? [x, h1 - 0.95, z - 0.4, 0.014, 0.8, 0.8] : [x - 0.4, h1 - 0.95, z, 0.8, 0.8, 0.014]), BRICK); k.box('dark', ...(r ? [x + (x > 1 ? 0.012 : -0.004), h1 - 0.8, z - 0.25, 0.008, 0.5, 0.5] : [x - 0.25, h1 - 0.8, z + 0.012, 0.5, 0.5, 0.008]), '#7f8f98'); };
  for (let x = 0.3; x < w; x += 1.28) hole(x + 0.2, D, false); for (let z = 1.6; z < D - 0.3; z += 1.2) { hole(w + 0.5, z, true); hole(-0.514, z, true); }
  for (const x of [0.4, w - 0.4]) for (const z of [D - 0.75, D - 1.75]) { k.tube('plaster', [[x, Y - 0.3, z], [x, h0, z]], 0.24, '#ebe8de', 14); k.box('plaster', x - 0.4, Y - 0.3, z - 0.4, 0.8, 0.95, 0.8, BRICK); }
  // board on the west side and to the front, in both scripts
  const B = { art: 'courtsName', unlit: true }; S.add(k.m, w / 2 - 1.7, h0 + 0.35, D + 0.03, 3.4, 1.05, B); const m = k.m; k.m = m.clone().multiply(new THREE.Matrix4().makeTranslation(w + 0.53, 0, D - 0.4)).multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2)); S.add(k.m, 0.1, h0 + 0.35, 0, 3.4, 1.05, B); k.tube('metal', [[1.8, h0 + 1.5, 0.02], [1.8, h0 + 1.75, 0.3], [1.8, h0 + 1.6, 0.42]], 0.02, '#3c3d3f', 5); k.m = m;
  // landing, steps to the lane, ramp on the far side, black folding doors
  k.box('conc', 0.9, Y - 0.4, 0, w - 1.8, FLOOR - Y + 0.4, 1.7, '#7e7a74'); steps(k, 'conc', 1.1, w - 2.2, 3.7, Y, 1.7, FLOOR, '#8a8680', '#5e5a55'); for (const x of [1.15, w / 2, w - 1.15]) handrail(k, [[x, FLOOR, 1.6], [x, Y, 3.75]], 0.92); for (let i = 0; i < 6; i++) k.box('conc', -1.6 - i, Y - 0.4, 0.15, 1, 0.4 + (FLOOR - Y) * (1 - (i + 0.5) / 6), 1.3, '#8a867e'); k.box('conc', -0.7, Y - 0.4, 0, 1.7, FLOOR - Y + 0.4, 1.7, '#7e7a74');
  k.box('dark', w / 2 - 1.6, FLOOR, 0.04, 3.2, 3, 0.06, '#101112'); for (let x = w / 2 - 1.6; x < w / 2 + 1.6; x += 0.16) k.box('metal', x, FLOOR, 0.1, 0.03, 3, 0.02, '#26282a'); k.box('metal', w / 2 - 1.75, FLOOR, 0.02, 0.15, 3.15, 0.14, '#2a2c2e'); k.box('metal', w / 2 + 1.6, FLOOR, 0.02, 0.15, 3.15, 0.14, '#2a2c2e'); for (const x of [0.95, w - 2.05]) k.box('paint', x, FLOOR + 1.2, 0.03, 1.1, 1, 0.04, x < 2 ? '#2d4f86' : '#2b2c2e');
}
