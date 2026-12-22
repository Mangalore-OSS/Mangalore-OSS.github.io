// Two maps for people on foot, along both sides of the built route: where there is a footpath, and where there is shade.
// paths: from the footpaths of the data set (seen in pictures, not surveyed). shade: worked out from the crowns of the drawn trees and the drawn buildings at a given hour. Estimated, not observed.
import * as THREE from 'three';
import { OPEN } from '../route/fence.js';
import { road } from '../route/roads.js';
import { BUILDINGS } from '../places/index.js';
import { floorOf } from '../terrain.js';
import { CROWNS } from '../plantkit.js';
import { sunAt } from '../env.js';
import RAW from '../../../../data/mangaluru-3d/layers/footpaths.geojson?raw';

const O = { lat: 12.87586, lon: 74.8450592, mPerLon: 108530, mPerLat: 110620 }, EVERY = 2, MAIN = /^(KRR|Court|KS Rao) Road$/;
const LINES = JSON.parse(RAW).features.map((f) => ({ w: f.properties.width_m || 1.5, pts: f.geometry.coordinates.map(([x, y]) => [(x - O.lon) * O.mPerLon, (y - O.lat) * O.mPerLat]) }));
const gap = (L, e, n) => { let d = 1e9; for (let i = 1; i < L.length; i++) { const [a, b] = [L[i - 1], L[i]], x = b[0] - a[0], y = b[1] - a[1], t = Math.max(0, Math.min(1, ((e - a[0]) * x + (n - a[1]) * y) / (x * x + y * y || 1))); d = Math.min(d, Math.hypot(a[0] + x * t - e, a[1] + y * t - n)); } return d; };
/** Every two metres of both sides of the route: [{R, side, pts: [{e, n, path}]}] */
export function sides() {
  const out = []; for (const o of OPEN) { const R = road(o.id); if (!MAIN.test(R.name)) continue; for (const side of [-1, 1]) { const pts = []; for (let s = o.from ?? 0; s <= (o.to ?? R.length); s += EVERY) { const half = side < 0 ? R.left : R.right, [e, n] = R.at(s, side * (half + 0.8)), path = LINES.some((L) => gap(L.pts, e, n) < L.w / 2 + 1.5); pts.push({ e, n, s, path }); } if (pts.length > 1) out.push({ R, side, pts }); } } return out;
}
const HOMES = BUILDINGS.map((b) => ({ p: b.p, top: floorOf(b) + (b.H || (b.fl ? (b.gh || 3.4) + Math.max(0, b.fl - 1) * (b.fh || 3.2) : b.gh || 4)), box: [0, 1].map((k) => [Math.min(...b.p.map((v) => v[k])), Math.max(...b.p.map((v) => v[k]))]) }));
const within = (p, e, n) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > n) !== (p[j][1] > n) && e < (p[j][0] - p[i][0]) * (n - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
/** Is this place in the shade at that hour? 2 = of a tree, 1 = of a building, 0 = in the sun. A line from head height toward the sun, held against every crown and every wall. */
export function shade(e, y, n, hour) {
  const S = sunAt(hour), el = S.el * Math.PI / 180, az = S.az * Math.PI / 180; if (el <= 0.03) return 1; const u = [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)], h = y + 1.5;
  for (const [ce, ch, cn, r, v] of CROWNS) { const k = r / v, dx = ce - e, dy = (ch - h) * k, dz = cn - n, ux = u[0], uy = u[1] * k, uz = u[2], a = ux * ux + uy * uy + uz * uz, t = (dx * ux + dy * uy + dz * uz) / a; if (t < 0) continue; if ((dx - ux * t) ** 2 + (dy - uy * t) ** 2 + (dz - uz * t) ** 2 < (r * 0.92) ** 2) return 2; }
  const reach = 40 / Math.tan(el); for (let d = 0.6; d < Math.min(70, reach); d += 0.8) { const x = e + Math.sin(az) * d, z = n + Math.cos(az) * d, up = h + d * Math.tan(el); for (const b of HOMES) if (up < b.top && x > b.box[0][0] && x < b.box[0][1] && z > b.box[1][0] && z < b.box[1][1] && within(b.p, x, z)) return 1; } return 0;
}
export class Walks {
  constructor({ scene, height, hour = 12.5 }) {
    this.sides = sides(); this.hour = hour; const P = [], I = [], C = [], K = []; let all = 0, cool = 0, trees = 0, on = 0; this.k = 0;
    for (const S of this.sides) { const L = S.pts; L.forEach((p, i) => { p.y = height(p.e, p.n); p.shade = shade(p.e, p.y, p.n, hour); all++; if (p.shade) cool++; if (p.shade === 2) trees++; if (p.path) on++; const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(b.e - a.e, b.n - a.n) || 1, x = (b.n - a.n) / l * 0.75, z = -(b.e - a.e) / l * 0.75, c = P.length / 3; for (const w of [-1, 1]) { const e = p.e + x * w, n = p.n + z * w; P.push(e, Math.max(p.y, Math.min(p.y + 0.3, height(e, n))) + 0.12, -n); C.push(p.path ? 1 : 0, p.shade ? 1 : 0); K.push(w, i * EVERY); } if (i && Math.abs(p.y - L[i - 1].y) < 1) I.push(c - 2, c - 1, c, c - 1, c + 1, c); }); }
    /** Shares of the walk along both sides, in percent. */
    this.share = { path: on / all * 100, none: 100 - on / all * 100, shade: cool / all * 100, sun: 100 - cool / all * 100, trees: trees / all * 100, metres: all * EVERY };
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('v', new THREE.Float32BufferAttribute(C, 2)); g.setAttribute('q', new THREE.Float32BufferAttribute(K, 2)); g.setIndex(I); this.u = { k: { value: 0 }, mode: { value: 0 }, t: { value: 0 }, from: { value: new THREE.Vector3(0, 0, 1e5) } };
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -20, uniforms: this.u, vertexShader: 'attribute vec2 v,q; varying vec2 c,r; varying vec3 w; void main(){ c=v; r=q; w=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'uniform float k,mode,t; uniform vec3 from; varying vec2 c,r; varying vec3 w; void main(){ float good=smoothstep(.35,.65,mode>.5?c.y:c.x), d=distance(w.xz,from.xy), on=1.-smoothstep(from.z-5.,from.z,d); vec3 bad=mode>.5?vec3(1.,.42,.04):vec3(1.,.1,.07), ok=mode>.5?vec3(.05,.75,.42):vec3(.05,.72,.78); float dash=mix(smoothstep(.25,.4,abs(fract(r.y/5.-t*.35)-.5)*2.)*.55+.45,1.,good), edge=smoothstep(1.,.72,abs(r.x)); gl_FragColor=vec4(mix(bad,ok,good)*1.15,k*on*edge*dash*.88); if(gl_FragColor.a<.01) discard; }' })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 4; this.mesh.visible = false; this.mesh.name = 'walks'; this.mesh.userData.fine = false; scene.add(this.mesh);
  }
  /** 'path' | 'shade' | null; k 0..1 how strong; reach: metres round [e, n] that are drawn. */
  show(mode, k = 1, at = null, reach = 1e5, t = 0) { this.mesh.visible = !!mode && k > 0; this.u.k.value = k; this.u.mode.value = mode === 'shade' ? 1 : 0; this.u.t.value = t; if (at) this.u.from.value.set(at[0], -at[1], reach); else this.u.from.value.z = 1e5; }
}
