// Small modelling kit: collect boxes, tubes and strips per material, then merge them.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { place } from './reveal.js';
import { TAGS } from './tags.js';

export const V = (e, h, n) => new THREE.Vector3(e, h, -n);
const col = new THREE.Color();
export function paint(g, c) { col.set(c); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = col.r; a[i * 3 + 1] = col.g; a[i * 3 + 2] = col.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }
/** Box with texture coordinates in metres. */
export function box(w, h, d) {
  const g = new THREE.BoxGeometry(w, h, d), u = g.attributes.uv, S = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; u.setXY(k, u.getX(k) * S[f][0], u.getY(k) * S[f][1]); }
  return g;
}
/** How a tube or a cylinder is wound, [rows, sides, caps], for its version from afar (src/fine.js); 0 for every other shape. */
const gridOf = (q) => { const a = q.parameters; if (!a) return 0; const t = q.type === 'TubeGeometry' && !a.closed, R = t ? a.tubularSegments : q.type === 'CylinderGeometry' ? a.heightSegments : 0, S = a.radialSegments, caps = t || a.openEnded ? 0 : (a.radiusTop > 0) + (a.radiusBottom > 0); return R && q.index.count === R * S * 6 + caps * S * 3 ? [R, S, caps && (a.radiusTop > 0 ? 1 : 0) + (a.radiusBottom > 0 ? 2 : 0)] : 0; };
/** What stands on the same `side` x `side` metres of ground becomes one mesh, so that what lies beside or behind the picture, or outside the shadows, is not drawn. Only for a material with many triangles: every mesh more is a draw call more, once for the picture and once for the shadows. */
const MANY = 45000; // corners in the list, three to a triangle
const lots = (L, side) => { if (!side || L.reduce((s, q) => s + q.index.count, 0) < MANY) return [L]; const M = new Map(); for (const q of L) { const P = q.attributes.position.array, k = Math.floor(P[0] / side) + ',' + Math.floor(P[2] / side); if (M.has(k)) M.get(k).push(q); else M.set(k, [q]); } return [...M.values()]; };
export class Kit {
  constructor(mats) { this.mats = mats; this.bins = {}; this.m = new THREE.Matrix4(); }
  frame(e = 0, h = 0, n = 0, yaw = 0) { this.m = new THREE.Matrix4().makeRotationY(yaw).setPosition(e, h, -n); return this; }
  /** Everything drawn until the returned function is called belongs to one named part (src/tags.js). more.name: its own name, else kind and number. k.place: building and floor. */
  open(kind, more = {}) {
    const up = this.now || null, base = up ? up.id : this.place || 'loose', { name, ...rest } = more, N = (this.numbers ||= {}); let id = name && `${base}.${name}`; if (!id) { const q = `${base}.${kind}`; id = q + (N[q] = (N[q] || 0) + 1); }
    const old = TAGS.get(id), t = old && old.kit === this ? old : { id, kind, up: up?.id || null, place: this.place || null, frame: this.m.clone(), parts: [], ...rest }; Object.defineProperty(t, 'kit', { value: this, enumerable: false, configurable: true }); TAGS.set(id, t); this.now = t; return () => { this.now = up; };
  }
  /** The same for what f draws. */
  tag(kind, more, f) { const end = this.open(kind, more); try { return f(); } finally { end(); } }
  add(mat, g, color = '#fff', local) {
    if (this.now) g.userData.tag = this.now;
    if (g.index === null) { const n = g.attributes.position.count; g.setIndex([...Array(n).keys()]); }
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    if (!g.attributes.color) paint(g, color);
    if (local) g.applyMatrix4(local); g.applyMatrix4(this.m);
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k);
    (this.bins[mat] ||= []).push(g); return this;
  }
  /** x right, y up, z toward the viewer of the facade; position is the box minimum corner. */
  box(mat, x, y, z, w, h, d, color, rot) { const L = new THREE.Matrix4().makeTranslation(x + w / 2, y + h / 2, z + d / 2); if (rot) L.multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rot))); return this.add(mat, box(w, h, d), color, L); }
  tube(mat, pts, r, color, seg = 6, r2 = r, steps = pts.length === 2 ? 1 : (pts.length - 1) * 4) {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => (p.isVector3 ? p : new THREE.Vector3(...p)))), g = new THREE.TubeGeometry(curve, steps, 1, seg, false);
    const P = g.attributes.position, N = g.attributes.normal, rows = steps, len = curve.getLength(), uv = g.attributes.uv;
    for (let i = 0; i < P.count; i++) { const t = Math.floor(i / (seg + 1)) / rows, q = r + (r2 - r) * t - 1; P.setXYZ(i, P.getX(i) + N.getX(i) * q, P.getY(i) + N.getY(i) * q, P.getZ(i) + N.getZ(i) * q); uv.setXY(i, t * len, uv.getY(i) * Math.max(0.3, r * 6)); }
    return this.add(mat, g, color);
  }
  build(scene, layer, opt) { for (const _ of this.steps(scene, layer, opt)) void _; }
  /** One material at a time, with a pause after each. */
  *steps(scene, layer, opt, lot = 0) { for (const k in this.bins) { if (!this.mats[k]) throw new Error(`there is no material called "${k}"`); const mat = this.mats[k].clone(); mat.userData = { ...this.mats[k].userData }; const all = this.bins[k]; for (const L of lots(all, lot)) { const g = mergeGeometries(L); let at = 0; g.userData = { pieces: L.map((q) => { const v = at; at += q.index.count; return v; }), grids: L.map(gridOf), ...(L === all ? {} : { share: L.length / all.length }) }; const m = new THREE.Mesh(g, mat); { let v = 0; for (const q of L) { const n = q.attributes.position.count, t = q.userData.tag; if (t) { const l = t.parts[t.parts.length - 1]; if (l && l.mesh === m && l.start + l.count === v) l.count += n; else t.parts.push({ mesh: m, start: v, count: n }); } v += n; } } m.userData.solid = 'kit'; m.userData.mat = k; scene.add(place(m, layer, opt)); yield null; } } this.bins = {}; }
}

/** Wall that follows the ground along a polyline. o: {top(i,s,e,n) absolute height, base(e,n), thick, mat, color} */
export function wall(kit, pts, o) {
  const P = [], step = o.step || 1; let S = 0;
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / step)); for (let k = i === 1 ? 0 : 1; k <= n; k++) P.push({ e: a[0] + (b[0] - a[0]) * k / n, n: a[1] + (b[1] - a[1]) * k / n, s: S + L * k / n }); S += L; }
  const T = o.thick / 2, off = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], L = Math.hypot(b.e - a.e, b.n - a.n) || 1; return [-(b.n - a.n) / L * T, (b.e - a.e) / L * T]; });
  const pos = [], uv = [], id = [], quad = (A, B, C, D) => { const k = pos.length / 3; for (const q of [A, B, C, D]) { pos.push(q[0], q[1], -q[2]); uv.push(q[3], q[4]); } id.push(k, k + 1, k + 2, k, k + 2, k + 3); };
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], b = P[i], [ax, ay] = off[i - 1], [bx, by] = off[i], ta = o.top(a.s, a.e, a.n, 0), tb = o.top(b.s, b.e, b.n, 1), ga = o.base(a.e, a.n), gb = o.base(b.e, b.n), v = o.level ? (h) => h : null;
    const va = v ? v(ta) : ta - ga, vb = v ? v(tb) : tb - gb, wa = v ? v(ga) : 0, wb = v ? v(gb) : 0;
    quad([a.e + ax, ga, a.n + ay, -a.s, wa], [a.e + ax, ta, a.n + ay, -a.s, va], [b.e + bx, tb, b.n + by, -b.s, vb], [b.e + bx, gb, b.n + by, -b.s, wb]);
    quad([b.e - bx, gb, b.n - by, b.s, wb], [b.e - bx, tb, b.n - by, b.s, vb], [a.e - ax, ta, a.n - ay, a.s, va], [a.e - ax, ga, a.n - ay, a.s, wa]);
    quad([a.e + ax, ta, a.n + ay, a.s, 0], [a.e - ax, ta, a.n - ay, a.s, o.thick], [b.e - bx, tb, b.n - by, b.s, o.thick], [b.e + bx, tb, b.n + by, b.s, 0]);
  }
  for (const [p, q, sg] of [[P[0], off[0], 1], [P[P.length - 1], off[P.length - 1], -1]]) { const t = o.top(p.s, p.e, p.n, sg < 0 ? 1 : 0), g = o.base(p.e, p.n), A = [p.e - q[0], g, p.n - q[1], 0, 0], B = [p.e - q[0], t, p.n - q[1], 0, t - g], C = [p.e + q[0], t, p.n + q[1], o.thick, t - g], D = [p.e + q[0], g, p.n + q[1], o.thick, 0]; sg > 0 ? quad(A, B, C, D) : quad(D, C, B, A); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals();
  const keep = kit.m; kit.m = new THREE.Matrix4(); kit.add(o.mat, g, o.color); kit.m = keep; return P;
}
