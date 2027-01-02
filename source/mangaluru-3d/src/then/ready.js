// An old place, finished beforehand and kept: place.bin in the folder of each view, for phones only. A phone took seven to twelve seconds to work out every leaf, tile and finger; unpacking them takes about one.
// Made by scripts/bake-then.mjs from the very same code that builds the place on a computer, so nothing looks different; scripts/check-then.mjs says when a fresh file is due. Without the file the phone builds everything itself, as before.
// What is in it: shapes as whole numbers, each as the difference from the one before, low and high bytes apart (that presses well), and in front a list of what stands where and how its material is made. Materials with code of their own are made here and now from recipes.
import * as THREE from 'three';
import { place } from '../reveal.js';
import { skeleton } from '../people/pose.js';

const MAKE = new Map();
/** A material with code of its own, and how to make it again: name, then what f was called with (plain values only). */
export const recipe = (name, f) => { const g = (...a) => { const m = f(...a); m.userData.make = [name, ...a]; return m; }; if (MAKE.has(name)) throw Error(`two materials are called ${name}`); MAKE.set(name, g); return g; };
const PLAIN = { roughness: 1, metalness: 0, side: 0, vertexColors: false, envMapIntensity: 1, emissiveIntensity: 1 }, HEAD = 8;
const tell = (m) => { const u = m.userData; if (u.make) return { make: u.make, layer: u.layer }; if (u.kit) return { kit: u.kit, layer: u.layer }; if (u.key || u.patch || !m.isMeshStandardMaterial || m.map) throw Error(`no recipe for the material ${m.name || u.key || m.type}`); const o = {}; for (const k in PLAIN) if (m[k] !== PLAIN[k]) o[k] = m[k]; if (m.color.getHex() !== 0xffffff) o.color = m.color.getHex(); if (m.emissive.getHex()) o.emissive = m.emissive.getHex(); return { plain: o, name: m.name, layer: u.layer }; };
const again = (q, mats) => { let m; if (q.make) m = MAKE.get(q.make[0])(...q.make.slice(1)); else if (q.kit) { m = mats[q.kit].clone(); m.userData = { ...mats[q.kit].userData }; } else { m = new THREE.MeshStandardMaterial(q.plain); m.name = q.name; if (!m.side) { m.side = THREE.DoubleSide; m.shadowSide = THREE.BackSide; } /* both sides, like most others, so that they share one program; the shadow stays as it was */ } return m; };

// ---- numbers
/** How each kind of number is kept. n: directions in a byte; c: colours, the root of them in a byte; w: shares that add up to one; b: bytes as they are; i: which corners; f: anything, 65536 steps between least and most; m: where a piece stands, how it is turned and how large. */
const KIND = (k, a) => (k === 'normal' ? 'n' : k === 'color' ? 'c' : k === 'weights' ? 'w' : a.array instanceof Uint8Array ? 'b' : 'f'), M4 = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), TURN = 511;
class Writer {
  constructor() { this.parts = []; this.seen = new Map(); this.list = []; }
  /** One row of whole numbers, in `bytes` bytes each. */
  row(n, bytes, get) { const o = new Uint8Array(n * bytes), top = bytes === 3 ? 0xffffff : bytes === 2 ? 0xffff : 0xff; let was = 0; for (let i = 0; i < n; i++) { const v = get(i), d = (v - was) & top; was = v; for (let b = 0; b < bytes; b++) o[b * n + i] = (d >>> (8 * b)) & 255; } this.parts.push(o); }
  span(n, get, steps = 65535) { let a = Infinity, b = -Infinity; for (let i = 0; i < n; i++) { const v = get(i); if (v < a) a = v; if (v > b) b = v; } const s = (b - a) / steps; if (s > 0) this.row(n, steps > 255 ? 2 : 1, (i) => Math.round((get(i) - a) / s)); return [a, s > 0 ? s : 0]; }
  add(a, kind) {
    if (this.seen.has(a)) return this.seen.get(a); const id = this.list.length, v = a.array, z = a.itemSize, n = a.count, q = { k: kind, n, z }; this.list.push(q); this.seen.set(a, id);
    if (kind === 'f') { q.r = []; for (let c = 0; c < z; c++) q.r.push(this.span(n, (i) => v[i * z + c])); }
    if (kind === 'n') for (let c = 0; c < 3; c++) this.row(n, 1, (i) => Math.round(Math.max(-1, Math.min(1, v[i * 3 + c])) * 127) & 255);
    if (kind === 'c') { q.s = 1e-6; for (const w of v) { if (w < -1e-4) throw Error('a colour below nothing'); q.s = Math.max(q.s, w); } for (let c = 0; c < 3; c++) this.row(n, 1, (i) => Math.round(Math.sqrt(Math.max(0, v[i * 3 + c]) / q.s) * 255)); }
    if (kind === 'w') for (let c = 0; c < z; c++) this.row(n, 1, (i) => Math.round(v[i * z + c] * 255));
    if (kind === 'b') { q.norm = +a.normalized; for (let c = 0; c < z; c++) this.row(n, 1, (i) => v[i * z + c]); }
    if (kind === 'i') { let was = 0; const d = new Uint32Array(n); for (let i = 0; i < n; i++) { const e = v[i] - was; was = v[i]; d[i] = e < 0 ? -2 * e - 1 : 2 * e; } const o = new Uint8Array(n * 3); for (let i = 0; i < n; i++) for (let b = 0; b < 3; b++) o[b * n + i] = (d[i] >>> (8 * b)) & 255; this.parts.push(o); q.wide = +(v instanceof Uint32Array); }
    if (kind === 'm') { const A = [new Float32Array(n * 3), new Float32Array(n * 4), new Float32Array(n * 3)]; let one = true; for (let i = 0; i < n; i++) { M4.fromArray(v, i * 16).decompose(P, Q, S); const B = new THREE.Matrix4().compose(P, Q, S), big = Math.max(Math.abs(S.x), Math.abs(S.y), Math.abs(S.z)); if (B.elements.some((w, k) => Math.abs(w - v[i * 16 + k]) > 2e-3 * (k > 11 ? 1 : big))) throw Error('a piece is askew'); if (Q.w < 0) Q.set(-Q.x, -Q.y, -Q.z, -Q.w); A[0].set(P.toArray(), i * 3); A[1].set(Q.toArray(), i * 4); A[2].set(S.toArray(), i * 3); if (Math.abs(S.y - S.x) + Math.abs(S.z - S.x) > 1e-4 * big) one = false; }
      q.r = [0, 1, 2].map((c) => this.span(n, (i) => A[0][i * 3 + c])); for (let c = 0; c < 4; c++) this.row(n, 2, (i) => Math.round(A[1][i * 4 + c] * TURN) + TURN); q.s = (one ? [0] : [0, 1, 2]).map((c) => this.span(n, (i) => A[2][i * 3 + c], 1023)); }
    return id;
  }
}
/** Reads them back in the order they were written. */
class Reader {
  constructor(bytes, list) { this.b = bytes; this.list = list; this.at = 0; this.made = []; }
  row(n, bytes, put) { const b = this.b, o = this.at; let v = 0; if (bytes === 1) for (let i = 0; i < n; i++) { v = (v + b[o + i]) & 255; put(i, v); } else for (let i = 0; i < n; i++) { v = (v + (b[o + i] | (b[o + n + i] << 8))) & 65535; put(i, v); } this.at += n * bytes; }
  span(n, [a, s], put, bytes = 2) { if (s) this.row(n, bytes, (i, v) => put(i, a + v * s)); else for (let i = 0; i < n; i++) put(i, a); }
  next() {
    const { k, n, z, r, s, norm, wide } = this.list[this.made.length]; let a;
    if (k === 'f') { const o = new Float32Array(n * z); for (let c = 0; c < z; c++) this.span(n, r[c], (i, v) => { o[i * z + c] = v; }); a = new THREE.BufferAttribute(o, z); }
    if (k === 'n') { const o = new Int8Array(n * 4); for (let c = 0; c < 3; c++) this.row(n, 1, (i, v) => { o[i * 4 + c] = v; }); a = new THREE.BufferAttribute(o, 4, true); }
    if (k === 'c') { const T = Float32Array.from({ length: 256 }, (_, v) => (v / 255) ** 2 * s), o = new Float32Array(n * 3); for (let c = 0; c < 3; c++) this.row(n, 1, (i, v) => { o[i * 3 + c] = T[v]; }); a = new THREE.BufferAttribute(o, 3); }
    if (k === 'w') { const o = new Float32Array(n * z); for (let c = 0; c < z; c++) this.row(n, 1, (i, v) => { o[i * z + c] = v; }); for (let i = 0; i < n; i++) { let t = 0; for (let c = 0; c < z; c++) t += o[i * z + c]; for (let c = 0; c < z; c++) o[i * z + c] /= t || 1; } a = new THREE.BufferAttribute(o, z); }
    if (k === 'b') { const o = new Uint8Array(n * z); for (let c = 0; c < z; c++) this.row(n, 1, (i, v) => { o[i * z + c] = v; }); a = new THREE.BufferAttribute(o, z, !!norm); }
    if (k === 'i') { const o = wide ? new Uint32Array(n) : new Uint16Array(n), b = this.b, p = this.at; let v = 0; for (let i = 0; i < n; i++) { const d = b[p + i] | (b[p + n + i] << 8) | (b[p + 2 * n + i] << 16); v += d & 1 ? -((d + 1) >>> 1) : d >>> 1; o[i] = v; } this.at += n * 3; a = new THREE.BufferAttribute(o, 1); }
    if (k === 'm') { const o = new Float32Array(n * 16), q = new Float32Array(n * 4), e = new Float32Array(n * 3); for (let c = 0; c < 3; c++) this.span(n, r[c], (i, v) => { o[i * 16 + 12 + c] = v; }); for (let c = 0; c < 4; c++) this.row(n, 2, (i, v) => { q[i * 4 + c] = (v - TURN) / TURN; }); s.forEach((w, c) => this.span(n, w, (i, v) => { if (s.length === 1) e[i * 3] = e[i * 3 + 1] = e[i * 3 + 2] = v; else e[i * 3 + c] = v; }));
      for (let i = 0; i < n; i++) { let x = q[i * 4], y = q[i * 4 + 1], t = q[i * 4 + 2], w = q[i * 4 + 3]; const l = Math.hypot(x, y, t, w) || 1; x /= l; y /= l; t /= l; w /= l; const j = i * 16, a1 = e[i * 3], b1 = e[i * 3 + 1], c1 = e[i * 3 + 2]; o[j] = (1 - 2 * (y * y + t * t)) * a1; o[j + 1] = 2 * (x * y + w * t) * a1; o[j + 2] = 2 * (x * t - w * y) * a1; o[j + 4] = 2 * (x * y - w * t) * b1; o[j + 5] = (1 - 2 * (x * x + t * t)) * b1; o[j + 6] = 2 * (y * t + w * x) * b1; o[j + 8] = 2 * (x * t + w * y) * c1; o[j + 9] = 2 * (y * t - w * x) * c1; o[j + 10] = (1 - 2 * (x * x + y * y)) * c1; o[j + 15] = 1; } a = new THREE.InstancedBufferAttribute(o, 16); }
    this.made.push(a); return a;
  }
}

// ---- patches
/** A phone held upright sees a narrow slice of the place. So everything large is kept in patches of about this many triangles, each of which is left out while it lies outside the picture. */
const PATCH = 14000;
/** n points at(i, axis) -> lists of numbers, lying close together in each. */
function patches(n, at, most) { const out = [], cut = (L) => { if (L.length <= most) { out.push(L.sort((a, b) => a - b)); return; } let axis = 0, wide = -1; for (const c of [0, 2, 1]) { let a = Infinity, b = -Infinity; for (const i of L) { const v = at(i, c); if (v < a) a = v; if (v > b) b = v; } if (b - a > wide * 1.001) { wide = b - a; axis = c; } } L.sort((a, b) => at(a, axis) - at(b, axis) || a - b); const h = L.length >> 1; cut(L.slice(0, h)); cut(L.slice(h)); }; cut(Array.from({ length: n }, (_, i) => i)); return out; }
/** A mesh -> the meshes that show the same in patches. */
function inPatches(o) {
  const g = o.geometry, I = g.index, P = g.attributes.position, tris = (I ? I.count : P.count) / 3; if (!o.frustumCulled) return [o]; const like = (m) => { m.name = o.name; m.castShadow = o.castShadow; m.receiveShadow = o.receiveShadow; m.renderOrder = o.renderOrder; m.customDepthMaterial = o.customDepthMaterial; m.position.copy(o.position); m.quaternion.copy(o.quaternion); m.scale.copy(o.scale); return m; };
  if (o.isInstancedMesh) { if (tris * o.count < PATCH * 1.5) return [o]; const A = o.instanceMatrix.array, C = o.instanceColor?.array; return patches(o.count, (i, c) => A[i * 16 + 12 + c], Math.max(1, PATCH / tris)).map((L) => { const m = like(new THREE.InstancedMesh(g, o.material, L.length)); if (C) m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(L.length * 3), 3); L.forEach((i, k) => { m.instanceMatrix.array.set(A.subarray(i * 16, i * 16 + 16), k * 16); if (C) m.instanceColor.array.set(C.subarray(i * 3, i * 3 + 3), k * 3); }); return m; }); }
  if (tris < PATCH * 1.5) return [o]; const at = (t, k) => (I ? I.array[t * 3 + k] : t * 3 + k); return patches(tris, (t, c) => P.array[at(t, 0) * 3 + c], PATCH).map((L) => { const h = new THREE.BufferGeometry(), idx = new Uint32Array(L.length * 3); for (const k in g.attributes) h.setAttribute(k, g.attributes[k]); L.forEach((t, j) => { for (let k = 0; k < 3; k++) idx[j * 3 + k] = at(t, k); }); h.setIndex(new THREE.BufferAttribute(P.count < 65536 ? Uint16Array.from(idx) : idx, 1)); h.boundingSphere = round_(P, idx); return like(new THREE.Mesh(h, o.material)); });
}
const round_ = (P, idx) => { const B = new THREE.Box3(), v = new THREE.Vector3(), s = new THREE.Sphere(); for (const i of idx) B.expandByPoint(v.fromBufferAttribute(P, i)); B.getCenter(s.center); for (const i of idx) s.radius = Math.max(s.radius, s.center.distanceTo(v.fromBufferAttribute(P, i))); return s; };

// ---- a whole place
const round = (v) => Math.round(v * 1e5) / 1e5, ball = (s) => [...s.center.toArray(), s.radius].map(round);
/** A built place -> its bytes, before they are pressed together. F: its people (folkSteps), who keep their own shapes. */
export function pack(root, F) {
  const W = new Writer(), geos = [], mats = [], G = new Map(), M = new Map(), nodes = [];
  const geo = (g) => { if (!G.has(g)) { const a = {}; for (const k in g.attributes) a[k] = W.add(g.attributes[k], KIND(k, g.attributes[k])); if (!g.boundingSphere) g.computeBoundingSphere(); geos.push({ a, i: W.add(g.index || { array: Uint32Array.from({ length: g.attributes.position.count }, (_, i) => i), itemSize: 1, count: g.attributes.position.count }, 'i'), s: ball(g.boundingSphere) }); G.set(g, geos.length - 1); } return G.get(g); };
  const mat = (m) => { if (!M.has(m)) { mats.push(tell(m)); M.set(m, mats.length - 1); } return M.get(m); };
  const walk = (o, up) => { if (o === F.root) return; const id = nodes.length, q = { up, name: o.name }; nodes.push(q); o.updateMatrix(); if (!o.matrix.equals(new THREE.Matrix4()) && o !== root) q.at = o.matrix.elements.map(round); if (o.isMesh) { const like = place(new THREE.Mesh(o.geometry, o.material), o.material.userData.layer); if (o.customDepthMaterial && o.customDepthMaterial !== like.customDepthMaterial) throw Error(`${o.name} throws its shadow in its own way`); Object.assign(q, { g: geo(o.geometry), m: mat(o.material), f: [+o.castShadow, +o.receiveShadow, +o.frustumCulled, +!!o.customDepthMaterial] }); if (o.renderOrder) q.o = o.renderOrder; if (o.isInstancedMesh) { q.im = W.add(o.instanceMatrix, 'm'); if (o.instanceColor) q.ic = W.add(o.instanceColor, 'c'); q.s = ball(o.boundingSphere || (o.computeBoundingSphere(), o.boundingSphere)); } } for (const c of o.children) for (const p of c.isMesh && !c.children.length ? inPatches(c) : [c]) walk(p, id); }; walk(root, -1);
  const K = F.kit, C = K.cloth.attributes, folk = { bodies: geo(K.bodies), cloth: { color: W.add(C.color, 'c'), uv: W.add(C.uv, 'f'), i: W.add(K.cloth.index, 'i') }, things: [...K.things].map(([k, g]) => [k, geo(g)]), people: K.people };
  const text = new TextEncoder().encode(JSON.stringify({ arrays: W.list, geos, mats, nodes, folk })), body = W.parts.reduce((s, p) => s + p.length, 0), out = new Uint8Array(HEAD + text.length + body), d = new DataView(out.buffer); d.setUint32(0, text.length, true); d.setUint32(4, out.length, true); out.set(text, HEAD); let at = HEAD + text.length; for (const p of W.parts) { out.set(p, at); at += p.length; } return out;
}
/** The list in front and the numbers behind it -> the place. The list alone is enough for the materials, and it arrives first. */
export class Ready {
  constructor(head) { this.head = head; this.M = []; this.G = []; }
  get full() { return !!this.R; }
  fill(bytes) { this.R = new Reader(bytes, this.head.arrays); return this; }
  mat(i, mats) { return (this.M[i] ||= again(this.head.mats[i], mats)); }
  geo(i) { if (this.G[i]) return this.G[i]; const q = this.head.geos[i], g = new THREE.BufferGeometry(), A = this.R.made; for (const k in q.a) g.setAttribute(k, A[q.a[k]]); g.setIndex(A[q.i]); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(...q.s), q.s[3]); return (this.G[i] = g); }
  /** One small speck of every kind of thing there is, so that the materials can be made ready before the shapes are here. */
  specks(mats) { const H = this.head, root = new THREE.Group(), had = new Set(); for (const q of H.nodes) { if (q.g === undefined) continue; const key = `${q.m},${q.im !== undefined},${q.f[0]}`; if (had.has(key)) continue; had.add(key); const g = new THREE.BufferGeometry(); for (const k in H.geos[q.g].a) { const a = H.arrays[H.geos[q.g].a[k]], z = a.k === 'n' ? 4 : a.z; g.setAttribute(k, new THREE.BufferAttribute(a.k === 'n' ? new Int8Array(3 * z) : new Float32Array(3 * z), z, a.k === 'n')); } g.setIndex([0, 1, 2]); const m = this.mat(q.m, mats), o = q.im !== undefined ? new THREE.InstancedMesh(g, m, 1) : new THREE.Mesh(g, m); if (q.ic !== undefined) o.setColorAt(0, new THREE.Color()); place(o, H.mats[q.m].layer, { cast: !!q.f[0], receive: !!q.f[1] }); o.frustumCulled = false; root.add(o); } return root; }
  /** The same for the people and what they carry, with one each of their materials. */
  folkSpecks(body, shade, cloth, things) { const H = this.head, speck = (names, m) => { const g = new THREE.BufferGeometry(); for (const [k, z, a = new Float32Array(3 * z), norm = false] of names) g.setAttribute(k, new THREE.BufferAttribute(a, z, norm)); g.setIndex([0, 1, 2]); const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; return o; }, N = ['normal', 4, new Int8Array(12), true], B = (k, n) => [k, 4, new Uint8Array(12), n]; const b = speck([['position', 3], N, B('ca', true), B('joints', false), ['weights', 4], ['who', 1]], body); b.customDepthMaterial = shade; const thing = H.folk.things[0] && Object.keys(H.geos[H.folk.things[0][1]].a); return [b, speck([['position', 3], ['normal', 3], ['fold', 1], ['color', 3], ['uv', 2]], cloth), ...things.map((m) => speck([['position', 3], N, ['color', 3], ...(thing?.includes('uv') ? [['uv', 2]] : [])], m))]; }
  /** In steps: everything into root, but the people. */
  *into(root, mats) {
    while (this.R.made.length < this.head.arrays.length) { this.R.next(); yield null; } const at = []; this.head.nodes.forEach((q, i) => { let o = root; if (i) { if (q.g === undefined) o = new THREE.Group(); else { const g = this.geo(q.g), m = this.mat(q.m, mats); if (q.im !== undefined) { const I = this.R.made[q.im]; o = new THREE.InstancedMesh(g, m, 0); o.count = I.count; o.instanceMatrix = I; if (q.ic !== undefined) { const c = this.R.made[q.ic]; o.instanceColor = new THREE.InstancedBufferAttribute(c.array, 3); } o.boundingSphere = new THREE.Sphere(new THREE.Vector3(...q.s), q.s[3]); } else o = new THREE.Mesh(g, m); place(o, this.head.mats[q.m].layer, { cast: !!q.f[0], receive: !!q.f[1] }); if (!q.f[3]) o.customDepthMaterial = undefined; o.frustumCulled = !!q.f[2]; o.renderOrder = q.o || 0; } o.name = q.name; if (q.at) new THREE.Matrix4().fromArray(q.at).decompose(o.position, o.quaternion, o.scale); at[q.up].add(o); } at[i] = o; }); yield null;
  }
  /** What folkSteps needs of one person. */
  person(id, rec) { return { J: skeleton(rec), sheets: this.head.folk.people[id].map((sheet) => ({ sheet })), bars: [], skin: null }; }
  get bodies() { return this.geo(this.head.folk.bodies); }
  get cloth() { const { color, uv, i } = this.head.folk.cloth, A = this.R.made; return { color: A[color], uv: A[uv], index: A[i] }; }
  get things() { return this.head.folk.things.map(([k, g]) => [k, this.geo(g)]); }
}
/** The bytes of pack(), all at once: for checks. */
export function unpack(bytes) { const n = new DataView(bytes.buffer, bytes.byteOffset).getUint32(0, true); return new Ready(JSON.parse(new TextDecoder().decode(bytes.subarray(HEAD, HEAD + n)))).fill(bytes.subarray(HEAD + n)); }
/** Fetches one. file: its address, or the answer that is already on its way. { head: a promise of the place with its list, body: of the same with everything }; both give null if it cannot be had. */
export function fetched(file, part = () => {}) {
  let tell_; const head = new Promise((r) => { tell_ = r; });
  const body = (async () => { const r = await (typeof file === 'string' || file instanceof URL ? fetch(file) : file); if (!r.ok) throw Error(String(r.status)); const s = r.body.pipeThrough(new DecompressionStream('gzip')).getReader(); let all = null, at = 0, first = [], n = 0, place_ = null; const early = (c) => { first.push(c); at += c.length; if (at < HEAD) return; const q = new Uint8Array(at); let o = 0; for (const f of first) { q.set(f, o); o += f.length; } const d = new DataView(q.buffer); n = d.getUint32(0, true); all = new Uint8Array(d.getUint32(4, true)); all.set(q); first = null; };
    for (;;) { const { done, value } = await s.read(); if (done) break; if (!all) early(value); else { all.set(value, at); at += value.length; } if (all) part(at / all.length); if (all && !place_ && at >= HEAD + n) { place_ = new Ready(JSON.parse(new TextDecoder().decode(all.subarray(HEAD, HEAD + n)))); tell_(place_); } } if (!all || at !== all.length) throw Error('not all of it came'); return place_.fill(all.subarray(HEAD + n)); })().catch((e) => { console.warn('the old place is built here and now', e); tell_(null); return null; });
  return { head, body };
}
