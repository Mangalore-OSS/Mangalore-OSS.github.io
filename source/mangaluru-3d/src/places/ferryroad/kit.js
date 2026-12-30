// Small models that both roads to Kaikamba need: shelters, gates, a temple, water towers. Metres from the front of the building: x left to right, y up, z towards the viewer.
import * as THREE from 'three';
import { on } from '../../route/parts.js';

const deep = (b) => Math.hypot(b.p[2][0] - b.p[1][0], b.p[2][1] - b.p[1][1]);
const cyl = (k, mat, x, y, z, r, h, c, r1 = r, n = 24) => { const g = new THREE.CylinderGeometry(r1, r, h, n); g.translate(x, y + h / 2, z); k.add(mat, g, c); };

/** Roof of sheets on posts of steel, open on all sides. H: height of the eaves, c: colour of the sheets. */
export function shelter(k, b, h, { H = 3, c = '#8f979b' } = {}) {
  const L = on(k, b.p[0], b.p[1], h), d = deep(b), n = Math.max(1, Math.round(L / 4.5)), up = Math.min(1.6, d * 0.16), l = Math.hypot(d / 2 + 0.5, up);
  k.box('conc', 0, -0.4, -d, L, 0.46, d, '#a39a8b');
  for (let i = 0; i <= n; i++) for (const z of [-0.3, -d + 0.2]) k.box('metal', i * (L - 0.12) / n, 0, z, 0.12, H, 0.12, '#5f6a70');
  for (const z of [-0.26, -d + 0.24]) k.box('metal', 0, H - 0.14, z, L, 0.14, 0.08, '#5f6a70');
  for (const s of [1, -1]) { const g = new THREE.BoxGeometry(L + 0.8, 0.06, l); g.translate(0, 0, s * l / 2); g.rotateX(s * Math.atan2(up, d / 2 + 0.5)); g.translate(L / 2, H + up, -d / 2); k.add('sheet', g, c); }
}

/** Gate over a lane: two pillars, a beam with an arch, no words. tower: a small stepped tower on it, as at a temple. */
export function gate(k, b, h, { H = 4.4, c = '#e0cfae', c2 = '#b0503e', tower = false } = {}) {
  const L = on(k, b.p[0], b.p[1], h), w = 0.9;
  for (const x of [0, L - w]) { k.box('plaster', x - 0.1, -0.5, -w - 0.1, w + 0.2, 1.3, w + 0.2, c2); k.box('plaster', x, 0.8, -w, w, H - 0.8, w, c); k.box('plaster', x - 0.15, H - 0.1, -w - 0.15, w + 0.3, 0.2, w + 0.3, c2); }
  k.box('plaster', 0, H, -w + 0.1, L, 0.8, w - 0.2, c); k.box('plaster', -0.3, H + 0.8, -w - 0.15, L + 0.6, 0.16, w + 0.3, c2);
  const s = new THREE.Shape(), r = Math.min(1.5, L * 0.28); s.absarc(L / 2, 0, r, 0, Math.PI, false); s.lineTo(L / 2 + r, 0); const g = new THREE.ExtrudeGeometry(s, { depth: 0.4, bevelEnabled: false }); g.translate(0, H + 0.96, -w / 2 - 0.2); k.add('plaster', g, c);
  if (tower) for (let i = 0; i < 4; i++) { const q = L * 0.62 * (1 - i * 0.2); k.box('plaster', L / 2 - q / 2, H + 0.96 + i * 0.7, -w / 2 - 0.7 + i * 0.12, q, 0.62, 1.4 - i * 0.24, ['#d98a5a', '#4a90a8', '#e0b84a', '#c9546a'][i]); if (i === 3) for (const x of [-0.5, 0, 0.5]) cyl(k, 'paint', L / 2 + x, H + 3.7, -w / 2, 0.12, 0.5, '#d9b23a', 0.03, 10); }
}

/** Temple: a low hall with pillars before it, a tiled lean-to round it and a stepped golden tower behind. No words, no figures. */
export function temple(k, b, h, { c = '#e0a03a', c2 = '#8a3a4a' } = {}) {
  const L = on(k, b.p[0], b.p[1], h), d = deep(b), D = d * 0.62;
  k.box('conc', -0.3, -0.5, -d, L + 0.6, 1.1, d + 0.4, '#a89a86'); k.box('plaster', 0.4, 0.6, -D - 2.4, L - 0.8, 3.2, D, c); k.box('dark', L / 2 - 1.1, 0.6, -2.42, 2.2, 2.5, 0.06, '#2a2220');
  const n = Math.max(3, Math.round(L / 3.6)); for (let i = 0; i <= n; i++) { const x = 0.3 + i * (L - 0.6) / n; cyl(k, 'plaster', x, 0.6, -0.3, 0.2, 3, i % 2 ? '#e6d2a0' : c2, 0.2, 14); k.box('plaster', x - 0.28, 3.45, -0.58, 0.56, 0.18, 0.56, c2); }
  k.box('plaster', -0.2, 3.6, -D - 2.6, L + 0.4, 0.3, D + 2.8, c2); k.box('plaster', 0, 3.9, -0.3, L, 0.7, 0.25, c); k.box('plaster', -0.1, 4.6, -0.34, L + 0.2, 0.12, 0.33, c2);
  const z = -D * 0.62 - 2.4; for (let i = 0; i < 5; i++) { const q = 4.6 - i * 0.8; k.box('plaster', L / 2 - q / 2, 3.9 + i * 1.05, z - q / 2, q, 0.95, q, i % 2 ? '#d9b04a' : '#e0a040'); k.box('plaster', L / 2 - q / 2 - 0.12, 4.8 + i * 1.05, z - q / 2 - 0.12, q + 0.24, 0.14, q + 0.24, c2); }
  const g = new THREE.SphereGeometry(0.75, 16, 10); g.translate(L / 2, 9.5, z); k.add('paint', g, '#d9b23a'); cyl(k, 'paint', L / 2, 10.1, z, 0.12, 0.9, '#d9b23a', 0.02, 10);
}

/** Water tower: a round tank, wider at its top, on a ring of pillars. H: height of its foot. */
export function watertower(k, b, h, { H = 12, c = '#d2c8b0', R = 0 } = {}) {
  const L = on(k, b.p[0], b.p[1], h), d = deep(b), x = L / 2, z = -d / 2, r = R || Math.min(L, d) / 2 - 0.3, n = 8;
  for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n; k.box('conc', x + Math.cos(a) * r * 0.6 - 0.25, -0.6, z + Math.sin(a) * r * 0.6 - 0.25, 0.5, H + 0.7, 0.5, c); }
  for (const y of [H * 0.35, H * 0.7]) cyl(k, 'conc', x, y, z, r * 0.66, 0.35, c, r * 0.66);
  cyl(k, 'conc', x, H, z, r * 0.62, 2, c, r); cyl(k, 'conc', x, H + 2, z, r, 2.6, c); cyl(k, 'conc', x, H + 4.6, z, r + 0.25, 0.25, '#8a8274'); cyl(k, 'conc', x, H + 4.85, z, r * 0.98, 0.8, c, r * 0.3);
}

/** Bridge of the railway over the road: this building is its head on one side, the girders reach W metres across to the other head. H: free height. In front of it the yellow and black frame that stops high lorries. */
export function railbridge(k, b, h, { H = 5, W = 12.6, c = '#8f8878' } = {}) {
  const L = on(k, b.p[0], b.p[1], h), d = deep(b); k.box('conc', 0, -0.6, -d, L, H + 0.6, d, c); for (let y = 0.5; y < H; y += 0.6) k.box('conc', -0.04, y, -d - 0.04, L + 0.08, 0.05, d + 0.08, '#6f695c');
  for (const x of [0.6, 5.2, L - 5.9, L - 1.3]) { k.box('metal', x, H, -0.8, 0.7, 1.5, W + 1.6, '#8a9094'); for (const y of [H, H + 1.42]) k.box('metal', x - 0.2, y, -0.8, 1.1, 0.08, W + 1.6, '#7a8084'); }
  k.box('conc', 0.2, H + 1.5, -d, L - 0.4, 0.3, W + 2 * d, '#a29d90'); for (const x of [0.2, L - 0.3]) { k.box('conc', x, H + 1.8, -d, 0.12, 0.9, W + 2 * d, '#b5b0a2'); }
  for (const x of [3, 4.7, L - 4.7, L - 3]) k.box('metal', x, H + 1.8, -d, 0.07, 0.16, W + 2 * d, '#7a6455');
  for (const z of [0.2, W - 0.5]) for (let i = 0; i < 8; i++) k.box('paint', -14, -0.3 + i * 0.6, z, 0.3, 0.6, 0.3, i % 2 ? '#c9982c' : '#2e2d2b'); for (let i = 0; i < 16; i++) k.box('paint', -14, 4.5, 0.2 + i * (W - 0.4) / 16, 0.3, 0.3, (W - 0.4) / 16, i % 2 ? '#c9982c' : '#2e2d2b');
}
