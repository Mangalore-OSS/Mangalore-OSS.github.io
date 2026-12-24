// City Centre mall: the escalators. Seven pairs, one above the other in the two wells, one more pair up to the fifth floor, and the long pair from there to the roof. MEASURED: width of a pair and black steps between steel and glass (A, B, W 4:12); ESTIMATED: slope 30 degrees, the usual one, and that the upper ones stand exactly above the lower.
// They run: the left one of each pair carries up, the other down (W). The steps are one instanced mesh, moved by the clock; the walker is carried by src/places/citycentre.join.js.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ESC, world } from './citycentre.in.data.js';
import { floor, askew, hexa, C, BASE } from './citycentre.kit.js';
import { box, paint } from '../kit.js';
import { PAIRS, BELTS, BELT, climb, spot } from './citycentre.ways.js';

const COMB = 0.5; // plate at each end from under which the steps come
export function* escalators(k) {
  for (const p of PAIRS) { p.turn ? askew(k, p.turn.o, p.turn.d) : floor(k); const end = k.open('escalator', { name: `escalator.${p.floor}.${p.turn ? 'long' : p.id.endsWith('up') ? 'up' : p.x < 29.6 ? 'west' : 'east'}` }), W = ESC.wide, x0 = p.x - W / 2, lane = BELT.wide, L = [x0 + 0.3, x0 + W - 0.3 - lane];
    const slope = (x, w, lo, hi, mat, c, e = 0) => hexa(k, mat, [[x, p.y0 + lo, -p.a + e], [x + w, p.y0 + lo, -p.a + e], [x + w, p.y0 + hi, -p.a + e], [x, p.y0 + hi, -p.a + e]], [[x, p.y1 + lo, -p.b], [x + w, p.y1 + lo, -p.b], [x + w, p.y1 + hi, -p.b], [x, p.y1 + hi, -p.b]], c);
    for (const x of L) for (const [a, b, y, q] of [[p.u0, p.u0 + COMB, p.y0, 1], [p.u1 - COMB, p.u1, p.y1, 0]]) { k.box('ccsteel', x, y - 0.06, -b, lane, 0.078, b - a, '#6f7376'); k.box('ccwall', x, y + 0.012, q ? -b : -a - 0.07, lane, 0.009, 0.07, '#c9a02c'); for (const [c, d, v] of q ? [[b, p.a, p.y0]] : [[p.b, a, p.y1]]) k.box('ccgloss', x, v - 0.3, -d, lane, 0.1, d - c, '#1c1d1f'); }
    // truss below, steel skirts, panes, black handrails that turn round at the ends
    slope(x0, W, -0.72, -0.24, 'ccgloss', p.turn ? '#2a2830' : '#b9b6b0'); for (const x of [x0, L[0] + lane, L[1] - 0.18, x0 + W - 0.3]) { const w = x === x0 || x === x0 + W - 0.3 ? 0.3 : 0.18; slope(x, w, -0.26, 0.28, 'ccsteel', '#9ea3a6'); for (const [a, b, y] of [[p.u0 - 0.1, p.a, p.y0], [p.b, p.u1 + 0.1, p.y1]]) k.box('ccsteel', x, y - 0.05, -b, w, 0.33, b - a, '#9ea3a6'); }
    for (const x of [L[0] - 0.07, L[0] + lane + 0.07, L[1] - 0.07, L[1] + lane + 0.07]) { slope(x - 0.006, 0.012, 0.28, 0.93, 'ccpane', '#9fb9b4'); for (const [a, b, y] of [[p.u0, p.a, p.y0], [p.b, p.u1, p.y1]]) k.box('ccpane', x - 0.006, y + 0.28, -b, 0.012, 0.65, b - a, '#9fb9b4');
      const Y = 0.96, turn = (u, y, s) => Array.from({ length: 7 }, (_, i) => { const a = Math.PI * i / 6; return [x, y + Y - 0.36 + Math.cos(a) * 0.36, -(u + s * Math.sin(a) * 0.36)]; }), P = [...turn(p.u0, p.y0, -1).reverse(), [x, p.y0 + Y, -p.a], [x, p.y1 + Y, -p.b], ...turn(p.u1, p.y1, 1)]; for (let i = 1; i < P.length; i++) k.tube('ccgloss', [P[i - 1], P[i]], 0.038, '#141416', 6); }
    end(); yield null; }
  void C;
}
/** The running steps of all belts. */
export function steps(root, M) {
  const D = 0.36, R = 0.21, W = BELT.wide - 0.012, bits = [paint(box(W, R + 0.1, D), '#232427').translate(0, -(R + 0.1) / 2, 0), paint(box(W, 0.008, 0.03), '#b79a45').translate(0, 0.002, D / 2 - 0.016)]; for (let i = 0; i < 9; i++) bits.push(paint(box(0.012, 0.004, D - 0.05), '#3b3d41').translate(-W / 2 + (i + 0.5) * W / 9, 0.001, -0.012));
  const g = mergeGeometries(bits.map((q) => (q.index ? q.toNonIndexed() : q))), m = M.ccgloss.clone(); m.userData = { ...M.ccgloss.userData }; const B = BELTS.map(({ p, way, x }) => { const at = (u) => world(...spot(p, x, u)), [e, n] = at(0), [e1, n1] = at(1), from = p.u0 + COMB - D / 2, long = p.u1 - p.u0 - 2 * COMB + D; return { p, way, e, n, de: e1 - e, dn: n1 - n, from, N: Math.ceil(long / D), long: Math.ceil(long / D) * D, last: p.u1 - COMB + D / 2, turn: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(-(e1 - e), n1 - n)) }; });
  const I = new THREE.InstancedMesh(g, m, B.reduce((s, b) => s + b.N, 0)), X = new THREE.Matrix4(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), none = new THREE.Vector3(1e-4, 1e-4, 1e-4), flat = BELT.speed * Math.cos(Math.PI / 6); I.name = 'escalator steps'; I.frustumCulled = false; I.castShadow = false; I.receiveShadow = false;
  const put = (t) => { let i = 0; for (const b of B) { const shift = ((t * flat * b.way) % D + D) % D; for (let j = 0; j < b.N; j++) { const u = b.from + j * D + shift; I.setMatrixAt(i++, X.compose(v.set(b.e + b.de * u, BASE + climb(b.p, u) - (u < b.p.u0 + COMB || u > b.p.u1 - COMB ? 0.05 : 0), -(b.n + b.dn * u)), b.turn, u > b.last ? none : one)); } } I.instanceMatrix.needsUpdate = true; };
  put(0); I.onBeforeRender = () => put(performance.now() / 1000); root.add(I);
}
