// Rear wing of the bank at the bend of KS Rao Road: six storeys of open galleries that run east from the grey front and swing round at the far end.
// Street View (-337.4, -276.2) headings 85 and 110 and (-328, -310.6) heading 96, May 2025, looked at 24 Dec 2026 (pano links in src/data/sources.js, `ksr`): corner, floor edges and pillars measured from there,
// outline of the round end from OpenStreetMap. The south side is hidden from every picture and stays plain (estimated).
import { rr, rnd, pick, setSeed } from '../textures.js';
import { hexa } from '../route/shape.js';
import { on } from '../route/parts.js';

const TAN = '#a8967b', TAN2 = '#a8916f', GREY = '#5d6064', EDGE = '#bdb9ae', DARK = '#1b1a19', EAVE = 20.3, FLOORS = [17.2, 14.4, 11.6, 8.8, 5.8];
export const WEST = [-296.6, -295.4], BEND = [-272.4, -288.2];
const ROUND = [BEND, [-268, -289], [-263.4, -291.5], [-259.9, -296.6], [-259.2, -303.5], [-263.6, -311.3], [-281.1, -316.3], [-287, -309.4]];

/** One stretch of wall, seen from outside: `items` are pillars [x, width, colour] and closed parts [x, width, 'wall'], all between them open. */
function gallery(k, a, b, h, items, windows = []) {
  const L = on(k, a, b, h); k.box('dark', 0, -0.6, -2, L, EAVE + 0.3, 0.06, DARK);
  for (let i = 0; i < 6; i++) { const y = FLOORS[i] ?? 2.8, top = i ? FLOORS[i - 1] : EAVE - 0.35;
    k.box('plaster', -0.05, y - 0.2, -2, L + 0.1, 0.32, 2.62, EDGE); k.box('plaster', 0, y + 0.07, -0.14, L, 1.12, 0.14, i === 5 ? TAN2 : TAN); for (let q = 0; q < L * 0.8; q++) { const x = rr(0, L - 0.2); k.box('plaster', x, y + 0.1 + rr(0, 0.5), 0, rr(0.05, 0.2), rr(0.25, 0.6), 0.006, pick(['#a4927a', '#ad9b80', '#9b8a72'])); }
    for (const [x, w, c] of items) if (c === 'wall') k.box('plaster', x, y + 0.07, -0.14, w, top - y - 0.24, 0.16, TAN); else k.box('plaster', x, y + 0.07, -0.3, w, top - y - 0.24, 0.62, c);
    for (const [x, w] of windows) { k.box('dark', x, y + 1.2, 0.03, w, top - y - 1.7, 0.02, '#16181a'); k.box('metal', x + w / 2 - 0.02, y + 1.2, 0.05, 0.04, top - y - 1.7, 0.02, '#4b4843'); }
    // what the galleries hold: outdoor units, a door here and there, on the top floor white window frames
    for (let x = 0.8; x < L - 1.6; x += rr(1.6, 2.8)) { if (items.some(([u, w]) => x + 0.9 > u && x < u + w)) continue; if (!i) { for (let j = 0; j < 2; j++) k.box('panel', x + j * 0.66, y + 1.22, -0.1, 0.6, 1.15, 0.05, pick(['#c7d0d4', '#8e9aa0', '#dfe3e2'])); } else if (rnd() < 0.3) { k.box('sheet', x, y + 1.24, 0.02, 0.82, 0.56, 0.3, '#d8d7d0'); k.box('dark', x + 0.1, y + 1.3, 0.325, 0.44, 0.44, 0.01, '#3a3d40'); } else if (rnd() < 0.4) k.box('wood', x, y + 0.1, -1.9, 0.9, 2.1, 0.05, '#6b4a35'); } }
  k.box('conc', -0.1, EAVE - 0.35, -2.4, L + 0.2, 0.35, 3.3, '#8b8d8c'); return L;
}

export function rearwing(k, h) {
  setSeed(5121); const L = Math.hypot(BEND[0] - WEST[0], BEND[1] - WEST[1]), P = [[7.2, 0.8, GREY], [10.5, 1, TAN2], [12.9, 1, GREY], [15.5, 1.1, TAN2], [18.4, 0.8, GREY], [20.9, 1, TAN2], [23.6, 0.8, GREY]];
  // long north side; x runs from the far end to the grey front, so every distance measured from the front is turned round
  gallery(k, BEND, WEST, h, [[L - 2.6, 2.6, 'wall'], [L - 4.4, 0.3, 'wall'], ...P.map(([x, w, c]) => [L - x - w, w, c])], [[L - 1.8, 0.8]]);
  for (let i = 1; i < ROUND.length; i++) { const [a, b] = [ROUND[i], ROUND[i - 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), it = []; for (let x = 0.3, j = i; x < l - 0.9; x += 2.9, j++) it.push([x, 0.9, j % 2 ? TAN2 : GREY]); gallery(k, a, b, h, i < 6 ? it : [[0, l, 'wall']]); }
  // body behind the galleries, roof, and the tan lift house over the corner
  k.frame(0, h, 0, 0); const C = [[-296, -297.4], [-272.6, -290.4], [-268.6, -291.2], [-265, -293.4], [-262, -297.6], [-261.4, -303], [-265, -309.4], [-281, -314], [-292, -309]], m = [-279, -302];
  for (let i = 0; i < C.length; i++) { const [a, b] = [C[i], C[(i + 1) % C.length]], c = (p, y) => [p[0], y, -p[1]]; hexa(k, 'conc', [c(m, EAVE - 0.3), c(m, EAVE - 0.05), c(a, EAVE - 0.05), c(a, EAVE - 0.3)], [c([m[0] + 0.01, m[1]], EAVE - 0.3), c([m[0] + 0.01, m[1]], EAVE - 0.05), c(b, EAVE - 0.05), c(b, EAVE - 0.3)], '#8f8b82'); }
  { const l = on(k, [-286.4, -294.4], [-294.4, -296.8], h); k.box('plaster', 0, EAVE - 0.1, -5, l, 2.9, 5, '#c0a888'); k.box('conc', -0.15, EAVE + 2.75, -5.15, l + 0.3, 0.14, 5.3, '#9c958a'); k.box('dark', 1.2, EAVE + 0.7, 0.01, 0.9, 1.1, 0.02, '#26282a'); }
}
