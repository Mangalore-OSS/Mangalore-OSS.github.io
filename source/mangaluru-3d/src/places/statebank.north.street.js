// North side of Bunder Road between the kerb and the houses: paving, bus shelter with its striped sheet, direction sign, lamp with the red box, stall of the fruit sellers at the corner, barriers.
// Read from Street View of May 2025, looked at 24 December 2026: W12 Rs8bmfwj1GU-AZcKK9iKaw, W14 WtKAmqr0OgfIdOqOzvRDgg and W16 H9JBVu3eEBBn12BbDj6oNg (headings 325, 325, 330) see the same things from three sides, single points agree to about 1 m; W20, W23 (335, 340), S1, S2 (345).
// The kerb stands 9.2 m from the middle of the road from the clock tower to Maidan 3rd Cross Road (measured in six pictures, 9.0 to 9.5) and 6.4 m west of it.
import * as THREE from 'three';
import { rr, pick } from '../textures.js';
import { groundHeight } from '../terrain.js';
import { arch, plate } from '../route/shape.js';
import { on, slope } from '../route/parts.js';
import { ribbon } from '../route/props.js';
import { road, footWide } from '../route/roads.js';
import { near, board } from './mgroad.kit.js';
import { stand, torus, shade } from './hampan.street.js';
import { NORTH } from './statebank.stand.data.js';

const g = (e, n) => groundHeight(e, n), PLATE = ['#827d76', '#79746d', '#8b867e', '#7f7a72'], RED = ['#8f7467', '#877062', '#967b6c'];
/** Bunder Road seen from its north kerb: x = metres behind the kerb. */
const behind = (B) => ({ length: B.length, at: (s, x) => B.at(s, B.widthAt(s)[1] + x) });
/** Footpath from kerb to houses: big grey plates, a band of red ones across it every 1.75 m, worn kerb without paint, earth in the gutter. */
export function paving(k, B, s0, s1) {
  const K = behind(B), f = B.foot.r; let a = s0; const cuts = [...f.deep.map((d) => d[1]), ...f.gaps.flat()].sort((p, q) => p - q);
  for (const c of [...cuts, B.length - 0.2]) { const b = Math.min(c, s1); if (b - a < 0.4) continue; const m = (a + b) / 2, w = footWide(f, m) - 0.01; if (!f.gaps.some(([p, q]) => m > p && m < q)) {
    ribbon(k, 'flag', K, { a, b, l: 0.18, r: w, lift: 0.158, step: 1.15, colorAt: (i) => PLATE[(i * 7 + (i >> 2)) % 4] }); ribbon(k, 'conc', K, { a, b, l: -0.02, r: 0.2, lift: 0.18, step: 0.9, wob: 0.006, colorAt: (i) => ['#8d8474', '#7f7666', '#988e7d'][(i * 5) % 3] });
    for (let s = a + rr(0.3, 1); s < b - 0.5; s += 1.75) ribbon(k, 'flag', K, { a: s, b: s + 0.42, l: 0.21, r: w - 0.01, lift: 0.172, color: pick(RED) }); if (w > 4 && a > 200) ribbon(k, 'flag', K, { a, b, l: w * 0.55, r: w * 0.55 + 0.42, lift: 0.186, step: 2, colorAt: (i) => RED[(i * 5) % 3] });
    for (let s = a + rr(0, 3); s < b - 2; s += rr(2.5, 5)) ribbon(k, 'conc', K, { a: s, b: Math.min(b, s + rr(1.2, 3.5)), l: -rr(0.25, 0.6), r: -0.01, lift: 0.016, step: 0.5, taper: 0.1, color: pick(['#9a7a62', '#8f7059', '#a5856b']) }); }
    a = c; if (a >= s1) break; } }
/** Bus shelter of steel posts: long white board over its whole front, round crest on it, poster wall behind the seats; at its west end a sheet striped in blue, white and red on wooden posts (W14, middle and left). */
function shelter(k, S, at) {
  const [s0, s1, x] = NORTH.shelter, L = on(k, at(s1, x), at(s0, x), g(...at(s0, x)) + 0.01); for (const u of [1.2, L - 1.5]) for (const z of [-0.05, -2.1]) k.tube('metal', [[u, -0.1, z], [u, 2.95, z]], 0.045, '#8d9294', 7); k.box('sheet', 0, 2.9, -2.3, L, 0.05, 2.4, '#9ba1a3', [-0.03, 0, 0]);
  board(S, k, 0, 2.85, 0.12, L, 1.45, 'SOLAR ROOFS', { word2: 'ಸೌರ ಚಾವಣಿ', bg: '#dfe1e0', bg2: '#dfe1e0', fg: '#2b2d31', fg2: '#4a4d52', split: 0.62, lit: false }); k.box('paint', 0.02, 2.86, 0.135, L - 0.04, 0.24, 0.012, '#3a3c40'); k.box('paint', 0.5, 3.35, 0.135, 1.3, 0.6, 0.012, '#2b2d33', [0, 0, 0.35]);
  plate(k, 'acp', arch(L / 2 - 0.75, 4.25, 1.5, 0.95), -0.06, 0.05, '#cfd1cc'); torus(k, 'paint', L / 2, 4.72, 0.06, 0.36, 0.03, '#7d8186', false); k.box('acp', 1.2, 0.75, -2.14, L - 2.7, 1.95, 0.04, '#cdc9c0'); for (let i = 0; i < 6; i++) k.box('paint', 1.4 + i * (L - 3.2) / 6, rr(0.9, 1.3), -2.09, (L - 3.2) / 6 - 0.12, rr(0.8, 1.2), 0.012, pick(['#e3dfd6', '#b9423c', '#d8d4ca', '#c9b9a2', '#8f9aa6', '#e6e2d8']));
  k.box('metal', 1.4, 0.44, -1.75, L - 3.2, 0.05, 0.38, '#8d9294'); for (const u of [1.6, L / 2, L - 2.1]) k.box('metal', u, 0, -1.6, 0.06, 0.44, 0.06, '#6f7678'); k.box('paint', -1.9, 0, -2, 1.2, 1.5, 0.7, '#8a5a48'); // rusty box beside it
  near(k, 0, 0, 0, 0, () => { const w = 4.3, n = 22, C = ['#3a5aa8', '#e4e2da', '#b5423a', '#e4e2da']; for (let i = 0; i < n; i++) slope(k, 'sheet', -w + i * w / n, -w + (i + 1) * w / n + 0.004, 2.75 + 0.5 * i / n, 1.1, 3.75 + 0.35 * i / n, -2.4, 0.02, C[i % 4]); for (const [u, z] of [[-3.75, 0.7], [-3.5, -2.2], [-0.6, 0.6]]) k.tube('wood', [[u, -0.1, z], [u + rr(-0.04, 0.04), 3.05, z]], 0.075, '#b08a4a', 7); });
}
/** Direction sign: yellow top like a gable with an arrow, five blue plates with white lines under it, on one post; what it says is not read. Beside it wooden posts stand at the kerb (W16, middle). */
function sign(k, at) {
  const [e, n] = at(NORTH.sign, 0.55); stand(k, e, n, 112); k.m.scale(new THREE.Vector3(0.8, 1.04, 0.8)); k.tube('metal', [[0.62, -0.3, -0.05], [0.62, 5.1, -0.05]], 0.05, '#8d8a80', 8); plate(k, 'acp', [[-0.62, 4.32], [0.6, 4.32], [0.6, 4.75], [0.12, 5.3], [-0.1, 5.3], [-0.62, 4.75]], -0.02, 0.02, '#e0a52c'); k.box('paint', -0.06, 4.5, 0.022, 0.12, 0.5, 0.006, '#2b2b2d'); k.box('acp', -0.62, 2.72, -0.02, 1.22, 1.57, 0.04, '#e9e9e4');
  for (let i = 0; i < 5; i++) { const y = 2.75 + i * 0.312; k.box('acp', -0.6, y, 0.015, 1.18, 0.29, 0.02, '#2450a8'); k.box('paint', -0.5, y + 0.16, 0.036, rr(0.5, 0.75), 0.06, 0.006, '#dfe6f2'); k.box('paint', -0.5, y + 0.05, 0.036, rr(0.4, 0.8), 0.05, 0.006, '#dfe6f2'); k.box('paint', 0.36, y + 0.08, 0.036, 0.14, 0.1, 0.006, '#dfe6f2'); }
  for (const [s, x, h] of NORTH.posts) { const [a, b] = at(s, x); k.frame(a, g(a, b), b, 0); k.tube('wood', [[0, -0.2, 0], [rr(-0.05, 0.05), h, rr(-0.05, 0.05)]], 0.085, '#a8854a', 7); }
  { const [a, b] = NORTH.redbox; stand(k, a, b, 150); k.box('paint', -0.3, 3.1, 0.12, 0.6, 0.72, 0.1, '#c2452f'); k.box('paint', -0.24, 3.2, 0.222, 0.48, 0.3, 0.006, '#2b2322'); k.tube('metal', [[0, 5.6, 0], [-0.35, 6.1, 0.1], [-1.1, 6.2, 0.3]], 0.03, '#9fa3a2', 6); k.box('metal', -1.45, 6.13, 0.22, 0.42, 0.08, 0.2, '#c9ccca'); }
}
/** Two hollow yellow frames of the police at the kerb, pushed aside (W23 heading 340). */
const frames = (k, at) => { for (const [s, x, h] of NORTH.frames) { const [e, n] = at(s, x); stand(k, e, n, h); for (const u of [-0.75, 0.75]) { k.tube('metal', [[u, 0, 0], [u, 1.25, 0]], 0.028, '#c99a35', 6); k.tube('metal', [[u, 0.04, -0.35], [u, 0.04, 0.35]], 0.028, '#c99a35', 6); } for (const y of [0.3, 0.75, 1.24]) k.tube('metal', [[-0.75, y, 0], [0.75, y, 0]], 0.026, '#c99a35', 6); } };
/** part 0: to the hospital corner; part 1: on to the circle. */
export function northside(k, S, part, s0, s1) {
  const B = road('sb-bunder'), K = behind(B), at = (s, x) => K.at(s, x).slice(0, 2), mine = (s) => s >= s0 && s < s1; paving(k, B, s0, Math.min(s1, B.length - 0.2));
  if (!part) { shelter(k, S, at); sign(k, at); } else frames(k, at); for (const [s, x, c] of NORTH.brollies) if (mine(s)) { const [e, n] = at(s, x); shade(k, e, n, c, true); }
}
