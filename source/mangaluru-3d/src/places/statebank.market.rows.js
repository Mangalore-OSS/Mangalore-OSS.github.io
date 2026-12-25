// The rows of parked two-wheelers on Market Road, drawn here and not by src/traffic.js: so many stand in one line of sight that they need lighter shapes for further off than the city's parking has. Places: `twos` in statebank.market.road.js.
//
//   const T = twoWheelers({ scene, height, list });   for (const _ of T.steps()) ...   T.update(camera)   T.dispose()
import * as THREE from 'three';
import { still, dress } from '../fleet.js';
import { make } from '../vehicle/index.js';
import { Q } from '../vehicle/hull.js';
import { coarse } from '../lean.js';
import { LEVEL } from '../quality.js';

/** Up to how many metres each shape is shown: the full one, the light one, then corners 3, 5, 10 and 17 cm apart. At the level full each one only takes over where its corners move by less than a point of the picture. */
const PLAIN = [6, 11, 20, 45, 85, 240], FULL = [16, 32, 52, 100, 180, 330], CELL = [0.03, 0.05, 0.1, 0.17], TONES = ['#17181b', '#8e1c1e', '#1f3f8c', '#3b3d40', '#c9c9c6', '#5b1630', '#24507a', '#b5451c', '#101114', '#7d7f82'];
/** Shadows: the full shape throws its own; further off two of the coarse ones do it for all, up to these metres. */
const SHADE = [2, 3, 4], SHADE_PLAIN = [0, 20, 45], SHADE_FULL = [32, 70, 140];
export function twoWheelers({ scene, height, list }) {
  const root = new THREE.Group(), herds = [], cam = new THREE.Vector3(), eye = new THREE.Vector3(), last = { x: 1e9, z: 0, d: new THREE.Vector3(), f: 0, far: 0 }, O = new THREE.Object3D(), F = new THREE.Frustum(), V = new THREE.Matrix4(), ball = new THREE.Sphere(); root.name = 'market two-wheelers'; let shown = 0;
  function* steps() {
    for (const kind of ['bike', 'scooter']) {
      const L = list.filter((p) => p[0] === kind), full = make(kind, { color: '#ffffff' }); full.userData.mats.body.color.set('#ffffff'); yield null; const near = still(full); yield null; Q.k = 0.34; const f = make(kind, {}); Q.k = 1; yield null; const far = still(f); yield null;
      const shapes = [near, far]; for (const c of CELL) { shapes.push({ solid: coarse(far.solid, c) }); yield null; }
      const { body, glass } = full.userData.mats, mk = (g, m) => { const I = new THREE.InstancedMesh(g, m, L.length); I.frustumCulled = false; I.count = 0; I.visible = false; L.forEach((_, i) => I.setColorAt(i, new THREE.Color(1, 1, 1))); if (m.transparent) I.renderOrder = 2; dress(I); root.add(I); return I; };
      const M = L.map(([, e, n, deg, o], i) => { const a = deg * Math.PI / 180, x = Math.sin(a) * 0.65, y = Math.cos(a) * 0.65, h = height(e, n); O.position.set(e, h + 0.012, -n); O.rotation.set(Math.atan2(height(e + x, n + y) - height(e - x, n - y), 1.3), -a, 0.15 + ((i * 13) % 7 - 3) * 0.006, 'YXZ'); O.updateMatrix(); return { m: O.matrix.clone(), c: new THREE.Color(o?.color || TONES[(i * 7) % TONES.length]), e, n, h }; });
      const S = shapes.map((s, i) => [mk(s.solid, body), ...(i < 2 && s.glass ? [mk(s.glass, glass)] : [])]); S.forEach((P, i) => { if (i) for (const I of P) I.castShadow = false; });
      // only in the shadows, never in the picture: same corners, own list of what to draw
      const D = SHADE.map((i) => { const g = new THREE.BufferGeometry(), o = shapes[i].solid; for (const k in o.attributes) g.setAttribute(k, o.attributes[k]); g.setIndex(o.index); const I = mk(g, body); I.name = 'shadow only'; I.receiveShadow = false; I.onBeforeRender = () => g.setDrawRange(0, 0); I.onBeforeShadow = () => g.setDrawRange(0, Infinity); return I; });
      herds.push({ M, S, D }); yield null;
    }
    for (const c of scene.children) if (c.name === 'traffic') c.traverse((m) => { const E = m.material?.envMap; if (E) for (const q of root.children) if (!q.material.envMap) { q.material.envMap = E; q.material.needsUpdate = true; } }); // the street in the paint, as on the city's own vehicles
    last.x = 1e9; scene.add(root);
  }
  const show = (I, n) => { I.count = n; I.visible = n > 0; if (!n) return 0; for (const a of [I.instanceMatrix, I.instanceColor]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); a.needsUpdate = true; } return n * (I.geometry.index || I.geometry.attributes.position).count / 3; };
  return {
    root, steps, get triangles() { return shown; },
    /** What stands beside or behind the picture is left out, with a margin for the next small turn of the head; its shadow stays as long as it can reach into the picture. */
    update(camera) {
      if (!herds.length || !root.parent) return; camera.updateMatrixWorld(); camera.getWorldPosition(cam); camera.getWorldDirection(eye); if ((cam.x - last.x) ** 2 + (cam.z - last.z) ** 2 < 0.3 && eye.dot(last.d) > 0.9994 && last.f === camera.fov * camera.aspect && last.far === LEVEL.far) return; last.far = LEVEL.far; const REACH = last.far > 1 ? FULL : PLAIN, SH = last.far > 1 ? SHADE_FULL : SHADE_PLAIN; last.x = cam.x; last.z = cam.z; last.d.copy(eye); last.f = camera.fov * camera.aspect; shown = 0;
      F.setFromProjectionMatrix(V.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
      for (const { M, S, D } of herds) { const n = S.map(() => 0), k = D.map(() => 0); for (const { m, c, e, n: N, h } of M) { const d = Math.hypot(e - cam.x, -N - cam.z), i = REACH.findIndex((r) => d < r); if (i < 0) continue; ball.center.set(e, h + 0.6, -N); ball.radius = 1.9 + d * 0.04; if (d < 4 || F.intersectsSphere(ball)) { for (const I of S[i]) { I.setMatrixAt(n[i], m); I.setColorAt(n[i], c); } n[i]++; } if (!i) continue; const j = SH.findIndex((r) => d < r); ball.radius += 2.6; if (j >= 0 && F.intersectsSphere(ball)) D[j].setMatrixAt(k[j]++, m); } S.forEach((P, i) => { for (const I of P) shown += show(I, n[i]); }); D.forEach((I, i) => show(I, k[i])); }
    },
    dispose() { root.removeFromParent(); for (const I of root.children) I.dispose?.(); herds.length = 0; root.clear(); },
  };
}
