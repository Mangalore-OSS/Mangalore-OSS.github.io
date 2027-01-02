// Lime plaster that stood in forty monsoons or so, and the laterite under it. Worked out where one looks, from metres, so that nothing repeats and nothing of a photograph is used.
// Every corner carries three numbers (wear): how dark with black growth, how much plaster is gone, how light the wash is. Where how much of it lies follows the postcard (the south side of the pedestal and the west wall of the house are dark, the rest nearly white); the single stains are MADE UP.
import { recipe } from '../ready.js';
import * as THREE from 'three';
import { LEAN } from '../../lean.js';

const DICED = `float net(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); vec2 o=vec2(0.,1.); return mix(mix(mix(dice(i),dice(i+o.yxx),f.x),mix(dice(i+o.xyx),dice(i+o.yyx),f.x),f.y),mix(mix(dice(i+o.xxy),dice(i+o.yxy),f.x),mix(dice(i+o.xyy),dice(i+o.yyy),f.x),f.y),f.z); }`;
/** bump: how rough. */
export const plaster = recipe('lime', ({ key = 'then-lime', wash = [0.76, 0.715, 0.625] } = {}) => {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.95, side: THREE.DoubleSide, envMapIntensity: 0.9 }); m.name = key;
  m.userData = { key, patch(sh) {
    sh.vertexShader = 'attribute vec3 wear; varying vec3 vWear; varying vec3 vLp; varying vec2 vWm;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWear=wear; vLp=position; vWm=uv;');
    sh.fragmentShader = `varying vec3 vWear, vLp; varying vec2 vWm; float limeH; float limeBare; float limeWet;
      float dice(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); }
      ${LEAN.bare ? 'float rvN(vec3 x); float net(vec3 p){ return rvN(p); }' /* a phone looks the dice up in a small picture (src/reveal.js): worked out, these walls took it longer than everything else together. Single stains lie elsewhere then, as many and as large */ : DICED}
      /* the same on turned axes in two sizes: its net of squares does not show */ float nt(vec3 p){ vec3 q=mat3(.8,.36,-.48,-.6,.48,-.64,0.,.8,.6)*p; return .68*net(q+1.7)+.32*net(q.zxy*1.93+8.); }
      /* rough stones of laterite bedded in lime, no courses: [how far inside a stone, its number] */
      vec2 stones(vec2 p){ p/=vec2(.27,.2); vec2 i=floor(p), f=p-i; float a=9., b=9., n=0.; for(int y=-1;y<2;y++) for(int x=-1;x<2;x++){ vec2 o=vec2(float(x),float(y)), c=i+o; float h=dice(vec3(c,7.)); vec2 d=o+.5+.72*(vec2(h,dice(vec3(c,3.)))-.5)-f; float l=dot(d,d); if(l<a){ b=a; a=l; n=h; } else if(l<b) b=l; } return vec2(smoothstep(.05,.24,sqrt(b)-sqrt(a)),n); }\n` + sh.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 P=vLp; float far=length(vViewPosition), nr=1.-smoothstep(7.,26.,far), n1=rvN(P*.83+3.), n2=nt(P*3.1), n3=nt(P*11.), n4=nt(P*43.), n5=rvN(P*vec3(130.));
        vec3 c=vec3(${wash.map((v) => v.toFixed(3)).join()})*vWear.z*(.84+.15*n1+.09*n2+.06*n3+.05*(n4-.5)*nr);
        /* old coats of wash in patches, a little yellow or grey */
        c=mix(c,c*vec3(1.02,.95,.82),smoothstep(.5,.75,rvN(P*1.7+20.))*.5); c=mix(c,c*vec3(.86,.87,.86),smoothstep(.55,.8,rvN(P*2.3+40.))*.5);
        /* rain runs down and leaves dark lines; they wander a little and end at different heights */
        float w=vWm.x+.05*rvN(vec3(vWm.x*2.,vWm.y*1.3,1.)), r1=rvN(vec3(w*7.,vWm.y*.33,2.)), r2=rvN(vec3(w*23.,vWm.y*.7,9.)), run=smoothstep(.5,.86,r1*.62+r2*.5)*(.55+.45*n3);
        float grow=smoothstep(.34,.86,n1*.35+n2*.34+n3*.2+.12*n4+vWear.x*.52-.13), dirt=clamp(vWear.x*(.35+1.05*run)+grow*vWear.x*.95,0.,1.);
        limeWet=dirt; c=mix(c,mix(vec3(.15,.135,.108),vec3(.065,.06,.052),n3)*(.8+.4*n4),dirt*.9); c=mix(c,vec3(.2,.2,.1)*(.6+.6*n4),smoothstep(.45,.9,vWear.x*.6+n2*.5)*.22*vWear.x);
        /* fine cracks, as in a dried pond, and a few long ones */
        float mp=max(length(fwidth(P))*.7,1e-5), q=nt(P*1.15+.1*n3+23.4), q2=nt(P*4.3+.12*n4+50.), g1=max(fwidth(q)/mp,.5), g2=max(fwidth(q2)/mp,1.4), k1=1.-smoothstep(.0012,.0028+.0002*far,abs(q-.5)/g1), k2=(1.-smoothstep(.0006,.0018+.0006*far,abs(q2-.5)/g2))*nr; /* the breadth of a crack is in metres, the same everywhere */ float crack=max(k1*smoothstep(.57,.68,nt(P*.9+41.)),k2*.6*smoothstep(.56,.68,nt(P*1.9+30.))); c*=1.-.55*crack*(1.-.6*smoothstep(15.,45.,far));
        /* where it has come off: laterite, pitted, with lime left in the joints */
        float off=vWear.y+.5*(n2-.5)+.36*(n3-.5)+.14*(n4-.5)*vWear.y; limeBare=smoothstep(.49,.545,off); vec2 st=${LEAN.bare ? 'limeBare<=0. ? vec2(1.,.5) : ' : ''}stones(vWm+.014*vec2(n3,n4)); float pit=smoothstep(.46,.66,nt(P*29.)); vec3 rock=mix(vec3(.30,.155,.085),vec3(.2,.115,.075),st.y)*(.65+.5*n3+.3*(n4-.5)); rock=mix(rock,vec3(.42,.28,.14),.35*smoothstep(.5,.8,n4)); rock*=1.-.45*pit; rock=mix(vec3(.46,.40,.31)*(.7+.4*n4),rock,st.x); rock=mix(rock,vec3(.55,.49,.4)*(.7+.35*n3+.2*n4),.85*smoothstep(.38,.56,nt(P*5.1+15.)*.7+.3*n4)); rock=mix(rock,vec3(.1,.09,.075),dirt*.6+.45*smoothstep(.5,.72,nt(P*3.3+60.)));
        float lip=smoothstep(.43,.49,off)*(1.-limeBare); c=mix(c,c*1.07+.02,lip*.8); c=mix(c,rock,limeBare); diffuseColor.rgb=c;
        limeH=(n2*.006+n3*.0032+n4*.0011*nr+n5*.0004*nr)*(1.-limeBare)-crack*.0008+limeBare*(-.021+.012*st.x-.011*pit*nr+.006*n3); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.95,.82,limeWet*.5);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { float H=limeH*(1.-smoothstep(26.,70.,length(vViewPosition))); vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition), r1=cross(sy,normal), r2=cross(normal,sx); float dt=dot(sx,r1); vec3 gr=sign(dt)*(dFdx(H)*r1+dFdy(H)*r2); normal=normalize(max(abs(dt),1e-9)*normal-gr); }`); } };
  return m;
});

/** Collects patches of wall: corners with normal, metres (along, up) and wear. */
export class Lime {
  constructor() { this.P = []; this.U = []; this.W = []; this.I = []; this.N = []; }
  /** nu x nv fields from at(i / nu, j / nv) -> { p: [x, y, z], u: [along, up], w: [dark, gone, light], n? }. Normals are worked out for the whole patch, smooth inside it. */
  grid(nu, nv, at, { flip = false, close = false } = {}) {
    const k = this.P.length / 3, w = nu + 1; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = at(i / nu, j / nv); this.P.push(...q.p); this.U.push(...q.u); this.W.push(...q.w); if (i < nu && j < nv) { const a = k + j * w + i; flip ? this.I.push(a, a + w, a + 1, a + 1, a + w, a + w + 1) : this.I.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); } }
    // smooth normals
    const P = this.P, g = (i, j) => (k + j * w + i) * 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = g(i ? i - 1 : close ? nu - 1 : 0, j), b = g(i < nu ? i + 1 : close ? 1 : nu, j), c = g(i, Math.max(0, j - 1)), d = g(i, Math.min(nv, j + 1)), x = [0, 1, 2].map((q) => P[b + q] - P[a + q]), y = [0, 1, 2].map((q) => P[d + q] - P[c + q]), n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], l = Math.hypot(...n) || 1; this.N.push(...n.map((v) => v / l * (flip ? -1 : 1))); } return this;
  }
  /** A flat field with four corners, [x, y, z] each, seen from the side where they run a, b, c, d against the clock. w: wear of all or a function of the height. */
  flat(a, b, c, d, w = [0.2, 0, 1], step = 0.6) { const L = (p, q) => Math.hypot(...p.map((v, i) => v - q[i])), nu = Math.max(1, Math.round(L(a, b) / step)), nv = Math.max(1, Math.round(L(a, d) / step)), ax = a[0] * 0.77 + a[2] * 0.64, lu = L(a, b), lv = L(a, d); return this.grid(nu, nv, (u, v) => { const p = [0, 1, 2].map((i) => (a[i] * (1 - u) + b[i] * u) * (1 - v) + (d[i] * (1 - u) + c[i] * u) * v); return { p, u: [ax + u * lu, Math.abs(d[1] - a[1]) > 0.01 ? p[1] : p[2] * 0.7 + v * lv * 0.3], w: typeof w === 'function' ? w(p, u, v) : w }; }); }
  done() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.U, 2)); g.setAttribute('wear', new THREE.Float32BufferAttribute(this.W, 3)); g.setIndex(this.I); return g; }
}
