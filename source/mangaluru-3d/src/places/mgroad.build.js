// MG Road from PVS Circle to Lalbagh, building by building. Most fronts are lists of storeys in mgroad.data.js (`look`), drawn by mgroad.kit.js;
// here stands only what a list cannot say: stair towers, porches, roofs of their own shape, walls with paintings.
import * as THREE from 'three';
import { rr, rnd, pick } from '../textures.js';
import { prism, kerb, bush, worldOf, handrail } from '../route/shape.js';
import { on, at, side, pot, tank } from '../route/parts.js';
import DATA from './mgroad.data.js';
import { raised, near, cyl, board, art, lit, lvl, shade, streak, pane } from './mgroad.kit.js';
import { EXTRA as MID } from './mgroad.mid.js';
import { EXTRA as JUNC, KIND, things } from './mgroad.junc.js';
import { EXTRA as NORTH } from './mgroad.lal.js';
import { GREEN } from './mgroad.green.js';
import { EXTRA as LALBAGH, NKIND } from './mgroad.north.build.js';
import './mgroad.art.js';

Object.assign(KIND, GREEN, NKIND);

const MURALS = DATA.walls.filter((w) => w.mural);
const left = (k, f) => { const m = k.m; k.m = at(k, 0, 0, 0, -Math.PI / 2); f(); k.m = m; }; // the wall that faces left: x from -depth at the back to 0 at the front
/** A painted wall: pictures side by side on the face of a wall that runs from a to b, seen with b on the left. */
const mural = (k, S, a, b, h, n, tones = []) => { const L = on(k, a, b, 0); k.m.elements[13] = 0; for (let i = 0; i < n; i++) { const x = L * i / n, w = L / n, [e, m] = worldOf(k, x + w / 2, 0), y = Math.min(lvl(...worldOf(k, x, 0.4)), lvl(...worldOf(k, x + w, 0.4)), lvl(e, m)); S.add(k.m, x, y + 0.12, 0.2, w, h - 0.12, { art: 'mural', tone: tones[i % tones.length], unlit: true }); } };

const EXTRA = {
  mgpvsb(k, S, L, H, o, P) {
    // stair tower: tan panels, a strip of blue glass, an orange cap over the roof edge
    k.box('plaster', 13.6, 3.9, 0, 5, H - 1, 1.1, '#d0a25a'); for (let i = 0; i < 4; i++) for (const x of [13.7, 17.1]) k.box('clad', x, 4.6 + i * 2.6, 1.1, 1.4, 2.5, 0.05, ['#d3a85e', '#c99b50'][i % 2]); k.box('glass', 15.2, 4.6, 1.08, 1.8, H - 2.2, 0.08, '#27405e'); for (let y = 5.4; y < H + 2; y += 1.7) k.box('plaster', 15.15, y, 1.12, 1.9, 0.5, 0.07, '#c99b50'); for (const x of [13.55, 15.1, 17, 18.5]) k.box('paint', x, 3.9, 1.1, 0.09, H - 1, 0.07, '#b5432f'); k.box('plaster', 13.3, H + 2.9, -1, 5.6, 0.5, 2.6, '#c4572c');
    k.box('dark', 14.2, 0.95, 0.02, 3.8, 2.9, 0.06, '#2a2522');
    // red steps in front of the northern shops, their floor stands almost a metre up
    for (let i = 0; i < 6; i++) k.box('conc', 9, -0.7, 0.14 + (5 - i) * 0.32, L - 10.5, 0.7 + i * 0.16, 0.33, i % 2 ? '#8c5148' : '#96594e'); k.box('laterite', L - 1.4, -0.6, 0.2, 1.9, 1.15, 1.5, '#9b6a50'); for (let i = 0; i < 4; i++) { const [e, n] = worldOf(k, L - 1.1 + i * 0.45, 0.9); bush(P, e, k.m.elements[13] + 0.5, n, 0.35, { h: 0.6 }); }
    tank(k, L - 5.2, 4.5, 0.5, 0.5, 0.9); for (const y of [4.6, 8, 11.4]) streak(k, 0.4, L - 0.4, y + 0.1, 1.1, 0.02, 34, ['#a58a70', '#8f7660', '#77644f']);
    left(k, () => { art(S, k, -9.6, 5.2, 0.7, 8.4, 9.4, 'jewel', { }); }); // big picture on the side wall towards Manasa Towers
    // signs at the lane
    near(k, -1.2, 0, 1.2, 0.35, () => { const g = lvl(...worldOf(k, 0, 0)) - k.m.elements[13]; k.tube('metal', [[0, g, 0], [0, 3.6, 0]], 0.07, '#b98a2c', 8); const c = new THREE.CylinderGeometry(0.85, 0.85, 0.12, 24); c.rotateX(Math.PI / 2); c.translate(0, 3.1, 0.1); k.add('paint', c, '#ece9df'); S.add(k.m, -0.55, 2.85, 0.17, 1.1, 0.5, { word: 'Lakshana', art: 'word', clear: true, font: 'script', fg: '#2a6a9a', unlit: true }); k.box('paint', -0.34, 0.5, 0.1, 0.68, 0.62, 0.03, '#c5352b', [0, 0, -0.12]); S.add(k.m, -0.3, 0.55, 0.14, 0.6, 0.45, { t: 'EXIT', bg: '#c5352b', fg: '#ffe15a', unlit: true }); });
  },
  mgbank(k, S, L, H) {
    // red brick-coloured posts, base and band, posters below, the long board between the floors
    for (let i = 0; i <= 8; i++) k.box('plaster', Math.min(L - 0.45, i * L / 8 - (i ? 0.22 : 0)), 0, 0, 0.45, H, 0.14, '#a5382f'); k.box('plaster', 0, -0.4, 0, L, 1.1, 0.16, '#9c342c'); k.box('plaster', 0, H - 0.5, 0, L, 0.5, 0.5, '#a5382f'); k.box('plaster', 0, 4.2, 0, L, 0.35, 0.7, '#a5382f');
    for (let i = 0; i < 8; i++) { const x = i * L / 8 + 0.4, w = L / 8 - 0.8; board(S, k, x, 1.15, 0.16, w, 1.85, ['ನಿಮ್ಮ ಬ್ಯಾಂಕ್', 'GOLD LOAN', 'ಠೇವಣಿ', 'HOME LOAN', 'ಕೃಷಿ ಸಾಲ', 'SAVE TODAY', 'GOLD LOAN', 'ಪಿಂಚಣಿ'][i], { word2: ['your bank', 'ಚಿನ್ನದ ಸಾಲ', 'fixed deposit', 'ಗೃಹ ಸಾಲ', 'farm credit', 'ಉಳಿತಾಯ', 'ಚಿನ್ನದ ಸಾಲ', 'pension desk'][i], bg: ['#2b5f9a', '#e8e3d6', '#3a86b8', '#25407f', '#2d7d86', '#e9e4da', '#d8a13a', '#30589a'][i], fg: ['#fff', '#b3352c', '#fff', '#ffd84f', '#fff', '#b3352c', '#7a1a14', '#fff'][i] }); }
    for (const [x, w, t, c] of [[0.2, L * 0.3, 'ಯೂನಿಟಿ ಬ್ಯಾಂಕ್', '#c33a31'], [L * 0.31, L * 0.33, 'यूनिटी बैंक', '#c33a31'], [L * 0.65, L * 0.34, 'UNITY BANK', '#c33a31']]) board(S, k, x, 3.05, 0.75, w, 1.15, t, { bg: c, fg: '#fff', lit: true, word2: 'MG Road Branch · ಎಂ.ಜಿ. ರಸ್ತೆ ಶಾಖೆ' }); streak(k, 0, L, H - 0.6, 1, 0.02, 40, ['#8c6a3c', '#77592f']);
    // tiled saddle roof along the road, its yellow gable towards Kalakunj Road with the board of a school above the way in
    { const D = Math.max(10, 11), up = 3.5, z0 = 0.9, z1 = -D - 0.9, zc = (z0 + z1) / 2, a = -0.6, b = L + 0.9, quad = (...p) => { const g = new THREE.BufferGeometry(), v = [], u = []; for (const i of [0, 1, 2, 0, 2, 3]) { v.push(...p[i]); u.push(p[i][0], (p[i][2] - zc) * 1.2); } g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.computeVertexNormals(); return g; };
      k.add('tile', quad([a, H - 0.1, z0], [b, H - 0.1, z0], [b, H + up, zc], [a, H + up, zc]), '#a06a52'); k.add('tile', quad([b, H - 0.1, z1], [a, H - 0.1, z1], [a, H + up, zc], [b, H + up, zc]), '#a06a52'); k.add('wood', quad([b, H - 0.16, z0], [a, H - 0.16, z0], [a, H + up - 0.06, zc], [b, H + up - 0.06, zc]), '#4b382c'); k.add('wood', quad([a, H - 0.16, z1], [b, H - 0.16, z1], [b, H + up - 0.06, zc], [a, H + up - 0.06, zc]), '#4b382c');
      for (const x of [0, L - 0.25]) { const g = new THREE.ExtrudeGeometry(new THREE.Shape([[z0 - 0.9, H - 0.1], [zc, H + up - 0.35], [z1 + 0.9, H - 0.1]].map(([z, y]) => new THREE.Vector2(-z, y))), { depth: 0.25, bevelEnabled: false }); g.rotateY(Math.PI / 2); g.translate(x, 0, 0); k.add('plaster', g, '#d9b45e'); } k.box('wood', a, H - 0.35, z0 - 0.08, b - a, 0.25, 0.1, '#5b3a2c');
      near(k, L, 0, 0, Math.PI / 2, () => { k.box('plaster', 0, 4, 0, D, 0.3, 0.9, '#a5382f'); board(S, k, 0.6, 5, 0.2, 7, 1.5, 'PRERANA CLASSES', { word2: 'ಪ್ರೇರಣಾ · entrance coaching', bg: '#d9e3ea', fg: '#24407f' }); board(S, k, 2.2, 3.3, 1, 4, 1.2, 'UNITY BANK', { word2: 'ಯೂನಿಟಿ ಬ್ಯಾಂಕ್', bg: '#c33a31', fg: '#fff', lit: true }); k.box('dark', 2.4, 0, 0.02, 2.4, 2.7, 0.04, '#23211f'); for (const x of [5.4, 6.7, 8]) { k.box('metal', x, 2.3, 0.05, 1, 0.7, 0.4, '#d9dad6'); k.box('dark', x + 0.1, 2.36, 0.46, 0.55, 0.56, 0.01, '#3a3c3c'); } }); }
    near(k, L + 0.7, 0, -1.6, 0.1, () => { for (const x of [0, 2.6]) { k.box('paint', x, 0, 0, 0.7, 2.6, 0.4, '#24439a'); S.add(k.m, x + 0.06, 0.5, 0.42, 0.58, 1.9, { t: 'ATM', tall: true, bg: '#24439a', fg: '#fff' }); } k.box('acp', -0.2, 2.6, -0.4, 3.8, 0.5, 1, '#e2e1dc'); S.add(k.m, 0, 2.63, 0.62, 3.4, 0.42, { t: 'UNITY BANK ATM', bg: '#c33a31', fg: '#fff' }); });
  },
  mgbesant(k, S, L, H) {
    const w = L / 12; // the blue telephone shop is two storeys of board
    k.box('acp', w * 2, 3.2, 0.1, w * 3, 0.9, 0.3, '#2d62ad'); board(S, k, w * 2 + 0.1, 3.25, 0.46, w * 3 - 0.2, 0.8, 'NAMMA PHONE STORE', { bg: '#2456a4', fg: '#fff', lit: true }); board(S, k, w * 2 + 0.1, 4.75, 0.4, w * 3 - 0.2, 2.5, 'NAMMA PHONES', { word2: 'ನಮ್ಮ ಫೋನ್ ಸ್ಟೋರ್', bg: '#1d56a8', bg2: '#194c97', fg: '#fff', split: 0.6, lit: true }); board(S, k, w * 5 + 0.2, 4.55, 0.32, w * 1.9, 1.3, 'SAREE SAGARA', { word2: 'ಸೀರೆ ಸಾಗರ', bg: '#4f2a62', fg: '#f3e6f2', lit: true }); // the corner of the junction: a high white and maroon board, the college's cream one, below it the ice-cream shop in pink over both walls, bright at night
    board(S, k, -2.4, 7.3, 0.9, 9.4, 4.7, 'ಚಿನ್ನ GOLD', { word2: 'gold · silver · since 1951', bg: '#e6e4df', bg2: '#6f1f2b', fg: '#6f1f2b', fg2: '#f1e2c4', split: 0.72, lit: true }); for (const x of [-1.6, 2.2, 6]) k.box('metal', x, 7, 0.1, 0.09, 5.2, 0.7, '#55524c'); board(S, k, -2.6, 5, 0.5, 9.6, 2, "WOMEN'S COLLEGE", { word2: 'ಮಹಿಳಾ ಕಾಲೇಜು · ADMISSIONS OPEN', bg: '#e9e1b4', bg2: '#cfe0dc', fg: '#8a2f2a', fg2: '#20605a', split: 0.6 });
    board(S, k, -2.4, 2.75, 0.75, 6.2, 1.9, 'KULFI HOUSE', { word2: 'ಕುಲ್ಫಿ ಹೌಸ್', bg: '#d6247c', bg2: '#c01c6c', fg: '#fff', split: 0.66, lit: true }); board(S, k, 4, 3, 0.75, 3, 1.4, 'EGG & CO', { bg: '#efe2b2', fg: '#a5552a', lit: true });
    left(k, () => { board(S, k, -13.6, 2.75, 0.4, 13.4, 1.9, 'KULFI HOUSE · ಕುಲ್ಫಿ', { bg: '#d6247c', fg: '#fff', lit: true }); S.add(k.m, -8, 0.5, 0.3, 5.6, 2.1, { art: 'shelf', trade: 'juice', hm: 2.1, lit: true }); S.add(k.m, -2.2, 0.4, 0.3, 1.9, 2.2, { word: 'ICE CREAM', art: 'word', bg: '#a9d8ea', fg: '#c01c6c' }); k.box('paint', -13.6, 0, 0.05, 13.4, 0.5, 0.2, '#c01c6c'); });
    streak(k, 0.4, L - 0.4, H - 0.2, 3, 0.013, 90, ['#6d5a35', '#5a4a2d', '#8a7344']); k.box('plaster', 0, 7.5, 0, L, 0.22, 0.5, '#c5a35d');
  },
  mgbesantn(k, S, L) { for (let i = 0; i < 4; i++) k.box('paint', 11 + i * 2.6, 8.9, 0.12, 2, 1.3, 0.04, ['#2a5fb0', '#d9dcd8', '#2f68bd', '#2a5fb0'][i], [0.04, 0, rr(-0.04, 0.04)]); streak(k, 0.3, L - 0.3, 8.6, 1.3, 0.13, 60, ['#6d5f43', '#514631', '#3f3829']); streak(k, 0.3, L - 0.3, 12.1, 1.3, 0.13, 60, ['#6d5f43', '#514631', '#3f3829']); },
  mgpanel(k, S, L, H) { board(S, k, 14.6, 8, 0.4, 6.6, 7.6, 'JALADHARA', { word2: 'water heaters · ನೀರು ಬಿಸಿ', bg: '#14171c', bg2: '#23507f', fg: '#e6c84a', fg2: '#fff', split: 0.78, lit: true }); board(S, k, 6.6, 5.6, 0.32, 7, 1.5, 'RANGANNA', { word2: 'ರಂಗಣ್ಣ ತಿಂಡಿ', bg: '#1d7a43', fg: '#ffd65a', lit: true }); for (const x of [6.2, 13.8]) k.box('acp', x, 0.4, 0.05, 0.4, 6.8, 0.5, '#e09a2c'); k.box('acp', 0, H - 0.1, -0.2, L, 1, 0.3, '#9ea5a7'); for (let i = 0; i < 7; i++) k.box('acp', i * L / 7, 4.2, 0.02, 0.35, H - 4.2, 0.14, '#c2c7c8'); k.box('conc', 1, -0.6, 0.12, L - 2, 1.05, 1.6, '#8f8a80'); handrail(k, [[1, 0.45, 1.6], [L * 0.42, 0.45, 1.6]], 0.9, { color: '#c4c8ca' }); handrail(k, [[L * 0.62, 0.45, 1.6], [L - 1, 0.45, 1.6]], 0.9, { color: '#c4c8ca' }); for (let i = 0; i < 4; i++) k.box('conc', L * 0.43, -0.6, 1.72 + i * 0.32, L * 0.18, 0.9 - i * 0.16, 0.32, '#8a857b'); },
  mghotel(k, S, L, H, o) {
    // each floor of the podium has a slab that stands out and rises to the front; behind it the white tower with gold panels and tall slots
    for (const [y, d, z] of [[4.4, 2.6, 0.9], [8.7, 1.9, 1.1], [12.7, 2.2, 1.6]]) { k.box('plaster', -1, y, -1, L + 2, 0.5, d + 1, '#e4e5dc'); k.box('plaster', -1, y + 0.5, d - 0.35, L + 2, z, 0.35, '#e9eae2'); streak(k, -0.8, L + 0.8, y + 0.5 + z, 0.8, d + 0.003, 30, ['#a9a99c', '#8f8f83']); }
    board(S, k, L * 0.62, 5.1, 2.8, L * 0.3, 1, 'HOTEL KADAL', { word2: 'ಹೋಟೆಲ್ ಕಡಲ್', bg: '#efeee6', fg: '#a5322b', lit: true }); board(S, k, 1.2, 9.2, 2.2, 5, 0.9, 'BANQUET HALL', { bg: '#efeee6', fg: '#a5322b' });
    // the house of rooms: a broad slab, small windows deep between ribs and ledges (sighted from the junction: 27 m along the road, 26 m along Jail Road, eight floors)
    const y0 = H, T = 27, x0 = 2, w = L - 5, D = 26, FL = 8; k.box('plaster', x0, y0, -7 - D, w, T, D, '#e6e4d6'); k.box('plaster', x0 - 0.7, y0 + T, -7.7 - D, w + 1.4, 1.5, D + 1.4, '#ebe9dc'); k.box('plaster', x0 + w * 0.3, y0 + T + 1.5, -20, w * 0.35, 3.4, 8, '#e0decf');
    const grid = (len, n) => { const q = len / n; for (let i = 0; i <= n; i++) k.box('plaster', Math.min(len - 0.7, Math.max(0, i * q - 0.35)), 0, 0, 0.7, T, 0.55, '#e9e7da'); for (let f = 0; f < FL; f++) { const y = 0.4 + f * 3.35; k.box('plaster', 0, y + 2.55, 0, len, 0.35, 0.5, '#dddbcd'); for (let i = 0; i < n; i++) { pane(k, S, i * q + q / 2 - 0.8, y + 0.95, 1.6, 1.4, { frame: '#77786f', nx: 2, glass: '#2c3334', glow: 0.22 }, 0.02); k.box('plaster', i * q + 0.35, y + 0.6, 0, q - 0.7, 0.3, 0.42, '#d6d4c6'); } } streak(k, 0.3, len - 0.3, T, 5, 0.56, 26, ['#b9b6a5', '#a39f8d']); };
    near(k, x0, y0, -7, 0, () => grid(w, 7)); near(k, x0, y0, -7 - D, -Math.PI / 2, () => grid(D, 7)); near(k, x0 + w, y0, -7, Math.PI / 2, () => grid(D, 7));
    { const y = y0 + T + 1.5; for (const [i, c] of [...'KADAL'].entries()) S.add(k.m, x0 + w * 0.3 + i * 1.9, y + 0.2, -11.9, 1.6, 2.2, { word: c, art: 'word', clear: true, fg: '#e23a2c', font: 'serif' }); } // red letters, lit at night
    k.box('conc', 1, -0.6, 0.12, L - 2, 1.25, 1.5, '#8f8a80'); for (let i = 0; i < 5; i++) for (const x of [L * 0.2, L * 0.66]) k.box('conc', x, -0.6, 1.62 + i * 0.32, 4, 1.09 - i * 0.16, 0.32, '#a07a68'); for (const [a, b] of [[1, L * 0.2], [L * 0.2 + 4, L * 0.66], [L * 0.66 + 4, L - 1]]) handrail(k, [[a, 0.65, 1.55], [b, 0.65, 1.55]], 0.95, { color: '#c4c8ca' }); board(S, k, L * 0.42, 0.6, 1.66, 5, 0.8, 'LAPTOP WORLD', { bg: '#1f74bb', fg: '#fff' }); void o;
  },
  mgcollege(k, S, L, H) { // round heads between the fins on every floor
    const n = 11, w = L / n; for (let f = 0; f < 5; f++) for (let i = 0; i < n; i++) { const y = 4 + f * 3.35, s = new THREE.Shape(), r = w * 0.44; s.moveTo(-r, 0.05); s.absarc(0, 0, r, Math.PI, 0, true); s.lineTo(r, 1); s.lineTo(-r, 1); const g = new THREE.ShapeGeometry(s, 7); g.translate(i * w + w / 2, y + 2.3, 0.45); k.add('plaster', g, '#e6e1d8'); k.box('plaster', i * w + 0.07, y, 0.05, w - 0.14, 1, 0.4, '#e2ddd4'); k.box('dark', i * w + 0.12, y + 1.05, 0.07, w - 0.24, 1.6, 0.02, '#4a4a46'); }
    k.box('plaster', -0.3, 3.4, 0, L + 0.6, 0.7, 1.1, '#5d4a3c'); S.add(k.m, 0.6, 3.5, 1.12, L - 1.2, 0.5, { word: 'COLLEGE MEMORIAL BUILDING', art: 'word', clear: true, fg: '#d9c79a', font: 'serif', unlit: true }); k.box('plaster', 0, H, -1, L, 1.2, 1.5, '#c9ab7c'); mural(k, S, MURALS[0].pts[2], MURALS[0].pts[0], 2.6, 4, ['#4d8f8a', '#d58a45', '#5f7fb8', '#6fa07a']);
  },
  mgcollegen(k, S, L, H) { // tan frames standing out in front of the windows
    const n = 7, w = L / n; for (let i = 0; i <= n; i++) k.box('plaster', Math.max(0, Math.min(L - 0.5, i * w - 0.25)), 3.4, 0, 0.5, H - 3.4, 0.75, '#c7a878'); for (let f = 0; f <= 5; f++) k.box('plaster', 0, 3.4 + f * 3.4, 0, L, 0.55, 0.6, '#d0b385'); board(S, k, 0.4, 2.5, 0.9, 6.4, 1.1, 'STUDENT BANK · ATM', { bg: '#1f74c4', fg: '#fff', lit: true }); mural(k, S, MURALS[1].pts[2], MURALS[1].pts[0], 2.6, 5, ['#d58a45', '#c65f7e', '#4d8f8a', '#8a6fb0', '#d9a53a']);
  },
};
/** Kerb stones in worn yellow and black along a street edge; they belong to the building beside them. */
const kerbs = (k, b) => { for (const pts of b.kerbs || []) kerb(k, pts, { h: 0.13, w: 0.22, len: 0.6, colors: ['#3a362f', '#a98a45'] }); };
export const MODELS = Object.fromEntries(DATA.buildings.filter((b) => b.look).map((b) => [b.id, (k, S, r, h0, P) => { raised(k, S, r, h0, P, EXTRA[b.id] || MID[b.id] || JUNC[b.id] || NORTH[b.id] || LALBAGH[b.id]); kerbs(k, r); things(k, S, r, P); }]));
void side; void pot; void cyl; void lit; void shade; void rnd; void pick; void prism;
