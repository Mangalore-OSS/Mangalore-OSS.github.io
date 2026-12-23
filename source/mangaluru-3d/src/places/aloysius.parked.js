// Vehicles that stand on the campus: light models as copies, drawn with the part they stand in. They are not part of the traffic, so the route and the race do not know them.
import * as THREE from 'three';
import { make } from '../vehicle/index.js';
import { Q } from '../vehicle/hull.js';
import { dress, seat, still } from '../fleet.js';
import { rr } from '../textures.js';
import { crewMaterial } from '../people/riders.js';

const PAINT = ['#d9dbdb', '#c9cbcc', '#7c1a1e', '#3a4048', '#dadcdc', '#8f959a', '#1f3557'], TWO = ['#17181b', '#8e1c1e', '#1f3f8c', '#3b3d40', '#5b1630', '#7d7f82'], two = (kind) => kind === 'bike' || kind === 'scooter';
/** list: [kind, e, n, compass, extras]; extras, all may be left out: color; v = dress of the model; size = drawn so many times larger; crew = true: people inside; fixed = exactly there. height: ground with its paving. The place is from pictures, the kind and colour of each one is made up: what stands there changes by the hour. */
export function* parked(root, list, height) {
  const herds = {}, O = new THREE.Object3D(); list.forEach(([kind, e, n, deg, x = {}], i) => { const c = two(kind) ? '' : x.color ?? (/^(auto|bus)/.test(kind) ? '' : PAINT[(i * 5 + (i >> 2)) % PAINT.length]), key = kind + c + (x.crew || x.v || x.size ? JSON.stringify([x.crew, x.v, x.size]) : ''); (herds[key] ||= { kind, c, x, all: [] }).all.push(x.fixed ? [e, n, deg * Math.PI / 180, i] : [e + rr(-0.12, 0.12), n + rr(-0.12, 0.12), (deg + rr(-4, 4)) * Math.PI / 180, i]); });
  for (const { kind, c, x, all } of Object.values(herds)) {
    const q = Q.k; Q.k = 0.45; const g = make(kind, two(kind) ? { color: '#ffffff' } : { ...(c ? { color: c } : {}), ...(x.v ? { v: x.v } : {}), ...(x.crew ? {} : { crew: false }) }); Q.k = q; yield null; const s = still(g), { body, glass } = g.userData.mats; if (two(kind)) body.color.set('#ffffff');
    const M = all.map(([e, n, h, i]) => { if (two(kind)) { const f = [Math.sin(h), Math.cos(h)], up = Math.atan2(height(e + f[0] * 0.65, n + f[1] * 0.65) - height(e - f[0] * 0.65, n - f[1] * 0.65), 1.3); O.position.set(e, height(e, n) + 0.012, -n); O.rotation.set(up, -h, 0.15, 'YXZ'); } else { O.userData = g.userData; seat(O, e, n, h, height); } O.scale.setScalar(x.size || 1); O.updateMatrix(); return [O.matrix.clone(), new THREE.Color(two(kind) ? TWO[(i * 7) % TWO.length] : '#fff')]; });
    for (const [geo, mat] of [[s.solid, body], [s.glass, glass]]) { if (!geo) continue; const I = new THREE.InstancedMesh(geo, mat, M.length); M.forEach(([m, col], i) => { I.setMatrixAt(i, m); I.setColorAt(i, col); }); if (mat.transparent) I.renderOrder = 2; I.computeBoundingSphere(); root.add(dress(I) || I); } if (x.crew && s.crew) { const I = new THREE.InstancedMesh(s.crew, crewMaterial(kind, true), M.length); M.forEach(([m], i) => I.setMatrixAt(i, m)); I.userData.plain = I.userData.crew = true; I.computeBoundingSphere(); root.add(dress(I) || I); } yield null;
  }
}
