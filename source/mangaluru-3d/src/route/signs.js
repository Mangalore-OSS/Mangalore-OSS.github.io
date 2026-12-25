// All signs of the routes share a few big pictures, so hundreds of boards cost only a handful of draw calls.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { canvas, rr, rnd, pick } from '../textures.js';
import { place } from '../reveal.js';
import { BOARDS, text } from '../buildings.js';
import { shining } from '../lampmap.js';
import { ART } from './art.js';

const LATIN = 'Poppins, sans-serif', BOTH = 'Poppins, "Noto Sans Kannada", "Kannada Sangam MN", sans-serif';
function fit(x, s, w, size, font, weight = 700) { x.font = `${weight} ${size}px ${font}`; const m = x.measureText(s).width; return m > w ? size * w / m : size; }
/** One board. o: {t, k (Kannada line), s (small line), bg, fg, art, tall, clear, deep}. clear = letters only, nothing behind them; deep = how far they stand off, in metres. */
function paintSign(x, W, H, o) {
  if (!o.clear) { x.fillStyle = o.bg || '#dddddd'; x.fillRect(0, 0, W, H); const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,255,255,.1)'); g.addColorStop(1, 'rgba(0,0,0,.16)'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  if (ART[o.art]) { ART[o.art](x, W, H, o); if (!o.t) return; } const fg = o.fg || '#ffffff';
  if (o.tall) { const L = [...o.t], q = Math.min(W * 0.7, H / L.length * 0.92); L.forEach((c, i) => text(x, c, W / 2, H * (i + 0.5) / L.length, q, fg, LATIN)); return; }
  if (!o.t) return; const rows = [o.k && [o.k, o.s ? 0.34 : 0.4, BOTH], [o.t, o.k ? (o.s ? 0.32 : 0.42) : o.s ? 0.52 : 0.6, LATIN], o.s && [o.s, 0.2, LATIN]].filter(Boolean), sum = rows.reduce((s, r) => s + r[1], 0), gap = (0.94 - sum) / (rows.length + 1); let y = 0.03;
  for (const [s, h, f] of rows) { y += gap; text(x, s, W / 2, H * (y + h / 2), fit(x, s, W * 0.92, H * h * 0.94, f), fg, f); y += h; }
  if (o.bg && W / H > 1.6 && rnd() < 0.4) { x.strokeStyle = fg; x.globalAlpha = 0.6; x.lineWidth = Math.max(1, H * 0.03); x.strokeRect(H * 0.05, H * 0.05, W - H * 0.1, H * 0.9); x.globalAlpha = 1; }
}
export class Signs {
  constructor(px = 74, N = 2048, clear = false, lit = true) { this.lit = lit; this.px = px; this.N = N; this.clear = clear; this.pages = []; this.open(); }
  open() { const c = canvas(this.N), x = c.getContext('2d'); if (!this.clear) { x.fillStyle = '#8b8780'; x.fillRect(0, 0, this.N, this.N); } this.pages.push({ c, x, geo: [], starts: [], at: [2, 2], row: 0 }); }
  slot(w, h) { let P = this.pages[this.pages.length - 1]; if (P.at[0] + w + 2 > this.N) { P.at = [2, P.at[1] + P.row + 3]; P.row = 0; } if (P.at[1] + h + 2 > this.N) { this.open(); P = this.pages[this.pages.length - 1]; } const [x, y] = P.at; P.at[0] += w + 3; P.row = Math.max(P.row, h); return [P, x, y]; }
  /** Board whose lower left corner sits at x, y, z in the frame m (metres, viewer on +z). */
  add(m, x, y, z, w, h, o) {
    if (o.film && this.clear !== 'film') return (this.wash ||= new Signs(this.px, this.N, 'film', false)).add(m, x, y, z, w, h, o); // stains on a wall: blended and without depth of their own, or the shadows at level full take them for loose plates
    if (o.unlit && this.lit) return (this.dark ||= new Signs(this.px, this.N, this.clear, false)).add(m, x, y, z, w, h, o); // boards with no lamp of their own stay dark at night
    if (o.clear && !this.clear) return (this.cut ||= new Signs(this.px, this.N, true, this.lit)).add(m, x, y, z, w, h, o);
    const k = this.px * Math.min(1, 1400 / (w * this.px), 900 / (h * this.px)) * (o.sharp || 1), W = Math.max(8, Math.round(w * k)), H = Math.max(8, Math.round(h * k)), [P, u, v] = this.slot(W, H); P.x.save(); P.x.beginPath(); P.x.rect(u, v, W, H); P.x.clip(); P.x.translate(u, v); paintSign(P.x, W, H, o); P.x.restore();
    const g = new THREE.PlaneGeometry(w, h), N = this.N, q = g.attributes.uv; for (let i = 0; i < 4; i++) q.setXY(i, (u + 0.5 + q.getX(i) * (W - 1)) / N, 1 - (v + H - 0.5 - q.getY(i) * (H - 1)) / N); if (o.pitch) g.rotateX(o.pitch); g.translate(x + w / 2, y + h / 2, z); P.starts.push(P.geo.length * 6); if (o.deep) for (let i = 4; i > 0; i--) { const b = g.clone(), n = b.attributes.position.count; b.translate(0, 0, -o.deep * i / 4); b.applyMatrix4(m); b.setAttribute('color', new THREE.Float32BufferAttribute(new Array(n * 3).fill(0.42), 3)); P.geo.push(b); } g.applyMatrix4(m); if (this.clear) g.setAttribute('color', new THREE.Float32BufferAttribute(new Array(12).fill(1), 3)); P.geo.push(g); if (this.lit) shining(m, x, y, z, w, h, this.clear ? 0.35 : 1); return g;
  }
  build(scene, layer = 'buildings') { this.cut?.build(scene, layer); this.dark?.build(scene, layer); this.wash?.build(scene, layer); for (const P of this.pages) { if (!P.geo.length) continue; const used = Math.min(this.N, Math.ceil((P.at[1] + P.row + 4) / 64) * 64); if (used < this.N) { const c = canvas(this.N, used); c.getContext('2d').drawImage(P.c, 0, 0); P.c.width = P.c.height = 1; P.c = c; for (const g of P.geo) { const q = g.attributes.uv; for (let i = 0; i < 4; i++) q.setY(i, 1 - (1 - q.getY(i)) * this.N / used); } } // keep only the part of the page that was painted
    const t = new THREE.CanvasTexture(P.c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData.own = true; t.onUpdate = () => { t.onUpdate = null; P.c.width = P.c.height = 1; }; const m = new THREE.MeshStandardMaterial({ map: t, color: '#d4d4d4', roughness: 0.6, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0, ...(this.clear === 'film' ? { transparent: true, depthWrite: false, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 } : this.clear ? { alphaTest: 0.5, vertexColors: true, side: THREE.DoubleSide } : {}) }); if (this.lit) BOARDS.push({ m, k: 0.62 }); const q = new THREE.Mesh(mergeGeometries(P.geo), m); q.geometry.userData.boards = P.starts; /* where each board begins, for src/zfix.js */ q.userData.solid = 'signs'; q.name = 'signs'; q.renderOrder = 2; /* after the floodlight on walls, src/env.js */ scene.add(place(q, layer, { cast: false, alpha: this.clear })); } }
}
void rr; void pick;
