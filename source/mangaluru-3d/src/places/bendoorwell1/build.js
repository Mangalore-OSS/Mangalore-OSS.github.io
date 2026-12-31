// Balmatta Road from the fork with Kadri Road to the junction with the road to Shivbagh: models of the high tower, the flats, the tiled halls behind their long wall, the high stone wall, the two-wheeler showroom and what stands in the street, by hand from Street View of May 2025 (positions in place.json). Metres from each front: x left to right, y up, z towards the viewer.
// Names on the boards are invented. Only what can be seen from the road is built; there are no insides. Sizes were read from one or two pictures: ESTIMATED.
import { house, body, shops, shrubs, paved, edge, by, along, bed, hoarding, gabled, glazed, cols, gallery, plate, word, slope, cylinder, front, win, ac, side, left, hipped, m, setSeed, rr, pick } from './kit.js';
const W = '#fff', RED = '#b5352c', BLUE = '#23449a', GRN = '#2d7d46', YEL = '#efc63a', GREY = ['#a29d92', '#8f8a7f'], BY = ['#2b2b26', '#c2a045'];
/** White pickets w wide on height y. */
const pickets = (k, w, y, h = 0.8, c = '#eceae2') => { for (const q of [y + 0.2, y + h - 0.15]) k.box('wood', -w / 2, q, 0, w, 0.07, 0.05, c); for (let x = -w / 2 + 0.1; x < w / 2; x += 0.24) k.box('wood', x, y, 0.04, 0.1, h, 0.03, c); };

export function bwglass(k, S, b, h0, P) {
  house(k, S, b, P, 11001, { wall: '#b9b8b2', trim: '#9a9992', bays: 2.6, kind: ['g'], glass: '#4b6472', sides: ['w'], roof: 'sheet', roofc: '#8b8f90', ...shops(['CITY OPTICALS', RED, W, 'glass'], ['HOME LINEN', '#f3f1ea', RED, 'glass']) });
  // the divider, its broken kerbs and the kerbs of the footpaths
  setSeed(11002); for (const [a, q] of [[26, 101], [118, 165], [180, 330]]) bed(k, a, q, 0.4, GREY); bed(k, 165, 180, 0.32, ['#8c8478', '#7c7468'], '#8f6f4a'); shrubs(P, 120, 328, -0.25, 0.25, 60, 0.1, 0.24, ['fine'], 0.12);
  edge(k, 118, 166, -8, GREY); edge(k, 192, 250, -8, GREY); edge(k, 286, 330, -8, BY); edge(k, 150, 262, 8, GREY); paved(k, 286, 330, -10.2, -8.2, 'paver', '#a39c90', 0.1); paved(k, 151, 262, 8.2, 9.9, 'paver', '#a8a093', 0.1);
}
export function bwtower(k, S, b, h0, P) {
  house(k, S, b, P, 11003, { wall: '#ead9b4', trim: '#f4efe2', bays: 3.6, kind: ['w', 'b', 'w', 'w', 'b'], sides: ['w', 'b'], roof: 'flat', lines: true }, (k, S, [L, d]) => { void d; void L; });
  setSeed(11004); by(k, 82.6, -9, () => { k.box('plaster', -0.4, 0, -0.4, 0.8, 2.1, 0.8, '#eceae2'); }); along(k, 83.4, 88, -9, 2.3, (w) => { for (const q of [0.3, 0.8, 1.2]) k.box('metal', -w / 2, q, 0, w, 0.06, 0.05, '#33383b'); for (let x = -w / 2; x < w / 2; x += 0.4) k.box('metal', x, 0, 0, 0.05, 1.25, 0.05, '#33383b'); }); shrubs(P, 84, 88, -10.6, -9.6, 14, 0.3, 0.6, ['broad', 'vine']);
}
export function bwporch(k, S, b) { setSeed(11023); const [L, d] = front(k, b); k.box('plaster', 0, -1, -d, L, 5.4, d, '#e4ddca'); k.box('plaster', -0.8, 4, -d - 0.4, L + 1.6, 0.9, d + 3.4, '#f3f1ea'); cols(k, [0.4, L - 0.9], 4, 2.2, 0.5, '#f3f1ea'); glazed(k, L * 0.24, L * 0.5, 0.1, 2.8, 1.4, 1.4, '#3c4a52', '#7a4a30', 0.05); word(S, k, L * 0.36, 3, 0.08, L * 0.34, 0.8, 'HILLTOP TOWER', { bg: '#e4ddca', fg: '#8a2f2a' }); k.box('conc', 0, -0.2, 0.2, L * 0.9, 0.5, 2, '#b9b3a6'); k.box('conc', L * 0.9, -0.3, 0.2, 2, 0.45, 4.4, '#b9b3a6'); for (const q of [0.7, 1.1]) k.box('metal', L * 0.5, q, 2.1, L * 0.4, 0.05, 0.05, '#33383b'); }
export function bwpurple(k, S, b) { setSeed(11005); const [L, d] = front(k, b); body(k, L, d, 3.8, '#7a5a96', [[1, 4, 2.7], [6, 4, 2.7], [11, 4, 2.7]]); word(S, k, 0.4, 2.85, 0.08, L - 0.8, 0.85, 'PEPPER VINE FAMILY RESTAURANT', { bg: '#5b3f78', fg: '#f3e6c0' }); slope(k, 'sheet', -0.4, L + 0.4, 3.9, 0.9, 4.9, -d, 0.07, '#8b7f86'); hoarding(k, S, 136, -11.8, 4, 3, 1.7, 'NEW HOMES|BY THE SEA', { bg: '#f1f1ec', fg: BLUE }); }
export function bwpink(k, S, b, h0, P) { house(k, S, b, P, 11006, { wall: '#e3b3a6', trim: '#d39d8f', bays: 3.6, kind: ['b', 'w'], sides: ['w'], roof: 'flat' }); }
export function bwgreen(k, S, b, h0, P) {
  house(k, S, b, P, 11007, { wall: '#eef0ea', wall2: '#a9c6ae', trim: '#93b79b', bays: 3.8, kind: ['b', 'w', 'b'], sides: ['w', 'b'], roof: 'flat', lines: true });
  // the way in: gate posts, and white arched canopies over the parked cars
  setSeed(11008); for (const s of [167.2, 177.4]) by(k, s, -10.4, () => { k.box('plaster', -0.45, 0, -0.45, 0.9, 2.4, 0.9, '#8d9a8c'); k.box('conc', -0.55, 2.4, -0.55, 1.1, 0.14, 1.1, '#dfe2da'); });
  for (const [s, t] of [[163, -20], [163, -26], [181, -21], [181, -27]]) by(k, s, t, () => { for (const x of [-2.6, 2.6]) k.tube('metal', [[x, 0, 0], [x * 0.92, 2.3, 0]], 0.06, '#d9dcdc', 6); const A = []; for (let i = 0; i <= 8; i++) { const a = Math.PI * i / 8; A.push([-Math.cos(a) * 2.9, 2.2 + Math.sin(a) * 1.1]); } for (let i = 0; i < 8; i++) { const [x0, y0] = A[i], [x1, y1] = A[i + 1]; plate(k, 'sheet', [[x0, y0], [x1, y1], [x1, y1 + 0.06], [x0, y0 + 0.06]], -2.4, 2.4, '#eef0ee'); } });
  shrubs(P, 178, 197, -13, -11, 50, 0.4, 0.9, ['vine', 'broad', 'fine']); along(k, 178.4, 198, -10.6, 2.2, (w) => pickets(k, w, 1.8)); shrubs(P, 119, 165, -12.4, -11.4, 40, 0.3, 0.8, ['fine', 'vine']);
}
export function bwbands(k, S, b, h0, P) {
  house(k, S, b, P, 11009, { wall: '#eee3c8', wall2: '#8e2f2a', trim: '#8e2f2a', bays: 4.2, kind: ['b', 'w'], sides: ['w'], roof: 'flat', lines: true, ...shops(['BLUE LEAF DENTAL', '#5c6064', W, 'glass'], ['COPY CORNER', '#e6e4dc', '#33383b'], ['LENS & LIGHT', '#33383b', YEL, 'glass']) }, (k, S, [L]) => {
    k.box('plaster', 2.7, -0.2, 1, 11, 1.4, 8, '#c9b48f'); for (const q of [1.6, 2]) k.box('metal', 2.7, q, 8.9, 11, 0.05, 0.05, '#2f3437'); for (let x = 2.8; x < 13.7; x += 0.9) k.box('metal', x, 1.2, 8.9, 0.05, 0.85, 0.05, '#2f3437'); for (let i = 0; i < 6; i++) k.box('conc', 13.9 + i * 0.4, -0.2, 6, 0.4, 1.4 - i * 0.2, 2.6, '#b5ada0'); void L; });
  // the high wall of dark stone before the gate, its white pickets, and the gatehouse at the lane
  setSeed(11010); along(k, 198.6, 250, -9.66, 2.6, (w, i) => { k.box('plaster', -w / 2, 4.8, -0.12, w, 0.5, 0.3, '#e9dcbb'); pickets(k, w, 5.3); if (i % 3 !== 1) k.box('rubble', -w / 2 + rr(0, 0.6), rr(0.1, 1.6), 0.02, rr(1, 2), rr(0.5, 1.3), 0.06, pick(['#8d4f36', '#99593d', '#6e6156'])); }); shrubs(P, 258, 270, -14, -12, 50, 0.4, 0.9, ['broad', 'vine', 'fine'], 0.9); shrubs(P, 199, 249, -9.6, -9.2, 46, 0.25, 0.65, ['vine'], 2.4); shrubs(P, 199, 249, -14, -12.4, 40, 0.5, 1, ['broad', 'fine'], 4.4);
  by(k, 212, -9.5, () => cylinder(k, 'paint', 0, 0, 0, 0.07, 0.07, 4.7, '#e4e4de', 8)); for (const s of [250.6, 257.4]) by(k, s, -10.6, () => k.box('plaster', -0.4, 0, -0.4, 0.8, 2.2, 0.8, '#9a4a38')); along(k, 250.8, 257.2, -12.4, 6.4, (w) => k.box('metal', -w / 2, 0.15, 0, w * 0.45, 1.7, 0.06, '#2b2f31'));
  by(k, 275.6, -10.6, () => { k.box('plaster', -1.2, 0, -2.4, 2.4, 2.6, 2.4, '#efe6cc'); gabled(k, 0, 2.4, 2.6, 3.5, 1.5, '#a34c35', '#94432f'); win(k, -0.6, 1, 1.2, 1, { frame: '#5b2f25' }); }); shrubs(P, 284.4, 292.4, -12, -10.6, 26, 0.5, 0.9, ['vine', 'broad']);
}
export function bwback(k, S, b, h0, P) {
  house(k, S, b, P, 11011, { wall: '#efeadd', wall2: '#8a6446', trim: '#a47b59', bays: 3.8, kind: ['b', 'w', 'b'], sides: ['w'], roof: 'flat' });
  setSeed(11012); hoarding(k, S, 289, -13.4, 7, 4, 3, 'SUMMER SALE|50% OFF', { bg: RED, fg: W }); shrubs(P, 294, 328, -12.6, -11, 60, 0.4, 0.9, ['fine', 'vine', 'broad']); along(k, 294, 329, -10.8, 2.4, (w) => { k.box('conc', -w / 2, 0, -0.05, 0.12, 1, 0.12, '#a9a498'); for (const q of [0.45, 0.85]) k.tube('metal', [[-w / 2, q, 0], [w / 2, q, 0]], 0.014, '#7c8082', 4); });
}
export function bwround(k, S, b) {
  setSeed(11013); const [L, d] = front(k, b), H = 16; k.box('plaster', 0, -1, -d, L, H + 1, d, '#d9cbaa'); for (const y of [4.6, 10.1, H]) k.box('conc', -0.1, y, -0.1, L + 0.2, 0.25, 0.4, '#c4b592');
  const X = L * 0.79, ring = (y, r) => { const g = (a, q) => [X + Math.cos(a) * q, y + Math.sin(a) * q]; for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10, c = a + Math.PI / 10; plate(k, 'plaster', [g(a, r), g(c, r), g(c, r + 0.3), g(a, r + 0.3)], 0, 0.22, '#b39f78'); plate(k, 'glass', [g(a, 0), g(a, r), g(c, r)], 0.02, 0.06, '#3a4850'); } k.box('acp', X - 0.05, y - r, 0.07, 0.1, r * 2, 0.06, '#e8e2d2'); k.box('acp', X - r, y - 0.05, 0.07, r * 2, 0.1, 0.06, '#e8e2d2'); }; ring(7.5, 2.3); ring(12.9, 2.3);
  for (const y of [5.4, 8.6, 12]) for (const x of [1, 4, 7]) win(k, x, y, 1.9, 1.5, { frame: '#e8e2d2' }); k.box('dark', X - 2.4, 0.9, 0.02, 4.8, 2.5, 0.04, '#2b2f31'); for (let i = 0; i < 5; i++) k.box('conc', X - 3, -0.2, 0.2 + i * 0.4, 6, 1.1 - i * 0.2, 0.4, '#b0927a'); word(S, k, 0.8, 2.5, 0.08, 4.6, 0.9, 'SILVER TRAVELS', { bg: '#f2efe6', fg: BLUE }); word(S, k, 0.8, 1.4, 0.08, 4.6, 0.8, 'LAW OFFICE', { bg: BLUE, fg: W });
  side(k, L, () => { for (const y of [4.7, 8.1, 11.5]) for (const x of [2, 6, 10]) win(k, x, y, 1.7, 1.5, { frame: '#e8e2d2' }); }); left(k, d, () => { for (const y of [1.2, 4.7, 8.1, 11.5]) for (const x of [2, 6, 10]) win(k, x, y, 1.7, 1.5, { frame: '#e8e2d2' }); });
}
export function bwparking(k, S, b, h0, P) {
  setSeed(11014); const [L, d] = front(k, b); body(k, L, d, 7.8, '#b98878', [[1.5, 5, 2.5], [9, 5, 2.5], [17, 5, 2.5], [24, 4, 2.5]]); slope(k, 'sheet', -0.7, L + 0.7, 7.7, 1.2, 9.6, -d / 2, 0.08, '#a4382f'); slope(k, 'sheet', -0.7, L + 0.7, 7.7, -d - 0.8, 9.6, -d / 2, 0.08, '#8f3029'); slope(k, 'sheet', -0.4, L + 0.4, 3.1, 2.6, 4, 0, 0.07, '#a4382f'); for (let x = 1; x < L - 2; x += 3.2) win(k, x, 4.9, 1.8, 1.4, { frame: '#6b4a36' }); for (let x = 0.2; x <= L; x += (L - 0.4) / 6) k.tube('metal', [[x, 0, 1.6], [x, 3.4, 1.6]], 0.05, '#6b6f70', 6);
  setSeed(11015); shrubs(P, 120, 150, 19.6, 21.6, 22, 0.3, 0.7, ['fine', 'broad']);
}
const hall = (k, S, b, seed, doors) => { setSeed(seed); const [L, d] = front(k, b), E = 7.4, R = 11.6; k.box('plaster', 0, -1, -d, L, E + 1, d, '#efe9d8'); k.box('plaster', -0.02, -0.2, 0, L + 0.04, 1.1, 0.06, '#c8b48c'); const end = () => plate(k, 'plaster', [[0, E], [d, E], [d / 2, R - 0.15]], -0.1, 0, '#efe9d8'); gabled(k, L, d, E, R, 0.9, '#a94f39', '#984431'); side(k, L, end); left(k, d, end); for (let x = 1; x < L - 2; x += 3) if (doors.some((q) => Math.abs(q - x) < 1.4)) k.box('wood', x, 3.4, 0.03, 1.6, 2.6, 0.08, '#5b3a2a'); else win(k, x, 4.6, 1.5, 1.8, { frame: '#7a4630', bars: 5 }); return [L, d, E, R]; };
export function bwhall(k, S, b, h0, P) {
  hall(k, S, b, 11016, [7, 19]);
  // the long wall: red posts between white panels, blue-grey stone below
  setSeed(11017); along(k, 151, 262, 10.04, 3.1, (w, i) => { k.box('rubble', -w / 2, 0, -0.02, w, 0.85, 0.06, i % 4 ? '#8391a1' : '#7b8794'); k.box('plaster', -w / 2 - 0.16, 0, -0.1, 0.32, 1.95, 0.3, RED); }); shrubs(P, 152, 261, 11, 13, 90, 0.4, 1.1, ['fine', 'broad', 'vine']);
  by(k, 176, 11.4, () => { for (const x of [-1.2, 1.1]) k.box('metal', x, 0, -0.1, 0.1, 3.6, 0.1, '#6c7174'); word(S, k, -1.4, 2.2, 0, 2.8, 1.5, 'SCHOOL AHEAD|GO SLOW', { bg: BLUE, fg: W }); });
}
export function bwhalltwo(k, S, b) { const [L, , E] = hall(k, S, b, 11018, [10]); const x = L - 7; k.box('plaster', x, -1, 0, 6, E + 1, 2.4, '#f2ecdc'); plate(k, 'plaster', [[x, E], [x + 6, E], [x + 3, E + 2.6]], 2.2, 2.4, '#f2ecdc'); k.frame; for (const q of [-1, 1]) { const a = [x + 3 + q * 3.5, E - 0.25], c = [x + 3, E + 2.85]; plate(k, 'tile', q < 0 ? [a, c, [c[0], c[1] + 0.16], [a[0], a[1] + 0.16]].reverse() : [a, c, [c[0], c[1] + 0.16], [a[0], a[1] + 0.16]], -4, 2.9, '#a94f39'); } win(k, x + 2, 4.6, 2, 2, { z: 2.42, frame: '#7a4630', bars: 6 }); }
export function bwcottage(k, S, b) { setSeed(11019); const [L, d] = front(k, b); void S; k.box('plaster', 0, -1, -d, L, 4.1, d, '#eadfbf'); hipped(k, L, d, 3, 5.4, 0.8, 2.2, ['#a94f39', '#984431']); win(k, 1, 1, 1.4, 1.3, { frame: '#7a4630' }); win(k, 5.6, 1, 1.4, 1.3, { frame: '#7a4630' }); k.box('wood', 3.4, 0, 0.03, 1.1, 2.1, 0.06, '#5b3a2a'); }
export function bwshowroom(k, S, b, h0, P) {
  setSeed(11020); void P; const [L, d] = front(k, b), H = 10.4; k.box('plaster', 0, -1, -d, L, H + 1, d - 2.2, '#c9ccce'); k.box('conc', -0.3, -0.3, -2.4, L + 0.6, 0.45, 2.9, '#9d9a93');
  // slanting glass between two black ends, bands above
  for (let x = 0.8; x < L - 1.2; x += 2.1) { const w = Math.min(2.1, L - 0.8 - x); for (let i = 0; i < 4; i++) { const y = 0.15 + i * 1.95, z = -2.1 + i * 0.5; k.box('glass', x, y, z, w, 1.96, 0.06, pick(['#22292e', '#27313a', '#1f262b'])); k.box('acp', x, y, z + 0.03, 0.06, 1.96, 0.07, '#15181a'); k.box('acp', x, y + 1.9, z, w, 0.06, 0.5, '#15181a'); } }
  for (const x of [0, L - 0.8]) k.box('acp', x, 0, -2.4, 0.8, H, 2.9, '#17191b'); k.box('acp', 0, 7.9, -2.4, L, 2.5, 2.8, '#1f4fa0'); k.box('acp', 0, 8.6, 0.42, L, 0.22, 0.05, '#f2f3f3'); k.box('acp', 0, 8.25, 0.42, L, 0.24, 0.05, '#c8322c'); word(S, k, L * 0.06, 9.1, 0.45, 15, 1, 'COASTLINE TWO-WHEELERS', { bg: '#1f4fa0', fg: W }); word(S, k, L * 0.62, 9.1, 0.45, 14, 1, 'SALES  SERVICE  SPARES', { bg: '#1f4fa0', fg: W });
  for (const [x, t, c] of [[3, 'RIDE HOME TODAY', RED], [14, 'EXCHANGE MELA', GRN], [27, 'FREE CHECK-UP', '#e08a2b']]) word(S, k, x, 1.3, -1, 3.4, 1.7, t, { bg: c, fg: W }); side(k, L, () => k.box('acp', 0, 7.9, 0, d, 2.5, 0.05, '#1f4fa0')); for (let i = 0; i < 3; i++) ac(k, 8 + i * 9, H - 0.1, -4);
}
void edge; void gallery; void hipped; void m;
