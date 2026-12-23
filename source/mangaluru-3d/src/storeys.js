// Floors above floors, for somebody on foot in a building with several storeys: what lies under the feet and what stands in the way, taken from the shapes themselves.
// The rest of the game knows one height of the ground for every place (height(e, n)) and walls without a height; inside the box given here this takes over.
import * as THREE from 'three';
const CELL = 0.5, STEP = 0.45, SLICES = [0.5, 0.9, 1.3, 1.62], FEET = 0.22;
export class Storeys {
  /** box: {e0, e1, n0, n1}; under(e, n): true where there is no ground of the land, only what is built. */
  constructor(box, under = () => false) { this.box = box; this.under = under; this.W = Math.ceil((box.e1 - box.e0) / CELL); this.D = Math.ceil((box.n1 - box.n0) / CELL); this.top = new Map(); this.side = new Map(); this.T = []; this.done = new WeakSet(); /** what moves (src/lift.js): floor(e, n), hit(e, n, y, r), step(dt, who) */ this.moving = []; }
  has(e, n) { const b = this.box; return e > b.e0 && e < b.e1 && n > b.n0 && n < b.n1; }
  cell(e, n) { return Math.floor((e - this.box.e0) / CELL) + this.W * Math.floor((n - this.box.n0) / CELL); }
  /** Takes in every fixed shape under root, with pauses. Leaves, trees and boards of letters do not count. */
  *add(root) {
    root.updateMatrixWorld(true); const L = [], all = (o, f) => { if (o.userData.moves) return; f(o); for (const c of o.children) all(c, f); }; all(root, (m) => { if (m.isMesh && !m.isInstancedMesh && !m.isSkinnedMesh && !m.userData.leaves && !this.done.has(m) && !m.material?.alphaTest && !m.material?.transparent) L.push(m); }); const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), u = new THREE.Vector3(), v = new THREE.Vector3();
    for (const m of L) { this.done.add(m); const P = m.geometry.attributes.position, whole = m.geometry.userData.whole, I = whole ? { count: whole.length, getX: (i) => whole[i] } : m.geometry.index, n = I ? I.count : P.count, at = (i) => (I ? I.getX(i) : i);
      for (let i = 0; i < n; i += 3) { if (i % 24000 === 0) yield null; a.fromBufferAttribute(P, at(i)).applyMatrix4(m.matrixWorld); b.fromBufferAttribute(P, at(i + 1)).applyMatrix4(m.matrixWorld); c.fromBufferAttribute(P, at(i + 2)).applyMatrix4(m.matrixWorld);
        const e0 = Math.min(a.x, b.x, c.x), e1 = Math.max(a.x, b.x, c.x), n0 = -Math.max(a.z, b.z, c.z), n1 = -Math.min(a.z, b.z, c.z), B = this.box; if (e1 < B.e0 || e0 > B.e1 || n1 < B.n0 || n0 > B.n1) continue;
        u.subVectors(b, a).cross(v.subVectors(c, a)); const len = u.length(); if (len < 1e-7) continue; const up = u.y / len; if (up < -0.5) continue; const flat = up > 0.6; if (!flat && Math.max(a.y, b.y, c.y) - Math.min(a.y, b.y, c.y) < 0.02) continue;
        const id = this.T.length; this.T.push(a.x, -a.z, a.y, b.x, -b.z, b.y, c.x, -c.z, c.y); const M = flat ? this.top : this.side, r = flat ? 0 : FEET;
        const i0 = Math.max(0, Math.floor((e0 - r - B.e0) / CELL)), i1 = Math.min(this.W - 1, Math.floor((e1 + r - B.e0) / CELL)), j0 = Math.max(0, Math.floor((n0 - r - B.n0) / CELL)), j1 = Math.min(this.D - 1, Math.floor((n1 + r - B.n0) / CELL));
        // a long wall that runs askew would land in every cell of its box: keep the ones it comes near
        const l = Math.hypot(u.x, u.z) || 1, nx = u.x / l, nn = -u.z / l, off = nx * a.x + nn * -a.z, skew = !flat && Math.abs(up) < 0.05;
        for (let j = j0; j <= j1; j++) for (let k = i0; k <= i1; k++) { if (skew && Math.abs(nx * (B.e0 + (k + 0.5) * CELL) + nn * (B.n0 + (j + 0.5) * CELL) - off) > CELL * 0.71 + r) continue; const q = j * this.W + k; let t = M.get(q); if (!t) M.set(q, (t = [])); t.push(id); } }
      yield null; }
  }
  /** A floor that is not drawn as a plain surface, such as an open steel grid: outline [[e, n] ...] and height. */
  deck(P, y) { for (let i = 1; i < P.length - 1; i++) { const t = [P[0], P[i], P[i + 1]], id = this.T.length; this.T.push(...t.flatMap(([e, n]) => [e, n, y])); const E = t.map((p) => Math.floor((p[0] - this.box.e0) / CELL)), N = t.map((p) => Math.floor((p[1] - this.box.n0) / CELL)); for (let j = Math.min(...N); j <= Math.max(...N); j++) for (let k = Math.min(...E); k <= Math.max(...E); k++) { const q = j * this.W + k; if (!this.top.has(q)) this.top.set(q, []); this.top.get(q).push(id); } } }
  /** Lets time pass for what moves. who: { e, n, y } on foot. */
  tick(dt, who) { for (const m of this.moving) m.step(dt, who); }
  /** Highest floor that can be reached with one step from height y; land(e, n) where nothing is built. */
  height(e, n, y, land) {
    let h = -1e3; const T = this.T; for (const i of this.top.get(this.cell(e, n)) || []) { const x0 = T[i], y0 = T[i + 1], x1 = T[i + 3], y1 = T[i + 4], x2 = T[i + 6], y2 = T[i + 7], d = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2); if (Math.abs(d) < 1e-9) continue; const s = ((y1 - y2) * (e - x2) + (x2 - x1) * (n - y2)) / d, t = ((y2 - y0) * (e - x2) + (x0 - x2) * (n - y2)) / d; if (s < -0.004 || t < -0.004 || s + t > 1.004) continue; const z = s * T[i + 2] + t * T[i + 5] + (1 - s - t) * T[i + 8]; if (z > h && z < y + STEP + 0.02) h = z; }
    for (const m of this.moving) { const z = m.floor(e, n); if (z !== null && z > h && z < y + STEP + 0.02) h = z; }
    if (!this.under(e, n)) { const g = land(e, n); if (g > h && g < y + STEP + 0.02) h = g; else if (h < -900) h = g; } return h;
  }
  /** Is something solid nearer than r metres to a point at height y? */
  hit(e, n, y, r) {
    if (this.moving.some((m) => m.hit(e, n, y, r))) return true; const T = this.T, L = this.side.get(this.cell(e, n)); if (!L) return false;
    for (const i of L) { const p = [], z0 = T[i + 2] - y, z1 = T[i + 5] - y, z2 = T[i + 8] - y; if ((z0 > 0 && z1 > 0 && z2 > 0) || (z0 < 0 && z1 < 0 && z2 < 0)) continue;
      for (const [a, b, u, v] of [[0, 3, z0, z1], [3, 6, z1, z2], [6, 0, z2, z0]]) if ((u <= 0) !== (v <= 0)) { const k = u / (u - v); p.push(T[i + a] + (T[i + b] - T[i + a]) * k, T[i + a + 1] + (T[i + b + 1] - T[i + a + 1]) * k); }
      if (p.length < 4) continue; const x = p[2] - p[0], w = p[3] - p[1], k = Math.max(0, Math.min(1, ((e - p[0]) * x + (n - p[1]) * w) / (x * x + w * w || 1))), f = p[0] + x * k - e, g = p[1] + w * k - n; if (f * f + g * g < r * r) return true; }
    return false;
  }
  /** No room for somebody whose feet are at height y. */
  blocked(e, n, y) { return SLICES.some((s) => this.hit(e, n, y + s, FEET)); }
}
