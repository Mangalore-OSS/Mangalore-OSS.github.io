// The fences of the lanes: mats plaited from coconut leaves, hung over a pole and tied to rough stakes that stand in the mud.
import * as THREE from 'three';
import { canvas, rr, rnd, pick } from '../../textures.js';
import { place } from '../../reveal.js';
import { at, WATER, ROWS, POND } from './field.js';

/** Four mats one above the other. Each is half a coconut leaf: the rib runs along the middle, the leaflets go off slantwise and are plaited over and under each other, so the mat shows rows of slanting strips that change their direction. The tips hang loose at both edges. */
function picture() {
  const W = 1024, H = 1024, c = canvas(W, H), x = c.getContext('2d'), h = H / 4; x.lineCap = 'butt';
  const straw = ['#d8b57c', '#c79f66', '#e3c48f', '#b98c55', '#cda970', '#ddbd88', '#a97e4c'];
  for (let r = 0; r < 4; r++) {
    const y0 = r * h, rows = 8, rh = h / rows; x.save(); x.beginPath(); x.rect(0, y0, W, h); x.clip(); x.fillStyle = '#5a4229'; x.fillRect(0, y0, W, h);
    // loose tips first, the plait lies over them
    for (let i = 0; i < 150; i++) { const s = i % 2 ? 1 : -1, a = rr(-10, W), y = y0 + h / 2 + s * h * 0.26, l = rr(0.14, 0.25) * h, d = rr(-26, 26); x.strokeStyle = pick(straw); x.lineWidth = rr(4, 8); x.beginPath(); x.moveTo(a, y); x.quadraticCurveTo(a + d * 0.4, y + s * l * 0.6, a + d, y + s * l); x.stroke(); }
    for (let q = 1; q < rows - 1; q++) { const s = q % 2 ? 1 : -1, w = 17; for (let a = -40; a < W + 40; a += w) { const y = y0 + q * rh + rr(-1.5, 1.5), sl = s * rh * 0.95, col = pick(straw), z = w * rr(0.8, 0.95); x.fillStyle = col; x.beginPath(); x.moveTo(a, y - 1); x.lineTo(a + z, y - 1); x.lineTo(a + z + sl, y + rh + 1); x.lineTo(a + sl, y + rh + 1); x.closePath(); x.fill();
      const g = x.createLinearGradient(0, y, 0, y + rh); g.addColorStop(0, 'rgba(40,24,10,.5)'); g.addColorStop(0.22, 'rgba(40,24,10,0)'); g.addColorStop(0.75, 'rgba(255,240,205,.12)'); g.addColorStop(1, 'rgba(40,24,10,.45)'); x.fillStyle = g; x.fill(); x.strokeStyle = 'rgba(58,38,18,.55)'; x.lineWidth = 1.6; x.stroke(); x.strokeStyle = 'rgba(96,66,34,.4)'; x.lineWidth = 1; x.beginPath(); x.moveTo(a + z / 2, y); x.lineTo(a + z / 2 + sl, y + rh); x.stroke(); } }
    const mid = y0 + h / 2; x.strokeStyle = '#8a673c'; x.lineWidth = 11; x.beginPath(); x.moveTo(0, mid); x.lineTo(W, mid); x.stroke(); x.strokeStyle = '#c39d65'; x.lineWidth = 4; x.beginPath(); x.moveTo(0, mid - 2); x.lineTo(W, mid - 2); x.stroke();
    for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(60,42,24,${rr(0.04, 0.14)})`; x.beginPath(); x.ellipse(rr(0, W), y0 + rr(0, h), rr(20, 90), rr(8, 30), 0, 0, 7); x.fill(); } x.restore();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

export function matting(k, rows = ROWS) {
  const pos = [], uv = [], col = [], idx = [], NA = 9, NB = 12, c = new THREE.Color();
  for (const [r, v] of rows.entries()) for (let u = POND.u0 - 1 + rr(0, 1); u < POND.u1 - 3;) {
    const L = rr(1.9, 2.7), h = rr(0.6, 0.78), sag = rr(0.02, 0.16), wide = rr(0.1, 0.17), turn = rr(-0.07, 0.07), drop = [rr(0.62, 0.86), rr(0.62, 0.86)], tone = rr(0.72, 1.08) * (r % 2 ? 0.94 : 1), pic = Math.floor(rnd() * 4), b0 = pos.length / 3, flip = rnd() < 0.5, ph = rr(0, 6);
    for (let i = 0; i <= NA; i++) for (let j = 0; j <= NB; j++) {
      const a = i / NA, w = j / NB * 2 - 1, q = Math.abs(w), s = Math.sign(w), d = drop[s < 0 ? 0 : 1], curl = 0.05 * Math.sin(a * 8 + ph + w * 2.4) + 0.022 * Math.sin(a * 21 + ph * 2 + w * 4);
      const side = s * (wide * Math.min(1, q * 4) + 0.12 * q * q) + curl * q, y = WATER + h - sag * 4 * a * (1 - a) - d * Math.max(0, q - 0.1) * 1.05 + 0.05 * (1 - Math.min(1, q * 5)) + 0.03 * Math.sin(a * 14 + ph);
      const [e, n] = at(u + a * L * 1.05 + turn * w, v + side + (a - 0.5) * turn); pos.push(e, y, -n); uv.push(flip ? 1 - a : a, (3 - pic + 0.5 + w * 0.485) / 4);
      const wet = THREE.MathUtils.smoothstep(y - WATER, 0.02, 0.24); c.set('#ffffff').multiplyScalar(tone * (0.42 + 0.58 * wet) * (0.92 + 0.12 * Math.sin(a * 31 + ph))); if (wet < 1) c.lerp(new THREE.Color('#6b563a'), 0.35 * (1 - wet)); col.push(c.r, c.g, c.b);
      if (i < NA && j < NB) { const p = b0 + i * (NB + 1) + j, z = p + NB + 1; idx.push(p, z, p + 1, p + 1, z, z + 1); }
    }
    // pole inside, stakes on both sides, a cord of coir round them
    const p3 = (U, V, y) => { const [e, n] = at(U, V); return [e, WATER + y, -n]; }; k.frame();
    k.tube('paint', [p3(u - 0.2, v, h - 0.03), p3(u + L / 2, v, h - 0.05 - sag), p3(u + L + 0.2, v, h - 0.03)], 0.022, '#8d7350', 5, 0.016);
    for (const s of [-1, 1]) if (s > 0 || rnd() < 0.6) { const U = u + rr(0, 0.35) + (s < 0 ? L * 0.5 : 0), top = rr(0.85, 1.45), lean = rr(-0.12, 0.12), side = v + s * (wide + 0.1); k.tube('paint', [p3(U, side, -0.5), p3(U + lean * 0.4, side + rr(-0.03, 0.03), top * 0.5), p3(U + lean, side + rr(-0.08, 0.08), top)], rr(0.02, 0.034), pick(['#6d543a', '#5a432e', '#7f6547', '#4b3828']), 6, 0.016); }
    if (rnd() < 0.7) k.tube('dark', [p3(u, v + wide + 0.12, 0.44), p3(u + L / 2, v + wide + 0.17, 0.38), p3(u + L, v + wide + 0.12, 0.45)], 0.007, '#a48a5c', 4);
    u += L * rr(0.93, 1.0);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const t = picture(), m = new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 2.4, vertexColors: true, roughness: 0.92, side: THREE.DoubleSide }); m.userData = { macro: 0.35 };
  const mesh = place(new THREE.Mesh(g, m), 'street'); mesh.name = 'kambala-matting'; return mesh;
}
