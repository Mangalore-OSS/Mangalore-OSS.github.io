// The college block above the foot of Court Road: six-storey head at the road, a round glass stair, a long link set back behind it and the white wing with the curved front.
// Measured from three Street View positions of May 2025 crossed with each other (looked at again 24 Dec 2026; pano links in src/data/sources.js, `bishop` and `ksr`):
// (-328, -310.6) heading 4, (-338.3, -248.5) headings 60 and 112, (-337.4, -276.2) headings 0 and 60. Heights are above the college yard. What trees hide (ground floors, the back) is plain and estimated.
import * as THREE from 'three';
import { rr, rnd, pick, setSeed } from '../textures.js';
import { on, at, ac, tank } from '../route/parts.js';

const YARD = 4.9, CREAM = '#e9e2cf', LIGHT = '#f1ecdf', TAN = '#b8a07d', GROOVE = '#97815f', DARK = '#262b31', BLUE = '#3c7ba6';
/** Wall clad in tan boards: one dark joint every 0.42 m. */
const ribbed = (k, x, y, z, w, h, d) => { k.box('plaster', x, y, z, w, h, d, TAN); for (let q = y + 0.4; q < y + h; q += 0.42) k.box('dark', x + 0.01, q, z + d, w - 0.02, 0.03, 0.006, GROOVE); };
/** Runs of black below a ledge, as the rain leaves them. */
const runs = (k, x0, x1, y, z, n, len = 0.8) => { for (let i = 0; i < n; i++) { const w = rr(0.04, 0.14), h = rr(0.25, 1) * len; k.box('plaster', rr(x0, x1), y - h, z, w, h, 0.005, pick(['#cfc7b2', '#c4bba4', '#d6cfbd'])); } };
/** Dark window in a cream surround that stands out like a shallow box; three lights with a transom. */
function boxwin(k, x, y, w, h, { blue = false, nx = 3, d = 0.32, t = 0.13 } = {}) {
  k.box('dark', x, y, 0.004, w, h, 0.02, '#15181b'); const q = w / nx, th = h * 0.7;
  for (let i = 0; i < nx; i++) { k.box('panel', x + i * q + 0.03, y + 0.03, 0.026, q - 0.06, th - 0.04, 0.014, blue ? pick([BLUE, '#4a8bb5', '#33719c']) : pick([DARK, '#2f363d', '#22272c', '#39424a'])); k.box('panel', x + i * q + 0.03, y + th + 0.03, 0.026, q - 0.06, h - th - 0.06, 0.014, blue ? '#5a97bd' : pick(['#333b42', '#2a3036'])); }
  if (d) { for (const [a, b, u, v] of [[-t, -t, w + 2 * t, t], [-t, h, w + 2 * t, t], [-t, 0, t, h], [w, 0, t, h]]) k.box('plaster', x + a, y + b, 0, u, v, d, LIGHT); runs(k, x, x + w, y - t, 0.006, 3); }
}
const drum = (k, mat, x, y, z, r, h, c, a0 = 0, a = Math.PI * 2, seg = 28) => { const g = new THREE.CylinderGeometry(r, r, h, seg, 1, false, a0, a); g.translate(x, y + h / 2, z); k.add(mat, g, c); };

/** Head building at the road and the link behind it. p: north-west, south-west, south-east, north-east corner. */
export function head(k, S, b, h0) {
  setSeed(6501); const [NW, SW, SE] = b.p, FH = 3.36, TOP = 4.5, H = 24.2, D = 13;
  // west side along Court Road: four bays of deep cream grid between two tan strips, then a strip with long slots
  let L = on(k, NW, SW, h0); k.box('plaster', 0, -1.5, -D, L, H + 1.5, D, CREAM); const COL = [[11.9, 1.35], [14.5, 2.25], [17.7, 2.3], [20.8, 1.95]], X0 = 11.7, X1 = 22.9;
  ribbed(k, 10, -0.4, 0, 1.6, H + 0.2, 0.3); ribbed(k, X1, -0.4, 0, L - X1, H + 0.2, 0.22);
  for (let f = 0; f < 6; f++) { const y = TOP + f * FH - 2.3;
    k.box('dark', 2, y + 0.9, 0.004, 5.4, 0.8, 0.03, '#23282d'); for (let i = 0; i <= 5; i++) k.box('paint', 1.98 + i * 1.08, y + 0.9, 0.03, 0.05, 0.8, 0.03, '#4a4f53'); k.box('plaster', 1.7, y + 0.78, 0, 6, 0.12, 0.3, LIGHT); k.box('plaster', 1.7, y + 1.7, 0, 6, 0.12, 0.3, LIGHT); runs(k, 1.8, 7.6, y + 0.78, 0.006, 7, 1); k.box('dark', 8.5, y + 0.5, 0.004, 1.1, 0.8, 0.03, '#23282d'); k.box('plaster', 8.38, y + 0.38, 0, 1.34, 0.12, 0.22, LIGHT);
    for (const [x, w] of COL) { boxwin(k, x, y, w, 2.3, { d: 0, nx: w > 1.5 ? 3 : 2 }); if (f && rnd() < 0.16) ac(k, x + 0.5, y + 1.5, 0.02); }
    k.box('plaster', X0, y + 2.52, 0, X1 - X0, 0.34, 0.42, LIGHT); runs(k, X0, X1, y + 2.52, 0.006, 16); k.box('plaster', X0, y - 0.32, 0, X1 - X0, 0.2, 0.3, LIGHT); }
  for (const x of [11.6, 13.7, 17.05, 20.25, 22.72]) k.box('plaster', x, -0.4, 0, 0.36, H + 0.2, 0.42, LIGHT);
  k.box('plaster', -0.35, H - 0.2, -D - 0.3, L + 0.7, 0.32, D + 0.95, LIGHT); k.box('plaster', 0, H + 0.12, -0.3, L, 0.7, 0.2, CREAM); for (let i = 0; i < 6; i++) k.tube('metal', [[1 + i * 1.6, H + 0.8, -0.2], [1 + i * 1.6, H + 1.35, -0.2]], 0.02, '#8b8f90', 4); k.tube('metal', [[1, H + 1.3, -0.2], [9, H + 1.3, -0.2]], 0.02, '#8b8f90', 4); tank(k, 5, H + 0.1, -7, 0.9, 1.6); tank(k, 7.4, H + 0.1, -7, 0.9, 1.6);
  S.add(k.m, 9.4, H + 0.86, -0.12, 11, 0.62, { t: 'ST ALOYSIUS GONZAGA SCHOOL', clear: true, fg: '#4d5a70', unlit: true }); k.box('metal', 9.4, H + 0.78, -0.16, 11, 0.05, 0.05, '#7f868a');
  // south end: tan strip, two windows, tan strip, one window, and a corner that swings round to the glass stair
  L = on(k, SW, SE, h0); ribbed(k, 0, -0.4, 0, 1.8, H + 0.2, 0.22); ribbed(k, 7.2, -0.4, 0, 2.1, H + 0.2, 0.22);
  for (let f = 0; f < 6; f++) { const y = TOP + f * FH, t = f === 5 ? 2.6 : 2.1; for (const [x, w] of [[2, 1.7], [5.2, 1.75], [9.6, 2.2]]) boxwin(k, x, y - t, w, t, { nx: 2, d: 0.26 }); if (f) k.box('plaster', 9.3, y - t - 0.5, 0, L - 12.2, 0.2, 0.4, LIGHT); }
  const R = 2.8; k.box('plaster', L, -1, -D, 0.02, H, 0.02, CREAM); drum(k, 'plaster', L - R + 0.02, -1, -R + 0.02, R + 0.02, H + 0.9, LIGHT, 0, Math.PI / 2, 12); drum(k, 'plaster', L - R, H - 0.2, -R, R + 0.45, 0.34, LIGHT, 0, Math.PI / 2, 12);
  { const x = L + 2, z = -3.6, r = 2.2, T = 22.4; drum(k, 'panel', x, -1, z, r, T + 1, BLUE); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; k.tube('acp', [[x + Math.cos(a) * r, 0, z + Math.sin(a) * r], [x + Math.cos(a) * r, T, z + Math.sin(a) * r]], 0.035, '#2b4d63', 4); } for (let y = 1.1; y < T; y += 1.12) { const g = new THREE.TorusGeometry(r + 0.01, 0.03, 4, 28); g.rotateX(Math.PI / 2); g.translate(x, y, z); k.add('acp', g, '#2b4d63'); } for (let i = 0; i < 30; i++) { const a = rr(0.2, 2.8), y = 1.12 * Math.floor(rr(1, 19)); drum(k, 'panel', x, y, z, r + 0.012, 1.05, pick(['#5f9cc4', '#2f6a92', '#7fb3d2']), a, 0.36, 2); } drum(k, 'plaster', x, T, z, r + 0.4, 1, LIGHT); }
  // link, 9 m further back: a strip of dark windows that stands out over a row of deep ones, arches below
  const A = [-309, -246], B = [-283.2, -246.4]; L = on(k, A, B, h0); k.box('plaster', 0, -1, -9, L, 24, 9, CREAM); k.box('plaster', 0, 17.2, 0, L, 6, 0.9, LIGHT); k.box('plaster', -0.1, 23.1, -9.2, L + 0.2, 0.32, 10.5, LIGHT);
  const n = 7, w = L / n; for (let i = 0; i < n; i++) { const m = k.m; k.m = at(k, 0, 0, 0.9); boxwin(k, i * w + 0.14, 19, w - 0.28, 2.8, { nx: 2, d: 0 }); k.m = m; for (const y of [14.8, 7, 3.6]) boxwin(k, i * w + 0.6, y, w - 1.2, 1.9, { nx: 2, d: 0.4, t: 0.3 }); k.box('dark', i * w + 0.5, 10.2, 0.004, w - 1, 2, 0.03, '#3a3a36'); const g = new THREE.CircleGeometry((w - 1) / 2, 18, 0, Math.PI); g.translate(i * w + w / 2, 12.2, 0.034); k.add('dark', g, '#3a3a36'); }
  runs(k, 0, L, 17.2, 0.006, 40, 1.2);
}

/** White wing east of the link: tan slab with an open frame on the roof, a storey that curves out over blue windows, a plainer long part behind trees. p: left and right front corner first. */
export function gonzaga(k, S, b) {
  setSeed(6502); const h0 = YARD; // floors run level with the head building; the hill behind rises past its foot
  const L = on(k, b.p[0], b.p[1], h0), D = 14, X = 21, H = 23.4, Z = -5;
  k.box('plaster', 0.4, -1, -D, X - 0.4, H + 1, D - 1, CREAM);
  // slab, set back 5 m: 1.9 m wide to the front, 4 m to the west, both sides boarded; from it an open frame runs along the roof
  ribbed(k, -1, -1, Z - 4, 2.3, 27.8, 4); for (let q = -0.6; q < 26.6; q += 0.42) k.box('dark', -1.006, q, Z - 3.99, 0.006, 0.03, 3.97, GROOVE); k.box('plaster', -1.12, 26.8, Z - 4.1, 2.6, 0.16, 4.3, LIGHT);
  for (const z of [Z - 0.7, Z - 4]) k.box('plaster', 1.3, 25.6, z, 14.6, 1.1, 0.6, TAN); for (const x of [5.8, 10.6, 15.3]) { k.box('plaster', x, H - 0.2, Z - 0.7, 0.55, 2.2, 0.6, TAN); k.box('plaster', x, H - 0.2, Z - 4, 0.55, 2.2, 0.6, TAN); k.box('plaster', x, 25.6, Z - 3.6, 0.5, 0.9, 3, TAN); }
  // the curved storey over the recess
  const R = 3.4, z = 0.2; k.box('plaster', R, 17.1, -2.4, X - R, 6.3, 2.4 + z, LIGHT); drum(k, 'plaster', R, 17.1, z - R, R, 6.3, LIGHT, -Math.PI / 2, Math.PI / 2, 14); drum(k, 'plaster', R, 23.2, z - R, R + 0.4, 0.34, LIGHT, -Math.PI / 2, Math.PI / 2, 14); k.box('plaster', R, 23.2, -2.4, X - R + 0.2, 0.34, 2.8 + z, LIGHT); k.box('plaster', R, 17, -2.4, X - R + 0.1, 0.18, 2.55 + z, CREAM);
  { const m = k.m; k.m = at(k, 0, 0, z); for (let i = 0; i < 7; i++) { const x = 2.9 + i * 2.65; if (x < X - 1.7) boxwin(k, x, 18.9, 1.45, 2.8, { blue: true, nx: 1, d: 0.05, t: 0.05 }); } k.m = m; }
  k.m = at(k, 0, 0, -1); for (const y of [13.3, 9.4, 5.5, 1.6]) { k.box('dark', 1, y, 0.004, 1.2, 3.4, 0.03, '#1d2429'); for (let i = 0; i < 5; i++) { const x = 3.4 + i * 4.3; if (x < X - 2.9) boxwin(k, x, y, 2.8, 3.4, { blue: true, nx: 2, d: 0.08, t: 0.06 }); } k.box('plaster', 0.4, y - 0.4, 0, X - 0.4, 0.2, 0.35, LIGHT); runs(k, 0.6, X, y - 0.4, 0.006, 18); }
  // the long part, 8 m further back
  on(k, b.p[0], b.p[1], h0); k.box('plaster', X - 0.2, -1, -D - 6, L - X + 0.2, 24.4, D - 2, CREAM); k.box('plaster', X - 0.3, 23.4, -D - 6.2, L - X + 0.5, 0.3, D - 1.4, LIGHT); k.m = at(k, 0, 0, -8);
  for (let f = 0; f < 6; f++) { const y = 19.5 - f * 3.4, N = Math.round((L - X - 1) / 3.4), w = (L - X - 1) / N; for (let i = 0; i < N; i++) boxwin(k, X + 0.7 + i * w, y, w - 0.5, 2.1, { nx: 3, d: 0 }); k.box('plaster', X + 0.1, y - 0.16, 0, L - X - 0.2, 0.14, 0.4, LIGHT); k.box('plaster', X + 0.1, y + 2.1, 0, L - X - 0.2, 0.14, 0.4, LIGHT); runs(k, X + 0.4, L, y - 0.16, 0.006, 36); }
}
