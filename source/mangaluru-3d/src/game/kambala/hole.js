// While the memory runs, the old ground is seen in place of what stands there today. Nothing of the real street is changed or taken away:
// its materials leave out what lies inside a box, and close() gives them back as they were.
import * as THREE from 'three';
import { forScene } from '../../lean.js';
import { at, BOX } from './field.js';

/** Upright walls round the box, each looking outwards; something is left out only where it lies behind all of them. top: things above this height stay, so no palm loses the leaves that hang over. */
function box(v1, top) {
  const P = (u, v) => { const [e, n] = at(u, v); return new THREE.Vector3(e, 0, -n); }, o = P(0, 0), north = P(1, 0).sub(o), west = P(0, 1).sub(o);
  const L = [[north.clone().negate(), P(BOX.u0, 0)], [north.clone(), P(BOX.u1, 0)], [west.clone().negate(), P(0, BOX.v0)], [west.clone(), P(0, v1)]].map(([n, p]) => new THREE.Plane().setFromNormalAndCoplanarPoint(n, p));
  if (top !== undefined) L.push(new THREE.Plane(new THREE.Vector3(0, 1, 0), -top));
  return L;
}

export function hole(scene, renderer, { top = -2.5, own = [] } = {}) {
  const green = box(BOX.palms, top), solid = box(BOX.v1), was = new Map(), users = [], /** What the memory wears itself stays whole, also where today's town wears it too: the runners share theirs with the people in cars. */ keep = new Set(), B = new THREE.Box3(), R = new THREE.Box3();
  for (const u of [BOX.u0, BOX.u1]) for (const v of [BOX.v0, BOX.v1]) { const [e, n] = at(u, v); R.expandByPoint(new THREE.Vector3(e, -60, -n)); R.expandByPoint(new THREE.Vector3(e, 200, -n)); }
  const local = renderer.localClippingEnabled; renderer.localClippingEnabled = true; const seen = new WeakSet();
  /** Only what is part of the place: ground, streets, their versions for far away. Parked vehicles too, since some stand in the yard of the flats. Not the sky, people or weather. */
  const PART = /^(groundtile|route|far|light-|bits|strings|east land|litter|traffic)/;
  for (const g of own) g.traverse((m) => { if (m.material) for (const x of [m.material].flat()) keep.add(x); });
  function look() {
    for (const g of scene.children) { if (own.includes(g) || !PART.test(g.name)) continue; g.traverse((m) => {
      if (!m.isMesh || seen.has(m) || m.name === 'fartrees' /* trees on flat cards: half a card would hang in the air, and none stands on the ground itself */) return; seen.add(m); const moves = g.name === 'traffic'; /* vehicles change their places, so all of them are asked */ if (moves) B.makeEmpty(); else if (m.isInstancedMesh) { if (!m.boundingBox) m.computeBoundingBox(); B.copy(m.boundingBox); } else { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); B.copy(m.geometry.boundingBox); }
      if (!moves && !B.applyMatrix4(m.matrixWorld).intersectsBox(R)) return;
      for (const x of [m.material].flat()) { if (was.has(x) || keep.has(x)) continue; users.push([m, x]); was.set(x, [x.clippingPlanes, x.clipIntersection, x.clipShadows]); x.clippingPlanes = x.userData.layer === 'trees' ? green : solid; x.clipIntersection = true; x.clipShadows = true; }
    }); }
  }
  look(); const back = (x) => { const [p, i, s] = was.get(x); x.clippingPlanes = p; x.clipIntersection = i; x.clipShadows = s; };
  return { /** In steps, beforehand: the programs that leave something out are made on the side and kept, so that nothing stands still when the memory begins. Everything is given back at the end. */
    *warm(camera) { const mine = users.map(([, x]) => [x, x.clippingPlanes, x.clipIntersection]); for (const [x] of mine) back(x); renderer.localClippingEnabled = local; yield null;
      for (let i = 0; i < users.length; i += 2) { const some = users.slice(i, i + 2); renderer.localClippingEnabled = true; for (const [x, p, c] of mine.slice(i, i + 2)) { x.clippingPlanes = p; x.clipIntersection = c; } forScene(renderer, () => renderer.compile({ traverseVisible() {}, traverse: (f) => some.forEach(([m]) => f(m)) }, camera, scene)); for (const [, x] of some) back(x); renderer.localClippingEnabled = local; yield null; } was.clear(); },
    /** Squares of the city come and go: look again now and then. */ look, close() { for (const x of was.keys()) back(x); was.clear(); renderer.localClippingEnabled = local; } };
}
