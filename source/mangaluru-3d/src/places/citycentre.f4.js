// City Centre mall, fourth floor: the food court behind the round hall, and the lobby over the entrance hall. Seen in F (older) and W 15:36 to 17:26 (2025).
// MEASURED in F (eye 1.70 m): rows of counters 8 m left and 10 m right of the middle aisle, pillars about 6.5 m apart, height of tables. ESTIMATED: that it lies on the far side of the ring, and its length.
// The kitchens and who sells what change; names only where W shows them.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { FOOD } from './citycentre.in.data.js';
import { level } from './citycentre.levels.js';
import { floor, line, coffer, hexa, C } from './citycentre.kit.js';
import { box, paint } from '../kit.js';
import { place } from '../reveal.js';
import { rr, rnd, pick } from '../textures.js';

const F = level('f4'), { x: [X0, X1], u: [U0, U1] } = FOOD, H = F.clear;
/** Row of counters along a to b: buff front lit from below, stone top, kitchen behind, lit boards above. */
function counters(k, S, a, b, names) {
  const L = line(k, a, b, F.y), n = names.length, w = L / n; names.forEach((q, i) => { const x = i * w; k.box('ccwall', x, 0, -0.75, w, 0.98, 0.7, '#c2a27a'); k.box('ccgloss', x, 0.98, -0.8, w, 0.05, 0.85, '#2b2523'); k.box('cclit', x + 0.1, 0.06, -0.045, w - 0.2, 0.05, 0.02, C.gold); k.box('ccgloss', x - 0.12, 0, -1, 0.24, H, 1.1, '#b58e62'); const g = new THREE.CylinderGeometry(0.09, 0.09, 0.03, 18); g.rotateX(Math.PI / 2); g.translate(x, 1.75, 0.11); k.add('ccgloss', g, '#d3a33a');
    k.box('cclit', x + 0.12, 0, -2.3, w - 0.24, 2.3, 0.05, '#8f887c'); for (let c = 0; c < 6; c++) k.box('ccwall', x + 0.2 + rr(0, w - 0.8), pick([0.95, 1.4, 1.75]), -2.2, rr(0.2, 0.5), rr(0.15, 0.4), 0.3, pick(['#5a5d60', '#8a8d90', '#a64a35', '#caa24a'])); const [name, bg, fg] = q; k.box('ccgloss', x + 0.12, 2.25, -0.95, w - 0.24, 0.75, 0.2, bg); if (name) S.add(k.m, x + 0.4, 2.33, -0.735, w - 0.8, 0.6, { word: name, art: 'word', clear: true, fg, big: 0.7, deep: 0.02 }); else for (let c = 0; c < 4; c++) k.box('cclit', x + 0.25 + c * (w - 0.5) / 4, 2.33, -0.74, (w - 0.5) / 4 - 0.08, 0.6, 0.01, pick(['#c96b3a', '#d8b65a', '#7a9a4c', '#b8433a', '#ddd2bd'])); });
}
/** Low wall of orange board with white dots between pale posts, toward the ring. W 17:16 */
function dotted(k, a, b) { const L = line(k, a, b, F.y), n = Math.max(1, Math.round(L / 2.4)); for (let i = 0; i < n; i++) { const x = L * i / n, w = L / n; k.box('ccwall', x, 0, -0.12, 0.42, 1.08, 0.24, '#cbb694'); k.box('ccgloss', x + 0.42, 0.08, -0.06, w - 0.42, 0.94, 0.12, '#cf8424'); for (let q = 0; q < 26; q++) { const r = rr(0.025, 0.075), g = new THREE.CircleGeometry(r, 9); g.translate(x + 0.5 + rnd() * (w - 0.6), 0.18 + rnd() * 0.75, 0.064); k.add('ccwall', g, '#eee9df'); } } }
export function* f4(k, S, root, M) {
  k.place = 'citycentre.f4'; let end = k.open('foodcourt', { name: 'foodcourt' });
  counters(k, S, [X0, U0 + 0.6], [X0 - 0.2, U1], [['', '#2a2320', '#fff'], ['', '#6d1f1c', '#fff'], ['', '#20231f', '#fff'], ['', '#47301f', '#fff'], ['', '#1d2833', '#fff']]);
  counters(k, S, [X0, U1], [X1, U1], [['', '#33241d', '#fff'], ["CHEFS' ZONE", '#174a72', '#f4f1ea'], ['', '#7a1c20', '#fff'], ['', '#24201d', '#fff'], ['', '#5a3a1c', '#fff']]);
  counters(k, S, [X1, U1], [X1, U0 + 0.8], [['', '#20231f', '#fff'], ['', '#b2231f', '#fff'], ['', '#2a2320', '#fff'], ['BURGER KING', '#18181a', '#f4f1ea']]); yield null;
  dotted(k, [21.6, 57.7], [26.4, 58.9]); dotted(k, [32.4, 58.9], [37, 57.7]); floor(k, F.y);
  // floor: pale tiles on the left half, dark granite with diagonals on the right
  k.box('ccfloor', X0, 0.002, -U1 + 0.8, 9.2, 0.008, U1 - U0 - 1, '#8d7f6b'); k.box('ccfloor', X0 + 9.2, 0.002, -U1 + 0.8, X1 - X0 - 9.2, 0.008, U1 - U0 - 1, '#4a4440');
  // ceiling: dark beams, pale fields, a round pale duct down the middle, rings of light
  for (let u = U0 + 0.4; u < U1; u += 2.2) k.box('ccgloss', X0 - 0.2, H - 0.32, -u - 0.14, X1 - X0 + 0.4, 0.32, 0.28, '#33251f'); for (let x = X0 + 1; x < X1; x += 3) k.box('ccgloss', x - 0.14, H - 0.3, -U1, 0.28, 0.3, U1 - U0, '#33251f'); k.tube('ccwall', [[27.2, H - 0.5, -U0 - 0.5], [27.2, H - 0.5, -U1 + 0.6]], 0.26, '#cbbda4', 14); k.tube('ccwall', [[34.6, H - 0.5, -U0 - 0.5], [34.6, H - 0.5, -U1 + 0.6]], 0.2, '#cbbda4', 14);
  for (const [x, r] of [[27.2, 0.26], [34.6, 0.2]]) { const g = new THREE.CircleGeometry(r, 14); g.translate(x, H - 0.5, -U0 - 0.5); k.add('ccgloss', g, '#57504a'); }
  for (const x of [23.4, 29, 32.6, 36.6]) for (let u = U0 + 2.2; u < U1 - 2; u += 4.4) { const g = new THREE.TorusGeometry(0.42, 0.045, 6, 26); g.rotateX(Math.PI / 2); g.translate(x, H - 0.62, -u); k.add('cclit', g, '#ffffff'); for (const q of [-0.3, 0.3]) k.tube('ccsteel', [[x + q, H - 0.6, -u + q], [x + q, H - 0.02, -u + q]], 0.004, '#8a8d90', 4); }
  // clad pillars with a lit fluted middle and a spreading yellow head
  for (const [x, u] of FOOD.pillars) { const m = k.m, y1 = H - 0.55; for (let i = 0; i < 4; i++) { k.m = m.clone().multiply(new THREE.Matrix4().makeTranslation(x, 0, -u)).multiply(new THREE.Matrix4().makeRotationY(i * Math.PI / 2)); for (const s of [-1, 1]) hexa(k, 'ccgloss', [[s * 0.06, 0, 0.3], [s * 0.4, 0, 0.3], [s * 0.4, 0, 0.44], [s * 0.06, 0, 0.44]], [[s * 0.17, y1, 0.3], [s * 0.52, y1, 0.3], [s * 0.52, y1, 0.56], [s * 0.17, y1, 0.56]], '#6d5a4d'); hexa(k, 'cclit', [[-0.07, 0.02, 0.2], [0.07, 0.02, 0.2], [0.07, 0.02, 0.36], [-0.07, 0.02, 0.36]], [[-0.18, y1, 0.2], [0.18, y1, 0.2], [0.18, y1, 0.46], [-0.18, y1, 0.46]], '#fff0d2'); } k.m = m; k.box('ccgloss', x - 0.34, 0, -u - 0.34, 0.68, y1, 0.68, '#4c382c'); const g = new THREE.CylinderGeometry(1.3, 0.72, 0.5, 4, 1, true); g.rotateY(Math.PI / 4); g.translate(x, H - 0.3, -u); k.add('ccwall', g, '#cbb48c'); }
  end(); yield null;
  // lobby over the entrance hall: benches of a massage stand, warm light over it, closed front on the north side
  end = k.open('lobby', { name: 'lobby' }); for (const [u0, u1] of [[10.5, 13], [14.5, 17], [18.5, 21]]) for (const [x0, x1] of [[25, 27.4], [28.6, 31], [32.2, 34.6]]) coffer(k, x0, x1, u0, u1, H - 0.004, '#e3c795'); k.box('ccgloss', 28.2, 0, -18.8, 5.6, 0.14, 4.4, '#c9c4bc'); for (const x of [28.2, 33.2]) k.box('ccgloss', x, 0.14, -18.8, 0.6, 0.75, 4.4, '#cfc9bd'); for (let i = 0; i < 4; i++) { const x = 29 + i * 1.05, c = i === 1 ? '#5a2426' : '#2a2422'; k.box('ccgloss', x, 0.34, -17.4, 0.78, 0.3, 1.1, c); k.box('ccgloss', x + 0.08, 0.6, -17.75, 0.62, 0.95, 0.3, c, [-0.3, 0, 0]); for (const q of [0, 0.62]) k.box('ccgloss', x + q, 0.5, -17.5, 0.16, 0.34, 1, c); } end();
  seats(root, M); yield null;
}
/** Square dark-red tables on one steel leg, yellow and blue shells for chairs, all instanced. F */
function seats(root, M) {
  const B = (w, h, d, x, y, z, c, r) => { const g = box(w, h, d); if (r) g.rotateX(r); g.translate(x, y, z); return paint(g, c); }, tri = (l) => mergeGeometries(l), table = tri([B(0.72, 0.04, 0.72, 0, 0.74, 0, '#6a2a24'), B(0.06, 0.72, 0.06, 0, 0.37, 0, '#a9aeb0'), B(0.42, 0.02, 0.42, 0, 0.02, 0, '#8e9294')]), chair = (c) => tri([B(0.42, 0.035, 0.4, 0, 0.44, 0, c), B(0.4, 0.4, 0.03, 0, 0.66, -0.2, c, -0.16), ...[[-0.17, -0.16], [0.17, -0.16], [-0.17, 0.16], [0.17, 0.16]].map(([x, z]) => B(0.022, 0.43, 0.022, x, 0.215, z, '#a9aeb0'))]);
  const at = { t: [], y: [], b: [] }, k = { frame(e, h, n, yaw) { this.m = new THREE.Matrix4().makeRotationY(yaw).setPosition(e, h, -n); return this; } }; floor(k, F.y + 0.01); const put = (l, x, u, a) => l.push(k.m.clone().multiply(new THREE.Matrix4().makeTranslation(x, 0, -u)).multiply(new THREE.Matrix4().makeRotationY(a)));
  for (const x of [23.6, 25.6, 32.8, 34.8]) for (let u = U0 + 2; u < U1 - 3.4; u += 2.15) { put(at.t, x, u, 0); for (const [d, a] of [[-0.62, Math.PI], [0.62, 0]]) put(rnd() < 0.6 ? at.y : at.b, x + rr(-0.05, 0.05), u + d, a + rr(-0.2, 0.2) + (d < 0 ? 0 : 0)); }
  const mat = M.ccgloss; for (const [g, l] of [[table, at.t], [chair('#d9b32c'), at.y], [chair('#3f6fae'), at.b]]) { if (!l.length) continue; const m = mat.clone(); m.userData = { ...mat.userData }; const I = new THREE.InstancedMesh(g, m, l.length); l.forEach((q, i) => I.setMatrixAt(i, q)); I.name = 'seats'; I.computeBoundingSphere(); root.add(place(I, 'buildings', { cast: false })); }
}
