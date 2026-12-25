// The clock tower and the houses round it. Most fronts are lists of storeys in clocktower.data.js (`look`), drawn by mgroad.kit.js; here stands what a list cannot say:
// the tower itself, gables, hoardings on roofs, the round balconies of the old white house, the college. The street is in clocktower.street.js.
// Tower: sizes read from E9, J5, J13, J16 and J19 (Street View, May 2025; links: src/data/sources.js, `clocktower`), good to about half a metre; the way its faces look (122 degrees and square to it) to about 5 degrees.
// Extra parts of the houses are estimated by eye against the floors.
import * as THREE from 'three';
import { rr, rnd, pick } from '../textures.js';
import { ART } from '../route/art.js';
import { arch, plate, bush, worldOf } from '../route/shape.js';
import { on, at, ball, mast, win, slope } from '../route/parts.js';
import { groundHeight } from '../terrain.js';
import DATA, { TOWER } from './clocktower.data.js';
import { raised, near, board, cyl, streak } from './mgroad.kit.js';
import { GROUPS } from './clocktower.street.js';
import { stand } from './hampan.street.js';
import { side } from './ksr.south.js';
import { pyramid, all4, flat, hip, gabled, long, hoarding } from './clocktower.shapes.js';
import { depth } from './clocktower.fronts.js';
import { tarp, hung } from './clocktower.things.js';
import { NW, salmon, pavement } from './clocktower.nwrow.js';
import { SECOND, bluerow } from './clocktower.second.draw.js';
import { college } from './clocktower.college.js';
import { mouth, roofboards } from './clocktower.mouth.js';
import { school } from './clocktower.school.js';
import { whitehouse } from './clocktower.whitehouse.js';
import './clocktower.art.js';
import { MODELS as STATEBANK } from './statebank.build.js';

/** Dial of the tower: white, Roman figures. The real clock's time in the pictures is not readable on every side; here all four show ten past ten. */
ART.ctdial = (x, W, H) => { const c = W / 2, r = W * 0.48; x.fillStyle = '#f0eee4'; x.beginPath(); x.arc(c, c, r, 0, 7); x.fill(); x.strokeStyle = '#2a2623'; x.lineWidth = W * 0.012; for (const q of [0.97, 0.66]) { x.beginPath(); x.arc(c, c, r * q, 0, 7); x.stroke(); }
  x.fillStyle = '#1f1c1a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `700 ${W * 0.105}px "Times New Roman", serif`; ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((t, i) => { x.save(); x.translate(c, c); x.rotate(i * Math.PI / 6); x.fillText(t, 0, -r * 0.815); x.restore(); });
  const hand = (a, l, w) => { x.save(); x.translate(c, c); x.rotate(a); x.fillRect(-w / 2, -l, w, l * 1.18); x.restore(); }; hand(10.17 / 6 * Math.PI, r * 0.46, W * 0.034); hand(Math.PI / 3, r * 0.74, W * 0.022); void H; };
/** Sizes: 23.22 m high with four dials 2 m across says the Smart City page (https://mangalurusmartcity.net/project/29, read on 24 December 2026). Widths out of two Street View pictures of May 2025 that agree to 0.2 m: walls 5.2 m, lower roof 8.4 m, shaft 3.4 m, upper roof 5.3 m (panos r7andWloSKlpG2X9cngkJA heading 231 and PLwVbbrkEttCIt1a9U5kmQ heading 330); heights in between good to about 0.5 m. */
/** Measured again on 24 December 2026 by crossing the corners in three pictures (panos PLwVbbrkEttCIt1a9U5kmQ headings 330, QBRtRdLv0phnuoCu9zZJlQ heading 100, r7andWloSKlpG2X9cngkJA heading 215): the four corners fall within half a degree of every line.
 * Walls 5.4 m, cream band 7.8 to 8.35 m over the road, lower eave 8.6 m wide at 9.35 m, shaft 3.45 m, brown ledge at 16.3 m, dial field 2.75 m, second band 18.95 to 19.35 m, upper eave 5.4 m wide at about 20 m. */
function tower(k, S) {
  const W = '#ddd6c0', RED = '#a24a3e', h = 2.71, BRICK = ['#7d4331', '#87492f', '#74402f', '#8a5038', '#6e3a2b', '#804735']; stand(k, TOWER.e, TOWER.n, TOWER.turn, 0.3);
  k.box('conc', -h - 0.2, -0.8, -h - 0.2, 2 * h + 0.4, 1.7, 2 * h + 0.4, '#7a5546'); k.box('clad', -h, 0.2, -h, 2 * h, 9.1, 2 * h, '#7b4433');
  // small dark red-brown stones in level rows, joints hardly seen; a few lighter ones where it was mended
  const stones = (w, y0, y1, q, C, hole) => { for (let s = 0; s < 4; s++) near(k, 0, 0, 0, s * Math.PI / 2, () => { for (let y = y0; y < y1 - 0.05; y += q) for (let x = -w; x < w - 0.02;) { const l = Math.min(w - x, rr(0.28, 0.62)), m = Math.min(q, y1 - y); if (!hole?.(x, y) && !hole?.(x + l, y)) k.box('clad', x + 0.004, y + 0.004, w, l - 0.008, m - 0.008, rr(0.006, 0.02), rnd() < 0.02 ? '#a5684a' : pick(C)); x += l; } }); };
  const IN = (x, y) => x > -1.62 && x < 1.62 && y < 5.7 + Math.sqrt(Math.max(0, 2.6 - x * x)); stones(h, 0.9, 7.8, 0.16, BRICK, IN);
  all4(k, () => {
    plate(k, 'plaster', arch(-1.62, 0.9, 3.24, 6.42), h - 0.02, h + 0.13, W, [arch(-1.3, 0.95, 2.6, 6.05)]); plate(k, 'plaster', arch(-1.4, 0.92, 2.8, 6.16), h + 0.13, h + 0.2, W, [arch(-1.19, 0.95, 2.38, 5.94)]); plate(k, 'plaster', arch(-1.32, 0.95, 2.64, 6.06), h, h + 0.02, '#9c8960');
    for (const x of [-1.95, 1.6]) k.box('plaster', x, 5.72, h, 0.35, 0.09, 0.1, W); // short ledge at the springing
    for (const q of [-1, 1]) { const x = q < 0 ? -1.68 : 1.07; k.box('plaster', x, 0.85, h, 0.61, 0.72, 0.36, '#c4954a'); k.box('plaster', x + 0.13, 1, h + 0.36, 0.35, 0.42, 0.012, '#cda05a'); k.box('plaster', x - 0.03, 1.57, h, 0.67, 0.07, 0.4, '#cfa663'); k.box('plaster', x + 0.04, 1.64, h, 0.53, 0.08, 0.32, '#c4954a'); for (let i = 0; i < 9; i++) k.box('plaster', x + (q < 0 ? 0.075 : 0.13), 1.72 + i * 0.05, h + 0.13, 0.4, 0.05, 0.072, ['#c99d57', '#caa262', '#cba76d', '#ceac78', '#d0b284', '#d3b990', '#d6c09c', '#d9c8a9', '#dbcfb5'][i]); }
    for (const x of [-1.1, -0.22, 0.62]) { k.box('dark', x, 3.35, h + 0.02, 0.36, 0.45, 0.012, '#1d1815'); k.box('plaster', x + 0.36, 3.35, h + 0.02, 0.05, 0.45, 0.016, '#c9b98e'); }
    for (const [y, t, o] of [[7.8, 0.1, 0.09], [7.9, 0.17, 0.16], [8.07, 0.05, 0.24], [8.12, 0.16, 0.28], [8.28, 0.08, 0.35]]) k.box('plaster', -h - o, y, h - 0.05, 2 * h + 2 * o, t, o + 0.05, W);
    k.box('wood', -h - 0.02, 8.36, h, 2 * h + 0.04, 0.98, 0.03, '#4a4230'); // dark strip between the band and the rafters
    for (let x = -4.1; x <= 4.11; x += 0.683) k.box('wood', x - 0.035, 9.2, h - 0.3, 0.07, 0.13, 1.86, '#3a211b'); for (const z of [3.05, 3.5, 3.95]) k.box('wood', -z - 0.2, 9.27, z, 2 * z + 0.4, 0.05, 0.04, '#6b4a3c');
    k.box('paint', -4.33, 9.36, 4.24, 8.66, 0.3, 0.07, RED); k.box('tile', -4.36, 9.66, 4.1, 8.72, 0.05, 0.24, '#7b4034'); for (let x = -4.2; x < 4.2; x += 0.42) k.box('paint', x, 9.47, 4.31, 0.07, 0.07, 0.006, '#7d352c', [0, 0, 0.785]); for (let x = -4.3; x < 4.28; x += 0.2) k.box('paint', x, 9.29, 4.25, 0.11, 0.075, 0.03, '#8b3f35'); // teeth of the board under the eave
    for (const x of [-1.72, 1.38]) k.box('clad', x, 16.42, 1.6, 0.34, 2.55, 0.17, '#8a4a36'); k.box('paint', -1.8, 16.28, 1.6, 3.6, 0.12, 0.2, '#4c2a22'); k.box('plaster', -1.37, 16.45, 1.7, 2.74, 2.45, 0.03, '#e2ded0'); for (const [y, t, o] of [[18.92, 0.16, 0.06], [19.08, 0.12, 0.14], [19.2, 0.15, 0.22]]) k.box('plaster', -1.72 - o, y, 1.6, 3.44 + 2 * o, t, 0.12 + o, W);
    for (const s of [-1, 1]) k.box('plaster', s < 0 ? -1.73 : 1.62, 16.42, 1.6, 0.11, 2.6, 0.18, W); for (let x = -2.4; x <= 2.41; x += 0.6) k.box('wood', x - 0.03, 19.86, 1.4, 0.06, 0.1, 1.25, '#3a211b'); k.box('wood', -1.75, 19.35, 1.7, 3.5, 0.6, 0.03, '#4a4230'); k.box('paint', -2.7, 19.95, 2.62, 5.4, 0.22, 0.06, RED); for (let x = -2.66; x < 2.62; x += 0.2) k.box('paint', x, 19.88, 2.625, 0.11, 0.075, 0.03, '#8b3f35');
    S.add(k.m, -1.12, 16.51, 1.735, 2.24, 2.24, { art: 'ctdial', clear: true, lit: true });
    // wide low gable in the middle of the eave: red board all round, a second one inside, dark triangle behind
    plate(k, 'wood', [[-1.45, 9.74], [1.45, 9.74], [0, 10.72]], 3.98, 4, '#3f3a30'); for (const [o, z, c] of [[0, 4.24, RED], [0.34, 4.08, '#93423a']]) for (const q of [-1, 1]) { const x1 = 2 - o * 1.4, y1 = 11.12 - o * 0.95, a = Math.atan2(y1 - 9.72, x1), l = Math.hypot(x1, y1 - 9.72), g = new THREE.BoxGeometry(l, 0.2, 0.05); g.rotateZ(-q * a); g.translate(q * (x1 / 2 - Math.sin(a) * 0.1), (y1 + 9.72) / 2 - Math.cos(a) * 0.1, z); k.add('paint', g, c); }
    for (const q of [-1, 1]) { const a = Math.atan2(1.42, 2.02), g = new THREE.BoxGeometry(2.5, 0.07, 2.5); g.rotateZ(-q * a); g.translate(q * 1.01, 10.43, 3.03); k.add('tile', g, '#83483a'); } });
  // corners of the eave: a small dark bird on each
  all4(k, () => { near(k, 4.32, 9.72, 4.2, 0.785, () => { k.box('dark', -0.03, 0, -0.03, 0.06, 0.12, 0.06, '#22262a'); k.box('dark', -0.09, 0.1, -0.12, 0.18, 0.13, 0.26, '#22262a', [0.5, 0, 0]); k.box('dark', -0.05, 0.2, 0.1, 0.1, 0.1, 0.12, '#22262a'); }); });
  pyramid(k, 9.68, 4.34, 11.55, 1.75, '#7d4637'); k.box('clad', -1.72, 11, -1.72, 3.44, 8.3, 3.44, '#87492f'); stones(1.72, 11.45, 16.28, 0.14, ['#92502f', '#9a5836', '#8a4a30', '#a05f3a', '#84462f']); pyramid(k, 20.17, 2.72, 22.1, 0.12, '#7d4637'); k.tube('metal', [[0, 22, 0], [0, 23.2, 0]], 0.035, '#5b4632', 6); for (const [y, r] of [[22.25, 0.13], [22.5, 0.09]]) ball(k, 'paint', 0, y, 0, r, '#7b5138');
}
/** Steel of a big board without its sheets: posts, cross bars, slanting legs, all rust. */
const empty = (k, x, H, z, w, h, turn = 0) => near(k, x, 0, z, turn, () => { for (let i = 0; i <= 4; i++) { k.box('metal', i * w / 4 - 0.04, H, 0, 0.08, h, 0.08, '#6d4a34'); k.tube('metal', [[i * w / 4, H, -1.9], [i * w / 4, H + h * 0.72, 0]], 0.035, '#5f4230', 5); } for (let y = 0.8; y <= h; y += 0.7) k.box('metal', 0, H + y, 0.05, w, 0.05, 0.05, '#7a5239'); for (let i = 0; i < 4; i++) k.tube('metal', [[i * w / 4, H + (i % 2 ? 0.8 : h), 0.1], [(i + 1) * w / 4, H + (i % 2 ? h : 0.8), 0.1]], 0.022, '#6d4a34', 4); });
/** Green creepers over a third of the front of the white school, from the ground to the second floor (E7, heading 130; s19, line 5). Which third: estimated, the one that is clear of the trees from there. */
const spot = (id) => DATA.buildings.find((q) => q.id === id);
const EXTRA = {
  ctselva(k, S, L, H) { // white quarter circle in upright strips over the red board (E6, heading 310)
    const r = [L * 0.6, 4.4], x = 0.25, y = 5.95, q = Array.from({ length: 15 }, (_, i) => { const a = i / 14 * Math.PI / 2; return [x + Math.cos(a) * r[0], y + Math.sin(a) * r[1]]; }); plate(k, 'acp', [[x, y], ...q], 0.06, 0.1, '#dfe0dc'); for (let u = 0; u < r[0]; u += r[0] / 10) { const h = r[1] * Math.sqrt(Math.max(0, 1 - (u / r[0]) ** 2)); k.box('acp', x + u, y, 0.1, 0.05, h, 0.03, '#8a7850'); } k.box('acp', -0.2, H - 0.2, -0.4, L + 0.4, 0.5, 1, '#d9d9d4'); k.box('acp', -0.1, H + 0.05, -0.2, L + 0.2, 0.12, 1, '#b9bab6');
    board(S, k, 0, 4.35, 0.35, L, 1.45, 'ಚಿನ್ನದ ಲೇಪನ', { word2: 'GOLD COVERING', bg: '#dd3a22', bg2: '#dd3a22', fg: '#fff', fg2: '#fff', lit: true });
    for (let d = 0; d < 3; d++) { const x = d * L / 3 + 0.25, w = L / 3 - 0.5; k.box('dark', x, 0.4, -0.25, w, 2.7, 0.05, '#2a211c'); for (let i = 0; i < 26; i++) { const u = x + 0.05 + rr(0, w - 0.25), v = rr(0.5, 1.3); k.box('paint', u, 2.95 - v - rr(0, 1.1), -0.18 + (i % 4) * 0.03, rr(0.05, 0.2), v, 0.02, pick(['#c79a3a', '#d8b24e', '#8a5a2a', '#3b2a22', '#b5822c', '#5a2a24', '#e0c070'])); } } }, // the doors are full of hanging goods, gold and dark
  ctochre(k, S, L, H) { empty(k, L * 0.2, H, -1.6, 7, 5, 1.2); void S; }, // only the rusty steel of a board is left on the roof, seen from the side (E6, heading 310)
  ctteal(k, S, L, H) { const b = DATA.buildings.find((q) => q.id === 'ctteal').p, h = k.m.elements[13], m = k.m; for (const i of [1, 3]) { const w = on(k, b[i], b[(i + 1) % 4], h); k.box('plaster', 0, 0, 0.004, w, H, 0.02, '#e4e2da'); streak(k, 0.1, w - 0.1, H, 3, 0.03, 40, ['#b9b5aa', '#a39f94']); } k.m = m; k.box('metal', L - 0.2, 4.1, 0.1, 0.06, 0.06, 1.1, '#5b5751'); for (const [x, y, w, q] of [[0.42, 3.95, 0.3, 0.9], [0.12, 4.25, 0.9, 0.3]]) near(k, L - 0.16, 0, 0.1, -Math.PI / 2, () => k.box('panel' in k.mats ? 'panel' : 'acp', x, y, -0.05, w, q, 0.1, '#1f9a55')); void S; },
  ctshoes(k, S, L, H) { gabled(k, 0, L, 11, H, 2, { wall: '#a09a8f', mat: 'sheet', c: '#6f5b45' }); /* grey-beige gable 9 m wide, black glass band below it, a long black board over the shops (E9, heading 310; s19, line 7) */ k.box('acp', -0.05, 3.05, 0, L + 0.1, 0.95, 0.16, '#141517'); S.add(k.m, 0.4, 3.13, 0.17, L * 0.55, 0.78, { art: 'word', word: 'READYMADE', word2: 'ಸಿದ್ಧ ಉಡುಪು', clear: true, fg: '#f2efe4', lit: true }); k.box('glass', 0.05, 4.15, 0.02, L - 0.1, 2.7, 0.08, '#17191b'); for (let i = 0; i <= 6; i++) k.box('metal', 0.05 + i * (L - 0.18) / 6, 4.15, 0.1, 0.08, 2.7, 0.03, '#0f1011'); hoarding(k, S, 1.2, H + 2.4, -2.4, 8.4, 3.6, 'cthomes', { art: 'ctstudy', lit: true }, 2.4); },
  ctglamzy(k, S, L, H) { // boards of the roof: clocktower.mouth.js; violet steps before the right-hand shop (E9, heading 310)
    { const m = k.m; roofboards(k, S, L); k.m = m; } for (let i = 0; i < 5; i++) k.box('conc', L * 0.38, 0.02, 0.1 + i * 0.29, L * 0.62, 0.86 - i * 0.17, 0.29, i % 2 ? '#7d5a96' : '#8a66a3'); },
  ctoldwhite(k, S, L, H, o, P) { // four storeys with round ends of balconies in the middle bays, two huge hoardings, a tiled lean-to over the way at the north end (E11 and J1)
    for (const x0 of [9]) for (let f = 1; f < 4; f++) { const y = 4.7 + (f - 1) * 3.35; for (const [r, h, dy, c] of [[1.35, 0.16, -0.08, '#bdb7aa'], [1.32, 0.85, 0.08, '#ddd9ce']]) { const g = new THREE.CylinderGeometry(r, r, h, 20, 1, false, -Math.PI / 2, Math.PI); g.scale(1.5, 1, 1); g.translate(x0, y + dy + h / 2, 0); k.add('plaster', g, c); } k.box('wood', x0 - 0.5, y, 0.02, 1, 2.1, 0.06, '#5a4636'); }
    for (const y of [4.55, 7.9, 11.25, H - 0.1]) k.box('plaster', 0, y, 0, L, 0.2, 0.32, '#c2bcae'); /* two balconies with washing and a blue sheet, and on the corner of the roof a double picture board 9 m wide seen from its corner (J3, heading 290; s19, line 6) */ for (const y of [8.05, 11.4]) { k.box('plaster', 0.5, y - 0.14, 0, 4.4, 0.16, 1.35, '#c9c4b6'); for (const [x, z, w, d] of [[0.5, 1.25, 4.4, 0.08], [0.5, 0, 0.08, 1.3], [4.82, 0, 0.08, 1.3]]) k.box('plaster', x, y, z, w, 0.8, d, '#d9d5c9'); k.box('dark', 1.9, y, 0.02, 1, 2.1, 0.05, '#3b3029'); hung(k, 0.7, 4.7, y + 1.95, 1.15, { long: [0.6, 1.1] }); } tarp(k, 0.4, 5, [13.8, 0.05], [13.25, 1.7], '#2f6fc0', { posts: 2, sag: 0.16, poles: false });
    /* two boards 12 to 13.5 m wide and 5.9 m high that meet at (-457.6, -1010.6): crossed from (-442.3, -1035.5) heading 290 and (-422.5, -997) heading 215, May 2025 */ near(k, 4.9, 0, -0.5, 0, () => { near(k, 0, 0, 0, -1.37, () => hoarding(k, S, -13.6, H + 2.2, 0, 13.6, 5.9, 'BOARD', { art: 'ctfest', word2: 'ಹಬ್ಬ', lit: true }, 2.2)); near(k, 0, 0, 0, 0.27, () => { hoarding(k, S, 0, H + 2.2, 0, 12.4, 5.9, 'NEW HOMES', { art: 'cthomes', word2: 'ಮನೆಗಳು', bg: '#2a6f8c', bg2: '#e6e2d6', fg: '#fff', fg2: '#23407f', split: 0.62, lit: true }, 2.2); for (const x of [3, 8.6]) { k.tube('metal', [[x, H + 8, 0], [x + 0.4, H + 9.2, 1.6], [x + 0.6, H + 9.4, 2.8]], 0.035, '#5d5a57', 5); k.box('dark', x + 0.35, H + 9.2, 2.7, 0.5, 0.4, 0.3, '#2d2e30', [0.6, 0, 0]); } }); });
    streak(k, 0.3, L - 0.3, H, 4, 0.01, 120, ['#8f897b', '#78725f', '#a59f90']); void P; void o;
  },
  ctcollege2(k, S, L, H) { const x = L / 2 - 2.4; k.box('plaster', x, 0, 0, 4.8, H + 0.6, 0.5, '#d9c79a'); plate(k, 'plaster', [[x - 0.3, H + 0.6], [x + 5.1, H + 0.6], [L / 2, H + 2.3]], 0, 0.5, '#7d2a24'); plate(k, 'dark', arch(L / 2 - 1.2, 0, 2.4, 3.6), 0.5, 0.52, '#35231e'); win(k, L / 2 - 0.9, 5.3, 1.8, 1.8, { frame: '#2f5f4a', z: 0.53 }); void S; },
  cthall(k, S, L, H) { const D = 24, g = new THREE.CylinderGeometry(L / 2 + 0.4, L / 2 + 0.4, D + 1, 28, 1, false, -Math.PI / 2, Math.PI); g.scale(1, 1, 0.42); g.rotateX(-Math.PI / 2); g.translate(L / 2, H, -D / 2); k.add('sheet', g, '#9aa0a2'); board(S, k, 0, 2.9, 0.2, L, 6, 'HANDLOOM FAIR', { art: 'ctloom', word2: 'ಕೈಮಗ್ಗ ಮೇಳ', bg: '#5a3a8c', bg2: '#e6e2d6', fg: '#fff', fg2: '#5a3a8c', split: 0.6 }); board(S, k, 0.2, 9.1, 0.24, L - 0.4, 1.5, 'ಮಾರಾಟ ಮತ್ತು ಪ್ರದರ್ಶನ', { word2: 'EXHIBITION AND SALE', bg: '#e6e2d6', bg2: '#5a3a8c', fg: '#5a3a8c', fg2: '#fff', split: 0.5 }); },
  ...SECOND, ...NW,
  ctpink(k, S, L, H) { NW.ctpink(k, S, L, H); pavement(k, 'lower'); },
  ctgable(k, S, L, H) { NW.ctgable(k, S, L, H); const m = k.m; pavement(k, 'upper'); k.m = m; },
  ctdark(k, S, L, H) { NW.ctdark(k, S, L, H); const m = k.m, p = spot('ctdark').p, w = on(k, p[1], p[2], m.elements[13]); NW.burntside(k, w, 9.6); k.m = m; },
  ctrams(k, S, L, H, o, P) { salmon(k, S, L, H, o, P, spot('ctrams'), k.m.elements[13]); },
};
export const MODELS = { ...STATEBANK, cttower(k, S, b, h0, P) { tower(k, S); GROUPS.cttower(k, S, P); }, ctgate1(k, S, b, h0, P) { GROUPS.ctgate1(k, S, P); }, ctwhite(k, S, b, h0, P) { college(k, S, P); GROUPS.ctwhite(k, S, P); }, ctlongroof(k, S) { mouth(k, S); }, ctcurve(k, S, b, h0, P) { whitehouse(k, S, P); }, ctcollege(k, S, b, h0, P) { school(k, S, P, b.p[0], b.p[1]); GROUPS.ctcollege(k, S, P); }, ctcollege4(k, S, b) { school(k, S, null, b.p[0], b.p[1], 10, 6226); }, ...Object.fromEntries(DATA.buildings.filter((b) => b.look).map((b) => [b.id, (k, S, r, h0, P) => { raised(k, S, r, h0, P, EXTRA[b.id]); depth(k, S, b, h0, P); GROUPS[b.id]?.(k, S, P); }])) };
void rr; void pick; void at; void mast; void groundHeight;
