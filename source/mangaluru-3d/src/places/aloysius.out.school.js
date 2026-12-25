// The backs of St Aloysius High School, of the two low wings behind it, of the hall with the solar panels and of the Institute of Konkani; the shelf of ground between them.
// ESTIMATED: every window, door and pipe here. Seen are only the outlines, the roofs and, from the tower, the buttresses of the hall. What was carried over: bay width, storeys and colours of the front of the same building.
import { plate } from '../route/shape.js';
import { at } from '../route/parts.js';
import { rr, rnd } from '../textures.js';
import { YARD, PARTS, ANNEX, KONKANI, H, YAW, world, campusHeight } from './aloysius.data.js';
import { wallOn, quad, win, door, grille, pipe, foot, ledge, drain, flight, way } from './aloysius.out.kit.js';
import { FLIGHTS, LANE } from './aloysius.out.data.js';

const WALL = '#a9cbd5', DEEP = '#8fb6c4', PALE = '#bcd8df', TRIM = '#ece6d6', DADO = '#85492f', LEAF = '#6c8598', GLASS = '#3a4650', PIPE = '#93a9b2';
const HALL = '#9fb9c6', HALLDEEP = '#8faebc';
/** Two storeys of the school as seen from behind: a pair of windows in each bay above and below, flat strips between the bays. skip: [from, to] along the wall where another building stands before it; at: what stands in the ground floor of a bay instead of windows. */
function storeys(k, L, { bay = 4.4, skip = [], at: other = {}, cornice = true, up = [7.75, 2.5], down = [1.25, 2.55], one = false } = {}) {
  const n = Math.max(1, Math.round(L / bay)), w = L / n, free = (x) => !skip.some(([a, b]) => x > a - 0.8 && x < b + 0.8);
  for (let i = 0; i < n; i++) for (const q of one ? [0.5] : [0.27, 0.73]) {
    const x = w * (i + q); if (!free(x)) continue; win(k, x - 0.55, up[0], 1.1, up[1], { arch: true, rim: TRIM, frame: '#f3f2ec', glass: GLASS, wall: TRIM, open: rnd() < 0.2 ? 1 : 0 });
    const o = other[i]; if (o === 'door') { if (q < 0.5 || one) door(k, w * (i + 0.5) - 0.8, 0.12, 1.6, 2.7, { c: LEAF, shade: 0.9, wall: TRIM }); } else if (o === 'grille') { if (q < 0.5) grille(k, w * (i + 0.5) - 1.3, 1.6, 2.6, 1.5, { c: PALE }); } else if (down) win(k, x - 0.6, down[0], 1.2, down[1], { nx: 2, top: 0.6, bars: 7, rim: PALE, frame: '#e9e8e0', glass: GLASS, wall: TRIM, shade: 0.45 });
  }
  for (let i = 0; i <= n; i++) if (free(w * i)) { k.box('plaster', Math.min(L - 0.4, Math.max(0, w * i - 0.2)), 0, -0.02, 0.4, H.string, 0.12, DEEP); k.box('plaster', Math.min(L - 0.36, Math.max(0, w * i - 0.18)), H.string, -0.02, 0.36, 4.5, 0.09, PALE); }
  for (let i = 1; i < n; i += 3) if (free(w * i)) pipe(k, w * i + 0.34, 0.1, 11.2, { c: PIPE });
  ledge(k, 0, L, H.string - 0.08, { c: TRIM, h: 0.2, d: 0.15 }); if (cornice) ledge(k, 0, L, 11.05, { c: TRIM, h: 0.14, d: 0.12 });
}
export function* schoolBack(k) {
  const { south, wingS, wingN, north, arm } = PARTS, T = 11;
  let L = wallOn(k, [south.s[1], T], [wingS.s[1], T], YARD); foot(k, 0, L, -1, 0.95, DADO); storeys(k, L, { at: { 3: 'door', 7: 'grille' } }); drain(k, 0, L, 0.02); yield null;
  L = wallOn(k, [wingS.s[1], T], [wingS.s[0], T], YARD); foot(k, 0, L, -1, 0.95, DADO); storeys(k, L, { bay: 4.9, skip: [[wingS.s[1] - arm.s[1], wingS.s[1] - arm.s[0]]] });
  L = wallOn(k, [wingS.s[0], T], [wingN.s[1], T], YARD); foot(k, 0, L, -1, 0.95, DADO); storeys(k, L, { skip: ANNEX.map(({ s }) => [48.5 - s[1], 48.5 - s[0]]), at: { 7: 'door', 5: 'grille' } }); yield null;
  // north wing: its left side, its far end and the short piece in the corner
  L = wallOn(k, [wingN.s[0], wingN.t[1]], [wingN.s[0], wingN.t[0]], YARD); foot(k, 0, L, -2.6, 0.95, DADO); storeys(k, L, { bay: 4.55, cornice: false, up: [7.7, 3.1], at: { 2: 'door' } }); ledge(k, 0, L, 11.35, { c: TRIM, h: 0.2, d: 0.2 }); yield null;
  L = wallOn(k, [wingN.s[1], wingN.t[1]], [wingN.s[0], wingN.t[1]], YARD); foot(k, 0, L, -2.6, 0.95, DADO); storeys(k, L, { bay: 4.25, cornice: false }); ledge(k, 0, L, 11.35, { c: TRIM, h: 0.2, d: 0.2 });
  L = wallOn(k, [wingN.s[1], T], [wingN.s[1], wingN.t[1]], YARD); foot(k, 0, L, -2, 0.95, DADO); storeys(k, L, { bay: 6, cornice: false }); ledge(k, 0, L, 11.35, { c: TRIM, h: 0.2, d: 0.2 }); yield null;
  // the lower arm to the east
  for (const [a, b, n] of [[[arm.s[1], T], [arm.s[1], arm.t[1]], 3], [[arm.s[1], arm.t[1]], [arm.s[0], arm.t[1]], 3], [[arm.s[0], arm.t[1]], [arm.s[0], T], 3]]) {
    L = wallOn(k, a, b, YARD); foot(k, 0, L, -4.2, 0.6, DADO); ledge(k, 0, L, 4.3, { c: TRIM, h: 0.18, d: 0.12 }); for (let i = 0; i < n; i++) { const x = L * (i + 0.5) / n; win(k, x - 0.65, 5.2, 1.3, 1.9, { rim: PALE, frame: '#e9e8e0', glass: GLASS, wall: TRIM, shade: 0.4 }); if (i === 1 && a[1] !== b[1] && a[0] > b[0] - 1 && a[1] === T) door(k, x - 0.6, 0.12, 1.2, 2.3, { c: LEAF, shade: 0.7, leaf: 1 }); else win(k, x - 0.65, 1.2, 1.3, 1.9, { bars: 6, rim: PALE, frame: '#e9e8e0', glass: GLASS, wall: TRIM, shade: 0.4 }); } pipe(k, L - 0.35, -1, 8.4, { c: PIPE });
  } yield null;
  // the two low wings with red roofs: gable end to the garden, a door on the inner side
  for (const [i, { s: [a, b], t: [t0, t1] }] of ANNEX.entries()) {
    L = wallOn(k, [b, t1], [a, t1], YARD); foot(k, 0, L, -4.2, 0.6, DADO); for (const x of [1.1, L - 2.4]) { win(k, x, 1.3, 1.3, 1.7, { bars: 6, rim: PALE, wall: TRIM, shade: 0.4, glass: GLASS }); win(k, x, 4.1, 1.3, 1.5, { rim: PALE, wall: TRIM, shade: 0.4, glass: GLASS }); } grille(k, L / 2 - 0.5, 6.3, 1, 0.8, { nx: 3, ny: 3, c: TRIM });
    for (const [p, q, d] of [[[b, t0], [b, t1], i === 1], [[a, t1], [a, t0], i === 0]]) { L = wallOn(k, p, q, YARD); foot(k, 0, L, -4.2, 0.6, DADO); for (let j = 0; j < 2; j++) { const x = d ? 2.2 + j * 4.1 : 1.6 + j * 4.1; if (d && j === (i ? 0 : 1)) door(k, x, 0.12, 1.2, 2.3, { c: LEAF, shade: 0.7, leaf: 1 }); else win(k, x, 1.3, 1.3, 1.7, { bars: 6, rim: PALE, wall: TRIM, shade: 0.4, glass: GLASS }); win(k, x, 4.1, 1.3, 1.5, { rim: PALE, wall: TRIM, glass: GLASS }); } pipe(k, L / 2 + 0.6, -1, 6, { c: PIPE }); }
  } yield null;
}
/** Hall with the solar panels. Seen from the tower: roof, buttresses 4.2 m apart. Its foot now stands on the shelf; three storeys to the garden, one more towards the pool. */
export function* hallBack(k) {
  const { s: [a, b], t: [t0, t1] } = PARTS.hall, E = 8.2, z = [-3.3, -8.6], n = Math.floor((b - a - 2) / 4.2) + 1;
  let L = wallOn(k, [a, t0], [b, t0], YARD); foot(k, 0, L, -4.6, -2.4, '#7b919c'); for (const y of [0.45, 4.35]) ledge(k, 0, L, y, { c: '#c4cdca', h: 0.2, d: 0.12 });
  for (let i = 0; i < n; i++) { const x = 2 + 4.2 * i + 0.62, w = Math.min(2.8, L - x - 0.6); if (w < 2) continue; if (i === 5) door(k, x + 0.4, -3.2, 2, 2.6, { c: '#5f7480', shade: 1.1 }); else win(k, x, -2.1, w, 1.7, { nx: 3, bars: 6, frame: '#dfe5e6', shade: 0.45, wall: '#c4cdca' }); win(k, x, 1.5, w, 1.9, { nx: 3, frame: '#dfe5e6', wall: '#c4cdca', shade: 0.45, open: i % 4 === 1 ? 2 : 0 }); grille(k, x + 0.2, 6.9, w - 0.4, 0.8, { nx: 8, ny: 2, c: '#b7c8d0' }); } yield null;
  L = wallOn(k, [b, t1], [a, t1], YARD); foot(k, 0, L, -10, -7.6, '#7b919c'); for (const y of [-3.6, 0.45, 4.35]) ledge(k, 0, L, y, { c: '#c4cdca', h: 0.2, d: 0.12 }); for (let x = 2; x < L; x += 4.2) k.box('plaster', L - x - 0.22, -10, 0, 0.44, 17.6, 0.45, HALLDEEP);
  for (let i = 0; i < n; i++) { const x = L - (2 + 4.2 * i) - 3.6; if (x < 0.3) continue; if (i === 6) door(k, x + 0.4, -8.5, 2, 2.6, { c: '#5f7480', shade: 1.1 }); else win(k, x, -7.2, 2.8, 1.8, { nx: 3, bars: 6, frame: '#dfe5e6', shade: 0.45, wall: '#c4cdca' }); for (const y of [-2.4, 1.5]) win(k, x, y, 2.8, 1.9, { nx: 3, frame: '#dfe5e6', wall: '#c4cdca', shade: 0.45, open: (i + y) % 5 === 1.5 ? 2 : 0 }); if (i % 3 === 0) pipe(k, x - 0.2, -8.5, 7.9, { c: '#a9bcc4' }); } yield null;
  for (const [p, q, near] of [[[a, t1], [a, t0], 0], [[b, t0], [b, t1], 1]]) {
    L = wallOn(k, p, q, YARD); const g = (x) => { const u = near ? x : L - x; return z[0] + (z[1] - z[0]) * Math.max(0, Math.min(1, (u - 2.8) / 10.6)); }; plate(k, 'plaster', near ? [[0, -10], [L, -10], [L, z[1] + 0.9], [13.4, z[1] + 0.9], [2.8, z[0] + 0.9], [0, z[0] + 0.9]] : [[0, -10], [L, -10], [L, z[0] + 0.9], [L - 2.8, z[0] + 0.9], [L - 13.4, z[1] + 0.9], [0, z[1] + 0.9]], 0.002, 0.03, '#7b919c');
    for (const y of [0.45, 4.35]) ledge(k, 0, L, y, { c: '#c4cdca', h: 0.2, d: 0.12 }); ledge(k, 0, L, 7.95, { c: '#c4cdca', h: 0.2, d: 0.16 });
    for (let i = 0; i < 4; i++) { const x = L * (i + 0.5) / 4 - 1.1, y = g(x + 1.1); for (const v of [1.5, 5.1]) win(k, x, v, 2.2, 1.8, { nx: 3, frame: '#dfe5e6', wall: '#c4cdca', shade: 0.45 }); if (y > -4 && near) door(k, x + 0.2, g(x) + 0.1, 1.8, 2.5, { c: '#5f7480', shade: 0.9 }); else if (y < -5) win(k, x, -2.4, 2.2, 1.8, { nx: 3, bars: 6, frame: '#dfe5e6', wall: '#c4cdca', shade: 0.45 }); } grille(k, L / 2 - 0.9, 8.5, 1.8, 0.9, { nx: 6, ny: 3, c: '#b7c8d0' }); yield null;
  }
}
/** Institute of Konkani from behind and from its two ends: red below, pale above, as its front. */
export function* konkaniBack(k) {
  const { a, b, depth: D } = KONKANI, Y1 = 4.3, EV = 7.7, W = '#e9e1d6', RED = '#8d3a35', L0 = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L0, (b[1] - a[1]) / L0], v = [-u[1], u[0]], P = (x, d) => [a[0] + u[0] * x + v[0] * d, a[1] + u[1] * x + v[1] * d], face = (p, q) => { k.frame(p[0], YARD, p[1], Math.atan2(q[1] - p[1], q[0] - p[0])); return Math.hypot(q[0] - p[0], q[1] - p[1]); };
  let L = face(P(L0, D), P(0, D)); foot(k, 0, L, -5, 0.5, '#6f302c', 0.012); quad(k, 'plaster', 0, Y1 + 0.56, 0.02, L, EV - Y1 - 0.68, W);
  for (let i = 0; i < 7; i++) { const x = L * (i + 0.5) / 7 - 0.6; if (i === 4) door(k, x - 0.1, 0.12, 1.4, 2.6, { c: '#5b3a34', wall: W, shade: 0.8 }); else win(k, x, 1.1, 1.2, 2.2, { arch: true, rim: W, frame: '#b7bfc4', bars: 6, wall: W }); k.m.multiply(at({ m: k.m.clone().identity() }, 0, 0, 0.012)); win(k, x, 5.15, 1.2, 1.8, { frame: '#7a4538', wall: '#d8cdb9', shade: 0.45, open: i % 3 === 1 ? 1 : 0 }); k.m.multiply(at({ m: k.m.clone().identity() }, 0, 0, -0.012)); }
  for (const x of [0.35, L * 0.5, L - 0.35]) pipe(k, x, 0, 7.4, { c: '#b9a08f' }); yield null;
  for (const [p, q] of [[P(L0, 0), P(L0, D)], [P(0, D), P(0, 0)]]) { L = face(p, q); foot(k, 0, L, -5, 0.5, '#6f302c'); for (const x of [1.7, 5.9]) { win(k, x, 1.1, 1.2, 2.2, { arch: true, rim: W, frame: '#b7bfc4', bars: 6, wall: W }); } if (p[0] < -60) win(k, 4.2, 5.15, 1.2, 1.8, { frame: '#7a4538', wall: '#d8cdb9', shade: 0.45 }); grille(k, L / 2 - 0.5, 8.6, 1, 0.8, { nx: 4, ny: 3, c: '#d8cdb9' }); } yield null;
}

/** The shelf between the school, the hall and the long house: a paved way, two flights down from the strip behind the school, a gutter, benches, plants on the bank. Nothing of this is in a picture; that people go here is certain only for the buildings themselves. */
export function* shelfWay(kg, kb, P) {
  way(kg, LANE); way(kg, [[-4.6, 23.7], [-4.6, 47.1], [53.4, 47.1], [53.4, 23.7]]); yield null;
  for (const [a, b] of FLIGHTS) flight(kb, a, b, 1.8);
  let L = wallOn(kb, [51, 27.35], [1, 27.35], 0); drain(kb, 0, L, YARD - 3.3, { z: 0.1, lid: 5 });
  // low wall along the outer edge of the shelf, so that nobody walks off it
  for (const [a, b] of [[[-6.4, 48.4], [41, 48.4]], [[-6.4, 22], [-6.4, 48.4]]]) { const m = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4); for (let i = 0; i < m; i++) { const q = (u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], A = q(i / m), B = q((i + 1) / m), hA = campusHeight(...world(...A)), hB = campusHeight(...world(...B)), l = wallOn(kb, A, B, 0); plate(kb, 'laterite', [[0, hA - 1.6], [l, hB - 1.6], [l, hB + 0.75], [0, hA + 0.75]], -0.15, 0.15, '#cbb8a6'); plate(kb, 'conc', [[0, hA + 0.75], [l, hB + 0.75], [l, hB + 0.83], [0, hA + 0.83]], -0.19, 0.19, '#a5a096'); } } yield null;
  for (const s of [22, 35, 62, 72]) { kb.frame(...(([e, n]) => [e, campusHeight(e, n), n])(world(s, 24.5)), YAW); for (const x of [-0.75, 0.6]) kb.box('conc', x, -0.1, -0.2, 0.15, 0.5, 0.4, '#8c877d'); kb.box('conc', -0.95, 0.4, -0.24, 1.9, 0.07, 0.48, '#a39d92'); }
  // undergrowth on the bank and on the slope below the shelf
  for (let i = 0; i < 90; i++) { const low = i % 3 === 0, s = low ? rr(-5, 44) : rr(-18, 116), t = low ? rr(50, 57) : rr(15.5, 20.6); if (!low && ([...ANNEX, PARTS.arm].some((q) => s > q.s[0] - 1.4 && s < q.s[1] + 1.4) || FLIGHTS.some(([a]) => Math.abs(s - a[0]) < 2) || (s < 0.6 && t < 18.5))) continue; const [e, n] = world(s, t); if (i % 2) P.tuft(e, n, rr(0.25, 0.5)); else P.shrub(e, n, rr(0.4, 0.8), ['broad', 'fine', 'vine'][i % 3], 10); if (i % 12 === 0) yield null; }
}
