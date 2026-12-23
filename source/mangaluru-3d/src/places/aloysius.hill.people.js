// St Aloysius campus, part "hill": people at the bus stop, before the mosque, at the stalls and on the footpaths. Bodies, clothes and walking: src/people, the same crowd as in the streets.
// SEEN on the pictures of May 2025 [A8] [A9] [A12] [A13] [C3] [C5] [C7] [G1] [G3] [G5]: how many, where, sitting or standing, what they do. Nobody is a picture of a real person. Those at the bus and most who walk are ESTIMATED.
// Nobody prays here and nobody is inside: only people who stand, sit or walk where the public roads show them.
// They are made after the first picture of this part, a little at a time, so the light version for far away (light/hill.bin) holds none of them.
import * as THREE from 'three';
import { place } from '../reveal.js';
import { crowdSteps } from '../people/crowd.js';
import { LEAN } from '../lean.js';
import { mosque as M, SK, SB } from './aloysius.hill.data.js';
import { inStop, facing, FLOOR } from './aloysius.hill.stop.js';
import { ahead, STOOLS } from './aloysius.hill.yard.js';
import { H } from './aloysius.hill.kit.js';

const deg = Math.PI / 180, girl = (outfit, x = {}) => ({ sex: 'f', outfit, ...x }), man = (outfit, x = {}) => ({ sex: 'm', outfit, ...x }), CH = 'churidar', at = ([e, n], h, pose, opts, x = {}) => ({ e, n, h: h === undefined ? undefined : h * deg, pose, opts, ...x });
/** On a bench of shelter i, x metres from its first column; turn in degrees away from the road. */
const bench = (i, x, pose, opts, turn = 0, o = {}) => { const p = inStop(i, x, -1.62); return { e: p[0], n: p[1], h: facing(i) + turn * deg, up: H(...p) + FLOOR, seat: 0.455, pose, opts, shelter: true, ...o }; };
const inside = (i, x, z, turn, pose, opts, o = {}) => { const p = inStop(i, x, z); return { e: p[0], n: p[1], h: facing(i) + turn * deg, up: H(...p) + FLOOR, pose, opts, shelter: true, ...o }; };
const stool = (i, h, pose, opts) => { const [e, n] = STOOLS[i]; return { e, n, h: h * deg, pose, opts, seat: 0.465, shelter: true }; };
const SPOTS = () => [
  // first shelter: one man alone, a woman at the far end, two students, one who watches for the bus
  bench(0, 1.05, 'sit', man('shirt', { group: 'older' }), 14), bench(0, 4.3, 'sitphone', girl('college', { group: 'teen' }), -8), bench(0, 4.95, 'sit', girl(CH, { group: 'teen' }), 16), bench(0, 8.35, 'sit', girl('kurti', { group: 'older' }), -20), inside(0, 6.4, 0.05, -52, 'stand', man('office')), inside(0, 2.1, -0.55, 25, 'phone', girl('casual', { bag: 'sling' })),
  // second: three students on two benches, one of them turned to the others, a man at the right column
  bench(1, 1.1, 'sitphone', man('college', { group: 'teen' })), bench(1, 4.55, 'sit', girl('college', { group: 'teen' }), 34), bench(1, 5.2, 'sit', girl(CH, { group: 'teen' }), -30), bench(1, 8.1, 'sit', man('casual', { group: 'teen' }), 10), inside(1, 9.75, -0.6, -40, 'stand', man('shirt')), inside(1, 2.7, 0.1, -58, 'call', girl(CH)),
  // where the bus stands: they come from both shelters, one asks the conductor
  at([40.4, -462.1], 150, 'stand', girl(CH, { bag: 'handbag' })), at([39.6, -462.4], 128, 'stand', man('college', { group: 'teen' })), at([41.3, -462.25], 172, 'talk', girl('kurti', { bag: 'sling' })), at([41.6, -462.75], 355, 'talk', { role: 'conductor' }), at([45.3, -461.9], 210, 'stand', man('hoodie', { group: 'teen' })), at([46.2, -461.4], 236, 'phone', girl('office')), at([45.6, -461.1], 215, 'stand', girl(CH, { group: 'older', bag: 'handbag' })), at([49.8, -461.9], 95, 'stand', man('shirt', { group: 'older' })), at([57.6, -463.9], 250, 'stand', girl('college', { group: 'teen' }), { group: 'f1' }), at([58.4, -463.6], undefined, 'talk', girl('casual', { group: 'teen' }), { group: 'f1' }),
  // corner of the banyan and the drum: two young women with phones, a man behind them, one by the red motorbike [A9]
  at([21.7, -463.1], 200, 'phone', girl(CH, { group: 'teen', bag: 'sling' }), { group: 'c1' }), at([22.5, -463.3], 214, 'phone', girl('casual', { group: 'teen' }), { group: 'c1' }), at([20.6, -462.2], 160, 'stand', man('shirt')), at([23.7, -456.7], 190, 'phone', man('casual')), at([28.2, -456.5], undefined, 'talk', { role: 'auto' }, { group: 'c2' }), at([28.9, -455.9], undefined, 'talk', man('shirt'), { group: 'c2' }),
  // before the fence and the door [A7] [A8]
  at(M(20.6, -8.7), 170, 'stand', man('shirt', { bag: 'sling' })), at(M(12.4, -9.1), undefined, 'talk', man('shirt', { group: 'older' }), { group: 'm1' }), at(M(13.3, -9.4), undefined, 'stand', man('mundu', { group: 'older' }), { group: 'm1' }), at(M(16.8, -8.6), 175, 'phone', man('casual')),
  // north side, in the shade of the roof and on the paving before it [G1] [G3]
  at(M(9.2, 21.6), undefined, 'talk', man('shirt'), { group: 'n1' }), at(M(10, 22), undefined, 'stand', man('shirt', { group: 'older' }), { group: 'n1' }), at(M(9.5, 22.6), undefined, 'stand', man('casual'), { group: 'n1' }), at(M(18.2, 21.4), 10, 'phone', man('shirt')), at(M(25.6, 21.9), undefined, 'stand', man('office'), { group: 'n2' }), at(M(26.4, 21.6), undefined, 'talk', man('shirt'), { group: 'n2' }),
  // drivers and others who wait in the shade of the big tree [G5]
  at([33.2, -445.2], 20, 'squat', { role: 'auto' }), at([34.1, -445.5], 345, 'squat', { role: 'auto' }), at([35.6, -445.1], 330, 'stand', { role: 'auto' }, { group: 'y1' }), at([36.3, -444.4], undefined, 'talk', man('shirt'), { group: 'y1' }), at([35.4, -444], undefined, 'talk', { role: 'auto' }, { group: 'y1' }), at([38.6, -446.2], 40, 'squat', man('shirt', { group: 'older' })), at([39.8, -445.4], 300, 'call', { role: 'auto' }), at([31.2, -445.9], 60, 'stand', man('casual', { group: 'teen' }), { group: 'y2' }), at([31.9, -446.5], undefined, 'phone', man('college', { group: 'teen' }), { group: 'y2' }), at([48.4, -451.4], 60, 'phone', { role: 'auto' }),
  // stalls: the one who sells, guests on stools, a man who stands and waits [C5] [C7]
  stool(12, 330, 'sit', man('shirt')), stool(5, 120, 'sit', man('casual')), stool(9, 60, 'sitphone', man('shirt', { group: 'teen' })), at(ahead('C7', 125, 6.7, 0.7), 300, 'counter', { role: 'shop', sex: 'm' }), stool(14, 70, 'sit', man('shirt')), stool(15, 110, 'sit', man('casual', { group: 'teen' })), at(ahead('C5', 105, 7, -3.75), 285, 'counter', { role: 'shop', sex: 'm' }), at(ahead('C5', 105, 5.7, -1.05), 335, 'stand', man('office', { bag: 'sling' })), at(ahead('C5', 105, 7.8, -4.3), 250, 'stand', { role: 'shop', sex: 'm' }),
  // by the police cabin and the travellers [C3]
  at([-29.4, -450.2], undefined, 'talk', man('shirt'), { group: 'p1' }), at([-28.7, -450.9], undefined, 'stand', man('shirt', { group: 'older' }), { group: 'p1' }), at([-29.7, -451.1], undefined, 'stand', { role: 'auto' }, { group: 'p1' }), at([-36, -448.6], 215, 'phone', { role: 'auto' }),
];
/** Middle line of the south footpath, from its kerb and its wall. */
const across = (P, e) => { for (let i = 1; i < P.length; i++) if (e <= P[i][0]) { const [a, b] = [P[i - 1], P[i]]; return a[1] + (b[1] - a[1]) * Math.max(0, (e - a[0]) / (b[0] - a[0] || 1)); } return P[P.length - 1][1]; };
const WALKS = () => [
  { pts: [[-30, -456], [-17, -457.6], [-6, -458.2], [4, -459], [11.5, -460.2], [16.4, -461.6], [21.2, -462.4], [26, -462], [30.3, -462.5], [35.5, -461.9], [43.6, -460.8], [52, -461.8], [57.8, -462.8], [63, -466.6]], count: 9, width: 1.1 },
  { pts: [-52, -40, -26, -12, 2, 13, 24, 36, 48, 60].map((e) => [e, across(SK, e) * 0.58 + across(SB, e) * 0.42]), count: 8, width: 1 },
  { pts: [[46, -436], [35.6, -432.4], [22, -425.4], [10, -423]], count: 3, width: 1.2 },
  { pts: [[-24, -445.6], [-14.4, -449.6], [-13, -455.6]], count: 2, width: 0.9 },
  { pts: [[27.6, -461], [27.4, -455.4], [30.2, -447], [30.4, -443.8], [46, -443]], count: 3, width: 1 },
];
const POSTS = [[30.6, -462], [30.2, -462.9], [29.9, -463.7], [20, -461], [22.4, -460.6, 0.95], [24.3, -459.9, 0.95], [18.2, -464.4, 1.8], [-21.9, -458.2], [3, -460.2], [34.4, -449.4, 3.2], [-10.7, -473.9], [-20.1, -474.6], [8.7, -475.9], [11.4, -476.2]], bars = (e, n) => POSTS.some(([x, y, r = 0.25]) => Math.hypot(e - x, n - y) < r);

/** root: the finished part. height: ground with its paving. A point far too small to be seen is drawn last; after it the next moment is worked out, so nothing moves while this place is not shown. */
export function crowd(root, height) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(9), 3)); g.userData.trim = true; const tick = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, depthTest: false })); tick.name = 'hill life'; tick.frustumCulled = false; tick.renderOrder = 998;
  let steps = null, all = null, last = 0; const eye = new THREE.Vector3(), me = { e: 1e6, n: 1e6 };
  tick.onAfterRender = (renderer, scene, camera) => {
    if (!camera.isPerspectiveCamera || renderer.getRenderTarget()?.isWebGLCubeRenderTarget) return; const now = performance.now(); if (now - last < 6) return; const dt = last ? Math.min(0.08, (now - last) / 1000) : 0; last = now; camera.getWorldPosition(eye); if (Math.hypot(eye.x - 8, -eye.z + 450) > 170) { if (all) all.root.visible = false; return; }
    if (!all) { steps ||= crowdSteps(root, { seed: 733, height, spots: LEAN.on ? SPOTS().filter((_, i) => i % 2) : SPOTS(), walks: LEAN.on ? WALKS().map((w) => ({ ...w, count: Math.ceil(w.count / 3) })) : WALKS(), blocked: bars, others: () => [me], night: 0.4, near: LEAN.on ? 1 : 3, nearAt: LEAN.on ? 2 : 6, midAt: LEAN.on ? 7 : 24, far: LEAN.on ? 60 : 110 }); for (const t = performance.now(); performance.now() - t < 4;) { const q = steps.next(); if (q.done) { all = q.value; steps = null; all.root.name = 'people hill'; tick.userData.stats = all.stats; break; } } return; }
    const low = eye.y - height(eye.x, -eye.z) < 2.4; me.e = low ? eye.x : 1e6; me.n = low ? -eye.z : 1e6; all.root.visible = true; all.update(dt, camera);
  };
  root.add(place(tick, 'buildings', { cast: false, receive: false })); g.addEventListener('dispose', () => { if (all) for (const m of all.root.children) m.geometry.dispose(); steps = null; });
}
