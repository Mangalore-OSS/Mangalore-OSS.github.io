// The long white college building behind the painted wall between Hampankatta and the clock tower (`ctwhite`).
// Seen in one picture only: https://www.google.com/maps/@?api=1&map_action=pano&pano=iCcDZnR_SNWHUHxXMjMXEg&heading=130 (-383.1, -961.6), picture of May 2025, looked at on 24 December 2026.
// Its front runs along 164 degrees. Lengths and heights are read from that picture on the front line of the map: roof edge 13.9 m, sills 2.6 / 6.3 / 10.2 m over the road, tiled wing over the first 8.6 m, gable from 32 to 43 m, end hidden by crowns at about 71 m.
// ESTIMATED: depth, the back and the south end, the ground floor behind wall and bushes, everything the hoarding covers (9 to 15 m).
import * as THREE from 'three';
import { rr, pick, setSeed } from '../textures.js';
import { bush, plate, worldOf } from '../route/shape.js';
import { on, win } from '../route/parts.js';
import { near, cyl, streak, full } from './mgroad.kit.js';

/** Front line [e, n] from the north corner to the south end, depth. x below runs along it from the north corner. */
export const FRONT = [[-353.5, -958.3], [-333.5, -1027]], DEEP = 11.4, ROAD = 7.84;
const W = '#e9e8e2', T = '#dddcd5', GLASS = ['#39444a', '#46525a', '#2f393f', '#525d61'];

/** One window: dark hole, two or three leaves, thin sill. */
const pane = (k, x, y, w, h, z = 0) => { win(k, x, y, w, h, { z: z + 0.03, frame: '#b9b8b0', glass: pick(GLASS), nx: w > 1.4 ? 3 : 2 }); k.box('plaster', x - 0.08, y - 0.1, z, w + 0.16, 0.1, 0.16, T); };
/** Climbing plant on the wall, a narrow column of leaves from y0 to y1. */
const climber = (k, P, x, w, y0, y1) => { for (let y = y0, i = 0; y < y1; y += full ? 0.32 : 0.8, i++) for (let j = 0; j < 2; j++) { const [e, n] = worldOf(k, x + rr(-w, w) * (0.6 + 0.4 * Math.sin(y * 1.7 + x)), 0.35); bush(P, e, k.m.elements[13] + y, n, rr(0.35, 0.65), { h: rr(0.6, 1), N: 14, size: 0.36, kind: 'vine', tone: rr(0.8, 1.2) }); } };

export function college(k, S, P) {
  setSeed(6227); const L = on(k, FRONT[0], FRONT[1], ROAD), N = 8.6 /* tiled wing */, H = 12.9, G0 = 32.3, G1 = 43.4; void S;
  // walls, down to the falling ground at the south end; parapet band a little before the wall, flat roof
  k.box('plaster', 0, -6, -DEEP, N, 6 + 11.7, DEEP, W); k.box('plaster', N, -6, -DEEP, L - N, 6 + H, DEEP - 0.02, W);
  k.box('plaster', N, 12.4, -0.2, L - N, 1.5, 0.45, W); k.box('conc', N, 12.35, -0.15, L - N, 0.06, 0.38, '#a9a79e'); k.box('conc', N, 13.9, -0.24, L - N, 0.05, 0.52, '#bdbbb2'); for (const z of [-DEEP, -0.2]) k.box('plaster', N, H, z, L - N, 1, 0.16, W); for (const x of [N, L - 0.16]) k.box('plaster', x, H, -DEEP, 0.16, 1, DEEP, W);
  for (const y of [5, 8.95]) k.box('plaster', N, y, 0, L - N, 0.12, 0.07, T);
  // three rows of windows about 3.1 m apart; the first ones as measured, then on at the same step to the gable and beyond it
  for (let x = 9.9, i = 0; x + 1.8 < L; x += 3.08, i++) { if (x + 1.8 > G0 - 0.3 && x < G1 + 0.2) continue; for (const [y, h] of [[2.6, 1.8], [6.3, 2.1], [10.2, 1.95]]) pane(k, x, y, i % 3 === 1 ? 1.5 : 1.8, h); if (i % 4 === 2) cyl(k, 'metal', x + 2.45, 0, 0.12, 0.055, 13.4, '#c9c7bd', 8); }
  // gabled middle part: three tall openings between slim pillars, blue sign without its name, round window
  k.box('plaster', G0, -6, -0.4, G1 - G0, 6 + 15, 1.3, W); near(k, 0, 0, 0.9, 0, () => {
    const m = (G0 + G1) / 2, up = 2.5, h = 14.9; plate(k, 'plaster', [[G0, h], [G1, h], [m, h + up]], -0.25, 0, W);
    for (const s of [-1, 1]) { const w = (G1 - G0) / 2, a = Math.atan2(up, w), l = Math.hypot(up, w) + 0.5, g = new THREE.BoxGeometry(l, 0.1, 8.4); g.rotateZ(-s * a); g.translate(m + s * (w / 2 + 0.22), h + up / 2 + 0.02, -3.75); k.add('tile', g, '#a5563c'); const b = new THREE.BoxGeometry(l, 0.2, 0.06); b.rotateZ(-s * a); b.translate(m + s * (w / 2 + 0.22), h + up / 2 - 0.06, 0.46); k.add('wood', b, '#6b4a3c'); }
    k.box('dark', m - 2.3, 10.4, -0.02, 4.6, 3.1, 0.04, '#3a4247'); for (let i = 0; i < 4; i++) k.box('plaster', m - 2.45 + i * 1.53, 10.4, 0, 0.32, 3.1, 0.14, W); for (let i = 0; i < 3; i++) pane(k, m - 2.05 + i * 1.53, 10.5, 1.05, 2.8, 0.01);
    k.box('acp', m - 3.7, 9, 0.02, 7.4, 0.95, 0.12, '#2b56a8'); for (let i = 0; i < 13; i++) k.box('paint', m - 3.35 + i * 0.52, 9.3, 0.14, rr(0.2, 0.38), 0.34, 0.012, '#dfe5ee');
    for (const x of [m - 4.6, m - 0.9, m + 2.8]) { pane(k, x, 6.3, 1.8, 2.1); pane(k, x, 2.6, 1.8, 1.8); if (x !== m - 0.9) pane(k, x + 0.3, 10.4, 1.4, 1.8); }
    { const g = new THREE.CylinderGeometry(0.42, 0.42, 0.06, 22); g.rotateX(Math.PI / 2); g.translate(m, h + 0.95, 0.02); k.add('dark', g, '#59615f'); const r = new THREE.TorusGeometry(0.45, 0.06, 6, 24); r.translate(m, h + 0.95, 0.06); k.add('plaster', r, T); } });
  // wing at the north end under tiles: eave at 11.8 m, far overhang, upper floor plain with one tall window and a cooler; below it a pinkish front with a lean-to of sheet
  { const c = '#a5563c', x0 = -0.8, x1 = N + 0.5, z1 = 0.8, z0 = -DEEP - 0.8, zc = (z0 + z1) / 2, y = 11.75, up = 2.5, q = (x, h, z) => new THREE.Vector3(x, h, z), face = (...p) => { const g = new THREE.BufferGeometry(), I = p.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2], v = [], u = []; for (const i of I) { v.push(p[i].x, p[i].y, p[i].z); u.push(p[i].x + p[i].z, p[i].y * 1.8); } g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.computeVertexNormals(); k.add('tile', g, c); };
    const A = q(x0 + 0.5, y + up, zc), B = q(x1 - 1.2, y + up, zc); face(q(x0, y, z1), q(x1, y, z1), B, A); face(q(x1, y, z0), q(x0, y, z0), A, B); face(q(x0, y, z0), q(x0, y, z1), A); face(q(x1, y, z1), q(x1, y, z0), B); k.box('wood', x0, y - 0.1, z0, x1 - x0, 0.09, z1 - z0, '#5b4436'); k.box('wood', x0, y - 0.18, z1 - 0.05, x1 - x0, 0.2, 0.07, '#4d3a2f'); }
  pane(k, 2.6, 9.3, 1.1, 2.1); pane(k, 5.8, 9.3, 1.1, 2.1); k.box('metal', 0.9, 8.1, 0.05, 0.85, 0.6, 0.36, '#d6d5cf'); cyl(k, 'dark', 1.3, 8.4, 0.42, 0.01, 0.01, '#222', 6); { const g = new THREE.CylinderGeometry(0.22, 0.22, 0.03, 18); g.rotateX(Math.PI / 2); g.translate(1.24, 8.4, 0.42); k.add('dark', g, '#33383a'); }
  k.box('plaster', 3.5, 4.3, 0, N - 3.5, 4, 0.16, '#ddcfcc'); for (const x of [3.8, 5.6, 7.5]) pane(k, x, 6.6, 1.1, 1.7, 0.16); for (const x of [3.6, 5.2, 7.1, 8.5]) cyl(k, 'plaster', x, 4.3, 0.24, 0.05, 4, '#cbbdb9', 8); for (const x of [3.7, 6.2]) k.box('dark', x, 4.42, 0.16, 1.9, 0.12, 0.02, '#4d4846');
  { const g = new THREE.BoxGeometry(8.4, 0.05, 2.1); g.rotateX(0.2); g.translate(5, 4.02, 1); k.add('sheet', g, '#7c5a50'); for (const x of [1, 3.6, 6.2, 9]) k.box('metal', x, -0.6, 1.9, 0.07, 4.4, 0.07, '#7a746a'); k.box('dark', 1.2, 0.1, 0.01, 7.4, 3.3, 0.03, '#4b4742'); for (const x of [2, 4.4, 6.8]) k.box('paint', x, 0.2, 0.04, 1.2, 2.3, 0.05, '#a58a4a'); }
  // north end and back: plain windows, estimated
  near(k, 0, 0, 0, -Math.PI / 2, () => { for (const y of [2.9, 6.4]) for (const x of [-9.4, -5.6, -2.6]) near(k, 0, 0, 0, 0, () => pane(k, x, y, 1.2, 1.6)); });
  near(k, L, 0, -DEEP, Math.PI, () => { for (let x = 1.4; x + 1.8 < L; x += 3.08) for (const y of [2.6, 6.3, 10.2]) { if (y > 9 && x > L - N - 2) continue; pane(k, x, y, 1.7, 1.7); } });
  // on the roof: round black tank in a railing, creeper and the two columns of leaves on the front
  cyl(k, 'dark', 20.9, H, -2.6, 1.55, 2.2, '#232526', 26); { const g = new THREE.TorusGeometry(1.7, 0.025, 5, 28); g.rotateX(Math.PI / 2); g.translate(20.9, H + 2.75, -2.6); k.add('metal', g, '#7d807e'); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; k.box('metal', 20.9 + Math.cos(a) * 1.7, H + 2.1, -2.6 + Math.sin(a) * 1.7, 0.03, 0.66, 0.03, '#7d807e'); } }
  climber(k, P, 20.6, 0.8, 6.4, 13); climber(k, P, 22.6, 0.55, 10.6, 14.8); climber(k, P, 26.4, 0.9, 6, 12.9); for (let i = 0; i < 6; i++) { const [e, n] = worldOf(k, 15.2 + i * 0.7, -0.5); bush(P, e, ROAD + 13.7, n, 0.6, { h: 0.9, N: 18, size: 0.34, kind: 'vine', tone: rr(0.7, 1) }); }
  if (full) { streak(k, N, L, 13.85, 1.3, 0.27, L * 1.4, ['#a8a69c', '#8f8c82', '#c0beb4']); streak(k, N, L, 12.3, 6, 0.02, L * 1.2, ['#c4c2b8', '#b3b0a5', '#d0cec5']); streak(k, 0.2, N, 11.6, 3, 0.02, 14, ['#c4c2b8', '#b3b0a5']); }
}
