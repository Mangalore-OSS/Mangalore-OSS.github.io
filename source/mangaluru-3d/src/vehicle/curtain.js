// Rain curtains for an auto-rickshaw: black rexine below, clear plastic above, buckled to the rod under the roof edge.
// They unroll when it rains and roll up again afterwards (AIR.screen, 0 = rolled up, 1 = down).
import * as THREE from 'three';
import { AIR } from '../reveal.js';

const Z0 = 1.03, Z1 = 1.86, TOP = 1.572, BOTTOM = 0.6, SPLIT = 0.5; // metres from the nose, and above the road
const HANG = `uniform float uDrop,uRainC; attribute vec2 hang;
  float curtainX(vec2 h){ float t=uTime, v=h.y; float f=sin(h.x*27.+sin(h.x*8.)*1.4)*(.005+.011*v)+sin(h.x*61.)*.0022; float wind=v*v*(.006+.02*uRainC)*(sin(t*4.1+h.x*4.)+.5*sin(t*7.3+h.x*9.)); return mix(.572,.668,smoothstep(0.,.62,v*uDrop))+f*uDrop+wind*uDrop; }
  vec3 curtainN(vec2 h,float s){ float e=.012; float dz=(curtainX(h+vec2(e,0.))-curtainX(h-vec2(e,0.)))/(2.*e*${(Z1 - Z0).toFixed(2)}), dy=(curtainX(h+vec2(0.,e))-curtainX(h-vec2(0.,e)))/(-2.*e*${(TOP - BOTTOM).toFixed(2)}); return normalize(vec3(s,-dy,-dz)); }`;
function patch(clear) {
  return (sh) => {
    sh.uniforms.uDrop = AIR.screen; sh.uniforms.uRainC = AIR.rain;
    sh.vertexShader = sh.vertexShader.replace('void main() {', `${HANG}\nvarying vec2 vHang; void main() { vHang=hang;`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=curtainN(hang,sign(position.x));')
      .replace('#include <begin_vertex>', `vec3 transformed=position; transformed.x=sign(position.x)*(curtainX(hang)+(abs(position.x)-.6)); transformed.y=${TOP.toFixed(3)}-(${TOP.toFixed(3)}-position.y)*uDrop;`);
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'varying vec2 vHang; uniform float uDrop,uRainC; void main() { if(uDrop<.03) discard;');
    if (!clear) sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      { float seam=smoothstep(.006,.002,abs(vHang.y-${(SPLIT + 0.02).toFixed(2)}))+smoothstep(.006,.002,abs(vHang.y-.965)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.075),min(1.,seam)*step(.5,fract(vHang.x*70.))); diffuseColor.rgb*=.75+.5*rvN(vec3(vHang*vec2(60.,70.),1.)); diffuseColor.rgb+=vec3(.05,.03,.018)*smoothstep(.72,1.,vHang.y)*rvN(vec3(vHang*9.,4.)); }`);
    else sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `
      { vec2 g=vHang*vec2(58.,66.); float a=0.; vec2 i=floor(g),f=fract(g)-.5; float r=rvH(vec3(i,2.)); a+=smoothstep(.34*r+.05,.12*r,length(f))*step(r,.25+.5*uRainC);
        float c=floor(vHang.x*46.),y=fract(vHang.y*1.1-uTime*(.18+.3*rvH(vec3(c,1.,5.)))+rvH(vec3(c,7.,1.))); a+=smoothstep(.22,.05,abs(fract(vHang.x*46.)-.5))*smoothstep(.0,.03,y)*smoothstep(.34,.05,y)*step(rvH(vec3(c,3.,3.)),uRainC*.6)*.7;
        vec3 sp_=reflectedLight.directSpecular+reflectedLight.indirectSpecular; diffuseColor.a=clamp(diffuseColor.a+dot(sp_,vec3(.4))+a*.22*uWet,0.,.8); outgoingLight+=a*.06*(1.-uNight)*vec3(1.); }
      #include <opaque_fragment>`);
  };
}
let shared = null;
function build() {
  const black = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.36, side: THREE.DoubleSide }), clear = new THREE.MeshStandardMaterial({ color: '#c9d3d5', roughness: 0.1, transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.4 });
  Object.assign(black.userData, { key: 'curtain', layer: 'traffic', patch: patch(false) }); Object.assign(clear.userData, { key: 'curtainclear', layer: 'traffic', patch: patch(true) });
  const grid = () => { const P = [], H = [], C = [], I = []; return { P, H, C, I, sheet(s, u0, u1, v0, v1, nu, nv, out, col) { const b = P.length / 3, c = new THREE.Color(col); for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = u0 + (u1 - u0) * i / nu, v = v0 + (v1 - v0) * j / nv; P.push(s * (0.6 + out), TOP + (BOTTOM - TOP) * v, Z0 + (Z1 - Z0) * u); H.push(u, v); C.push(c.r, c.g, c.b); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = b + j * (nu + 1) + i, d = a + nu + 1; I.push(a, d, a + 1, a + 1, d, d + 1); } }, done() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(P.length).fill(1), 3)); g.setAttribute('hang', new THREE.Float32BufferAttribute(H, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g; } }; };
  const B = grid(), T = grid();
  for (const s of [-1, 1]) {
    B.sheet(s, 0, 1, SPLIT, 1, 60, 10, 0, '#141517'); B.sheet(s, 0, 1, 0, 0.045, 60, 2, 0.001, '#141517'); B.sheet(s, 0, 0.022, 0.045, SPLIT, 1, 8, 0.001, '#17181a'); B.sheet(s, 0.978, 1, 0.045, SPLIT, 1, 8, 0.001, '#17181a');
    for (const u of [0.17, 0.5, 0.83]) { B.sheet(s, u - 0.013, u + 0.013, -0.012, 0.25, 1, 6, 0.005, '#0c0d0e'); B.sheet(s, u - 0.022, u + 0.022, 0.13, 0.175, 1, 1, 0.011, '#34373b'); B.sheet(s, u - 0.02, u + 0.02, 0.185, 0.2, 1, 1, 0.01, '#34373b'); }
    T.sheet(s, 0.02, 0.98, 0.04, SPLIT + 0.01, 60, 10, 0, '#ffffff');
  }
  return { geo: [B.done(), T.done()], mats: [black, clear] };
}
/** A pair of curtains in the vehicle's own space: x across, y up, z back from the nose. */
export function curtains() {
  shared ||= build(); const G = new THREE.Group(); G.name = 'curtains';
  shared.geo.forEach((g, i) => { const m = new THREE.Mesh(g, shared.mats[i]); m.name = 'curtain'; m.userData.plain = true; m.receiveShadow = !i; if (i) m.renderOrder = 3; G.add(m); }); return G;
}
export const curtainMats = () => (shared ||= build()).mats;
