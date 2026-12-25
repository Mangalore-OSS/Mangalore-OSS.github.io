// The State Bank bus stand: five long roofs on platforms. Numbers in statebank.stand.data.js, what stands before them in statebank.stand.front.js, the road and the wall of the park in the east in statebank.stand.service.js, fish market and lanes in statebank.stand.market.js, roads and circle in statebank.stand.street.js.
// Seen: L7 jnI4Dml43ylGfo-Afa6nvw heading 0 and S4 dB9NQ_EZq95rLCo26OGirA headings 0 and 250 (January 2023): flat roofs with a straight grey edge of panels 1.25 m deep and red corrugated sheet over it, dark underneath, curved arms on dark posts; platform with a red kerb, a red strip, grey tiles with a dark stripe, square openings with earth.
// S1 1vOg_-Lie8_S3kEjR5YCwA heading 180 (May 2025): pale flat box over the north ends of the third and fourth roof, open dark frame with a red-brown edge on the first and second. Film of 12 September 2026: black double posts, stone seats in a row. Spacing of the posts, purlins, lamps under the roof, south ends: estimated.
import * as THREE from 'three';
import { rr, pick, setSeed } from '../textures.js';
import { groundHeight, terrainHeight } from '../terrain.js';
import { plate } from '../route/shape.js';
import { near, cyl } from './mgroad.kit.js';
import { stand } from './hampan.street.js';
import { AXES, ROOFS, PLATFORM as F, YARD } from './statebank.stand.data.js';
import { repeats, run, platforms } from './statebank.stand.kit.js';
import { fish, lanes } from './statebank.stand.market.js';
import { rao, bunder, glows, litmast } from './statebank.stand.street.js';
import { front, pinkhouse } from './statebank.stand.front.js';
import { service } from './statebank.stand.service.js';

const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], g = (e, n) => groundHeight(e, n), W = 3.95, BLACK = '#1f2123', E = F.eaves;
/** Height of the sheet z metres from the middle. The first two roofs are more curved than the others (S1). */
const RISE = [1.05, 1.05, F.rise, F.rise, F.rise], vaults = RISE.map((up) => (z) => E + up * (1 - (z / W) ** 2)), flat = vaults[2], round = vaults[0];
const GREY = ['#a9b0b2', '#9fa7aa', '#b1b6b6', '#a3a9a8', '#979fa2'], RUST = ['#a5736a', '#9c6a62', '#ad7b70', '#98685f', '#a87468'], RED = ['#8a3a32', '#8f3f37', '#84362f', '#8c423a', '#7f3a34'], STRIP = ['#93524b', '#8b4c46', '#9a5a52'], TILE = ['#9d9b95', '#95938e', '#a3a09a', '#8f8d88'], DARK = ['#5f5f60', '#676666', '#58595b'];
/** Curved sheet over x0 to x1: corrugations run down the slope, as they do on a real vault. */
function sheet(k, mat, x0, x1, up, color, y, w = W) {
  const pos = [], uv = [], id = [], N = 10; let v = 0; for (let i = 0; i <= N; i++) { const z = -w + 2 * w * i / N; if (i) v += Math.hypot(2 * w / N, y(z) - y(z - 2 * w / N)); for (const x of [x0, x1]) { pos.push(x, y(z) + up, z); uv.push(x, v); } if (i) { const o = i * 2; up >= 0 ? id.push(o - 2, o, o - 1, o - 1, o, o + 1) : id.push(o - 2, o - 1, o, o - 1, o + 1, o); } }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(id); q.computeVertexNormals(); k.add(mat, q, color);
}
const BAY = 6.4;
function shapes(k, P) {
  const R = repeats(k, P);
  for (const [name, v] of [['flat', flat], ['round', round]]) R.shape(`roof-${name}`, (t) => { sheet(t, 'sheet', 0, BAY, 0.03, '#fff', v); sheet(t, 'sheet', 0, BAY, -0.01, '#8b8886', v); for (const z of [-3.85, -2.7, -1.35, 0, 1.35, 2.7, 3.85]) t.box('metal', 0, v(z) - 0.1, z - 0.03, BAY, 0.08, 0.06, BLACK); for (const z of [-W, W]) t.box('sheet', 0, E - 0.03, z - 0.05, BAY, 0.1, 0.1, '#e8d6d0'); });
  // edge of grey panels along the third and fourth roof, a thin red-brown one along the others
  R.shape('edge', (t) => { for (const s of [-1, 1]) { t.box('acp', 0, E - F.edge, s * W - 0.03, BAY, F.edge - 0.03, 0.06, '#fff'); for (const x of [0.01, BAY / 2]) t.box('dark', x, E - F.edge, s * (W + 0.033) - 0.003, 0.018, F.edge - 0.04, 0.006, '#5d5a57'); t.box('metal', 0, E - F.edge - 0.03, s * W - 0.05, BAY, 0.05, 0.1, '#55504c'); } });
  const rib = (v) => (t, a = 5, b = 4, n) => { for (const s of [-1, 1]) { t.tube('metal', [[0, E - 1.75, s * F.posts], [0, E - 1.05, s * (F.posts + 0.24)], [0, v(2.1) - 0.5, s * 2.05], [0, v(3) - 0.22, s * 3], [0, v(3.85) - 0.13, s * 3.85]], 0.055, BLACK, a, 0.05, n); t.tube('metal', [[0, v(0.75) - 0.16, s * F.posts], [0, v(2.1) - 0.45, s * 2.1]], 0.035, BLACK, b); } t.box('metal', -0.035, v(0.75) - 0.2, -F.posts, 0.07, 0.1, F.posts * 2, BLACK); t.box('metal', -0.03, E - 1.3, -F.posts, 0.06, 0.07, F.posts * 2, BLACK); };
  for (const [name, v] of [['flat', flat], ['round', round]]) R.shape(`rib-${name}`, rib(v), { shade: 25, lite: [30, (t) => rib(v)(t, 3, 3, 6)] });
  R.shape('kerb', (t) => { t.box('paint', 0.006, -0.42, -0.1, 1.048, 0.435, 0.2, '#fff'); });
  R.shape('tube', (t) => { t.box('metal', -0.65, 0.03, -0.045, 1.3, 0.05, 0.09, '#d9d9d4'); t.box('lit', -0.6, 0, -0.025, 1.2, 0.03, 0.05, '#e9f2ff'); }, { reach: 150, shade: 0 });
  return R;
}
/** Paving of one piece of platform from x0 to x1, in strips along it: red, grey, dark, grey, red (S4 heading 250); hole = [x, z] middle of a square opening of 1 m. */
function tiled(k, x0, x1, w, hole) {
  const Z = [[-w, -w + 0.42, STRIP], [-w + 0.42, -0.24, TILE], [-0.24, 0.24, DARK], [0.24, w - 0.42, TILE], [w - 0.42, w, STRIP]], cut = [x0, ...(hole ? [hole[0] - 0.5, hole[0] + 0.5] : [(x0 + x1) / 2 + rr(-0.6, 0.6)]), x1];
  for (let i = 1; i < cut.length; i++) { const a = cut[i - 1], b = cut[i], open = hole && i === 2; for (const [z0, z1, C] of Z) { const c = pick(C); if (!open || z1 <= hole[1] - 0.5 || z0 >= hole[1] + 0.5) { k.box('flag', a, -0.03, z0, b - a, 0.03, z1 - z0, c); continue; } if (z0 < hole[1] - 0.5) k.box('flag', a, -0.03, z0, b - a, 0.03, hole[1] - 0.5 - z0, c); if (z1 > hole[1] + 0.5) k.box('flag', a, -0.03, hole[1] + 0.5, b - a, 0.03, z1 - hole[1] - 0.5, c); } }
}
/** One roof with its platform. The platform goes a little beyond the roof at both ends (film of March 2024: ends without a roof). */
function busroof(k, S, P, R, r) {
  const [A, B] = AXES[r], L0 = Math.hypot(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / L0, (B[1] - A[1]) / L0], wide = Math.hypot(ROOFS[r][1][0] - ROOFS[r][0][0], ROOFS[r][1][1] - ROOFS[r][0][1]), sz = wide / (2 * W), H = F.wide / 2, N = F.bays, vault = vaults[r], kind = r < 2 ? 'round' : 'flat', deep = r === 2 || r === 3;
  const Q = platforms()[r].top;
  for (let i = 0; i < Q.length - 1; i++) {
    const L = run(k, Q[i], Q[i + 1]), roof = i > 0 && i <= N, b = i - 1, hole = !roof ? [L / 2, 0] : b % 4 === 2 ? [L / 2, 0] : null, base = k.m.clone();
    k.box('conc', 0, -1.3, -H + 0.02, L, 1.27, F.wide - 0.04, '#8f887d'); tiled(k, 0, L, H - 0.2, hole);
    if (hole) { for (const [x, z, w, d] of [[-0.5, -0.5, 1, 0.08], [-0.5, 0.42, 1, 0.08], [-0.5, -0.42, 0.08, 0.84], [0.42, -0.42, 0.08, 0.84]]) k.box('conc', hole[0] + x, -0.03, hole[1] + z, w, 0.09, d, '#a29b8f'); k.box('conc', hole[0] - 0.42, -0.028, hole[1] - 0.42, 0.84, 0.01, 0.84, '#6b5138'); const v = new THREE.Vector3(), l = []; for (let q = 0; q < 9; q++) { v.set(hole[0] + rr(-0.36, 0.36), 0, hole[1] + rr(-0.36, 0.36)).applyMatrix4(k.m); const s = rr(0.22, 0.42); l.push({ x: v.x, y: v.y - 0.02 + s * 0.42, z: v.z, ry: rr(0, 3.1), s, w: 1.3, c: rr(0.8, 1.25) }); } P.cards('grass', l); }
    const n = Math.max(1, Math.round(L / 1.06)); for (let q = 0; q < n; q++) for (const z of [-H + 0.1, H - 0.1]) R.at('kerb', q * L / n, rr(-0.008, 0.006), z, 0, pick(RED), [L / n / 1.06, 1, 1]);
    if (!roof) { const x = i ? L : 0; k.box('paint', x - 0.1 * (i ? 0 : 1) - (i ? 0.1 : 0), -0.42, -H + 0.2, 0.2, 0.43, F.wide - 0.4, pick(RED)); continue; }
    R.at(`roof-${kind}`, 0, 0, 0, 0, pick(deep ? RUST : GREY), [L / BAY, 1, sz]); if (deep) R.at('edge', 0, 0, 0, 0, pick(['#8f8c87', '#97948f', '#8a8783']), [L / BAY, 1, sz]); else for (const z of [-W, W]) k.box('metal', 0, E - 0.2, z * sz - 0.02, L, 0.2, 0.05, r < 2 ? '#7d4a40' : '#4a4643'); if (b % 2 === 0) for (const z of [-1.9, 1.9]) R.at('tube', L / 2, vault(1.9) - 0.24, z);
    if (!hole) for (const x of [0.75, 3.35]) { const w = rr(2.15, 2.3); k.box('conc', x, 0.36, -0.23, w, 0.09, 0.46, pick(['#a9a69e', '#b1ada3', '#9f9c95'])); for (const q of [0.12, w - 0.36]) k.box('conc', x + q, -0.03, -0.19, 0.24, 0.39, 0.38, '#8d897f'); }
    for (const x of b === N - 1 ? [0, L] : [0]) { R.at(`rib-${kind}`, x, 0, 0, 0, null, [1, 1, sz]); for (const z of [-F.posts, F.posts]) { k.tube('metal', [[x, -0.05, z * sz], [x, vault(F.posts) - 0.14, z * sz]], 0.07, BLACK, 8); k.box('conc', x - 0.17, 0, z * sz - 0.17, 0.34, 0.13, 0.34, '#96918a'); } }
    if (!b && F.box.includes(r)) { const w = W * sz + 0.1; k.box('acp', -0.45, E - 0.95, -w, 1.5, 2, w * 2, pick(['#a9aaa8', '#a2a3a2'])); k.box('acp', -0.5, E + 1.02, -w - 0.05, 1.6, 0.07, w * 2 + 0.1, '#8f908e'); for (let z = -w; z < w; z += 1.3) k.box('dark', -0.458, E - 0.95, z, 0.006, 1.96, 0.02, '#6d6e6d'); }
    // the other ends: open frame of struts under a red-brown edge that follows the sheet
    for (const x of [b || F.box.includes(r) ? null : 0, b === N - 1 ? L : null]) if (x !== null) near(k, x, 0, 0, x ? Math.PI / 2 : -Math.PI / 2, () => { const w = W * sz + 0.05, y = (z) => vault(Math.min(W, Math.abs(z) / sz)), top = Array.from({ length: 13 }, (_, q) => { const z = -w + q * 2 * w / 12; return [z, y(z) + 0.08]; }), low = top.map(([z, h]) => [z, h - 0.24]).reverse(), base = E - (r < 2 ? 0.55 : 0.9); plate(k, 'metal', [...low, ...top], 0, 0.05, r === 4 ? '#4a4643' : '#84503f'); k.box('metal', -w + 0.5, base, -0.02, w * 2 - 1, 0.07, 0.07, BLACK); const n = 8; for (let q = 0; q <= n; q++) { const z = -w + 0.5 + q * (2 * w - 1) / n; k.box('metal', z - 0.02, base, 0, 0.04, Math.max(0.1, y(z) - 0.12 - base), 0.03, BLACK); if (q < n) { const z2 = z + (2 * w - 1) / n; k.tube('metal', [[z, q % 2 ? y(z) - 0.15 : base, 0.02], [z2, q % 2 ? base : y(z2) - 0.15, 0.02]], 0.02, BLACK, 4); } } });
    k.m = base;
  }
}
/** Yellow steel barrier of the police, plain: what stands on it could not be read. */
function barrier(k, e, n, face) { stand(k, e, n, face); const c = '#c9a22e'; for (const x of [-0.95, 0.95]) { k.tube('metal', [[x, 0.05, -0.28], [x, 1.1, 0], [x, 0.05, 0.28]], 0.024, c, 5); } for (const y of [0.35, 0.72, 1.1]) k.tube('metal', [[-0.95, y, 0], [0.95, y, 0]], 0.022, c, 5); k.box('paint', -0.8, 0.74, -0.012, 1.6, 0.34, 0.024, '#d2b03a'); for (let i = 0; i < 4; i++) k.box('paint', -0.72 + i * 0.4, 0.745, -0.026, 0.2, 0.33, 0.052, '#26262a'); }
/** Drain grate in the ground: a dark pit under flat bars, laid across a way. */
export function grate(k, R, A, B, w = 0.7) { const a = [A[0], g(...A), A[1]], b = [B[0], g(...B), B[1]], n0 = Math.max(1, Math.round(Math.hypot(B[0] - A[0], B[1] - A[1]) / 2)); for (let i = 0; i < n0; i++) { const p = mix(A, B, i / n0), q = mix(A, B, (i + 1) / n0), L = run(k, [p[0], terrainHeight(...p), p[1]], [q[0], terrainHeight(...q), q[1]]); k.box('dark', 0, -0.05, -w / 2, L, 0.07, w, '#211f1d'); for (const z of [-w / 2 - 0.06, w / 2]) k.box('metal', 0, -0.05, z, L, 0.09, 0.06, '#6a635a'); for (let x = 0.06; x < L; x += 0.125) R.at('bar', x, 0.032, 0, 0, pick(['#6b6359', '#5c554c', '#776d61']), [1, 1, w]); } void a; void b; }
export const bar = (R) => R.shape('bar', (t) => t.box('metal', 0, -0.03, -0.5, 0.045, 0.034, 1, '#fff'), { reach: 60, shade: 0 });
/** Round concrete wall about a tree, earth inside. */
export function treering(k, e, n, r = 1.75, h = 0.62) { const y = terrainHeight(e, n); k.frame(e, y, n); for (let i = 0; i < 20; i++) near(k, 0, 0, 0, i * Math.PI / 10 + 0.1, () => k.box('conc', -r * 0.158, -0.5, r - 0.2, r * 0.316, h + 0.5 + (i % 7 === 3 ? -0.06 : 0), 0.2, pick(['#9a9184', '#8f877a', '#a29a8c']))); cyl(k, 'conc', 0, -0.4, 0, r - 0.15, h + 0.28, '#6b4f39', 20); }
/** The first three platforms, the high mast between them, and what stands before the stand in the west. */
function north(k, S, P) { setSeed(6911); const R = shapes(k, P); bar(R); glows(R); for (const r of [0, 1, 2]) busroof(k, S, P, R, r); litmast(k, R, ...YARD.masts[0]); grate(k, R, ...YARD.grate, 0.8); for (const b of YARD.barriers) barrier(k, ...b); front(k, S, P, R); }
/** The other two, the pink house and Service Bus Stand Road. */
function south(k, S, P) { setSeed(6921); const R = shapes(k, P); bar(R); glows(R); for (const r of [3, 4]) busroof(k, S, P, R, r); litmast(k, R, ...YARD.masts[1]); pinkhouse(k, S, P, R); service(k, S, P, R); }
export const STAND = { sbkiosk: north, sbpink: south, sbtile3: fish, sbtile2: lanes, sbphone: rao, sbcorner: (k, S, P) => bunder(k, S, P, 0), sbbands: (k, S, P) => bunder(k, S, P, 1) };
