// Small plants and yard things of MG Road, as kinds of `things` (see mgroad.junc.js): clumps, bougainvillea, hanging roots of a fig, agave, planter, poles with cross arms, paved yards.
import * as THREE from 'three';
import { rr, rnd, pick } from '../textures.js';
import { bush, paving } from '../route/shape.js';
import { lvl, cyl } from './mgroad.kit.js';

/** Kinds of `things` in mgroad.data.js, see mgroad.junc.js. */
export const GREEN = {
  /** The other stems of a clump: sealing-wax palm or banana (of: 'musa'); the tallest one is a record in the list of trees. */
  suckers(k, S, { n = 6, H = 2.8, r = 0.5, of = 'sealing' }, P, e, m) { for (let i = 0; i < n; i++) { const a = i * 2.4 + rr(-0.3, 0.3), d = r * Math.sqrt((i + 0.6) / n), x = Math.cos(a) * d, y = Math.sin(a) * d; P.palm(e + x, m + y, H * rr(0.42, 0.98), [x * 0.5, y * 0.5], undefined, undefined, of); } },
  /** Bougainvillea: loose arching twigs with green leaves and paper-thin pink bracts. pts: along a wall, h = its height; without pts one bush. pot: a pot of clay below. */
  bougain(k, S, { pts, h = 0, r = 0.7, n = 5, c = ['#c8327e', '#d6458f', '#b52a6c', '#dd6aa2'], pot = false }, P, e, m) {
    const at = (i) => { if (!pts) return [e + rr(-0.15, 0.15), m + rr(-0.15, 0.15)]; const t = (i + rr(0.2, 0.8)) / n * (pts.length - 1) * 0.999, q = Math.floor(t), a = pts[q], b = pts[q + 1]; return [a[0] + (b[0] - a[0]) * (t - q), a[1] + (b[1] - a[1]) * (t - q)]; };
    for (let i = 0; i < (pts ? n : 1); i++) {
      const [x, y] = at(i), g = lvl(x, y) + h + (pot ? 0.42 : 0), R = r * rr(0.8, 1.25); if (pot) { k.frame(x, g - 0.42, y); cyl(k, 'conc', 0, 0, 0, 0.2, 0.42, '#97503c', 12, 0.27); }
      bush(P, x, g + (h ? -0.25 : 0), y, R, { h: R * 0.95, kind: 'vine', N: 24, size: 0.42, tone: 1.05 }); k.frame(x, g, y); for (let q = 0; q < 5; q++) { const a = rr(0, 6.28); k.tube('wood', [[0, -0.1, 0], [Math.cos(a) * R * 0.4, R * 0.8, Math.sin(a) * R * 0.4], [Math.cos(a) * R * 1.1, R * rr(0.4, 0.9), Math.sin(a) * R * 1.1]], 0.014, '#6d5a45', 4, 0.006); }
      const pos = [], col = [], C = new THREE.Color(); for (let q = 0; q < 210; q++) { const a = rr(0, 6.28), v = rr(-0.25, 1), w = Math.sqrt(1 - Math.min(1, v * v)), d = R * rr(0.82, 1.12), X = Math.cos(a) * w * d, Y = R * 0.55 + v * d * 0.62, Z = Math.sin(a) * w * d, z = rr(0.022, 0.042), t = rr(0, 6.28), u = rr(-1, 1); C.set(pick(c)).multiplyScalar(rr(0.8, 1.15)); for (let f = 0; f < 3; f++) { const b = t + f * 2.09; for (const [p, o] of [[b - 0.6, z], [b + 0.6, z], [b, z * 2.1]]) { pos.push(X + Math.cos(p) * o, Y + Math.sin(p) * o * u, Z + Math.sin(p) * o); col.push(C.r, C.g, C.b); } } }
      for (const back of [0, 1]) { const g2 = new THREE.BufferGeometry(), p = back ? pos.map((_, j) => { const t = Math.floor(j / 9) * 9, v = Math.floor((j - t) / 3), w = [0, 2, 1][v]; return pos[t + w * 3 + j % 3]; }) : pos; g2.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g2.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g2.computeVertexNormals(); k.add('paint', g2); }
    }
  },
  /** Thin roots hanging out of the crown of a fig, from y0 up to y1 metres, within r of the stem. */
  roots(k, S, { r = 3, y0 = 2.6, y1 = 6, n = 46 }, P, e, m) { const g = lvl(e, m), l = []; for (let i = 0; i < n; i++) { const a = rr(0, 6.28), d = Math.sqrt(rnd()) * r, s = rr(1, 2.4); l.push({ x: e + Math.cos(a) * d, y: Math.max(g + y0 + s * 0.5, g + y1 - rr(0, 1.4)), z: -m + Math.sin(a) * d, ry: rr(0, 6.28), s, w: rr(0.2, 0.45), c: rr(0.55, 0.95) }); } P.cards('root', l); },
  /** Agave: a rosette of stiff grey-green swords. */
  agave(k, S, { r = 0.55, n = 15, c = ['#7f9473', '#8ba07c', '#6f8566'] }, P, e, m) { k.frame(e, lvl(e, m), m); for (let i = 0; i < n; i++) { const a = i * 2.4, t = 0.3 + 0.65 * i / n, R = r * rr(0.85, 1.1), x = Math.cos(a), z = Math.sin(a); k.tube('paint', [[x * 0.05, 0.02, z * 0.05], [x * R * t * 0.6, R * (1.15 - t * 0.6), z * R * t * 0.6], [x * R * t * 1.1, R * (1.5 - t), z * R * t * 1.1]], 0.036 * r / 0.55, pick(c), 4, 0.004); } },
  /** Low planter with a white cap and a mixed row of plants. pts along its middle. */
  planter(k, S, { pts, h = 0.7, w = 0.6, c = '#9a8f80', cap = '#dcdad2' }, P) { for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), yaw = Math.atan2(b[1] - a[1], b[0] - a[0]), g = Math.max(lvl(...a), lvl(...b)); k.frame(a[0], g, a[1], yaw); k.box('plaster', 0, -0.4, -w / 2, L, h + 0.3, w, c); k.box('plaster', -0.06, h - 0.1, -w / 2 - 0.06, L + 0.12, 0.1, w + 0.12, cap); for (let s = 0.3; s < L; s += 0.55) { const e = a[0] + (b[0] - a[0]) * s / L, m = a[1] + (b[1] - a[1]) * s / L; bush(P, e, g + h, m, rr(0.28, 0.42), { h: rr(0.4, 0.95), kind: pick(['broad', 'flower', 'fine', 'banana']), N: 12, size: 0.42 }); } } },
  /** Line pole with n cross arms, and a bundle of cables coming down it. */
  crossarms(k, S, { n = 4, H = 8.6, bundle = false }) { k.tube('conc', [[0, -0.4, 0], [0, H, 0]], 0.14, '#9a968c', 8, 0.095); for (let i = 0; i < n; i++) { const y = H - 0.35 - i * 0.62; k.box('metal', -0.95, y, 0.1, 1.9, 0.09, 0.07, '#77756e'); for (const x of [-0.85, -0.32, 0.32, 0.85]) cyl(k, 'paint', x, y + 0.09, 0.135, 0.045, 0.16, '#6b3a2c', 7); } if (bundle) for (let i = 0; i < 7; i++) k.tube('dark', [[rr(-0.12, 0.12), H - 0.8, 0.16], [rr(-0.2, 0.2), H * 0.6, 0.2], [rr(-0.12, 0.12), 0.7, 0.18]], 0.02, '#1b1c1e', 4); },
  /** Blue water can left at the kerb. */
  can(k) { cyl(k, 'paint', 0, 0, 0, 0.14, 0.36, '#2f7fc0', 12); cyl(k, 'paint', 0, 0.36, 0, 0.13, 0.07, '#2a70ab', 12, 0.05); cyl(k, 'paint', 0, 0.43, 0, 0.05, 0.05, '#e9e9e6', 8); },
  /** Paved yard, laid on the ground. pts: its outline. */
  ground(k, S, { pts, c = '#a39b8d', mat = 'conc', lift = 0.03 }) { const [a, b, q, d] = pts; paving(k, mat, [a, b], [d, q], lift, c); },
  /** Three flag poles without flags. */
  flags(k) { for (const x of [-1.4, 0, 1.4]) { cyl(k, 'conc', x, 0, 0, 0.22, 0.35, '#d9d4c6', 10); k.tube('metal', [[x, 0.2, 0], [x, 7, 0]], 0.04, '#d4d6d4', 7, 0.025); } },
  /** White yard lamp with a curved arm. */
  curl(k, S) { k.tube('metal', [[0, 0, 0], [0, 4.6, 0], [0.25, 5.4, 0], [0.9, 5.55, 0], [1.25, 5.15, 0]], 0.045, '#e9e9e6', 7); k.box('paint', 1.1, 4.95, -0.12, 0.3, 0.2, 0.24, '#f0f0ec'); S.add(k.m, 1.12, 4.97, 0.13, 0.26, 0.16, { word: ' ', art: 'word', bg: '#f1f4f2', sharp: 0.12 }); },
};
