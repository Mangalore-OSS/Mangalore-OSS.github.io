// St Aloysius campus, part "road": St Aloysius College Road between Gate 1 and the chapel, the wooded bank on its west side, Patala Ground below. Where each measurement comes from: aloysius.campus.data.js.
// SEEN: both walls, the net, the bump, the tar, the trees over the fence, the red ground with its goals. ESTIMATED: heights to 0.2 m, where each trunk on the bank stands, what grows under the trees.
import * as THREE from 'three';
import { rr, rnd, pick } from '../textures.js';
import { on } from '../route/parts.js';
import { ART } from '../route/art.js';
import { text } from '../buildings.js';
import { inside, along, burns } from './aloysius.area.js';
import { MID, EAST, WEST, WALL, RAIL, BED, FIELD, GOALS, TREES, PALMS, NORTHCOURT, SOUTHCOURT, STAR, COURTMAST, onCourt, edge } from './aloysius.campus.data.js';
import { H, lay, line, litter, walk, shift, turned, every } from './aloysius.hill.kit.js';
import { courts } from './aloysius.campus.courts.js';
import { RISES, rise } from '../route/rises.js';

const GREY = '#93a2a8', PALE = '#a7b4b8', FOOT = '#76858a', CREAM = '#e2d3a4', COPE = '#d3c08a', IRON = '#d9dcda', GREEN = '#1f6a55', EARTH = '#b9654a';
Object.assign(ART, {
  // knotted net, holes of 5 cm drawn as 15 cm so that it is still a net from ten metres away
  campusnet(x, W, h) { x.strokeStyle = '#2c7a60'; x.lineWidth = 1.5; for (let i = -1; i < W / 9; i++) for (const d of [1, -1]) { x.beginPath(); x.moveTo(i * 9 + (d > 0 ? 0 : 9), 0); for (let y = 0; y < h; y += 9) x.lineTo(i * 9 + ((y / 9) % 2 === (d > 0 ? 0 : 1) ? 0 : 9), y); x.stroke(); } },
  campusboard(x, W, h) { x.strokeStyle = '#e8eaea'; x.lineWidth = h * 0.05; x.strokeRect(h * 0.03, h * 0.03, W - h * 0.06, h * 0.94); x.lineWidth = h * 0.04; x.strokeRect(W * 0.34, h * 0.42, W * 0.32, h * 0.4); },
  // the round sign says more than NO PARKING, but in the film only these words can be read for certain
  campussign(x, W, h) { x.fillStyle = '#c9262b'; x.beginPath(); x.arc(W / 2, h / 2, W / 2 - 1, 0, 7); x.fill(); x.strokeStyle = '#f0e6e2'; x.lineWidth = W * 0.03; x.beginPath(); x.arc(W / 2, h / 2, W / 2 - W * 0.06, 0, 7); x.stroke(); text(x, 'NO', W / 2, h * 0.36, h * 0.24, '#fff', 'Poppins', 700); text(x, 'PARKING', W / 2, h * 0.6, h * 0.18, '#fff', 'Poppins', 700); },
});
/** Frame along a piece of wall that follows the slope of the road: x along, y up from the ground, z across. Returns its length. */
const tilt = (k, a, b) => { const L = on(k, a, b, H(...a)), d = H(...b) - H(...a); k.m = k.m.clone().multiply(new THREE.Matrix4().makeRotationZ(Math.atan2(d, L))); return Math.hypot(L, d); };
/** Points every gap metres along a line, both ends included. */
const posts = (P, gap, from = 0, to) => { const [L, a] = walk(P), end = to ?? L, n = Math.max(1, Math.round((end - from) / gap)); return Array.from({ length: n + 1 }, (_, i) => a(from + (end - from) * i / n).slice(0, 2)); };

/** Bow of white iron bars over a low wall, higher in the middle [drive] 2:15 */
function bow(k, x, w, y0, h, rise) {
  const n = Math.max(4, Math.round(w / 0.13)), top = (u) => y0 + h - rise * (2 * u - 1) ** 2; for (let i = 0; i <= n; i++) k.box('metal', x + w * i / n - 0.009, y0, -0.009, 0.018, top(i / n) - y0, 0.018, IRON);
  for (const d of [0, 0.22]) k.tube('metal', Array.from({ length: 7 }, (_, i) => [x + w * i / 6, top(i / 6) - d, 0]), 0.018, IRON, 5); k.box('metal', x, y0 + 0.06, -0.015, w, 0.035, 0.03, IRON);
}
const post = (k, h) => { k.box('plaster', -0.19, -1, -0.19, 0.38, h + 1, 0.38, CREAM); for (const z of [0.19, -0.202]) for (const x of [-0.12, 0.02]) k.box('plaster', x, 0.2, z, 0.09, h - 0.4, 0.012, '#cdbd8c'); k.box('plaster', -0.24, h, -0.24, 0.48, 0.08, 0.48, COPE); };
/** Low wall with level grooves [drive]. */
const ribbed = (k, x, w, h) => { k.box('plaster', x, -1, -0.11, w, h + 1, 0.22, GREY); for (let i = 1; i < 6; i++) for (const z of [0.11, -0.122]) k.box('plaster', x, h * i / 6, z, w, 0.02, 0.012, '#7f9098'); k.box('plaster', x, h, -0.14, w, 0.05, 0.28, PALE); };
/** One bay between two cream posts: two bows, a grey panel between them. */
function bay(k, a, b, { h = RAIL.solid, tall = 0.98, p = RAIL.post, last = false } = {}) {
  const L = tilt(k, a, b), m = 0.19, w = L - 2 * m, g = w * 0.335, n = w - 2 * g; post(k, p); const x = m + g; k.box('plaster', x, -1, -0.13, n, p - 0.17 + 1, 0.26, GREY); k.box('plaster', x - 0.03, p - 0.17, -0.17, n + 0.06, 0.07, 0.34, PALE);
  for (const [u, v] of [[m, g], [x + n, g]]) { ribbed(k, u, v, h); bow(k, u, v, h + 0.05, tall, 0.42); } if (last) { tilt(k, b, a); post(k, p); }
}
const HALLSIDE = (n) => n < -363.5 && n > -385; // between the corners of the hall, SAHODAYA in aloysius.hill.data.js
function* walls(k, S) {
  // west: bows all the way, from the pier of the gate to the first post of the chapel's fence
  const W = posts(WEST.slice(2, -1), RAIL.bay); W.unshift([-1.5, -379.4]); W.push([10.2, -265.8]); for (let i = 1; i < W.length; i++) { bay(k, W[i - 1], W[i], { last: i === W.length - 1 }); if (i % 4 === 0) yield null; }
  // east: two bays with bows behind the pier, on a higher wall [drive] 2:14, then the plain one
  const [L] = walk(EAST), first = posts(EAST, 4.2, 1.1, WALL.from); for (let i = 1; i < first.length; i++) bay(k, first[i - 1], first[i], { h: 1.35, tall: 0.72, p: 2.15, last: i === first.length - 1 }); yield null;
  const Q = posts(EAST, WALL.bay, WALL.from, L - 0.2), h = WALL.h;
  for (let i = 1; i < Q.length; i++) {
    const l = tilt(k, Q[i - 1], Q[i]); k.box('plaster', 0, -1, -0.13, l, h + 1, 0.26, pick([GREY, GREY, '#8d9ca3', '#99a7ac'])); k.box('plaster', 0, h, -0.16, l, 0.06, 0.32, PALE); k.box('plaster', -0.15, -1, -0.18, 0.3, h + 1.05, 0.36, CREAM); if (i === Q.length - 1) k.box('plaster', l - 0.15, -1, -0.18, 0.3, h + 1.05, 0.36, CREAM);
    // damp foot, holes for water with a dark run under some of them. The road is on the side of minus z
    k.box('plaster', 0.15, 0, -0.142, l - 0.3, rr(0.16, 0.34), 0.012, FOOT); for (let j = 0; j < 3; j++) for (const y of [0.55, 1.2]) { const x = 0.55 + j * (l - 1.1) / 2 + (y > 1 ? 0.3 : 0) - 0.15, g = new THREE.CircleGeometry(0.035, 8); g.rotateY(Math.PI); g.translate(x, y + rr(-0.04, 0.04), -0.146); k.add('dark', g, '#2b2f30'); if (rnd() < 0.4) k.box('plaster', x - 0.03, y - rr(0.25, 0.45), -0.136, 0.06, 0.24, 0.005, '#7c8a8e'); }
    // the net behind the wall: green steel posts, two rails, a fine net [drive] 2:17 to 2:23
    // no net where Sahodaya Hall stands close behind the wall: a pierced balustrade on the wall there [drive] 2:14 to 2:17, its height ESTIMATED
    if (HALLSIDE((Q[i - 1][1] + Q[i][1]) / 2)) { k.box('plaster', 0, h + 0.55, -0.09, l, 0.08, 0.18, CREAM); for (let x = 0.24; x < l - 0.2; x += 0.27) k.box('plaster', x, h + 0.06, -0.05, 0.11, 0.49, 0.1, '#d9c79c'); continue; }
    const n = WALL.net, lean = 0.12; k.tube('metal', [[0, h - 0.5, 0.42], [0, h + n, 0.42 - lean]], 0.038, GREEN, 7); for (const y of [0.35, 1.7, n - 0.05]) k.tube('metal', [[0, h + y, 0.42 - lean * y / n], [l, h + y, 0.42 - lean * y / n]], 0.02, GREEN, 5); S.add(k.m, 0, h + 0.1, 0.36, l, n - 0.15, { art: 'campusnet', clear: true, unlit: true });
    if (i % 5 === 0) yield null;
  }
  // tap on its pipe and the round red sign at the start of the plain wall [drive] 2:15 to 2:17
  { const l = tilt(k, Q[0], Q[1]); void l; k.tube('metal', [[0.7, -0.1, -0.2], [0.7, 0.75, -0.2], [0.7, 0.82, -0.32]], 0.03, '#8f9693', 6); k.box('metal', 0.6, 0.5, -0.24, 0.2, 0.24, 0.08, '#7d8583'); }
  { tilt(k, Q[1], Q[2]); const m = k.m; k.tube('metal', [[0.5, 0, -0.34], [0.5, 1.15, -0.34]], 0.022, '#8d8f8c', 6); k.m = m.clone().multiply(new THREE.Matrix4().makeRotationY(Math.PI)); const g = new THREE.CircleGeometry(0.27, 20); g.translate(-0.5, 1.25, 0.366); k.add('metal', g, '#8c2023'); S.add(k.m, -0.77, 0.98, 0.38, 0.54, 0.54, { art: 'campussign', clear: true, unlit: true }); k.m = m; }
  // old wooden pole with a red pipe up its side and a grey box, behind the wall [drive] 2:21 to 2:23
  { const [e, n] = walk(shift(EAST, -1))[1](walk(EAST)[0] * 0.64), y = H(e, n); k.frame(e, y, n, 0.5); k.tube('bark', [[0, -0.6, 0], [0.05, 7.4, 0.02]], 0.12, '#6f5d4c', 8, 0.085); k.tube('paint', [[0.12, 0, -0.05], [0.13, 3.1, -0.05]], 0.05, '#9c3a30', 7); k.box('metal', -0.22, 2.7, -0.32, 0.46, 0.6, 0.22, '#a8adab'); k.box('wood', -0.9, 6.9, -0.05, 1.8, 0.09, 0.09, '#5d4c3d'); for (const x of [-0.75, 0.75]) turned(k, 'paint', x, 6.99, 0, [[0.05, 0], [0.06, 0.05], [0.03, 0.12], [0.001, 0.13]], '#e4ded2', 7); }
}

/** Dark worn tar from wall to wall, paler where the wheels run, a drain along the wall, the bump behind the gate. */
/** The tar goes on over the whole mouth before Gate 1, about ten metres [drive] 2:08, up to the edge line of the hill road, and to the yard of the chapel; in between lay bare earth. */
const MOUTHS = [[[-2.6, -383.6], [-1.8, -383.2], [1.2, -384.9], [0.3, -386], [-0.3, -387.4], [-0.6, -389.3], [1.7, -391.9], [-1.5, -391.4], [-4.6, -390.9], [-5.6, -390.7], [-5.4, -390], [-4.6, -387], [-3.9, -385]], [[9.7, -264.9], [14.6, -264.3], [14.2, -261], [13.3, -260], [11.3, -260], [10.3, -262.4]]], atMouth = (e, n) => MOUTHS.some((Q) => inside(Q, e, n) || Q.some((p) => Math.hypot(p[0] - e, p[1] - n) < 1.3));
const HUMP = RISES.find((r) => r.id === 'campus-h1'), onHump = (x, y) => [HUMP.at[0] + HUMP.u[0] * x + HUMP.v[0] * y, HUMP.at[1] + HUMP.u[1] * x + HUMP.v[1] * y];
/** The round back of the bump as one sheet with a corner at every corner of its record: x across the road, y along it. */
function hump(k) {
  const X = [0, 0.3, ...Array.from({ length: 5 }, (_, i) => 0.3 + (HUMP.L - 0.6) * (i + 1) / 6), HUMP.L - 0.3, HUMP.L], Y = HUMP.Y.map((q) => q[0]), pos = [], uv = [], id = [], w = Y.length;
  for (const x of X) for (const y of Y) { const [e, n] = onHump(x, y); pos.push(e, H(e, n) + rise(e, n) + 0.068, -n); uv.push(e, n); } for (let i = 0; i < X.length - 1; i++) for (let j = 0; j < w - 1; j++) { const a = i * w + j; id.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals(); if (g.attributes.normal.getY(0) < 0) { g.setIndex(id.map((_, i) => id[i - i % 3 + [0, 2, 1][i % 3]])); g.computeVertexNormals(); } k.frame(); k.add('conc', g, '#6a645c');
}
function* tar(k) {
  const W = edge(1, 0.02), E = edge(-1, 0.02); lay(k, 'conc', [...W, ...[...E].reverse()], 0.046, '#5d5753', { cell: 1.7 }); for (const [i, Q] of MOUTHS.entries()) lay(k, 'conc', Q, 0.034, i ? '#665f59' : '#716a63', { cell: 1.2 }); yield null;
  for (const d of [1.05, -0.95]) line(k, 'conc', shift(MID, d), 0.75, 0.06, '#615b56', { step: 2 }); for (const [d, w, c] of [[-0.18, 0.34, '#4a4642'], [-0.42, 0.1, '#3a3835']]) line(k, 'conc', shift(E, d < -0.3 ? 0.46 : 0.17), w, c === '#3a3835' ? 0.072 : 0.066, c, { step: 1.8 }); line(k, 'conc', shift(W, -0.2), 0.36, 0.066, '#554d44', { step: 1.8 }); yield null;
  // patches and cracks: small, as far as the film shows them [drive] 2:23
  const [L, a] = walk(MID), at = (s, x, y) => { const p = a(s); return [p[0] + p[2] * x - p[3] * y, p[1] + p[3] * x + p[2] * y]; }; for (const [s, y, w, l] of [[26, 1.4, 1.2, 1.7], [61, -1.6, 0.9, 2.6], [88, 0.7, 1.5, 1.2]]) lay(k, 'conc', [at(s, 0, y - w / 2), at(s, l, y - w / 2 + 0.12), at(s, l - 0.15, y + w / 2), at(s, 0.1, y + w / 2 - 0.1)], 0.076, pick(['#4f4a46', '#6b645d']), { cell: 1.5 });
  for (const s of [19, 47, 74, 96]) { const Q = []; let y = rr(-2.6, -1); for (let x = 0; x < 5; x += 0.8) Q.push(at(s + x * 0.5, x * 0.2, y += rr(0.4, 0.95))); line(k, 'dark', Q, 0.02, 0.078, '#37332f', { step: 0.8 }); } yield null;
  // the bump behind the gate: its shape comes from the record (src/data/humps/campus.json), so what is drawn is what feet and wheels go over (src/route/rises.js). Slanting blocks of yellow and white, half worn off [drive] 2:13
  hump(k); for (let i = 0; i < 9; i++) for (const j of [0, 1]) { const x = 0.05 + i * 0.51 + (j ? 0.08 : 0), y = j ? 0.03 : -0.49; if (rnd() < 0.08) continue; lay(k, 'paint', [onHump(x, y), onHump(x + 0.12, y + 0.46), onHump(x + 0.42, y + 0.46), onHump(x + 0.3, y)].map((p) => p.slice(0, 2)), (e, n) => 0.082 + rise(e, n), (i + j) % 2 ? pick(['#c9c4b4', '#b5afa0']) : pick(['#c79a34', '#b58b32']), { cell: 0.09 }); } yield null; void L;
}

/** Patala Ground: beaten red earth, paler and darker where people play, its two goals. */
function* field(k) {
  lay(k, 'soil', FIELD, 0.05, (e, n) => new THREE.Color(EARTH).lerp(new THREE.Color('#d08a68'), 0.5 + 0.35 * Math.sin(e * 0.21 + 2 * Math.sin(n * 0.05)) * Math.sin(n * 0.13)), { cell: 5 }); yield null;
  for (const [i, g] of GOALS.entries()) { const L = on(k, g[0], g[1], H(...g[0]) + 0.05), z = i ? 1 : -1; for (const x of [0, L]) { k.tube('metal', [[x, -0.3, 0], [x, 2.44, 0]], 0.055, '#e2e0da', 8); k.tube('metal', [[x, 2.44, 0], [x, 0, z * 1.5]], 0.03, '#cfccc4', 6); } k.tube('metal', [[0, 2.44, 0], [L, 2.44, 0]], 0.055, '#e2e0da', 8); k.tube('metal', [[0, 0.03, z * 1.5], [L, 0.03, z * 1.5]], 0.03, '#cfccc4', 6); const [e, n] = [(g[0][0] + g[1][0]) / 2, g[0][1] + (i ? 3 : -3)]; lay(k, 'soil', Array.from({ length: 12 }, (_, j) => [e + Math.cos(j * 0.5236) * rr(2.6, 3.4), n + Math.sin(j * 0.5236) * rr(1.8, 2.6)]), 0.066, '#c98b6c', { cell: 3 }); }
}

/** Earth along both sides and at the ends of the road: squares of earth that lie across the border of two parts are drawn by neither, and the far ground is sunk there, so one looked into a ditch. Low enough to lie under everything else. */
const SEAMS = [[[-0.4, -388], [2.2, -387], [4.6, -383.4], [2.6, -382.4], [0.9, -384.6]], [[-5.4, -380.6], [-3.6, -380.6], [-3.6, -386.4], [-5.4, -386.4]], [[10.6, -261.9], [15.9, -260.9], [18, -268.4], [13.2, -265.4]], [[5.4, -257.6], [8.4, -257.6], [8.4, -264.8], [5.4, -264.8]], [[0.9, -251.9], [4.2, -251.9], [4.2, -253.1], [0.9, -253.1]], [[1.8, -260.8], [3.2, -260.8], [3.2, -263.2], [1.8, -263.2]], [[20.7, -273.8], [22.3, -273.8], [22.3, -277.2], [20.7, -277.2]], [[21.8, -283.8], [24.2, -283.8], [24.2, -286.2], [21.8, -286.2]], [[19.8, -257.8], [23.2, -257.8], [23.2, -259.2], [19.8, -259.2]], [[-4.2, -365.8], [-0.8, -365.8], [-0.8, -367.2], [-4.2, -367.2]]];
function seams(k) { const c = (e, n) => new THREE.Color('#8f6f58').lerp(new THREE.Color('#6f6a4c'), 0.5 + 0.5 * Math.sin(e * 0.8 + n * 0.5)); for (const [side, w] of [[1, 1.7], [-1, 2.6]]) lay(k, 'soil', [...edge(side, 0.06), ...edge(side, w).reverse()], -0.03, c, { cell: 0.9 }); for (const Q of SEAMS) lay(k, 'soil', Q, -0.06, c, { cell: 0.9 }); }

const TAR = [...edge(1, 0.3), ...edge(-1, 0.3).reverse()], INFIELD = FIELD, [CL, CW] = SOUTHCOURT.half, COURTS = [NORTHCOURT.P, [[-CL - 1, -CW - 1], [CL + 1, -CW - 1], [CL + 1, CW + 0.5], [-CL - 1, CW + 0.5]].map(([a, b]) => onCourt(SOUTHCOURT.mid, a, b)), STAR];
export function* build({ kg, kb, S, P, soil }) {
  const behind = (e, n) => along(EAST, e, n)[0] < 1.6 && !(n > -289 && e > 24); // the step at the wall is too steep for squares of earth: there the bed is laid by hand
  yield* soil({ keep: (e, n) => !inside(TAR, e, n) && !behind(e, n) && !inside(BED, e, n), up: (e, n) => (atMouth(e, n) || inside(INFIELD, e, n) || COURTS.some((Q) => inside(Q, e, n)) ? -0.05 : e > 26 && n < -285 && n > -346 ? 0.01 : 0.03 + 0.04 * Math.sin(e * 0.9 + n * 0.4)), tint: (e, n) => new THREE.Color('#8d8a68').lerp(new THREE.Color('#9b6f55'), 0.5 + 0.5 * Math.sin(e * 0.33 + 1.7 * Math.sin(n * 0.21))) });
  lay(kg, 'soil', BED, 0.03, (e, n) => new THREE.Color('#8f6f58').lerp(new THREE.Color('#6f6a4c'), 0.5 + 0.5 * Math.sin(e * 0.8 + n * 0.5)), { cell: 1.6 }); yield null; seams(kg); yield null; yield* tar(kg); yield* walls(kb, S); yield* field(kg); yield null; yield* courts({ kg, kb, S, P });
  for (const [e, n, kind, s] of TREES) { P.grow(kind, e, n, s); yield null; } for (const [e, n, h] of PALMS) P.grow('palm', e, n, h / 10.5);
  // undergrowth: thick behind the fence and down the bank, some of it hanging over the wall
  every(shift(WEST, 0.9).slice(3), 1.5, (e, n) => { P.shrub(e + rr(-0.3, 0.3), n + rr(-0.5, 0.5), rr(0.7, 1.25), pick(['vine', 'broad', 'fine', 'vine']), 18, 0.85); }); yield null;
  for (let i = 0; i < 190; i++) { const u = rnd(), v = rnd(), [L, a] = walk(WEST), p = a(L * (0.06 + 0.92 * u)), d = 2.4 + v * 24, e = p[0] - p[3] * d, n = p[1] + p[2] * d; if (inside(FIELD, e, n) || H(e, n) > 32) continue; P.shrub(e, n, rr(0.6, 1.5), pick(['broad', 'vine', 'fine', 'banana']), 15, 0.8); if (i % 8 === 0) yield null; }
  // in the bed behind the net: low plants close to the wall, as they look over it [drive] 2:19
  every(shift(EAST, -0.95).slice(4), 1.15, (e, n) => { if (rnd() < 0.75) P.shrub(e, n + rr(-0.3, 0.3), rr(0.3, 0.6), pick(['broad', 'fine', 'vine']), 12); }); every(shift(EAST, -2.6).slice(5), 1.4, (e, n) => { if (inside(BED, e, n)) P.tuft(e + rr(-0.8, 0.8), n, rr(0.15, 0.4)); }); yield null;
  every(FIELD, 2.3, (e, n) => { if (rnd() < 0.7) P.shrub(e, n, rr(0.35, 0.9), pick(['vine', 'fine', 'broad']), 12); else P.tuft(e, n, rr(0.2, 0.5)); }); yield null;
  // few leaves on the tar, most of them along the fence; scraps of paper [drive] 2:19
  { const [L, a] = walk(WEST); litter(kg, Array.from({ length: 14 }, (_, i) => { const p = a(L * (i + 0.5) / 14); return [p[0] + p[3] * 0.8, p[1] - p[2] * 0.8]; }), 40, 1.5, () => 0.085); litter(kg, [8, 30, 52, 75, 98].map((s) => walk(MID)[1](s).slice(0, 2)), 26, 3, () => 0.085); }
}
/** NOT SEEN: no lamp stands along the road itself in the whole drive [drive], so none is drawn there. What lights it at night: the lanterns of Gate 1 (part "hill") and the mast at the courts. */
export const LAMPS = [[-0.4, -0.5], [0.4, 0.5]].map(([a, b]) => burns(COURTMAST[0] + a, COURTMAST[1] + b, COURTMAST[2], 2.2));
