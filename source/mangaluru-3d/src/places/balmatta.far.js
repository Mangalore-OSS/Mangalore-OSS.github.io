// The land east of the painted town (src/far.js ends at e = 800): ground, streets, plain houses and trees beyond Collector's Gate Circle, so that the circle does not stand at the edge of the world. For computers; comes with balmatta.east.js.
// Only the streets are known: they are the lines of the open map (src/data/city.json). Soil, every house and every tree here is ESTIMATED and laid out by eye; heights are carried on from the last measured ones.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { canvas, pick, rr, rnd, setSeed } from '../textures.js';
import { place } from '../reveal.js';
import { terrainHeight } from '../terrain.js';
import { covered } from '../route/ground.js';
import { around } from '../route/roads.js';
import CITY from '../data/city.json' with { type: 'json' };

const E0 = 800, N0 = -900, W = 640, D = 1100, ST = 20;
/** Streets of the open map in this land: [width, [e, n], ...]. */
const LANES = Object.values(CITY.roads).flatMap((list, c) => list.map((r) => { const p = [[r[0] * 5, r[1] * 5]]; for (let i = 2; i < r.length; i += 2) p.push([p.at(-1)[0] + r[i] * 5, p.at(-1)[1] + r[i + 1] * 5]); return [[14, 9, 6][c] ?? 6, ...p]; })).filter(([, ...p]) => Math.max(...p.map((v) => v[0])) > E0 - 40 && Math.min(...p.map((v) => v[0])) < E0 + W && Math.max(...p.map((v) => v[1])) > N0 && Math.min(...p.map((v) => v[1])) < N0 + D);
/** Metres from a spot to the edge of the nearest street, and the heading of that street. */
function street(e, n) { let best = 1e9, a = 0; for (const [w, ...p] of LANES) for (let i = 1; i < p.length; i++) { const x = p[i][0] - p[i - 1][0], y = p[i][1] - p[i - 1][1], t = Math.max(0, Math.min(1, ((e - p[i - 1][0]) * x + (n - p[i - 1][1]) * y) / (x * x + y * y || 1))), d = Math.hypot(p[i - 1][0] + x * t - e, p[i - 1][1] + y * t - n) - w / 2; if (d < best) { best = d; a = Math.atan2(y, x); } } return [best, a]; }

function picture() {
  const N = 640, H = Math.round(N * D / W), c = canvas(N, H), x = c.getContext('2d'), k = N / W, X = (e) => (e - E0) * k, Y = (n) => (N0 + D - n) * k; x.fillStyle = '#5d6340'; x.fillRect(0, 0, N, H);
  for (let i = 0; i < 2200; i++) { x.fillStyle = `hsla(${rr(26, 92)},${rr(18, 34)}%,${rr(20, 42)}%,.3)`; x.beginPath(); x.arc(rnd() * N, rnd() * H, rr(2, 13), 0, 7); x.fill(); }
  x.lineCap = x.lineJoin = 'round'; for (const [g, col] of [[5, '#8d7a62'], [0, '#8b857b']]) for (const [w, ...p] of LANES) { x.strokeStyle = col; x.lineWidth = (w + g) * k; x.beginPath(); p.forEach((v, i) => x[i ? 'lineTo' : 'moveTo'](X(v[0]), Y(v[1]))); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const tint = (g, c) => { const q = new THREE.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([q.r, q.g, q.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };

/** Called once, when somebody comes near. */
export function buildEastLand(scene) {
  setSeed(8601); const root = new THREE.Group(); root.name = 'east land'; const free = (e, n, m) => !covered(e, n) && !((around(e, n)[0]?.gap ?? 99) < m);
  { const m = W / ST, q = D / ST, pos = [], uv = [], idx = []; for (let j = 0; j <= q; j++) for (let i = 0; i <= m; i++) { const e = E0 + i * ST, n = N0 + j * ST; pos.push(e, terrainHeight(e, n) - (i ? 0 : 0.05), -n); uv.push(i / m, j / q); }
    for (let j = 0; j < q; j++) for (let i = 0; i < m; i++) { if (covered(E0 + (i + 0.5) * ST, N0 + (j + 0.5) * ST)) continue; const a = j * (m + 1) + i, b = a + 1, c = a + m + 1; idx.push(a, b, c, b, c + 1, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); root.add(place(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: picture(), roughness: 0.96 })), 'far', { cast: false })); }
  const parts = [], taken = [];
  for (let q = 0; q < 900 && taken.length < 230; q++) {
    const e = rr(E0 + 60, E0 + W - 40), n = rr(N0 + 40, N0 + D - 40), [d, a] = street(e, n), w = rr(9, 17), t = rr(8, 13), r = Math.hypot(w, t) / 2; if (d < r + 2 || d > 60 || !free(e, n, r + 6) || taken.some((v) => Math.hypot(v[0] - e, v[1] - n) < v[2] + r + 1)) continue; taken.push([e, n, r]);
    const fl = pick([1, 1, 2, 2, 2, 3, 4]), h = 0.6 + fl * 3.2, y = terrainHeight(e, n), M = new THREE.Matrix4().makeRotationY(a).setPosition(e, y - 1, -n), add = (g, c) => { const v = g.index ? g.toNonIndexed() : g; v.deleteAttribute('uv'); parts.push(tint(v, c).applyMatrix4(M)); }, box = (x, yy, z, bw, bh, bd, c) => { const g = new THREE.BoxGeometry(bw, bh, bd); g.translate(x, yy + bh / 2, z); add(g, c); };
    box(0, 0, 0, w, h + 1, t, pick(['#d9d3c4', '#cfc6b4', '#e3dfd3', '#d3b9a6', '#c9cdc4', '#b9b2a4'])); for (let f = 0; f < fl; f++) box(0, 1.9 + f * 3.2, 0, w + 0.06, 1.2, t * 0.8, '#59605f');
    if (fl < 3 && rnd() < 0.6) { const g = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1, true); g.rotateY(Math.PI / 4); g.scale(w + 1.4, 2.4, t + 1.4); g.translate(0, h + 2.15, 0); add(g, pick(['#a0583f', '#94503a', '#a9654a'])); } else box(0, h + 1, 0, w + 0.5, 0.35, t + 0.5, '#8f897d');
  }
  if (parts.length) { const g = mergeGeometries(parts); root.add(place(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 })), 'far', { cast: false })); }
  { const crown = new THREE.IcosahedronGeometry(1, 2), P = crown.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), s = 1 + 0.16 * Math.sin(x * 5 + y * 3) * Math.cos(z * 4 - y * 5); P.setXYZ(i, x * s, y * s, z * s); } crown.computeVertexNormals(); const L = []; for (let q = 0; q < 560; q++) { const ce = rr(E0 + 10, E0 + W), cn = rr(N0, N0 + D); for (let i = 0, m = Math.floor(rr(1, 5)); i < m; i++) { const e = ce + rr(-12, 12), n = cn + rr(-12, 12); if (e < E0 + 4 || street(e, n)[0] < 4 || !free(e, n, 40) || taken.some((v) => Math.hypot(v[0] - e, v[1] - n) < v[2] + 3)) continue; L.push([e, n]); } }
    const I = new THREE.InstancedMesh(crown, new THREE.MeshStandardMaterial({ roughness: 1 }), L.length), M = new THREE.Matrix4(), C = new THREE.Color(); L.forEach(([e, n], i) => { const r = rr(2.6, 5); M.makeRotationY(rr(0, 6)).scale(new THREE.Vector3(r, r * rr(0.75, 1.05), r)).setPosition(e, terrainHeight(e, n) + r * rr(1, 1.7), -n); I.setMatrixAt(i, M); I.setColorAt(i, C.setHSL(rr(0.2, 0.31), rr(0.22, 0.38), rr(0.13, 0.22))); }); I.frustumCulled = false; I.name = 'fartrees'; if (L.length) root.add(place(I, 'far', { cast: false })); }
  scene.add(root);
  // the hazy band of treetops goes along to the east, so that nobody walks through it; the same trick as in hampan.far.js
  const ring = scene.getObjectByName('skyline'); if (ring) { const before = ring.onBeforeRender; let moved = false; ring.frustumCulled = false; ring.onBeforeRender = (a, b, cam) => { before?.(a, b, cam); const d = Math.max(0, cam.matrixWorld.elements[12] - 300), m = ring.matrixWorld.elements; if (d > 0 || moved) m[12] = -0.3 * m[14] + d; moved = d > 0; }; }
  return root;
}
