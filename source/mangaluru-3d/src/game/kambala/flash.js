// The picture of a memory: it swims, turns yellow, swells into light, and then stays warm and a little soft at the edges for as long as the memory lasts.
// One more step after everything else is drawn. It is only there while it is needed, so on every other day it costs nothing.
import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

const FRAG = `varying vec2 vUv; uniform sampler2D tDiffuse; uniform float uT,uSwim,uGold,uLight,uAsp;
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){ vec2 q=(vUv-.5)*vec2(uAsp,1.); float r=length(q), edge=smoothstep(.18,.95,r);
  /* heat over a road, rings from a stone in water, and a slow breath */
  vec2 w=vec2(sin(vUv.y*17.+uT*2.1)+.6*sin(vUv.y*41.-uT*3.3),cos(vUv.x*13.+uT*1.7)+.5*sin(vUv.x*29.+uT*2.6))*.0042; w+=normalize(q+1e-4)/vec2(uAsp,1.)*sin(r*26.-uT*5.2)*.0075; vec2 u=vUv+w*uSwim*(.35+edge); u=.5+(u-.5)*(1.-.035*uSwim*(1.+sin(uT*1.3)));
  float s=(.0016+.0085*edge)*uSwim+.0011*edge*uGold; vec2 d=normalize(q+1e-4)*s/vec2(uAsp,1.); vec3 c=vec3(texture2D(tDiffuse,u+d).r,texture2D(tDiffuse,u).g,texture2D(tDiffuse,u-d).b);
  if(uSwim+uGold>.01){ vec3 b=vec3(0.); float o=(.004+.012*uSwim)*(.4+edge); for(int i=0;i<8;i++){ float a=float(i)*.785+.4; b+=texture2D(tDiffuse,u+vec2(cos(a)/uAsp,sin(a))*o*(1.+.8*mod(float(i),2.))).rgb; } b/=8.; c=mix(c,max(c,b),.35*uGold); c=mix(c,b,clamp(.75*uSwim*edge+.45*edge*uGold,0.,.85)); }
  float y=dot(c,vec3(.2126,.7152,.0722)); vec3 g=mix(vec3(y),c,.62)*vec3(1.13,1.01,.70)+vec3(.052,.034,.0); g=mix(g,g*g*(3.-2.*g),.28); g=pow(max(g,0.),vec3(.93)); vec3 hot=vec3(1.,.86,.5)*(.3+y*.8);
  c=mix(c,mix(g,hot,.12+.25*uSwim),uGold); c*=1.-uGold*.38*smoothstep(.42,1.05,r); c+=uGold*(h(gl_FragCoord.xy+floor(uT*12.)*7.)-.5)*.028;
  float L=clamp(uLight*1.55-(1.-y)*.4*(1.-uLight)-edge*.18*(1.-uLight),0.,1.); c=mix(c,vec3(1.,.955,.80),L); gl_FragColor=vec4(c,1.); }`;

export class Flash extends Pass {
  constructor() { super(); this.needsSwap = true; const v = (value) => ({ value }); this.U = { tDiffuse: v(null), uT: v(0), uSwim: v(0), uGold: v(0), uLight: v(0), uAsp: v(1.6) }; this.q = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: this.U, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: FRAG, depthTest: false, depthWrite: false, toneMapped: false })); }
  setSize(w, h) { this.U.uAsp.value = w / h; }
  render(r, write, read) { this.U.tDiffuse.value = read.texture; r.setRenderTarget(this.renderToScreen ? null : write); this.q.render(r); }
  dispose() { this.q.material.dispose(); this.q.dispose(); }
}
