// Many copies of one vehicle, drawn with as few triangles as the picture needs. Before every picture, for the camera that takes it:
//   who     only copies inside the picture; behind the viewer nothing. A copy whose shadow falls into the picture still casts it (own copies that only the shadow pass sees)
//   shape   by distance: close, light, and the two plainer ones of src/vehicle/lesser.js. Between two shapes both are drawn for a few metres, each with the dots the other leaves out, so one melts into the other
// Distances are for a picture 1080 points high and 60 degrees; a longer lens or more points move everything further out, a mirror nearer in.
import * as THREE from 'three';
import { LEAN } from '../lean.js';
import { AIR } from '../reveal.js';
import { shell } from './lesser.js';

/** Dots that come and go, for src/vehicle/hull.js. iFade: 0 = whole, a > 0: this share is gone, a < 0: only this share is there. Copies without the attribute read 0. */
export function melt(sh) {
  if (LEAN.on) return; sh.uniforms.uMelt = AIR.stir;
  sh.vertexShader = `varying float vFade;\n#ifdef USE_INSTANCING\n attribute float iFade;\n#endif\n${sh.vertexShader}`.replace('#include <begin_vertex>', `#include <begin_vertex>
    vFade=0.;
    #ifdef USE_INSTANCING
      vFade=iFade;
    #endif`);
  sh.fragmentShader = `varying float vFade; uniform float uMelt;\n${sh.fragmentShader}`.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
    if(vFade!=0.){ float dn=fract(52.9829189*fract(dot(gl_FragCoord.xy+uMelt,vec2(.06711056,.00583715)))); if(vFade>0.?dn<vFade:dn>=-vFade) discard; }`);
}

const V = new THREE.Vector3(), F = new THREE.Frustum(), Fs = new THREE.Frustum(), PM = new THREE.Matrix4(), SZ = new THREE.Vector2(), S = new THREE.Vector3();
/** Triangle that nobody sees; it only gives the shadow pass a moment to act in. */
const usher = (f) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, -99, 0, 0, -99, 0, 0, -99, 0], 3)); g.setDrawRange(0, 0); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); m.castShadow = true; m.frustumCulled = false; m.matrixAutoUpdate = false; m.onBeforeShadow = f; return m; };

export class Herds {
  /** all: draw every copy whatever the camera sees (when things are taken out of the finished city). */
  constructor(scene, root, { all = false } = {}) {
    this.list = []; this.scene = scene; this.root = root; this.all = all; this.no = 0; this.sun = null; this.cam = null; this.key = new Float64Array(18); this.hide = null; this.counts = { tested: 0, drawn: 0, cast: 0 };
    const G = (this.casters = new THREE.Group()); G.visible = false; G.name = 'shadows only'; root.add(usher(() => { G.visible = true; }), G, usher(() => { G.visible = false; })); // the shadow pass goes through these in order
    const was = scene.onBeforeRender; scene.onBeforeRender = (r, s, c, rt) => { was?.call(scene, r, s, c, rt); if (this.root.visible) this.fill(r, c, rt); };
  }
  /** steps: [{ to: metres, soft: metres on either side, mesh: [[geometry, material] ...] }], nearest first; cast: [{ to, mesh: [geometry, material] }]; max: copies; r, up: size and height of the middle; seen by `far` metres. */
  add({ steps, cast, max, r, up, tint = false, make }) {
    const H = { max, r, up, items: [], still: false, steps: [], cast: [], moved: true };
    const one = (geo, mat, shadow) => { const g = shell(geo), I = new THREE.InstancedMesh(g, mat, max); if (!shadow && !LEAN.on) { const a = new THREE.InstancedBufferAttribute(new Float32Array(max), 1); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iFade', a); I.userData.fade = a; } I.frustumCulled = false; I.instanceMatrix.setUsage(THREE.DynamicDrawUsage); if (tint && !shadow) I.setColorAt(max - 1, new THREE.Color(1, 1, 1)); if (mat.transparent) I.renderOrder = 2; make(I); I.castShadow = !!shadow; I.count = 0; I.visible = I.userData.shown = false; (shadow ? this.casters : this.root).add(I); return I; };
    for (const q of steps) H.steps.push({ to: q.to, soft: LEAN.on ? 0 : q.soft || 0, n: 0, I: q.mesh.filter(([g]) => g).map(([g, m]) => one(g, m, false)) });
    for (const q of cast) H.cast.push({ to: q.to, n: 0, I: [one(...q.mesh, true)] }); this.list.push(H); return H;
  }
  /** Another list of triangles for a step that is already there. */
  shape(I, index) { I.geometry.setIndex(index); }
  /** Something other than the camera has changed. */ stir() { this.no++; }

  fill(renderer, camera, rt) {
    if (!camera.isPerspectiveCamera && !this.all) return; const map = renderer.shadowMap; let sun = this.sun; if (!sun) sun = this.sun = this.scene.children.find((o) => o.isDirectionalLight && o.shadow) || null;
    const shade = !!sun && map.enabled && sun.castShadow && (map.autoUpdate || map.needsUpdate), K = this.key, e = camera.matrixWorld.elements, same = K[17] === this.no && this.cam === camera && Math.abs(K[16] - camera.fov * camera.aspect) < 1e-3 && !(shade && !this.shaded) && e.every((v, i) => Math.abs(v - K[i]) < (i < 12 ? 1e-4 : 0.01));
    if (same) return; K.set(e); K[16] = camera.fov * camera.aspect; K[17] = this.no; this.cam = camera; this.shaded = shade;
    F.setFromProjectionMatrix(PM.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); if (shade) { sun.shadow.updateMatrices(sun); Fs.setFromProjectionMatrix(PM.multiplyMatrices(sun.shadow.camera.projectionMatrix, sun.shadow.camera.matrixWorldInverse)); S.setFromMatrixPosition(sun.matrixWorld).sub(V.setFromMatrixPosition(sun.target.matrixWorld)).normalize(); }
    const high = rt?.height || renderer.getDrawingBufferSize(SZ).y, lens = Math.tan((camera.fov || 60) * Math.PI / 360) / 0.57735, k = Math.min(lens * 1080 / high, high < 420 ? 2.5 : Math.min(lens, 1.25)), x = e[12], y = e[13], z = e[14], P = F.planes, Q = Fs.planes, C = this.counts; C.tested = C.drawn = C.cast = 0;
    for (const H of this.list) {
      for (const q of H.steps) q.n = 0; if (shade) for (const q of H.cast) q.n = 0; const r = H.r + 0.3, last = H.steps[H.steps.length - 1], end = last.to + last.soft, most = H.cast.length ? H.cast[H.cast.length - 1].to : 0;
      for (const E of H.items) {
        if (E.off) continue; const m = E.m.elements, cx = m[12], cy = m[13] + H.up, cz = m[14], D = Math.hypot(cx - x, cz - z), d = D * k; if (D > end && !this.all) continue; C.tested++;
        let into = true, near = shade && D < most; for (let i = 0; i < 6 && into; i++) { const q = P[i], n = q.normal; if (n.x * cx + n.y * cy + n.z * cz + q.constant < -r) into = false; } if (this.all) into = true; if (into && !E.cast && this.hide?.(E, cx, cy, cz, D, H)) { into = false; }
        if (into && !E.cast) { C.drawn++; for (let i = 0, from = 0, a = 0; i < H.steps.length; i++) { const q = H.steps[i], lo = from - a, hi = q.to + q.soft, o = q === last ? D : d; if (d >= lo && (o < hi || (this.all && q === last))) put(q, E, a && d < from + a ? -Math.max(1e-3, (d - lo) / (2 * a)) : q.soft && o > q.to - q.soft ? Math.min(0.999, (o - q.to + q.soft) / (2 * q.soft)) : 0, H); from = q.to; a = q.soft; if (d < lo) break; } }
        if (!near) continue; for (let i = 0; i < 4 && near; i++) { const q = Q[i], n = q.normal; if (n.x * cx + n.y * cy + n.z * cz + q.constant < -r - 1) near = false; } if (!near) continue;
        if (!into && !LEAN.on) { const run = Math.min(70, (r + H.up + 3) / Math.max(0.05, S.y)), ax = cx - S.x * run, ay = cy - S.y * run, az = cz - S.z * run; let seen = true; for (let i = 0; i < 6 && seen; i++) { const q = P[i], n = q.normal; if (n.x * cx + n.y * cy + n.z * cz + q.constant < -r && n.x * ax + n.y * ay + n.z * az + q.constant < -r) seen = false; } if (!seen) continue; }
        for (const q of H.cast) if (D < q.to) { for (const I of q.I) I.instanceMatrix.array.set(m, q.n * 16); q.n++; C.cast++; break; }
      }
      for (const q of H.steps) for (const I of q.I) send(I, q.n); if (shade) for (const q of H.cast) for (const I of q.I) send(I, q.n);
    }
  }
}
function put(q, E, f, H) { const n = q.n; if (n >= H.max) return; q.n++; for (const I of q.I) { I.instanceMatrix.array.set(E.m.elements, n * 16); if (I.userData.fade) I.userData.fade.array[n] = f; if (E.c && I.instanceColor) E.c.toArray(I.instanceColor.array, n * 3); } }
function send(I, n) { const U = I.userData; I.count = n; if (U.nocard) return; if (I.visible === U.shown) I.visible = U.shown = n > 0; /* somebody else has put it out of sight: leave it */ if (!n) return; for (const [a, w] of [[I.instanceMatrix, 16], [U.fade, 1], [I.instanceColor, 3]]) if (a) { a.clearUpdateRanges(); a.addUpdateRange(0, n * w); a.needsUpdate = true; } }
