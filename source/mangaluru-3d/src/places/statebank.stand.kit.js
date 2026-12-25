// What the parts of the bus stand share: shapes that are drawn once and set down many times, and frames that follow falling ground.
import * as THREE from 'three';
import { Kit } from '../kit.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { place } from '../reveal.js';
import { groundHeight } from '../terrain.js';
import { RICH } from '../lean.js';
import { BOARDS } from '../buildings.js';
import { AXES, PLATFORM, FISH } from './statebank.stand.data.js';

const white = new THREE.Color('#fff'), O = new THREE.Vector3();
const PATCH = 26; // metres: copies with a reach of their own stand together in patches of this size, so that the far ones can go while the near ones stay
/** Drawn only while the eye is `from` to `reach` metres from the nearest of them (reach 0: however far), and their shadows only within `shade` metres: under a roof nobody sees those from further off. At the level full everything is drawn, in its first shape. */
function afar(I, from, reach, shade) {
  const all = I.count, b = I.boundingSphere, off = (cam) => O.setFromMatrixPosition(cam.matrixWorld).distanceTo(b.center) - b.radius;
  I.onBeforeRender = (r, s, cam) => { const d = Math.max(0, off(cam)); I.count = RICH.on ? (from ? 0 : all) : d < from || (reach && d >= reach) ? 0 : all; }; I.onBeforeShadow = (r, o, cam) => { I.count = !RICH.on && off(cam) > shade ? 0 : all; }; I.onAfterRender = I.onAfterShadow = () => { I.count = all; };
}
/** Repeated shapes. shape(name, f, { reach, shade, lite }): f draws it once with a kit of its own, at the origin; reach and shade: metres up to which it is drawn and throws a shadow; lite: [metres, f], the same shape with fewer corners from there on. put(name, matrix, colour) sets one down; the colour is laid over the shape's own.
 *  They are handed over together with the palms and trees of the square (P.palms.draw), so a group needs no scene. Walkers pass through them: whatever has to stop somebody is drawn with the ordinary kit or gets a plain box there. */
export function repeats(k, P) {
  const S = new Map(), draw = P.palms.draw;
  P.palms.draw = (root) => { draw(root); for (const [name, s] of S) { if (!s.at.length) continue; for (const mat in s.bins) { const m = k.mats[mat].clone(); m.userData = { ...k.mats[mat].userData }; if (mat === 'lit') BOARDS.push({ m, k: 2.2 }); /* tubes and bulbs burn after dark like the boards; src/main.js takes them off the list with their square */ const own = s.reach || s.lite || s.shade < Infinity, heaps = new Map(); for (const p of s.at) { const e = p[0].elements, key = own ? `${Math.floor(e[12] / PATCH)},${Math.floor(e[14] / PATCH)}` : ''; (heaps.get(key) || heaps.set(key, []).get(key)).push(p); }
    const g = mergeGeometries(s.bins[mat]), less = s.lite && mergeGeometries(s.less[mat]); for (const L of heaps.values()) for (const [geo, from, to] of less ? [[g, 0, s.lite[0]], [less, s.lite[0], s.reach]] : [[g, 0, s.reach]]) { const I = new THREE.InstancedMesh(geo, m, L.length); L.forEach(([q, c], i) => { I.setMatrixAt(i, q); I.setColorAt(i, c); }); I.name = `stand-${name}`; I.computeBoundingSphere(); root.add(place(I, 'street')); I.castShadow = s.shade > 0 && geo === g; if (own) afar(I, from, to, s.shade); } } s.at = []; } };
  return { shape(name, f, { reach = 0, shade = Infinity, lite = null } = {}) { const drawn = (q) => { const t = new Kit(k.mats); q(t); return t.bins; }; S.set(name, { bins: drawn(f), at: [], reach, shade, lite, less: lite && drawn(lite[1]) }); }, put(name, m, c) { S.get(name).at.push([m.clone(), c ? new THREE.Color(c) : white]); }, at(name, x, y, z, ry = 0, c, s = 1) { this.put(name, k.m.clone().multiply(new THREE.Matrix4().makeTranslation(x, y, z)).multiply(new THREE.Matrix4().makeRotationY(ry)).multiply(new THREE.Matrix4().makeScale(...(Array.isArray(s) ? s : [s, s, s]))), c); }, count: () => [...S].map(([n, s]) => [n, s.at.length]) };
}
/** Frame whose x runs from a to b ([e, h, n] each) and falls with it, while posts stay upright: sheared, not tilted. Returns its level length. */
export function run(k, a, b) {
  const x = b[0] - a[0], y = b[1] - a[1], z = -(b[2] - a[2]), L = Math.hypot(x, z) || 1; k.m = new THREE.Matrix4().makeBasis(new THREE.Vector3(x / L, y / L, z / L), new THREE.Vector3(0, 1, 0), new THREE.Vector3(-z / L, 0, x / L)).setPosition(a[0], a[1], -a[2]); return L;
}
/** Heights of points along a line, over the highest ground within `half` metres to its sides, eased so that nothing steps. */
export function crest(pts, u, half, up) { const h = pts.map(([e, n]) => Math.max(...[-half, -half / 2, 0, half / 2, half].map((q) => groundHeight(e - u[1] * q, n + u[0] * q)))), s = h.map((v, i) => Math.max(v, (h[Math.max(0, i - 1)] + v * 2 + h[Math.min(h.length - 1, i + 1)]) / 4)); return pts.map((p, i) => [p[0], s[i] + up, p[1]]); }
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** The platforms as they are drawn: way from north to south, half their width, length of the open north end, and the top of the tiles at every pair of posts as [e, height, n]. */
export const platforms = () => AXES.map(([A, B]) => { const L = Math.hypot(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], N = PLATFORM.bays, half = PLATFORM.wide / 2, [n0, n1] = PLATFORM.ends; return { u, half, long: L, top: crest([[A[0] - u[0] * n0, A[1] - u[1] * n0], ...Array.from({ length: N + 1 }, (_, i) => mix(A, B, i / N)), [B[0] + u[0] * n1, B[1] + u[1] * n1]], u, half, PLATFORM.lift) }; });
/** The nine halls of the fish market: at(x, z) with x along them from the north and z to the west, w = length of one, floor = height of each. */
export function halls() {
  const { a, b, halls: N, wide } = FISH, L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], w = L / N, H = wide / 2, at = (x, z) => [a[0] + u[0] * x + u[1] * z, a[1] + u[1] * x - u[0] * z];
  const low = Array.from({ length: N }, (_, i) => { let h = -99; for (const x of [0.2, 0.5, 0.8]) for (const z of [-H + 0.6, 0, H - 0.6]) h = Math.max(h, groundHeight(...at((i + x) * w, z))); return h + 0.07; }); return { L, u, w, H, at, yaw: Math.atan2(u[1], u[0]), floor: low.map((h, i) => Math.max(h, (h + (low[i - 1] ?? h) + (low[i + 1] ?? h)) / 3)) };
}
