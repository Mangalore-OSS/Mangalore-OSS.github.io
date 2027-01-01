// Water thrown up by hooves and feet: drops that fly and fall, and a cloud of fine spray that hangs in the air behind the pair.
// Everything flies on the graphics card: here only the start of each drop is written down, in a ring that is used again and again. Nothing new is made while it runs.
import * as THREE from 'three';
import { clock } from '../../reveal.js';
import { WATER } from './field.js';

const VERT = `attribute vec4 aP; attribute vec4 aV; attribute vec3 aS; uniform float uNow; varying vec2 vQ; varying vec4 vK;
void main(){ float t=uNow-aP.w, life=aV.w; vQ=position.xy; vK=vec4(t/life,aS.y,aS.z,1.); if(t<0.||t>life||life<=0.){ gl_Position=vec4(2.,2.,2.,1.); return; }
  #ifdef MIST
    float drag=(1.-exp(-t*2.2))/2.2; vec3 p=aP.xyz+aV.xyz*drag; p.y-=.55*t*t; float R=aS.x*(.35+1.5*sqrt(vK.x)); p.y=max(p.y,${WATER.toFixed(2)}+R*.32);
    vec4 q=viewMatrix*vec4(p,1.); float a=aS.z*6.3+t*(aS.z-.5)*1.4; q.xy+=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy*R; vK.w=smoothstep(.6,3.,-q.z); gl_Position=projectionMatrix*q;
  #else
    vec3 v=aV.xyz-vec3(0.,9.8*t,0.), p=aP.xyz+aV.xyz*t-vec3(0.,4.9*t*t,0.); if(p.y<${(WATER - 0.02).toFixed(2)}){ gl_Position=vec4(2.,2.,2.,1.); return; }
    vec4 q=viewMatrix*vec4(p,1.); vec3 w=(viewMatrix*vec4(v,0.)).xyz; vec2 d=length(w.xy)>.01?normalize(w.xy):vec2(0.,1.); float L=aS.x*(1.+min(2.6,length(w.xy)*.22)); q.xy+=d*position.y*L+vec2(d.y,-d.x)*position.x*aS.x; vK.w=smoothstep(.3,1.2,-q.z); gl_Position=projectionMatrix*q;
  #endif
}`;
const FRAG = `varying vec2 vQ; varying vec4 vK; uniform vec3 uSun,uSky;
float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y); }
void main(){ float r=length(vQ);
  #ifdef MIST
    vec2 p=vQ*2.3+vK.z*37.; float n=n2(p)*.5+n2(p*2.3+5.)*.3+n2(p*5.7+9.)*.2, body=smoothstep(1.,.15,r+(n-.5)*.7), speck=smoothstep(.62,.8,n2(vQ*26.+vK.z*91.)); float a=body*(.62*n+.35*speck*(1.-vK.x))*(1.-smoothstep(.35,1.,vK.x))*smoothstep(0.,.06,vK.x)*vK.w*.5; if(a<.004) discard;
    vec3 c=mix(vec3(.29,.205,.12),vec3(.70,.64,.54),clamp(vK.y+.35*n+.2*vQ.y,0.,1.)); gl_FragColor=vec4(c*(uSky+uSun*(.5+.35*vQ.y)),a);
  #else
    float a=smoothstep(1.,.55,r)*(1.-smoothstep(.75,1.,vK.x))*vK.w; if(a<.01) discard; vec3 c=mix(vec3(.27,.19,.10),vec3(.62,.57,.48),vK.y); gl_FragColor=vec4(c*(uSky+uSun*.6)+uSun*.55*smoothstep(.45,0.,length(vQ-vec2(-.2,.3)))*vK.y,a*.9);
  #endif
}`;

export function splash({ drops = 3200, mist = 420 } = {}) {
  const U = { uNow: { value: 0 }, uSun: { value: new THREE.Color(1.9, 1.7, 1.35) }, uSky: { value: new THREE.Color(0.55, 0.62, 0.72) } }, root = new THREE.Group(); root.name = 'play-kambala-splash';
  const ring = (n, defines, order) => {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = n; const A = { aP: 4, aV: 4, aS: 3 }, arr = {}; for (const k in A) { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * A[k]), A[k]); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); arr[k] = a; } for (let i = 0; i < n; i++) arr.aP.array[i * 4 + 3] = -99;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, defines, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false })); m.frustumCulled = false; m.renderOrder = order; root.add(m); let next = 0, from = 0, put = 0;
    return { m, add(x, y, z, vx, vy, vz, life, size, white) { const i = next, P = arr.aP.array, V = arr.aV.array, S = arr.aS.array; P[i * 4] = x; P[i * 4 + 1] = y; P[i * 4 + 2] = z; P[i * 4 + 3] = U.uNow.value; V[i * 4] = vx; V[i * 4 + 1] = vy; V[i * 4 + 2] = vz; V[i * 4 + 3] = life; S[i * 3] = size; S[i * 3 + 1] = white; S[i * 3 + 2] = Math.random(); next = (next + 1) % n; put++; },
      /** Only the places that were written go to the card. */ send() { if (!put) return; for (const k in A) { const a = arr[k], s = A[k]; a.clearUpdateRanges(); if (put >= n) a.addUpdateRange(0, n * s); else if (from + put <= n) a.addUpdateRange(from * s, put * s); else { a.addUpdateRange(from * s, (n - from) * s); a.addUpdateRange(0, (from + put - n) * s); } a.needsUpdate = true; } from = next; put = 0; } };
  };
  const D = ring(drops, {}, 6), M = ring(mist, { MIST: 1 }, 5), R = (a, b) => a + (b - a) * Math.random();
  return { root, U,
    /** A hoof or a foot strikes the water at (x, z) of the scene; (dx, dz) the way they run, hard 0..1. */
    strike(x, z, dx, dz, v, hard) { const n = Math.round(18 + 30 * hard); for (let i = 0; i < n; i++) { const f = R(-0.15, 0.62) * v, s = R(-1, 1), q = s * (1.2 + 2.6 * hard), h = R(1.3, 3.3 + 3.9 * hard) * (1 - 0.35 * Math.abs(s)); D.add(x + R(-0.12, 0.12), WATER + 0.02, z + R(-0.12, 0.12), dx * f - dz * q, h, dz * f + dx * q, R(0.5, 1.25), R(0.012, 0.036) * (1 + 0.4 * hard), R(0.25, 1)); }
      for (let i = 0; i < 2 + Math.round(hard * 2); i++) { const q = R(-1.5, 1.5); M.add(x, WATER + 0.12, z, dx * v * R(0.1, 0.45) - dz * q, R(0.8, 2.6) * (0.6 + 0.6 * hard), dz * v * R(0.1, 0.45) + dx * q, R(0.45, 0.95), R(0.28, 0.62) * (0.7 + 0.5 * hard), R(0.1, 0.75)); } },
    /** The cloud that stands behind the pair for a moment. */
    haze(x, z, dx, dz, v) { const q = R(-1, 1); M.add(x - dz * q, WATER + R(0.2, 0.9), z + dx * q, dx * v * R(0.12, 0.4), R(0.3, 1.3), dz * v * R(0.12, 0.4), R(0.5, 1.15), R(0.4, 0.8), R(0.35, 0.9)); },
    update() { U.uNow.value = clock.uTime.value; D.send(); M.send(); }, dispose() { for (const q of [D, M]) { q.m.geometry.dispose(); q.m.material.dispose(); } } };
}
