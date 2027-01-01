// The old Kambala ground: banks, flooded field, lanes, start, finish and what was put up round them for the day. A drawing only; nothing here moves.
// INVENTED PLAY after films of 2007 to 2011 (docs/KAMBALA.md). Sizes are read by eye from the films: ESTIMATED.
import * as THREE from 'three';
import { Kit } from '../../kit.js';
import { plantKit } from '../../plantkit.js';
import { rr, rnd, pick, setSeed, getSeed, noise } from '../../textures.js';
import { place } from '../../reveal.js';
import { groundHeight } from '../../terrain.js';
import { Signs } from '../../route/signs.js';
import { slope } from '../../route/parts.js';
import { at, uv, YAW, BOX, POND, WATER, RAMP } from './field.js';
import { matting } from './matting.js';
import { water, mirrored } from './water.js';

const ss = THREE.MathUtils.smoothstep, mix = THREE.MathUtils.lerp, each = (n, f) => { for (let i = 0; i < n; i++) f(i); };

/** Height of the land round the field, taken from today's ground at the two long sides and smoothed. */
const RIM = (() => { let T = null; const N = 68; return (u, v) => {
  if (!T) { const raw = [-0.6, 44].map((V) => Array.from({ length: N + 1 }, (_, i) => groundHeight(...at(i * 2, V)))); T = raw.map((L) => L.map((_, i) => { let s = 0, w = 0; for (let j = Math.max(0, i - 3); j <= Math.min(N, i + 3); j++) { s += L[j]; w++; } return s / w; })); }
  const x = Math.max(0, Math.min(N - 0.001, u / 2)), i = Math.floor(x), f = x - i, a = mix(T[0][i], T[0][i + 1], f), b = mix(T[1][i], T[1][i + 1], f); return mix(a, b, ss(v, 0, 44)); }; })();
const rough = (u, v) => (noise(u * 0.31 + 40, v * 0.31 + 9, 256) - 0.5) * 0.3 + (noise(u * 1.3 + 7, v * 1.3 + 3, 256) - 0.5) * 0.1;

/** The ground of the memory: banks round the water, a ramp of mud in front of the lanes. */
export function height(u, v) {
  const land = RIM(u, v), bed = WATER - 0.4, edge = Math.min(u - POND.u0, POND.u1 - u, v - POND.v0, POND.v1 - v) + rough(u * 0.7, v * 0.7) * 2.2;
  let h = mix(land + 0.03 + Math.max(0, rough(u, v)) * 0.5, bed, ss(edge, -2.1, 1.3)); // a bank about one metre high, slanting
  const lane = ss(v, RAMP.v0 - 2.4, RAMP.v0) * (1 - ss(v, RAMP.v1, RAMP.v1 + 2.4)) * (1 - ss(u, 26, 36)); if (lane > 0) h = mix(h, mix(land - 0.05, WATER - 0.35, ss(u, RAMP.to, RAMP.from)) + rough(u * 1.7, v * 1.7) * 0.28, lane);
  const rim = Math.min(u, BOX.u1 - u, v, BOX.v1 - v); if (rim < 0.8) h = mix(land + 0.025, h, ss(rim, 0, 0.8)); return h;
}
export const heightAt = (e, n) => { const [u, v] = uv(e, n); return u >= 0 && u <= BOX.u1 && v >= 0 && v <= BOX.v1 ? height(u, v) : groundHeight(e, n); };

/** Trodden earth: the colours stand in the shape, the clods and hoof marks are worked out where one looks, so that no pebbles repeat. */
const soil = () => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96 }); m.userData = { key: 'kambala-earth', patch(sh) {
  sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
    float kbA=rvN(vec3(vRW.x*2.1,vRW.y*3.,vRW.z*2.1)), kbB=rvN(vec3(vRW.x*9.,vRW.y*9.,vRW.z*9.)), kbC=rvN(vec3(vRW.x*34.,vRW.y*34.,vRW.z*34.)); diffuseColor.rgb*=(.66+.3*kbA+.24*kbB+.18*kbC); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.72,.7,.66),smoothstep(.6,.74,kbB)*.6);`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
    { float H=kbA*.05+kbB*.028+kbC*.006*(1.-smoothstep(4.,16.,length(vViewPosition))); vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition), r1=cross(sy,normal), r2=cross(normal,sx); float d=dot(sx,r1); vec3 gr=sign(d)*(dFdx(H)*r1+dFdy(H)*r2); normal=normalize(abs(d)*normal-gr*(1.-smoothstep(14.,50.,length(vViewPosition)))); }`);
} }; return m; };

function* earth(mat) {
  const st = 0.7, NU = Math.round(BOX.u1 / st), NV = Math.round(BOX.v1 / st), W = NV + 1, pos = new Float32Array((NU + 1) * W * 3), tex = new Float32Array((NU + 1) * W * 2), col = new Float32Array((NU + 1) * W * 3), idx = [], c = new THREE.Color(), q = new THREE.Color();
  for (let i = 0; i <= NU; i++) { for (let j = 0; j <= NV; j++) {
    const u = i / NU * BOX.u1, v = j / NV * BOX.v1, k = i * W + j, h = height(u, v), [e, n] = at(u, v), wet = 1 - ss(h, WATER - 0.02, WATER + 0.5), big = noise(u * 0.16 + 3, v * 0.16 + 5, 256), small = noise(u * 1.1, v * 1.1 + 50, 256), land = RIM(u, v), up = ss(h, land - 0.32, land - 0.02);
    pos.set([e, h, -n], k * 3); tex.set([e, n], k * 2);
    c.set('#8d6c4c').lerp(q.set('#6f4f36'), big * 0.8); // trodden earth
    c.lerp(q.set('#56652f'), up * ss(big * 0.6 + small * 0.4, 0.34, 0.5) * 0.9 * (u < 22 && v > 5 && v < 24 ? 0.15 : 1)); // grass that came through again
    c.lerp(q.set('#5f6034'), ss(h, WATER + 0.02, WATER + 0.12) * (1 - ss(h, WATER + 0.22, WATER + 0.55)) * 0.55 * small * 1.5); // green line above the water
    c.lerp(q.set('#403023'), wet * 0.86); if (u < RAMP.from + 2 && v > RAMP.v0 - 2 && v < RAMP.v1 + 2) c.lerp(q.set('#54402c'), 0.75 * (1 - ss(u, 0, 6)) * 0.5 + 0.35);
    col.set([c.r, c.g, c.b], k * 3); if (i < NU && j < NV) idx.push(k, k + W, k + 1, k + 1, k + W, k + W + 1);
  } if (i % 24 === 23) yield null; }
  const g = new THREE.BufferGeometry(); for (const [n, a, s] of [['position', pos, 3], ['uv', tex, 2], ['color', col, 3]]) g.setAttribute(n, new THREE.BufferAttribute(a, s)); g.setIndex(idx); g.computeVertexNormals();
  const m = place(new THREE.Mesh(g, mat), 'street', { cast: false }); m.name = 'kambala-earth'; return m;
}

/** An umbrella of eight coloured panels on a stick. */
function umbrella(k, x, y, z, r, colors) {
  k.tube('metal', [[x, y - 2.1, z], [x, y + 0.12, z]], 0.018, '#b9bcc0', 6);
  each(8, (i) => { const a = i / 8 * Math.PI * 2, b = (i + 1) / 8 * Math.PI * 2, P = [], I = [], n = 5, R = (t) => [r * t, -0.5 * r * t * t * 0.95]; for (let q = 0; q <= n; q++) { const [d, h] = R(q / n); for (const w of [a, (a + b) / 2, b]) { const dip = w === (a + b) / 2 ? 0.965 : 1; P.push(x + Math.cos(w) * d * dip, y + h, z + Math.sin(w) * d * dip); } } for (let q = 0; q < n; q++) for (let w = 0; w < 2; w++) { const p = q * 3 + w; I.push(p, p + 1, p + 3, p + 1, p + 4, p + 3, p, p + 3, p + 1, p + 1, p + 3, p + 4); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); const flat = g.toNonIndexed(); flat.computeVertexNormals(); k.add('paint', flat, colors[i % colors.length]); });
}
/** Two grey horns on a pole, as at every fair. */
function horns(k, u, v, H, faces) {
  const [e, n] = at(u, v), h = height(u, v); k.frame(e, h, n, YAW); k.tube('paint', [[0, -0.5, 0], [0.04, H * 0.5, 0.02], [0, H, 0]], 0.06, '#7a6148', 7, 0.045);
  for (const [a, y] of faces) { const L = [[0.03, 0], [0.045, 0.12], [0.08, 0.26], [0.15, 0.38], [0.27, 0.47], [0.29, 0.48], [0.28, 0.475], [0.14, 0.375], [0.05, 0.2]].map(([r, z]) => new THREE.Vector2(r, z)), g = new THREE.LatheGeometry(L, 20); g.rotateX(Math.PI / 2 + 0.12); g.rotateY(a); g.translate(Math.sin(a) * 0.12, H - 0.25 - y, Math.cos(a) * 0.12); const b = g.clone(); b.setIndex([...g.index.array].map((_, i, A) => A[i - i % 3 + [0, 2, 1][i % 3]])); b.computeVertexNormals(); k.add('metal', g, '#a9b0b4'); k.add('metal', b, '#8d9498'); k.box('metal', -0.09, H - 0.36 - y, -0.1, 0.18, 0.2, 0.18, '#6f767a'); }
  k.tube('dark', [[0, H - 0.4, 0], [0.12, H * 0.5, 0.06], [0.05, 0.1, 0.05]], 0.008, '#222', 4);
}
/** A platform of rough poles and boards at the edge of the water, for judges or a camera. */
function platform(k, u, v, w, d, up, shades) {
  const [e, n] = at(u, v), base = WATER + up; k.frame(e, base, n, YAW); const c = () => pick(['#7d6546', '#6b553b', '#8c7352', '#5d4a34']);
  for (const x of [0, w / 2, w]) for (const z of [0, d]) k.tube('paint', [[x + rr(-0.05, 0.05), -up - 0.6, z], [x, 0.02, z]], 0.05, c(), 7, 0.042);
  for (const z of [0, d]) k.tube('paint', [[-0.2, -0.06, z], [w + 0.2, -0.05, z]], 0.045, c(), 6); for (const x of [0, w]) k.tube('paint', [[x, -up * 0.8, 0], [x, -0.1, d]], 0.03, c(), 5); k.tube('paint', [[0, -up * 0.85, 0], [w * 0.5, -0.1, 0]], 0.03, c(), 5);
  for (let z = -0.1; z < d + 0.05; z += 0.2) k.box('wood', -0.15 + rr(-0.08, 0.05), 0, z, w + 0.3 + rr(-0.06, 0.12), 0.035, 0.185, pick(['#a58a63', '#937850', '#b39a72', '#8a7150']));
  for (const [x, z, col] of shades) umbrella(k, x, 2.15 + rr(0, 0.12), z, 0.95, col); return [e, base, n];
}
/** A cloth on poles above everybody's heads. */
function banner(k, S, u, v, H, w, h, turn, o) { const [e, n] = at(u, v); k.frame(e, height(u, v), n, YAW + turn); for (const x of [-0.06, w + 0.06]) k.tube('paint', [[x, -0.4, 0], [x + 0.05, H / 2, 0.02], [x, H + 0.35, 0]], 0.045, pick(['#8f7a55', '#7c6747']), 6, 0.035); S.add(k.m, 0, H - h, 0.05, w, h, { ...o, unlit: true, sharp: 2 }); const m = k.m.clone().multiply(new THREE.Matrix4().makeTranslation(w, 0, 0)).multiply(new THREE.Matrix4().makeRotationY(Math.PI)); S.add(m, 0, H - h, 0.05, w, h, { ...o, unlit: true, sharp: 2 }); }
/** Roof of plaited leaves on poles with a coloured valance, a table and chairs under it. */
function pandal(k, u, v, w, d, turn) {
  const [e, n] = at(u, v), h = height(u, v), H = 2.75; k.frame(e, h, n, YAW + turn); for (let x = 0; x <= w + 0.01; x += w / 3) for (const z of [0, d]) k.tube('paint', [[x, -0.4, z], [x + rr(-0.05, 0.05), H + (z ? 0 : 0.35), z]], 0.05, pick(['#8a7350', '#75603f']), 6);
  for (let x = -0.3; x < w + 0.2; x += 0.62) for (let q = 0; q < 5; q++) slope(k, 'verge', x + rr(-0.05, 0.05), x + 0.7, H + 0.42 - q * 0.085, -0.3 + q * (d + 0.6) / 5, H + 0.35 - (q + 1) * 0.085 + 0.03, -0.3 + (q + 1) * (d + 0.6) / 5 + 0.12, 0.035, pick(['#b99a66', '#a5854f', '#c8ab78', '#94763f']));
  for (let x = 0, i = 0; x < w; x += 0.4, i++) for (const z of [d + 0.02]) k.box('sheet', x, H - 0.42 + 0.05 * Math.sin(i * 1.4), z, 0.4, 0.42, 0.012, i % 2 ? '#c9302a' : '#e6b92f');
  k.box('sheet', w * 0.18, 0, d * 0.55, w * 0.6, 0.76, 0.7, '#b52a3a'); k.box('sheet', w * 0.17, 0.76, d * 0.54, w * 0.62, 0.015, 0.74, '#d98f9c'); for (let i = 0; i < 6; i++) chair(k, w * 0.12 + i * w * 0.13, d * 0.2 + rr(-0.1, 0.1), rr(-0.25, 0.25), pick(['#b3252b', '#a82329', '#e3e1da']));
}
function chair(k, x, z, a, c) { const m = k.m; k.m = m.clone().multiply(new THREE.Matrix4().makeTranslation(x, 0, z)).multiply(new THREE.Matrix4().makeRotationY(a)); for (const p of [-0.2, 0.2]) for (const q of [-0.2, 0.2]) k.tube('paint', [[p * 1.15, 0, q * 1.15], [p, 0.42, q]], 0.018, c, 5); k.box('paint', -0.22, 0.42, -0.22, 0.44, 0.03, 0.44, c); k.box('paint', -0.22, 0.45, -0.25, 0.44, 0.42, 0.03, c, [-0.14, 0, 0]); for (const p of [-0.24, 0.21]) k.box('paint', p, 0.6, -0.22, 0.03, 0.03, 0.4, c); k.m = m; }
/** A branch with a fork, peeled and whitewashed. They stood in the banks all round the field. */
function fork(k, u, v, lean) { const [e, n] = at(u, v), h = height(u, v), H = rr(0.6, 0.95); k.frame(e, h, n, YAW + rr(-0.5, 0.5)); const c = pick(['#efece2', '#e6e2d6', '#f4f1e8']), o = lean * 0.25; k.tube('paint', [[0, -0.3, 0], [0.02, H * 0.5, o * 0.5], [0, H, o]], 0.035, c, 6, 0.03); for (const s of [-1, 1]) k.tube('paint', [[0, H - 0.03, o], [s * rr(0.16, 0.24), H + 0.16, o * 1.2], [s * rr(0.36, 0.55), H + rr(0.26, 0.42), o * 1.5]], 0.028, c, 6, 0.016); if (rnd() < 0.4) k.tube('paint', [[0, H * 0.8, o], [rr(-0.1, 0.1), H + 0.35, o]], 0.02, c, 5, 0.012); }
/** House of laterite under a roof of red tiles, as they stand round the field in the films. */
function house(k, u, v, w, d, H, turn, c) {
  const [e, n] = at(u, v), h = height(u, v) - 0.05; k.frame(e, h, n, YAW + turn); k.box(c.mat || 'laterite', 0, -0.6, -d, w, H + 0.6, d, c.wall); k.box('conc', -0.08, -0.6, -d - 0.08, w + 0.16, 0.9, d + 0.16, '#8c7b6b');
  const R = d * 0.36, o = 0.7; for (const s of [1, -1]) slope(k, 'tile', -o, w + o, H - 0.28, s > 0 ? o : -d - o, H + R, -d / 2, 0.09, c.roof); for (const x of [0, w - 0.12]) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([x, H, 0, x, H + R - 0.1, -d / 2, x, H, -d, x + 0.12, H, 0, x + 0.12, H, -d, x + 0.12, H + R - 0.1, -d / 2], 3)); g.setIndex([0, 1, 2, 3, 4, 5]); g.computeVertexNormals(); k.add('plaster', g, c.wall); } k.tube('tile', [[-o, H + R + 0.09, -d / 2], [w + o, H + R + 0.09, -d / 2]], 0.09, c.roof, 6);
  for (let x = 1; x < w - 1; x += 2.3) { k.box('dark', x, 1.05, -0.02, 0.9, 1.05, 0.05, '#2b2420'); for (let q = 0; q <= 4; q++) k.box('wood', x + q * 0.215, 1.05, 0.03, 0.04, 1.05, 0.03, '#5d3f2c'); } k.box('dark', w / 2 - 0.5, 0.2, -0.01, 1, 2, 0.05, '#3a2a20');
}

/** Everything as one group. A generator, so that it can be built a little at a time while somebody walks up to the crowd. */
export function* groundSteps(mats) {
  const was = getSeed(); setSeed(20111204); const root = new THREE.Group(); root.name = 'kambala'; const k = new Kit(mats), S = new Signs(), P = plantKit(root, mats, heightAt, true);
  root.add(yield* earth(soil())); const W = water(); root.add(W.mesh); yield null;
  root.add(matting(k)); yield null;
  // whitewashed forks on the four banks
  for (let u = 26; u < POND.u1; u += rr(4.6, 7)) { fork(k, u, POND.v0 - rr(0.1, 0.7), -1); } for (let u = 16; u < POND.u1; u += rr(4.6, 7)) fork(k, u, POND.v1 + rr(0.1, 0.7), 1); for (let v = 6; v < POND.v1; v += rr(4, 6)) fork(k, POND.u1 + rr(0.1, 0.6), v, 0);
  // platforms for the judges on the road side, a small one for a camera on the far bank
  platform(k, 41, 5.4, 3.2, 1.7, 1.15, [[0.8, 0.9, ['#e8a020', '#e8641e']], [2.4, 0.8, ['#f0c22c', '#ea7a1e']]]); platform(k, 86, 37, 1.9, 1.5, 1.05, []);
  horns(k, 57, 1.6, 4.3, [[0.5, 0], [-0.7, 0.55]]); horns(k, 97, 1.4, 4.1, [[-0.4, 0], [0.9, 0.5]]); horns(k, 60, 38.6, 4.2, [[2.7, 0], [3.7, 0.5]]); horns(k, 14, 27, 4.2, [[1.2, 0]]);
  // start: two strips of white cloth with red letters between poles, a saffron flag; finish: the big banner, a roof of leaves beside it
  const red = { bg: '#f1eee6', fg: '#c4202a' }, turn = -Math.PI / 2; banner(k, S, 114.4, 9, 3.3, 5.4, 0.62, turn + Math.PI, { ...red, t: 'ಕದ್ರಿ ಕಂಬಳ' }); banner(k, S, 114.4, 16.4, 3.3, 5.4, 0.62, turn + Math.PI, { ...red, t: 'ಸುಸ್ವಾಗತ' }); banner(k, S, 3.2, 6.6, 4.1, 6.6, 1, turn + Math.PI, { bg: '#e0561c', fg: '#fff6d8', t: 'ಶ್ರೀ ಕದ್ರಿ ಕಂಬಳ' });
  for (const [u, v] of [[113.6, 7.2], [114.6, 23.4], [4, 24.6]]) { const [e, n] = at(u, v); k.frame(e, height(u, v), n, YAW); k.tube('paint', [[0, -0.3, 0], [0, 4.6, 0]], 0.03, '#a08a62', 6, 0.02); const g = new THREE.PlaneGeometry(1, 0.62, 8, 3), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i) + 0.5, y = a.getY(i); a.setXYZ(i, x + 0.02, 4.2 + y * (1 - x * 0.75) - x * x * 0.12, 0.09 * Math.sin(x * 7)); } g.computeVertexNormals(); const b = g.clone(); b.setIndex([...g.index.array].map((_, i, A) => A[i - i % 3 + [0, 2, 1][i % 3]])); b.computeVertexNormals(); k.add('sheet', g, '#e8701c'); k.add('sheet', b, '#e8701c'); }
  pandal(k, 2.2, 33.6, 7.2, 3.6, turn + Math.PI); yield null;
  // ropes that keep people off the banks
  for (const [v, a, b] of [[POND.v0 - 1.5, 24, 108], [POND.v1 + 1.6, 18, 108]]) { let p = null; for (let u = a; u <= b; u += 4.2) { const V = v + rr(-0.12, 0.12), [e, n] = at(u, V), h = height(u, V); k.frame(); k.tube('paint', [[e, h - 0.3, -n], [e + rr(-0.05, 0.05), h + 0.92, -n]], 0.028, pick(['#7b6446', '#6a5439']), 6, 0.022); const q = [e, h + 0.84, -n]; if (p) k.tube('dark', [p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 0.14, (p[2] + q[2]) / 2], q], 0.009, '#d8bd4a', 4); p = q; } } yield null;
  // behind the start: houses of laterite, palms and old trees, where the high flats stand today
  house(k, 123.5, 36, 9.5, 6.4, 3.1, turn, { wall: '#ffd9c4', roof: '#b98f7d' }); house(k, 121.8, 22.5, 7.8, 5.6, 2.9, turn, { mat: 'plaster', wall: '#e9e0cc', roof: '#c79c87' }); house(k, 124.4, 12, 8.4, 5.6, 3, turn, { wall: '#f0c4ae', roof: '#a98474' }); yield null;
  for (const [u, v, H] of [[119.4, 13, 15], [118.6, 25, 17], [121, 38.6, 16], [131, 17, 18], [130, 30, 17], [120.6, 4.2, 13], [132.4, 7, 16]]) { const [e, n] = at(u, v); P.palm(e, n, H, [rr(-1.4, 1.4), rr(-1.6, 0.4)], 4.2, 26, 'coconut'); }
  for (const [kind, u, v, H] of [['mango', 117.8, 35.4, 11], ['jackfruit', 132, 24, 12], ['mango', 131.5, 2.6, 12], ['mango', 132, 39, 13], ['jackfruit', 118.4, 2.4, 9], ['mango', 76, 53, 10], ['jackfruit', 86, 55, 11], ['mango', 95, 51, 12], ['mango', 104, 55, 11], ['jackfruit', 112, 50, 10], ['mango', 121, 54, 13]]) { const [e, n] = at(u, v); P.plant(kind, e, n, H); yield null; }
  // green along the banks, as in the films of 2008
  for (let u = 27; u < 110; u += rr(1.5, 3.4)) { const v = rr(0.5, 1.3), [e, n] = at(u, v); if (rnd() < 0.5) P.shrub(e, n, rr(0.22, 0.42), pick(['broad', 'fine']), 20, rr(0.9, 1.2)); } for (let u = 6; u < 116; u += rr(1.4, 2.8)) { const [e, n] = at(u, 40.2 + rr(-0.5, 0.6)); P.shrub(e, n, rr(0.5, 1.1), pick(['broad', 'fine', 'banana', 'vine']), 26, rr(0.8, 1.1)); }
  for (let u = 64; u < 134; u += rr(1.6, 2.6)) { const [e, n] = at(u, rr(55, 56.6)); P.shrub(e, n, rr(1.5, 2.4), pick(['broad', 'fine', 'banana']), 60, rr(1, 1.4)); } yield null;
  each(1100, () => { const u = rr(2, 122), s = rnd() < 0.5, v = s ? rr(0.2, POND.v0 - 0.5) : rr(POND.v1 + 0.5, 46), [e, n] = at(u, v); if (u > 22 || v > 24) P.tuft(e, n, rr(0.12, 0.3)); }); yield null;
  yield* k.steps(root, 'street'); S.build(root, 'street'); yield* P.flushSteps(); mirrored(root); W.mesh.layers.set(0); setSeed(was);
  return { root, water: W, dispose() { W.dispose(); root.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); for (const m of [o.material].flat()) m.dispose(); } }); } };
}
