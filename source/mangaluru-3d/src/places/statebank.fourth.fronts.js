// Fronts at Rao and Rao Circle and on 4th Cross Road that a list of storeys cannot say. Joined to the list of statebank.rows.build.js.
// Drawn from the pictures themselves, Street View May 2025, looked at 24 December 2026:
//   S3 https://www.google.com/maps/@?api=1&map_action=pano&pano=Sei7PY_axYeAVksY6TW3MA&heading=240 (also 170 and 350)   S5 ...pano=h-8euB6x30LxzvFjZNhopA&heading=90
//   L5 ...pano=3jiHaXr1ufQVD2YmGI9yeA&heading=350   S6 ...pano=Ri5zn6hW4RGFBJyyX0AY4w&heading=60   S2 ...pano=KN85vQgx5ygbhYJyWz5gZg&heading=345
// Widths and heights are worked out from the angles in ONE picture each, good to about 1.5 m. Every word on a board is a common one, not the one that stands there.
import { rr, rnd, pick } from '../textures.js';
import { plate } from '../route/shape.js';
import { slope } from '../route/parts.js';
import { near, shade, cyl, board } from './mgroad.kit.js';
import { hoarding } from './clocktower.shapes.js';
import { dummy, ROW, pl, stain, flake, pane, awning, hang, glow, vat, rail, unit, mix, tiles, shed } from './statebank.rows.kit.js';
import { shop } from '../route/parts.js';

const say = (S, k, x, y, z, w, h, t, k2, bg, fg, lit = true, split = 0.62) => board(S, k, x, y, z, w, h, t, { word2: k2, bg, bg2: bg, fg, fg2: fg, split, lit });
const huge = (k, S, x, y, z, w, h, t, k2, bg, fg, drop) => hoarding(k, S, x, y, z, w, h, t, { word2: k2, split: 0.62, bg, bg2: bg, fg, fg2: fg, lit: true }, drop);
/** The end of the house at its left (x = 0) as seen from the front: x runs there from the back to the front. */
const left = (k, D, f) => near(k, 0, 0, -D, -Math.PI / 2, f), right = (k, L, f) => near(k, L, 0, 0, Math.PI / 2, f);

Object.assign(ROW, {
  /** Old hotel (S2, heading 345): in each bay a niche with slanting sides, at its back a strip of narrow shutters with pale frames, below them a small slope of red tiles and a parapet black with rain. flush: the bay without a niche. */
  niches(k, S, L, y, h, o) {
    const n = o.n, w = L / n, D = o.in, IN = o.inner; for (let i = 0; i < n; i++) {
      const a = i * w + 0.17, W = w - 0.34, flat = i === o.flush, f = flat ? 0.09 + D : 0;
      if (flat) { k.box('plaster', a, y, 0, W, h, D + 0.08, o.pale); stain(k, o.pale, a + 0.02, a + W - 0.02, y + h - 0.02, h * 0.8, D + 0.1, { dark: 0.62, step: 0.16 }); }
      else { const c = o.tint?.[i] || IN; pl(k, 'plaster', a, y + 0.7, 0.013, W, h - 0.75, c); for (const X of [a, a + W - 0.02]) k.box('plaster', X, y + 0.7, 0, 0.02, h - 0.75, D, shade(c, X > a ? 0.86 : 0.94));
        k.box('plaster', a, y - 0.02, D - 0.14, W, 0.82, 0.16, o.para); stain(k, o.para, a + 0.01, a + W - 0.01, y + 0.79, 0.8, D + 0.0345, { dark: 0.9, step: 0.13 }); k.box('plaster', a, y + h - 0.2, 0, W, 0.18, D + 0.02, shade(o.para, 0.9));
        slope(k, 'tile', a + 0.01, a + W - 0.01, y + 0.8, D - 0.1, y + 1.12, 0.03, 0.04, '#d8a48e'); }
      // two windows of three panes each, their frames once painted cream; one or two leaves stand open
      const m = 2, u = (W - 0.5) / m; for (let q = 0; q < m; q++) { const x = a + 0.25 + q * u + 0.03, X = u - 0.06, y0 = y + 1.16, H = flat ? 1.22 : 1.3; near(k, 0, 0, f, 0, () => { k.box('dark', x, y0, 0.0, X, H, 0.03, '#2a2622'); for (let j = 0; j <= 3; j++) k.box('paint', x + (X - 0.06) * j / 3, y0, 0.02, 0.07, H, 0.07, '#cdbfa8'); for (const v of [0, H - 0.07]) k.box('paint', x, y0 + v, 0.02, X, 0.07, 0.07, '#c4b49b');
        for (let j = 0; j < 3; j++) { if (rnd() < 0.14) { k.box('paint', x + X * j / 3 + 0.05, y0 + 0.06, 0.1, 0.04, H - 0.12, X / 3 - 0.1, '#b9ab95'); continue; } pl(k, 'panel', x + X * j / 3 + 0.07, y0 + 0.08, 0.052, X / 3 - 0.08, H - 0.16, pick(['#8f9692', '#a3a69c', '#7f8a88', '#b3b0a2'])); } if (rnd() < 0.08) glow(S, k, x + 0.06, y0 + 0.08, 0.066, X / 3 - 0.08, H - 0.16); }); }
    }
  },
});

/** Six ribs of concrete, which stand out over the roof; a white board across the first floor; one long red sheet over the shops, clothes on rails under it. */
function sboldhotel(k, S, L, H) {
  const C = '#a0927d'; for (let i = 0; i <= 5; i++) { const x = Math.min(L - 0.36, Math.max(0, i * L / 5 - 0.18)); k.box('plaster', x, 3.75, -0.86, 0.36, H - 2.45, 1.32, C); near(k, 0, 0, 0.46, 0, () => stain(k, C, x + 0.01, x + 0.35, H + 1.26, 6.5, 0.0135, { dark: 0.95, step: 0.1 })); slope(k, 'plaster', x + 0.002, x + 0.358, H + 1.3, 0.455, H + 1.75, -0.3, 0.05, shade(C, 0.8)); }
  k.box('plaster', 0, H - 0.05, -0.6, L, 0.95, 0.75, '#6b6256'); near(k, 0, 0, 0.15, 0, () => stain(k, '#6b6256', 0.03, L - 0.03, H + 0.88, 0.9, 0.0135, { dark: 0.92, step: 0.14 }));
  say(S, k, L * 0.0 + 0.1, 3.95, 0.62, L * 0.3, 1.15, ' ', ' ', '#d9d9d4', '#b9b9b4', false); say(S, k, L * 0.3 + 0.12, 3.95, 0.62, L * 0.3, 1.25, 'FAMILY SHOP', 'ಬಟ್ಟೆ ಅಂಗಡಿ', '#e9e9e4', '#b3282d');
  for (const [a, b, c] of [[0, 0.42, '#b5463c'], [0.42, 0.72, '#cfd2cc'], [0.72, 1, '#a9443a']]) awning(k, a * L + 0.02, 3.74, (b - a) * L - 0.05, 2.05, c, { drop: 0.3, post: 3.1 }); k.box('sheet', L * 0.76, 3.84, 0.3, 3.4, 0.03, 1.8, '#2f63a8', [0.16, 0, 0.03]); k.box('sheet', 0.1, 3.8, 0.4, 3, 0.03, 1.8, '#2f63a8', [0.16, 0, -0.02]);
  near(k, L * 0.72, H + 0.5, -0.5, 0, () => { k.box('metal', -0.35, 0, -0.03, 0.7, 0.05, 0.06, '#5b5751'); k.tube('metal', [[0, 0, 0], [0, 0.7, 0]], 0.03, '#5b5751', 6); cyl(k, 'metal', 0, 0.62, 0, 0.27, 0.34, '#2b2d2f', 12, 0.2); }); cyl(k, 'paint', L * 0.44, 4.95, 0.55, 0.42, 0.06, '#d9d9d4', 14);
  for (const [a, b, t, k2, bg, fg] of [[0.01, 0.34, 'READYMADES', 'ಸಿದ್ಧ ಉಡುಪು', '#e6e4dc', '#b3282d'], [0.36, 0.58, 'INNER WEAR', 'ಉಡುಪು', '#d98a2c', '#ffffff'], [0.6, 0.99, 'DRESSES', 'ಉಡುಪುಗಳು', '#e4e0d4', '#b3282d']]) say(S, k, a * L, 2.66, 1.98, (b - a) * L, 0.74, t, k2, bg, fg);
  for (const [a, b] of [[0.02, 0.33], [0.36, 0.58], [0.61, 0.98]]) for (const z of [0.75, 1.15]) hang(k, a * L, 2.66 - (z > 1 ? 0.08 : 0), (b - a) * L, z, 'cloth');
  for (let i = 0; i < 16; i++) { const x = L * (i + 0.4) / 16; if (i === 7 || i === 8) continue; dummy(k, x, 0.26, 0.55 + (i % 3) * 0.2, i % 5 === 2 ? 0.62 : 0.98); }
}
/** Long dark house (S3, heading 350): two floors of open bays behind yellow ochre bands full of small boards, a stained top floor under eaves of sheet, its west third clad in grey and brown with orange frames. */
function sbdark(k, S, L, H, o, P, b) {
  const D = Math.hypot(b.p[2][0] - b.p[1][0], b.p[2][1] - b.p[1][1]);
  [['BRIDAL JEWELLERY', 'ಆಭರಣ', '#6b3438', '#f0dcc0'], ['MATTRESSES', 'ಹಾಸಿಗೆ', '#a9cfc6', '#2f5a56'], ['SLEEP WELL', 'ಸುಖ ನಿದ್ರೆ', '#3f4796', '#ffffff']].forEach(([t, w, bg, fg], i) => { const [x, W] = [[0.1, L * 0.415], [L * 0.425, L * 0.42], [L * 0.85, L * 0.15]][i]; huge(k, S, x, H + [1.7, 1, 0.5][i], 0.35, W, 6.8, t, w, bg, fg, [1.7, 1, 0.5][i]); for (let q = 0; q < 2; q++) k.tube('metal', [[x + W * (0.25 + q * 0.5), H + 8.1, 0.3], [x + W * (0.25 + q * 0.5), H + 8.6, 1.9]], 0.025, '#5b5751', 5); });
  // clad part at the west end
  const W = L * 0.27; k.box('acp', 0, 3.75, 0, W, H - 2.2, 1.14, '#4f403c'); k.box('acp', 0.02, H - 2.2, 1.14, W - 0.04, 3.7, 0.05, '#74777a'); for (const x of [W * 0.3, W * 0.62]) k.box('dark', x, H - 2.2, 1.19, 0.03, 3.7, 0.004, '#4f5254'); for (const [x, y, w, h] of [[W * 0.34, H - 2, W * 0.5, 2.7], [W * 0.1, 7.2, W * 0.78, 2.2], [W * 0.1, 4.25, W * 0.78, 2.3]]) { k.box('acp', x, y, 1.15, w, h, 0.34, '#b5642c'); pl(k, 'panel', x + 0.22, y + 0.22, 1.505, w - 0.44, h - 0.44, '#23282b'); for (let q = 1; q < 4; q++) k.box('acp', x + 0.22 + (w - 0.44) * q / 4 - 0.02, y + 0.22, 1.5, 0.045, h - 0.44, 0.03, '#8d8f90'); }
  say(S, k, 0.5, 6.72, 1.62, W - 1, 0.42, 'RESTAURANT', 'ಹೋಟೆಲ್', '#3a2422', '#d9412c'); say(S, k, 0.3, 3.0, 1.3, W * 0.45, 0.7, 'SWEETS', 'ಸಿಹಿ ತಿಂಡಿ', '#ece8de', '#b3282d');
  // two floors of open bays behind their bands, the upper one washed pink
  near(k, W, 0, 0, 0, () => { for (const [y, c, u] of [[3.9, '#c69a4a', '#8a745a'], [7, '#cfa552', '#9c7c66']]) ROW.gallery(k, S, L - W, y, 3.1, { in: 1.2, n: 7, para: c, dark: 0.75, wall: u, beam: '#b39a72', dry: 2 }, { wall: '#8f8270', trim: '#a08a66' }); });
  // boards of every size on the bands
  const T = [['TRAVELS', 'ಪ್ರವಾಸ', '#e4e4e0', '#23407f'], ['TUITIONS', 'ತರಗತಿ', '#4f7fb5', '#ffffff'], ['MOBILES', 'ಮೊಬೈಲ್', '#d9c23a', '#1f3f7a'], ['DENTAL', 'ದಂತ', '#b98aa0', '#ffffff'], ['COMPUTERS', 'ಗಣಕ', '#e4e4e0', '#a5232a'], ['LODGE', 'ವಸತಿ', '#2f7a4c', '#ffffff'], ['PRINTERS', 'ಮುದ್ರಣ', '#2b2b2d', '#e6c23a'], ['OPTICALS', 'ಕನ್ನಡಕ', '#3f7f9c', '#ffffff']];
  let x = W + 0.4; for (let i = 0; x < L - 2; i++) { const [t, k2, bg, fg] = T[i % 8], w = Math.min(L - 0.3 - x, rr(1.8, 3.4)); say(S, k, x, i % 3 === 1 ? 6.85 : 7.0, 1.3 + (i % 2) * 0.05, w, rr(0.65, 0.95), t, k2, bg, fg, i % 3 > 0); if (i % 4 !== 2) { const [t2, k3, b2, f2] = T[(i + 3) % 8]; say(S, k, x + 0.2, 3.85, 1.34, w - 0.3, rr(0.6, 0.85), t2, k3, b2, f2, i % 2 > 0); } x += w + rr(0.1, 0.9); }
  say(S, k, L * 0.27, H - 2.4, 1.2, 9, 2.5, 'CLASSES', 'ತರಗತಿಗಳು', '#3f7fc0', '#ffffff'); say(S, k, L - 5.7, 6.75, 1.45, 5.6, 1.15, 'VEGETARIAN', 'ಸಸ್ಯಾಹಾರ', '#2f8f45', '#ffffff');
  // eaves of the top floor, along the front and the east side
  shed(k, L * 0.32, L + 0.7, -D, 1.1, H - 0.55, { up: 0.5, c: '#6f665b', tilt: 0.02, over: 0.35 });
  right(k, L, () => { for (const y of [3.9, 7, 10.1]) { k.box('conc', 0.1, y - 0.1, 0, D - 0.2, 0.18, 1, '#6f675b'); k.box('plaster', 0.1, y + 0.08, 0.9, D - 0.2, 0.85, 0.1, y > 9 ? '#8f8068' : '#a9853f'); near(k, 0, 0, 1, 0, () => stain(k, '#a9853f', 0.15, D - 0.15, y + 0.92, 0.85, 0.0135, { dark: 0.7, step: 0.2 })); } say(S, k, 0.4, 7.1, 1.06, D * 0.55, 0.95, 'HOTEL', 'ಹೋಟೆಲ್', '#6fa86a', '#ffffff', false); });
}
/** White corner house (S3, heading 350): boards the whole length of every band, dark glass shops behind the railings of both upper floors, name boards and a blue tarpaulin along the edge of the roof. */
function sbwhite(k, S, L, H) {
  const f = 1.24; for (const [y, h, P] of [[3.35, 0.72, [['LEATHER GOODS', 'ಚರ್ಮದ ವಸ್ತು', '#2b2523', '#e6d9c0', 0, 0.4], ['PERFUMES', 'ಸುಗಂಧ', '#e6e4dc', '#b3282d', 0.41, 0.68], ['FOOTWEAR', 'ಚಪ್ಪಲಿ', '#23211f', '#ffffff', 0.69, 1]]], [6.05, 0.92, [['SPORTS GOODS', 'ಕ್ರೀಡಾ ಸಾಮಗ್ರಿ', '#efefec', '#c0272d', 0, 0.54], ['TRAVEL BAGS', 'ಚೀಲಗಳು', '#efefec', '#c0272d', 0.55, 1]]], [8.95, 1.35, [['TROPHIES', 'ಬಹುಮಾನ', '#b3282d', '#ffffff', 0, 0.25], ['GIFTS AND MEMENTOS', 'ಉಡುಗೊರೆ', '#e2e1db', '#8f8d86', 0.26, 0.99]]], [H + 0.6, 1.2, [['ACCOUNTS', 'ಲೆಕ್ಕ', '#d9d2a8', '#23407f', 0, 0.12], ['TUITIONS', 'ತರಗತಿ', '#4f6fae', '#ffffff', 0.13, 0.43], ['TAILORS', 'ಟೈಲರ್', '#c9cbb0', '#7a7a2a', 0.44, 0.7], ['TAILORING', 'ಹೊಲಿಗೆ', '#d5dbe6', '#23407f', 0.76, 1.03]]]]) for (const [t, k2, bg, fg, a, b] of P) say(S, k, -1.1 + a * (L + 1.1), y, y > H ? 0.4 : y < 4 ? 0.35 : f, (b - a) * (L + 1.1) - 0.05, h, t, k2, bg, fg, y < H);
  for (const y of [3.7, 6.7]) { for (let i = 0; i < 3; i++) { const x = 0.4 + i * (L - 0.6) / 3, w = (L - 0.6) / 3 - 0.3; k.box('dark', x, y + 0.1, 0.05, w, 2.25, 0.05, '#1f2427'); pl(k, 'panel', x + 0.08, y + 0.2, 0.114, w - 0.16, 2.05, pick(['#33424a', '#2b373d', '#3b4a50'])); for (let q = 0; q < 5; q++) k.box('paint', x + 0.2 + q * (w - 0.5) / 5, y + 1.2 + (q * 7 % 3) * 0.12, 0.13, (w - 0.8) / 5, rr(0.5, 0.9), 0.05, pick(['#7a2f3c', '#2f4f7a', '#d9cfc0', '#3b3a38', '#c9762b'])); if (i !== 1) glow(S, k, x + 0.2, y + 2.05, 0.128, w - 0.4, 0.08, '#eef3f6'); } rail(k, -1, L, y + 1.1, f - 0.12, '#b9bcba', 0.55); }
  k.box('sheet', L * 0.45, H + 1.75, -2.2, 4, 0.04, 2.6, '#1f55b0', [0.16, 0, 0.05]); k.box('sheet', L * 0.45, H + 1.1, 0.02, 4, 0.75, 0.03, '#2a62bd', [0.2, 0, 0]); for (const x of [-0.8, L * 0.38, L * 0.62, L - 0.4]) k.tube('conc', [[x, H, -0.4], [x, H + 2.6, -0.4]], 0.1, '#8f8a80', 6);
  for (const x of [0.02, L / 3, L * 2 / 3, L - 0.3]) for (const y of [3.7, 6.7]) k.box('plaster', x, y, 0.7, 0.28, 2.95, 0.3, '#dcd9cf');
  left(k, 14.8, () => { for (let i = 0; i < 3; i++) say(S, k, 1 + i * 4.4, 6.05, f, 4, 0.9, ['STATIONERY', 'OPTICALS', 'TOYS'][i], ['ಪುಸ್ತಕ', 'ಕನ್ನಡಕ', 'ಆಟಿಕೆ'][i], ['#e4e4e0', '#d9d9d4', '#e6e2d6'][i], ['#23407f', '#a5232a', '#2f7a4c'][i], false); });
}
/** Narrow old corner house (S3, heading 240): the small end full of boards one above the other, eaves like a lid, a long green board over the shop. */
function sbphone(k, S, L, H) {
  for (const [x, y, w, h, t, k2, bg, fg] of [[0.8, H - 1.15, 1.6, 1.15, 'TUITIONS', 'ತರಗತಿ', '#dcdcd6', '#3f7f6a'], [0.85, H - 4.1, 2.45, 2.85, 'ORGANIC', 'ಸಾವಯವ', '#d3d6cc', '#3f6b45'], [1.15, H - 6.1, 1.3, 1.9, 'LODGE', 'ವಸತಿ', '#e0dcc8', '#23407f'], [1.05, H - 6.95, 1.75, 0.8, 'PHOTOS', 'ಚಿತ್ರ', '#e6e4dc', '#23407f'], [1.05, H - 7.55, 1.75, 0.55, 'COPIES', 'ಪ್ರತಿ', '#d9c23a', '#20242a']]) say(S, k, x, y, 0.16 + (y * 7 % 3) * 0.02, w, h, t, k2, bg, fg, false);
  for (const [x, w] of [[0.02, 0.24], [0.5, 0.2]]) k.box('plaster', x, 3.5, 0, w, H - 3.6, 0.12, '#b8ac92'); // two ribs left of the boards
  say(S, k, -1.6, 2.1, 0.7, 6.3, 1.35, 'VEGETABLES & FRUITS', 'ತರಕಾರಿ ಹಣ್ಣು', '#9fc06a', '#b3382c'); for (const x of [-1.5, 4.6]) k.box('metal', x, -0.3, 0.55, 0.06, 2.6, 0.06, '#5b5751');
  slope(k, 'conc', -0.5, L + 0.7, H + 0.02, 0.6, H + 0.75, -6, 0.16, '#5f594f'); slope(k, 'conc', -0.5, L + 0.7, H + 0.75, -6, H + 0.75, -12.4, 0.16, '#5f594f'); k.box('paint', -0.5, H - 0.12, 0.56, L + 1.2, 0.2, 0.06, '#4a443b');
  right(k, L, () => { for (const y of [3.3, 5.9, 8.5]) { k.box('conc', 1.2, y - 0.1, 0, 5.2, 0.16, 1.05, '#8f897d'); if (y < 9) { k.box('plaster', 1.2, y + 0.06, 0.95, 5.2, 0.9, 0.1, '#b3a88f'); near(k, 0, 0, 1.05, 0, () => stain(k, '#b3a88f', 1.25, 6.35, y + 0.95, 0.88, 0.0135, { dark: 0.7, step: 0.18 })); } } });
}
/** Old house, salmon below and black with rain above (S3, heading 170: second floor without windows), never finished: rods stand out of the columns (S3, headings 170 and 240). */
function sbwest1(k, S, L, H, o, P, b) {
  for (let i = 0; i <= 6; i++) for (const z of [-0.2, -5, -9.6]) { const x = Math.min(L - 0.25, 0.2 + i * L / 6); k.box('conc', x - 0.15, H, z - 0.15, 0.3, rr(0.25, 0.7), 0.3, '#6f675b'); for (const [a, c] of [[0.09, 0.09], [-0.09, 0.09], [0.09, -0.09], [-0.09, -0.09]]) k.tube('metal', [[x + a, H, z + c], [x + a + rr(-0.06, 0.06), H + rr(0.9, 1.5), z + c + rr(-0.06, 0.06)]], 0.012, '#7a4a34', 3); }
  // the north wall looks to the circle (S3 heading 170, right part): upper storey without windows, black; two salmon patches, a ledge below them; peeling salmon plaster with one window; a red board of 6 m over dark open rooms; yellow water tank at the west end
  const D = Math.hypot(b.p[2][0] - b.p[1][0], b.p[2][1] - b.p[1][1]); right(k, L, () => {
    near(k, 0, 0, 0.012, 0, () => { stain(k, '#6b6054', 0.05, D - 0.05, H - 0.02, 3.3, 0.0335, { dark: 0.95, step: 0.22 }); stain(k, '#c0917a', 0.05, D - 0.05, H - 3.9, 2.4, 0.0135, { dark: 0.85, step: 0.24 }); });
    k.box('plaster', 0.02, H - 3.3, 0, D - 0.04, 3.28, 0.03, '#6b6054'); k.box('plaster', D * 0.04, H - 3.1, 0.032, D * 0.15, 0.9, 0.02, '#c4a08c'); k.box('plaster', D * 0.74, H - 2.9, 0.032, D * 0.19, 1.9, 0.02, '#c0917a'); k.box('plaster', D * 0.1, H - 3.75, 0, D * 0.88, 0.3, 0.42, '#4f473c'); k.box('plaster', D * 0.62, H - 1.05, 0, D * 0.36, 0.16, 0.36, '#574e43');
    for (let i = 0; i < 34; i++) { const up = i % 3 === 0; flake(k, rr(0.4, D - 0.4), up ? rr(H - 3, H - 0.5) : rr(4.4, H - 4), rr(0.2, 0.7), pick(up ? ['#5b5146', '#776b5d', '#544c43'] : ['#a37a66', '#8f8478', '#b08975', '#6b6054', '#cfa28c']), 0.056 + (i % 4) * 0.0125); } k.box('dark', D * 0.74, H - 5.6, 0.03, 0.75, 1.25, 0.03, '#2b2a28'); for (const x of [0, 0.36, 0.72]) k.box('wood', D * 0.74 + x, H - 5.6, 0.05, 0.05, 1.25, 0.05, '#6f7f7c');
    k.box('dark', 0.25, 0.1, 0.01, D - 0.6, 2.75, 0.03, '#1b1917'); for (let i = 0; i <= 3; i++) k.box('plaster', 0.1 + i * (D - 0.4) / 3, 0, 0, 0.3, 3, 0.2, '#8f6a58'); shop(k, D * 0.1, 0.12, 2.6, 2.3, 'bakery', 0.4); k.box('wood', D * 0.45, 0.1, 0.2, 1.9, 1.05, 0.5, '#8f8368'); for (let x = 0.4; x < D * 0.4; x += 0.42) k.box('paint', x, 2.05, 0.35, 0.28, rr(0.35, 0.6), 0.05, pick(['#d9b13a', '#c9372c', '#e2ded2', '#3b72b0']));
    slope(k, 'sheet', -0.4, D + 0.2, 3.05, 1.7, 3.5, 0, 0.04, '#8c3f38'); k.box('paint', -0.4, 2.86, 1.68, D + 0.6, 0.2, 0.03, '#8f2f2f'); say(S, k, D * 0.12, 3.35, 0.5, D * 0.62, 1.25, 'BAR', 'ಬಾರ್', '#a5232a', '#ffffff'); k.box('paint', D - 0.2, 3.7, 0.2, 1.6, 1.15, 1.1, '#d9942c'); });
}
/** Two low storeys in front of it, over them one hoarding of 18 m along the road. */
function sbwest6(k, S, L, H) { huge(k, S, 0.2, H + 0.1, 0.55, L - 0.5, 6.1, 'NEW CLINIC OPEN NOW', 'ಹೊಸ ಆಸ್ಪತ್ರೆ', '#dfe3e2', '#1f4f8c', 0.4); k.box('acp', L * 0.62, H + 0.3, 0.6, L * 0.33, 3.8, 0.012, '#5f6f78'); k.box('acp', L * 0.42, H + 5.1, 0.6, L * 0.56, 1.05, 0.012, '#2a4fa0'); k.box('acp', 1.4, H + 1.1, 0.6, 2.4, 2.4, 0.012, '#23407f'); k.box('acp', 3.9, H + 1.1, 0.6, 2.4, 2.4, 0.012, '#5fae45'); hang(k, 0.6, 5.6, L - 1.4, 1.2, 'cloth'); }
/** Dark grey house with strips of glass (S3, heading 170; L5, heading 350): panes tilted out, a brown slab at its north end, a hoarding turned to the junction, on the south wall a red board and an orange hoarding above it. */
function sbwest2(k, S, L, H) {
  k.box('acp', L - 1.5, 0, 0, 1.5, H + 0.2, 0.55, '#4a2a2a'); k.box('acp', 0, H - 0.05, 0, L, 0.85, 0.5, '#5b5e61');
  for (const y of [3.6, 6.55, 9.5]) for (let i = 0; i < 6; i++) if ((i + y * 2) % 3 < 1.4) k.box('panel', 0.5 + i * (L - 2.6) / 6, y + 0.95, 0.12, (L - 2.6) / 6 - 0.12, 1.05, 0.04, '#39444a', [-0.42, 0, 0]);
  say(S, k, 0.6, 6.45, 0.62, 7.5, 0.95, 'GOLD LOANS', 'ಚಿನ್ನದ ಸಾಲ', '#b3282d', '#ffffff'); near(k, L - 7.4, 0, -1.2, 0.62, () => huge(k, S, 0, H + 1, 0, 8.6, 5.6, 'COOL WATER', 'ತಣ್ಣೀರು', '#24307a', '#cfe2f2', 1));
  slope(k, 'sheet', -0.4, L * 0.6, H + 0.9, 0.9, H + 2.2, -9, 0.04, '#4a4742');
  left(k, 13, () => { say(S, k, 0.6, H - 2.9, 0.18, 12, 2.6, 'PLYWOOD', 'ಪ್ಲೈವುಡ್', '#b8232f', '#ffffff'); huge(k, S, 0.8, H + 0.7, -0.4, 11.6, 6.4, 'WAFER BISCUITS', 'ಬಿಸ್ಕತ್ತು', '#d9552a', '#ffe9a8', 0.8); say(S, k, 6.6, 1.2, 0.18, 2.4, 5.6, 'TILES', 'ಹೆಂಚು', '#2b3a2a', '#cfe08a', false); });
}
/** White house of two storeys, its long wall to the south plain (L5, heading 350). */
function sbwest3(k, S, L, H) { for (let i = 0; i < 2; i++) awning(k, 0.3 + i * L / 2, 3.5, L / 2 - 0.5, 1.6, i ? '#7f8f96' : '#8a5a48', { drop: 0.4 }); void S; void H; }
/** Low house with an orange tiled roof fallen in at one place, brick showing in its gable, small wooden roofs over the entrances (L5, heading 350). */
function sbwest4(k, S, L, H) {
  left(k, 11.6, () => { for (let i = 0; i < 26; i++) { const x = rr(3.2, 8.6), y = H + rr(0.05, 1.5 - Math.abs(x - 5.8) * 0.45); if (y > H) k.box('paint', x, y, 0.0, 0.42, 0.15, 0.03, pick(['#a5583c', '#8f4a34', '#b5684a'])); } });
  for (const x of [L * 0.3, L * 0.68]) near(k, x, H - 0.75, 0.9, 0, () => tiles(k, -1.2, 1.2, -1, 0.9, 0, { up: 0.95, kind: 'front', c: '#c9a08c', over: 0.25, wall: '#5a4636', patch: 0 })); for (const x of [0.3, L * 0.5, L - 0.3]) k.box('wood', x - 0.06, 0, 1.6, 0.12, 2.5, 0.12, '#5a4636');
  k.box('sheet', L * 0.35, H + 0.95, -2.1, 1.6, 0.03, 1.3, '#4a3a30', [0.55, 0, 0]);
}
/** White house with a stepped parapet, three red-brown stripes and two round ornaments in it, a sea-green board over the whole ground floor (L5, heading 350). */
function sbwest5(k, S, L, H) {
  const W = '#ecebe6', R = '#9c4a3c', T = [[0, H + 0.75], [L * 0.2, H + 0.75], [L * 0.2, H + 1.35], [L * 0.38, H + 1.35], [L * 0.38, H + 2], [L * 0.62, H + 2], [L * 0.62, H + 1.35], [L * 0.8, H + 1.35], [L * 0.8, H + 0.75], [L, H + 0.75]]; plate(k, 'plaster', [[0, H - 0.1], [L, H - 0.1], ...T.slice().reverse()], -0.02, 0.14, W);
  for (let i = 0; i < T.length - 1; i++) { const [a, b] = [T[i], T[i + 1]]; if (a[1] === b[1]) k.box('plaster', a[0] - 0.05, a[1], -0.08, b[0] - a[0] + 0.1, 0.09, 0.27, R); } stain(k, W, 0.05, L - 0.05, H + 0.72, 0.8, 0.154, { dark: 0.3 });
  for (const x of [-0.3, 0, 0.3]) k.box('plaster', L / 2 + x - 0.06, H - 0.5, 0.14, 0.12, 2.35, 0.05, R); for (const s of [-1, 1]) for (const r of [0.42, 0.24]) k.tube('plaster', Array.from({ length: 13 }, (_, i) => [L / 2 + s * L * 0.2 + Math.cos(i / 12 * 6.283) * r, H + 0.62 + Math.sin(i / 12 * 6.283) * r, 0.16]), 0.03, R, 5);
  k.box('plaster', 0, H - 0.32, 0, L, 0.12, 0.5, R); say(S, k, L * 0.3, 2.35, 0.72, L * 0.52, 1.75, 'MEDICALS', 'ಔಷಧಿ ಅಂಗಡಿ', '#4f9a94', '#e9f2ee'); say(S, k, 0.2, 2.75, 0.66, L * 0.29, 1.25, 'MEALS', 'ಊಟದ ಮನೆ', '#7a7a24', '#e6d84a'); say(S, k, L * 0.83, 2.85, 0.66, L * 0.16, 1, 'JUICE', 'ಹಣ್ಣಿನ ರಸ', '#4f8f3a', '#ffffff'); unit(k, L * 0.74, H - 1.5, 0.05, W);
}
/** House of four storeys, green and yellow in bands, two black tanks on top (S3, heading 170, far off). */
function sbwest7(k, S, L, H) { for (const y of [3.7, 6.8, 9.9, 13]) k.box('plaster', -0.1, y - 0.15, 0, L + 0.2, 0.75, 0.75, y > 12 ? '#8fa04a' : '#c9c25a'); for (const x of [0.1, L / 3, L * 2 / 3, L - 0.4]) k.box('plaster', x, 3.6, 0, 0.32, H - 3.6, 0.5, '#7f9a4a'); vat(k, L * 0.4, H + 0.6, -4, 0.75, 1.5); vat(k, L * 0.4 + 1.8, H + 0.6, -4, 0.75, 1.5); void S; }
/** Orange-brown house of three storeys with open galleries, under the wide sheet roof that the map shows (S3, heading 170; L4, heading 350: red posts at its corner). */
function sbsheethall(k, S, L, H, o, P, b) { const D = Math.hypot(b.p[2][0] - b.p[1][0], b.p[2][1] - b.p[1][1]); shed(k, 0, L, -D, 0.4, H + 0.9, { up: 1.9, c: o.roofc, tilt: 0.05, over: 0.7 }); for (const x of [0, L - 0.4]) k.box('plaster', x, 0, 0.0, 0.4, H + 0.9, 0.42, '#a5483a'); void S; }
/** North end of the tiled row, at the junction (S3, heading 170): the gable of dark boards, green and red shop boards under it, a deep lean-to of rusty sheet on wooden posts, open shops behind. */
function sbtile1(k, S, L, H) {
  const D = 7, B = '#5a4636'; left(k, D, () => {
    plate(k, 'plaster', [[-0.3, H - 0.1], [D + 0.3, H - 0.1], [D / 2, H + 1.42]], 0.01, 0.05, B); for (let x = 0.1; x < D; x += 0.2) { const t = 1.5 * (1 - Math.abs(x - D / 2) / (D / 2)); if (t > 0.15) k.box('dark', x, H - 0.05, 0.05, 0.02, t, 0.014, '#3a2c20'); }
    k.box('dark', 0.3, 0.1, 0.01, D - 0.6, 2.35, 0.04, '#1f1b17'); for (let i = 0; i < 2; i++) shop(k, 0.45 + i * 3.1, 0.2, 2.9, 2.2, i ? 'stores' : 'bakery', 0.35);
    [['SODA', '#b3282d'], ['HEALTH', '#3f8f45'], ['BOLD', '#d9d9d2'], ['LIFE COVER', '#3f8f45']].forEach(([t, bg], i) => say(S, k, D - 0.1 - [1.75, 3.4, 4.65, 7][i], H - 0.35, 1.15, [1.7, 1.6, 1.2, 2.3][i], 1.05, t, ['ಸೋಡ', 'ಆರೋಗ್ಯ', 'ಚಹಾ', 'ವಿಮೆ'][i], bg, i === 2 ? '#2b2b2d' : '#ffffff', i === 0)); // from the left: green, white, green, red
    awning(k, -0.6, H - 0.4, D + 1.2, 2.6, '#8a6a58', { drop: 0.45, post: 2.35 }); awning(k, -4.4, H - 0.75, 3.7, 2.2, '#8f7a68', { drop: 0.4, post: 2.1 }); hang(k, 0.4, 2.3, D - 1, 1.4, 'bags'); });
  poles(k, L, 5, H - 0.6);
}
const poles = (k, L, n, y) => { for (let i = 0; i < n; i++) if (rr(0, 1) < 0.8) awning(k, i * L / n + rr(0, 0.15), y + rr(-0.1, 0.12), L / n - rr(0.1, 0.4), rr(1.7, 2.3), pick(['#7d766a', '#8a5a48', '#8f979b', '#7f8f96', '#6d6257']), { drop: rr(0.35, 0.6), post: rr(1.95, 2.1) }); };
/** The row as S5, heading 90, shows it: one long orange roof without gables, a red and yellow board of 4 m, a violet one, small sheets on poles. */
function sbtile2(k, S, L, H) { poles(k, L, 6, H - 0.6); say(S, k, 5.7, H - 0.62, 0.62, 4, 0.95, 'PROVISION STORE', 'ದಿನಸಿ ಅಂಗಡಿ', '#b3282d', '#f0d23a', true, 0.5); say(S, k, 10, H - 0.5, 0.55, 4.6, 0.62, 'RICE AND PULSES', 'ಅಕ್ಕಿ ಬೇಳೆ', '#5a4a86', '#f0dc8a', true, 0.5); say(S, k, 0.4, H - 0.4, 0.5, 1.7, 0.85, 'MOBILES', 'ಮೊಬೈಲ್', '#1f1f21', '#d9d9d4'); k.box('sheet', 5.7, 2.3, 0.68, 4, 0.55, 0.02, '#23283a', [0.12, 0, 0]); }
function sbtile3(k, S, L, H) { poles(k, L, 6, H - 0.6); slope(k, 'sheet', L * 0.1, L * 0.32, H - 0.2, 1.3, H + 0.75, -1.2, 0.04, '#9c4a3c'); void S; }
/** South end of the row (L5, heading 350): brown boards standing upright, one slope of grey sheet that rises to the east, blue tarpaulins before it. */
function sbtile4(k, S, L, H, o) {
  const D = 7, up = 1.9, n = 6; for (let i = 0; i < n; i++) { const x = -0.35 + i * (L + 0.7) / n; slope(k, 'sheet', x, x + (L + 0.7) / n + 0.02, H - 0.05, 0.8, H + up, -D - 0.5, 0.035, shade(o.roofc, rr(0.85, 1.05))); }
  for (const south of [true, false]) (south ? (g) => right(k, L, g) : (g) => left(k, D, g))(() => { const rise = (u) => (south ? u / D : 1 - u / D) * up; for (let u = 0; u < D - 0.05; u += 0.2) k.box('paint', u, 0, 0.0, 0.185, H + rise(u + 0.1) - 0.04, 0.045, pick(['#7a5a40', '#6b4e38', '#84644a', '#745640'])); });
  poles(k, L, 4, H - 0.6); for (let i = 0; i < 3; i++) k.box('sheet', 0.4 + i * 4.2, H - 0.62 - i * 0.05, 0.9, 4, 0.03, 3, '#1f55c0', [0.2, 0, rr(-0.05, 0.05)]); say(S, k, L * 0.6, H - 0.25, 0.9, 3.2, 0.85, 'TEA STALL', 'ಚಹಾ', '#a5232a', '#f0d23a');
}
void mix; void pane;
export const FRONTS = { sboldhotel, sbdark, sbwhite, sbphone, sbwest1, sbwest2, sbwest3, sbwest4, sbwest5, sbwest6, sbwest7, sbsheethall, sbtile1, sbtile2, sbtile3, sbtile4 };
