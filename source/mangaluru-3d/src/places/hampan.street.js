// What stands in and beside the roads at Hampankatta: islands with their painted kerbs and plants, the retaining wall between the two levels of Balmatta Road, two high masts,
// ornate lamps on the divider, light blue signals, police barricades, the camera post and road sign, and the painted wall before Wenlock Hospital.
// Placed by crossing sight lines from Street View of May 2025 (links: src/data/sources.js, `hampan`); good to about 0.5 m near the cars' own line, 1.5 m at the far side.
// Heights of masts, lamps and signals are estimated from one or two views. Plants, dirt and the rubble are laid out by eye.
import { brushpalm } from './clocktower.palm.js';
import { POLES } from './hampan.signal.js';
import * as THREE from 'three';
import { rr, rnd, pick, setSeed } from '../textures.js';
import { groundHeight, terrainHeight } from '../terrain.js';
import { road } from '../route/roads.js';
import { ribbon } from '../route/props.js';
import { bush, kerb } from '../route/shape.js';
import { on, at, ball, mast } from '../route/parts.js';
import { brown } from '../route/barrier.js';
import { near, cyl, board } from './mgroad.kit.js';
import DATA, { TIP, BED, LEAF, TONGUE, SMALL, CORNER, PALMS, WALK, TURN } from './hampan.data.js';
import './hampan.art.js';

const g = (e, n) => groundHeight(e, n), LIGHT = '#6fa9cf', BLACK = '#1d1e21', PAINT = ['#2a2825', '#c9922e', '#35322d', '#b98630'], len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
/** Frame at a place; its front (+z) looks towards the compass heading `face`, +x is to the right of someone who looks at the front. */
export const stand = (k, e, n, face = 180, up = 0) => k.frame(e, g(e, n) + up, n, Math.PI - face * Math.PI / 180);
const inside = (p, e, n) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > n) !== (p[j][1] > n) && e < (p[j][0] - p[i][0]) * (n - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
export const torus = (k, mat, x, y, z, r, t, c, flat = true) => { const q = new THREE.TorusGeometry(r, t, 6, 26); if (flat) q.rotateX(Math.PI / 2); q.translate(x, y, z); k.add(mat, q, c); };

/** Raised island: painted kerb, soil inside it, then `n` plants of the kinds in `mix`. */
export function island(k, P, ring, { h = 0.3, soil = '#7a5a42', n = 20, mix = ['tuft'], size = 1, len: L = 0.62, mat = 'conc', keep = () => true } = {}) {
  kerb(k, [...ring, ring[0]], { h, w: 0.24, len: L, colors: PAINT }); const pos = [], uv = [];
  for (const t of THREE.ShapeUtils.triangulateShape(ring.map(([e, m]) => new THREE.Vector2(e, m)), [])) { let [A, B, C] = t.map((i) => ring[i]); if ((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]) < 0) [B, C] = [C, B]; // split into small pieces so that the soil follows the ground
    const cut = (a, b, c, d) => { const m = Math.max(len(a, b), len(b, c), len(c, a)); if (d > 5 || m < 3) { for (const [e, q] of [a, b, c]) { pos.push(e, terrainHeight(e, q) + h - 0.06, -q); uv.push(e, q); } return; } const M = (u, v) => [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2], x = M(a, b), y = M(b, c), z = M(c, a); cut(a, x, z, d + 1); cut(x, b, y, d + 1); cut(z, y, c, d + 1); cut(x, y, z, d + 1); }; cut(A, B, C, 0); }
  const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); m.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); m.computeVertexNormals(); k.frame(); k.add(mat, m, soil);
  const E = ring.map((q) => q[0]), N = ring.map((q) => q[1]); let made = 0; for (let t = 0; t < n * 9 && made < n; t++) { const e = rr(Math.min(...E), Math.max(...E)), q = rr(Math.min(...N), Math.max(...N)); if (!inside(ring, e, q) || !keep(e, q)) continue; made++; plant(P, pick(mix), e, terrainHeight(e, q) + h - 0.08, q, size); }
}
/** Dirt and flaked paint over the kerb of a divider, in pieces of different length: yellow shows only in places (s15, headings 50 and 185). share: how much of it is covered. */
function soot(k, R, a, b, share) {
  const m = R.median, w = m.w / 2 + 0.008; for (let s = a; s < b - 0.3;) { const t = Math.min(b, s + rr(0.35, 1.7)), hit = (m.gaps || []).some(([x, y]) => t > x && s < y); if (!hit && rnd() < share) ribbon(k, 'conc', R, { a: s, b: t, l: -w, r: w, lift: m.h + 0.012, taper: 0.09, color: pick(['#2b2723', '#37312a', '#453c33', '#575046', '#766d60']), step: 1 }); s = t + rr(0, 0.4); }
}
function plant(P, kind, e, y, n, s = 1) {
  if (kind === 'tuft') P.tuft(e, n, rr(0.55, 0.95) * s); else if (kind === 'croton') { bush(P, e, y, n, rr(0.55, 0.9) * s, { h: rr(1.3, 2.2) * s, N: 30, size: 0.4, kind: 'broad', tone: rr(0.95, 1.2) }); bush(P, e, y + 0.5 * s, n, 0.5 * s, { h: rr(0.9, 1.5) * s, N: 9, size: 0.32, kind: 'flower', tone: 1.1 }); }
  else if (kind === 'dry') { bush(P, e, y, n, rr(0.3, 0.5) * s, { h: rr(0.35, 0.6) * s, N: 14, size: 0.26, kind: 'vine', tone: 0.75 }); if (rnd() < 0.5) P.tuft(e, n, rr(0.4, 0.7)); } else bush(P, e, y, n, rr(0.4, 0.75) * s, { h: rr(0.6, 1.2) * s, N: 22, size: 0.32, kind: 'broad', tone: rr(0.85, 1.15) });
}
/** High mast: round base, tall grey post that narrows, a ring with six floodlights. */
export function highmast(k, e, n, H = 14) {
  stand(k, e, n); cyl(k, 'conc', 0, -0.4, 0, 0.75, 0.75, '#9a9388', 20); k.tube('metal', [[0, 0.3, 0], [0, H, 0]], 0.19, '#a9adae', 12, 0.09); k.box('metal', -0.16, 0.8, 0.12, 0.32, 0.7, 0.14, '#83898b'); torus(k, 'metal', 0, H - 0.25, 0, 0.75, 0.035, '#8d9294'); cyl(k, 'metal', 0, H - 0.05, 0, 0.12, 0.3, '#8d9294', 12);
  for (let i = 0; i < 6; i++) near(k, 0, 0, 0, i * Math.PI / 3, () => { k.tube('metal', [[0, H - 0.25, 0.06], [0, H - 0.25, 0.95]], 0.03, '#8d9294', 5); k.box('metal', -0.26, H - 0.5, 0.8, 0.52, 0.36, 0.22, '#5d6265', [0.55, 0, 0]); k.box('glass', -0.22, H - 0.5, 1.02, 0.44, 0.3, 0.02, '#dfe4e2', [0.55, 0, 0]); });
}
/** Ornate black lamp of the divider: fluted foot, two arms with scrolls, gold touches. */
export function ornate(k, e, n, face, H = 8.6) {
  stand(k, e, n, face, 0.3); for (const [y, r, h] of [[-0.4, 0.3, 0.6], [0.2, 0.22, 0.5], [0.7, 0.15, 0.25]]) cyl(k, 'paint', 0, y, 0, r, h, BLACK, 12, r * 0.8); k.tube('metal', [[0, 0.8, 0], [0, H - 0.3, 0]], 0.085, BLACK, 10, 0.055); for (const y of [1.1, H * 0.55, H - 1.6]) torus(k, 'paint', 0, y, 0, 0.1, 0.03, '#b58a35'); ball(k, 'paint', 0, H - 0.1, 0, 0.1, '#b58a35');
  for (const s of [-1, 1]) { k.tube('metal', [[0, H - 1.5, 0], [s * 0.35, H - 0.75, 0], [s * 0.8, H - 0.45, 0], [s * 1.35, H - 0.5, 0]], 0.035, BLACK, 6); const curl = (cx, cy, r, a0, turn) => k.tube('metal', Array.from({ length: 9 }, (_, i) => { const a = a0 + turn * i * 0.55, q = r * (1 - i * 0.08); return [s * (cx + Math.cos(a) * q), cy + Math.sin(a) * q, 0]; }), 0.018, i2(s), 5); curl(0.42, H - 1.08, 0.24, 1.2, 1); curl(0.95, H - 0.66, 0.17, 2, 1); k.tube('metal', [[s * 1.35, H - 0.5, 0], [s * 1.35, H - 0.66, 0]], 0.03, BLACK, 5); k.box('metal', s * 1.35 - 0.3, H - 0.76, -0.14, 0.6, 0.1, 0.28, '#2b2d30'); k.box('paint', s * 1.35 - 0.24, H - 0.776, -0.1, 0.48, 0.014, 0.2, '#ece9da'); }
}
const i2 = (s) => (s > 0 ? BLACK : '#222327');
/** Row of lamps facing the camera's way: a black box with hoods. */
function heads(k, x, y, z, list = ['#8e2620', '#7d6420', '#1f6e45'], tall = true) { const h = list.length * 0.32 + 0.08; k.box('paint', x - 0.18, y, z, 0.36, h, 0.2, '#151618'); list.forEach((c, i) => { const q = y + h - 0.24 - i * 0.32; ball(k, 'glass', x, q, z + 0.19, 0.105, c); k.box('paint', x - 0.14, q + 0.11, z + 0.2, 0.28, 0.02, 0.17, '#151618'); }); void tall; }
/** Light blue signal pole with an arm, a counter in red figures and three sun panels. arm: metres to the right of someone who looks at its lamps (negative = left). */
function gantry(k, S, e, n, face, { arm = -5, H = 6.4, panels = 3, sign } = {}) {
  stand(k, e, n, face); k.box('conc', -0.35, -0.3, -0.35, 0.7, 0.45, 0.7, '#a39b8e'); const d = Math.sign(arm); k.tube('metal', [[0, 0, 0], [0, H - 0.8, 0], [d * 0.25, H - 0.25, 0], [d * 0.9, H, 0], [arm, H, 0]], 0.085, LIGHT, 10, 0.06);
  heads(k, arm + 0.1 * -d, H - 0.62, 0.05, ['#8e2620', '#7d6420', '#1f6e45', '#1f6e45']); k.box('paint', arm - d * 0.42 - 0.24, H - 0.45, 0.06, 0.48, 0.4, 0.14, '#151618'); S.add(k.m, arm - d * 0.42 - 0.2, H - 0.41, 0.215, 0.4, 0.32, { word: '28', art: 'word', bg: '#1a1012', fg: '#ff4a35' }); heads(k, 0, 2.3, 0.1); k.box('paint', -0.2, 3.4, 0.09, 0.4, 0.34, 0.12, '#151618');
  for (let i = 0; i < panels; i++) k.box('glass', d * (0.35 + i * 1.02) - 0.45, H + 0.22, -0.3, 0.9, 0.04, 0.62, '#1f2a3a', [0.28, 0, 0]); if (panels) k.tube('metal', [[d * 0.2, H + 0.16, 0], [d * (panels + 0.1), H + 0.16, 0]], 0.03, LIGHT, 5); if (sign) { const c = new THREE.CylinderGeometry(0.3, 0.3, 0.03, 20); c.rotateX(Math.PI / 2); c.translate(0, 4.4, 0.12); k.add('paint', c, '#e9e6de'); torus(k, 'paint', 0, 4.4, 0.14, 0.27, 0.035, '#c42a24', false); }
}
/** Police barricade on wheels: cream-brown steel frame, dark red panel, brown board on top. w: half its width. The closed ends of the streets here have the same ones: handed to src/route/barrier.js below. */
function trestle(k, S, e, n, face, tent, w = 1) {
  stand(k, e, n, face); const c = pick(['#d3a92c', '#c99f2a', '#dcb436']); for (const x of [-w, w]) { k.box('metal', x - 0.025, 0.1, -0.025, 0.05, 1.12, 0.05, c); k.box('metal', x - 0.025, 0.1, -0.32, 0.05, 0.05, 0.64, c); for (const z of [-0.3, 0.3]) { const q = new THREE.CylinderGeometry(0.07, 0.07, 0.04, 10); q.rotateZ(Math.PI / 2); q.translate(x, 0.07, z); k.add('dark', q, '#1b1b1c'); } }
  for (const y of [0.24, 1.18]) k.box('metal', -w, y, -0.022, w * 2, 0.045, 0.044, c); k.box('paint', -w + 0.06, 0.3, -0.015, w * 2 - 0.12, 0.6, 0.03, '#9a2a2a'); k.box('paint', -w + 0.06, 0.93, -0.018, w * 2 - 0.12, 0.24, 0.036, '#5a3b2a'); for (const s of [0, Math.PI]) near(k, 0, 0, 0, s, () => { S.add(k.m, -w + 0.08, 0.94, 0.032, w * 2 - 0.16, 0.22, { word: 'MANGALURU CITY POLICE', art: 'word', bg: '#5a3b2a', fg: '#f0e6cf', unlit: true, sharp: 0.8 }); S.add(k.m, -w + 0.1, 0.33, 0.03, w * 2 - 0.2, 0.54, { word: 'DRIVE SAFELY', word2: 'ನಿಧಾನವಾಗಿ ಚಲಿಸಿ', art: 'word', bg: '#9a2a2a', fg: '#f3e2c0', unlit: true, sharp: 0.6 }); });
  if (tent) for (const s of [-1, 1]) k.box('sheet', -w, 1.24, s * 0.16 - 0.17, w * 2, 0.02, 0.36, s > 0 ? '#e6e8ea' : '#3f74b5', [s * 0.75, 0, 0]);
}
brown(trestle);
const bollard = (k, e, n) => { stand(k, e, n); cyl(k, 'paint', 0, -0.1, 0, 0.09, 0.95, BLACK, 12); torus(k, 'paint', 0, 0.7, 0, 0.095, 0.025, '#b9b9b4'); ball(k, 'paint', 0, 0.88, 0, 0.1, BLACK); };
/** Boards hung in the steel rails: small advertisements in plain colours. */
export function adverts(k, S, pts, every = 4) { let left = 1.4; for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], L = len(a, b); let d = left; for (; d < L - 0.6; d += every + rr(-0.6, 1.4)) { const e = a[0] + (b[0] - a[0]) * d / L, n = a[1] + (b[1] - a[1]) * d / L, c = pick([['#24407f', 'TUITION'], ['#a5232a', 'GOLD LOAN'], ['#1f7a5a', 'EYE CLINIC'], ['#4a2a62', 'COACHING'], ['#2b2d33', 'TYPING']]); on(k, [e, n], b, g(e, n)); const m = k.m; for (const s of [0, Math.PI]) { k.m = m.clone().multiply(new THREE.Matrix4().makeRotationY(s)); k.box('paint', -0.45, 0.22, 0.035, 0.9, 0.6, 0.012, c[0]); S.add(k.m, -0.43, 0.24, 0.052, 0.86, 0.56, { word: c[1], art: 'word', bg: c[0], fg: '#f2ecdc', unlit: true, sharp: 0.6 }); } k.m = m; } left = d - L; } }
/** Footpath of a road as it is here: grey plates with red bands, kerb in worn ochre and black. */
/** from, to: only this part, metres along the road, so that each part hangs on a house near it. */
export function footway(k, id, side, from = 0, to = 1e9) {
  const R = road(id), f = side < 0 ? R.foot.l : R.foot.r, w = side < 0 ? R.left : R.right; if (!f?.w) return; const a = Math.max(from, f.from || 0), b = Math.min(to, f.to ?? 1e9, R.length); if (b <= a) return; let L = [[a, b]]; for (const [x, y] of f.gaps || []) L = L.flatMap(([p, q]) => (y <= p || x >= q ? [[p, q]] : [[p, x], [y, q]].filter(([u, v]) => v - u > 0.5))); const o = (x, y) => [side * x, side * y].sort((p, q) => p - q);
  for (const [p, q] of L) { let [l, r] = o(w + 0.17, w + f.w - 0.01); ribbon(k, 'flag', R, { a: p, b: q, l, r, lift: 0.172, color: '#8c847b', step: 1.6 }); [l, r] = o(w - 0.014, w + 0.174); ribbon(k, 'paint', R, { a: p, b: q, l, r, lift: 0.2, step: 0.8, wob: 0.004, colorAt: (i) => (i * 7 % 19 === 4 ? '#8d8476' : [['#a77c38', '#b98a3b', '#97753f'], ['#3b362f', '#4d463c', '#35312b']][i % 2][(i >> 1) % 3]) }); [l, r] = o(w + 0.18, w + f.w - 0.02); for (let s = p + rr(0.4, 1.4); s < q - 0.6; s += 2.9) ribbon(k, 'flag', R, { a: s, b: s + 0.45, l, r, lift: 0.186, color: '#9c6254' }); }
}
export const areca = (P, e, n, s = 1) => P.grow('areca', e, n, s);

// ---- groups: each hangs on a house in the same square of the map ---------------------------------------------------------------------------
/** Between the bank and the divider of Balmatta Road: end of the bank's plot, planted island with the old ficus, first high mast, wall between the two levels. */
function bankside(k, S, P) {
  setSeed(9611); kerb(k, TIP, { h: 0.22, w: 0.22, len: 0.7, colors: PAINT }); island(k, P, BED, { h: 0.32, n: 90, mix: ['dry', 'dry', 'tuft', 'bush'], keep: (e, n) => Math.hypot(e + 172, n + 749) > 3.9 && Math.hypot(e + 166.1, n + 737.9) > 1 });
  // stone ring round the ficus, about 7 m across
  { const y = g(-172, -749), N = 26; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, e = -172 + Math.cos(a) * 3.5, n = -749 + Math.sin(a) * 3.5; k.frame(e, Math.min(y, g(e, n)), n, a + Math.PI / 2); k.box('coursed', -0.43, -0.5, -0.17, 0.86, 1.22 + rr(-0.03, 0.03), 0.34, pick(['#8b8176', '#7d746a', '#978c80'])); } k.frame(-172, y, -749); cyl(k, 'conc', 0, -0.2, 0, 3.4, 0.8, '#6d4f3a', 30); for (let i = 0; i < 26; i++) { const a = rr(0, 6.28), r = rr(1.2, 3.1); P.tuft(-172 + Math.cos(a) * r, -749 + Math.sin(a) * r, rr(0.4, 0.7)); } }
  highmast(k, -166.1, -737.9);
  // wall that holds the upper road: black and yellow stripes, about 1.4 m over the lower one
  { const w = BED.slice(7, 14).map(([e, n]) => { const L = 0.5; return [e + L * 0.3, n - L]; }); let s = 0; for (let i = 1; i < w.length; i++) { const [a, b] = [w[i - 1], w[i]], L = len(a, b), n = Math.round(L / 0.95); for (let q = 0; q < n; q++, s++) { const A = [a[0] + (b[0] - a[0]) * q / n, a[1] + (b[1] - a[1]) * q / n], B = [a[0] + (b[0] - a[0]) * (q + 1) / n, a[1] + (b[1] - a[1]) * (q + 1) / n], y = Math.min(g(...A), g(...B)), h = 1.4 * Math.min(1, 0.35 + (w.length * 6 - s) / 12, 0.4 + s / 7); k.frame(A[0], y, A[1], Math.atan2(B[1] - A[1], B[0] - A[0])); k.box('paint', 0, -0.5, -0.15, len(A, B) + 0.01, Math.max(0.5, h) + 0.5, 0.3, PAINT[(s % 2) + (s % 4 > 1 ? 2 : 0)]); } } }
  for (const [e, n, s] of [[-154.6, -725.6, 0.8], [-156, -728.6, 0.9], [-153.4, -734.2, 0.75]]) areca(P, e, n, s); for (let i = 1; i < 8; i++) { const a = TIP[i], b = TIP[i + 1] || a; for (let q = 0; q < 3; q++) { const e = a[0] + (b[0] - a[0]) * q / 3, n = a[1] + (b[1] - a[1]) * q / 3 + 2.6; if (n > -733.5) plant(P, pick(['bush', 'tuft', 'croton']), e + 0.3, terrainHeight(e, n), n, 0.7); } }
  for (const i of [1, 2]) adverts(k, S, DATA.rails[i].pts, 5); footway(k, 'hampan-hill', -1, 50); for (const id of ['hampan-hill2', 'hampan-hill3']) footway(k, id, -1); footway(k, 'hampan-east', -1);
}
/** Divider and footpaths of Balmatta Road down to the junction. */
const lamps = (i, j) => (k) => { for (const l of DATA.lamps.filter((q) => q.H === 8.6 && q.drawn).slice(i, j)) ornate(k, l.e, l.n, 222); };
function balmatta(k, S, P) {
  setSeed(9621); lamps(0, 3)(k); for (const s of [-1, 1]) footway(k, 'hampan-bal', s); for (const i of [4, 5, 6, 7]) adverts(k, S, DATA.rails[i].pts, 6); { const R = road('hampan-bal'); for (const s of [1.9, 5.1]) for (const q of [-0.45, 0, 0.45]) { const [e, n] = R.at(s, q); bollard(k, e, n); } for (let s = 6; s < R.length - 1; s += rr(0.9, 2.2)) { const [e, n] = R.at(s, rr(-0.25, 0.25)); if (rnd() < 0.55) P.tuft(e, n, rr(0.5, 0.8)); } }
  // board with the directions on the divider
stand(k, -189.2, -765.4, 42, 0.3); k.tube('metal', [[0, -0.3, -0.05], [0, 4.4, -0.05]], 0.06, '#7e8588', 8); for (const [y, t, u] of [[3.3, 'ಸ್ಟೇಟ್ ಬ್ಯಾಂಕ್', 'STATE BANK'], [2.35, 'ಹಂಪನಕಟ್ಟ', 'HAMPANKATTA']]) board(S, k, -0.75, y, 0.08, 1.5, 0.92, t, { word2: u, bg: '#1d3f7c', bg2: '#1d3f7c', fg: '#fff', fg2: '#fff' });
}
/** The junction itself: ficus and island before the hotel, second high mast, signals, row of police barricades. */
function junction(k, S, P) {
  setSeed(9631); lamps(3, 5)(k); island(k, P, LEAF, { h: 0.34, n: 34, mix: ['croton', 'croton', 'bush', 'tuft'], keep: (e, n) => Math.hypot(e + 276.5, n + 875) > 1.1 }); for (const [e, n, r] of [[-277.6, -869.4, 0.55], [-279.4, -871, 0.42], [-273.6, -879.6, 0.5], [-271.4, -881, 0.38], [-279.6, -875.6, 0.46]]) { const y = terrainHeight(e, n), q = new THREE.IcosahedronGeometry(r, 1); q.scale(1.15, 0.72, 0.95); q.rotateY(e); k.frame(e, y + 0.4, n); k.add('rubble', q, '#8d8a84'); } highmast(k, -276.5, -875);
  // small lit teal advert box on a pole in the middle of the junction (night film https://www.youtube.com/watch?v=v--gZPzMwf0, 13:15, looked at 24 December 2026). On which pole, its size and height: ESTIMATED; what it says could not be read, so it stays plain
  for (const a of [130, 310]) { stand(k, -276.5, -875, a); k.box('metal', -0.45, 3.1, 0.17, 0.9, 1.3, 0.14, '#4c5154'); S.add(k.m, -0.41, 3.14, 0.325, 0.82, 1.22, { art: 'word', word: '', bg: '#1d8f95', fg: '#1d8f95', lit: true }); }
  stand(k, -281, -872.4, 300, 0.3); for (const x of [-0.9, 0.9]) k.tube('metal', [[x, -0.2, 0], [x, 2.6, 0]], 0.04, '#b4b8ba', 7); board(S, k, -1.3, 1.5, 0.07, 2.6, 1, 'MOTHER THERESA ROAD', { word2: 'ಮದರ್ ತೆರೇಸಾ ರಸ್ತೆ', bg: '#1f55a5', bg2: '#1f55a5', fg: '#fff', fg2: '#fff' });
  island(k, P, TONGUE, { h: 0.26, n: 14, mix: ['tuft', 'dry', 'bush'], size: 0.8 }); // ring round the ficus before the hotel
  { const y = g(-256.5, -861); for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; k.frame(-256.5 + Math.cos(a) * 2.1, y, -861 + Math.sin(a) * 2.1, a + Math.PI / 2); k.box('coursed', -0.34, -0.4, -0.14, 0.68, 0.95, 0.28, pick(['#8b8176', '#7d746a', '#978c80'])); } k.frame(-256.5, y, -861); cyl(k, 'conc', 0, -0.2, 0, 2.05, 0.62, '#6d4f3a', 24); }
  for (const [e, n, f, , o] of POLES.slice(0, 3)) gantry(k, S, e, n, f, o);
  { const R = road('hampan-mid'); for (let i = 0; i < 37; i++) { const s = 2.6 - 6.4 + i * 2.09, p = R.at(s, rr(-0.09, 0.09)), open = Math.hypot(p[0] + 312.4, p[1] + 893.7) < 1.15, q = R.at(s + 1, 0), face = Math.atan2(q[0] - p[0], q[1] - p[1]) * 180 / Math.PI + 90 + rr(-4, 4); if (!open) trestle(k, S, p[0], p[1], face, i % 11 === 4); } } // one is left out where the crossing goes through (ESTIMATED: the pictures show bars on both carriageways, not the gap)
  for (const [e, n, s] of [[-255.4, -858], [-253.6, -863.4], [-252.8, -867.4], [-253, -870.6], [-258.6, -856]].map((q, i) => [...q, 0.95 + (i % 3) * 0.12])) areca(P, e, n, s);
  for (let i = 0; i < 90; i++) { const a = rr(0, 6.28), r = Math.sqrt(rr(0.3, 3.9)), e = -256.5 + Math.cos(a) * r, n = -861 + Math.sin(a) * r; k.frame(e, g(-256.5, -861) + 0.425, n, rr(0, 6)); k.box('paint', 0, 0, 0, rr(0.06, 0.13), 0.006, rr(0.04, 0.07), pick(['#8a6a3c', '#a58248', '#6d5230', '#9a7a3a']), [rr(-0.2, 0.2), 0, rr(-0.2, 0.2)]); } // dry leaves lie thick in the round bed
  // newspapers laid out under the ficus
  stand(k, -258.8, -858.8, 300); k.box('sheet', -0.9, 0.02, -0.5, 1.8, 0.02, 1, '#3b6ea8'); for (let i = 0; i < 10; i++) k.box('paint', -0.8 + (i % 5) * 0.33, 0.045, i > 4 ? 0.05 : -0.42, 0.28, rr(0.03, 0.12), 0.38, pick(['#e6e2d6', '#d9d4c4', '#ece9df']), [0, rr(-0.06, 0.06), 0]);
  // steel grate over the drain on the west half of KS Rao Road (G1) and the drain with three slots before the hospital (D16), both May 2025; width and number of bars ESTIMATED
  { const A = [-320.4, -854.4], B = [-325, -856.4], L = len(A, B), N = Math.round(L / 0.11), h = (t) => g(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t); for (let i = 0; i <= N; i++) { const t = i / N, l = on(k, A, B, h(t) + 0.004); k.box('metal', t * l - 0.016, 0, -0.2, 0.032, 0.02, 0.4, pick(['#77726a', '#6b665f', '#837d73'])); } for (let i = 0; i < 8; i++) { const l = on(k, A, B, h((i + 0.5) / 8) + 0.005); for (const z of [-0.235, 0.195]) k.box('metal', i * l / 8, 0, z, l / 8, 0.024, 0.04, '#7d776d'); } }
  stand(k, -307.1, -894.9, 325); k.box('conc', -0.55, 0.002, -0.42, 1.1, 0.016, 0.84, '#8f897f'); for (const z of [-0.27, 0, 0.27]) k.box('dark', -0.42, 0.016, z - 0.05, 0.84, 0.014, 0.1, '#211e1b');
  litter(k);
}
/** What lies about at the junction: paper, cups, dry leaves and grit, thickest along the kerbs and under the ficus. Streets here always have some; what and where exactly is ESTIMATED. */
function litter(k) {
  setSeed(9637); const R = road('hampan-mid'), bit = (e, n, up = 0) => { const leaf = rnd() < 0.62; k.frame(e, g(e, n) + up + 0.014, n, rr(0, 6.28)); if (leaf) k.box('paint', 0, 0, 0, rr(0.05, 0.12), 0.005, rr(0.03, 0.06), pick(['#7d6238', '#93744a', '#5f4a2c', '#a08a55']), [rr(-0.12, 0.12), 0, rr(-0.12, 0.12)]); else k.box('paint', 0, 0, 0, rr(0.05, 0.16), 0.006, rr(0.04, 0.12), pick(['#cfcabd', '#b9b4a6', '#d8d3c6', '#8d99a6', '#a86a4a', '#c9b98f']), [rr(-0.1, 0.1), 0, rr(-0.1, 0.1)]); };
  const along = (P, m, w) => { for (let i = 1; i < P.length; i++) { const L = len(P[i - 1], P[i]), c = Math.round(L * m); for (let q = 0; q < c; q++) { const t = rnd(), d = rr(-w, w) * rnd(); bit(P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t + d, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t + d); } } }, out = (P, d) => { const c = [0, 1].map((j) => P.reduce((s, q) => s + q[j], 0) / P.length); return [...P, P[0]].map((q) => { const L = Math.hypot(q[0] - c[0], q[1] - c[1]); return [q[0] + (q[0] - c[0]) / L * d, q[1] + (q[1] - c[1]) / L * d]; }); };
  for (const P of [LEAF, TONGUE, SMALL, CORNER]) along(out(P, 0.45), 1.5, 0.25); along([[-322.8, -870], [-319.2, -872.4], [-318.9, -883], [-321, -889.6]], 1.6, 0.3); along([[-326.6, -842], [-325, -856], [-322.8, -867]], 2, 0.6); along([0, 12, 24, 36, 48, 60].map((s) => R.at(s, 0).slice(0, 2)), 1.1, 0.4);
  for (let i = 0; i < 110; i++) { const a = rr(0, 6.28), r = 2.5 + rnd() * rnd() * 8, e = -256.5 + Math.cos(a) * r, n = -861 + Math.sin(a) * r; if (e < -249.5 && !inside(LEAF, e, n)) bit(e, n); }
}
/** Corner of KS Rao Road: small island with the traffic police stand, grey cabinet. */
function corner(k, S, P) {
  setSeed(9644); soot(k, road('hampan-ksr'), 0.3, road('hampan-ksr').length - 0.2, 0.22);
  setSeed(9641); island(k, P, TURN, { h: 0.15, n: 0, soil: '#8c847b', mat: 'flag' }); island(k, P, CORNER, { h: 0.3, n: 9, mix: ['croton', 'bush'], size: 0.9, keep: (e, n) => Math.hypot(e + 299.4, n + 868.6) > 1.15 && Math.hypot(e + 299.9, n + 870.5) > 0.75 });
  // four-sided blue kiosk with boards and a pointed roof, sighted from B18, C3 and K7 (May 2025); wording not taken over
  stand(k, -299.4, -868.6, 215, 0.25); k.box('conc', -0.75, -0.3, -0.75, 1.5, 0.45, 1.5, '#8f8a80'); for (const x of [-0.62, 0.62]) for (const z of [-0.62, 0.62]) k.tube('metal', [[x, 0, z], [x, 3.05, z]], 0.045, '#2a66b8', 6);
  for (let s = 0; s < 4; s++) near(k, 0, 0, 0, s * Math.PI / 2, () => { k.box('paint', -0.64, 0.2, 0.6, 1.28, 0.95, 0.05, '#23569f'); S.add(k.m, -0.56, 0.3, 0.655, 1.12, 0.74, { word: 'TRAFFIC', word2: 'ಸಂಚಾರ ಪೊಲೀಸ್', art: 'word', bg: '#e8eaec', bg2: '#dfe6ee', fg: '#24539c', fg2: '#24539c' }); k.box('paint', -0.68, 1.75, 0.63, 1.36, 1.3, 0.05, '#2f78cf'); k.box('paint', -0.68, 1.75, 0.682, 1.36, 0.24, 0.01, '#e3bd2c'); k.box('paint', -0.4, 2.2, 0.682, 0.8, 0.55, 0.01, '#eef1f4'); });
  { const c = new THREE.ConeGeometry(1.08, 0.5, 4, 1, false); c.rotateY(Math.PI / 4); c.translate(0, 3.3, 0); k.add('sheet', c, '#1f4f98'); }
  stand(k, -299.4, -857.9, 215, 0.17); k.box('conc', -0.6, -0.2, -0.3, 1.2, 0.4, 0.6, '#9a9388'); k.box('metal', -0.5, 0.2, -0.22, 1, 1.35, 0.45, '#9ea4a6'); k.box('metal', -0.01, 0.25, 0.232, 0.02, 1.25, 0.01, '#6e7476'); for (const s of [-0.4, 0.12]) for (let i = 0; i < 4; i++) k.box('dark', s, 1.2 + i * 0.06, 0.232, 0.28, 0.02, 0.01, '#5b6062');
}
/** Before Wenlock Hospital: small island with the camera post and the road sign, letters on the wall, paintings, lattice mast. */
const FOLK = [[0, 5.3, { p: '#3a2c5a', q: '#a5432c', f: ['king', 'king'] }], [5.3, 2.7, { p: '#4b2f7a', q: '#d98a3c', f: ['king', 'tiger'] }], [8, 4.8, { p: '#d9663a', q: '#4a1f2b', f: ['king', 'king'] }], [12.8, 3.8, { p: '#1f2a5c', f: ['king', 'king'], t: 'NAMMA KUDLA' }], [16.6, 5, { p: '#a8323a', q: '#c9b98f', f: ['king', 'dance', 'king'] }], [21.6, 4.4, { p: '#5a4fb0', q: ['#e08a3c', '#7fb4d8'], f: ['dance', 'tiger'] }]];
function wenlock(k, S, P) {
  setSeed(9651); island(k, P, SMALL, { h: 0.36, n: 22, mix: ['tuft', 'dry', 'dry', 'bush'], soil: '#6f7a45', keep: (e, n) => Math.hypot(e + 298, n + 892.9) > 0.9 }); for (const [e, n, h] of [[-294.6, -892.6, 1.9], [-294.2, -892.9, 2.1], [-293.9, -892.4, 1.7], [-293.2, -893.8, 1.5]]) P.tuft(e, n, h); /* clump of tall thin stalks like papyrus, 2 m (D16, heading 130, May 2025, picture Kg1Yibc2OdkxjxSnzc4ITQ); its kind is NOT SETTLED */
  // grey post with cameras, a cabinet at its foot and the white case on top
  stand(k, -298, -892.9, 320, 0.3); k.tube('metal', [[0, -0.3, 0], [0, 6.6, 0]], 0.15, '#a9aeb0', 4, 0.13); k.box('metal', -0.34, 0, -0.3, 0.68, 1.15, 0.6, '#b9bdbd'); for (let i = 0; i < 7; i++) k.box('dark', -0.26, 0.2 + i * 0.11, 0.302, 0.52, 0.03, 0.01, '#3f6f58'); k.box('metal', -0.2, 1.3, 0.12, 0.4, 0.5, 0.22, '#c6cacb'); k.box('metal', 0.12, 3.1, -0.16, 0.22, 0.8, 0.32, '#90969a'); k.box('acp', -0.38, 6.6, -0.38, 0.76, 1.9, 0.76, '#dfe2e1'); k.box('metal', -0.3, 6.75, 0.385, 0.6, 1.6, 0.012, '#b7bcbd'); k.box('acp', -0.3, 8.5, -0.3, 0.6, 0.14, 0.6, '#c9cdcc');
  for (const [i, a] of [0.3, 1.6, 2.7, 3.9, 5.2].entries()) near(k, 0, 5.4 + (i % 2) * 0.25, 0, a, () => { k.tube('metal', [[0, 0, 0.1], [0, 0, 0.55]], 0.025, '#d5d8d8', 5); if (i === 4) { cyl(k, 'paint', 0, -0.32, 0.55, 0.13, 0.26, '#eceeed', 14); ball(k, 'glass', 0, -0.34, 0.55, 0.11, '#1e2022'); } else k.box('paint', -0.07, -0.14, 0.4, 0.14, 0.15, 0.42, '#e6e8e8', [0.18, 0, 0]); });
  stand(k, -295.6, -892.6, 325, 0.3); for (const x of [-0.75, 0.75]) k.tube('metal', [[x, -0.3, 0], [x, 2, 0]], 0.035, '#8f9598', 7); k.box('acp', -1.05, 1, 0.02, 2, 0.98, 0.04, '#e3e5e5'); { const s = new THREE.Shape([[-1.02, 1.03], [0.95, 1.03], [1.32, 1.5], [0.95, 1.95], [-1.02, 1.95]].map(([x, y]) => new THREE.Vector2(x, y))), q = new THREE.ShapeGeometry(s); q.translate(0, 0, 0.075); k.add('paint', q, '#1f55b5'); } k.box('paint', -1.02, 1.8, 0.078, 1.95, 0.15, 0.01, '#d9812c'); S.add(k.m, -0.98, 1.06, 0.092, 1.9, 0.72, { word: 'ಯು.ಪಿ. ಮಲ್ಯ ರಸ್ತೆ', word2: 'U.P. MALLYA ROAD', art: 'word', bg: '#1f55b5', bg2: '#1f55b5', fg: '#fff', fg2: '#fff' });
  { const [e, n, f, , o] = POLES[3]; gantry(k, S, e, n, f, o); }
  // the painted wall: panels on its face towards the road, then round the corner
  const face = (a, b, f) => { const L = on(k, a, b, 0); k.m.elements[13] = 0; f(L); }, top = (x) => { const v = new THREE.Vector3(x, 0, 0.4).applyMatrix4(k.m); return terrainHeight(v.x, -v.z); };
  face([-277.6, -905.6], [-303.6, -905], () => { for (const [x, w, o] of FOLK) S.add(k.m, x, Math.max(top(x), top(x + w)) + 0.06, 0.15, w - 0.03, 2.28, { art: 'folk', unlit: true, ...o }); const y = top(10) + 2.45; // black board and coloured letters standing on the wall
    k.box('paint', 5.2, y, -0.2, 9.4, 0.6, 0.16, '#141416'); S.add(k.m, 5.3, y + 0.05, -0.03, 9.2, 0.5, { word: 'ಕುಡ್ಲ ಕ್ಲೀನ್ · SWACHH MANGALURU', art: 'word', bg: '#141416', fg: '#e9e4d6', unlit: true }); for (const [i, [t, c]] of [['i', '#e08a2e'], ['♥', '#d8302b'], ['K', '#2f7fc4'], ['U', '#e0a52e'], ['D', '#c23b8a'], ['L', '#3f9a4d'], ['A', '#d8302b']].entries()) for (let d = 0; d < 4; d++) S.add(k.m, 5.5 + i * 1.3, y + 0.62, -0.2 + d * 0.05, 1.15, 1.3, { word: t, art: 'word', clear: true, fg: d === 3 ? c : '#8f8a80', unlit: true }); for (let x = 5.6; x < 14.6; x += 1.1) k.tube('metal', [[x, y, -0.16], [x, y + 1.6, -0.24]], 0.02, '#55585a', 5); });
  face([-303.6, -905], [-308.2, -908.3], (L) => S.add(k.m, 0.02, Math.max(top(0), top(L)) + 0.06, 0.15, L - 0.05, 2.28, { art: 'gateway', unlit: true })); const F = [[-308.2, -908.3], [-312, -912.6], [-325.2, -926.6]]; face(F[0], F[1], (L) => { S.add(k.m, 0.02, Math.max(top(0), top(L)) + 0.06, 0.15, L - 0.04, 2.28, { art: 'kudla', unlit: true }); }); face(F[1], F[2], () => { S.add(k.m, 0.02, Math.max(top(0), top(4.2)) + 0.06, 0.15, 4.2, 2.28, { art: 'tricolour', unlit: true }); S.add(k.m, 4.3, Math.max(top(4.3), top(7)) + 0.06, 0.15, 2.6, 2.28, { art: 'year75', unlit: true }); });
  stand(k, -281, -911); mast(k, 0, -0.3, 0, 25, 1.7, '#a9685a'); for (const y of [17, 21]) for (const a of [0, 2.1, 4.2]) near(k, 0, 0, 0, a, () => k.box('acp', -0.13, y, 0.5, 0.26, 1.7, 0.14, '#dfe1df')); for (const i of [11, 12]) adverts(k, S, DATA.rails[i].pts, 3.4);
}
/** South-west of the junction: divider with palms behind a low lattice, twin lamp, stall and rubble by the house that is being torn down. */
function southwest(k, S, P) {
  setSeed(9661); island(k, P, PALMS, { h: 0.26, n: 5, mix: ['tuft'] }); island(k, P, WALK, { h: 0.15, n: 0, soil: '#8c847b', mat: 'flag' }); brushpalm(P, -315.6, -897.4, 3.5); ornate(k, -338.5, -922.7, 222, 9); const R = road('hampan-mallya'); soot(k, R, 0.3, R.length - 0.2, 0.66); for (let s = 3; s < R.length - 1; s += 8) { const [e, n] = R.at(s, 0); if (Math.hypot(e + 338.5, n + 922.7) > 2) { brushpalm(P, e, n, 3.5); if (s % 3) P.tuft(e + rr(-0.6, 0.6), n + rr(-0.6, 0.6), rr(0.4, 0.7)); } } /* the same palms as further down, not areca (s15: palm row on the divider) */
  for (let s = 1; s < R.length - 2.2; s += 2) { const a = R.at(s, 0), b = R.at(s + 2, 0), L = on(k, a, b, Math.max(g(...a), g(...b)) + 0.38); for (const y of [0.05, 0.9]) k.box('metal', 0, y, -0.02, L, 0.04, 0.04, '#26282a'); k.box('metal', 0, 0, -0.025, 0.05, 1, 0.05, '#26282a'); for (let i = 0; i < 5; i++) { k.tube('metal', [[i * 0.4, 0.07, 0], [i * 0.4 + 0.4, 0.92, 0]], 0.012, '#2b2d30', 4); k.tube('metal', [[i * 0.4 + 0.4, 0.07, 0], [i * 0.4, 0.92, 0]], 0.012, '#2b2d30', 4); } }
  footway(k, 'hampan-mallya', -1); footway(k, 'hampan-mallya', 1);
}
function tornhouse(k, S, P) {
  setSeed(9671); void P; void S; // the rubble, the net and the stalls north of it: ksr.plot.js
  // low green net on poles along the plot, a blue sheet over a stall
  { for (const N of [[[-323.6, -871.2], [-326.2, -866.2]]]) for (let i = 1; i < N.length; i++) { const L = len(N[i - 1], N[i]), n = Math.ceil(L / 2.2); for (let q = 0; q < n; q++) { const A = [0, 1].map((c) => N[i - 1][c] + (N[i][c] - N[i - 1][c]) * q / n), B = [0, 1].map((c) => N[i - 1][c] + (N[i][c] - N[i - 1][c]) * (q + 1) / n), l = on(k, A, B, g(...A)); k.tube('wood', [[0, -0.3, 0], [0, 2.1, 0]], 0.04, '#8a6d4a', 5); k.box('sheet', 0, 0.05, -0.02, l + 0.05, 1.85 + rr(-0.15, 0.1), 0.03, pick(['#1f9a78', '#1b8a6c', '#25a584']), [rr(-0.03, 0.03), 0, 0]); } } }
}
/** Sunshade over a stall: pole, eight-sided cloth, crates and heaps of goods under it. */
export function shade(k, e, n, c, r = 1.25) { stand(k, e, n, rr(0, 360)); k.tube('metal', [[0, -0.1, 0], [0, 2.35, 0]], 0.022, '#8f9598', 5); { const q = new THREE.ConeGeometry(r, 0.5, 8, 1, true); q.translate(0, 2.2, 0); k.add('sheet', q, c); } for (let i = 0; i < 7; i++) { const x = rr(-1, 0.6), z = rr(-0.9, 0.5); k.box(pick(['wood', 'paint', 'sheet']), x, 0, z, rr(0.35, 0.6), rr(0.2, 0.6), rr(0.3, 0.5), pick(['#8b6f52', '#3f8f4d', '#d9d4c6', '#a5352c', '#2f6b98', '#c9a63a'])); } }
/** Mouth of Market Road (C6, headings 260 and 325): sunshades before the clothes shops, blue and grey sheets stretched over the footpath. */
function market(k) { setSeed(9681); for (const [e, n, c] of [[-347.6, -907.3, '#d9b13a'], [-343.6, -905.9, '#e3dfd3'], [-341, -905.4, '#ded9cb'], [-338.6, -904.4, '#e6d3cf'], [-352.6, -908, '#c9c4b6'], [-357.4, -908.6, '#b8483c']]) shade(k, e, n, c); for (const [a, b, c] of [[[-350, -907.4], [-346.4, -906.2], '#c9772f'], [[-362, -909.3], [-355, -908.6], '#6b7f8c'], [[-371, -910], [-363.4, -909.4], '#4f6f8f']]) { const L = on(k, a, b, g(...a)); k.box('sheet', 0, 2.5, -0.2, L, 0.03, 2.2, c, [0.2, 0, 0.02]); for (const x of [0.1, L - 0.1]) k.tube('wood', [[x, 0, 1.9], [x, 2.3, 1.9]], 0.03, '#8a6d4a', 5); } }
/** The plot of the old house by Balmatta Road stands behind a high fence of grey sheets (B6, heading 280). */
function sheets(k, S) { setSeed(9691); const F = [[-222.5, -784], [-214.6, -774.2], [-207.6, -764.6]]; for (let i = 1; i < F.length; i++) { const L = len(F[i - 1], F[i]), n = Math.round(L / 1.1); for (let q = 0; q < n; q++) { const A = [0, 1].map((c) => F[i - 1][c] + (F[i][c] - F[i - 1][c]) * q / n), B = [0, 1].map((c) => F[i - 1][c] + (F[i][c] - F[i - 1][c]) * (q + 1) / n), l = on(k, A, B, g(...A)), h = 3.3 + rr(-0.06, 0.08), c = pick(['#8b8e8e', '#949797', '#838686', '#9a9c9b']); k.box('metal', 0, -0.1, -0.03, l + 0.02, h, 0.03, c); for (let x = 0.08; x < l; x += 0.18) k.box('metal', x, -0.1, 0, 0.06, h, 0.025, c); if (rnd() < 0.3) k.box('paint', rr(0.1, 0.5), rr(1.3, 1.9), 0.027, 0.3, 0.42, 0.006, pick(['#2f79b5', '#e6e4dc', '#c9d6e0'])); } } void S; }
/** Upright boards on the divider of KS Rao Road (K1, G1): blue-black, rounded at the top. */
/** Tall narrow mast tree by the gate of the medical college (A5, heading 200). */
function college(k, S, P) { footway(k, 'hampan-hill', -1, 0, 50);
  { const W = DATA.walls.find((w) => w.pts[0][0] === -117.6).pts; for (let i = 1; i < W.length; i++) { const [a, b] = [W[i - 1], W[i]], L = len(a, b), n = Math.max(1, Math.round(L / 5)); for (let q = 0; q < n; q++) { const e = a[0] + (b[0] - a[0]) * q / n, m = a[1] + (b[1] - a[1]) * q / n; stand(k, e, m, 262); k.box('conc', -0.24, -0.4, -0.24, 0.48, 2.75, 0.48, '#a9aaa6'); k.box('conc', -0.3, 2.35, -0.3, 0.6, 0.1, 0.6, '#8f918f'); k.tube('metal', [[0, 2.45, 0], [0, 2.62, 0]], 0.03, '#2b2d30', 6); ball(k, 'glass', 0, 2.76, 0, 0.15, '#e9e7dc'); } } } // grey piers with small round lamps in the white wall (A3, heading 75)
  P.plant('mast', -112.2, -666.2, 12.5); void S; }
/** Which house carries which group. */
export const GROUPS = { hpcanara: bankside, hpkala: balmatta, hptaj: junction, hpdhanya: corner, hpwenlock: wenlock, hpbombay: southwest, hptorn: tornhouse, hpround: sheets, hpkaja: market, hpkmc: college };
void at;
