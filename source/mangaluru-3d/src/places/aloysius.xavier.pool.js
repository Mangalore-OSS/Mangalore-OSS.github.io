// The swimming pool, its house, the stands below the retaining wall and the forecourt at the lower gate. Where each measurement comes from: aloysius.xavier.data.js. Frame unless said otherwise: x = u, y = height above the deck, z = -v.
// NOT SHOWN clearly by any picture looked at: the far end beyond the small cabin, the whole of the shed to the north-east, the north-east end of the house. On the newest [sat] rows of solar panels stand over the house and the deck; no picture shows them from below, so they are not drawn.
import * as THREE from 'three';
import { prism, bush } from '../route/shape.js';
import { ART } from '../route/art.js';
import { text } from '../buildings.js';
import { rr } from '../textures.js';
import { YAW, world } from './aloysius.area.js';
import { LANE, POOL as Q, TURN, POOLMID, poolAt } from './aloysius.xavier.data.js';
import { side, pane, thin, face, rail, barrel, tint, redpot } from './aloysius.xavier.tools.js';

const YEL = '#fbefb9', DEEP = '#e8d89c', GRANITE = '#24262a', NAVY = '#2b3a8c';
Object.assign(ART, {
  xavierswim(x, W, h) { text(x, 'ST. ALOYSIUS COLLEGE', W / 2, h * 0.24, h * 0.24, NAVY, 'Poppins', 700); text(x, 'Swimming Pool', W / 2, h * 0.68, h * 0.42, NAVY, 'Poppins', 700); },
  xaviercrest(x, W, h) { x.fillStyle = '#c94b57'; x.beginPath(); x.moveTo(W * 0.1, h * 0.08); x.lineTo(W * 0.9, h * 0.08); x.lineTo(W * 0.9, h * 0.6); x.quadraticCurveTo(W * 0.86, h * 0.84, W * 0.5, h * 0.96); x.quadraticCurveTo(W * 0.14, h * 0.84, W * 0.1, h * 0.6); x.fill(); x.fillStyle = '#f0ecee'; x.fillRect(W * 0.18, h * 0.42, W * 0.64, h * 0.12); x.fillStyle = '#3c5fae'; x.fillRect(W * 0.18, h * 0.58, W * 0.64, h * 0.18); },
  xavieryoga(x, W, h) { x.fillStyle = '#3a3f9c'; x.fillRect(0, 0, W, h); text(x, 'ST ALOYSIUS COLLEGE (AUTONOMOUS)', W / 2, h * 0.27, h * 0.18, '#f3f3f6', 'Poppins', 700); text(x, 'YOGA CENTRE', W / 2, h * 0.68, h * 0.42, '#f3f3f6', 'Poppins', 700); },
  xavierclock(x, W, h) { x.fillStyle = '#e9e4b4'; x.beginPath(); x.arc(W / 2, h / 2, h * 0.49, 0, 7); x.fill(); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; text(x, String(i || 12), W / 2 + Math.sin(a) * h * 0.37, h / 2 - Math.cos(a) * h * 0.37, h * 0.13, '#26262a', 'Poppins', 600); } x.lineWidth = h * 0.03; x.strokeStyle = '#26262a'; for (const [a, l] of [[0.75, 0.2], [2.7, 0.3]]) { x.beginPath(); x.moveTo(W / 2, h / 2); x.lineTo(W / 2 + Math.sin(a) * h * l, h / 2 - Math.cos(a) * h * l); x.stroke(); } },
  // black plaques with lines of names: the names are left out on purpose
  xavierplaque(x, W, h) { x.fillStyle = '#1f2023'; x.fillRect(0, 0, W, h); x.fillStyle = '#8b8b8d'; for (let i = 0; i < 16; i++) x.fillRect(W * 0.12, h * (0.07 + i * 0.056), W * (0.45 + 0.3 * Math.abs(Math.sin(i * 7.3))), h * 0.014); },
  xavierneon(x, W, h) { x.fillStyle = '#eef0f0'; x.fillRect(0, 0, W, h); text(x, 'NEON', W / 2, h * 0.38, h * 0.42, '#e07b2f', 'Poppins', 800); text(x, 'AQUA CENTRE', W / 2, h * 0.8, h * 0.18, '#2c6aa8', 'Poppins', 700); },
});
const frame = (k) => { const p = world(...POOLMID); return k.frame(p[0], LANE, p[1], YAW + TURN); }, wallAt = (k, a, b) => side(k, poolAt(...a), poolAt(...b), LANE);

/** A basin with depth: tiled floor and sides, the lines on its floor, clear water a hand below the edge. ESTIMATED: depth, one level from end to end. (Marked by the project owner, 2026-12-23: it was a flat sheet one could walk on.) */
function water(k, root) {
  frame(k); const [u0, u1] = Q.u, [v0, v1] = Q.v, D = Q.deep, t = 0.2; k.box('acp', u0, -D - 0.1, -v1, u1 - u0, 0.1, v1 - v0, '#4fb3d9'); for (const [x, z, w, d] of [[u0 - t, -v1 - t, u1 - u0 + 2 * t, t], [u0 - t, -v0, u1 - u0 + 2 * t, t], [u0 - t, -v1, t, v1 - v0], [u1, -v1, t, v1 - v0]]) k.box('acp', x, -D - 0.1, z, w, D - 0.1, d, '#5cbbdd');
  { const g = new THREE.PlaneGeometry(u1 - u0, v1 - v0).rotateX(-Math.PI / 2).translate((u0 + u1) / 2, -0.11, -(v0 + v1) / 2).applyMatrix4(k.m), m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#1f9fd4', transparent: true, opacity: 0.5, roughness: 0.08, metalness: 0, depthWrite: false })); m.name = 'pool-water'; m.renderOrder = 1; root.add(m); }
  for (let i = 1; i < 10; i++) { const v = v0 + 2.5 * i; k.box('paint', u0 + 2, -D, -v - 0.125, 46, 0.012, 0.25, '#0d4f68'); for (const u of [u0 + 2, u1 - 2.25]) k.box('paint', u, -D, -v - 0.5, 0.25, 0.024, 1, '#0d4f68'); }
  // white grating all round, dark tiles inside it
  for (const [x, z, w, d] of [[u0 - 0.45, -v1 - 0.45, u1 - u0 + 0.9, 0.45], [u0 - 0.45, -v0, u1 - u0 + 0.9, 0.45], [u0 - 0.45, -v1, 0.45, v1 - v0], [u1, -v1, 0.45, v1 - v0]]) { k.box('conc', x, -0.2, z, w, 0.2, d, '#e2e0d6'); const long = w > d, n = Math.round((long ? w : d) / 0.32); for (let i = 0; i < n; i++) k.box('dark', long ? x + w * i / n : x + 0.06, 0.001, long ? z + 0.06 : z + d * i / n, long ? 0.05 : w - 0.12, 0.012, long ? d - 0.12 : 0.05, '#77766f'); }
  for (const [x, z, w, d] of [[u1 - 0.03, -v1, 0.03, v1 - v0], [u0, -v1, 0.03, v1 - v0], [u0, -v1, u1 - u0, 0.03], [u0, -v0 - 0.03, u1 - u0, 0.03]]) k.box('panel', x, -0.34, z, w, 0.3, d, '#2c4a52'); // dark tiles at the water line
  for (const [u, v, o] of [[15, v0, 1], [15, v1, -1], [-18, v0, 1], [-18, v1, -1]]) for (const q of [0, 0.5]) k.tube('metal', [[u + q, 0, -(v - o * 0.7)], [u + q, 0.75, -(v - o * 0.55)], [u + q, 0.78, -(v - o * 0.1)], [u + q, -0.1, -(v + o * 0.25)]], 0.022, '#d5d9db', 6);
  const s = Q.small; k.box('acp', s.u[0], -0.1, -s.v[1], s.u[1] - s.u[0], 0.09, s.v[1] - s.v[0], '#2a9bc9'); for (const v of s.v) k.box('conc', s.u[0] - 0.3, -0.1, -v - 0.15, s.u[1] - s.u[0] + 0.6, 0.12, 0.3, '#e2e0d6'); for (const u of s.u) k.box('conc', u - 0.15, -0.1, -s.v[1], 0.3, 0.12, s.v[1] - s.v[0], '#e2e0d6');
}
/** Deck of narrow grey strips with two red bands along the house. [pool] */
function* deck(k) {
  frame(k); const [u0, u1] = Q.u, [v0, v1] = Q.v, H = Q.house, G = '#93877e', put = (a, b, c, d) => k.box('conc', a, -0.25, -d, b - a, 0.245, d - c, G);
  put(-31, u0 - 0.45, Q.stand, 34); put(u0 - 0.45, u1 + 0.45, Q.stand, v0 - 0.45); put(u0 - 0.45, 15.7, v1 + 0.45, 34); put(15.7, u1 + 0.45, v1 + 0.45, 23.7); put(u1 + 0.45, H.u[0] + 0.6, Q.stand, 23.7); put(15.7, 41, 30.3, 34); put(33.3, 41, 23.7, 30.3); put(H.u[0] + 0.6, 41, H.v[1], 23.7); put(H.u[0] + 0.6, H.u[1], Q.back, H.v[0]);
  for (const [a, b] of [[25.75, 26.65], [28.1, 28.85]]) k.box('conc', a, -0.003, -v1 - 6, b - a, 0.013, v1 - Q.stand + 6, '#9a7065'); yield null;
  const n = Math.round((H.u[0] - 25.5) / 0.2); for (let i = 1; i < n; i++) k.box('dark', 25.5 + 0.2 * i, 0.012, -20, 0.012, 0.004, 37, '#6f655e'); for (let v = -16; v < 20; v += 1.8) k.box('dark', 25.5, 0.012, -v, 5.2, 0.004, 0.02, '#6a605a'); for (let u = -24; u < 25; u += 0.4) k.box('dark', u, 0, 12.98, 0.012, 0.004, 4.2, '#7c726a');
  // forecourt between the house and the gate, then the bay of interlocking blocks at the foot of the steps [lane]
  prism(k, 'conc', [[H.u[1], -Q.greywall[0][1]], [40.2, -14.85], [44.5, -2.55], [46.5, 3.6], [48.7, 8.7], [49.2, 11.9], [42.5, 12.8], [42.5, 18.8], [H.u[1], 18.6]], -0.25, 0, '#8f8178'); for (let u = 37.9; u < 47; u += 0.22) { const a = u < 40.2 ? -15 : -14.85 + (u - 40.2) * 2.86, b = u < 42.5 ? 18 : 12.4; k.box('dark', u, 0, a, 0.013, 0.004, b - a, '#6a5f58'); } prism(k, 'cobble', [[46.6, 3.6], [55, 3], [55, 12.2], [49.2, 11.9], [48.7, 8.7]], -0.25, -0.005, '#e8e0db');
  yield null;
}
/** Stands: three long concrete steps under the tall concrete wall; the wall goes down in steps towards the far end. [pool] */
function* stands(k, P) {
  frame(k); const z0 = -Q.stand, z1 = -Q.back; for (let i = 0; i < 3; i++) { k.box('conc', -17.4, 0, z0 + i * 0.6, 44.8, 0.42 * (i + 1), z1 - z0 - i * 0.6, i % 2 ? '#abaeb6' : '#b4b6bd'); k.box('conc', -17.4, 0.42 * (i + 1), z0 + i * 0.6 - 0.02, 44.8, 0.02, 0.08, '#c5c6c9'); }
  // retaining wall with the marks of its boards; at the far end lighter concrete turns in towards the water and steps down [pool]
  for (const [p, q, h, c] of [[[27.4, -19.3], [43, -19.3], 7.4, '#c6c9d2'], [[-17.4, -19], [27.4, -19], 7.2, '#c6c9d2'], [[-28, -16.8], [-17.4, -19], 7.2, '#cfcdc6'], [[-28, -12.4], [-28, -16.8], 6.9, '#c4c2bb'], [[-28, -7.7], [-28, -12.4], 5.9, '#cfcdc6'], [[-28, -2.6], [-28, -7.7], 2.9, '#cbc9c2']]) {
    const L = wallAt(k, p, q); k.box('conc', 0, -0.5, -0.45, L, h + 0.5, 0.45, c); for (let y = 1.2; y < h; y += 1.2) k.box('dark', 0, y, 0.004, L, 0.014, 0.01, '#80859a'); for (let x = 2.4; x < L - 0.5; x += 2.4) k.box('dark', x, 0.4, 0.004, 0.014, h - 0.4, 0.01, '#8c90a0');
  }
  yield null; for (let i = 0; i < 26; i++) { const u = -8 + i * 1.95, [e, n] = world(...poolAt(u, Q.back - rr(1.2, 3))); bush(P, e, LANE + 7.2, n, rr(1, 1.6), { h: rr(1.6, 2.8), kind: i % 4 === 3 ? 'broad' : 'banana', N: 16, size: 1 }); if (i % 6 === 0) yield null; }
}
/** The yellow house: upper storey over a band of low windows, way through it in the middle. */
function* house(k, S, P) {
  const H = Q.house, [u0, u1] = H.u, [v0, v1] = H.v, L = v1 - v0, o = H.over, T = H.top, G = { frame: '#d6d9da', glass: '#3a4a50' }, x = (v) => v1 - v;
  // side to the pool; x runs from the north-east end
  wallAt(k, [u0, v1], [u0, v0]); const way = [x(2.4), x(-1.4)], up = [[x(1.9), x(-1.05)], [x(-1.4), x(-4.6)]], strip = [[x(-1.6), x(-4.4)], [x(-4.6), x(-7.2)], [x(6.6), x(3.4)], [x(9.8), x(7)]], doors = [[x(-7.4), x(-10.6)], [x(12), x(10.8)]];
  thin(k, 'plaster', [0, L], [0, o], [[way[0], 0, way[1], 2.7], ...strip.map(([a, b]) => [a, 2.2, b, 2.62]), ...doors.map(([a, b]) => [a, 0.15, b, 2.2])], YEL, -0.35); thin(k, 'plaster', [0, x(-7.6)], [o, T], up.map(([a, b]) => [a, 3.35, b, 5.6]), YEL); k.box('plaster', x(-7.6), o, -0.3, L - x(-7.6), 0.65, 0.3, YEL); k.box('plaster', x(-7.6), T - 0.75, -0.3, L - x(-7.6), 0.75, 0.3, YEL); k.box('plaster', L - 0.3, o, -0.3, 0.3, T - o, 0.3, YEL); k.box('plaster', 0, o - 0.02, -0.35, L, 0.1, 0.35, DEEP);
  for (const [a, b] of up) pane(k, a, 3.35, b - a, 2.25, -0.14, { nx: 3, ...G, bars: 11 }); for (const [a, b] of strip) pane(k, a, 2.2, b - a, 0.42, -0.5, { nx: 2, frame: '#8f8a72', glass: '#20272a' }); for (const [a, b] of doors) pane(k, a, 0.15, b - a, 2.05, -0.5, { nx: 2, frame: '#9fb0b8', glass: '#5d7480' });
  // open balcony at the south-west end of the upper storey
  rail(k, [[x(-7.6), o + 0.65, -0.15], [L - 0.3, o + 0.65, -0.15]], { h: 0.55, bars: [0.5, 1], c: '#6d6f70', gap: 1.4 }); k.box('plaster', x(-7.6), o, -3, L - x(-7.6), 0.15, 2.7, DEEP); k.box('plaster', x(-7.6), o, -3.1, L - x(-7.6), T - o, 0.12, '#c9cfd0'); k.box('plaster', x(-7.6) - 0.1, o, -3, 0.2, T - o, 3, YEL);
  // box window on the north-east half [pool]
  k.box('plaster', 1.2, 4.1, 0, 4.4, 0.16, 0.9, YEL); k.box('plaster', 1.2, 5.9, 0, 4.4, 0.16, 0.9, YEL); for (const q of [1.2, 5.44]) k.box('plaster', q, 4.1, 0, 0.16, 1.96, 0.9, YEL); pane(k, 1.36, 4.9, 4.08, 0.95, 0.03, { nx: 4, ...G });
  // way through: glass doors, granite steps with a red mat, clock, black plaques, bins
  k.box('plaster', way[0], 2.7, -1.5, way[1] - way[0], 0.05, 1.5, DEEP); for (const q of [way[0] - 0.05, way[1]]) k.box('plaster', q, 0, -1.5, 0.05, 2.72, 1.2, YEL); pane(k, way[0], 0.3, 3.8, 2.15, -1.4, { nx: 3, ...G }); k.box('plaster', way[0], 2.45, -1.42, 3.8, 0.3, 0.06, YEL); k.box('panel', way[0] - 0.1, 0, -1.45, 4, 0.16, 1.55, GRANITE); k.box('panel', way[0], 0, -1.45, 3.8, 0.3, 0.5, GRANITE); k.box('plaster', way[0] + 0.05, 0.162, -0.7, 3.6, 0.02, 0.6, '#b03a36');
  S.add(k.m, way[1] - 0.05, 2.12, -0.33, 0.62, 0.62, { art: 'xavierclock', clear: true, unlit: true }); for (let i = 0; i < 6; i++) S.add(k.m, x(-2.2) + i * 0.74, 0.75, -0.33, 0.72, 1.2, { art: 'xavierplaque', unlit: true }); for (const [i, c] of [[0, '#4a5a9a'], [1, '#3f9a72'], [2, '#a03f55']]) { k.box('paint', x(-3) + i * 0.62, 0.3, -0.1, 0.5, 0.62, 0.42, c); k.box('acp', x(-3) + i * 0.62 - 0.02, 0.92, -0.12, 0.54, 0.2, 0.46, '#b9c0bd'); } k.box('metal', x(-3) - 0.05, 0.25, 0.05, 1.9, 0.05, 0.05, '#26282a');
  yield null;
  // side to the forecourt [lane]; x runs from the south-west end
  wallAt(k, [u1, v0], [u1, v1]); const y = (v) => v - v0, p = [y(-1.3), y(2.4)], z = -0.55, low = [[y(-12.9), y(-8.4)], [y(-8), y(-2.2)], [y(6.4), y(10.4)], [y(10.6), y(15)]];
  thin(k, 'plaster', [0, L], [0, o], [[p[0], 0, p[1], 2.7], ...low.map(([a, b]) => [a, 2.05, b, 2.55])], YEL, z); for (const [a, b] of low) pane(k, a, 2.05, b - a, 0.5, z - 0.15, { nx: Math.round((b - a) / 1.5), frame: '#7d7862', glass: '#1d2325' });
  const uw = [[p[0] + 0.05, p[1] - 0.05], [y(4.4), y(7.1)], [y(7.4), y(11)], [y(11.3), y(14.8)]]; thin(k, 'plaster', [0, L], [o, T], uw.map(([a, b]) => [a, 3.5, b, 5.75]), YEL); k.box('plaster', 0, o - 0.03, z, L, 0.1, -z, DEEP); for (const [i, [a, b]] of uw.entries()) pane(k, a, 3.5, b - a, 2.25, -0.14, { nx: i ? 1 : 3, ...G, glass: ['#3a4a50', '#4b565c', '#8fb9b4', '#8fb9b4'][i], bars: i ? 0 : 10 }); for (const a of [p[0] - 0.35, p[1] + 0.05]) k.box('plaster', a, o, 0, 0.3, T - o, 0.12, YEL);
  S.add(k.m, 1.7, 3.35, 0.05, 6.4, 1.55, { art: 'xavierswim', clear: true, unlit: true }); S.add(k.m, 4.3, 4.95, 0.05, 1, 1.35, { art: 'xaviercrest', clear: true, unlit: true }); S.add(k.m, y(5.2), 5.85, 0.14, 4, 0.85, { art: 'xavieryoga', unlit: true }); k.box('metal', y(5.2) - 0.03, 5.82, 0.02, 4.06, 0.91, 0.1, '#4a4d8c');
  k.tube('metal', [[p[0] - 0.5, 3.1, 0], [p[0] - 0.55, 3.6, 0.35]], 0.03, '#8b8778', 6); k.box('acp', p[0] - 0.66, 3.58, 0.28, 0.2, 0.06, 0.42, '#6f6c62', [-0.5, 0, 0]);
  // porch: granite floor, glass, boards on both cheeks, plaque, shoe rack with its blue sheet, pots
  k.box('panel', p[0], 0, -2.1, 3.7, 0.12, 2.1, GRANITE); k.box('plaster', p[0], 2.68, -2.1, 3.7, 0.06, 1.6, DEEP); for (const q of [p[0] - 0.05, p[1]]) k.box('plaster', q, 0, -2.1, 0.05, 2.72, 1.55, YEL); pane(k, p[0], 0.12, 3.7, 2.2, -2.05, { nx: 3, ...G }); k.box('plaster', p[0], 2.32, -2.08, 3.7, 0.38, 0.06, YEL); S.add(k.m, p[0] + 0.5, 0.2, -1.96, 1.1, 0.75, { art: 'xavierneon', unlit: true }); for (const q of [0.45, 1.35, 2.2]) redpot(k, P, p[0] + q, 0.12, -1.65, 0.5, 'broad', { N: 10, h: 1 });
  k.box('plaster', p[0] - 0.7, 1.05, z, 0.6, 1.3, 0.05, '#2f2a4c'); k.box('plaster', p[0] - 0.7, 2.35, z, 0.6, 0.2, 0.05, '#d3c14a'); k.box('plaster', p[1] + 0.12, 1.25, z, 0.6, 1, 0.05, '#2b2d30'); for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) k.box('paint', p[1] + 0.17 + i * 0.27, 1.32 + j * 0.22, z + 0.05, 0.22, 0.18, 0.012, '#d9d3c0'); S.add(k.m, y(-4.1), 0.95, z + 0.06, 1.05, 0.95, { art: 'xavierplaque', unlit: true });
  { const a = y(-8.2), w = 5.4; for (let i = 0; i <= 4; i++) for (const q of [0.05, 0.42]) k.box('metal', a + w * i / 4, 0, z + q, 0.035, 1, 0.035, '#1f2022'); for (const h of [0.2, 0.45, 0.7]) k.box('metal', a, h, z + 0.05, w, 0.02, 0.4, '#232426'); face(k, 'sheet', [[a - 0.1, 1.08, z], [a + w + 0.1, 1.08, z], [a + w + 0.1, 0.98, z + 0.6], [a - 0.1, 0.98, z + 0.6]], '#3f7fcb', 0.02); for (let i = 0; i < 16; i++) k.box('dark', a + 0.3 + i * 0.32, [0.22, 0.47, 0.72][i % 3], z + 0.12, 0.2, 0.08, 0.26, ['#22252b', '#8d8f92', '#a33a3a', '#2f4f7a'][i % 4]); }
  yield null;
  // ends and roof
  for (const [a, b] of [[[u0, v0], [u1, v0]], [[u1, v1], [u0, v1]]]) { const l = wallAt(k, a, b); thin(k, 'plaster', [0, l], [0, T], [], YEL); k.box('plaster', 0, o - 0.1, 0, l, 0.1, 0.06, DEEP); } frame(k); k.box('conc', u0 + 0.1, T - 0.5, -v1 + 0.1, u1 - u0 - 0.2, 0.16, L - 0.2, '#a8a294'); for (const [a, b, c, d] of [[u0, u1, v0, v0 + 0.2], [u0, u1, v1 - 0.2, v1], [u0, u0 + 0.2, v0 + 0.2, v1 - 0.2], [u1 - 0.2, u1, v0 + 0.2, v1 - 0.2]]) k.box('plaster', a, T, -d, b - a, 0.08, d - c, DEEP);
  yield null;
}
/** Gate, walls and the low house at the lower end of the steps [lane]; cabin at the far end, shed and planted strip to the north-east [pool]. */
function* edges(k, P) {
  frame(k); const bars = (a, b, h) => { const L = wallAt(k, a, b); for (const y of [0.12, h * 0.68, h - 0.02]) k.box('metal', 0, y, -0.03, L, 0.07, 0.06, '#c9cdcf'); const n = Math.round(L / 0.115); for (let i = 0; i <= n; i++) k.box('metal', L * i / n, 0.1, -0.015, 0.035, h + 0.12, 0.03, '#d3d6d8'); for (const x of [0, L - 0.12]) k.box('metal', x, 0, -0.07, 0.12, h + 0.18, 0.14, '#bfc4c7'); frame(k); };
  bars(Q.gate[0], Q.gate[1], 1.85); bars([38.2, 20.2], [38.2, 16.9], 1.9); { const [u, v] = Q.post; k.box('plaster', u - 0.35, 0, -v - 0.3, 0.7, 1.75, 0.6, '#cfcb9f'); k.box('paint', u - 0.37, 1.25, -v - 0.15, 0.02, 0.42, 0.3, '#2c3a78'); }
  for (let i = 1; i < Q.greywall.length; i++) { const L = wallAt(k, Q.greywall[i], Q.greywall[i - 1]); k.box('plaster', 0, 0, -0.2, L, 1.35, 0.2, '#9a9ca2'); k.box('plaster', -0.02, 1.35, -0.24, L + 0.04, 0.07, 0.28, '#7c7e84'); k.box('plaster', 0, 1.42, -0.2, Math.min(3.4, L), 0.28, 0.2, '#9a9ca2'); }
  // rubble wall beside the steps and the pier of stone against the concrete wall
  { const [p0, p1, p2, p3] = Q.stone; let L = wallAt(k, p0, p1); k.box('coursed', 0, 0, 0, L, 5.6, 1.2, '#d8d2c6'); L = wallAt(k, p1, p2); k.box('coursed', -0.2, 0, -0.5, 3.2, 5.6, 0.5, '#d8d2c6'); k.box('coursed', 3, 0, -0.5, 2.4, 3.2, 0.5, '#cbc6ba'); k.box('laterite', 3, 3.2, -0.48, 2.4, 1.2, 0.46, '#a47a66'); k.box('coursed', 5.4, 0, -0.5, L - 5.4, 3, 0.5, '#cbc6ba'); k.tube('paint', [[3.4, 0, 0.1], [3.4, 2.6, 0.1]], 0.06, '#c3c7c8', 7); L = wallAt(k, p2, p3); k.box('coursed', 0, 0, -0.5, 0.9, 2.65, 0.5, '#cbc6ba'); k.box('coursed', 0.9, 0, -0.5, 0.75, 2.15, 0.5, '#cbc6ba'); k.box('conc', 0.88, 2.15, -0.52, 0.8, 0.1, 0.54, '#a9a69d'); }
  yield null;
  // low house with a hipped tile roof behind the grey wall [lane] [tower]: only its roof and the top of its wall are seen
  frame(k); { const [a, b, c, d] = [47.5, 60, 4, 15], e = 2.3, r = 4.6, m = (c + d) / 2; k.box('plaster', a + 0.6, -0.5, -d + 0.6, b - a - 1.2, e + 0.7, d - c - 1.2, '#cfc9ba'); const A = tint('#a8543e'), B = tint('#9a4c39'); face(k, 'tile', [[a, e, -c], [b, e, -c], [b - 4, r, -m], [a + 4, r, -m]], A); face(k, 'tile', [[a, e, -d], [b, e, -d], [b - 4, r, -m], [a + 4, r, -m]], B); face(k, 'tile', [[a, e, -c], [a, e, -d], [a + 4, r, -m]], A); face(k, 'tile', [[b, e, -c], [b, e, -d], [b - 4, r, -m]], B); k.tube('plaster', [[a + 4, r + 0.04, -m], [b - 4, r + 0.04, -m]], 0.11, '#8a4636', 5); }
  k.box('plaster', -31, 0, -5, 3, 2.8, 5.2, '#e3dfa8'); k.box('conc', -31.3, 2.8, -5.3, 3.6, 0.16, 5.8, '#c9c59a'); k.box('conc', -31.2, -0.4, -22, 0.2, 1.6, 40, '#9aa0ae');
  // shed: pink wall between red-brown piers, round sheet roof
  { const { u, v } = Q.shed, l = wallAt(k, [u[0], v[0]], [u[1], v[0]]); k.box('plaster', 0, -0.5, -0.25, l, 4, 0.25, '#dba690'); for (let i = 0; i <= 9; i++) k.box('plaster', (l - 0.5) * i / 9, -0.5, 0, 0.5, 3.9, 0.16, '#a3503f'); for (let i = 0; i < 9; i++) k.box('dark', l * i / 9 + 0.9, 2.1, 0.005, l / 9 - 1.2, 0.8, 0.02, '#4b4440'); k.box('sheet', -0.6, 3.3, -0.4, l + 1.2, 0.05, 1.8, '#b9bcb6', [0.16, 0, 0]); const w = wallAt(k, [u[1], v[0]], [u[1], v[1]]); barrel(k, 'sheet', [-0.5, 3.5], [w + 0.5, 3.5], 3.4, 0.6, -l - 0.6, '#b3a894', { n: 14, sides: '#dba690' }); k.box('plaster', 0, -0.5, -0.25, w, 4.05, 0.25, '#dba690'); }
  yield null; frame(k); k.box('conc', -26, -0.1, -36.2, 60, 0.75, 0.2, '#9aa3b4'); for (let i = 0; i < 34; i++) { const [e, n] = world(...poolAt(-25 + i * 1.75, 35 + rr(-0.6, 0.6))); P.shrub(e, n, i % 6 === 2 ? 1.5 : rr(0.4, 0.8), ['broad', 'fine', 'vine'][i % 3], 14); if (i % 8 === 0) yield null; }
}
export function* pool({ kb, S, P, root }) { water(kb, root); yield null; yield* deck(kb); yield* stands(kb, P); yield* house(kb, S, P); yield* edges(kb, P); }
