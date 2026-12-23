// Long tiled house above the swimming pool, between the school and the pool. What is measured and what is not: LONGHOUSE in aloysius.xavier.data.js. x along a wall from left to right as seen from outside, y above the yard, z outwards.
import { plate, bush, worldOf } from '../route/shape.js';
import { rr } from '../textures.js';
import { YARD } from './aloysius.area.js';
import { LONGHOUSE as H } from './aloysius.xavier.data.js';
import { plan, side, thin, face, tint } from './aloysius.xavier.tools.js';

const WALL = '#a9bcc6', STRIP = '#7f97a2', FASCIA = '#a2675f', IRON = '#2b3338';
/** Window under a low arch: a sunk field in the arch, casements with bars below it. */
function lancet(k, x, y, w, h, shut) {
  const n = 8, rise = 0.28, P = [[x, y + h - 0.95], [x + w, y + h - 0.95], [x + w, y + h - rise]]; for (let i = 1; i < n; i++) { const u = 1 - i / n; P.push([x + w * u, y + h - rise + rise * Math.sin(Math.PI * u)]); } P.push([x, y + h - rise]);
  plate(k, 'plaster', P, 0.002, 0.03, '#93a9b4'); k.box('dark', x, y, 0.004, w, h - 0.98, 0.02, '#1d2529'); for (let i = 0; i <= 10; i++) k.box('metal', x + (w - 0.025) * i / 10, y, 0.03, 0.025, h - 0.98, 0.02, IRON); for (const q of [0, 0.5]) k.box('metal', x + (w - 0.05) * q, y, 0.05, 0.05, h - 0.98, 0.02, '#8a9aa2');
  k.box('plaster', x - 0.06, y - 0.08, 0, w + 0.12, 0.08, 0.1, WALL); if (!shut) k.box('panel', x + w, y + 0.02, 0.05, 0.04, h - 1.02, 0.5, '#7c919b', [0, 0.35, 0]);
}
export function* longhouse({ kg, kb, P }) {
  const [s0, s1] = H.s, [t0, t1] = H.t, E = H.eave, L = s1 - s0, W = t1 - t0;
  // wall to the pool: strips between the bays, one arched window in each, two storeys
  side(kg, [s1, t1], [s0, t1], YARD); thin(kg, 'plaster', [0, L], [H.east - 2.5, E], [], WALL);
  for (let i = 0; i < 9; i++) { const s = H.first + H.bay * (i + 0.5); if (s > s1 - 1) break; lancet(kg, s1 - s - 0.72, H.up[0], 1.44, H.up[1], i % 3 === 0); lancet(kg, s1 - s - 0.72, H.low[0], 1.44, H.low[1] + 0.6, true); }
  for (let s = H.first; s < s1 - 0.3; s += H.bay) kg.box('plaster', s1 - s - 0.32, H.east - 2.5, 0, 0.64, E - H.east + 2.3, 0.12, STRIP);
  yield null;
  side(kg, [s0, t0], [s1, t0], YARD); thin(kg, 'plaster', [0, L], [H.west - 2.5, E], [], WALL); for (let i = 0; i < 9; i++) { const x = 1.3 + H.bay * (i + 0.5) - 0.72; if (x < L - 2) lancet(kg, x, -2.1, 1.44, 2.1, i % 2 === 0); } // windows on this side ESTIMATED: only dark openings show under the eaves
  side(kg, [s0, t1], [s0, t0], YARD); thin(kg, 'plaster', [0, W], [H.east - 2.5, E], [], WALL); side(kg, [s1, t0], [s1, t1], YARD); thin(kg, 'plaster', [0, W], [H.east - 2.5, E], [], WALL);
  yield null;
  // hipped roof, its boards red-brown
  plan(kg, YARD); const o = H.over, a = s0 - o, b = s1 + o, c = -(t0 - o), d = -(t1 + o), m = (c + d) / 2, r = H.ridge, h = 2.9, A = tint('#a5553b'), B = tint('#96492f'), e = E - 0.05, R = [[a + h, r, m], [b - h, r, m]];
  face(kg, 'tile', [[a, e, c], [b, e, c], R[1], R[0]], A); face(kg, 'tile', [[a, e, d], [b, e, d], R[1], R[0]], B); face(kg, 'tile', [[a, e, c], [a, e, d], R[0]], A); face(kg, 'tile', [[b, e, c], [b, e, d], R[1]], B);
  for (const [p, q] of [[R[0], R[1]], [[a, e, c], R[0]], [[a, e, d], R[0]], [[b, e, c], R[1]], [[b, e, d], R[1]]]) kg.tube('plaster', [p, q].map(([x, y, z]) => [x, y + 0.05, z]), 0.12, '#96533f', 5);
  for (const [x, z, w, q] of [[a, c - 0.03, b - a, 0.06], [a, d - 0.03, b - a, 0.06], [a - 0.03, d, 0.06, c - d], [b - 0.03, d, 0.06, c - d]]) kg.box('paint', x, e - 0.3, z, w, 0.27, q, FASCIA);
  kg.box('dark', a + 0.05, e - 0.12, d + 0.05, b - a - 0.1, 0.03, c - d - 0.1, '#4a4a48');
  // small gable to the garden with a grey sheet before it
  { const [x, w] = H.dormer, g = c + 0.9, y = e + 2.3; face(kg, 'tile', [[x - w / 2, e, g], [x, y, g], [x, y, g - 4], [x - w / 2, e, g - 4]], A); face(kg, 'tile', [[x + w / 2, e, g], [x, y, g], [x, y, g - 4], [x + w / 2, e, g - 4]], B); plate(kg, 'plaster', [[x - w / 2 + 0.2, e], [x + w / 2 - 0.2, e], [x, y - 0.25]], g - 0.4, g - 0.25, '#cfc6b4'); face(kg, 'sheet', [[x - 1.6, e + 0.3, g], [x + 2.4, e + 0.3, g], [x + 2.4, e - 0.7, g + 2.2], [x - 1.6, e - 0.7, g + 2.2]], '#a9b4bb', 0.04); for (const q of [x - 1.5, x + 2.3]) kg.box('metal', q, H.west - 0.6, g + 2, 0.08, e - H.west, 0.08, '#8a8f92'); }
  yield null;
  // garden on the school's side: bananas, crotons, one pink bougainvillea [tower]
  plan(kb, YARD); for (let i = 0; i < 26; i++) { const s = 79 + i * 1.5 + rr(-0.5, 0.5), t = rr(24, 29.4), [E1, N1] = worldOf(kb, s, -t); bush(P, E1, YARD + H.west - 0.2, N1, rr(0.7, 1.3), { h: rr(1, 2.4), kind: ['banana', 'broad', 'fine', 'banana', 'vine'][i % 5], N: 16, size: 0.9 }); if (i % 7 === 0) yield null; }
}
