// The sides of the Pre-University College that no picture shows: back and ends of the General Block, three sides of the north building, Loyola Hall except its front, the building of the canteen below its roof, the red sheds.
// ESTIMATED: every window, door, pipe and tank here. Seen are the outlines, the roofs and the rows of clear sheets on the back of the General Block; storey heights and colours are those of the sides that are seen.
import { prism } from '../route/shape.js';
import { tank } from '../route/parts.js';
import { O, YAW, world, campusHeight } from './aloysius.data.js';
import { GENERAL, NWING, LOYOLA, SOUTH, SHEDS, COURTLEVEL as C0 } from './aloysius.pu.data.js';
import { wallOn, quad, win, door, grille, pipe, foot, ledge, cooler } from './aloysius.out.kit.js';

const CREAM = '#ece6d8', ROSE = '#b9604f', PINK = '#d99a86', RED = '#6f2e26', FRAME = '#d9d6cc', PIPE = '#b7ab98', plan = (k, y = 0) => k.frame(O[0], y, O[1], YAW);
/** The outline anticlockwise, so that every wall runs from left to right as seen from outside. */
const round = (P) => { let a = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; }); return a > 0 ? P : [...P].reverse(); };
const low = (a, b) => Math.min(...[0, 0.5, 1].map((u) => campusHeight(...world(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u))));
/** Storeys of plain windows. at(i, f): 'door', 'grille', 'none' or nothing. */
function rows(k, L, { bay = 4.4, floors, h, sill = 1, tall = 1.4, w = 1.9, pier = null, band = CREAM, at = () => '', shade = 0.45, nx = 3, wall = CREAM }) {
  const n = Math.max(1, Math.round(L / bay)), d = L / n; for (let f = 0; f < floors; f++) { if (f) ledge(k, 0, L, h * f - 0.1, { c: band, h: 0.18, d: 0.1 }); for (let i = 0; i < n; i++) { const q = at(i, f, n), x = d * (i + 0.5), u = Math.min(w, d - 1.1); if (q === 'none') continue; if (q === 'door') door(k, x - 0.75, h * f + 0.1, 1.5, 2.3, { c: '#6a5646', shade: 0.8, wall }); else if (q === 'grille') grille(k, x - u / 2, h * f + 1.5, u, 0.95, { nx: 5, ny: 3 }); else win(k, x - u / 2, h * f + sill, u, tall, { nx, frame: FRAME, wall, shade, bars: f ? 0 : 5, open: (i * 3 + f) % 7 === 2 ? 1 : 0 }); } }
  if (pier) for (let i = 0; i <= n; i++) k.box('plaster', Math.min(L - 0.36, Math.max(0, d * i - 0.18)), 0, -0.02, 0.36, h * floors, 0.2, pier); return [n, d];
}
export function* generalBack(k) {
  const G = GENERAL, h = G.floor, H = h * G.floors; let L = wallOn(k, [G.s[0], G.t[0]], [G.s[1], G.t[0]], C0); foot(k, 0, L, -0.6, 0.9, RED);
  let [n, d] = rows(k, L, { bay: 4.41, floors: 4, h, sill: 0.85, tall: 1.3, shade: 0, pier: PINK, band: ROSE, at: (i, f) => (f ? (i === 6 ? 'grille' : '') : i === 3 || i === 10 ? 'door' : i === 6 ? 'grille' : '') }); for (const i of [1, 4, 7, 9, 12]) pipe(k, d * i + 0.36, 0, H, { c: PIPE }); for (const [i, f] of [[2, 1], [5, 2], [8, 1], [11, 3], [12, 2]]) cooler(k, d * i + 0.35, h * f + 0.2); yield null;
  for (const [a, b] of [[[G.s[0], G.t[1]], [G.s[0], G.t[0]]], [[G.s[1], G.t[0]], [G.s[1], G.t[1]]]]) { L = wallOn(k, a, b, C0); foot(k, 0, L, -0.6, 0.9, RED); rows(k, L, { bay: 4.2, floors: 4, h, tall: 1.4, pier: PINK, band: ROSE, at: (i, f) => (i === 1 ? (f ? 'grille' : 'door') : '') }); pipe(k, L - 0.6, 0, H, { c: PIPE }); }
  plan(k, C0 + H + 0.25); for (const s of [38, 40.2, 74]) tank(k, s, 0.35, -G.t[0] - 2.4, 0.7, 1.3); k.box('conc', 36.9, 0, -G.t[0] - 3.4, 4.4, 0.35, 2, '#8d897f'); k.box('conc', 73, 0, -G.t[0] - 3.4, 2, 0.35, 2, '#8d897f'); k.box('plaster', 55.5, 0, -G.t[0] - 5.2, 4.4, 2.5, 3.6, '#e2d3bd'); k.box('conc', 55.2, 2.5, -G.t[0] - 5.5, 5, 0.14, 4.2, '#9a958a'); plan(k, C0 + H + 0.25); yield null; // house of the stair and tanks on the flat roof
}
export function* northBack(k) {
  const N = NWING, h = N.floor, H = h * N.floors, W = '#f4f1ea', o = { floors: 4, h, band: ROSE, pier: PINK, wall: W };
  let L = wallOn(k, [N.s[0], N.t[1]], [N.s[0], N.t[0]], C0); foot(k, 0, L, -1, 0.9, RED); const [, d] = rows(k, L, { ...o, bay: 4.3, at: (i, f, n) => (f ? '' : i === 5 ? 'door' : '') }); for (const i of [2, 5, 9]) pipe(k, d * i + 0.36, 0, H, { c: PIPE }); yield null;
  L = wallOn(k, [N.s[1], N.t[0]], [N.s[1], -126], C0); foot(k, 0, L, -1, 0.9, RED); rows(k, L, { ...o, bay: 4.3, at: (i, f) => (!f && i === 2 ? 'door' : '') });
  for (const [a, b] of [[[N.s[1], N.t[1]], [N.s[0], N.t[1]]], [[N.s[0], N.t[0]], [N.s[1], N.t[0]]]]) { L = wallOn(k, a, b, C0); foot(k, 0, L, -1, 0.9, RED); rows(k, L, { ...o, bay: 3.4, w: 1.6, nx: 2, at: (i, f) => (i === 1 ? (f ? 'grille' : 'door') : '') }); grille(k, L / 2 - 0.6, H + 0.7, 1.2, 0.8, { nx: 4, ny: 3 }); } yield null;
}
/** Loyola Hall from the sides and from behind: a hall, so high windows between piers, doors at the foot. */
export function* loyolaBack(k) {
  const P = round(LOYOLA), F = [LOYOLA[0], LOYOLA[6]]; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if (F.includes(a) && F.includes(b)) continue; const L = wallOn(k, a, b, C0), y0 = low(a, b) - C0 - 0.6; if (y0 < -1) k.box('plaster', 0, y0, -0.4, L, -y0, 0.4, '#c9ab7e'); foot(k, 0, L, Math.min(-0.5, y0), 0.8, '#8a5a3c');
    const n = Math.max(2, Math.round(L / 3.7)), d = L / n; for (let j = 0; j < n; j++) { const x = d * (j + 0.5); if (j === 1 && L > 14) door(k, x - 0.9, 0.12, 1.8, 2.5, { c: '#7a5238', shade: 0.9 }); else win(k, x - 0.8, 1.1, 1.6, 1.5, { nx: 2, bars: 5, frame: FRAME, wall: '#e6cfa4', shade: 0.4 }); win(k, x - 0.9, 4.5, 1.8, 1.9, { nx: 3, top: 0.5, frame: FRAME, wall: '#e6cfa4', shade: 0.4, open: (i + j) % 4 === 1 ? 2 : 0 }); }
    for (let j = 0; j <= n; j++) k.box('plaster', Math.min(L - 0.4, Math.max(0, d * j - 0.2)), 0, -0.02, 0.4, 7.4, 0.24, '#e0c69b'); ledge(k, 0, L, 3.55, { c: '#e0c69b', h: 0.2, d: 0.12 }); ledge(k, 0, L, 7.3, { c: '#cdb891', h: 0.25, d: 0.45, mat: 'conc' }); if (L > 9) pipe(k, L * 0.5 + 0.4, 0, 7.2, { c: PIPE }); yield null; }
}
/** Building of the Al-Cafe canteen: four storeys, from the ground up. Where its foot stands lower, on the side to Patala Ground, it is carried down. */
export function* canteenBack(k) {
  const P = round(SOUTH), foot0 = Math.min(...P.map((p, i) => low(p, P[(i + 1) % P.length]))) - 0.8, h = 3.1; plan(k); if (foot0 < C0 - 1) prism(k, 'plaster', P.map(([s, t]) => [s, -t]), foot0, C0 - 1, '#c9b48f');
  for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], L = wallOn(k, a, b, C0), g = low(a, b) - C0; foot(k, 0, L, Math.min(-0.6, foot0 - C0), 0.8, '#9a7350');
    const [n, d] = rows(k, L, { bay: L > 20 ? 4.2 : 3.6, floors: 4, h, w: 2, tall: 1.35, pier: '#c9a878', band: '#efe3c8', wall: '#efe3c8', at: (j, f, m) => (!f && j === Math.floor(m / 2) && g > -0.6 ? 'door' : !f && g < -2 ? 'grille' : '') }); if (L > 9) { pipe(k, d + 0.36, 0, 12.2, { c: PIPE }); cooler(k, d * (n - 1) + 0.4, h + 0.25); } yield null; }
}
/** The red sheds: a low wall round three sides with sheets above it, open to the college. */
export function* shedBack(k) {
  const [a, b] = SHEDS.s, [t0, t1] = SHEDS.t; for (const [p, q] of [[[a, t1], [a, t0]], [[a, t0], [b, t0]], [[b, t0], [b, t1]]]) { const L = wallOn(k, p, q, C0); k.box('laterite', 0, -0.4, -0.2, L, 1.4, 0.2, '#cfb39f'); quad(k, 'sheet', 0, 1.4, -0.08, L, 1.7, '#b9bdb8'); k.box('metal', 0, 3.1, -0.13, L, 0.08, 0.08, '#8f9496'); for (let x = 0; x <= L + 0.01; x += L / Math.round(L / 3)) k.box('metal', Math.min(L - 0.08, x), 1, -0.14, 0.08, 2.2, 0.08, '#8f9496'); }
  plan(k, C0); k.box('conc', a, -0.15, -t1, b - a, 0.2, t1 - t0, '#8f897d'); yield null;
}
