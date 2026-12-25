// What stands far off is drawn with less. Three things, all by how far away they are, none of them within 150 m at the level full (below it the ground from 36 m on):
//  - the ground: beyond that one larger square stands for up to 64 small ones where it is flat to 3 cm and the road runs straight through it, beyond 400 m where it is flat to 10 cm (userData.grid, from src/route/ground.js and src/ground.js);
//  - the light versions of streets and places (src/light.js): bits narrower than a pixel at that distance are left out, the way src/fine.js does it for the streets that stand in full;
//  - small things that lie in one part of the city only, gravel, litter, kerb stones: not drawn from further off than `userData.within` metres.
// Knows nothing about the city. For computers; phones have their own thrift (src/lean.js). Not used while something is baked from the scene.
import * as THREE from 'three';
import { flatten, RICH } from './lean.js';
import { widthOf } from './fine.js';

const FULL = [[150, 0.03], [400, 0.1]], LESS = [[36, 0.03], [400, 0.1]], EASE = 12, BUDGET = 3; // metres from the edge of a tile and how flat, at the level full and below it; metres back before it changes again; milliseconds a picture for working out new lists
const small = (list, corners) => new THREE.BufferAttribute(corners < 65536 ? Uint16Array.from(list) : Uint32Array.from(list), 1);

/** Corners for a grid of ground with fewer triangles. The edge of the grid keeps every corner, so neighbours always fit. */
function coarse(g, { W, D, hole }, off) {
  const P = g.attributes.position.array, R = g.attributes.run?.array, E = g.attributes.edg?.array, H = (i, j) => P[(j * W + i) * 3 + 1];
  // where a road runs, the metres along and across it have to go on evenly too: its lines and crossings are drawn from them
  const even = (i, j, z) => { if (!R?.length || !E?.length) return true; const a = j * W + i, b = a + z, c = a + z * W, d = c + z; for (let y = 0; y <= z; y++) for (let x = 0; x <= z; x++) { const o = a + y * W + x; if (E[o * 2] < -1.5) continue; const u = x / z, v = y / z; for (let k = 0; k < 2; k++) if (Math.abs(R[o * 2 + k] - ((R[a * 2 + k] * (1 - u) + R[b * 2 + k] * u) * (1 - v) + (R[c * 2 + k] * (1 - u) + R[d * 2 + k] * u) * v)) > 0.2) return false; } return true; };
  return small(flatten(W, D, H, (i, j) => (hole(i, j) ? false : Math.abs(H(i, j) - H(i + 1, j + 1)) <= Math.abs(H(i + 1, j) - H(i, j + 1)) ? 2 : true), off, even), P.length / 3);
}

/** The triangles of a merged shape, sorted: pieces, the widest first. A piece is a run of triangles that follow each other in the list and hang together, the way they were built (a box, a bar, a wall with its windows). Pieces that only touch stay apart: joined, a whole block of houses would be one.
 *  Returns { list, ends, widths }: up to ends[i] everything is at least widths[i] wide. */
function sorted(g) {
  const P = g.attributes.position.array, X = g.index?.array, N = X ? X.length : P.length / 3, at = (i) => (X ? X[i] : i), key = (v) => (Math.round((P[v * 3] % 80) * 50) * 8192 + Math.round((P[v * 3 + 2] % 80) * 50)) * 16384 + Math.round(P[v * 3 + 1] * 50);
  const L = []; let run = [], seen = new Set(); const shut = () => { if (run.length) L.push([widthOf(P, run, 0, run.length).w, run]); run = []; seen = new Set(); };
  for (let i = 0; i < N; i += 3) { const t = [at(i), at(i + 1), at(i + 2)], k = t.map(key); if (run.length && !k.some((q) => seen.has(q))) shut(); for (let j = 0; j < 3; j++) { run.push(t[j]); seen.add(k[j]); } } shut();
  L.sort((a, b) => b[0] - a[0]); const list = [], ends = [], widths = []; for (const [w, b] of L) { for (const v of b) list.push(v); ends.push(list.length); widths.push(w); } return { list: small(list, P.length / 3), ends, widths };
}

export class Faraway {
  constructor(camera, scene) { Object.assign(this, { camera, scene, eye: new THREE.Vector3(1e9, 0, 0), todo: [], wait: 0, px: 0.9, high: 1000, p: new THREE.Vector3(), zoom: 1 }); }
  /** Call once a picture. */
  update() {
    const c = this.camera, p = this.p.setFromMatrixPosition(c.matrixWorld), zoom = Math.tan(c.fov * Math.PI / 360) / 0.577; // through a long lens things count as nearer (1 = 60 degrees)
    if (p.distanceTo(this.eye) > EASE || Math.abs(zoom - this.zoom) > 0.05 || --this.wait < 0) { this.eye.copy(p); this.zoom = zoom; this.wait = 90; this.look(); }
    for (const t = performance.now(); this.todo.length && performance.now() - t < BUDGET;) this.todo.shift()();
  }
  look() {
    const e = this.eye.x, n = -this.eye.z, y = this.eye.y, off = ([a, b, c, d]) => Math.hypot(Math.max(0, a - e, e - b), Math.max(0, c - n, n - d)); this.todo.length = 0; const jobs = [], LEVELS = RICH.on ? FULL : LESS;
    for (const o of this.scene.children) {
      const U = o.userData;
      if (U.grid) { const d = off(U.grid.box) * this.zoom, now = U.level || 0; let k = 0; while (k < LEVELS.length && d > LEVELS[k][0] + (k >= now ? EASE : 0)) k++; if (k !== now || (k && U.made !== o.geometry.attributes.position.version)) jobs.push([d, () => this.ground(o, k)]); }
      else if (U.within) { const b = U.around ||= around(o); o.visible = off(b) * this.zoom < U.within; }
      else if (o.isGroup && o.visible && /^light-/.test(o.name)) for (const m of o.children) { if (!m.isMesh || m.isInstancedMesh || !m.geometry.attributes.position.array.length) continue; const g = m.geometry; g.boundingSphere || g.computeBoundingSphere(); const S = g.boundingSphere, d = (Math.hypot(S.center.x - e, S.center.y - y, S.center.z + n) - S.radius) * this.zoom; if (m.userData.bits) this.thin(m, d); else if (d > 120 && g.attributes.position.count > 600) jobs.push([d + 1e3, () => { m.userData.bits = sorted(g); g.setIndex(m.userData.bits.list); this.thin(m, d); }]); }
    }
    this.todo = jobs.sort((a, b) => a[0] - b[0]).map((j) => j[1]);
  }
  ground(o, k) {
    const U = o.userData, g = o.geometry, v = g.attributes.position.version; if (U.made !== v || !U.lists) { U.lists = [U.lists?.[0] || g.index]; U.made = v; } // a place that opened has pressed the ground down: work it out anew
    U.lists[k] ||= coarse(g, U.grid, FULL[k - 1][1]); if (g.index !== U.lists[k]) g.setIndex(U.lists[k]); U.level = k;
  }
  thin(m, d) { const { ends, widths } = m.userData.bits, w = Math.max(0, d) * this.px * 2 * 0.577 / this.high; let a = 0, b = widths.length; while (a < b) { const q = (a + b) >> 1; if (widths[q] >= w) a = q + 1; else b = q; } m.geometry.setDrawRange(0, a ? ends[a - 1] : 0); }
  /** px: thinnest thing still drawn, in pixels; high: height of the picture in pixels. */
  set(px, high) { this.px = px; this.high = high; this.wait = 0; }
}
/** Box on the ground round everything in it, [e0, e1, n0, n1]. */
function around(o) { const b = [1e9, -1e9, 1e9, -1e9], put = (x, z) => { b[0] = Math.min(b[0], x); b[1] = Math.max(b[1], x); b[2] = Math.min(b[2], -z); b[3] = Math.max(b[3], -z); }; o.traverse((m) => { if (m.isInstancedMesh) for (let i = 0; i < m.instanceMatrix.count; i++) { const A = m.instanceMatrix.array; if (A[i * 16 + 12] || A[i * 16 + 14]) put(A[i * 16 + 12], A[i * 16 + 14]); } }); return b; }
