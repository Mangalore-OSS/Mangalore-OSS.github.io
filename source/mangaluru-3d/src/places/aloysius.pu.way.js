// From the north-west end of St Aloysius College Road to the lane to the District Courts: the paved yard beside the court building and a trodden path under the trees. Where it comes from, and that no picture shows the path: aloysius.pu.data.js (COURTYARD, COURTPATH).
import { rr, rnd, pick } from '../textures.js';
import { inside } from './aloysius.area.js';
import { COURTYARD, COURTPATH } from './aloysius.pu.data.js';
import { lay, line, litter, shift, walk, H } from './aloysius.hill.kit.js';

const PATH = COURTPATH.map((p) => [p[0], p[1]]), near = (e, n) => { let d = 99; for (let i = 1; i < PATH.length; i++) { const [a, b] = PATH[i - 1], x = PATH[i][0] - a, y = PATH[i][1] - b, t = Math.max(0, Math.min(1, ((e - a) * x + (n - b) * y) / (x * x + y * y))); d = Math.min(d, Math.hypot(a + x * t - e, b + y * t - n)); } return d; };
/** Where the earth lies lower, because something is laid on it. */
export const courtBare = (e, n) => inside(COURTYARD, e, n) || near(e, n) < 1.7;
export function* courtway(k, P) {
  // old grey concrete, darker under the trees on its east side, its edge broken away; joints and a few patches. The surface is estimated: from the air it is an even brown grey
  lay(k, 'conc', COURTYARD, 0.05, '#837c70', { cell: 3 }); for (let i = 0; i < 9; i++) { const n = -100 - i * 4.6; line(k, 'dark', [[-126.4 + rr(-0.2, 0.2), n], [-135.2, n + rr(-0.15, 0.15)]], 0.03, 0.064, '#5e574d'); } for (const [e, n, w, d] of [[-131, -109, 2.2, 1.4], [-128.4, -121, 1.6, 2.4], [-133.4, -132, 2.6, 1.2]]) lay(k, 'conc', [[e, n], [e + w, n + 0.3], [e + w - 0.4, n + d], [e + 0.2, n + d - 0.2]], 0.068, '#746c60'); yield null;
  // the path: bare earth with a wandering edge, worn paler where people go
  const spill = (r, m) => Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8, q = r * (1 + 0.2 * Math.sin(i * 2.3 + m)); return [-103.4 + Math.cos(a) * q * 1.5, -135.6 + Math.sin(a) * q * 1.15]; }); // earth lies over the broken end of the tar, thinner towards the road
  const edge = (d, m) => { const [L, a] = walk(shift(PATH, d)), Q = []; for (let s = 0; s <= L; s += 0.9) { const p = a(s), w = 0.22 * Math.sin(s * 1.3 + m) + rr(-0.08, 0.08); Q.push([p[0] - p[3] * w, p[1] + p[2] * w]); } return Q; };
  lay(k, 'soil', [...edge(1.05, 0), ...edge(-1.05, 2).reverse()], 0.09, '#a08a74', { cell: 0.8 }); lay(k, 'soil', [...edge(0.4, 4), ...edge(-0.45, 1).reverse()], 0.105, '#b59c80', { cell: 0.8 }); lay(k, 'soil', spill(2.7, 0), 0.12, '#a08a74', { cell: 0.8 }); lay(k, 'soil', spill(1.7, 2), 0.135, '#ae957b', { cell: 0.8 }); yield null;
  for (let i = 0; i < 26; i++) { const [L, a] = walk(PATH), p = a(rnd() * L), d = pick([-1, 1]) * rr(0.8, 1.5), e = p[0] - p[3] * d, n = p[1] + p[2] * d; k.frame(e, H(e, n) + 0.06, n, rr(0, 3)); k.box('laterite', -0.1, -0.05, -0.08, rr(0.12, 0.3), rr(0.06, 0.16), rr(0.1, 0.22), pick(['#a4745c', '#8f6a55', '#7f7264'])); }
  litter(k, [[-104, -135], [-110, -134], [-116, -132], [-122, -129], [-126, -122], [-127, -112], [-127.5, -103], [-103.4, -135.6], [-100, -136.5]], 150, 4.5); yield null;
  for (let i = 0; i < 70; i++) { const e = rr(-127, -101), n = rr(-142, -118); if (near(e, n) > 1.5 && !courtBare(e, n)) P.tuft(e, n, rr(0.16, 0.45)); } for (let i = 0; i < 16; i++) { const e = rr(-124, -102), n = rr(-141, -122); if (near(e, n) > 2.4) P.shrub(e, n, rr(0.5, 1.3), pick(['broad', 'vine', 'fine']), 16); if (i % 5 === 0) yield null; }
}
