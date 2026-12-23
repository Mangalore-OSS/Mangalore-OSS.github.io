// City Centre mall: stairs that turn, the lobbies with the lifts, the room with the escalators to the fifth floor, and the moving parts of the four lifts. Where they stand and what is seen or estimated: citycentre.up.data.js.
import * as THREE from 'three';
import { Kit } from '../kit.js';
import { floor, line, sheet, hexa, C } from './citycentre.kit.js';
import { level } from './citycentre.levels.js';
import { TURNS, flight, next, BESIDE, LIFTS, WELL5 } from './citycentre.up.data.js';
import { WAYS } from './citycentre.ways.js';

const BLACK = '#26272a', WHITE = '#dcd8ce', GREEN = '#1f8f5a', WOOD = '#4a3327';
/** Steel rail along points [x, y, z] of the present frame: posts, a round top and three thin bars. */
export function rail(k, P, { h = 0.95, bars = [0.25, 0.48, 0.71], every = 1.3 } = {}) {
  const up = (y) => P.map(([a, b, c]) => [a, b + y, c]); for (const [y, r] of [[h, 0.026], ...bars.map((b) => [b, 0.009])]) { const L = up(y); for (let i = 1; i < L.length; i++) k.tube('ccsteel', [L[i - 1], L[i]], r, C.steel, 6); }
  for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.round(L / every)); for (let j = i > 1 ? 1 : 0; j <= n; j++) { const t = Math.min(0.995, Math.max(0.005, j / n)), p = a.map((v, q) => v + (b[q] - v) * t); k.tube('ccsteel', [[p[0], p[1] - 0.04, p[2]], [p[0], p[1] + h, p[2]]], 0.019, C.steel, 6); } }
}
/** One flight along x from (xs, ys) with n risers; the last riser is the edge of what it leads to. */
function run(k, xs, ys, s, n, go, r, [u0, u1]) {
  for (let i = 0; i < n - 1; i++) { const a = xs + s * go * i, x = Math.min(a, a + s * go), y = ys + r * (i + 1); k.box('ccgloss', x, y - r - 0.05, -u1, go, r + 0.05, u1 - u0, BLACK); k.box('ccsteel', s > 0 ? x : x + go - 0.03, y, -u1 + 0.02, 0.03, 0.004, u1 - u0 - 0.04, '#8e9294'); } // steel strip on the edge of every tread
  const xe = xs + s * go * (n - 1), ye = ys + r * (n - 1), q = (x, y) => [[x, y - 0.2, -u0], [x, y - 0.03, -u0], [x, y - 0.03, -u1], [x, y - 0.2, -u1]]; hexa(k, 'ccwall', q(xs, ys), q(xe, ye), WHITE);
}
const exit = (k, x, y, z) => { k.box('cclit', x, y, z, 0.5, 0.2, 0.05, GREEN); k.box('cclit', x + 0.07, y + 0.05, z + 0.051, 0.12, 0.1, 0.004, '#f3f6f1'); k.box('cclit', x + 0.24, y + 0.085, z + 0.051, 0.18, 0.03, 0.004, '#f3f6f1'); };
function turning(k, t) {
  for (const f of t.from) { const q = flight(t, f), { n, go, rise: r } = q, [a0, a1] = t.first, [b0, b1] = t.second, u0 = Math.min(a0, b0), u1 = Math.max(a1, b1), H = q.y1 - q.y0, x0 = Math.min(t.x0, t.end), x1 = Math.max(t.x0, t.end), south = t.id === 'south'; k.place = `citycentre.${f}`; floor(k); const end = k.open('stair', { name: `stair.${t.id}` });
    run(k, q.x0, q.y0, t.s, n, go, r, t.first); run(k, q.xl, q.mid, -t.s, n, go, r, t.second); k.box('ccgloss', Math.min(q.xl, t.end), q.mid - 0.2, -u1, Math.abs(t.end - q.xl), 0.2, u1 - u0, '#2b2c2f'); k.box('ccwall', Math.min(q.xl, t.end), q.mid - 0.23, -u1, Math.abs(t.end - q.xl), 0.03, u1 - u0, WHITE); k.box('ccgloss', q.x0 - (t.s > 0 ? 0.02 : 0.06), q.y1 - 0.24, -b1, 0.08, 0.24, b1 - b0, BLACK); // edge of the floor it arrives at
    // white walls round it; toward the lobby the south one is open
    const T = 0.12, far = south ? u1 + 0.03 : u1 + 0.05; k.box('ccwall', x0, q.y0, -far - T, x1 - x0, H, T, WHITE); if (!south) k.box('ccwall', x0, q.y0, -u0 + 0.02, x1 - x0, H, T, WHITE); k.box('ccwall', t.s > 0 ? t.end : t.end - T, q.y0, -far - T, T, H, far - u0 + 2 * T + 0.1, WHITE); for (const [w, y] of [[far, 0]]) { k.box('ccgloss', x0, q.y0 + y, -w + 0.001, x1 - x0, 0.12, 0.012, '#57534d'); }
    // rails: between the flights, and along the open side
    const m0 = t.s > 0 ? a0 - 0.03 : a1 + 0.03, m1 = t.s > 0 ? b1 + 0.02 : b0 - 0.02, inner = (a0 + b0) / 2 > a0 ? a1 : a0; void m0; void m1; rail(k, [[q.x0, q.y0 + 0.02, -(inner + (inner === a0 ? 0.04 : -0.04))], [q.xl, q.mid, -(inner + (inner === a0 ? 0.04 : -0.04))]]); { const o = inner === a0 ? b1 - 0.04 : b0 + 0.04; rail(k, [[q.xl, q.mid + 0.02, -o], [q.x0, q.y1, -o]]); } if (south) rail(k, [[t.end - 0.04, q.mid, -(b0 + 0.04)], [q.xl, q.mid + 0.02, -(b0 + 0.04)], [q.x0, q.y1, -(b0 + 0.04)]]);
    // floor figures on the wall of the landing, green sign over the way in, one tube of light on every landing
    k.box('cclit', t.s > 0 ? t.end - 0.02 : t.end, q.mid + 1.6, -(u0 + u1) / 2 - 0.6, 0.02, 0.07, 1.2, '#fff6e4'); if (!t.from.includes(next(f))) { rail(k, [[q.x0, q.y1, -a0], [q.x0, q.y1, -a1]]); } end();
    if (south) { floor(k, q.y0); exit(k, 38.95, 2.62, -72.4); } }
}
/** Wall with two lift doors on one floor [W 3:38 to 3:42, 8:00 to 8:10]: brown cladding, steel frames, between them a cream panel with buttons and a small notice, over each door a small lit figure. */
function liftWall(k, S, L, f) {
  const l = level(f), up = level(next(f)), H = up ? up.y - l.y : l.clear, [a, b] = L.wall, n = line(k, a, b, l.y), Z = -0.2; k.place = `citycentre.${f}`; const end = k.open('liftwall', { name: `liftwall.${L.id}` }); let x = 0;
  for (const m of L.mid) { k.box('ccgloss', x, 0, Z, m - 0.62 - x, H, 0.2, WOOD); k.box('ccgloss', m - 0.62, 2.2, Z, 1.24, H - 2.2, 0.2, WOOD); for (const s of [-1, 1]) k.box('ccsteel', s < 0 ? m - 0.62 : m + 0.52, 0, Z, 0.1, 2.2, 0.23, '#9da2a5'); k.box('ccsteel', m - 0.52, 2.1, Z, 1.04, 0.1, 0.23, '#9da2a5'); k.box('ccsteel', m - 0.52, -0.05, Z, 1.04, 0.056, 0.2, '#6b6f72'); k.box('ccgloss', m - 0.17, 2.3, 0.005, 0.34, 0.2, 0.02, '#101114'); S.add(k.m, m - 0.12, 2.31, 0.03, 0.24, 0.18, { word: f[1], art: 'word', clear: true, fg: '#ff5a3a' }); k.box('ccgloss', m - 0.7, 0.003, 0.1, 1.4, 0.012, 0.85, '#1a1a1b'); x = m + 0.62; }
  k.box('ccgloss', x, 0, Z, n - x, H, 0.2, WOOD); for (let i = 0.5; i < n; i += 0.9) if (!L.mid.some((m) => Math.abs(m - i) < 0.66)) k.box('ccgloss', i, 0, 0.001, 0.012, l.clear, 0.004, '#33231b'); // joints of the cladding
  const c = (L.mid[0] + L.mid[1]) / 2; k.box('ccwall', c - 0.5, 0.12, 0.002, 1, l.clear - 0.2, 0.03, '#cfc6b2'); k.box('ccsteel', c - 0.08, 0.98, 0.03, 0.16, 0.32, 0.02, '#a8adaf'); for (const y of [1.06, 1.19]) k.box('cclit', c - 0.025, y, 0.05, 0.05, 0.05, 0.008, '#ffdf9a'); k.box('ccwall', c - 0.15, 1.45, 0.032, 0.3, 0.42, 0.008, '#f1efe8'); for (let i = 0; i < 6; i++) k.box('ccwall', c - 0.12, 1.79 - i * 0.055, 0.04, 0.24 - (i % 3) * 0.05, 0.016, 0.003, '#6d6d6b');
  if (L.id === 'south') { k.box('ccgloss', n - 0.5, 1, 0, 0.42, 0.75, 0.2, '#b3261f'); k.box('ccgloss', n - 0.46, 1.04, 0.201, 0.34, 0.67, 0.006, '#d6d2c8'); } end(); // hose box
}
export function* ups(k, S) {
  for (const t of TURNS) { turning(k, t); yield null; } for (const L of LIFTS) for (const f of L.floors) { liftWall(k, S, L, f); yield null; }
  const F = ['f0', 'f1', 'f2', 'f3'];
  for (const f of F) { const l = level(f), H = level(next(f)).y - l.y; k.place = `citycentre.${f}`; floor(k, l.y); const end = k.open('lobby', { name: 'lobby.south' }); // the lobby: side wall, rail along the opening of the stair, black and yellow floor marks, hanging sign
    k.box('ccwall', 38.2, 0, -64.4, 5.05, H, 0.12, WHITE); k.box('ccwall', 43.2, 0, -71.5, 0.56, H, 0.12, WHITE); if (f !== 'f0') { rail(k, [[38.95, 0, -71.34], [43.15, 0, -71.34]]); k.box('ccwall', 38.9, -1, -71.43, 4.35, 0.995, 0.03, C.cream); k.box('ccwall', 38.87, -1, -73.05, 0.03, 0.75, 1.6, C.cream); } else { k.box('ccfloor', 41.6, -0.05, -74.75, 2.1, 0.05, 3.3, '#8b8171'); k.box('ccfloor', 15.85, -0.05, -30.15, 1.8, 0.05, 3.2, '#8b8171'); }
    k.box('ccgloss', 38.6, 2.5, -68.6, 0.05, 0.42, 1.9, '#b3261f'); { const m = k.m; for (const s of [-1, 1]) { k.m = m.clone().multiply(new THREE.Matrix4().makeTranslation(38.625 + s * 0.03, 2.53, -67.65 + (s < 0 ? -0.9 : 0.9))).multiply(new THREE.Matrix4().makeRotationY(s < 0 ? -Math.PI / 2 : Math.PI / 2)); S.add(k.m, 0, 0, 0, 1.8, 0.36, { word: ['LOWER GROUND FLOOR 0', 'LEVEL 1', 'LEVEL 2', 'LEVEL 3'][+f[1]], art: 'word', clear: true, fg: '#f4f1ea', big: 0.7 }); } k.m = m; } for (const u of [66, 69.2]) k.box('cclit', 40, l.clear - 0.05, -u - 0.3, 1.6, 0.03, 0.6, '#fff3dc');
    // north side: walls between the lifts and the small stair
    const X = f === 'f0' ? 23.2 : 21; k.box('ccwall', 20.8, 0, -27, 0.2, H, 0.6, C.stone); if (f === 'f0') { k.box('ccwall', 20.7, 0, -27, 2.5, H, 0.12, C.stone); k.box('ccwall', 20.7, 0, -30.32, 2.5, H, 0.12, C.stone); k.box('ccwall', 21, 0, -20.7, 0.52, H, 0.12, C.stone); } if (f === 'f3') { k.box('ccwall', X - 0.12, 0, -30.2, 0.12, 0.01, 3.2, C.stone); } end(); yield null; }
  { const l = level('f3'), H = level('f4').y - l.y; k.place = 'citycentre.f3'; floor(k, l.y); k.box('ccwall', 15.8, H - 0.3, -30.2, 5, 0.06, 3.3, WHITE); } // over the top landing of the small stair
  // end of the aisle on the fourth floor: grey recess with a white door beside the stair [W 17:21]
  { const l = level('f4'); k.place = 'citycentre.f4'; floor(k, l.y); const end = k.open('lobby', { name: 'lobby.south' }), H = level('f5').y - l.y; k.box('ccwall', 38.45, 0, -71.4, 0.5, H, 1.05, '#8d8f90'); k.box('ccwall', 38.42, 0.02, -71.32, 0.03, 2.1, 0.9, '#e8e6df'); k.box('ccsteel', 38.4, 1, -70.55, 0.03, 0.05, 0.12, C.steel); k.box('cclit', 38.4, 2.3, -71.2, 0.05, 0.22, 0.6, GREEN); k.box('ccwall', 38.9, 0, -71.43, 4.8, H, 0.05, WHITE); k.box('ccwall', 38.45, 0, -77.2, 0.5, H, 2.5, WHITE); k.box('ccwall', 38.9, H - 0.7, -74.72, 0.04, 0.65, 1.65, C.cream); end(); }
  yield* white(k, S);
}
/** The white room with escalators and a stair up to the fifth floor [W 19:09 to 19:32]. */
function* white(k, S) {
  const y = level('f4').y, H = level('f5').y - y, [x0, x1] = [12.2, 21], [u0, u1] = [13.2, 18.9]; k.place = 'citycentre.f4'; floor(k, y); const end = k.open('stairroom', { name: 'stairroom' });
  sheet(k, 'ccfloor', [[x0, u0], [17.62, u0], [17.62, u1], [x0, u1]], [], -0.004, '#a79b88'); k.box('ccwall', x0, 0, -u0, x1 - x0, H, 0.12, WHITE); k.box('ccwall', x0, 0, -u1 - 0.12, x1 - x0, H, 0.12, WHITE); k.box('ccwall', x0 - 0.12, 0, -u1 - 0.1, 0.12, H, u1 - u0 + 0.2, WHITE); sheet(k, 'ccwall', [[x0, u0], [13.4, u0], [13.4, u1], [x0, u1]], [], H - 0.35, C.white, false);
  k.box('ccwall', x1 - 0.15, 2.75, -u1, 0.2, H - 2.75, u1 - u0, '#c5232a'); { const m = k.m; k.m = m.clone().multiply(new THREE.Matrix4().makeTranslation(x1 + 0.07, 2.62, -14.6)).multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2)); S.add(k.m, 0, 0.2, 0, 2.9, 0.42, { word: 'LEVEL 5  ·  EXIT TO CITY CENTRE ROAD', art: 'word', clear: true, fg: '#fbf8f1', big: 0.7 }); k.m = m; }
  // stair beside the escalators, a rail on both sides
  { const [xs, xe] = BESIDE.x, n = BESIDE.n, r = H / n, go = (xs - xe) / (n - 1); run(k, xs, 0, -1, n, go, r, BESIDE.u); k.box('ccgloss', 13.36, H - 0.24, -BESIDE.u[1], 0.1, 0.24, BESIDE.u[1] - BESIDE.u[0], BLACK); for (const u of [BESIDE.u[0] + 0.05, BESIDE.u[1] - 0.05]) rail(k, [[xs, 0.02, -u], [xe, H, -u]]); }
  // edges of the opening above
  for (const [a, b] of [[WELL5[0], WELL5[1]]]) k.box('ccwall', a[0] - 0.02, H - 0.62, -b[1], 0.04, 0.6, b[1] - a[1], C.cream); for (const u of [14.6, 17.4]) k.box('cclit', 15.6, H - 0.33 + 3, -u, 0.01, 0.01, 0.01, '#ffffff'); end(); yield null;
}

/** What moves of the lifts: [{ way, frame, cabin, inner, leaves, show }], filled while drawing, read by citycentre.walk.js. */
export const PARTS = [];
export function* liftParts(mats, root) {
  PARTS.length = 0; for (const W of WAYS.filter((w) => w.kind === 'lift')) {
    const all = new THREE.Group(); all.name = W.id; all.userData.moves = W.id; root.add(all); const group = () => { const g = new THREE.Group(); all.add(g); return g; }, { x, d, h, sill } = W.cabin, D = W.door, half = (D.x[1] - D.x[0]) / 2, L = LIFTS.find((l) => l.id === W.set), y0 = W.stops.find((s) => s.floor === W.rest).y, cabin = group(), inner = [group(), group()], leaves = {}; let frame;
    const make = function* (g, y, draw) { const k = new Kit(mats); k.place = 'citycentre'; line(k, ...L.wall, y); draw(k); yield* k.steps(g); }; const leaf = (k, i, z, c) => { const a = D.x[0] + i * half; k.box('ccsteel', a + 0.002, 0.012, -z - 0.012, half - 0.004, D.h - 0.024, 0.024, c); k.box('ccgloss', i ? a - 0.001 : a + half - 0.004, 0.012, -z - 0.0125, 0.005, D.h - 0.024, 0.026, '#2b2d2e'); };
    yield* make(cabin, y0, (k) => { frame = new THREE.Matrix4().makeTranslation(0, -y0, 0).multiply(k.m); const t = 0.03, w = x[1] - x[0], z = -d[1], deep = d[1] - d[0]; // brushed steel, mirror at the back, stone floor, lit ceiling, a rail, a panel with buttons
      k.box('ccfloor', x[0], -0.06, z, w, 0.062, deep, '#6e6457'); k.box('ccsteel', D.x[0], -0.06, -d[0], D.x[1] - D.x[0], 0.061, d[0] - sill - 0.01, '#6b6f72'); for (const X of [x[0] - t, x[1]]) k.box('ccsteel', X, 0, z - t, t, h, deep + t, '#8f9497'); k.box('ccsteel', x[0], 0, z - t, w, h, t, '#8f9497'); k.box('ccsteel', x[0] + 0.25, 0.95, z, w - 0.5, 1.1, 0.01, '#c7d0d3'); for (const [a, b] of [[x[0], D.x[0]], [D.x[1], x[1]]]) k.box('ccsteel', a, 0, -d[0] - 0.03, b - a, h, 0.03, '#9a9fa2'); k.box('ccsteel', D.x[0], D.h, -d[0] - 0.03, D.x[1] - D.x[0], h - D.h, 0.03, '#9a9fa2');
      k.box('ccwall', x[0], h, z, w, 0.03, deep, '#d9d6cd'); for (const q of [0.3, 0.7]) k.box('cclit', x[0] + w * q - 0.18, h - 0.015, z + 0.3, 0.36, 0.014, deep - 0.6, '#fff8ea'); k.tube('ccsteel', [[x[0] + 0.1, 0.9, z + 0.06], [x[1] - 0.1, 0.9, z + 0.06]], 0.018, C.steel, 6);
      k.box('ccgloss', D.x[1] + 0.1, 0.85, -d[0] - 0.045, 0.2, 0.62, 0.015, '#1d1e20'); W.stops.forEach((s, i) => k.box('cclit', D.x[1] + 0.135 + (i % 2) * 0.075, 0.93 + Math.floor(i / 2) * 0.09, -d[0] - 0.05, 0.05, 0.05, 0.006, '#ffe3a6')); k.box('cclit', D.x[1] + 0.14, 1.3, -d[0] - 0.05, 0.12, 0.1, 0.006, '#ff5a3a'); });
    for (const i of [0, 1]) yield* make(inner[i], y0, (k) => leaf(k, i, sill + 0.022, '#a9aeb1')); for (const s of W.stops) { leaves[s.floor] = [group(), group()]; for (const i of [0, 1]) yield* make(leaves[s.floor][i], s.y, (k) => leaf(k, i, D.d, '#a4a9ac')); }
    PARTS.push({ way: W, frame, cabin, inner, leaves, show() {} }); }
}
