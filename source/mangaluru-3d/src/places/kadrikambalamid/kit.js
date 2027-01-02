// Small helpers for the models along Kadri Kambala Road between the clinic and the crossroads with Pinto's Lane. Nothing here says where something stands.
import * as THREE from 'three';
import { on } from '../../route/parts.js';
import { plate } from '../../route/shape.js';
import { damp, wash } from '../../route/weathering.js';
import { rr, pick, setSeed } from '../../surfaces.js';
import { groundHeight } from '../../terrain.js';
import { depth } from '../lcpairoad/kit.js';
import { roadAt } from './line.js';
export { saddle, disc, sheet, tiled, wood, ribbed, letters, leafy, TILES } from '../kadrikambalasouth/kit.js';

/** Sets the frame to the front of a house: x from left to right, y = height over the road before its middle. Returns the length of the front and the depth. */
export const begin = (k, b, seed) => { setSeed(seed); return [on(k, b.p[0], b.p[1], roadAt((b.p[0][1] + b.p[1][1]) / 2)), depth(b)]; };
export const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** f(a, b, i) for pieces of about `step` metres along a line of corners. */
export const along = (Q, step, f) => { let c = 0; for (let i = 1; i < Q.length; i++) { const m = Math.max(1, Math.round(Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]) / step)); for (let j = 0; j < m; j++, c++) f(mix(Q[i - 1], Q[i], j / m), mix(Q[i - 1], Q[i], (j + 1) / m), c); } };
/** Draws on both faces of a wall L long: f is called with the frame on one face, then on the other. */
export const faces = (k, L, f) => { const m = k.m; for (const s of [0, 1]) { if (s) k.m = m.clone().multiply(new THREE.Matrix4().makeTranslation(L, 0, 0)).multiply(new THREE.Matrix4().makeRotationY(Math.PI)); f(s); } k.m = m; };
/** Wall along a street that falls: body and cap run with the slope, piece by piece. top = fixed height of its upper edge over the sea instead of h over the ground. o.dirt: 0..1; o.f(L, dy, i) draws on each piece, whose ground rises by dy from left to right. */
export function slant(k, pts, h, { mat = 'plaster', c = '#ccc', th = 0.24, cap = null, capH = 0.08, over = 0.05, step = 3, dirt = 0.7, soot = '#4d4a40', moss = null, seed = 1, f = null } = {}) {
  along(pts, step, (a, b, i) => { const y0 = groundHeight(...a), dy = groundHeight(...b) - y0, L = on(k, a, b, y0), H = typeof h === 'function' ? [h(a) - y0, h(b) - y0] : [h, dy + h], lo = Math.min(...H) - Math.max(0, dy), up = Math.max(0, dy);
    plate(k, mat, [[0, -0.6], [L, dy - 0.6], [L, H[1]], [0, H[0]]], -th / 2, th / 2, c); if (cap) plate(k, mat === 'laterite' ? 'dark' : 'plaster', [[0, H[0]], [L, H[1]], [L, H[1] + capH], [0, H[0] + capH]], -th / 2 - over, th / 2 + over, cap);
    faces(k, L, (s) => { if (mat === 'plaster' && dirt) wash(k, 0, up, th / 2 + 0.004, L, lo, c, { mildew: dirt, splash: dirt, fade: 0.5, seed: seed + i, soot, blotch: dirt }); if (dirt > 0.5) damp(k, 0, Math.min(...H) - 0.01, th / 2 + 0.009, L, lo * 0.5, moss || soot, dirt * 0.6); void s; });
    f?.(L, dy, i, H); });
}
/** Wall grown over with small clipped leaves: a dark core and leaves on its faces and its top. */
export function ivy(k, P, pts, h, { th = 0.5, step = 1.5, tone = 1.15 } = {}) {
  along(pts, step, (a, b, i) => { const ya = groundHeight(...a), yb = groundHeight(...b), L = on(k, a, b, ya), H = typeof h === 'function' ? h(mix(a, b, 0.5)[1]) : h, dy = yb - ya; plate(k, 'plaster', [[0, -0.4], [L, dy - 0.4], [L, dy / 2 + H], [0, dy / 2 + H]], -th / 2, th / 2, '#3a5422');
    const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], o = [u[1], -u[0]], l = []; const put = (x, y, z, n) => l.push({ x: a[0] + u[0] * x + o[0] * z, y: ya + y, z: -(a[1] + u[1] * x + o[1] * z), n, s: rr(0.24, 0.4), c: tone * rr(0.72, 1.2) });
    for (const s of [1, -1]) { const N = new THREE.Vector3(o[0] * s, 0.25, -o[1] * s).normalize(), m = Math.round(L * H * (s > 0 ? 62 : 14)); for (let q = 0; q < m; q++) { const x = rr(0, L), y0 = dy * x / L; put(x, y0 + rr(0, 1) * (dy / 2 + H - y0), s * (th / 2 + rr(0, 0.05)), N.clone()); } } const up = new THREE.Vector3(0, 1, 0); for (let q = 0; q < L * 34; q++) put(rr(0, L), dy / 2 + H + rr(0, 0.06), rr(-th / 2, th / 2), up.clone());
    P.cards('broad', l); void i; });
}
/** Railing of thin upright bars along the slope: y0 above the ground. */
export const grille = (k, L, dy, y0, h, c, gap = 0.16) => { for (const q of [0.12, h - 0.08]) k.tube('metal', [[0, y0 + q, 0], [L, y0 + q + dy, 0]], 0.014, c, 4); for (let x = gap / 2; x < L; x += gap) k.box('metal', x - 0.008, y0 + dy * x / L, -0.008, 0.016, h + rr(-0.03, 0.03), 0.016, c); };
/** Creeper on a face: leaves about the points [x, y, z] of the frame, r across. */
export function creeper(k, P, pts, r, m, tone = 1) { const l = [], N = new THREE.Vector3(0, 0.25, 1).transformDirection(k.m); for (const [x, y, z] of pts) for (let i = 0; i < m; i++) { const v = new THREE.Vector3(x + rr(-r, r), y + rr(-r, r), z + rr(0, 0.12)).applyMatrix4(k.m); l.push({ x: v.x, y: v.y, z: v.z, n: N.clone(), s: rr(0.22, 0.42), c: tone * rr(0.75, 1.2) }); } P.cards('broad', l); }
/** Laterite as in the pictures, brighter than the dark weathered texture: f = how bright. */
export const brick = (f = 1) => new THREE.Color(1.95 * f, 1.22 * f, 1.03 * f);
export const shade = (c, f) => new THREE.Color(c).multiplyScalar(f).getStyle(), any = pick;
