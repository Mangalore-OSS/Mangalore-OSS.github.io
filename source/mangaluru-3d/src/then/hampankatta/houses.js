// The row of houses: at the right a higher one with a second, lower roof before it, at the left three along the street to the bazaar, one behind the other. The thatched one between them is in thatch.js.
// The corners of the roofs are dots of the photograph, set at the distance that gives them the size of a house (field.js). Walls, doors and what stands under the eaves: seen as light and dark only, the rest GUESSED.
import { recipe } from '../ready.js';
import * as THREE from 'three';
import { Kit } from '../../kit.js';
import { stream } from '../../people/mesh.js';
import { at, ground, AXES } from './field.js';
import { tiler } from './tiles.js';
import { under } from './thatch.js';
import { beyondSteps } from './beyond.js';

const go = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), by = (p, v, k, h = 0) => [p[0] + v[0] * k, p[1] + v[1] * k, p[2] + h];

/** Old boards, upright, a hand and a half broad, grey-brown, with gaps, grain and nail heads; worked out from the metres of the wall. */
const boards = recipe('boards', () => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 }); m.userData = { key: 'then-boards', patch(sh) { sh.vertexShader = 'varying vec2 vTk;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vTk=uv;'); sh.fragmentShader = 'varying vec2 vTk;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  float pk=vTk.x/.19, pi=floor(pk), pf=fract(pk), gap=smoothstep(0.,.045,pf)*smoothstep(1.,.955,pf), gr=rvN(vec3(vTk.x*95.+pi*17.,vTk.y*3.2+pi*5.,pi)), g2=rvN(vec3(vTk.x*24.+pi*9.,vTk.y*.9,pi*3.)), tone=rvN(vec3(pi*7.3,2.,5.)); diffuseColor.rgb*=(.55+.75*tone)*(.68+.4*gr)*(.78+.35*g2)*(.25+.75*gap); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.33)))*1.1,.35);`)
  .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  { float H=(gap*.006+gr*.0012)*(1.-smoothstep(12.,34.,length(vViewPosition))); vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition), r1=cross(sy,normal), r2=cross(normal,sx); float dt=dot(sx,r1); vec3 gq=sign(dt)*(dFdx(H)*r1+dFdy(H)*r2); normal=normalize(max(abs(dt),1e-9)*normal-gq); }`); } }; return m; });
/** Round posts: grain and cracks along the stem, a little dust at the foot. */
const poles = recipe('poles', () => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.94 }); m.userData = { key: 'then-poles', patch(sh) { sh.vertexShader = 'varying vec3 vLp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vLp=position;'); sh.fragmentShader = 'varying vec3 vLp;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  float gr=rvN(vLp*vec3(120.,4.,120.)), g2=rvN(vLp*vec3(31.,1.7,31.)+4.); diffuseColor.rgb*=(.5+.62*gr)*(.62+.6*g2);`); } }; return m; });
export function* houseSteps(root, mats0) {
  const mats = { ...mats0, board: boards(), pole: poles() };
  const k = new Kit(mats), T = tiler(), r = stream(66), G = ground, { A, B } = AXES;
  /** A wall from a to b [u, d], as one stands before it, left to right. y0, y1: above the ground at a. */
  const wall = (mat, a, b, y0, y1, c, t = 0.14, z = 0) => { k.frame(a[0], G(a[0], a[1]) + y0, a[1], Math.atan2(b[1] - a[1], b[0] - a[0])); k.box(mat, 0, 0, z - t, Math.hypot(b[0] - a[0], b[1] - a[1]), y1 - y0, t, c); };
  const face = (mat, P, c) => { const p = P.map(([u, d, h]) => [u, h, -d]), pos = []; for (let i = 1; i < p.length - 1; i++) pos.push(...p[0], ...p[i], ...p[i + 1], ...p[0], ...p[i + 1], ...p[i]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(pos.flatMap((_, i) => (i % 3 ? [] : [pos[i], pos[i + 1]])), 2)); g.computeVertexNormals(); k.frame(); k.add(mat, g, c); };
  const post = (p, top, w = 0.06, c = '#8c7156') => { const g = G(p[0], p[1]); k.frame(p[0], g, p[1]); k.tube('pole', [[0, -0.2, 0], [r.range(-0.03, 0.03), (top - g) / 2, 0], [0, top - g, 0]], w, c, 7, w * 0.88); }, beam = (a, b, w = 0.05, c = '#7d644b') => { k.frame(); k.tube('wood', [[a[0], a[2], -a[1]], [(a[0] + b[0]) / 2, (a[2] + b[2]) / 2 - 0.03, -(a[1] + b[1]) / 2], [b[0], b[2], -b[1]]], w, c, 6); };
  /** Boards or laths with gaps, before something dark. */
  const laths = (a, b, y0, y1, c, step = 0.13, wide = 0.05) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); k.frame(a[0], G(a[0], a[1]), a[1], Math.atan2(b[1] - a[1], b[0] - a[0])); for (let x = 0.03; x < L - 0.03; x += step * r.range(0.9, 1.12)) k.box('board', x, y0, 0.02, wide, y1 - y0 - r.range(0, 0.03), 0.03, c); k.box('wood', 0, y1 - 0.04, 0.01, L, 0.06, 0.05, c); };

  // ---- at the right: the bigger house
  { const E1 = at(523, 256, 18), E2 = go(E1, at(662, 261.5, 19.2), 2.35), R1 = at(492, 222, 21.4), R2 = go(R1, at(662, 228.5, 22.6), 2.1), back = (p, q) => [2 * q[0] - p[0], 2 * q[1] - p[1], p[2]], F1 = back(E1, R1), F2 = back(E2, R2);
    T.slope([E1, E2, R2, R1], { sag: 0.07, tone: 1.12, old: 0.34 }); T.slope([F2, F1, R1, R2], { sag: 0.05 }); T.ridge(R1, R2);
    const v = [E2[0] - E1[0], E2[1] - E1[1]], l = Math.hypot(...v), x = v.map((q) => q / l), y = [-x[1], x[0]], P = (a, b) => [E1[0] + x[0] * a + y[0] * b, E1[1] + x[1] * a + y[1] * b]; // a metres along the front, b metres behind the edge of the roof
    // under the high roof a dark wall of boards, its end wall in the shade of the roof
    wall('board', P(0.25, 0.75), P(l - 0.4, 0.75), 0, 2.3, '#85694f', 0.16); for (let a = 0.35; a < l - 0.6; a += 0.31) { const p = P(a, 0.72); k.frame(p[0], G(...p) + 1.55, p[1], Math.atan2(x[1], x[0])); k.box('wood', 0, 0, -0.02, 0.035, 0.85, 0.05, '#5f4a38'); }
    wall('board', P(0.25, 6), P(0.25, 0.7), 0, 2.4, '#765c45', 0.16); face('board', [[...P(0.2, 0.6), 2.35], [...P(0.2, 6), 2.35], go(R1, F1, 0.02)], '#705742'); for (let i = 0; i < 9; i++) { const p = P(0.3 + i * 1.15, 0); beam([p[0], p[1], 2.44], [...P(0.3 + i * 1.15, 0.8), 2.62], 0.035); }
    // the second roof, low before the front, on posts; under its edge a strip of light boards, below it one looks into the dark
    const L1 = at(538, 296.5, 16.7), L2 = go(L1, at(588, 298.5, 17.1), 6.2), U1 = at(537, 283.5, 18.1), U2 = go(U1, at(588, 285.5, 18.5), 5.9); T.slope([L1, L2, U2, U1], { sag: 0.04, tone: 1.02, old: 0.45 });
    const q = (a, z = 0) => { const p = go(L1, L2, a); return [p[0] + y[0] * z, p[1] + y[1] * z]; }; for (const a of [0.03, 0.2, 0.36, 0.52, 0.68, 0.84, 0.98]) post(q(a, 0.12), 1.46 - a * 0.05); beam([...q(0, 0.12), 1.42], [...q(1, 0.12), 1.33], 0.045);
    wall('wood', q(0.02, 0.2), q(0.2, 0.2), 0.88, 1.22, '#a08a6c', 0.03); wall('wood', q(0.36, 0.2), q(0.52, 0.2), 0.92, 1.22, '#8c7455', 0.03); wall('plaster', q(0.02, 0.5), q(0.125, 0.5), 0, 1.3, '#cdbfa5', 0.12); wall('conc', q(0, 0.42), q(1, 0.42), -0.1, 0.24, '#cbb193', 0.3); wall('plaster', q(0.3, 0.6), q(0.44, 0.6), 0, 1.35, '#b7a68a', 0.12); wall('dark', q(0, 1.55), q(1, 1.55), 0, 1.7, '#1d1611', 0.1);
    for (let i = 0; i < 9; i++) { const p = q(r.range(0.15, 0.95), r.range(0.55, 0.95)), s = r.range(0.12, 0.24), g = new THREE.LatheGeometry([[0.5, 0], [0.9, 0.35], [1, 0.9], [0.8, 1.15], [0.62, 1.2]].map(([a, b]) => new THREE.Vector2(a * s, b * s)), 12); k.frame(p[0], G(...p) + 0.22, p[1]); k.add('paint', g, r.pick(['#6b3f2d', '#6f5638', '#84704f', '#43332a'])); } }
  yield null;

  // ---- at the corner of the street to the bazaar: a hipped roof, a corner towards us
  { const Q0 = at(212, 267.5, 20), Q1 = at(157, 272.5, 23.5), ap = at(236, 234.5, 22.8), Q3 = by(Q0, B, 4.7), Q2 = by(Q1, B, 4.7), ap2 = by(ap, B, 2.1, -0.02);
    T.slope([Q1, Q0, ap, ap], { tone: 1.16, old: 0.3 }); T.slope([Q0, Q3, ap2, ap], { tone: 0.94, old: 0.5 }); T.slope([Q3, Q2, ap2, ap2]); T.slope([Q2, Q1, ap, ap2]); for (const [a, b] of [[Q0, ap], [Q1, ap], [ap, ap2], [Q3, ap2], [Q2, ap2]]) T.ridge(a, b);
    const P = (a, b) => [Q0[0] + A[0] * a + B[0] * b, Q0[1] + A[1] * a + B[1] * b]; // a back along the street, b in from it
    wall('plaster', P(3.9, 0.42), P(0.35, 0.42), 1.55, 2.62, '#c9b897', 0.12); wall('dark', P(3.9, 0.6), P(0.35, 0.6), 0, 1.6, '#231a14', 0.12); wall('plaster', P(0.35, 0.42), P(0.35, 4.3), 0, 2.55, '#b9a684', 0.14); wall('plaster', P(3.9, 4.3), P(3.9, 0.42), 0, 2.5, '#a8957a', 0.14); wall('wood', P(0.33, 0.75), P(0.33, 1.7), 0.1, 1.75, '#54402f', 0.06);
    // the low roof along the street
    const a = at(142.5, 295, 22.6), b = at(207, 291.5, 18.9), c = at(209.5, 279.5, 19.5), d = at(149.5, 279.5, 23); T.slope([a, b, c, d], { tone: 1.05, old: 0.4 }); for (const t of [0.02, 0.35, 0.68, 0.97]) post(by(go(a, b, t), B, 0.1).slice(0, 2), 1.52 + t * 0.06); beam(by(a, B, 0.1, -0.05), by(b, B, 0.1, -0.05), 0.045); wall('conc', P(4, -0.35), P(0.2, -0.35), -0.1, 0.26, '#c7ab8d', 0.35); laths(P(3.6, 0.36), P(2.1, 0.36), 0.28, 1.4, '#7c664a'); }
  yield null;

  // ---- the next one along the street, its gable of dark boards towards us
  { const E0 = at(127.5, 266, 27), E1 = at(75, 272.5, 35), R0 = at(165, 241, 28.6), R1 = at(110, 247.5, 34.8), w = [0.853, 0.522], F0 = by(E0, w, 4.5), F1 = by(E1, w, 4.5), s = [-0.522, 0.853], P = (a, b) => [E0[0] + s[0] * a + w[0] * b, E0[1] + s[1] * a + w[1] * b];
    T.slope([E1, E0, R0, R1], { tone: 1.2, old: 0.3 }); T.slope([F0, F1, R1, R0]); T.ridge(R0, R1);
    face('board', [[...P(0.5, 0.35), 2.6], [...P(0.5, 4.2), 2.6], go(R0, R1, 0.03)], '#7a6049'); wall('board', P(0.5, 0.35), P(0.5, 4.2), 0, 2.9, '#866a50', 0.14); wall('dark', P(9, 0.5), P(0.5, 0.5), 0, 2.9, '#251b14', 0.14); laths(P(0.48, 0.35), P(0.48, 4.2), 0, 2.62, '#8d7055', 0.21, 0.185);
    const a = at(9, 307, 36.5), b = at(114, 290.5, 24.6), c = at(121, 278.5, 26.4), d = at(45, 277.5, 37.4); T.slope([a, b, c, d], { tone: 1.45, old: 0.7, sag: 0.1 }); for (let i = 0; i < 9; i++) { const p = by(go(a, b, 0.02 + i * 0.12), w, 0.12); post(p.slice(0, 2), go(a, b, 0.02 + i * 0.12)[2] - 0.02, 0.05); } beam(by(a, w, 0.12, -0.05), by(b, w, 0.12, -0.05), 0.045);
    wall('conc', P(9.5, -0.3), P(0.1, -0.3), -0.1, 0.3, '#c9ae90', 0.4); laths(P(3.4, 0.4), P(0.7, 0.4), 0.3, 1.5, '#8b7455', 0.12, 0.045); laths(P(7.2, 0.4), P(5.4, 0.4), 0.3, 1.5, '#6f5a42'); wall('plaster', P(5.2, 0.42), P(3.6, 0.42), 0.2, 1.7, '#cbbb9e', 0.08); }
  yield null;

  // ---- and at the far left a white gable end
  { const w = [-0.3, 0.954], ap = at(43.8, 252, 38.5), L0 = at(3.8, 274, 38), R0 = at(74, 272.5, 38), ap1 = by(ap, w, 9), L1 = by(L0, w, 9), R1 = by(R0, w, 9); T.slope([L1, L0, ap, ap1], { tone: 1, old: 0.5 }); T.slope([R0, R1, ap1, ap], { tone: 0.95 }); T.ridge(ap, ap1);
    const a = [L0[0] + 0.25, 38.45], b = [R0[0] - 0.25, 38.45], y = L0[2]; wall('plaster', a, b, 0, y - G(...a) + 0.05, '#ddd2bb', 0.2); face('plaster', [[a[0], 38.44, y - 0.02], [b[0], 38.44, y - 0.02], [ap[0], 38.44, ap[2] - 0.14]], '#ddd2bb'); wall('dark', [a[0] + 1.3, 38.42], [a[0] + 2.1, 38.42], 0, 1.7, '#3a2c22', 0.05); wall('wood', [a[0], 38.42], [b[0], 38.42], y - G(...a) - 0.05, y - G(...a) + 0.04, '#6e5a44', 0.03); }
  yield null; under(k); yield null;
  yield* k.steps(root, 'buildings'); yield* T.draw(root); yield null; const k2 = new Kit({ ...mats, board: boards(), pole: poles() }), T2 = tiler(9, true); yield* beyondSteps(root, k2, T2); yield* k2.steps(root, 'buildings'); yield* T2.draw(root); return T.count + T2.count;
}
