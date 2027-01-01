// Kadri Park, the toy train: what stands still. Track, station, tunnel, and the wood it runs through. The train itself, and the inside of the tunnel: train.js. Where everything lies: track.js.
// By hand from two videos filmed on the train and at its station (links in place.json), looked at 2026-12-30. Sizes by eye: ESTIMATED.
import * as THREE from 'three';
import { groundHeight } from '../../terrain.js';
import { bush } from '../../route/shape.js';
import { rr, pick, rnd, setSeed } from '../../surfaces.js';
import { at, back, inside, offRing, COURT, CROSS, U } from './plan.js';
import { CROWNS, onWay } from './draw.js';
import { blocks } from './blocks.js';
import { beside } from './grounds.js';
import { on, land, onTrack, ROUND, RAIL, GAUGE, TUNNEL, STATION, WOOD, OPEN, POND } from './track.js';

const YAW = Math.atan2(U[1], U[0]), PEACH = '#dcb393', CAP = '#6d2b2a', TILE = '#7a3a35', STONE = '#45484a', EARTH = '#7d5a43', wall3 = 0.18;
/** A profile drawn along the track from a to b. prof: [metres to the right, metres over the rails], from left to right for a surface that looks up or outward. */
export function sweep(prof, a, b, step, zoom = 1) {
  const n = Math.max(1, Math.round((b - a) / step)), pos = [], uv = [], id = [], q = {}, L = [0]; for (let j = 1; j < prof.length; j++) L.push(L[j - 1] + Math.hypot(prof[j][0] - prof[j - 1][0], prof[j][1] - prof[j - 1][1]));
  for (let j = 1; j < prof.length; j++) for (let i = 0; i <= n; i++) { const s = a + (b - a) * i / n; on(s, q); const c = Math.cos(q.h), w = Math.sin(q.h); for (const m of [j - 1, j]) { const [d, h] = prof[m]; pos.push(q.e + c * d, q.y + h, -(q.n - w * d)); uv.push(L[m] * zoom, s * zoom); } if (i) { const k = pos.length / 3 - 4; id.push(k, k + 1, k + 3, k, k + 3, k + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals(); return g;
}
/** Half round arch over the track, from its left foot to the right one. more: metres outside the clear opening. */
export const arch = (more = 0, m = 14) => { const r = TUNNEL.w / 2, y = TUNNEL.h - r, R = r + more; return [[-R, -0.5], ...Array.from({ length: m + 1 }, (_, i) => { const t = Math.PI * (1 - i / m); return [Math.cos(t) * R, y + Math.sin(t) * R]; }), [R, -0.5]]; };
/** Frame on the track: x to the right, -z the way the train goes, 0 on top of the rails. */
export const ride = (k, s, turn = 0) => { const q = on(s); return k.frame(q.e, q.y, q.n, -q.h + turn); };
const spot = (k, u, v, y, turn = 0) => { const [e, n] = at(u, v); k.frame(e, y ?? groundHeight(e, n), n, YAW + turn); };

/** Rails, sleepers half in the earth, and the strip of bare earth they lie on. In the red blocks at the gate only the rails are seen. */
function track(k) {
  const slab = blocks(k, 'slab'), red = (s) => Math.abs(back(on(s).e, on(s).n)[0]) < 13 && (s < 40 || s > ROUND - 20), a = [...Array(Math.round(ROUND)).keys()].map((i) => i * ROUND / Math.round(ROUND)), first = a.find((s) => !red(s)), last = a.findLast((s) => !red(s)) + 1;
  k.frame(); for (const x of [-GAUGE / 2, GAUGE / 2]) k.add('metal', sweep([[x - 0.035, -0.12], [x - 0.02, -0.012], [x - 0.014, 0], [x + 0.014, 0], [x + 0.02, -0.012], [x + 0.035, -0.12]], 0, ROUND, 1.2), '#6b625b');
  k.add('conc', sweep([[-1.5, -RAIL - 0.1], [-0.95, -0.08], [0, -0.055], [0.95, -0.08], [1.5, -RAIL - 0.1]], first, last, 1.2), EARTH);
  k.add(slab, sweep([[-1.6, -RAIL], [-0.9, -0.03], [-GAUGE / 2 - 0.05, -0.015]], last, ROUND + first, 1.2, 2.4), '#8a4538'); k.add(slab, sweep([[-GAUGE / 2 + 0.06, -0.035], [GAUGE / 2 - 0.06, -0.035]], last, ROUND + first, 1.2, 2.4), '#8a4538'); k.add(slab, sweep([[GAUGE / 2 + 0.05, -0.015], [0.9, -0.03], [1.6, -RAIL]], last, ROUND + first, 1.2, 2.4), '#8a4538');
  for (let s = first; s < last; s += 0.72) { ride(k, s, rr(-0.03, 0.03)); k.box('metal', -0.52, -0.12, -0.055, 1.04, 0.065 + rr(-0.012, 0.012), 0.11, pick(['#4b423b', '#554a41', '#433b36'])); }
}

/** A roof of dark red tiles in two slopes over a beam: l long along x, w deep. */
function tiles(k, x, y, z, l, w) {
  const a = 0.42, d = w / 2 / Math.cos(a) + 0.02, rows = Math.round(d / 0.2); for (const s of [-1, 1]) for (let i = 0; i < rows; i++) { const t = (i + 0.5) / rows * d; k.box('paint', x, y + (d - t) * Math.sin(a) - 0.03, z + s * t * Math.cos(a) - 0.13, l, 0.035, 0.26, i % 2 ? TILE : '#84433c', [s * (a - 0.1), 0, 0]); }
  k.tube('paint', [[x - 0.03, y + d * Math.sin(a) + 0.03, z], [x + l + 0.03, y + d * Math.sin(a) + 0.03, z]], 0.075, CAP, 8); for (const e of [x, x + l - 0.06]) for (const s of [-1, 1]) k.box('plaster', e, y - 0.02, z + (s < 0 ? -w / 2 + 0.05 : 0), 0.06, d * Math.sin(a) * 0.55, w / 2 - 0.05, PEACH);
}
/** Frame along the track at u of the station: x towards the east. */
const hall = (k, u, y) => { const s = ROUND + 7 - u, q = on(s); k.frame(q.e, y ?? q.y - RAIL, q.n, -q.h - Math.PI / 2); return s; };

/** A block in that frame, z counted to the north, the train's right. */
const box = (k, mat, x, y, z, w, h, d, c) => k.box(mat, x, y, -z - d, w, h, d, c);

export function station(k, S, b, h0, P) {
  setSeed(8841); track(k); const { beams: [a, c], portal, wall, stair } = STATION;
  // pergola: pillars between track and fence, long beams, rafters that reach out over the engine, a wall of peach render behind the cab
  { const l = c - a; hall(k, a); for (const x of [0.2, l / 2, l - 0.2]) { box(k, 'plaster', x - 0.22, -0.3, -2.25, 0.44, 3.6, 0.44, PEACH); box(k, 'coursed', x - 0.26, -0.3, -2.29, 0.52, 1.5, 0.52, '#7b4a3b'); } for (const z of [-2.2, -1.25]) box(k, 'plaster', -0.3, 3.3, z, l + 0.6, 0.3, 0.2, PEACH); for (let x = -0.1; x < l + 0.2; x += 0.62) box(k, 'plaster', x, 3.6, -2.75, 0.13, 0.22, 3.1, '#e2bd9e'); box(k, 'plaster', l * 0.44, -0.3, -2.1, l * 0.4, 3.6, wall3, '#e0bb9c'); }
  // beam with tiles across the track, on two pillars
  { hall(k, portal); for (const z of [-1.75, 1.3]) { box(k, 'plaster', -0.22, -0.3, z, 0.44, 3.25, 0.44, PEACH); box(k, 'plaster', -0.28, -0.3, z - 0.06, 0.56, 0.55, 0.56, '#c99d7f'); } box(k, 'plaster', -0.2, 2.85, -2.1, 0.4, 0.32, 4.2, PEACH); const m = k.m; k.m = m.clone().multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2).setPosition(0, 3.17, 0)); tiles(k, -2.35, 0, 0, 4.7, 1.25); k.m = m; }
  // low wall towards the road
  for (let u = wall[0]; u < wall[1] - 0.1; u += 2.3) { hall(k, u + 1.15); box(k, 'plaster', -1.17, -0.3, -1.78, 2.34, 1.15, 0.15, '#dfbc9d'); box(k, 'paint', -1.17, 0.85, -1.82, 2.34, 0.08, 0.23, CAP); }
  // the hall north of the track: four pillars, a low wall between them with one way through, beams, tiles
  for (let i = 0; i < 4; i++) { const u = 25.6 + i * 4.8; hall(k, u); for (const z of [1.4, 2.62]) box(k, 'plaster', -0.19, -0.3, z, 0.38, 3.1, 0.38, PEACH); if (i === 3) continue; hall(k, u + 2.4); if (i !== 1) { box(k, 'plaster', -2.25, -0.3, 1.5, 4.5, 1.05, 0.16, '#e0bb9c'); box(k, 'paint', -2.25, 0.75, 1.45, 4.5, 0.08, 0.27, CAP); } for (const z of [1.45, 2.67]) box(k, 'plaster', -2.6, 2.55, z, 5.2, 0.28, 0.28, PEACH); tiles(k, -2.6, 2.83, -2.2, 5.2, 1.9); }
  // pillar of grey lattice blocks beside brick, and the stair that rises over it
  { hall(k, stair[0] + 1.6); box(k, 'coursed', -0.05, -0.3, 1.5, 1.6, 3.2, 1.05, '#a5765c'); box(k, 'conc', -0.62, -0.3, 1.45, 0.57, 3.2, 1.15, '#8d959b'); for (let y = -0.1; y < 2.8; y += 0.3) for (let z = 1.5; z < 2.5; z += 0.28) box(k, 'dark', -0.632, y + (Math.round(z * 10) % 2 ? 0.05 : 0), z + 0.03, 0.02, 0.2, 0.2, '#626b72'); for (let y = -0.1; y < 2.8; y += 0.3) for (const x of [-0.58, -0.3]) box(k, 'dark', x, y, 1.438, 0.22, 0.22, 0.02, '#626b72');
    const n = 16, r = 0.18, t = 0.29; for (let i = 0; i < n; i++) box(k, 'conc', 1.55 + i * t, 2.9 - (i + 1) * r, 1.45, t + 0.01, r, 1.15, '#cdb39c'); const l = Math.hypot(n * t, n * r), w = Math.atan2(r, t); for (const z of [1.38, 2.6]) { const g = new THREE.BoxGeometry(l + 0.2, 0.85, 0.09); k.add('plaster', g, '#e6cbb2', new THREE.Matrix4().makeRotationZ(-w).setPosition(1.55 + n * t / 2, 2.9 - n * r / 2 + 0.12, -z)); } { const g = new THREE.BoxGeometry(l + 0.1, 0.14, 1.2); k.add('plaster', g, '#cfae92', new THREE.Matrix4().makeRotationZ(-w).setPosition(1.45 + n * t / 2, 2.62 - n * r / 2, -2.02)); } }
  pond(k); wood(P);
}

/** Water in a round basin with a pale rim. */
function pond(k) {
  const c = [0, 1].map((i) => POND.rim.reduce((s, p) => s + p[i], 0) / POND.rim.length), s = new THREE.Shape(POND.rim.map(([u, v]) => new THREE.Vector2(u - c[0], v - c[1]))), g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2); spot(k, ...c, POND.water); k.add('panel', g, '#2f4748');
  const wall = ([a, b], w, h, col) => { const top = Math.max(POND.water + 0.3, ...[a, b].map((q) => groundHeight(...at(...q)) + 0.05)), l = Math.hypot(b[0] - a[0], b[1] - a[1]); spot(k, ...a, top, Math.atan2(b[1] - a[1], b[0] - a[0])); k.box('conc', -0.05, -2.2, -w / 2, l + 0.1, 2.2 + h, w, col); }; POND.rim.forEach((a, i) => wall([a, POND.rim[(i + 1) % POND.rim.length]], 0.5, 0.35, '#b9c6cb')); wall(POND.across, 0.45, 0, '#a9b3b4');
}

export function tunnel(k) {
  setSeed(8842); const { a, b, w, h, thick } = TUNNEL; k.frame(); k.add('coursed', sweep(arch(thick), a + 0.5, b - 0.5, 1.5, 0.8), STONE); k.add('conc', sweep([[-w / 2, -RAIL], [-0.9, -0.09], [0.9, -0.09], [w / 2, -RAIL]], a, b, 1.5), '#3b332d');
  for (const [s, turn] of [[a, Math.PI], [b, 0]]) { // the mouths: dark stone, a little higher than the vault behind them, blocks set round the arch
    const R = w / 2, y = h - R, W = R + 0.85, H = h + 0.75, f = new THREE.Shape([[-W, -0.5], [-R, -0.5], [-R, y]].map((q) => new THREE.Vector2(...q))); f.absarc(0, y, R, Math.PI, 0, true); for (const q of [[R, -0.5], [W, -0.5], [W, H - 0.35], [W - 0.5, H], [-W + 0.5, H], [-W, H - 0.35]]) f.lineTo(...q); const g = new THREE.ExtrudeGeometry(f, { depth: 0.55, bevelEnabled: false, curveSegments: 18 }); g.translate(0, 0, -0.275); { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 0.9, u.getY(i) * 0.9); } ride(k, s, turn); k.add('coursed', g, '#4b4e50');
    for (let i = 0; i < 13; i++) { const t = Math.PI * (i + 0.5) / 13, q = new THREE.BoxGeometry(0.34, Math.PI * (R + 0.17) / 13 - 0.02, 0.62); k.add('coursed', q, pick(['#3a3d3f', '#424547', '#36393b']), new THREE.Matrix4().makeRotationZ(t).setPosition(Math.cos(t) * (R + 0.17), y + Math.sin(t) * (R + 0.17), 0)); }
  }
}

/** The wood along the track. Its crowns close over it, so no trunk can be told from the next one from the air: the wood is real, each single tree is not, and none is in the data. Between the ring and the outer path it only fills the gaps between the recorded crowns: from the air the cover is closed there too. Thin straight trunks, light leaves, as from the coach. */
const shady = (u, v) => inside(WOOD, u, v) && offRing(u, v) > 3.4 && !onWay(u, v, 2) && !inside(COURT, u, v) && !(Math.abs(u) < 25 && v < 25) && !inside(CROSS, u, v) && !(v < 13 && u > 0 && u < 50); // not on the ring and the lawns inside it, the way in and its beds, the station
function wood(P) {
  setSeed(8843); for (let u = -172; u < 166; u += 7.6) for (let v = 4; v < 168; v += 7.6) { const a = u + rr(-3, 3), b = v + rr(-3, 3); if (!shady(a, b) || Object.values(OPEN).some((p) => inside(p, a, b)) || onTrack(a, b, 2.7) || beside(a, b).d < 1.6 || CROWNS.some(([x, y]) => Math.hypot(x - a, y - b) < 5.2)) continue; const [e, n] = at(a, b); const z = rr(0.85, 1.25), x = rr(-0.8, 0.8), y = rr(-0.8, 0.8);
    P.tree(e, n, { r: rr(0.11, 0.17) * z, fork: rr(2.6, 4.4) * z, leaf: pick(['fine', 'broad', 'fine']), size: 2.5, density: 1.6, twigs: 1, tone: rr(0.95, 1.25), bark: pick(['#a5947f', '#95846f', '#b0a08b']), lean: [x, y], crown: [[x, 7.6 * z, y, 4.2 * z, 2.6 * z], [x + rr(1.4, 2.4), 6.4 * z, y - 1, 3.2 * z, 1.9 * z], [x - rr(1.4, 2.4), 6.7 * z, y + 1, 3.2 * z, 1.9 * z]] }); }
  // low green under the trees, in loose groups, as behind the trunks from the coach
  setSeed(8844); for (let u = -172; u < 166; u += 4.2) for (let v = 4; v < 168; v += 4.2) { const a = u + rr(-1.9, 1.9), b = v + rr(-1.9, 1.9), r = rr(0.6, 1.3); if (rnd() < 0.36 || !shady(a, b) || Object.values(OPEN).some((p) => inside(p, a, b)) || onTrack(a, b, 1.7 + r) || beside(a, b).d < r + 0.4) continue; const [e, n] = at(a, b); bush(P, e, groundHeight(e, n), n, r, { h: r * rr(0.8, 1.4), kind: pick(['broad', 'fine', 'broad']), N: 11, size: 0.85, tone: rr(0.7, 1.1) }); }
}
