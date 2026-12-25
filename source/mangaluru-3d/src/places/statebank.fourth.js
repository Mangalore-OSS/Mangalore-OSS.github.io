// 4th Cross Road: footpaths, goods boards, power poles with their wires, the dirt and the old top of the yellow wall, sheets over the stalls, the red sheet roof behind the yellow wall. Numbers and sources: statebank.fourth.data.js.
import { rr, pick, setSeed } from '../textures.js';
import { groundHeight, terrainHeight } from '../terrain.js';
import { road } from '../route/roads.js';
import { on, slope } from '../route/parts.js';
import { stain, flake } from './statebank.rows.kit.js';
import { near, cyl } from './mgroad.kit.js';
import { stand, footway } from './hampan.street.js';
import { walk } from './statebank.maidan.street.js';
import { wire } from './statebank.stand.street.js';
import { CIRCLE } from './statebank.stand.data.js';
import { KERB, BOARDS, POLES, LANEPOLE, SHED, WALL, at } from './statebank.fourth.data.js';

const g = (e, n) => groundHeight(e, n), ID = 'sb-cross4';
/** Board on two folding legs, words on both faces. */
function aboard(k, S, [s, off, turn, bg, fg, word]) {
  const [e, n, , h] = road(ID).at(s, KERB + off); k.frame(e, terrainHeight(e, n) + 0.186, n, -h - Math.PI / 2 + turn * Math.PI / 180);
  for (const q of [0, Math.PI]) near(k, 0, 0, 0, q, () => { k.box('metal', -0.29, 0, 0.17, 0.03, 1, 0.025, '#5b5751', [-0.17, 0, 0]); k.box('metal', 0.26, 0, 0.17, 0.03, 1, 0.025, '#5b5751', [-0.17, 0, 0]); near(k, 0, 0.18, 0.16, 0, () => { k.box('paint', -0.27, 0, -0.012, 0.54, 0.74, 0.016, bg, [-0.17, 0, 0]); const m = k.m.clone(); k.m = m; S.add(k.m, -0.25, 0.1, 0.024, 0.5, 0.52, { word, art: 'word', bg, fg, unlit: true, sharp: 0.5 }); }); });
}
export function fourth(k, S, P) {
  setSeed(6981); footway(k, ID, -1, 0, 100); // east side before the tiled row: grey plates, estimated
  footway(k, ID, -1, 100, 168); walk(k, ID, -1, 168, 210, 0.3); walk(k, ID, 1, 0, 100, 0.12); walk(k, ID, 1, 100, 175, 0.16); // dull grey kerb and plates at the yellow wall (S6 heading 60); red blocks and painted kerb at the pink wall (L4 heading 350) and on the west side (film)
  for (const b of BOARDS) aboard(k, S, b);
  // west side: concrete poles with three pairs of cross arms, a box, a coil of cable; wires from the pole before the long dark house, over the junction, and on along the road
  const top = POLES.map(([s, off, H, lean], i) => { const [e, n] = road(ID).at(s, KERB + off), h = g(e, n); k.frame(e, h, n, rr(0, 6)); k.tube('conc', [[0, -0.5, 0], [lean * 0.4, H * 0.5, 0], [lean, H, 0]], 0.17, ['#8d877a', '#7d7468', '#968f82'][i % 3], 8, 0.115); k.frame(e, h, n, -road(ID).at(s, 0)[3]); for (const [y, w] of [[H - 0.3, 0.95], [H - 0.95, 0.8], [H - 1.75, 0.62]]) { k.box('metal', -w, y, 0.1, 2 * w, 0.09, 0.07, '#5a4a40'); for (const x of [-0.92, -0.42, 0.42, 0.92]) cyl(k, 'paint', x * w, y + 0.09, 0.13, 0.04, 0.15, i % 2 ? '#6b4a3a' : '#c9c4b8', 7); }
    k.box('metal', -0.2, 1.7, 0.15, 0.4, 0.62, 0.2, '#8d8f8c'); k.tube('dark', [[0.03, 2.3, 0.2], [lean, H - 1.8, 0.16]], 0.016, '#1b1b1c', 4); if (i % 2 === 0) for (let q = 0; q < 5; q++) k.tube('dark', Array.from({ length: 13 }, (_, t) => [0.05 + Math.cos(t / 6 * Math.PI) * (0.2 + q * 0.018), H * 0.6 + Math.sin(t / 6 * Math.PI) * (0.2 + q * 0.018), 0.19 + q * 0.012]), 0.012, '#141415', 4); return [e, h + H, n]; });
  const near1 = CIRCLE.poles[1], start = [near1[0], g(...near1) + 8.4 + 0.66, near1[1]], p0 = CIRCLE.poles[3], from = [p0[0], g(...p0) + 8.4 + (3 * 3 % 5) * 0.22, p0[1]];
  [start, ...top].forEach((a, i, L) => { const b = L[i + 1]; if (!b) return; for (let q = 0; q < 6; q++) { const o = [-0.88, -0.4, 0.4, 0.88, -0.6, 0.6][q], y = q < 4 ? 0.1 : 0.75; wire(k, [a[0] + o, a[1] - y, a[2]], [b[0] + o, b[1] - y, b[2]], 0.42 + (q * 5 % 4) * 0.11); } for (let q = 0; q < 2; q++) wire(k, [a[0], a[1] - 1.9 - q * 0.3, a[2]], [b[0], b[1] - 2 - q * 0.35, b[2]], 0.8 + q * 0.4, 0.016); });
  // to the houses: one or two wires each
  top.forEach((a, i) => { for (const [d, y] of [[-7, 4.6], [6, 5.4]]) { const [e, n] = road(ID).at(POLES[i][0] + d, KERB + 3.7); wire(k, [a[0], a[1] - 1.9, a[2]], [e, g(e, n) + y, n], 0.3); } });
  { const [e, n, H, lean] = LANEPOLE, h = g(e, n); k.frame(e, h, n); k.tube('wood', [[0, -0.5, 0], [lean * 0.45, H * 0.5, 0], [lean, H, 0]], 0.13, '#4f4336', 8, 0.09); for (const y of [H - 0.4, H - 1.1]) k.box('wood', lean * y / H - 0.65, y, -0.05, 1.3, 0.1, 0.1, '#4a3d30'); for (let q = 0; q < 4; q++) wire(k, [from[0], from[1] - 0.3 - (q % 2) * 0.6, from[2]], [e + lean - 0.45 + q * 0.3, h + H - 0.3 - (q % 2) * 0.7, n], 0.3 + q * 0.05); }
  shed(k); wall(k); void P; void at;
}
/** The yellow wall as S6 shows it: over the ledge a second, older piece of grey-brown plaster, black runs of rain on both, the paint gone at the foot and near the red sheet roof; one large clear plastic sheet over two umbrellas, a grey board on the wall. */
function wall(k) {
  WALL.forEach((P, w) => { for (let q = 1; q < P.length; q++) { const [a, b] = [P[q - 1], P[q]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 2.3)); for (let i = 0; i < n; i++) {
    const c = [0, 1].map((j) => a[j] + (b[j] - a[j]) * i / n), d = [0, 1].map((j) => a[j] + (b[j] - a[j]) * (i + 1) / n), y = Math.max(terrainHeight(...c), terrainHeight(...d)), l = L / n, up = pick(['#9a927e', '#a39a84', '#8f8874']), pale = !w && q === 2 && i > n * 0.35; on(k, c, d, y);
    k.box('plaster', -0.01, 1.96, -0.16, l + 0.02, rr(0.88, 0.96), 0.2, up); stain(k, up, 0.01, l - 0.01, 2.86, 0.8, 0.054, { dark: 0.85, step: 0.17 }); if (pale) k.box('plaster', -0.01, 0.12, 0.12, l + 0.02, 1.8, 0.02, '#b3a688');
    stain(k, pale ? '#b3a688' : '#b8943c', 0.01, l - 0.01, 1.93, rr(0.5, 1.1), pale ? 0.153 : 0.139, { dark: 0.72, step: 0.18 }); stain(k, pale ? '#b3a688' : '#b8943c', 0.01, l - 0.01, 0.16, rr(0.35, 0.7), pale ? 0.167 : 0.153, { dark: 0.6, step: 0.2, foot: true, tone: '#5a5146' }); for (let f = 0; f < 2; f++) flake(k, rr(0.4, l - 0.4), rr(0.6, 1.6), rr(0.1, 0.32), pick(['#a89a78', '#8f8672', '#c2b08a']), 0.181 + f * 0.0125);
  } } });
  const sheet = (s, r, w, d, y, c, tilt) => { const [e, n] = road(ID).at(s, -r); k.frame(e, terrainHeight(e, n), n, -road(ID).at(s, 0)[3] - Math.PI / 2); for (let i = 0; i < 6; i++) { const u = i / 6, v = (i + 1) / 6, z = (t) => y + Math.sin(t * Math.PI) * 0.28 + t * tilt; slope(k, 'sheet', -w / 2, w / 2, z(u), d / 2 - u * d, z(v), d / 2 - v * d, 0.012, c); } };
  sheet(125.2, 10.5, 3.6, 1.9, 2.72, '#cfd6d6', 0.35); sheet(99.4, 10, 3, 2.6, 2.75, '#1f55c0', 0.3); sheet(102.7, 9.9, 3.2, 2.8, 2.68, '#2460c4', 0.35); sheet(105.9, 10, 2.8, 2.5, 2.74, '#1b4fb5', 0.3);
  { const [e, n] = road(ID).at(127.6, -11.24); k.frame(e, terrainHeight(e, n), n, -road(ID).at(127.6, 0)[3] - Math.PI / 2); k.box('metal', -0.5, 2.1, 0.03, 1, 0.75, 0.04, '#8d959b'); }
}
function shed(k) {
  const o = SHED, w = o.long / 2, d = o.deep / 2; stand(k, o.e, o.n, o.face); const C = ['#a8483b', '#9c4136', '#b05142', '#93392f'];
  for (let i = 0; i < 8; i++) { const x = -w - 0.3 + i * (o.long + 0.6) / 8, X = x + (o.long + 0.6) / 8 + 0.03, y = o.eaves + (i % 3) * 0.012; slope(k, 'sheet', x, X, y - 0.16, d + 0.45, y + o.rise, 0, 0.03, C[i % 4]); slope(k, 'sheet', x, X, y + o.rise, 0, y - 0.16, -d - 0.45, 0.03, C[(i + 2) % 4]); }
  k.box('metal', -w - 0.3, o.eaves + o.rise + 0.02, -0.16, o.long + 0.6, 0.05, 0.32, '#8a372d'); for (let i = 0; i <= 4; i++) { const x = -w + i * o.long / 4; for (const z of [-d, d]) k.box('metal', x - 0.045, -0.5, z - 0.045, 0.09, o.eaves + 0.5, 0.09, '#5f6a70'); k.box('metal', x - 0.03, o.eaves - 0.08, -d, 0.06, 0.08, o.deep, '#5f6a70'); k.box('metal', x - 0.03, o.eaves, -0.03, 0.06, o.rise, 0.06, '#5f6a70'); }
  for (const z of [-d, d]) k.box('metal', -w, o.eaves - 0.02, z - 0.03, o.long, 0.07, 0.06, '#5f6a70');
}
