// People between Hampankatta and the clock tower: on both pavements, before the shops, at the buses and rickshaws, round the tower. Bodies, clothes and walking: src/people, the same crowd as in the other streets.
// Lines s15 and s16: on every picture there are people on both sides, walking and waiting. How many, where exactly and what they do is ESTIMATED; nobody is a picture of a real person.
// The walkers on the footpaths of the ct- roads are these; src/people/join.js leaves those roads out, or there would be two crowds on one pavement.
// Made after the first picture, a little at a time, and only when somebody is near. Phones load none of it.
import * as THREE from 'three';
import { place } from '../reveal.js';
import { crowdSteps } from '../people/crowd.js';
import { LEAN } from '../lean.js';
import { groundHeight } from '../terrain.js';
import DATA from './clocktower.data.js';
import { along as road, walkAt } from './clocktower.standing.js';

const along = (s, off = 0) => road(s, walkAt(s, off));
const SIZE = { bus: [11, 2.6], busRose: [11, 2.6], busNight: [11, 2.6], truck: [7.5, 2.4], ace: [3.8, 1.5], auto: [2.7, 1.3], eauto: [2.7, 1.3], scooter: [1.9, 0.75], bike: [2, 0.8] }, inPoly = (p, e, n) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > n) !== (p[j][1] > n) && e < (p[j][0] - p[i][0]) * (n - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
/** Nobody stands in a vehicle, a house or a pole. */
const taken = (e, n, m = 0.3) => DATA.standing.some(([k, x, y, deg]) => { const [L, W] = SIZE[k] || [4.4, 1.8], h = deg * Math.PI / 180, a = e - x, b = n - y; return Math.abs(a * Math.sin(h) + b * Math.cos(h)) < L / 2 + m && Math.abs(a * Math.cos(h) - b * Math.sin(h)) < W / 2 + m; }) || DATA.buildings.some((b) => b.p && Math.hypot(b.p[0][0] - e, b.p[0][1] - n) < 90 && inPoly(b.p, e, n)) || DATA.lamps.some((l) => Math.hypot(l.e - e, l.n - n) < 0.45) || DATA.trees.some((t) => Math.hypot(t.e - e, t.n - n) < 0.6);
const random = (seed) => { let a = seed; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; };

/** Along the first part of Bunder Road: a metres west of (-597.6, -1185), o metres from its middle, + towards the park (clocktower.bunder.js). */
const bunder = (a, o) => [-597.6 - 0.836 * a + 0.549 * o, -1185 - 0.549 * a - 0.836 * o];
/** Everybody who stands: s along the road, off to the side, what he or she does; a number makes a group of so many who talk. */
function spots() {
  const r = random(9187), out = [], auto = { role: 'auto' }; let gid = 0;
  const put = (e, n, pose, o = {}) => { for (let d = 0; d < 1.6; d += 0.3) for (let k = 0; k < (d ? 8 : 1); k++) { const x = e + Math.sin(k * 0.785 + d) * d, y = n + Math.cos(k * 0.785 + d) * d; if (taken(x, y) || out.some((q) => Math.hypot(q.e - x, q.n - y) < 0.62)) continue; out.push({ e: x, n: y, pose, ...o }); return true; } return false; };
  const knot = (e, n, c, o = {}) => { const group = 'ct' + gid++, a0 = r() * 6; for (let i = 0; i < c; i++) { const a = a0 + i * 6.283 / c + (r() - 0.5) * 0.8, d = c < 3 ? 0.45 : 0.55 + r() * 0.25; put(e + Math.sin(a) * d, n + Math.cos(a) * d, r() < 0.62 ? 'talk' : r() < 0.6 ? 'stand' : 'phone', { group, ...o }); } };
  /** On the road's own measure. look: degrees from straight across, 0 = at the road, 180 = at the shops. */
  const at = (s, off, pose, look = 0, o = {}) => { const [e, n, h] = along(s, off); if (typeof pose === 'number') knot(e, n, pose, o); else put(e, n, pose, { h: (h + (off > 0 ? -90 : 90) + look + (r() - 0.5) * 40) * Math.PI / 180, ...o }); };
  // west side: before the low shops, the gold shop, the stepped shop
  for (const [s, off, pose, look] of [[14, 14.6, 'stand', 180], [19, 14.4, 2], [27, 15, 'phone', 0], [33, 14.7, 'stand', 180], [36, 14.2, 2], [44, 14.6, 'call', 20], [50, 14.6, 'stand', 180], [66, 14.4, 'stand', 0]]) at(s, off, pose, look);
  // where the buses stand: a loose crowd that waits, some at the doors
  for (let i = 0; i < 15; i++) at(88 + i * 1.65 + r(), 13.2 + r() * 1.9, r() < 0.45 ? 'stand' : r() < 0.6 ? 'phone' : 'talk', -50 + r() * 70); at(98.8, 12.7, 'stand', 0); at(99.4, 13.2, 'stand', 0); at(97.6, 12.7, 'talk', 160, { opts: { role: 'conductor' } });
  // shops further down, clothes sellers, the hotel
  for (const [s, off, pose, look] of [[114, 14.7, 2], [118, 14.9, 'stand', 180], [126, 14.6, 'phone', 0], [131, 14.8, 3], [137, 15, 'stand', 180], [144, 14.6, 2], [149, 14.8, 'stand', 180], [154, 14.4, 'call', 30], [160, 14.2, 'stand', 0], [164, 14.8, 2], [168, 14.5, 'stand', 180], [172, 15, 'stand', 180], [177, 14.6, 3], [182, 14.8, 'stand', 180], [188, 14.3, 2], [193, 14.7, 'phone', 0], [199, 14.6, 'stand', 180], [204, 14.4, 2], [209, 14.8, 'stand', 180], [213, 14.2, 'stand', 0]]) at(s, off, pose, look);
  // drivers by their rickshaws
  for (const [s, off, pose] of [[48, 14, 2], [53, 14, 'phone'], [71, 13.9, 'stand'], [124, 12.8, 2], [141, 12.8, 3], [146.5, 12.7, 'squat']]) at(s, off, pose, 0, { opts: auto }); knot(-548.4, -1141, 3, { opts: auto }); knot(-571.8, -1151, 2, { opts: auto }); knot(-495.2, -1151, 3, { opts: auto }); put(-494.6, -1147.4, 'phone', { opts: auto });
  // side of the painted wall: few who stand, most at the gate of the college and at its crossing
  for (const [s, off, pose, look] of [[24, -12.2, 'stand', 0], [58, -12.6, 2], [83, -12.4, 'phone', 0], [112, -13.6, 2], [118, -13.4, 3], [124, -13.8, 'stand', 0], [129, -14, 'phone', 0], [152, -15.8, 2], [170, -16, 'stand', 0], [196, -16.2, 2]]) at(s, off, pose, look, { opts: s > 105 && s < 156 ? { role: 'student' } : undefined });
  // corner shops, both sides of the tower, the way under the road, stalls
  for (const [e, n, c] of [[-511.6, -1112.8, 2], [-521, -1119, 3], [-531.8, -1125.6, 2], [-541.2, -1130, 2], [-551.4, -1134.8, 3], [-565.6, -1140.6, 2], [-578.4, -1156, 2], [-589.6, -1163.8, 3], [-595.6, -1167.4, 2], [-603.4, -1172.6, 2], [-492.6, -1143, 2], [-494.4, -1159.6, 3], [-499.6, -1166.4, 2], [-538.8, -1181.8, 2], [-547.4, -1174, 2], [-560.4, -1174.2, 2], [-571.4, -1182, 3], [-583, -1190.6, 2], /* buyers before the sheets along Bunder Road */ ...[[1.4, 11.9, 2], [5.6, 12, 2], [8, 12, 3], [11.6, 11.9, 2], [16, 12.4, 2], [20.6, 12, 3], [30.4, 12.2, 2], [34, 12.4, 2], [-4.6, -12.6, 2], [-0.4, -12.4, 2], [7.4, -13, 3], [13, -12, 2], [16.4, -11.8, 2], [29.6, -12.4, 2], [33.4, -12.6, 3], [37.4, -11.9, 2]].map(([a, o, c]) => [...bunder(a, o), c]), [-537.6, -1206, 2], [-540.6, -1221, 2]]) knot(e, n, c);
  for (const [e, n, h, pose] of [[-509, -1110.4, 330, 'stand'], [-516.6, -1115.9, 320, 'stand'], [-526.4, -1121.9, 150, 'phone'], [-536, -1127.5, 320, 'stand'], [-546.6, -1132.6, 300, 'stand'], [-560.4, -1137.2, 140, 'call'], [-568, -1152.6, 330, 'stand'], [-584.6, -1160.4, 150, 'stand'], [-599.6, -1170, 320, 'stand'], [-606.4, -1173.8, 60, 'phone'], [-552.6, -1174.6, 330, 'stand'], [-566, -1178, 320, 'stand'], [-577, -1186.6, 330, 'squat'], [-590, -1195.6, 320, 'stand'], [-497.6, -1162.6, 300, 'stand'], [-534.8, -1192, 100, 'stand'], /* those who sell there: most sit on the ground behind their cloth or stand under the sheet (c12, c13, c14, May 2025) */ [-669.3, -1195, 254, 'squat'], [-669, -1196.2, 262, 'squat'], [-669.6, -1193.7, 240, 'squat'], /* resting before the closed jeweller (c14, heading 78) */ ...[[5, 13.7, 326, 'stand'], [7.4, 13.6, 326, 'squat'], [10.2, 13.7, 326, 'stand'], [12.8, 13.6, 326, 'squat'], [2.4, 13.4, 326, 'squat'], [19, 13.6, 326, 'stand'], [21.6, 13.5, 326, 'squat'], [31, 13.6, 326, 'squat'], [33.6, 13.6, 326, 'stand'], [-26, 14, 326, 'squat'], [-21.4, 14, 326, 'squat'], [-17.2, 14, 326, 'squat'], [-12.6, 14, 326, 'stand'], [-8.4, 14, 326, 'squat'], [-3.4, -16.4, 147, 'stand'], [-6, -16.4, 147, 'stand'], [0.6, -16.2, 147, 'stand'], [8, -17.2, 147, 'stand'], [30.6, -15.4, 147, 'stand'], [33, -15.4, 147, 'stand']].map(([a, o, h, p]) => [...bunder(a, o), h, p])]) put(e, n, pose, { h: h * Math.PI / 180 });
  return out;
}
const side = (off, a, b) => { const o = []; for (let s = a; s <= b; s += 6) o.push(along(s, typeof off === 'function' ? off(s) : off).slice(0, 2)); return o; };
/** Ways tested by feet (docs/CLOCKTOWER-REPORT.md). */
const WALKS = [
  { pts: [[-366.6, -935], [-371.8, -933.6], [-385.6, -948.7], [-398, -962.4], [-403.6, -968.8]], count: 7, width: 1.4 }, { pts: side(14.9, 54, 214), count: 34, width: 1.2 },
  { pts: [[-505.4, -1108.7], [-514.9, -1115.5], [-528.4, -1123.8], [-539.1, -1129.3], [-549.2, -1134.2], [-560.9, -1136.5], [-570.8, -1147.4], [-578, -1155.6], [-586.4, -1161.8], [-596, -1168.4]], count: 18, width: 1.8 },
  { pts: side((s) => (s < 20 ? -12 : s < 100 ? -12.3 : -13.9), 16, 118), count: 13, width: 1.4 }, { pts: [[-449.5, -1065], [-450.7, -1067.9], [-451.9, -1070.6], ...side(-15.8, 162, 214), [-486.4, -1131.6], [-490, -1141], [-494.2, -1147], [-494.3, -1152.6], [-494.2, -1158.8], [-497.6, -1161.9], [-500.9, -1167.8], [-504.4, -1179]], count: 15, width: 0.7 },
  { pts: [[-539.2, -1220], [-536, -1200], [-534.4, -1186.2], [-537.6, -1184.8], [-540.8, -1178.5], [-545.3, -1174.4], [-556.4, -1173.6], [-571, -1181.4], [-579.5, -1185.4], [-591.8, -1193.6], [-605, -1202.3], [-613, -1207.5]], count: 20, width: 1.1 }, { pts: [[-589.5, -1165.6], [-597.6, -1171], [-603.2, -1174.6]], count: 5, width: 1.2 }, { pts: [[-613.6, -1181.4], [-622, -1187], [-632, -1193.6], [-641, -1199.8]], count: 7, width: 1.2 },
];
/** A point far too small to be seen is drawn last; after it the next moment is worked out, so nothing moves while this place is not shown. */
export function town(root, name, seed, mid, reach, list, walks, { height = groundHeight, blocked = (e, n) => taken(e, n, 0.1), far = 105, midAt = 22, get } = {}) { // get(): walks that are only known once the traffic runs
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(9), 3)); g.userData.trim = true; const tick = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, depthTest: false })); tick.name = `${name} life`; tick.frustumCulled = false; tick.renderOrder = 998;
  let steps = null, all = null, last = 0, more = null, asked = 0; const eye = new THREE.Vector3(), me = { e: 1e6, n: 1e6 };
  tick.onAfterRender = (renderer, scene, camera) => {
    if (!camera.isPerspectiveCamera || renderer.getRenderTarget()?.isWebGLCubeRenderTarget) return; const now = performance.now(); if (now - last < 6) return; const dt = last ? Math.min(0.08, (now - last) / 1000) : 0, share = Math.min(120, Math.max(4, (now - last) / 5)); last = now; camera.getWorldPosition(eye); if (Math.hypot(eye.x - mid[0], -eye.z - mid[1]) > reach) { if (all) all.root.visible = false; return; }
    if (!all) { if (get && !more) { more = get(); if (!more) { asked ||= now; if (now - asked < 60000) return; more = []; } } steps ||= crowdSteps(root, { seed, height, spots: list, walks: get ? walks.concat(more) : walks, blocked, others: () => [me], night: 0.5, near: 3, nearAt: 6, midAt, far }); for (const t = performance.now(); performance.now() - t < share;) { const q = steps.next(); if (q.done) { all = q.value; steps = null; all.root.name = `people ${name}`; tick.userData.stats = all.stats; break; } } return; }
    const low = eye.y - groundHeight(eye.x, -eye.z) < 2.4; me.e = low ? eye.x : 1e6; me.n = low ? -eye.z : 1e6; all.root.visible = true; all.update(dt, camera);
  };
  root.add(place(tick, 'buildings', { cast: false, receive: false }));
}
/** Two crowds, so that only the one near by costs anything. Called at the end of buildSouth (hampan.far.js). */
export function buildPeople(far) {
  if (LEAN.on) return; const root = far.parent; /* beside the far things, not among them: the joining files expect nothing but meshes there */ const all = spots(), up = ([, n]) => n > -1068;
  town(root, 'clocktower road', 4711, [-415, -1005], 190, all.filter((p) => up([p.e, p.n])), WALKS.flatMap((w) => cut(w, up))); town(root, 'clocktower', 5813, [-535, -1145], 190, all.filter((p) => !up([p.e, p.n])), WALKS.flatMap((w) => cut(w, (p) => !up(p))));
}
/** The part of a walk in one of the two halves, with its share of the walkers. */
function cut(w, ok) { const pts = w.pts.filter(ok); return pts.length < 2 ? [] : [{ ...w, pts, count: Math.max(1, Math.round(w.count * pts.length / w.pts.length)) }]; }
