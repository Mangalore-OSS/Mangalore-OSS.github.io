// Roofs of Mangalore tiles, tile by tile: every one has its two hollows, its raised edges and a lip that throws a line of shadow, and lies a little out of true. Under them battens and rafters, at the edges the ridge and hip tiles.
import * as THREE from 'three';
import { noise } from '../../textures.js';
import { stream } from '../../people/mesh.js';
import { place } from '../../reveal.js';
import { LEAN } from '../../lean.js';

const WIDE = 0.212, LONG = 0.325; // what one sees of a tile once its neighbours lie over it, metres
const V = (p) => new THREE.Vector3(p[0], p[2], -p[1]), OLD = new THREE.Color('#6b5a4a'), LICHEN = new THREE.Color('#9a917c');
/** One tile, lying in x (across) and y (up the slope), its upper side towards +z, its lower edge at y = 0. */
function tile(far = false) {
  const col = [], X = LEAN.on ? [[0, 0.03], [0.05, 0.003], [0.112, 0.018], [0.172, 0.003], [0.226, 0.026]] : far ? [[0, 0.03], [0.036, 0.026], [0.066, 0.002], [0.112, 0.018], [0.158, 0.002], [0.2, 0.03], [0.226, 0.02]] : [[0, 0.026], [0.018, 0.037], [0.036, 0.024], [0.052, 0.006], [0.082, 0.001], [0.1, 0.012], [0.112, 0.019], [0.124, 0.012], [0.142, 0.001], [0.172, 0.006], [0.186, 0.022], [0.2, 0.03], [0.226, 0.02]], pos = [], nor = [], idx = [], N = X.length;
  const put = (x, y, z, n, v = 1) => { col.push(v, v, v); pos.push(x, y, z); nor.push(...n); }, slope = X.map((_, i) => { const a = X[Math.max(0, i - 1)], b = X[Math.min(N - 1, i + 1)], t = -(b[1] - a[1]) / (b[0] - a[0]), l = Math.hypot(t, 1); return [t / l, 0, 1 / l]; });
  const rows = LEAN.on ? 1 : 2; for (const [y, lift, low] of [[0, 0.034, 0.94], [0.05, 0.031, 1], [LONG + 0.05, 0, 1]].filter((_, i) => rows === 2 || i !== 1)) X.forEach(([x, z], i) => put(x, y, z * low + lift, slope[i], (0.7 + Math.min(0.3, z * 13)) * (y > 0.2 ? 0.55 : 1))); for (let r = 0; r < rows; r++) for (let i = 0; i < N - 1; i++) { const a = r * N + i; idx.push(a, a + 1, a + N, a + 1, a + N + 1, a + N); }
  const k = pos.length / 3; X.forEach(([x, z], i) => { put(x, 0, z * 0.94 + 0.034, [0, -1, 0], 0.4); put(x, 0.002, z * 0.4 - 0.012, [0, -1, 0], 0.16); if (i) { const a = k + i * 2; idx.push(a - 2, a - 1, a, a, a - 1, a + 1); } }); // the lip
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
}
/** Half a pipe, one unit long along y: ridges and hips. */
const cap = () => { const g = new THREE.CylinderGeometry(0.105, 0.125, 1, 10, 1, true, -Math.PI / 2 - 0.25, Math.PI + 0.5); g.setAttribute('color', new THREE.Float32BufferAttribute(new Array(g.attributes.position.count * 3).fill(1), 3)); return g; };

/** Collects roofs; draw(root) puts them all there. */
export function tiler(seed = 5, far = false) {
  const r = stream(seed), L = [], caps = [], under = { pos: [], idx: [] }, M = new THREE.Matrix4(), O = new THREE.Object3D(), c = new THREE.Color();
  /** One slope: P = [eave left, eave right, top right, top left] as [u, d, h], seen from outside; a hip has both top corners in one place or a shorter top. sag: metres the middle hangs. tone: how light. */
  function slope(P, { sag = 0.05, tone = 1, old = 0.5 } = {}) {
    const [A, B, C, D] = P.map(V), x = B.clone().sub(A), W = x.length(); x.normalize(); const y0 = D.clone().sub(A), y = y0.clone().addScaledVector(x, -y0.dot(x)), H = y.length(); y.normalize(); const n = x.clone().cross(y).normalize(), tl = D.clone().sub(A).dot(x), tr = C.clone().sub(A).dot(x), rows = Math.ceil(H / LONG), phase = r() * 90;
    const dip = (a, b) => -sag * Math.sin(Math.PI * Math.min(1, Math.max(0, a / W))) * Math.sin(Math.PI * Math.min(1, Math.max(0.12, b / H))) - 0.045 * (noise(a * 0.7 + phase, b * 0.7, 256) - 0.5);
    for (let j = 0; j < rows; j++) { const b = j * LONG - 0.05 + 0.012 * Math.sin(j * 2.3), t = Math.min(1, Math.max(0, (b + LONG / 2) / H)), a0 = tl * t, a1 = W + (tr - W) * t; if (b + LONG * 0.45 > H) break;
      for (let i = Math.floor(a0 / WIDE) - 1; i * WIDE < a1; i++) { const a = i * WIDE; if (a + WIDE * 0.35 < a0 || a + WIDE * 0.65 > a1) continue; const slip = r() > 0.98 ? -r.range(0.02, 0.09) : 0, askew = r() > 0.985 ? r.range(-0.12, 0.12) : 0; if (r() < 0.0035 && j) continue; /* one is broken and gone: the dark boards show */ O.position.copy(A).addScaledVector(x, a + r.range(-0.004, 0.004)).addScaledVector(y, b + r.range(-0.007, 0.007) + slip).addScaledVector(n, dip(a, b) + r.range(0, 0.006)); M.makeBasis(x, y, n); O.quaternion.setFromRotationMatrix(M); O.rotateZ(r.near(0, 0.014) + askew); O.rotateX(r.range(0.018, 0.045)); O.scale.setScalar(1); O.updateMatrix();
        const stain = noise(a * 0.55 + phase, b * 0.9 + 7, 256), moss = noise(a * 1.9 + 31, b * 1.4 + phase, 256), run = noise(a * 2.6 + phase * 3, b * 0.35 + 3, 256), v = tone * (0.68 + 0.42 * stain + r.range(-0.08, 0.08)) * (run > 0.66 ? 0.8 : 1) * (r() < 0.02 ? 1.22 : 1); c.set(r.pick(['#a36c50', '#9d684d', '#a87357', '#99644c', '#a26f55'])).lerp(OLD, Math.min(0.92, 0.44 + old * moss * 1.4)).multiplyScalar(v * 0.84); if (moss > 0.68 && r() < old) c.lerp(LICHEN, r.range(0.06, 0.24)); L.push([O.matrix.clone(), c.clone()]); } }
    // what lies under the tiles: boards and battens, dark
    const k = under.pos.length / 3, R = 6, S = 4; for (let a = 0; a <= R; a++) for (let b = 0; b <= S; b++) { const t = b / S, q0 = tl * t, q1 = W + (tr - W) * t, w = q0 + (q1 - q0) * a / R, p = A.clone().addScaledVector(x, w).addScaledVector(y, t * H).addScaledVector(n, dip(w, t * H) - 0.035); under.pos.push(p.x, p.y, p.z); if (a < R && b < S) { const q = k + a * (S + 1) + b; under.idx.push(q, q + S + 1, q + 1, q + 1, q + S + 1, q + S + 2); } }
  }
  /** Ridge or hip from a to b. */
  function ridge(a, b, drop = 0.03) { const p = V(a), q = V(b), y = q.clone().sub(p), l = y.length(); y.normalize(); const side = new THREE.Vector3(0, 1, 0).cross(y).normalize(), up = y.clone().cross(side).normalize(), n = Math.max(1, Math.round(l / 0.36)); for (let i = 0; i < n; i++) { O.position.copy(p).addScaledVector(y, (i + 0.5) * l / n).addScaledVector(up, -drop - 0.03 + r.range(-0.012, 0.012) - 0.05 * Math.sin(Math.PI * (i + 0.5) / n) * Math.min(1, l / 6)); M.makeBasis(side, y, side.clone().cross(y)); O.quaternion.setFromRotationMatrix(M); O.rotateX(0.03); O.rotateZ(r.near(0, 0.02)); O.scale.set(1, l / n * 1.1, 1); O.updateMatrix(); const m = O.matrix.clone(); c.set('#8f5b45').multiplyScalar(r.range(0.7, 1.05)); caps.push([m, c.clone(), up.clone()]); } }
  function* draw(root) {
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, side: THREE.DoubleSide, envMapIntensity: 0.8 }); mat.userData = {}; /* no pattern from src/reveal.js: it counts in metres of the whole city and would leave a grid of dots close by */
    for (const [list, g, name] of [[L, tile(far), 'then-tiles'], [caps, cap().rotateY(Math.PI), 'then-ridge']]) { const I = new THREE.InstancedMesh(g, mat, list.length); list.forEach(([m, q], i) => { I.setMatrixAt(i, m); I.setColorAt(i, q); }); I.computeBoundingSphere(); I.name = name; root.add(place(I, 'buildings')); yield null; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(under.pos, 3)); g.setIndex(under.idx); g.computeVertexNormals(); const m = place(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#6a543f', roughness: 1, side: THREE.DoubleSide })), 'buildings'); m.name = 'then-boards'; root.add(m); yield null;
  }
  return { slope, ridge, draw, get count() { return L.length; } };
}
