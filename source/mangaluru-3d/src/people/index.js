// People for any place. Nothing here knows about Mangaluru's roads; it only knows bodies, clothes and postures.
//
//   person(seed, opts) -> record                         plain data, always the same for the same seed (record.js lists the fields)
//   figureFor(record, pose, level) -> THREE.Mesh         facing -z, feet at y = 0, metres. level 'near' | 'mid' | 'far'
//        pose: a name from POSES (stand, wait, phone, call, talk, lean, sit, sitphone, busseat, rail, squat, counter, auto, car, ride, pillion, sidesaddle, walk, run)
//        or an object: {pose: 'auto', hip: [x,y,z], hands: [L,R], feet: [L,R], lean, elbow, knee, head: {turn, pitch}, ...}. Points are in the space of the
//        thing the person sits in, exactly as in the older figure(p, o); left out values come from the named pose, moved along with the hip.
//        mesh.userData.pose(pose) puts the same person into another posture; false means the fingers or phone would need a new figure.
//        Walking by hand: mesh.userData.pose({pose: 'walk', phase: 0..1 of a full stride, speed: metres a second}).
//   steered(record, pose, handsAt, range, level) -> mesh  arms follow a handlebar or wheel: set mesh.morphTargetInfluences[0 left, 1 right]
//   buildCrowd(scene, o) -> {update(dt, camera), setAmount(k), root, people}      see crowd.js
//   setSheet(1024 | 2048)                                size of the one shared drawing; call first, 1024 for phones
import * as THREE from 'three';
import { person } from './record.js';
import { buildBody, weights } from './body.js';
import { outlineOf } from './outline.js';
import { Drape, across, lay } from './sari.js';
import { POSES, solve, gait, habits, skeleton as buildSkeleton } from './pose.js';
import { material, setSheet } from './skin.js';
export { person, setSheet, POSES, material };
export { buildCrowd } from './crowd.js';

const names = { walk: (J, t, r, p) => gait(J, p.phase ?? 0.12 + r[0], p.speed || 1.25, r, p), run: (J, t, r, p) => gait(J, p.phase ?? 0.2, p.speed || 3.4, r, p), ...POSES };
/** Fill in a posture. Given points win; the rest of the named pose moves with the hip. */
export function postureOf(J, rec, pose, t = 0) {
  const p = typeof pose === 'string' ? { pose } : pose || {}, r = habits(rec.seed), base = (names[p.pose || (p.hip ? 'auto' : 'stand')] || POSES.stand)(J, p.t ?? t, r, p), o = { ...base }; if (p.hip) { const d = [0, 1, 2].map((i) => p.hip[i] - base.hip[i]), move = (l) => l?.map((q) => q && q.map((v, i) => v + d[i])); o.hands = move(base.hands); o.feet = move(base.feet); }
  for (const k of ['hip', 'lean', 'hands', 'feet', 'elbow', 'knee', 'pelvis', 'twist', 'yaw', 'roll', 'side', 'hunch', 'footPitch', 'footYaw', 'palm', 'handDir', 'curl', 'phone']) if (p[k] !== undefined) o[k] = p[k]; if (p.elbow && !p.palm && !base.palm) o.palm = undefined; if (p.head) o.head = { ...o.head, ...p.head }; return o;
}
/** Loose shirts end at the lap when sitting. */
export const SEATED = new Set(['auto', 'car', 'ride', 'pillion', 'sidesaddle', 'busseat', 'sit', 'sitphone', 'squat']);
/** Nobody sits or leans on their own backpack. */
export const NOBAG = new Set(['auto', 'car', 'busseat', 'lean', 'sit', 'sitphone', 'squat', 'counter']);
const plain = (n, s, a) => new THREE.BufferAttribute(a || new Float32Array(n * s), s);
/** Move every point by its bones, on the processor: for figures that hold still. */
export function bend(q, M, P, N) {
  const { n, pos, nor, joints, weights } = q, A = new Float32Array(12); for (let i = 0; i < n; i++) { A.fill(0); for (let k = 0; k < 4; k++) { const w = weights[i * 4 + k]; if (!w) continue; const b = joints[i * 4 + k] * 12; for (let e = 0; e < 12; e++) A[e] += M[b + e] * w; } const j = i * 3, x = pos[j], y = pos[j + 1], z = pos[j + 2], a = nor[j], c = nor[j + 1], d = nor[j + 2]; P[j] = A[0] * x + A[1] * y + A[2] * z + A[3]; P[j + 1] = A[4] * x + A[5] * y + A[6] * z + A[7]; P[j + 2] = A[8] * x + A[9] * y + A[10] * z + A[11]; const u = A[0] * a + A[1] * c + A[2] * d, v = A[4] * a + A[5] * c + A[6] * d, w = A[8] * a + A[9] * c + A[10] * d, l = Math.hypot(u, v, w) || 1; N[j] = u / l; N[j + 1] = v / l; N[j + 2] = w / l; }
}
const same = (a, b) => JSON.stringify([a.curl, a.phone]) === JSON.stringify([b.curl, b.phone]);
function shell(q) { const g = new THREE.BufferGeometry(); g.setAttribute('position', plain(q.n, 3)); g.setAttribute('normal', plain(q.n, 3)); g.setAttribute('uv', plain(q.n, 2, q.uv)); g.setAttribute('ca', new THREE.BufferAttribute(q.ca, 4, true)); g.setAttribute('cb', new THREE.BufferAttribute(q.cb, 4, true)); g.setIndex(new THREE.BufferAttribute(q.index, 1)); return g; }
/** Body in a posture, and the bare parts needed to pose it again. */
function make(rec, pose, level) {
  const J0 = buildSkeleton(rec), o = postureOf(J0, rec, pose), held = level !== 'near' && !!rec.drape && !SEATED.has(pose?.pose || pose) && !['walk', 'run'].includes(pose?.pose || pose) && across(o, J0.s), q0 = buildBody(rec, level, { held, curl: o.curl, phone: o.phone, nobag: pose?.nobag ?? (rec.bag === 'backpack' && NOBAG.has(pose?.pose || pose)), headless: pose?.headless, nocarry: !['walk', 'run', 'stand', 'phone'].includes(pose?.pose || pose), seated: SEATED.has(pose?.pose || pose) }), q = held ? lay(q0, rec, outlineOf(rec), weights(q0.J), o) : q0, g = shell(q), wrap = q.cloth ? new Drape(rec, q.J, outlineOf(rec), weights(q.J), SEATED.has(pose?.pose || pose)) : null; const set = (oo, live) => { const M = solve(q.J, oo).m, A = g.attributes; bend(q, M, A.position.array, A.normal.array); if (wrap) { if (live) wrap.step(M, live); else wrap.settle(M, 40); wrap.into(q.cloth, A.position.array, A.normal.array); } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; }; set(o); g.computeBoundingSphere(); g.computeBoundingBox(); return { g, q, o, set };
}
export function figureFor(rec, pose = 'stand', level = 'near') {
  const k = make(rec, pose, level), m = new THREE.Mesh(k.g, material()); m.name = 'person'; m.castShadow = m.receiveShadow = true; m.userData.person = rec; m.userData.tris = k.q.tris; m.userData.pose = (p, t = 0, live = 0) => { const o = postureOf(k.q.J, rec, p, t); k.set(o, live); return level === 'far' || same(o, k.o); }; return m;
}
/** Driver whose hands stay on the bar: handsAt(angle) gives both hand places. Same rule as driver() in vehicle/cabin.js. */
export function steered(rec, pose, handsAt, range, level = 'near') {
  const at = (a) => ({ ...(typeof pose === 'string' ? { pose } : pose), hands: handsAt(a) }), m = figureFor(rec, at(0), level), grab = () => [m.geometry.attributes.position.array.slice(), m.geometry.attributes.normal.array.slice()], sides = [-range, range].map((a) => { m.userData.pose(at(a)); return grab(); }); m.userData.pose(at(0)); const n = m.geometry.attributes.position.count; m.geometry.morphAttributes.position = sides.map((q) => plain(n, 3, q[0])); m.geometry.morphAttributes.normal = sides.map((q) => plain(n, 3, q[1])); m.updateMorphTargets(); m.userData.pose = undefined; return m;
}
