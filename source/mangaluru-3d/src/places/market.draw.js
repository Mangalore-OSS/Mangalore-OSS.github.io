// The market of State Bank on the screen: takes stalls (market.stalls.js), puts them on the ground and draws all of them together as at most twenty repeated shapes.
//
//   import { Market } from './market.draw.js';
//   import { stall, row } from './market.stalls.js';
//   const M = new Market({ height: groundHeight });
//   M.add(row(['vegground', 'vegcrates', 'onions'], 41, { R: road('sb-market'), side: -1, from: 26, to: 124, off: 0.5 }));   // a whole row
//   M.set(stall('fishslab', 7), e, n, yaw);                                                                                  // one stall; yaw as in Kit.frame, e, n = middle of its front edge
//   for (const _ of M.build()) yield null;   scene.add(M.root);                                                              // it looks after itself from then on
//   M.people() -> [{ e, n, h, pose, kind, up, shelter }] for src/people        M.bulbs() -> [{ e, n, y, warm }]       M.blocks() -> the ground each stall takes       M.dispose() when the place goes
//
// Near by (18 m) every fruit is there; to 46 m the heaps are heaps with a picture of the same fruit; to 115 m sheets, carts and tables; further off nothing at all.
// What is there changes when the eye has moved 1.5 m, or when it starts or stops to rain: ready-made rows of numbers are copied, nothing is worked out anew.
import * as THREE from 'three';
import { place, AIR } from '../reveal.js';
import { LEAN, RICH } from '../lean.js';
import { SHAPES } from './market.lot.js';
import { shapes, material, shadow, useTiles, CASTS } from './market.shapes.js';
import { tiles } from './market.tiles.js';
import { corners } from './market.stalls.js';
import { MORE } from '../quality.js';

const PARTS = [['instanceMatrix', 16], ['instanceColor', 3], ['iA', 4], ['iB', 4], ['iL', 4], ['iS', 3]], LAYER = 'street';
/** Metres from the eye at which the three versions of a stall end; at the level full MORE times further (src/quality.js). */
export const REACH = LEAN.on ? [8, 24, 60] : [18, 46, 115];

export class Market {
  constructor({ height = () => 0, reach = REACH, full = reach.map((v) => v * MORE) } = {}) { this.height = height; this.reaches = [reach, full]; this.rich = false; this.list = []; this.root = new THREE.Group(); this.root.name = 'market'; this.eye = new THREE.Vector3(1e9, 0, 0); this.state = -1; this.stats = { copies: 0, triangles: 0, shapes: 0 }; }
  /** What row() gives back, or several of them. */
  add(placed) { for (const p of placed) this.set(p.stall, p.e, p.n, p.yaw); return this; }
  set(stall, e, n, yaw) { this.list.push({ stall, e, n, yaw, parts: null }); return this; }
  /** The numbers of one stall in world metres, sorted: always, rain only, dry only; in each of them what is seen from furthest first. */
  lay(q) {
    const { stall, e, n, yaw } = q, W = new THREE.Matrix4().makeRotationY(yaw), at = (x, z) => { const c = Math.cos(yaw), s = Math.sin(yaw); return [e + x * c + z * s, n + x * s - z * c]; }, H = (x, z) => this.height(...at(x, z)), h0 = H(0, -stall.d / 2), M = new THREE.Matrix4(), known = new Map(), base = (x, z) => { const k = `${x.toFixed(2)},${z.toFixed(2)}`; let v = known.get(k); if (v === undefined) known.set(k, (v = H(x, z))); return v; };
    W.setPosition(e, 0, -n); const by = SHAPES.map(() => [[], [], []]); for (const i of stall.list) by[SHAPES.indexOf(i.s)][i.when].push(i); q.h = h0;
    const [ce, cn] = at(0, -stall.d / 2); q.ce = ce; q.cn = cn; q.r = Math.hypot(stall.w, stall.d) / 2; const bulbs = stall.bulbs.map((b) => { const [x, y] = at(b.x, b.z); return { x, y: base(b.x, b.z) + b.y, z: -y, w: b.w }; });
    q.parts = by.map((three) => three.map((L) => { if (!L.length) return null; L.sort((a, b) => b.far - a.far); const N = L.length, o = { n: [0, 1, 2].map((f) => L.filter((i) => i.far >= f).length), arrays: PARTS.map(([, s]) => new Float32Array(N * s)) }, [m, c, A, B, bl, sk] = o.arrays;
      L.forEach((i, k) => { M.fromArray(i.m); const E = M.elements, x = E[12], z = E[14]; if (i.lie) { const d = 0.3; E[13] += base(x, z); const gx = (H(x + d, z) - H(x - d, z)) / (2 * d), gz = (H(x, z + d) - H(x, z - d)) / (2 * d); for (const j of [0, 4, 8]) E[j + 1] += E[j] * gx + E[j + 2] * gz; } else E[13] += base(...i.base); M.premultiply(W); m.set(E, k * 16); c.set(i.c, k * 3); A.set(i.A, k * 4); B.set(i.B, k * 4); sk.set(i.sky, k * 3);
        let best = null, d = 16; for (const b of bulbs) { const f = (b.x - E[12]) ** 2 + (b.y - E[13]) ** 2 + (b.z - E[14]) ** 2; if (f < d) { d = f; best = b; } } if (best) bl.set([best.x, best.y, best.z, best.w], k * 4); });
      return o; }));
  }
  /** Small steps, so that it can be made while people walk about. */
  *build() {
    if (!SETS.tiles) { for (const t of tiles(LEAN.on ? 128 : 256)) { if (t) SETS.tiles = t; yield null; } useTiles(SETS.tiles); }
    for (const q of this.list) if (!q.parts) { this.lay(q); yield null; }
    const G = shapes(), most = SHAPES.map(() => 0); this.tris = SHAPES.map((n) => G[n].index.count / 3); // room for the fullest place to stand
    for (const q of this.list) for (const f of [0, 6]) for (const R of new Set(this.reaches)) this.count(q.ce + Math.sin(q.yaw) * f, q.cn - Math.cos(q.yaw) * f, R).forEach((v, i) => { most[i] = Math.max(most[i], v); }); yield null;
    this.meshes = SHAPES.map((n, i) => { if (!most[i]) return null; const cap = Math.ceil(most[i] * 1.15) + 16, g = G[n], I = new THREE.InstancedMesh(g, material(n), cap); I.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3); for (const [a, s] of PARTS.slice(2)) g.setAttribute(a, new THREE.InstancedBufferAttribute(new Float32Array(cap * s), s)); I.userData.cap = cap; I.userData.arrays = PARTS.map(([a]) => (a in I ? I[a] : g.attributes[a])); for (const a of I.userData.arrays) a.setUsage(THREE.DynamicDrawUsage);
      g.userData.trim = true; I.name = `market ${n}`; I.count = 0; I.visible = false; I.frustumCulled = false; const solid = n !== 'sprite' && n !== 'decal'; place(I, LAYER, { cast: CASTS.has(n) && !(LEAN.on && n !== 'cloth'), receive: solid || n === 'decal' }); if (CASTS.has(n)) I.customDepthMaterial = shadow(n, LAYER); if (n === 'decal') I.renderOrder = 1; if (n === 'sprite') I.renderOrder = 5; this.root.add(I); return I; }); yield null;
    // a point far too small to see: whoever draws it tells us where the eye is, so nobody has to call update()
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(9), 3)); g.userData.trim = true; const tick = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, depthTest: false })); tick.name = 'market tick'; tick.frustumCulled = false; tick.renderOrder = 997; const eye = new THREE.Vector3(); tick.onAfterRender = (r, s, c) => { if (c.isPerspectiveCamera && !r.getRenderTarget()?.isWebGLCubeRenderTarget) this.update(c.getWorldPosition(eye)); }; this.root.add(place(tick, LAYER, { cast: false, receive: false }));
  }
  /** Metres from a stall, and which version stands there: 0 near, 1 middle, 2 far, 3 none. */
  level(q, x, n, R = this.reaches[+this.rich]) { const d = Math.max(0, Math.hypot(q.ce - x, q.cn - n) - q.r), f = R.findIndex((v) => d < v); return f < 0 ? 3 : f; }
  count(x, n, R) { const c = SHAPES.map(() => 0); for (const q of this.list) { const f = this.level(q, x, n, R); if (f < 3) q.parts.forEach((three, i) => { c[i] += (three[0]?.n[f] || 0) + Math.max(three[1]?.n[f] || 0, three[2]?.n[f] || 0); }); } return c; }
  update(eye) {
    if (!this.meshes) return; const state = AIR.rain.value > 0.12 ? 1 : 2; if (state === this.state && this.rich === RICH.on && eye.distanceToSquared(this.eye) < 2.25) return; this.state = state; this.rich = RICH.on; this.eye.copy(eye); const at = SHAPES.map(() => 0); let copies = 0, triangles = 0, drawn = 0;
    for (const q of this.list) { const f = this.level(q, eye.x, -eye.z); if (f > 2) continue; q.parts.forEach((three, i) => { const I = this.meshes[i]; if (!I) return; for (const w of [0, state]) { const o = three[w]; if (!o) continue; const n = Math.min(o.n[f], I.userData.cap - at[i]); if (n <= 0) continue; PARTS.forEach(([, s], j) => I.userData.arrays[j].array.set(n === o.n[0] ? o.arrays[j] : o.arrays[j].subarray(0, n * s), at[i] * s)); at[i] += n; } }); }
    this.meshes.forEach((I, i) => { if (!I) return; const n = at[i]; I.count = n; I.visible = n > 0; if (!n) return; drawn++; copies += n; triangles += n * this.tris[i]; PARTS.forEach(([, s], j) => { const a = I.userData.arrays[j]; a.clearUpdateRanges(); a.addUpdateRange(0, n * s); a.needsUpdate = true; }); }); this.stats = { copies, triangles, shapes: drawn };
  }
  /** Where sellers and buyers are, for the crowd of src/people. h: compass heading in radians; kind: seller or buyer; seat: height of what they sit on. */
  people() { return this.list.flatMap((q) => q.stall.people.map((p) => { const c = Math.cos(q.yaw), s = Math.sin(q.yaw); return { e: q.e + p.x * c + p.z * s, n: q.n + p.x * s - p.z * c, h: Math.atan2(Math.sin(q.yaw + p.h), -Math.cos(q.yaw + p.h)), pose: p.pose, kind: p.kind, seat: p.seat, shelter: p.kind === 'seller' && q.stall.roofed, stall: q.stall.kind }; })); }
  bulbs() { return this.list.flatMap((q) => q.stall.bulbs.map((b) => { const c = Math.cos(q.yaw), s = Math.sin(q.yaw), e = q.e + b.x * c + b.z * s, n = q.n + b.x * s - b.z * c; return { e, n, y: this.height(e, n) + b.y, warm: b.w > 0 }; })); }
  /** The ground each stall takes, four corners [e, n]: nobody walks through these. */
  blocks() { return this.list.map((q) => corners(q)); }
  /** What one stall costs near by, in the middle and from far, in triangles. */
  static cost(stall, state = 2) { const G = (SETS.shapes ||= shapes()); return [0, 1, 2].map((f) => stall.list.reduce((s, i) => s + (i.far >= f && (i.when === 0 || i.when === state) ? G[i.s].index.count / 3 : 0), 0)); }
  dispose() { this.root.removeFromParent(); for (const I of this.meshes || []) if (I) { I.geometry.dispose(); I.material.dispose(); I.customDepthMaterial?.userData.key === 'market-depth' && I.customDepthMaterial.dispose(); I.dispose(); } this.meshes = null; this.list = []; }
}
/** The stack of pictures is made once and kept: a megabyte on the graphics card for every four of them. */
const SETS = { tiles: null, shapes: null };
