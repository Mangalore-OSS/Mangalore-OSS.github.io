// The walls round Xavier Block, LCRI, the pool and the grounds that no picture shows, and the strips of cement at their feet.
// ESTIMATED: every window, door and pipe here. Storeys, colours and window sizes are those of the sides of the same building that are seen.
import { YARD, world, local, campusHeight } from './aloysius.data.js';
import { XAVIER as X, LCRI as C, J, LANE, LONGHOUSE as H, POOL as Q, poolAt } from './aloysius.xavier.data.js';
import { rr } from '../textures.js';
import { LEVELS, level } from './aloysius.xavier.levels.js';
import { LOW } from './aloysius.xavier.field.data.js';
import { wallOn, win, door, grille, pipe, foot, ledge, cooler, apron } from './aloysius.out.kit.js';

/** Ground beside a wall, d metres before it, at x along it. */
const ground = (a, b, x, d = 2) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; return campusHeight(...world(a[0] + u[0] * x + u[1] * d, a[1] + u[1] * x - u[0] * d)); };

/** North wall of LCRI: four storeys over the road and those below it as far as the ground lets them. */
export function* lcriSide({ kg, kb: k }) {
  const a = [C.s[0], C.t[1]], b = [C.s[0], C.t[0]], L = wallOn(k, a, b, C.base), F = [...C.floors, -2.9, -6.1, -9.3], n = 5, d = L / n;
  for (const y of F) { for (let i = 0; i < n; i++) { const x = d * (i + 0.5), g = ground(a, b, x) - C.base; if (y < g - 0.3) continue; const stair = i === 2; if (stair) grille(k, x - 0.8, y + 0.7, 1.6, 1.5, { nx: 4, ny: 4, c: '#fffbe8' }); else win(k, x - 1.15, y + 0.95, 2.3, 1.25, { nx: 4, bars: 6, frame: '#cfcdc6', glass: '#45536a', wall: '#f1cd72', open: (i + F.indexOf(y)) % 5 === 1 ? 2 : 0 }); if (!stair) k.box('plaster', x - 1.25, y + 0.32, 0, 2.5, 0.52, 0.1, '#e79a45'); } if (y < 0) ledge(k, 0, L, y - 0.3, { c: '#fffbe8', h: 0.4, d: 0.12 }); }
  for (let i = 0; i <= n; i++) k.box('plaster', Math.min(L - 0.5, Math.max(0, d * i - 0.25)), ground(a, b, Math.min(L, d * i)) - C.base - 1, 0, 0.5, C.parapet[0] - ground(a, b, Math.min(L, d * i)) + C.base + 1, 0.3, '#fffbe8');
  for (const i of [1, 4]) pipe(k, d * i + 0.42, ground(a, b, d * i) - C.base, C.parapet[0], { c: '#e6c98f' }); for (const [i, y] of [[0, 3.4], [3, 6.6], [4, -2.9]]) cooler(k, d * i + 0.5, y + 0.15); yield null;
  apron(kg, a, b, 1.5); apron(kg, [C.s[1], C.t[1]], a, 1.6); yield null;
}
/** South wall of Xavier Block between the front, which is seen, and the last eleven metres, which show from Centenary Ground: the window rows of the north wall go on here, the other way round. */
export function* xavierSide({ kg, kb: k }) {
  const a = [X.s[1], X.t[0]], b = [X.s[1], X.t[1]], L = wallOn(k, a, b, J), Y = (l) => l.y - level('f0').y;
  for (const l of LEVELS) { if (l.id === 'f4') continue; const y = Y(l); for (const [i, x] of [3.4, 7.1, 10.9, 15, 18.8, 22.2, 25.8, 29.6].entries()) { if (y + 1 < ground(a, b, x + 1) - J) continue; if (i === 3) grille(k, x + 0.2, y + 1, 1.7, 1.6, { nx: 4, ny: 4, c: '#e4d5ab' }); else win(k, x, y + 1.15, 2.1, 1.9, { nx: 3, top: 0.4, frame: '#c9c7c0', glass: '#2b3033', wall: '#e4d5ab', open: (i * 2 + l.y) % 7 < 1 ? 1 : 0 }); } yield null; }
  for (const x of [0.4, 13.4, 28.4]) pipe(k, x, ground(a, b, x) - J, Y(level('f4')), { c: '#e6ad93', z: 0.26 }); for (const [x, id] of [[5.7, 'f1'], [21, 'f2'], [9.4, 'b1'], [24.6, 'f0']]) cooler(k, x, Y(level(id)) + 0.3);
  apron(kg, a, [X.s[1], X.t[1] + 1], 1.6); apron(kg, [X.s[1] + 1.6, X.t[1]], [X.s[0], X.t[1]], 1.4); yield null;
}
/** The long tiled house: its south end, two doors to the garden, one at the north end, cement round it. */
export function* longSides({ kg, kb: k }) {
  const [s0, s1] = H.s, [t0, t1] = H.t, o = { frame: '#8a9aa2', wall: '#a9bcc6', bars: 6 };
  for (const [a, b, near] of [[[s1, t0], [s1, t1], 1], [[s0, t1], [s0, t0], 0]]) { const L = wallOn(k, a, b, YARD), P = (u) => (near ? u : L - u); for (const u of [2.4, 5.3, 8.2]) win(k, P(u) - 0.65, H.up[0], 1.3, 1.9, { ...o, shade: 0.4, open: u === 5.3 ? 1 : 0 }); for (const u of [6.2, 8.8]) win(k, P(u) - 0.6, H.low[0] + 0.5, 1.2, 1.3, { ...o }); if (near) door(k, P(9.1) + 0.55, H.east + 0.1, 0.9, 2.1, { c: '#7c919b', leaf: 1, wall: '#7f97a2' }); ledge(k, 0, L, H.up[0] - 0.65, { c: '#7f97a2', h: 0.18, d: 0.1 }); } yield null;
  const L = wallOn(k, [s0, t0], [s1, t0], YARD); for (const x of [11.9, 28.7]) door(k, x - 1.5, H.west + 0.1, 1.2, 2.2, { c: '#7c919b', shade: 0.6, wall: '#7f97a2' }); for (const x of [0.4, L / 2, L - 0.4]) pipe(k, x, H.west, H.eave, { c: '#8d9ba2' });
  apron(kg, [s0 - 1, t0], [s1 + 1, t0], 1.1); apron(kg, [s1, t0], [s1, t1], 1.1); apron(kg, [s0, t1], [s0, t0], 1.1); yield null;
}
/** Shed beyond the small pool: the two walls away from the pool, windows under the eaves, gates in the end towards the slope. */
export function* shedSides({ kg, kb: k }) {
  const { u, v } = Q.shed, P = [[u[1], v[0]], [u[1], v[1]], [u[0], v[1]], [u[0], v[0]]].map((p) => poolAt(...p)), hi = '#dba690', pier = '#a3503f';
  for (let i = 0; i < 3; i++) { const L = wallOn(k, P[i], P[i + 1], LANE), n = i === 1 ? 9 : 4, d = L / n; if (i) k.box('plaster', 0, -0.8, -0.25, L, 4.35, 0.25, hi); foot(k, 0, L, -0.8, 0.7, pier);
    for (let j = 0; j <= n; j++) k.box('plaster', Math.min(L - 0.5, Math.max(0, d * j - 0.25)), -0.8, 0, 0.5, 4.2, 0.16, pier); for (let j = 0; j < n; j++) if (i === 1 && (j === 2 || j === 6)) door(k, d * j + d / 2 - 1.2, 0.1, 2.4, 2.6, { c: '#5f7480', wall: '#c98d78', shade: 0.7 }); else win(k, d * j + 0.8, 1.9, d - 1.6, 1, { nx: 4, frame: '#b9bdb6', wall: pier }); ledge(k, 0, L, 3.4, { c: '#b9bcb6', h: 0.14, d: 0.4, mat: 'metal' }); apron(kg, P[i], P[i + 1], 1.4); }
  yield null; // rear gable under the round roof
  const L = wallOn(k, P[2], P[3], LANE), n = 10, up = 3.4, R = (L * L / 4 + up * up) / (2 * up), p = [[0, 3.5]]; for (let j = 1; j < n; j++) { const x = L * j / n - L / 2; p.push([L * j / n, 3.5 + Math.sqrt(R * R - x * x) - (R - up) - 0.1]); } p.push([L, 3.5]); for (let j = 0; j < n; j++) { const q = Math.min(p[j][1], p[j + 1][1]); if (q > 3.55) k.box('plaster', p[j][0], 3.5, -0.25, L / n, q - 3.5, 0.24, hi); } k.box('plaster', 0, -0.8, -0.25, L, 4.35, 0.25, hi); foot(k, 0, L, -0.8, 0.7, pier); for (let j = 0; j < 4; j++) if (j === 1) door(k, L * 0.375 - 1.3, 0.1, 2.6, 2.6, { c: '#5f7480', wall: '#c98d78', shade: 0.7 }); else win(k, L * (j + 0.5) / 4 - 1.2, 1.9, 2.4, 1, { nx: 4, frame: '#b9bdb6', wall: pier }); apron(kg, P[2], P[3], 1.4); yield null;
}
/** Orange block with the round front: its sides away from the ground. */
export function* lowSides({ kb: k }) {
  for (const i of [4, 5, 6, 7]) { const a = local(...LOW[(i + 1) % 8]), b = local(...LOW[i]), L = wallOn(k, a, b, 0), n = Math.max(1, Math.round(L / 3.4)), d = L / n; ledge(k, 0, L, 22.1, { c: '#c17a55', h: 0.35, d: 0.28 }); k.box('plaster', 0, 25.4, -0.3, L, 0.9, 0.4, '#c17a55'); for (let j = 0; j < n; j++) for (const y of [16.4, 19.7, 23.1]) if (y > ground(a, b, d * (j + 0.5)) - 0.4) win(k, d * (j + 0.5) - 0.8, y, 1.6, 1.4, { nx: 2, frame: '#e6dccb', glass: '#4d6b6c', wall: '#c17a55', shade: 0.35 }); }
  yield null;
}
/** Cement along the foot of the Administrative Block's back, from the road at LCRI to its south end, with a wall that holds it where the bank falls away, and undergrowth on the bank. */
export function* adminFoot({ kg, kb: k, P }) {
  const line = [[299.2, 17.2], [289, 17.2], [286.4, 15.6], [224.4, 15.6], [224.4, 11.9], [217, 11.9]]; for (let i = 0; i + 1 < line.length; i++) apron(kg, line[i], line[i + 1], 1.5, { out: 0.1 }); yield null;
  for (let i = 0; i < 70; i++) { const s = rr(220, 298), t = rr(18.4, 22), low = i % 4 === 3, [e, n] = world(low ? rr(226, 262) : s, low ? rr(39, 47) : t); if (i % 3) P.tuft(e, n, rr(0.25, 0.55)); else P.shrub(e, n, rr(0.4, 0.8), ['broad', 'fine', 'vine'][(i / 3 | 0) % 3], 10); if (i % 12 === 0) yield null; }
}
