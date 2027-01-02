// The lighthouse of the postcard: a broad worn plinth, a square pedestal with a sunk panel and a tablet in relief on each face, a round column, a square gallery of boards and rails under a low hipped roof of tiles. No lantern: on the postcard there is none.
// SEEN: all of the south and the west side. ESTIMATED: the other two sides, the sizes (field.js), and the low door on the east side; two older drawings show openings there (QC-30.010.0021, QC-30.001.0349), the postcard does not show that side.
// Drawn round its own axis: x along the walls to the east, y up from the top of the plinth, z to the south.
import { recipe } from '../ready.js';
import * as THREE from 'three';
import { Kit } from '../../kit.js';
import { noise } from '../../textures.js';
import { place } from '../../reveal.js';
import { stream } from '../../people/mesh.js';
import { tiler } from '../hampankatta/tiles.js';
import { PLINTH, PEDESTAL, SHAFT, HEAD } from './field.js';
import { Lime } from './plaster.js';

const ss = (x, a, b) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); } /* also downwards, a > b: the one of three.js gives 0 and 1 then */, lerp = THREE.MathUtils.lerp, N = (x, y, z = 0) => noise(x * 1.13 + z * 0.71 + 40, y * 1.07 - z * 0.37 + 80, 256) - 0.5;
/** Side k of a square: 0 south, 1 east, 2 north, 3 west. t: metres to the right of its middle as one stands before it, out: metres from the axis. */
export const side = (k, t, out, h) => [[t, h, out], [out, h, -t], [-t, h, -out], [-out, h, t]][k];
/** How dark each side has grown: the south one is streaked black, the west one nearly clean. The others: guessed. */
const DARK = [0.6, 0.42, 0.66, 0.16], GONE = [0.05, 0.05, 0.1, 0.0];

/** The plinth: rounded by rain, its plaster gone on a third of the south side where the stones of the core and of its footing stand out. */
function plinth(L) {
  const q = PLINTH, R = 0.34 /* corners */, e = 0.26 /* upper edge */, A = q.a1 - q.a0 - 2 * R, B = q.b1 - q.b0 - 2 * R, arc = R * Math.PI / 2, runs = [A, arc, B, arc, A, arc, B, arc], all = runs.reduce((s, v) => s + v, 0);
  /** s metres round it, from the south-west corner eastwards: [x, z, nx, nz, side]. */
  const round = (s) => { s = ((s % all) + all) % all; let i = 0; while (i < 7 && s > runs[i]) s -= runs[i++]; const C = [[q.a0 + R, -q.b0 - R], [q.a1 - R, -q.b0 - R], [q.a1 - R, -q.b1 + R], [q.a0 + R, -q.b1 + R]], k = i >> 1, c = C[k], f = [[0, 1], [1, 0], [0, -1], [-1, 0]][k], r = [[1, 0], [0, -1], [-1, 0], [0, 1]][k]; if (i % 2 === 0) return [c[0] + r[0] * s + f[0] * R, c[1] + r[1] * s + f[1] * R, f[0], f[1], k]; const a = s / R, c2 = C[(k + 1) % 4], n = [f[0] * Math.cos(a) + r[0] * Math.sin(a), f[1] * Math.cos(a) + r[1] * Math.sin(a)]; return [c2[0] + n[0] * R, c2[1] + n[1] * R, n[0], n[1], a > 0.78 ? (k + 1) % 4 : k]; };
  const low = -q.deep - 0.75, H = [...Array.from({ length: 41 }, (_, i) => lerp(low, -e, i / 40)), ...Array.from({ length: 7 }, (_, i) => -e + e * Math.sin((i + 1) / 7 * Math.PI / 2))], nv = H.length - 1;
  L.grid(430, nv, (u, v) => {
    const s = u * all, j = Math.round(v * nv), end = Math.exp(-(((s - (all - B - 1.5 * arc)) / 0.5) ** 2)) /* the north-west corner is worn rounder */, y = H[j] - 0.3 * end * ss(H[j], -1.1, 0), [x, z, nx, nz, k] = round(s), b = -z, edge = j > 40 ? e * (1 - Math.cos((j - 40) / 7 * Math.PI / 2)) : 0;
    const raw = (k === 0 ? ss(x + 0.12 * N(y * 3, 7) + 0.2 * N(y, 3), q.broken - 0.05, q.broken + 0.1) : k === 1 ? ss(b, 2.6, 0.2) : 0), foot = ss(y + 0.08 * N(s * 2.2, 5), -q.deep + 0.38, -q.deep + 0.3);
    let out = -edge + 0.05 * N(s * 0.6, y * 0.9) + 0.025 * N(s * 2.3, y * 2.5, 4) + (y < -1.1 ? 0.045 : 0) * (1 - raw); out += raw * (0.0 + 0.16 * N(s * 1.9, y * 3.1, 9) + 0.07 * N(s * 5, y * 6, 2)) + raw * foot * 0.12 + (1 - raw) * foot * 0.05;
    // chips along the upper edge and at the corners
    const chip = ss(y, -0.5, -0.1) * ss(N(s * 1.4, 3) + 0.5 * N(s * 4.2, y * 3), 0.16, 0.34); out -= chip * 0.09;
    const in_ = k === 3 ? ss(b, q.hole[0] - 0.02, q.hole[0] + 0.05) * (1 - ss(b, q.hole[1] - 0.05, q.hole[1] + 0.02)) * ss(y, q.hole[2] - 0.02, q.hole[2] + 0.05) * (1 - ss(y, q.hole[3] - 0.05, q.hole[3] + 0.02)) : 0; out -= in_ * 0.55;
    const d = [0.3, 0.5, 0.62, 0.13][k], yy = y - 0.035 * (j > 40 ? 1 : 0) * (0.5 + N(s, 9)) - chip * 0.06;
    return { p: [x + nx * out, yy, z + nz * out], u: [s, y], w: [Math.min(1, d + 0.25 * ss(y, -1.7, -2.05) + in_ * 0.9 + 0.3 * raw), Math.min(1, raw * 0.95 + chip * 0.6 + (k === 3 ? 0.03 : 0.12) + 0.16 * ss(y, -1.5, -2) + 0.5 * ss(N(s * 9.1, y * 9.1, 6), 0.26, 0.34) * ss(y, -1.15, -1.25)), 1] };
  }, { close: true });
  // the top: trodden, grey, dark along the edges where water stands
  const m = e, x0 = q.a0 + m, x1 = q.a1 - m, z0 = -q.b1 + m, z1 = -q.b0 - m; L.grid(60, 60, (u, v) => { const x = lerp(x0, x1, u), z = lerp(z1, z0, v), r = Math.min(x - x0, x1 - x, z - z0, z1 - z); return { p: [x, -0.02 + 0.05 * N(x * 0.9, z * 0.9) * Math.min(1, r * 2) - 0.02 * (1 - Math.min(1, r * 2.5)), z], u: [x, z], w: [0.62, 0.2 + 0.25 * (1 - Math.min(1, r * 1.6)), 0.93] }; });
}

/** Mouldings all round: P = [[metres from the axis, height] ...]; each step its own flat strip, so edges stay sharp. */
function sweep(L, P, dark = DARK, gone = GONE, n = 9) { for (let k = 0; k < 4; k++) for (let i = 0; i + 1 < P.length; i++) { const [r0, h0] = P[i], [r1, h1] = P[i + 1], under = r1 > r0 + 0.01 && h1 - h0 < 0.3 * (r1 - r0), up = r1 < r0 - 0.03; L.grid(n, 1, (u, v) => { const r = v ? r1 : r0, t = (u * 2 - 1) * r, edge = ss(Math.abs(t), r - 0.12, r); return { p: side(k, t + 0.008 * N(t * 3, h0 * 3, k), r + 0.01 * N(t * 2.1, h0 * 4, k + 3) - 0.014 * edge, v ? h1 : h0), u: [t + k * 9.3, (v ? h1 : h0) + (up ? r : 0)], w: [Math.min(1, dark[k] * (up ? 1.1 : 0.9) + (under ? 0.1 : 0) + (up ? 0.28 : 0)), gone[k] + 0.2 * edge * (k === 3 ? 0.6 : 1), 1] }; }); } }

/** One face of the pedestal: border, sunk panel, tablet standing out of it. */
function face(L, k) {
  const q = PEDESTAL, r = q.half, a = q.panel.half, [h0, h1, y0, y1] = [0.42, 3.66, q.panel.h0, q.panel.h1], W = (t, h) => [Math.min(1, DARK[k] * (0.55 + 0.6 * ss(h, 2.4, 3.7) + 0.35 * ss(h, 1.1, 0.5)) + (k === 0 ? 0.55 * ss(t + 0.16 * N(t, h * 1.3), 0.95, 1.3) * ss(h, 3.1, 2.5) + 0.4 * ss(Math.abs(t + 1.27), 0.13, 0.02) * ss(h, 0.7, 1.2) : 0)), GONE[k] + 0.2 * ss(Math.abs(t), r - 0.1, r) * (k === 3 ? 0.5 : 1) + 0, 1];
  const strip = (t0, t1, a0, a1, o0, o1, nu, nv) => L.grid(nu, nv, (u, v) => { const t = lerp(t0, t1, u), h = lerp(a0, a1, v), o = typeof o0 === 'function' ? o0(u, v) : lerp(o0, o1, v); return { p: side(k, t, o + 0.008 * N(t * 1.7, h * 1.7, k * 5), h), u: [t + k * 9.3, h], w: W(t, h) }; }), deep = r - 0.1, b = 0.04;
  strip(-r, r, h0, y0, r, r, 12, 2); strip(-r, r, y1, h1, r, r, 12, 2); strip(-r, -a, y0, y1, r, r, 2, 8); strip(a, r, y0, y1, r, r, 2, 8);
  // the slanting edge into the panel, its floor
  const rim = (p, q2) => L.grid(8, 1, (u, v) => { const o = v ? q2 : p, [t, h] = [lerp(o[0][0], o[1][0], u), lerp(o[0][1], o[1][1], u)]; return { p: side(k, t, v ? deep : r, h), u: [t + k * 9.3, h], w: [Math.min(1, W(t, h)[0] + (h > y1 - 0.05 ? 0.75 : 0.3)), GONE[k], 0.97] }; }); const O = [[-a, y0], [a, y0], [a, y1], [-a, y1]], I = [[-a + b, y0 + b], [a - b, y0 + b], [a - b, y1 - b], [-a + b, y1 - b]]; for (let i = 0; i < 4; i++) rim([O[i], O[(i + 1) % 4]], [I[i], I[(i + 1) % 4]]); strip(-a + b, a - b, y0 + b, y1 - b, deep, deep, 10, 8);
  // the tablet: upright, its lower corners cut off, a narrow rim, as the sharper copy of the postcard shows it
  const c = q.tablet, hm = (c.h0 + c.h1) / 2, hh = (c.h1 - c.h0) / 2, shape = [[1.05, 0], [1, 0.032], [0.96, 0.045], [0.9, 0.045], [0.87, 0.026], [0.5, 0.025], [0.02, 0.026]], Q = [[-0.72, 1], [0.72, 1], [1, 0.8], [1, -0.52], [0.5, -1], [-0.5, -1], [-1, -0.52], [-1, 0.8]];
  L.grid(64, shape.length - 1, (u, v) => { const e = Math.min(7.9999, (u % 1) * 8), i = Math.floor(e), A = Q[i], B = Q[(i + 1) % 8], x = lerp(A[0], B[0], e - i), y = lerp(A[1], B[1], e - i), [s, o] = shape[Math.round(v * (shape.length - 1))], t = x * c.half * s, h = hm + y * hh * s; return { p: side(k, t, deep + o, h), u: [t + k * 9.3, h], w: [Math.min(1, W(t, h)[0] + (k === 0 ? 0.3 * ss(t, -0.05, 0.3) * ss(s, 0.6, 0.87) + 0.5 * ss(s, 0.94, 1.03) : 0.06 + 0.45 * ss(s, 0.94, 1.03))), GONE[k] * 0.7, 1] }; }, { flip: true, close: true });
}

/** East side: a low door of planks in a plain frame, two steps before it. ESTIMATED. */
function door(L, k) {
  const r = PEDESTAL.half, a = 0.44, top = 1.92, W = (t, h) => [0.4 + 0.3 * ss(h, 2.6, 3.7) + 0.2 * ss(h, 0.9, 0.4), 0.06 + 0.2 * ss(Math.abs(t), r - 0.1, r) + 0.18 * (1 - ss(Math.abs(Math.abs(t) - a), 0, 0.14)) * (1 - ss(h, top, top + 0.1)), 1], G = (t0, t1, h0, h1, nu = 4, nv = 6) => L.grid(nu, nv, (u, v) => { const t = lerp(t0, t1, u), h = lerp(h0, h1, v); return { p: side(1, t, r, h), u: [t + 9.3, h], w: W(t, h) }; });
  G(-r, -a, 0.42, 3.72); G(a, r, 0.42, 3.72); G(-a, a, top, 3.72); G(-a, a, 0.42, 0.44, 1, 1); L.grid(2, 1, (u, v) => ({ p: side(1, lerp(-a, a, u), lerp(r + 0.01, r - 0.36, v), 0.44), u: [u, v], w: [0.6, 0.1, 0.9] })); for (const s of [-1, 1]) L.grid(1, 6, (u, v) => { const h = lerp(0.3, top, v), o = lerp(r, r - 0.34, s < 0 ? u : 1 - u); return { p: side(1, s * a, o, h), u: [o + 30, h], w: [0.5, 0.1, 0.92] }; }); L.grid(2, 1, (u, v) => ({ p: side(1, lerp(-a, a, u), lerp(r, r - 0.34, v), top), u: [u, v], w: [0.5, 0, 0.8] }));
  for (let i = 0; i < 5; i++) { const w = a * 2 / 5; k.add('old', new THREE.BoxGeometry(0.045, top - 0.44, w - 0.012), ['#5b4a38', '#63513d', '#574735', '#5f4d3a', '#64523f'][i], new THREE.Matrix4().makeTranslation(r - 0.3, (top + 0.44) / 2, a - (i + 0.5) * w)); } for (const h of [0.75, 1.6]) k.add('old', new THREE.BoxGeometry(0.035, 0.11, a * 2 - 0.06), '#54432f', new THREE.Matrix4().makeTranslation(r - 0.262, h, 0)); k.add('iron', new THREE.TorusGeometry(0.045, 0.008, 6, 14).rotateY(Math.PI / 2), '#2c2620', new THREE.Matrix4().makeTranslation(r - 0.255, 1.18, -0.3)); k.add('iron', new THREE.BoxGeometry(0.02, 0.1, 0.07), '#2c2620', new THREE.Matrix4().makeTranslation(r - 0.27, 1.22, -0.3));
}

/** Wood that was once painted white: the paint peels and leaves grey boards. dark: bare old wood. */
const oldWood = recipe('woodwork', (key, paint) => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }); m.userData = { key, patch(sh) { sh.vertexShader = 'varying vec3 vLp; varying vec2 vWm;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vLp=position; vWm=uv;'); sh.fragmentShader = `varying vec3 vLp; varying vec2 vWm; float woodH;\n` + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  { float nr=1.-smoothstep(3.,16.,length(vViewPosition)), g=rvN(vec3(vWm.x*6.+vWm.y*6.,dot(vLp,vec3(61.,9.,57.)),2.)), a=rvN(vLp*2.3), b=rvN(vLp*vec3(23.)), s=rvN(vec3(vLp.x*9.,vLp.y*.8,vLp.z*9.)); vec3 w=vec3(.29,.25,.2)*(.6+.55*g)*(.75+.4*b); float peel=${paint ? 'smoothstep(.56,.62,a*.5+b*.34+g*.2)' : '1.'}; vec3 c=diffuseColor.rgb*(.86+.1*b)*(1.-.45*smoothstep(.55,.85,s)); ${paint ? 'diffuseColor.rgb=mix(c,w,peel)' : 'diffuseColor.rgb*=(.5+.6*g)*(.7+.5*b)'}; woodH=(g*.0015*peel-peel*.0012)*nr; }`)
  .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  { vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition), r1=cross(sy,normal), r2=cross(normal,sx); float dt=dot(sx,r1); vec3 gr=sign(dt)*(dFdx(woodH)*r1+dFdy(woodH)*r2); normal=normalize(max(abs(dt),1e-9)*normal-gr); }`); } }; return m; });
export const woodwork = () => { return { paint: oldWood('then-painted', true), old: oldWood('then-oldwood', false), iron: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, metalness: 0.4 }) }; };

/** In steps into the group G that stands on the axis. lime: the material of src plaster.js. */
export function* towerSteps(G, lime, woods) {
  const L = new Lime(), k = new Kit(woods), r = stream(1870), put = (M, name) => { const m = place(new THREE.Mesh(M.done(), lime), 'buildings'); m.name = name; G.add(m); return m; };
  plinth(L); put(L, 'then-plinth'); yield null;
  // pedestal
  const E = new Lime(), q = PEDESTAL, c = q.cornice, t = q.top; sweep(E, [[q.base - 0.09, -0.06], [q.base - 0.09, 0.055]], [1, 1, 1, 1]); sweep(E, [[q.base - 0.09, 0.05], [q.base, 0.055], [q.base, 0.12], [q.base - 0.05, 0.14], [q.base - 0.18, 0.25], [q.half + 0.06, 0.36], [q.half + 0.06, 0.42], [q.half, 0.42]]); for (const s of [0, 2, 3]) face(E, s); door(E, k);
  sweep(E, [[q.half, 3.66], [q.half, 3.72]], [1, 0.8, 1, 0.75]); sweep(E, [[q.half, 3.72], [q.half + 0.075, 3.74], [q.half + 0.085, 3.8], [q.half + 0.07, 3.86], [q.half + 0.01, 3.87]], DARK); /* the hollow under the slab, always in shade and black with growth */ sweep(E, [[q.half + 0.01, 3.87], [q.half + 0.01, 4.03], [q.half + 0.06, 4.13], [q.half + 0.13, 4.2], [c - 0.05, 4.215]], [1, 0.85, 1, 0.8]); sweep(E, [[c - 0.05, 4.215], [c, 4.225], [c, t], [c - 0.24, t + 0.13], [c - 0.24, t + 0.3], [c - 0.34, t + 0.36], [0.9, t + 0.42]], [0.3, 0.3, 0.45, 0.1]); put(E, 'then-pedestal'); yield null;
  // column and its head, hardly marked
  const S = new Lime(), T = SHAFT, ring = (P, n, W) => S.grid(n, P.length - 1, (u, v) => { const j = Math.round(v * (P.length - 1)), [R, h] = P[j], a = u * Math.PI * 2, o = R + 0.006 * N(a * 3, h * 0.8); return { p: [Math.sin(a) * o, h, Math.cos(a) * o], u: [a * 1.25, h], w: W(a, h) }; }, { close: true });
  ring([[1.5, t + 0.38], [1.5, t + 0.47], [1.44, t + 0.52], [T.r0 + 0.02, t + 0.56]], 72, () => [0.3, 0.06, 1]); ring(Array.from({ length: 49 }, (_, i) => { const u = i / 48; return [lerp(T.r0, T.r1, u) + 0.028 * Math.sin(Math.PI * u), lerp(T.h0, T.h1, u)]; }), 80, (a, h) => [0.1 + 0.16 * ss(h, 14.2, 15.7) + 0.12 * ss(h, 6.6, 5) + 0.14 * Math.max(0, -Math.cos(a)), 0.0, 1.04]);
  ring([[T.r1, 15.7], [T.r1 + 0.05, 15.71], [T.r1 + 0.075, 15.76], [T.r1 + 0.05, 15.81], [T.r1, 15.83], [T.r1, 15.98]], 80, () => [0.3, 0, 1]); ring([[T.r1, 15.98], [T.r1 + 0.05, 16.1], [T.r1 + 0.16, 16.24], [T.r1 + 0.3, 16.33], [T.r1 + 0.36, 16.36], [T.r1 + 0.36, 16.42]], 80, () => [0.36, 0, 1]); put(S, 'then-column'); yield null;
  // gallery: joists, floor, one broad white board round it, two rails, five posts a side
  const H = HEAD, h = H.half, white = ['#d9d2c0', '#d2cab6', '#ddd6c6'], f = H.floor; for (let i = 0; i < 9; i++) k.box('old', -h + 0.03 + i * (2 * h - 0.1) / 8, f - 0.02, -h + 0.02, 0.07, 0.11, 2 * h - 0.04, '#6a5845'); for (let i = 0; i < 17; i++) { const w = 2 * h / 17; k.box('old', -h, f + 0.09, -h + i * w + 0.004, 2 * h, 0.035, w - 0.008, ['#8a7c68', '#80725f', '#918370'][i % 3]); }
  for (let s = 0; s < 4; s++) { k.frame(0, 0, 0, s * Math.PI / 2); for (const [y, v] of [[0, 0.26], [0.265, 0.255]]) k.box('paint', -h - 0.02, f + y, h - 0.005, 2 * h + 0.04, v, 0.03, r.pick(white), [r.range(-0.006, 0.006), 0, r.range(-0.003, 0.003)]); for (const y of [17.16, 17.46]) k.box('paint', -h, y, h - 0.055, 2 * h, 0.085, 0.035, r.pick(white), [0, 0, r.range(-0.003, 0.003)]); for (let i = 0; i < 4; i++) k.box('paint', -h + i * h / 2 - 0.045, f, h - 0.1 + 0.005, 0.09, H.eaves - f + 0.03, 0.09, r.pick(white)); k.box('old', -h - 0.05, H.eaves - 0.04, h - 0.11, 2 * h + 0.1, 0.1, 0.1, '#5f4e3c'); for (let i = 0; i < 7; i++) k.box('old', -1.95 + i * 0.63, H.eaves - 0.03, h - 0.1, 0.06, 0.07, H.eave - h + 0.06, '#564636', [0.0, 0, 0]); k.box('old', -H.eave, H.eaves - 0.02, H.eave - 0.03, 2 * H.eave, 0.09, 0.03, '#6b5a46'); }
  k.frame(); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) k.tube('old', [[a * H.eave * 0.97, H.eaves, b * H.eave * 0.97], [0, H.apex - 0.1, 0]], 0.05, '#5a4a39', 6);
  const e = H.eave, X = tiler(77), y0 = H.eaves + 0.06, top = [0, 0, H.apex]; for (const [p, o] of [[[-e, -e], [e, -e]], [[e, -e], [e, e]], [[e, e], [-e, e]], [[-e, e], [-e, -e]]]) { X.slope([[...p, y0], [...o, y0], top, top], { sag: 0.02, old: 0.6, tone: 0.92 }); X.ridge([...p, y0 + 0.03], [0, 0, H.apex + 0.04]); } yield* X.draw(G);
  k.add('old', new THREE.SphereGeometry(0.11, 12, 8), '#7b5f4c', new THREE.Matrix4().makeTranslation(0, H.apex + 0.1, 0)); yield* k.steps(G, 'buildings');
}
