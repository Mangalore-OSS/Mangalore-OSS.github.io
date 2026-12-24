// The market of State Bank, the twenty shapes and how they are painted. Every shape is drawn once and repeated: place, size, colour, surface picture and four numbers of its own (b) come with each copy.
//
//   ball       any round thing: orange, onion, melon, coconut. Two triangles only: the shader works out the true egg shape, its skin and its depth for every dot, so it is round however near one stands. sizes = half axes. t = SKIN
//   box        x, z in its middle, y at its foot. u: metres to one picture, 0 = one picture on each side
//   rod        straight bar (Lot.rod)
//   long       bent, tapering: chilli, gourd, drumstick, prawn. Grows along y; b = [bend in radians, length / radius, width of the tip against the foot, turn round its own length]
//   hand       a hand of bananas hanging from its crown; size = length of a finger
//   card       leaf or picture with a cut-out outline, stands on its lower edge; b = [curl, fold along the middle, -, -]
//   drape      the same with more corners, for cloth on a hanger or a string; b = [curl, fold, waves, seed]; moves a little in the wind
//   fish       head to +x; sizes = length, height, thickness; b = [bend, -, -, -]
//   mound      heap: sizes = half widths and height; b = [power: 1 round, 2 pointed, 0.4 flat, unevenness, seed, -]
//   sack, bag  open sack that stands, full sack that lies        basket, crate, tub (b0 = foot / rim), can (b0 = height of the shoulder, b1 = neck / body)
//   cloth      sheet over four points: b = height at (-x -z), (+x -z), (-x +z), (+x +z); v = metres it hangs through
//   umbrella   b = second colour, or -1        wheel   upright, turns round z
//   decal      dark or wet spot on the ground; v = strength        sprite   light round a bulb (b0 0), on the ground (1), drip from an edge (2)
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { AIR, clock } from '../reveal.js';
import { SHAPES } from './market.lot.js';

const TAU = Math.PI * 2;
const geo = (p, n, uv, ix) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); return g; };
/** Turned shape: rings [radius, height, v], `seg` sides. */
const lathe = (R, seg, { squeeze = null } = {}) => { const p = [], uv = [], ix = []; R.forEach(([r, y, v], j) => { for (let i = 0; i <= seg; i++) { const a = i / seg * TAU, k = squeeze ? squeeze(a, y) : 1; p.push(Math.cos(a) * r * k, y, Math.sin(a) * r * k); uv.push(i / seg, v ?? y); if (j && i) { const a1 = (j - 1) * (seg + 1) + i - 1, b1 = a1 + 1, c = a1 + seg + 1, d = c + 1; if (R[j - 1][0] > 1e-4) ix.push(a1, c, b1); if (r > 1e-4) ix.push(b1, c, d); } } }); const g = geo(p, p.slice(), uv, ix); g.computeVertexNormals(); const N = g.attributes.normal; for (let j = 0; j < R.length; j++) { const a = j * (seg + 1), b = a + seg, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; for (const q of [a, b]) N.setXYZ(q, x / l, y / l, z / l); } return g; };
const grid = (U, V, f) => { const p = [], n = [], uv = [], ix = [], w = U.length; V.forEach((v, j) => U.forEach((u, i) => { const [x, y, z] = f(u, v); p.push(x, y, z); n.push(0, 0, 1); uv.push(u, v); if (i && j) { const a = (j - 1) * w + i - 1; ix.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); } })); return geo(p, n, uv, ix); };
const turned = (g) => g.setIndex([...g.index.array].reverse()); // the other side is the front
const even = (n) => Array.from({ length: n + 1 }, (_, i) => i / n);
const quads = (L) => { const p = [], n = [], uv = [], ix = []; for (let [a, b, c, d, N, U = [0, 0, 1, 1]] of L) { const k = p.length / 3, e = [0, 1, 2].map((i) => b[i] - a[i]), f = [0, 1, 2].map((i) => c[i] - a[i]); if ((e[1] * f[2] - e[2] * f[1]) * N[0] + (e[2] * f[0] - e[0] * f[2]) * N[1] + (e[0] * f[1] - e[1] * f[0]) * N[2] < 0) [a, b, c, d] = [b, a, d, c]; p.push(...a, ...b, ...c, ...d); for (let i = 0; i < 4; i++) n.push(...N); uv.push(U[0], U[1], U[2], U[1], U[2], U[3], U[0], U[3]); ix.push(k, k + 1, k + 2, k, k + 2, k + 3); } return geo(p, n, uv, ix); };

const MAKE = {
  ball: () => geo([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], [0, 0, 1, 0, 1, 1, 0, 1], [0, 1, 2, 0, 2, 3]),
  box: () => new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0),
  rod: () => new THREE.CylinderGeometry(1, 1, 1, 6, 1, true).translate(0, 0.5, 0),
  long: () => lathe([[0.42, 0, 0], [0.98, 0.14, 0.14], [1, 0.5, 0.5], [0.8, 0.84, 0.84], [0.12, 1, 1]], 5),
  /** Eleven fingers in two rows: they start close together at the crown, spread, and bend upwards. */
  hand() {
    const L = []; for (let i = 0; i < 11; i++) {
      const back = i > 5, q0 = back ? i - 8 : i - 2.5, a = q0 * (back ? 0.15 : 0.16), g = back ? lathe([[0.045, 0, 0], [0.088, 0.5, 0.5], [0.018, 1, 1]], 4) : lathe([[0.042, 0, 0], [0.088, 0.24, 0.24], [0.09, 0.7, 0.7], [0.018, 1, 1]], 4), P = g.attributes.position, N = g.attributes.normal, th = 0.95 + (i * 7 % 3) * 0.12, len = 0.95 + (i * 5 % 4) * 0.035 - Math.abs(q0) * 0.03;
      for (let q = 0; q < P.count; q++) { const x = P.getX(q), t = P.getY(q), z = P.getZ(q), s = Math.sin(th * t), c = Math.cos(th * t), nx = N.getX(q), ny = N.getY(q), nz = N.getZ(q); P.setXYZ(q, z, -(s / th) * len - x * s, (1 - c) / th * len + x * c + (back ? 0.02 : 0.12) + (back ? 0 : 0.09 * t)); N.setXYZ(q, nz, ny * -c - nx * s, ny * s + nx * c); }
      g.rotateZ(a); g.translate(q0 * 0.085, 0, 0); L.push(g);
    }
    const crown = new THREE.BoxGeometry(0.42, 0.1, 0.13); crown.translate(0, 0.015, 0.07); { const u = crown.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, 0.5, 0.11); } L.push(crown); return mergeGeometries(L);
  },
  card: () => grid(even(2), even(2), (u, v) => [u - 0.5, v, 0]), drape: () => grid(even(5), even(5), (u, v) => [u - 0.5, v, 0]),
  fish() { // head right; six corners round, the light goes over them as over a round body
    const X = [[0.5, 0.05, 0.05, 0.5], [0.36, 0.34, 0.36, 0.47], [0.08, 0.5, 0.5, 0.46], [-0.22, 0.3, 0.3, 0.49], [-0.4, 0.09, 0.1, 0.5]], p = [], n = [], uv = [], ix = []; X.forEach(([x, up, z, m], j) => { [[0, up, 1], [0.86, up * 0.5, 0.74], [0.86, -up * 0.5, 0.26], [0, -up, 0.02], [-0.86, -up * 0.5, 0.26], [-0.86, up * 0.5, 0.74]].forEach(([s, y, v], i) => { p.push(x, m + y, s * z); const d = j < 2 ? 0.5 : j > 2 ? -0.2 : 0; n.push(d, y / up, s); uv.push(x + 0.5, v); if (j) { const a = (j - 1) * 6 + i, b = (j - 1) * 6 + (i + 1) % 6; ix.push(a, a + 6, b, b, a + 6, b + 6); } }); });
    const fin = (q, u) => { const k = p.length / 3; q.forEach((a, i) => { p.push(...a); n.push(0, 0, 1); uv.push(...u[i]); }); ix.push(k, k + 1, k + 2); }; fin([[-0.38, 0.5, 0], [-0.52, 0.9, 0], [-0.45, 0.5, 0]], [[0.1, 0.7], [0.02, 0.95], [0.06, 0.7]]); fin([[-0.38, 0.5, 0], [-0.45, 0.5, 0], [-0.52, 0.1, 0]], [[0.1, 0.7], [0.06, 0.7], [0.02, 0.95]]); fin([[0.14, 0.94, 0], [-0.12, 1.08, 0], [-0.08, 0.86, 0]], [[0.6, 0.95], [0.4, 0.98], [0.42, 0.9]]); fin([[0.0, 0.05, 0], [-0.2, -0.06, 0], [-0.2, 0.18, 0]], [[0.5, 0.3], [0.3, 0.2], [0.3, 0.35]]); return geo(p, n, uv, ix);
  },
  mound: () => lathe([[1, 0], [0.9, 0], [0.7, 0], [0.45, 0], [0.2, 0], [0, 0]], 12),
  sack: () => lathe([[0.43, 0, 0], [0.5, 0.08, 0.1], [0.53, 0.4, 0.45], [0.48, 0.82, 0.9], [0.52, 0.98, 1.05], [0.47, 1, 1.12], [0.43, 0.86, 1.25]], 10, { squeeze: (a) => 1 + 0.05 * Math.cos(a * 4) }),
  /** A full sack lying: thick in the middle, thin at the seams, the corners stick out. */
  bag() { const U = [0, 0.1, 0.35, 0.65, 0.9, 1], V = [0, 0.14, 0.5, 0.86, 1], f = (s) => (u, v) => { const a = Math.abs(2 * u - 1), b = Math.abs(2 * v - 1), h = Math.sqrt(Math.max(0, (1 - a ** 4) * (1 - b ** 3))); return [(u - 0.5) * (1 - 0.06 * (1 - b ** 2) * (a > 0.9 ? 1 : 0)), 0.5 + s * h * 0.5, (v - 0.5) * (1 - 0.08 * (1 - a ** 2) * (b > 0.9 ? 1 : 0))]; }, A = grid(U, V, f(1)), B = grid(U, V, f(-1)); turned(A); const g = mergeGeometries([A, B]); g.computeVertexNormals(); return g; },
  basket: () => lathe([[0.36, 0, 0], [0.45, 0.45, 0.45], [0.5, 0.96, 0.95], [0.5, 1, 1], [0.455, 1, 1.05], [0.42, 0.5, 1.5], [0.34, 0.06, 1.95], [0, 0.06, 2.4]], 12),
  crate() { const a = 0.5, b = 0.46, t = 0.045, W = (s, h0, h1, out) => [[[-s, h0, s], [s, h0, s], [s, h1, s], [-s, h1, s], [0, 0, out]], [[s, h0, -s], [-s, h0, -s], [-s, h1, -s], [s, h1, -s], [0, 0, -out]], [[s, h0, s], [s, h0, -s], [s, h1, -s], [s, h1, s], [out, 0, 0]], [[-s, h0, -s], [-s, h0, s], [-s, h1, s], [-s, h1, -s], [-out, 0, 0]]], rim = [[-a, a, b], [a, a, b], [a, -a, b], [-a, -a, b]], c = [0.02, 0.86, 0.05, 0.98]; return quads([...W(a, 0, 1, 1), ...W(b, t, 1, -1), ...rim.map((_, i) => { const P = [[-a, a], [a, a], [a, -a], [-a, -a]], q = P[i], n = P[(i + 1) % 4], k = b / a; return [[q[0], 1, q[1]], [n[0], 1, n[1]], [n[0] * k, 1, n[1] * k], [q[0] * k, 1, q[1] * k], [0, 1, 0], c]; }), [[-a, t, a], [a, t, a], [a, t, -a], [-a, t, -a], [0, 1, 0], c]]); },
  cloth: () => { const U = [0, 0.06, 0.2, 0.36, 0.5, 0.64, 0.8, 0.94, 1]; return turned(grid(U, U, (u, v) => [u - 0.5, 0, v - 0.5])); },
  /** Eight panels between ribs, hollow between them; the stick is a rod of its own. */
  umbrella() { const p = [0, 1, 0], uv = [0.5, 1], ix = [], n = [0, 1, 0]; for (let i = 0; i < 8; i++) { const k = p.length / 3, a0 = i / 8 * TAU, a1 = (i + 1) / 8 * TAU, am = (a0 + a1) / 2; for (const [r, y, m] of [[0.55, 0.74, 0.5], [1, 0.12, 0.88]]) for (const [a, q] of [[a0, 1], [am, m > 0.6 ? 0.9 : 0.91], [a1, 1]]) { p.push(Math.cos(a) * r * q, y - (q < 1 ? 0.045 : 0), Math.sin(a) * r * q); n.push(Math.cos(a) * r * 0.7, 0.8, Math.sin(a) * r * 0.7); uv.push(i + (a === a0 ? 0 : a === a1 ? 1 : 0.5), m > 0.6 ? 0 : 0.5); } const c = p.length / 3; p.push(0, 1, 0); n.push(0, 1, 0); uv.push(i + 0.5, 1); ix.push(c, k + 1, k, c, k + 2, k + 1, k, k + 1, k + 4, k, k + 4, k + 3, k + 1, k + 2, k + 5, k + 1, k + 5, k + 4); } return geo(p, n, uv, ix); },
  wheel() { const rim = new THREE.TorusGeometry(0.455, 0.05, 3, 14), u = rim.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, 0.04, 0.96); return mergeGeometries([rim, new THREE.CircleGeometry(0.47, 10)]); },
  tub: () => lathe([[0.5, 0, 0.04], [0.53, 1, 0.98], [0.475, 1, 1.05], [0.475, 0.04, 1.95], [0, 0.04, 2.2]], 10),
  can: () => lathe([[0.5, 0, 0], [0.5, 0.5, 0.6], [0.5, 1, 0.9], [0, 1, 1]], 10),
  decal: () => geo([-0.5, 0, -0.5, 0.5, 0, -0.5, 0.5, 0, 0.5, -0.5, 0, 0.5], [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], [0, 1, 1, 1, 1, 0, 0, 0], [0, 2, 1, 0, 3, 2]),
  sprite: () => geo([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], [0, 0, 1, 0, 1, 1, 0, 1], [0, 1, 2, 0, 2, 3]),
};
/** The shapes themselves, ready to be repeated. */
export const shapes = () => Object.fromEntries(SHAPES.map((n) => { let g = MAKE[n](); if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]); return [n, g]; }));

// ---- how the corners move -------------------------------------------------------------------------------------------------------------------
const KIND = { box: 1, rod: 2, long: 3, card: 4, drape: 5, mound: 6, sack: 7, fish: 8, tub: 9, can: 10, cloth: 11, umbrella: 12 };
const FORM = /* glsl */`
attribute vec4 iA,iB; uniform int uKind; uniform float uBelly; varying vec3 vT; varying vec3 vBx; flat varying vec3 vBs;
vec3 mkSize(){ return vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz)); }
float mkUneven(vec2 q,float s){ float a=atan(q.y,q.x+1e-5); return sin(a*2.+s)*.5+sin(a*3.+s*1.7+length(q)*4.)*.5; }
float mkHeap(vec2 q){ float r2=min(1.,dot(q,q)); return pow(max(1.-r2,0.),iB.x)*(1.+iB.y*mkUneven(q,iB.z)*sqrt(r2)*1.4); }
float mkCloth(vec2 q){ vec2 c=clamp((q-.06)/.88,0.,1.); vec2 a=4.*c*(1.-c); float h=mix(mix(iB.x,iB.y,c.x),mix(iB.z,iB.w,c.x),c.y); float s=instanceMatrix[3].x*3.1+instanceMatrix[3].z*1.7;
  h-=iA.z*(1.+.9*uBelly)*(.36*(a.x+a.y)+.28*a.x*a.y); h+=.007*sin(q.x*16.+q.y*11.+s)*a.x*a.y+.016*sin((q.x-q.y)*6.+s*2.)*(a.x+a.y)*.5; vec2 e=max(vec2(0.),abs(q-.5)-.44)/.06; h-=(.06+.025*sin(q.x*9.+q.y*13.+s))*max(e.x,e.y); h+=.012*sin(uTime*1.7+s+q.x*7.)*sin(uTime*1.1+q.y*5.); return h; }
void mkForm(out vec3 P,out vec3 N){
  P=position; N=normal; vec3 S=mkSize(); vT=vec3(uv*iA.yz,iA.x); vBx=vec3(1e3); vBs=vec3(0.);
  if(uKind==1){ vec2 q=abs(N.x)>.5?vec2(P.z*S.z,P.y*S.y):abs(N.y)>.5?vec2(P.x*S.x,P.z*S.z):vec2(P.x*S.x,P.y*S.y); if(iA.y>0.) vT.xy=(q+instanceMatrix[3].xz*.37)/iA.y; else vT.xy=uv; vBx=(P-vec3(0.,.5,0.))*S; vBs=S*.5; }
  else if(uKind==2){ vT.xy=vec2(uv.x*1.,uv.y*S.y/max(iA.y,.01)+instanceMatrix[3].x); }
  else if(uKind==3){ float t=P.y,th=abs(iB.x)<1e-3?1e-3:iB.x,k=iB.y,w=mix(1.,iB.z,t),c=cos(th*t),s=sin(th*t); vec2 q=P.xz*w; P=vec3(k*(1.-c)/th+q.x*c,s/th-q.x*s/k,q.y); float ny=N.y/k; N=vec3(N.x*c+ny*s,k*(ny*c-N.x*s),N.z); float co=cos(iB.w),si=sin(iB.w); P.xz=vec2(P.x*co-P.z*si,P.x*si+P.z*co); N.xz=vec2(N.x*co-N.z*si,N.x*si+N.z*co); }
  else if(uKind==4||uKind==5){ float t=P.y,th=abs(iB.x)<1e-3?1e-3:iB.x,s=sin(th*t),c=cos(th*t),f=iB.y*(abs(P.x)*2.-.5)*S.x/S.z,z=(1.-c)/th; float dz=iB.y*2.*sign(P.x+1e-4);
    if(uKind==5){ float a=iB.z*(1.15-t); f+=a*sin(P.x*10.+iB.w+t*2.)/S.z; dz+=a*10.*cos(P.x*10.+iB.w+t*2.)/S.x; f+=.014/S.z*(1.-t)*sin(uTime*1.3+iB.w+instanceMatrix[3].x*2.); }
    if(uKind==4) vT.xy+=iB.zw; P=vec3(P.x,s/th-f*s,z+f*c); N=vec3(-dz*S.x,-s*S.y,c*S.z); }
  else if(uKind==6){ vec2 q=P.xz; float h=mkHeap(q),e=.03; P=vec3(q.x*(1.+iB.y*.35*mkUneven(q,iB.z+2.)),h,q.y*(1.+iB.y*.35*mkUneven(q,iB.z+2.))); vec2 g=vec2(mkHeap(q*.97+vec2(e,0.))-mkHeap(q*.97-vec2(e,0.)),mkHeap(q*.97+vec2(0.,e))-mkHeap(q*.97-vec2(0.,e)))/(2.*e); N=vec3(-g.x,1.,-g.y); vT.xy=(P.xz*S.xz+vec2(iB.z*.13,iB.z*.29))/max(iA.y,.01); }
  else if(uKind==7){ float a=atan(P.z,P.x),q=1.+iB.x*(sin(a*3.+iB.y+P.y*4.)*.6+sin(a*5.-iB.y*2.+P.y*7.)*.4); P.xz*=q; P.x+=iB.z*P.y*P.y; vT.xy=vec2(uv.x*3.*iA.y,uv.y*1.6*iA.z); }
  else if(uKind==8){ P.z+=iB.x*(.25-P.x*P.x)*S.x/max(S.z,.01); N=vec3(N.x*.4,N.y,N.z)*S; }
  else if(uKind==9){ float t=P.y; P.xz*=mix(iB.x,1.,t); }
  else if(uKind==10){ float top=step(.99,P.y),r=length(P.xz); if(P.y>.4&&P.y<.6) P.y=iB.x; else if(top>.5&&r>.1){ P.xz*=iB.y; } if(iB.y<.99&&normal.y>.2&&P.y<.99) N=normalize(vec3(P.x,.35,P.z)); }
  else if(uKind==11){ vec2 q=P.xz+.5; float e=.012,h=mkCloth(q); vec2 a=4.*q*(1.-q); P=vec3(P.x*(1.-.045*a.y),h/S.y,P.z*(1.-.045*a.x)); N=vec3(-(mkCloth(q+vec2(e,0.))-mkCloth(q-vec2(e,0.)))/(2.*e),S.y,-(mkCloth(q+vec2(0.,e))-mkCloth(q-vec2(0.,e)))/(2.*e)); vT.xy=q*S.xz/max(iA.y,.01); }
  else if(uKind==12){ vT.xy=uv; vBx=vec3(1e3,uv.x,1e3); }
}`;
const SKINS = /* glsl */`
vec3 mkNb(vec3 q){ float a=rvN(q); return vec3(rvN(q+vec3(.35,0.,0.)),rvN(q+vec3(0.,.35,0.)),rvN(q+vec3(0.,0.,.35)))-a; }
/* p on the unit ball, y = where the stalk was; k = how much detail still shows */
vec3 mkSkin(int id,vec3 p,float s,float k,vec3 c,inout vec3 g,inout float ro){
  float r=length(p.xz)+1e-4,lon=atan(p.z,p.x),n1=rvN(p*2.3+s*7.); vec3 tl=vec3(-p.z,0.,p.x)/r; vec2 rad=p.xz/r;
  if(id==1){ c*=.9+.2*n1; c=mix(c,c*vec3(.72,1.04,.7),smoothstep(.56,.8,rvN(p*1.5+s*3.))*.55); g-=mkNb(p*19.)*.55*k; ro=.4; g.xz-=rad*smoothstep(.3,.06,r)*step(0.,p.y)*.5; c=mix(c,vec3(.12,.13,.05),smoothstep(.11,.07,r)*step(0.,p.y)); }
  else if(id==2){ float st=rvN(vec3(rad*8.,p.y*1.6)+s*5.)*.6+rvN(vec3(rad*21.,p.y*2.)+s)*.4; c=mix(c,vec3(.6,.36,.1),smoothstep(.45,.95,st)*.34+smoothstep(.75,1.,abs(p.y)+n1*.1)*.4); c*=.9+.2*rvN(vec3(rad*22.,p.y*3.))*k; g.xz-=rad*smoothstep(.5,.08,r)*sign(p.y)*1.2; ro=.27; c=mix(c,vec3(.05,.035,.02),smoothstep(.09,.05,r)); }
  else if(id==3){ c*=.92+.16*n1; c=mix(c,c*vec3(1.,2.3,.8),smoothstep(.55,.9,p.y+.3*n1)*.4); g+=tl*sin(lon*5.+s*6.)*.12; g.xz-=rad*smoothstep(.4,.08,r)*step(0.,p.y)*.9; ro=.2; float star=smoothstep(.03,-.03,r-.1-.3*pow(.5+.5*cos(lon*5.+s*9.),3.)); if(p.y>0.){ c=mix(c,vec3(.07,.14,.025),star); ro=mix(ro,.8,star); } }
  else if(id==4){ float l=.5+.5*sin(lon*24.+n1*3.); c*=.72+.3*l*k+.15*(1.-k); c=mix(c,c*1.5+vec3(.05,.03,.02),smoothstep(.5,.72,rvN(p*2.1+s*5.))*.6); g-=mkNb(vec3(rad*9.,p.y*2.))*.5*k; c=mix(c,vec3(.32,.2,.1),smoothstep(.3,.12,r)*step(0.,p.y)); c=mix(c,vec3(.34,.27,.18),smoothstep(.22,.1,r)*step(p.y,0.)); ro=.42; }
  else if(id==5){ c*=.72+.5*rvN(p*3.6+s*3.); float e=smoothstep(.77,.83,rvN(p*5.5+s*9.)); c*=1.-.55*e*k; g-=mkNb(p*2.6+s)*1.1; g-=mkNb(p*17.)*.35*k; ro=.92; }
  else if(id==6){ float w=sin(lon*9.+(rvN(p*5.+s*4.)-.5)*3.4+sin(p.y*17.)*.35); vec3 d=c*vec3(.22,.34,.22); c=mix(c*1.15,d,smoothstep(-.25,.4,w)); c*=.8+.4*rvN(p*15.); ro=.33; c=mix(c,c+vec3(.14,.13,.05),smoothstep(.72,.95,dot(p,normalize(vec3(.8,.1,.6))))); }
  else if(id==7){ float f=rvN(vec3(rad*13.,p.y*1.6)+s*3.); c*=.45+.95*f; g-=mkNb(vec3(p.xz*13.,p.y*2.2)+s)*1.7*k; ro=.97; c=mix(c,c*.35,smoothstep(.2,.1,length(p-normalize(vec3(.2,1.,.1))))); }
  else if(id==8){ float v=abs(rvN(p*2.+s*5.)-.5),w=abs(rvN(vec3(rad*4.,p.y*2.6)+s*2.)-.5); float e=smoothstep(.0,.05,rvN(p*1.3+s*4.)-.52); c=mix(c*vec3(.78,.9,.7),c,e)*(.8+.35*rvN(p*5.+s)); c=mix(c*1.3+vec3(.07,.07,.04),c,smoothstep(0.,.03,v)); c=mix(c*1.15+vec3(.03),c,smoothstep(0.,.02,w)); g-=mkNb(p*5.+s)*1.3; g-=mkNb(p*14.)*.5*k; ro=.66; }
  else if(id==9){ float n=rvN(p*8.+s*3.); c*=.62+.5*n; g-=mkNb(p*8.+s*3.)*2.2; g-=mkNb(p*22.)*.8*k; ro=.88; }
  else if(id==10){ float q=cos(lon*10.); c*=.66+.36*smoothstep(-1.,.4,q); g+=tl*sin(lon*10.)*.42; c=mix(c,vec3(.17,.2,.09),smoothstep(.5,.75,rvN(p*3.1+s*6.))*.75); g.xz-=rad*smoothstep(.45,.1,r)*sign(p.y)*.9; c=mix(c,vec3(.2,.16,.08),smoothstep(.12,.08,r)*step(0.,p.y)); ro=.5; }
  else if(id==11){ float w=sin(lon*5.+n1*2.); c=mix(c,vec3(.42,.36,.2),smoothstep(.3,.8,w)*.5); c=mix(c,c*1.5,smoothstep(.06,.0,abs(rvN(p*7.)-.5))*k*.5); ro=.36; }
  else if(id==12){ float a=lon/6.28318*9.+p.y*3.1+s,b=lon/6.28318*9.-p.y*3.1; vec2 f=fract(vec2(a,b))-.5; float d=max(abs(f.x),abs(f.y)); c*=mix(1.15,.3,smoothstep(.28,.5,d)); c=mix(c,vec3(.17,.075,.02),smoothstep(.17,.03,length(f))); c=mix(c,c*vec3(.55,.8,.4),smoothstep(-.1,.9,p.y)); g+=(tl*(f.x+f.y)+vec3(0.,1.,0.)*(f.x-f.y))*1.5*step(r,1.)*max(k,.35); ro=.62; }
  else if(id==13){ c*=.88+.12*cos(lon*8.+n1); c=mix(c,vec3(.36,.2,.27),smoothstep(.55,.9,sin(lon*16.+n1*4.))*.14*k); g+=tl*sin(lon*8.)*.45; c=mix(c,vec3(.5,.42,.3),smoothstep(.3,.1,r)*step(0.,p.y)); ro=.6; }
  else if(id==14){ c*=.82+.35*n1; g+=tl*sin(lon*3.+s*6.)*.3; c=mix(c,vec3(.23,.14,.06),smoothstep(.36,.2,r+.1*n1)*step(0.,p.y)); c=mix(c,c*vec3(.7,.55,.4),smoothstep(.66,.8,rvN(p*4.+s*8.))*.7); ro=.38; }
  else if(id==15){ c*=.85+.3*n1; ro=.24; }
  else if(id==17){ float a=lon/6.28318*24.+p.y*10.,b=lon/6.28318*24.-p.y*10.; vec2 f=fract(vec2(a,b))-.5; float d=length(f); c*=mix(1.3,.45,smoothstep(.1,.5,d)); c=mix(c,vec3(.2,.13,.04),smoothstep(.5,.8,n1)*.5); g+=(tl*(f.x+f.y)+vec3(0.,1.,0.)*(f.x-f.y))*1.8*k; ro=.9; }
  else if(id==18){ float pa=acos(clamp(p.y,-1.,1.)),w=sin(lon*13.+floor(pa*5.)*1.7)*sin(pa*15.7); c*=(.66+.4*smoothstep(-.7,.7,w))*(.75+.5*rvN(p*11.+s)); g-=mkNb(p*7.+s)*2.6; g-=mkNb(p*16.)*1.2*k; ro=.92; }
  else if(id==19){ ro=.22; g-=mkNb(p*3.+s)*.2; }
  else c*=.94+.12*n1;
  return c; }`;
/** Light of the nearest bulb, and less sky under a sheet. Every copy carries its bulb with it, so no lamp has to be reckoned by the scene. */
const LIGHT = /* glsl */`
  { vec3 mL=vLb.xyz-mkAt; float d2=dot(mL,mL); vec3 wn=transformDirectionByInverseViewMatrix(normal,viewMatrix); float a=abs(vLb.w); if(a>.001&&uNight>.01){ vec3 hue=vLb.w>0.?vec3(1.,.64,.3):vec3(.84,.93,1.); float lam=max(dot(wn,mL)/sqrt(d2+1e-4),0.)*.82+.18; reflectedLight.directDiffuse+=hue*(a*uNight*lam*smoothstep(30.,4.,d2)/(d2+.22))*BRDF_Lambert(material.diffuseContribution); }
    reflectedLight.indirectDiffuse*=vSky; reflectedLight.indirectSpecular*=dot(vSky,vec3(.333)); }`;
const DEEP = { value: null };
/** Hand over the stack of pictures (market.tiles.js). */
export const useTiles = (t) => { DEEP.value = t; };
const SHADE = `attribute vec4 iL; attribute vec3 iS; flat varying vec4 vLb; flat varying vec3 vSky; flat varying vec2 vRo;\n`;
const carry = 'vLb=iL; vSky=iS; vRo=vec2(iA.w>=2.?iA.w-2.:iA.w,iA.w>=2.?1.:.1);';

function solid(kind) {
  const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.8, metalness: 0 }), thin = kind === 'cloth' || kind === 'umbrella' ? 1 : kind === 'drape' || kind === 'card' ? 0.5 : 0;
  m.userData = { key: 'market-solid', patch(sh) {
    Object.assign(sh.uniforms, { uKind: { value: KIND[kind] || 0 }, uTiles: DEEP, uBelly: AIR.wet, uThin: { value: thin } });
    sh.vertexShader = SHADE + 'flat varying vec3 vC2;\n' + sh.vertexShader.replace('#include <common>', '#include <common>\n' + FORM).replace('#include <beginnormal_vertex>', `vec3 mkP,objectNormal; mkForm(mkP,objectNormal); ${carry} vC2=uKind==12?iB.xyz:vec3(-1.);`).replace('#include <begin_vertex>', 'vec3 transformed=mkP;');
    sh.fragmentShader = 'uniform highp sampler2DArray uTiles; uniform float uThin; varying vec3 vT; varying vec3 vBx; flat varying vec3 vBs; flat varying vec4 vLb; flat varying vec3 vSky; flat varying vec2 vRo; flat varying vec3 vC2;\n' + sh.fragmentShader
      .replace('#include <color_fragment>', `vec4 tx=texture(uTiles,vT); if(tx.a<.42) discard; if(vC2.x>=0.&&mod(floor(vBx.y),2.)>.5) diffuseColor.rgb=vC2; else {
      #include <color_fragment>
      } if(abs(vT.z-2.)<.5) diffuseColor.rgb=mix(diffuseColor.rgb*tx.rgb,tx.rgb*1.2,smoothstep(.02,.06,tx.r-tx.b)*smoothstep(.5,.3,tx.r)); else diffuseColor.rgb*=tx.rgb; float mkH=dot(tx.rgb,vec3(.333));
      if(vBx.x<900.){ vec3 e=vBs-abs(vBx); float w=e.x+e.y+e.z-min(e.x,min(e.y,e.z))-max(e.x,max(e.y,e.z)); float q=smoothstep(.007,.0,w); diffuseColor.rgb*=1.+.35*q*(rvN(vBx*60.)-.3); diffuseColor.rgb*=.86+.14*smoothstep(-vBs.y,-vBs.y+.12,vBx.y); }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor=vRo.x;')
      .replace('float wu=uWet*(', 'float wu=uWet*vRo.y*(')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { float nk=1.-smoothstep(3.,11.,length(vViewPosition)); if(nk>0.){ vec3 bx=dFdx(-vViewPosition),by=dFdy(-vViewPosition),r1=cross(by,normal),r2=cross(normal,bx); float bd=dot(bx,r1),bh=mkH*.0035*nk; vec3 bg=sign(bd)*(dFdx(bh)*r1+dFdy(bh)*r2); normal=normalize(max(abs(bd),1e-9)*normal-bg); } }`)
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>
      vec3 mkAt=vRW; ${LIGHT}
      #if NUM_DIR_LIGHTS>0
        if(uThin>0.) reflectedLight.directDiffuse+=directionalLights[0].color*max(dot(-normal,directionalLights[0].direction),0.)*.3*uThin*BRDF_Lambert(material.diffuseContribution);
      #endif`);
  } }; return m;
}
function round() {
  const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.6, metalness: 0, alphaToCoverage: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }); // the soft edge goes into the coverage of a dot, never into the picture itself
  m.userData = { key: 'market-round', patch(sh) {
    sh.vertexShader = SHADE + 'attribute vec4 iA,iB; flat varying vec3 vB0,vB1,vB2,vBo; varying vec3 vBp; flat varying vec2 vPz; flat varying vec3 vSk;\n' + sh.vertexShader.replace('#include <begin_vertex>', `mat3 mkM=mat3(instanceMatrix); vec3 mkS=vec3(dot(mkM[0],mkM[0]),dot(mkM[1],mkM[1]),dot(mkM[2],mkM[2])), mkC=(modelMatrix*vec4(instanceMatrix[3].xyz,1.)).xyz, mkD=cameraPosition-mkC; float mkR=sqrt(max(mkS.x,max(mkS.y,mkS.z))), mkL=max(length(mkD),mkR*1.05); mkD/=mkL;
      vec3 mkX=normalize(cross(abs(mkD.y)>.98?vec3(1.,0.,0.):vec3(0.,1.,0.),mkD)), mkY=cross(mkD,mkX); float mkW=mkR/sqrt(max(1.-mkR*mkR/(mkL*mkL),.05))*1.03+mkL*.0012; vec3 mkO=(mkX*position.x+mkY*position.y)*mkW;
      vec3 transformed=vec3(dot(mkM[0],mkO),dot(mkM[1],mkO),dot(mkM[2],mkO))/mkS; vBo=vec3(dot(mkM[0],mkD),dot(mkM[1],mkD),dot(mkM[2],mkD))*mkL/mkS; vBp=transformed; vB0=mkM[0]/mkS.x; vB1=mkM[1]/mkS.y; vB2=mkM[2]/mkS.z; vPz=vec2(projectionMatrix[2][2],projectionMatrix[3][2]); vSk=vec3(iA.x,iA.y,iA.z); ${carry}`)
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
      #if defined( USE_SHADOWMAP )
        worldPosition.xyz=mkC+vec3(0.,sqrt(mkS.y)*.9+.012,0.);
      #endif`);
    sh.fragmentShader = `flat varying vec3 vB0,vB1,vB2,vBo; varying vec3 vBp; flat varying vec2 vPz; flat varying vec3 vSk; flat varying vec4 vLb; flat varying vec3 vSky; flat varying vec2 vRo;\n` + sh.fragmentShader
      .replace('void main() {', SKINS + '\nvoid main() {')
      .replace('vec4 diffuseColor = vec4( diffuse, opacity );', `vec4 diffuseColor=vec4(diffuse,opacity); vec3 mkRd=vBp-vBo; float qa=dot(mkRd,mkRd),qb=dot(vBo,mkRd),mkQ=dot(vBo,vBo),mkMiss=sqrt(max(0.,mkQ-qb*qb/qa)),mkF=max(fwidth(mkMiss),1e-5); if(mkMiss>1.+mkF*.5) discard; float mkCov=clamp((1.+.5*mkF-mkMiss)/mkF,0.,1.);
      float mkT=(-qb-sqrt(max(qb*qb-qa*(mkQ-1.),0.)))/qa; vec3 mkPt=normalize(vBo+mkT*mkRd), mkAt=cameraPosition+(vRW-cameraPosition)*mkT; { float z=vViewPosition.z*mkT; gl_FragDepth=clamp(.5+.5*(vPz.y-vPz.x*z)/z,0.,1.); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec3 mkG=mkPt; float mkRough=.6,mkK=1.-smoothstep(.05,.2,mkF); int mkId=int(vSk.x+.5); if(mkId!=16) diffuseColor.rgb=mkSkin(mkId,mkPt,vSk.y,mkK,diffuseColor.rgb,mkG,mkRough);
      vec3 mkN=normalize(vB0*mkG.x+vB1*mkG.y+vB2*mkG.z), mkFl=normalize(vB0*mkPt.x+vB1*mkPt.y+vB2*mkPt.z); diffuseColor.rgb*=mix(1.,smoothstep(-1.15,.55,mkFl.y),vSk.z); diffuseColor.a=mkCov;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor=clamp(mkRough+vRo.x-.5,.08,1.);')
      .replace('float wu=uWet*(', 'float wu=uWet*vRo.y*(')
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal=normalize((viewMatrix*vec4(mkN,0.)).xyz); nonPerturbedNormal=normal;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n if(mkId==16) totalEmissiveRadiance+=diffuseColor.rgb*uNight*9.;')
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n' + LIGHT);
  } }; return m;
}
function spots() { // dark and wet places on the ground: thin, smooth, so the sky shows in what is wet
  const m = new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, roughness: 1 });
  m.userData = { key: 'market-spots', patch(sh) { Object.assign(sh.uniforms, { uTiles: DEEP }); sh.vertexShader = 'attribute vec4 iA; varying vec4 vT;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vT=vec4(uv,iA.x,iA.z);'); sh.fragmentShader = 'uniform highp sampler2DArray uTiles; varying vec4 vT;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n float mkA=texture(uTiles,vT.xyz).a; diffuseColor.a*=mkA*vT.w; bool mkWet=diffuseColor.r>.021;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mkWet?mix(.55,.1,mkA):1.;').replace('#include <aomap_fragment>', '#include <aomap_fragment>\n if(!mkWet){ reflectedLight.indirectSpecular=vec3(0.); reflectedLight.directSpecular=vec3(0.); }'); } }; return m;
}
function shine() { // light round a bulb, light on the ground below it, drips from the edge of a sheet: all of it is added to the picture
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { t: clock.uTime, night: AIR.night, rain: AIR.rain, day: AIR.day },
    vertexShader: `attribute vec4 iB; varying vec2 q; varying vec4 k; varying vec3 c; uniform float t; void main(){ q=uv; c=instanceColor; vec3 C=(modelMatrix*vec4(instanceMatrix[3].xyz,1.)).xyz,D=cameraPosition-C; float s=length(instanceMatrix[0].xyz),h=length(instanceMatrix[1].xyz); vec3 X=normalize(vec3(D.z,0.,-D.x)+1e-5),P; float far=1.-smoothstep(45.,90.,length(D)); k=vec4(iB.x,far,0.,1.);
      if(iB.x<.5){ vec3 d=normalize(D),x=normalize(cross(vec3(0.,1.,0.),d)); P=C+(x*position.x+cross(d,x)*position.y)*s+d*.06; }
      else if(iB.x<1.5) P=C+vec3(position.x,0.,position.y)*s;
      else { float sp=.62+.3*fract(iB.y*7.3),u=fract(t*sp+iB.y),y=min(1.,u*u*2.6); k.z=y<1.?1.:0.; P=C+vec3(0.,-y*h,0.)+X*position.x*(.0045+.0012*length(D))+vec3(0.,position.y*(.03+.12*u),0.); k.y*=1.-smoothstep(16.,26.,length(D)); }
      gl_Position=projectionMatrix*viewMatrix*vec4(P,1.); }`,
    fragmentShader: `varying vec2 q; varying vec4 k; varying vec3 c; uniform float night,rain,day; void main(){ vec2 p=q*2.-1.; float r=length(p); if(k.x<.5){ float a=pow(max(0.,1.-r),3.)*.5+smoothstep(.14,.0,r)*1.2; gl_FragColor=vec4(c*a*night*k.y*k.w,1.); } else if(k.x<1.5){ float a=1./(1.+r*r*9.)*smoothstep(1.,.35,r); gl_FragColor=vec4(c*a*night*k.y*.2,1.); } else { float a=(1.-abs(p.x))*(1.-p.y*p.y)*k.z; gl_FragColor=vec4((vec3(.5,.56,.6)*day+vec3(.05))*a*smoothstep(.04,.4,rain)*k.y*.55,1.); } }` });
  return m;
}
/** One material for each shape; those of the solid shapes share one program. */
export const material = (name) => (name === 'ball' ? round() : name === 'decal' ? spots() : name === 'sprite' ? shine() : solid(name));
/** The same movement of the corners for the shadow. */
export function shadow(name, layer) {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
  m.userData = { layer, key: 'market-depth', patch(sh) { Object.assign(sh.uniforms, { uKind: { value: KIND[name] || 0 }, uBelly: AIR.wet, uTiles: DEEP }); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + FORM).replace('#include <begin_vertex>', 'vec3 transformed,mkN; mkForm(transformed,mkN);'); sh.fragmentShader = 'uniform highp sampler2DArray uTiles; varying vec3 vT;\n' + sh.fragmentShader.replace('void main() {', 'void main() { if(texture(uTiles,vT).a<.42) discard;'); } }; return m;
}
/** Shapes that throw a shadow: the rest is small, flat, or stands on something that does. */
export const CASTS = new Set(['box', 'rod', 'hand', 'mound', 'sack', 'bag', 'basket', 'crate', 'cloth', 'umbrella', 'wheel', 'drape', 'tub', 'can']);
