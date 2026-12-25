// Police barricades and cones that close the ends of the finished route. Drawn from the numbers in fence.js. Boards say what the police boards in the area say, no unit or phone number.
import * as THREE from 'three';
import { at } from './parts.js';
import { groundHeight } from '../terrain.js';

const KIND = [['#d9a91f', 'ಮಂಗಳೂರು', 'ಸಂಚಾರ ಪೊಲೀಸ್', '#e8e6df', '#1f3f8f'], ['#d9a91f', 'ರಸ್ತೆ ಬಂದ್', 'ROAD CLOSED', '#c4282c', '#ffffff'], ['#2f5fa8', 'POLICE', 'GO SLOW', '#f0c52c', '#1b1b1d']];
/** The brown ones that stand at Hampankatta itself: src/places/hampan.street.js hands over how they are drawn when it is fetched, so that the first page does not carry the whole street. The squares there are not built before that (southRow in fence.js). */
let trestle = null; export const brown = (f) => { trestle = f; };
export function barrier(k, S, b) {
  if (trestle && /^hampan/.test(b.road)) { trestle(k, S, b.e, b.n, 180 - b.yaw * 180 / Math.PI, false, b.w / 2); return; }
  const [c, a, t, bg, fg] = KIND[b.kind], w = b.w; k.frame(b.e, groundHeight(b.e, b.n), b.n, b.yaw); const m0 = k.m; k.m = at(k, -w / 2, 0, 0, 0);
  for (const x of [0, w]) { k.tube('metal', [[x, 0.05, 0], [x, 1.3, 0]], 0.026, c, 7); k.tube('metal', [[x, 0.05, -0.3], [x, 0.05, 0.3]], 0.028, c, 7); for (const z of [-0.29, 0.29]) k.box('dark', x - 0.02, 0, z - 0.04, 0.04, 0.06, 0.08, '#1c1c1d'); }
  for (const y of [0.22, 1.3]) k.tube('metal', [[0, y, 0], [w, y, 0]], 0.023, c, 6); for (let x = 0.24; x < w - 0.1; x += 0.3) k.tube('metal', [[x, 0.22, 0], [x, 1.3, 0]], 0.011, c, 5);
  k.box('metal', 0.1, 0.5, -0.02, w - 0.2, 0.62, 0.04, '#a9abaa'); for (const s of [0, Math.PI]) { const m = k.m; k.m = at(k, s ? w : 0, 0, s ? -0.024 : 0.024, s); S.add(k.m, 0.12, 0.52, 0, w - 0.24, 0.58, { word: a, word2: t, art: 'word', bg, fg, fg2: fg, split: 0.56 }); k.m = m; }
  for (const x of [0.1, w - 0.26]) k.box('paint', x, 1.13, 0.026, 0.16, 0.05, 0.006, '#d8332a'); k.m = m0;
  if (b.kind === 1) { const g = new THREE.CylinderGeometry(0.035, 0.15, 0.66, 14), x = w / 2 + 0.36; g.translate(x, 0.36, 0.25); k.add('paint', g, '#e0561f'); const r = new THREE.CylinderGeometry(0.075, 0.105, 0.14, 14); r.translate(x, 0.42, 0.25); k.add('paint', r, '#f2f0ea'); k.box('paint', x - 0.18, 0, 0.07, 0.36, 0.035, 0.36, '#c94b1b'); }
}
