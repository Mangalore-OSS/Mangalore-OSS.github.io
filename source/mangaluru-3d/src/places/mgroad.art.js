// Pictures only MG Road uses: painted walls. The real walls carry student paintings; these are free inventions in the same colours.
import { ART } from '../route/art.js';
import { rr, rnd, pick } from '../textures.js';

ART.mural = (x, W, H, o) => {
  const base = o.tone || ['#3f7f86', '#d58a45', '#c65f7e', '#5f7fb8'][Math.floor(rnd() * 4)]; x.fillStyle = base; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 5; i++) { x.fillStyle = `hsla(${rr(0, 360)},${rr(35, 60)}%,${rr(45, 68)}%,.8)`; x.beginPath(); x.moveTo(0, H); const y = H * rr(0.35, 0.85); for (let q = 0; q <= 8; q++) x.lineTo(W * q / 8, y + Math.sin(q * 1.3 + i * 2) * H * 0.12); x.lineTo(W, H); x.fill(); }
  for (let i = 0; i < W / H * 2; i++) { const X = rnd() * W, Y = H * rr(0.25, 0.75), r = H * rr(0.08, 0.2), c = pick(['#f3d35c', '#f2efe4', '#e2593f', '#e88bb0', '#79c1a8']); if (rnd() < 0.6) { x.fillStyle = c; for (let p = 0; p < 7; p++) { const a = p / 7 * 6.283; x.beginPath(); x.ellipse(X + Math.cos(a) * r * 0.7, Y + Math.sin(a) * r * 0.7, r * 0.5, r * 0.28, a, 0, 7); x.fill(); } x.fillStyle = '#7a3a22'; x.beginPath(); x.arc(X, Y, r * 0.34, 0, 7); x.fill(); } else { x.strokeStyle = c; x.lineWidth = r * 0.16; for (let p = 1; p < 4; p++) { x.beginPath(); x.arc(X, Y, r * p / 3, 0, 7); x.stroke(); } } }
  x.fillStyle = 'rgba(60,50,42,.28)'; for (let i = 0; i < W / 9; i++) x.fillRect(rnd() * W, H * rr(0.7, 0.95), rr(2, 9), H * 0.3);
};
