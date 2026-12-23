// City Centre mall: the people in it. Who and where: citycentre.life.data.js. Bodies, clothes and walking: src/people (the same crowd as in the streets, one per floor); postures at table and rail: citycentre.life.pose.js. Loose things: citycentre.life.things.js.
// They are lit like everything else in here (own glow, no sun), throw no real shadows but stand on soft dark spots, and are moved only while the inside is drawn: the last thing drawn in it asks for the next moment.
import * as THREE from 'three';
import { place } from '../reveal.js';
import { crowdSteps } from '../people/crowd.js';
import { LEAN } from '../lean.js';
import { world, local, HOLES, RING } from './citycentre.in.data.js';
import { level, BASE } from './citycentre.levels.js';
import { PEOPLE, walkers, BLOCKS, BOARDS, TABLES, CHAIRS } from './citycentre.life.data.js';
import { things, seats } from './citycentre.life.things.js';
import { riderSpots, ride } from './citycentre.life.belts.js';
import './citycentre.life.pose.js';

const [E0, N0] = world(0, 0), [E1, N1] = world(0, 1), EAST = Math.atan2(E1 - E0, N1 - N0), up = (id) => BASE + level(id).y + 0.012; // heading of +u
/** Light of the halls on skin and cloth: what glow() in citycentre.kit.js does for walls, softer below. */
const indoors = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <aomap_fragment>', `#include <aomap_fragment>
  { vec3 wn=transformDirectionByInverseViewMatrix(normal,viewMatrix), wv=normalize(cameraPosition-vRW); float rim=pow(1.-clamp(dot(wn,wv),0.,1.),3.);
    reflectedLight.directDiffuse=vec3(0.); reflectedLight.directSpecular=vec3(0.); reflectedLight.indirectDiffuse*=.1; reflectedLight.indirectSpecular*=.1;
    totalEmissiveRadiance+=diffuseColor.rgb*mix(.95,.9,uNight)*(.66+.34*wn.y+.1*abs(wn.x))*vec3(1.,.96,.9)+rim*vec3(.035,.032,.028); }`); };
function dress(crowd) { // before the first picture: the crowd's own copy of the shared people material (its bones belong to this crowd alone)
  const add = crowd.root.add; crowd.root.add = function (...L) { for (const m of L) { m.castShadow = m.receiveShadow = false; m.geometry.userData.trim = true; } return add.apply(this, L); }; for (const m of crowd.root.children) { m.castShadow = m.receiveShadow = false; m.geometry.userData.trim = true; const u = m.material.userData; if (u.key !== 'people-bones-cc') { const old = u.patch; u.key = 'people-bones-cc'; u.patch = (sh) => { old(sh); indoors(sh); }; } }
}
const inside = (P, x, u) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > u) !== (P[j][1] > u) && x < (P[j][0] - P[i][0]) * (u - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
/** True where nobody can stand on this floor. */
function barred(id) { const L = BLOCKS.filter((b) => b[0] === id), H = HOLES[id] || []; return (e, n) => { const [x, u] = local(e, n), r = 0.16; if (id !== 'f0' && Math.hypot(x - RING.x, u - RING.u) < RING.r + 0.4) return true; for (const b of L) if (x > b[1] - r && x < b[2] + r && u > b[3] - r && u < b[4] + r) return true; if (id === 'f4') for (const [p, q] of BOARDS) if (x > Math.min(p[0], q[0]) - r && x < Math.max(p[0], q[0]) + r && u > Math.min(p[1], q[1]) - r && u < Math.max(p[1], q[1]) + r) return true; return H.some((P) => inside(P, x, u)); }; }

/** Soft dark spots under feet, tables and chairs: one draw. Returns a function that moves those under walkers. */
function spots(root, crowds) {
  const still = [], F = (x, u, id, r, k) => { const [e, n] = world(x, u); still.push([e, up(id) + 0.004, n, r, k]); }; for (const t of TABLES) F(t.x, t.u, 'f4', 0.66, 0.5); for (const c of CHAIRS) if (!c.up) F(c.x, c.u, 'f4', 0.34, 0.42); for (const id in PEOPLE) for (const p of PEOPLE[id]) if (p.pose !== 'table') F(p.x, p.u, id, 0.36, 0.55);
  const move = crowds.flatMap(({ id, crowd }) => crowd.people.filter((p) => !p.still).map((p) => ({ p, id }))), n = 20, pos = [0, 0, 0], a = [0, 0, 0, 1], ix = []; for (const [r, k] of [[0.45, 0.62], [1, 0]]) for (let i = 0; i < n; i++) { const t = i / n * 6.28319; pos.push(Math.cos(t) * r, 0, Math.sin(t) * r); a.push(0, 0, 0, k); } for (let i = 0; i < n; i++) { const j = (i + 1) % n; ix.push(0, 1 + j, 1 + i, 1 + i, 1 + j, 1 + n + i, 1 + j, 1 + n + j, 1 + n + i); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(a, 4)); g.setIndex(ix); g.userData.trim = true; const m = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.6, depthWrite: false, color: '#000000' }), I = new THREE.InstancedMesh(g, m, still.length + move.length), M = new THREE.Matrix4(), set = (i, e, y, w, r) => I.setMatrixAt(i, M.makeScale(r, 1, r).setPosition(e, y, -w));
  still.forEach(([e, y, w, r], i) => set(i, e, y, w, r)); move.forEach(({ p, id }, i) => set(still.length + i, p.e, up(id) + 0.004, p.n, 0.38)); I.name = 'spots'; I.frustumCulled = false; I.instanceMatrix.setUsage(THREE.DynamicDrawUsage); root.add(place(I, 'buildings', { cast: false, receive: false })); I.renderOrder = 1; m.transparent = true;
  return () => { move.forEach(({ p, id }, i) => set(still.length + i, p.e, up(id) + 0.004, p.n, p.out === false ? 0 : 0.38)); I.instanceMatrix.clearUpdateRanges(); I.instanceMatrix.addUpdateRange(still.length * 16, move.length * 16); I.instanceMatrix.needsUpdate = true; };
}

export function* life(k, S, root, M) {
  yield* things(k, S); seats(root, M); yield null; const crowds = [], cam = { floor: null, e: 0, n: 0 }; let riders = null;
  { const g = crowdSteps(root, { seed: 660, spots: riderSpots(), night: 1, rainy: 1, sunshade: 0, near: 1, nearAt: 2.4, midAt: LEAN.on ? 6 : 10, far: 60 }); let q; while (!(q = g.next()).done) yield null; dress(q.value); q.value.root.name = 'people belts'; riders = q.value; ride(riders.people, 0); yield null; }
  for (const id of ['f0', 'f1', 'f2', 'f3', 'f4', 'f5']) {
    const y = up(id), stands = PEOPLE[id].map(({ x, u, f, ...p }) => { const [e, n] = world(x, u); return { ...p, e, n, h: f === undefined ? undefined : EAST + f, up: y, shelter: true }; });
    const walks = walkers[id].map(({ pts, w, ...q }) => ({ ...q, pts: pts.map(([x, u]) => world(x, u)), width: w, count: 1, speed: 0.95 })), food = id === 'f4', g = crowdSteps(root, { seed: 610 + +id[1], height: () => y, spots: stands, walks, blocked: barred(id), others: () => { const L = riders.people.filter((p) => Math.abs(p.y - y) < 0.6); if (cam.floor === id) L.push({ e: cam.e, n: cam.n }); return L; }, night: 1, rainy: 1, sunshade: 0, near: LEAN.on ? 1 : food ? 2 : 3, nearAt: LEAN.on ? 2 : 3.2, midAt: LEAN.on ? 6 : food ? 7.5 : 10, far: 60 });
    let q; while (!(q = g.next()).done) yield null; dress(q.value); q.value.root.name = `people ${id}`; crowds.push({ id, crowd: q.value, y }); yield null;
  }
  const shade = spots(root, crowds), stats = { belts: riders.stats, floors: Object.fromEntries(crowds.map((c) => [c.id, c.crowd.stats])) }, eye = new THREE.Vector3(); let last = 0, seen = 0;
  // One point far too small to see, drawn last of all: after it the next moment is worked out.
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(9), 3)); g.userData.trim = true; const tick = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, depthTest: false })); tick.name = 'life'; tick.frustumCulled = false; tick.renderOrder = 999; tick.userData.life = { stats, crowds };
  tick.onAfterRender = (renderer, scene, camera) => {
    if (!camera.isPerspectiveCamera || renderer.getRenderTarget()?.isWebGLCubeRenderTarget) return; const now = performance.now(); if (now - last < 6) return; const dt = seen++ ? Math.min(0.08, (now - last) / 1000) : 0; last = now; camera.getWorldPosition(eye); cam.e = eye.x; cam.n = -eye.z; const h = eye.y - BASE; cam.floor = null; for (const c of crowds) if (h > level(c.id).y + 0.8 && h < level(c.id).y + 2.6) cam.floor = c.id;
    const [cx, cu] = local(cam.e, cam.n), deep = cam.floor === 'f4' && cx < 34 && cu > 58 ? 5 : 9.5; // among the tables no opening shows more than the floor below
    for (const c of crowds) { const off = Math.abs(eye.y - 1.6 - c.y) > deep; c.crowd.root.visible = !off; if (!off) c.crowd.update(dt, camera); } ride(riders.people, now / 1000); riders.update(dt, camera); shade();
  };
  root.add(place(tick, 'buildings', { cast: false, receive: false })); g.addEventListener('dispose', () => { for (const c of [...crowds.map((q) => q.crowd), riders]) for (const m of c.root.children) m.geometry.dispose(); });
}
