// Boards of the District Court complex: only what the public boards say. No names of persons, no notices of cases; writing that no picture shows clearly is drawn as strokes.
import { ART } from '../route/art.js';
import { rr } from '../textures.js';
import { text } from '../buildings.js';
const KN = '"Noto Sans Kannada", "Kannada Sangam MN"', T = (x, s, X, Y, h, c, f = 'Poppins', w = 700) => text(x, s, X, Y, h, c, f, w);
const box = (x, c, X, Y, w, h) => { x.fillStyle = c; x.fillRect(X, Y, w, h); };
const small = (x, X, Y, w, h, n, c) => { for (let i = 0; i < n; i++) { let u = 0; const L = w * rr(0.6, 1), t = h / n * 0.42; while (u < L) { const d = t * rr(1.2, 4.5); box(x, c, X + u, Y + h * i / n, Math.min(d, L - u), t); u += d + t * 0.7; } } };
Object.assign(ART, {
  /** Blue board on the porch. */
  courtsName(x, W, H) { box(x, '#2a5fc4', 0, 0, W, H); T(x, 'ನ್ಯಾಯಾಲಯಗಳ ಸಂಕೀರ್ಣ', W * 0.5, H * 0.32, H * 0.23, '#eef1f6', KN); T(x, 'COURT COMPLEX', W * 0.5, H * 0.66, H * 0.25, '#eef1f6'); small(x, W * 0.2, H * 0.86, W * 0.6, H * 0.1, 1, '#c6d0e4'); },
  /** Blue board on the west side, long. */
  courtsWest(x, W, H) { box(x, '#2a5fa6', 0, 0, W, H); T(x, 'ನ್ಯಾಯಾಲಯಗಳ ಸಂಕೀರ್ಣ, ಮಂಗಳೂರು', W * 0.5, H * 0.32, H * 0.28, '#eef1f6', KN); T(x, 'COURT COMPLEX, MANGALURU', W * 0.5, H * 0.72, H * 0.24, '#eef1f6'); },
  courtsPost(x, W, H) { box(x, '#b3231f', 0, 0, W, H); T(x, 'ಅಂಚೆ ಕಚೇರಿ', W * 0.5, H * 0.28, H * 0.26, '#f6e7b8', KN); T(x, 'POST OFFICE', W * 0.5, H * 0.6, H * 0.26, '#f6e7b8'); T(x, 'District Court', W * 0.5, H * 0.86, H * 0.14, '#f6e7b8', 'Poppins', 500); },
  /** Board of an eating place by the south drive: two dishes on a leaf, its name left as strokes. */
  courtsFood(x, W, H) { box(x, '#e6e0cc', 0, 0, W, H); box(x, '#c9402c', 0, 0, W, H * 0.12); small(x, W * 0.3, H * 0.2, W * 0.62, H * 0.3, 2, '#b8402f'); for (const [u, c] of [[0.2, '#b9762e'], [0.7, '#c99a3c']]) { x.fillStyle = '#4c7d35'; x.beginPath(); x.ellipse(W * u, H * 0.74, W * 0.17, H * 0.19, 0, 0, 7); x.fill(); x.fillStyle = c; x.beginPath(); x.ellipse(W * u, H * 0.72, W * 0.1, H * 0.11, 0, 0, 7); x.fill(); } },
  courtsPark(x, W, H) { box(x, '#e2e1da', 0, 0, W, H); box(x, '#2b4f8f', 0, 0, W, H * 0.3); T(x, 'PARKING', W * 0.5, H * 0.16, H * 0.2, '#fff'); small(x, W * 0.12, H * 0.42, W * 0.76, H * 0.46, 3, '#3a3d45'); },
  courtsNotice(x, W, H) { box(x, '#d9d6cb', 0, 0, W, H); for (let i = 0; i < 9; i++) { const X = W * (0.05 + (i % 3) * 0.31), Y = H * (0.06 + Math.floor(i / 3) * 0.31); box(x, i % 4 === 2 ? '#e9dfb8' : '#f2f0ea', X, Y, W * 0.27, H * 0.27); small(x, X + W * 0.02, Y + H * 0.04, W * 0.22, H * 0.2, 5, '#77777a'); } },
  courtsWork(x, W, H) { box(x, '#d9b02c', 0, 0, W, H); T(x, 'WORK IN PROGRESS', W * 0.5, H * 0.34, H * 0.24, '#23211c'); T(x, 'ಕಾಮಗಾರಿ ನಡೆಯುತ್ತಿದೆ', W * 0.5, H * 0.7, H * 0.24, '#23211c', KN); },
});
