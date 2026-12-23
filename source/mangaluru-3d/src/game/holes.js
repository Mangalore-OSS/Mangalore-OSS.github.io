// Hard mode of the race: the potholes that were really seen or reported (src/data/damage), as holes one can drive into. Nothing is invented here: no record, no hole.
// Repaired ones count too: they were there once, and the race may be harder than the street is today. They exist only while somebody races in hard mode.
// The place, the length and the width come from the record. Where it gives no size: 0.8 by 0.6 m. The depth is always estimated, the outline is by chance but the same on every visit.
import * as THREE from 'three';
import { DAMAGE } from '../data/damage/index.js';
import { around } from '../route/roads.js';

const ROAD = { pothole: 8, 'broken-surface': 4, 'broken-speed-breaker': 7 }, FOOT = { 'broken-footpath': 5, 'open-drain': 12 }, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** Numbers by chance, the same for the same name. */
const dice = (t) => { let a = 2166136261; for (const c of t) a = Math.imul(a ^ c.charCodeAt(0), 16777619); return () => { a = (a + 0x6d2b79f5) | 0; let q = Math.imul(a ^ (a >>> 15), 1 | a); q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q; return ((q ^ (q >>> 14)) >>> 0) / 4294967296; }; };
/** The street a place lies on, or null: a hole beside every street that is built has no ground to lie in. */
function under(e, n) { const q = around(e, n)[0]; return q && q.over < 3 && q.gap < 4 ? q : null; }
/** Every hole: {e, n, h: heading of its length, L, W, deep: cm, foot}. */
export const HOLES = DAMAGE.flatMap((d) => {
  const foot = d.kind in FOOT; if (!foot && !(d.kind in ROAD)) return []; const at = under(d.e, d.n); if (!at) return []; const r = dice(d.id), deep = d.depth_cm || (foot ? FOOT : ROAD)[d.kind];
  const along = d.to && Math.hypot(d.to[0] - d.e, d.to[1] - d.n) > 0.4 ? Math.atan2(d.to[0] - d.e, d.to[1] - d.n) : at.R.at(at.s)[3]; const long = d.to ? Math.hypot(d.to[0] - d.e, d.to[1] - d.n) : d.length_m || 0.8, wide = d.width_m || 0.6;
  const mid = d.to ? [(d.e + d.to[0]) / 2, (d.n + d.to[1]) / 2] : [d.e, d.n]; if (foot || d.kind === 'pothole') return [{ id: d.id, e: mid[0], n: mid[1], h: along, L: long, W: wide, deep, foot }];
  // a broken stretch: several shallow holes in it, one for about every 1.5 square metres
  const N = clamp(Math.round(long * wide / 1.5), 2, 14); return Array.from({ length: N }, (_, i) => { const f = ((i + 0.2 + 0.6 * r()) / N - 0.5) * long, x = (r() - 0.5) * wide * 0.8, k = 0.45 + 0.6 * r(); return { id: d.id, e: mid[0] + Math.sin(along) * f + Math.cos(along) * x, n: mid[1] + Math.cos(along) * f - Math.sin(along) * x, h: along + r() * 3, L: k, W: k * (0.6 + 0.35 * r()), deep: deep * (0.7 + 0.5 * r()), foot }; });
});
/** How many damaged places lie along a course. */
export const onCourse = (C, H = HOLES) => new Set(H.filter((q) => (C.free ? C.marks.some((m) => Math.hypot(m.e - q.e, m.n - q.n) < 110) : C.P.nearest(q.e, q.n).d < 9 && C.P.nearest(q.e, q.n).s < C.finish.s)).map((q) => q.id)).size;

/** Feels for the wheels. feel(me, wheels, hit): hit(k, front, side) once for every wheel that drops in, k from 0 to 1. Only numbers. */
export class Rough {
  constructor(H = HOLES) { this.H = H; this.in = new Set(); }
  static over(q, e, n, more = 0) { const c = Math.cos(q.h), s = Math.sin(q.h), x = e - q.e, y = n - q.n, f = (x * s + y * c) / (q.L / 2 + more), r = (x * c - y * s) / (q.W / 2 + more); return f * f + r * r < 1; }
  feel(me, walks, hit) {
    const v = Math.abs(me.v), near = this.H.filter((q) => (walks || !q.foot) && Math.abs(q.e - me.e) < 9 && Math.abs(q.n - me.n) < 9); if (!near.length) { if (this.in.size) this.in.clear(); return; }
    const c = Math.cos(me.h), s = Math.sin(me.h), w = walks ? 0 : me.W * 0.4, b = walks ? 0 : me.wb / 2, at = walks ? [[0, 0]] : me.type === 'auto' ? [[b, 0], [-b, -w], [-b, w]] : [[b, -w], [b, w], [-b, -w], [-b, w]];
    at.forEach(([f, x], i) => { const e = me.e + s * f + c * x, n = me.n + c * f - s * x, q = near.find((z) => Rough.over(z, e, n, 0.06)); if (!q) { this.in.delete(i); return; } if (this.in.has(i)) return; this.in.add(i); if (v < 0.6) return; hit(clamp(q.deep / 9, 0.3, 1.4) * clamp(v / 9, 0.15, 1), f > 0 ? 1 : f < 0 ? -1 : 0, Math.sign(x)); });
  }
}

/** Two drawings for all holes: what one sees, and which way it slopes. */
function pictures() {
  const S = 256, r = dice('holes'), H = new Float32Array(S * S), A = new Float32Array(S * S), grit = Float32Array.from({ length: S * S }, r), wob = Array.from({ length: 9 }, (_, i) => [i + 2, r() * 6.3, 0.09 / (1 + i * 0.45)]);
  const soft = (x, y) => { const X = x / 9, Y = y / 9, i = Math.floor(X), j = Math.floor(Y), u = X - i, v = Y - j, g = (a, b) => grit[(((b % 28) + 28) % 28) * 97 + (((a % 28) + 28) % 28)]; return (g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - v) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * v; };
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const X = x / S * 2 - 1, Y = y / S * 2 - 1, a = Math.atan2(Y, X); let edge = 0.74; for (const [k, p, m] of wob) edge += m * Math.sin(k * a + p); const d = Math.hypot(X, Y) / edge, z = soft(x, y); H[y * S + x] = d > 1 ? 1 : Math.min(1, 0.1 + 0.9 * d ** 7 + (z - 0.5) * 0.2 + (grit[y * S + x] - 0.5) * 0.09); A[y * S + x] = clamp((1.16 + (z - 0.5) * 0.5 - d) / 0.13, 0, 1); }
  const make = (f, colour) => { const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), I = x.createImageData(S, S); for (let i = 0; i < S * S; i++) I.data.set(f(i % S, i / S | 0, i), i * 4); x.putImageData(I, 0, 0); const t = new THREE.CanvasTexture(c); if (colour) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const h = (x, y) => H[clamp(y, 0, S - 1) * S + clamp(x, 0, S - 1)];
  return [make((x, y, i) => { const d = H[i], g = grit[i], dust = clamp((soft(x + 40, y + 90) - 0.4) * 2.4, 0, 1), k = d >= 1 ? 0.62 + g * 0.24 : 0.2 + 0.42 * d + g * (g > 0.9 ? 0.45 : 0.16); /* in the shade of its own rim, on the side away from the sky */ return [255 * k * (0.93 + 0.13 * dust), 255 * k * (0.89 - 0.05 * dust), 255 * k * (0.83 - 0.2 * dust), 255 * A[i]]; }, true),
    make((x, y) => { const p = (h(x - 1, y) - h(x + 1, y)) * 3.4, q = (h(x, y + 1) - h(x, y - 1)) * 3.4, l = Math.hypot(p, q, 1); return [127.5 + 127.5 * p / l, 127.5 + 127.5 * q / l, 127.5 + 127.5 / l, 255]; })];
}
/** The holes as one drawing. Only those in the road: broken footpaths are part of the street itself. */
export function layHoles(height) {
  const G = new THREE.Group(), L = HOLES.filter((q) => !q.foot); G.name = 'holes'; if (!L.length) return { group: G, boxes: [], lamps: [] }; const [map, normalMap] = pictures();
  const m = new THREE.MeshStandardMaterial({ map, normalMap, normalScale: new THREE.Vector2(1.5, 1.5), roughness: 0.94, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), pos = [], nor = [], uv = [], ix = [];
  for (const q of L) { const r = dice(q.id + q.e.toFixed(2)), c = Math.cos(q.h), s = Math.sin(q.h), k = 1.36, turn = r() < 0.5 ? -1 : 1, b = pos.length / 3, N = 4; // a small net laid on the road, so it follows its camber
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const x = (i / N - 0.5) * q.W * k, f = (j / N - 0.5) * q.L * k, e = q.e + s * f + c * x, n = q.n + c * f - s * x; pos.push(e, height(e, n) + 0.012, -n); nor.push(0, 1, 0); uv.push(turn > 0 ? i / N : 1 - i / N, j / N); if (i && j) { const z = b + j * (N + 1) + i; ix.push(z, z - N - 2, z - N - 1, z, z - 1, z - N - 2); } } }
  const B = new THREE.BufferGeometry(); B.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); B.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); B.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); B.setIndex(ix); const M = new THREE.Mesh(B, m); M.receiveShadow = true; M.renderOrder = 1; G.add(M); return { group: G, boxes: [], lamps: [] };
}
