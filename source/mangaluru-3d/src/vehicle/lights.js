// Lamps that belong to the body. Each vehicle's lamp positions come from its own drawing, and the depth comes from
// its own mesh, so a light can never hang in front of or beside the vehicle. Also the light inside at night.
// Lamp sizes and places follow the drawn models; how bright and how warm they are is an estimate.
import { AIR } from '../reveal.js';
import * as THREE from 'three';

/** Outermost surface of the body at lateral x and height y. dir -1: nose, +1: tail. Moves x inward until the body is met. */
function skin(g, x, y, dir) {
  const P = g.attributes.position.array, I = g.index?.array, n = I ? I.length : P.length / 3, at = (k) => (I ? I[k] : k) * 3;
  for (let q = 0; q < 14; q++, x *= 0.96) {
    let best = null; for (let k = 0; k < n; k += 3) { const a = at(k), b = at(k + 1), c = at(k + 2), ax = P[a] - x, ay = P[a + 1] - y, bx = P[b] - x, by = P[b + 1] - y, cx = P[c] - x, cy = P[c + 1] - y; const u = bx * cy - by * cx, v = cx * ay - cy * ax, w = ax * by - ay * bx, s = u + v + w; if (Math.abs(s) < 1e-9 || !((u >= 0 && v >= 0 && w >= 0) || (u <= 0 && v <= 0 && w <= 0))) continue; const z = (u * P[a + 2] + v * P[b + 2] + w * P[c + 2]) / s; if (best === null || (z - best) * dir > 0) best = z; }
    if (best !== null) return [x, best];
  }
  return null;
}
const pair = (x, y, hx, hy) => [[x, y, hx, hy], [-x, y, hx, hy]];
function tails(v) {
  const W = v.W / 2, d = v.def; if (v.type === 'bus') return [...pair(W - 0.13, 0.83, 0.07, 0.09), ...pair(W - 0.13, 1.43, 0.07, 0.09)]; if (v.type === 'auto') return pair(0.52, 0.81, 0.055, 0.05);
  if (v.two) return v.type === 'bike' ? [[0, 0.818, 0.06, 0.034]] : [[0, 0.72, 0.1, 0.045]]; if (v.tail) return pair(...v.tail); if (!d) return [];
  if (d.tail === 'van') return pair(0.59, 0.825, 0.065, 0.075); if (d.tail === 'tall') return pair(W - 0.1, 1.15, 0.1, 0.29); const w = d.tail === 'suv' ? 0.36 : 0.32; return pair(W - w / 2, v.fn.T(v.L - 0.12) - 0.13, w / 2, 0.11);
}
/** {head: [[x, y, z, r]], tail: [[x, y, z, hx, hy]]} in the model's own metres (nose at z = 0). */
export function lampsOf(v) {
  if (v.lamps) return v.lamps; let H = v.two ? [v.type === 'bike' ? [0, 0.915, 0.07] : [0, 0.995, 0.07]] : v.atlas.bulbs || []; const top = Math.max(0, ...H.map((h) => h[2])); H = H.filter((h) => h[2] > top * 0.97);
  const head = [], tail = []; for (const [x, y, r] of H) { const s = skin(v.fork || v.body, x, y, -1); if (s) head.push([s[0], y, s[1], r]); } for (const [x, y, a, b] of tails(v)) { const s = skin(v.body, x, y, 1); if (s) tail.push([s[0], y, s[1], a, b]); } return (v.lamps = { head: head.slice(0, 4), tail: tail.slice(0, 4) });
}
// Inside: [floor, ceiling, half width, front, back, strength, warmth]. Buses run with the lights on; an auto has one small lamp; cars and trucks are normally dark but for the dashboard.
export const INSIDE = { bus: [0.84, 3.0, 1.1, 0.5, 10.1, 1, 0], auto: [0.36, 1.72, 0.56, 0.62, 2.5, 0.6, 1], ape: [0.5, 1.66, 0.52, 0.4, 1.38, 0.1, 1], ace: [0.5, 1.78, 0.62, 0.4, 1.4, 0.09, 1], truck: [0.75, 2.2, 0.84, 0.5, 1.85, 0.12, 1] };
export function litBody(v) {
  const { head, tail } = lampsOf(v), pad = (a, f) => Array.from({ length: 4 }, (_, i) => f(a[i])), c = INSIDE[v.type] || (v.two ? null : [0.4, v.H - 0.05, v.W / 2 - 0.13, 0.7, v.L - 0.4, 0.035, 1]);
  return { uHL: { value: pad(head, (h) => (h ? new THREE.Vector4(...h) : new THREE.Vector4(0, -9, 0, 0.01))) }, uTL: { value: pad(tail, (t) => (t ? new THREE.Vector4(t[0], t[1], t[3], t[4]) : new THREE.Vector4(0, -9, 0, 0))) }, uTZ: { value: v.L - 0.5 }, uDay: AIR.day, uHead: { value: 0 }, uTail: { value: 0 }, uCab: { value: 0 }, uIn: { value: c ? new THREE.Vector4(c[0], c[1], c[2], c[5]) : new THREE.Vector4(0, 0, 0, 0) }, uInZ: { value: c ? new THREE.Vector3(c[3], c[4], c[6]) : new THREE.Vector3() } };
}
export function lampShader(sh, U) {
  Object.assign(sh.uniforms, U); sh.vertexShader = 'varying vec3 vLP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vLP=position;');
  sh.fragmentShader = 'varying vec3 vLP; uniform vec4 uHL[4],uTL[4],uIn; uniform vec3 uInZ; uniform float uTZ,uHead,uTail,uCab,uDay;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
   if(uHead>.01&&gl_FrontFacing){ float e=0.; for(int i=0;i<4;i++) if(abs(vLP.z-uHL[i].z)<min(.22,uHL[i].w*2.)){ float d=length(vLP.xy-uHL[i].xy)/uHL[i].w; e+=smoothstep(1.05,.55,d)*.55+smoothstep(.5,.05,d)*3.; } totalEmissiveRadiance+=vec3(1.,.93,.79)*e*uHead*2.2; }
   if(uTail>.01&&vLP.z>uTZ){ float e=0.; for(int i=0;i<4;i++){ vec2 q=abs(vLP.xy-uTL[i].xy)-uTL[i].zw; e=max(e,smoothstep(.012,-.02,max(q.x,q.y))); } e*=smoothstep(1.4,2.4,diffuseColor.r/(diffuseColor.g+.01)); totalEmissiveRadiance+=vec3(diffuseColor.r+.05,.045*diffuseColor.r,.03*diffuseColor.r)*e*uTail*1.7; /* a red lens lets only red through; more green than this and it turns orange when bright */ }
   if(uIn.w>.5&&gl_FrontFacing&&vLP.y>uIn.x+.7&&vLP.y<uIn.y-.08&&vLP.z>uInZ.x&&vLP.z<uInZ.y&&abs(vLP.x)<uIn.z-.06) totalEmissiveRadiance+=diffuseColor.rgb*uDay*.36*uIn.w; // daylight from all the windows on the people inside
   if(uCab*uIn.w>.004&&vLP.y>uIn.x&&vLP.z>uInZ.x&&vLP.z<uInZ.y&&(!gl_FrontFacing||(abs(vLP.x)<uIn.z&&vLP.y<uIn.y-.08))){
     vec3 wn=normalize(cross(dFdx(vRW),dFdy(vRW))); float up=clamp((vLP.y-uIn.x)/(uIn.y-uIn.x),0.,1.), row=.75+.25*cos((vLP.z-uInZ.x)*3.7), big=step(.8,uIn.w); vec3 tone=mix(vec3(.86,.96,1.),vec3(1.,.8,.55),uInZ.z), base=gl_FrontFacing?diffuseColor.rgb:mix(vec3(.12,.11,.1),vec3(.5,.48,.42),big);
     totalEmissiveRadiance+=base*tone*uCab*uIn.w*(.4+.6*up)*row*(.68+.32*wn.y)*1.7;
     float tube=step(abs(abs(vLP.x)-.52),.03)*step(fract((vLP.z-1.)/1.75),.42)*step(uIn.y-.12,vLP.y)*big*(gl_FrontFacing?0.:1.); totalEmissiveRadiance+=tone*tube*uCab*5.; }`);
}
