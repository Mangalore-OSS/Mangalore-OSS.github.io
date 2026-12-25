// Draws the far town (src/data/town.far.js): plain houses with window rows from a picture, hipped tile roofs, flat roofs with parapet, stair room and tanks, sheet roofs on posts, palms and trees as cards, the land under them, and the hazy band at the end of the view.
// Cost: houses are merged into squares of SQ metres, one draw call each; one more for all trees, one for the land. No shadows. In each square the small things stand last in the list and are left out with distance.
import * as THREE from 'three';
import { place, AIR, clock } from './reveal.js';
import { canvas, getSeed, setSeed } from './textures.js';
import { LEAN } from './lean.js';
import { roads } from './route/roads.js';
import { layout, land, grain, inland, dice, STREETS, STEP, WATER, NEW } from './data/town.far.js';

const SQ = 360, SEEN = 880 /* metres from the nearest of our streets: beyond that nobody sees it, the band of haze stands before it */, NEAR = 270 /* up to here with roof things */, MID = 600 /* and from here on without the smallest houses */;
const LAND = [-1920, 1720, -2760, 2160];
let seed = 7; const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }, rr = (a, b) => a + (b - a) * rnd(); // a run of its own: the town may come at any moment and must not move anybody else's dice
/** Lets the page breathe: goes on for `ms`, then waits for a quiet moment. */
const easy = (ms) => { let t = performance.now(); return async () => { if (performance.now() - t < ms) return; await new Promise((r) => { (window.requestIdleCallback || ((f) => setTimeout(f, 30)))(r, { timeout: 120 }); }); t = performance.now(); }; };

// ---- walls and roofs: eight pictures of 12.4 m, four windows wide and four storeys high. Colour takes the colour of the wall, alpha says where glass is
const PX = 256, C = PX / 4, LAYERS = 8;
function faces() {
  const data = new Uint8Array(PX * PX * 4 * LAYERS);
  for (let L = 0; L < LAYERS; L++) {
    const c = canvas(PX), x = c.getContext('2d', { willReadFrequently: true }), glass = []; x.fillStyle = '#fff'; x.fillRect(0, 0, PX, PX);
    for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(${90 + rnd() * 60 | 0},${84 + rnd() * 50 | 0},70,${(rnd() * 0.07).toFixed(3)})`; x.fillRect(rnd() * PX, rnd() * PX, rr(2, 26), rr(6, 60)); } // rain marks
    const rect = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); }, pane = (a, b, w, h) => { rect(a - 2, b - 2, w + 4, h + 4, '#cfcac0'); rect(a, b, w, h, ['#2d363b', '#39454a', '#262c30', '#465258'][Math.floor(rnd() * 4)]); glass.push([a, b, w, h]); rect(a + w / 2 - 1, b, 2, h, '#8d8a82'); };
    if (L < 6) for (let f = 0; f < 4; f++) { const y = f * C; if (L !== 4) rect(0, y, PX, 3, '#c9c3b8'); // y grows downwards: the ceiling is at the top of a storey
      for (let b = 0; b < 4; b++) { const X = b * C, q = rnd();
        if (L === 0) { pane(X + 17, y + 20, 30, 25); rect(X + 13, y + 14, 38, 4, '#a49d92'); if (q < 0.2) rect(X + 50, y + 36, 11, 9, '#ddd9cf'); }
        else if (L === 1) { if (b % 2) pane(X + 18, y + 20, 27, 25); else { rect(X + 4, y + 8, 56, 52, '#8f8a82'); rect(X + 4, y + 8, 56, 10, '#5d5953'); pane(X + 12, y + 20, 22, 36); rect(X + 2, y + 40, 60, 20, '#e4dfd5'); for (let k = 0; k < 9; k++) rect(X + 6 + k * 6, y + 43, 2, 14, '#a9a398'); } }
        else if (L === 2) { if (q < 0.45) { rect(X + 6, y + 18, 52, 42, '#9aa0a0'); for (let k = 0; k < 7; k++) rect(X + 6, y + 22 + k * 6, 52, 1, '#767b7b'); } else { rect(X + 6, y + 18, 52, 42, '#55504a'); glass.push([X + 8, y + 24, 48, 30]); } rect(X + 3, y + 8, 58, 9, ['#b98d5e', '#7fa0ac', '#c9b26a', '#a8685a'][Math.floor(rnd() * 4)]); }
        else if (L === 3) { rect(X, y + 18, C, 28, '#33434b'); glass.push([X, y + 18, C, 28]); rect(X, y + 18, 3, 28, '#d5d2ca'); rect(X, y + 46, C, 3, '#b5b0a6'); }
        else if (L === 4) { rect(X + 5, y + 9, 54, 46, '#4a4641'); rect(X, y, C, 8, '#b7b1a6'); rect(X, y, 6, C, '#c2bcb0'); if (q < 0.4) rect(X + 6, y + 30, 53, 26, '#b56f52'); } // a frame that was never finished
        else if (q < 0.72) { rect(X + 20, y + 19, 24, 30, '#7d6650'); rect(X + 31, y + 19, 2, 30, '#4c3e31'); rect(X + 16, y + 14, 32, 4, '#9b9284'); if (q < 0.3) { rect(X + 22, y + 21, 20, 26, '#30363a'); glass.push([X + 22, y + 21, 20, 26]); } } } }
    else if (L === 6) { rect(0, 0, PX, PX, '#f1ebe4'); for (let j = 0; j < 32; j++) { rect(0, j * 8, PX, 2, '#a99f96'); for (let i = 0; i < 26; i++) rect(rnd() * PX, j * 8 + 2, rr(3, 16), 6, `rgba(${rnd() < 0.5 ? '60,50,44' : '255,230,205'},${(rnd() * 0.22).toFixed(2)})`); } }
    else for (let i = 0; i < 160; i++) { x.fillStyle = `rgba(${rnd() < 0.6 ? '50,48,44' : '235,230,220'},${(rnd() * 0.12).toFixed(2)})`; x.beginPath(); x.arc(rnd() * PX, rnd() * PX, rr(3, 26), 0, 7); x.fill(); }
    const im = x.getImageData(0, 0, PX, PX).data, o = L * PX * PX * 4; for (let j = 0; j < PX; j++) for (let i = 0; i < PX; i++) { const s = (j * PX + i) * 4, t = o + ((PX - 1 - j) * PX + i) * 4; for (let k = 0; k < 3; k++) data[t + k] = im[s + k]; data[t + 3] = 0; }
    for (const [a, b, w, h] of glass) for (let j = Math.max(0, b | 0); j < Math.min(PX, b + h); j++) for (let i = Math.max(0, a | 0); i < Math.min(PX, a + w); i++) data[o + ((PX - 1 - j) * PX + i) * 4 + 3] = 255;
  }
  const t = new THREE.DataArrayTexture(data, PX, PX, LAYERS); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
const BAY = 3.1, IN = { value: 0 }; // metres of one window and one storey; how far the town has come out
const appear = (sh) => { sh.uniforms.uIn = IN; sh.fragmentShader = 'uniform float uIn;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n if(uIn<1.&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>=uIn) discard;'); };
function wallMaterial() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, side: THREE.DoubleSide }), T = { value: faces() }; m.userData = { key: 'fartown', macro: 0.3, patch(sh) {
    sh.uniforms.uFaces = T; appear(sh); sh.vertexShader = 'attribute vec4 lay; varying vec2 vF; varying vec2 vL;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vF=uv; vL=lay.xy;');
    sh.fragmentShader = 'uniform mediump sampler2DArray uFaces; varying vec2 vF; varying vec2 vL; float ftH(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      vec4 ft=texture(uFaces,vec3(vF,floor(vL.x+.5))); diffuseColor.rgb=mix(diffuseColor.rgb*ft.rgb,ft.rgb,ft.a);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,.2,ft.a);')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      if(uNight>.02&&ft.a>.01){ vec2 id=floor(vF*4.), w=fwidth(vF*4.); float r=ftH(id+vL.y*3.7), on=mix(step(.9,r),.07,smoothstep(.5,1.4,max(w.x,w.y))); /* one window in ten */
        totalEmissiveRadiance+=ft.a*on*uNight*mix(vec3(1.,.62,.28),vec3(.78,.9,1.),step(.62,ftH(id.yx+vL.y)))*.8; }`); } }; return m;
}

// ---- one square of houses
class Mesh4 { // corners and triangles, in growing lists
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; this.l = []; this.parts = [[], [], []]; this.k = 0; }
  v(e, h, n, N, C, u, w, L, s) { this.p.push(e, h, -n); this.n.push(N[0] * 127, N[1] * 127, N[2] * 127, 0); this.c.push(C.r * 255, C.g * 255, C.b * 255, 255); this.u.push(u, w); this.l.push(L, s, 0, 0); return this.p.length / 3 - 1; }
  tri(...a) { this.parts[this.k].push(...a); }
  quad(a, b, c, d) { this.parts[this.k].push(a, b, c, a, c, d); }
  /** Upright piece of wall from a to b. u0: windows from the corner, top: height of the line the storeys hang from. */
  wall(a, b, y0, y1, C, L, s, top, u0 = 0) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, N = [(b[1] - a[1]) / d, 0, (b[0] - a[0]) / d], bays = Math.max(1, Math.round(d / BAY)) / 4, g = (y) => (y - top) / BAY / 4, i = this.v(a[0], y0, a[1], N, C, u0, g(y0), L, s); this.v(b[0], y0, b[1], N, C, u0 + bays, g(y0), L, s); this.v(b[0], y1, b[1], N, C, u0 + bays, g(y1), L, s); this.v(a[0], y1, a[1], N, C, u0, g(y1), L, s); this.quad(i, i + 1, i + 2, i + 3); }
  lid(p, y, C, L = 7, s = 0) { const i = this.p.length / 3; for (const [e, n] of p) this.v(e, y, n, [0, 1, 0], C, e / 12, n / 12, L, s); if (p.length === 4) this.quad(i, i + 1, i + 2, i + 3); else for (const t of THREE.ShapeUtils.triangulateShape(p.map((q) => new THREE.Vector2(...q)), [])) this.tri(...t.map((k) => i + k)); }
  box(e, n, y, w, h, d, f, C) { const g = [-f[1], f[0]], p = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [e + f[0] * i * w / 2 + g[0] * j * d / 2, n + f[1] * i * w / 2 + g[1] * j * d / 2]); p.forEach((a, i) => this.wall(a, p[(i + 1) % 4], y, y + h, C, 7, 0, y)); this.lid(p, y + h, C); }
  /** Hipped or gabled roof over a rectangle. rise: metres up for each metre in, out: overhang, hip: 1 slanting ends, 0 upright gables. */
  roof(q, y, rise, out, hip, C, L) {
    const a = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]), b = Math.hypot(q[2][0] - q[1][0], q[2][1] - q[1][1]), p = a >= b ? q : [q[1], q[2], q[3], q[0]], [l, w] = a >= b ? [a, b] : [b, a], f = [(p[1][0] - p[0][0]) / l, (p[1][1] - p[0][1]) / l], g = [-f[1], f[0]], c = [0, 1].map((k) => (p[0][k] + p[1][k] + p[2][k] + p[3][k]) / 4), H = w / 2 + out, K = l / 2 + out, up = H * rise, r = Math.max(0, K - (hip ? H * 0.95 : 0)), at = (s, t) => [c[0] + f[0] * s + g[0] * t, c[1] + f[1] * s + g[1] * t], k = 1 / Math.hypot(1, rise), slope = Math.hypot(H, up) / 12.4;
    for (const s of [1, -1]) { const M = [-g[0] * s * rise * k, k, g[1] * s * rise * k], A = at(-K * s, -H * s), B = at(K * s, -H * s), R = at(r * s, 0), S = at(-r * s, 0), i = this.v(A[0], y, A[1], M, C, 0, 0, L, 0); this.v(B[0], y, B[1], M, C, 2 * K / 12.4, 0, L, 0); this.v(R[0], y + up, R[1], M, C, (K + r) / 12.4, slope, L, 0); this.v(S[0], y + up, S[1], M, C, (K - r) / 12.4, slope, L, 0); this.quad(i, i + 1, i + 2, i + 3);
      const e1 = B, e2 = at(K * s, H * s), Q = hip ? [f[0] * s * rise * k, k, -f[1] * s * rise * k] : [f[0] * s, 0, -f[1] * s], j = this.v(e1[0], y, e1[1], Q, C, 0, 0, L, 0); this.v(e2[0], y, e2[1], Q, C, 2 * H / 12.4, 0, L, 0); this.v(R[0], y + up, R[1], Q, C, H / 12.4, slope, L, 0); this.tri(j, j + 1, j + 2); }
  }
  build() { const g = new THREE.BufferGeometry(), n = this.p.length / 3, all = this.parts.flat(), at = (A, a, z, norm) => new THREE.BufferAttribute(A.from(a), z, norm); g.setAttribute('position', at(Float32Array, this.p, 3)); g.setAttribute('normal', at(Int8Array, this.n, 4, true)); g.setAttribute('color', at(Uint8Array, this.c, 4, true)); g.setAttribute('uv', at(Float32Array, this.u, 2)); g.setAttribute('lay', at(Uint8Array, this.l, 4)); g.setIndex(at(n < 65536 ? Uint16Array : Uint32Array, all, 1)); g.computeBoundingSphere(); g.computeBoundingBox(); return { g, ends: [this.parts[0].length, this.parts[0].length + this.parts[1].length, all.length] }; }
}
/** The rectangle round an outline, along its longest side, if the outline nearly fills it; else null. */
function rectOf(p, area) { if (p.length === 4) return p; let best = [0]; p.forEach((a, i) => { const b = p[(i + 1) % p.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d > best[0]) best = [d, (b[0] - a[0]) / d, (b[1] - a[1]) / d]; }); const [, x, y] = best, S = p.map((v) => v[0] * x + v[1] * y), T = p.map((v) => v[1] * x - v[0] * y), a = Math.min(...S), b = Math.max(...S), c = Math.min(...T), d = Math.max(...T); return area / ((b - a) * (d - c)) > 0.8 ? [[a, c], [b, c], [b, d], [a, d]].map(([s, t]) => [x * s - y * t, y * s + x * t]) : null; }
const col = new THREE.Color(), tone = (c, k) => col.set(c).multiplyScalar(k).clone();
/** full: near enough to one of our streets that somebody may see its roof things. */
function house(M, h, full) {
  const { p, e, n, top } = h, W = tone(h.wall, 0.74 + 0.2 * dice(e, n, 50)), R = tone(h.roof, 0.7 + 0.25 * dice(e, n, 51)), s = Math.floor(h.seed * 255), rect = h.tile ? rectOf(p, h.area) : null, up = rect ? 0 : 0.55 + 0.4 * dice(e, n, 52);
  M.k = h.l === 1 && h.area < 130 ? 1 : 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; M.wall(a, b, h.base, top + up, W, h.face, s, top, Math.floor(dice(a[0], a[1], 53) * 4) / 4); });
  if (rect) { M.roof(rect, top - 0.12, 0.5, 0.7, dice(e, n, 54) < 0.6, R, 6); return; } M.lid(p, top, R, 7, 0); if (!full) return; M.k = 2;
  const r = Math.sqrt(h.area), i0 = p.reduce((m, a, i) => { const b = p[(i + 1) % p.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]); return d > m[0] ? [d, [(b[0] - a[0]) / d, (b[1] - a[1]) / d]] : m; }, [0, [1, 0]]), f = i0[1], q = (k, m) => (dice(e, n, k) - 0.5) * m;
  if (h.sheet && p.length === 4) { const C = tone(h.sheet, 0.8), g = p.map((v) => [e + (v[0] - e) * 0.9, n + (v[1] - n) * 0.9]); for (const v of g) M.box(v[0], v[1], top, 0.18, 2.3, 0.18, f, tone('#6a655d', 0.8)); M.roof(p, top + 2.3, 0.2, 0.2, 0, C, 7); return; }
  if (h.area > 55) { M.box(e + q(60, r * 0.4), n + q(61, r * 0.4), top, 3.2, 2.5, 3.6, f, W); const m = 1 + Math.floor(dice(e, n, 62) * 2.6); for (let i = 0; i < m; i++) M.box(e + q(63 + i, r * 0.7), n + q(67 + i, r * 0.7), top + 0.5, 1.2, 1.35, 1.2, f, tone(dice(e, n, 71 + i) < 0.6 ? '#1b1d1f' : '#dedad0', 1)); }
}

// ---- trees: six cards on one sheet of 1024 x 512, turned towards the viewer
const SHEET = [[0, 0.5, 0.25, 0.5], [0.25, 0.5, 0.25, 0.5], [0.5, 0.5, 0.25, 0.5], [0, 0, 0.5, 0.5], [0.75, 0.5, 0.25, 0.5], [0.5, 0, 0.5, 0.5]], WIDE = [0.95, 1.05, 1, 2, 1, 2];
function crown(x, X, Y, r, q, n, hue, light) { for (let i = 0; i < n; i++) { const t = i / n, a = rr(0, 6.283), d = Math.sqrt(rnd()) * (1 - 0.12 * t), up = 0.5 - 0.5 * Math.sin(a) * d; x.fillStyle = `hsl(${hue + rr(-9, 12)} ${rr(26, 42)}% ${light + 15 * t * (0.3 + 0.7 * up) + rr(-2, 3)}%)`; x.beginPath(); x.ellipse(X + Math.cos(a) * d * r, Y + Math.sin(a) * d * r * q, rr(2, 6), rr(1.4, 3), rr(0, 3.14), 0, 7); x.fill(); } }
function treeSheet() {
  const c = canvas(1024, 512), x = c.getContext('2d'); x.lineCap = 'round'; const trunk = (X, w) => { x.strokeStyle = '#4a4036'; x.lineWidth = w; x.beginPath(); x.moveTo(X, 256); x.quadraticCurveTo(X - 6, 190, X + 2, 130); x.stroke(); };
  x.strokeStyle = '#72675a'; x.lineWidth = 5.5; x.beginPath(); x.moveTo(125, 256); x.quadraticCurveTo(118, 150, 131, 66); x.stroke(); // coconut palm
  for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283 + rr(-0.1, 0.1), r = rr(54, 70), ex = 131 + Math.cos(a) * r, ey = 62 + Math.sin(a) * r * 0.62 + 17; for (let k = 0; k < 26; k++) { const t = k / 26, px = 131 + (ex - 131) * t, py = 62 + (ey - 62) * t - Math.sin(t * 2.6) * 17, l = 15 * Math.sin(Math.PI * Math.min(1, 0.25 + t * 0.8)); x.strokeStyle = `hsl(${rr(74, 96)} 34% ${rr(16, 36)}%)`; x.lineWidth = 2.4; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * 4, py + l); x.stroke(); } }
  trunk(384, 9); for (let i = 0; i < 12; i++) { const a = i * 2.4, d = i ? 56 * Math.sqrt(i / 11) : 0; crown(x, 384 + Math.cos(a) * d * 1.2, 112 + Math.sin(a) * d, rr(30, 48), 0.8, 300, rr(80, 98), 15); }
  trunk(640, 11); for (let i = 0; i < 13; i++) { const a = i * 2.4, d = i ? 58 * Math.sqrt(i / 12) : 0; crown(x, 640 + Math.cos(a) * d * 1.25, 122 + Math.sin(a) * d * 1.1, rr(34, 50), 0.78, 320, rr(88, 108), 9); }
  for (let i = 0; i < 9; i++) { const X = 896 + rr(-26, 26); x.strokeStyle = '#6d6a4c'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(896 + rr(-8, 8), 256); x.quadraticCurveTo(896, 150, X, 60 + rr(0, 50)); x.stroke(); crown(x, X, 70 + rr(0, 60), 30, 1, 120, 76, 20); } // a thin garden tree
  for (const [X0, light] of [[0, 10], [512, 13]]) { x.fillStyle = '#141a10'; x.fillRect(X0 + 26, 400, 460, 112); for (const [y, m, k] of [[424, 9, 0.8], [365, 8, 1], [456, 12, 0.62]]) for (let i = 0; i < m; i++) crown(x, X0 + 44 + (i + rr(0.2, 0.8)) * 424 / m, y + rr(-24, 14), rr(36, 58) * k, rr(0.66, 0.86), 330, rr(82, 104), light); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function treeMesh(list) {
  const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1); q.translate(0, 0.5, 0); for (const k of ['position', 'uv']) g.setAttribute(k, q.attributes[k]); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setIndex(q.index); const S = new Float32Array(list.length * 4);
  const m = new THREE.MeshLambertMaterial({ map: treeSheet(), color: new THREE.Color(0.46, 0.5, 0.52) /* the cards face straight up and get the full sun, real crowns shade themselves: without this they glare beside the near trees */, alphaTest: 0.4, side: THREE.DoubleSide }); m.userData = { key: 'fartowntree', patch(sh) { appear(sh); sh.vertexShader = 'attribute vec4 cut;\n' + sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vMapUv=cut.xy+uv*cut.zw;').replace('#include <begin_vertex>', 'vec3 ic=instanceMatrix[3].xyz; vec2 to=normalize(cameraPosition.xz-ic.xz+vec2(1e-4)); vec3 transformed=vec3(position.x*to.y,position.y,-position.x*to.x);'); sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);'); } };
  const I = new THREE.InstancedMesh(g, m, list.length), M = new THREE.Matrix4(), c = new THREE.Color(); list.forEach((t, i) => { const k = t.kind === 3 && t.c > 0.93 ? 5 : t.kind === 1 && t.s < 7.5 ? 4 : t.kind; S.set(SHEET[k], i * 4); M.makeScale(t.s * WIDE[k], t.s, t.s * WIDE[k]).setPosition(t.e, t.h, -t.n); I.setMatrixAt(i, M); I.setColorAt(i, c.setRGB(t.c * (0.9 + 0.2 * dice(t.e, t.n, 70)), t.c, t.c * (0.78 + 0.2 * dice(t.e, t.n, 71)))); }); g.setAttribute('cut', new THREE.InstancedBufferAttribute(S, 4)); I.frustumCulled = false; return place(I, 'far', { cast: false, receive: false });
}

// ---- the land beyond what is drawn already
async function landMesh(houses, breathe) {
  const [e0, e1, n0, n1] = LAND, N = 2048, c = canvas(N), x = c.getContext('2d'), kx = N / (e1 - e0), ky = N / (n1 - n0), X = (e) => (e - e0) * kx, Y = (n) => (n1 - n) * ky; x.fillStyle = '#5d6340'; x.fillRect(0, 0, N, N);
  for (let i = 0; i < 9000; i++) { x.fillStyle = `hsla(${rr(28, 98)},${rr(18, 36)}%,${rr(18, 40)}%,.28)`; x.beginPath(); x.arc(rnd() * N, rnd() * N, rr(2, 13), 0, 7); x.fill(); if (i % 500 === 0) await breathe(); }
  x.fillStyle = 'hsla(28,26%,44%,.55)'; for (const [i, h] of houses.entries()) { const r = Math.sqrt(h.area) * 0.5 + 5; x.beginPath(); x.ellipse(X(h.e), Y(h.n), r * kx, r * ky, 0, 0, 7); x.fill(); if (i % 1500 === 0) await breathe(); }
  x.lineCap = x.lineJoin = 'round'; for (const [more, tint] of [[4, '#8d7a62'], [0, '#8b857b']]) { for (const r of STREETS) { x.strokeStyle = tint; x.lineWidth = (r.half * 2 + more) * kx; x.beginPath(); r.p.forEach(([e, n], i) => x[i ? 'lineTo' : 'moveTo'](X(e), Y(n))); x.stroke(); } await breathe(); }
  x.fillStyle = '#5c6b69'; x.beginPath(); x.moveTo(0, 0); for (let n = n1; n >= n0; n -= 40) { let e = -1000; e -= inland(-1000, n); x.lineTo(X(e), Y(n)); } x.lineTo(0, N); x.closePath(); x.fill(); await breathe(); // the old port and the river
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const pos = [], uv = [], idx = [], to = new Map(), W = (e1 - e0) / STEP, D = (n1 - n0) / STEP, put = (e, h, n) => { pos.push(e, h, -n); uv.push((e - e0) / (e1 - e0), (n - n0) / (n1 - n0)); return pos.length / 3 - 1; }, at = (i, j) => { const k = j * (W + 1) + i; let v = to.get(k); if (v === undefined) { const e = e0 + i * STEP, n = n0 + j * STEP; to.set(k, (v = put(e, Math.max(land(e, n), WATER), n))); } return v; }, ours = (i, j) => i >= 0 && j >= 0 && i < W && j < D && grain(e0 + (i + 0.5) * STEP, n0 + (j + 0.5) * STEP) === STEP;
  for (let j = 0; j < D; j++) { for (let i = 0; i < W; i++) { if (!ours(i, j)) continue; const a = at(i, j), b = at(i + 1, j), d = at(i, j + 1), e = at(i + 1, j + 1); idx.push(a, b, d, b, e, d);
    // a strip that dips under the finer ground next door: its edge has more corners, and one would see through the gaps
    for (const [di, dj, p, q] of [[-1, 0, a, d], [1, 0, e, b], [0, -1, b, a], [0, 1, d, e]]) { const s = i + di, u = j + dj; if (s < 0 || u < 0 || s >= W || u >= D || ours(s, u)) continue; const low = (v) => put(pos[v * 3] + di * 8, pos[v * 3 + 1] - 3, -pos[v * 3 + 2] + dj * 8), P = low(p), Q = low(q); idx.push(p, q, P, q, Q, P); } } await breathe(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.96, side: THREE.DoubleSide }); m.userData = { key: 'farland', macro: 0.7, patch: appear }; return place(new THREE.Mesh(g, m), 'far', { cast: false, receive: false });
}

/** The band of treetops and hazy towers all the way round: with a town before it, it stands at the same distance on every side of the viewer, and its treetops always a little above eye level. */
function ringGoesAlong(ring) {
  const p = ring.geometry.attributes.position, u = ring.geometry.attributes.uv; for (let i = 0; i < p.count; i++) { const top = u.getY(i) > 0.5; p.setY(i, top ? 60 : -70); if (!top) u.setY(i, -0.79); } p.needsUpdate = u.needsUpdate = true; ring.frustumCulled = false; const k = 890 / Math.hypot(p.getX(0), p.getZ(0));
  ring.onBeforeRender = (a, b, cam) => { const e = ring.matrixWorld.elements, c = cam.matrixWorld.elements; e[0] = e[10] = k; e[12] = c[12]; e[14] = c[14]; e[13] = c[13] > 70 ? 0 : Math.max(-22, Math.min(30, c[13] - 6)); };
}
/** Guessed far trees of src/far.js and the places that would now grow through a roof go. */
function clearTrees(far, T) {
  for (const m of far.children) if (m.isInstancedMesh && m.name === 'fartrees') { const full = m.userData.full || m.count, A = m.instanceMatrix.array, K = m.instanceColor?.array, share = m.count / full; let k = 0; for (let i = 0; i < full; i++) { const e = A[i * 16 + 12], n = -A[i * 16 + 14]; if ([[0, 0], [2.5, 0], [-2.5, 0], [0, 2.5], [0, -2.5]].some(([x, y]) => T.at(e + x, n + y) & NEW)) continue; if (k !== i) { A.copyWithin(k * 16, i * 16, i * 16 + 16); K?.copyWithin(k * 3, i * 3, i * 3 + 3); } k++; } if (k === full) continue; m.userData.full = k; m.count = Math.round(k * share); m.instanceMatrix.needsUpdate = true; if (K) m.instanceColor.needsUpdate = true; }
}

/** Builds everything a little at a time, then lets it come out of the haze. ms: work in one go. */
export async function raise(far, ring, cam, outlines, ms = 5) {
  const t0 = performance.now(), breathe = easy(ms), G = new THREE.Group(); G.name = 'fartown'; let r; for (const L = layout(outlines); !(r = L.next()).done;) await breathe(); const { houses, trees, T, count } = r.value;
  // how far from our streets: rings of cells of 90 m
  const cell = 90, D = new Map(), key = (i, j) => (i + 200) * 1000 + j + 200; let edge = []; for (const R of roads) for (let s = 0; s <= R.length; s += 40) { const [e, n] = R.at(s, 0), i = Math.floor(e / cell), j = Math.floor(n / cell); if (!D.has(key(i, j))) { D.set(key(i, j), 0); edge.push([i, j, i, j]); } } while (edge.length) { const next = []; for (const [i, j, a, b] of edge) for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) { const d = Math.hypot(i + x - a, j + y - b), k = key(i + x, j + y); if (d * cell > SEEN + cell || (D.get(k) ?? 1e9) <= d) continue; D.set(k, d); next.push([i + x, j + y, a, b]); } edge = next; await breathe(); }
  const off = (e, n) => ((D.get(key(Math.floor(e / cell), Math.floor(n / cell))) ?? 99) - 1) * cell, squares = new Map(), seen = houses.filter((h) => off(h.e, h.n) < SEEN);
  for (const h of seen) { const k = `${Math.floor(h.e / SQ)}_${Math.floor(h.n / SQ)}`; (squares.get(k) || squares.set(k, []).get(k)).push(h); }
  const mat = wallMaterial(); await breathe(); let tris = 0; for (const [k, L] of squares) { const M = new Mesh4(); for (const [i, h] of L.entries()) { house(M, h, off(h.e, h.n) < NEAR); if (i % 20 === 0) await breathe(); } const { g, ends } = M.build(), m = place(new THREE.Mesh(g, mat), 'far', { cast: false, receive: false }), B = g.boundingBox; tris += ends[2] / 3; m.name = 'fartown-' + k; m.matrixAutoUpdate = false;
    m.onBeforeRender = (_, __, c) => { const e = c.matrixWorld.elements, d = Math.hypot(Math.max(0, B.min.x - e[12], e[12] - B.max.x), Math.max(0, B.min.z - e[14], e[14] - B.max.z)); g.setDrawRange(0, ends[d < NEAR ? 2 : d < MID ? 1 : 0]); }; G.add(m); await breathe(); }
  G.add(treeMesh(trees.filter((t) => off(t.e, t.n) < SEEN))); await breathe(); G.add(await landMesh(seen, breathe)); G.userData = { count, houses: houses.length, drawn: seen.length, trees: trees.length, triangles: Math.round(tris), IN };
  const s = getSeed(); await LEAN.gl?.compileAsync(G, cam, far.parent).catch(() => {}); setSeed(s); clearTrees(far, T); ringGoesAlong(ring); far.parent.add(G); G.userData.ms = Math.round(performance.now() - t0);
  const from = clock.uTime.value, up = () => { IN.value = Math.min(1, Math.max(0.02, (clock.uTime.value - from) / 2.5)); if (IN.value < 1) requestAnimationFrame(up); }; up();
}
