// St Aloysius campus, part "hill": the bus stop on Light House Hill Road. Two shelters, what stands and lies round them, and the marks on the road before them.
// MEASURED: rows, columns and heights of the shelters, crossed from [A9] to [A13], good to 0.2 m. SEEN: colours, names, benches, bollards, posts and chain, kerbs, yellow lines. ESTIMATED: size of stains, cracks and litter. Pictures of May 2025, looked at 2026-12-23.
// NOT SHOWN by any picture: a lamp inside the shelters (none is drawn), a timetable, a kiosk or a bin at the stop.
import * as THREE from 'three';
import { rr, rnd, pick } from '../textures.js';
import { on } from '../route/parts.js';
import { HILL, SHELTERS, NKM } from './aloysius.hill.data.js';
import { H, lay, line, turned, walk, dist } from './aloysius.hill.kit.js';

const BLUE = '#8fa3b8', PALE = '#a9b6c2', CREAM = '#d9cda6', BLACK = '#1d1e21', UP = 0.31; // the floor lies a low step over the footpath
/** Floor of a shelter as a polygon: feet stand higher there. */
export const FLOORS = SHELTERS.map(({ a, b }) => { const L = dist(a, b), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], p = (x, z) => [a[0] + u[0] * x + u[1] * z, a[1] + u[1] * x - u[0] * z]; return [p(-0.45, 0.4), p(L + 0.45, 0.4), p(L + 0.45, -2.6), p(-0.45, -2.6)]; });
export const FLOOR = UP;
/** A place in shelter i: x metres from the first column along the front, z metres towards the road. Returns [e, n]. */
export const inStop = (i, x, z) => { const { a, b } = SHELTERS[i], L = dist(a, b), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; return [a[0] + u[0] * x + u[1] * z, a[1] + u[1] * x - u[0] * z]; };
/** Compass (radians) of somebody in shelter i who looks at the road. */
export const facing = (i) => { const { a, b } = SHELTERS[i]; return Math.atan2(b[1] - a[1], -(b[0] - a[0])); };

/** Rectangle of thin cream strips on a face, standing 12 mm proud. */
const frame = (k, x, y, z, w, h, t, c = CREAM, d = 0.014) => { k.box('plaster', x, y, z, w, t, d, c); k.box('plaster', x, y + h - t, z, w, t, d, c); k.box('plaster', x, y + t, z, t, h - 2 * t, d, c); k.box('plaster', x + w - t, y + t, z, t, h - 2 * t, d, c); };
function column(k, x, z) {
  k.box('plaster', x - 0.27, 0, z - 0.27, 0.54, 0.09, 0.54, CREAM); k.box('plaster', x - 0.24, 0.09, z - 0.24, 0.48, 0.62, 0.48, BLUE); k.box('plaster', x - 0.28, 0.71, z - 0.28, 0.56, 0.09, 0.56, CREAM);
  const m = k.m; for (let q = 0; q < 4; q++) { k.m = m.clone().multiply(new THREE.Matrix4().makeTranslation(x, 0, z)).multiply(new THREE.Matrix4().makeRotationY(q * Math.PI / 2)); frame(k, -0.21, 0.14, 0.241, 0.42, 0.52, 0.045); k.box('plaster', -0.09, 0.31, 0.241, 0.18, 0.18, 0.014, CREAM); } k.m = m;
  turned(k, 'plaster', x, 0.8, z, [[0.2, 0], [0.21, 0.05], [0.17, 0.1], [0.15, 0.12], [0.145, 1.58], [0.17, 1.62], [0.16, 1.68], [0.22, 1.76], [0.22, 1.85]], BLUE, 14); const g = new THREE.TorusGeometry(0.175, 0.028, 5, 14); g.rotateX(Math.PI / 2); g.translate(x, 2.45, z); k.add('plaster', g, CREAM); k.box('plaster', x - 0.24, 2.58, z - 0.24, 0.48, 0.075, 0.48, CREAM);
}

export function* shelters(k, S) {
  for (const [i, { a, b }] of SHELTERS.entries()) {
    const L = on(k, a, b, HILL + UP), D = 2.2, c = L / 2;
    // floor of dark polished slabs with light joints, a grey granite step round it
    k.box('conc', -0.45, -0.45, -D - 0.4, L + 0.9, 0.43, D + 0.8, '#6f7274'); k.box('panel', -0.41, -0.02, -D - 0.36, L + 0.82, 0.02, D + 0.72, '#4d5155'); for (let x = 0.2; x < L + 0.3; x += 0.62) k.box('conc', x, 0, -D - 0.36, 0.012, 0.0125, D + 0.72, '#6a6d6e'); for (const z of [-1.9, -1.28, -0.66, -0.04]) k.box('conc', -0.41, 0, z, L + 0.82, 0.0135, 0.012, '#6a6d6e');
    for (let q = 0; q < 4; q++) for (const z of [0, -D]) column(k, L * q / 3, z); yield null;
    // two flat wall pieces in the back row, in the outer bays, with a paper pasted on one of them
    for (const x of [L / 6, L * 5 / 6]) { k.box('plaster', x - 0.285, 0, -D - 0.07, 0.57, 2.655, 0.14, BLUE); frame(k, x - 0.285, 0.05, -D + 0.07, 0.57, 2.55, 0.05); frame(k, x - 0.285, 0.05, -D - 0.084, 0.57, 2.55, 0.05); }
    { const x = i ? L / 6 : L * 5 / 6; k.box('paint', x - 0.13, 1.42, -D + 0.071, 0.24, 0.33, 0.013, '#e6e4dc', [0, 0, 0.03]); for (let q = 0; q < 4; q++) k.box('paint', x - 0.1, 1.49 + q * 0.055, -D + 0.085, 0.17 - q * 0.02, 0.012, 0.012, '#6b6d74', [0, 0, 0.03]); }
    // beam all round, ceiling, cornice in three steps
    for (const z of [-0.17, -D - 0.17]) k.box('plaster', -0.17, 2.655, z, L + 0.34, 0.36, 0.34, BLUE); for (const x of [-0.17, L - 0.17]) k.box('plaster', x, 2.655, -D + 0.17, 0.34, 0.36, D - 0.34, BLUE); k.box('plaster', 0.17, 2.94, -D + 0.17, L - 0.34, 0.075, D - 0.34, '#c4cad0'); for (const z of [0.17, -D - 0.184]) for (const y of [2.7, 2.92]) k.box('plaster', -0.18, y, z, L + 0.36, 0.035, 0.014, CREAM);
    for (const [o, y, h, col] of [[0.27, 3.015, 0.1, '#cfc29b'], [0.42, 3.115, 0.11, PALE], [0.55, 3.225, 0.125, '#c5b893']]) k.box('plaster', -o, y, -D - o, L + 2 * o, h, D + 2 * o, col); k.box('conc', -0.4, 3.35, -D - 0.4, L + 0.8, 0.014, D + 0.8, '#7f7c74'); yield null;
    // name wall over the middle of the front: two low wings, the high middle with the name
    k.box('plaster', c - 2.4, 3.35, -0.16, 4.8, 0.62, 0.26, BLUE); k.box('plaster', c - 2.46, 3.97, -0.22, 4.92, 0.08, 0.38, CREAM); for (const x of [c - 2.32, c + 1.3]) frame(k, x, 3.43, 0.1, 1.02, 0.46, 0.045); k.box('plaster', c - 1.22, 3.35, -0.2, 2.44, 1.36, 0.36, BLUE); k.box('plaster', c - 1.3, 4.71, -0.28, 2.6, 0.09, 0.52, CREAM); frame(k, c - 1.17, 3.46, 0.16, 2.34, 1.2, 0.05); k.box('panel', c - 1.07, 3.54, 0.16, 2.14, 1.06, 0.03, '#8d9196'); S.add(k.m, c - 1.06, 3.55, 0.205, 2.12, 1.04, { art: 'hillshelter', kn: !i, unlit: true });
    // one row of black slab benches, one to a bay
    for (let q = 0; q < 3; q++) { const w = L / 3 - 0.72, x = L * q / 3 + 0.36, z = -1.86; k.box('panel', x, 0.4, z, w, 0.055, 0.44, '#1c1d20'); for (const u of [0.12, w - 0.16]) { for (const v of [0.05, 0.35]) k.box('metal', x + u, 0, z + v, 0.04, 0.4, 0.04, BLACK); k.box('metal', x + u, 0.36, z + 0.05, 0.04, 0.035, 0.34, BLACK); } }
    // rain streaks below the cornice and the feet of the wall pieces darker
    for (let q = 0; q < 16; q++) { const h = rr(0.08, 0.3); k.box('plaster', rr(0, L), 3.0 - h, 0.171, rr(0.05, 0.2), h, 0.0128, pick(['#7d8b99', '#76818b'])); }
    if (i) k.tube('dark', [[L + 0.3, 3.35, 0.3], [L + 0.5, 3.1, 0.62], [L + 0.42, 2.2, 0.6], [L + 0.5, 1.5, 0.52], [L + 0.38, 1.25, 0.5]], 0.011, '#151517', 4); // loose black wire at the right end [A12] [A13]
    yield null;
  }
  // three black posts across the west end of the footpath, one more at the corner of the mosque [A9] [A8]
  for (const [e, n] of [[30.6, -462], [30.2, -462.9], [29.9, -463.7], [20, -461]]) { k.frame(e, H(e, n) + 0.16, n); turned(k, 'dark', 0, 0, 0, [[0.1, 0], [0.085, 0.03], [0.08, 0.86], [0.095, 0.88], [0.09, 0.95], [0.001, 0.97]], BLACK, 12); k.box('paint', -0.005, 0.72, -0.086, 0.01, 0.05, 0.172, '#6d6f72'); }
  // low posts with a hanging chain behind the shelters [A10] [A12]
  { const P = [[31.6, -455.4], [38, -455.1], [44, -455.2], [50, -455.5], [55.2, -456.3]], [L, a] = walk(P), N = Math.round(L / 2.3), q = Array.from({ length: N + 1 }, (_, i) => a(L * i / N)); q.forEach(([e, n], i) => { k.frame(e, H(e, n) + 0.1, n); k.tube('metal', [[0, -0.1, 0], [rr(-0.04, 0.04), 0.55, rr(-0.04, 0.04)]], 0.035, i % 3 ? '#3a3b3d' : '#6d5a35', 6); }); k.frame(); q.slice(1).forEach(([e, n], i) => { if (i === 4 || i === 7) return; const [x, y] = q[i], h = H(e, n) + 0.1; k.tube('metal', [0, 0.25, 0.5, 0.75, 1].map((t) => [x + (e - x) * t, h + 0.5 - 0.22 * 4 * t * (1 - t), -(y + (n - y) * t)]), 0.012, '#55534f', 4); }); } // two spans are open, people walk through
  // small red cone on the footpath, paper, cups and plastic between shelters and kerb
  for (const [e, n] of [[43.6, -462.1], [59.6, -465.4]]) { k.frame(e, H(e, n) + 0.18, n, 1); turned(k, 'paint', 0, 0, 0, [[0.14, 0], [0.14, 0.03], [0.09, 0.04], [0.02, 0.42], [0.001, 0.43]], '#d94a26', 10); }
  for (let i = 0; i < 90; i++) { const e = rr(29, 66), n = rnd() < 0.55 ? rr(-456, -453.4) : rr(-463, -455.6); k.frame(e, H(e, n) + (n > -455.6 ? 0.13 : 0.2), n, rr(0, 3)); if (FLOORS.some((F) => dist([e, n], F[0]) < 0.5)) continue; const w = rr(0.04, 0.16); k.box('paint', 0, 0, 0, w, rr(0.005, 0.03), w * rr(0.4, 1), pick(['#e8e6de', '#dcdad0', '#c9d3da', '#b7a68a', '#d8b24a', '#a94a40', '#7f9a6a'])); } yield null;
}

/** Yellow lines of the bay, joints, cracks, patches and the oil that buses leave [A9] to [A13]. */
export function* bay(k) {
  const Y = '#c1a45a', old = '#b9a873', W = '#cfcbc0', O = { step: 1.5 }, worn = (P, w, c, d = 2.6) => { const [L] = walk(P); for (let s = 0; s < L;) { const l = rr(0.5, 1) * d; line(k, 'paint', P, w * rr(0.75, 1), 0.046, rnd() < 0.35 ? old : c, { from: s, to: Math.min(L, s + l), step: 1.5 }); s += l + (rnd() < 0.3 ? rr(0.25, 0.7) : rr(0.02, 0.09)); } };
  worn([[22.5, -465.2], [24.8, -465.5], [27.8, -466.3]], 0.1, Y, 1.4); worn([[24.3, -466.8], [30, -467.2], [40, -468.5], [47.4, -469.6], [52.8, -470.5], [62.7, -471.6], [67, -472.3]], 0.12, Y, 3.4); worn([[28.8, -467], [28.6, -468.9]], 0.12, Y); // long line beside the bay, with a short one across it
  worn([[42, -468.9], [47, -471.1], [52.6, -473.3]], 0.12, Y); worn([[43.4, -472.5], [51.4, -470.6]], 0.12, Y); worn([[52.6, -473.3], [53, -470.6]], 0.12, Y); // crossed box at its east end
  worn([[31.2, -470.8], [44, -472.4], [56.9, -474.2]], 0.2, W, 4); line(k, 'dark', [[33, -471.3], [44, -472.8], [57.1, -474.6]], 0.04, 0.034, '#4b463f', O); // old white line, with an open joint next to it
  yield null;
  const blob = (e, n, a, b, q) => { const t = rr(0, 6.28); return Array.from({ length: 11 }, (_, i) => { const u = i / 11 * 6.283, r = rr(0.72, 1.12), x = Math.cos(u) * a * r, y = Math.sin(u) * b * r; void t; return [e + x * Math.cos(q) - y * Math.sin(q), n + x * Math.sin(q) + y * Math.cos(q)]; }); };
  for (let i = 0; i < 34; i++) { const e = i < 24 ? rr(32, 58) : rr(-14, 24), n = i < 24 ? rr(-467.4, -464.6) - Math.max(0, e - 48) * 0.18 : rr(-468.4, -466.4), r = rr(0.12, 0.5); lay(k, 'conc', blob(e, n, r * rr(1.2, 2.2), r, rr(-0.3, 0.2)), 0.06, pick(['#6b645a', '#7a7267', '#5f594f']), { cell: 9 }); if (r > 0.3) lay(k, 'conc', blob(e, n, r * 0.7, r * 0.5, 0), 0.074, '#4d4841', { cell: 9 }); } yield null;
  for (const [e, n, w, d, a, c] of [[35.4, -466.2, 5.4, 1.7, -0.12, '#a59d90'], [50.6, -466.7, 3.4, 1.5, -0.12, '#857d72'], [58.6, -469.4, 2.6, 1.5, -0.2, '#b6ad9e']]) { const cs = Math.cos(a), sn = Math.sin(a); lay(k, 'conc', [[-w, -d], [w, -d], [w * 0.96, d], [-w * 0.98, d * 0.92]].map(([x, y]) => [e + (x * cs - y * sn) / 2, n + (x * sn + y * cs) / 2]), 0.036, c, { cell: 4 }); }
  for (const [e, n, q, m] of [[33, -465.4, -0.4, 9], [41, -466.8, 2.2, 7], [46.4, -468.2, -1.2, 8], [54.6, -468.4, -0.2, 10], [59.4, -470.8, 2.6, 7], [26, -468.6, 0.3, 8], [38.2, -470.6, -0.1, 9]]) { let p = [e, n], u = q, P = [p]; for (let i = 0; i < m; i++) { u += rr(-0.55, 0.55); p = [p[0] + Math.cos(u) * 0.55, p[1] + Math.sin(u) * 0.55]; P.push(p); } line(k, 'dark', P, rr(0.012, 0.028), 0.049, '#544e46', { step: 1 }); if (m > 8) { const s = P[4]; line(k, 'dark', [s, [s[0] + 0.5, s[1] - 0.5], [s[0] + 0.7, s[1] - 1.1]], 0.014, 0.049, '#544e46', { step: 1 }); } }
  void NKM; yield null;
}
