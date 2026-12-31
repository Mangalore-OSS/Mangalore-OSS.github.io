// A racing buffalo and the pair under one yoke, drawn after films of kambalas of 2010 to 2025 (docs/KAMBALA.md). Sizes by eye.
// One skin with 23 bones for each animal. It looks towards -z, feet at y = 0, metres. The gallop is worked out from the stride (0..1), so nothing is stored.
import * as THREE from 'three';
import { Build, lerp, ss, bell, stream } from '../../people/mesh.js';
import { curve } from '../../vehicle/hull.js';

// ---- bones: name, parent, where it turns in the resting stance
const legBones = (n, x, z) => (n < 2 ? [[x, 0.94, z], [x, 0.72, z + 0.06], [x, 0.42, z - 0.01], [x, 0.13, z + 0.01]] : [[x, 1.0, z], [x, 0.74, z - 0.17], [x, 0.47, z + 0.17], [x, 0.14, z + 0.08]]);
const FORE = -0.52, HIND = 0.6, LEGS = [[-0.17, FORE], [0.17, FORE], [-0.18, HIND], [0.18, HIND]];
const BONES = [['hips', -1, [0, 0.98, 0.42]], ['chest', 0, [0, 1.0, 0.02]], ['neck', 1, [0, 1.1, -0.62]], ['head', 2, [0, 1.2, -1.2]],
  ...LEGS.flatMap(([x, z], n) => legBones(n, x, z).map((p, i) => ['leg' + n + i, i ? 4 + n * 4 + i - 1 : n < 2 ? 1 : 0, p])),
  ['tail0', 0, [0, 1.2, 0.93]], ['tail1', 20, [0, 1.0, 1.02]], ['tail2', 21, [0, 0.76, 1.05]]];
const leg = (n, i) => 4 + n * 4 + i, TAIL = 20;

// ---- the trunk from the rump to the poll: z, top, bottom, half width, where it is widest
const TRUNK = [[1.0, 1.16, 1.0, 0.03, 1.09], [0.96, 1.23, 0.92, 0.1, 1.1], [0.82, 1.3, 0.85, 0.18, 1.1], [0.6, 1.365, 0.79, 0.255, 1.1], [0.38, 1.355, 0.72, 0.285, 1.04], [0.1, 1.33, 0.6, 0.335, 0.94], [-0.18, 1.345, 0.585, 0.335, 0.94], [-0.42, 1.4, 0.62, 0.29, 0.98], [-0.62, 1.4, 0.7, 0.235, 1.04], [-0.8, 1.375, 0.83, 0.165, 1.1], [-0.98, 1.355, 0.93, 0.128, 1.14], [-1.14, 1.35, 1.0, 0.112, 1.17], [-1.24, 1.33, 1.06, 0.095, 1.19]];
const C = [1, 2, 3, 4].map((k) => curve([...TRUNK].reverse().map((r) => [r[0], r[k]])));
const HIDE = [40, 37, 36], SHINE = 0.36;

/** All parts of one animal in the resting stance. tint: a little browner or blacker; far: fewer points. */
function shapeOf(o) {
  const b = new Build(), R = []; const rough = (v) => { for (let i = R.length; i < b.n; i++) R.push(v); }; b.on([0, 0, 1, 1]); const hide = HIDE.map((v, i) => v + (o.tint || 0) * [9, 6, 3][i]);
  const trunkW = (z) => { if (z > 0.1) { const t = ss(0.45, 0.02, z); return [[0, 1 - t], [1, t]]; } if (z > -0.5) return [[1, 1]]; const n = ss(-0.5, -0.82, z), h = ss(-1.08, -1.26, z) * 0.7; return [[1, 1 - n], [2, n * (1 - h)], [3, n * h]]; };
  b.ink(hide); const NU = 26, NV = 44;
  b.grid(NU, NV, (i, j) => {
    const z = lerp(1.0, -1.24, j / NV), a = (i / NU) * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), top = C[0](z), bot = C[1](z), w = C[2](z), mid = C[3](z), up = c > 0;
    let x = Math.sign(s) * Math.abs(s) ** (up ? 0.92 : 0.8) * w, y = up ? mid + (top - mid) * c ** 0.94 : mid - (mid - bot) * (-c) ** 1.12;
    const ax = Math.abs(x), g = Math.sign(x);
    let out = 0.036 * bell(z - 0.5, 0.075) * bell(y - 1.285, 0.075) * ss(0.05, 0.15, ax); // the hip bone stands out
    out += 0.03 * bell(z + 0.44, 0.13) * bell(y - 1.08, 0.2) + 0.022 * bell(z - 0.66, 0.16) * bell(y - 0.98, 0.17); // shoulder blade, thigh
    out -= 0.035 * bell(z - 0.36, 0.09) * bell(y - 1.16, 0.12); // the hollow of the flank
    out += 0.005 * Math.sin(z * 58) * ss(0.3, 0.1, z) * ss(-0.32, -0.2, z) * bell(y - 0.98, 0.2); // ribs
    x += g * out * 1.5; y -= 0.016 * (1 - ss(0, 0.05, ax)) * bell(z - 0.2, 0.3) * (up ? -1 : 0);
    const sh = 0.72 + 0.28 * ss(0.62, 1.15, y); return [[x, y, z], i / NU, j / NV, trunkW(z), sh];
  }, { close: true }); rough(SHINE);

  // ---- legs: a lean upper part that runs into the trunk, a knob of a knee, a thin cannon, a split hoof
  LEGS.forEach(([x0, z0], n) => {
    const g = Math.sign(x0), P = legBones(n, x0, z0), fore = n < 2, w = (y) => { const Y = P.map((p) => p[1]); if (y > Y[1]) { const t = ss(Y[1] - 0.05, Y[1] + 0.09, y), up = ss(Y[0] - 0.12, Y[0] + 0.14, y); return [[leg(n, 1), 1 - t], [leg(n, 0), t * (1 - 0.92 * up)], [fore ? 1 : 0, t * 0.92 * up]]; } if (y > Y[2]) { const t = ss(Y[2] - 0.045, Y[2] + 0.05, y); return [[leg(n, 2), 1 - t], [leg(n, 1), t]]; } const t = ss(Y[3] - 0.03, Y[3] + 0.03, y); return [[leg(n, 3), 1 - t], [leg(n, 2), t]]; };
    const st = (fore ? [[1.02, -0.02, 0.09, 0.15], [0.9, 0.0, 0.092, 0.14], [0.78, 0.035, 0.078, 0.112], [0.68, 0.035, 0.062, 0.08], [0.55, 0.012, 0.05, 0.058], [0.46, -0.008, 0.05, 0.054], [0.41, -0.012, 0.05, 0.054], [0.35, 0, 0.038, 0.044], [0.24, 0.008, 0.034, 0.038], [0.16, 0.01, 0.043, 0.048], [0.1, -0.012, 0.041, 0.046], [0.075, -0.02, 0.048, 0.056]]
      : [[1.26, 0.05, 0.02, 0.1], [1.14, 0.05, 0.085, 0.21], [0.98, 0.03, 0.128, 0.245], [0.85, -0.01, 0.114, 0.205], [0.73, -0.005, 0.082, 0.145], [0.62, 0.045, 0.058, 0.088], [0.54, 0.115, 0.045, 0.064], [0.475, 0.165, 0.046, 0.062], [0.41, 0.165, 0.042, 0.054], [0.3, 0.13, 0.035, 0.042], [0.17, 0.085, 0.044, 0.05], [0.1, 0.055, 0.041, 0.046], [0.075, 0.048, 0.048, 0.056]]).map(([y, z, a, c]) => ({ p: [x0 + g * (0.012 * ss(0.7, 1, y) - 0.05 * ss(1.0, 1.26, y)), y, z0 + z], a, b: c, d: [0, -1, 0], w: w(y), n: 2.2 }));
    b.ink(hide); b.tube(st, 12, { caps: [0, 0], shade: (u, v) => lerp(0.92, 0.7, v) }); rough(SHINE + 0.08);
    const zf = st.at(-1).p[2]; b.ink([30, 27, 24]); for (const k of [-1, 1]) b.tube([[0.082, 0.004, 0.027, 0.05], [0.05, -0.012, 0.031, 0.06], [0, -0.03, 0.035, 0.07]].map(([y, z, a, c]) => ({ p: [x0 + k * 0.029, y, zf + z], a, b: c, d: [0, -1, 0], w: [[leg(n, 3), 1]] })), 8, { caps: [0, 1] }); rough(0.6);
  });

  // ---- head: long, flat forehead, broad wet muzzle. s = along it from the poll to the nose
  const H = [[3, 1]], dir = [0, -0.44, -0.9], E = [0, 1.235, -1.17], on = (s, up) => [0, E[1] + dir[1] * s - dir[2] * up, E[2] + dir[2] * s + dir[1] * up];
  b.ink(hide); b.tube([[-0.07, 0.02, 0.07, 0.085], [0.0, 0.015, 0.118, 0.115], [0.08, 0.0, 0.128, 0.13], [0.17, -0.005, 0.116, 0.128], [0.27, 0.0, 0.092, 0.108], [0.37, 0.004, 0.076, 0.088], [0.45, 0.0, 0.078, 0.082], [0.51, -0.004, 0.083, 0.076], [0.545, -0.008, 0.07, 0.058], [0.56, -0.012, 0.035, 0.03]].map(([s, up, a, c]) => ({ p: on(s, up), a, b: c, w: H, n: 2.5, f: [0, 0.9, -0.44], d: dir })), 16, { caps: [1, 1] }); rough(SHINE);
  for (const g of [-1, 1]) { const at = (s, x, up) => { const p = on(s, up); return [g * x, p[1], p[2]]; };
    b.ink([9, 7, 6]); b.ball(at(0.155, 0.112, 0.05), [0.017, 0.024, 0.026], 8, 6, H); rough(0.08); b.ink([10, 8, 8]); b.ball(at(0.535, 0.036, 0.024), [0.02, 0.018, 0.016], 6, 4, H); rough(0.3);
    b.ink(hide); { const a = at(0.02, 0.11, 0.02), q = [g * 0.2, -0.03, 0.09]; b.tube([[0, 0.02, 0.025], [0.3, 0.05, 0.03], [0.62, 0.058, 0.022], [0.88, 0.036, 0.014], [1, 0.012, 0.008]].map(([t, u, c]) => ({ p: [a[0] + q[0] * t, a[1] + q[1] * t - 0.04 * t * t, a[2] + q[2] * t], a: u, b: c, w: H, f: [0, 0.3, 1] })), 8, {}); rough(0.6); }
    // horns: broad and ribbed, out and back along the neck, the tips turned up and in
    const sw = o.sweep || 1, HN = [[0, 0.075, 0.085, 0], [0.1, 0.15, 0.1, 0.035], [0.22, 0.235, 0.085, 0.11], [0.35, 0.3, 0.06, 0.22], [0.48, 0.335, 0.06, 0.34], [0.6, 0.335, 0.1, 0.45], [0.72, 0.3, 0.17, 0.53], [0.82, 0.25, 0.24, 0.57]], CH = [1, 2, 3].map((k) => curve(HN.map((r) => [r[0], r[k]]))), nh = 22;
    b.ink([92, 86, 78]); b.tube(Array.from({ length: nh + 1 }, (_, k) => { const t = k / nh * 0.82, r = lerp(0.052, 0.008, (k / nh) ** 1.25) * (1 + 0.07 * (k % 2) * (1 - k / nh)); return { p: [g * CH[0](t) * (1 + 0.08 * (sw - 1)), E[1] + CH[1](t) * sw, E[2] + 0.02 + CH[2](t) * 0.92], a: r * 1.18, b: r * 0.78, w: H }; }), 9, { caps: [0, 1], front: [0, 1, 0.2], shade: (u, v) => lerp(0.95, 0.5, v) }); rough(0.55);
  }
  // tail: thin, with a tuft
  b.ink(hide); b.tube([[1.24, 0.9, 0.034], [1.18, 0.985, 0.028], [1.05, 1.02, 0.02], [0.9, 1.035, 0.016], [0.75, 1.045, 0.013], [0.6, 1.05, 0.012]].map(([y, z, r], k) => ({ p: [0, y, z], a: r, w: k < 2 ? [[0, 0.5], [TAIL, 0.5]] : y > 0.95 ? [[TAIL, 0.4], [TAIL + 1, 0.6]] : y > 0.8 ? [[TAIL + 1, 0.6], [TAIL + 2, 0.4]] : [[TAIL + 2, 1]] })), 7, {}); rough(0.5);
  b.ink([14, 12, 11]); b.tube([[0.62, 0.012], [0.55, 0.03], [0.44, 0.034], [0.34, 0.006]].map(([y, r]) => ({ p: [0, y, 1.05], a: r, w: [[TAIL + 2, 1]] })), 7, {}); rough(0.8);

  // ---- what it wears: halter of cord, a string of beads, thread tassels at the horns and on the forehead, green leaves
  const r = stream(o.seed || 1), A = o.flowers, BAND = o.band; const cord = (pts, rad, c, w = H, ro = 0.85) => { b.ink(c); b.tube(pts.map((p) => ({ p, a: rad, w })), 5, { caps: [0, 0] }); rough(ro); };
  const loop = (s, a, c, up = 0, tilt = 0) => Array.from({ length: 17 }, (_, k) => { const t = k / 16 * Math.PI * 2, p = on(s + tilt * Math.cos(t), up + c * Math.cos(t)); return [a * Math.sin(t), p[1], p[2]]; });
  cord(loop(0.36, 0.086, 0.099, 0.004), 0.011, BAND); cord(loop(0.39, 0.085, 0.095, 0.003), 0.007, '#e8dfc6'); cord(loop(0.0, 0.127, 0.13, 0.01, -0.05), 0.011, BAND);
  for (const g of [-1, 1]) cord([0, 0.25, 0.5, 0.75, 1].map((t) => { const p = on(lerp(0.02, 0.37, t), -0.01 - 0.01 * t); return [g * lerp(0.135, 0.09, t), p[1], p[2]]; }), 0.009, BAND);
  const ring = (z, k, rad, c, w, n = 24) => { b.ink(c); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, s = Math.sin(a), q = Math.cos(a), top = C[0](z), bot = C[1](z), mid = C[3](z), y = q > 0 ? mid + (top - mid + k) * q : mid - (mid - bot + k * 1.6) * -q; b.ball([s * (C[2](z) + k), y, z - 0.09 * (q < 0 ? q : 0)], rad, 6, 4, w); } rough(0.5); };
  ring(-0.9, 0.018, 0.017, '#e9e2cf', [[2, 1]]); ring(-0.96, 0.016, 0.014, BAND, [[2, 1]]);
  const tuft = (p, rad, c, w = H) => { b.ink(c); b.ball(p, rad, 12, 9, w, { fn: (q, d) => { const k = 1 + 0.2 * Math.sin(d[0] * 21 + d[2] * 13) * Math.sin(d[1] * 19 + p[0] * 40) + 0.08 * r.range(-1, 1); return [p[0] + d[0] * rad * k, p[1] + d[1] * rad * k, p[2] + d[2] * rad * k]; } }); rough(0.95); };
  for (const g of [-1, 1]) { tuft([g * 0.1, E[1] + 0.13, E[2] - 0.0], 0.062, A); tuft([g * 0.155, E[1] + 0.125, E[2] + 0.055], 0.045, A); const p = on(0.02, 0.09); b.ink('#4d7a34'); for (let k = 0; k < 4; k++) { const t = 0.5 + k * 0.42, q = [p[0] + g * (0.12 + 0.1 * Math.cos(t)), p[1] + 0.05 + 0.12 * Math.sin(t), p[2] + 0.02 * k]; b.tube([{ p: [g * 0.1, p[1] + 0.05, p[2]], a: 0.006, b: 0.003, w: H }, { p: [(q[0] + g * 0.1) / 2, (q[1] + p[1] + 0.05) / 2, (q[2] + p[2]) / 2], a: 0.024, b: 0.003, w: H }, { p: q, a: 0.004, b: 0.002, w: H }], 5, {}); } rough(0.7); }
  { const p = on(0.06, 0.15); tuft(p, 0.052, A); const q = on(0.16, 0.14); b.ink(A); b.tube([{ p, a: 0.02, w: H }, { p: q, a: 0.03, w: H }, { p: on(0.24, 0.125), a: 0.012, w: H }], 7, {}); rough(0.95); }
  const q = b.done(), g = new THREE.BufferGeometry(), col = new Float32Array(q.n * 4), lin = (v) => { v /= 255; return v < 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  for (let i = 0; i < q.n; i++) { for (let k = 0; k < 3; k++) col[i * 4 + k] = lin(q.ca[i * 4 + k]); col[i * 4 + 3] = R[i] ?? 0.6; }
  g.setAttribute('position', new THREE.BufferAttribute(q.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(q.nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 4)); g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(q.joints), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(q.weights, 4)); g.setIndex(new THREE.BufferAttribute(q.index, 1)); return g;
}

/** Oiled and wet: dark, with a tight shine; what stands in the alpha of the colour is how rough a place is. */
export function hideMaterial() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, envMapIntensity: 0.9 });
  m.userData = { key: 'kambala-hide', patch(sh) { sh.fragmentShader = sh.fragmentShader.replace('#include <roughnessmap_fragment>', `float roughnessFactor=vColor.a; { float w=rvN(vRW*vec3(9.,5.,9.))*.6+rvN(vRW*31.)*.4; if(vColor.a<.45){ roughnessFactor*=.8+.7*w; diffuseColor.rgb*=.75+.6*w; } }`); } }; return m;
}

// ---- the gallop: angles in degrees over one stride of a leg, 0 = the hoof touches the ground. [share of the stride, upper, middle, lower, hoof]
const FL = [[0, 34, 0, 0, 4], [0.13, 2, 0, -3, 16], [0.25, -33, 0, -8, -24], [0.38, -22, 22, -62, -52], [0.55, 14, 34, -96, -46], [0.74, 42, 14, -62, -22], [0.9, 43, 2, -10, 0], [1, 34, 0, 0, 4]];
const HL = [[0, 30, -14, 8, 6], [0.13, 2, -6, 4, 18], [0.27, -36, 10, -6, -22], [0.4, -28, -26, 34, -44], [0.58, 8, -52, 58, -38], [0.77, 38, -46, 40, -14], [0.91, 38, -26, 18, 0], [1, 30, -14, 8, 6]];
const track = (T, k) => { const c = curve(T.map((q) => [q[0], q[k]])); return Float32Array.from({ length: 65 }, (_, i) => c(i / 64) * Math.PI / 180); }, CURVES = [FL, HL].map((T) => [1, 2, 3, 4].map((k) => track(T, k)));
const read = (a, u) => { const x = (((u % 1) + 1) % 1) * 64, i = Math.floor(x); return a[i] + (a[i + 1] - a[i]) * (x - i); };
/** When each leg comes down: forelegs nearly together, then the hind legs, as in the slow pictures. */
export const FALLS = [0.0, 0.1, 0.5, 0.59], TAU = Math.PI * 2;

/** One animal. pose(stride, go, t): stride 0..1 (counts on), go 0 standing .. 1 full gallop, t seconds. */
export function buffalo(o, mat) {
  const g = shapeOf(o), bones = BONES.map(() => new THREE.Bone()), root = new THREE.Group(); BONES.forEach(([name, p, at], i) => { const b = bones[i]; b.name = name; const q = p < 0 ? [0, 0, 0] : BONES[p][2]; b.position.set(at[0] - q[0], at[1] - q[1], at[2] - q[2]); if (p >= 0) bones[p].add(b); });
  const m = new THREE.SkinnedMesh(g, mat); m.add(bones[0]); m.updateMatrixWorld(true); m.bind(new THREE.Skeleton(bones)); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.name = 'play-kambala-buffalo'; root.add(m); const base = bones[0].position.clone(), s0 = o.seed || 1, off = o.off || 0;
  const api = { root, mesh: m, bones, lift: 0, pose(u, go, t, fret = 0) {
    u += off; const w = u * TAU, calm = 1 - go, sway = Math.sin(t * 0.7 + s0 * 2), nerv = Math.sin(t * 2.3 + s0) * Math.sin(t * 0.9 + s0 * 3) * fret;
    // the back bends and stretches, the body rises when both forelegs have pushed off
    api.lift = go * 0.055 * Math.sin(w - 1.1); bones[0].position.set(base.x + calm * 0.012 * sway, base.y + api.lift - calm * 0.01, base.z); const pitch = go * 0.075 * Math.sin(w + 0.55), bend = go * 0.15 * Math.sin(w + 2.3);
    bones[0].rotation.set(pitch + bend * 0.5, 0, calm * 0.012 * sway); bones[1].rotation.set(-bend, calm * 0.02 * nerv, 0);
    bones[2].rotation.set(-pitch * 0.9 + bend * 0.45 + go * (0.05 * Math.sin(w + 0.2) - 0.03) + calm * (0.05 * Math.sin(t * 0.9 + s0) + 0.16 * nerv), calm * (0.1 * Math.sin(t * 0.43 + s0 * 1.7) + 0.16 * nerv), 0);
    bones[3].rotation.set(go * (0.2 + 0.05 * Math.sin(w + 1.4)) + calm * (0.06 * Math.sin(t * 1.2 + s0 * 2) + 0.22 * nerv), calm * 0.12 * Math.sin(t * 0.6 + s0), calm * 0.1 * nerv);
    for (let n = 0; n < 4; n++) { const K = CURVES[n < 2 ? 0 : 1], q = u - FALLS[n], up = Math.max(0, Math.sin(t * 1.9 + n * 2.4 + s0)) ** 6 * calm * fret; for (let i = 0; i < 4; i++) { const k = 4 + n * 4 + i; bones[k].rotation.x = read(K[i], q) * go + up * [0.3, 0.1, -0.8, -0.4][i] * (n < 2 ? 1 : 0.5); } }
    const flick = calm * 0.5 * Math.sin(t * 1.3 + s0) * Math.max(0, Math.sin(t * 0.37 + s0)); bones[TAIL].rotation.set(-go * (0.75 + 0.12 * Math.sin(w)), 0, flick); bones[TAIL + 1].rotation.set(-go * (0.5 + 0.2 * Math.sin(w - 1)), 0, flick * 1.4 + go * 0.2 * Math.sin(w * 0.5)); bones[TAIL + 2].rotation.set(go * (0.5 + 0.3 * Math.sin(w - 2)), 0, flick * 1.6 + go * 0.3 * Math.sin(w * 0.5 - 1));
  }, dispose() { g.dispose(); m.skeleton.dispose(); } };
  api.pose(0, 0, 0); return api;
}
