// A team of the Hagga class: two buffaloes under one yoke, the rope from the yoke, and the runner who holds on to it behind them. INVENTED people and animals.
// The runner carries a short stick up in the air, as in the films. Here it never touches an animal.
// The team looks towards -z like everybody else; the runner is part of it, so that the rope stays taut.
import * as THREE from 'three';
import { Build, lerp, clamp } from '../../people/mesh.js';
import { person, figureFor, postureOf } from '../../people/index.js';
import { skeleton, solve, app } from '../../people/pose.js';
import { CELL } from '../../people/atlas.js';
import { buffalo } from './buffalo.js';

const APART = 0.98, NECK = [1.405, -0.86], BACK = 2.9 /* the runner behind the middle of the pair */, TAU = Math.PI * 2;
const lin = (v) => { v /= 255; return v < 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
/** Points of the small mesh builder as a shape for hideMaterial(): how rough it is stands in the alpha. */
function shape(b, rough) { const q = b.done(), g = new THREE.BufferGeometry(), c = new Float32Array(q.n * 4); for (let i = 0; i < q.n; i++) { for (let k = 0; k < 3; k++) c[i * 4 + k] = lin(q.ca[i * 4 + k]); c[i * 4 + 3] = rough; } g.setAttribute('position', new THREE.BufferAttribute(q.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(q.nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 4)); g.setIndex(new THREE.BufferAttribute(q.index, 1)); return g; }

/** The people of this project always wear a shirt. A runner does not: whatever has the colour of his skin is drawn as skin, not as cloth. */
function bare(m, skin) { const A = m.geometry.attributes.ca.array, U = m.geometry.attributes.uv, c = CELL.skin, s = skin.map(Math.round); for (let i = 0; i < A.length; i += 4) if (A[i + 3] !== 50 && [0, 1, 2].every((k) => Math.abs(A[i + k] / s[k] - A[i] / s[0]) < 0.06)) { A[i + 3] = 50; U.setXY(i / 4, c[0] + c[2] * 0.5, c[1] + c[3] * 0.5); } }
/** Beam over both necks, two pegs beside each neck, cord round them and the painted board in the middle where the rope is tied. */
function yoke(o) {
  const b = new Build().on([0, 0, 1, 1]), W = '#8a5d34', bar = (pts, r, c) => { b.ink(c); b.tube(pts.map((p) => ({ p, a: r })), 8, { front: [0, 1, 0.1] }); };
  bar([[-0.98, 0.045, 0], [-0.75, 0.06, 0], [-0.49, 0.085, 0], [-0.2, 0.05, 0], [0, 0.04, 0], [0.2, 0.05, 0], [0.49, 0.085, 0], [0.75, 0.06, 0], [0.98, 0.045, 0]], 0.042, W);
  for (const x of [-0.93, -0.27, 0.27, 0.93]) { bar([[x - 0.022, 0.05, 0], [x + 0.022, 0.05, 0]], 0.05, o.paint); }
  for (const g of [-1, 1]) for (const k of [-1, 1]) { const x = g * APART / 2 + k * 0.19; bar([[x, 0.2, -0.01], [x, -0.16, 0.02], [x + k * 0.01, -0.36, 0.03]], 0.017, '#6b4424'); bar([[x + k * 0.01, -0.3, 0.03], [g * APART / 2 + k * 0.1, -0.44, 0.035], [g * APART / 2, -0.47, 0.035]], 0.012, '#d9c8a0'); }
  bar([[0, 0.05, -0.1], [0, 0.07, 0.05], [0, 0.03, 0.34]], 0.036, W); bar([[0, 0.062, -0.14], [0, 0.064, -0.09]], 0.05, o.paint); b.ink(o.flowers); for (const x of [-1, -0.05, 1]) b.ball([x, x > -0.5 && x < 0.5 ? 0.12 : 0.045, -0.02], 0.06, 9, 7);
  return shape(b, 0.7);
}

export function team(o, hide, { level = 'mid' } = {}) {
  const root = new THREE.Group(); root.name = 'play-kambala-team'; const own = [];
  const mesh = (g, m) => { const q = new THREE.Mesh(g, m); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; own.push(g); root.add(q); return q; };
  const pair = [-1, 1].map((g, i) => { const b = buffalo({ flowers: o.flowers, band: o.band, seed: o.seed + i * 3, tint: i ? 0.6 : 0, sweep: i ? 1.12 : 0.96, off: i ? 0.055 : 0 }, hide); b.root.position.x = g * APART / 2; root.add(b.root); return b; });
  const beam = mesh(yoke(o), hide);
  // coir rope of length 1 along +z; stretched and turned to its two ends in every picture. A twist shows in its colour
  const rope = mesh((() => { const b = new Build().on([0, 0, 1, 1]); b.ink('#c9ac74'); b.tube(Array.from({ length: 29 }, (_, k) => ({ p: [0, 0, k / 28], a: 1 })), 6, { front: [0, 1, 0], shade: (u, v) => 0.72 + 0.28 * Math.cos(TAU * (u + v * 14)) }); return shape(b, 0.95); })(), hide);
  const knots = [0, 1].map(() => mesh((() => { const b = new Build().on([0, 0, 1, 1]); b.ink(o.flowers); b.ball([0, 0, 0], 0.055, 9, 7); b.tube([{ p: [0, 0, 0], a: 0.02 }, { p: [0, -0.09, 0.02], a: 0.036 }, { p: [0, -0.17, 0.03], a: 0.028 }], 7, {}); return shape(b, 0.95); })(), hide));

  // ---- the runner
  const base = person(o.runner, { sex: 'm', group: 'man', age: 26, build: -0.25, role: null }), rec = person(o.runner, { sex: 'm', group: 'man', age: 26, build: -0.25, H: 1.72, top: { kind: 'tee', color: base.skin, color2: base.skin, pat: 'plain', sleeve: 'none', tuck: true }, over: null, tie: null, badge: false, pouch: null, watch: null, glasses: null, carry: null, bag: null, bottom: { kind: 'shorts', color: o.shorts, color2: o.shorts }, shoe: { kind: 'flat', color: base.skin, sole: base.skin }, tail: null, style: 'short', cap: null, helmet: null, scarf: null });
  const J = skeleton(rec), man = figureFor(rec, { pose: 'run', phase: 0, speed: 5, hands: [[-0.3, 1.5, 0], [0.1, 1.1, -0.45]] }, level); bare(man, base.skin); man.frustumCulled = false; man.name = 'play-kambala-runner'; root.add(man); own.push(man.geometry);
  const band = mesh((() => { const b = new Build().on([0, 0, 1, 1]); b.ink(o.turban); const n = 20, at = (a, y, k) => [Math.sin(a) * (0.082 + k), y + 0.012 * Math.cos(a), -Math.cos(a) * (0.106 + k)]; b.grid(n, 5, (i, j) => { const a = i / n * TAU, v = j / 5, k = 0.022 * Math.sin(Math.PI * v) ** 0.6; return [at(a, lerp(0.028, 0.088, v), k), 0, 0, null, 0.86 + 0.14 * Math.sin(a * 9 + v * 7)]; }, { close: true }); b.ball([0.0, 0.06, 0.125], 0.028, 7, 5); for (const g of [-1, 1]) b.tube([{ p: [g * 0.01, 0.055, 0.125], a: 0.02, b: 0.008 }, { p: [g * 0.035, 0.0, 0.16], a: 0.026, b: 0.005 }, { p: [g * 0.05, -0.08, 0.165], a: 0.03, b: 0.003 }], 5, { front: [1, 0, 0] }); return shape(b, 0.9); })(), hide);
  const stick = mesh((() => { const b = new Build().on([0, 0, 1, 1]); b.ink('#b98d54'); b.tube([{ p: [0, -0.12, 0], a: 0.012 }, { p: [0, 0.3, 0.01], a: 0.01 }, { p: [0, 0.72, 0.05], a: 0.006 }], 6, { front: [1, 0, 0] }); return shape(b, 0.7); })(), hide);

  const P = { pose: 'run', phase: 0, speed: 0, hands: [[0, 0, 0], [0, 0, 0]], lean: 0, elbow: [[-0.7, -0.3, 0.6], [0.5, -0.7, 0.4]], curl: ['grip', 'grip'], head: { turn: 0, pitch: 0 } }, m4 = new THREE.Matrix4(), out = new Float32Array(32 * 12), tie = new THREE.Vector3(), grip = new THREE.Vector3(), d = new THREE.Vector3();
  const api = { root, pair, man, rec, o,
    /** stride: whole strides so far; go 0..1 how much of a gallop; t: seconds; fret: restless at the start; cheer 0..1: the runner after a win; low: metres the runner's feet lie below those of the animals */
    pose(stride, go, t, { fret = 0, cheer = 0, low = 0 } = {}) {
      for (const b of pair) b.pose(stride, go, t, fret); const lift = (pair[0].lift + pair[1].lift) / 2;
      beam.position.set(0, NECK[0] - 0.02 + lift + go * 0.02 * Math.sin(stride * TAU + 1), NECK[1]); beam.rotation.set(0.05 * go * Math.sin(stride * TAU), 0, (pair[1].lift - pair[0].lift) * 0.8);
      // running: long leaps behind the pair, leaning back into the rope a little; standing: rope in hand
      const u = stride * 1.18 + 0.2, tug = 0.05 * Math.sin(u * TAU * 2), arm = go * (0.08 * Math.sin(u * TAU)), R = P.hands[1], L = P.hands[0]; const z = BACK - 0.35 * (1 - go);
      R[0] = lerp(0.06, 0.03, go); R[1] = lerp(1.0, 1.16, go) + go * tug * 0.4; R[2] = lerp(-0.36, -0.6, go) + tug * go;
      const raise = Math.max(go * 0.75, cheer); L[0] = lerp(-0.26, -0.4, raise) - 0.06 * cheer * Math.sin(t * 5); L[1] = lerp(0.8, 1.42 + 0.42 * cheer, raise) + arm + 0.06 * cheer * Math.sin(t * 10); L[2] = lerp(-0.04, 0.06, go) - 0.1 * cheer;
      if (go > 0.12) { P.pose = 'run'; P.phase = u; P.speed = lerp(2, 6.2, go); P.lean = lerp(0.12, 0.16, go) + 0.05 * Math.sin(u * TAU * 2 + 1); P.head.turn = 0; P.head.pitch = 0.02; } else { P.pose = 'stand'; P.lean = 0.04; P.head.turn = 0.25 * Math.sin(t * 0.7 + o.seed) * (1 - cheer); P.head.pitch = 0.05 + 0.2 * cheer; }
      man.position.set(0, -low, z); man.userData.pose(P, t); const S = solve(J, postureOf(J, rec, P, t), out);
      const h = S.headR, c = app(h, [J.eye[0] - J.head[0], J.eye[1] - J.head[1], J.eye[2] - J.head[2] + 0.082]); m4.set(h[0], h[1], h[2], 0, h[3], h[4], h[5], 0, h[6], h[7], h[8], 0, 0, 0, 0, 1); band.quaternion.setFromRotationMatrix(m4); band.position.set(S.head[0] + c[0], S.head[1] + c[1] - low, S.head[2] + c[2] + z);
      const hl = S.hands[0], hr = S.hands[1]; stick.position.set(hl.p[0] + hl.d[0] * 0.07, hl.p[1] + hl.d[1] * 0.07 - low, hl.p[2] + hl.d[2] * 0.07 + z); stick.rotation.set(lerp(1.9, 0.5, raise), 0, lerp(0, 0.35, raise));
      tie.set(0, beam.position.y + 0.03, NECK[1] + 0.34); grip.set(hr.p[0] + hr.d[0] * 0.07, hr.p[1] + hr.d[1] * 0.07 - low, hr.p[2] + hr.d[2] * 0.07 + z); d.copy(grip).sub(tie); const n = d.length(); rope.position.copy(tie); rope.scale.set(0.019, 0.019, n * 1.02); rope.rotation.set(-Math.asin(clamp(d.y / n, -1, 1)), Math.atan2(d.x, d.z), 0);
      knots[0].position.copy(grip); knots[1].position.copy(tie).addScaledVector(d, 0.05); for (const k of knots) k.rotation.set(-go * 0.9 - 0.2 * go * Math.sin(stride * TAU + 2), 0, 0.2 * Math.sin(t * 3));
      return api;
    },
    dispose() { for (const b of pair) b.dispose(); for (const g of own) g.dispose(); } };
  return api.pose(0, 0, 0);
}
/** Metres that one stride covers at a speed. */
export const strideOf = (v) => 1.5 + 0.3 * v;
