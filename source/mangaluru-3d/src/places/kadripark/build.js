// Kadri Park, the inside: models of the fountain, the flagpole, the arches, and of the paths and gardens round them, by hand from videos of 2024 to 2026, Street View of May 2025 and the view from the air (links in place.json), looked at 2026-12-30.
// Metres of the park (u, v): plan.js. Sizes of small things were read from one picture: ESTIMATED. What moves (flag, water) is in alive.js.
import * as THREE from 'three';
import { ball, at as turned } from '../../route/parts.js';
import { prism, paving, bush } from '../../route/shape.js';
import { groundHeight } from '../../terrain.js';
import { rr, pick, rnd, setSeed } from '../../surfaces.js';
import { cyl } from '../lcpairoad/kit.js';
import { strips, print } from '../georgefernandeschurch/kit.js';
import { at, ring, RING, WAYS, OUTER, INNER, BASINS, LEDGE, WATER, DEEP, POLE, PLATFORM, CABINET, JETS, GLOWS, BEDS, BENCHES, COURT, CROSS, GATEPOSTS, inside, U } from './plan.js';
import { station, tunnel } from './rails.js';
import { stage, sheds, sheds2, play, kiosk, old, white } from './outer.js';
import { RAILS, LAMPS, OWN, onWay } from './draw.js';
import { blocks } from './blocks.js';
import { YAW, STEEL, DARK, stand, facing, high, M2, lay, pieces, edge, block, bloom } from './kit.js';

const ORANGE = ['#c47a32', '#2f6a4c'], GREEN = ['#c9a53c', '#39664a'], CREAM = '#c4b394', BROWN = '#b07a55', RED = '#8a4538';

/** A line of the outline drawn in by its own distance on each side. */
const drawIn = (p, d) => { const N = p.length, L = p.map((a, i) => { const b = p[(i + 1) % N], l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, y = (b[1] - a[1]) / l, w = d.call ? d(i) : d; return [a[0] - y * w, a[1] + x * w, x, y]; }); return L.map((b, i) => { const a = L[(i + N - 1) % N], q = a[2] * b[3] - a[3] * b[2], t = ((b[0] - a[0]) * b[3] - (b[1] - a[1]) * b[2]) / q; return [a[0] + a[2] * t, a[1] + a[3] * t]; }); };

/** Bench of brown slats between iron sides, 1.8 m long. */
function slats(k) { for (const x of [0, 1.72]) { k.tube('metal', [[x, 0, 0.28], [x, 0.2, 0.2], [x, 0.42, 0.24], [x, 0.6, 0.3], [x, 0.62, 0.02], [x, 0.44, -0.18]], 0.022, '#26282a', 5); k.tube('metal', [[x, 0, -0.24], [x, 0.4, -0.16], [x, 0.86, -0.34]], 0.024, '#26282a', 5); } for (let i = 0; i < 5; i++) k.box('wood', -0.03, 0.42 + i * 0.002, 0.2 - i * 0.095, 1.78, 0.03, 0.08, '#c98f66'); for (let i = 0; i < 4; i++) k.box('wood', -0.03, 0.5 + i * 0.1, -0.2 - i * 0.04, 1.78, 0.078, 0.028, '#c98f66', [-0.36, 0, 0]); }
/** Square tub of brown bricks with a plant in it. */
function tub(k, P, u, v, s = 0.6, kind = 'fine') { stand(k, u, v, rr(-0.06, 0.06)); k.box('coursed', -s / 2, -0.05, -s / 2, s, 0.55, s, '#8a5f4a'); k.box('conc', -s / 2 - 0.03, 0.47, -s / 2 - 0.03, s + 0.06, 0.05, s + 0.06, '#8d7a68'); const [e, n] = at(u, v); bush(P, e, groundHeight(e, n) + 0.5, n, s * 0.75, { h: s * rr(1, 1.5), kind, N: 24, size: 0.42, tone: rr(0.9, 1.3) }); }

/** Ring, way in, arms, the path round the basins, with their kerbs. */
function paths(k) {
  const along = ([a, b, w]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = -(b[1] - a[1]) / l * w / 2, y = (b[0] - a[0]) / l * w / 2; return [[[a[0] + x, a[1] + y], [b[0] + x, b[1] + y]], [[a[0] - x, a[1] - y], [b[0] - x, b[1] - y]]]; }, turn = Array.from({ length: 129 }, (_, i) => i * Math.PI / 64);
  const inner = turn.map((t) => ring(t, -RING.w / 2)), outer = turn.map((t) => ring(t, RING.w / 2)), way = (u, v) => onWay(u, v, 0.05);
  const hex = blocks(k, 'hex'), slab = blocks(k, 'slab'); lay(k, slab, COURT, null, 0.035, RED, 2, 2.4); lay(k, hex, CROSS, null, 0.045, CREAM); paving(k, hex, M2(inner), M2(outer), 0.04, '#a89880', 0, 1.7);
  for (const [id, w] of Object.entries(WAYS)) { const [A, B] = along(id === 'gate' ? [[-0.5, 14.8], [-0.95, 39.2], w[2]] : id === 'south' ? [[-0.9, 40.6], [-1.6, 59.6], w[2]] : id === 'west' ? [[-13.5, 79], [-42.4, 78], w[2]] : id === 'east' ? [[10, 83.6], [41.6, 84], w[2]] : [[-1.4, 107.6], [-1.7, 115], w[2]]); lay(k, id === 'gate' ? hex : slab, [A[0], A[1], B[1], B[0]], null, 0.055, id === 'gate' ? CREAM : BROWN, 1.7); const gone = (u, v) => (Math.abs(((u - RING.u) / RING.a) ** 2 + ((v - RING.v) / RING.b) ** 2 - 1) < 0.082) || inside(OUTER, u, v) || v < 14.8; for (const L of [A, B]) edge(k, L, id === 'gate' ? GREEN : ORANGE, gone, id === 'gate' ? { h: 0.17, w: 0.22 } : {}); }
  edge(k, inner, GREEN, way); edge(k, outer, GREEN, way); for (const v of [11, 14.8]) edge(k, [[-24, v], [24, v]], GREEN, (u, w) => (w < 12 ? Math.abs(u) < 13 : way(u, w)));
  lay(k, slab, OUTER, INNER, 0.05, BROWN, 1.5); edge(k, [...OUTER, OUTER[0]], ORANGE, way); edge(k, [...INNER, INNER[0]], ORANGE, () => false);
  // dark lines across
  const X = [[[7.9, 78.6], [9.95, 78.6]], [[7.75, 86], [10.1, 86]], [[7.3, 91.6], [9.5, 91.8]], [[4.6, 67], [6.2, 67]], [[-7, 66], [-9.9, 66]], [[-7.2, 70.6], [-10.6, 70.6]], [[-11.4, 82.4], [-13.7, 82.4]], [[-11.8, 88.2], [-14, 88.2]], [[-7.5, 99.4], [-10.2, 99.4]], [[3.9, 99.4], [5.8, 99.4]], [[-4.6, 104.7], [-4.7, 107.6]], [[1, 105.4], [0.9, 108]], [[-4.6, 63], [-4.6, 59.4]], [[1.6, 63.6], [1.6, 59.7]]]; for (let u = -18; u > -41; u -= 5.2) X.push([[u, 80.1 + (u + 14) * 0.035], [u, 77.6 + (u + 14) * 0.035]]); for (let u = 15; u < 41; u += 5.2) X.push([[u, 82.4], [u, 85]]); for (let v = 45; v < 58; v += 5) X.push([[-2.4, v], [0.2, v]]);
  strips(k, X.map(([a, b]) => [at(...a), at(...b), 0.3, '#6f625a']));
}

/** The three basins: dark walls, ledge of grey granite, floor, still water, nozzles, lamps, the strip of light under the ledge. */
function basins(k) {
  for (const b of BASINS) {
    const wide = (i) => (b.shut.includes(i) ? 0.12 : LEDGE), I = drawIn(b.p, wide), W = drawIn(b.p, (i) => (b.shut.includes(i) ? 0 : 0.1)), low = Math.min(...b.p.map(([u, v]) => high(u, v) - 0.4), b.top - WATER - DEEP - 0.1);
    block(k, 'panel', W, I, low, b.top - 0.07, '#24272a'); block(k, 'panel', b.p, I, b.top - 0.07, b.top, '#7f8488'); block(k, 'dark', I, null, b.top - WATER - DEEP - 0.12, b.top - WATER - DEEP, '#22292b'); block(k, 'panel', I, null, b.top - WATER - 0.13, b.top - WATER - 0.1, '#38474a');
    b.p.forEach((p, i) => { if (b.shut.includes(i)) return; const q = b.p[(i + 1) % 4], l = Math.hypot(q[0] - p[0], q[1] - p[1]); stand(k, ...p, Math.atan2(q[1] - p[1], q[0] - p[0]), 0, b.top); k.box('lit', 0.1, -0.1, -0.09, l - 0.2, 0.025, 0.03, '#8a5a22'); for (let x = 1.5; x < l; x += 1.5) k.box('dark', x, 0.0004, -LEDGE, 0.006, 0.001, LEDGE, '#3b3f42'); });
  }
  const top = Object.fromEntries(BASINS.map((b) => [b.id, b.top - WATER])), pipe = (P, r = 0.03) => k.tube('metal', P, r, '#8d8f8c', 6);
  for (const j of JETS) { stand(k, j.u, j.v, 0, 0, top[j.b]); if (j.k === 'ball') continue; if (j.k === 'bell') { pipe([[0, -0.3, 0.1], [0, 0.42, 0.1]], 0.022); continue; } const m = j.k === 'column' ? 5 : 1; for (let i = 0; i < m; i++) { const a = i * 1.257, r = m > 1 ? 0.22 : 0; pipe([[Math.cos(a) * r, -0.4, Math.sin(a) * r], [Math.cos(a) * r, 0.09, Math.sin(a) * r]], 0.018); } if (m > 1) { const g = new THREE.TorusGeometry(0.24, 0.025, 6, 18); g.rotateX(Math.PI / 2); g.translate(0, -0.04, 0); k.add('metal', g, '#6f7371'); } else pipe([[-0.14, -0.06, 0], [0.14, -0.06, 0]], 0.014); }
  { const j = JETS.find((q) => q.k === 'ball'); stand(k, j.u, j.v, 0, 0, top.m); pipe([[0, -0.7, 0], [0, j.H, 0]], 0.045); ball(k, 'metal', 0, j.H, 0, 0.09, '#8d9294'); for (let i = 0; i < 110; i++) { const y = 1 - (i + 0.5) / 55, a = i * 2.39996, r = Math.sqrt(1 - y * y), d = [Math.cos(a) * r, y, Math.sin(a) * r]; k.tube('metal', [[0, j.H, 0], d.map((x, n) => x * j.r + (n === 1 ? j.H : 0))], 0.006, '#aab0b2', 3); } const g = new THREE.TorusGeometry(0.85, 0.022, 6, 32); g.rotateX(Math.PI / 2); g.translate(0, 0.16, 0); k.add('metal', g, '#8d8f8c'); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; pipe([[Math.cos(a) * 0.85, 0.14, Math.sin(a) * 0.85], [Math.cos(a) * 0.85, 0.3, Math.sin(a) * 0.85]], 0.014); if (i % 3 === 0) pipe([[0, 0.12, 0], [Math.cos(a) * 0.85, 0.16, Math.sin(a) * 0.85]], 0.014); } }
  for (const [b, u, v] of GLOWS) { stand(k, u, v, 0, 0, top[b]); cyl(k, 'dark', 0, -0.05, 0, 0.09, 0.1, '#1f2224', 10); cyl(k, 'lit', 0, 0.05, 0, 0.07, 0.012, '#ffcf86', 10); }
}

/** Bright steel: a thick rail on top, three thin ones below. */
function rails(k) { k.frame(); for (const r of RAILS) { const S = [0]; for (let i = 1; i < r.pts.length; i++) S.push(S[i - 1] + Math.hypot(r.pts[i][0] - r.pts[i - 1][0], r.pts[i][1] - r.pts[i - 1][1])); for (let i = 1; i < r.pts.length; i++) { const [a, b] = [r.pts[i - 1], r.pts[i]], n = Math.max(1, Math.round((S[i] - S[i - 1]) / 2)), q = (j) => { const e = a[0] + (b[0] - a[0]) * j / n, w = a[1] + (b[1] - a[1]) * j / n; return [e, groundHeight(e, w), -w]; }; for (let j = 0; j < n; j++) { const [p, z] = [q(j), q(j + 1)], up = (y) => [[p[0], p[1] + y, p[2]], [z[0], z[1] + y, z[2]]]; k.tube('metal', [[p[0], p[1] - 0.2, p[2]], [p[0], p[1] + r.h, p[2]]], 0.022, STEEL, 7); k.tube('metal', up(r.h), 0.032, STEEL, 8); for (const y of [0.22, 0.45, 0.68]) k.tube('metal', up(y), 0.009, STEEL, 5); } } } }

function lights(k) {
  for (const l of LAMPS) {
    k.frame(l.e, groundHeight(l.e, l.n), l.n, YAW); const H = l.H, tall = H > 20, r = tall ? 0.25 : H > 12 ? 0.13 : 0.075; k.tube('metal', [[0, -0.3, 0], [0, H, 0]], r, DARK, 14, r * 0.42); cyl(k, 'conc', 0, -0.2, 0, r * 2.4, 0.32, '#a19c92', 16); cyl(k, 'metal', 0, 0.12, 0, r * 1.8, 0.05, DARK, 16);
    const m = tall ? 6 : H > 12 ? 2 : 4, R = tall ? 0.95 : 0.55; if (tall) { const g = new THREE.TorusGeometry(R, 0.05, 8, 28); g.rotateX(Math.PI / 2); g.translate(0, H - 0.35, 0); k.add('metal', g, DARK); k.tube('metal', [[0, H, 0], [0, H + 1.7, 0]], 0.025, DARK, 5); }
    const m0 = k.m; for (let i = 0; i < m; i++) { const a = i * 2 * Math.PI / m + 0.4; k.m = m0; k.m = turned(k, 0, H - 0.35, 0, a); k.tube('metal', [[0, 0, 0], [0, 0, R]], 0.035, DARK, 6); k.box('metal', -0.26, -0.24, R, 0.52, 0.36, 0.16, '#33373a', [0.55, 0, 0]); k.box('lit', -0.22, -0.2, R + 0.13, 0.44, 0.28, 0.02, '#fff0d2', [0.55, 0, 0]); } k.m = m0;
  }
  stand(k, ...CABINET, 0.05); k.box('conc', -0.6, -0.2, -0.4, 1.2, 0.3, 0.8, '#a19c92'); k.box('paint', -0.5, 0.1, -0.3, 1, 1.45, 0.6, '#d3d5cf'); k.box('dark', -0.005, 0.18, 0.301, 0.01, 1.3, 0.004, '#6d706d'); k.box('metal', -0.54, 1.55, -0.34, 1.08, 0.05, 0.68, '#b9bbb6'); for (const x of [-0.42, 0.1]) for (let y = 0; y < 5; y++) k.box('dark', x, 1.2 + y * 0.05, 0.301, 0.32, 0.014, 0.004, '#8a8d89');
}

/** Beds, clipped bushes, the araucaria, benches, tubs, bin: the lawns round the fountain. */
function garden(k, P) {
  for (const [a, b, w, c] of BEDS) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 0.85); lay(k, 'conc', [[a[0], a[1] - w / 2], [b[0], b[1] - w / 2], [b[0], b[1] + w / 2], [a[0], a[1] + w / 2]], null, 0.03, '#6b4c38', 3); for (let i = 0; i <= n; i++) for (const s of [-0.28, 0.28]) { const t = i / n, u = a[0] + (b[0] - a[0]) * t + rr(-0.2, 0.2), v = a[1] + (b[1] - a[1]) * t + s * w + rr(-0.15, 0.15), r = rr(0.38, 0.58), h = rr(0.42, 0.62), [e, m] = at(u, v); bush(P, e, groundHeight(e, m), m, r, { h, kind: pick(['broad', 'fine']), N: 12, size: 0.4, tone: rr(0.85, 1.25) }); bloom(k, u, v, r, h, 13, c); } }
  for (const [u, v, r, h] of [[-3.6, 56.6, 0.55, 1.5], [1.4, 56.6, 0.55, 1.5], [-3.7, 50.4, 0.6, 1.1], [1.5, 50.2, 0.6, 1.1], [-3.4, 44.6, 0.6, 1.1], [1.7, 44.4, 0.6, 1.1], [-9.4, 56.8, 0.7, 1], [6.4, 57.4, 0.7, 1], [12.2, 86.6, 0.6, 1.1], [-16, 76.2, 0.6, 1.1], [-15.8, 81.6, 0.6, 1.1], [12.4, 80.8 - 2.6, 0.55, 1.2]]) { const [e, n] = at(u, v), y = groundHeight(e, n); for (let q = 0.18; q < h; q += 0.3) bush(P, e, y + q - 0.18, n, r * (h > 1.3 ? 1 : 1 - 0.5 * (2 * q / h - 1) ** 2), { h: 0.34, kind: 'fine', N: 26, size: 0.3, tone: rr(0.6, 0.72) }); }
  for (const [u, v, c, z] of [[8, 58.2, 'pink', 1.5], [-11.4, 57.8, 'orange', 1.4], [12.4, 74.4, 'pink', 1.6], [12.8, 91.4, 'red', 1.3], [-16.6, 92, 'pink', 1.5], [-13, 68, 'orange', 1.3], [9.2, 100.4, 'pink', 1.4]]) { const [e, n] = at(u, v); bush(P, e, groundHeight(e, n), n, z * 0.62, { h: z * 0.8, kind: 'broad', N: 34, size: 0.42, tone: 0.95 }); bloom(k, u, v, z * 0.72, z * 0.9, 60, c); }
  for (const t of OWN) { const y = groundHeight(t.e, t.n), H = t.map.height_m; k.frame(t.e, y, t.n); k.tube('bark', [[0, -0.2, 0], [0.05, H * 0.5, 0], [0, H, 0]], 0.17, '#a08c78', 9, 0.03); for (let q = 0; q < 12; q++) { const h = H * (0.2 + 0.068 * q), l = 2.5 * (1 - q / 13), m = 6; for (let i = 0; i < m; i++) { const a = i * 2 * Math.PI / m + q * 0.5 + rr(-0.12, 0.12), c = Math.cos(a), s = Math.sin(a); k.frame(t.e, y, t.n); k.tube('bark', [[0, h, 0], [c * l * 0.5, h - 0.08, s * l * 0.5], [c * l, h + 0.12, s * l]], 0.028, '#6d5c4c', 4, 0.01); for (let z = 0.35; z < 1.05; z += 0.22) bush(P, t.e + c * l * z, y + h - 0.12, t.n - s * l * z, 0.3 + 0.12 * (1 - z), { h: 0.16, kind: 'fine', N: 4, size: 0.62, tone: 0.55 }); } } }
  for (const [u, v, x, y] of BENCHES) { facing(k, u, v, x, y); k.m = turned(k, -0.86, 0, 0); slats(k); } for (const [u, v] of [[13.4, 79.2], [13.4, 82.2], [-17.2, 80.9], [-17.2, 84], [8.8, 65.2], [8.8, 68], [-11.8, 63.2], [-11.8, 66], [-3.9, 37], [2.3, 37], [-4, 33.4], [2.2, 33.6], [-7.7, 16.4]]) tub(k, P, u, v, 0.6, pick(['fine', 'broad']));
  for (let u = -61; u < 62; u += 2.5) for (const v of [160.5, 163]) { const a = u + rr(-0.8, 0.8), b = v + rr(-0.8, 0.8) + (u < 0 ? -u * 0.02 : 0), [e, n] = at(a, b), r = rr(1.3, 2.1); bush(P, e, groundHeight(e, n), n, r, { h: r * rr(0.9, 1.3), kind: pick(['broad', 'fine', 'broad']), N: 20, size: 0.8, tone: rr(0.7, 1) }); } // the green behind the fence of NH 66
  stand(k, 7.8, 98.6); cyl(k, 'paint', 0, 0.2, 0, 0.24, 0.72, '#3c9a72', 14, 0.33); cyl(k, 'metal', 0, -0.05, 0, 0.05, 0.4, DARK, 8); const g = new THREE.TorusGeometry(0.33, 0.025, 6, 20); g.rotateX(Math.PI / 2); g.translate(0, 0.92, 0); k.add('paint', g, '#2f7a5a');
}

/** Three basins one below the other, the paths and lawns round them. */
export function kdpfountain(k, S, b, h0, P) { setSeed(8821); paths(k); basins(k); rails(k); lights(k); garden(k, P); }

/** White pole on a floor of squares. The flag: alive.js. */
export function kdpflagpole(k) {
  setSeed(8822); const G = high(POLE.u, POLE.v), P = PLATFORM.p, up = PLATFORM.up, H = POLE.top - G; prismOn(k, P, up);
  { const q = 0.62, n = [Math.round(8.4 / q), Math.round(5 / q)]; stand(k, P[0][0] + 0.12, P[0][1] + 0.15); for (let i = 0; i < n[0]; i++) for (let j = 0; j < n[1]; j++) k.box('conc', i * q, up - 0.004, -(j + 1) * q, q - 0.008, 0.012, q - 0.008, (i + j) % 2 ? '#c9c6bb' : '#7f8283'); }
  stand(k, POLE.u, POLE.v); k.tube('paint', [[0, 0, 0], [0, H, 0]], POLE.r, '#e9e9e6', 26, POLE.r2, 6); cyl(k, 'paint', 0, up, 0, POLE.r * 1.55, 0.07, '#dcdcd8', 26); for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7; cyl(k, 'metal', Math.cos(a) * POLE.r * 1.34, up + 0.06, Math.sin(a) * POLE.r * 1.34, 0.035, 0.1, '#8f9496', 6); } for (const y of [11.8, 23.6, 35.4, 47.2, 59]) { const r = POLE.r + (POLE.r2 - POLE.r) * y / H; cyl(k, 'paint', 0, y, 0, r + 0.008, 0.05, '#cfd0cc', 26); } cyl(k, 'metal', 0, H, 0, 0.3, 0.16, '#b9bcbc', 18); ball(k, 'metal', 0, H + 0.42, 0, 0.32, '#c9b06a'); k.box('metal', -0.17, up + 0.6, POLE.r - 0.05, 0.34, 0.6, 0.12, '#c9cbc8');
  stand(k, 1.9, 116.7); k.box('panel', -0.9, 0, -0.55, 1.8, 0.62, 1.1, '#1b1d1f'); k.box('panel', -0.95, 0.62, -0.6, 1.9, 0.05, 1.2, '#24272a');
  const B = pieces([[P[3][0] + 0.15, P[3][1]], [P[0][0] + 0.15, P[0][1] + 0.2], [-3.3, P[0][1] + 0.2]], 1.6, () => false).concat(pieces([[-0.2, P[1][1] + 0.1], [P[1][0] - 0.15, P[1][1] + 0.1], [P[2][0] - 0.15, P[2][1]]], 1.6, () => false)); for (const L of B) L.forEach(([u, v], i) => { stand(k, u, v, 0, up); cyl(k, 'metal', 0, 0, 0, 0.05, 0.78, STEEL, 12); ball(k, 'metal', 0, 0.8, 0, 0.065, STEEL); if (i) { const a = at(...L[i - 1]), b = at(u, v), ya = groundHeight(...a) + up + 0.66, yb = groundHeight(...b) + up + 0.66; k.frame(); k.tube('metal', [0, 0.25, 0.5, 0.75, 1].map((t) => [a[0] + (b[0] - a[0]) * t, ya + (yb - ya) * t - 0.9 * t * (1 - t), -(a[1] + (b[1] - a[1]) * t)]), 0.012, '#aab0b2', 4); } });
}
const prismOn = (k, P, up) => { const y = high(...P[0]); stand(k, ...P[0], 0, 0, y); prism(k, 'conc', P.map(([u, v]) => [u - P[0][0], -(v - P[0][1])]), -0.7, up - 0.005, '#a7a49b'); };

/** The main gate as the videos show it on open days: two black leaves, arched and spiked, with a row of rings; the left one wide open, the right one half. Pillars of brown stone with lamps. */
function gate(k) {
  const [L, R] = GATEPOSTS, w = Math.hypot(R[0] - L[0], R[1] - L[1]), y = Math.max(high(...L), high(...R)), a0 = Math.atan2(R[1] - L[1], R[0] - L[0]), l = w / 2 - 0.03, C = '#1d1f21';
  for (const [p, s] of [[L, -1], [R, 0]]) { stand(k, ...p, a0, 0, y); k.box('coursed', s * 0.75, -0.5, -0.38, 0.75, 3.1, 0.76, '#94604e'); k.box('conc', s * 0.75 - 0.06, 2.6, -0.44, 0.87, 0.12, 0.88, '#6f6660'); k.tube('metal', [[s * 0.75 + 0.375, 2.7, 0], [s * 0.75 + 0.375, 2.95, 0]], 0.03, C, 6); k.box('metal', s * 0.75 + 0.14, 2.92, -0.06, 0.47, 0.3, 0.12, '#34383b', [0.35, 0, 0]); k.box('lit', s * 0.75 + 0.17, 2.95, 0.07, 0.41, 0.24, 0.01, '#fff0d2', [0.35, 0, 0]); }
  for (const [p, turn] of [[L, a0 + 1.62], [R, a0 + Math.PI - 1.0]]) { stand(k, ...p, turn, 0.07, y); const top = (x) => 2.02 + 0.42 * Math.sin(Math.PI / 2 * x / l); for (const x of [0.02, l - 0.04]) k.box('metal', x, 0, -0.025, 0.05, top(x), 0.05, C); for (const h of [0.03, 0.95, 1.62, 1.92]) k.box('metal', 0.02, h, -0.02, l - 0.04, 0.04, 0.04, C); k.tube('metal', Array.from({ length: 9 }, (_, i) => [l * i / 8, top(l * i / 8), 0]), 0.024, C, 6);
    for (let x = 0.13; x < l - 0.06; x += 0.115) { k.box('metal', x, 0.05, -0.01, 0.02, top(x) - 0.03, 0.02, C); const g = new THREE.ConeGeometry(0.024, 0.13, 5); g.translate(x + 0.01, top(x) + 0.07, 0); k.add('metal', g, C); } for (let x = 0.2; x < l - 0.1; x += 0.29) { const g = new THREE.TorusGeometry(0.125, 0.013, 5, 16); g.translate(x, 1.79, 0); k.add('metal', g, C); } }
}

/** Bows over the way in, and what stands on both sides of it inside the main gate. */
export function kdparches(k, S, b, h0, P) {
  setSeed(8823); gate(k); const C = '#46544d';
  for (const [v, top] of [[24.6, 4], [30.8, 3.6]]) { stand(k, -0.75, v); const bow = (r, z, y) => Array.from({ length: 13 }, (_, i) => { const t = i / 12, a = Math.PI * t; return [-Math.cos(a) * r, 1.9 + Math.sin(a) * (top - 1.9 + y), z]; }); for (const z of [-0.2, 0.2]) { k.tube('metal', [[-3.4, -0.2, z], ...bow(3.4, z, 0), [3.4, -0.2, z]], 0.028, C, 6); } const Q = bow(3.4, 0, 0); for (const q of Q) k.tube('metal', [[q[0], q[1], -0.2], [q[0], q[1], 0.2]], 0.014, C, 5); for (const s of [-3.4, 3.4]) { const [e, n] = at(-0.75 + s, v); for (let y = 0; y < 2.2; y += 0.5) bush(P, e, groundHeight(e, n) + y, n, 0.42, { h: 0.5, kind: 'vine', N: 12, size: 0.4, tone: 1 }); } }
  // spokes on a post, and the pale stone with a dark plate below it
  stand(k, -10.6, 16, 0.2); k.tube('metal', [[0, -0.2, 0], [0, 5, 0]], 0.06, '#aeb6ba', 9, 0.045); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + 0.12; k.tube('metal', [[0, 2.9, 0.05], [Math.cos(a) * 1.3, 2.9 + Math.sin(a) * 1.3, 0.05]], 0.022, '#c3c9cc', 5); } ball(k, 'metal', 0, 2.9, 0.05, 0.11, '#c3c9cc'); k.box('plaster', -0.8, -0.1, 0.5, 1.15, 1.7, 0.4, '#d9d8cb'); k.box('plaster', -0.88, 1.6, 0.44, 1.31, 0.1, 0.52, '#c4c3b4'); k.box('panel', -0.64, 0.45, 0.9, 0.83, 0.95, 0.02, '#23272b');
  // boards of cream stone with eight corners on dark posts
  for (const [u, v, t] of [[-8.2, 15.4, 0.22], [8.6, 15.8, -0.25]]) { stand(k, u, v, t); for (const x of [-0.85, 0.85]) k.box('wood', x - 0.09, -0.2, -0.1, 0.18, 2.35, 0.18, '#3d3934'); const o = [[-1.3, 1.25], [-0.85, 0.92], [0.85, 0.92], [1.3, 1.25], [1.3, 1.6], [0.85, 2.02], [-0.85, 2.02], [-1.3, 1.6]], s = new THREE.Shape(o.map(([x, y]) => new THREE.Vector2(x, y))), g = new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: false }); g.translate(0, 0, 0.09); k.add('conc', g, '#d5c79a'); print(k, -0.72, 1.86, 1.4, 6, '#4f4a3c', 0.162, 0.075); }
  for (const [u, v, w, t] of [[-6.9, 14.9 + 0.4, 1, 0.15], [-4, 15.4, 0.8, 0.05]]) { stand(k, u, v, t); for (const x of [-w / 2 + 0.06, w / 2 - 0.06]) k.box('metal', x - 0.02, -0.2, -0.03, 0.04, 1.7, 0.04, '#7a8a86'); k.box('paint', -w / 2, 1, 0, w, 0.5, 0.03, '#c9a53c'); k.box('paint', -w / 2 + 0.03, 1.03, 0.03, w - 0.06, 0.44, 0.012, '#24626b'); print(k, -w / 2 + 0.08, 1.38, w - 0.18, 3, '#d9e2df', 0.044, 0.07); }
  // shrubs of the two beds
  for (let i = 0; i < 46; i++) { const s = i % 2 ? 1 : -1, u = s * rr(4.4, 14), v = rr(16.8, 23), [e, n] = at(u, v), r = rr(0.5, 1.05); if (Math.hypot(u + 10.6, v - 16) < 1.8 || Math.hypot(u + 6.8, v - 18) < 2) continue; bush(P, e, groundHeight(e, n), n, r, { h: r * rr(0.9, 1.5), kind: pick(['broad', 'fine', 'broad']), N: 20, size: 0.5, tone: rr(0.75, 1.15) }); if (rnd() < 0.4) bloom(k, u, v, r, r * 1.1, 24, pick(['red', 'orange', 'pink'])); }
  for (let v = 17; v < 37; v += 1.5) for (const s of [-1, 1]) { if (rnd() < 0.25) continue; const u = -0.75 + s * rr(3.5, 4.1), [e, n] = at(u, v + rr(-0.4, 0.4)); bush(P, e, groundHeight(e, n), n, rr(0.35, 0.6), { h: rr(0.4, 0.8), kind: pick(['broad', 'fine', 'vine']), N: 14, size: 0.42, tone: rr(0.8, 1.2) }); }

}

/** Track, platform and the wood round it; and the tunnel: rails.js. The outer parts of the park: outer.js. */
export function kdpstation(k, S, b, h, P) { station(k, S, b, h, P); }
export function kdptunnel(k, S, b, h, P) { tunnel(k, S, b, h, P); }
export function kdpsheds(k, S, b, h, P) { sheds(k, P); }
export function kdpsheds2(k) { sheds2(k); }
export function kdpgreen(k, S, b, h, P) { play(k, P); }
export function kdpkiosk(k) { kiosk(k); }
/** With it what the street outside has in its records, but only plainly, because from there one sees its back: the stage (kpmstage) and the small white house (kpmsmall). */
export function kdpold(k, S, b, h, P) { old(k); white(k); stage(k, P); }
