// The same street in much less memory, for phones. A phone browser closes a page that takes about a gigabyte; a desktop gives it several.
// Phones get pictures of half the width and one shape for each vehicle, near and far. Everybody gets shared corners, which look exactly the same.
import * as THREE from 'three';

const asked = () => { try { const d = new URLSearchParams(location.search).get('detail'); if (d) return d === 'phone'; const s = JSON.parse(localStorage.getItem('m3d-detail')); return s?.own && s.preset === 'phone'; } catch { return false; } };
/** on: a phone or a tablet, whatever level of detail is chosen, or the light level asked for on a computer. part: width of the pictures. paint: the same for vehicles, which have the biggest ones. gl: the renderer, once there is one. */
export const LEAN = { on: false, part: 1, paint: 1, gl: null };
if (typeof matchMedia === 'function' && typeof location === 'object' && (matchMedia('(pointer: coarse)').matches || asked())) Object.assign(LEAN, { on: true, part: 0.5, paint: 0.36 });

/** Hand finished pictures to the graphics chip and forget the drawing they came from. Only for pictures that are never drawn on or read again. */
export function settle(...list) {
  if (!LEAN.on || !LEAN.gl) return; for (const t of list) { const c = t?.image; if (!c?.getContext || c.width < 2 || c.waiting) continue; LEAN.gl.initTexture(t); c.width = c.height = 1; }
}
/** The same for every picture under `root`. Call it when that part of the street is finished. */
export function settleAll(root) { if (!LEAN.on || !LEAN.gl) return; root.traverse((o) => { for (const m of [o.material].flat()) if (m) for (const k in m) if (m[k]?.isTexture) settle(m[k]); }); }
/** Throw away a drawing nobody will use. */
export const drop = (...canvases) => { for (const c of canvases) c.width = c.height = 1; };

/** Corners that are the same in every way are stored once. The shape and its look stay exactly as they were. */
export function weld(g) {
  if (g.index) return g; const names = Object.keys(g.attributes), n = g.attributes.position.count; if (n < 4) return g;
  const parts = names.map((k) => { const a = g.attributes[k].array, w = a.byteLength / n / 4; return Number.isInteger(w) && a.byteOffset % 4 === 0 ? [new Uint32Array(a.buffer, a.byteOffset, n * w), w] : null; }); if (parts.includes(null)) return g;
  let size = 1024; while (size < n * 2) size *= 2; const table = new Int32Array(size).fill(-1), to = new Uint32Array(n), first = new Uint32Array(n); let m = 0;
  for (let i = 0; i < n; i++) {
    let h = 2166136261; for (const [a, w] of parts) for (let j = i * w, e = j + w; j < e; j++) { h = Math.imul(h ^ a[j], 16777619); h ^= h >>> 15; }
    for (let s = h & (size - 1); ; s = (s + 1) & (size - 1)) { const q = table[s]; if (q < 0) { table[s] = m; first[m] = i; to[i] = m++; break; } const p = first[q]; let same = true; for (const [a, w] of parts) { for (let j = 0; j < w; j++) if (a[i * w + j] !== a[p * w + j]) { same = false; break; } if (!same) break; } if (same) { to[i] = q; break; } }
  }
  const o = new THREE.BufferGeometry(); o.userData = g.userData; for (const k of names) { const A = g.attributes[k], z = A.itemSize, a = new A.array.constructor(m * z); for (let i = 0; i < m; i++) for (let j = 0; j < z; j++) a[i * z + j] = A.array[first[i] * z + j]; o.setAttribute(k, new THREE.BufferAttribute(a, z, A.normalized)); }
  o.setIndex(new THREE.BufferAttribute(m < 65536 ? Uint16Array.from(to) : to, 1)); return o;
}
/** On phones: directions in 4 bytes instead of 12, and places on a picture in 4 instead of 8 where they lie between 0 and 1. */
export function pack(g) {
  if (!LEAN.on) return g; const N = g.attributes.normal, U = g.attributes.uv;
  if (N && N.array instanceof Float32Array) { const n = N.count, a = new Int8Array(n * 4); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) a[i * 4 + j] = Math.round(Math.max(-1, Math.min(1, N.array[i * 3 + j])) * 127); g.setAttribute('normal', new THREE.BufferAttribute(a, 4, true)); }
  if (U && U.array instanceof Float32Array && U.array.every((v) => v >= 0 && v <= 1)) g.setAttribute('uv', new THREE.BufferAttribute(Uint16Array.from(U.array, (v) => Math.round(v * 65535)), 2, true));
  return g;
}
const slim = new WeakMap();
/** Both, once for each shape. */
export function light(g) { if (g.index) return g; let q = slim.get(g); if (!q) { slim.set(g, (q = pack(weld(g)))); slim.set(q, q); } return q; }
/** On phones, for shapes that stay as they are: directions in 4 bytes, colours in 8, and once the graphics chip has them only the places of the corners are kept here (walls and thin parts still ask for those). Call before the first picture is drawn. */
export function trim(root) {
  if (!LEAN.on) return; const gone = function () { this.array = new this.array.constructor(0); };
  root.traverse((m) => {
    const g = m.geometry; if (!m.isMesh || m.isInstancedMesh || m.isSkinnedMesh || !g || g.userData.trim) return; g.userData.trim = true; const C = g.attributes.color, N = g.attributes.normal;
    if (N?.array instanceof Float32Array) { const n = N.count, a = new Int8Array(n * 4); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) a[i * 4 + j] = Math.round(Math.max(-1, Math.min(1, N.array[i * 3 + j])) * 127); g.setAttribute('normal', new THREE.BufferAttribute(a, 4, true)); }
    if (C?.array instanceof Float32Array && C.itemSize === 3 && C.array.every((v) => v >= 0 && v <= 1)) { const n = C.count, a = new Uint16Array(n * 4).fill(65535); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) a[i * 4 + j] = Math.round(C.array[i * 3 + j] * 65535); const I = new THREE.InterleavedBuffer(a, 4); I.onUpload(gone); g.setAttribute('color', new THREE.InterleavedBufferAttribute(I, 3, 0, true)); }
    for (const k in g.attributes) if (k !== 'position' && !g.attributes[k].isInterleavedBufferAttribute) g.attributes[k].onUpload(gone);
  });
}
/** Take a finished part of the street away again, with everything only it uses. Pictures marked own belong to one part; all others are shared and stay. */
export function release(root) {
  root.removeFromParent(); const gone = new Set(); root.traverse((o) => { if (!o.isMesh) return; o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); for (const m of [o.material].flat()) if (m) { gone.add(m); for (const k in m) { const t = m[k]; if (t?.isTexture && t.userData.own) { if (t.image?.getContext) drop(t.image); t.dispose(); } } } }); return gone;
}
