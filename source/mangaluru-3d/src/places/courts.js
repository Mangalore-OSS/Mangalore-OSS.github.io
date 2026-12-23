// The District and Sessions Court: yards, drives and what stands on them. Sizes, pictures and what is estimated: courts.data.js; the big block itself belongs to the street: courts.block.js; things and small buildings: courts.things.js.
import * as THREE from 'three';
import { rr, rnd, pick } from '../textures.js';
import { parked } from './aloysius.parked.js';
import * as D from './courts.data.js';
import { NP, SP, A as CORNER, G, S1, OUTLINE } from './courts.block.js';
import { things } from './courts.things.js';
import { H, lay, stripe, kerb, soil, earth, worn, shift, litter, walk, every } from './courts.kit.js';

const rev = (P) => P.slice().reverse(), xy = (P) => P.map((p) => [p[0], p[1]]), band = (P, l, r) => [...shift(xy(P), l), ...rev(shift(xy(P), -r))];
// ---- outlines. Pavers fill the whole yard between lane and block; the lane itself is the concrete of the street
export const YARDN = [[-206.8, -101.2], [-201.6, -92.4], [-190, -92.7], [-176, -96.4], [-160, -101], [-143, -104.4], [-134.2, -106.7], [-135, -114.4], [-137.5, -116.2], NP(64.2, 2.6), NP(22.2, 2.6), NP(22.2, 0.1), NP(14, 0.1), NP(11.6, 2.8), NP(7, 2.8), NP(4.6, 0.1), [CORNER[0], CORNER[1] + 0.1], [-204.4, -110.4], [-208.4, -109.8]];
const LANEW = [[-203, -88.6], [-201.6, -92.4], [-206.8, -101.2], [-212.6, -98.4], [-218, -96], [-233, -90], [-230, -80.8], [-213.6, -87.6]], LOWER = band(D.DRIVE.slice(0, 6), D.WIDE.drive, D.WIDE.drive), UPPER = band(D.DRIVE.slice(5, 15), 2.9, 2.9), EAST = [[-137.6, -114.2], [-135, -114.4], [-134.7, -112], [-136.5, -142.4], [-130.2, -142.4], [-129.6, -152], [-133, -157.2], [-141, -158.4], [-141, -153.2], SP(71.3, 0.1)], PASS = band(D.PASS, 2, 1.9);
/** The mouth of the south drive, widened to the edge of Court Road. m [RBS781] */
const MOUTH = [[-286.8, -107.3], [-294.1, -113.6], [-288.4, -115], [-286.6, -115.4], [-284.6, -110]];
const hard = (e, n) => D.tar(e, n) < 2 || D.street(e, n)[0] < -0.3 || D.inside(MOUTH, e, n) || [YARDN, LOWER, UPPER, EAST, PASS].some((P) => D.inside(P, e, n));

export function* build({ kg, kb, S, P, root }) {
  const red = (e, n) => D.inside(D.SITE, e, n);
  yield* soil(kg, { cell: 1.4, hole: (e, n) => D.inside(OUTLINE, e, n) && D.inside(OUTLINE, e + 1.6, n) && D.inside(OUTLINE, e - 1.6, n) && D.inside(OUTLINE, e, n + 1.6) && D.inside(OUTLINE, e, n - 1.6), up: (e, n) => (hard(e, n) ? -0.35 : red(e, n) ? 0.05 + 0.09 * Math.sin(e * 1.7 + Math.sin(n * 1.1) * 2) * Math.sin(n * 1.3) : 0.02 + 0.03 * Math.sin(e * 0.7 + n * 0.3)), color: (e, n) => (red(e, n) ? earth(Math.sin(e * 0.8 + n * 0.5) > 0.5 ? '#a85836' : '#b7653f') : earth(Math.sin(e * 0.31) * Math.sin(n * 0.27) > 0.2 ? '#6f6a48' : '#83694f')).multiplyScalar(0.9 + 0.12 * Math.sin(e * 0.5 + Math.sin(n * 0.4) * 2)) });
  yield* surfaces(kg); yield* edges(kg, kb); yield* things(kb, S, P); yield* plants(P); yield* parked(root, D.STANDING, (e, n) => H(e, n) + 0.05);
}

function* surfaces(k) {
  // interlocking blocks, dirty grey with brown in the joints [CYVSF4q8abU 2:48, 10cr-pEEzr4]
  const block = (e, n) => new THREE.Color(((Math.floor(e * 0.7 + n * 0.2) + Math.floor(n * 0.7 - e * 0.2)) & 3) === 0 ? '#8b867e' : '#9e9a91').multiplyScalar(0.88 + 0.16 * Math.sin(e * 0.43 + 1.4 * Math.sin(n * 0.31)) * Math.sin(n * 0.5));
  lay(k, 'flag', YARDN, 0.045, block, { cell: 1.6, deg: 98, scale: 1.9 }); yield null; lay(k, 'flag', PASS, 0.05, (e, n) => block(e, n).multiplyScalar(0.9), { cell: 1.2, deg: 15, scale: 1.9 }); lay(k, 'flag', UPPER, 0.055, block, { cell: 1.6, deg: 102, scale: 1.9 }); yield null;
  lay(k, 'conc', LANEW, 0.034, worn('#9a9286', 0.08, 0.6), { cell: 1.2 }); lay(k, 'conc', EAST, 0.05, worn('#8a8378', 0.08), { cell: 1.1 }); for (const [a, b] of [[[-227.6, -92.2], [-224.2, -83.6]], [[-218.6, -95.6], [-215, -87]], [[-210, -99.4], [-206, -90.4]]]) stripe(k, 'dark', [a, b], 0.022, 0.05, '#6b645a'); stripe(k, 'dark', [[-231.4, -85.2], [-213, -92.8], [-203.6, -96.8]], 0.022, 0.051, '#6b645a'); yield null; // cast in slabs [lItc9sPoMZc 1:46]
  lay(k, 'conc', MOUTH, 0.044, worn('#5d5a57', 0.12, 0.7), { cell: 1.2 }); lay(k, 'conc', LOWER, 0.05, worn('#5d5a57', 0.08, 0.7), { cell: 1.1 }); for (const d of [2.55, -2.55]) stripe(k, 'paint', shift(xy(D.DRIVE.slice(1, 5)), d), 0.11, 0.064, '#cfccc2'); for (const [s, d, w, l] of [[9, 1, 1.4, 2.6], [24, -1.2, 1.1, 3.4], [41, 0.6, 1.8, 2.2], [52, -0.8, 1.3, 1.9]]) { const p = walk(xy(D.DRIVE))[1](s), u = [p[2], p[3]], v = [-p[3], p[2]], c = [p[0] + v[0] * d, p[1] + v[1] * d]; lay(k, 'conc', [[c[0] - u[0] * l / 2, c[1] - u[1] * l / 2], [c[0] + u[0] * l / 2, c[1] + u[1] * l / 2], [c[0] + u[0] * l / 2.2 + v[0] * w, c[1] + u[1] * l / 2.2 + v[1] * w], [c[0] - u[0] * l / 2 + v[0] * w, c[1] - u[1] * l / 2 + v[1] * w]], 0.066, pick(['#4b4846', '#6a6661'])); } yield null; // tar with white edge lines, patched [RBS781]
  // white parking lines before the block, worn away in the wheel tracks
  for (let i = 0; i < 15; i++) { const s = 23.5 + i * 2.5; if (s > 43.5 && s < 55.5) continue; const a = NP(s, 3.6), b = NP(s, 8.2); stripe(k, 'paint', [a, b], 0.09, 0.062, '#c9c5ba', { dash: rr(0.7, 2.4), gap: rr(0.08, 0.5) }); } stripe(k, 'paint', [NP(23.5, 3.6), NP(43.4, 3.6)], 0.09, 0.063, '#c9c5ba', { dash: 2.6, gap: 0.3 });
  { const [L, a] = walk([[-221, -82.6], [-199.6, -90.4]]); for (let s = 0; s <= L; s += 2.55) { const p = a(s); stripe(k, 'paint', [[p[0], p[1]], [p[0] + 1.6, p[1] - 4.2]], 0.08, 0.06, '#c4c0b4', { dash: rr(0.5, 1.8), gap: rr(0.2, 0.7) }); } }
  // earth strip under the parked cars of the north row, thick with leaves, and the trodden one behind them
  lay(k, 'soil', [[-221.4, -81.6], [-210, -86], [-199.2, -90.2], [-186, -91], [-170, -96], [-152, -102.2], [-147, -104.4], [-148.4, -107], [-154, -106.4], [-172, -100.4], [-186, -96.8], [-200, -94.8], [-212, -89.6], [-221.6, -86]], 0.045, worn(earth('#87705a'), 0.16), { cell: 1.8 }); lay(k, 'soil', band(D.VERGE.slice(1, 5), 0.6, 0.6), 0.06, worn(earth('#9b8468'), 0.12), { cell: 1.6 }); yield null;
  // moss and black water marks along the foot of the block, oil where cars stand
  for (const [P0, w] of [[[NP(22.2, 3), NP(45.6, 3)], 0.5], [[NP(54.4, 3), NP(64, 3)], 0.5], [[SP(0.4, 0.35), SP(71, 0.35)], 0.6]]) stripe(k, 'dark', P0, w, 0.058, '#5b594c', { step: 1.2 }); for (const [e, n] of [[-214, -87], [-204, -91], [-181, -95.6], [-168, -100], [-157, -103.6], [-178, -147.2], [-161, -151.4], [-153, -110.6]]) lay(k, 'dark', Array.from({ length: 9 }, (_, i) => { const a = i * 0.698, r = rr(0.35, 0.6); return [e + Math.cos(a) * r, n + Math.sin(a) * r]; }), 0.068, '#4d4740', { cell: 1 }); yield null;
  // lower yard: gravel on earth, reached from below. No picture from the ground shows it
  lay(k, 'soil', [[-228, -164.6], [-216, -160.6], [-199, -164.6], [-182, -168], [-181, -174], [-200, -174], [-229, -171.4]], 0.06, worn(earth('#98826a'), 0.14), { cell: 1.6 }); yield null;
}

function* edges(kg, kb) {
  kerb(kg, [[-222, -81], [-210, -85.2], [-199.4, -89.4]], { h: 0.2 }); kerb(kg, [[-186.4, -90.4], [-170, -95.2], [-152, -101.2], [-146.4, -103]], { h: 0.2, bare: 0.25 }); // yellow and black before the trees [lItc9sPoMZc 1:00]
  kerb(kg, [[-204.6, -110.6], [-206.8, -121.6], [-210.2, -134]].map(([e, n]) => [e + 0.35, n]), { h: 0.16, colors: ['#b7b1a3', '#a59f92'] }); lay(kg, 'soil', [[-202, -110.6], [-203.9, -110.6], [-206.2, -121.6], [-209.6, -134], S1, G], 0.12, worn(earth('#6f7446'), 0.2), { cell: 1.6 }); yield null; // strip of grass along the red west wall [lItc9sPoMZc 4:40]
  stripe(kg, 'conc', shift(xy(D.DRIVE.slice(6, 13)), 2.7), 0.35, 0.068, '#7d776b'); { const Q = shift(xy(D.DRIVE.slice(6, 13)), 2.7); every(Q, 1.1, (e, n, yaw) => { kb.frame(e, H(e, n), n, yaw); if (rnd() < 0.92) kb.box('conc', -0.52, 0.02, -0.2, 1.03, 0.06, 0.4, pick(['#8d877b', '#7e786d', '#99927f'])); }); } yield null; // covered drain along the south foot
  litter(kg, [[-214, -82.6, 7, 260], [-200, -88.4, 6, 200], [-184, -91.4, 7, 260], [-168, -96.4, 7, 260], [-152, -100.4, 6, 200], [-199.6, -105.4, 4, 220], [-240, -126.8, 7, 240], [-226, -133, 6, 200], [-262, -120.4, 7, 220], [-278, -115.4, 5, 160], [-208, -120, 4, 90], [-222, -96, 5, 60], [-134, -154, 5, 120]]); yield null;
}

function* plants(P) {
  for (const [i, [kind, e, n, s]] of D.TREES.entries()) { P.grow(kind, e, n, s, i < 17); if (i % 3 === 0) yield null; }
  const wood = (Q, w, N, z = 1) => { const [L, a] = walk(Q); for (let i = 0; i < N; i++) { const p = a(rnd() * L), d = rr(...w), e = p[0] - p[3] * d, n = p[1] + p[2] * d; if ([[0, 0], [1.3, 0], [-1.3, 0], [0, 1.3], [0, -1.3]].some(([a, b]) => hard(e + a, n + b)) || D.inside(D.SOUTH.p, e, n) || D.inside(OUTLINE, e, n)) continue; P.shrub(e, n, rr(0.7, 1.7) * z, pick(['broad', 'vine', 'banyan', 'fine', 'broad']), 26, rr(0.7, 1.2)); } };
  wood([[-221, -78.4], [-199, -86.4], [-186, -87], [-158, -92.4], [-143, -91.6]], [0.4, 5], 44); yield null; wood(xy(D.DRIVE.slice(1, 7)), [5, 10], 56); yield null; wood(xy(D.LOWWALL), [-9.4, -2.6], 56, 1.2); yield null; wood([[-222, -146], [-217, -158]], [-7, -1.5], 22, 1.3); wood([[-156, -160.6], [-141, -166], [-127, -161.6]], [-6, 0.6], 30, 1.2); wood([[-230, -176], [-182, -178]], [-3, 3], 30, 1.3); yield null;
  for (let i = 0; i < 26; i++) { const t = rnd(), e = -203.4 - 5.4 * t + rr(-0.6, 0.5), n = -111.5 - 22 * t; P.tuft(e, n, rr(0.12, 0.3)); } for (let i = 0; i < 40; i++) { const p = walk(xy(D.LOWWALL))[1](rnd() * 42); P.tuft(p[0] + rr(-0.3, 0.3), p[1] + rr(0.15, 0.5), rr(0.12, 0.4)); } for (let i = 0; i < 30; i++) { const [e, n] = D.SITE[i % D.SITE.length], q = D.SITE[(i + 1) % D.SITE.length], t = rnd(); P.tuft(e + (q[0] - e) * t + rr(-0.4, 0.4), n + (q[1] - n) * t + rr(-0.4, 0.4), rr(0.15, 0.4)); }
  yield null;
}
