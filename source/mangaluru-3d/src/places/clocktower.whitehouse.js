// The curved north half of the old white house on the corner of Balmatta Road and GHS Road (`ctcurve`): white balcony bands run round from the main road into GHS Road, shops below, an open dark top floor under a sheet roof.
// Read from three pictures of May 2025, looked at on 24 December 2026; the corners below come from crossing their sight lines and agree to about 1 m, heights to about 0.4 m:
//   https://www.google.com/maps/@?api=1&map_action=pano&pano=D74pAKF4UIr6COZiZvOSEw&heading=250 (-449.5, -966.1)
//   https://www.google.com/maps/@?api=1&map_action=pano&pano=TZcHWWVC4G8Dgurb0nbl7g&heading=335 (-422.5, -997)
//   https://www.google.com/maps/@?api=1&map_action=pano&pano=sgMqmKngECemzOoUSUKUCA&heading=310 (-405.8, -982.6)
// ESTIMATED: back, depth, which goods lie in which shop. Boards carry the kind of trade, not the real names.
import * as THREE from 'three';
import { rr, pick, setSeed } from '../textures.js';
import { on, mast } from '../route/parts.js';
import { groundHeight } from '../terrain.js';
import { near, cyl, streak, full, shade } from './mgroad.kit.js';
import { KIND, RAIN, MOSS, over, flats, tongues, grime, opening, garments, awning, shutter, sign, pipe, cables, dish } from './statebank.market.kit.js';

/** Outer line of the balcony bands from the main road round into GHS Road, [e, n], the outside on the right hand; then the flat part up to the black hoarding. */
export const BOW = [[-453.2, -1002.9], [-452.3, -996.2], [-453.6, -990.2], [-457.6, -984]], FLATFRONT = [[-458.2, -984.2], [-464, -977]], REAR = [[-467, -979.6], [-470, -990], [-464.2, -996.2]];
const W = '#d9d8d2', o = { wall: W, trim: '#bdbcb4' }, T = (w, w2, bg, fg) => ({ w, w2, bg, fg });
const curve = new THREE.CatmullRomCurve3(BOW.map(([e, n]) => new THREE.Vector3(e, 0, n)), false, 'centripetal'), SMOOTH = curve.getPoints(18).map((p) => [p.x, p.z]);
/** Points of a line moved d metres to its left (inwards). */
const inward = (L, d) => L.map(([e, n], i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [e - (b[1] - a[1]) / l * d, n + (b[0] - a[0]) / l * d]; });
/** Solid between two heights over a ring of [e, n]. */
const slab = (k, ring, y0, y1, c, mat = 'plaster') => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(ring.map(([e, n]) => new THREE.Vector2(e, n))), { depth: y1 - y0, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, y0, 0); k.add(mat, g, c); };

export function whitehouse(k, S, P) {
  setSeed(6622); over(W); /* the stains fade into this wall and not into the one drawn before it */ const B = 6.45, frame = () => k.frame(0, B, 0, 0), IN = [...inward(SMOOTH, 1.05), ...inward(FLATFRONT, 0.32), ...REAR], LOW = [...inward(SMOOTH, 2.7), ...inward(FLATFRONT, 2.7), ...REAR], ATTIC = [...inward(SMOOTH, 2), ...inward(FLATFRONT, 0.9), ...REAR]; frame();
  slab(k, LOW, -1, 5.6, '#8f8b80'); slab(k, IN, 4.3, 12.3, W); slab(k, ATTIC, 12.3, 14.2, '#4b4842');
  // balcony bands on the bow, rounded end where the flat front begins; the flat front has shallow ones
  for (const [y0, y1] of [[2.7, 4.4], [6.3, 8.1], [10.15, 12.4]]) { frame(); const ring = [...SMOOTH, ...inward([[-458, -983.6], [-458.7, -984]], 0.5), ...inward(SMOOTH, 1.3).reverse()]; slab(k, ring, y0, y1, W); slab(k, [...inward(SMOOTH, -0.05), ...inward(SMOOTH, 0.2).reverse()], y1 - 0.02, y1 + 0.07, '#c4c2ba'); if (y0 > 5) slab(k, [...FLATFRONT, ...inward(FLATFRONT, 0.4).reverse()], y0 + 0.2, y1, shade(W, 0.985)); }
  slab(k, [...inward([...SMOOTH, ...FLATFRONT], -0.55), ...REAR], 14.2, 14.32, '#4d5450', 'sheet'); slab(k, [...inward([...SMOOTH, ...FLATFRONT], 2.2), ...REAR], 14.3, 14.9, '#565c58', 'sheet');
  // what hangs and stands on each straight piece of the bow: windows, doors, dirt under the bands
  const E = SMOOTH.filter((_, i) => i % 3 === 0); for (let i = 1; i < E.length; i++) { const L = on(k, E[i - 1], E[i], B);
    near(k, 0, 0, -1.02, 0, () => { for (const y of [4.6, 8.3]) { const x = L * 0.5 - 0.6; if (i % 3 === 2) { k.box('dark', x - 0.4, y - 0.2, 0, 1.9, 2, 0.05, '#23302b'); k.box('wood', x - 0.4, y - 0.2, 0.05, 0.62, 1.95, 0.05, '#2f4a40'); } else opening(k, S, x, y + 0.1, 1.15, 1.45, { frame: '#a9a698', grille: true, glow: 0.3 }); } });
    near(k, 0, 0, -1.95, 0, () => { k.box('dark', L * 0.15, 12.5, 0, L * 0.7, 1.45, 0.05, '#1f2222'); }); k.tube('metal', [[0.1, 12.4, -0.2], [0.1, 14.2, -0.2]], 0.045, '#5d625f', 5);
    if (full) for (const y of [4.4, 8.1, 12.4]) near(k, 0, 0, 0.03, 0, () => { tongues(k, 0, L, y, 1.1, 0.02, L * 2, RAIN); grime(k, 0, L, y, 0.14, 0.03, y > 12 ? MOSS : RAIN); }); if (i % 3 === 0) pipe(k, 0.2, 4.4, 14, '#b9b7ae', 0.05, -0.9); }
  { const L = on(k, E.at(-2), E.at(-1), B); void L; for (const y of [9.4, 13.2]) dish(k, 0.4, y - 0.9, 0.1, 1); }
  // flat front: small windows, squares of pierced blocks, a row of holes under the roof
  { const L = on(k, ...FLATFRONT, B); near(k, 0, 0, -0.3, 0, () => { for (const [x, y] of [[4.9, 8.35], [6.4, 8.35], [7.9, 8.35], [5.1, 4.9], [6.6, 4.9]]) opening(k, S, x, y + 0.2, 0.85, 1.25, { frame: '#a9a698', glow: 0.2 });
      const jali = (x, y, w, h) => { k.box('dark', x, y, 0.01, w, h, 0.03, '#55534c'); const Q = []; for (let u = 0; u < w; u += 0.2) Q.push([x + u, x + u + 0.07, y, y + h, 0.045, W]); for (let v = 0; v < h; v += 0.2) Q.push([x, x + w, y + v, y + v + 0.07, 0.058, W]); flats(k, 'plaster', Q); }; jali(3.4, 9.3, 0.95, 0.7); jali(3.4, 8.3, 0.95, 0.7); jali(3.4, 5.4, 0.95, 0.7); });
    near(k, 0, 0, 0.02, 0, () => { jaliTop(k, 4.2, 11.35, 4.6, 0.8); for (const x of [1.5, 2.9]) k.box('dark', x, 12.55, -0.85, 0.5, 0.5, 0.05, '#2a2c2b'); tongues(k, 0, L, 12.4, 1.6, 0.02, L * 2.4, RAIN); tongues(k, 0, L, 8.1, 1.2, 0.02, L * 2, RAIN); cables(k, 0.2, L, 8.6, 0.05, 2); pipe(k, 0.15, 5.6, 12.4, '#c9c7bd', 0.05); }); if (full) streak(k, 0.1, L, 10.4, 2, -0.27, 20, ['#aaa89e', '#98958a']); }
  // shops: main road side clothes shops in one row, then a restaurant door, a grey jewellery shop round the corner, juice shop under a striped awning
  const shops = (a, b, h, list, x = {}) => { const L = on(k, a, b, B); KIND.shops(k, S, L, 0, h, { list, st: 0.2, ...x }, { o, gr: (u, z) => { const v = new THREE.Vector3(u, 0, z || 0).applyMatrix4(k.m); return groundHeight(v.x, -v.z) - B; } }); return L; };
  let L = shops(BOW[0], BOW[1], 2.75, [['wear', 1], ['wear', 1.1]], { bh: 0.05, tall: 2.6 }); near(k, 0, 0, 0.1, 0, () => { sign(S, k, 0.4, 3.0, 0, 3, 1.1, T('READY MADE', 'ಉಡುಪು', '#b5302a', '#fff')); garments(k, 0.3, L - 0.3, 2.5, 0.5, 1.15); });
  L = shops(BOW[1], BOW[2], 2.75, [['wear', 1.2], ['wear', 1]], { bh: 0.05, tall: 2.6 }); near(k, 0, 0, 0.1, 0, () => { sign(S, k, 0.5, 3.0, 0, 3.6, 1.05, T('RESTAURANT', 'ಊಟದ ಮನೆ', '#2b2d2e', '#dcdcd6')); garments(k, 0.2, L - 0.2, 2.5, 0.5, 1.15); });
  L = shops(BOW[2], BOW[3], 2.75, [['wear', 2.4], ['shut', 1.1, 0, { c: '#8a7a5c' }]], { bh: 0.05, tall: 2.6 }); near(k, 0, 0, 0.12, 0, () => { sign(S, k, 2.3, 2.75, 0.02, 2.7, 0.95, T('MEALS', 'ಊಟ', '#2b2d2e', '#dcdcd6')); garments(k, 0.1, 4.4, 2.5, 0.45, 1.15); garments(k, 0.1, 4.2, 1.35, 0.4, 0.95); });
  L = shops(...FLATFRONT, 5.6, [['fancy', 1.15], ['glass', 2.1], ['juice', 1.9]], { bh: 1.95 }); k.box('acp', -0.3, 3.65, 0.05, L * 0.66, 1.9, 0.65, '#8f9294'); near(k, -0.3, 0, 0.05, -Math.PI / 2 - 0.5, () => { k.box('acp', -1.2, 3.65, -0.05, 1.3, 1.9, 0.1, '#8a8d8f'); });
  sign(S, k, -0.1, 4.3, 0.72, L * 0.18, 1.05, T('GOLD', 0, '#8f9294', '#e0a62c')); sign(S, k, L * 0.22, 4.15, 0.72, L * 0.38, 1.2, T('JEWELLERY', 0, '#8f9294', '#e0a62c'), { lit: true }); k.box('acp', L * 0.62, 3.75, 0.02, L * 0.38, 1.8, 0.5, '#b5304a'); sign(S, k, L * 0.73, 3.85, 0.55, L * 0.16, 1.55, T('JUICE', 'ರಸ', '#d9b13a', '#8c2f2a'));
  awning(k, L * 0.61, L + 0.7, 3.6, { c: '#6d5f52', stripe: '#dcd6c8', out: 1.7, fall: 0.3 }); for (let i = 0; i < 5; i++) k.tube('wood', [[L - 0.5 + i * 0.09, 0.2, 0.9], [L - 0.7 + i * 0.13, 2.1, 0.7]], 0.03, '#b7a85a', 5); // sugar cane leaning by the door
  // tall black hoarding on edge at the end of the front
  near(k, L + 0.15, 0, -0.1, 0, () => { k.box('metal', 0, 5.3, 0, 1.5, 8.3, 0.12, '#2b2c2d'); S.add(k.m, 0.06, 5.36, 0.125, 1.38, 8.18, { art: 'word', word: 'SALE', word2: 'ರಿಯಾಯಿತಿ', bg: '#3b3d3e', bg2: '#3b3d3e', fg: '#c9c9c4', fg2: '#c9c9c4', split: 0.5 }); });
  // tiled gable behind the roof, and the lattice mast of about 42 m behind the houses (crossed from D74p heading 234 and sgMq heading 266)
  on(k, [-458.6, -996.5], [-460.6, -988.5], B); { const c = '#b0533c'; for (const s of [-1, 1]) { const g = new THREE.BoxGeometry(9, 0.1, 3.6); g.rotateX(s * 0.62); g.translate(4.1, 15.9, s * 1.42); k.add('tile', g, c); } k.box('plaster', 0, 14.2, -2.6, 8.2, 0.9, 5.2, '#cfcdc4'); }
  k.frame(-479, groundHeight(-479, -987.6), -987.6, 0.4); mast(k, 0, 0, 0, 41.5, 3.2, '#8d9294'); for (const y of [24, 29, 33, 36.5, 39]) for (let a = 0; a < 5; a++) near(k, Math.cos(a * 1.257 + y) * 1.25, y, Math.sin(a * 1.257 + y) * 1.25, -a * 1.257 - y + Math.PI / 2, () => k.box('acp', -0.15, 0, 0, 0.3, 1.9, 0.16, pick(['#dfe1df', '#cfd2d0', '#b9bdbb']))); cyl(k, 'metal', 0, 41, 0, 0.04, 2.4, '#8d9294', 6); void P; void rr; void shutter;
}
function jaliTop(k, x, y, w, h) { const Q = []; for (let u = 0; u < w; u += 0.42) for (const s of [1, -1]) Q.push([x + u + (s > 0 ? 0 : 0.2), x + u + (s > 0 ? 0 : 0.2) + 0.06, y, y + h, 0.012, '#a3a198']); for (let v = 0; v <= h; v += 0.2) Q.push([x, x + w, y + v, y + v + 0.05, 0.016, '#8f8d84']); flats(k, 'plaster', Q); }
