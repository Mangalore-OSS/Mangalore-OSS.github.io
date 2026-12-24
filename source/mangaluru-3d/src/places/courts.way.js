// The way beside the Pre-University College: from St Aloysius College Road through its gate into the yard of the courts, with the wall at the east end of the yard and what stands there. What is seen, measured and estimated: courts.data.js (COLLEGE, GATE, EASTWALL, LAWN).
import * as THREE from 'three';
import { rr, rnd, pick } from '../textures.js';
import { on, slope } from '../route/parts.js';
import * as D from './courts.data.js';
import { campusHeight } from './aloysius.data.js';
import { H, lay, stripe, kerb, stand, stood, earth, worn, shift, litter, walk, dist } from './courts.kit.js';

const xy = (P) => P.map((p) => [p[0], p[1]]), LINE = xy(D.COLLEGE), HALF = 2.7, band = (P, l, r) => [...shift(P, l), ...shift(P, -r).reverse()];
/** An edge that wanders a little, as that of an old road does. */
const loose = (P, d, m) => { const [L, a] = walk(shift(P, d)), Q = []; for (let s = 0; s <= L; s += 1.1) { const p = a(Math.min(s, L)), w = 0.09 * Math.sin(s * 1.3 + m) + rr(-0.05, 0.05); Q.push([p[0] - p[3] * w, p[1] + p[2] * w]); } return Q; };
const ROAD = [...loose(LINE.slice(0, 6), HALF, 0), [-124.6, -121.6], [-124.6, -115.9], [-119.2, -115.8], ...loose(LINE, -HALF, 2).reverse()], DRIVE = band(xy(D.TOCOLLEGE), 1.9, 1.9);
/** Under these the earth keeps low; the last is the end of the campus road, which has its own tar. */
export const TARRED = [ROAD, DRIVE, [[-101.4, -131.8], [-88, -131], [-86, -141.6], [-96, -141], [-101.4, -139]]];

/** Metres from the ground to the top of the tar. At the east end it runs down to that of the campus road (aloysius.pu.js), which is laid on the campus ground and a little higher in the middle. */
const top = (e, n) => { const t = Math.max(0, Math.min(1, (e + 106) / 4.8)); return t ? 0.06 * (1 - t) + t * (campusHeight(e, n) - H(e, n) + 0.058 - 0.04 * Math.min(1, D.strand(D.COLLEGE, e, n)[0] / HALF)) : 0.06; };
export function* way(kg, kb) {
  // old grey tar and cement like the rest of the road, patched, darker along the wall where water stands
  // at the east end it comes down to the tar of the campus road, which begins 7 cm lower; a sill of cement in the gate covers the joint between tar and blocks
  lay(kg, 'conc', ROAD, top, worn('#77746d', 0.1, 0.7), { cell: 1.2 }); stripe(kg, 'conc', [[-124.78, -116.3], [-124.74, -118.6], [-124.78, -120.9]], 0.62, 0.08, worn('#8f897d', 0.08), { step: 0.8 }); lay(kg, 'conc', DRIVE, 0.06, worn('#a19a8c', 0.08), { cell: 1.4 });
  for (const [e, n, w, d, c] of [[-111, -133.4, 2.4, 1.3, '#5f5c57'], [-121.6, -124, 1.3, 2.2, '#68645d'], [-105.4, -136, 1.8, 1.1, '#87837a'], [-122.8, -119.4, 1.5, 1.9, '#5d5a55']]) lay(kg, 'conc', [[e, n], [e + w, n + 0.2], [e + w - 0.2, n + d], [e + 0.2, n + d - 0.1]], 0.074, c, { cell: 1 });
  for (const s of [7.5, 13, 18.5, 24.5]) { const p = walk(LINE)[1](s); stripe(kg, 'dark', [[p[0] - p[3] * 2.5, p[1] + p[2] * 2.5], [p[0] + p[3] * 2.4 + rr(-0.2, 0.2), p[1] - p[2] * 2.4]], 0.025, 0.073, '#57534b'); } yield null;
  // earth and leaves blown over both edges; red-brown kerb with a bed on the south side, lawn behind it with patches of bare clay
  lay(kg, 'soil', band(loose(LINE.slice(0, 6), -HALF - 0.05, 1), 0.3, 0.35), 0.082, worn(earth('#7d6a52'), 0.14), { cell: 1 }); lay(kg, 'soil', band(shift(LINE.slice(0, 5), HALF + 0.75), 0.5, 0.5), 0.09, worn(earth('#6d5b45'), 0.14), { cell: 1 });
  kerb(kg, shift(LINE.slice(0, 5), HALF + 0.12), { h: 0.24, colors: ['#8a4a3e', '#7e443a', '#935246'], bare: 0.16, lost: 0.03 }); lay(kg, 'verge', D.LAWN, 0.06, (e, n) => new THREE.Color('#a9cf7c').lerp(new THREE.Color('#cbbf86'), 0.5 + 0.5 * Math.sin(e * 0.7 + 1.5 * Math.sin(n * 0.6))), { cell: 1.6 }); yield null;
  for (const [e, n, r, m] of [[-116.4, -141, 1.5, 0], [-105.6, -143.8, 2, 2], [-109, -150.2, 1.3, 4], [-100.6, -150.6, 1.2, 1]]) lay(kg, 'soil', Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8, q = r * (1 + 0.2 * Math.sin(a * 3 + m)); return [e + Math.cos(a) * q * 1.4, n + Math.sin(a) * q]; }), 0.08, worn(earth('#a5764f'), 0.1), { cell: 1 });
  stand(kg, shift(xy(D.TOCOLLEGE), -2.1), 0.45, 0.25, 'plaster', '#b3a78f', { low: (e, n) => H(e, n) - 4, step: 1.8 }); // low edge over the drop to the lower yard of the college. e
  litter(kg, [[-101, -134, 3, 160], [-108, -132.4, 3, 220], [-116, -129.4, 3, 240], [-119.4, -122, 3, 200], [-121, -117.6, 2.4, 160], [-112, -142, 6, 160], [-115.6, -117.4, 6, 420], [-110.6, -124.4, 5, 340], [-119.4, -112, 4, 200], [-104.4, -128.6, 4, 200]], (e, n) => (e > -101 ? campusHeight(e, n) - H(e, n) + 0.06 : D.strand(D.COLLEGE, e, n)[0] < HALF ? top(e, n) + 0.02 : 0.085)); yield null;
  wall(kb); gate(kb); yard(kb); yield null;
}

/** Dark stone wall, streaked, with a pale worn coping; white plate on it (its writing cannot be read). */
function wall(k) {
  for (const P of D.EASTWALL) stand(k, P, 2.02, 0.3, 'rubble', '#f4efe6', { cap: '#8f897b', capH: 0.07, over: 0.05, step: 1.5 });
  const plate = (e, n, w, h) => { on(k, [e, n + w / 2], [e + 0.02, n - w / 2], H(e - 0.5, n)); return [w, h]; };
  // the wall runs north to south, its face to the yard looks west; x to the south, z to the west
  { plate(-125.36, -111.2, 0.9, 0.5); k.box('paint', 0, 1.1, 0.1, 0.9, 0.5, 0.03, '#dfddd4'); for (let i = 0; i < 3; i++) k.box('paint', 0.1, 1.22 + i * 0.12, 0.132, rr(0.45, 0.7), 0.035, 0.004, '#6d7076'); }
  { plate(-125.02, -126, 0.7, 0.45); for (const [x, y] of [[0, 1.42], [-0.12, 0.92]]) { k.box('paint', x, y, 0.1, 0.72, 0.42, 0.03, '#e2e0d8'); k.box('paint', x + 0.1, y + 0.2, 0.132, 0.5, 0.05, 0.004, '#74777c'); } } // two plates one over the other, 2017
}

/** Two leaves of thin upright bars in a yellow-brown frame between square pillars, both swung out to the college and standing open. The north one points east, as in the picture of The Hindu; the south one is hidden there and lies folded back along the wall (ESTIMATED): straight out it stood across the way of everybody who comes down College Road. */
function gate(k) {
  const { a, b, h } = D.GATE, W = dist(a, b) / 2 - 0.12;
  for (const [i, p] of [a, b].entries()) { const t = i ? -0.2 : 0.2; stood(k, p[0], p[1] + t); k.box('plaster', -0.22, -0.6, -0.22, 0.44, h + 0.75, 0.44, '#8d8576'); k.box('conc', -0.27, h + 0.15, -0.27, 0.54, 0.1, 0.54, '#7a7365'); k.box('dark', -0.225, -0.05, -0.225, 0.45, 0.4, 0.45, '#5b564b'); }
  for (const [p, turn] of [[a, 0.05], [b, -1.4]]) { const n0 = p[1] + (p === a ? -0.06 : 0.02), e0 = p[0] + (p === a ? 0.24 : 0.34), F = '#a98a4c', q = [e0 + Math.cos(turn) * W, n0 + Math.sin(turn) * W], L = on(k, [e0, n0], q, Math.max(H(e0, n0), H(...q)) + 0.09); for (const [x, y, w, t] of [[0, 0, 0.05, h - 0.1], [L - 0.05, 0, 0.05, h - 0.1], [0, 0, L, 0.05], [0, 0.95, L, 0.04], [0, h - 0.15, L, 0.05]]) k.box('metal', x, y, -0.025, w, t, 0.05, F); for (let x = 0.13; x < L - 0.08; x += 0.115) k.box('metal', x + rr(-0.004, 0.004), 0.04, -0.008, 0.016, h - 0.16, 0.016, rnd() < 0.2 ? '#7d6238' : '#94793f'); k.tube('metal', [[L - 0.12, 0.5, 0.03], [L - 0.12, 0.03, 0.03]], 0.012, '#5c4a2f', 5); }
}

/** North-east corner of the yard: open stand for two-wheelers with a sloping sheet roof and a white rail, a dark sheet panel between posts, mesh beside it, a cone. Seen from the front (The Hindu 2026; 2017), the places about 1 m. */
function yard(k) {
  const L = on(k, [-133.6, -108.7], [-127.8, -108.1], H(-131, -108)); slope(k, 'sheet', -0.35, L + 0.35, 2.35, 0.3, 2.95, -3.7, 0.035, '#a8876c'); k.box('metal', -0.35, 2.28, 0.28, L + 0.7, 0.08, 0.04, '#6d5a49'); for (const x of [0, L / 2, L]) for (const z of [0.05, -3.4]) k.tube('metal', [[x, -0.3, z], [x, z < 0 ? 2.88 : 2.33, z]], 0.035, '#e3e2dc', 6);
  for (const y of [0.55, 1]) k.tube('metal', [[0, y, -3.4], [L, y, -3.4]], 0.022, '#e3e2dc', 5); for (const x of [0, L]) for (const y of [0.55, 1]) k.tube('metal', [[x, y, -3.4], [x, y, -0.3]], 0.022, '#e3e2dc', 5); k.box('paint', 0.5, 0.75, 0.1, 0.62, 1.25, 0.03, '#e8e6de'); k.box('paint', 0.5, 1.62, 0.132, 0.62, 0.38, 0.004, '#d9772c'); for (let i = 0; i < 4; i++) k.box('paint', 0.57, 0.86 + i * 0.18, 0.132, rr(0.3, 0.46), 0.05, 0.004, '#7b7e85');
  { const M = on(k, [-131.2, -103.9], [-127.4, -103.6], H(-129, -103.7)); k.box('sheet', 0.05, 0.2, 0, 2.9, 2, 0.03, '#46515f'); for (const x of [0, 1.5, 3, M]) k.box('metal', x - 0.03, -0.3, -0.04, 0.06, 2.6, 0.06, '#3d4146'); for (let x = 3.1; x < M; x += 0.14) k.box('metal', x, 0.15, 0, 0.012, 2, 0.012, '#7d817f'); for (let y = 0.15; y < 2.2; y += 0.2) k.box('metal', 3, y, 0, M - 3, 0.012, 0.012, '#7d817f'); }
  { stood(k, -148.3, -106.4); const g = new THREE.ConeGeometry(0.14, 0.68, 12); g.translate(0, 0.39, 0); k.add('paint', g, '#d8601f'); k.box('paint', -0.19, 0.045, -0.19, 0.38, 0.035, 0.38, '#bb4f18'); const r = new THREE.CylinderGeometry(0.075, 0.095, 0.1, 12); r.translate(0, 0.44, 0); k.add('paint', r, '#e6e3da'); }
}

/** Tall yellow-stemmed bamboo and thicket behind the wall, clipped shrubs in the bed, bushes and small trees of the garden. */
export function* waygreen(k, P) {
  const off = (e, n) => { let d = 99; for (let i = 1; i < LINE.length; i++) { const [a, b] = LINE[i - 1], x = LINE[i][0] - a, y = LINE[i][1] - b, t = Math.max(0, Math.min(1, ((e - a) * x + (n - b) * y) / (x * x + y * y))); d = Math.min(d, Math.hypot(a + x * t - e, b + y * t - n)); } return d; }, clear = (e, n, r) => off(e, n) > HALF + r && !TARRED.some((Q) => D.inside(Q, e, n)) && e > -124;
  for (const [e, n, s] of [[-121.4, -107.6, 1.1], [-120.2, -110.2, 1.2], [-122.4, -104.4, 0.95], [-117.2, -106.4, 1.05]]) { const g = H(e, n); for (let i = 0; i < 17; i++) { const a = rnd() * 6.283, r = rr(0.1, 0.7) * s, lean = rr(0.6, 3) * s, T = rr(5.4, 9) * s, x = e + Math.sin(a) * r, y = n + Math.cos(a) * r, dx = Math.sin(a) * lean, dy = Math.cos(a) * lean, at = (t) => [x + dx * t * t, g + T * t - 0.1, -(y + dy * t * t)]; k.frame(); k.tube('bark', [at(0), at(0.45), at(0.8), at(1)], 0.035, pick(['#b7a24a', '#a89a48', '#c2ad58']), 5, 0.012); if (i % 2 === 0) for (const t of [0.55, 0.8, 1]) { const p = at(t); P.cards('fine', Array.from({ length: 7 }, () => { const d = new THREE.Vector3(rr(-1, 1), rr(-0.6, 0.8), rr(-1, 1)); return { x: p[0] + d.x * 0.7, y: p[1] + d.y * 0.5, z: p[2] + d.z * 0.7, n: d.normalize(), s: rr(0.5, 0.85), c: rr(0.95, 1.3) }; })); } } yield null; }
  for (let i = 0; i < 34; i++) { const t = rnd(), e = -123.2 + rr(0, 5) + t * 1.4, n = -101 - 20 * t; if (clear(e, n, 0.9)) P.shrub(e, n, rr(0.6, 1.5), pick(['vine', 'broad', 'fine', 'broad']), 24, rr(0.65, 1.1)); if (i % 8 === 0) yield null; }
  for (let i = 0; i < 40; i++) { const e = rr(-118, -100), n = rr(-131, -122); if (clear(e, n, 0.7)) P.shrub(e, n, rr(0.5, 1.2), pick(['vine', 'broad', 'fine']), 20, rr(0.7, 1.1)); if (i % 8 === 0) yield null; }
  { const [L, a] = walk(shift(LINE.slice(0, 5), HALF + 0.75)); for (let s = 0.8; s < L; s += rr(1.2, 2.1)) { const p = a(s); P.shrub(p[0], p[1], rr(0.28, 0.5), pick(['fine', 'flower', 'broad']), 14, rr(0.95, 1.3)); } for (let i = 0; i < 90; i++) { const p = a(rnd() * L); P.tuft(p[0] + rr(-0.45, 0.45), p[1] + rr(-0.45, 0.45), rr(0.12, 0.3)); } } yield null;
  for (let i = 0; i < 150; i++) { const e = rr(-123, -97), n = rr(-155, -134); if (D.inside(D.LAWN, e, n)) P.tuft(e, n, rr(0.1, 0.28)); } for (let i = 0; i < 16; i++) { const e = rr(-122, -98), n = rr(-153, -138); if (D.inside(D.LAWN, e, n)) P.shrub(e, n, rr(0.4, 1), pick(['broad', 'fine', 'flower', 'broad']), 20, rr(0.85, 1.2)); } for (const [e, n, h] of D.GARDENPALMS) P.palm(e, n, h, [rr(-0.2, 0.2), rr(-0.2, 0.2)], 1.9, 14); yield null; // garden palms and a frangipani-like bush, seen from here in 2020 [CYVSF4q8abU 0:13]
  for (let i = 0; i < 46; i++) { const e = rr(-120, -104), n = rr(-124, -109); if (clear(e, n, 1) && e + n * 0.2 > -146) P.shrub(e, n, rr(0.35, 1), pick(['fine', 'broad', 'vine', 'fine']), 16, rr(0.6, 1)); if (i % 8 === 0) yield null; } // undergrowth below the closed crowns. e
  for (let i = 0; i < 26; i++) { const e = rr(-123.6, -119), n = rr(-146, -128); if (clear(e, n, 0.8) && !D.inside(D.LAWN, e, n)) P.shrub(e, n, rr(0.5, 1.2), pick(['broad', 'vine', 'fine']), 20, rr(0.75, 1.1)); }
}
