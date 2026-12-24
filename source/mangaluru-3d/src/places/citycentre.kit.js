// City Centre mall, inside: the pieces every floor shares. Frame of a floor: x along the glass front, y above that floor, z = -u (u = metres behind the front).
// The halls have hundreds of small lamps. None of them is a real light: the materials here glow a little of their own colour, more on what faces up, and lay sun, sky and street lamps aside. So the inside looks the same by day and by night and costs nothing extra.
import * as THREE from 'three';
import { on, at } from '../route/parts.js';
import { prism, plate, hexa } from '../route/shape.js';
import { rr, rnd, pick } from '../textures.js';
import { G0, G1, world, RING, GAPS, SLAB, LINES } from './citycentre.in.data.js';
import { BASE } from './citycentre.levels.js';

export { BASE };
export const C = { cream: '#d8d0bf', white: '#ddd7ca', ceil: '#dad5ca', stone: '#97806f', curb: '#80563f', brown: '#3c2a22', clad: '#4b3226', slot: '#54392e', steel: '#aeb3b5', gold: '#ffdfa0', granite: '#927f69', dark: '#1b1b1e' };
/** Light inside: day, night: how much of its own colour a surface gives back; spec: how much of the street's reflection stays; room: how much it mirrors the hall (lit above, darker below). */
const glow = (day, night, spec, room, lamps = 0) => (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <aomap_fragment>', `#include <aomap_fragment>
  { vec3 wn=transformDirectionByInverseViewMatrix(normal,viewMatrix), wv=normalize(vRW-cameraPosition), rv=reflect(wv,wn); float fr=.045+.955*pow(1.-clamp(dot(-wv,wn),0.,1.),4.);
    reflectedLight.directDiffuse=vec3(0.); reflectedLight.directSpecular=vec3(0.); reflectedLight.indirectDiffuse*=.12; reflectedLight.indirectSpecular*=${spec.toFixed(2)};
    totalEmissiveRadiance+=diffuseColor.rgb*mix(${day.toFixed(2)},${night.toFixed(2)},uNight)*(.9+.1*wn.y-.12*(1.-abs(wn.y))*abs(wn.x))*vec3(1.,.95,.87);
    totalEmissiveRadiance+=${room.toFixed(2)}*fr*mix(vec3(.13,.11,.09),vec3(.62,.58,.52),smoothstep(-.35,.7,rv.y));
    ${lamps ? `if(rv.y>.04){ float tt=3.2/rv.y; vec2 hv=normalize(rv.xz+1e-5); vec2 lq=(vRW.xz+rv.xz*tt-vec2(${LAMP0[0].toFixed(3)},${LAMP0[1].toFixed(3)}))*mat2(${LCOS.toFixed(5)},${(-LSIN).toFixed(5)},${LSIN.toFixed(5)},${LCOS.toFixed(5)}); vec2 hl=hv*mat2(${LCOS.toFixed(5)},${(-LSIN).toFixed(5)},${LSIN.toFixed(5)},${LCOS.toFixed(5)}); lq=(fract(lq/${GRID.toFixed(1)}+.5)-.5)*${GRID.toFixed(1)}; float la=dot(lq,hl), lb=dot(lq,vec2(-hl.y,hl.x)); totalEmissiveRadiance+=vec3(1.,.95,.86)*${lamps.toFixed(2)}*fr*exp(-(la*la/(.02+.07*tt)+lb*lb/(.003+.0022*tt)))*exp(-tt*.06); }
    { vec2 hv=normalize(rv.xz+1e-5), hp=vRW.xz+hv*min(7.,1.3/max(rv.y,.08)); float hn=rvN(vec3(hp.x*.55,2.,hp.y*.55)), hb=smoothstep(.15,.95,hn)*(1.-smoothstep(.12,.5,rv.y)); totalEmissiveRadiance+=fr*mix(vec3(.02),vec3(.92,.84,.7),hb)*.3; }` : ''} }`); };
/** Downlights stand on one grid in every ceiling, so that the polished floor knows where to mirror them. */
export const GRID = 2.4; const O0 = world(18.6, 9), LAMP0 = [O0[0], -O0[1]], LCOS = Math.cos(Math.atan2(G1[1] - G0[1], G1[0] - G0[0])), LSIN = Math.sin(Math.atan2(G1[1] - G0[1], G1[0] - G0[0]));
export function materials(M) {
  const add = (key, o, u) => { if (M[key]) return; const m = new THREE.MeshStandardMaterial({ vertexColors: true, ...o }); m.userData = { key, ...u }; M[key] = m; };
  add('ccwall', { roughness: 0.85, side: THREE.DoubleSide }, { macro: 0.06, patch: glow(0.92, 0.86, 0.1, 0) });
  add('ccgloss', { roughness: 0.3, side: THREE.DoubleSide }, { patch: glow(0.55, 0.52, 0.12, 0.6) });
  add('ccfloor', { roughness: 0.2 }, { macro: 0.16, patch: glow(0.3, 0.28, 0.03, 0.3, 0.6) });
  add('ccsteel', { roughness: 0.3, metalness: 0.6 }, { patch: glow(0.34, 0.32, 0.2, 0.9) });
  add('cclit', { roughness: 0.7, side: THREE.DoubleSide }, { patch: glow(1.6, 1.6, 0, 0) });
  add('ccday', { roughness: 0.2 }, { patch: glow(1.05, 0.05, 0.2, 0.3) }); // panes with the street behind them: bright by day, dark by night
  add('ccpane', { roughness: 0.06, transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide }, { patch: glow(0.4, 0.35, 0.3, 1.1) });
}

/** Frame of a floor. */ export const floor = (k, y = 0) => { on(k, G0, G1, BASE + y); return k; };
/** Frame at a plan point o whose u runs along d = [dx, du]: x is what lies to the right of somebody going that way. */ export const askew = (k, o, d, y = 0) => { floor(k, y); k.m = k.m.clone().multiply(new THREE.Matrix4().makeRotationY(Math.atan2(-d[0], d[1])).setPosition(o[0], 0, -o[1])); return k; };
/** Frame of a line a to b, [x, u] each: x along it, z to its right. Returns its length. */ export const line = (k, a, b, y = 0) => on(k, world(...a), world(...b), BASE + y);
const path = (P) => new THREE.Path(P.map(([x, u]) => new THREE.Vector2(x, u))), circle = (r, n = 72) => Array.from({ length: n }, (_, i) => [RING.x + Math.cos(i / n * 6.28319) * r, RING.u + Math.sin(i / n * 6.28319) * r]);
export { circle };
/** Level sheet with holes. up: seen from above, otherwise from below. */
export function sheet(k, mat, P, holes, y, color, up = true) { const s = new THREE.Shape(P.map(([x, u]) => new THREE.Vector2(x, u))); s.holes = holes.map(path); const g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); if (!up) { const I = g.index.array; for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; } g.computeVertexNormals(); } k.add(mat, g, color); }
export const slab = () => { const { x: [a, b], u: [c, d] } = SLAB; return [[a, c], [b, c], [b, d], [a, d]]; };

/** Ring of one colour round the round hall: from (r0, y0) to (r1, y1). */
export function band(k, mat, r0, y0, r1, y1, color, n = 72) { const g = new THREE.LatheGeometry([new THREE.Vector2(r0, y0), new THREE.Vector2(r1, y1)], n); g.translate(RING.x, 0, -RING.u); k.add(mat, g, color); }
/** Edge of an upper floor seen from the round hall: from the rail down to the ceiling below. Heights and radii measured in E and C; the first ring has two lines of light, the others one. */
export function ringEdge(k, twice) {
  const R = RING.r, B = (r0, y0, r1, y1, c, m = 'ccwall') => band(k, m, r0, y0, r1, y1, c);
  B(R, 0.15, R + 0.3, 0.15, C.curb, 'ccgloss'); B(R + 0.3, 0.15, R + 0.3, 0, C.curb, 'ccgloss'); B(R, 0.15, R, -0.28, C.white); B(R, -0.28, R, -0.31, '#8d877b'); B(R, -0.31, R, -0.35, C.white); 
  // below the parapet every band steps outward (W 2:30, 2:36), so that the coves show their light to those underneath: [r, y, colour, lit]
  const G2 = '#ffc982', S = twice ? [[0.2, -0.59, C.slot], [0.36, -0.69, C.gold, 1], [0.41, -0.73, G2, 1], [0.56, -0.88, C.cream], [0.7, -0.97, C.gold, 1], [0.75, -1.01, G2, 1], [0.94, -1.14, C.slot]] : [[0.24, -0.62, C.slot], [0.34, -0.69, C.gold, 1], [0.44, -0.76, G2, 1], [0.72, -0.96, C.slot]];
  let r = R, y = -0.35; for (const [dr, y1, c, lit] of S) { B(r, y, R + dr, y1, c, lit ? 'cclit' : 'ccwall'); r = R + dr; y = y1; } B(r, y, r + 0.03, y - 0.05, C.white); B(r + 0.03, y - 0.05, 6.1, y - 0.05, C.white); B(6.1, y - 0.05, 6.1, y - 0.12, C.white); B(6.1, y - 0.12, RING.out, y - 0.12, C.white); B(RING.out, y - 0.12, RING.out, -1, C.white);
}
/** Steel rail with panes: posts, sometimes in pairs with rungs between them; round top. at(s) gives [x, z] and the length is L. */
function rail(k, at, L, y, curved) {
  const n = Math.max(1, Math.round(L / 1.9)), seg = curved ? 72 : 1, P = (s, h) => { const [x, z] = at(s); return [x, y + h, z]; }, T = (h, r, m = 'ccsteel') => { for (let i = 0; i < seg; i++) k.tube(m, [P(L * i / seg, h), P(L * (i + 1) / seg, h)], r, C.steel, 6); };
  T(0.92, 0.032); T(0.72, 0.012); T(0.2, 0.012); const post = (s) => k.tube('ccsteel', [P(s, -0.24), P(s, 0.92)], 0.021, C.steel, 6);
  for (let i = 0; i <= n - (curved ? 1 : 0); i++) { const s = Math.min(L - 0.02, Math.max(0.02, L * i / n)); post(s); if (i % 3 === 1 && s + 0.34 < L) { post(s + 0.34); for (let q = 0; q < 6; q++) k.tube('ccsteel', [P(s, 0.14 + q * 0.13), P(s + 0.34, 0.14 + q * 0.13)], 0.009, C.steel, 4); } }
  const m = curved ? 72 : n; for (let i = 0; i < m; i++) { const [a, b] = [at(L * i / m), at(L * (i + 1) / m)], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([a[0], y + 0.24, a[1], b[0], y + 0.24, b[1], b[0], y + 0.68, b[1], a[0], y + 0.68, a[1]], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); k.add('ccpane', g, '#b9cdd0'); }
}
export const ringRail = (k) => { const r = RING.r + 0.17; rail(k, (s) => [RING.x + Math.cos(s / r) * r, -RING.u + Math.sin(s / r) * r], 6.28319 * r, 0.15, true); };
/** Parts of an edge that keep their rail: [[s0, s1], ...] along p to q. */
export function railed(p, q) { const L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (Math.abs(p[1] - q[1]) > 0.01) return [[0, L]]; const g = GAPS.find(([a, b, u]) => Math.abs(u - p[1]) < 0.05 && Math.min(p[0], q[0]) < a + 0.05 && Math.max(p[0], q[0]) > b - 0.05); if (!g) return [[0, L]]; const s = [g[0], g[1]].map((x) => Math.abs(x - p[0])).sort((a, b) => a - b); return [[0, s[0]], [s[1], L]].filter(([a, b]) => b - a > 0.15); }
/** Edge of an upper floor along a four-cornered opening, with rail. */
export function holeEdge(k, P, y, rails = true, deep = false) { // deep: round the entrance hall the cream band hangs well below the ceiling (H: 1.9 m of a 4.2 m storey)
  const D = deep ? 1.7 : 1.02, m = deep ? 1.15 : 0.55;
  P.forEach((p, i) => { const q = P[(i + 1) % P.length], L = line(k, p, q, y), keep = railed(p, q), W = 0.24;
    k.box('ccwall', -0.02, -m, -0.14, L + 0.04, m, 0.16, C.cream); k.box('ccwall', 0, -m - 0.025, -0.14, L, 0.025, 0.12, C.slot); k.box('ccwall', -0.02, -D, -0.14, L + 0.04, D - m - 0.025, 0.16, C.cream);
    for (const [a, b] of keep) { k.box('ccgloss', a, 0, -W, b - a, 0.15, W + 0.02, C.curb); if (rails) rail(k, (s) => [a + s, -0.12], b - a, 0.15); } });
}
/** Pillar of dark wood with a white lit panel on its faces and a stone foot. */
export function pillar(k, x, u, H = 3.2, w = 0.84) { const h = w / 2; k.box('ccgloss', x - h, 0, -u - h, w, H, w, C.clad); k.box('ccgloss', x - h - 0.02, 0, -u - h - 0.02, w + 0.04, 0.12, w + 0.04, C.dark); for (const s of [-1, 1]) { k.box('cclit', x + s * (h + 0.006) - 0.006, 0.75, -u - 0.13, 0.012, 1.7, 0.26, '#cfc9bd'); k.box('cclit', x - 0.13, 0.75, -u + s * (h + 0.006) - 0.006, 0.26, 1.7, 0.012, '#cfc9bd'); } }

const GOODS = [['#b8b2a6', '#7d8894', '#c9bfae', '#4d5560'], ['#a3463c', '#d8c9b0', '#39424e', '#8f8a80'], ['#6b7f8c', '#c4b299', '#2f3238', '#b0a89a'], ['#c98f4a', '#efe6d4', '#6a4a35', '#8d9a7a'], ['#4a6a8a', '#d2cfc8', '#9a3f4e', '#2b2e35']];
/** Shop fronts along a line: piers of stone and wood, dark boards with a lit name, and behind the glass a shallow lit room with plain goods. Shops' real insides are not drawn. */
export function shops(k, S, { a, b, s }, y, { deep = 2, H = 3.2 } = {}) {
  const L = line(k, a, b, y), sum = s.reduce((n, q) => n + (q[0] ?? q), 0), f = L / sum; let x = 0;
  for (const q of s) { const w = (q[0] ?? q) * f;
    if (typeof q === 'number') { k.box('ccwall', x, 0, -0.4, w, 1, 0.42, C.stone); k.box('ccgloss', x, 1, -0.4, w, (y ? H : 2.66) - 1, 0.41, C.clad); if (!y) k.box('ccwall', x, 2.66, -0.4, w, H - 2.66, 0.42, C.stone); if (w > 0.6) { const n = Math.max(1, Math.round(w / 0.95)), W = w / n;  for (let i = 0; i < n; i++) { k.box('ccgloss', x + i * W + 0.05, 1.02, 0, W - 0.1, 1.49, 0.05, C.dark); const c = pick([['#c8b69a', '#5f7484'], ['#7fa0b4', '#e4ddd0'], ['#b9695c', '#e8d9c0'], ['#8ea57c', '#ddd3b8'], ['#c2c0ba', '#7d4a44'], ['#d9a24a', '#5a2c2a']]), t = rr(0.35, 0.8); k.box('cclit', x + i * W + 0.1, 1.06, 0.05, W - 0.2, t, 0.012, c[1]); k.box('cclit', x + i * W + 0.1, 1.06 + t, 0.05, W - 0.2, 1.39 - t, 0.012, c[0]); } } x += w; continue; }
    const [, name, o] = q, top = 2.45;
    k.box('ccgloss', x, top, -0.3, w, H - top, 0.34, o.bg); k.box('ccgloss', x, top - 0.03, 0.02, w, 0.03, 0.03, C.steel);
    if (name) { const long = Math.min(w * 0.86, name.length * 0.36 + 0.5); S.add(k.m, x + (w - long) / 2, top + 0.06, 0.06, long, H - top - 0.12, { word: name, art: 'word', clear: true, fg: o.fg, fg2: o.fg, wt: 700, big: 0.66, deep: 0.03, split: 0.68, ...o, bg: undefined }); }
    if (o.shut) { k.box('ccgloss', x, 0, -0.1, w, top, 0.06, o.film || '#26241f'); for (let i = 0; i * 1.5 < w; i++) k.box('ccsteel', x + i * 1.5, 0, -0.03, 0.04, top, 0.02, '#6f6a60'); x += w; continue; }
    const back = -deep, warm = o.wall || pick(['#a8a59e', '#a39b8c', '#9c9fa1', '#a88f69', '#a9a69f']); k.box('cclit', x, 0, back - 0.05, w, H, 0.05, warm); k.box('ccwall', x, 0, back, 0.05, H, deep - 0.1, C.white); k.box('ccwall', x + w - 0.05, 0, back, 0.05, H, deep - 0.1, C.white); k.box('ccfloor', x, 0, back, w, 0.02, deep, pick(['#b7ab98', '#8a7763', '#c0bdb6'])); k.box('ccwall', x, H - 0.25, back, w, 0.05, deep - 0.3, '#c9c6bf');
    const T = pick(GOODS); for (let i = 0; i < Math.floor(w / 0.95); i++) { const X = x + 0.3 + i * 0.95; if (X + 0.8 > x + w - 0.1) break; if (rnd() < 0.5) for (let r = 0; r < 5; r++) { k.box('ccwall', X, 0.35 + r * 0.4, back, 0.86, 0.03, 0.32, '#8a7a66'); if (r) k.box('cclit', X + 0.02, 0.335 + r * 0.4, back + 0.3, 0.82, 0.014, 0.012, '#fff0d8'); for (let c = 0; c < 6; c++) if (rnd() < 0.88) k.box('ccwall', X + 0.03 + c * 0.138, 0.38 + r * 0.4, back + 0.03, 0.115, rr(0.12, 0.3), 0.22, pick(T)); } else { k.box('ccsteel', X, 1.72, back + 0.35, 0.8, 0.03, 0.03, C.steel); for (let c = 0; c < 9; c++) k.box('ccwall', X + 0.03 + c * 0.085, rr(0.7, 0.95), back + 0.15, 0.06, 0.95, 0.42, pick(T)); } }
    if (w > 2.6) for (const X of [x + 0.7, x + w - 0.7]) figure(k, X, -0.62, pick(T), pick(T));
    if (!o.dull && rnd() < 0.45) { for (const X of [x + 0.02, x + w - 0.05]) k.box('cclit', X, 0.05, 0.005, 0.03, top - 0.08, 0.02, '#f2f4f2'); k.box('cclit', x + 0.02, top - 0.07, 0.005, w - 0.04, 0.03, 0.02, '#f2f4f2'); }
    // glass with a door in the middle
    const d = Math.min(1.8, w * 0.4), m = x + w / 2; k.box('ccpane', x + 0.03, 0.08, -0.06, w - 0.06, top - 0.08, 0.012, '#c3d2d2'); k.box('ccsteel', x, 0, -0.09, w, 0.07, 0.07, '#5a5d60'); for (const X of [x + 0.02, m - d / 2, m, m + d / 2, x + w - 0.04]) k.box('ccsteel', X - 0.02, 0, -0.09, 0.04, top, 0.06, '#54575a'); for (const g of [-0.12, 0.08]) k.box('ccsteel', m + g, 0.85, 0, 0.035, 0.5, 0.05, C.steel); x += w; }
}
/** Clothes stand without head or face. */
function figure(k, x, z, top, low) { const g = new THREE.CylinderGeometry(0.16, 0.2, 0.62, 8); g.scale(1, 1, 0.6); g.translate(x, 1.25, z); k.add('ccwall', g, top); const l = new THREE.CylinderGeometry(0.19, 0.12, 0.8, 8); l.scale(1, 1, 0.65); l.translate(x, 0.56, z); k.add('ccwall', l, low); k.box('ccsteel', x - 0.02, 0.05, z - 0.02, 0.04, 0.2, 0.04, C.steel); k.box('ccgloss', x - 0.24, 0.02, z - 0.24, 0.48, 0.05, 0.48, C.dark); }
/** All shop lines of one floor. */
export function fronts(k, S, id, y) { for (const l of LINES[id] || []) { const u = Math.max(l.a[1], l.b[1]), end = l.a[1] === l.b[1] && u > 76; shops(k, S, l, y, { deep: l.deep || (end ? 0.95 : 1.75), H: id > 'f3' ? 3.05 : 3.2 }); } }
/** Lamp places in a ceiling: on the grid, off the openings. */
export function lamps(holes, clear) { const out = [], inside = (P, x, u) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > u) !== (P[j][1] > u) && x < (P[j][0] - P[i][0]) * (u - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; }; for (let i = 0; i < 10; i++) for (let j = 0; j < 29; j++) { const x = 18.6 + i * GRID, u = 9 + j * GRID; if (x < 21.4 || x > 38.6 || u > 76.3 || Math.hypot(x - RING.x, u - RING.u) < clear || holes.some((P) => inside(P, x, u))) continue; out.push([x, u]); } return out; }
/** A frame of light in the ceiling: a dark or cream field with a warm rim. */
export function coffer(k, x0, x1, u0, u1, y, field, rim = C.gold) { k.box('ccwall', x0, y - 0.02, -u1, x1 - x0, 0.02, u1 - u0, field); if (!rim) { const s = (x1 - x0) * 0.36; k.box('cclit', x1 - s, y - 0.03, -u1, s, 0.02, u1 - u0, '#c08c5a'); k.box('cclit', x1 - s, y - 0.032, -u1, s * 0.4, 0.02, u1 - u0, '#e2b27c'); return; } /* a dark panel hung in a field lit from its edge: H */ const w = 0.09; for (const [a, b, c, d] of [[x0, x1, u0, u0 + w], [x0, x1, u1 - w, u1], [x0, x0 + w, u0, u1], [x1 - w, x1, u0, u1]]) k.box('cclit', a, y - 0.05, -d, b - a, 0.03, d - c, rim); }
export { prism, plate, hexa, at };
