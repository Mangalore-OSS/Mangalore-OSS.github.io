// The picture as an old brown card: only for laying it beside the postcard (?then=lighthouse&photo=1&old=1) and for the end of the film. Like ../print.js, with the tones of this card: pale warm paper, browns that never get black, the soft edge below where the words stood (the words themselves are left out).
// The browns are numbers read from the postcard; nothing of the picture itself is used.
import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { ASPECT } from './field.js';

const FRAG = `varying vec2 vUv; uniform sampler2D tDiffuse; uniform vec2 uPx, uCut;
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float see(vec2 u){ vec3 c=texture2D(tDiffuse,u).rgb; c=c*c; return sqrt(dot(c,vec3(.20,.42,.38))); }
void main(){ float y=see(vUv)*.34; for(int i=0;i<8;i++){ float a=float(i)*.7854; y+=see(vUv+vec2(cos(a),sin(a))*uPx*(i%2==0?.45:.8))*.0825; }
  { float w=0.; for(int i=0;i<8;i++){ float a=float(i)*.7854+.4; w+=see(vUv+vec2(cos(a),sin(a))*uPx*2.6)*.125; } y+=.62*clamp(y-w,-.22,.22); } /* the edges of the print stand out hard */ y=clamp((y-.14)/.80,0.,1.); y=mix(y,y*y*(3.-2.*y),.5);
  vec2 q=(vUv-.5)/uCut+.5, g=vUv/uPx; y+=(n(g*.62)*.5+n(g*1.3+7.)*.5-.5)*.085*(1.-.55*y); float sky=smoothstep(.0,1.,q.y); y*=1.-.2*sky*sky; y=mix(y,.99,(1.-smoothstep(.015,.085,q.y+.02*(n(vec2(q.x*9.,3.))-.5)))*.96); y=clamp(y,0.,1.);
  vec3 d=vec3(77.,66.,62.), m=vec3(140.,125.,112.), l=vec3(197.,182.,158.); gl_FragColor=vec4((y<.5?mix(d,m,y*2.):mix(m,l,y*2.-1.))/255.,1.); }`;

export class Print extends Pass {
  constructor() { super(); this.needsSwap = true; this.U = { tDiffuse: { value: null }, uPx: { value: new THREE.Vector2(1 / 900, 1 / 600) }, uCut: { value: new THREE.Vector2(1, 1) } }; this.q = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: this.U, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: FRAG, depthTest: false, depthWrite: false, toneMapped: false })); }
  /** One dot of the archive's picture in the window: the card is 501 high there. */
  setSize(w, h) { const c = Math.min(w, h * ASPECT), s = 1 / 501 * c / ASPECT; this.U.uPx.value.set(s / w, s / h); this.U.uCut.value.set(c / w, c / ASPECT / h); }
  render(r, write, read) { this.U.tDiffuse.value = read.texture; r.setRenderTarget(this.renderToScreen ? null : write); this.q.render(r); }
  dispose() { this.q.material.dispose(); this.q.dispose(); }
}
