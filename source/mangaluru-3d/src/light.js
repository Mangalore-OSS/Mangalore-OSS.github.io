// Light versions of big places: what can be seen of them from some way off, in a small file. They stay in the scene for good; the full version is put in their place while you are near (src/nearby.js).
// Made from the full version by src/lightbake.js (node scripts/bake-light.mjs), never by hand. This file only reads one and builds it.
// File, packed with gzip: length of the head (4 bytes), head as JSON { v, at, size, groups: [{ mat, smooth, corners, index }], cards: [{ kind, n }], fronds, tris, whole (triangles of the full version) }, then for every group corners as 3 x int16, colours as 3 x uint8 (sRGB), for ground (smooth) the way it faces as 3 x int8, index as uint32;
// for every kind of leaf: place 3 x int16, turn 4 x int8, size and shade 1 byte each; for the palm leaves the same.
import * as THREE from 'three';
import { place } from './reveal.js';
import { leafMaterial, frond } from './plantkit.js';

export const VERSION = 2, SIZE = 24, SHADE = 180; // a leaf of 1 m is written as 24, full brightness as 180
const once = function () { this.array = new this.array.constructor(0); }; // the graphics card has it: no second copy in memory
const own = (a, n, z = false) => { const b = new THREE.BufferAttribute(a, n, z); b.onUpload(once); return b; };

/** Bytes of a file as they come from the server -> { head, groups, cards, fronds }. */
export async function read(url) {
  const r = await fetch(url); if (!r.ok) throw new Error(`light version ${url}: ${r.status}`); const raw = await r.arrayBuffer(), z = new Uint8Array(raw, 0, 2), b = z[0] === 0x1f && z[1] === 0x8b ? await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : raw; // some servers unpack it on the way
  const n = new DataView(b).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); if (head.v !== VERSION) throw new Error(`light version ${url} is from another time: run node scripts/bake-light.mjs`); let at = 4 + n;
  const take = (T, k) => { const a = new T(b.slice(at, at + k * T.BYTES_PER_ELEMENT)); at += k * T.BYTES_PER_ELEMENT; return a; }, leaves = (k) => ({ p: take(Int16Array, k * 3), q: take(Int8Array, k * 4), s: take(Uint8Array, k), c: take(Uint8Array, k) });
  return { head, groups: head.groups.map((g) => ({ ...g, p: take(Int16Array, g.corners * 3), c: take(Uint8Array, g.corners * 3), n: g.smooth ? take(Int8Array, g.corners * 3) : null, i: take(Uint32Array, g.index) })), cards: head.cards.map((c) => ({ ...c, ...leaves(c.n) })), fronds: leaves(head.fronds) };
}
/** Builds it, a pause after every material. M: the materials of the scene by name. Yields the finished group last. */
export function* build(data, M, name) {
  const root = new THREE.Group(), { at: O, size: Z } = data.head, c = new THREE.Color(); root.name = name; root.visible = false;
  for (const g of data.groups) {
    const N = g.smooth ? g.corners : g.index, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), uv = new Float32Array(N * 2), nor = new Int8Array(N * 4), P = (v, k) => O[k] + g.p[v * 3 + k] * Z, geo = new THREE.BufferGeometry();
    for (let i = 0; i < N; i++) { const v = g.smooth ? i : g.i[i]; for (let k = 0; k < 3; k++) { pos[i * 3 + k] = P(v, k); col[i * 3 + k] = g.c[v * 3 + k]; } if (i % 60000 === 59999) yield null; }
    // pictures are laid on in metres, straight from the side the surface looks to
    if (g.smooth) { for (let i = 0; i < N; i++) { uv[i * 2] = pos[i * 3]; uv[i * 2 + 1] = -pos[i * 3 + 2]; for (let k = 0; k < 3; k++) nor[i * 4 + k] = g.n[i * 3 + k]; } geo.setIndex(new THREE.BufferAttribute(N < 65536 ? Uint16Array.from(g.i) : g.i, 1)); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', own(nor, 4, true)); }
    else {
      for (let t = 0; t < N; t += 3) {
        const a = t * 3, b = a + 3, d = a + 6, ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[d] - pos[a], vy = pos[d + 1] - pos[a + 1], vz = pos[d + 2] - pos[a + 2]; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
        for (let i = t; i < t + 3; i++) { nor[i * 4] = x * 127; nor[i * 4 + 1] = y * 127; nor[i * 4 + 2] = z * 127; const p = i * 3, side = Math.hypot(x, z); if (Math.abs(y) > 0.9) { uv[i * 2] = pos[p]; uv[i * 2 + 1] = -pos[p + 2]; } else { uv[i * 2] = (pos[p] * z - pos[p + 2] * x) / side; uv[i * 2 + 1] = pos[p + 1] / Math.max(0.35, side); } }
        if (t % 60000 === 0) yield null;
      }
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', own(nor, 4, true));
    }
    geo.setAttribute('uv', own(uv, 2)); for (let i = 0; i < N * 3; i += 3) { c.setRGB(col[i] / 255, col[i + 1] / 255, col[i + 2] / 255, THREE.SRGBColorSpace); col[i] = c.r; col[i + 1] = c.g; col[i + 2] = c.b; } geo.setAttribute('color', own(col, 3)); geo.computeBoundingSphere(); // the places of the corners stay readable: the sketch notes ask what you point at
    const mat = M[g.mat].clone(); mat.userData = { ...M[g.mat].userData }; root.add(place(new THREE.Mesh(geo, mat), g.smooth ? 'ground' : 'buildings', { cast: false })); yield null;
  }
  const o = new THREE.Object3D(), put = (geo, mat, L, n) => { const I = new THREE.InstancedMesh(geo, mat, n); for (let i = 0; i < n; i++) { o.position.set(O[0] + L.p[i * 3] * Z, O[1] + L.p[i * 3 + 1] * Z, O[2] + L.p[i * 3 + 2] * Z); o.quaternion.set(L.q[i * 4] / 127, L.q[i * 4 + 1] / 127, L.q[i * 4 + 2] / 127, L.q[i * 4 + 3] / 127).normalize(); o.scale.setScalar(L.s[i] / SIZE); o.updateMatrix(); I.setMatrixAt(i, o.matrix); I.setColorAt(i, c.setScalar(L.c[i] / SHADE)); } I.computeBoundingSphere(); root.add(place(I, 'trees', { cast: false, alpha: true })); };
  for (const L of data.cards) { put(new THREE.PlaneGeometry(1, 1), leafMaterial(L.kind), L, L.n); yield null; } if (data.head.fronds) put(frond(4.2, 3), leafMaterial('palm'), data.fronds, data.head.fronds); yield root;
}
