// While the memory runs, houses that were built after it are not seen. Which ones: `later` in the settings of the memory, found by laying our outlines over old satellite pictures (docs/KAMBALA.md).
// Nothing of the real street is changed for good: the corners of these houses sink below the ground, and close() puts back the very numbers that were there.
import * as THREE from 'three';
import { groundHeight } from '../../terrain.js';
import { BUILDINGS } from '../../places/index.js';

const PAD = 1.8, WIDE = 6 /* balconies, porches and posts up to here belong to the house too, where no other house is nearer and they are higher than a garden wall */, WALL = 2.4, REACH = 16 /* so far out something may still be joined to it */, LOW = 0.45, DEEP = -90;
const inside = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
/** Metres from a point to the edge of an outline, 0 inside. */
const off = (p, x, y) => { if (inside(p, x, y)) return 0; let d = 1e9; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [ax, ay] = p[j], ux = p[i][0] - ax, uy = p[i][1] - ay, t = Math.max(0, Math.min(1, ((x - ax) * ux + (y - ay) * uy) / (ux * ux + uy * uy || 1))); d = Math.min(d, Math.hypot(x - ax - ux * t, y - ay - uy * t)); } return d; };
const frame = (p, w) => [Math.min(...p.map((q) => q[0])) - w, Math.min(...p.map((q) => q[1])) - w, Math.max(...p.map((q) => q[0])) + w, Math.max(...p.map((q) => q[1])) + w];

/** ids: houses of src/places. cut: houses that go with the ground itself; only their cables are taken away here. shapes: outlines [[e, n] ...] of blocks that stand only in the rough town. scene: today's town. */
export function later(scene, ids, shapes = [], cut = []) {
  const out = new Set(ids), zones = BUILDINGS.filter((b) => out.has(b.id) && b.p).map((b) => ({ id: b.id, p: b.p, f: frame(b.p, REACH) })).concat(shapes.map((p, i) => ({ id: 'shape ' + i, p, f: frame(p, REACH) }))), meets = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
  for (const z of zones) z.stay = BUILDINGS.filter((b) => !out.has(b.id) && b.p && meets(frame(b.p, 0.5), z.f)).map((b) => b.p); // a neighbour that stood there already keeps its walls
  /** The houses themselves, their versions for far away, and the plain blocks of squares that are not built yet (src/skeleton.js). Not the land, the trees, walls along the road or anything that moves. */
  const PART = /^(route|far|light-|strings|skeleton)/, NOT = /^(groundtile|trees|fartrees|street)$/, ground = new Map(), v = new THREE.Vector3(), B = new THREE.Box3(), inv = new THREE.Matrix4();
  const floor = (e, n) => { const k = Math.round(e / 2) * 4096 + Math.round(n / 2); let h = ground.get(k); if (h === undefined) ground.set(k, h = groundHeight(e, n)); return h; };
  const ends = BUILDINGS.filter((b) => (out.has(b.id) || cut.includes(b.id)) && b.p).map((b) => ({ p: b.p, f: frame(b.p, 0.3) }));
  /** Corners to sink, by shape: { at: their numbers, was: where they stood }. */
  const known = new Map(); let on = false;
  /** Cables from a pole to the front of a house: each goes whole if it ends at a house that is away. Poles and the wires between them stay. */
  function* cables(m) {
    const P = m.geometry.attributes.position, X = m.geometry.userData.whole || m.geometry.index?.array, N = X ? X.length : P.count, up = new Uint32Array(P.count).map((_, i) => i), top = (a) => { while (up[a] !== a) a = up[a] = up[up[a]]; return a; }, gone = new Set(), at = [];
    for (let i = 0; i < N; i += 3) { if (i % 90000 === 89997) yield null; const a = top(X ? X[i] : i); up[top(X ? X[i + 1] : i + 1)] = a; up[top(X ? X[i + 2] : i + 2)] = a; }
    for (let i = 0; i < P.count; i++) { if (i % 30000 === 29999) yield null; v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); const e = v.x, n = -v.z; if (ends.some((z) => e > z.f[0] && e < z.f[2] && n > z.f[1] && n < z.f[3] && off(z.p, e, n) < 0.15)) gone.add(top(i)); }
    if (!gone.size) return null; for (let i = 0; i < P.count; i++) if (gone.has(top(i))) at.push(i); return keep(m, P, at);
  }
  const keep = (m, P, at) => { const was = new Float32Array(at.length * 3); at.forEach((i, k) => { was[k * 3] = P.getX(i); was[k * 3 + 1] = P.getY(i); was[k * 3 + 2] = P.getZ(i); }); return { P, m, at: Uint32Array.from(at), was }; };
  function* find(m) {
    const g = m.geometry, P = g.attributes.position; if (!g.boundingBox) g.computeBoundingBox(); B.copy(g.boundingBox).applyMatrix4(m.matrixWorld); const f = [B.min.x, -B.max.z, B.max.x, -B.min.z], Z = zones.filter((z) => meets(f, z.f)); if (!Z.length) return null;
    const near = new Map(), sink = new Set(); // near: every corner round about that could belong to it, and which others hang on it
    for (let i = 0; i < P.count; i++) { if (i % 30000 === 29999) yield null;
      v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); const e = v.x, n = -v.z; let up = NaN; for (const z of Z) {
        if (e < z.f[0] || e > z.f[2] || n < z.f[1] || n > z.f[3]) continue; const d = off(z.p, e, n); if (d > REACH) continue; if (Number.isNaN(up)) up = v.y - floor(e, n); if (up < LOW || z.stay.some((p) => off(p, e, n) < 0.4)) continue;
        near.set(i, `${Math.round(v.x * 500)},${Math.round(v.y * 500)},${Math.round(v.z * 500)}`); if (d <= PAD || (d <= WIDE && up >= WALL && !z.stay.some((p) => off(p, e, n) < d))) sink.add(i); } }
    if (!sink.size) return null;
    // what is joined goes or stays as one: a gateway of which only one half lies close would else be drawn out into a sheet, and the neighbour's roof would lose a corner
    const X = g.userData.whole || g.index?.array, N = X ? X.length : P.count, up = new Map(), top = (a) => { let r = a; while (up.get(r) !== undefined && up.get(r) !== r) r = up.get(r); while (up.get(a) !== undefined && up.get(a) !== r) { const b = up.get(a); up.set(a, r); a = b; } return r; }, tie = (a, b) => { a = top(a); b = top(b); if (a !== b) up.set(a, b); };
    for (const [i, k] of near) tie(i, k); yield null; for (let i = 0; i < N; i += 3) { if (i % 90000 === 89997) yield null; const T = [0, 1, 2].map((q) => (X ? X[i + q] : i + q)).filter((a) => near.has(a)); for (let q = 1; q < T.length; q++) tie(T[0], T[q]); }
    const share = new Map(); for (const i of near.keys()) { const r = top(i), q = share.get(r) || share.set(r, [0, 0]).get(r); q[0]++; if (sink.has(i)) q[1]++; }
    const at = [...near.keys()].filter((i) => { const [n, k] = share.get(top(i)); return k / n >= 0.5; }); if (!at.length) return null;
    return keep(m, P, at);
  }
  function set(q, sunk) {
    const { P, at, was, m } = q; if (sunk) inv.copy(m.matrixWorld).invert(); for (let k = 0; k < at.length; k++) { v.fromArray(was, k * 3); if (sunk) { v.applyMatrix4(m.matrixWorld); v.y = DEEP; v.applyMatrix4(inv); P.setXYZ(at[k], v.x, v.y, v.z); } else P.setXYZ(at[k], was[k * 3], was[k * 3 + 1], was[k * 3 + 2]); }
    for (let k = 0, a = 0; k < at.length; k++) if (k === at.length - 1 || at[k + 1] - at[k] > 400) { P.addUpdateRange(at[a] * 3, (at[k] - at[a] + 1) * 3); a = k + 1; } P.needsUpdate = true;
  }
  /** Goes through what stands in the scene now, a shape at a time; streets that come later are found when it is called again. */
  function* look() {
    for (const top of [...scene.children]) { if (!PART.test(top.name)) continue; const L = []; top.traverse((m) => { const P = m.geometry?.attributes.position; if (m.isMesh && !m.isInstancedMesh && !m.isSkinnedMesh && P?.array?.length && !P.isInterleavedBufferAttribute && (top.name === 'strings' ? m.userData.mat === 'dark' : !NOT.test(m.name) && !NOT.test(m.material.userData?.layer || '')) && !known.has(P)) L.push(m); }); for (const m of L) { const P = m.geometry.attributes.position; if (known.has(P)) continue; const q = yield* (top.name === 'strings' ? cables(m) : find(m)); known.set(P, q); if (q && on) set(q, true); if (q || P.count > 20000) yield null; } }
  }
  const all = () => { for (const _ of look()) void _; };
  return { zones, look, get found() { const n = {}; for (const q of known.values()) if (q) n[q.m.name || '?'] = (n[q.m.name || '?'] || 0) + q.at.length; return n; },
    open() { if (on) return; all(); on = true; for (const q of known.values()) if (q) set(q, true); }, again() { if (on) all(); }, close() { if (!on) return; on = false; for (const q of known.values()) if (q) set(q, false); known.clear(); } };
}
