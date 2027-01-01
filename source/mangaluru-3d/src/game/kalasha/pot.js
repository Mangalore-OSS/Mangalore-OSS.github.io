// The Kalasha itself: a golden pot with a band of scrolls, mango leaves and a coconut, on three bent legs of white concrete.
// Shape and sizes read from a film by day (docs/KALASHA.md), as parts of its height; the height, 26 feet = 7.9 m, is what the newspapers say. All ESTIMATED. Three legs: no picture shows more than three.
import * as THREE from 'three';
import { paint } from '../../kit.js';
import { rr } from '../../textures.js';

/** Outline of the pot: [metres from the axis, height]. */
const SIDE = [[1.0, 1.44], [1.18, 1.46], [1.62, 1.72], [2.12, 2.2], [2.5, 2.8], [2.66, 3.25], [2.68, 3.62], [2.58, 4.0], [2.34, 4.32], [1.98, 4.66], [1.7, 4.96], [1.54, 5.28], [1.53, 5.5], [1.62, 5.72], [1.8, 5.88], [1.86, 5.94], [1.8, 5.99], [1.6, 5.98]];
const radius = (y) => { let i = 1; while (i < SIDE.length - 4 && SIDE[i][1] < y) i++; const [a, b] = [SIDE[i - 1], SIDE[i]]; return a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]); };
const ring = (r, y, t) => new THREE.TorusGeometry(r, t, 6, 64).rotateX(Math.PI / 2).translate(0, y, 0);
/** A point on the skin of the pot: angle round it, height, and how far it stands out. */
const skin = (a, y, out = 0) => { const r = radius(y) + out; return new THREE.Vector3(Math.sin(a) * r, y, Math.cos(a) * r); };

/** Gold paint, a little darker where rain runs down. */
export function gold() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.45 }); m.userData = { key: 'kalasha-gold', patch(sh) { sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
    float kaA=atan(vRW.x-MX,vRW.z-MZ), kaS=rvN(vec3(kaA*9.,vRW.y*.55,3.)), kaF=rvN(vec3(kaA*34.,vRW.y*5.,7.)), kaW=smoothstep(.56,.8,kaS*.72+kaF*.34); diffuseColor.rgb*=.86+.24*kaF; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.3,.2,.08),kaW*.3);`).replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
    roughnessFactor=mix(roughnessFactor,.9,kaW);`).replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
    metalnessFactor*=1.-kaW;`); } };
  const patch = m.userData.patch; m.userData.at = (e, n) => { m.userData.patch = (sh) => { patch(sh); sh.fragmentShader = sh.fragmentShader.replaceAll('MX', e.toFixed(2)).replaceAll('MZ', (-n).toFixed(2)); }; }; return m;
}
/** Draws it into the kit k, whose frame stands on the ground at the foot of the Kalasha. */
export function pot(k) {
  const G = '#d8a94c', D = '#b88a34'; { const P = new THREE.SplineCurve(SIDE.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(64); k.add('gold', new THREE.LatheGeometry(P, 72), G); }
  // the band: a row of beads below and above, between them scrolls that turn one way and then the other
  const Y0 = 3.3, Y1 = 4.1; for (const y of [Y0 - 0.1, Y0 + 0.06, Y1 - 0.02, Y1 + 0.1]) k.add('gold', ring(radius(y) + 0.01, y, 0.024), D);
  for (const y of [Y0 - 0.02, Y1 + 0.04]) { const r = radius(y) + 0.03, n = Math.round(r * 6.283 / 0.13); for (let i = 0; i < n; i++) { const a = i / n * 6.2832; k.add('gold', new THREE.SphereGeometry(0.045, 6, 5).translate(Math.sin(a) * r, y, Math.cos(a) * r), '#e2b452'); } }
  const N = 22; for (let i = 0; i < N; i++) { const a = i / N * 6.2832, way = i % 2 ? 1 : -1, L = []; for (let q = 0; q <= 26; q++) { const t = q / 26, w = t * 8.2, s = 0.27 * (1 - t * 0.82); L.push(skin(a + way * Math.cos(w) * s / 2.6, (Y0 + Y1) / 2 + 0.02 + Math.sin(w) * s * 1.05, 0.02)); } k.tube('gold', L, 0.034, D, 5, 0.02, 26); k.tube('gold', [skin(a + way * 0.1, Y0 + 0.1, 0.015), skin(a + 0.143 * way, (Y0 + Y1) / 2, 0.035), skin(a + way * 0.1, Y1 - 0.06, 0.015)], 0.024, D, 5); }
  // eight mango leaves, folded along the middle: they come out over the rim and bend down at the tip
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832 + rr(-0.06, 0.06), L = rr(1.75, 2), g = new THREE.PlaneGeometry(1, 1, 6, 12), P = g.attributes.position; for (let j = 0; j < P.count; j++) { const t = P.getY(j) + 0.5, x = P.getX(j) * 2, w = 0.46 * Math.sin(Math.PI * Math.min(1, t * 0.8 + 0.2)) ** 0.8; P.setXYZ(j, x * w, 6.0 + L * (0.56 * t - 0.52 * t * t) + Math.abs(x) * w * 0.3, 1.35 + L * t); } g.rotateY(a); g.computeVertexNormals(); const b = g.clone(); { const X = b.index.array; for (let q = 0; q < X.length; q += 3) [X[q], X[q + 1]] = [X[q + 1], X[q]]; b.computeVertexNormals(); } paint(g, '#4c7a3a'); paint(b, '#3c5c34'); k.add('paint', g); k.add('paint', b); }
  // the coconut: a dome of terracotta that draws in to a tall point
  k.add('paint', new THREE.LatheGeometry(new THREE.SplineCurve([[1.56, 5.96], [1.52, 6.2], [1.36, 6.5], [1.06, 6.8], [0.68, 7.08], [0.4, 7.34], [0.22, 7.6], [0.1, 7.8], [0.01, 7.9]].map(([x, y]) => new THREE.Vector2(x, y))).getPoints(32), 48), '#b9644c');
  // three legs: bent slabs, the upper half lies against the pot, the lower half stands out to the ground
  for (let i = 0; i < 3; i++) { const a = i / 3 * 6.2832, g = new THREE.BoxGeometry(1, 1, 1, 1, 8, 1), P = g.attributes.position; for (let j = 0; j < P.count; j++) { const t = P.getY(j) + 0.5, y = -0.5 + t * 3.3, up = Math.max(0, y - 1.42), r = y < 1.42 ? 1.22 + (1.42 - y) * 0.72 : Math.max(1.22 + up * 0.62, radius(Math.max(1.5, y)) - 0.04); P.setXYZ(j, P.getX(j) * 0.72, y, r + (P.getZ(j) + 0.5) * (y < 1.42 ? 0.52 : 0.5 - up * 0.22)); } g.rotateY(a); g.computeVertexNormals(); k.add('conc', g, '#e9e7e0'); }
}
