// The City Centre stretch as one small file for the homepage card of Mangalore-OSS. Nothing in the app imports this; scripts/card.mjs says how to run it.
// How: every triangle that the card's slow camera can ever see is found by drawing numbered triangles from many places along its way. Those few are then drawn a second time,
// spread out flat on a sheet of paper, with the scene's own materials, sun, shadows and sky. What comes off that sheet is the finished light, so the card itself needs no lights at all.
import * as THREE from 'three';
import { AIR, clock } from '../reveal.js';
import { shot, PATH } from './path.js';

const V3 = THREE.Vector3, M4 = THREE.Matrix4;
export const FOV = 53, HIGH = 1100; // the picture the sheet is made for: upright angle and height in pixels
const NV = 40, focal = HIGH / 2 / Math.tan(FOV * Math.PI / 360);
/** Every view the visitor can get, with some room round it. */
export const views = (n) => Array.from({ length: n }, (_, i) => shot(i / n, [0, 1, -1, 1, -1][i % 5], [0, 1, -1, -1, 1][i % 5], i % 7 === 6 ? 0.7 : 1.4));
export function aim(cam, v, aspect, fov) { cam.position.set(...v.eye); cam.up.set(0, 1, 0); cam.fov = fov; cam.aspect = aspect; cam.near = 0.3; cam.far = 1500; cam.updateProjectionMatrix(); cam.lookAt(...v.at); cam.updateMatrixWorld(true); }

/** The same as cameras: wide = room round the picture, for people with other shapes of card. */
export const lookouts = (n = NV) => views(n).map((v, i) => { const c = new THREE.PerspectiveCamera(); aim(c, v, i % 7 === 6 ? 0.92 : 1.68, v.fov + 2.5); c.pv = new M4().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); return c; });
const EYES = lookouts(), MID = EYES.reduce((s, c) => s.add(c.position), new V3()).divideScalar(NV);

// ---- 1. Triangles in world space, one list per mesh ------------------------------------------------------------------------------------
function skinned(m, sh) {
  const g = m.geometry, P = g.attributes.position.array, J = g.attributes.joints.array, W = g.attributes.weights.array, who = g.attributes.who.array, D = sh.image.data, w4 = sh.image.width * 4, out = new Float32Array(P.length);
  for (let i = 0; i < P.length / 3; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], row = who[i] * w4; let a = 0, b = 0, c = 0; for (let k = 0; k < 4; k++) { const w = W[i * 4 + k] / 255; if (!w) continue; const q = row + J[i * 4 + k] * 12; a += w * (D[q] * x + D[q + 1] * y + D[q + 2] * z + D[q + 3]); b += w * (D[q + 4] * x + D[q + 5] * y + D[q + 6] * z + D[q + 7]); c += w * (D[q + 8] * x + D[q + 9] * y + D[q + 10] * z + D[q + 11]); } out[i * 3] = a; out[i * 3 + 1] = b; out[i * 3 + 2] = c; }
  return out;
}
const bonesOf = (m) => { const sh = { uniforms: {}, vertexShader: '', fragmentShader: '' }; m.material.userData.patch?.(sh); return sh.uniforms.uBones?.value; };
export function collect(root, box) {
  const L = [], m4 = new M4(), sph = new THREE.Sphere(); let total = 0; root.updateMatrixWorld(true);
  root.traverseVisible((m) => {
    if (!m.isMesh || Array.isArray(m.material) || m.name === 'sky' || /^light-|^walllight|^glow/.test(m.name) || m.userData.nocard) return; const g = m.geometry, P = g.attributes.position; if (!P) return; if (m.material.userData.key === 'curtain' || m.material.userData.key === 'curtainclear') return; // rolled up on a dry day
    const idx = g.index?.array, n = Math.min(g.index ? g.index.count : P.count, g.drawRange.start + g.drawRange.count), s0 = g.drawRange.start, tri = Math.floor((n - s0) / 3); if (!tri) return;
    const at = (k) => (idx ? idx[k] : k), W = g.attributes.joints && bonesOf(m) ? skinned(m, bonesOf(m)) : null; if (!g.boundingSphere) g.computeBoundingSphere();
    const keep = [], mat = []; for (let i = 0; i < (m.isInstancedMesh ? m.count : 1); i++) { const q = new M4(); if (W) q.identity(); else if (m.isInstancedMesh) { m.getMatrixAt(i, q); q.premultiply(m.matrixWorld); } else q.copy(m.matrixWorld); if (!W && box) { sph.copy(g.boundingSphere).applyMatrix4(q); if (!box.intersectsSphere(sph)) continue; } keep.push(i); mat.push(q); }
    if (!keep.length) return; const pos = new Float32Array(keep.length * tri * 9), vi = new Uint32Array(keep.length * tri * 3), inst = new Int32Array(keep.length * tri); let o = 0, t = 0; const flip = [];
    keep.forEach((i, z) => { const e = mat[z].elements, neg = mat[z].determinant() < 0; flip[z] = neg; for (let q = 0; q < tri; q++, t++) { for (let c = 0; c < 3; c++) { const k = at(s0 + q * 3 + (neg && c ? 3 - c : c)); let x, y, w; if (W) { x = W[k * 3]; y = W[k * 3 + 1]; w = W[k * 3 + 2]; } else { x = P.getX(k); y = P.getY(k); w = P.getZ(k); } pos[o++] = e[0] * x + e[4] * y + e[8] * w + e[12]; pos[o++] = e[1] * x + e[5] * y + e[9] * w + e[13]; pos[o++] = e[2] * x + e[6] * y + e[10] * w + e[14]; vi[t * 3 + c] = k; } inst[t] = z; } });
    L.push({ m, mat: m.material, pos, vi, inst, keep, M: mat, flip, W: !!W, n: t, base: total }); total += t;
  });
  return { L, total };
}

// ---- 2. Which of them are ever in front, and how many pixels each fills at most ------------------------------------------------------------
/** Which part of a picture is not there: [picture, least, most see-through value that is drawn]. The vehicles keep their windows and openings in the see-through value of their picture (vehicle/hull.js). */
const holes = (m) => (!m.map ? null : m.alphaTest ? [m.map, m.alphaTest, 9] : /^vbody/.test(m.userData.key || '') ? [m.map, 0.75, 9] : m.userData.key === 'vglass' ? [m.map, 0.22, 0.75] : null);
const idMat = (q, u) => new THREE.ShaderMaterial({ side: q.mat.side, glslVersion: THREE.GLSL3, uniforms: u, vertexShader: 'uniform int base; uniform mat3 uvT; flat out int id; out vec2 u; void main(){ id=base+gl_VertexID/3+1; u=(uvT*vec3(uv,1.)).xy; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }', fragmentShader: 'precision highp int; flat in int id; in vec2 u; uniform sampler2D map; uniform float cut,top; out vec4 o; void main(){ if(cut>0.){ float a=texture(map,u).a; if(a<cut||a>=top) discard; } o=vec4(float(id&255),float((id>>8)&255),float((id>>16)&255),255.)/255.; }' });
function numbered(C) {
  const solid = new THREE.Scene(), clear = new THREE.Scene(); for (const s of [solid, clear]) s.matrixWorldAutoUpdate = false;
  for (const q of C.L) { const g = new THREE.BufferGeometry(), H = holes(q.mat), cut = H ? H[1] : 0, u = { base: { value: q.base }, top: { value: H ? H[2] : 9 }, map: { value: cut ? q.mat.map : null }, uvT: { value: new THREE.Matrix3() }, cut: { value: cut } }; g.setAttribute('position', new THREE.BufferAttribute(q.pos, 3)); if (cut) { const U = q.m.geometry.attributes.uv, w = new Float32Array(q.n * 6); for (let i = 0; i < q.n * 3; i++) { w[i * 2] = U.getX(q.vi[i]); w[i * 2 + 1] = U.getY(q.vi[i]); } g.setAttribute('uv', new THREE.BufferAttribute(w, 2)); q.mat.map.updateMatrix(); u.uvT.value.copy(q.mat.map.matrix); } const o = new THREE.Mesh(g, idMat(q, u)); o.frustumCulled = false; if (q.mat.transparent) { o.material.depthWrite = false; clear.add(o); } else solid.add(o); }
  return { solid, clear, drop() { for (const s of [solid, clear]) for (const o of s.children) { o.geometry.dispose(); o.material.dispose(); } } };
}
export function sight(renderer, C, S, { W = 1850, H = 1100, cams = null, more = null } = {}) {
  const px = new Uint32Array(C.total + 1), rt = new THREE.WebGLRenderTarget(W, H, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), buf = new Uint8Array(W * H * 4), c = new Uint32Array(C.total + 1), touched = []; renderer.setClearColor(0, 0); renderer.autoClear = false;
  const read = () => { renderer.readRenderTargetPixels(rt, 0, 0, W, H, buf); for (let i = 0; i < buf.length; i += 4) { const id = buf[i] | (buf[i + 1] << 8) | (buf[i + 2] << 16); if (!c[id]) touched.push(id); c[id]++; } for (const id of touched) { if (c[id] > px[id]) px[id] = c[id]; c[id] = 0; } touched.length = 0; };
  for (const cam of cams || EYES) { renderer.setRenderTarget(rt); renderer.clear(); renderer.render(S.solid, cam); read(); if (S.clear.children.length) { renderer.setRenderTarget(rt); renderer.clear(true, false, false); renderer.render(S.clear, cam); read(); } }
  renderer.setRenderTarget(null); renderer.autoClear = true; rt.dispose(); return px;
}

// ---- 3. Sorting them: A = large enough for a piece of the sheet, B = so small that a colour at each corner will do, C = leaves, G = glass --------
const at9 = (P, i, v) => v.set(P[i], P[i + 1], P[i + 2]);
/** Closest any eye comes to a point. */
const reach = (x, y, z, E) => { let d = 1e9; for (const { position: e } of E) d = Math.min(d, (e.x - x) ** 2 + (e.y - y) ** 2 + (e.z - z) ** 2); return Math.sqrt(d); };
/** The same, but only for eyes that have the point in their picture (0 = nobody has). */
const seenAt = (r, E) => { let d = 1e9; const [x, y, z] = r; for (const c of E) { const m = c.pv.elements, w = m[3] * x + m[7] * y + m[11] * z + m[15]; if (w < 0.3 || Math.abs(m[0] * x + m[4] * y + m[8] * z + m[12]) > w * 1.02 || Math.abs(m[1] * x + m[5] * y + m[9] * z + m[13]) > w * 1.02) continue; const e = c.position; d = Math.min(d, (e.x - x) ** 2 + (e.y - y) ** 2 + (e.z - z) ** 2); } return d > 9e8 ? 0 : Math.sqrt(d); };
/** Corners with everything the materials need, as plain numbers. */
function records(C, px, { big = 60, least = 2, eyes = EYES, all = false }) {
  const out = [], v = [new V3(), new V3(), new V3()], n = new V3(), e1 = new V3(), c3 = new V3(), col = new THREE.Color();
  for (const q of C.L) {
    const G = q.m.geometry, names = Object.keys(G.attributes).filter((k) => !/^skin|^morph/.test(k)), many = q.keep.length > 60 || q.flip.some(Boolean), foliage = !!q.mat.userData.foliage, IC = q.m.isInstancedMesh && q.m.instanceColor, groups = new Map();
    const wanted = new Uint8Array(q.n); for (let t = 0; t < q.n; t++) if (all || px[q.base + t + 1] >= least) { wanted[t] = 1; if (foliage && G.attributes.position.count === 4) wanted[t ^ 1] = 1; }
    for (let t = 0; t < q.n; t++) {
      if (!wanted[t]) continue; const id = many || q.W ? -1 : q.inst[t]; let R = groups.get(id); if (!R) { const names2 = IC && !names.includes('color') ? [...names, 'color'] : names, size = Object.fromEntries(names2.map((k) => [k, k === 'color' || k === 'normal' ? 3 : G.attributes[k].itemSize])); let s = 3; const off = {}; for (const k of names2) { off[k] = s; s += size[k]; } groups.set(id, (R = { q, inst: id, names: names2, size, off, stride: s, foliage, A: [], B: [], C: [], G: [], M: id < 0 ? new M4() : q.M[id] })); out.push(R); }
      const tri = []; for (let c = 0; c < 3; c++) { const k = q.vi[t * 3 + c], o = (t * 3 + c) * 3, r = new Float32Array(R.stride); r[0] = q.pos[o]; r[1] = q.pos[o + 1]; r[2] = q.pos[o + 2]; for (const a of R.names) { const A = G.attributes[a]; for (let j = 0; j < R.size[a]; j++) r[R.off[a] + j] = A ? A.getComponent(k, j) : 1; }
        if (IC) { q.m.getColorAt(q.keep[q.inst[t]], col); const j = R.off.color; r[j] *= col.r; r[j + 1] *= col.g; r[j + 2] *= col.b; }
        if (id < 0 && !q.W && q.m.isInstancedMesh) { const j = R.off.position; r[j] = r[0]; r[j + 1] = r[1]; r[j + 2] = r[2]; if (R.off.normal) { const m = q.M[q.inst[t]], w = new THREE.Matrix3().getNormalMatrix(m), k2 = R.off.normal; n.set(r[k2], r[k2 + 1], r[k2 + 2]).applyMatrix3(w).normalize(); r[k2] = n.x; r[k2 + 1] = n.y; r[k2 + 2] = n.z; } }
        tri.push(r); }
      if (id < 0 && !q.W && !q.m.isInstancedMesh && !q.flip[0]) R.M = q.M[0]; else if (id < 0 && !q.W && !q.m.isInstancedMesh) throw new Error('mirrored mesh ' + q.m.name);
      for (let c = 0; c < 3; c++) v[c].set(tri[c][0], tri[c][1], tri[c][2]); n.subVectors(v[1], v[0]).cross(e1.subVectors(v[2], v[0])); const area = n.length() / 2; if (area < 1e-9) continue; c3.copy(v[0]).add(v[1]).add(v[2]).divideScalar(3); const d = reach(c3.x, c3.y, c3.z, eyes), T = { r: tri, d, t: q.base + t };
      if (q.mat.transparent) R.G.push(T); else if (foliage) R.C.push(T); else { let s = 0; n.normalize(); for (const { position: e } of eyes) { e1.copy(e).sub(c3); const D = e1.length(); if (q.mat.side === 0 && e1.dot(n) < 0) continue; s = Math.max(s, area * Math.abs(e1.dot(n)) / D * (focal / D) ** 2); } T.s = s; { const l = Math.max(v[0].distanceTo(v[1]), v[1].distanceTo(v[2]), v[2].distanceTo(v[0])); T.thin = 2 * area / l * focal / Math.max(3, d) < 5; } (s > (d < 30 ? big / 3 : big) && !(T.thin && s < 6000 && s > big) ? R.A : R.B).push(T); }
    }
  }
  return out;
}
/** Long triangles that run from near to far are cut, so that each piece can have its own sharpness. An edge decides for itself, so neighbours agree. */
function split(R, eyes) {
  const dist = (r) => (r.d ??= reach(r[0], r[1], r[2], eyes)); const mids = new Map(), V = new Map(), key = (r) => { let k = V.get(r); if (!k) V.set(r, (k = V.size + 1)); return k; };
  const cut = (a, b) => { const da = dist(a), db = dist(b), L = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); return (Math.max(da, db) / Math.min(da, db) > 1.4 && L * focal / Math.max(da, db) > 40) || L * focal / Math.max(3, Math.min(da, db)) > 190; };
  const mid = (a, b) => { const x = key(a), y = key(b), k = x < y ? x + '_' + y : y + '_' + x; let m = mids.get(k); if (!m) { m = new Float32Array(a.length); for (let i = 0; i < a.length; i++) m[i] = (a[i] + b[i]) / 2; mids.set(k, m); } return m; };
  const go = (T, out, deep) => { const [a, b, c] = T.r, p = cut(a, b), q = cut(b, c), s = cut(c, a), n = p + q + s; if (!n || deep > 9) { out.push(T); return; } const make = (...r) => go({ ...T, r }, out, deep + 1);
    if (n === 3) { const x = mid(a, b), y = mid(b, c), z = mid(c, a); make(a, x, z); make(x, b, y); make(z, y, c); make(x, y, z); } else { const [A, B, Cc, P, Q] = p && !s ? [a, b, c, p, q] : q && !p ? [b, c, a, q, s] : [c, a, b, s, p], x = mid(A, B); if (Q) { const y = mid(B, Cc); make(A, x, y); make(A, y, Cc); make(x, B, y); } else { make(A, x, Cc); make(x, B, Cc); } void P; } };
  const out = []; for (const T of R.A) go(T, out, 0); R.A = out;
}

/** The pieces are looked at once more, so that only what is really in the picture gets room on the sheet. */
function sift(renderer, recs, S, eyes) {
  const all = recs; recs = recs.filter((R) => !holes(R.q.mat)); /* cut-out pieces have holes: they keep their first count and hide nothing here */ let n = 0; for (const R of recs) n += R.A.length; const pos = new Float32Array(n * 9), L = []; let i = 0; for (const R of recs) for (const T of R.A) { for (let c = 0; c < 3; c++) { pos[i * 9 + c * 3] = T.r[c][0]; pos[i * 9 + c * 3 + 1] = T.r[c][1]; pos[i * 9 + c * 3 + 2] = T.r[c][2]; } L.push(T); i++; }
  const g = new THREE.BufferGeometry(), sc = new THREE.Scene(), old = S.solid.children.map((o) => o.material), hides = [0, 1, 2].map((side) => new THREE.MeshBasicMaterial({ colorWrite: false, side, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 4 })); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const o = new THREE.Mesh(g, idMat({ mat: { side: 2 } }, { base: { value: 0 }, map: { value: null }, uvT: { value: new THREE.Matrix3() }, cut: { value: 0 }, top: { value: 9 } })); o.frustumCulled = false; sc.add(o);
  S.solid.children.forEach((q, k) => { if (!old[k].uniforms.cut.value) q.material = hides[old[k].side]; else q.visible = false; }); const px = sight(renderer, { total: n }, { solid: S.solid, clear: sc }, { cams: eyes, second: true }); S.solid.children.forEach((q, k) => { q.material = old[k]; q.visible = true; }); g.dispose(); L.forEach((T, k) => (T.p = px[k + 1])); let a = 0; for (const R of recs) { R.A = R.A.filter((T) => T.p >= 3); a += R.A.length; } void all; return [n, a];
}

// ---- 4. Laying the large ones out on the sheet: neighbours that lie in one plane stay together ---------------------------------------------------
function charts(recs, eyes, mid) {
  const L = [], a = new V3(), b = new V3(), c = new V3(), n = new V3(), d = new V3();
  for (const R of recs) {
    const T = R.A; if (!T.length) continue; const E = new Map(), kv = (r) => `${Math.round(r[0] * 500)},${Math.round(r[1] * 500)},${Math.round(r[2] * 500)}`;
    for (const t of T) { a.set(...t.r[0].subarray(0, 3)); b.set(...t.r[1].subarray(0, 3)); c.set(...t.r[2].subarray(0, 3)); n.subVectors(b, a).cross(d.subVectors(c, a)).normalize(); t.c = a.clone().add(b).add(c).divideScalar(3); if (R.q.mat.side !== 0 && n.dot(d.copy(mid).sub(t.c)) < 0) n.negate(); t.n = n.clone(); t.near = Math.min(...[...t.r, [t.c.x, t.c.y, t.c.z]].map((r) => seenAt(r, eyes) || 1e9)); if (t.near > 1e8) t.near = reach(t.c.x, t.c.y, t.c.z, eyes); t.lv = Math.log(t.near) / Math.log(1.45); t.k = t.r.map(kv); t.done = false; for (let i = 0; i < 3; i++) { const x = t.k[i], y = t.k[(i + 1) % 3], k = x < y ? x + '|' + y : y + '|' + x; (E.get(k) || E.set(k, []).get(k)).push(t); } }
    for (const seed of [...T].sort((x, y) => y.s - x.s)) {
      if (seed.done) continue; seed.done = true; const ch = { R, T: [seed], N: seed.n.clone() }, open = [seed];
      while (open.length) { const t = open.pop(); for (let i = 0; i < 3; i++) { const x = t.k[i], y = t.k[(i + 1) % 3]; for (const u of E.get(x < y ? x + '|' + y : y + '|' + x)) if (!u.done && u.n.dot(ch.N) > 0.95 && u.n.dot(t.n) > 0.97 && Math.abs(u.lv - seed.lv) < 0.75) { u.done = true; ch.T.push(u); open.push(u); } } }
      // the frame of the piece: one side along the way the eye looks over it, where it is foreshortened and needs fewer dots
      const N = ch.N, ctr = new V3(); let w = 0; for (const t of ch.T) { ctr.addScaledVector(t.c, t.s + 1); w += t.s + 1; } ctr.divideScalar(w); const D = ctr.clone().sub(mid).normalize(), V = D.addScaledVector(N, -D.dot(N)); if (V.lengthSq() < 0.05) V.set(0, 1, 0).addScaledVector(N, -N.y); if (V.lengthSq() < 0.01) V.set(1, 0, 0).addScaledVector(N, -N.x); V.normalize(); const U = new V3().crossVectors(V, N);
      let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9, ku = 0, kv2 = 0; for (const t of ch.T) for (const r of t.r) { a.set(r[0], r[1], r[2]); const x = a.dot(U), y = a.dot(V); u0 = Math.min(u0, x); u1 = Math.max(u1, x); v0 = Math.min(v0, y); v1 = Math.max(v1, y); }
      for (const t of ch.T) for (let i = 0; i < eyes.length; i += 2) { d.copy(t.c).sub(eyes[i].position); const l = Math.max(t.near, d.length()); d.normalize(); if (Math.abs(d.dot(N)) < 0.02) continue; ku = Math.max(ku, focal / l * Math.sqrt(Math.max(0, 1 - d.dot(U) ** 2))); kv2 = Math.max(kv2, focal / l * Math.sqrt(Math.max(0, 1 - d.dot(V) ** 2))); }
      kv2 = Math.max(kv2, ku * 0.1); ku = Math.max(ku, kv2 * 0.1); { // a slanting strip fills little of an upright frame: turn the frame with it when that saves room
        let best = (u1 - u0) * ku * (v1 - v0) * kv2; const F = { U: U.clone(), V: V.clone() }; for (let q = 1; q < 12; q++) { const an = q * Math.PI / 12, X = F.U.clone().multiplyScalar(Math.cos(an)).addScaledVector(F.V, Math.sin(an)), Y = new V3().crossVectors(N, X), kx = Math.hypot(ku * Math.cos(an), kv2 * Math.sin(an)), ky = Math.hypot(ku * Math.sin(an), kv2 * Math.cos(an)); let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const t of ch.T) for (const r of t.r) { const x = r[0] * X.x + r[1] * X.y + r[2] * X.z, y = r[0] * Y.x + r[1] * Y.y + r[2] * Y.z; a0 = Math.min(a0, x); a1 = Math.max(a1, x); b0 = Math.min(b0, y); b1 = Math.max(b1, y); } const s = (a1 - a0) * kx * (b1 - b0) * ky; if (s < best * 0.85) { best = s; Object.assign(ch, { U: X, V: Y, u0: a0, v0: b0, w: a1 - a0, h: b1 - b0, ku: kx, kv: ky }); } } if (!ch.ku) Object.assign(ch, { U, V, u0, v0, w: u1 - u0, h: v1 - v0, ku, kv: kv2 }); } L.push(ch);
    }
  }
  return L;
}
const PAD = 2;
/** Skyline packing. Returns false when they do not all fit. */
function pack(L, W, H, k) {
  for (const c of L) { c.pw = Math.max(1, Math.ceil(c.w * c.ku * k)) + PAD * 2 + 1; c.ph = Math.max(1, Math.ceil(c.h * c.kv * k)) + PAD * 2 + 1; if (c.pw > W || c.ph > H) return false; }
  let sky = [[0, 0, W]]; for (const c of [...L].sort((a, b) => b.ph - a.ph || b.pw - a.pw)) {
    let best = null; for (let i = 0; i < sky.length; i++) { const x = sky[i][0]; if (x + c.pw > W) break; let y = 0, left = c.pw, j = i, waste = 0; while (left > 0) { y = Math.max(y, sky[j][1]); left -= sky[j][2]; j++; } left = c.pw; j = i; while (left > 0) { waste += (y - sky[j][1]) * Math.min(left, sky[j][2]); left -= sky[j][2]; j++; } if (y + c.ph > H) continue; const s = y + c.ph + waste / c.pw * 0.5; if (!best || s < best.s) best = { s, x, y }; }
    if (!best) return false; c.x = best.x; c.y = best.y; const nx = [], x0 = best.x, x1 = best.x + c.pw; let put = false; for (const [x, y, w] of sky) { const e = x + w; if (e <= x0 || x >= x1) { if (!put && x >= x1) { nx.push([x0, best.y + c.ph, c.pw]); put = true; } nx.push([x, y, w]); continue; } if (x < x0) nx.push([x, y, x0 - x]); if (!put) { nx.push([x0, best.y + c.ph, c.pw]); put = true; } if (e > x1) nx.push([x1, y, e - x1]); } if (!put) nx.push([x0, best.y + c.ph, c.pw]); sky = nx.reduce((s, q) => { const l = s[s.length - 1]; if (l && l[1] === q[1]) l[2] += q[2]; else s.push(q); return s; }, []);
  }
  L.top = Math.max(...sky.map((s) => s[1])); return true;
}
function layout(L, W, H, most = 1) { let lo = 0.05, hi = most; if (pack(L, W, H, hi)) return hi; for (let i = 0; i < 8; i++) { const k = (lo + hi) / 2; if (pack(L, W, H, k)) lo = k; else hi = k; } pack(L, W, H, lo); return lo; }

// ---- 5. Drawing them on the sheet with their own materials ------------------------------------------------------------------------------------
const flat = new Map();
function flatMat(src, colours) {
  const k = src.uuid + colours; let c = flat.get(k); if (c) return c; c = src.clone(); c.userData = src.userData; if (colours) c.vertexColors = true; Object.assign(c, { side: THREE.DoubleSide, transparent: false, blending: THREE.NoBlending, depthTest: false, depthWrite: false, polygonOffset: false, fog: false });
  c.onBeforeCompile = function (sh, r) { src.onBeforeCompile.call(src, sh, r); sh.vertexShader = 'attribute vec2 aAt;\n' + sh.vertexShader.replace(/}\s*$/, ' gl_Position=vec4(aAt*2.-1.,0.,1.); }'); }; c.customProgramCacheKey = () => 'sheet' + src.customProgramCacheKey(); flat.set(k, c); return c;
}
/** Triangles with their place on the sheet -> meshes. items: [{R, r: [3 corners], at: [6 numbers in dots]}] */
function meshes(items, W, H) {
  const by = new Map(); for (const i of items) (by.get(i.R) || by.set(i.R, []).get(i.R)).push(i); const out = [];
  for (const [R, L] of by) { const g = new THREE.BufferGeometry(), N = L.length * 3, at = new Float32Array(N * 2), w = new Float32Array(N * 3); L.forEach((q, i) => { for (let c = 0; c < 3; c++) { at[(i * 3 + c) * 2] = q.at[c * 2] / W; at[(i * 3 + c) * 2 + 1] = q.at[c * 2 + 1] / H; w.set(q.r[c].subarray(0, 3), (i * 3 + c) * 3); } });
    for (const k of R.names) { const s = R.size[k], o = R.off[k], a = new Float32Array(N * s); L.forEach((q, i) => { for (let c = 0; c < 3; c++) for (let j = 0; j < s; j++) a[(i * 3 + c) * s + j] = q.r[c][o + j]; }); g.setAttribute(k, new THREE.BufferAttribute(a, s)); } g.setAttribute('aAt', new THREE.BufferAttribute(at, 2)); g.setAttribute('aW', new THREE.BufferAttribute(w, 3));
    const m = new THREE.Mesh(g, flatMat(R.q.mat, R.q.m.isInstancedMesh && !!R.q.m.instanceColor)); m.frustumCulled = false; m.receiveShadow = R.q.m.receiveShadow; m.matrixAutoUpdate = false; m.matrix.copy(R.M); m.matrixWorld.copy(R.M); m.userData.R = R; out.push(m); }
  return out;
}
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; const quadScene = new THREE.Scene().add(quad), quadCam = new THREE.Camera(); quadScene.matrixWorldAutoUpdate = false;
const pass = (renderer, mat, rt) => { quad.material = mat; renderer.setRenderTarget(rt); renderer.render(quadScene, quadCam); };
const FS = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';

/**
 * o: { renderer, scene (light, sky light), sun, items, W, H, S: numbered scene (what keeps the sky off), box: {c, r} for the sky shade, fog, exposure, dirs }
 * Returns 8-bit pictures: lit (sun where it falls), shade (no sun), and the raw alpha.
 */
export function sheet(o) {
  const { renderer, W, H } = o, T = (type) => new THREE.WebGLRenderTarget(W, H, { type, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false }), M = meshes(o.items, W, H), sc = new THREE.Scene(); sc.environment = o.scene.environment; sc.environmentIntensity = o.scene.environmentIntensity; for (const m of M) sc.add(m);
  const cam = new THREE.PerspectiveCamera(); cam.position.copy(o.eye || MID); cam.updateMatrixWorld(true); const home = o.sun.parent; sc.add(o.sun, o.sun.target); o.sun.updateMatrixWorld(true); o.sun.target.updateMatrixWorld(true);
  const auto = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false; renderer.setClearColor(0, 0); const A = T(THREE.HalfFloatType), B = T(THREE.HalfFloatType), P = T(THREE.FloatType), N = T(THREE.HalfFloatType), S = T(THREE.FloatType);
  const power = o.sun.intensity; renderer.setRenderTarget(A); renderer.clear(); renderer.render(sc, cam); o.sun.intensity = 0; renderer.setRenderTarget(B); renderer.clear(); renderer.render(sc, cam); o.sun.intensity = power; home.add(o.sun, o.sun.target);
  // where each dot is in the world and which way it faces
  const geo = (frag) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, depthTest: false, blending: THREE.NoBlending, vertexShader: 'attribute vec2 aAt; attribute vec3 aW; varying vec3 w; void main(){ w=aW; gl_Position=vec4(aAt*2.-1.,0.,1.); }', fragmentShader: `varying vec3 w; uniform vec3 eye; void main(){ ${frag} }`, uniforms: { eye: { value: cam.position } } });
  const was = M.map((m) => m.material), gp = geo('gl_FragColor=vec4(w,1.);'), gn = geo('vec3 n=normalize(cross(dFdx(w),dFdy(w))); if(dot(n,eye-w)<0.) n=-n; gl_FragColor=vec4(n,1.);'); for (const [rt, mt] of [[P, gp], [N, gn]]) { for (const m of M) m.material = mt; renderer.setRenderTarget(rt); renderer.clear(); renderer.render(sc, cam); } M.forEach((m, i) => (m.material = was[i]));
  // how much of the sky each dot sees: the scene is looked at from many sides of the sky, and what a side cannot see gets nothing from it
  const Z = 4096, dz = new THREE.WebGLRenderTarget(Z, Z, { type: THREE.FloatType, format: THREE.RedFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), oc = new THREE.OrthographicCamera(-o.box.r, o.box.r, o.box.r, -o.box.r, 1, 900), K = o.dirs || 96;
  const add = new THREE.ShaderMaterial({ depthTest: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, uniforms: { p: { value: P.texture }, n: { value: N.texture }, z: { value: dz.texture }, m: { value: new M4() }, d: { value: new V3() }, b: { value: o.bias || 0.1 }, tx: { value: 2 * o.box.r / Z } }, vertexShader: FS, fragmentShader: 'varying vec2 vUv; uniform sampler2D p,n,z; uniform mat4 m; uniform vec3 d; uniform float b,tx; void main(){ vec4 w=texture2D(p,vUv); if(w.a<.5) discard; vec3 k=texture2D(n,vUv).xyz; float c=dot(k,d); if(c<=0.) discard; vec4 q=m*vec4(w.xyz+k*(b+tx),1.); vec2 u=q.xy*.5+.5; float s=1.; if(u.x>0.&&u.y>0.&&u.x<1.&&u.y<1.){ float e=q.z*.5+.5; s=step(e,texture2D(z,u).r); } gl_FragColor=vec4(c*s,c,0.,0.); }' });
  const deep = new Map(); for (const ob of o.S.solid.children) { deep.set(ob, ob.material); ob.material = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: ob.material.uniforms, vertexShader: 'uniform mat3 uvT; varying vec2 u; void main(){ u=(uvT*vec3(uv,1.)).xy; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 u; uniform sampler2D map; uniform float cut,top; void main(){ if(cut>0.){ float a=texture2D(map,u).a; if(a<cut||a>=top) discard; } gl_FragColor=vec4(gl_FragCoord.z); }' }); }
  renderer.setRenderTarget(S); renderer.clear(); renderer.autoClear = false; const pm = new M4(); for (let i = 0; i < K; i++) { const y = 1 - (i + 0.5) / K * 1.0, r = Math.sqrt(1 - y * y), a = i * 2.399963, d = add.uniforms.d.value.set(Math.cos(a) * r, Math.max(0.03, y), Math.sin(a) * r).normalize(); oc.position.copy(o.box.c).addScaledVector(d, 450); oc.up.set(Math.abs(d.y) > 0.9 ? 1 : 0, Math.abs(d.y) > 0.9 ? 0 : 1, 0); oc.lookAt(o.box.c); oc.updateMatrixWorld(true); oc.updateProjectionMatrix(); renderer.setClearColor(0xffffff, 1); renderer.setRenderTarget(dz); renderer.clear(); renderer.render(o.S.solid, oc); add.uniforms.m.value.copy(pm.multiplyMatrices(oc.projectionMatrix, oc.matrixWorldInverse)); renderer.setClearColor(0, 0); pass(renderer, add, S); }
  for (const [ob, mt] of deep) { ob.material.dispose(); ob.material = mt; } dz.dispose();
  // light -> the colours of the finished picture, the same way the scene does it
  const out = new THREE.WebGLRenderTarget(W, H, { depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), fin = (lit) => new THREE.ShaderMaterial({ depthTest: false, blending: THREE.NoBlending, uniforms: { a: { value: A.texture }, b: { value: B.texture }, s: { value: S.texture }, p: { value: P.texture }, n: { value: N.texture }, floorV: { value: o.floor ?? 0.4 }, eye: { value: cam.position }, fogC: { value: o.fog?.color || new THREE.Color(0) }, fogD: { value: o.fog?.density || 0 }, toneMappingExposure: { value: o.exposure }, on: { value: lit } }, vertexShader: FS, fragmentShader: `varying vec2 vUv; uniform sampler2D a,b,s,p,n; uniform float floorV; uniform vec3 eye,fogC; uniform float fogD,on;
${THREE.ShaderChunk.tonemapping_pars_fragment}
    void main(){ vec4 x=texture2D(a,vUv), y=texture2D(b,vUv); vec2 q=texture2D(s,vUv).xy; vec4 w=texture2D(p,vUv); if(w.a<.5){ gl_FragColor=vec4(0.); return; } float up=texture2D(n,vUv).y*.5+.5, v=q.y>0.?q.x/q.y:.75; v=mix(.86,v,up); v=v/(1.-.55*(1.-v)); v=mix(floorV,1.,v); vec3 c=y.rgb*v+on*max(x.rgb-y.rgb,0.); float f=fogD*distance(w.xyz,eye); c=mix(fogC,c,exp(-f*f)); c=ACESFilmicToneMapping(c); c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c)); gl_FragColor=vec4(clamp(c,0.,1.),x.a); }` });
  const read = (lit) => { const mt = fin(lit); pass(renderer, mt, out); const d = new Uint8Array(W * H * 4); renderer.readRenderTargetPixels(out, 0, 0, W, H, d); mt.dispose(); return d; }; const R = { lit: read(1), shade: o.both ? read(0) : null, W, H };
  const pt = new Float32Array(0); void pt; for (const t of [A, B, P, N, S, out]) t.dispose(); for (const m of M) m.geometry.dispose(); renderer.setRenderTarget(null); renderer.autoClear = true; renderer.shadowMap.autoUpdate = auto; return R;
}

/** Small ones: every triangle gets a square of 4 x 4 dots (leaves 8 x 8); returns colours per corner, and how much of it was there. */
function cells(list, n, o) {
  const W = 2048, per = Math.floor(W / n), H = Math.ceil(list.length / per) * n; const items = list.map(({ R, t }, i) => { const x = (i % per) * n, y = Math.floor(i / per) * n, r = t.r, a = r[0], b = r[1], c = r[2], e = o.eye || MID, nx = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), nz = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), front = nx * (e.x - a[0]) + ny * (e.y - a[1]) + nz * (e.z - a[2]) >= 0 || R.q.mat.side === 0; return { R, r, at: front ? [x, y, x + n, y, x, y + n] : [x, y, x, y + n, x + n, y], front }; });
  if (!list.length) return { n: 0 }; const S = sheet({ ...o, items, W, H }), one = (D) => { const c = new Float32Array(list.length * 12); for (let i = 0; i < list.length; i++) { const x = (i % per) * n, y = Math.floor(i / per) * n, get = (u, v) => ((y + v) * W + x + u) * 4, mean = [0, 0, 0, 0]; let k = 0, cover = 0; for (let v = 0; v < n - 1; v++) for (let u = 0; u + v < n - 1; u++) { const q = get(u, v), a = D[q + 3] / 255; cover += 1; if (a < 0.02 && D[q] + D[q + 1] + D[q + 2] === 0) continue; k++; for (let j = 0; j < 4; j++) mean[j] += D[q + j]; } if (k) for (let j = 0; j < 4; j++) mean[j] /= k; if (n === 4 && k < cover * 0.34) continue; /* it lies in an opening */ const far = n / 2; const P = items[i].front ? [[0, 0], [far, 0], [0, far]] : [[0, 0], [0, far], [far, 0]]; for (let q = 0; q < 3; q++) { const g = get(...P[q]), there = D[g + 3] || D[g] + D[g + 1] + D[g + 2]; for (let j = 0; j < 3; j++) c[i * 12 + q * 4 + j] = n === 4 && there ? D[g + j] * 0.8 + mean[j] * 0.2 : mean[j]; c[i * 12 + q * 4 + 3] = n === 4 ? mean[3] : 255 * k / cover; } } return c; };
  return { n: list.length, lit: one(S.lit), shade: S.shade ? one(S.shade) : null };
}

/** Everything of one set of triangles, ready to be written down. */
export function bake(o, C, px, { W = 4096, H = 2048, big = 24, least = 2, eyes = EYES, most = 1, all = false } = {}) {
  window.__charts = null; const recs = records(C, px, { big, least, eyes, all }); for (const R of recs) split(R, eyes); if (o.S) say('pieces ' + sift(o.renderer, recs, o.S, eyes)); const L = charts(recs, eyes, o.eye || MID).filter((c) => { if (c.T.reduce((q, t) => q + t.s, 0) >= 45) return true; for (const t of c.T) c.R.B.push(t); return false; }); say(L.length + ' pieces of paper'); const k = L.length ? layout(L, W, H, most) : 0, items = [], A = { pos: [], uv: [], cut: [] };
  for (const c of L) for (const t of c.T) { const at = []; for (const r of t.r) { const x = r[0] * c.U.x + r[1] * c.U.y + r[2] * c.U.z - c.u0, y = r[0] * c.V.x + r[1] * c.V.y + r[2] * c.V.z - c.v0; at.push(c.x + PAD + 0.5 + x * c.ku * k, c.y + PAD + 0.5 + y * c.kv * k); A.pos.push(r[0], r[1], r[2]); } items.push({ R: c.R, r: t.r, at }); A.uv.push(...at); A.cut.push(holes(c.R.q.mat) ? 1 : 0); }
  window.__charts = L; const pic = items.length ? sheet({ ...o, items, W, H }) : null, list = (k2) => recs.flatMap((R) => R[k2].map((t) => ({ R, t }))), pos = (Q) => { const p = new Float32Array(Q.length * 9); Q.forEach(({ t }, i) => { for (let c = 0; c < 3; c++) p.set(t.r[c].subarray(0, 3), i * 9 + c * 3); }); return p; };
  const lb = list('B'), lg = list('G'), lc = list('C'), B = cells(lb, 4, o), G = cells(lg, 4, o), F = cells(lc, 8, { ...o, floor: 0.88 });
  const maps = []; const kind = Float32Array.from(lc, ({ R }) => { const m = R.q.mat.map; let i = maps.indexOf(m); if (i < 0) i = maps.push(m) - 1; return i; }), uv = new Float32Array(lc.length * 6); lc.forEach(({ R, t }, i) => { for (let c = 0; c < 3; c++) { uv[i * 6 + c * 2] = t.r[c][R.off.uv]; uv[i * 6 + c * 2 + 1] = t.r[c][R.off.uv + 1]; } });
  return { k, charts: L.length, top: L.top, A: { pos: new Float32Array(A.pos), uv: new Float32Array(A.uv), cut: new Uint8Array(A.cut) }, pic, B: { ...B, pos: pos(lb), px: Float32Array.from(lb, ({ t }) => (px ? px[t.t + 1] : 9)) }, G: { ...G, pos: pos(lg) }, F: { ...F, pos: pos(lc), uv, kind, maps } };
}
export { THREE, AIR, clock, EYES, MID, numbered, focal, quad, pass, FS };

// ---- 6. The whole job, in the page of the running city -----------------------------------------------------------------------------------------
export const say = (t) => { (window.__card ||= []).push(`${(performance.now() / 1000).toFixed(1)} ${t}`); };
let TO = 'http://127.0.0.1:5194';
export const send = async (name, data) => { const r = await fetch(`${TO}/put/${name}`, { method: 'POST', body: data }); if (!r.ok) throw new Error(name + ' ' + r.status); };
export const parts = async (dir, o, meta = {}) => { const list = {}; for (const [k, v] of Object.entries(o)) if (ArrayBuffer.isView(v)) { list[k] = [v.constructor.name, v.length]; await send(`${dir}.${k}.bin`, v); } await send(`${dir}.json`, JSON.stringify({ ...meta, list })); };
const png = (img, W = img.width, H = img.height) => { const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(img, 0, 0, W, H); return new Promise((r) => c.toBlob(r, 'image/png')); };

/** Standing in the way of the card's own traffic (someone about to cross when the clock stopped). */
export const inLane = (d, x) => ['ks', 'kn'].some((k) => d.fleet.T.paths[k].nearest(x.e, x.n).d < 1.35);
/** Stop the clock, choose the hour, send home what moves. */
export function freeze(d, hour = 16.3) {
  window.requestAnimationFrame = () => 0; const cam = d.camera, v = shot(0); d.look(v.eye[0], -v.eye[2], v.eye[1], v.at[0], -v.at[2], v.at[1], v.fov); cam.updateMatrixWorld(true); d.air({ hour, sky: 0 }, true);
  for (const x of d.people.crowd.people) if (!x.still || inLane(d, x)) { x.rank = 9; if (x.cross) { x.cross.on.leave(x.cross); x.cross.got?.clear?.(); } } d.people.rethink?.(); d.people.crowd.rethink?.(); for (let i = 0; i < 40; i++) { d.people.update(1 / 30, cam); } d.fleet.update(0, cam); d.env.update(0.016, new V3(-325, 0, 490)); AIR.scrOn.value = 0; clock.uT.value = 1e3;
  // vehicles on the move are drawn by the card itself
  d.fleet.root.children.forEach((o) => { if (o.isInstancedMesh || o.userData.wheels) o.userData.nocard = true; }); for (const m of d.fleet.movers) if (m.own) m.own.visible = false; for (const o of d.fleet.root.children) if (o.isInstancedMesh) o.visible = false;
}
export function sunShadow(d, c, r, size = 8192) { const s = d.sun, dir = s.userData.dir; s.target.position.copy(c); s.position.copy(c).addScaledVector(dir, 250); Object.assign(s.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 5, far: 600 }); s.shadow.camera.updateProjectionMatrix(); s.shadow.map?.dispose(); s.shadow.map = null; s.shadow.mapSize.set(size, size); s.updateMatrixWorld(true); s.target.updateMatrixWorld(true); }
export const theSun = (d) => { let s = null; d.scene.traverse((o) => { if (o.isDirectionalLight) s = o; }); return s; };
export async function still(d, { W = 4096, H = 2048, keep = null } = {}) {
  const { renderer, scene } = d; d.sun = theSun(d); const box = new THREE.Box3(new V3(-480, -30, 425), new V3(-200, 120, 1100)); say('collecting'); const C = collect(scene, box), all = collect(scene, new THREE.Box3(new V3(-420, -30, 390), new V3(-230, 160, 700))), S = numbered(C), S2 = numbered(all); say(C.total + ' triangles'); const px = sight(renderer, C, S); say('seen');
  const c = new V3(-322, 0, 505), r = 118; sunShadow(d, c, r); renderer.shadowMap.needsUpdate = true; const rt = new THREE.WebGLRenderTarget(64, 64); renderer.setRenderTarget(rt); renderer.render(scene, d.camera); renderer.setRenderTarget(null); rt.dispose(); say('shadow');
  const o = { renderer, scene, sun: d.sun, S: S2, box: { c: new V3(-322, 10, 505), r: 125 }, fog: scene.fog, exposure: renderer.toneMappingExposure, dirs: 128, keep }; const q = bake(o, C, px, { W, H }); say(`sheet ${q.k.toFixed(3)} charts ${q.charts} top ${q.top} A ${q.A.cut.length} B ${q.B.n} F ${q.F.n} G ${q.G.n}`); S.drop(); if (o.keep) o.keep(S2, all); else S2.drop();
  await send('path.json', JSON.stringify(PATH)); await parts('stillA', { ...q.A, pic: q.pic.lit }, { W, H, k: q.k }); await parts('stillB', { pos: q.B.pos, col: q.B.lit, px: q.B.px }); await parts('stillG', { pos: q.G.pos, col: q.G.lit || new Float32Array(0) }); await parts('stillF', { pos: q.F.pos, col: q.F.lit, uv: q.F.uv, kind: q.F.kind }, { maps: q.F.maps.map((m) => ({ offset: m.offset.toArray(), repeat: m.repeat.toArray(), flipY: m.flipY })) }); for (let i = 0; i < q.F.maps.length; i++) await send(`leaf${i}.png`, await png(q.F.maps[i].image)); say('sent'); return q;
}
/** The sky as the camera sees it: a strip of it by compass and height, in finished colours. */
export async function skyStrip(d, W = 1024, H = 512) {
  const { renderer, scene } = d; let sky = null; scene.traverse((o) => { if (o.name === 'sky') sky = o; }); const [a0, a1, e0, e1] = [118, 262, -4, 60], rt = new THREE.WebGLRenderTarget(W, H, { depthBuffer: false }), m = sky.material.clone(); m.uniforms = sky.material.uniforms; m.side = THREE.DoubleSide; m.depthTest = false; m.blending = THREE.NoBlending;
  m.vertexShader = `varying vec3 d; varying vec2 q; void main(){ q=uv; d=vec3(0.); gl_Position=vec4(position.xy,0.,1.); }`; m.fragmentShader = (THREE.ShaderChunk.tonemapping_pars_fragment.replace('uniform float toneMappingExposure;', `const float toneMappingExposure=${renderer.toneMappingExposure.toFixed(4)};`) + m.fragmentShader).replace('varying vec3 d;', 'varying vec2 q;').replace('vec3 v=normalize(d);', `float az=radians(mix(${a0}.,${a1}.,q.x)), el=radians(mix(${e0}.0,${e1}.,q.y)); vec3 v=vec3(sin(az)*cos(el),max(0.,sin(el)),-cos(az)*cos(el));`).replace('gl_FragColor=vec4(c*1.12,1.);', 'c=ACESFilmicToneMapping(c*1.12); c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c)); gl_FragColor=vec4(c,1.);');
  const g = new THREE.PlaneGeometry(2, 2), sc = new THREE.Scene(), o = new THREE.Mesh(g, m); o.frustumCulled = false; sc.add(o); renderer.setRenderTarget(rt); renderer.render(sc, new THREE.Camera()); const px = new Uint8Array(W * H * 4); renderer.readRenderTargetPixels(rt, 0, 0, W, H, px); renderer.setRenderTarget(null); await parts('sky', { pic: px }, { W, H, az: [a0, a1], el: [e0, e1] });
}
