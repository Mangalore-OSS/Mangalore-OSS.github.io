// Where the campus gives way to the court grounds: the end of College Road, its gate, the wall and the lawn beside it are drawn with the courts (courts.way.js), because they belong to the way through the yard. Here the place they keep, and both sides of College Road from there up to the Science Block.
import * as THREE from 'three';
import { rr, rnd, pick, getSeed, setSeed } from '../textures.js';
import { inside, world, local } from './aloysius.area.js';
import { beyond, campusHeight } from './aloysius.data.js';
import { ROAD, WIDE, road } from './aloysius.pu.data.js';
import { lay, kerb, litter, walk, shift } from './aloysius.hill.kit.js';
import { earth } from './courts.kit.js';
import { OURS, EASE, H as courtHeight, beyond as offCourt } from './courts.data.js';

const STRIP = [[-141, -95], [-130, -95], [-123.5, -103], [-121, -112], [-116.6, -121], [-112, -128], [-104, -131.6], [-95, -132.8], [-95, -139.2], [-97, -143], [-97.6, -150], [-96.4, -157.6], [-98, -160.6], [-108, -159.4], [-118, -156.4], [-127, -152], [-138, -152]];
/** Where the earth of the campus lies lower, because the court grounds lie on it. */
export const courtBare = (e, n) => inside(STRIP, e, n);
/** West of the strip, in the yard and below the block, the campus lays no earth at all: it came up through the paving before the porch. */
export const courtOwn = (e, n) => (e > -138 && n < -141 && offCourt(e, n) < EASE - 4) /* the steep side of the lawn: two sheets of earth there cut through each other in teeth */ || e < -138 && [[0, 0], [1.7, 0], [-1.7, 0], [0, 1.7], [0, -1.7]].every(([a, b]) => inside(OURS, e + a, n + b));

/** The road from the court grounds to the kerb that is seen before the Science Block (aloysius.pu.js), as [e, n]. Left of it is the high school. */
const LINE = ROAD.map(([s, t]) => world(s, t)).slice(0, 7), HALF = WIDE / 2, NEAR = (e, n) => { const [s, t] = local(e, n); return s < 44 && e > -101 ? road(s, t)[0] : 99; };
const cloud = (e, n) => 0.5 * Math.sin(e * 0.83 + 1.7 * Math.sin(n * 0.41)) + 0.35 * Math.sin(n * 1.13 - e * 0.37) + 0.15 * Math.sin(e * 2.3 + n * 1.9);
/** Rough grass over both banks. One sheet without holes, dry and trodden brown in patches: cut into islands its edges showed the squares it is made of. */
export const grass = { keep: (e, n) => { const d = NEAR(e, n); return d > HALF - 0.6 && d < 17 && beyond(e, n) > 0.7; }, over: (e, n, base) => Math.max(base, beyond(e, n) < 5 ? 0.02 - 0.05 * Math.max(0, beyond(e, n) - 2) : -1, offCourt(e, n) < EASE && NEAR(e, n) > HALF + 0.7 ? courtHeight(e, n) - campusHeight(e, n) + 0.06 : -1) + 0.035 - 0.13 * Math.max(0, Math.min(1, (NEAR(e, n) - 13) / 3)) - 0.13 * Math.max(0, Math.min(1, (2 - beyond(e, n)) / 1.3)), tint: (e, n) => { const c = cloud(e, n), d = NEAR(e, n); return new THREE.Color('#93b86c').lerp(new THREE.Color('#d6b98c'), Math.max(0, Math.min(1, 0.42 - c * 0.9 + 0.5 * Math.max(0, HALF + 1.6 - d)))); } };
/** ESTIMATED: that something grows here is plain from the air ([sat]; Esri Wayback 2018 to 2020: a red edge along the south side, green on both banks); which plants, how thick, and how far up the red edge runs, no picture from the ground shows. */
export function* banks(kg, kb, P) {
  const was = getSeed(); setSeed(5521); // its own row of random numbers, so that nothing else on the campus moves
  const [L, a] = walk(LINE), loose = (d, m) => { const Q = []; for (let s = 0; s <= L; s += 1.1) { const p = a(s), w = d + 0.12 * Math.sin(s * 1.3 + m) + rr(-0.06, 0.06); Q.push([p[0] - p[3] * w, p[1] + p[2] * w]); } return Q; };
  // earth and leaves blown over the edges of the tar, thicker on the side without a kerb
  for (const [d, w, m] of [[HALF - 0.12, 0.42, 1], [-HALF + 0.1, 0.24, 4]]) lay(kg, 'soil', [...loose(d + w / 2, m), ...loose(d - w / 2, m + 2).reverse()], 0.075, (e, n) => earth('#7d6a52').multiplyScalar(0.92 + 0.16 * cloud(e, n)), { cell: 1 }); yield null;
  kerb(kg, shift(LINE, -HALF - 0.12), { h: 0.2, len: 0.6, colors: ['#8a4a3e', '#7e443a', '#935246'], worn: 0.2 }); yield null;
  litter(kg, Array.from({ length: 13 }, (_, i) => { const p = a(L * (i + 0.5) / 13), d = i % 3 ? 2.2 : -2; return [p[0] - p[3] * d, p[1] + p[2] * d]; }), 40, 2.4, (e, n) => 0.064 - 0.035 * Math.min(1, NEAR(e, n) / HALF)); yield null;
  const spot = (lo, hi) => { const p = a(rnd() * L), d = rr(lo, hi) * (rnd() < 0.55 ? 1 : -1); return [p[0] - p[3] * d, p[1] + p[2] * d]; }, free = (e, n, r) => { const d = NEAR(e, n); return d > HALF + r && d < 40 && beyond(e, n) > 0.6 + r * 0.5; };
  for (let i = 0; i < 640; i++) { const [e, n] = spot(3, 11); if (free(e, n, 0.35) && cloud(e, n) > -0.35) P.tuft(e, n, rr(0.14, 0.42)); if (i % 80 === 0) yield null; }
  // bushes in loose groups, never a row: a big one and what has seeded round it
  for (let i = 0; i < 26; i++) { const [e, n] = spot(4.2, 11), k = pick(['broad', 'vine', 'fine', 'flower', 'broad', 'fine']); if (!free(e, n, 1.4)) continue; P.shrub(e, n, rr(0.7, 1.3), k, 26, rr(0.75, 1.1)); for (let j = 0; j < 3; j++) { const x = e + rr(-1.9, 1.9), y = n + rr(-1.9, 1.9); if (free(x, y, 0.8)) P.shrub(x, y, rr(0.3, 0.75), rnd() < 0.6 ? k : 'broad', 14, rr(0.8, 1.2)); } if (i % 6 === 0) yield null; }
  for (let i = 0; i < 26; i++) { const t = rnd(), e = -99.6 + 12 * t + rr(-1, 1), n = -146.6 - 5.4 * t + rr(-2.2, 1.6); P.shrub(e, n, rr(0.6, 1.3), pick(['vine', 'broad', 'vine', 'fine']), 22, rr(0.7, 1.05)); if (i % 8 === 0) yield null; } // creepers down the steep side of the lawn
  setSeed(was);
}
