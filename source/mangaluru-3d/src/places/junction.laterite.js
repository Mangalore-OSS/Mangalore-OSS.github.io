// The old laterite wall on the south side of KRR Road, painted metre by metre, stone by stone: s = metres along SOUTH_WALL from its east end (e 80.6),
// y = height above the road. What was read off Street View (May 2025, from (19, 0.5), (49.7, 1.8) and (69.9, 2.6)) stands where it stands there: missing stones,
// the open joint, the black stain, the mended patch, the weep holes. Stones between are laid by chance in the sizes seen: 0.3 to 0.45 m long, courses of 0.17 to 0.23 m.
import * as THREE from 'three';
import { canvas, noise, rr, rnd, pick } from '../textures.js';

const st = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const N = (x, y, k) => noise(x, y, 997, 991, k), fb = (x, y, k) => N(x, y, k) * 0.45 + N(x * 2.3, y * 2.3, k + 1) * 0.3 + N(x * 5.1, y * 5.1, k + 2) * 0.25;

const HOLES = [[61.3, 2.3], [63, 2.3], [64, 2.5], [66.9, 2.35], [61.6, 1], [63.3, 0.8], [33.4, 2.15], [31.6, 2.1], [33, 2], [32.4, 1.4], [34.3, 1.5], [36.1, 1.55], [37.1, 0.9], [38.1, 0.6], [32.7, 1]]; // [s, y] a stone or half a stone gone
const WEEP = [[8.7, 1.8], [9.9, 1.8], [11.1, 1.8], [12.2, 1.8], [13.8, 1.9], [7.9, 1.2], [9.3, 1.2], [10.7, 1.2], [12.3, 1.2], [13.8, 1.2], [8.1, 0.5], [9.6, 0.5], [11.3, 0.5], [13.4, 0.5]]; // seen; carried on at the same distance to both sides
for (let s = 1.1; s < 23; s += 1.4) if (s < 7 || s > 14.6) for (const y of [0.5, 1.2, 1.8]) WEEP.push([s + (y === 1.2 ? 0.6 : 0), y]);

/** face 'low' = the main face, 'high' = the set-back upper part. foot = height of the picture's lower edge above the road. */
export function* lateriteSteps(M, { L, H, foot, face, top }) {
  const W = 8192, h = Math.round(H * 96), X = W / L, Y = h / H, A = canvas(W, h), a = A.getContext('2d'), B = canvas(W / 2, h / 2 | 0), b = B.getContext('2d'); b.scale(0.5, 0.5);
  const flush = (s) => (face === 'low' ? 1 - st(23, 24.2, s) : 0), py = (s, y) => h - (y - (typeof foot === 'function' ? foot(s) : foot)) * Y;
  a.fillStyle = '#4c3d31'; a.fillRect(0, 0, W, h); b.fillStyle = '#5a5a5a'; b.fillRect(0, 0, W, h);
  // stones, course by course; the courses sag and swell, no two stones have the same corners
  const f0 = typeof foot === 'function' ? 0 : foot;
  for (let y = f0, r = 0; y < f0 + H; r++) { const ch = rr(0.165, 0.225), sag = (s) => (fb(s * 0.22, r * 0.45, 7) - 0.5) * 0.2 + (N(s * 1.3, r, 9) - 0.5) * 0.035;
    yield null; for (let s = -rnd() * 0.3; s < L;) { const F = flush(s), len = rr(0.26, 0.47) * (F ? 0.86 : 1) * (rnd() < 0.08 ? 0.55 : 1), g = F ? rr(0.002, 0.008) : rr(0.004, 0.015), j = () => rr(-1, 1) * (F ? 0.008 : 0.017), Q = (u, v) => [u * X, h - (v - f0 + sag(u)) * Y];
      const p = [Q(s + g + j(), y + g + j()), Q(s + len * 0.5, y + g + j()), Q(s + len - g + j(), y + g + j()), Q(s + len - g + j() * 1.4, y + ch * 0.5), Q(s + len - g + j(), y + ch - g + j()), Q(s + len * rr(0.35, 0.65), y + ch - g + j()), Q(s + g + j(), y + ch - g + j()), Q(s + g + j() * 1.4, y + ch * 0.5)];
      const path = (x) => { x.beginPath(); p.forEach(([u, v], i) => (i ? x.lineTo(u, v) : x.moveTo(u, v))); x.closePath(); }, tone = pick(['#7a6350', '#806854', '#725c4a', '#866e59', '#6b5747', '#8b735d', '#786453', '#7f6b59', '#80604c']);
      path(a); a.fillStyle = tone; a.fill(); const d = rnd(); path(b); b.fillStyle = `rgb(${[0, 0, 0].map(() => 135 + (d * 85 | 0)).join()})`; b.fill();
      a.lineWidth = 1.6; a.strokeStyle = 'rgba(196,168,140,.28)'; a.beginPath(); a.moveTo(...p[6]); a.lineTo(...p[5]); a.lineTo(...p[4]); a.stroke(); a.lineWidth = rr(1, 3.4); a.strokeStyle = `rgba(34,26,21,${rr(0.15, 0.6)})`; a.beginPath(); a.moveTo(...p[0]); a.lineTo(...p[1]); a.lineTo(...p[2]); a.stroke();
      if (F && rnd() < 0.7) { a.strokeStyle = 'rgba(150,130,108,.5)'; a.lineWidth = rr(1.5, 4); a.beginPath(); a.moveTo(...p[0]); a.lineTo(...p[1]); a.lineTo(...p[2]); a.stroke(); } // mortar rubbed over the joints of the single face
      for (let i = 0; i < 16; i++) { const u = (s + rr(0.02, len - 0.02)) * X, v = h - (y - f0 + sag(s) + rr(0.02, ch - 0.02)) * Y, q = rr(0.4, 1.5), dk = rnd() < 0.62; a.fillStyle = dk ? `rgba(34,25,20,${rr(0.15, 0.5)})` : `rgba(178,154,130,${rr(0.15, 0.45)})`; a.beginPath(); a.ellipse(u, v, q * 1.2, q, 0, 0, 7); a.fill(); if (dk) { b.fillStyle = 'rgba(30,30,30,.55)'; b.beginPath(); b.ellipse(u, v, q * 1.3, q * 1.1, 0, 0, 7); b.fill(); } }
      s += len; }
    y += ch; }
  const gone = (s, y, w, t) => { const u = s * X, v = py(s, y); a.fillStyle = '#17110e'; a.beginPath(); a.moveTo(u - w * X / 2, v - t * Y / 2); a.lineTo(u + w * X / 2, v - t * Y * 0.42); a.lineTo(u + w * X * 0.46, v + t * Y / 2); a.lineTo(u - w * X * 0.44, v + t * Y * 0.46); a.closePath(); a.fill(); b.fillStyle = '#000'; b.fillRect(u - w * X / 2, v - t * Y / 2, w * X, t * Y); a.fillStyle = 'rgba(150,118,92,.5)'; a.fillRect(u - w * X * 0.44, v + t * Y * 0.42, w * X * 0.88, 2.5); };
  if (face === 'low') {
    for (const [s, y] of HOLES) gone(s, y, rr(0.07, 0.17), rr(0.09, 0.17));
    for (const [s, y] of WEEP) { const u = (s + rr(-0.04, 0.04)) * X, v = py(s, y); a.fillStyle = '#14100d'; a.beginPath(); a.ellipse(u, v, 0.035 * X, 0.035 * Y, 0, 0, 7); a.fill(); b.fillStyle = '#000'; b.beginPath(); b.ellipse(u, v, 0.035 * X, 0.035 * Y, 0, 0, 7); b.fill(); const g = a.createLinearGradient(0, v, 0, v + 0.5 * Y); g.addColorStop(0, 'rgba(26,21,18,.6)'); g.addColorStop(1, 'rgba(26,21,18,0)'); a.fillStyle = g; a.fillRect(u - 0.03 * X, v, 0.06 * X, 0.5 * Y); }
    a.strokeStyle = '#1b1411'; a.lineWidth = 5; a.beginPath(); for (let y = 0.25; y < 1.7; y += 0.12) a.lineTo((27.9 + rr(-0.02, 0.02)) * X, py(27.9, y)); a.stroke(); // open joint
    // mended with cement and gone smooth again
    a.fillStyle = 'rgba(150,132,112,.62)'; a.beginPath(); for (let i = 0; i < 18; i++) { const t = i / 18 * 6.283, q = 0.75 + 0.45 * N(i * 1.7, 3, 33); a.lineTo((59.8 + Math.cos(t) * 0.62 * q) * X, py(59.8, 2.02 + Math.sin(t) * 0.5 * q)); } a.fill();
  } else for (let i = 0; i < 14; i++) gone(rr(1, L - 1), 0, rr(0.08, 0.14), rr(0.08, 0.12));
  // weather, laid over the stones: black algae running down from the top, pale lichen, moss under the coping and at the foot, brown earth above the road
  const w = Math.round(L * 22), v = Math.round(H * 34), C = canvas(w, v), c = C.getContext('2d'), I = c.createImageData(w, v), lay = (o, q, r, g, l) => { const t = 1 - q; o[0] = o[0] * t + r * q; o[1] = o[1] * t + g * q; o[2] = o[2] * t + l * q; o[3] = o[3] * t + q; };
  for (let j = 0; j < v; j++) { if (j % 8 === 7) yield null; for (let i = 0; i < w; i++) { const s = i / w * L, y = (1 - j / v) * H + f0, T = top(s), F = flush(s), run = N(s * 5.5, y * 0.5, 40) * 0.6 + N(s * 15, y * 0.9, 41) * 0.4, big = fb(s * 0.4, y * 0.75, 42), mid = fb(s * 1.7, y * 2.2, 50), o = [0, 0, 0, 0];
    lay(o, st(0.55, 0.8, mid) * 0.34, 152, 136, 112); lay(o, st(0.6, 0.85, fb(s * 3.3, y * 4, 55)) * 0.3, 112, 76, 56);
    lay(o, st(0.44, 0.66, big * 0.62 + run * 0.38) * (F ? 0.4 : 0.56), 46, 39, 33); lay(o, st(T - 1.1, T - 0.05, y + (run - 0.5) * 1.3) * st(0.35, 0.6, run) * 0.6, 38, 33, 28);
    if (face === 'low') { const k = Math.hypot((s - 62.4) / 2.6, (y - 1.35) / 0.95); lay(o, (1 - st(0.55, 1.15, k + (mid - 0.5) * 0.9)) * 0.62, 24, 22, 22); }
    lay(o, st(0.62, 0.84, run) * st(0.4, 0.62, fb(s * 0.7, y * 0.4, 61)) * 0.42, 172, 166, 148); // lime bled out of the joints
    lay(o, st(T - 0.3, T - 0.02, y + (mid - 0.5) * 0.4) * st(0.4, 0.62, fb(s * 0.9, 5, 62)) * 0.45, 62, 62, 38); lay(o, (1 - st(0.05, 0.42, y + (mid - 0.5) * 0.5)) * st(0.35, 0.6, fb(s * 0.6, 9, 64)) * (face === 'low' ? 0.55 : 0), 62, 66, 38);
    if (face === 'low') lay(o, (1 - st(0, 0.32, y + (mid - 0.5) * 0.3)) * 0.55, 84, 66, 50);
    const q = (j * w + i) * 4, z = o[3] || 1; I.data[q] = o[0] / z; I.data[q + 1] = o[1] / z; I.data[q + 2] = o[2] / z; I.data[q + 3] = o[3] * 255; } }
  yield null; c.putImageData(I, 0, 0); a.drawImage(C, 0, 0, W, h);
  { // grain of the stone itself, so that a face up close is rough and not painted
    const G = canvas(512, 512), g = G.getContext('2d'), D = g.createImageData(512, 512); for (let j = 0; j < 512; j++) for (let i = 0; i < 512; i++) { const v = noise(i / 512 * 256, j / 512 * 256, 256, 256, 91) * 0.65 + noise(i / 512 * 110, j / 512 * 110, 110, 110, 92) * 0.35, q = (j * 512 + i) * 4, d = v < 0.42 ? (0.42 - v) * 2.6 : v > 0.62 ? (v - 0.62) * 1.3 : 0; D.data[q] = v < 0.42 ? 28 : 196; D.data[q + 1] = v < 0.42 ? 21 : 172; D.data[q + 2] = v < 0.42 ? 17 : 146; D.data[q + 3] = Math.min(105, d * 230); } g.putImageData(D, 0, 0); a.fillStyle = a.createPattern(G, 'repeat'); a.fillRect(0, 0, W, h); b.globalAlpha = 0.45; b.fillStyle = b.createPattern(G, 'repeat'); b.fillRect(0, 0, W, h); b.globalAlpha = 1; }
  yield null; for (let i = 0; i < L * 60; i++) { a.fillStyle = pick(['rgba(20,16,13,.5)', 'rgba(24,20,16,.4)', 'rgba(188,170,146,.3)', 'rgba(150,104,76,.35)', 'rgba(96,98,58,.3)']); a.beginPath(); a.ellipse(rnd() * W, rnd() * h, rr(0.6, 3), rr(0.6, 2.6), 0, 0, 7); a.fill(); }
  const tex = (cv, srgb) => { const t = new THREE.CanvasTexture(cv); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; t.repeat.set(1 / L, 1 / H); return t; };
  const m = M.algae.clone(); m.map = tex(A, true); m.normalMap = null; m.roughnessMap = null; m.roughness = 0.95; m.bumpMap = tex(B); m.bumpScale = 1.3; m.userData = { ...M.algae.userData, macro: 0.12, streak: 0 }; return m;
}
/** The top line as it is: lumpy, a stone missing here and there. */
export const crooked = (s, k = 0) => (fb(s * 0.35, k, 71) - 0.5) * 0.16 + (N(s * 2.9, k, 72) - 0.5) * 0.07 - 0.15 * st(0.8, 0.84, N(s * 0.95, k + 3, 73));
