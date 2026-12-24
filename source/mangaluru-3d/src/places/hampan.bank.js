// Canara Bank, Circle Office: two wings along Light House Hill Road and Balmatta Road that meet in a round end.
// Street View of May 2025, positions A10, A14 and N4 (links: src/data/sources.js, `hampan`). Read off two sight lines: height of the boards, bands, windows and the eave (good to about 0.5 m),
// pilasters on the hill side and the lower side (about 1 m). Estimated: radius of the round end, everything behind, the roof.
import * as THREE from 'three';
import { rr, setSeed, pick } from '../textures.js';
import { groundHeight } from '../terrain.js';
import { prism, steps, bush } from '../route/shape.js';
import { on, at, win, ac, ball, lattice } from '../route/parts.js';
import { near, board, streak } from './mgroad.kit.js';

const WHITE = '#e3e3dd', BLUE = '#2a78bd', DEEP = '#1f5f9d', OCHRE = '#c78a3c', len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
/** Outline moved out by d metres (outline runs against the clock). */
export const grown = (p, d) => p.map((b, i) => { const a = p[(i - 1 + p.length) % p.length], c = p[(i + 1) % p.length], n = (u, v) => { const L = len(u, v); return [(v[1] - u[1]) / L, -(v[0] - u[0]) / L]; }, [x, y] = n(a, b), [u, v] = n(b, c), q = 1 + x * u + y * v; return [b[0] + (x + u) / q * d, b[1] + (y + v) / q * d]; });
/** Roof over an outline: rises from the eave to a smaller outline further in, closed on top. Heights are heights over the sea of the model. */
export function eaves(k, mat, p, y, { over = 1.2, inn = 5, up = 2, color = '#7d7a76', under = '#5b5148', top = true, open = [] } = {}) {
  const A = grown(p, over), B = grown(p, -inn), pos = [], uv = [], low = [], tri = (a, b, c) => { for (const [e, h, n, u, v] of [a, b, c]) { pos.push(e, h, -n); uv.push(u, v); } }; let s = 0;
  p.forEach((_, i) => { const j = (i + 1) % p.length, L = len(A[i], A[j]), P = [...A[i], s], Q = [...A[j], s + L], R = [...B[j], s + L], T = [...B[i], s], v = (q, h, w) => [q[0], h, q[1], q[2], w]; s += L; if (open.includes(i)) return; const w = Math.hypot(over + inn, up); tri(v(P, y, 0), v(Q, y, 0), v(R, y + up, w)); tri(v(P, y, 0), v(R, y + up, w), v(T, y + up, w)); low.push([P, Q, p[j], p[i]]); });
  const make = (list, m, c) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(list, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(m === mat ? uv : list.filter((_, i) => i % 3 !== 1), 2)); g.computeVertexNormals(); k.frame(); k.add(m, g, c); };
  make(pos, mat, color); const u = []; for (const [P, Q, R, T] of low) for (const q of [P, R, Q, P, T, R]) u.push(q[0], y - 0.03, -q[1]); make(u, 'wood', under);
  if (top) { k.frame(); prism(k, mat, B.map(([e, n]) => [e, -n]), y + up - 0.05, y + up, color); }
}
/** Blue window of four panes under a hood that steps in like bricks. */
function window4(k, x, y, w = 1.35, h = 1.5) { win(k, x, y, w, h, { frame: BLUE, glass: '#39444d', nx: 2, ny: 2, z: 0.02 }); for (const [i, a] of [0.34, 0.2, 0.08].entries()) k.box('paint', x - a, y + h + 0.06 + (2 - i) * 0.12, 0, w + a * 2, 0.12, 0.3 - i * 0.07, i % 2 ? DEEP : BLUE); k.box('paint', x - 0.14, y - 0.14, 0, w + 0.28, 0.1, 0.14, BLUE); }

export function hpcanara(k, S, b, h0, P) {
  setSeed(6140); const p = b.p, n1 = [(p[1][1] - p[0][1]) / len(p[0], p[1]), -(p[1][0] - p[0][0]) / len(p[0], p[1])], n2 = [(p[4][1] - p[3][1]) / len(p[3], p[4]), -(p[4][0] - p[3][0]) / len(p[3], p[4])], R = 4.7;
  // centre of the round end: R inside both long walls
  const c1 = p[0][0] * n1[0] + p[0][1] * n1[1] - R, c2 = p[3][0] * n2[0] + p[3][1] * n2[1] - R, D = n1[0] * n2[1] - n1[1] * n2[0], C = [(c1 * n2[1] - c2 * n1[1]) / D, (n1[0] * c2 - n2[0] * c1) / D], a0 = Math.atan2(n1[1], n1[0]), a1 = Math.atan2(n2[1], n2[0]) + 2 * Math.PI, N = 16, arc = Array.from({ length: N + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / N; return [C[0] + Math.cos(a) * R, C[1] + Math.sin(a) * R]; });
  const ring = [p[0], ...arc, p[4]], TOP = 28.1, Y = { board: 17.4, first: 18.7, hill: 22, band: 22.6, top: TOP }; k.frame(); let lo = 1e9; for (const q of ring) lo = Math.min(lo, groundHeight(...q)); prism(k, 'plaster', ring.map(([e, n]) => [e, -n]), lo - 0.8, TOP, WHITE); void h0;
  const band = (g, y, h, d, c) => { const q = grown(ring, d); g.frame(); for (let i = 0; i < ring.length - 1; i++) { const L = on(g, q[i], q[i + 1], 0); g.box('paint', -0.01, y, -d - 0.05, L + 0.02, h, d + 0.05, c); } };
  band(k, 13, 1.35, 0.07, OCHRE); band(k, TOP - 0.55, 0.55, 0.12, BLUE); band(k, TOP - 1.35, 0.8, 0.06, OCHRE); band(k, Y.first, 0.22, 0.1, BLUE); eaves(k, 'sheet', ring, TOP, { over: 1.5, inn: 3.4, up: 1.5, color: '#77736f', under: '#6b6660', open: [] });

  // ---- hill side: two storeys over the road, ground floor at about 17.4 m
  { const L = on(k, p[0], arc[0], 0), n = 9, w = L / n; for (let i = 0; i <= n; i++) k.box('paint', Math.min(L - 0.8, Math.max(0, i * w - 0.4)), 16.6, -0.01, 0.8, TOP - 17.1, 0.38, BLUE);
    k.box('paint', 0, 21.4, 0, L, 0.42, 0.08, OCHRE); names(S, k, L, Y.hill, 1.35, 0.5);
    for (let i = 0; i < n; i++) { const m = i * w + w / 2; for (const s of [-1.05, 1.05]) window4(k, m + s - 0.6, 24, 1.2, 1.55); if (i === 4) { // the cash machine: door under a stepped blue hood, boxes on both sides
        k.box('dark', m - 1.5, 17.5, 0.02, 3, 2.5, 0.06, '#1f2124'); k.box('glass', m - 0.8, 17.5, 0.09, 1.6, 2.3, 0.03, '#8fa3ad'); for (const [q, a] of [0.7, 0.45, 0.2].entries()) k.box('paint', m - 1.5 - a, 20.1 + (2 - q) * 0.16, 0, 3 + a * 2, 0.16, 0.5 - q * 0.12, BLUE); board(S, k, m - 1.4, 20.65, 0.4, 2.8, 0.6, 'ATM · ಎಟಿಎಂ', { bg: BLUE, fg: '#fff', lit: true }); for (const x of [-2.4, 1.6]) { k.box('paint', m + x, 17.6, 0, 0.8, 2.2, 0.3, BLUE); S.add(k.m, m + x + 0.06, 17.8, 0.315, 0.68, 1.8, { word: '24×7', word2: 'ATM', art: 'word', bg: BLUE, fg: '#fff' }); } }
      else if (i === 5) { k.box('metal', m - 1.6, 17.4, 0.04, 3.2, 2.9, 0.08, '#2f6fae'); for (let y = 17.5; y < 20.2; y += 0.15) k.box('metal', m - 1.6, y, 0.12, 3.2, 0.03, 0.012, '#235a92'); }
      else if (i === 7) porch(k, S, m); else { window4(k, m - 1.6, 18.6, 1.3, 1.5); window4(k, m + 0.3, 18.6, 1.3, 1.5); if (i % 3 === 1) ac(k, m - 0.3, 20.7, 0.02); } }
    streak(k, 0.3, L - 0.3, Y.hill - 0.7, 1.4, 0.012, 60); streak(k, 0.3, L - 0.3, 24, 1.6, 0.012, 50, ['#8f8b80', '#a19c8f']); struts(k, L, TOP); fence(k, P, p[0], arc[0], 2.1, [[w * 4 - 0.5, w * 6 + 0.5], [w * 7, w * 8]]); }

  // ---- round end: the board and the bands go round it, windows on two floors, the low blue shed with the big box board at its foot
  { const q = grown(ring, 0); for (let i = 1; i <= N; i++) { const L = on(k, q[i], q[i + 1] || q[i], 0); if (i > N - 1) continue; const t = i / N, y = t < 0.5 ? Y.hill : Y.hill; k.box('acp', -0.06, y, 0.02, L + 0.12, 1.35, 0.44, BLUE); if (i % 4 === 2) window4(k, L / 2 - 0.55, 24.1, 1.1, 1.5); if (i % 4 === 2) window4(k, L / 2 - 0.55, 18.9, 1.1, 1.5); }
    const f = on(k, arc[5], arc[8], 0); board(S, k, 0.1, Y.hill + 0.15, 0.5, f - 0.2, 1.15, 'Canara Bank', { bg: BLUE, fg: '#fff', lit: true }); }
  { const g = groundHeight(-153.6, -731), a = [-155.6, -729.4], c = [-151.2, -733.2], L = on(k, a, c, g); k.box('plaster', 0, -0.4, -2.2, L, 2.9, 2.2, '#dfdfd8'); k.box('sheet', -0.35, 2.5, -2.5, L + 0.7, 0.07, 3.1, '#2d62a5', [0.05, 0, 0]); board(S, k, 0.2, 2.62, 0.62, L - 0.4, 1.35, 'Canara Bank', { word2: 'ಕೆನರಾ ಬ್ಯಾಂಕ್', bg: BLUE, bg2: '#e9c53c', fg: '#fff', fg2: '#1c3f7a', split: 0.64, lit: true }); win(k, 0.6, 0.8, 1.5, 1.2, { frame: BLUE, nx: 2, z: 0.02 }); k.box('dark', L - 1.7, 0, 0.01, 0.95, 2.05, 0.05, '#26364a'); }

  // ---- lower side: three storeys over Balmatta Road; pilasters about 4.7 m apart, glass door under a curved sheet, a gateway passage
  { const a = arc[N], L = on(k, a, p[4], 0), first = 5.5 - (len(p[3], p[4]) - L), w = 4.75, X = []; for (let x = first; x < L; x += w) X.push(x); for (const x of [0, ...X, L - 0.42]) k.box('paint', x < 0 ? 0 : Math.min(x, L - 0.8), 13, 0, 0.8, TOP - 13.5, 0.38, BLUE);
    names(S, k, L, Y.board, 1.25, 0.5);
    [0, ...X].forEach((x0, i) => { const x1 = X[i] ?? L, w1 = x1 - x0; if (w1 < 2.6) return; const m = x0 + w1 / 2 + 0.2; for (const y of [18.95, 23.3]) for (const s of w1 > 4 ? [-1.05, 1.05] : [0]) window4(k, m + s - 0.6, y, 1.2, 1.5); if (i % 2) ac(k, m - 0.4, 21.6, 0.02);
      if (i === 4) { k.box('dark', m - 1.1, 13.4, 0.02, 2.2, 2.6, 0.05, '#20252b'); win(k, m - 1.05, 13.5, 2.1, 2.4, { frame: BLUE, glass: '#6f8794', nx: 2, z: 0.05 }); const g = new THREE.CylinderGeometry(1.5, 1.5, 3, 18, 1, true, -0.95, 1.9); g.rotateZ(Math.PI / 2); g.rotateX(-0.35); g.translate(m, 15.1, 0.2); k.add('sheet', g, '#3c74b3'); }
      else if (i === 7) { k.box('dark', m - 1.7, 13.2, -0.02, 3.4, 3.4, 0.06, '#141516'); for (const s of [-1.7, 1.55]) k.box('paint', m + s, 13.2, 0.03, 0.15, 3.4, 0.16, BLUE); k.box('metal', m - 1.55, 13.2, 0.05, 1.5, 2.5, 0.05, '#4c5964'); }
      else window4(k, m - 0.65, 14.9, 1.3, 1.3); });
    streak(k, 0.3, L - 0.3, 17.3, 2, 0.012, 60); streak(k, 0.3, L - 0.3, 23.2, 1.6, 0.012, 50, ['#8f8b80', '#a19c8f']); struts(k, L, TOP); }
  { const L = on(k, p[4], p[0], 0); for (let i = 0; i < Math.floor(L / 5); i++) for (const y of [18.95, 23.3]) window4(k, 2 + i * 5, y, 1.2, 1.5); }
}
/** The board that runs along the wall: light blue, the name again and again in three scripts, a line of small words below. */
const names = (S, k, L, y, h, z) => { k.box('acp', 0.2, y, 0.05, L - 0.2, h, z - 0.05, BLUE); const T = [['ಕೆನರಾ ಬ್ಯಾಂಕ್', 'ವೃತ್ತ ಕಚೇರಿ, ಮಂಗಳೂರು'], ['केनरा बैंक', 'अंचल कार्यालय'], ['Canara Bank', 'Circle Office, Mangaluru']]; for (let x = 0.5, i = 0; x < L - 4; x += 4.25, i++) S.add(k.m, x, y + 0.08, z + 0.02, 4.1, h - 0.16, { word: T[i % 3][0], word2: T[i % 3][1], art: 'word', bg: BLUE, bg2: BLUE, fg: '#f4f6f4', fg2: '#e6eef2', split: 0.7, lit: true }); };
/** Struts under the overhanging roof, a spotlight on an arm at every second one. */
const struts = (k, L, y) => { for (let x = 1, i = 0; x < L - 0.5; x += 2.4, i++) { k.tube('metal', [[x, y - 1.2, 0.08], [x, y - 0.06, 1.4]], 0.028, '#8f9294', 5); if (i % 4 === 1) { k.tube('metal', [[x, y - 1.5, 0.1], [x, y - 1.3, 1.1]], 0.022, '#5c5f61', 5); k.box('metal', x - 0.16, y - 1.5, 1, 0.32, 0.24, 0.12, '#33363a', [0.5, 0, 0]); } } };
/** Porch: four square columns clad in brown stone, arches that step in, a blue box board on top, three steps. */
function porch(k, S, m) {
  const y = 17.4, H = 3; for (const x of [-2.6, -0.95, 0.5, 2.15]) for (const z of [0.1, 2.2]) { k.box('coursed', m + x, y - 0.8, z, 0.5, H + 0.4, 0.5, '#8b6a52'); for (const [i, a] of [0.12, 0.24].entries()) k.box('coursed', m + x - a, y + H - 0.4 + i * 0.2, z - (z > 1 ? 0 : 0), 0.5 + a * 2, 0.2, 0.5, '#94735a'); }
  k.box('plaster', m - 2.9, y + H, 0, 5.9, 0.35, 3, '#d9d8d1'); board(S, k, m - 2.8, y + H + 0.4, 2.95, 5.7, 0.9, 'Canara Bank', { word2: 'ವೃತ್ತ ಕಚೇರಿ · Circle Office', bg: BLUE, fg: '#fff', lit: true }); k.box('dark', m - 1, y + 0.3, 0.03, 2, 2.4, 0.05, '#23272b'); k.box('glass', m - 0.95, y + 0.3, 0.09, 1.9, 2.3, 0.03, '#77898f'); steps(k, 'conc', m - 2, 4, 3.6, y - 0.55, 2.6, y, '#9a7a68'); k.box('conc', m - 2.7, y - 0.9, 0, 5.6, 0.95, 2.7, '#97897c');
}
/** Black spike fence on an ochre dado, plants behind it. `gaps` in metres from a. */
function fence(k, P, a, b, off, gaps = []) {
  const L0 = len(a, b), u = [(b[0] - a[0]) / L0, (b[1] - a[1]) / L0], n = [u[1], -u[0]], pt = (d, o) => [a[0] + u[0] * d + n[0] * o, a[1] + u[1] * d + n[1] * o]; let run = [[1, L0 - 1.5]]; for (const [x, y] of gaps) run = run.flatMap(([p, q]) => (y <= p || x >= q ? [[p, q]] : [[p, x], [y, q]].filter(([s, t]) => t - s > 0.8)));
  for (const [x, y] of run) for (let d = x; d < y - 0.2; d += 2) { const e = Math.min(y, d + 2), A = pt(d, off), B = pt(e, off), g0 = groundHeight(...A), g1 = groundHeight(...B), g = Math.max(g0, g1), W = on(k, A, B, g); k.box('plaster', 0, -0.8, -0.14, W, 1.25, 0.28, pick([OCHRE, '#bd8237', '#cf9343'])); k.box('conc', 0, 0.45, -0.17, W, 0.06, 0.34, '#a9a294'); for (let i = 0.08; i < W; i += 0.16) k.box('metal', i, 0.5, -0.012, 0.024, 0.98, 0.024, '#1d1e20'); for (const h of [0.62, 1.28]) k.box('metal', 0, h, -0.018, W, 0.035, 0.036, '#1d1e20'); const [m, q] = pt(d + 1, off - 0.8); bush(P, m, groundHeight(m, q) + 0.1, q, rr(0.35, 0.6), { h: rr(0.7, 1.3), N: 18, size: 0.32, kind: pick(['broad', 'broad', 'flower']), tone: rr(0.9, 1.2) }); }
}
void at; void near; void ball; void lattice;
