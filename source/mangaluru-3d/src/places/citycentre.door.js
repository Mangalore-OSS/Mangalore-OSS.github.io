// City Centre mall: the way in. Granite steps under the canopy, the landing with two scanners, the platform, the doors and the glass over them. Seen in O (2019) and W 0:45 to 1:14 (2025).
// The outside (ksr.build.js, `entrance`) has a dark back here for those who only pass by; that piece is put away while this stands (citycentre.join.js).
// ESTIMATED: depth of the steps, height of the board. The advertising over the doors is not copied: a plain board stands there. The two flower arches were up in Dec 2026 (bus video in sources.js).
import * as THREE from 'three';
import { PORCH as D } from './citycentre.in.data.js';
import { UP } from './citycentre.levels.js';
import { floor, C } from './citycentre.kit.js';

export function door(k, S) {
  floor(k); const end = k.open('entrance', { name: 'entrance' }), [a, b] = D.x, w = b - a, GR = '#8a5a4c', G2 = '#7a4d41', r = UP / 9, top = 9 - 2.6 - UP - 0.02; // the dark ceiling of the porch
  const flight = (u0, u1, y0, n) => { const d = (u1 - u0) / n; for (let i = 0; i < n; i++) { k.box('ccgloss', a, -UP, -(u1 + 0.02), w, UP + y0 + r * (i + 1), u1 + 0.02 - (u0 + d * i), i % 2 ? GR : '#865648'); k.box('ccgloss', a, y0 + r * (i + 1) - 0.035, -(u0 + d * i), w, 0.035, 0.025, '#a57566'); } };
  flight(...D.low, -UP, 4); flight(...D.high, -UP + 4 * r, 5); k.box('ccgloss', a, -UP, -D.land, w, 4 * r, D.land - D.low[1], GR); k.box('ccwall', a + 3, -UP + 4 * r, -D.land + 0.1, w - 5, 0.012, 1.25, '#5b2430'); k.box('ccfloor', a, -UP, -D.door, w, UP, D.door - D.high[1], '#a8967c'); k.box('ccfloor', a, 0, -D.high[1] - 0.75, w, 0.006, 0.75, '#6d2f27');
  // granite beside the steps, blue panels, the food shop that opens to the platform on the north side
  for (const [x, s] of [[a, 1], [b, -1]]) { const X = (q) => (s > 0 ? x + q : x - q - 0.06); k.box('ccgloss', X(0), -UP, -3, 0.06, UP + 0.05, 2.9, GR); k.box('ccgloss', X(0), -UP, -D.door, 0.06, UP, D.door - 3, G2); k.box('ccgloss', X(0), 0.05, -3, 0.05, top, 0.7, '#2f4a68'); }
  { const m0 = k.m; k.m = k.m.clone().multiply(new THREE.Matrix4().makeTranslation(0.21, 0, 0)); // clear of the wall the outside has here
  k.box('ccgloss', a, 2.45, -6.9, 0.16, 0.75, 3.7, '#9c1f22'); k.box('cclit', a, 0.1, -6.8, 0.05, 2.35, 3.5, '#a08c74'); k.box('ccpane', a + 0.14, 0.05, -6.8, 0.012, 2.4, 3.5, '#c3d2d2'); for (let i = 0; i < 4; i++) k.box('ccgloss', a + 0.08, 0, -6.86 + i * 1.18, 0.08, 2.45, 0.07, C.dark); { const m = k.m; k.m = k.m.clone().multiply(new THREE.Matrix4().makeTranslation(a + 0.17, 2.53, -3.3)).multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2)); S.add(k.m, 0.35, 0, 0, 2.6, 0.58, { word: 'ಕೆಎಫ್‌ಸಿ', art: 'word', clear: true, fg: '#ffffff', big: 0.8, deep: 0.03 }); k.m = m; }
  k.box('ccpane', a + 0.1, 3.3, -6.9, 0.012, top - 3.3, 3.8, '#c3d2d2'); k.box('cclit', a + 0.02, 3.3, -6.9, 0.03, top - 3.3, 3.8, '#8f8576'); k.m = m0; }
  // doors: panes on steel, the middle ones open
  const y1 = 2.7; for (let i = 0; i <= 9; i++) { const x = a + w * i / 9; k.box('ccsteel', x - 0.025, 0, -D.door - 0.03, 0.05, y1, 0.06, '#7d8386'); if (i < 9 && i !== 3 && i !== 4) k.box('ccpane', x + 0.03, 0.05, -D.door, w / 9 - 0.06, y1 - 0.08, 0.012, '#c3d2d2'); } for (const x of [a + w * 3 / 9 + 0.03, a + w * 5 / 9 - 0.05]) { k.box('ccpane', x, 0.05, -D.door - 1.3, 0.012, y1 - 0.1, 1.28, '#c3d2d2'); k.box('ccsteel', x - 0.02, 0.9, -D.door - 1.2, 0.05, 0.6, 0.03, C.steel); } k.box('ccsteel', a, y1, -D.door - 0.06, w, 0.14, 0.12, '#7d8386');
  k.box('ccgloss', a, y1 + 0.14, -D.door - 0.05, w, top - y1 - 0.14, 0.12, '#47201d'); k.box('ccgloss', a, y1 + 0.14, -D.door + 0.07, w, 0.42, 0.02, '#c9822c'); S.add(k.m, a + 2.2, y1 + 0.66, -D.door + 0.09, w - 4.4, top - y1 - 0.8, { word: 'ಹಬ್ಬದ ಸಂಭ್ರಮ', word2: 'EVERY DAY A FESTIVAL', art: 'word', bg: '#4a1a1f', bg2: '#6f2a2a', fg: '#efdcc0' });
  // glass over the doors as seen from the first floor
  k.box('ccgloss', a - 2.5, top, -D.door - 0.05, w + 5.6, 7.4 - top, 0.05, '#5a534c'); k.box('ccday', a + 0.7, 4.3, -D.door - 0.07, w - 1.3, 2.95, 0.02, '#a9bfc6'); for (let i = 0; i <= 7; i++) k.box('ccsteel', a + 0.68 + (w - 1.3) * i / 7, 4.2, -D.door - 0.14, 0.06, 3.1, 0.07, '#6d7376'); for (const y of [4.2, 5.75, 7.25]) k.box('ccsteel', a + 0.65, y, -D.door - 0.13, w - 1.25, 0.06, 0.06, '#6d7376');
  // rails, scanners, belt posts
  for (const x of [a + 0.5, b - 2.2, b - 0.4]) for (const [u0, u1, y0, y2] of [[...D.low, -UP, -UP + 4 * r], [...D.high, -UP + 4 * r, 0]]) { k.tube('ccsteel', [[x, y0 + 0.9, -u0 + 0.1], [x, y2 + 0.9, -u1 - 0.1]], 0.026, C.steel, 7); for (const [u, y] of [[u0, y0], [u1, y2]]) k.tube('ccsteel', [[x, y, -u], [x, y + 0.9, -u]], 0.022, C.steel, 6); }
  const Y = -UP + 4 * r; for (const [x, c] of [[a + 4, '#8d9296'], [a + 5.9, '#d9d5c8']]) { for (const q of [0, 0.88]) k.box('ccgloss', x + q, Y, -2.55, 0.12, 2.15, 0.55, c); k.box('ccgloss', x, Y + 2.1, -2.55, 1, 0.16, 0.55, c); }
  for (const [x, u] of [[a + 3.2, 1.75], [a + 5.45, 1.8], [a + 7.4, 1.75], [a + 7.4, 2.8]]) { k.tube('ccsteel', [[x, Y, -u], [x, Y + 0.95, -u]], 0.03, C.steel, 8); const g = new THREE.CylinderGeometry(0.17, 0.17, 0.03, 16); g.translate(x, Y + 0.015, -u); k.add('ccsteel', g, C.steel); } k.box('ccwall', a + 3.2, Y + 0.84, -1.78, 2.25, 0.05, 0.006, '#26398c'); k.box('ccwall', a + 7.397, Y + 0.84, -2.8, 0.006, 0.05, 1.05, '#26398c');
  for (const x of [a + 1.5, a + 7.9]) { const u = 5.6; for (const q of [0, 2.75]) k.box('ccwall', x + q, 0, -u - 0.21, 0.42, 2.6, 0.42, '#7a5a33'); k.box('ccwall', x, 2.2, -u - 0.21, 3.17, 0.45, 0.42, '#7a5a33'); for (let i = 0; i < 9; i++) ringlet(k, x + 0.4 + i * 0.3, 2.42, -u + 0.24); for (let i = 0; i < 7; i++) for (const q of [0.21, 2.96]) ringlet(k, x + q, 0.25 + i * 0.3, -u + 0.24); }
  for (let i = 0; i < 12; i++) k.add('cclit', disc(a + 1 + (i % 6) * (w - 2) / 5, top - 0.02, i < 6 ? -2.6 : -5.6), '#ffe9c4'); end();
}
const ringlet = (k, x, y, z) => { const g = new THREE.TorusGeometry(0.12, 0.024, 5, 10); g.translate(x, y, z); k.add('ccwall', g, '#caa15a'); };
const disc = (x, y, z) => { const g = new THREE.CircleGeometry(0.09, 10); g.rotateX(Math.PI / 2); g.translate(x, y, z); return g; };
