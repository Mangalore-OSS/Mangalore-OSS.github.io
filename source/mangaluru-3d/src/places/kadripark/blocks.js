// The paving of Kadri Park, painted by code: used by build.js and rails.js.
import * as THREE from 'three';
import { rr, pick, rnd, setSeed, getSeed } from '../../surfaces.js';
import { canvas } from '../../textures.js';

/** Two kinds of paving, drawn once in pale grey and coloured where they lie: six-sided blocks 26 cm wide, and slabs of 60 by 40 cm. */
export function blocks(k, kind) {
  const name = 'kadri' + kind; if (!k.mats || k.mats[name]) return name; const N = 512, c = canvas(N), x = c.getContext('2d'), was = getSeed(); setSeed(8829); x.fillStyle = '#5c5650'; x.fillRect(0, 0, N, N);
  const one = (P, X, Y) => { const g = Math.round(rr(196, 246)); x.fillStyle = `rgb(${g},${g - 3},${g - 8})`; x.beginPath(); P.forEach(([a, b], i) => (i ? x.lineTo(X + a, Y + b) : x.moveTo(X + a, Y + b))); x.fill(); x.strokeStyle = 'rgba(255,255,255,.2)'; x.lineWidth = 2; x.stroke(); }, twice = (P, X, Y, w, h) => { const s = getSeed(); for (const a of [0, X + w > N ? -N : 0]) for (const b of [0, Y + h > N ? -N : 0]) { setSeed(s); one(P, X + a, Y + b); } };
  if (kind === 'hex') { const w = N / 4, h = N / 6, q = 5; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) twice([[w / 2, q], [w - q, h / 2 + 2], [w - q, h * 1.5 - 2], [w / 2, h * 2 - q], [q, h * 1.5 - 2], [q, h / 2 + 2]], i * w + (j % 2) * w / 2, j * h * 1.5, w, h * 2); }
  else { const w = N / 3, h = N / 4, q = 3; for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) twice([[q, q], [w - q, q], [w - q, h - q], [q, h - q]], i * w + (j % 2) * w / 2, j * h, w, h); }
  for (let i = 0; i < 2600; i++) { x.fillStyle = pick(['rgba(60,48,38,.1)', 'rgba(255,250,240,.12)', 'rgba(90,74,60,.12)']); x.beginPath(); x.arc(rnd() * N, rnd() * N, rr(0.6, 3.4), 0, 7); x.fill(); }
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.wrapS = map.wrapT = THREE.RepeatWrapping; map.anisotropy = 8; if (kind === 'hex') map.repeat.set(1 / 1.04, 1 / 0.9); else map.repeat.set(1 / 1.8, 1 / 1.6); const bumpMap = new THREE.CanvasTexture(c); bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping; bumpMap.repeat.copy(map.repeat); const m = new THREE.MeshStandardMaterial({ map, bumpMap, bumpScale: 1.2, vertexColors: true, roughness: 0.92 }); m.userData = { macro: 0.55 }; k.mats[name] = m; setSeed(was); return name;
}
