// Pictures only Hampankatta uses: the panels of the painted wall in front of Wenlock Hospital. The real paintings are by local painters;
// these keep their order, colours and rough subject (Street View, May 2025, positions D16 and D18) and are drawn freely.
import { ART } from '../route/art.js';
import { rr, rnd } from '../textures.js';

const heart = (x, X, Y, r, c) => { x.fillStyle = c; x.beginPath(); x.moveTo(X, Y + r); x.bezierCurveTo(X - r * 1.9, Y - r * 0.2, X - r * 0.9, Y - r * 1.4, X, Y - r * 0.4); x.bezierCurveTo(X + r * 0.9, Y - r * 1.4, X + r * 1.9, Y - r * 0.2, X, Y + r); x.fill(); };
const say = (x, t, X, Y, h, c, w = 1e9) => { x.fillStyle = c; x.font = `800 ${h}px Poppins, "Noto Sans Kannada", "Kannada Sangam MN", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, X, Y, w); };
/** One figure in an arch: round crown, robe, arms out. */
function figure(x, X, Y, h, kind) {
  const B = (c, X0, Y0, a, b) => { x.fillStyle = c; x.beginPath(); x.ellipse(X0, Y0, a, b, 0, 0, 7); x.fill(); };
  if (kind === 'dance') { x.strokeStyle = x.fillStyle = '#15141a'; x.lineWidth = h * 0.1; x.lineCap = 'round'; const L = (...p) => { x.beginPath(); p.forEach(([a, b], i) => (i ? x.lineTo : x.moveTo).call(x, X + a * h, Y - b * h)); x.stroke(); }; L([-0.05, 0.62], [0.08, 0.36]); L([0.08, 0.36], [-0.16, 0.2], [-0.12, 0]); L([0.08, 0.36], [0.32, 0.26], [0.3, 0.06]); L([-0.04, 0.6], [-0.3, 0.7], [-0.36, 0.52]); L([-0.02, 0.6], [0.24, 0.72]); B('#15141a', X - h * 0.08, Y - h * 0.78, h * 0.09, h * 0.1); return; }
  if (kind === 'tiger') { B('#e6e2d6', X, Y - h * 0.35, h * 0.24, h * 0.36); x.strokeStyle = '#1d1a1a'; x.lineWidth = h * 0.03; for (let i = 0; i < 9; i++) { const y = Y - h * (0.06 + i * 0.07); x.beginPath(); x.moveTo(X - h * 0.2, y); x.quadraticCurveTo(X, y - h * 0.05, X + h * 0.2, y); x.stroke(); } B('#e8dcc4', X, Y - h * 0.78, h * 0.13, h * 0.13); B('#c9372c', X, Y - h * 0.94, h * 0.12, h * 0.05); return; }
  B('#a5261f', X, Y - h * 0.24, h * 0.26, h * 0.26); B('#d9b23c', X, Y - h * 0.44, h * 0.17, h * 0.18); B('#c98a62', X, Y - h * 0.66, h * 0.08, h * 0.09); B('#d9a02c', X, Y - h * 0.8, h * 0.2, h * 0.16); B('#a5261f', X, Y - h * 0.82, h * 0.13, h * 0.1); B('#f0d77a', X, Y - h * 0.84, h * 0.05, h * 0.05); for (const s of [-1, 1]) B('#2d7a4c', X + s * h * 0.24, Y - h * 0.46, h * 0.07, h * 0.06);
}
/** o.p: ground colour, o.q: colour in the arches, o.f: kinds of figure, o.t: words. */
ART.folk = (x, W, H, o) => {
  x.fillStyle = o.p || '#24306b'; x.fillRect(0, 0, W, H); const F = o.f || ['king'], n = F.length, w = W / n;
  F.forEach((f, i) => { const X = w * (i + 0.5), r = Math.min(w * 0.42, H * 0.4); if (o.q) { x.fillStyle = Array.isArray(o.q) ? o.q[i] : o.q; x.strokeStyle = '#d9b45a'; x.lineWidth = H * 0.012; x.beginPath(); x.moveTo(X - r, H * 0.94); x.lineTo(X - r, H * 0.5); x.arc(X, H * 0.5, r, Math.PI, 0); x.lineTo(X + r, H * 0.94); x.fill(); x.stroke(); } figure(x, X, H * 0.93, H * 0.8, f); });
  if (o.t) { x.fillStyle = 'rgba(12,16,40,.7)'; x.fillRect(W * 0.04, H * 0.04, W * 0.92, H * 0.13); say(x, o.t, W / 2, H * 0.105, H * 0.085, '#f1e6c4', W * 0.86); } wear(x, W, H);
};
const wear = (x, W, H) => { for (let i = 0; i < W / 14; i++) { x.fillStyle = `rgba(70,58,48,${rr(0.05, 0.2)})`; x.fillRect(rnd() * W, H * rr(0.72, 0.96), rr(2, 12), H * 0.3); } };
ART.gateway = (x, W, H) => { // red tiled house and a cream clock tower before a blue sky
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#4d8fc4'); g.addColorStop(1, '#d9e4da'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.fillStyle = '#c4814c'; x.fillRect(0, H * 0.52, W * 0.72, H * 0.34); x.fillStyle = '#9c4a33'; for (let i = 0; i < 3; i++) { const X = W * (0.02 + i * 0.24); x.beginPath(); x.moveTo(X, H * 0.52); x.lineTo(X + W * 0.115, H * 0.3); x.lineTo(X + W * 0.23, H * 0.52); x.fill(); } x.fillStyle = '#4a2f26'; for (let i = 0; i < 7; i++) x.fillRect(W * (0.03 + i * 0.1), H * 0.6, W * 0.05, H * 0.26);
  x.fillStyle = '#e4dcc3'; x.fillRect(W * 0.8, H * 0.24, W * 0.11, H * 0.62); x.beginPath(); x.moveTo(W * 0.785, H * 0.24); x.lineTo(W * 0.855, H * 0.07); x.lineTo(W * 0.925, H * 0.24); x.fill(); x.fillStyle = '#3f3a36'; x.beginPath(); x.arc(W * 0.855, H * 0.34, W * 0.03, 0, 7); x.fill(); x.fillStyle = '#5f8a4a'; x.fillRect(0, H * 0.86, W, H * 0.14); wear(x, W, H);
};
ART.kudla = (x, W, H) => { const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#6d1f22'); g.addColorStop(1, '#a52b2a'); x.fillStyle = g; x.fillRect(0, 0, W, H); say(x, 'Being a Tuluva proud to be an Indian', W * 0.52, H * 0.12, H * 0.075, '#f4efe6', W * 0.86); say(x, 'I', W * 0.12, H * 0.42, H * 0.24, '#fff'); heart(x, W * 0.32, H * 0.42, H * 0.16, '#e0322d'); say(x, 'KUDLA', W * 0.7, H * 0.4, H * 0.22, '#fff', W * 0.5); say(x, 'ಎನ್ನ', W * 0.14, H * 0.64, H * 0.13, '#f4efe6'); say(x, 'ಕುಡ್ಲ', W * 0.7, H * 0.64, H * 0.15, '#f4efe6'); say(x, 'ನಮ್ಮ ಕುಡ್ಲ', W * 0.32, H * 0.84, H * 0.13, '#f4efe6'); wear(x, W, H); };
ART.tricolour = (x, W, H) => { // the flag as a waving cloth, painted
  x.fillStyle = '#8c2a28'; x.fillRect(0, 0, W, H); const wave = (y0, y1, c) => { x.fillStyle = c; x.beginPath(); const N = 24, Y = (t, y) => H * (y + 0.05 * Math.sin(t * 6.3 + 0.4)); for (let i = 0; i <= N; i++) x.lineTo(W * i / N, Y(i / N, y0)); for (let i = N; i >= 0; i--) x.lineTo(W * i / N, Y(i / N, y1)); x.fill(); };
  wave(0.06, 0.37, '#e58a35'); wave(0.36, 0.66, '#f1eee6'); wave(0.65, 0.95, '#2f7a45'); const X = W * 0.5, Y = H * 0.51, r = H * 0.125; x.strokeStyle = '#24387c'; x.lineWidth = H * 0.012; x.beginPath(); x.arc(X, Y, r, 0, 7); x.stroke(); x.lineWidth = H * 0.005; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(a) * r, Y + Math.sin(a) * r); x.stroke(); } wear(x, W, H);
};
ART.year75 = (x, W, H) => { x.fillStyle = '#d98548'; x.fillRect(0, 0, W, H); for (const [r, c] of [[0.2, '#e9e2cf'], [0.17, '#2f6fa8'], [0.1, '#e8c34a']]) { x.fillStyle = c; x.beginPath(); x.arc(W / 2, H * 0.32, Math.min(H * r, W * 0.44), 0, 7); x.fill(); } say(x, '75', W / 2, H * 0.68, H * 0.24, '#2a3a5c', W * 0.8); wear(x, W, H); };
