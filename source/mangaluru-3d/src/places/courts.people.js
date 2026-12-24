// People in the yard of the courts and on the end of College Road. Bodies, clothes and walking: src/people, the same crowd as in the streets.
// SEEN: that people stand before the porch, by the parked cars and in the yard, some in white shirts with dark trousers (The Hindu, 15 February 2026; CYVSF4q8abU 2020). How many, where each one stands and everybody on College Road: ESTIMATED. Nobody is a picture of a real person, and nobody is shown with a case or a paper.
// They come after the first picture of this place, a little at a time (as in aloysius.hill.people.js), so the light version for far away holds none of them.
import * as THREE from 'three';
import { place } from '../reveal.js';
import { crowdSteps } from '../people/crowd.js';
import * as D from './courts.data.js';
import { NP, OUTLINE, PORCH } from './courts.size.js';

const deg = Math.PI / 180, W = 188.5, at = ([e, n], h, pose, opts, x = {}) => ({ e, n, h: h === undefined ? undefined : h * deg, pose, opts, ...x }), m = (outfit, x = {}) => ({ sex: 'm', outfit, ...x }), f = (outfit, x = {}) => ({ sex: 'f', outfit, ...x }), teen = { group: 'teen' }, old = { group: 'older' }; // W: looking at the front of the block
const SPOTS = () => [
  // at the board, before the steps and under the porch
  at(NP(44.7, 5.6), W, 'stand', m('shirt', old)), at(NP(43.8, 5.9), W + 14, 'stand', m('mundu', old)), at(NP(47.6, 8.6), undefined, 'talk', m('office'), { group: 'p1', shelter: true }), at(NP(48.5, 8.9), undefined, 'talk', m('shirt'), { group: 'p1', shelter: true }), at(NP(48, 9.7), undefined, 'stand', f('churidar', { bag: 'handbag' }), { group: 'p1', shelter: true }),
  at(NP(55.2, 7.2), undefined, 'talk', f('office', { bag: 'sling' }), { group: 'p2', shelter: true }), at(NP(56, 7.7), undefined, 'stand', m('office'), { group: 'p2', shelter: true }), at(NP(59.4, 12.8), 30, 'call', m('office')),
  // by the parked cars and scooters
  at([-186.6, -100.4], undefined, 'talk', m('shirt'), { group: 'c1' }), at([-185.8, -101], undefined, 'talk', m('shirt', old), { group: 'c1' }), at([-186.4, -101.4], undefined, 'phone', m('casual'), { group: 'c1' }), at([-170.4, -101.6], 205, 'phone', m('shirt')), at([-150.8, -101.9], undefined, 'talk', m('office'), { group: 'c2' }), at([-150, -102.5], undefined, 'stand', m('shirt'), { group: 'c2' }),
  at([-178.8, -106.3], 150, 'stand', m('casual')), at([-194.2, -107.2], 20, 'call', m('shirt')), at([-208.2, -97.3], undefined, 'talk', f('kurti', { bag: 'handbag' }), { group: 'l1' }), at([-207.5, -97.9], undefined, 'stand', f('churidar', old), { group: 'l1' }),
  // corner with the stand for two-wheelers, and the east side
  at([-135.2, -107.4], undefined, 'talk', m('shirt'), { group: 'e1' }), at([-134.6, -108.2], undefined, 'stand', m('shirt', { bag: 'sling' }), { group: 'e1' }), at([-136.2, -121.4], 95, 'phone', m('shirt')), at([-135.9, -132.8], undefined, 'talk', m('casual'), { group: 'e2' }), at([-135.3, -133.5], undefined, 'stand', m('shirt'), { group: 'e2' }),
  // before the gate and on College Road: pupils of the Pre-University College
  at([-120.2, -117.4], undefined, 'talk', m('college', teen), { group: 'g1' }), at([-119.6, -118.1], undefined, 'talk', m('college', teen), { group: 'g1' }), at([-120.4, -118.4], undefined, 'phone', m('casual', teen), { group: 'g1' }), at([-105.8, -133.4], undefined, 'talk', f('churidar', teen), { group: 'g2' }), at([-105, -133], undefined, 'stand', f('college', teen), { group: 'g2' }),
];
const WALKS = () => [
  { pts: [[-206, -95.6], [-190, -99], [-175, -103.2], [-160, -106.8], [-146, -107], [-136.4, -111.4], [-131.8, -114.9], [-127.4, -117.8], [-124.8, -118.6], [-122.6, -120.6], [-121.4, -125.4], [-117.8, -130.2], [-112.8, -133], [-103, -135.3], [-90.8, -135.8], [-81.6, -140.3], [-69.1, -146.4], [-57.5, -152.2]], count: 13, width: 1.7 },
  { pts: [[-139, -103.4], [-152, -104.2], [-166, -104.8], [-182, -103.4], [-196, -101.4]], count: 5, width: 1.6 },
  { pts: [[-132.8, -116], [-132.6, -128], [-132.2, -138], [-131.4, -148]], count: 3, width: 1.5 },
];
/** What stands about: [e, n, compass in radians, half length, half width], posts and trunks as [e, n, radius]. */
const CARS = D.STANDING.map(([kind, e, n, a]) => [e, n, a * deg, ['bike', 'scooter'].includes(kind) ? 1.05 : 2.4, ['bike', 'scooter'].includes(kind) ? 0.5 : 1.08]), POSTS = [...D.LAMPS.map((l) => [l.e, l.n, 0.45]), ...D.TREES.map(([, e, n, s]) => [e, n, 0.55 + 0.4 * s]), ...[D.GATE.a, D.GATE.b].map((p) => [...p, 0.75]), ...PORCH.s.flatMap((s) => [[...NP(s + (s < 50 ? 0.8 : -0.8), 10), 1]]), [-148.3, -106.4, 0.4]];
const bars = (e, n) => D.inside(OUTLINE, e, n) || POSTS.some(([x, y, r]) => Math.hypot(e - x, n - y) < r) || CARS.some(([x, y, a, L, B]) => { const u = e - x, v = n - y; return Math.abs(u * Math.sin(a) + v * Math.cos(a)) < L && Math.abs(u * Math.cos(a) - v * Math.sin(a)) < B; }) || D.EASTWALL.some((P) => D.strand(P.map((p) => [...p, 0]), e, n)[0] < 0.4);
/** Nobody is asked to stand in a car, a post or a wall; for the checks. */
export const wrong = () => SPOTS().filter((s) => bars(s.e, s.n)).map((s) => [s.e, s.n]);

/** Remembers an answer for each square of 20 cm: the ground here is worked out from many lines, and everybody asks for it in every picture. */
const kept = (f) => { const M = new Map(); return (e, n) => { const i = Math.round(e * 5), j = Math.round(n * 5), k = i * 8192 + j; let v = M.get(k); if (v === undefined) M.set(k, (v = f(i / 5, j / 5))); return v; }; };
/** root: the finished place. A point far too small to be seen is drawn last; after it the next moment is worked out, so nothing moves while the place is not shown. */
export function crowd(root) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(9), 3)); g.userData.trim = true; const tick = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, depthTest: false })); tick.name = 'courts life'; tick.frustumCulled = false; tick.renderOrder = 998;
  const height = kept((e, n) => D.felt(e, n) + 0.05), blocked = kept(bars); let steps = null, all = null, last = 0; const eye = new THREE.Vector3(), me = { e: 1e6, n: 1e6 };
  tick.onAfterRender = (renderer, scene, camera) => {
    if (!camera.isPerspectiveCamera || renderer.getRenderTarget()?.isWebGLCubeRenderTarget) return; const now = performance.now(); if (now - last < 6) return; const dt = last ? Math.min(0.08, (now - last) / 1000) : 0; last = now; camera.getWorldPosition(eye); if (Math.hypot(eye.x + 145, -eye.z + 115) > 150) { if (all) all.root.visible = false; return; }
    if (!all) { steps ||= crowdSteps(root, { seed: 512, height, spots: SPOTS(), walks: WALKS(), blocked, others: () => [me], night: 0.12, near: 3, nearAt: 6, midAt: 24, far: 110 }); for (const t = performance.now(); performance.now() - t < 4;) { const q = steps.next(); if (q.done) { all = q.value; steps = null; all.root.name = 'people courts'; tick.userData.stats = all.stats; break; } } return; }
    const low = eye.y - height(eye.x, -eye.z) < 2.4; me.e = low ? eye.x : 1e6; me.n = low ? -eye.z : 1e6; all.root.visible = true; all.update(dt, camera);
  };
  root.add(place(tick, 'buildings', { cast: false, receive: false })); g.addEventListener('dispose', () => { if (all) for (const q of all.root.children) q.geometry.dispose(); steps = null; });
}
