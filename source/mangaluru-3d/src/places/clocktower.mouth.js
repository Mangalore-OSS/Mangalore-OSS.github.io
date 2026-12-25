// Mouth of GHS Road in Balmatta Road between the curved white house and the paved corner with the long low two-wheeler stand: open concrete, 15 m wide, a zebra across it, a low divider that runs into GHS Road.
// Before, a pavement with a kerb ran straight across it. Read from https://www.google.com/maps/@?api=1&map_action=pano&pano=TZcHWWVC4G8Dgurb0nbl7g&heading=335 (-422.5, -997) and
// https://www.google.com/maps/@?api=1&map_action=pano&pano=sgMqmKngECemzOoUSUKUCA&heading=310 (-405.8, -982.6), pictures of May 2025, looked at on 24 December 2026; ground points good to about 0.5 m, heights to 0.3 m.
// ESTIMATED: depth of the stand and what is behind its grille, the bend of the footpath before the white house, how far the divider goes on. Boards carry the kind of trade, not the real names.
import { rr, rnd, pick, setSeed } from '../textures.js';
import { on } from '../route/parts.js';
import { kerb, tiles } from '../route/shape.js';
import { terrainHeight } from '../terrain.js';
import { near, cyl, board, full } from './mgroad.kit.js';
import { stand } from './hampan.street.js';
import { hoarding } from './clocktower.shapes.js';
import { CORNER, MIDDLE, STAND } from './clocktower.mouth.data.js';
import { tongues, RAIN } from './statebank.market.kit.js';

export function mouth(k, S) {
  setSeed(6641); // paved corner: grey, buff and red squares in slanting bands, kerb in yellow and black
  tiles(k, [...CORNER.a].reverse(), [...CORNER.b].reverse(), { lift: CORNER.h, T: 0.4, bands: 2.6, tone: ['#8b8578', '#978f80', '#7d786d', '#a1978a'], weak: [[-427, -985.2, 1.2, 0.05]] }); kerb(k, CORNER.a, { h: 0.18, w: 0.2, len: 0.55, colors: ['#3a362f', '#b8903e', '#403b33', '#a88341'] });
  { const off = (d) => MIDDLE.map(([e, n], i) => { const a = MIDDLE[Math.max(0, i - 1)], b = MIDDLE[Math.min(MIDDLE.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [e + (b[1] - a[1]) / l * d, n - (b[0] - a[0]) / l * d]; }); for (const d of [-0.12, 0.12]) kerb(k, off(d), { h: 0.27, w: 0.24, len: 0.6, colors: ['#4a443a', '#a98a4c', '#554e43', '#96804f'] }); }
  // blue-grey steel plate over the drain at the corner, two leaves, one a little sunk
  stand(k, -429.1, -986.2, 212); for (const [x, w, a] of [[-1.05, 1.3, 0.05], [0.28, 0.9, 0.02]]) k.box('metal', x, 0.1, -0.75, w, 0.02, 1.7, '#7f8e9b', [0.085, 0, a]); k.box('dark', -0.6, 0.125, 0.05, 0.4, 0.006, 0.05, '#2b2e30', [0.085, 0, 0]);
  lowstand(k, S); booth(k, S); pole(k); { stand(k, -418.2, -975.6, 160, 0.1); k.box('metal', -0.85, 0.15, -0.4, 1.7, 1.75, 0.6, '#a9aba2'); k.box('metal', -0.9, 1.9, -0.45, 1.8, 0.07, 0.72, '#989a92'); for (const x of [-0.42, 0, 0.42]) k.box('dark', x, 0.25, 0.201, 0.02, 1.55, 0.006, '#4b4c48'); k.box('conc', -0.95, -0.2, -0.5, 1.9, 0.36, 0.8, '#8c867a'); for (let i = 0; i < 7; i++) k.box('paint', rr(-0.8, 0.5), rr(0.6, 1.5), 0.205, rr(0.15, 0.3), rr(0.2, 0.32), 0.005, pick(['#cfcabc', '#b9b4a4', '#c9b79a'])); }
}
/** Long low stand for two-wheelers: orange-red profiled sheets, eave only 2.1 m up, a white cloth edge, below it a grille of black and cream squares. */
function lowstand(k) {
  const B = terrainHeight(-425.6, -983.3), L = on(k, STAND[0], STAND[1], B), D = 5, y0 = 2.1, y1 = 3.25, o = 0.35, C = ['#c4553a', '#bb4e35', '#cb5e42'];
  const slopeRow = (x0, x1, za, ya, zb, yb) => { const l = Math.hypot(zb - za, yb - ya), t = Math.atan2(yb - ya, zb - za); for (let x = x0; x < x1 - 0.05; x += 0.98) { const w = Math.min(1, x1 - x), z = (za + zb) / 2, y = (ya + yb) / 2; near(k, x, y, z, 0, () => { k.box('sheet', 0, -0.02, -l / 2, w, 0.035, l, pick(C), [-t, 0, 0]); }); } if (full) for (let x = x0 + 0.1; x < x1; x += 0.2) k.tube('sheet', [[x, ya + 0.03, za], [x, yb + 0.03, zb]], 0.022, '#a8452f', 4); };
  slopeRow(-o, L + o, o, y0, -D / 2, y1); slopeRow(-o, L + o, -D - o, y0, -D / 2, y1); k.tube('sheet', [[-o, y1 + 0.03, -D / 2], [L + o, y1 + 0.03, -D / 2]], 0.09, '#a8452f', 6);
  for (const x of [0, L]) { k.box('sheet', x - 0.02, y0 - 0.1, -D, 0.04, 0.5, D, '#b9b4a6'); }
  { const n = 26, w = (L + 0.3) / n; for (let i = 0; i < n; i++) { const x = -0.15 + i * w, d = rr(0.55, 0.72); k.box('paint', x, y0 - d, 0.3 + rr(-0.02, 0.02), w + 0.01, d, 0.02, pick(['#d6d3c8', '#c9c5b8', '#dedbd0', '#b9b4a6']), [rr(-0.05, 0.05), 0, 0]); } } // white cloth edge, dusty
  for (let x = 0; x <= L + 0.01; x += L / 5) { k.tube('metal', [[x, -0.1, 0], [x, y0, 0]], 0.045, '#3f6f9c', 6); k.tube('metal', [[x, -0.1, -D], [x, y0, -D]], 0.045, '#3f6f9c', 6); }
  const Q = 0.42; for (let x = 0.05; x < L - 0.1; x += Q) for (let j = 0; j < 3; j++) { if (rnd() < 0.05) continue; const y = 0.14 + j * Q, c = (Math.round(x / Q) + j) % 2 ? '#1f1f1e' : '#cfc6a6'; for (const [a, b, w, h] of [[0.02, 0.02, Q - 0.04, 0.035], [0.02, Q - 0.05, Q - 0.04, 0.035], [0.02, 0.02, 0.035, Q - 0.05], [Q - 0.05, 0.02, 0.035, Q - 0.05]]) k.box('paint', x + a, y + b, 0, w, h, 0.03, c); }
  k.box('metal', 0, 1.42, -0.01, L, 0.05, 0.05, '#23241f'); k.box('metal', 0, 0.08, -0.01, L, 0.05, 0.05, '#23241f'); k.box('sheet', 0, 0, -D, L, 1.9, 0.04, '#5a564c'); k.box('conc', -0.1, -0.35, -D, L + 0.2, 0.42, D + 0.1, '#7f796d');
  for (let x = 0.7; x < L - 0.6; x += rr(0.62, 0.8)) { near(k, x, 0.07, -1.6, rr(-0.15, 0.15), () => { const c = pick(['#22252a', '#5b2222', '#2c405c', '#8b8d8c', '#3a3c3b']); k.box('paint', -0.16, 0.32, -0.75, 0.32, 0.42, 0.75, c); k.box('dark', -0.13, 0.74, -0.7, 0.26, 0.09, 0.62, '#17181a'); k.box('paint', -0.2, 0.3, 0.42, 0.4, 0.55, 0.1, c); k.tube('metal', [[-0.3, 1.02, 0.36], [0.3, 1.02, 0.36]], 0.018, '#2a2b2c', 5); for (const z of [-0.6, 0.62]) near(k, 0, 0.24, z, 0, () => { k.tube('dark', Array.from({ length: 9 }, (_, i) => [0, Math.sin(i * 0.785) * 0.2, Math.cos(i * 0.785) * 0.2]), 0.045, '#141415', 5); }); }); }
  if (full) tongues(k, 0, L, y0 - 0.05, 0.5, 0.33, L * 1.5, RAIN); void board;
}
/** Round stand of the traffic police on the corner: blue tub, four white pipes, a box with rounded corners as its roof. */
function booth(k, S) {
  stand(k, -425.6, -983, 155, 0.12); cyl(k, 'conc', 0, 0, 0, 0.95, 0.16, '#6d8fa8', 20); cyl(k, 'paint', 0, 0.16, 0, 0.78, 1.72, '#2f86c4', 22); cyl(k, 'paint', 0, 0.42, 0, 0.79, 0.12, '#d9d6cc', 22); cyl(k, 'paint', 0, 1.84, 0, 0.82, 0.07, '#dfe3e2', 22);
  for (let i = 0; i < 5; i++) { const a = i * 1.2566; near(k, 0, 0, 0, a, () => { S.add(k.m, -0.42, 0.62, 0.792, 0.84, 1.05, { art: 'word', word: i % 2 ? 'DRIVE SAFE' : 'ನಿಧಾನ', word2: i % 2 ? 'ನಿಧಾನವಾಗಿ ಚಲಿಸಿ' : 'GO SLOW', bg: '#2f86c4', bg2: '#d9c23a', fg: '#fff', fg2: '#1f3f70', split: 0.6 }); }); }
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.78; k.tube('metal', [[Math.sin(a) * 0.72, 1.88, Math.cos(a) * 0.72], [Math.sin(a) * 0.72, 2.95, Math.cos(a) * 0.72]], 0.028, '#e2e4e2', 6); }
  k.box('paint', -0.86, 2.92, -0.86, 1.72, 1.55, 1.72, '#2f8ccc'); k.box('paint', -0.8, 4.47, -0.8, 1.6, 0.16, 1.6, '#c9564a'); k.box('paint', -0.87, 2.9, -0.87, 1.74, 0.2, 1.74, '#d9c23a'); for (let s = 0; s < 4; s++) near(k, 0, 0, 0, s * Math.PI / 2, () => { cyl(k, 'paint', 0.8, 2.92, 0.8, 0.09, 1.55, '#2f8ccc', 10); S.add(k.m, -0.72, 3.14, 0.872, 1.44, 1.2, { art: 'word', word: 'TRAFFIC', word2: 'ಸಂಚಾರ', bg: '#2f8ccc', bg2: '#2f8ccc', fg: '#fff', fg2: '#fff', split: 0.6 }); });
}
/** Steel pole of 12 m with antennas on the corner, a box and boards at its foot. */
function pole(k) {
  stand(k, -423.6, -981.7, 155, 0.1); k.tube('metal', [[0, -0.2, 0], [0, 12.2, 0]], 0.13, '#8d9294', 10, 0.17); k.tube('metal', [[0, 12.2, 0], [0, 14.3, 0]], 0.02, '#8d9294', 5); for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.5, X = Math.sin(a) * 0.62, Z = Math.cos(a) * 0.62; for (const y of [9.2, 11.2]) k.tube('metal', [[0, y, 0], [X, y, Z]], 0.03, '#7f8587', 5); k.tube('metal', [[X, 8.6, Z], [X, 12, Z]], 0.03, '#7f8587', 5); near(k, X * 1.12, 0, Z * 1.12, a, () => { k.box('acp', -0.13, i % 2 ? 10.2 : 8.9, 0, 0.26, 1.35, 0.13, '#d3d6d4'); if (i % 2 === 0) k.box('acp', -0.16, 11.2, 0, 0.32, 0.5, 0.2, '#a9adad'); }); }
  near(k, 0.3, 12.1, 0.2, 0.6, () => { k.tube('acp', [[0, 0, 0], [0, 0, 0.16]], 0.2, '#d9dbd9', 12); }); k.box('metal', -0.42, 2.1, 0.12, 0.62, 0.8, 0.25, '#b9bcb8'); k.box('paint', -0.02, 1, 0.16, 0.95, 0.9, 0.02, '#d9d6ca'); k.box('conc', -0.6, -0.2, -0.6, 1.2, 0.4, 1.2, '#7d776b'); for (const y of [3, 5.2, 7]) cyl(k, 'metal', 0, y, 0, 0.17, 0.08, '#5f6466', 10); for (let i = 0; i < 4; i++) k.tube('dark', [[0.12, 1.5 + i * 0.1, 0.1], [0.16 + i * 0.02, 5, 0.12], [0.1, 9 + i * 0.4, 0.1]], 0.014, '#1d1e1f', 4);
}

/** What stands on and beside the low shop house right of the stand: brown upper floor set back a little, a red board of 7.4 m on its flank, a tall one seen from behind on the road side, a green one, and two on the houses behind. Corners crossed from both pictures. */
export function roofboards(k, S, L) {
  k.box('plaster', 0.5, 6.4, -1.4, L - 0.5, 1.9, 0.4, '#8a6d4c'); k.box('plaster', 0.3, 8.2, -1.6, L - 0.2, 0.2, 0.9, '#75603f'); k.box('plaster', 1, 6.35, -0.7, L - 2.4, 0.45, 0.6, '#c9c6bc'); for (const x of [2.9, 7.4]) { k.box('dark', x, 7, -0.99, 2.7, 0.42, 0.05, '#2f2b26'); if (full) for (let u = 0.2; u < 2.7; u += 0.3) k.box('wood', x + u, 7, -0.95, 0.04, 0.42, 0.03, '#6d5538'); }
  for (const [x, y, w, h, t, bg, fg] of [[0.9, 7.35, 3.6, 0.95, 'TAILOR', '#d6d2cc', '#8c3a5a'], [6.3, 7.3, 1.9, 1.15, 'ROOMS', '#2a3436', '#cfd3cf'], [8.8, 7.75, 5 - 0.9, 0.7, 'OFFICES', '#c4d2cd', '#38504a']]) board(S, k, x, y, -0.94, w, h, t, { word2: { TAILOR: 'ಹೊಲಿಗೆ', ROOMS: 'ಕೊಠಡಿ', OFFICES: 'ಕಚೇರಿ' }[t], bg, bg2: bg, fg, fg2: fg, split: 0.55 });
  tongues(k, 0.5, L, 8.2, 1.2, -0.98, 30, RAIN);
  const G = terrainHeight(-405.8, -982.6), at = (a, b, f) => { const l = on(k, a, b, G); f(l); };
  at([-427.05, -970], [-421.6, -974.9], (l) => { k.box('plaster', 0, 0, -0.2, l, 5, 0.12, '#c08a35'); hoarding(k, S, 0, 5.3, 0.1, l, 3.3, 'PLYWOOD', { word2: 'ಪ್ಲೈವುಡ್', bg: '#c22f2c', bg2: '#c22f2c', fg: '#fff', fg2: '#fff', split: 0.62 }, 1.4); });
  at([-426.3, -962], [-420.7, -972.3], (l) => { hoarding(k, S, 0, 9.1, 0, l, 6, 'SHIRTS', { art: 'ctfigure', lit: true }, 2.2); for (let x = 0; x <= l; x += 1.17) k.box('metal', x, 9, -0.32, 0.07, 6.1, 0.07, '#6b6f5a'); for (let y = 9.2; y < 15.1; y += 0.95) k.box('metal', 0, y, -0.36, l, 0.06, 0.06, '#7a7a60'); if (full) for (let x = 0; x < l - 1.2; x += 2.34) k.tube('metal', [[x, 9.2, -0.4], [x + 2.3, 15, -0.4]], 0.025, '#6b6f5a', 4); });
  at([-417.6, -970.7], [-414.7, -970.1], (l) => hoarding(k, S, 0, 8.6, 0, l, 3.6, 'ctgreen', { art: 'cteye', lit: true }, 2));
  at([-419.4, -954.5], [-412.3, -954.7], (l) => hoarding(k, S, 0, 17.2, 0, l, 5, 'NEW COLLECTION', { word2: 'ಹೊಸ ಸಂಗ್ರಹ', bg: '#dcdfe0', bg2: '#c9ced2', fg: '#a02f5a', fg2: '#6d5a62', split: 0.6, lit: true }, 6));
  at([-433.9, -943], [-422.9, -952], (l) => hoarding(k, S, 0, 19.6, 0, l, 5.8, 'JEWELLERY', { word2: 'ಆಭರಣ', bg: '#c9b584', bg2: '#8f7446', fg: '#5a2f1a', fg2: '#f2e6c4', split: 0.62, lit: true }, 5));
}
