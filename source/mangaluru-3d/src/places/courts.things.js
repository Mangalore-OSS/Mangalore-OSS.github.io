// The court grounds: small buildings, walls and things. Marks as in courts.data.js: a from the air, v seen in a video or picture, e estimated.
import * as THREE from 'three';
import { rr, rnd, pick } from '../textures.js';
import { on, win, ac, slope, at } from '../route/parts.js';
import { prism, hexa, steps, handrail } from '../route/shape.js';
import * as D from './courts.data.js';
import { NP, SP, G, S1, FLOOR, OUT } from './courts.block.js';
import './courts.art.js';
import { H, V, stand, stood, turned, drip, every, walk } from './courts.kit.js';

const CREAM = '#d9cfb0', RED = '#a2503c', WHITE = '#dedbd0', IRON = '#2c3b34', flat = (P) => P.map(([e, n]) => [e, -n]);

export function* things(k, S, P) { mouth(k, S, P); yield null; walls(k); yield null; yield* south(k, S); stair(k); yield null; flag(k); lamps(k); yield null; yield* site(k, S); front(k, S, P); east(k, P); yield null; wires(k); }

/** Folding barricade: crossed yellow bars between two posts. */
function barricade(k, a, b, h = 1.15) { const L = on(k, a, b, H(...a)), n = Math.max(2, Math.round(L / 0.3)), y1 = H(...b) - H(...a); for (let i = 0; i < n; i++) for (const s of [0, 1]) { const u = L * i / n, w = L * (i + 1) / n, d = y1 * i / n; k.tube('metal', [[u, d + (s ? 0.12 : h - 0.08), 0], [w, d + (s ? h - 0.08 : 0.12), 0]], 0.017, i % 2 ? '#d3a92c' : '#c99a2a', 4); } for (const [x, y] of [[0, 0], [L, y1]]) k.box('metal', x - 0.05, y, -0.05, 0.1, h + 0.08, 0.1, pick(['#5a4a33', '#c49a2f'])); }

/** Where the south drive leaves Court Road. m, v [RBS781 K4fy3 of May 2025] */
function mouth(k, S, P) {
  const p = walk(D.DRIVE.map((q) => [q[0], q[1]]))[1], side = (s, d) => { const q = p(s); return [q[0] - q[3] * d, q[1] + q[2] * d]; };
  { const a = side(10.6, -3.5), b = side(10.2, -5.9); barricade(k, a, b); stood(k, ...side(10.8, -3.2)); k.box('metal', -0.06, -0.2, -0.06, 0.12, 1.35, 0.12, '#3b3428'); } { const a = side(13, 3.5), b = side(13.2, 5.1); barricade(k, a, b, 1.05); }
  stand(k, [side(3.4, -3.9), side(6.4, -3.7), side(10, -3.6)], 0.34, 0.42, 'laterite', '#8f6a58', { sink: 0.5 }); { const q = side(11.8, -5); stood(k, ...q, 20); k.box('paint', 0, 0.9, 0, 0.62, 0.42, 0.03, '#d7d6cf'); for (const x of [0.06, 0.52]) k.box('metal', x, -0.2, -0.02, 0.04, 1.1, 0.04, '#6a665e'); S.add(k.m, 0.03, 0.93, 0.035, 0.56, 0.36, { art: 'courtsPark', unlit: true }); }
  for (let i = 0; i < 21; i++) { const q = side(rr(0.6, 8.4), rr(3.5, 6)); stood(k, ...q, rr(-30, 60)); k.box('conc', -0.7, rr(-0.05, 0.06), -0.4, rr(0.8, 1.5), rr(0.1, 0.18), rr(0.5, 0.9), pick(['#9a9384', '#a8a192', '#857e70', '#8f8a7a']), [rr(-0.12, 0.12), 0, rr(-0.14, 0.14)]); } // old stone slabs thrown beside the road
  for (let i = 0; i < 16; i++) P.tuft(...side(rr(1, 12), rr(3.2, 5)), rr(0.15, 0.35)); for (let i = 0; i < 13; i++) P.shrub(...side(rr(5, 13), rr(5.2, 7.4)), rr(0.8, 1.5), pick(['vine', 'broad', 'vine']), 26, rr(0.75, 1.1)); // creepers down to the stones
  { const a = [-278.9, -120.8], b = [-276.8, -121.9]; on(k, a, b, H(-277.8, -121.3)); for (const x of [0.1, 2.2]) k.tube('metal', [[x, -0.4, -0.05], [x, 2.2, -0.05]], 0.03, '#8b8f8c', 6); k.box('paint', 0, 1.05, -0.04, 2.35, 1.15, 0.03, '#e9e4d2'); S.add(k.m, 0.02, 1.07, 0.0, 2.31, 1.11, { art: 'courtsFood', unlit: true }); } // board of the eating place behind the trees, without its name
}

/** Low stained wall over the drop, retaining walls of the yard. v, lines a */
function walls(k) {
  stand(k, D.LOWWALL, 0.72, 0.3, 'plaster', '#9a9182', { cap: '#7c7566', capH: 0.05, over: 0.04, low: (e, n) => H(e, n) - 3.2, step: 1.6 });
  for (let i = 1; i < D.LOWWALL.length; i++) { const L = on(k, D.LOWWALL[i], D.LOWWALL[i - 1], 0), a = H(...D.LOWWALL[i]), b = H(...D.LOWWALL[i - 1]); for (let x = 0.2; x < L - 0.9; x += rr(0.4, 1)) drip(k, x, a + (b - a) * x / L + 0.68, rr(0.3, 0.8), rr(0.3, 0.68), 0.156, '#38352c', '#8d8474'); }
  const W = D.WHITEWALL; stand(k, W, 0.95, 0.2, 'plaster', WHITE, { cap: '#cfcbbd', capH: 0.06, over: 0.06, low: (e, n) => H(e, n) - 2, step: 2 }); { const L = on(k, W[1], W[0], 0); for (let x = 0.4; x < L - 1; x += rr(0.6, 2)) drip(k, x, 25.2 + 0.93, rr(0.3, 0.9), rr(0.3, 0.8), 0.106, '#6b675a', '#d3cfc2'); }
}

/** Long building below the south drive. Roof and its line a; walls with rows of small openings v; the rest e */
function* south(k, S) {
  const B = D.SOUTH, P = B.p, rows = [B.floor - 7.4, B.floor - 3.7, B.floor]; k.frame(); prism(k, 'plaster', flat(P), B.foot, B.top, CREAM); prism(k, 'conc', flat(P), B.top, B.top + 0.12, '#55524d'); yield null;
  for (let i = 0; i < P.length; i++) { const a = P[(i + 1) % P.length], b = P[i], L = on(k, a, b, 0); k.box('plaster', -0.1, B.top - 0.05, -0.18, L + 0.2, 0.5, 0.26, '#c9bf9f'); k.box('plaster', 0, B.top - 0.75, 0, L, 0.1, 0.7, '#c4ba9c'); for (const y of rows) { k.box('plaster', 0, y - 0.12, 0, L, 0.14, 0.05, '#b8ad8d');
    if (i === 1 && y === B.floor) continue; const seen = i === 5 || i === 4 || i === 3; for (let x = 0.9; x < L - 1; x += seen ? 1.15 : 3.1) { if (seen) for (const q of [1.9, 2.5]) { k.box('dark', x, y + q, 0.004, 0.62, 0.34, 0.02, '#2b2a26'); k.box('plaster', x - 0.05, y + q + 0.34, 0, 0.72, 0.05, 0.12, '#cfc5a6'); } else win(k, x, y + 0.9, 1.4, 1.4, { frame: '#8b9094', glass: '#2b3236' }); } }
    for (let x = 0.5; x < L - 1; x += rr(1, 2.6)) drip(k, x, B.top - 0.8, rr(0.3, 0.9), rr(1, 3), 0.012, '#6a6350', '#cfc5a6'); yield null; }
  // side to the drive: doors under a sheet roof, the post office with its red board and letter box
  { const L = on(k, P[2], P[1], B.floor), Y = 0.3; for (const [x, w, kind] of [[3, 1.1, 'door'], [6.4, 1.8, 'win'], [10.4, 1.1, 'door'], [13.4, 1.8, 'win'], [18.6, 2.4, 'post'], [23.4, 1.8, 'win'], [28, 1.1, 'door'], [31.4, 1.8, 'win'], [36, 2.2, 'gate'], [41, 1.8, 'win'], [45.4, 1.1, 'door']]) { if (kind === 'win') { win(k, x, Y + 0.9, w, 1.3, { frame: '#e0ddd2', glass: '#2b3236' }); for (let q = 0.15; q < w; q += 0.16) k.box('metal', x + q, Y + 0.9, 0.08, 0.015, 1.3, 0.015, '#c9c6bb'); } else k.box('paint', x, Y - 0.1, 0.01, w, 2.2, 0.06, kind === 'door' ? pick(['#5f7f8a', '#7b5a45']) : kind === 'post' ? '#3b2a26' : '#2a2b2c');
      if (kind === 'post') { S.add(k.m, x - 0.3, Y + 2.3, 0.08, 3, 0.75, { art: 'courtsPost', unlit: true }); turned(k, 'paint', x + 3.2, Y - 0.1, 0.35, [[0.2, 0], [0.2, 1.15], [0.24, 1.18], [0.22, 1.3], [0.05, 1.42], [0.001, 1.42]], '#b3231f', 14); k.box('dark', x + 3.08, Y + 0.85, 0.54, 0.24, 0.03, 0.02, '#1c1512'); } }
    slope(k, 'sheet', 0.3, L - 0.3, 2.62, 1.55, 3.05, 0.02, 0.03, '#8f9693'); for (let x = 1; x < L; x += 4) k.tube('metal', [[x, 1.6, 0.03], [x, 2.6, 1.45]], 0.02, '#74706a', 4); k.box('conc', 0, -1.2, 0, L, 1.42, 1.35, '#8a857b'); for (const x of [8.8, 21.4, 39]) ac(k, x, 1.9, 0.02);
    // way in between the shelter and the white wall: a slab over the gap with rails [a]
    { const m = k.m; k.box('conc', 33.6, 0, 1.3, 3, 0.24, 1.5, '#8d887e'); for (const x of [33.65, 36.55]) handrail(k, [[x, 0.24, 1.4], [x, 0.24, 2.7]], 0.9, { color: '#7f8684' }); k.m = m; } }
  // roof over two-wheelers: white sheets, brown edge [a]
  { const [a, b] = D.SHELTER, L = on(k, b, a, 0), h = H(...a); slope(k, 'sheet', -0.4, L + 0.4, h + 2.15, 1.3, h + 2.5, -1, 0.03, '#e2e3df'); k.box('paint', -0.4, h + 2.02, 1.29, L + 0.8, 0.16, 0.03, RED); for (let x = 0; x <= L + 0.01; x += L / 5) for (const z of [-0.85, 1.05]) k.tube('metal', [[x, h - 0.6, z], [x, h + 2.25, z]], 0.035, '#6d7573', 6); }
  for (const [x, z, r] of [[-196, -152, 0.8], [-181, -157, 0.8], [-168, -161, 0.75]]) { const y = B.top + 0.12; k.frame(x, y, z); turned(k, 'paint', 0, 0.35, 0, [[r, 0], [r, 1.2], [r * 0.5, 1.5], [0.2, 1.62], [0.001, 1.62]], '#1f2022', 16); k.box('conc', -0.9, 0, -0.9, 1.8, 0.35, 1.8, '#77736a'); }
}

/** Stair at the near end of the long building: red frames filled with pierced cream blocks. v [lItc9sPoMZc 2:36-3:55], place from the air */
function stair(k) {
  const Q = D.STAIR, h0 = 16, h1 = 30.4, Y = 23.4; k.frame(); prism(k, 'plaster', flat(Q), h0, Y, '#b9ad92'); prism(k, 'conc', flat(Q), h1, h1 + 0.25, '#8f897c');
  for (let i = 0; i < 4; i++) { const a = Q[(i + 1) % 4], b = Q[i], L = on(k, a, b, 0); for (const x of [0, L - 0.42]) k.box('plaster', x, h0, -0.42, 0.42, h1 - h0, 0.46, RED); for (const y of [Y - 0.2, Y + 3.3, h1 - 0.5]) k.box('plaster', 0, y, -0.4, L, 0.5, 0.42, RED);
    for (const [y0, y1] of [[Y + 0.3, Y + 3.3], [Y + 3.8, h1 - 0.5]]) { if (i === 0 && y0 < Y + 1) { k.box('dark', 0.5, y0, -0.35, L - 1, y1 - y0, 0.05, '#25211d'); continue; } const w = L - 0.84, n = Math.max(2, Math.round(w / 0.42)), m = Math.round((y1 - y0) / 0.42), u = w / n, v = (y1 - y0) / m; k.box('plaster', 0.42, y0, -0.3, w, y1 - y0, 0.14, '#ded3ae'); for (let p = 0; p < n; p++) for (let q = 0; q < m; q++) { const g = new THREE.CircleGeometry(0.115, 8); g.translate(0.42 + (p + 0.5) * u, y0 + (q + 0.5) * v, -0.152); k.add('dark', g, '#2d281f'); } } }
  { const L = on(k, Q[1], Q[0], 0), y = H(...Q[0]); steps(k, 'conc', 1, L - 2, 1.6, Math.min(y, Y) - 0.1, 0.1, Y + 0.3, '#8b8579'); }
}

/** Flagpole and red stepped plinth with the pillar of lions, on a low platform with a white edge, before the west tower. v [10cr-pEEzr4 0:26-0:30, CYVSF4q8abU 1:38] */
function flag(k) {
  stood(k, -196.4, -103.2, -8.5); k.box('conc', -2.9, -0.2, -1.6, 5.8, 0.36, 3.2, '#8f8a7e'); for (const [x, z, w, d] of [[-3, -1.7, 6, 0.18], [-3, 1.52, 6, 0.18], [-3, -1.52, 0.18, 3.04], [2.82, -1.52, 0.18, 3.04]]) k.box('conc', x, -0.2, z, w, 0.46, d, '#d9d6ca');
  for (let i = 0; i < 3; i++) k.box('plaster', -1.1 + i * 0.27, 0.16 + i * 0.2, -1 + i * 0.25, 2.2 - i * 0.54, 0.2, 2 - i * 0.5, i % 2 ? '#c2523f' : RED); k.tube('metal', [[1.9, 0.1, 0.2], [1.9, 9.6, 0.2]], 0.05, '#c9ccca', 8, 0.03); turned(k, 'metal', 1.9, 9.6, 0.2, [[0.001, 0], [0.07, 0.05], [0.05, 0.13], [0.001, 0.16]], '#c7a24a', 8);
  const c = '#c9c4b4'; turned(k, 'conc', 0, 0.76, 0, [[0.3, 0], [0.26, 0.08], [0.2, 0.14], [0.19, 0.6], [0.27, 0.7], [0.31, 0.85], [0.25, 0.95], [0.3, 1], [0.3, 1.14], [0.001, 1.16]], c, 14); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4, x = Math.cos(a) * 0.13, z = Math.sin(a) * 0.13; for (const [y, r, s] of [[2.02, 0.12, 1.3], [2.24, 0.115, 1]]) { const g = new THREE.SphereGeometry(r, 9, 7); g.scale(1, s, 1); g.translate(x * (y > 2.1 ? 1.25 : 1), y, z * (y > 2.1 ? 1.25 : 1)); k.add('conc', g, c); } }
}

/** Dark green lamp posts with a head like a bucket. v */
function lamps(k) { for (const { e, n, H: T } of D.LAMPS) { stood(k, e, n); k.box('conc', -0.2, -0.3, -0.2, 0.4, 0.42, 0.4, '#8c867a'); k.tube('metal', [[0, 0, 0], [0, T - 0.45, 0]], 0.06, IRON, 8, 0.045); turned(k, 'metal', 0, 0.1, 0, [[0.11, 0], [0.1, 0.5], [0.06, 0.6]], IRON, 8); turned(k, 'metal', 0, T - 0.5, 0, [[0.05, 0], [0.16, 0.06], [0.05, 0.1]], IRON, 10); turned(k, 'glass', 0, T - 0.4, 0, [[0.1, 0], [0.2, 0.42]], '#d9d8cb', 12); turned(k, 'metal', 0, T + 0.02, 0, [[0.25, 0], [0.22, 0.05], [0.06, 0.14], [0.001, 0.2]], IRON, 12); } }

/** Where the red court stood until the autumn of 2026: red earth, what is left of the plinth, timber and tiles put aside, tape. v [The Hindu, thumbnail; Mega Media 5 Nov 2026]; where each heap lies e */
function* site(k, S) {
  // posts and tape along the yard and the passage, with a way in for lorries left open
  const T = [[-247.4, -87.2], [-236, -92.2], [-229.4, -95.2]], T2 = [[-222.4, -98.3], [-214, -101.8], [-207.2, -104.6], [-208.2, -110.8], [-211.6, -119], [-213.4, -122.6]]; for (const L of [T, T2]) { const pts = []; every(L, 2.7, (e, n) => pts.push([e, n, rr(0.9, 1.1)])); for (const [i, [e, n, h]] of pts.entries()) { k.frame(e, H(e, n), n, rr(0, 3)); k.tube('wood', [[0, -0.3, 0], [rr(-0.05, 0.05), h + 0.1, rr(-0.05, 0.05)]], 0.03, pick(['#cdb48e', '#b89f7a', '#dcc49c']), 5); const q = pts[i + 1]; if (!q) continue; const a = V(e, H(e, n) + h, n), b = V(q[0], H(q[0], q[1]) + q[2], q[1]), N = 9; k.frame(); for (let j = 0; j < N; j++) { const s = (t) => { const v = a.clone().lerp(b, t); v.y -= 0.22 * 4 * t * (1 - t); return v; }, u = s(j / N), w = s((j + 1) / N), d = new THREE.Vector3(0, 0.04, 0), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([u.clone().add(d), u.clone().sub(d), w.clone().sub(d), u.clone().add(d), w.clone().sub(d), w.clone().add(d), u.clone().add(d), w.clone().sub(d), u.clone().sub(d), u.clone().add(d), w.clone().add(d), w.clone().sub(d)].flatMap((v) => v.toArray()), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(24), 2)); g.computeVertexNormals(); k.add('paint', g, j % 2 ? '#d8d5cd' : '#b8322c'); } } } yield null;
  // stumps of the laterite plinth along the lane side and at the west end
  { const L = on(k, [-250.2, -88.4], [-236.6, -94.1], D.PIT); for (let x = 0; x < L;) { const w = rr(0.34, 0.6), t = 0.5 + 0.35 * Math.sin(x * 1.3) + 0.2 * Math.sin(x * 3.1); for (let y = -0.2; y < t; y += 0.26) if (rnd() < 0.9) k.box('laterite', x, y, rr(-0.2, -0.14), w - 0.03, 0.24, 0.42, pick(['#a4745c', '#b07f66', '#8f6551'])); x += w; } } yield null;
  const at0 = (e, n, deg = 0) => stood(k, e, n, deg);
  for (let i = 0; i < 24; i++) { at0(-241 + rr(-0.7, 0.7), -101.4 + rr(-0.5, 0.5), 22 + rr(-3, 3)); const y = 0.1 + Math.floor(i / 5) * 0.19; k.box('plaster', -2.6 + rr(-0.3, 0.3), y, -0.5 + (i % 5) * 0.22, rr(3.6, 5.6), 0.17, 0.17, pick(['#8a6d50', '#755a42', '#9a7d5e', '#66503c'])); } // roof timbers
  for (const [e, n, r] of [[-234, -104.6, 34], [-233.4, -105.5, 28], [-234.8, -106.5, 17]]) { at0(e, n, 24); for (let i = 0; i < r; i++) for (let q = 0; q < 3; q++) if (i < r - q * 2.4 && rnd() < 0.96) k.box('plaster', i * 0.1, q * 0.4 * (q ? 1 : 1), rr(-0.02, 0.02), 0.03, 0.38, 0.24, pick(['#b9694a', '#a85a3e', '#c47a58', '#96503a'])); } yield null; // tiles stood on edge
  { const g = [[-222.6, -105.4, 1.9, 0.9], [-220.6, -106.6, 1.3, 0.6], [-245, -98.4, 1.6, 0.7]]; for (const [e, n, r, h] of g) { at0(e, n); for (let i = 0; i < 46; i++) { const a = rr(0, 6.28), d = Math.sqrt(rnd()) * r; k.box(pick(['plaster', 'conc', 'plaster']), Math.cos(a) * d, h * (1 - d / r) * rr(0.5, 1) - 0.1, Math.sin(a) * d, rr(0.14, 0.42), rr(0.1, 0.24), rr(0.14, 0.3), pick(['#b98468', '#a98a74', '#c9bba5', '#a5745c', '#d6cab4', '#c08e70']), [rr(-0.5, 0.5), rr(0, 3), rr(-0.5, 0.5)]); } } } yield null;
  // shed with the numbered parts of the old courtroom: the reports tell of it, no picture shows it
  { at0(-248.8, -100.8, 22); for (const x of [0, 3, 6]) for (const z of [0, -3.8]) k.tube('metal', [[x, -0.3, z], [x, 2.7 - (z ? 0.45 : 0), z]], 0.045, '#7b817f', 6); slope(k, 'sheet', -0.4, 6.4, 2.75, 0.5, 2.25, -4.3, 0.03, '#4f7fa6'); for (let i = 0; i < 16; i++) k.box('wood', 0.4 + (i % 4) * 0.12, 0.05 + Math.floor(i / 4) * 0.2, -3.4, 0.11, 0.17, rr(2.4, 3), pick(['#a07a5e', '#b58c6c'])); for (let i = 0; i < 6; i++) k.box('wood', 2.2 + i * 0.1, 0, -3.2, 0.06, 2.1 + (i % 2) * 0.1, 0.9, pick(['#6b4a36', '#4f6f7c']), [0, 0, 0.16]); k.box('tile', 3.7, 0, -3.3, 1.7, 0.7, 2.6, '#b97a5a'); k.box('sheet', 3.6, 0.7, -3.4, 1.9, 0.02, 2.8, '#3f6f9a'); }
  { at0(-225.9, -96.6, 157); k.box('paint', -0.8, 0.7, 0, 1.6, 0.8, 0.03, '#d9b02c'); for (const x of [-0.75, 0.7]) k.box('metal', x, -0.2, -0.04, 0.05, 1.8, 0.05, '#5b564d'); S.add(k.m, -0.76, 0.73, 0.036, 1.52, 0.74, { art: 'courtsWork', unlit: true }); }
}

/** Before and beside the block: boards, plants in pots, bins, chairs, the blue board on the west side. v */
function front(k, S, P) {
  { const a = NP(45.4, OUT + 1.1), b = NP(43.2, OUT + 1.1), L = on(k, a, b, H(...a)); for (const x of [0, L - 0.07]) k.box('metal', x, -0.2, 0, 0.07, 2.3, 0.07, '#3f4448'); k.box('metal', 0, 0.85, 0, L, 1.35, 0.1, '#2f4f8a'); k.box('metal', -0.1, 2.2, -0.15, L + 0.2, 0.05, 0.5, '#8a2f2a'); S.add(k.m, 0.08, 0.92, 0.11, L - 0.16, 1.2, { art: 'courtsNotice', unlit: true }); }
  for (const [s, p, r] of [[45.4, 3.6, 0.24], [45.2, 4.7, 0.2], [44.6, 4.2, 0.2], [57.9, 4.2, 0.22], [19.2, 3.4, 0.2], [24.8, 4.4, 0.2]]) { const q = NP(s, p); stood(k, ...q); turned(k, 'conc', 0, 0, 0, [[r * 0.7, 0], [r, 0.42], [r * 1.08, 0.46], [r * 0.9, 0.46], [r * 0.85, 0.36], [0.001, 0.36]], pick(['#8f4a36', '#a35a42']), 12); P.shrub(q[0], q[1], 0.34, 'fine', 14, 1); }
  for (const [s, p, c] of [[58.6, 3.4, '#2f7a4a'], [59.3, 3.4, '#2f5a9a'], [24.4, 3.4, '#2f7a4a']]) { stood(k, ...NP(s, p), 8); turned(k, 'paint', 0, 0, 0, [[0.24, 0], [0.3, 0.75], [0.32, 0.78], [0.2, 0.98], [0.001, 1]], c, 12); }
  { on(k, G, S1, 0); k.m = at(k, 2.2, FLOOR + 3.05, -1.24); k.box('metal', 0, 0, 0, 7.4, 0.95, 0.08, '#2a5fa6'); S.add(k.m, 0.05, 0.05, 0.085, 7.3, 0.85, { art: 'courtsWest', unlit: true }); } // [lItc9sPoMZc 4:35]
  barricade(k, NP(46.3, 4.2), NP(46.3, 6.1), 1.1); barricade(k, NP(46.9, 3.4), NP(47.1, 5), 1.1); // yellow bars at the west side of the porch (The Hindu 2026)
  { stood(k, ...NP(15.6, 3.4), -8.5); k.tube('paint', [[0, 0, 0], [0, 0.95, 0], [0.12, 1.12, 0], [0.45, 1.12, 0], [0.55, 1.05, 0]], 0.075, '#a63a2c', 9); k.tube('paint', [[0.55, 1.05, -0.09], [0.55, 1.05, 0.09]], 0.13, '#a63a2c', 9); k.tube('paint', [[0, 0.12, 0], [-1.7, 0.12, 0]], 0.06, '#a63a2c', 8); } // red hydrant pipe by the west tower [tqWDL5Upqqs 3:15]
  for (let i = 0; i < 7; i++) { const a = SP(5 + i * 9.6, 0.5); k.frame(a[0], 0, a[1], -0.22); k.tube('paint', [[0, 25, -0.42], [0, 51, -0.42]], 0.055, '#cfcabc', 6); } // rain pipes
}

/** East and south-east of the block: a sheet roof at the corner of the front and a small house with a red roof. Roofs a, all else e. The blue roof seen from the air further south is the awning of the east side (courts.block.js) */
function east(k, P) {
  { const L = on(k, NP(63.8, OUT + 0.02), NP(59, OUT + 0.02), H(-140, -114)); slope(k, 'sheet', 0, L, 2.4, 2.2, 2.9, 0, 0.03, '#a5523f'); for (const x of [0.1, L - 0.1]) k.tube('metal', [[x, -0.3, 2.1], [x, 2.4, 2.1]], 0.035, '#7a7f7c', 6); }
  { const a = [-145.2, -159.6], b = [-140, -160.9], h = H(-142.5, -159), L = on(k, b, a, h), W = 4.8; k.box('plaster', 0, -3, -W, L, 5.7, W, '#d8cba6'); k.box('plaster', -0.04, -0.2, -W - 0.04, L + 0.08, 0.7, W + 0.08, '#9c4a38'); slope(k, 'tile', -0.5, L + 0.5, 2.6, 0.6, 4.1, -W / 2, 0.09, '#b06a50'); slope(k, 'tile', -0.5, L + 0.5, 2.6, -W - 0.6, 4.1, -W / 2, 0.09, '#b06a50'); hexa(k, 'plaster', [[0.02, 2.6, 0], [0.02, 2.6, -W], [0.02, 4, -W / 2 - 0.02], [0.02, 4, -W / 2 + 0.02]], [[L - 0.02, 2.6, 0], [L - 0.02, 2.6, -W], [L - 0.02, 4, -W / 2 - 0.02], [L - 0.02, 4, -W / 2 + 0.02]], '#d8cba6'); k.box('paint', 0.7, 0, 0.01, 0.95, 2, 0.05, '#5f7f8a'); win(k, 2.6, 0.9, 1.2, 1.1, { frame: '#e0ddd2' }); k.box('conc', 0.4, -0.3, 0, 1.6, 0.4, 0.7, '#8f897d'); }
  P.shrub(-138.4, -161, 0.9, 'broad', 24, 1);
}

/** Concrete poles along the south drive with their wires. First m, rest e */
function wires(k) {
  const top = D.POLES.map(([e, n, T]) => { const h = H(e, n); k.frame(); k.tube('conc', [V(e, h - 0.5, n), V(e + rr(-0.12, 0.12), h + T, n)], 0.15, pick(['#7d7468', '#6a6055']), 7, 0.1); k.frame(e, h + T - 0.35, n, 1.2); k.box('metal', -0.6, 0, -0.04, 1.2, 0.08, 0.08, '#5a463a'); return [e, h + T - 0.3, n]; }); top.push([...SP(20, 0.1).slice(0, 1), 33, SP(20, 0.1)[1]]);
  for (let i = 1; i < top.length; i++) { const [a, b] = [top[i - 1], top[i]].map((p) => V(...p)); for (const o of [-0.5, 0, 0.5]) { const p = (t) => { const v = a.clone().lerp(b, t); v.y -= (0.5 + o * 0.2) * 4 * t * (1 - t); v.x += o; return v; }; k.frame(); k.tube('dark', [p(0), p(0.25), p(0.5), p(0.75), p(1)], 0.012, '#17181a', 3); } }
}
