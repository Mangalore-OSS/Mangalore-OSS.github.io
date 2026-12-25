// The land north and west of the painted town (src/far.js ends 800 m from the first junction): ground, streets and trees up to Lalbagh and beyond, so that MG Road does not run into the sky. For computers. Heights: src/data/north.js, estimated.
import * as THREE from 'three';
import { canvas, rr, rnd, setSeed } from '../textures.js';
import { place } from '../reveal.js';
import { terrainHeight } from '../terrain.js';
import { covered } from '../route/ground.js';
import { around } from '../route/roads.js';
import { NORTH } from '../data/north.js';
import { SHIFT } from '../data/town.js';
import { BUILDINGS, PLACES } from './index.js';
import { townSoon } from '../far.town.js';

const E0 = -1200, N0 = 240, W = 1440, OLD = 800, ST = 20;
// side streets off the plain map, [width, e, n ...]
const LANES = [[6, -712, 1201, -760, 1330, -800, 1480], [6, -712, 1201, -640, 1230, -560, 1210], [5, -640, 890, -760, 870, -900, 850], [5, -636, 900, -560, 930, -470, 940], [5, -668, 1030, -600, 1050, -500, 1040], [5, -690, 1140, -790, 1120, -930, 1140], [5, -540, 640, -640, 600, -780, 590], [5, -760, 870, -780, 720, -780, 590, -760, 460], [5, -900, 850, -930, 1140]];
const inside = (e, n) => Math.abs(e) < OLD && n < OLD;

function picture() {
  const N = 1024, c = canvas(N), x = c.getContext('2d'), k = N / W, X = (e) => (e - E0) * k, Y = (n) => (N0 + W - n) * k; x.fillStyle = '#5d6340'; x.fillRect(0, 0, N, N);
  for (let i = 0; i < 3600; i++) { x.fillStyle = `hsla(${rr(28, 98)},${rr(18, 36)}%,${rr(18, 40)}%,.28)`; x.beginPath(); x.arc(rnd() * N, rnd() * N, rr(2, 17), 0, 7); x.fill(); }
  for (const b of NORTH) { x.strokeStyle = 'hsla(26,20%,44%,.8)'; x.lineWidth = 8 * k; x.beginPath(); for (let i = 0; i < b.p.length; i += 2) x[i ? 'lineTo' : 'moveTo'](X(b.p[i] + SHIFT[0]), Y(b.p[i + 1] + SHIFT[1])); x.closePath(); x.stroke(); }
  x.lineCap = x.lineJoin = 'round'; for (const [g, col] of [[4, '#8d7a62'], [0, '#8b857b']]) for (const [w, ...p] of LANES) { x.strokeStyle = col; x.lineWidth = (w + g) * k; x.beginPath(); for (let i = 0; i < p.length; i += 2) x[i ? 'lineTo' : 'moveTo'](X(p[i]), Y(p[i + 1])); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

/** Called once at the end of buildFar. cards(scene, kind, list, ratio): the far trees of src/far.js. */
export function buildNorth(root, cards) {
  setSeed(3141);
  { const m = W / ST, pos = [], uv = [], idx = []; for (let j = 0; j <= m; j++) for (let i = 0; i <= m; i++) { const e = E0 + i * ST, n = N0 + j * ST; pos.push(e, terrainHeight(e, n) - (Math.abs(e) <= OLD && n <= OLD ? 0.05 : 0), -n); uv.push(i / m, j / m); }
    for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) { const e = E0 + (i + 0.5) * ST, n = N0 + (j + 0.5) * ST; if (inside(e, n) || covered(e, n)) continue; const a = j * (m + 1) + i, b = a + 1, c = a + m + 1; idx.push(a, b, c, b, c + 1, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const M = new THREE.MeshStandardMaterial({ map: picture(), roughness: 0.96 }); M.userData = { macro: 0.7 }; root.add(place(new THREE.Mesh(g, M), 'far', { cast: false })); }
  // trees between the houses: in clumps, of uneven size, thinner on the red earth beside the street
  { const T = { broad: [], fine: [], banyan: [], palm: [] }, B = [...NORTH.map((b) => { const P = []; for (let i = 0; i < b.p.length; i += 2) P.push([b.p[i] + SHIFT[0], b.p[i + 1] + SHIFT[1]]); return P; }), ...BUILDINGS.filter((b) => b.p[0][1] > 90).map((b) => b.p)].map((P) => { const E = P.map((v) => v[0]), N = P.map((v) => v[1]); return [Math.min(...E) - 3, Math.max(...E) + 3, Math.min(...N) - 3, Math.max(...N) + 3]; }), yards = PLACES.flatMap((p) => (p.areas || []).map((a) => a.p)).filter((p) => p[0][1] > 90).map((P) => { const E = P.map((v) => v[0]), N = P.map((v) => v[1]); return [Math.min(...E) - 2, Math.max(...E) + 2, Math.min(...N) - 2, Math.max(...N) + 2]; }), known = PLACES.flatMap((p) => p.clear || []), hit = (L, e, n) => L.some(([a, b, c, d]) => e > a && e < b && n > c && n < d);
    for (let q = 0; q < 620; q++) { const ce = rr(-1150, -120), cn = rr(300, 1500), near = q % 3 === 0; for (let i = 0, m = Math.floor(rr(1, near ? 4 : 8)); i < m; i++) { const e = ce + rr(-13, 13), n = cn + rr(-13, 13); if (hit(B, e, n) || hit(yards, e, n) || known.some(([a, b, c]) => Math.hypot(a - e, b - n) < c) || (n < 790 && !covered(e, n) && Math.abs(e) < 790 && i % 2)) continue; const r = around(e, n)[0]; if (r && r.gap < 7) continue; const kind = ['broad', 'fine', 'banyan', 'palm', 'broad', 'palm'][Math.floor(rr(0, 5.99))], s = kind === 'palm' ? rr(11, 18) : rr(6, 16); T[kind].push({ e, n, h: terrainHeight(e, n) - 0.4, s, c: rr(0.6, 0.98) }); } }
    for (const k in T) if (T[k].length) cards(root, k, T[k], k === 'palm' ? 0.95 : 1.02).name = 'fartrees'; }
  // the hazy band of treetops all the way round goes along once somebody is far up MG Road, so that nobody walks through it
  const ring = root.getObjectByName('skyline'); if (ring) { ring.frustumCulled = false; ring.onBeforeRender = (_, __, cam) => { const n = Math.max(0, -cam.matrixWorld.elements[14] - 250); ring.matrixWorld.elements[12] = -0.36 * n; ring.matrixWorld.elements[14] = -n; }; }
  townSoon(root); // the town behind all streets, fetched once the page stands
}
