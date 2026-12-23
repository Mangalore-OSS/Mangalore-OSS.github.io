import * as THREE from 'three';
import { Kit, box } from './kit.js';
import { sign, rr, rnd, pick, setSeed } from './textures.js';
import { shining } from './lampmap.js';
import { place } from './reveal.js';

const D = Math.PI / 180;
function gable(k, x0, x1, z0, z1, eave, ridge, mat, color, over = 0.5, t = 0.12) { // ridge runs along x
  const zm = (z0 + z1) / 2, half = (z1 - z0) / 2 + over, L = x1 - x0 + over * 2, slope = Math.atan2(ridge - eave, half - over), len = half / Math.cos(slope);
  for (const s of [1, -1]) { const g = box(L, t, len); if (mat === 'sheet') { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i), u.getY(i)); } g.translate(0, 0, s * len / 2); g.rotateX(s * slope); g.translate((x0 + x1) / 2, ridge, zm); k.add(mat, g, color); }
}
function window3(k, x, y, z, w, h, o = {}) { // recessed glazed window with frame
  k.box('dark', x, y, z - 0.18, w, h, 0.06, '#0d1114'); k.box('glass', x + 0.04, y + 0.04, z - 0.1, w - 0.08, h - 0.08, 0.02, o.glass || '#3d4a4c');
  const f = o.frame || '#4b3b30', t = 0.06; for (const [a, b, c, d] of [[x - t, y - t, w + 2 * t, t], [x - t, y + h, w + 2 * t, t], [x - t, y, t, h], [x + w, y, t, h], [x + w / 2 - t / 2, y, t, h]]) k.box('paint', a, b, z - 0.1, c, d, 0.16, f);
  if (o.shade) k.box('plaster', x - 0.25, y + h + 0.12, z - 0.02, w + 0.5, 0.09, 0.55, o.shade);
}
function ac(k, x, y, z) { k.box('paint', x, y, z, 0.85, 0.58, 0.32, '#d6d2c8'); k.box('dark', x + 0.06, y + 0.06, z + 0.325, 0.5, 0.46, 0.01, '#3c3d3c'); k.box('metal', x, y - 0.08, z, 0.85, 0.05, 0.4, '#6a6259'); }
function curtain(k, x, y, z, w, h, nx, ny) { k.box('glass', x, y, z - 0.1, w, h, 0.12, '#1d262e'); for (let i = 0; i <= nx; i++) k.box('paint', x + (w * i) / nx - 0.025, y, z, 0.05, h, 0.06, '#414a52'); for (let i = 0; i <= ny; i++) k.box('paint', x, y + (h * i) / ny - 0.025, z, w, 0.05, 0.06, '#414a52'); }
function cladding(k, x, y, z, w, h, nx, ny, color = '#b3bac0') { for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) k.box('clad', x + (w * i) / nx + 0.012, y + (h * j) / ny + 0.012, z, w / nx - 0.024, h / ny - 0.024, 0.05, new THREE.Color(color).multiplyScalar(0.92 + rnd() * 0.12)); k.box('dark', x, y, z - 0.04, w, h, 0.05, '#2b3036'); }
const side = (k, fn) => { const m = k.m.clone(); fn((ang, x, z) => { k.m = m.clone().multiply(new THREE.Matrix4().makeRotationY(ang).setPosition(x, 0, z)); }); k.m = m; };

/** Every sign, so the lights can be switched on at night. */
export const BOARDS = [];
export function board(scene, M, { w, h, px = 128, draw, layer = 'buildings', at, yaw = 0, pitch = 0, glow = 0, both = false }) {
  const t = sign(Math.round(w * px), Math.round(h * px), draw), m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.55, side: both ? THREE.DoubleSide : THREE.FrontSide, alphaTest: 0.4, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0 }); BOARDS.push({ m, k: glow || (layer === 'buildings' ? 0.8 : w * h > 20 ? 0.55 : w * h > 0.9 ? 0.4 : 0.04) });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); q.position.set(at[0], at[1], -at[2]); q.rotation.set(pitch, yaw, 0, 'YXZ'); q.userData.solid = 'board'; q.updateMatrix(); shining(q.matrix, -w / 2, -h / 2, 0, w, h, 0.8); scene.add(place(q, layer, { cast: false })); return q;
}
export const text = (x, s, px, py, size, color, font = 'Poppins, "Noto Sans Kannada", "Kannada Sangam MN", sans-serif', weight = 700, align = 'center') => { x.font = `${weight} ${size}px ${font}`; x.fillStyle = color; x.textAlign = align; x.textBaseline = 'middle'; x.fillText(s, px, py); };

export function* buildingSteps(scene, M) {
  setSeed(23);
  const k = new Kit(M);
  yield null; // ---------------------------------------------------------------- Sai Radha / Radha Medicals
  { const W = 16.6, Dp = 24, yaw = -4 * D, e = 9.5, n = 13.1, cream = '#b7b1a2'; // grey-beige panels; windows, bands and boards by sight lines (May 2025)
    k.frame(e, 0, n, yaw);
    k.box('paint', 0, 3.7, -Dp, W, 10.4, Dp, '#9f998b'); k.box('plaster', 0.6, -0.3, -Dp, W - 1.2, 4.1, Dp - 1.6, '#7f7a70');
    for (let x = 1.4; x < W; x += 2.05) k.box('paint', x, 9.05, 0.001, 0.02, 4.9, 0.013, '#8d877a'); for (let i = 0; i < 9; i++) k.box('paint', rr(0.4, W - 0.6), 9.1, 0, rr(0.05, 0.2), rr(0.6, 2), 0.0125, pick(['#a19c8f', '#9e988a', '#aca79b'])); // panel cladding: thin joints, only a faint run below a window here and there
    for (const y of [10.7, 12.4]) k.box('paint', 0, y, 0.001, W, 0.02, 0.013, '#8d877a');
    for (const y of [7.55, 8.1, 8.65]) { k.box('paint', -0.08, y, -Dp, W + 0.16, 0.12, Dp + 0.08, '#1f6e62'); }
    // shopfront
    k.box('glass', 0.9, 0.35, -1.55, W - 1.6, 3.2, 0.05, '#28363a'); for (const x of [0.9, 3.9, 6.2, 8.6, 11.2, 13.7, W - 0.8]) k.box('paint', x, 0, -1.55, 0.05, 3.6, 0.12, '#8d9492');
    for (let i = 0; i < 26; i++) k.box('paint', 1.2 + rnd() * (W - 2.6), 0.5 + Math.floor(rnd() * 4) * 0.62, -1.9, rr(0.3, 0.9), rr(0.2, 0.42), 0.16, pick(['#d9d4c4', '#b7533c', '#5d8f9c', '#e2c04e', '#7ea36a']));
    // Dark glass in large panes: dim shelves and tube lights behind it, the street's bikes and greenery mirrored in it (Street View -ZiVoV1C4Bvtp3DJNhueCw, May 2025, heading 15)
    { const at = (x, y, z) => { const p = new THREE.Vector3(x, y, z).applyMatrix4(k.m); return [p.x, p.y, -p.z]; }; board(scene, M, { w: W - 1.7, h: 3.1, px: 72, yaw, at: at(0.95 + (W - 1.7) / 2, 1.95, -1.485), glow: 0.9, draw(x, w, h) {
      const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#20302f'); g.addColorStop(0.45, '#27332f'); g.addColorStop(1, '#1b2320'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 9; i++) { x.fillStyle = `rgba(214,228,220,${rr(0.16, 0.4)})`; x.fillRect(w * (0.05 + i * 0.105), h * rr(0.05, 0.12), w * 0.06, h * 0.014); }
      for (const [a, b, o] of [[0.22, 0.44, 0.5], [0.46, 0.56, 0.85], [0.6, 0.84, 0.42]]) for (let r = 0; r < 5; r++) { const y = h * (0.3 + r * 0.125); x.fillStyle = `rgba(150,160,150,${0.4 * o})`; x.fillRect(w * a, y + h * 0.1, w * (b - a), h * 0.008); for (let q = w * a; q < w * b;) { const v = rr(4, 13), t = rr(0.05, 0.095) * h; x.globalAlpha = o * rr(0.35, 0.75); x.fillStyle = pick(['#c9c4b4', '#a34c3c', '#4f7c8c', '#b89a48', '#6c8d60', '#d5d8d4', '#7d5a86']); x.fillRect(q, y + h * 0.1 - t, v, t); q += v + rr(0, 3); } x.globalAlpha = 1; }
      x.fillStyle = '#8f2f58'; x.globalAlpha = 0.8; x.fillRect(w * 0.055, h * 0.1, w * 0.1, h * 0.3); x.globalAlpha = 1; x.fillStyle = '#2f7d55'; x.fillRect(w * 0.12, h * 0.6, w * 0.035, h * 0.09);
      for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(84,112,70,${rr(0.08, 0.22)})`; x.beginPath(); x.ellipse(w * rnd(), h * rr(0.02, 0.4), w * rr(0.02, 0.07), h * rr(0.05, 0.14), 0, 0, 7); x.fill(); }
      for (let i = 0; i < 13; i++) { const q = w * (0.2 + i * 0.058 + rr(-0.01, 0.01)), y = h * rr(0.5, 0.56), z = h * 0.075; x.fillStyle = 'rgba(8,10,11,.62)'; x.fillRect(q - z * 0.7, y - z * 1.2, z * 1.5, z); x.beginPath(); x.arc(q - z, y + z * 0.4, z * 0.75, 0, 7); x.arc(q + z, y + z * 0.4, z * 0.75, 0, 7); x.fill(); }
      x.fillStyle = 'rgba(190,200,196,.07)'; x.beginPath(); x.moveTo(w * 0.62, 0); x.lineTo(w * 0.78, 0); x.lineTo(w * 0.66, h); x.lineTo(w * 0.52, h); x.fill(); } }); }
    k.box('conc', -0.2, -0.4, -1.7, W + 0.4, 0.55, 3.2, '#a79d8c');
    for (const x of [0.2, 5.5, 11, 15.8]) k.box('plaster', x, 0, -0.55, 0.5, 3.8, 0.5, '#948b78');
    for (const [x, w] of [[2.65, 1.15], [7.4, 1.3], [10.9, 1.4]]) { k.box('paint', x - 0.12, 9.12, -0.02, w + 0.24, 1.4, 0.16, '#6b5a45'); window3(k, x, 9.24, 0.12, w, 1.16, { frame: '#5a4a3a', glass: '#7f9a98' }); const g = box(w, 0.9, 0.03); g.rotateX(-0.55); g.translate(x + w / 2, 9.78, 0.42); k.add('glass', g, '#8ea9a5'); }
    for (const [x, w] of [[2.65, 1.15], [5, 1.5], [6.6, 1.5], [8.2, 1.6], [12, 1.3]]) { window3(k, x, 12.4, 0.1, w, 1.05, { frame: '#5a4a3a', glass: '#51605f' }); const g = box(w, 0.75, 0.03); g.rotateX(-0.8); g.translate(x + w / 2, 13.2, 0.4); k.add('paint', g, '#a89478'); }
    side(k, (go) => { go(-Math.PI / 2, 0, -Dp); // west face: x runs from the back toward the road
      k.box('clad', 0.2, 0, 0.01, Dp - 5, 7.8, 0.05, '#8b8f8f'); for (let x = 2; x < Dp - 5; x += 2.4) k.box('dark', x, 0, 0.05, 0.03, 7.8, 0.02, '#5d605f');
      for (const x of [4, 9, 14, 18.5]) for (const y of [9.6, 12]) { window3(k, x, y, 0.1, 1.2, 1.15, { frame: '#5a4a3a', glass: '#566764' }); }
    });
    side(k, (go) => { go(Math.PI / 2, W, 0); k.box('paint', 0, 4.38, 0.02, 4.2, 2.95, 0.08, '#158c95'); for (const x of [2.2, 6.4, 10.8, 15.2]) for (const y of [9.3, 12.3]) { k.box('paint', x - 0.12, y - 0.1, 0.02, 1.34, 1.35, 0.14, '#6b5a45'); window3(k, x, y, 0.14, 1.1, 1.12, { frame: '#5a4a3a', glass: '#566764' }); } for (let x = 6; x < Dp - 2; x += 3.2) window3(k, x, 5.2, 0.1, 1.4, 1.3, { frame: '#5a4a3a', glass: '#566764' }); });
    // broad hipped roof with dark underside
    const o = 1.7, y0 = 14.15, v = [[-o, y0, o], [W + o, y0, o], [W + o, y0, -Dp - o], [-o, y0, -Dp - o], [W / 2, y0 + 3.1, -W / 2 + 0.5], [W / 2, y0 + 3.1, -Dp + W / 2 - 0.5]], q = [];
    const tri = (...a) => a.forEach((i) => q.push(...v[i])); tri(0, 1, 4); tri(1, 2, 5); tri(1, 5, 4); tri(2, 3, 5); tri(3, 0, 4); tri(3, 4, 5);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); g.computeVertexNormals(); const uv = []; for (let i = 0; i < q.length; i += 3) uv.push(q[i] + q[i + 2], q[i + 1] * 2); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); k.add('sheet', g, '#6e6a62');
    k.box('plaster', -o, y0 - 0.06, -Dp - o, W + 2 * o, 0.06, Dp + 2 * o, '#5c564c'); for (let x = -o; x < W + o; x += 0.62) k.box('paint', x, y0 - 0.2, -0.2, 0.09, 0.16, o + 0.15, '#4c463d'); k.box('paint', -o, y0 - 0.2, o - 0.04, W + 2 * o, 0.24, 0.06, '#57514a');
    const put = (x, y, z) => { const p = new THREE.Vector3(x, y, z).applyMatrix4(k.m); return [p.x, p.y, -p.z]; };
    board(scene, M, { w: 4.7, h: 2.2, at: put(3.65, 6.25, 0.14), yaw, draw(x, w, h) { // green garden panel
      x.fillStyle = '#3c9a41'; x.fillRect(0, 0, w, h); for (const [c, X, Y, a, b, r] of [['#a9bf3b', 0.2, 1, 0.3, 0.3, -0.3], ['#8fb83c', 0.55, 0.1, 0.24, 0.2, 0.2], ['#c3c94a', 0.86, 0.95, 0.3, 0.26, 0.1], ['#4fae4b', 0.45, 0.62, 0.22, 0.24, 0.5], ['#a9bf3b', 0.02, 0.2, 0.12, 0.2, 0]]) { x.fillStyle = c; x.beginPath(); x.ellipse(w * X, h * Y, w * a, h * b, r, 0, 7); x.fill(); } for (const [X, Y, r] of [[0.33, 0.35, 0.03], [0.7, 0.5, 0.045], [0.62, 0.78, 0.025], [0.12, 0.6, 0.03], [0.9, 0.3, 0.03]]) { x.fillStyle = '#d5d95e'; x.beginPath(); x.arc(w * X, h * Y, w * r, 0, 7); x.fill(); } x.fillStyle = 'rgba(20,50,24,.4)'; for (const X of [0.34, 0.67]) x.fillRect(w * X, 0, 3, h); } }); // three sheets of leaf pattern, green and yellow
    board(scene, M, { w: 9, h: 2.95, at: put(10.55, 5.86, 0.14), yaw, draw(x, w, h) {
      x.fillStyle = '#128b8f'; x.fillRect(0, 0, w, h); text(x, 'ರಾಧಾ ಮೆಡಿಕಲ್ಸ್', w * 0.36, h * 0.25, h * 0.2, '#eef6f2'); x.save(); x.scale(0.82, 1); text(x, 'RADHA MEDICALS', w * 0.53, h * 0.66, h * 0.37, '#f4f7f2', 'Impact, "Arial Narrow", sans-serif', 700); x.restore();
      x.translate(w * 0.94, h * 0.4); for (let i = 0; i < 8; i++) { x.rotate(Math.PI / 4); x.fillStyle = '#eef6f2'; x.beginPath(); x.ellipse(0, -h * 0.09, h * 0.025, h * 0.06, 0, 0, 7); x.fill(); } } });
    board(scene, M, { w: 5, h: 3.4, at: put(-0.14, 5.95, -2.6), yaw: yaw - Math.PI / 2, draw(x, w, h) {
      x.fillStyle = '#158c95'; x.fillRect(0, 0, w, h); const r = h * 0.29; x.translate(w * 0.5, h * 0.48); x.fillStyle = '#e8f1ec'; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); x.fillStyle = '#3e9a86'; x.beginPath(); x.arc(0, 0, r * 0.88, 0, 7); x.fill(); x.fillStyle = '#eef6f0'; x.fillRect(-r * 0.68, -r * 0.2, r * 1.36, r * 0.4); x.fillRect(-r * 0.2, -r * 0.68, r * 0.4, r * 1.36); } });
    board(scene, M, { w: 2.2, h: 2.2, at: put(W + 0.13, 5.9, -2.2), yaw: yaw + Math.PI / 2, draw(x, w, h) { x.fillStyle = '#158c95'; x.fillRect(0, 0, w, h); x.translate(w / 2, h / 2); const r = h * 0.44; x.fillStyle = '#e8f1ec'; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); x.fillStyle = '#158c95'; x.beginPath(); x.arc(0, 0, r * 0.86, 0, 7); x.fill(); x.fillStyle = '#eef6f0'; x.fillRect(-r * 0.62, -r * 0.2, r * 1.24, r * 0.4); x.fillRect(-r * 0.2, -r * 0.62, r * 0.4, r * 1.24); } });
    board(scene, M, { w: 5.4, h: 1, at: put(7.4, 11.65, 0.12), yaw, draw(x, w, h) { x.clearRect(0, 0, w, h); text(x, 'Sai Radha', w * 0.57, h * 0.52, h * 0.86, '#b3231c', 'Georgia, serif', 700); x.translate(w * 0.09, h * 0.5); for (let i = 0; i < 8; i++) { x.rotate(Math.PI / 4); x.fillStyle = '#eeeae0'; x.beginPath(); x.ellipse(0, -h * 0.26, h * 0.07, h * 0.18, 0, 0, 7); x.fill(); } } });
  }
  yield null; // ---------------------------------------------------------------- Mahendra Arcade, two towers over a shared podium
  const tower = (e, n, W, glassW, Dp, H, acs) => {
    k.frame(e, 0, n, -2.5 * D); const beige = '#cfc8bc';
    k.box('plaster', 0, 3.6, -Dp, W, H - 3.6, Dp, beige); k.box('plaster', 0.5, 0, -Dp, W - 0.5, 3.7, Dp - 2.4, '#8e8069');
    curtain(k, 0.1, 6.4, 0.25, glassW, H - 7.8, 6, 7); cladding(k, glassW + 0.1, 4.4, 0.08, W - glassW - 0.1, H - 5.6, 2, 8); cladding(k, 0, 4.3, 0.12, glassW + 0.1, 2.05, 5, 1, '#c5cbd0'); cladding(k, 0, H - 1.35, 0.14, W, 1.1, 7, 1, '#b9c2c9');
    k.box('plaster', -0.9, H - 0.25, -Dp, W + 1.6, 0.42, Dp + 1.9, '#9f978a'); k.box('plaster', -0.4, H + 0.15, -Dp + 0.4, W + 0.6, 0.8, Dp - 0.2, '#aea494');
    side(k, (go) => { go(Math.PI / 2, W, 0); // east face, x runs away from the road
      cladding(k, 0, 4.4, 0.02, 1.5, H - 5.6, 1, 8);
      for (let f = 0; f < 4; f++) { const y = 4.9 + f * (H - 5.4) / 4; k.box('plaster', 1.5, y - 0.95, 0, Dp - 1.6, 0.28, 0.12, '#a89d8a');
        for (let x = 2.4; x < Dp - 2; x += 3.4) { window3(k, x, y, 0.12, 1.9, 1.35, { frame: '#4a3b30', glass: '#39454a', shade: '#a89f8e' }); if (rnd() < acs * 0.62) ac(k, x + rr(-0.3, 1.1), y - rr(0.62, 0.95), 0.1); if (rnd() < 0.14) k.box('paint', x + 2, y, 0.1, 0.1, rr(0.7, 1.2), 0.7, pick(['#cfd6da', '#4a7a9c', '#b5432f'])); } } });
    side(k, (go) => { go(-Math.PI / 2, 0, -Dp); for (let f = 0; f < 4; f++) for (let x = 2; x < Dp - 2; x += 3.4) window3(k, x, 4.9 + f * (H - 5.4) / 4, 0.12, 1.9, 1.35, { shade: '#a89f8e' }); });
    k.box('glass', 0.6, 0.5, -2.3, W - 1.2, 2.9, 0.05, '#20282c'); for (let x = 0.6; x < W; x += 1.55) k.box('paint', x, 0, -2.3, 0.07, 3.6, 0.12, '#77736a'); k.box('conc', -0.4, -0.3, -2.6, W + 0.8, 0.75, 2.4, '#9b9284');
    for (const x of [0.1, W / 2, W - 0.45]) k.box('plaster', x, 0, -0.5, 0.42, 3.7, 0.42, '#9b8d72');
  };
  tower(-29, 13.6, 9.7, 7.2, 27, 15.6, 0.55); tower(-12.2, 12.6, 9.6, 7.9, 34, 16.4, 0.6);
  k.frame(-19.4, 0, 17, -2.5 * D); k.box('plaster', 0, 0, -20, 7.3, 13.6, 20, '#c6beb0'); for (let f = 0; f < 4; f++) for (const x of [0.8, 4]) window3(k, x, 1.2 + f * 3.1, 0.12, 2, 1.4, { shade: '#a89f8e' });
  k.frame(-12.2, 0, 12.6, -2.5 * D); k.box('paint', -1.6, 3.35, 0.2, 11.6, 0.95, 0.35, '#c8161d'); k.box('paint', 9.65, 3.35, -4.8, 0.35, 0.95, 5.3, '#c8161d');
  const lbl = (at, w, h, yaw, fn) => board(scene, M, { w, h, at, yaw, draw: fn });
  const onM = (x, y, z) => { const p = new THREE.Vector3(x, y, z).applyMatrix4(k.m); return [p.x, p.y, -p.z]; };
  for (const [x, s] of [[2.55, 'ವಿ'], [3.75, 'Vi'], [8.6, 'ವಿ']]) lbl(onM(x, 3.84, 0.565), 1.15, 0.72, -2.5 * D, (c, w, h) => { c.fillStyle = '#c8161d'; c.fillRect(0, 0, w, h); text(c, s, w / 2, h * 0.54, h * 0.8, '#fff'); c.fillStyle = '#f2c230'; c.beginPath(); c.arc(w * 0.78, h * 0.26, h * 0.07, 0, 7); c.fill(); });
  for (const x of [2.8, 5.2]) lbl(onM(x, 2.33, -2.2), 2.05, 1.25, -2.5 * D, (c, w, h) => { c.fillStyle = '#a3161c'; c.fillRect(0, 0, w, h); c.fillStyle = '#d98a2b'; c.beginPath(); c.ellipse(w * 0.62, h * 0.55, w * 0.26, h * 0.46, 0.4, 0, 7); c.fill(); c.fillStyle = '#c8161d'; c.beginPath(); c.arc(w * 0.72, h * 0.5, h * 0.3, 0, 7); c.fill(); c.fillStyle = '#2a2224'; c.fillRect(w * 0.1, h * 0.3, w * 0.34, h * 0.22); text(c, 'Vi', w * 0.72, h * 0.5, h * 0.3, '#f4e9d8'); text(c, 'RECHARGE · SIM · BILL', w * 0.34, h * 0.78, h * 0.085, '#f4e9d8'); });
  lbl(onM(4.35, 4.72, 0.3), 3.6, 0.6, -2.5 * D, (c, w, h) => { c.clearRect(0, 0, w, h); text(c, 'ಮಹೇಂದ್ರ ಆರ್ಕೇಡ್', w / 2, h / 2, h * 0.76, '#20242a'); });
  yield null; // west tower: three lines on the panel, closed ground floor with two poster windows, entrance and steps at its right end (seen from (-20.4, -1), heading 310)
  k.frame(-29, 0, 13.6, -2.5 * D); lbl(onM(3.35, 5.2, 0.19), 5.9, 1.75, -2.5 * D, (c, w, h) => { c.clearRect(0, 0, w, h); text(c, 'ಜನತಾ ಕನ್‌ಸ್ಟ್ರಕ್ಷನ್ ಕಂ.', w / 2, h * 0.17, h * 0.2, '#8e2a2c'); text(c, 'JANATA CONSTRUCTION CO.', w / 2, h * 0.47, h * 0.18, '#a02a2c', 'Georgia, serif', 700); text(c, 'MAHENDRA ARCADE', w / 2, h * 0.78, h * 0.23, '#1c1d20', 'Georgia, serif', 700); });
  k.box('plaster', 0, 0, -2.25, 6.95, 3.95, 2.2, '#9d8d78'); for (const x of [1.7, 4.3]) { k.box('dark', x - 0.06, 1.62, -0.04, 2.12, 2.02, 0.03, '#2b2c2e'); lbl(onM(x + 1, 2.63, 0.012), 2, 1.9, -2.5 * D, (c, w, h) => { for (let i = 0; i < 3; i++) { const X = w * i / 3, g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2f7fb4'); g.addColorStop(0.5, '#a9cbd8'); g.addColorStop(1, '#3a6fa0'); c.fillStyle = g; c.fillRect(X + w * 0.01, 0, w / 3 - w * 0.02, h); c.fillStyle = '#d9d2c2'; for (let q = 0; q < 3; q++) c.fillRect(X + w * (0.04 + q * 0.085), h * (0.62 - 0.12 * ((q + i) % 3)), w * 0.075, h * (0.2 + 0.12 * ((q + i) % 3))); c.fillStyle = '#5a7f4a'; c.fillRect(X + w * 0.01, h * 0.8, w / 3 - w * 0.02, h * 0.06); c.fillStyle = '#e9d25a'; c.fillRect(X + w * 0.05, h * 0.07, w * 0.2, h * 0.05); } }); k.box('plaster', x - 0.1, 1.48, 0, 2.2, 0.1, 0.12, '#84765f'); }
  for (let i = 0; i < 4; i++) k.box('conc', 7.05, -0.1, 0.1 + i * 0.3, 2.6, 0.72 - i * 0.17, 0.31, '#8d8478'); for (const x of [7.1, 9.55]) k.tube('metal', [[x, 0.7, 0], [x, 1.55, 0], [x, 1, 1.25], [x, 0.1, 1.25]], 0.022, '#4f4a45', 5);
  yield null; // ---------------------------------------------------------------- Sridhar, set back behind the yard
  k.frame(-0.6, 0, 33, -2 * D); k.box('plaster', 0, 0, -16, 10.2, 7.6, 16, '#d8dad6'); k.box('plaster', -0.4, 3.35, -0.2, 11, 0.24, 1.8, '#e4e5e0'); k.box('plaster', -0.4, 6.7, -0.4, 11, 0.28, 1.5, '#dcdcd6'); k.box('plaster', 1, 7.6, -14, 8, 1.6, 12, '#c4c4bd');
  for (let f = 0; f < 2; f++) for (let i = 0; i < 3; i++) if (!(f === 0 && i === 2)) window3(k, 0.7 + i * 3.1, 1.1 + f * 3.3, 0.12, 2.5, 1.55, { frame: '#dfe0dc', glass: '#1f5f86' }); k.box('dark', 6.9, 0, 0.02, 2.6, 2.7, 0.05, '#2a2c2e');
  for (let x = 0; x <= 8; x += 1) k.box('metal', 1 + x, 9.2, -1.6, 0.05, 2.5, 0.05, '#4e4a45'); for (let y = 0; y < 5; y++) k.box('metal', 1, 9.3 + y * 0.6, -1.6, 8, 0.04, 0.04, '#4e4a45');
  lbl([4.6, 6.4, 31.2], 2.6, 0.42, -2 * D, (c, w, h) => { c.fillStyle = '#e4e5e0'; c.fillRect(0, 0, w, h); text(c, 'SRIDHAR', w / 2, h * 0.55, h * 0.7, '#22303c'); });
  yield null; // ---------------------------------------------------------------- South side: hostel, brick shed and terraces above Gate 7
  const block = (e, n, yaw, W, Dp, H, base, wallC, bandC, bal, flat) => { k.frame(e, base, n, yaw); k.box('plaster', 0, 0, -Dp, W, H, Dp, wallC); const F = Math.round(H / 3.3); for (let f = 0; f < F; f++) { const y = f * 3.3; k.box('plaster', -0.12, y + 2.85, -Dp - 0.1, W + 0.24, 0.42, Dp + 0.3, bandC);
    for (let x = 1; x < W - 1.8; x += 3) { window3(k, x, y + 0.95, 0.12, 1.7, 1.45, { frame: '#5d5148', glass: '#36424a', shade: bandC }); if (bal && Math.round(x) % 2) k.box('plaster', x - 0.2, y, 0, 2.1, 0.95, 1, wallC); }
    for (const s of [0, 1]) side(k, (go) => { go(s ? Math.PI / 2 : -Math.PI / 2, s ? W : 0, s ? 0 : -Dp); for (let x = 1.4; x < Dp - 1.8; x += 3.2) window3(k, x, y + 0.95, 0.12, 1.6, 1.4, { frame: '#5d5148', shade: bandC }); }); }
    gable(k, 0, W, -Dp, 0, H + 0.4, H + 3, 'tile', '#e9ded2', 0.9); };
  yield null; // the cream and the tan block behind the wall, the kiosk and the yellow shop house: src/places/junction.build.js
  { k.frame(32, 9, -52, 2.82); k.box('plaster', 0, 0, -12, 26, 3.6, 12, '#6d5a4e'); const g = box(28, 0.1, 14.6); g.rotateX(-0.2); g.translate(13, 5, -6); k.add('sheet', g, '#5d5650'); } // long low shed under a dark sheet roof
  block(-3, 17.5 + 40, 0, 26, 14, 12, 0, '#cfd3d4', '#a9b2b6', false); // the invented red block at (-116, -13) is gone: the ITI's own buildings stand there (src/places/aloysius.iti.js)
  k.frame(-2.8, 7, -34, 3.2); k.box('laterite', 0, 0, -4.6, 4.2, 4.6, 4.6); { const g = box(5.4, 0.1, 6); g.rotateZ(0.12); g.translate(2.1, 4.95, -2.3); k.add('sheet', g, '#8d877c'); }
  k.frame(7.4, 7, -34.4, 3.2); for (let x = 0; x <= 9; x += 2.25) { k.tube('metal', [[x, 0, 0], [x, 3.3, 0]], 0.05, '#4c443c'); k.tube('metal', [[x, 0, -5], [x, 3.9, -5]], 0.05, '#4c443c'); } { const g = box(10, 0.08, 6.4); g.rotateX(0.11); g.translate(4.5, 3.7, -2.5); k.add('sheet', g, '#77706a'); } k.box('laterite', 0, 0, -5.4, 9.4, 2.4, 0.4); k.box('plaster', 1, 0, -4.8, 6, 2.6, 3.4, '#8a6f5d');
  yield* k.steps(scene, 'buildings');
}
/** All of it at once. buildingSteps is the same with places to pause. */
export function buildBuildings(scene, M) { for (const _ of buildingSteps(scene, M)) void _; }
