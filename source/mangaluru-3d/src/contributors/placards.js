// The placards of the contributors: small boards under a roof of Mangalore tiles, with a kolam border and a brass lamp. They float beside the street and carry their own light, so that nobody takes them for part of the real city.
// Who and where: one JSON file each in this folder. Rules: README.md. They never reach the dataset (scripts/check-contributors.mjs).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { toMetres } from '../geo.js';
import { AIR } from '../reveal.js';

const ALL = Object.values(import.meta.glob('./by-*.json', { eager: true, import: 'default' }));
const W = 1.72, H = 1.06, UP = 2.35, SEEN = 95, INK = '#fff3d8', GOLD = '#e8b54a', RED = '#7d1f1b', DEEP = '#54110f', PX = 512, FONT = 'Poppins, "Noto Sans Kannada", "Kannada Sangam MN", sans-serif';
const fit = (x, t, w, size, wt = 700) => { x.font = `${wt} ${size}px ${FONT}`; const m = x.measureText(t).width; if (m > w) x.font = `${wt} ${size * w / m}px ${FONT}`; };
/** The painted board. */
function paint(q) {
  const c = document.createElement('canvas'), h = Math.round(PX * H / W); c.width = PX; c.height = h; const x = c.getContext('2d'), g = x.createRadialGradient(PX / 2, h * 0.45, 20, PX / 2, h * 0.45, PX * 0.62); g.addColorStop(0, '#96281f'); g.addColorStop(0.6, RED); g.addColorStop(1, DEEP); x.fillStyle = g; x.fillRect(0, 0, PX, h);
  x.strokeStyle = GOLD; x.lineWidth = 5; x.strokeRect(7, 7, PX - 14, h - 14); x.lineWidth = 1.5; x.strokeRect(37, 37, PX - 74, h - 74);
  // kolam: one white line that loops round a row of dots
  x.strokeStyle = INK; x.fillStyle = INK; x.lineWidth = 2.2; const row = (n, at) => { for (let s = 0; s < 2; s++) { x.beginPath(); for (let i = 0; i <= n * 12; i++) { const t = i / 12, [a, b] = at(t, Math.sin(t * Math.PI) * (s ? -7 : 7)); if (i) x.lineTo(a, b); else x.moveTo(a, b); } x.stroke(); } for (let i = 0; i < n; i++) { const [a, b] = at(i + 0.5, 0); x.beginPath(); x.arc(a, b, 2.3, 0, 7); x.fill(); } };
  const nx = 24, ny = 13, sx = (PX - 60) / nx, sy = (h - 60) / ny; for (const y of [22, h - 22]) row(nx, (t, d) => [30 + t * sx, y + d]); for (const X of [22, PX - 22]) row(ny, (t, d) => [X + d, 30 + t * sy]);
  x.textAlign = 'center'; x.textBaseline = 'middle'; const line = (t, y, size, col, wt) => { x.fillStyle = col; fit(x, t, PX - 104, size, wt); x.fillText(t, PX / 2, y); };
  line('ಕುಡ್ಲ  ·  THANKS TO', 72, 19, GOLD, 600); line(q.name || q.github, 118, 44, INK, 700); line(q.did, 163, 22, INK, 400); x.fillStyle = GOLD; for (const s of [-1, 1]) x.fillRect(PX / 2 + (s < 0 ? -74 : 14), 191, 60, 1.6); x.beginPath(); x.moveTo(PX / 2, 184); x.lineTo(PX / 2 + 7, 192); x.lineTo(PX / 2, 200); x.lineTo(PX / 2 - 7, 192); x.fill();
  const M = q.made_with.map((m) => m.model + (m.effort ? ` on ${m.effort}` : '')).join('  +  '); line(/^by hand$/i.test(M) ? 'Made by hand' : `With ${M}`, 222, 22, INK, 600); line(q.since.split('-').reverse().join(' / '), 253, 17, GOLD, 500);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const tint = (g, c) => { const q = g.index ? g.toNonIndexed() : g, n = q.attributes.position.count, k = new THREE.Color(c), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const s = 0.78 + 0.22 * (q.attributes.normal.getY(i) * 0.5 + 0.5) + 0.1 * Math.abs(q.attributes.normal.getZ(i)); a.set([k.r * s, k.g * s, k.b * s], i * 3); } q.setAttribute('color', new THREE.BufferAttribute(a, 3)); q.deleteAttribute('uv'); return q; };
/** Frame, tiled roof and lamp: the same shape for everybody, drawn once. */
function shape() {
  const L = [], box = (w, h, d, x, y, z, c, r = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (r) g.rotateX(r); g.translate(x, y, z); L.push(tint(g, c)); }, F = '#6b3a1e';
  for (const s of [-1, 1]) { box(0.07, H + 0.16, 0.09, s * (W / 2 + 0.035), H / 2, 0, F); box(0.11, 0.05, 0.13, s * (W / 2 + 0.035), H + 0.06, 0, GOLD); } box(W + 0.14, 0.07, 0.09, 0, -0.035, 0, F); box(W + 0.3, 0.07, 0.1, 0, H + 0.1, 0, F);
  // roof: three rows of curved red tiles on each side, a ridge with a knob
  for (const s of [-1, 1]) for (let r = 0; r < 3; r++) for (let i = 0; i < 14; i++) { const g = new THREE.CylinderGeometry(0.075, 0.082, 0.19, 7, 1, true, -Math.PI / 2, Math.PI); g.rotateX(Math.PI / 2 * 0.72); g.translate(-W / 2 - 0.06 + (i + 0.5) * (W + 0.12) / 14, H + 0.42 - r * 0.085, 0.07 + r * 0.115); if (s < 0) g.rotateY(Math.PI); L.push(tint(g, ['#b4502f', '#a94829', '#bd5a36', '#9f4326'][(i * 5 + r * 3) % 4])); }
  { const g = new THREE.CylinderGeometry(0.06, 0.06, W + 0.24, 8); g.rotateZ(Math.PI / 2); g.translate(0, H + 0.47, 0); L.push(tint(g, '#8f3a22')); const k = new THREE.SphereGeometry(0.06, 10, 8); k.translate(0, H + 0.57, 0); L.push(tint(k, GOLD)); for (const s of [-1, 1]) { const h = new THREE.ConeGeometry(0.05, 0.2, 8); h.rotateZ(-s * 0.6); h.translate(s * (W / 2 + 0.16), H + 0.54, 0); L.push(tint(h, GOLD)); } }
  // hanging brass lamp with its flame
  { const g = new THREE.CylinderGeometry(0.012, 0.012, 0.2, 6); g.translate(0, -0.16, 0); L.push(tint(g, GOLD)); const b = new THREE.LatheGeometry([[0, -0.36], [0.05, -0.35], [0.1, -0.31], [0.115, -0.28], [0.03, -0.27], [0.02, -0.24]].map(([a, y]) => new THREE.Vector2(a, y)), 14); L.push(tint(b, '#d9a23a')); for (let i = 0; i < 5; i++) { const f = new THREE.SphereGeometry(0.017, 6, 6); f.scale(1, 1.9, 1); f.translate(Math.cos(i * 1.257) * 0.09, -0.25, Math.sin(i * 1.257) * 0.09); L.push(tint(f, '#fff0a8')); } }
  return mergeGeometries(L);
}
/** Puts all placards up. height(e, n): the ground. update(camera, time): call once a frame; only those near the viewer are drawn. */
export function placards(scene, height) {
  const root = new THREE.Group(); root.name = 'contributors'; scene.add(root); let one = null; const day = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), mine = ALL.filter((q) => q.place).map((q) => { const [e, n] = toMetres(...q.place); return { q, e, n, a: q.facing_deg * Math.PI / 180, group: null }; });
  const make = (p) => { one ||= { frame: shape(), board: new THREE.PlaneGeometry(W, H), ring: new THREE.RingGeometry(0.34, 0.46, 40).rotateX(-Math.PI / 2) }; const g = p.group = new THREE.Group(), y = height(p.e, p.n), t = paint(p.q), m = new THREE.MeshBasicMaterial({ map: t }); p.board = m; const hang = p.hang = new THREE.Group(); hang.add(new THREE.Mesh(one.frame, day)); for (const s of [0, 1]) { const b = new THREE.Mesh(one.board, m); b.position.set(0, H / 2, s ? -0.02 : 0.02); b.rotation.y = s * Math.PI; hang.add(b); }
    const r = new THREE.Mesh(one.ring, new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0.5, depthWrite: false })); r.position.y = 0.06; p.ring = r.material; g.add(hang, r); g.position.set(p.e, y, -p.n); g.rotation.y = Math.PI - p.a; root.add(g); };
  return { root, list: ALL, update(camera, time) { if (!root.visible) return; const c = camera.position, night = AIR.night.value, k = 1 - 0.42 * night; day.color.setScalar(k); for (const p of mine) { const d = Math.hypot(p.e - c.x, p.n + c.z); if (d > SEEN) { if (p.group) p.group.visible = false; continue; } if (!p.group) make(p); p.group.visible = true; const s = Math.min(1, (SEEN - d) / 20); p.hang.scale.setScalar(s); p.hang.position.y = UP + Math.sin(time * 1.1 + p.e) * 0.05; p.hang.rotation.y = Math.sin(time * 0.5 + p.n) * 0.05; p.board.color.setScalar(k); p.ring.opacity = (0.35 + 0.15 * Math.sin(time * 2)) * s; } } };
}
