// St Aloysius campus, part "hill": Gate 1. Where it comes from: aloysius.hill.data.js (WAY, GATE1), Street View [C9], May 2025. The road behind it is a part of its own since a film shows it (November 2025): aloysius.campus.js.
import * as THREE from 'three';
import { on } from '../route/parts.js';
import { GATE1 } from './aloysius.hill.data.js';
import { edge } from './aloysius.campus.data.js';
import { H, dist, turned } from './aloysius.hill.kit.js';

const GREY = '#8d9ca6', DARK = '#7b8b96', CREAM = '#e6dcbf', IRON = '#1f2123', BRICK = '#b85e47';
/** Where the tar of the road lies, so that no earth is drawn over it. */
export const TAR = [...edge(1), ...edge(-1).reverse()];

/** Pier with a moulded cap and a black lantern on it. */
function pier(k, [e, n], yaw) {
  k.frame(e, H(e, n), n, yaw); k.box('plaster', -0.36, -0.5, -0.36, 0.72, 0.75, 0.72, DARK); k.box('plaster', -0.31, 0.25, -0.31, 0.62, 2, 0.62, GREY); for (const z of [0.312, -0.324]) k.box('plaster', -0.2, 0.45, z, 0.4, 1.6, 0.012, '#9caab3'); for (const z of [0.33, -0.33]) { const g = new THREE.TorusGeometry(0.17, 0.022, 5, 14, Math.PI); g.translate(0, 1.75, z); k.add('plaster', g, CREAM); for (const x of [-0.17, 0.17]) k.box('plaster', x - 0.022, 0.5, z - 0.015, 0.044, 1.25, 0.03, CREAM); k.box('plaster', -0.05, 1.86, z - 0.02, 0.1, 0.16, 0.04, CREAM); } k.box('plaster', -0.38, 2.25, -0.38, 0.76, 0.12, 0.76, CREAM); k.box('plaster', -0.44, 2.37, -0.44, 0.88, 0.1, 0.88, '#d9cda8'); k.box('plaster', -0.28, 2.47, -0.28, 0.56, 0.1, 0.56, CREAM);
  k.tube('metal', [[0, 2.57, 0], [0, 2.85, 0]], 0.03, IRON, 6); k.box('glass', -0.1, 2.88, -0.1, 0.2, 0.28, 0.2, '#d8d3bd'); for (const x of [-0.12, 0.1]) for (const z of [-0.12, 0.1]) k.box('metal', x, 2.85, z, 0.022, 0.33, 0.022, IRON); turned(k, 'metal', 0, 3.17, 0, [[0.18, 0], [0.12, 0.07], [0.03, 0.16], [0.001, 0.22]], IRON, 8); k.box('metal', -0.13, 2.83, -0.13, 0.26, 0.03, 0.26, IRON);
}
/** Wrought iron leaf: bars with rings and scrolls between two rails, higher towards the pier. */
function iron(k, L, plate) {
  k.box('metal', 0, 0.12, -0.02, L, 0.05, 0.04, IRON); k.box('metal', 0, 1.05, -0.02, L, 0.05, 0.04, IRON); k.box('metal', 0, 0.36, -0.015, L, 0.03, 0.03, IRON); for (const x of [0, L - 0.05]) k.box('metal', x, 0.06, -0.025, 0.05, x ? 1.75 : 2.05, 0.05, IRON); const top = (x) => 1.95 + 0.3 * (1 - x / L) ** 2; for (let x = 0.12; x < L - 0.08; x += 0.115) k.box('metal', x, 0.12, -0.009, 0.018, top(x) - 0.12, 0.018, IRON); for (let x = 0.12; x < L - 0.08; x += 0.115) { const g = new THREE.ConeGeometry(0.022, 0.13, 5); g.translate(x, top(x) + 0.075, 0); k.add('metal', g, '#c9a24a'); } k.tube('metal', Array.from({ length: 7 }, (_, i) => [L * i / 6, top(L * i / 6), 0]), 0.02, IRON, 5);
  for (const y of [0.7, 1.42]) for (let x = 0.25; x < L - 0.2; x += 0.4) { const r = 0.13; k.tube('metal', Array.from({ length: 9 }, (_, i) => [x + Math.cos(i * 0.785) * r, y + Math.sin(i * 0.785) * r, 0.012]), 0.011, IRON, 4); k.tube('metal', [[x + 0.2, y - 0.2, 0.012], [x + 0.13, y - 0.06, 0.012], [x + 0.22, y + 0.05, 0.012], [x + 0.17, y + 0.19, 0.012]], 0.009, IRON, 4); } if (plate) k.box('metal', L * 0.35, 0.62, 0.02, L * 0.3, 0.55, 0.012, '#2b2d30');
}
/** Red brick with a cream coping; panels: cream frames round sunk fields. */
function brick(k, P, h) { for (let i = 1; i < P.length; i++) { const L = on(k, P[i - 1], P[i], H(...P[i - 1]) + 0.05); k.box('conc', -0.04, -0.5, -0.12, L + 0.08, h + 0.5, 0.24, BRICK); for (let y = 0.1; y < h; y += 0.115) k.box('conc', 0, y, 0.12, L, 0.015, 0.006, '#d2a08f'); k.box('plaster', -0.08, h, -0.18, L + 0.16, 0.13, 0.36, CREAM); } }

function gate(k, S) {
  const { a, b } = GATE1, L = dist(a, b), yaw = Math.atan2(b[1] - a[1], b[0] - a[0]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; pier(k, a, yaw); pier(k, b, yaw);
  // both leaves stand open towards the hill, laid back against the brick on both sides ([drive] in aloysius.campus.data.js, 2:12 to 2:14, November 2025; in May 2025 they were folded into the campus [C9])
  const out = [u[1], -u[0]]; for (const [p, q, plate] of [[a, [a[0] - u[0] * 2.2 + out[0] * 0.35, a[1] - u[1] * 2.2 + out[1] * 0.35], true], [b, [-0.15, -386.75], false]]) { const f = [p[0] + (p === a ? -u[0] * 0.3 : 0) + out[0] * 0.42, p[1] + (p === a ? -u[1] * 0.3 : 0) + out[1] * 0.42]; on(k, f, q, H(...f)); iron(k, 2.05, plate); }
  // left of it a brick panel and the grey pillar with the blue sign and a white notice sheet [C9]
  const at = (d) => [a[0] - u[0] * d, a[1] - u[1] * d]; brick(k, [at(2.1), at(0.4)], 1.55); { const p = at(2.5); k.frame(p[0], H(...p), p[1], yaw + Math.PI); k.box('plaster', -0.42, -0.5, -0.25, 0.84, 2.65, 0.5, GREY); k.box('plaster', -0.48, 2.15, -0.31, 0.96, 0.1, 0.62, CREAM); S.add(k.m, -0.36, 1.35, 0.262, 0.72, 0.5, { t: 'GATE 1', bg: '#27539c', unlit: true }); k.box('paint', -0.16, 0.85, 0.255, 0.3, 0.42, 0.006, '#e9e8e2'); }
  // yellow barrier on wheels, pushed aside before the pillar
  { const p = [-5.4, -384], M = on(k, p, [-4.1, -382.9], H(...p) + 0.03); void M; k.box('paint', 0, 0.62, 0, 1.6, 0.36, 0.03, '#d9b02c'); S.add(k.m, 0.06, 0.65, 0.035, 1.48, 0.3, { t: 'NO PARKING', bg: '#d9b02c', fg: '#23211c', unlit: true }); for (const x of [0.04, 1.56]) { k.tube('metal', [[x, 0.08, 0.28], [x, 1.05, 0], [x, 0.08, -0.28]], 0.022, '#c79a2b', 5); for (const z of [0.28, -0.28]) turned(k, 'dark', x, 0, z, [[0.001, 0], [0.05, 0.02], [0.05, 0.08], [0.001, 0.1]], '#1c1c1d', 8); } k.box('metal', 0, 1.03, -0.02, 1.6, 0.045, 0.045, '#c79a2b'); }
  // guard cabin of brick with a flat cream roof, a white plastic chair beside its door ([drive] 2:08 to 2:11). That both stand at the mouth of the gate is seen; the exact spot and the size are ESTIMATED
  { const c = [-7.9, -381.9], d = [-6.7, -383.4], W = on(k, d, c, H(...c) + 0.03); k.box('conc', 0, -0.4, -1.8, W, 2.7, 1.8, BRICK); for (let y = 0.1; y < 2.25; y += 0.115) k.box('conc', 0, y, 0, W, 0.015, 0.006, '#d2a08f'); k.box('plaster', -0.25, 2.3, -2.05, W + 0.5, 0.16, 2.3, CREAM); k.box('plaster', -0.17, 2.46, -1.97, W + 0.34, 0.05, 2.14, '#cfc3a2');
    k.box('dark', 0.14, 0, 0.008, 0.72, 2, 0.02, '#2c2a28'); k.box('wood', 0.1, 0, 0.02, 0.05, 2.05, 0.05, '#6d4631'); k.box('wood', 0.85, 0, 0.02, 0.05, 2.05, 0.05, '#6d4631'); k.box('plaster', 1.05, 1, 0.008, 0.7, 0.9, 0.05, CREAM); k.box('glass', 1.1, 1.05, 0.05, 0.6, 0.8, 0.02, '#39444a'); for (const x of [1.25, 1.4, 1.55]) k.box('metal', x, 1.05, 0.08, 0.02, 0.8, 0.02, IRON);
    const P = '#e9e9e4', x = 1.25, z = 0.6; k.box('paint', x, 0.42, z, 0.46, 0.035, 0.44, P); for (const [u, v] of [[0.02, 0.02], [0.4, 0.02], [0.02, 0.38], [0.4, 0.38]]) k.box('paint', x + u, 0, z + v, 0.04, 0.42, 0.04, P); for (const u of [0.02, 0.13, 0.24, 0.35]) k.box('paint', x + u, 0.45, z + 0.01, 0.08, 0.42, 0.03, P); k.box('paint', x + 0.01, 0.84, z, 0.44, 0.06, 0.04, P); for (const u of [0, 0.42]) k.box('paint', x + u, 0.62, z + 0.02, 0.045, 0.03, 0.4, P); }
  brick(k, [[1.9, -384.3], [1.35, -385.7], [0.6, -387.1], [-0.3, -388.3]], 1.6);
}
export const hardWay = (e, n) => { let r = false; for (let i = 0, j = TAR.length - 1; i < TAR.length; j = i++) if ((TAR[i][1] > n) !== (TAR[j][1] > n) && e < (TAR[j][0] - TAR[i][0]) * (n - TAR[i][1]) / (TAR[j][1] - TAR[i][1]) + TAR[i][0]) r = !r; return r; };
export function* way(kg, k, S, P) { void kg; void P; gate(k, S); yield null; }
