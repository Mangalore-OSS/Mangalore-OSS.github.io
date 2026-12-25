// Fish market and the two covered lanes beside the bus stand, both read from one film (29 August 2025, 4:05 to 10:50). Numbers of every stall and table: statebank.stand.data.js.
// Fish and goods, sellers and buyers come with statebank.stand.life.js on the same places. Which stall is made of what, colours and the run of the sheets are laid out by eye.
import * as THREE from 'three';
import { rr, rnd, pick, setSeed } from '../textures.js';
import { groundHeight, terrainHeight } from '../terrain.js';
import { near, cyl } from './mgroad.kit.js';
import { stand } from './hampan.street.js';
import { FISH as F, TABLES, STALLS, LANES } from './statebank.stand.data.js';
import { repeats, run, halls } from './statebank.stand.kit.js';
import { bar, grate } from './statebank.stand.js';

const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], g = (e, n) => groundHeight(e, n), BLUE = ['#2f6fb0', '#2a63a0', '#3b7dbb', '#3570a6'], TIN = ['#8d8f8e', '#a19a8e', '#7d6f63', '#8a6a58', '#9aa3a6'], TUB = ['#b5342c', '#2f6fb0', '#d9b13a', '#3f8f5c', '#c9702f', '#1f2123'];
/** Sheet that hangs between four corners [x, y, z] (left front, right front, right back, left back) and sags d metres in the middle. */
export function sail(k, c, d, color, mat = 'sheet', N = 5) {
  const pos = [], uv = [], id = [], L = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t); for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) { const u = i / N, v = j / N, p = L(L(c[0], c[1], u), L(c[3], c[2], u), v); p[1] -= d * 4 * (u * (1 - u) * 0.5 + v * (1 - v) * 0.5) * (0.85 + 0.3 * ((i * 7 + j * 3) % 5) / 5); pos.push(...p); uv.push(p[0] * 0.05, p[2] * 0.05); }
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const o = i * (N + 1) + j; id.push(o, o + N + 1, o + 1, o + 1, o + N + 1, o + N + 2, o + 1, o + N + 1, o, o + N + 2, o + N + 1, o + 1); } const q = new THREE.BufferGeometry(), n = pos.length / 3; // both faces, each with its own points so that light falls right
  const back = id.map((v, t) => (t % 12 < 6 ? v : v + n)); q.setAttribute('position', new THREE.Float32BufferAttribute([...pos, ...pos], 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute([...uv, ...uv], 2)); q.setIndex(back); q.computeVertexNormals(); k.add(mat, q, color);
}
const cup = (t, mat, r0, r1, h, c = '#fff', seg = 12) => { const o = new THREE.CylinderGeometry(r1, r0, h, seg, 1, true), i = new THREE.CylinderGeometry(r1 * 0.94, r0 * 0.94, h - 0.02, seg, 1, true); o.translate(0, h / 2, 0); i.translate(0, h / 2 + 0.01, 0); { const x = i.index.array; for (let q = 0; q < x.length; q += 3) [x[q], x[q + 1]] = [x[q + 1], x[q]]; i.computeVertexNormals(); i.attributes.normal.needsUpdate = true; } t.add(mat, o, c); t.add(mat, i, '#8f8f8f'); const b = new THREE.CircleGeometry(r0 * 0.96, seg); b.rotateX(-Math.PI / 2); b.translate(0, 0.02, 0); t.add(mat, b, '#7a7a7a'); };
/** Loose things both parts use, each drawn once. */
export function loose(k, P) {
  const R = repeats(k, P); bar(R);
  R.shape('crate', (t) => { for (const [x, z, w, d] of [[-0.25, -0.18, 0.5, 0.02], [-0.25, 0.16, 0.5, 0.02], [-0.25, -0.16, 0.02, 0.32], [0.23, -0.16, 0.02, 0.32]]) { t.box('paint', x, 0, z, w, 0.09, d, '#fff'); t.box('paint', x, 0.12, z, w, 0.14, d, '#fff'); } for (const x of [-0.25, 0.21]) for (const z of [-0.18, 0.14]) t.box('paint', x, 0, z, 0.04, 0.26, 0.04, '#e4e4e4'); t.box('paint', -0.23, 0.01, -0.16, 0.46, 0.02, 0.32, '#cfcfcf'); }, { reach: 70, shade: 20 });
  R.shape('chair', (t) => { for (const x of [-0.2, 0.2]) for (const z of [-0.18, 0.2]) t.box('paint', x * (z < 0 ? 1 : 1.04) - 0.02, 0, z - 0.02, 0.04, 0.42, 0.04, '#fff'); t.box('paint', -0.22, 0.42, -0.2, 0.44, 0.03, 0.43, '#fff'); for (let i = 0; i < 4; i++) t.box('paint', -0.2 + i * 0.115, 0.44, -0.23, 0.055, 0.4, 0.02, '#fff', [-0.14, 0, 0]); t.box('paint', -0.22, 0.82, -0.27, 0.44, 0.07, 0.03, '#fff', [-0.14, 0, 0]); for (const x of [-0.24, 0.2]) t.box('paint', x, 0.62, -0.22, 0.04, 0.03, 0.36, '#fff'); }, { reach: 80, shade: 20 });
  R.shape('tub', (t) => cup(t, 'paint', 0.24, 0.33, 0.24), { reach: 60, shade: 20 }); R.shape('basket', (t) => { cup(t, 'paint', 0.19, 0.27, 0.3, '#fff', 10); const q = new THREE.TorusGeometry(0.272, 0.014, 4, 14); q.rotateX(Math.PI / 2); q.translate(0, 0.3, 0); t.add('paint', q, '#fff'); }, { reach: 60, shade: 20 });
  R.shape('can', (t) => { cyl(t, 'paint', 0, 0, 0, 0.135, 0.3, '#fff', 12); cyl(t, 'paint', 0, 0.3, 0, 0.135, 0.07, '#fff', 12, 0.05); cyl(t, 'paint', 0, 0.37, 0, 0.035, 0.06, '#3a5f9a', 8); }, { reach: 60, shade: 20 });
  R.shape('bulb', (t) => { t.tube('dark', [[0, 0.42, 0], [0, 0.06, 0]], 0.006, '#1b1b1c', 3); const q = new THREE.SphereGeometry(0.045, 8, 6); t.add('lit', q, '#eef4ff'); }, { reach: 90, shade: 0 });
  R.shape('steel', (t) => { const [w, , d] = F.table; t.box('metal', -w / 2, 0.75, -d / 2, w, 0.05, d, '#a9adac'); for (const x of [-w / 2 + 0.05, w / 2 - 0.09]) for (const z of [-d / 2 + 0.05, d / 2 - 0.09]) t.box('metal', x, 0, z, 0.04, 0.75, 0.04, '#8d9190'); for (const z of [-d / 2 + 0.05, d / 2 - 0.08]) t.box('metal', -w / 2 + 0.05, 0.22, z, w - 0.1, 0.035, 0.03, '#8d9190'); }, { shade: 25 });
  R.shape('stone', (t) => { const [w, , d] = F.table; for (const x of [-w / 2 + 0.15, w / 2 - 0.4]) t.box('conc', x, 0, -d / 2 + 0.12, 0.25, 0.72, d - 0.24, '#8f8a80'); t.box('conc', -w / 2, 0.72, -d / 2, w, 0.08, d, '#a5a097'); }, { shade: 25 });
  R.shape('cloth', (t) => { const [w, , d] = F.table; t.box('acp', -w / 2 - 0.02, 0.812, -d / 2 - 0.02, w + 0.04, 0.008, d + 0.04, '#fff'); for (const [z, h] of [[-d / 2 - 0.035, 0.22], [d / 2 + 0.025, 0.36]]) for (let i = 0; i < 6; i++) t.box('acp', -w / 2 - 0.02 + i * (w + 0.04) / 6, 0.82 - h * (0.75 + (i * 5 % 4) * 0.09), z, (w + 0.04) / 6, h * (0.75 + (i * 5 % 4) * 0.09), 0.01, i % 2 ? '#fff' : '#eceff2', [z > 0 ? 0.05 : -0.05, 0, 0]); }, { shade: 25 });
  return R;
}
/** Nine open halls side by side. Each has a floor of its own height, for the ground falls 1.6 m from one end to the other. */
export function fish(k, S, P) {
  setSeed(6931); const R = loose(k, P), { L: L0, u, w, H, at, yaw, floor } = halls(); // x along, z to the west (the kit's near side)
  for (let i = 0; i < F.halls; i++) {
    const h = floor[i], [e, n] = at(i * w, 0), x9 = F.eaves; k.frame(e, h, n, yaw); const M = k.m.clone();
    k.box('conc', 0, -1.5, -H, w, 1.5, F.wide, pick(['#59554f', '#5f5b54', '#544f49'])); for (const z of [-2.35, 2.35]) k.box('dark', 0, 0.012, z - 0.07, w, 0.012, 0.14, '#1f1d1b'); // shallow drains beside the walk
    // roof: two slopes of sheet with strips that let light in, red ridge, frame of thin steel
    const S2 = Math.hypot(w / 2, F.rise), tilt = Math.atan2(F.rise, w / 2); for (const s of [0, 1]) for (let q = 0; q < 6; q++) { const z0 = -H - 0.45 + q * (F.wide + 0.9) / 6, d = (F.wide + 0.9) / 6, clear = q % 3 === 1, W0 = clear ? 0.95 : 0; const slab = (za, zb, mat, c) => { const o = k.m; k.m = M.clone().multiply(new THREE.Matrix4().makeTranslation(s ? w : 0, x9, 0)).multiply(new THREE.Matrix4().makeRotationZ(s ? Math.PI - tilt : tilt)); const y = (s ? -0.03 : 0) + (q % 2 ? 0.006 : 0) - (mat === 'acp' ? 0.003 : 0); k.box(mat, -0.02, y, za - 0.01, S2 + 0.05, 0.03, zb - za + 0.02, c); /* sheets lap over each other: no light in the seams */ k.m = o; }; slab(z0 + W0, z0 + d, 'sheet', pick(['#6f655d', '#665d56', '#776a60', '#5f5852'])); if (clear) slab(z0, z0 + W0, 'acp', '#cfd6cf'); }
    k.m = M; k.box('sheet', w / 2 - 0.22, x9 + F.rise - 0.02, -H - 0.5, 0.44, 0.07, F.wide + 1, pick(['#a5322b', '#9a3a30'])); for (const x of [0.1, w / 4, w * 3 / 4]) k.box('metal', x, x9 + (x > w / 2 ? w - x : x) / (w / 2) * F.rise - 0.1, -H - 0.3, 0.06, 0.07, F.wide + 0.6, '#3a3f42');
    for (const z of [-8.2, -2.8, 2.8, 8.2]) { for (const x of i === F.halls - 1 ? [0.28, w - 0.28] : [0.28]) { k.box('conc', x - 0.24, 0, z - 0.24, 0.48, 0.5, 0.48, pick(['#9a9489', '#918b80'])); k.box('metal', x - 0.05, 0.5, z - 0.05, 0.1, x9 - 0.62, 0.1, '#33383b'); k.box('paint', x - 0.056, 0.5, z - 0.056, 0.112, 1.25, 0.112, '#2f6fb0'); } k.tube('metal', [[0.28, x9 - 0.12, z], [w / 2, x9 + 0.42, z], [w - 0.02, x9 - 0.12, z]], 0.035, '#33383b', 5); k.tube('metal', [[0.28, x9 - 0.12, z], [w - 0.02, x9 - 0.12, z]], 0.03, '#33383b', 5); k.tube('metal', [[w / 2, x9 - 0.12, z], [w / 2, x9 + F.rise - 0.1, z]], 0.025, '#33383b', 4); }
    // low wall towards the bus stand (east = far side of the kit), a gap for walking in every second hall
    { const gap = i % 2 ? [3.6, 6] : null; for (const [a, b] of gap ? [[0, gap[0]], [gap[1], w]] : [[0, w]]) { k.box('plaster', a, 0, -H - 0.02, b - a, F.wall, 0.2, pick(['#8f897c', '#877f72', '#97907f'])); k.box('conc', a, F.wall, -H - 0.06, b - a, 0.06, 0.28, '#a39c8f'); } if (gap) k.box('conc', gap[0], -0.5, -H - 0.42, gap[1] - gap[0], 0.36, 0.42, '#8d877b'); }
    for (const [j, t] of TABLES.entries()) { if (t.hall !== i) continue; const x = t.x + 0.35, z = -t.z; R.at(t.made, x, 0, z, rr(-0.03, 0.03)); k.box('conc', x - 0.1, 0.02, z - 0.1, 0.2, 0.68, 0.2, '#4a4742'); if (t.used) { R.at('cloth', x, 0, z, rr(-0.012, 0.012), pick(BLUE)); const back = Math.sign(z); if (t.chair !== null) R.at('chair', x + t.chair, 0, z + back * 1.06, back > 0 ? Math.PI : 0, pick(['#a92b26', '#2f5fa3', '#e6e2d6', '#3e7a4e'])); /* who sits there and the fish: statebank.stand.life.js */ if (rnd() < 0.7) R.at(rnd() < 0.6 ? 'tub' : 'basket', x + 1.05 + rr(-0.1, 0.1), 0, z + back * rr(0.86, 1), rr(0, 3), pick(TUB)); } void j; }
    if (i % 3 !== 1) { const z = H - 0.4, x0 = 0.4, c = '#2f7a5c'; sail(k, [[x0, x9 - 0.2, z], [w - 0.3, x9 - 0.35, z], [w - 0.4, 1.5, z + 0.12], [x0 + 0.1, 1.75, z + 0.08]], 0.05, c); } // green shade nets on the west side
    for (const z of [-4.8, 4.5]) R.at('bulb', w / 2, x9 - 0.5, z);
  }
  // grate along the whole foot of the wall
  { const p = at(0.3, -H - 0.62), q = at(L0 - 0.3, -H - 0.62); grate(k, R, p, q, 0.5); }
  // south-west edge: blue rubbish bins, broken concrete wall, crates (10:18 to 10:50)
  for (let i = 0; i < 4; i++) { const [e, n] = [-884.6 + i * 1.75, -1439.4 - (i % 2) * 0.2]; stand(k, e, n, 176 + rr(-6, 6)); k.box('paint', -0.72, 0.16, -0.5, 1.44, 1, 1, pick(['#2a63a0', '#2f6fb0', '#255a92'])); k.box('paint', -0.76, 1.14, -0.54, 1.52, 0.08, 1.08, '#1f4f86', [0.04, 0, 0]); for (const x of [-0.6, 0.6]) for (const z of [-0.4, 0.4]) cyl(k, 'dark', x, 0, z, 0.08, 0.16, '#1b1b1c', 8); }
  { const a = [-890.4, -1440.6], b = [-876, -1441.8], hs = [1.5, 1.45, 0.7, 0.35, 1.3, 1.5, 1.42, 0.9, 1.5, 1.5]; for (let i = 0; i < hs.length; i++) { const p = mix(a, b, i / hs.length), q = mix(a, b, (i + 1) / hs.length), L = run(k, [p[0], terrainHeight(...p), p[1]], [q[0], terrainHeight(...q), q[1]]); k.box('conc', 0, -0.4, -0.09, L, hs[i] + 0.4, 0.18, pick(['#9a9285', '#8b8477', '#a39b8d'])); if (hs[i] < 1) for (let j = 0; j < 4; j++) k.box('conc', rr(0, L - 0.4), -0.05, rr(0.15, 0.7), rr(0.2, 0.45), rr(0.12, 0.26), rr(0.2, 0.4), '#8f877a', [rr(-0.3, 0.3), rr(0, 1.5), rr(-0.3, 0.3)]); } }
  for (let i = 0; i < 9; i++) { const e = -893 + (i % 5) * 0.72, n = -1441.6 - Math.floor(i / 5) * 0.6; k.frame(e, g(e, n), n, rr(-0.3, 0.3)); for (let q = 0; q < 1 + (i * 5) % 4; q++) R.at('crate', rr(-0.03, 0.03), q * 0.27, rr(-0.03, 0.03), rr(-0.06, 0.06), pick(['#b7402f', '#2f62a3', '#c79a2e', '#3b7f4a'])); }
  void S;
}
/** The covered lanes: broken concrete with a patched trench, plinths, small stalls of wood, sheet and shutters, tin and tarpaulins that sag over the way. */
export function lanes(k, S, P) {
  setSeed(6941); const R = loose(k, P);
  R.shape('slat', (t) => { t.box('metal', 0, 0, 0, 1, 0.012, 0.03, '#fff'); }, { reach: 60, shade: 0 }); // one line of a roller shutter, a metre wide
  for (const s of STALLS) {
    stand(k, s.e, s.n, s.face); const y0 = s.plinth, y1 = s.roof, w = s.w, d = s.d, x0 = -w / 2, shut = s.kind === 'closed', c = s.made === 'wood' ? pick(['#7d6248', '#8a6b4c', '#6b543c']) : s.made === 'sheet' ? pick(['#5f7f9c', '#8f8b82', '#6b7f6a', '#9a8a6c', '#7f8f98']) : pick(['#8f9192', '#7f8a90', '#6f8296']), m = s.made === 'wood' ? 'plaster' : 'sheet';
    k.box('conc', x0 - 0.02, -0.7, -d, w + 0.04, 0.7 + y0, d, pick(['#8d877c', '#847d72', '#969084']));
    for (const x of [x0, x0 + w - 0.05]) k.box(m, x, y0, -d + 0.05, 0.05, y1 - y0 - 0.02, d - 0.12, c); k.box(m, x0 + 0.05, y0, -d + 0.02, w - 0.1, y1 - y0 - 0.02, 0.05, c); k.box(m, x0, y1 - 0.42, -0.1, w, 0.4, 0.05, c);
    if (s.made === 'wood') { for (const q of [x0 - 0.004, x0 + w - 0.008]) for (let z = -d + 0.3; z < -0.1; z += 0.24) k.box('dark', q, y0, z, 0.012, y1 - y0 - 0.02, 0.012, '#3b2f24'); }
    if (shut) { const top = y1 - 0.44; k.box('metal', x0 + 0.06, y0, -0.16, w - 0.12, top - y0, 0.03, c); for (let y = y0 + 0.14; y < top; y += 0.16) R.at('slat', x0 + 0.06, y, -0.13, 0, c, [w - 0.12, 1, 1]); }
    else { k.box('plaster', x0 + 0.1, y0, -0.78, w * 0.62, 0.78, 0.5, pick(['#7b5a3a', '#8f8a80', '#5b6b78', '#6b5038'])); k.box('plaster', x0 + 0.06, y0 + 0.78, -0.82, w * 0.62 + 0.08, 0.035, 0.6, '#a08a68'); for (const y of [y0 + 0.75, y0 + 1.25, y0 + 1.72]) if (y < y1 - 0.35) k.box('wood', x0 + 0.06, y, -d + 0.09, w - 0.12, 0.03, 0.34, '#8a6b4c'); R.at('bulb', x0 + w * 0.5, y1 - 0.62, -0.6);
      if (s.kind === 'snacks' || s.kind === 'tea') for (let i = 0; i < 2; i++) R.at('crate', x0 + w * 0.62 + 0.42, y0 + i * 0.27, -0.45, rr(-0.1, 0.1), pick(['#b7402f', '#c79a2e'])); if (s.kind === 'household' || s.kind === 'tea') for (let i = 0; i < 2; i++) R.at('can', x0 + w - 0.3 - i * 0.3, y0, -0.24, 0, pick(['#b9d3e6', '#a9c8de'])); }
    // roof: sheet that leans a little to the lane and stands out over it
    const out = rr(0.45, 0.95); k.box('sheet', x0 - 0.06, y1 + 0.03, -d - 0.05, w + 0.12, 0.03, d + out, s.n > -1367 ? (rnd(), pick(['#9a4437', '#a24b3b', '#8f3f35'])) /* the first ones to the yard: red sheet (S2 KN85vQgx5ygbhYJyWz5gZg, heading 180, May 2025) */ : rnd() < 0.2 ? pick(BLUE) : pick(TIN), [rr(0.02, 0.07), 0, rr(-0.03, 0.03)]);
  }
  // tarpaulins across the lane, blue and white, from roof to roof; between them the sky shows
  for (const [q, l] of LANES.entries()) { const L = Math.hypot(l.b[0] - l.a[0], l.b[1] - l.a[1]); for (let s = 1; s < L - 4; s += rr(3.4, 5.6)) { if (rnd() < 0.14) { s += 2; continue; } const w = rr(2.9, 4.2), a = mix(l.a, l.b, s / L), b = mix(l.a, l.b, Math.min(1, (s + w) / L)), W = l.walk / 2 + 0.35, h = rr(3.05, 3.5); run(k, [a[0], g(...a), a[1]], [b[0], g(...b), b[1]]); sail(k, [[0, h + rr(0, 0.25), W], [w, h + rr(0, 0.25), W], [w, h + rr(-0.1, 0.25), -W], [0, h + rr(-0.1, 0.25), -W]], rr(0.22, 0.5), rnd() < 0.62 ? pick(BLUE) : pick(['#dfe0da', '#d2d0c6', '#c9c4b6']), 'acp', 6); k.tube('dark', [[0, h, -W], [w * 0.5, h - 0.12, 0], [w, h, W]], 0.008, '#c9b98a', 3); }
    void q; }
  // way in from the yard: rubble, blue-painted kiosk (6:00)
  { const [e, n] = [-888.4, -1351.4]; stand(k, e, n, 20); k.box('conc', -0.95, -0.3, -0.8, 1.9, 0.42, 1.6, '#8d877c'); k.box('plaster', -0.9, 0.12, -0.75, 1.8, 0.95, 1.5, '#2f6fb0'); for (const x of [-0.9, 0.82]) for (const z of [-0.75, 0.67]) k.box('plaster', x, 1.07, z, 0.08, 1.1, 0.08, '#2a63a0'); k.box('plaster', -0.9, 1.07, -0.75, 1.8, 1.1, 0.06, '#2f6fb0'); k.box('sheet', -1.15, 2.2, -0.95, 2.3, 0.04, 2.1, '#8d8f8e', [0.09, 0, 0]); k.box('plaster', -0.85, 1.07, 0.35, 1.7, 0.05, 0.5, '#7d6a52'); }
  for (let i = 0; i < 46; i++) { const e = rr(-899.4, -887), n = rr(-1353.2, -1349.4), z = rr(0.06, 0.2); if (Math.hypot(e + 891, n + 1346.4) < 2.1 || Math.hypot(e + 888.4, n + 1351.4) < 1.5) continue; k.frame(e, terrainHeight(e, n) - z * 0.25, n, rr(0, 3)); k.box(rnd() < 0.6 ? 'conc' : 'laterite', -z / 2, 0, -z / 2, z * rr(0.8, 1.6), z * 0.7, z, pick(['#8f877a', '#a08d7c', '#7f776b']), [rr(-0.3, 0.3), 0, rr(-0.3, 0.3)]); }
  void S; void near;
}
