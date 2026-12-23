// Things that stand in the way of a race: invented, only there while somebody races with them, never part of the real street.
// Which ones and where: src/game/content/things/*.json. A new kind is one more entry in KINDS: size [across, along] in metres for bumping into it, and its drawing.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), tint = new THREE.Color();
/** Collects coloured shapes in one mesh. x across, y up, z along the way the thing faces. Colours a little uneven, as things are that stand outside all year. */
class Pile {
  constructor(seed) { this.G = []; this.s = seed; }
  r() { return (this.s = (this.s * 16807) % 2147483647) / 2147483647; }
  put(g, c, m) { if (g.index) g = g.toNonIndexed(); if (m) g.applyMatrix4(m); const n = g.attributes.position.count, a = new Float32Array(n * 3), k = 0.9 + 0.18 * this.r(); tint.set(c).multiplyScalar(k); for (let i = 0; i < n; i++) tint.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); this.G.push(g); return this; }
  box(x, y, z, w, h, d, c, turn = 0) { return this.put(new THREE.BoxGeometry(w, h, d), c, new THREE.Matrix4().makeRotationY(turn).setPosition(x, y + h / 2, z)); }
  tube(a, b, t, c, t2 = t, n = 8, open = false) { const u = V(...a), v = V(...b), g = new THREE.CylinderGeometry(t2, t, u.distanceTo(v), n, 1, open), m = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), v.clone().sub(u).normalize())); return this.put(g, c, m.setPosition(u.add(v).multiplyScalar(0.5))); }
  ball(x, y, z, r, c, flat = 1, n = 8) { return this.put(new THREE.SphereGeometry(r, n, Math.max(4, n - 2)), c, new THREE.Matrix4().makeScale(1, flat, 1).setPosition(x, y, z)); }
  wheel(x, y, z, r, c) { const T = new THREE.Matrix4().makeRotationY(Math.PI / 2).setPosition(x, y, z); this.put(new THREE.TorusGeometry(r, 0.022, 7, 26), '#1d1d1e', T); this.put(new THREE.TorusGeometry(r - 0.025, 0.01, 5, 26), c, T); this.tube([x - 0.05, y, z], [x + 0.05, y, z], 0.03, '#6d6f70'); for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI; this.tube([x, y - Math.cos(a) * r, z - Math.sin(a) * r], [x, y + Math.cos(a) * r, z + Math.sin(a) * r], 0.0035, '#9a9c9c', 0.0035, 4); } return this; }
  /** The four-wheeled handcart sold from all over the coast: planks on a frame, bicycle wheels, a push bar. */
  cart(wood) { for (const x of [-0.42, 0.42]) for (const z of [-0.52, 0.52]) this.wheel(x, 0.33, z, 0.31, '#8c8f90'); for (const z of [-0.52, 0.52]) this.tube([-0.46, 0.33, z], [0.46, 0.33, z], 0.014, '#5b5d5e'); for (const x of [-0.34, 0.34]) { this.box(x, 0.66, 0, 0.05, 0.07, 1.56, '#5f4630'); for (const z of [-0.52, 0.52]) this.tube([x, 0.33, z], [x, 0.68, z], 0.016, '#5b5d5e'); } for (let i = 0; i < 8; i++) this.box(-0.415 + i * 0.1186, 0.73, 0, 0.112, 0.028, 1.6 - 0.03 * this.r(), wood); for (const x of [-0.47, 0.47]) this.box(x, 0.73, 0, 0.022, 0.1, 1.6, '#6d5136'); this.box(0, 0.73, 0.8, 0.94, 0.1, 0.022, '#6d5136'); for (const x of [-0.38, 0.38]) this.tube([x, 0.76, -0.78], [x, 0.98, -1.02], 0.014, '#5b5d5e'); return this.tube([-0.38, 0.98, -1.02], [0.38, 0.98, -1.02], 0.016, '#5b5d5e'); }
  /** One hand of bananas, hanging or lying: short bent fingers side by side. */
  hand(x, y, z, turn, ripe, hang) { const c = ripe > 0.72 ? '#8fa03a' : ripe > 0.18 ? '#e3b52c' : '#c99a2a'; for (let i = 0; i < 7; i++) { const a = turn + (i - 3) * 0.17, r = 0.05, P = [[0, 0], [0.08, 0.014], [0.142, 0.075]].map(([q, h]) => [x + Math.sin(a) * (r + q), y + (hang ? h - 0.02 : h * 0.6), z + Math.cos(a) * (r + q)]); for (let k = 0; k < 2; k++) this.tube(P[k], P[k + 1], [0.013, 0.019][k], c, [0.019, 0.006][k], 4, true); } return this.ball(x, y + 0.004, z, 0.045, '#6d6a35', 0.5, 5); }
  done(rough = 0.8) { const g = mergeGeometries(this.G); g.computeVertexNormals(); return [g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, side: THREE.DoubleSide })]; }
}
const posts = (p, h, c) => { for (const x of [-0.44, 0.44]) for (const z of [-0.74, 0.74]) p.tube([x, 0.74, z], [x, h + (z > 0 ? 0.06 : 0), z], 0.015, c, 0.013); };
/** Cloth over four posts, sagging between them. */
const cloth = (p, y, w, l, c, sag) => { const g = new THREE.PlaneGeometry(w, l, 10, 14).rotateX(-Math.PI / 2), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const u = (a.getX(i) / w) * 2, v = (a.getZ(i) / l) * 2, out = Math.max(Math.abs(u) - 0.86, 0) + Math.max(Math.abs(v) - 0.9, 0); a.setY(i, y + (v + 1) * 0.03 - sag * (1 - u * u) * (1 - v * v) - out * 1.1 + 0.008 * Math.sin(v * 9 + u * 5)); } p.put(g, c); };

export const KINDS = {
  'stall-banana': { name: 'Banana cart', size: [1.1, 2], draw() {
    const p = new Pile(71).cart('#94714a'); posts(p, 1.98, '#a98a56'); cloth(p, 1.98, 1.24, 1.84, '#2c62a8', 0.07); for (const x of [-0.4, 0, 0.4]) p.tube([x, 1.84, -0.76], [x, 1.9, 0.76], 0.012, '#a98a56');
    for (const x of [-0.4, 0, 0.4]) for (let i = 0; i < 3; i++) { const z = -0.5 + i * 0.5 + (p.r() - 0.5) * 0.12; if (p.r() < 0.14) continue; const n = 3 + Math.floor(p.r() * 3), top = 1.8; p.tube([x, top + 0.06, z], [x, top - n * 0.105, z], 0.016, '#7d7a48', 0.02); for (let k = 0; k < n; k++) for (let q = 0; q < 2; q++) p.hand(x, top - 0.07 - k * 0.105, z, p.r() * 6.3 + q * 3.1, p.r(), true); }
    for (let i = 0; i < 26; i++) p.hand(-0.34 + 0.68 * p.r(), 0.775 + (i > 17 ? 0.055 : 0), -0.68 + 1.36 * p.r(), p.r() * 6.3, p.r(), false); p.box(0.3, 0.76, -0.62, 0.2, 0.09, 0.2, '#8f9596', 0.2); p.ball(0.3, 0.9, -0.62, 0.09, '#a5abad', 0.28, 12); return p.done(0.72); } },
  'stall-panipuri': { name: 'Pani puri cart', size: [1.1, 2], draw() {
    const p = new Pile(137).cart('#7a5c3f'); posts(p, 1.92, '#b9402f'); for (const x of [-0.48, 0.48]) p.box(x, 0.3, 0, 0.012, 0.46, 1.58, '#b5352c'); p.box(0, 0.3, 0.81, 0.95, 0.46, 0.012, '#b5352c'); for (let i = 0; i < 9; i++) p.box(-0.42 + i * 0.105, 0.3, 0.82, 0.05, 0.46, 0.008, '#e8c23c');
    cloth(p, 1.92, 1.2, 1.8, '#c43a2e', 0.05); p.box(0, 1.66, 0.76, 0.9, 0.24, 0.02, '#f1d04a');
    { const y = 0.76, z = 0.36, w = 0.8, d = 0.62, h = 0.56; for (const x of [-w / 2, w / 2]) for (const q of [-d / 2, d / 2]) p.tube([x, y, z + q], [x, y + h, z + q], 0.012, '#c9ccce'); for (const q of [0, h]) for (const s of [-d / 2, d / 2]) p.tube([-w / 2, y + q, z + s], [w / 2, y + q, z + s], 0.012, '#c9ccce'); for (let i = 0; i < 150; i++) { const a = p.r() * 6.3, r = Math.sqrt(p.r()), t = 1 - r; p.ball(Math.sin(a) * r * 0.34, y + 0.045 + t * 0.36 * p.r() + t * 0.08, z + Math.cos(a) * r * 0.25, 0.03, ['#d39a3e', '#c98a33', '#dfae57'][i % 3], 0.92, 6); } }
    for (const [x, z, r, h, c] of [[-0.2, -0.3, 0.17, 0.32, '#b8bdc0'], [0.21, -0.28, 0.14, 0.26, '#b08a3c'], [0.02, -0.62, 0.1, 0.15, '#c4c9cb']]) { p.tube([x, 0.76, z], [x, 0.76 + h, z], r * 0.94, c, r, 20); p.ball(x, 0.76 + h - 0.01, z, r * 0.93, ['#5f7d2e', '#6b3a1c', '#d6cda6'][Math.round(r * 100) === 17 ? 0 : Math.round(r * 100) === 14 ? 1 : 2], 0.12, 14); } for (let i = 0; i < 6; i++) p.tube([-0.36, 0.76 + i * 0.012, -0.62], [-0.36, 0.77 + i * 0.012, -0.62], 0.055, '#d9d6c6', 0.075, 12); return p.done(0.6); } },
  crates: { name: 'Crates', size: [1, 1], draw() {
    const p = new Pile(29), crate = (x, y, z, t, c) => { const m = new THREE.Matrix4().makeRotationY(t).setPosition(x, y, z), b = (X, Y, Z, w, h, d) => p.put(new THREE.BoxGeometry(w, h, d).translate(X, Y + h / 2, Z), c, m); b(0, 0, 0, 0.36, 0.015, 0.54); for (const q of [0.03, 0.12, 0.21, 0.28]) { for (const s of [-0.27, 0.27]) b(0, q, s, 0.36, 0.035, 0.012); for (const s of [-0.18, 0.18]) b(s, q, 0, 0.012, 0.035, 0.54); } for (const s of [-0.18, 0.18]) for (const w of [-0.27, 0, 0.27]) b(s, 0, w, 0.018, 0.31, 0.024); };
    crate(-0.24, 0, 0.05, 0.05, '#c23b2c'); crate(-0.25, 0.315, 0.03, -0.04, '#2f62a5'); crate(-0.22, 0.63, 0.06, 0.12, '#c23b2c'); crate(0.24, 0, -0.04, -0.09, '#3d8a4c'); crate(0.23, 0.315, 0, 0.1, '#c23b2c'); return p.done(0.55); } },
  cone: { name: 'Traffic cone', size: [0.4, 0.4], draw() { const p = new Pile(5); p.box(0, 0, 0, 0.36, 0.035, 0.36, '#2a2a2b'); p.tube([0, 0.03, 0], [0, 0.72, 0], 0.14, '#e0561f', 0.03, 18); p.tube([0, 0.3, 0], [0, 0.42, 0], 0.103, '#eceae2', 0.085, 18); return p.done(0.6); } },
};
/** Every thing of one set in the scene: { group, boxes: [{e, n, h, L, W}] } for boxOf(). height(e, n): the ground. */
export function placeThings(set, height) {
  const G = new THREE.Group(), m = new THREE.Matrix4(), boxes = []; G.name = 'things';
  for (const k in KINDS) { const L = set.things.filter((t) => t.kind === k); if (!L.length) continue; const [g, mat] = KINDS[k].draw(), I = new THREE.InstancedMesh(g, mat, L.length);
    L.forEach((t, i) => { const h = (t.heading_deg * Math.PI) / 180; I.setMatrixAt(i, m.makeRotationY(Math.PI - h).setPosition(t.e, height(t.e, t.n), -t.n)); boxes.push({ e: t.e, n: t.n, h, L: KINDS[k].size[1], W: KINDS[k].size[0] }); }); I.castShadow = I.receiveShadow = true; I.computeBoundingSphere(); G.add(I); }
  return { group: G, boxes };
}
