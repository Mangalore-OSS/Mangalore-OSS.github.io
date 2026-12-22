// All streets of Mangaluru as a drawing, with the part that stands in the 3D city lit up. For the film and for the progress view of the app.
// Streets and wards: OpenStreetMap contributors, ODbL (scripts/export-progress.mjs).
import CITY from './city.json';
import DONE from '../../../../data/mangaluru-3d/progress.json';
import { roads } from '../route/roads.js';
export { DONE };

const open = (L) => { const o = new Float32Array(L.length); o[0] = L[0] * 5; o[1] = L[1] * 5; for (let i = 2; i < L.length; i++) o[i] = o[i - 2] + L[i] * 5; return o; };
let data = null;
function load() { if (data) return data; const R = CITY.roads.map((g) => g.map(open)), W = CITY.wards.map(open).filter((w) => w.length > 6), b = [1e9, 1e9, -1e9, -1e9]; for (const w of W) for (let i = 0; i < w.length; i += 2) { b[0] = Math.min(b[0], w[i]); b[1] = Math.min(b[1], w[i + 1]); b[2] = Math.max(b[2], w[i]); b[3] = Math.max(b[3], w[i + 1]); }
  // streets in rings of distance from the start, so the drawing can grow outward
  const far = (p) => Math.hypot(p[0], p[1]); for (const g of R) g.sort((p, q) => far(p) - far(q)); const route = ['krr-3', 'krr-2', 'krr-1', 'court-1', 'court-2', 'court-3', 'court-4', 'ksr-1', 'ksr-2', 'ksr-3'].map((id) => roads.find((q) => q.id === id)).filter(Boolean).map((q) => q.line.map((p) => [p[0], p[1]])); return (data = { R, W, b, far, route }); }

/** x: 2D canvas; w, h: its size; o: {zoom 0 = the route fills the picture .. 1 = the whole city, reach 0..1 how far the streets have grown, on 0..1 strength, u: unit (height / 1080), pad: [top, bottom] left free, ink} */
export function drawCity(x, w, h, { zoom = 1, reach = 1, on = 1, u = h / 1080, pad = [0.05, 0.3], pulse = 0, streets = 1, ink = 'hsla(34,60%,82%,' } = {}) {
  const { R, W, b, far, route } = load(), H = h * (1 - pad[0] - pad[1]), whole = Math.min(w * 0.9 / (b[2] - b[0]), H / (b[3] - b[1])), near = Math.min(w * 0.62 / 760, H * 0.8 / 760), k = near * Math.pow(whole / near, zoom), z = (near / k - 1) / (near / whole - 1), at = [-30 + ((b[0] + b[2]) / 2 + 30) * z, -230 + ((b[1] + b[3]) / 2 + 230) * z], cx = w / 2, cy = h * pad[0] + H / 2, X = (e) => cx + (e - at[0]) * k, Y = (n) => cy - (n - at[1]) * k, most = far([b[2] - b[0], b[3] - b[1]]) * 0.75;
  x.save(); x.lineCap = x.lineJoin = 'round'; const line = (p) => { x.moveTo(X(p[0]), Y(p[1])); for (let i = 2; i < p.length; i += 2) x.lineTo(X(p[i]), Y(p[i + 1])); };
  x.globalAlpha = on * 0.9; x.beginPath(); for (const p of W) { line(p); x.closePath(); } x.fillStyle = 'hsla(222,24%,13%,1)'; x.fill(); x.strokeStyle = 'hsla(220,20%,24%,1)'; x.lineWidth = 1 * u; x.stroke();
  const wide = [26, 15, 9], thin = [1.9, 1.25, 0.75], a = [0.78, 0.55, 0.34], lim = most * reach; for (let g = 2; g >= 0; g--) { x.beginPath(); for (const p of R[g]) { if (far(p) > lim) break; line(p); } x.globalAlpha = on * streets; x.strokeStyle = `${ink}${a[g]})`; x.lineWidth = Math.max(thin[g] * u, wide[g] * k); x.stroke(); }
  x.globalAlpha = on; for (const [lw, al, col] of [[26, 0.12, '22,100%,55%'], [12, 0.28, '28,100%,58%'], [5, 1, '38,100%,66%']]) { x.beginPath(); for (const p of route) p.forEach((q, i) => (i ? x.lineTo(X(q[0]), Y(q[1])) : x.moveTo(X(q[0]), Y(q[1])))); x.strokeStyle = `hsla(${col},${al})`; x.lineWidth = Math.max((lw === 5 ? 13 : 13 + lw) * k, lw * u); x.stroke(); }
  if (pulse > 0) { const q = [X(-160), Y(-180)]; for (let i = 0; i < 2; i++) { const r = (pulse + i * 0.5) % 1; x.beginPath(); x.arc(q[0], q[1], (18 + 90 * r) * u, 0, 7); x.strokeStyle = `hsla(34,100%,66%,${0.7 * (1 - r)})`; x.lineWidth = 2.4 * u; x.stroke(); } }
  x.restore(); return { X, Y, k };
}
