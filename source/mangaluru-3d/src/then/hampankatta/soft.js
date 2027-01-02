// Shared by everything thin or soft in this old view: a small builder for strips and tubes, and the material of leaves and cloth, through which the sun shines a little.
import { recipe } from '../ready.js';
import * as THREE from 'three';
import { LEAN } from '../../lean.js';
import { fewer } from '../slim.js';

export const lerp = THREE.MathUtils.lerp, ss = THREE.MathUtils.smoothstep, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2;
export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(a[0], a[1], a[2]), unit = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
/** Turn v about the axis k (one long) by a. */
export const spin = (v, k, a) => { const c = Math.cos(a), s = Math.sin(a), x = cross(k, v), d = dot(k, v) * (1 - c); return [v[0] * c + x[0] * s + k[0] * d, v[1] * c + x[1] * s + k[1] * d, v[2] * c + x[2] * s + k[2] * d]; };
const C = new THREE.Color();
export const rgb = (hex, k = 1) => { C.set(hex); return [C.r * k, C.g * k, C.b * k]; };

/** Corners with normal, colour and two free numbers (uv). */
export class Sheet {
  constructor() { this.P = []; this.N = []; this.C = []; this.U = []; this.I = []; }
  get n() { return this.P.length / 3; }
  v(p, n, c, u = 0, w = 0) { this.P.push(p[0], p[1], p[2]); this.N.push(n[0], n[1], n[2]); this.C.push(c[0], c[1], c[2]); this.U.push(u, w); return this.P.length / 3 - 1; }
  quad(a, b, c, d) { this.I.push(a, b, c, a, c, d); }
  /** A blade through the points P, W[i] half as broad there, lying across the directions S[i]. colour(i / last) -> [r, g, b]. bow: how far its normals lean outwards. Ends in a tip where W is 0. */
  blade(P, W, S, colour, bow = 0.3) {
    let a = -1, b = -1; const n = P.length; for (let i = 0; i < n; i++) { const d = unit(sub(P[Math.min(n - 1, i + 1)], P[Math.max(0, i - 1)])), s = S.length > 3 || Array.isArray(S[0]) ? S[Math.min(i, S.length - 1)] : S, m = unit(cross(s, d)), c = colour(i / (n - 1)), t = i / (n - 1);
      if (W[i] < 1e-4) { const q = this.v(P[i], m, c, 0.5, t); if (a >= 0) this.I.push(a, b, q); a = b = -1; continue; }
      const l = this.v(add(P[i], s, -W[i]), unit(add(m, s, -bow)), c, 0, t), r = this.v(add(P[i], s, W[i]), unit(add(m, s, bow)), c, 1, t); if (a >= 0) this.quad(a, b, r, l); a = l; b = r; } }
  /** A round stem through the points P with radii R. u: round, w: metres along it. */
  stem(P, R, sides, colour, { flat = 1, bump = null, up = [0.31, 0.12, 0.94] } = {}) {
    if (LEAN.on) sides = Math.max(3, Math.round(sides * 0.55));
    let far = 0, was = -1, x0 = null; const n = P.length; for (let i = 0; i < n; i++) { const d = unit(sub(P[Math.min(n - 1, i + 1)], P[Math.max(0, i - 1)])), x = unit(cross(x0 || up, d)), y = cross(d, x); x0 = cross(d, x); x0 = y; if (i) far += len(sub(P[i], P[i - 1])); const k = this.n;
      for (let j = 0; j <= sides; j++) { const a = j / sides * TAU, m = add([x[0] * Math.cos(a), x[1] * Math.cos(a), x[2] * Math.cos(a)], y, Math.sin(a) * flat), r = R[i] * (bump ? bump(j % sides / sides, far) : 1); this.v(add(P[i], m, r), unit(m), colour(i / (n - 1), j / sides), j / sides, far); if (was >= 0 && j) this.quad(was + j - 1, was + j, k + j, k + j - 1); } was = k; } }
  /** A closed pebble: radii r round p. */
  ball(p, r, nu, nv, colour) { if (LEAN.on) { nu = Math.max(5, Math.round(nu * 0.6)); nv = Math.max(3, Math.round(nv * 0.6)); } const k = this.n; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const t = i / nu * TAU, f = j / nv * Math.PI, d = [Math.sin(f) * Math.sin(t), Math.cos(f), Math.sin(f) * Math.cos(t)]; this.v([p[0] + d[0] * r[0], p[1] + d[1] * r[1], p[2] + d[2] * r[2]], unit([d[0] / r[0], d[1] / r[1], d[2] / r[2]]), colour(d), i / nu, j / nv); if (i && j) { const q = k + j * (nu + 1) + i; this.quad(q - nu - 2, q - 1, q, q - nu - 1); } } }
  get tris() { return this.I.length / 3; }
  done() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.U, 2)); g.setIndex(this.I); return g; }
}

/** What of the sun comes through a thin thing lit from its other side. directLight still holds the sun with its shadow after the loop over the lamps. */
/** Even edges of shadow on people and cloth: twenty dots for every pixel in place of five, for the pattern of five shows on folds, and wide, for the sun is a disc: a leaf ten metres up throws an edge some ten centimetres soft (the patch of a material runs after src/reveal.js has written out the code of the shadows). */
export const EVEN = (code) => code.replace(/shadow = \(\s*texture\( shadowMap, vec3\( shadowCoord\.xy \+ vogelDiskSample\( 0, 5, phi \)[\s\S]*?\) \* 0\.2;/, 'shadow = 0.0; for ( int i = 0; i < 20; i ++ ) shadow += texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( i, 20, phi ) * radius * 2.6, shadowCoord.z ) ); shadow /= 20.0;');
export const THROUGH = (rgbk) => `#include <lights_fragment_begin>
  #if NUM_DIR_LIGHTS > 0
    reflectedLight.directDiffuse+=directLight.color*diffuseColor.rgb*${rgbk === 'uThrough' ? rgbk : `vec3(${rgbk.map((v) => v.toFixed(3)).join()})`}*max(dot(-geometryNormal,directLight.direction),0.)*.3183;
  #endif`;
/** Leaves: green light through them, a gloss on the upper side, a slow movement in the wind. key: a name for the program. wind: metres at a point one metre from the middle of the piece. */
export const leafMaterial = recipe('leaf', (key, { through = [0.9, 1, 0.25], rough = 0.5, wind = 0.012, color = '#ffffff' } = {}) => {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: rough, color, envMapIntensity: 0.85 }); m.name = key;
  const one = LEAN.bare, W = one ? ['uWind', 'uWind*.7'] : [wind.toFixed(4), (wind * 0.7).toFixed(4)]; /* in the small world of a phone all leaves are one program that is told its numbers, for every program costs a sixth of a second */
  m.userData = { key: one ? 'then-any-leaf' : key, patch(sh) { if (one) { sh.uniforms.uWind = { value: wind }; sh.uniforms.uThrough = { value: new THREE.Vector3(...through) }; sh.vertexShader = 'uniform float uWind;\n' + sh.vertexShader; sh.fragmentShader = 'uniform vec3 uThrough;\n' + sh.fragmentShader; }
    sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        { vec3 wp=instanceMatrix[3].xyz; float far=length(position), g=sin(uTime*.83+wp.x*.21+wp.z*.17)+.6*sin(uTime*1.9+wp.x*.9+wp.y*.7+far*1.3); transformed.y+=${W[0]}*g*far; transformed.z+=${W[1]}*far*sin(uTime*1.3+wp.z*.8+far); }
      #endif`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_begin>', THROUGH(one ? 'uThrough' : through)); } };
  return m;
});
/** Many of one shape: M = [[matrix, [r, g, b]] ...]. */
export function many(geo, mat, M, name) { M = fewer(M, name); const I = new THREE.InstancedMesh(geo, mat, M.length), c = new THREE.Color(); M.forEach(([m, q], i) => { I.setMatrixAt(i, m); I.setColorAt(i, c.setRGB(...q)); }); I.computeBoundingSphere(); I.name = name; return I; }
const O = new THREE.Object3D(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), B = new THREE.Matrix4();
/** A matrix that puts a shape at p with its x along `x` and its y as near to `y` as that allows. */
export function placed(p, x, y, s = 1) { X.set(...x).normalize(); Z.crossVectors(X, Y.set(...y)).normalize(); Y.crossVectors(Z, X); B.makeBasis(X, Y, Z); O.quaternion.setFromRotationMatrix(B); O.position.set(...p); Array.isArray(s) ? O.scale.set(...s) : O.scale.setScalar(s); O.updateMatrix(); return O.matrix.clone(); }
