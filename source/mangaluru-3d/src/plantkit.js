// Reusable trees, palms, shrubs and grass. Knows nothing about the place: it only needs a height(e, n).
// With hold = true everything is collected and drawn as a few meshes when flush() is called, which keeps draw calls low.
import * as THREE from 'three';
import { leafCard, strandCard, rr, rnd, pick, setSeed, getSeed } from './textures.js';
import { TREES } from './flora/species.js';
import { Kit, V } from './kit.js';
import { place } from './reveal.js';
import { LEAN } from './lean.js';
import { palmBed } from './flora/palm.js';
import { treeBed, treeLeaf } from './flora/tree.js';

const up = new THREE.Vector3(0, 1, 0); let FM = null, FROND = null;
function leaves() {
  if (FM) return FM; const T = {}; for (const n of ['banyan', 'fine', 'broad', 'vine', 'flower']) T[n] = leafCard(n); for (const n of ['grass', 'dry', 'root', 'palm', 'banana']) T[n] = strandCard(n);
  const mat = (map, o = {}) => { const m = new THREE.MeshStandardMaterial({ map, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.96, metalness: 0, envMapIntensity: 0.55 }); m.userData = { foliage: true, sway: o.sway ?? true }; return m; };
  return (FM = Object.fromEntries(Object.keys(T).map((k) => { const m = mat(T[k], { sway: !['root', 'dry'].includes(k) }); m.userData.kind = k; return [k, m]; })));
}
/** Its own copy of the material of one kind of leaf (for src/light.js). */
export const leafMaterial = (kind) => { const F = kind.startsWith('tree-') ? treeLeaf(kind) : leaves()[kind], m = F.clone(); m.userData = { ...F.userData }; return m; };
export const frond = (L, rows = 9) => { const g = new THREE.PlaneGeometry(1.9, L, 2, rows); g.translate(0, L / 2, 0); const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i), t = y / L; P.setXYZ(i, P.getX(i) * (t < 0.12 ? 0.35 : 1), y * (1 - 0.12 * t), t * t * L * 0.6 - Math.abs(P.getX(i)) * 0.3); } g.computeVertexNormals(); return g; };

/** Every leafy crown that was drawn, as a flattened ball: [e, height, n, radius, half height]. For working out the shade (src/data/walks.js). */
export const CROWNS = [];
export function plantKit(scene, M, height, hold = false) {
  const FM = leaves(), wood = new Kit(M), o = new THREE.Object3D(), c = new THREE.Color(), q = new THREE.Quaternion(), held = {}, fronds = [], turf = [], palms = palmBed(wood), woods = treeBed(wood);
  { const only = palms.draw; palms.draw = (S) => { only(S); woods.draw(S); }; } // whoever draws the palms draws the trees
  // A card whose normals all point outward from the crown, so light wraps the tree as a volume.
  function cards(kind, list, layer = 'trees', now = !hold) {
    if (!list.length) return; if (!now) { (held[kind] ||= []).push(...list); return; } list = list.map((p) => [Math.sin(p.x * 91.7 + p.y * 37.3 + p.z * 53.1) * 43758.5 % 1, p]).sort((a, b) => a[0] - b[0]).map((q) => q[1]); const g = new THREE.PlaneGeometry(1, 1, 1, 1), I = new THREE.InstancedMesh(g, FM[kind].clone(), list.length); I.material.userData = { ...FM[kind].userData };
    list.forEach((p, i) => {
      o.position.set(p.x, p.y, p.z); const nrm = p.n;
      if (nrm) { q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), nrm); o.quaternion.copy(q); o.rotateX(rr(-0.75, 0.75)); o.rotateY(rr(-0.75, 0.75)); o.rotateZ(rr(0, 6.28)); } else o.rotation.set(p.rx || 0, p.ry || 0, p.rz || 0, 'YXZ');
      o.scale.set(p.s * (p.w || 1), p.s, p.s); o.updateMatrix(); I.setMatrixAt(i, o.matrix); I.setColorAt(i, c.setRGB(p.c * rr(0.88, 1.08), p.c, p.c * rr(0.8, 1)));
    });
    I.computeBoundingSphere(); I.userData.leaves = list.length; scene.add(place(I, layer, { alpha: true })); return I;
  }
  const inCrown = (b, bias = 0.62) => { const d = new THREE.Vector3(rr(-1, 1), rr(-0.75, 1), rr(-1, 1)).normalize(), k = rnd() < 0.12 ? rr(1, 1.2) : Math.pow(rnd(), 0.33) * (1 - bias) + bias; return { d, p: new THREE.Vector3(b[0] + d.x * b[3] * k, b[1] + d.y * b[4] * k, b[2] + d.z * b[3] * k), k }; };
  /** crown: list of lobes [e, h, n, radius, half height] in world metres */
  function tree(e, n, o2) {
    const h0 = height(e, n) - 0.2, lobes = o2.crown.map(([a, h, b, r, v]) => [e + a, h0 + h, -(n + b), r, v ?? r * 0.75]), list = [];
    for (const [x, y, z, r, v] of lobes) CROWNS.push([x, y, -z, r, v]);
    const fork = o2.fork, base = new THREE.Vector3(e, h0, -n), top = new THREE.Vector3(e + (o2.lean?.[0] || 0), h0 + fork, -(n + (o2.lean?.[1] || 0)));
    const mid = base.clone().lerp(top, 0.5).add(new THREE.Vector3(rr(-0.2, 0.2), 0, rr(-0.2, 0.2)));
    wood.frame(); wood.tube('bark', [base, mid, top], o2.r * 1.18, o2.bark || '#e2d4c2', 10, o2.r * 0.72); wood.tube('bark', [base.clone().setY(h0 - 0.3), base.clone().setY(h0 + 0.7)], o2.r * 1.75, o2.bark || '#e2d4c2', 10, o2.r * 1.12);
    for (const b of lobes) {
      const ctr = new THREE.Vector3(b[0], b[1], b[2]), m = top.clone().lerp(ctr, 0.5); m.y -= Math.min(1, b[3] * 0.15); m.x += rr(-0.5, 0.5); m.z += rr(-0.5, 0.5);
      const br = o2.branch ?? Math.min(0.42, o2.r * 0.46); wood.tube('bark', [top, m, ctr], br, o2.bark || '#e2d4c2', 7, br * 0.35);
      for (let i = 0; i < (o2.twigs ?? 6); i++) { const t = inCrown(b, 0.75).p, s = m.clone().lerp(ctr, rr(0.1, 1)), w = s.clone().lerp(t, 0.55); w.y += rr(-0.2, 0.5); wood.tube('bark', [s, w, t], Math.min(0.12, br * 0.34), o2.bark || '#e2d4c2', 5, 0.015); }
      const count = Math.round(o2.density * b[3] * (b[3] + b[4]) * 2.2);
      for (let i = 0; i < count; i++) { const { d, p, k } = inCrown(b); const n2 = d.clone().multiplyScalar(0.8).addScaledVector(up, 0.35).normalize(); list.push({ x: p.x, y: p.y, z: p.z, n: n2, s: o2.size * rr(0.7, 1.25), c: (0.5 + 0.55 * k * (0.6 + 0.4 * (d.y * 0.5 + 0.5))) * (o2.tone || 1) }); }
    }
    cards(o2.leaf, list); return { lobes, h0 };
  }
  /** A palm, H metres to the crown, lean in metres. kind: a species of src/flora/species.js; without one a coconut palm, or a garden palm where the leaves are short. Phones keep the plain one. */
  function palm(e, n, H, lean = [0, 0], L = 4.2, N = 26, kind = L < 2.3 ? 'cane' : 'coconut') { const h = height(e, n), _ = CROWNS.push([e + lean[0], h + H - 0.6, n + lean[1], L * 0.72, 1.3]);
    if (!LEAN.on) { for (let i = 21 + 3 * N; i > 0; i--) rnd(); /* as many turns as the plain palm takes, so nothing after it moves */ palms.add(kind, e, h, n, H, { lean, ...(L === 4.2 ? {} : { L }), ...(N === 26 ? {} : { N }) }); return; }
    const a = V(e, h - 0.2, n), b = V(e + lean[0], h + H, n + lean[1]), m = a.clone().lerp(b, 0.5); m.x -= lean[0] * 0.18; m.z += lean[1] * 0.18; wood.frame(); wood.tube('bark', [a, m, b], 0.19, '#f4e8d8', 8, 0.11);
    for (let i = 0; i < 7; i++) { const g2 = new THREE.SphereGeometry(0.14, 8, 6); g2.translate(b.x + rr(-0.35, 0.35), b.y - rr(0.1, 0.4), b.z + rr(-0.35, 0.35)); wood.add('paint', g2, '#7f8a3a'); }
    if (hold) { for (let i = 0; i < N; i++) { o.position.copy(b); o.rotation.set(0.12 + 1.75 * (i / N) + rr(-0.12, 0.12), i * 2.399, 0, 'YXZ'); o.scale.setScalar(rr(0.85, 1.1) * L / 4.2); o.updateMatrix(); fronds.push([o.matrix.clone(), rr(0.75, 1.15)]); } return; }
    const g = frond(L);
    const mm = FM.palm.clone(); mm.userData = { ...FM.palm.userData }; const I = new THREE.InstancedMesh(g, mm, N); for (let i = 0; i < N; i++) { o.position.copy(b); o.rotation.set(0.12 + 1.75 * (i / N) + rr(-0.12, 0.12), i * 2.399, 0, 'YXZ'); o.scale.setScalar(rr(0.85, 1.1)); o.updateMatrix(); I.setMatrixAt(i, o.matrix); I.setColorAt(i, c.setScalar(rr(0.75, 1.15))); } I.computeBoundingSphere(); scene.add(place(I, 'trees', { alpha: true })); }
  function shrub(e, n, r, kind = 'broad', N = 30, tone = 1) { const h = height(e, n), l = []; for (let i = 0; i < N; i++) { const { d, p } = inCrown([e, h + r * 0.55, -n, r, r * 0.8], 0.5); l.push({ x: p.x, y: Math.max(h + 0.15, p.y), z: p.z, n: d.addScaledVector(up, 0.5).normalize(), s: rr(0.45, 0.9) * Math.min(1.5, r + 0.3), c: rr(0.75, 1.15) * tone }); } return cards(kind, l); }
  function tuft(e, n, s) { const h = height(e, n); for (let k = 0; k < 2; k++) turf.push({ x: e, y: h + s * 0.42, z: -n, ry: rr(0, 3.14), s, w: 1.3, c: rr(0.75, 1.3) }); }
  /** A tree of a known species (TREES in src/flora/species.js), H metres to its top. Give the name only where a picture settles it. o3: lean [e, n], W crown radius. Moves nothing else. Phones get a plain tree of the same size. */
  function plant(kind, e, n, H, o3 = {}) { const S = TREES[kind], h = height(e, n); if (!S) throw new Error(`there is no tree called "${kind}"`);
    if (LEAN.on) { const was = getSeed(), W = o3.W ?? H * (S.wide[0] + S.wide[1]) / 2, m = H * (S.base + 1) / 2, v = H * (1 - S.base) / 2; setSeed(Math.abs(Math.round(e * 31 + n * 17)) + 1); tree(e, n, { r: S.trunk * H, fork: H * Math.min(0.5, S.fork[0]), leaf: S.leaf.shape === 'feather' ? 'fine' : 'broad', size: 1.4, density: 2.4, twigs: 3, tone: S.light, bark: '#8a7c6c', lean: o3.lean, crown: S.form === 'column' ? [[0, m, 0, W, v]] : [[-W * 0.35, m, 0, W * 0.68, v], [W * 0.38, m, W * 0.2, W * 0.62, v * 0.9]] }); setSeed(was); return; }
    CROWNS.push(woods.add(kind, e, h, n, H, o3)); }
  /** A few kinds seen along the routes, sized by s. */
  function grow(kind, e, n, s = 1, near = true) {
    const d = near ? 1 : 0.6, z = near ? 1 : 1.35; if (kind === 'palm') return palm(e, n, 10.5 * s * rr(0.92, 1.08), [rr(-1.3, 1.3), rr(-1.3, 1.3)]);
    if (kind === 'areca') return palm(e, n, 8.5 * s * rr(0.88, 1.12), [rr(-0.4, 0.4), rr(-0.4, 0.4)], 4.2, 26, 'areca');
    if (kind === 'royal') { const h = height(e, n), H = 9 * s; if (!LEAN.on) return palm(e, n, H - 1.5, [0, 0], 2.9, 15, 'royal'); wood.frame(); wood.tube('conc', [V(e, h - 0.2, n), V(e, h + H * 0.45, n), V(e, h + H * 0.8, n)], 0.2, '#cfc7b6', 10, 0.13); wood.tube('paint', [V(e, h + H * 0.79, n), V(e, h + H, n)], 0.13, '#7f9a55', 9, 0.08); return palm(e, n, H, [0, 0], 2.9, 15); }
    const tw = near ? 7 : 3, J = (v) => v * rr(0.88, 1.12);
    if (kind === 'rain') return tree(e, n, { r: 0.42 * s, fork: 5 * s, leaf: 'fine', size: 1.35 * z, density: 3.4 * d, twigs: tw, tone: 1.2, bark: '#d9cbb9', crown: [[0, J(11.5 * s), 0, 5 * s, 3 * s], [J(5.4 * s), J(10 * s), 1.6 * s, 4.4 * s, 2.5 * s], [-J(5.2 * s), J(9.8 * s), -s, 4.4 * s, 2.5 * s], [s, 9.2 * s, J(5 * s), 4 * s, 2.3 * s], [-s, 9.4 * s, -J(4.6 * s), 4 * s, 2.3 * s]] });
    if (kind === 'banyan') return tree(e, n, { r: 0.62 * s, fork: 3.8 * s, leaf: 'banyan', size: 1.45 * z, density: 3.4 * d, twigs: tw, tone: 0.95, crown: [[0, J(10 * s), 0, 5 * s, 3.8 * s], [J(4.6 * s), 7.8 * s, -s, 4 * s, 3 * s], [-J(4.6 * s), 8 * s, s, 4 * s, 3 * s], [s, 7.4 * s, -J(4 * s), 3.7 * s, 2.7 * s], [0, 7.6 * s, J(4 * s), 3.8 * s, 2.7 * s]] });
    // old roadside tree, crown lifted high over the traffic by years of cutting: long bare trunk, open branches, leaves from the third floor up
    if (kind === 'tall') return tree(e, n, { r: 0.4 * s, fork: 6.6 * s, leaf: 'banyan', size: 1.3 * z, density: 2.7 * d, twigs: near ? 11 : 4, tone: 0.92, bark: '#a08f7c', lean: [rr(-0.4, 0.4), rr(-0.8, 0)], branch: 0.2 * s, crown: [[0, J(14.6 * s), 0, 4.6 * s, 3.2 * s], [J(4.8 * s), 12.2 * s, -1.4 * s, 3.9 * s, 2.5 * s], [-J(4.8 * s), 12.6 * s, -s, 3.9 * s, 2.6 * s], [0.6 * s, J(11.4 * s), -J(5.6 * s), 4.2 * s, 2.3 * s], [-1.6 * s, 10.4 * s, -J(8 * s), 2.8 * s, 1.7 * s], [s, 13 * s, 2.6 * s, 3 * s, 2.2 * s]] });
    return tree(e, n, { r: 0.3 * s, fork: 3.6 * s, leaf: kind, size: 1.35 * z, density: 3 * d, twigs: tw, tone: rr(0.95, 1.2), crown: [[0, J(8.6 * s), 0, 4 * s, 3.1 * s], [J(2.9 * s), 6.8 * s, s, 3.1 * s], [-J(2.9 * s), 7.1 * s, -s, 3.1 * s], [0.4 * s, 6.4 * s, -J(2.6 * s), 2.7 * s]] });
  }
  /** Draw what was held back. */
  function flush() {
    palms.draw(scene);
    if (turf.length) cards('grass', turf.splice(0), 'trees', true); for (const k in held) { cards(k, held[k], 'trees', true); delete held[k]; }
    if (fronds.length) { const mm = FM.palm.clone(); mm.userData = { ...FM.palm.userData }; const I = new THREE.InstancedMesh((FROND ||= frond(4.2)), mm, fronds.length); fronds.forEach(([m, s], i) => { I.setMatrixAt(i, m); I.setColorAt(i, c.setScalar(s)); }); fronds.length = 0; I.computeBoundingSphere(); scene.add(place(I, 'trees', { alpha: true })); }
    wood.build(scene, 'trees');
  }
  return { cards, inCrown, tree, plant, palm, shrub, tuft, grow, wood, turf, flush, palms };
}
void pick;
/** Many small bunches of leaves become a few big ones, square by square, every leaf exactly where it was. Fewer things to draw, same picture. */
export function gatherLeaves(scene, cell = 45) {
  const G = new Map(), c = new THREE.Vector3(); for (const I of [...scene.children]) { if (!I.isInstancedMesh || !I.userData.leaves || I.userData.gathered) continue; I.computeBoundingSphere(); c.copy(I.boundingSphere.center); const k = [Math.floor(c.x / cell), Math.floor(c.z / cell), I.material.map.uuid, I.castShadow].join(); (G.get(k) || G.set(k, []).get(k)).push(I); }
  let before = 0, after = 0; for (const L of G.values()) {
    before += L.length; after++; if (L.length < 2) continue; const n = L.reduce((s, I) => s + I.userData.leaves, 0), R = new THREE.InstancedMesh(L[0].geometry, L[0].material, n), order = []; // taken in turn from every bunch, so drawing only part of the list thins them all evenly
    L.forEach((I) => { for (let i = 0; i < I.userData.leaves; i++) order.push([i / I.userData.leaves, I, i]); }); order.sort((a, b) => a[0] - b[0]);
    const M = R.instanceMatrix.array, C = new Float32Array(n * 3); order.forEach(([, I, i], k) => { M.set(I.instanceMatrix.array.subarray(i * 16, i * 16 + 16), k * 16); C.set(I.instanceColor.array.subarray(i * 3, i * 3 + 3), k * 3); }); R.instanceColor = new THREE.InstancedBufferAttribute(C, 3);
    R.castShadow = L[0].castShadow; R.receiveShadow = L[0].receiveShadow; R.customDepthMaterial = L[0].customDepthMaterial; R.userData = { leaves: n, gathered: true }; R.computeBoundingSphere(); scene.add(R); L.forEach((I, i) => { scene.remove(I); if (i) { I.geometry.dispose(); I.material.dispose(); } I.dispose(); });
  } return { before, after };
}
