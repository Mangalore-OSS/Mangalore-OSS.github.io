// Everybody who stands at the Kambala: the crowd on the road, the people on the banks, helpers at the start, drummers, a man with a flag, two at the microphone.
// INVENTED, all of them: nobody here is a real person. They are drawn by the crowd of src/people, with a few postures of their own.
// All of them belong to the memory and go with it. The mark now: true and the stage 'now' are for a few who stood on the road of today beforehand; since the memory comes only on request, nobody does (docs/KAMBALA.md).
import * as THREE from 'three';
import { crowdSteps } from '../../people/crowd.js';
import { POSES, mix } from '../../people/pose.js';
import { Build, stream, clamp, lerp, ss } from '../../people/mesh.js';
import { at, edge, face, uv, LANES, LINE, START, WATER } from './field.js';
import { height, heightAt } from './ground.js';
import { throngSteps } from './throng.js';

/** What everybody looks at and how loud they are. The race writes here, the postures read it. cheer 0..1, go: the flag has fallen, beat: how hard the drums play. part 1: the pairs are coming, out of the way. */
export const MOOD = { e: 0, n: 0, cheer: 0, flag: 0, beat: 0.6, hold: 1, part: 0 };
const turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
/** The eyes follow the race: the head turns as far as a neck can, the back helps a little. */
function watch(o, p, r, most = 1.15) { const a = clamp(turnTo(p.h, Math.atan2(MOOD.e - p.e, MOOD.n - p.n)), -1.7, 1.7), k = p.dull ? 0.3 : 1; o.head = { turn: -clamp(a * 0.8, -most, most) * k + 0.2 * (o.head?.turn || 0), pitch: -0.06 + 0.3 * (o.head?.pitch || 0), roll: 0 }; o.twist = (o.twist || 0) - clamp(a * 0.25, -0.35, 0.35) * k; return o; }
const up = (J, t, r, o) => { const s = J.s, w = t * (5.5 + 2.5 * r[2]) + r[1] * 6, b = Math.abs(Math.sin(w * 0.5)), x = o.hip[0], q = { ...o, hip: [x, o.hip[1] - 0.035 * s * b, o.hip[2]], palm: undefined, handDir: undefined };
  if (r[6] < 0.38) { q.hands = [[x - (0.3 + 0.05 * Math.sin(w)) * s, (1.78 + 0.1 * Math.sin(w + 0.4)) * s, -0.12 * s], [x + (0.29 + 0.05 * Math.sin(w + 2)) * s, (1.8 + 0.1 * Math.sin(w + 1.3)) * s, -0.13 * s]]; q.elbow = [0.9, -0.1, 0.1]; q.curl = ['easy', 'easy']; }
  else if (r[6] < 0.68) { q.hands = [o.hands[0], [x + 0.27 * s, (1.62 + 0.2 * Math.sin(w)) * s, (-0.2 - 0.06 * Math.sin(w)) * s]]; q.elbow = [[-0.35, -0.2, 0.9], [0.8, -0.4, 0.1]]; q.curl = ['easy', 'fist']; }
  else if (r[6] < 0.9) { const g = 0.03 + 0.11 * (0.5 + 0.5 * Math.sin(w * 1.8)); q.hands = [[x - g * s, 1.3 * s, -0.36 * s], [x + g * s, 1.32 * s, -0.36 * s]]; q.palm = [[1, 0.1, 0], [-1, 0.1, 0]]; q.handDir = [[0.1, 0.8, -0.6], [-0.1, 0.8, -0.6]]; q.elbow = [0.7, -0.7, 0.2]; q.curl = ['flat', 'flat']; }
  return q; };
const loud = (r) => ss(0.1 + 0.6 * r[7], 0.35 + 0.6 * r[7], MOOD.cheer);
const POSTURES = {
  kambalaWatch(J, t, r, p) { const o = POSES.stand(J, t, r), k = p.calm ? 0 : loud(r); const q = k > 0.01 ? mix(o, up(J, t, r, o), k) : o; q.planted = true; return watch(q, p, r); },
  /** Both hands at the head of a buffalo; once it has gone, one of the crowd. */
  kambalaHold(J, t, r, p) { const s = J.s, o = POSES.stand(J, t, r, 0), h = MOOD.hold, w = Math.sin(t * 2.3 + r[1] * 6) * 0.04; const q = { ...o, lean: 0.24 + 0.05 * Math.sin(t * 1.4 + r[0] * 6), hip: [o.hip[0], o.hip[1] - 0.05 * s, 0.08 * s], hands: [[-0.13 * s, (1.02 + w) * s, -0.5 * s], [0.13 * s, (1.1 + w) * s, -0.52 * s]], palm: undefined, elbow: [0.7, -0.6, 0.3], curl: ['grip', 'grip'] }; const k = loud(r), free = k > 0.01 ? mix(o, up(J, t, r, o), k) : o, z = mix(free, q, h); z.planted = true; return h > 0.5 ? z : watch(z, p, r); },
  kambalaDrum(J, t, r, p) { const s = J.s, o = POSES.stand(J, t, r, 0), w = t * Math.PI * 2 * 2.3 + (p.off || 0), b = 0.3 + 0.7 * MOOD.beat, l = Math.max(0, Math.sin(w)) * b, k = Math.max(0, Math.sin(w + Math.PI)) * b; o.hands = [[-0.27 * s, (0.98 + 0.2 * l) * s, -0.3 * s], [0.2 * s, (1.1 + 0.18 * k) * s, -0.36 * s]]; o.palm = undefined; o.elbow = [0.8, -0.5, 0.3]; o.curl = ['grip', 'grip']; o.lean = 0.03; o.hip = [o.hip[0], o.hip[1] - 0.02 * l * s, o.hip[2]]; o.planted = true; o.head = { turn: -0.2 + 0.1 * Math.sin(t * 0.8), pitch: -0.12 - 0.05 * l }; return o; },
  kambalaHorn(J, t, r) { const s = J.s, o = POSES.stand(J, t, r, 0); o.hands = [[-0.06 * s, 1.5 * s, -0.3 * s], [0.05 * s, 1.36 * s, -0.36 * s]]; o.palm = undefined; o.elbow = [0.8, -0.5, 0.2]; o.curl = ['grip', 'grip']; o.lean = -0.06 - 0.03 * Math.sin(t * 1.3); o.head = { turn: 0, pitch: 0.12 }; o.planted = true; return o; },
  kambalaFlag(J, t, r, p) { const s = J.s, o = POSES.stand(J, t, r, 0), f = MOOD.flag; o.hands = [o.hands[0], [0.24 * s, lerp(0.86, 1.86, f) * s, lerp(-0.4, -0.12, f) * s]]; o.palm = undefined; o.elbow = [[-0.35, -0.2, 0.9], [0.8, -0.3, 0.2]]; o.curl = ['easy', 'grip']; o.planted = true; return watch(o, p, r); },
  kambalaCall(J, t, r, p) { const s = J.s, o = POSES.stand(J, t, r, 0), w = Math.sin(t * 1.9) * (0.3 + MOOD.cheer); o.hands = [[(-0.3 - 0.06 * w) * s, (1.12 + 0.16 * w) * s, -0.34 * s], [0.045 * s, 1.46 * s, -0.17 * s]]; o.palm = undefined; o.elbow = [0.8, -0.6, 0.1]; o.curl = ['easy', 'grip']; o.lean = 0.05 + 0.04 * MOOD.cheer; o.planted = true; return watch(o, p, r); },
};

/** Who runs aside at the finish: from u, v to u, v. */
const PART = [[8.5, 9.6, 7.4, 6.7], [7, 10.9, 5.4, 6.2], [5.2, 9.8, 3.4, 5.3], [6.8, 8.7, 10.6, 6.8], [9.6, 11.9, 9.3, 15], [5.6, 12.2, 6.3, 15.1], [8, 12.7, 11, 14.4], [8.6, 16.4, 8.1, 13.9], [5.4, 17, 4.7, 13.7], [7, 18.4, 6.2, 23.2], [9.2, 19, 8.6, 23.5], [5, 19.4, 3.5, 23.3], [9.9, 17.6, 10.7, 23.4], [6.3, 20.2, 5, 24.4]];
/** Where they stand: [{u, v, pose, now, ...}]. Always the same places, with uneven gaps. */
export function places() {
  const r = stream(20091), L = [], put = (u, v, o = {}) => L.push({ u, v, tu: u + r.range(-9, 9), tv: 14, pose: 'kambalaWatch', ...o });
  // along the line on the road, thinner towards the back. Some of the first two rows stand there today as well, looking at nothing
  for (let u = LINE.u0 - 0.4; u < LINE.u1 + 0.6; u += r.range(0.56, 0.86)) put(u, edge(u) + LINE.v0 - r.range(0.42, 0.66), { now: r() < 0.5 });
  for (let u = LINE.u0 - 0.2; u < LINE.u1 + 0.6; u += r.range(0.72, 1.15)) put(u, edge(u) + LINE.v0 - r.range(1.15, 1.5), { now: r() < 0.32 });
  for (let u = LINE.u0; u < LINE.u1; u += r.range(1, 1.9)) put(u, edge(u) + LINE.v0 - r.range(1.95, 2.5));
  for (let u = LINE.u0; u < LINE.u1; u += r.range(1.9, 3.4)) put(u, edge(u) + LINE.v0 - r.range(2.9, 4.6), { dull: r() < 0.3 });
  // both ends: from the railing right across the road and its walks nobody gets through
  for (const [a, b] of [[LINE.u0 - 0.75, -1], [LINE.u1 + 0.75, 1]]) for (let q = 0; q < 5; q++) for (let v = edge(a + b * q * 0.95) - 0.35 - 0.3 * (q % 2); v > -12.4; v -= r.range(0.66, 1.05) * (1 + q * 0.12)) { if (q > 2 && r() < 0.35) continue; put(a + b * (q * 0.95 + r.range(-0.2, 0.2)), v, { dull: r() < 0.15 }); }
  // the far bank, the start and the finish are full of people: throng.js. Here only those who do something of their own
  for (const [u, v] of [[10.5, 5.2], [12, 4.7], [8.8, 5.6], [2.4, 14.3], [2.2, 6]]) put(u, v, { men: true, tu: u + 6 });
  // they stand where the pairs come out of the water, and run aside in time
  for (const [u, v, a, b] of PART) put(u, v, { men: true, tu: u + 20, go: [a, b, r()], tv: v < 14 ? 10.8 : 17.9 });
  // men in the water round the start, more than are needed
  for (const [u, v] of [[109.9, 14.1], [111, 14.8], [106.2, 14.4], [104.3, 14.3], [110.6, 6.7], [108.6, 6.4], [105.4, 6.9], [110.4, 22.4], [108, 22.2], [104.8, 22.0], [111.2, 11.1], [111.3, 17.6]]) put(u, v, { men: true, tu: START, tv: v < 14.3 ? 10.8 : 17.9, wade: true });
  for (const u of [30.5, 32, 50.4, 82.6, 83.9]) put(u, r.range(1.1, 1.5), { pose: 'squat', dull: true });
  // at the start: men at the heads and a hand on the back of each pair
  for (const l of LANES) for (const g of [-1, 1]) { put(START - 1.45, l.v + g * 1.22, { pose: 'kambalaHold', men: true, tu: START - 1.4, tv: l.v, wade: true }); put(START - 0.5, l.v + g * 1.32, { pose: 'kambalaHold', men: true, tu: START - 0.4, tv: l.v, wade: true }); put(START + 1.6, l.v + g * 1.75, { men: true, tu: START, tv: l.v, wade: true }); }
  put(START - 4.6, 3.1, { pose: 'kambalaFlag', men: true, tu: START, tv: 12, id: 'flag', calm: true });
  for (const [k, pose] of ['kambalaDrum', 'kambalaDrum', 'kambalaHorn', 'kambalaDrum'].entries()) put(87.4 + k * 1.15, 1.45 + 0.2 * (k % 2), { pose, men: true, mundu: true, id: pose === 'kambalaHorn' ? 'horn' : 'drum', off: k * 0.5, tu: 86.6 + k * 1.1, tv: -6 });
  put(42.2, 4.75, { pose: 'kambalaCall', men: true, up: WATER + 1.19, id: 'mic', tu: 48, tv: 14 }); put(43.4, 4.6, { up: WATER + 1.19, men: true, mundu: true, tu: 50, tv: 14, calm: true });
  put(86.6, 36.3, { up: WATER + 1.09, men: true, tu: 70, tv: 14, calm: true });
  return L;
}

/** In steps, for the background. roads(e, n): height of the real ground. Gives {root, update, stage('off' | 'now' | 'memory'), wall, dispose}. */
export function* folkSteps({ roads, mat, enter }) {
  Object.assign(POSES, POSTURES); const r = stream(77), P = places();
  const spots = P.map((p) => { const [e, n] = at(p.u, p.v), men = p.men || (p.now ? false : r() < 0.42), old = r(); return { e, n, h: face(p.u, p.v, p.tu, p.tv) + r.range(-0.1, 0.1), pose: p.pose, calm: p.calm, dull: p.dull, off: p.off, up: p.up ?? (p.v < 0.2 ? undefined : heightAt(e, n) + (p.wade ? 0.1 : 0)), shelter: true, opts: { ...(men ? { sex: 'm', group: 'man' } : {}), ...(p.mundu || (men && r() < 0.34) ? { outfit: 'mundu' } : {}), ...(!men && old < 0.12 ? { group: 'older' } : {}), bag: null } }; });
  const hold = new THREE.Group(), C = yield* crowdSteps(hold, { height: roads, spots, night: 1, rainy: 1, sunshade: 0, seed: 431, near: 4, nearAt: 6, midAt: 17, far: 120, enter });
  C.people.forEach((x, i) => { x.led = true; x.now = P[i].now; x.gone = true; }); C.root.name = 'play-kambala-people'; C.root.visible = false;
  // ---- what they hold: drums, a curved horn, a flag, a microphone
  const things = new THREE.Group(), own = []; things.name = 'play-kambala-things'; things.visible = false;
  const lin = (v) => { v /= 255; return v < 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }, shape = (draw) => { const b = new Build().on([0, 0, 1, 1]); draw(b); const q = b.done(), g = new THREE.BufferGeometry(), c = new Float32Array(q.n * 4); for (let i = 0; i < q.n; i++) { for (let k = 0; k < 3; k++) c[i * 4 + k] = lin(q.ca[i * 4 + k]); c[i * 4 + 3] = 0.6; } for (const [n, a, s] of [['position', q.pos, 3], ['normal', q.nor, 3], ['color', c, 4]]) g.setAttribute(n, new THREE.BufferAttribute(a, s)); g.setIndex(new THREE.BufferAttribute(q.index, 1)); own.push(g); return g; };
  const drum = shape((b) => { b.ink('#7a4a28'); b.tube([[-0.29, 0.128], [-0.2, 0.14], [0, 0.15], [0.2, 0.14], [0.29, 0.128]].map(([y, a]) => ({ p: [0, 1.0 + y * 0.93, -0.3 + y * 0.36], a })), 16, { front: [0, 0, 1] }); b.ink('#e4d7b8'); for (const y of [-0.292, 0.292]) b.tube([[y - 0.008, 0.135], [y + 0.008, 0.135]].map(([q, a]) => ({ p: [0, 1.0 + q * 0.93, -0.3 + q * 0.36], a })), 16, { front: [0, 0, 1] }); b.ink('#d9c49a'); for (let k = 0; k < 9; k++) { b.tube([[-0.28, k], [0.28, k + 0.5]].map(([y, q]) => { const w = q / 9 * Math.PI * 2; return { p: [Math.sin(w) * 0.142, 1.0 + y * 0.93 + Math.cos(w) * 0.05, -0.3 + y * 0.36 - Math.cos(w) * 0.142], a: 0.006 }; }), 4, {}); } b.ink('#b5382c'); b.tube([[-0.13, 1.12, -0.24], [-0.16, 1.38, -0.06], [-0.05, 1.46, 0.07], [0.1, 1.3, 0.12], [0.14, 1.05, -0.05]].map((p) => ({ p, a: 0.02, b: 0.005 })), 5, {}); });
  const horn = shape((b) => { b.ink('#b98a3e'); b.tube(Array.from({ length: 19 }, (_, k) => { const t = k / 18, a = -0.5 + t * 2.75; return { p: [0, 1.5 + 0.02 + 0.56 * (Math.sin(a) + Math.sin(0.5)), -0.16 - 0.56 * (Math.cos(0.5) - Math.cos(a))], a: lerp(0.011, 0.055, t ** 1.7) }; }), 10, { front: [1, 0, 0] }); });
  const mic = shape((b) => { b.ink('#26282b'); b.tube([[0.045, 1.4, -0.2], [0.043, 1.53, -0.155]].map((p) => ({ p, a: 0.014 })), 7, {}); b.ink('#8b8f94'); b.ball([0.042, 1.55, -0.147], 0.027, 8, 6); }), flag = shape((b) => { b.ink('#b98d54'); b.tube([{ p: [0, -0.1, 0], a: 0.011 }, { p: [0, 0.95, 0], a: 0.009 }], 6, { front: [0, 0, 1] }); b.ink('#c22c2c'); b.grid(9, 5, (i, j) => { const x = i / 9; return [[0.02 + x * 0.6, 0.5 + j / 5 * 0.42 - 0.07 * x * x, 0.045 * Math.sin(x * 7 + j * 0.4) * x], 0, 0, null, 0.85 + 0.15 * Math.cos(x * 7)]; }, { flip: false }); b.grid(9, 5, (i, j) => { const x = i / 9; return [[0.02 + x * 0.6, 0.5 + j / 5 * 0.42 - 0.07 * x * x, 0.045 * Math.sin(x * 7 + j * 0.4) * x], 0, 0, null, 0.85]; }, { flip: true }); });
  let pole = null; P.forEach((p, i) => { const g = { drum, horn, mic, flag }[p.id]; if (!g) return; const x = spots[i], s = C.people[i].J.s, m = new THREE.Mesh(g, mat); m.castShadow = true; const y = x.up; if (p.id === 'flag') { pole = m; const c = Math.cos(x.h), q = Math.sin(x.h); m.userData.at = (f) => { const a = 0.25 * s, b = lerp(0.42, 0.13, f) * s; m.position.set(x.e + c * a + q * b, y + lerp(0.88, 1.9, f) * s, -(x.n - q * a + c * b)); m.rotation.set(-lerp(1.9, 0.12, f), -x.h, 0, 'YXZ'); }; m.userData.at(0); } else { m.position.set(x.e, y, -x.n); m.rotation.y = -x.h; m.scale.setScalar(s); } things.add(m); });
  // ---- the rows all round, and those who run aside
  const T = yield* throngSteps(height), run = []; T.root.visible = false; P.forEach((p, i) => { if (p.go) { const [e, n] = at(p.go[0], p.go[1]), x = C.people[i], s = spots[i], a = [s.e, s.n, s.h]; run.push({ x, s, p, a, b: [e, n, face(p.go[0], p.go[1], p.go[0] + 5, p.tv)], wait: 0.9 * p.go[2], t: 0, far: Math.hypot(e - a[0], n - a[1]) }); } });
  const stand = (q, e, n, h) => { const { x, s } = q; x.e = s.e = e; x.n = s.n = n; x.h = s.h = h; x.y = s.up = heightAt(e, n); }, home = () => { for (const q of run) { q.t = 0; q.x.still = true; q.x.steps = null; q.x.v = 0; stand(q, ...q.a); } };
  /** Off at a trot, slower towards the end, and round again to see the pairs stand. */
  const aside = (dt) => { for (const q of run) { if (q.t < 0) continue; q.t += dt; const t = q.t - q.wait; if (t < 0) continue; const long = q.far / 2.5 + 0.5, k = clamp(t / long), g = k * k * (3 - 2 * k), e = lerp(q.a[0], q.b[0], g), n = lerp(q.a[1], q.b[1], g), go = Math.atan2(q.b[0] - q.a[0], q.b[1] - q.a[1]); if (k < 1) { q.x.still = false; q.x.v = q.far / long * 6 * k * (1 - k); stand(q, e, n, q.a[2] + turnTo(q.a[2], go) * ss(0, 0.18, k)); } else { const f = clamp((t - long) / 0.7), h = go + turnTo(go, q.b[2]) * f; stand(q, q.b[0], q.b[1], h); q.x.v = 0; if (f >= 1) { q.x.still = true; q.x.steps = null; q.t = -1; } } } };
  yield null; let stage = 'off'; const shut = new Set(), key = (e, n) => Math.floor(e / 0.2) * 100003 + Math.floor(n / 0.2);
  P.forEach((p, i) => { if (p.now) for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) shut.add(key(spots[i].e + a * 0.16, spots[i].n + b * 0.16)); });
  return { root: C.root, things, throng: T, crowd: C, spots, stage(v) { if (v === stage) return; stage = v; C.root.visible = v !== 'off'; things.visible = v === 'memory'; for (const x of C.people) x.gone = v === 'off' || (v === 'now' && !x.now); if (v === 'memory') { home(); T.reset(); } T.root.visible = v === 'memory'; C.rethink?.(); },
    /** What stops feet and wheels here: today only the bodies, in the memory everything but the free line. In centimetres, as Obstacles.extra wants it. */
    wall(e, n) { if (stage === 'off') return 0; if (stage === 'now') return shut.has(key(e, n)) ? 170 : 0; const [u, v] = uv(e, n), w = v - edge(u); if (u < LINE.u0 - 7 || u > LINE.u1 + 7 || v < -14 || w > 0.5) return 0; return u > LINE.u0 && u < LINE.u1 && w > LINE.v0 && w < LINE.v1 ? 0 : 170; },
    update(dt, camera) { if (stage === 'off') return; pole?.userData.at(MOOD.flag); if (stage === 'memory') { if (MOOD.part) aside(dt); T.update(dt, MOOD.cheer); } C.update(dt, camera); },
    dispose() { T.dispose(); for (const g of own) g.dispose(); C.root.traverse((o) => { o.geometry?.dispose(); }); } };
}
