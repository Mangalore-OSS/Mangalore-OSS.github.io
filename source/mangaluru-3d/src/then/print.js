// The picture as an old brown print: only for laying it beside the photograph (?then=<id>&photo=1&old=1). A plate that sees blue as bright and red as dark, a short range from dark brown to pale brown, a little softness, a soft grain.
// The browns are numbers read from the photograph; nothing of the picture itself is used.
import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

const FRAG = `varying vec2 vUv; uniform sampler2D tDiffuse; uniform vec2 uPx;
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float see(vec2 u){ vec3 c=texture2D(tDiffuse,u).rgb; c=c*c; return sqrt(dot(c,vec3(.24,.50,.26))); }
void main(){ float y=see(vUv)*.28; for(int i=0;i<8;i++){ float a=float(i)*.7854; y+=see(vUv+vec2(cos(a),sin(a))*uPx*(i%2==0?1.15:1.7))*.09; }
  y=clamp((y-.075)/.83,0.,.94); y=pow(y,1.1); y=mix(y,y*y*(3.-2.*y),.42);
  vec2 g=vUv/uPx; y+=(n(g*.62)*.5+n(g*1.3+7.)*.5-.5)*.075*(1.-.45*y); y=clamp(y,0.,1.);
  vec3 d=vec3(66.,52.,43.), m=vec3(121.,104.,76.), l=vec3(166.,150.,118.); gl_FragColor=vec4((y<.5?mix(d,m,y*2.):mix(m,l,y*2.-1.))/255.,1.); }`;

export class Print extends Pass {
  constructor() { super(); this.needsSwap = true; this.U = { tDiffuse: { value: null }, uPx: { value: new THREE.Vector2(1 / 900, 1 / 600) } }; this.q = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: this.U, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: FRAG, depthTest: false, depthWrite: false, toneMapped: false })); }
  /** One dot of the photograph in the window: it is 465 high there. */
  setSize(w, h) { const s = 1 / Math.min(465, 662 * h / w * 1.0); this.U.uPx.value.set(s * h / w * 0.9, s * 0.9); }
  render(r, write, read) { this.U.tDiffuse.value = read.texture; r.setRenderTarget(this.renderToScreen ? null : write); this.q.render(r); }
  dispose() { this.q.material.dispose(); this.q.dispose(); }
}
