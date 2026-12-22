// All surface textures are generated here. Nothing is copied from photographs.
import * as THREE from 'three';

export { setSeed, getSeed, rnd, rr, pick, noise, fbm } from './surfaces.js';
import { rnd, rr, pick } from './surfaces.js';

let maxAniso = 8;
export const setAniso = (a) => { maxAniso = a; };
const finish = (c, srgb) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = maxAniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
export const canvas = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

export const hollow = finish;


// ---- foliage cards -----------------------------------------------------------
function leafShape(x, l, w, c1, c2, tip) {
  const g = x.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, c1); g.addColorStop(0.48, c2); g.addColorStop(0.52, c1); g.addColorStop(1, c2);
  x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(w, l * 0.15, w * 0.95, l * 0.7, 0, l * (tip ? 1.12 : 1)); x.bezierCurveTo(-w * 0.95, l * 0.7, -w, l * 0.15, 0, 0); x.fill();
}
const hsl = (h, s, l) => `hsl(${h} ${s}% ${l}%)`;
export function leafCard(kind) {
  const N = 512, c = canvas(N), x = c.getContext('2d'), P = {
    banyan: { n: 150, l: 58, w: 17, h: [92, 112], s: [30, 48], L: [17, 36], tip: 1 }, fine: { n: 620, l: 22, w: 6, h: [78, 98], s: [38, 56], L: [24, 46] },
    broad: { n: 110, l: 72, w: 21, h: [82, 108], s: [34, 54], L: [18, 40], tip: 1 }, vine: { n: 170, l: 42, w: 17, h: [78, 104], s: [36, 56], L: [20, 44], tip: 1 },
    flower: { n: 150, l: 40, w: 13, h: [84, 104], s: [36, 52], L: [22, 40], tip: 1 },
  }[kind];
  x.translate(N / 2, N / 2);
  for (let i = 0; i < 16; i++) { x.save(); x.rotate(rr(0, 6.28)); x.strokeStyle = hsl(34, 22, 24); x.lineWidth = rr(2, 4.5); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(rr(-40, 40), 110, rr(-20, 20), rr(150, 225)); x.stroke(); x.restore(); }
  for (let i = 0; i < P.n; i++) {
    const a = rr(0, 6.283), d = Math.sqrt(rnd()) * (N / 2 - P.l * 0.95), dark = 0.62 + 0.5 * i / P.n;
    x.save(); x.translate(Math.cos(a) * d, Math.sin(a) * d); x.rotate(a - Math.PI / 2 + rr(-1.1, 1.1));
    const h = rr(...P.h), s = rr(...P.s), L = rr(...P.L) * dark, k = rr(0.7, 1.12); leafShape(x, P.l * k, P.w * k, hsl(h, s, L), hsl(h - 5, s, L * 1.22), P.tip);
    if (kind !== 'fine') { x.strokeStyle = hsl(h - 10, s * 0.8, L * 1.6); x.lineWidth = 1.1; x.beginPath(); x.moveTo(0, 2); x.lineTo(0, P.l * k * 0.92); x.stroke(); }
    x.restore();
  }
  if (kind === 'flower') for (let i = 0; i < 16; i++) { const a = rr(0, 6.28), d = Math.sqrt(rnd()) * 205; x.save(); x.translate(Math.cos(a) * d, Math.sin(a) * d); for (let p = 0; p < 5; p++) { x.rotate(1.2566); leafShape(x, 21, 9, hsl(352, 80, 42), hsl(356, 82, 54)); } x.restore(); }
  return finish(c, true);
}
export function strandCard(kind) { // hanging dry vines, grass, palm leaflets
  const N = 512, c = canvas(N), x = c.getContext('2d');
  if (kind === 'grass') for (let i = 0; i < 230; i++) { const b = rr(30, N - 30), h = rr(130, 460), L = rr(20, 48); x.strokeStyle = hsl(rr(64, 98), rr(30, 52), L); x.lineWidth = rr(3, 7); x.lineCap = 'round'; x.beginPath(); x.moveTo(b, N); x.quadraticCurveTo(b + rr(-14, 14), N - h * 0.6, b + rr(-90, 90), N - h); x.stroke(); }
  if (kind === 'dry') for (let i = 0; i < 260; i++) { const b = rr(20, N - 20), h = rr(120, 500); x.strokeStyle = hsl(rr(20, 40), rr(18, 36), rr(20, 50)); x.lineWidth = rr(1.4, 4); x.beginPath(); x.moveTo(b, 0); x.bezierCurveTo(b + rr(-40, 40), h * 0.3, b + rr(-40, 40), h * 0.7, b + rr(-50, 50), h); x.stroke(); }
  if (kind === 'root') for (let i = 0; i < 26; i++) { const b = rr(40, N - 40); x.strokeStyle = hsl(rr(20, 34), rr(16, 28), rr(13, 30)); x.lineWidth = rr(2, 7); x.beginPath(); x.moveTo(b, 0); x.bezierCurveTo(b + rr(-16, 16), N * 0.3, b + rr(-22, 22), N * 0.7, b + rr(-14, 14), rr(N * 0.25, N)); x.stroke(); }
  if (kind === 'palm') { x.strokeStyle = hsl(62, 34, 38); x.lineWidth = 9; x.beginPath(); x.moveTo(N / 2, N); x.lineTo(N / 2, 0); x.stroke(); for (let y = 6; y < N - 60; y += 11) for (const s of [-1, 1]) { x.save(); x.translate(N / 2, y); x.rotate(s * -2.25 + rr(-0.12, 0.12)); leafShape(x, 235 * Math.min(1, 0.3 + y / 190), 4.6, hsl(rr(74, 92), rr(34, 50), rr(20, 36)), hsl(80, 42, 42)); x.restore(); } }
  if (kind === 'banana') { const g = x.createLinearGradient(0, 0, N, 0); g.addColorStop(0, hsl(82, 56, 30)); g.addColorStop(0.48, hsl(76, 58, 48)); g.addColorStop(0.5, hsl(62, 50, 64)); g.addColorStop(0.52, hsl(80, 56, 38)); g.addColorStop(1, hsl(88, 54, 26)); x.fillStyle = g; x.beginPath(); x.ellipse(N / 2, N / 2, N * 0.24, N * 0.49, 0, 0, 7); x.fill(); x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 18; i++) { const y = rr(60, 460), s = pick([-1, 1]); x.lineWidth = rr(2, 7); x.beginPath(); x.moveTo(N / 2 + s * 20, y); x.lineTo(N / 2 + s * 150, y - rr(10, 40)); x.stroke(); } }
  const t = finish(c, true); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
}
/** Painted sign or poster. draw(ctx, w, h) */
export function sign(w, h, draw) { const c = canvas(w, h); draw(c.getContext('2d'), w, h); const t = finish(c, true); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; }
