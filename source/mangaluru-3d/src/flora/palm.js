// Palms grown from the numbers in species.js. Every palm draws its own age, lean, crown and fruit from the place it stands on, never from the shared random row,
// so a better palm moves nothing else in the street. Leaves of all palms of one part are drawn together, three shapes to a species: young, grown, hanging.
import { trunk } from './trunks.js';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { place } from '../reveal.js';
import { PALMS } from './species.js';

/** A row of random numbers that belongs to one plant. */
export function own(a, b = 0, c = 0) { let s = (Math.imul(Math.round(a * 50) | 0, 73856093) ^ Math.imul(Math.round(b * 50) | 0, 19349663) ^ Math.imul(Math.round(c * 50) | 0, 83492791)) >>> 0; const f = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; f.r = (x, y) => x + (y - x) * f(); f.int = (x, y) => Math.floor(f.r(x, y + 0.999)); f.of = (l) => l[Math.floor(f() * l.length)]; return f; }

const hsl = (h, s, l) => `hsl(${h.toFixed(1)} ${s.toFixed(1)}% ${l.toFixed(1)}%)`, STALK = 20, CW = 512, CH = 1024, UNIT = 4.2; // UNIT: length of the drawn leaf, the same as in the light versions
/** One half of a leaf: the stalk at the left edge, leaflets to the right, foot of the leaf at the bottom. */
function halfLeaf(S, seed) {
  const c = document.createElement('canvas'); c.width = CW; c.height = CH; const x = c.getContext('2d'), R = own(seed, 7), n = S.pairs, y0 = CH * (1 - S.stalk);
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), y = y0 * (1 - t) + 118 * t + R.r(-2, 2), open = S.open[0] + (S.open[1] - S.open[0]) * t ** 1.3 + R.r(-0.05, 0.05), long = (0.42 + 0.58 * Math.min(1, t / 0.28)) * (1 - 0.8 * Math.max(0, (t - 0.42) / 0.58) ** 1.35) * R.r(0.9, 1.02) * (CW - STALK) * 0.97;
    const L = long / Math.max(0.55, Math.sin(open)) * (t > 0.8 ? 0.8 : 1), ax = Math.sin(open), ay = -Math.cos(open), sag = L * R.r(0.03, 0.1), w = S.blade * R.r(0.85, 1.12) * (1 - 0.3 * t), g = S.green, h = R.r(...g[0]), s = R.r(...g[1]), l = R.r(...g[2]);
    const P = (q, o) => [STALK * 0.5 + ax * L * q - ay * o, y + ay * L * q + ax * o + sag * q * q], side = (o, a, b) => { for (let k = a; k !== b; k += Math.sign(b - a)) { const q = k / 8, W = w / 2 * Math.min(1, 0.55 + q * 2.2) * (1 - q ** 2.6); x.lineTo(...P(q, o * W)); } };
    const G = x.createLinearGradient(...P(0, 0), ...P(1, 0)); G.addColorStop(0, hsl(h - 8, s, l * 1.15)); G.addColorStop(0.6, hsl(h, s, l)); G.addColorStop(0.9, hsl(h - 6, s * 0.9, l * 1.1)); G.addColorStop(1, R() < 0.3 ? hsl(36, 40, 34) : hsl(h - 8, s, l * 1.15));
    x.fillStyle = G; x.beginPath(); x.moveTo(...P(0, -w * 0.3)); side(-1, 0, 8); x.lineTo(...P(1, 0)); side(1, 8, 0); x.closePath(); x.fill(); x.strokeStyle = hsl(h - 12, s * 0.8, l * 1.6); x.lineWidth = Math.max(1, w * 0.1); x.beginPath(); x.moveTo(...P(0, 0)); x.quadraticCurveTo(...P(0.5, 0), ...P(0.95, 0)); x.stroke();
  }
  const G = x.createLinearGradient(0, CH, 0, 0); G.addColorStop(0, '#a8843f'); G.addColorStop(0.14, '#a39a4a'); G.addColorStop(0.5, '#8d9a48'); G.addColorStop(1, '#7f9044'); x.fillStyle = G; x.beginPath(); x.moveTo(0, CH); x.lineTo(STALK, CH); x.lineTo(STALK * 0.8, 300); x.lineTo(3, 110); x.lineTo(0, 110); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
/** A leaf that bends as a whole and lets its leaflets hang: age 0 young, 1 grown, 2 old. Grows along +y and bends towards +z. */
function leafShape(S, age) {
  const k = UNIT / ((S.L[0] + S.L[1]) / 2), half = S.half * k, bend = S.bend[age], [f0, f1] = S.fold[age], T = [0, 0.09, 0.2, 0.34, 0.5, 0.66, 0.82, 1], line = [], pos = [], uv = [], id = []; let y = 0, z = 0, was = 0;
  for (let i = 0; i <= 40; i++) { const t = i / 40, b = bend * t ** 1.25; if (i) { y += Math.cos(b) * UNIT / 40; z += Math.sin(b) * UNIT / 40; } const n = T.findIndex((q, j) => j >= was && q <= t + 1e-6 && (T[j + 1] === undefined || T[j + 1] > t + 1e-6)); if (n >= was && n >= 0 && line.length === n) { line.push([y, z, b, t]); was = n; } }
  for (const s of [-1, 1]) { const at = pos.length / 3; for (const [ly, lz, b, t] of line) for (const [u, w, h] of [[0.02, 0, 0], [0.5, 0.5 * Math.cos(f0), 0.5 * Math.sin(f0)], [1, 0.5 * Math.cos(f0) + 0.5 * Math.cos(f1), 0.5 * Math.sin(f0) + 0.5 * Math.sin(f1)]]) { pos.push(s * w * half, ly - Math.sin(b) * h * half, lz + Math.cos(b) * h * half); uv.push(u, t); }
    for (let i = 1; i < line.length; i++) for (let j = 0; j < 2; j++) { const a = at + (i - 1) * 3 + j, d = a + 3; if (i === 1) continue; s > 0 ? id.push(a, a + 1, d, a + 1, d + 1, d) : id.push(a, d, a + 1, a + 1, d, d + 1); } }
  { const at = pos.length / 3, r = [0.05, 0.034, 0.024, 0.016, 0.01], n = 5; for (let i = 0; i < n; i++) { const [ly, lz, b, t] = line[i], q = r[i] * (UNIT / 4.2) * Math.min(1, k * (S.trunk.top / 0.115)); for (const a of [0, 2.094, 4.189]) { const w = Math.sin(a) * q * 1.5, h = Math.cos(a) * q; pos.push(w, ly - Math.sin(b) * h, lz + Math.cos(b) * h); uv.push(0.016, t); } } for (let i = 1; i < n; i++) for (let j = 0; j < 3; j++) { const a = at + (i - 1) * 3 + j, c = at + (i - 1) * 3 + (j + 1) % 3; id.push(a, c, a + 3, c, c + 3, a + 3); } } // the stalk, thick at the foot
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals(); return g;
}
/** Skin of a palm stem: one turn wide, one metre high, with the scars where leaves once sat. */
function stemSkin() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 512; const x = c.getContext('2d'), R = own(3, 9); x.fillStyle = '#b3aba0'; x.fillRect(0, 0, 128, 512);
  for (let i = 0; i < 900; i++) { const y = R.r(0, 512), l = R.r(6, 40); x.strokeStyle = `hsl(32 ${R.r(6, 16)}% ${R.r(46, 82)}% / .3)`; x.lineWidth = R.r(1, 2.4); x.beginPath(); x.moveTo(R.r(0, 128), y); x.lineTo(R.r(0, 128), y + l); x.stroke(); }
  for (let k = 0; k < 9; k++) { const y = 512 * (k + 0.5) / 9 + R.r(-8, 8), a = R.r(0, 6), f = (u) => y + Math.sin(u / 128 * 6.283 + a) * 5; for (const [o, col, w] of [[0, 'hsl(28 12% 30% / .6)', 5], [6, 'hsl(36 14% 84% / .6)', 4]]) { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); for (let u = 0; u <= 128; u += 8) x.lineTo(u, f(u) + o); x.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const made = {}; let SKIN = null;
const kindOf = (name) => (made[name] ||= (() => { const S = PALMS[name], m = new THREE.MeshStandardMaterial({ map: halfLeaf(S, name.length * 13 + S.pairs), alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.78, metalness: 0, envMapIntensity: 0.6 }); m.userData = { foliage: true, sway: true, kind: 'palm' }; return { m, g: [0, 1, 2].map((a) => leafShape(S, a)) }; })());

/** Collects the palms of one part. kit: takes the fruit. add() plants one, draw(scene) puts all of them there. */
export function palmBed(kit) {
  const stems = [], leaves = {}, o = new THREE.Object3D(), c = new THREE.Color(), V = (x, y, z) => new THREE.Vector3(x, y, z);
  /** Stem along a curve. R(t) thickness, C(t) colour, rows of about `step` metres. */
  const stem = (pts, R, C, seg, step) => { const K = new THREE.CatmullRomCurve3(pts), len = K.getLength(), n = Math.max(2, Math.round(len / step)), pos = [], nor = [], uv = [], col = [], id = [], q = new THREE.Vector3(), d = new THREE.Vector3(); for (let i = 0; i <= n; i++) { const t = i / n, r = R(t, t * len); K.getPointAt(t, q); K.getTangentAt(t, d); c.set(C(t, t * len)); for (let j = 0; j <= seg; j++) { const a = j / seg * 6.2832, x = Math.cos(a), z = Math.sin(a); pos.push(q.x + x * r, q.y - (d.x * x + d.z * z) * r, q.z + z * r); nor.push(x, 0, z); uv.push(j / seg, t * len); col.push(c.r, c.g, c.b); } } const w = seg + 1; for (let i = 0; i < n; i++) for (let j = 0; j < seg; j++) { const a = i * w + j; id.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); } const g = new THREE.BufferGeometry(); for (const [k, v, s] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['color', col, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, s)); g.setIndex(id); stems.push(g); };
  /** name: a palm of species.js. H: metres to the foot of the crown. o2: lean [e, n], L leaf length, N leaves, plain: no fruit. */
  function add(name, e, y, n, H, { lean = [0, 0], L, N, plain = H < 2.6 } = {}) {
    trunk(e, n, 3, lean); const S = PALMS[name], T = S.trunk, R = own(e, n, H), slim = Math.min(1.12, 0.82 + H * 0.022), tone = R.of(T.tone), len = L ?? R.r(...S.L), sh = S.sheath, count = N ?? R.int(...S.leaves), foot = V(e, y - 0.25, -n), head = V(e + lean[0], y + H, -(n + lean[1])), small = Math.min(1, len / ((S.L[0] + S.L[1]) / 2)), k = Math.min(slim, Math.max(0.35, small * 1.1));
    // it grew sideways first and upright later, and never quite straight
    const m1 = foot.clone().lerp(head, 0.35), m2 = foot.clone().lerp(head, 0.7), wob = H * 0.006; m1.x += lean[0] * 0.14 + R.r(-wob, wob); m1.z -= lean[1] * 0.14 + R.r(-wob, wob); m2.x += lean[0] * 0.1 + R.r(-wob, wob); m2.z -= lean[1] * 0.1 + R.r(-wob, wob);
    if (H > 0.3) { if (T.rings) { const gap = R.r(...T.gap), pts = [foot, m1, m2, head]; stem(pts, (t, s) => k * (T.top + (T.r - T.top) * (1 - t) + (T.foot - T.r) * Math.exp(-s / T.rise)), (t) => (t > 0.72 ? '#8d9c70' : tone), 7, 0.8); const K = new THREE.CatmullRomCurve3(pts); for (let s = 0.4; s < H - 0.2; s += gap * R.r(0.8, 1.2) * (1.15 - 0.45 * s / H)) { const t = s / H, a = K.getPointAt(Math.min(1, t)), r = k * (T.top + (T.r - T.top) * (1 - t)) + 0.0035, u = V(a.x, a.y + 0.028, a.z); stem([a, u], () => r, () => T.rings, 7, 1); } }
      else stem([foot, m1, m2, head], (t, s) => k * (T.top + (T.r - T.top) * (1 - t) ** 0.7 + (T.foot - T.r) * Math.exp(-s / T.rise)), (t) => (t > 0.93 ? '#a8987c' : tone), H > 4 ? 9 : 6, 0.7); }
    let top = head; if (sh && H > 1.5) { top = V(head.x, head.y + sh.L * small, head.z); stem([head.clone().setY(head.y - 0.05), V(head.x, head.y + sh.L * small * 0.5, head.z), top], (t) => sh.r * k * (1.12 - 0.5 * t), () => sh.tone, 8, 0.3); }
    if (S.fibre && !plain) stem([V(top.x, top.y - 0.5, top.z), V(top.x, top.y - 0.1, top.z), V(top.x, top.y + 0.35, top.z)], (t) => 0.13 + 0.09 * Math.sin(t * 2.6), (t) => (t < 0.45 ? S.fibre : '#a08a4a'), 8, 0.3);
    const dead = plain ? 0 : R.int(...S.dead), spin = R.r(0, 6.283), lush = R.r(0.88, 1.12), droop = R.r(-0.08, 0.14);
    for (let i = 0; i < count + dead; i++) {
      const gone = i >= count, u = gone ? 1 : (i + 0.5) / count, age = gone ? 2 : u < 0.27 ? 0 : u < 0.6 ? 1 : 2, a = spin + i * 2.39996 + R.r(-0.12, 0.12), tilt = gone ? R.r(2.35, 2.75) : S.tilt[0] + (S.tilt[1] - S.tilt[0]) * u ** 0.85 + droop * u + R.r(-0.1, 0.1), base = T.top * k * 0.6, s = len / UNIT * (gone ? 0.8 : (0.72 + 0.28 * Math.min(1, u * 4)) * R.r(0.92, 1.06));
      o.position.set(top.x + Math.sin(a) * base, top.y + (1 - u) * 0.3 * small + (gone ? -0.15 : 0), top.z + Math.cos(a) * base); o.rotation.set(tilt, a, R.r(-0.13, 0.13), 'YXZ'); o.scale.set(s * R.r(0.92, 1.08), s, s); o.updateMatrix();
      const v = lush * (gone ? 1 : (1.12 - 0.3 * u) * R.r(0.86, 1.12)), yellow = !gone && u > 0.82 && R() < 0.35 ? 1.35 : 1; ((leaves[name] ||= [[], [], []])[age]).push([o.matrix.clone(), gone ? [2 * v, 1.05 * v, 0.9 * v] : [v * yellow * R.r(0.92, 1.08), v * (yellow > 1 ? 1.08 : 1), v * R.r(0.8, 1.05)]]);
    }
    if (plain) return; const F = S.nuts; kit.frame();
    if (F) for (let b = R.int(...F.bunches), i = 0; i < b; i++) { // the lowest bunch is the ripest
      const a = spin + i * 2.1 + R.r(-0.3, 0.3), out = F.under ? 0.24 : R.r(0.34, 0.5), y0 = F.under ? head.y - 0.04 - i * 0.12 : top.y - 0.02, X = (F.under ? head : top).x + Math.sin(a) * out, Z = (F.under ? head : top).z + Math.cos(a) * out, Y = y0 - (F.under ? 0.22 : R.r(0.18, 0.42)), col = F.tone[Math.min(F.tone.length - 1, Math.floor(i * F.tone.length / b + R.r(0, 1.2)))];
      kit.tube('paint', [V((F.under ? head : top).x, y0, (F.under ? head : top).z), V((X + (F.under ? head : top).x) / 2, y0 + 0.05, (Z + (F.under ? head : top).z) / 2), V(X, Y, Z)], F.under ? 0.012 : 0.028, '#a58a45', 4, F.under ? 0.006 : 0.014);
      for (let j = R.int(...F.each); j > 0; j--) { const w = F.under ? 0.13 : 0.2, r = F.r * R.r(0.82, 1.12), g = new THREE.SphereGeometry(r, F.under ? 4 : 7, F.under ? 3 : 5); g.scale(1, 1.22, 1); g.rotateZ(R.r(-0.6, 0.6)); g.translate(X + R.r(-w, w), Y - R.r(-0.05, F.under ? 0.3 : 0.32), Z + R.r(-w, w)); kit.add('paint', g, col); }
    }
    for (let i = R.int(...S.spathes); i > 0; i--) { const a = R.r(0, 6.28), l = 0.75 * small, g = new THREE.ConeGeometry(0.06, l, 5, 1); g.scale(1, 1, 0.4); g.translate(0, l / 2, 0); g.rotateX(R.r(1.5, 2.5)); g.rotateY(a); g.translate(top.x, top.y - 0.05, top.z); kit.add('paint', g, '#7a5836'); }
  }
  /** Everything planted so far. */
  function draw(scene) {
    if (stems.length) { const m = new THREE.MeshStandardMaterial({ map: (SKIN ||= stemSkin()), vertexColors: true, roughness: 0.92 }); m.userData = { macro: 0.4 }; const g = mergeGeometries(stems); let at = 0; g.userData = { pieces: stems.map((q) => { const v = at; at += q.index.count; return v; }) }; const M = new THREE.Mesh(g, m); M.userData = { solid: 'kit', mat: 'bark' }; scene.add(place(M, 'trees')); stems.length = 0; }
    for (const name in leaves) { const K = kindOf(name); leaves[name].forEach((l, age) => { if (!l.length) return; const m = K.m.clone(); m.userData = { ...K.m.userData }; const I = new THREE.InstancedMesh(K.g[age], m, l.length); l.forEach(([M, q], i) => { I.setMatrixAt(i, M); I.setColorAt(i, c.setRGB(...q)); }); I.computeBoundingSphere(); I.name = `palm-${name}`; scene.add(place(I, 'trees', { alpha: true })); }); delete leaves[name]; }
  }
  return { add, draw };
}
