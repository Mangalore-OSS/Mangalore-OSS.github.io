// A vehicle shell is one smooth surface swept from its side drawing.
// Everything on it (glass, lamps, seams, livery) is painted into one atlas as orthographic
// side / front / rear / top drawings in metres, so no loose detail can z-fight with the body.
// Model space: z runs from the nose (0) to the tail (L), y up, +x is the vehicle's own right (driver's side).
import * as THREE from 'three';
import { lampShader } from './lights.js';
import { melt } from './herd.js';
import { coplanar } from '../zfix.js';
import { LEAN, half } from '../lean.js';

/** Mesh density: 1 near, lower for distant copies. */
export const Q = { k: 1 };
const seg = (n, m = 6) => Math.max(m, Math.round(n * Q.k));

/** Monotone cubic through [x, y] points: smooth, never overshoots. */
export function curve(P) {
  const n = P.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / Math.max(1e-6, P[i + 1][0] - P[i][0]));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
  return (x) => {
    if (x <= P[0][0]) return P[0][1]; if (x >= P[n - 1][0]) return P[n - 1][1];
    let i = 0; while (x > P[i + 1][0]) i++;
    const h = P[i + 1][0] - P[i][0], t = (x - P[i][0]) / h, a = t * t * (3 - 2 * t);
    return P[i][1] * (1 - a) + P[i + 1][1] * a + h * (m[i] * (t ** 3 - 2 * t * t + t) + m[i + 1] * (t ** 3 - t * t));
  };
}

export const SW = ['paint', 'black', 'rubber', 'alloy', 'chrome', 'red', 'amber', 'lamp', 'cloth', 'steel', 'skin', 'white', 'dark', 'accent', 'wood', 'tan', 'shirt', 'trouser', 'hair', 'c1', 'c2'];
const SWC = { paint: ['#fff', 1, 0.4, 0], black: ['#111214', 0, 0.55, 0], rubber: ['#1b1b1c', 0, 0.9, 0], alloy: ['#b4b7ba', 0, 0.32, 0.8], chrome: ['#e6e8ea', 0, 0.1, 0.95], red: ['#a90f12', 0, 0.2, 0], amber: ['#e57a12', 0, 0.25, 0], lamp: ['#f3f5f4', 0, 0.08, 0.35], cloth: ['#3a3d42', 0, 0.95, 0], steel: ['#6c6f70', 0, 0.45, 0.6], skin: ['#7f543a', 0, 0.7, 0], white: ['#e6e5df', 0, 0.5, 0], dark: ['#08090a', 0, 0.95, 0], accent: ['#e2a014', 0, 0.4, 0], wood: ['#74573c', 0, 0.85, 0], tan: ['#a58c69', 0, 0.9, 0], shirt: ['#8f7d57', 0, 0.9, 0], trouser: ['#5b5138', 0, 0.9, 0], hair: ['#0f0d0c', 0, 0.6, 0], c1: ['#28416f', 0, 0.6, 0], c2: ['#a3241d', 0, 0.45, 0.1] };

/** A second strip of flat colours for the people in the far models: three skins, hair, then cloth. */
export const PSW = ['#87604a', '#5e4132', '#b0856a', '#14110f', '#1c1d22', '#33363d', '#5b5a55', '#8b8a84', '#c9cbca', '#c9bfa9', '#a3b4c8', '#5f7f9e', '#27395c', '#1f5a5e', '#3f6647', '#7f8f7c', '#7f6d4c', '#94835f', '#b9802c', '#b1522c', '#8a2430', '#b04a60', '#5e2c5c', '#a98f8a', '#2c3d58', '#4a3a2e'];
/** Atlas: colour (alpha 1 solid, ~0.5 glass, 0 hole) and mask (R paint, G roughness, B metalness). */
export class Atlas {
  constructor({ L, W, H, ppm = 340, twoSides = false, swatch = {} }) {
    ppm *= LEAN.paint; Object.assign(this, { L, W, H, ppm, twoSides }); const g = 6, s = (v) => Math.ceil(v * ppm), l = s(L), h = s(H + 0.04), w = s(W);
    const rows = twoSides ? [['side', 0, 0, l, h], ['sideR', 0, h + g, l, h], ['front', 0, 2 * (h + g), w, h], ['rear', w + g, 2 * (h + g), w, h], ['top', 0, 3 * (h + g), l, w]] : [['side', 0, 0, l, h], ['front', l + g, 0, w, h], ['top', 0, h + g, l, w], ['rear', l + g, h + g, w, h]];
    this.w = Math.max(SW.length * 32, PSW.length * 32, ...rows.map((r) => r[1] + r[3])) + 2; const below = Math.max(...rows.map((r) => r[2] + r[4])) + g; this.h = below + 68; this.R = Object.fromEntries(rows.map(([n, x, y, a, b]) => [n, { x, y, w: a, h: b }])); this.sy = below;
    this.c = document.createElement('canvas'); this.m = document.createElement('canvas'); for (const c of [this.c, this.m]) { c.width = this.w; c.height = this.h; }
    this.x = this.c.getContext('2d'); this.k = this.m.getContext('2d'); this.x.fillStyle = '#fff'; this.x.fillRect(0, 0, this.w, this.h); this.k.fillStyle = 'rgb(255,102,0)'; this.k.fillRect(0, 0, this.w, this.h);
    SW.forEach((n, i) => { const [c, p, r, m] = { ...SWC, ...swatch }[n]; this.x.fillStyle = c; this.k.fillStyle = `rgb(${p * 255 | 0},${r * 255 | 0},${m * 255 | 0})`; for (const q of [this.x, this.k]) q.fillRect(i * 32, this.sy, 32, 34); }); this.k.fillStyle = 'rgb(0,230,0)'; this.k.fillRect(0, this.sy + 34, this.w, 34); PSW.forEach((c, i) => { this.x.fillStyle = c; this.x.fillRect(i * 32, this.sy + 34, 32, 34); });
  }
  /** Draw in metres on one panel. side/top: x = distance from nose. front: x = lateral as seen from the front. rear: as seen from behind. */
  on(panel, fn) {
    const r = this.R[panel], p = this.ppm;
    for (const c of [this.x, this.k]) { c.save(); c.beginPath(); c.rect(r.x, r.y, r.w, r.h); c.clip(); if (panel === 'front' || panel === 'rear') c.setTransform(p, 0, 0, -p, r.x + r.w / 2, r.y + r.h); else if (panel === 'top') c.setTransform(p, 0, 0, p, r.x, r.y + r.h / 2); else if (panel === 'sideR') c.setTransform(-p, 0, 0, -p, r.x + r.w, r.y + r.h); else c.setTransform(p, 0, 0, -p, r.x, r.y + r.h); }
    this.cur = panel; fn(this); this.cur = null; for (const c of [this.x, this.k]) c.restore(); return this;
  }
  /** Fill or stroke a Path2D on both maps. a: 1 solid, 0.5 glass, 0 hole */
  fill(path, color, { paint = 0, rough = 0.5, metal = 0, a = 1, line = 0 } = {}) {
    const act = (c) => { if (line) { c.lineWidth = line; c.lineJoin = c.lineCap = 'round'; c.stroke(path); } else c.fill(path); }, { x, k } = this;
    if (a < 1) { x.globalCompositeOperation = 'destination-out'; x.fillStyle = x.strokeStyle = '#000'; act(x); x.globalCompositeOperation = 'source-over'; }
    if (a > 0) { x.globalAlpha = a; x.fillStyle = x.strokeStyle = color; act(x); x.globalAlpha = 1; }
    k.fillStyle = k.strokeStyle = `rgb(${paint * 255 | 0},${rough * 255 | 0},${metal * 255 | 0})`; act(k); return this;
  }
  /** Colour only, blended over what is there (dirt, shading, translucent graphics). */
  wash(path, style) { this.x.globalCompositeOperation = 'source-atop'; this.x.fillStyle = style; this.x.fill(path); this.x.globalCompositeOperation = 'source-over'; return this; }
  text(s, x, y, size, color, { font = '"Arial Black", Impact, sans-serif', weight = 900, align = 'center', skew = 0, outline, ow = 0.03, max, flip = false, rough = 0.35, shadow } = {}) {
    for (const [c, mask] of [[this.x, 0], [this.k, 1]]) { c.save(); c.translate(x, y); c.scale(flip !== (this.cur === 'sideR') ? -0.01 : 0.01, -0.01); c.transform(1, 0, skew, 1, 0, 0); c.font = `${weight} ${size * 100}px ${font}`; c.textAlign = align; c.textBaseline = 'middle'; c.lineJoin = 'round'; const f = mask ? `rgb(0,${rough * 255 | 0},0)` : null, M = max ? max * 100 : undefined; if (shadow) { c.fillStyle = f || shadow; c.fillText(s, size * 5, size * 5, M); } if (outline) { c.lineWidth = ow * 100; c.strokeStyle = f || outline; c.strokeText(s, 0, 0, M); } c.fillStyle = f || color; c.fillText(s, 0, 0, M); c.restore(); }
    return this;
  }
  uv(panel, x, y, z) { const r = this.R[panel], p = this.ppm; let u, v; if (panel === 'side') { u = r.x + z * p; v = r.y + r.h - y * p; } else if (panel === 'sideR') { u = r.x + r.w - z * p; v = r.y + r.h - y * p; } else if (panel === 'top') { u = r.x + z * p; v = r.y + r.h / 2 + x * p; } else { u = r.x + r.w / 2 + (panel === 'front' ? -x : x) * p; v = r.y + r.h - y * p; } u = Math.max(r.x + 0.5, Math.min(r.x + r.w - 0.5, u)); v = Math.max(r.y + 0.5, Math.min(r.y + r.h - 0.5, v)); return [u / this.w, 1 - v / this.h]; }
  swatch(name) { if (/^p\d/.test(name)) return [(+name.slice(1) * 32 + 16) / this.w, 1 - (this.sy + 51) / this.h]; const i = SW.indexOf(name); if (i < 0) throw new Error('no swatch ' + name); return [(i * 32 + 16) / this.w, 1 - (this.sy + 17) / this.h]; }
  textures() { if (this.t) return this.t; const mk = (c, srgb) => { const t = new THREE.CanvasTexture(c); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; }; return (this.t = [mk(this.c, true), mk((this.m = half(this.m)))]); }
}

// ---- 2D path helpers in metres
export const poly = (pts, r = 0, close = true) => { const p = new Path2D(), n = pts.length; if (!r) { pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); if (close) p.closePath(); return p; } const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; p.moveTo(...mid(pts[n - 1], pts[0])); for (let i = 0; i < n; i++) { const a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n], q = Math.min(r, Math.hypot(a[0] - b[0], a[1] - b[1]) * 0.48, Math.hypot(c[0] - b[0], c[1] - b[1]) * 0.48), u = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, v = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1; p.lineTo(b[0] + (a[0] - b[0]) / u * q, b[1] + (a[1] - b[1]) / u * q); p.quadraticCurveTo(b[0], b[1], b[0] + (c[0] - b[0]) / v * q, b[1] + (c[1] - b[1]) / v * q); } p.closePath(); return p; };
export const rect = (x, y, w, h, r = 0) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r);
export const disc = (x, y, r, r2 = r, rot = 0) => { const p = new Path2D(); p.ellipse(x, y, r, r2, rot, 0, Math.PI * 2); return p; };
export const lines = (...L) => { const p = new Path2D(); for (const l of L) l.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); return p; };
export const mir = (pts) => pts.map(([x, y]) => [-x, y]);

/** Sweep the shell. o: T,B (upper/lower profile), W (half width), env(y)->0..1, sweep(z), rt, rb, crown */
export function hull(atlas, o) {
  const { L } = o, T = curve(o.T), B = curve(o.B), W = curve(o.W), sweep = o.sweep || (() => 0), rt0 = o.rt ?? 0.07, rb0 = o.rb ?? 0.06, crown = o.crown ?? 0.025, z0 = o.T[0][0], z1 = o.T[o.T.length - 1][0];
  // The nose and tail are bowed in plan: a point at lateral fraction q sits sweep*q^2 further back, so end rings start narrow.
  const zs = [], F = 3000, s0 = Math.max(0, sweep(z0)), s1 = Math.max(0, -sweep(z1)), za = z0 + s0, zb = z1 - s1, acc = [0], NE = seg(12, 5);
  for (let k = 0; k < NE && s0 > 0; k++) zs.push(z0 + s0 * (k / NE) ** 2);
  for (let i = 1; i <= F; i++) { const a = za + (zb - za) * (i - 1) / F, b = za + (zb - za) * i / F; acc.push(acc[i - 1] + Math.hypot(b - a, T(b) - T(a), (B(b) - B(a)) * 0.6, W(b) - W(a))); }
  const NS = seg((o.stations || 96) * 0.66, 24); for (let k = 0, i = 0; k <= NS; k++) { const t = acc[F] * k / NS; while (i < F && acc[i] < t) i++; zs.push(za + (zb - za) * i / F); }
  for (let k = NE - 1; k >= 0 && s1 > 0; k--) zs.push(z1 - s1 * (k / NE) ** 2);
  const nb = 6, nc = 4, nsd = seg((o.sides || 20) * 0.75, 8), nt = seg(10, 4), ring = (z) => {
    const s = z < za ? s0 : z > zb ? -s1 : sweep(z), qm = Math.max(0.03, z < za ? Math.sqrt((z - z0) / s0) : z > zb ? Math.sqrt((z1 - z) / s1) : 1), cl = (q) => Math.max(z0, Math.min(z1, q)), at = (q) => cl(z - s * q * q);
    const yb = B(at(qm)), yt = Math.max(yb + 0.012, T(at(qm))), H = yt - yb, rb = Math.min(rb0, H * 0.4, qm * 0.2), rt = Math.min(rt0, H * 0.42, qm * 0.2), w = W(z) * qm, X = (y) => w * o.env(y, z), h = [], x0 = X(yb + rb), x1 = X(yt - rt);
    for (let i = 0; i < nb; i++) { const q = i / nb; h.push([(x0 - rb) * q, B(at(q * qm))]); }
    for (let i = 0; i < nc; i++) { const a = i / nc * Math.PI / 2; h.push([x0 - rb + rb * Math.sin(a), yb + rb - rb * Math.cos(a)]); }
    for (let i = 0; i <= nsd; i++) { const y = yb + rb + (yt - rt - yb - rb) * i / nsd; h.push([X(y), y]); }
    for (let i = 1; i < nc; i++) { const a = i / nc * Math.PI / 2; h.push([x1 - rt + rt * Math.cos(a), yt - rt + rt * Math.sin(a)]); }
    for (let i = 0; i <= nt; i++) { const q = 1 - i / nt; h.push([(x1 - rt) * q, Math.max(yb + 0.012, T(at(q * qm))) + crown * (1 - q * q) * qm * qm]); }
    const full = h.map(([x, y]) => [x, y, z]); for (let i = h.length - 2; i > 0; i--) full.push([-h[i][0], h[i][1], z]); return full;
  };
  const R = zs.map(ring), M = R[0].length, pos = [], idx = []; for (const r of R) for (const p of r) pos.push(...p);
  for (let i = 1; i < R.length; i++) for (let j = 0; j < M; j++) { const a = (i - 1) * M + j, b = (i - 1) * M + (j + 1) % M, c = i * M + (j + 1) % M, d = i * M + j; idx.push(a, b, c, a, c, d); }
  const cap = (r, f) => { for (let j = 1; j < M - 1; j++) idx.push(...(f ? [r * M, r * M + j + 1, r * M + j] : [r * M, r * M + j, r * M + j + 1])); }; cap(0, true); cap(R.length - 1, false);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  // Split by drawing panel according to where each face points.
  const q = g.toNonIndexed(), P = q.attributes.position, uv = new Float32Array(P.count * 2), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), bs = atlas.swatch('dark');
  for (let i = 0; i < P.count; i += 3) { a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1); c.fromBufferAttribute(P, i + 2); n.copy(c).sub(b).cross(a.clone().sub(b)); if (n.lengthSq() < 1e-14) n.set(0, 1, 0); n.normalize(); const zc = (a.z + b.z + c.z) / 3;
    const pan = Math.abs(n.x) > (o.sideBias ?? 0.6) ? (atlas.twoSides ? (n.x < 0 ? 'side' : 'sideR') : 'side') : n.y < -0.8 ? null : Math.abs(n.z) > (o.endBias ?? 0.32) ? (n.z < 0 ? 'front' : 'rear') : n.y < -0.3 ? null : 'top';
    for (let k = 0; k < 3; k++) { const v = [a, b, c][k], t = pan ? atlas.uv(pan, v.x, v.y, v.z) : bs; uv[(i + k) * 2] = t[0]; uv[(i + k) * 2 + 1] = t[1]; } void zc; }
  q.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return Object.assign(q, { fn: { T, B, W, X: (y, z) => W(z) * o.env(y, z), sweep } });
}

// ---- Parts that borrow a flat colour from the atlas
export class Parts {
  constructor(atlas) { this.atlas = atlas; this.list = []; }
  add(g, sw, pos, rot, scale) { if (scale) g.scale(...scale); if (rot) { const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rot)); g.applyMatrix4(m); } if (pos) g.translate(...pos); if (g.index) g = g.toNonIndexed(); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); if (sw) { const [u, v] = this.atlas.swatch(sw), a = new Float32Array(g.attributes.position.count * 2); for (let i = 0; i < a.length; i += 2) { a[i] = u; a[i + 1] = v; } g.setAttribute('uv', new THREE.BufferAttribute(a, 2)); } this.list.push(g); return this; }
  /** Box by centre and size with softened edges. */
  box(sw, x, y, z, w, h, d, rot, r = 0.012) { return this.add(softBox(w, h, d, Math.min(r, w * 0.3, h * 0.3, d * 0.3)), sw, [x, y, z], rot); }
  both(fn) { fn(1); fn(-1); return this; }
  tube(sw, pts, r, r2 = r, sg = 8) { const seg = Q.k < 0.7 ? 5 : r < 0.012 ? 5 : sg, V = pts.map((p) => new THREE.Vector3(...p)), C = new THREE.CatmullRomCurve3(V, false, 'centripetal'), n = V.length === 2 ? 1 : (V.length - 1) * (Q.k < 0.7 ? 2 : 4), g = new THREE.TubeGeometry(C, n, 1, seg); const P = g.attributes.position, N = g.attributes.normal; for (let i = 0; i < P.count; i++) { const t = Math.floor(i / (seg + 1)) / n, q = r + (r2 - r) * t - 1; P.setXYZ(i, P.getX(i) + N.getX(i) * q, P.getY(i) + N.getY(i) * q, P.getZ(i) + N.getZ(i) * q); } this.add(g, sw); if (r > 0.011 && Q.k > 0.7) for (const [p, q] of [[V[0], r], [V[V.length - 1], r2]]) this.add(new THREE.SphereGeometry(q, seg, 4), sw, p.toArray()); return this; }
  /** Rounded solid through stations [x, y, z, halfwidth, halfheight] with superellipse sections across `axis`. */
  loft(sw, st, { n = 2.4, seg: sg = 18, sub = 4, ax = 'z' } = {}) { this.add(loft(st, n, seg(sg, 8), Q.k < 0.7 ? 2 : sub, ax), sw); return this; }
  ball(sw, x, y, z, a, b = a, c = a, rot) { return this.add(new THREE.SphereGeometry(1, seg(a < 0.03 ? 8 : 18), seg(a < 0.03 ? 6 : 12)), sw, [x, y, z], rot, [a, b, c]); }
  cyl(sw, x, y, z, r, h, axis = 'y', r2 = r, seg = 20) { return this.add(new THREE.CylinderGeometry(r2, r, h, seg), sw, [x, y, z], axis === 'x' ? [0, 0, Math.PI / 2] : axis === 'z' ? [Math.PI / 2, 0, 0] : null); }
  /** Flat panel showing part of an atlas drawing: x0,y0,w,h in metres on that drawing. */
  decal(panel, x0, y0, w, h, pos, rot) { const g = new THREE.PlaneGeometry(w, h).toNonIndexed(), P = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < P.count; i++) { const t = this.atlas.uv(panel, (P.getX(i) + w / 2 + x0) * (panel === 'front' ? -1 : 1), P.getY(i) + h / 2 + y0, P.getX(i) + w / 2 + x0); U.setXY(i, t[0], t[1]); } return this.add(g, null, pos, rot); }
  /** Tube with its own radius at each point (limbs, seats, fabric rolls). */
  limb(sw, pts, radii, sg = 12, flat = 1) { const seg = Q.k < 0.7 ? 6 : sg, V = pts.map((p) => new THREE.Vector3(...p)), C = new THREE.CatmullRomCurve3(V, false, 'centripetal'), n = (V.length - 1) * 5, g = new THREE.TubeGeometry(C, n, 1, seg), f = curve(radii.map((r, i) => [i, r])), P = g.attributes.position, N = g.attributes.normal; for (let i = 0; i < P.count; i++) { const t = Math.floor(i / (seg + 1)) / n * (V.length - 1), q = f(t) - 1; P.setXYZ(i, P.getX(i) + N.getX(i) * q * flat + N.getX(i) * (flat - 1), P.getY(i) + N.getY(i) * q, P.getZ(i) + N.getZ(i) * q); } g.computeVertexNormals(); this.add(g, sw); for (const [p, r] of [[V[0], radii[0]], [V[V.length - 1], radii[radii.length - 1]]]) this.add(new THREE.SphereGeometry(r, seg, 7), sw, p.toArray(), null, null); return this; }
  merge() { let n = 0; const pieces = []; for (const g of this.list) { pieces.push(n); n += g.attributes.position.count; } const o = new THREE.BufferGeometry(); for (const [k, s] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = new Float32Array(n * s); let i = 0; for (const g of this.list) { a.set(g.attributes[k].array, i); i += g.attributes[k].array.length; } o.setAttribute(k, new THREE.BufferAttribute(a, s)); } o.userData.z = coplanar([{ geo: o, pieces }], { gap: 0.0025, minArea: 0.0001 }); return o; }
}
export function softBox(w, h, d, r) { if (Q.k < 0.7 || r < 0.005) return new THREE.BoxGeometry(w, h, d); const s = new THREE.Shape(), a = w / 2 - r, b = h / 2 - r; s.moveTo(-a, -h / 2 + r * 0); s.lineTo(a, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -b); s.lineTo(w / 2, b); s.quadraticCurveTo(w / 2, h / 2, a, h / 2); s.lineTo(-a, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, b); s.lineTo(-w / 2, -b); s.quadraticCurveTo(-w / 2, -h / 2, -a, -h / 2); const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.001, d - 2 * r), bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelOffset: -r, bevelSegments: 1, curveSegments: 2 }); g.translate(0, 0, -d / 2 + r); return g; }
export function loft(st, n, seg, sub, ax) {
  const C = [0, 1, 2, 3, 4].map((k) => { const P = st.map((s, i) => [i, s[k]]), f = curve(P); return f; }), R = (st.length - 1) * sub, pos = [], idx = [];
  for (let i = 0; i <= R; i++) { const t = i / sub, [x, y, z, a, b] = C.map((f) => f(t)); for (let j = 0; j < seg; j++) { const th = j / seg * Math.PI * 2, c = Math.cos(th), s = Math.sin(th), u = Math.sign(c) * Math.abs(c) ** (2 / n) * a, v = Math.sign(s) * Math.abs(s) ** (2 / n) * b; if (ax === 'z') pos.push(x + u, y + v, z); else if (ax === 'y') pos.push(x + u, y, z + v); else pos.push(x, y + v, z + u); } }
  for (let i = 1; i <= R; i++) for (let j = 0; j < seg; j++) { const a = (i - 1) * seg + j, b = (i - 1) * seg + (j + 1) % seg, c = i * seg + (j + 1) % seg, d = i * seg + j; idx.push(a, c, b, a, d, c); }
  for (const [r, f] of [[0, 0], [R, 1]]) for (let j = 1; j < seg - 1; j++) idx.push(...(f ? [r * seg, r * seg + j + 1, r * seg + j] : [r * seg, r * seg + j, r * seg + j + 1]));
  // Make sure the surface faces outward whichever way the stations run.
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); let vol = 0; const A = new THREE.Vector3(), B = new THREE.Vector3(), D = new THREE.Vector3(), P = g.attributes.position; for (let i = 0; i < idx.length; i += 3) { A.fromBufferAttribute(P, idx[i]); B.fromBufferAttribute(P, idx[i + 1]); D.fromBufferAttribute(P, idx[i + 2]); vol += A.dot(B.cross(D)); } if (vol < 0) { for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]]; g.setIndex(idx); } g.computeVertexNormals(); return g;
}

/** Wheel centred on the origin, axle along x, outer face on +x (mirrored for the other side). */
export function wheel(atlas, r, w, style = 'alloy', rimR = r * 0.66) {
  const p = new Parts(atlas), h = w / 2, prof = [[rimR, -h * 0.82], [rimR + 0.012, -h], [r - 0.045, -h * 1.02], [r - 0.012, -h * 0.86], [r, -h * 0.6], [r, h * 0.6], [r - 0.012, h * 0.86], [r - 0.045, h * 1.02], [rimR + 0.012, h], [rimR, h * 0.82]].map(([a, b]) => new THREE.Vector2(a, b));
  p.add(new THREE.LatheGeometry(prof, seg(32, 14)), 'rubber', null, [0, 0, -Math.PI / 2]); if (Q.k > 0.7) for (const o of [-0.35, 0, 0.35]) p.add(new THREE.TorusGeometry(r - 0.002, 0.0045, 3, 32), 'dark', [w * o * 0.8, 0, 0], [0, Math.PI / 2, 0]);
  const rim = [[rimR * 0.2, h * 0.32], [rimR * 0.86, h * 0.1], [rimR * 0.92, h * 0.5], [rimR * 0.99, h * 0.86], [rimR * 1.0, h * 0.9], [rimR, -h * 0.8]].map(([a, b]) => new THREE.Vector2(a, b));
  const back = [[0.001, -h * 0.05], [rimR * 0.96, -h * 0.1]].map(([a, b]) => new THREE.Vector2(a, b)); const spin = [0, 0, -Math.PI / 2];
  if (style === 'alloy') { p.add(new THREE.LatheGeometry(back.slice().reverse(), 28), 'dark', null, spin); p.add(new THREE.LatheGeometry([[rimR * 0.9, -h * 0.05], [rimR * 0.9, h * 0.55], [rimR * 0.96, h * 0.84], [rimR, h * 0.9]].map(([a, b]) => new THREE.Vector2(a, b)).reverse(), 36), 'alloy', null, spin); p.cyl('steel', h * 0.12, 0, 0, rimR * 0.62, 0.018, 'x'); p.cyl('alloy', h * 0.62, 0, 0, rimR * 0.2, h * 0.3, 'x'); p.cyl('black', h * 0.8, 0, 0, rimR * 0.11, 0.012, 'x'); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const a = i * Math.PI * 2 / 5 + s * 0.17, g = softBox(0.022, rimR * 0.78, rimR * 0.13, 0.004); g.translate(0, rimR * 0.53, 0); g.rotateX(s * -0.0); g.rotateX(a); p.add(g, 'alloy', [h * 0.62, 0, 0]); } }
  else if (style === 'bike') { p.add(new THREE.LatheGeometry([[rimR * 0.9, -h * 0.5], [rimR * 0.88, 0], [rimR * 0.9, h * 0.5], [rimR, h * 0.8]].map(([a, b]) => new THREE.Vector2(a, b)).reverse(), 36), 'black', null, spin); p.add(new THREE.LatheGeometry([[rimR * 0.9, -h * 0.5], [rimR, -h * 0.8]].map(([a, b]) => new THREE.Vector2(a, b)).reverse(), 36), 'black', null, spin); p.cyl('steel', 0, 0, 0, rimR * 0.2, w * 1.1, 'x'); for (let i = 0; i < 6; i++) { const g = softBox(w * 0.3, rimR * 0.76, rimR * 0.13, 0.004); g.translate(0, rimR * 0.52, 0); g.rotateX(i * Math.PI / 3); p.add(g, 'black'); } p.cyl('steel', h * 0.85, 0, 0, rimR * 0.55, 0.005, 'x'); p.cyl('dark', h * 0.86, 0, 0, rimR * 0.34, 0.008, 'x'); }
  else if (style === 'wire') { // a round, narrow tyre on a bright rim, 36 wires and a drum brake in the hub: drawn anew instead of the flat tyre above
    p.list.length = 0; const T = r - rimR, R = rimR, n = seg(14, 6), V = (l) => l.map(([a, b]) => new THREE.Vector2(a, b)); p.add(new THREE.LatheGeometry(V(Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * (i / n * 1.16 - 0.58), c = Math.cos(a); return [R + T * 0.4 + (c > 0 ? c * T * 0.6 : c * T * 0.8), Math.sin(a) * h]; })), seg(44, 16)), 'rubber', null, spin); if (Q.k > 0.7) for (const o of [-0.4, 0, 0.4]) p.add(new THREE.TorusGeometry(R + T * 0.4 + T * 0.6 * Math.cos(o * 1.1) - 0.001, 0.003, 3, 44), 'dark', [h * Math.sin(o * 1.1), 0, 0], [0, Math.PI / 2, 0]);
    p.add(new THREE.LatheGeometry(V([[R * 1.03, -h * 0.7], [R * 1.03, h * 0.7], [R * 0.97, h * 0.62], [R * 0.925, h * 0.22], [R * 0.925, -h * 0.22], [R * 0.97, -h * 0.62], [R * 1.03, -h * 0.7]]), seg(44, 16)), 'chrome', null, spin);
    const N = Q.k > 0.7 ? 36 : 16, thick = Q.k > 0.7 ? 0.0016 : 0.0024, hub = R * 0.3, up = new THREE.Vector3(0, 1, 0); for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, b = a + (i % 4 < 2 ? 0.5 : -0.5), x = (i % 2 ? 1 : -1) * h * 0.62, A = new THREE.Vector3(x, Math.cos(b) * hub, Math.sin(b) * hub), B = new THREE.Vector3(0, Math.cos(a) * R * 0.93, Math.sin(a) * R * 0.93), d = B.clone().sub(A), g = new THREE.CylinderGeometry(thick, thick, d.length(), 4, 1, true); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, d.normalize())); p.add(g, 'alloy', A.add(B).multiplyScalar(0.5).toArray()); }
    p.cyl('alloy', 0, 0, 0, hub * 1.03, h * 1.5, 'x', undefined, seg(26, 10)); p.cyl('steel', h * 0.8, 0, 0, hub * 0.86, h * 0.24, 'x', undefined, seg(24, 10)); p.cyl('steel', -h * 0.8, 0, 0, hub * 0.6, h * 0.24, 'x', undefined, seg(24, 10)); p.cyl('chrome', 0, 0, 0, 0.011, h * 2.5, 'x', undefined, 8); }
  else if (style === 'cap') { p.add(new THREE.LatheGeometry(rim.slice().reverse(), 36), 'alloy', null, spin); p.ball('alloy', h * 0.42, 0, 0, h * 0.35, rimR * 0.9, rimR * 0.9); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; p.add(softBox(0.02, rimR * 0.22, rimR * 0.13, 0.004), 'black', [h * 0.62, Math.cos(a) * rimR * 0.62, Math.sin(a) * rimR * 0.62], [a, 0, 0]); } }
  else { const C = style === 'pressed' ? 'alloy' : 'white'; p.add(new THREE.LatheGeometry(rim.slice().reverse(), 36), C, null, spin); p.cyl(C, h * 0.2, 0, 0, rimR * 0.88, 0.02, 'x'); p.cyl('steel', h * 0.5, 0, 0, rimR * 0.3, h * 0.6, 'x', rimR * 0.24); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; p.cyl('dark', h * 0.2 + 0.012, Math.cos(a) * rimR * 0.62, Math.sin(a) * rimR * 0.62, rimR * 0.11, 0.006, 'x', undefined, 12); p.cyl('steel', h * 0.52, Math.cos(a + 0.5) * rimR * 0.22, Math.sin(a + 0.5) * rimR * 0.22, 0.012, h * 0.7, 'x', undefined, 6); } }
  return p.merge();
}

/** The triangles of a shell that touch painted glass. */
export function glassOnly(g, atlas) { const c = document.createElement('canvas'), k = 4 * LEAN.paint; c.width = Math.ceil(atlas.w / k); c.height = Math.ceil(atlas.h / k); const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = false; x.drawImage(atlas.c, 0, 0, c.width, c.height); const D = x.getImageData(0, 0, c.width, c.height).data, U = g.attributes.uv, P = g.attributes.position, N = g.attributes.normal, keep = [], hit = (u, v) => { const a = D[(Math.min(c.height - 1, Math.floor((1 - v) * c.height)) * c.width + Math.min(c.width - 1, Math.floor(u * c.width))) * 4 + 3]; return a > 40 && a < 200; };
  for (let i = 0; i < U.count; i += 3) { let ok = false; for (const [a, b, q] of [[1, 0, 0], [0, 1, 0], [0, 0, 1], [0.33, 0.33, 0.34], [0.5, 0.5, 0], [0, 0.5, 0.5], [0.5, 0, 0.5]]) if (hit(U.getX(i) * a + U.getX(i + 1) * b + U.getX(i + 2) * q, U.getY(i) * a + U.getY(i + 1) * b + U.getY(i + 2) * q)) { ok = true; break; } if (ok) keep.push(i, i + 1, i + 2); }
  const o = new THREE.BufferGeometry(); for (const [n, A, s] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2]]) { const a = new Float32Array(keep.length * s); keep.forEach((j, i) => { for (let q = 0; q < s; q++) a[i * s + q] = A.array[j * s + q]; }); o.setAttribute(n, new THREE.BufferAttribute(a, s)); } return o; }

// ---- Materials
const patchBody = (sh) => { melt(sh); sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `vec4 mp=texture2D(map,vMapUv); if(mp.a<.75) discard; float pt=smoothstep(0.,.4,texture2D(roughnessMap,vRoughnessMapUv).r); vec3 tint=diffuse;
#ifdef USE_COLOR
 tint*=vColor.rgb;
#endif
 diffuseColor.rgb=mix(mp.rgb,mp.rgb*tint,pt); if(!gl_FrontFacing) diffuseColor.rgb=mix(vec3(.07,.07,.075),mp.rgb*.25,.3);`).replace('#include <color_fragment>', ''); };
const patchGlass = (sh) => { melt(sh); sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `vec4 mp=texture2D(map,vMapUv); if(mp.a>=.75||mp.a<.22) discard; diffuseColor=vec4(mp.rgb,opacity);`); };
export function materials(atlas, color = '#fff', env = null, lit = null) {
  const [map, mask] = atlas.textures();
  const body = new THREE.MeshPhysicalMaterial({ map, roughnessMap: mask, metalnessMap: mask, clearcoatMap: mask, color, roughness: 1, metalness: 1, clearcoat: 1, clearcoatRoughness: 0.06, side: THREE.DoubleSide, envMap: env, envMapIntensity: 1 }); body.userData = lit ? { key: 'vbodylit', lit, patch: (sh) => { patchBody(sh); lampShader(sh, lit); } } : { key: 'vbody', patch: patchBody };
  const glass = (atlas.glass ||= Object.assign(new THREE.MeshPhysicalMaterial({ map, transparent: true, opacity: 0.62, roughness: 0.03, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02, depthWrite: false, envMap: env, envMapIntensity: 1.25 }), { userData: { key: 'vglass', patch: patchGlass } }));
  return { body, glass };
}
