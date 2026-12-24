// Administrative Block and the main blocks beside it. Where each measurement comes from: aloysius.xavier.main.data.js. Walls are drawn in their own frame: x from left to right as seen from outside, y above the yard, z outwards.
import * as THREE from 'three';
import { plate, arch, steps } from '../route/shape.js';
import { ART } from '../route/art.js';
import { text } from '../buildings.js';
import { YARDLEVEL as Y, H, PARTS as Q, STAIR, PORCH } from './aloysius.xavier.main.data.js';
import { plan, side, face, tint } from './aloysius.xavier.tools.js';

const WALL = '#a6b6c6', SHADE = '#8fa0b1', GOLD = '#dcc977', WHITE = '#e9e6e2', ROSE = '#a3938c', DARK = '#22282b', CEIL = '#a59c94', KN = '"Noto Sans Kannada", "Kannada Sangam MN"';
const ring = (x, a, b, r, w) => { x.lineWidth = w; x.beginPath(); x.ellipse(a, b, r, r, 0, 0, 7); x.stroke(); };
const hole = (x, u, v, a, b) => { x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.ellipse(u, v, a, b, 0, 0, 7); x.fill(); x.globalCompositeOperation = 'source-over'; };
Object.assign(ART, { // pierced white panels: only the white is drawn, the rest stays open
  xvfret(x, W, h) { x.fillStyle = WHITE; x.fillRect(0, 0, W, h); const n = Math.max(1, Math.round(W / h / 0.62)), w = (W - h * 0.16) / n; for (let i = 0; i < n; i++) { const c = h * 0.08 + w * (i + 0.5); for (const v of [0.2, 0.8]) { for (const q of [-0.3, 0, 0.3]) hole(x, c + w * q, h * v, w * 0.1, h * 0.055); } hole(x, c - w * 0.2, h * 0.41, w * 0.15, h * 0.075); hole(x, c + w * 0.2, h * 0.41, w * 0.15, h * 0.075); hole(x, c - w * 0.2, h * 0.6, w * 0.15, h * 0.075); hole(x, c + w * 0.2, h * 0.6, w * 0.15, h * 0.075); hole(x, c + w * 0.5, h * 0.5, w * 0.07, h * 0.15); hole(x, c, h * 0.505, w * 0.04, h * 0.03); } },
  xvrail(x, W, h) { x.fillStyle = WHITE; x.fillRect(0, 0, W, h * 0.16); x.fillRect(0, h * 0.84, W, h * 0.16); x.fillRect(0, h * 0.44, W, h * 0.1); const n = Math.round(W / h * 3.6); for (let i = 0; i <= n; i++) { const u = W * i / n; x.fillRect(u - h * 0.085, 0, h * 0.17, h); } },
  xvquatre(x, W, h) { x.strokeStyle = x.fillStyle = WHITE; x.fillRect(0, 0, W, h * 0.09); x.fillRect(0, h * 0.91, W, h * 0.09); x.fillRect(0, h * 0.17, W, h * 0.05); x.fillRect(0, h * 0.78, W, h * 0.05); const n = Math.round(W / h * 6); for (let i = 0; i <= n; i++) { x.fillRect(W * i / n - h * 0.02, 0, h * 0.04, h * 0.2); x.fillRect(W * i / n - h * 0.02, h * 0.8, h * 0.04, h * 0.2); } const m = Math.round(W / h * 1.6); for (let i = 0; i < m; i++) { const c = W * (i + 0.5) / m, r = h * 0.27; ring(x, c, h / 2, r, h * 0.05); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) ring(x, c + a * r * 0.5, h / 2 + b * r * 0.5, r * 0.45, h * 0.035); } },
  xvlattice(x, W, h) { x.fillStyle = WHITE; x.fillRect(0, 0, W, h); for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) { const u = (i + 0.7) / 9.4, v = (j + 0.7) / 9.4, d = Math.hypot(u - 0.5, (v - 0.35) * h / W); if (Math.abs(d - 0.23) < 0.035) continue; hole(x, W * u, h * v, W * ((i + j) % 2 ? 0.036 : 0.024), h * ((i + j) % 2 ? 0.022 : 0.036)); } x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.ellipse(W / 2, h * 1.02, W * 0.44, h * 0.3, 0, 0, 7); x.fill(); x.globalCompositeOperation = 'source-over'; },
  xvfan(x, W, h) { x.fillStyle = '#a7b3ae'; x.beginPath(); x.ellipse(W / 2, h, W / 2, h, 0, Math.PI, 0); x.fill(); x.strokeStyle = '#d5dad4'; for (let r = 0.25; r < 1; r += 0.2) { x.lineWidth = h * 0.05; x.setLineDash([h * 0.11, h * 0.07]); x.beginPath(); x.ellipse(W / 2, h, W / 2 * r, h * r, 0, Math.PI, 0); x.stroke(); } x.setLineDash([]); x.lineWidth = h * 0.09; x.beginPath(); x.ellipse(W / 2, h, W / 2 * 0.96, h * 0.95, 0, Math.PI, 0); x.stroke(); },
  xvadmin(x, W, h) { x.fillStyle = '#2350a8'; x.fillRect(0, 0, W, h); x.strokeStyle = '#dfe6f2'; x.lineWidth = h * 0.02; x.strokeRect(h * 0.03, h * 0.03, W - h * 0.06, h * 0.94); x.fillStyle = '#e9eef6'; x.beginPath(); x.moveTo(W * 0.03, h * 0.2); x.lineTo(W * 0.14, h * 0.2); x.lineTo(W * 0.14, h * 0.55); x.quadraticCurveTo(W * 0.14, h * 0.75, W * 0.085, h * 0.82); x.quadraticCurveTo(W * 0.03, h * 0.75, W * 0.03, h * 0.55); x.fill(); x.fillStyle = '#5b7cc0'; x.fillRect(W * 0.045, h * 0.4, W * 0.08, h * 0.1); text(x, 'ST ALOYSIUS COLLEGE', W * 0.57, h * 0.24, h * 0.25, '#f2f5fa', 'Poppins', 700); text(x, '(AUTONOMOUS), MANGALURU', W * 0.57, h * 0.52, h * 0.15, '#f2f5fa', 'Poppins', 600); text(x, 'ADMINISTRATIVE BLOCK (A-BLOCK)', W * 0.57, h * 0.79, h * 0.16, '#f2f5fa', 'Poppins', 700); },
  xvposter(x, W, h) { x.fillStyle = '#23479a'; x.fillRect(0, 0, W, h); x.fillStyle = '#b8352f'; x.fillRect(0, h * 0.16, W, h * 0.12); x.fillStyle = '#dfe3ea'; for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { x.beginPath(); x.ellipse(W * (0.14 + i * 0.24), h * (0.44 + j * 0.25), W * 0.075, h * 0.09, 0, 0, 7); x.fill(); } x.fillRect(W * 0.1, h * 0.05, W * 0.8, h * 0.05); x.fillRect(W * 0.1, h * 0.88, W * 0.8, h * 0.04); },
  xvadminkn(x, W, h) { x.fillStyle = '#2f66b8'; x.fillRect(0, 0, W, h); text(x, 'ಸಂತ ಅಲೋಶಿಯಸ್ ಕಾಲೇಜು (ಸ್ವಾಯತ್ತ)', W * 0.53, h * 0.34, h * 0.4, '#f2f5fa', KN, 700); text(x, 'ಮಂಗಳೂರು - 575 003', W * 0.53, h * 0.78, h * 0.24, '#f2f5fa', KN, 600); },
});

/** String course: a round step under a flat one, broken forward over the pilasters. */
function course(k, x0, x1, y, h = 0.34, piers = [], c = GOLD) { k.box('plaster', x0, y, 0, x1 - x0, h * 0.55, 0.2, c); k.box('plaster', x0, y + h * 0.55, 0, x1 - x0, h * 0.45, 0.28, c); for (const [a, b] of piers) { k.box('plaster', a - 0.1, y - 0.04, 0, b - a + 0.2, h * 0.6, 0.32, c); k.box('plaster', a - 0.16, y + h * 0.56, 0, b - a + 0.32, h * 0.5, 0.4, c); } }
/** Pilaster with two grooves. */
function pilaster(k, a, b, y0, y1, d = 0.14) { const w = b - a, g = 0.07; k.box('plaster', a, y0, 0, w, y1 - y0, d - 0.04, SHADE); for (const [p, q] of [[0, 0.2], [0.2 + g / w, 0.8 - g / w], [0.8, 1]]) k.box('plaster', a + w * p, y0, 0, w * (q - p), y1 - y0, d, WALL); }
const imposts = (k, x, w, y, m = 0.42) => { for (const q of [x - m, x + w]) k.box('plaster', q, y, -0.02, m, 0.17, 0.12, GOLD); };
const key = (k, x, y) => { plate(k, 'plaster', [[x - 0.1, y], [x + 0.1, y], [x + 0.17, y + 0.5], [x - 0.17, y + 0.5]], 0, 0.07, GOLD); };
const wall = (k, x0, x1, y0, y1, holes, c = WALL, t = 0.4) => plate(k, 'plaster', [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], -t, 0, c, holes);
/** Corridor behind an open arcade: rose-coloured back wall with dark doors and vents, floors and ceilings. */
function corridor(k, x0, x1, levels, depth, doors) {
  k.box('plaster', x0, 0, -depth - 0.1, x1 - x0, levels[levels.length - 1], 0.1, ROSE); for (const y of levels) k.box('conc', x0, y - 0.22, -depth, x1 - x0, 0.2, depth - 0.41, CEIL);
  for (const y of levels.slice(0, -1)) for (const x of doors) { k.box('panel', x - 0.6, y, -depth, 1.2, 2.3, 0.05, '#4a3c33'); k.box('dark', x - 0.75, y + 2.7, -depth, 1.5, 0.55, 0.04, '#5a5148'); }
}
/** Flat ring over an arch opening with straight jambs: x, y, w, h of the opening, width of the ring. */
function rim(k, mat, x, y, w, h, z, b, c, jambs = true) { const r = w / 2, s = new THREE.RingGeometry(r - b * 0.3, r + b * 0.7, 12, 1, 0, Math.PI); s.translate(x + r, y + h - r, z); k.add(mat, s, c); if (jambs) for (const q of [x - b * 0.7, x + w - b * 0.3]) k.box(mat, q, y, 0, b, h - r, z, c); }
/** Tall window under a round arch: fretted fan, white casement, curtains. */
function casement(k, S, x, y, w, h, { door = false, back = '#4c5560' } = {}) {
  const r = w / 2, z = -0.16; k.box('dark', x, y, z - 0.05, w, h - r, 0.02, door ? '#5a2f24' : back); if (!door) for (const q of [0, 0.62]) k.box('plaster', x + w * q, y, z - 0.03, w * 0.38, (h - r) * 0.62, 0.02, '#9fa6b4'); S.add(k.m, x, y + h - r, z, w, r, { art: 'xvfan', clear: true, unlit: true });
  for (const q of [0, 0.5, 1]) k.box('paint', x + (w - 0.07) * q, y, z, 0.07, h - r, 0.07, WHITE); for (const v of [0, (h - r) * (door ? 0.98 : 0.64), h - r - 0.07]) k.box('paint', x, y + v, z, w, 0.07, 0.07, WHITE);
  rim(k, 'paint', x, y, w, h, 0.02, 0.09, WHITE); if (!door) k.box('plaster', x - 0.08, y - 0.1, 0, w + 0.16, 0.1, 0.12, WALL);
}
/** Stepped gable with five bays between six pilasters. open: arcades with corridors behind, otherwise windows. */
function* gable(k, S, W, { arcade = [true, true], ground = 'arch', back = true, low = 0, niche = false, screen = false } = {}) {
  const n = 5, pw = 0.95, p = (W - pw) / n, piers = []; for (let i = 0; i <= n; i++) piers.push([p * i, p * i + pw]); const c = (i) => p * (i + 0.5) + pw / 2, w = 1.68, holes = [];
  const G = [H.floor, 3.75], A = [[H.string1 + 0.3, 3.7], [H.string2 + 0.35, 3.4]];
  for (let i = 0; i < n; i++) { if (!low && ground === 'arch') holes.push(arch(c(i) - w / 2, G[0], w, G[1])); for (const [j, [y, h]] of A.entries()) if (!(j === 0 && low)) holes.push(arch(c(i) - w / 2, y, w, h)); }
  // front with its steps
  const T = H.step, top = [[0, low], [W, low], [W, T[0]], [piers[4][1], T[0]], [piers[4][1], T[1]], [piers[3][1], T[1]], [piers[3][1], T[2]], [piers[2][0], T[2]], [piers[2][0], T[1]], [piers[1][0], T[1]], [piers[1][0], T[0]], [0, T[0]]];
  plate(k, 'plaster', top, -0.45, 0, WALL, holes); yield null;
  const peak = (i) => (i === 0 || i === 5 ? T[0] : i === 1 || i === 4 ? T[1] : T[2]); piers.forEach(([a, b], i) => { pilaster(k, a, b, low, peak(i)); k.box('plaster', a - 0.12, peak(i), -0.5, b - a + 0.24, 0.2, 0.75, GOLD); k.box('plaster', a - 0.2, peak(i) + 0.2, -0.55, b - a + 0.4, 0.12, 0.88, GOLD); });
  for (const [a, b, y] of [[piers[0][1], piers[1][0], T[0]], [piers[1][1], piers[2][0], T[1]], [piers[2][1], piers[3][0], T[2]], [piers[3][1], piers[4][0], T[1]], [piers[4][1], piers[5][0], T[0]]]) k.box('plaster', a, y - 0.08, -0.5, b - a, 0.24, 0.66, GOLD);
  for (const y of low ? [H.string2, H.cornice] : [H.string1, H.string2, H.cornice]) course(k, 0, W, y, 0.36, piers); yield null;
  for (let i = 0; i < n; i++) {
    const x = c(i) - w / 2; for (const [j, [y, h]] of A.entries()) { if (j === 0 && low) continue; imposts(k, x, w, y + h - 0.95); if (arcade[j]) S.add(k.m, x, y, -0.12, w, 0.86, { art: 'xvfret', clear: true, unlit: true }); else if (!(screen && (i === 0 || i === 4))) casement(k, S, x, y + 0.5, w, h - 0.5); if (!arcade[j] && !(screen && (i === 0 || i === 4))) k.box('plaster', x, y, -0.4, w, 0.5, 0.4, WALL); }
    if (!low) { if (ground === 'arch') imposts(k, x, w, G[0] + G[1] - 0.95); key(k, c(i), G[0] + G[1] + 0.06); }
  }
  if (niche) { const x = W / 2; plate(k, 'plaster', arch(x - 0.42, H.cornice + 1.1, 0.84, 1.75), 0.005, 0.02, '#5d6d70'); rim(k, 'plaster', x - 0.42, H.cornice + 1.1, 0.84, 1.75, 0.05, 0.12, GOLD); k.box('plaster', x - 0.5, H.cornice + 0.95, 0, 1, 0.14, 0.3, GOLD); const b = new THREE.CylinderGeometry(0.1, 0.2, 1.05, 9); b.translate(x, H.cornice + 1.62, 0.14); k.add('plaster', b, WHITE); const q = new THREE.SphereGeometry(0.11, 9, 7); q.translate(x, H.cornice + 2.24, 0.14); k.add('plaster', q, WHITE); }
  if (back) corridor(k, 0.2, W - 0.2, low ? [H.string2 + 0.3, H.cornice - 0.1] : [H.floor, H.string1 + 0.3, H.string2 + 0.35, H.cornice - 0.1], 2.9, [c(1), c(3)]); yield null; return piers;
}
/** Part between two gables: arches below, an arcade above them, open bays between square piers under the eaves. */
function* link(k, S, L, n, { doors = true } = {}) {
  const p = L / n, w = Math.min(1.6, p - 1.15), holes = [], pier = 0.62, y1 = H.string1 + 0.3, y2 = H.string2 + 0.3, piers = []; for (let i = 0; i <= n; i++) piers.push([Math.max(0, p * i - pier / 2), Math.min(L, p * i + pier / 2)]);
  for (let i = 0; i < n; i++) { const c = p * (i + 0.5); holes.push(arch(c - w / 2, H.floor, w, 3.55), arch(c - w / 2, y1, w, 3.5), [[p * i + pier / 2 + 0.02, y2], [p * i + pier / 2 + 0.02, H.eave - 0.1], [p * (i + 1) - pier / 2 - 0.02, H.eave - 0.1], [p * (i + 1) - pier / 2 - 0.02, y2]]); }
  wall(k, 0, L, 0, H.eave, holes); yield null; for (const [a, b] of piers) if (b - a > 0.3) { pilaster(k, a, b, 0, H.eave - 0.3, 0.16); k.box('plaster', a - 0.08, H.eave - 0.35, -0.3, b - a + 0.16, 0.3, 0.6, GOLD); }
  for (const y of [H.string1, H.string2]) course(k, 0, L, y, 0.3, piers); for (let i = 0; i < n; i++) { const c = p * (i + 0.5), a = p * i + pier / 2; imposts(k, c - w / 2, w, y1 + 2.55, 0.3); key(k, c, H.floor + 3.62); S.add(k.m, c - w / 2, y1, -0.12, w, 0.84, { art: 'xvfret', clear: true, unlit: true }); S.add(k.m, a, y2, -0.05, p - pier, 0.82, { art: 'xvrail', clear: true, unlit: true }); }
  k.box('plaster', -0.1, H.eave, -0.4, L + 0.2, 0.2, 1.1, '#d9d3bd'); k.box('plaster', -0.1, H.eave + 0.2, -0.4, L + 0.2, H.top - H.eave - 0.2, 1.35, '#e6e1cc'); corridor(k, 0, L, [H.floor, y1, y2, H.eave], 2.7, doors ? Array.from({ length: Math.ceil(n / 2) }, (_, i) => p * (2 * i + 0.5)) : []); yield null;
}
/** Plain sides seen from the chapel, the road behind and the court: strings, arched windows with hoods. */
function* flank(k, S, L, { y0 = 0, top = H.eave, hood = false, pitch = 3.35, blind = false, rows = 3, down = 0 } = {}) {
  const n = Math.max(1, Math.round(L / pitch)), p = L / n, w = 1.35, R = [[H.floor + 0.9, 2.9], [H.string1 + 1.15, 2.95], [H.string2 + 0.55, 1.35]].slice(0, rows), holes = []; if (!blind) for (let i = 0; i < n; i++) R.forEach(([y, h], j) => holes.push(j < 2 ? arch(p * (i + 0.5) - w / 2, y, w, h) : [[p * (i + 0.5) - w / 2, y], [p * (i + 0.5) - w / 2, y + h], [p * (i + 0.5) + w / 2, y + h], [p * (i + 0.5) + w / 2, y]]));
  wall(k, 0, L, y0 - down, top, holes); yield null; for (const y of [H.string1, H.string2]) if (y < top - 0.5) course(k, 0, L, y, 0.28);
  for (let i = 0; i < n; i++) R.forEach(([y, h], j) => { const x = p * (i + 0.5) - w / 2; if (blind) { plate(k, 'plaster', arch(x, y, w, h), 0, 0.015, SHADE); rim(k, 'plaster', x, y, w, h, 0.03, 0.1, WALL); return; } if (j < 2) { casement(k, S, x, y, w, h, { back: '#38506e' }); key(k, x + w / 2, y + h + 0.04); } else { k.box('dark', x, y, -0.2, w, h, 0.03, '#38506e'); for (const q of [0, 0.33, 0.66, 1]) k.box('paint', x + (w - 0.05) * q, y, -0.16, 0.05, h, 0.05, '#4f73a8'); }
    if (hood) { k.box('conc', x - 0.35, y + h + (j < 2 ? 0.6 : 0.12), 0.32, w + 0.7, 0.07, 0.85, '#9aa19d', [0.42, 0, 0]); } }); for (let i = 1; i < n; i++) k.box('plaster', p * i - 0.2, y0, 0, 0.4, top - y0 - 0.2, 0.1, WALL); yield null;
}
/** Back of the main block as the Centenary Ground sees it: thin piers, ledges, small windows in rows 4.6 m apart, more storeys where the ground falls away. [field] 93 */
function* back(k, L, top, low) {
  const n = Math.round(L / 4.4), p = L / n, rows = []; for (let y = top - 2.9; y > low + 1; y -= 4.6) rows.push(y); k.box('plaster', 0, low - 1, -0.4, L, top - low + 1, 0.4, WALL); for (let i = 0; i <= n; i++) k.box('plaster', Math.max(0, Math.min(L - 0.4, p * i - 0.2)), low - 1, 0, 0.4, top - low + 0.8, 0.14, SHADE);
  for (const [j, y] of rows.entries()) { k.box('plaster', 0, y - 2.35, 0, L, 0.16, 0.4, '#8c96a0'); for (let i = 0; i < n; i++) for (const u of [0.3, 0.7]) { const x = p * (i + u) - 0.55; k.box('dark', x, y - 0.5, 0.005, 1.1, 1.25, 0.02, '#39424d'); for (const q of [0, 0.5, 1]) k.box('paint', x + 1.05 * q, y - 0.5, 0.02, 0.05, 1.25, 0.03, '#7f8d9b'); if (j === 1) k.box('dark', x, y - 1.55, 0.005, 1.1, 0.45, 0.02, '#6d7a86'); } yield null; }
}
/** Tiled roof over a rectangle s0..s1, t0..t1; along: 's' or 't' for its ridge; hips at the ends where wanted. */
function roof(k, [s0, s1], [t0, t1], along, eave, ridge, hip = [0, 0]) {
  plan(k, Y); const A = tint('#99523c'), B = tint('#8b4834'), P = along === 's' ? (u, v, y) => [s0 + (s1 - s0) * u, y, -(t0 + (t1 - t0) * v)] : (u, v, y) => [s0 + (s1 - s0) * v, y, -(t0 + (t1 - t0) * u)], [a, b] = hip, R0 = P(a, 0.5, ridge), R1 = P(1 - b, 0.5, ridge);
  face(k, 'tile', [P(0, 0, eave), P(1, 0, eave), R1, R0], A); face(k, 'tile', [P(0, 1, eave), P(1, 1, eave), R1, R0], B); if (a) face(k, 'tile', [P(0, 0, eave), P(0, 1, eave), R0], A); if (b) face(k, 'tile', [P(1, 0, eave), P(1, 1, eave), R1], B); k.tube('plaster', [R0, R1].map(([x, y, z]) => [x, y + 0.05, z]), 0.14, '#8a4636', 5);
}
/** Behind a stepped gable: flat roof over the corridor on two short side walls, then the main roof goes on. */
function behind(k, q, t1, eave, ridge) {
  plan(k, Y); const [s0, s1] = q.s, t0 = q.t[0], a = t0 + 3.1, m = (t0 + 0.4 + t1) / 2, y = eave + (ridge - eave) * (a - t0) / (m - t0), top = H.cornice + 0.15; k.box('conc', s0, top - 0.15, -a - 0.1, s1 - s0, 0.15, a - t0 - 0.3, '#a39f97'); for (const s of [s0, s1 - 0.25]) k.box('plaster', s, eave - 1, -a - 0.1, 0.25, top - eave + 0.9, a - t0 - 0.3, WALL); k.box('plaster', s0, eave, -a - 0.1, s1 - s0, top - eave - 0.1, 0.1, WALL);
  face(k, 'tile', [[s0, y, -a], [s1, y, -a], [s1, ridge, -m], [s0, ridge, -m]], tint('#99523c')); face(k, 'tile', [[s0, eave, -t1], [s1, eave, -t1], [s1, ridge, -m], [s0, ridge, -m]], tint('#8b4834')); k.tube('plaster', [[s0, ridge + 0.05, -m], [s1, ridge + 0.05, -m]], 0.14, '#8a4636', 5);
}
const west = (k, q) => side(k, [q.s[0], q.t[0]], [q.s[1], q.t[0]], Y), east = (k, q) => side(k, [q.s[1], q.t[1]], [q.s[0], q.t[1]], Y);

/** Stair in two arms to the first floor, landings on lattice screens, a wide flight in the middle. [yard] 313 */
function* stair(k, S) {
  west(k, Q.middle); const { landing: LL, z: [z0, z1], y, mid, midY, foot } = STAIR, up = (a, b) => S.add(k.m, a, y + 0.06, z1 + 0.03, b - a, 0.94, { art: 'xvfret', clear: true, unlit: true });
  for (const [i, [a, b]] of LL.entries()) {
    k.box('plaster', a, y - 0.35, 0, b - a, 0.35, z1, WALL); k.box('plaster', a - 0.08, y - 0.3, z1, b - a + 0.16, 0.2, 0.14, GOLD); k.box('plaster', a - 0.05, y + 0.98, z1 - 0.12, b - a + 0.1, 0.12, 0.2, WALL); for (const q of [a, b - 0.16]) k.box('plaster', q, y, z1 - 0.12, 0.16, 1, 0.16, WALL); up(a + 0.14, b - 0.14); k.box('plaster', i ? b - 0.12 : a, y, 0, 0.12, 1.05, z1, WALL);
    for (const q of [a, b - 0.42]) { k.box('plaster', q, 0, z1 - 0.45, 0.42, y - 0.35, 0.45, WALL); k.box('plaster', q - 0.06, 2.65, z1 - 0.5, 0.54, 0.16, 0.56, GOLD); k.box('plaster', q - 0.06, y - 0.62, z1 - 0.5, 0.54, 0.16, 0.56, GOLD); }
    S.add(k.m, a + 0.42, 3.45, z1 - 0.1, b - a - 0.84, 1.5, { art: 'xvlattice', clear: true, unlit: true }); for (let j = 0; j < 3; j++) k.box('panel', a - 0.3, 0, z1 - 0.2 + j * 0.34, b - a + 0.6, 0.45 - j * 0.15, 0.36, '#93403a');
    // arm
    const x0 = i ? a : b, x1 = i ? mid[1] : mid[0], n = 16, dx = (x1 - x0) / n, dy = (y - midY) / n; for (let j = 0; j < n; j++) { const x = Math.min(x0 + dx * j, x0 + dx * (j + 1)); k.box('conc', x, y - dy * (j + 1) - 0.32, z0, Math.abs(dx), 0.32 + 0.002, z1 - z0, '#a9adab'); }
    for (const z of [z1 - 0.1, z0]) { plate(k, 'plaster', i ? [[x1, midY - 0.45], [x0, y - 0.45], [x0, y - 0.02], [x1, midY - 0.02]] : [[x0, y - 0.45], [x1, midY - 0.45], [x1, midY - 0.02], [x0, y - 0.02]], z, z + 0.1, WALL); k.tube('plaster', [[x0, y + 1.02, z + 0.05], [x1, midY + 1.02, z + 0.05]], 0.09, WALL, 4); }
    const m = 22; for (let j = 0; j < m; j++) { const u = (j + 0.5) / m, x = x0 + (x1 - x0) * u, v = y + (midY - y) * u; k.box('paint', x - 0.06, v + 0.05, z1 - 0.09, 0.12, 0.88, 0.05, WHITE); if (j % 2) k.box('paint', x - 0.17, v + 0.42, z1 - 0.085, 0.34, 0.12, 0.04, WHITE); }
    yield null;
  }
  // middle landing and flight, pale sloping walls opening outwards
  k.box('plaster', mid[0], 0, 0, mid[1] - mid[0], midY, z1, WALL); steps(k, 'conc', mid[0] + 0.1, mid[1] - mid[0] - 0.2, foot, 0, z1, midY, '#b7b3aa', '#a39e94'); for (const [x, o] of [[mid[0], -1], [mid[1], 1]]) face(k, 'plaster', [[x, midY + 0.55, z1], [x + o * 1.3, 0.35, foot + 0.2], [x + o * 1.3, 0, foot + 0.2], [x, 0, z1]], '#c5cac8', 0.24); yield null;
}
/** Porch of the Administrative Block with its boards. [porch] 80 and 115 */
function* porch(k, S) {
  west(k, Q.admin); const c = PORCH.s - Q.admin.s[0], [a, b] = PORCH.half, Z = PORCH.z, B = PORCH.beam, T = PORCH.top, R = PORCH.rail, p = 0.4;
  for (const x of [-b, -a, a, b]) for (const z of [Z, Z * 0.52]) { if (z < Z && Math.abs(x) === a) continue; k.box('plaster', c + x - p / 2, 0, z - p, p, T, p, '#a7b9b8'); }
  for (const z of [Z - 0.36, Z * 0.52 - 0.36]) k.box('plaster', c - b, B, z, 2 * b, T - B, 0.26, '#adbebd'); for (const x of [-b - 0.13, b - 0.13]) k.box('plaster', c + x, B, 0, 0.26, T - B, Z - 0.3, '#adbebd'); k.box('plaster', c - b, T - 0.3, 0, 2 * b, 0.2, Z - 0.1, '#9fb0b0'); for (const x of [-a, a]) k.box('plaster', c + x - 0.13, B + 0.4, 0, 0.26, T - B - 0.5, Z - 0.3, '#9fb0b0');
  k.box('plaster', c - b - 0.4, T, 0, 2 * b + 0.8, 0.16, Z + 0.2, GOLD); k.box('plaster', c - b - 0.32, T - 0.12, 0, 2 * b + 0.64, 0.12, Z + 0.1, GOLD);
  for (const [x0, x1] of [[-b - 0.2, -a], [-a, a], [a, b + 0.2]]) S.add(k.m, c + x0 + 0.1, T + 0.2, Z + 0.08, x1 - x0 - 0.2, R - T - 0.2, { art: 'xvquatre', clear: true, unlit: true }); for (const x of [-b - 0.2, -a, a, b + 0.2]) k.box('plaster', c + x - 0.12, T + 0.16, Z - 0.05, 0.24, R - T, 0.22, '#a7b9b8'); k.box('plaster', c - b - 0.3, R, Z - 0.05, 2 * b + 0.6, 0.1, 0.22, '#a7b9b8');
  yield null; const Lk = k.m.clone(); for (const s of [-1, 1]) { side(k, s < 0 ? [PORCH.s - b - 0.2, Q.admin.t[0]] : [PORCH.s + b + 0.2, Q.admin.t[0] - Z], s < 0 ? [PORCH.s - b - 0.2, Q.admin.t[0] - Z] : [PORCH.s + b + 0.2, Q.admin.t[0]], Y); for (const u of [0, Z / 2]) S.add(k.m, u + 0.15, T + 0.2, 0.02, Z / 2 - 0.3, R - T - 0.2, { art: 'xvquatre', clear: true, unlit: true }); k.box('plaster', 0, R, -0.16, Z, 0.1, 0.22, '#a7b9b8'); k.box('plaster', Z / 2 - 0.12, T + 0.16, -0.16, 0.24, R - T, 0.2, '#a7b9b8'); } k.m = Lk;
  S.add(k.m, c - a + 0.25, B + 0.02, Z + 0.02, 2 * a - 0.5, 0.98, { art: 'xvadmin', unlit: true }); S.add(k.m, c - a + 0.1, T + 0.26, Z + 0.2, 2 * a - 0.2, 0.5, { art: 'xvadminkn', unlit: true });
  // door under a gold arch, steps, niches
  const o = c - 0.5; plate(k, 'dark', arch(o - 1.75, 0.35, 3.5, 3.9, 18), 0.005, 0.02, '#17191c'); k.tube('plaster', arch(o - 1.75, 2.35, 3.5, 1.9, 18).slice(2).map(([x, y]) => [x, y, 0.06]), 0.13, GOLD, 6); for (const q of [-1.98, 1.66]) { k.box('plaster', o + q, 0.35, 0, 0.32, 1.95, 0.12, '#a7b9b8'); k.box('plaster', o + q - 0.08, 2.28, 0, 0.48, 0.18, 0.18, GOLD); } k.box('dark', o - 1.7, 2.45, 0.03, 3.4, 0.07, 0.03, '#6c5a37'); for (let i = -6; i <= 6; i++) k.box('metal', o + i * 0.26 - 0.01, 0.35, 0.03, 0.02, 2.1, 0.02, '#3c4146'); for (let i = 1; i < 6; i++) k.tube('metal', [[o, 2.5, 0.04], [o + Math.cos(i * Math.PI / 6) * 1.65, 2.5 + Math.sin(i * Math.PI / 6) * 1.65, 0.04]], 0.014, '#6c5a37', 4); key(k, o, 4.4); for (let j = 0; j < 2; j++) k.box('panel', o - 2.35 + j * 0.15, 0, 0, 4.7 - j * 0.3, 0.17 * (j + 1), 1.1 - j * 0.4, '#a6625a'); k.box('wood', o - 4.3, 0.25, 0.75, 1.75, 1.35, 0.05, '#7a4a38'); S.add(k.m, o - 4.25, 0.3, 0.81, 1.65, 1.25, { art: 'xvposter', unlit: true });
  for (const x of [-3.05, 2.35]) { plate(k, 'plaster', arch(c + x - 0.42, 1.2, 0.84, 1.9), 0.004, 0.018, '#7f9193'); k.box('plaster', c + x - 0.95, 2.62, 0, 0.52, 0.14, 0.1, GOLD); k.box('plaster', c + x + 0.43, 2.62, 0, 0.52, 0.14, 0.1, GOLD); key(k, c + x, 3.2); } k.box('cobble', c - b - 0.4, 0.005, 0.1, 2 * b + 0.8, 0.02, Z + 0.3, '#c98f80'); yield null;
}
export function* main({ kg, kb, S }) {
  const W = (q) => q.s[1] - q.s[0], D = (q) => q.t[1] - q.t[0];
  // north wing: gable to the yard, sides to the chapel and to the garden
  west(kg, Q.north); yield* gable(kg, S, W(Q.north), { arcade: [false, false], ground: 'blind', niche: true, back: false }); { const k = kg, n = 5, pw = 0.95, p = (W(Q.north) - pw) / n; for (let i = 0; i < n; i++) plate(k, 'plaster', arch(p * (i + 0.5) + pw / 2 - 0.84, H.floor, 1.68, 3.75), 0, 0.02, '#8396a0'); }
  side(kg, [Q.north.s[1], Q.north.t[0]], [Q.north.s[1], Q.link1.t[0]], Y); yield* link(kg, S, Q.link1.t[0] - Q.north.t[0], 4, { doors: false });
  side(kg, [Q.body.s[0], Q.body.t[1]], [Q.body.s[0], Q.body.t[0]], Y); yield* flank(kg, S, D(Q.body), { top: H.top, down: 1.4, pitch: D(Q.body) / 9, hood: true }); kg.box('plaster', 0, -1.4, 0, D(Q.body), 2.1, 0.12, SHADE); west(kg, Q.body); yield* flank(kg, S, W(Q.body), { top: H.top, down: 0.6 });
  // yard front
  west(kg, Q.link1); yield* link(kg, S, W(Q.link1), Q.link1.bays); west(kg, Q.middle); yield* gable(kg, S, W(Q.middle)); yield* stair(kg, S); west(kg, Q.link2); yield* link(kg, S, W(Q.link2), Q.link2.bays);
  // Administrative Block: two storeys with a parapet, stepped gable over the porch
  { const q = Q.admin, L = W(q), [g0, g1] = q.gable.map((v) => v - q.s[0]), wing = g0, w = 1.35, holes = [], xs = [wing * 0.29, wing * 0.75, g1 + wing * 0.25, g1 + wing * 0.71]; west(kg, q); const k = kg; for (const x of xs) holes.push(arch(x - w / 2, 0.9, w, 3.5), arch(x - w / 2, H.string1 + 1, w, 3.3)); const G = [0.8, 2.2, 3.6].flatMap((v) => [g0 + v * 1.45 + 0.9, g1 - v * 1.45 - 0.9]); for (const x of G) holes.push(arch(x - 0.6, H.string1 + 1, 1.2, 3.3)); wall(k, 0, L, 0, H.string2 + 0.3, holes, '#a8babb', 0.45); yield null;
    for (const [i, x] of xs.entries()) { casement(k, S, x - w / 2, 0.9, w, 3.5, { door: i === 2 }); key(k, x, 4.55); casement(k, S, x - w / 2, H.string1 + 1, w, 3.3); } for (const x of G) casement(k, S, x - 0.6, H.string1 + 1, 1.2, 3.3); yield null;
    const pil = [[0, 0.8], [wing * 0.47, wing * 0.47 + 0.55], [g0, g0 + 0.95], [g1 - 0.95, g1], [g1 + wing * 0.45, g1 + wing * 0.45 + 0.55], [L - 0.8, L]]; for (const [a, b] of pil) pilaster(k, a, b, 0, H.string2); for (const y of [H.string1, H.string2]) course(k, 0, L, y, 0.42, pil);
    for (const [a, b] of [[0, wing * 0.5], [wing * 0.5, g0], [g1, g1 + wing * 0.5], [g1 + wing * 0.5, L]]) { k.box('plaster', a, H.string2 + 0.42, -0.4, 0.62, 1.55, 0.62, '#a8babb'); k.box('plaster', b - 0.62, H.string2 + 0.42, -0.4, 0.62, 1.55, 0.62, '#a8babb'); S.add(k.m, a + 0.6, H.string2 + 0.45, 0, b - a - 1.2, 1, { art: 'xvrail', clear: true, unlit: true }); k.box('plaster', a + 0.6, H.string2 + 1.45, -0.14, b - a - 1.2, 0.12, 0.26, '#a8babb'); }
    side(k, [q.gable[0], q.t[0]], [q.gable[1], q.t[0]], Y); yield* gable(k, S, g1 - g0, { arcade: [false, false], low: H.string2 + 0.05, back: false, niche: true, screen: true }); k.box('plaster', 4.4, H.string2, -8, g1 - g0 - 8.8, 4.8, 7.4, '#a2b4b6'); k.tube('metal', [[(g1 - g0) / 2, H.step[2], -0.2], [(g1 - g0) / 2, H.step[2] + 2.2, -0.2]], 0.03, '#7b7f80', 5); for (const y of [H.step[2] + 1.6]) k.box('metal', (g1 - g0) / 2 - 0.35, y, -0.22, 0.7, 0.05, 0.05, '#7b7f80');
    for (const [a, b] of [[[q.s[0], Q.link2.t[0]], [q.s[0], q.t[0]]], [[q.s[1], q.t[0]], [q.s[1], Q.link3.t[0]]]]) { side(k, a, b, Y); yield* flank(k, S, Q.link3.t[0] - q.t[0], { top: H.string2 + 0.3, blind: true, rows: 2, pitch: 5 }); k.box('plaster', 0, H.string2 + 0.3, -0.3, Q.link3.t[0] - q.t[0], 1.3, 0.3, '#a8babb'); }
    yield* porch(k, S); }
  // blocks to the south
  west(kg, Q.link3); yield* link(kg, S, W(Q.link3), Q.link3.bays); west(kg, Q.south); yield* gable(kg, S, W(Q.south), { arcade: [true, false], ground: 'arch' }); west(kg, Q.link4); yield* link(kg, S, W(Q.link4), Q.link4.bays);
  side(kg, [Q.end.s[0], Q.link4.t[0]], [Q.end.s[0], Q.end.t[0]], Y); yield* flank(kg, S, Q.link4.t[0] - Q.end.t[0], { top: H.top }); west(kg, Q.end); yield* flank(kg, S, W(Q.end), { top: H.top }); side(kg, [Q.end.s[1], Q.end.t[0]], [Q.end.s[1], Q.end.t[1]], Y); yield* flank(kg, S, D(Q.end), { top: H.top, down: 13 });
  // east walls to the road and beyond
  side(kg, [211, 11.8], [Q.body.s[0], 11.8], Y); yield* flank(kg, S, 211 - Q.body.s[0], { top: H.top, hood: true, down: 1.4 }); side(kg, [Q.end.s[0], 15.5], [221.5, 15.5], Y); yield* back(kg, Q.end.s[0] - 221.5, H.top, -9); east(kg, Q.end); yield* back(kg, W(Q.end), H.top, -13); plate(kg, 'plaster', [[-0.5, H.top], [W(Q.end) + 0.5, H.top], [W(Q.end) / 2, H.ridge - 0.2]], -0.3, 0, WALL);
  // cross wing at the end of the road behind LCRI's front [lcri]
  side(kg, [211, 23], [211, 11.8], Y); yield* flank(kg, S, 11.2, { top: H.top, rows: 2 }); side(kg, [221.5, 23], [211, 23], Y); yield* flank(kg, S, 10.5, { top: H.top, down: 3 }); side(kg, [221.5, 15.5], [221.5, 23], Y); yield* flank(kg, S, 7.5, { top: H.top, down: 3 });
  // roofs
  const e = H.top + 0.02, r = H.ridge - 0.6; roof(kg, [Q.body.s[0] - 0.6, Q.middle.s[0]], [Q.link1.t[0], 12.5], 's', e, H.ridge, [0.14, 0]); roof(kg, [Q.middle.s[1], 212], [Q.link1.t[0], 12.5], 's', e, H.ridge); behind(kg, Q.middle, 12.5, e, H.ridge); roof(kg, [Q.body.s[0] - 0.6, Q.north.s[1] + 0.7], [Q.north.t[0] + 0.5, 4], 't', e, r); roof(kg, [210.4, 222.1], [6, 23.7], 't', e, H.ridge, [0, 0.2]); yield null;
  roof(kg, [212, Q.south.s[0]], [-1.8, 16.2], 's', e, H.ridge + 0.4); roof(kg, [Q.south.s[1], Q.end.s[0] + 2], [-1.8, 16.2], 's', e, H.ridge + 0.4); behind(kg, Q.south, 16.2, e, H.ridge + 0.4); roof(kg, [225.4, 254], [Q.admin.t[0] + 8, 4], 't', H.string2 + 2, H.ridge); roof(kg, [Q.end.s[0] - 0.7, Q.end.s[1] + 0.7], [Q.end.t[0] - 0.7, Q.end.t[1] + 0.5], 't', e, H.ridge, [0.15, 0]); { const k = kg; plan(k, Y); k.box('conc', 224.8, H.string2 - 0.1, 1.5, 30, 0.2, 5.6, '#a39f97'); } yield null; void DARK; void kb;
}
