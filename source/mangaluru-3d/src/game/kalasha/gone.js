// While the memory is there, today's flyover and the junction below it are not seen. Nothing of the real street is changed for good:
// inside the circle the materials leave everything out, along the flyover its corners sink below the ground, and close() puts back the very numbers that were there.
import * as THREE from 'three';
import { groundHeight } from '../../terrain.js';
import { forScene } from '../../lean.js';
import { BUILDINGS } from '../../places/index.js';
import { LATER, MID, REACH, today } from './site.js';

const PART = /^(groundtile|route|far|light-|bits|strings|skeleton)/, LAND = /^(groundtile|fartrees)/, LOW = -0.08 /* kerbs and marks that lie level with the ground go too */, DEEP = -90, CROWN = REACH - 11 /* leaves that hang over the edge belong to trees outside */, SIDES = 16;
const BOX = new THREE.Box3(new THREE.Vector3(1995, -60, 290), new THREE.Vector3(2270, 60, 1060));
const PLANES = Array.from({ length: SIDES }, (_, i) => { const a = i / SIDES * Math.PI * 2, v = new THREE.Vector3(Math.sin(a), 0, -Math.cos(a)); return new THREE.Plane().setFromNormalAndCoplanarPoint(v, new THREE.Vector3(MID[0], 0, -MID[1]).addScaledVector(v, REACH * Math.cos(Math.PI / SIDES))); });
/** Houses that stay: what belongs to them, up to PAD metres from the outline (balconies, steps), stays too. */
const PAD = 2.4, KEPT = BUILDINGS.filter((b) => b.p && !LATER.includes(b.id) && b.p.some(([e, n]) => e > BOX.min.x - 30 && e < BOX.max.x + 30 && -n > BOX.min.z - 30 && -n < BOX.max.z + 30)).map(({ p }) => ({ p, f: [Math.min(...p.map((q) => q[0])) - PAD, Math.max(...p.map((q) => q[0])) + PAD, Math.min(...p.map((q) => q[1])) - PAD, Math.max(...p.map((q) => q[1])) + PAD] }));
const home = (e, n) => KEPT.some(({ p, f }) => { if (e < f[0] || e > f[1] || n < f[2] || n > f[3]) return false; let c = false, d = 1e9; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [ax, ay] = p[j], [bx, by] = p[i], x = bx - ax, y = by - ay, t = Math.max(0, Math.min(1, ((e - ax) * x + (n - ay) * y) / (x * x + y * y || 1))); d = Math.min(d, Math.hypot(e - ax - x * t, n - ay - y * t)); if ((by > n) !== (ay > n) && e < (ax - bx) * (n - by) / (ay - by) + bx) c = !c; } return c || d < PAD; });
const near = (B) => B.min.x < MID[0] + REACH && B.max.x > MID[0] - REACH && B.min.z < -MID[1] + REACH && B.max.z > -MID[1] - REACH;

/** own: what the memory brought itself. */
export function gone(scene, renderer, own) {
  const cut = new Map(), users = new Map() /* material: one shape that wears it */, known = new Map(), keep = new Set(), v = new THREE.Vector3(), inv = new THREE.Matrix4(), B = new THREE.Box3(), M = new THREE.Matrix4(), none = new THREE.Matrix4().makeScale(0, 0, 0); let on = false, local = false;
  for (const g of own) g.traverse((m) => { for (const x of [m.material].flat()) if (x) keep.add(x); });
  const floors = new Map(), floor = (e, n) => { const k = Math.round(e) * 8192 + Math.round(n); let h = floors.get(k); if (h === undefined) floors.set(k, h = groundHeight(e, n)); return h; };
  const late = (q) => today(q.x, -q.z) && q.y > floor(q.x, -q.z) + LOW && !home(q.x, -q.z);
  /** Which corners of a shape go: { P, at, was }, or which of many equal things. */
  function* find(m) {
    if (m.isInstancedMesh) { const at = []; for (let i = 0; i < m.count; i++) { if (i % 4000 === 3999) yield null; m.getMatrixAt(i, M); v.setFromMatrixPosition(M).applyMatrix4(m.matrixWorld); const up = v.y - floor(v.x, -v.z); if (up > -0.5 && today(v.x, -v.z, up > 1.5 ? CROWN : REACH)) at.push([i, M.clone()]); } return at.length ? { m, at } : null; }
    const P = m.geometry.attributes.position, at = []; for (let i = 0; i < P.count; i++) { if (i % 20000 === 19999) yield null; v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); if (late(v)) at.push(i); } if (!at.length) return null;
    const was = new Float32Array(at.length * 3); at.forEach((i, k) => { was[k * 3] = P.getX(i); was[k * 3 + 1] = P.getY(i); was[k * 3 + 2] = P.getZ(i); }); return { m, P, at: Uint32Array.from(at), was };
  }
  function set(q, sunk) {
    if (!q.P) { for (const [i, was] of q.at) q.m.setMatrixAt(i, sunk ? none : was); q.m.instanceMatrix.needsUpdate = true; return; }
    const { P, at, was, m } = q; if (sunk) inv.copy(m.matrixWorld).invert(); for (let k = 0; k < at.length; k++) { v.fromArray(was, k * 3); if (sunk) { v.applyMatrix4(m.matrixWorld); v.y = DEEP; v.applyMatrix4(inv); } P.setXYZ(at[k], v.x, v.y, v.z); }
    for (let k = 0, a = 0; k < at.length; k++) if (k === at.length - 1 || at[k + 1] - at[k] > 400) { P.addUpdateRange(at[a] * 3, (at[k] - at[a] + 1) * 3); a = k + 1; } P.needsUpdate = true;
  }
  const clip = (x) => { if (cut.has(x) || keep.has(x)) return; cut.set(x, [x.clippingPlanes, x.clipIntersection, x.clipShadows]); x.clippingPlanes = PLANES; x.clipIntersection = true; x.clipShadows = true; };
  /** Goes through what stands in the scene now; streets that come later are found when it is called again. */
  function* look() {
    const L = []; for (const top of scene.children) if (!own.includes(top) && PART.test(top.name)) top.traverse((m) => { if (!m.isMesh || m.isSkinnedMesh) return; if (m.isInstancedMesh) { if (!m.boundingBox) m.computeBoundingBox(); B.copy(m.boundingBox); } else { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); B.copy(m.geometry.boundingBox); } if (B.applyMatrix4(m.matrixWorld).intersectsBox(BOX)) L.push([m, near(B), LAND.test(m.name) || LAND.test(top.name)]); });
    for (const [m, here, land] of L) { const key = m.isInstancedMesh ? m : m.geometry.attributes.position; if (here && !m.isInstancedMesh /* those are found one by one */ && !/^fartrees/.test(m.name)) for (const x of [m.material].flat()) if (on) clip(x); else if (!keep.has(x) && !users.has(x)) users.set(x, m); if (land || known.has(key) || !(m.isInstancedMesh || (key.array?.length && !key.isInterleavedBufferAttribute))) continue; const q = yield* find(m); known.set(key, q); if (q && on) set(q, true); yield null; }
  }
  /** In steps, beforehand: the programs that leave something out are made on the side and kept, so that nothing stands still when the memory begins. */
  function* warm(camera) {
    const L = [...users]; for (let i = 0; i < L.length; i += 2) { if (on) return; const some = L.slice(i, i + 2), was = some.map(([x]) => [x, x.clippingPlanes, x.clipIntersection, x.clipShadows]), l = renderer.localClippingEnabled; renderer.localClippingEnabled = true;
      for (const [x] of some) { x.clippingPlanes = PLANES; x.clipIntersection = x.clipShadows = true; } forScene(renderer, () => renderer.compile({ traverseVisible() {}, traverse: (f) => some.forEach(([, m]) => f(m)) }, camera, scene)); for (const [x, p, c, s] of was) { x.clippingPlanes = p; x.clipIntersection = c; x.clipShadows = s; } renderer.localClippingEnabled = l; yield null; }
    users.clear();
  }
  const all = () => { for (const _ of look()) void _; };
  return { look, warm, get on() { return on; }, get found() { let n = 0; for (const q of known.values()) if (q) n += q.at.length; return n; },
    open() { if (on) return; on = true; local = renderer.localClippingEnabled; renderer.localClippingEnabled = true; for (const q of known.values()) if (q) set(q, true); all(); }, again() { if (on) all(); },
    close() { if (!on) return; on = false; for (const q of known.values()) if (q) set(q, false); known.clear(); for (const [x, [p, i, s]] of cut) { x.clippingPlanes = p; x.clipIntersection = i; x.clipShadows = s; } cut.clear(); renderer.localClippingEnabled = local; } };
}
