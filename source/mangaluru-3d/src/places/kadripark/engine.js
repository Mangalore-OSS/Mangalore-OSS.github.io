// Shapes of the toy train of Kadri Park: the engine that looks like a steam engine, the open coaches, the inside of the tunnel. By hand from two videos (links in place.json), looked at 2026-12-30: ESTIMATED sizes, no names, no badges.
// Frame of each: middle of the vehicle, x to the right, -z the way it goes, 0 on top of the rails.
import * as THREE from 'three';
import { Kit } from '../../kit.js';
import { AIR } from '../../reveal.js';
import { sweep, arch } from './rails.js';
import { ENGINE, COACH, GAP, GAUGE, TUNNEL, TRAIN } from './track.js';

const RED = '#a8242a', GREY = '#c3cbd1', BLACK = '#17191c', BLUE = '#1c3765', POST = '#27497f', PALE = '#cfc8b6';
const mats = () => ({ paint: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, side: THREE.DoubleSide }), metal: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.34, metalness: 0.55 }), dark: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }), glow: new THREE.MeshBasicMaterial({ vertexColors: true }) });
/** What f draws, as a list of meshes: one for each material. */
function parts(f) { const k = new Kit(mats()), g = new THREE.Group(); k.frame(); f(k); k.build(g, 'always', {}); for (const m of g.children) if (m.userData.mat === 'glow') { m.castShadow = m.receiveShadow = false; m.material.userData = {}; } return g; }
const round = (k, mat, x, y, z, r, l, color, r2 = r, n = 22) => { const g = new THREE.CylinderGeometry(r2, r, l, n); k.add(mat, g, color, new THREE.Matrix4().makeRotationX(-Math.PI / 2).setPosition(x, y, z)); };
const up = (k, mat, x, y, z, r, h, color, r2 = r, n = 18) => k.add(mat, new THREE.CylinderGeometry(r2, r, h, n), color, new THREE.Matrix4().makeTranslation(x, y + h / 2, z));
const wheels = (k, Z, r = 0.17) => { for (const z of Z) { for (const s of [-1, 1]) { const g = new THREE.CylinderGeometry(r, r, 0.06, 20); k.add('metal', g, '#3c3a38', new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(s * GAUGE / 2, r - 0.005, z)); } k.tube('dark', [[-GAUGE / 2, r, z], [GAUGE / 2, r, z]], 0.028, '#2a2827', 8); } };

export const engine = () => parts((k) => {
  const L = ENGINE / 2; wheels(k, [-1.45, -0.75, 0.75, 1.45], 0.19); k.box('dark', -0.42, 0.2, -L + 0.35, 0.84, 0.2, ENGINE - 0.6, '#1d1c1c'); for (const s of [-1, 1]) for (const z of [-1.1, 1.1]) k.box('dark', s * 0.46 - 0.05, 0.12, z - 0.55, 0.1, 0.2, 1.1, '#262423');
  // red body, lower in front, with a pale line
  k.box('paint', -0.56, 0.4, -L + 0.3, 1.12, 0.5, 2.55, RED); k.box('paint', -0.62, 0.4, 0.55, 1.24, 0.5, L - 0.6, RED); for (const s of [-1, 1]) { k.box('paint', s * 0.565 - 0.006, 0.84, -L + 0.3, 0.012, 0.03, 2.55, '#e6ddcf'); k.box('paint', s * 0.622 - 0.006, 0.86, 0.55, 0.012, 0.035, L - 0.6, '#e6ddcf'); }
  // boiler: black, pale in the middle, bands of bright steel, a dark face with a star
  round(k, 'paint', 0, 1.3, -0.72, 0.45, 2.4, BLACK); round(k, 'paint', 0, 1.3, -1.22, 0.455, 0.62, GREY); for (const z of [-1.88, -1.54, -0.9, -0.2, 0.36]) round(k, 'metal', 0, 1.3, z, 0.465, 0.05, '#cdd2d5'); round(k, 'dark', 0, 1.3, -1.94, 0.43, 0.04, '#0f1011');
  for (let i = -4; i <= 4; i++) { const h = Math.sqrt(0.4 ** 2 - (i * 0.09) ** 2); k.box('metal', i * 0.09 - 0.008, 1.3 - h, -1.975, 0.016, 2 * h, 0.012, '#4a4d50'); } { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.055 : 0.14; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } const g = new THREE.ShapeGeometry(s); k.add('paint', g, '#e9ecee', new THREE.Matrix4().makeRotationY(Math.PI).setPosition(0, 1.3, -1.985)); }
  up(k, 'paint', 0, 1.7, -1.5, 0.11, 0.6, '#dfe3e5', 0.17); up(k, 'paint', 0, 2.3, -1.5, 0.185, 0.05, '#b9bfc3'); up(k, 'dark', 0, 2.32, -1.5, 0.13, 0.034, '#080808'); up(k, 'paint', 0, 1.7, -0.62, 0.16, 0.2, BLACK, 0.13); k.add('paint', new THREE.SphereGeometry(0.13, 16, 8, 0, 6.3, 0, 1.57), BLACK, new THREE.Matrix4().makeTranslation(0, 1.9, -0.62));
  round(k, 'dark', 0, 1.87, -1.86, 0.11, 0.2, '#101112'); round(k, 'glow', 0, 1.87, -1.965, 0.088, 0.01, '#fff2cf');
  // cab: pale grey, open at the sides, black round the front windows, black bowed roof, a round white plate
  for (const s of [-1, 1]) { const x = s * 0.6 - 0.025; k.box('paint', x, 0.9, 0.55, 0.05, 1.25, 0.36, GREY); k.box('paint', x, 0.9, 1.5, 0.05, 1.25, L - 1.55, GREY); k.box('paint', x, 0.9, 0.9, 0.05, 0.34, 0.12, GREY); k.box('paint', x, 1.98, 0.9, 0.05, 0.17, 0.62, GREY); k.tube('metal', [[s * 0.66, 0.95, 0.94], [s * 0.66, 1.85, 0.94]], 0.016, '#d9b02e', 7); { const g = new THREE.CylinderGeometry(0.29, 0.29, 0.02, 26); k.add('paint', g, '#eef0ee', new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(s * 0.637, 0.98, 1.85)); } }
  k.box('paint', -0.6, 0.9, 0.55, 1.2, 0.46, 0.05, BLACK); k.box('paint', -0.6, 2.0, 0.55, 1.2, 0.2, 0.05, BLACK); for (const x of [-0.6, -0.05, 0.5]) k.box('paint', x, 1.3, 0.55, 0.1, 0.72, 0.05, BLACK); k.box('paint', -0.6, 0.9, L - 0.1, 1.2, 0.5, 0.05, GREY); k.box('dark', -0.55, 0.88, 0.6, 1.1, 0.03, 1.5, '#2b2a29'); k.box('dark', -0.45, 0.9, 0.62, 0.9, 0.36, 0.3, '#33363a'); k.box('dark', 0.05, 0.9, 1.75, 0.4, 0.42, 0.34, '#4a3a30'); for (const x of [-0.25, 0, 0.22]) round(k, 'metal', x, 1.34, 0.72, 0.05, 0.02, '#c9cdd0');
  roof(k, 0.4, L + 0.1, 2.17, 0.72, 0.16, BLACK, null);
  // red cowcatcher and buffers
  k.box('paint', -0.56, 0.42, -L + 0.22, 1.12, 0.22, 0.09, RED); for (let i = -4; i <= 4; i++) k.tube('paint', [[i * 0.115, 0.5, -L + 0.24], [i * 0.085, 0.07, -L + 0.02]], 0.02, RED, 6); k.tube('paint', [[-0.42, 0.09, -L + 0.05], [0, 0.07, -L], [0.42, 0.09, -L + 0.05]], 0.022, RED, 6);
});
/** Bowed roof from z a to b. edge: colour of its rim. */
function roof(k, a, b, y, half, rise, color, edge) { const R = (half * half + rise * rise) / 2 / rise, t = Math.asin(half / R); for (const [r, c] of [[R, color], [R - 0.03, '#2a2d31']]) { const g = new THREE.CylinderGeometry(r, r, b - a, 12, 1, true, -t, 2 * t); k.add('paint', g, c, new THREE.Matrix4().makeRotationX(-Math.PI / 2).setPosition(0, y + rise - R, (a + b) / 2)); } if (edge) for (const s of [-1, 1]) k.box('paint', s * half - 0.02, y - 0.05, a, 0.04, 0.07, b - a, edge); for (const z of [a, b - 0.025]) { const s = new THREE.Shape(Array.from({ length: 9 }, (_, i) => { const q = -t + 2 * t * i / 8; return new THREE.Vector2(Math.sin(q) * R, Math.cos(q) * R - R + rise); }).concat([new THREE.Vector2(half, -0.05), new THREE.Vector2(-half, -0.05)])), g = new THREE.ExtrudeGeometry(s, { depth: 0.025, bevelEnabled: false }); k.add('paint', g, edge || color, new THREE.Matrix4().makeTranslation(0, y, z)); } }

/** Bays between the partitions, metres from the middle of the coach. */
export const WALLS = [-1.93, -0.645, 0.645, 1.93], SEAT = { y: 0.86, x: 0.36, back: 0.34 };
export const coach = () => parts((k) => {
  const l = COACH / 2; wheels(k, [-1.45, -1.05, 1.05, 1.45], 0.15); for (const z of [-1.25, 1.25]) k.box('dark', -0.4, 0.13, z - 0.42, 0.8, 0.14, 0.84, '#242221'); k.box('dark', -0.62, 0.3, -l, 1.24, 0.1, COACH, '#2b2a2b'); k.box('dark', -0.64, 0.4, -l, 1.28, 0.03, COACH, '#4a4744'); k.box('dark', -0.04, 0.26, -l - GAP, 0.08, 0.06, GAP + 0.1, '#1d1c1c');
  WALLS.forEach((z, i) => {
    k.box('metal', -0.6, 0.43, z - 0.025, 1.2, 0.83, 0.05, '#8f9291'); k.box('paint', -0.6, 0.5, z - 0.031, 1.2, 0.68, 0.062, PALE); k.tube('metal', [[-0.64, 1.28, z], [0.64, 1.28, z]], 0.024, '#bfc3c5', 8);
    for (const s of [-1, 1]) if (!(i === 0 && s < 0) && !(i === 3 && s > 0)) { k.box('paint', -0.6, SEAT.y - 0.05, s < 0 ? z - 0.42 : z + 0.03, 1.2, 0.05, 0.39, PALE); k.box('paint', -0.6, 0.45, s < 0 ? z - 0.36 : z + 0.3, 1.2, 0.36, 0.03, '#5a6470'); }
    for (const s of [-1, 1]) { const a = i === 0 ? z - 0.05 : z - 0.36, b = i === 3 ? z + 0.05 : z + 0.36, x = s * 0.645; k.box('paint', x - 0.02, 0.42, a, 0.04, 0.82, b - a, BLUE); k.box('paint', x - 0.024, 0.42, a, 0.048, 0.05, b - a, '#c9a43a'); k.tube('paint', [[x, 0.4, z], [x, 2.16, z]], 0.027, POST, 8); figure(k, s * 0.669, (a + b) / 2, s, i + (s > 0 ? 0 : 5)); }
  });
  for (const s of [-1, 1]) for (const z of [-1.29, 0, 1.29]) { k.box('metal', s * 0.72 - 0.13, 0.2, z - 0.2, 0.26, 0.03, 0.4, '#d8dad8'); for (const q of [-0.17, 0.17]) k.tube('metal', [[s * 0.62, 0.36, z + q], [s * 0.74, 0.21, z + q]], 0.012, '#d8dad8', 5); k.tube('metal', [[s * 0.67, 0.62, z + 0.33], [s * 0.72, 0.66, z + 0.33], [s * 0.72, 1.02, z + 0.33], [s * 0.67, 1.06, z + 0.33]], 0.011, '#dfe2e4', 6); }
  roof(k, -l - 0.05, l + 0.05, 2.15, 0.76, 0.2, '#23272d', '#8e2b2c'); for (let z = -1.93; z < 2; z += 0.6433) k.tube('dark', Array.from({ length: 7 }, (_, i) => { const x = -0.7 + i * 1.4 / 6; return [x, 2.17 + 0.17 * (1 - (x / 0.72) ** 2), z]; }), 0.013, '#14161a', 5);
  k.box('paint', -0.31, 1.98, l - 0.02, 0.62, 0.17, 0.02, '#1f4c9c'); for (const s of [-1, 1]) { k.box('paint', s * 0.77 - 0.01, 1.96, -0.3, 0.02, 0.17, 0.6, '#1f4c9c'); for (let i = 0; i < 6; i++) k.box('paint', s * 0.783 - 0.002, 2.01, -0.25 + i * 0.085, 0.004, 0.07, 0.05, '#dfe6f2'); }
  for (const z of [-0.97, 0.97]) k.box('glow', -0.025, 2.285, z - 0.3, 0.05, 0.03, 0.6, '#f4f8ff'); const C = ['#ff3b2f', '#33e06a', '#3b77ff', '#ffc23a']; let c = 0; for (const s of [-1, 1]) for (let z = -l + 0.1; z < l; z += 0.3) k.add('glow', new THREE.OctahedronGeometry(0.02), C[c++ % 4], new THREE.Matrix4().makeTranslation(s * 0.735, 2.09 + 0.03 * Math.sin(z * 9), z));
});
/** Painted children and animals on the blue panels: here only a round head, a body, arms; which ones is made up. */
function figure(k, x, z, s, i) {
  const disc = (r, y, d, c, e = 0) => { const g = new THREE.CircleGeometry(r, 14); k.add('paint', g, c, new THREE.Matrix4().makeRotationY(s * Math.PI / 2).setPosition(x + s * (0.002 + e), y, z + d)); }, body = ['#e2473a', '#f0b93b', '#4fa85a', '#eef0ee', '#e77fa4'][i % 5], skin = ['#e8b98f', '#d99a6c', '#f1f1ea', '#c98f5e'][i % 4];
  k.box('paint', x - 0.001, 0.62, z - 0.055, 0.004, 0.22, 0.11, body); for (const d of [-0.04, 0.04]) k.box('paint', x - 0.001, 0.52, z + d - 0.017, 0.004, 0.11, 0.034, '#2c3f77'); for (const d of [-1, 1]) k.box('paint', x - 0.001, 0.75, z + (d < 0 ? -0.14 : 0.05), 0.004, 0.035, 0.09, skin); disc(0.085, 0.94, 0, i % 3 ? '#2a1d18' : '#8a5a34'); disc(0.072, 0.92, 0, skin, 0.002); for (const d of [-0.026, 0.026]) disc(0.011, 0.93, d, '#1b1b1b', 0.004); disc(0.016, 0.895, 0, '#b5443a', 0.004);
}

/** Inside of the tunnel: grey render with lines like large blocks. It takes no light from the sky: day falls in at both mouths, a strip of red and blue light runs along the top. lamp: { value } are the lamps of the train on, where: { value } s of its front. */
export function inside(lamp, where) {
  const { a, b } = TUNNEL, prof = arch(0, 18).map(([x, y]) => [x, y]).reverse(), g = sweep(prof, a - 0.1, b + 0.1, 0.75), len = g.attributes.uv.array.reduce((m, v, i) => (i % 2 ? m : Math.max(m, v)), 0);
  const m = new THREE.ShaderMaterial({ uniforms: { uDay: AIR.day, uLamp: lamp, uAt: where, uA: { value: a }, uB: { value: b }, uLen: { value: len }, uTrain: { value: TRAIN } }, vertexShader: 'varying vec2 vU; varying vec3 vP; void main(){ vU=uv; vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', side: THREE.DoubleSide,
    fragmentShader: `uniform float uDay,uLamp,uAt,uA,uB,uLen,uTrain; varying vec2 vU; varying vec3 vP;
    float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y); }
    void main(){ float s=vU.y, side=min(vU.x,uLen-vU.x), up=smoothstep(1.6,uLen*.5,side); vec2 q=vec2(s/1.9,side/.92); q.x+=.5*mod(floor(q.y),2.); vec2 e=min(fract(q),1.-fract(q))*vec2(1.9,.92); float line=smoothstep(.0,.03,min(e.x,e.y));
      vec3 c=vec3(.42,.43,.45)*(.72+.35*n(vec2(s*.9,side*1.6))+.12*n(vec2(s*7.,side*9.)))*(.35+.65*line)*(1.-.3*smoothstep(1.2,.2,side)); float d=min(s-uA,uB-s); vec3 l=vec3(.5,.55,.62)*uDay*(1.1*exp(-d/1.5)+.32*exp(-d/5.))+vec3(.012,.012,.016);
      float k=mod(s,3.2)/3.2; vec3 tint=k<.5?vec3(1.,.09,.12):vec3(.12,.2,1.); float strip=smoothstep(.09,.03,abs(vU.x-uLen*.5+.35)); float mixes=smoothstep(.0,.2,k)*smoothstep(.7,.5,k); tint=mix(vec3(.16,.2,1.),vec3(1.,.12,.14),mixes); l+=tint*(.42*up*up*up+.02); float a=uAt-uTrain; l+=uLamp*(vec3(.4,.41,.44)*smoothstep(a-2.,a+1.,s)*smoothstep(uAt-3.,uAt-6.,s)*(.35+.65*smoothstep(.2,1.5,side))*(1.-.6*up)*(.75+.25*cos((uAt-s)*3.24))+vec3(1.,.9,.7)*exp(-max(0.,s-uAt)/6.)*step(uAt-1.,s)*.45);
      gl_FragColor=vec4(c*l+tint*strip*.9,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }); const o = new THREE.Mesh(g, m); o.name = 'kadripark-tunnel'; return o;
}

