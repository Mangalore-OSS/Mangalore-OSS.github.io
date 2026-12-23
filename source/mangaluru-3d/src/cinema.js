// The camera of the race, on computers: everything that happens to a picture between drawing the street and showing it.
//   contact   short shadows where things touch, found by walking a few centimetres toward the sun through the depth of the picture
//   motion    how far every spot moved since the last picture: the still city from the camera, vehicles from their own boxes
//   smooth    edges smoothed over time: each picture is shifted by a part of a pixel and joined with the ones before it
//   blur      motion blur along that movement, for as long as a shutter would be open. Only while driving; the own vehicle stays sharp
//   grade     sharpening, a mild contrast curve, darker corners and a little grain against bands in the sky
// Everything works on the same half-float picture the bloom and the tone curve use. Phones skip all of it.
import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

const VERT = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
const MOST = 20, STEPS = 16, SHUTTER = 1 / 90; // vehicles followed at once; places a pixel is shifted to; seconds the shutter is open
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
const quad = (uniforms, fragmentShader, defines = {}) => new FullScreenQuad(new THREE.ShaderMaterial({ uniforms, defines, vertexShader: VERT, fragmentShader, depthTest: false, depthWrite: false, toneMapped: false }));
const target = (type, filter) => new THREE.WebGLRenderTarget(4, 4, { type, minFilter: filter, magFilter: filter, depthBuffer: false });
const v = (value) => ({ value });

const CONTACT = `varying vec2 vUv; uniform sampler2D tC,tD; uniform mat4 uP,uPi; uniform vec3 uSun; uniform float uK,uT; uniform vec2 uNf;
float lin(float d){ return uNf.x*uNf.y/(uNf.y-d*(uNf.y-uNf.x)); }
void main(){ vec4 c=texture2D(tC,vUv); gl_FragColor=c; float d=texture2D(tD,vUv).x; if(uK<.01||d>=1.) return; float z=lin(d); if(z>45.) return;
  vec4 q=uPi*vec4(vec3(vUv,d)*2.-1.,1.); vec3 p=q.xyz/q.w; float len=.22+.012*z, n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+uT*.61803399);
  p-=normalize(p)*(.004+.0016*z); float hit=0.;
  for(int i=0;i<10;i++){ float t=(float(i)+n+.35)/10.; vec3 s=p+uSun*len*t; vec4 e=uP*vec4(s,1.); vec2 u=e.xy/e.w*.5+.5; if(u.x<0.||u.y<0.||u.x>1.||u.y>1.) break; float gap=-s.z-lin(texture2D(tD,u).x); if(gap>.006+.0012*z&&gap<.16+.012*z){ hit=1.-t*.55; break; } }
  gl_FragColor.rgb*=1.-uK*hit*(1.-smoothstep(28.,45.,z)); }`;

const MOTION = `varying vec2 vUv; uniform sampler2D tD; uniform mat4 uVPi,uNow,uWas; uniform vec4 uA[${MOST}],uB[${MOST}],uS[${MOST}]; uniform int uN; uniform vec2 uPx;
void main(){ float d=texture2D(tD,vUv).x; vec2 at=vUv; /* the nearest neighbour decides, so an edge moves with the thing it belongs to */
  for(int i=0;i<4;i++){ vec2 o=vUv+uPx*vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.); float e=texture2D(tD,o).x; if(e<d){ d=e; at=o; } }
  vec4 q=uVPi*vec4(vec3(at,d)*2.-1.,1.); vec3 P=q.xyz/q.w, W=P; float own=0.;
  if(d<1.) for(int i=0;i<${MOST};i++){ if(i>=uN) break; vec3 r=P-uA[i].xyz; float s=sin(uA[i].w), c=cos(uA[i].w); vec2 l=vec2(r.x*c+r.z*s,r.x*s-r.z*c); vec4 S=uS[i];
    if(abs(l.x)<S.x&&abs(l.y)<S.z&&r.y>.1&&r.y<S.y){ W=P-uB[i].xyz; W.xz-=uB[i].w*vec2(-r.z,r.x); own=S.w; break; } }
  vec4 a=uNow*vec4(P,1.), b=uWas*vec4(W,1.); gl_FragColor=vec4((a.xy/a.w-b.xy/b.w)*.5,own,1.); }`;

const SMOOTH = `varying vec2 vUv; uniform sampler2D tC,tH,tV; uniform vec2 uPx; uniform float uNew,uRain;
vec3 in3(vec3 c){ c/=1.+max(c.r,max(c.g,c.b)); return vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0.,-.5)),dot(c,vec3(-.25,.5,-.25))); }
vec3 out3(vec3 y){ vec3 c=max(vec3(y.x+y.y-y.z,y.x+y.z,y.x-y.y-y.z),0.); return c/max(1.-max(c.r,max(c.g,c.b)),.004); }
vec3 past(vec2 u){ vec2 S=1./uPx, p=u*S, c=floor(p-.5)+.5, f=p-c, w0=f*(-.5+f*(1.-.5*f)), w1=1.+f*f*(-2.5+1.5*f), w2=f*(.5+f*(2.-1.5*f)), w3=f*f*(-.5+.5*f), w12=w1+w2; vec2 a=(c-1.)*uPx, b=(c+w2/w12)*uPx, e=(c+2.)*uPx;
  vec4 r=vec4(texture2D(tH,vec2(b.x,a.y)).rgb,1.)*(w12.x*w0.y)+vec4(texture2D(tH,vec2(a.x,b.y)).rgb,1.)*(w0.x*w12.y)+vec4(texture2D(tH,b).rgb,1.)*(w12.x*w12.y)+vec4(texture2D(tH,vec2(e.x,b.y)).rgb,1.)*(w3.x*w12.y)+vec4(texture2D(tH,vec2(b.x,e.y)).rgb,1.)*(w12.x*w3.y); return max(r.rgb/r.a,0.); }
void main(){ vec3 c=in3(texture2D(tC,vUv).rgb), m=c, s=c*c; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ if(x==0&&y==0) continue; vec3 q=in3(texture2D(tC,vUv+uPx*vec2(x,y)).rgb); m+=q; s+=q*q; }
  m/=9.; s=sqrt(max(s/9.-m*m,0.)); vec2 mo=texture2D(tV,vUv).xy, u=vUv-mo; if(uNew>.5||u.x<0.||u.y<0.||u.x>1.||u.y>1.){ gl_FragColor=vec4(out3(c),1.); return; }
  vec3 h=in3(past(u)), e=s*1.05+.002, t=(h-m)/e; float k=max(abs(t.x),max(abs(t.y),abs(t.z))); if(k>1.) h=m+(h-m)/k; float px=length(mo/uPx);
  gl_FragColor=vec4(out3(mix(h,c,min(.6,mix(.07,.16,smoothstep(.5,12.,px))+.2*clamp(k-1.,0.,1.)+.3*uRain))),1.); }`;

const BLUR = `varying vec2 vUv; uniform sampler2D tC,tV; uniform float uK,uT; uniform vec2 uPx;
void main(){ vec4 c=texture2D(tC,vUv); vec4 m=texture2D(tV,vUv); vec2 w=m.xy*uK; float L=length(w), most=.028; if(L>most) w*=most/L; gl_FragColor=c; if(m.z>.5||length(w/uPx)<.75) return;
  float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+uT*.61803399); vec3 a=c.rgb; float b=1.;
  for(int i=0;i<8;i++){ vec2 u=clamp(vUv+w*((float(i)+n)/8.-.5),0.,1.); vec4 q=texture2D(tV,u); float k=(1.-step(.5,q.z))*smoothstep(0.,.5,(length(q.xy)*uK+1e-5)/(min(L,most)+1e-5)); a+=min(texture2D(tC,u).rgb,vec3(24.))*k; b+=k; }
  gl_FragColor=vec4(a/b,1.); }`;

const GRADE = `varying vec2 vUv; uniform sampler2D tDiffuse; uniform vec2 uPx; uniform float uSharp,uLook,uT,uAsp; uniform vec3 uTone,uCold,uWarm; uniform vec2 uEdge;
void main(){ vec3 c=texture2D(tDiffuse,vUv).rgb; if(uSharp>0.){ vec3 a=texture2D(tDiffuse,vUv+vec2(0.,uPx.y)).rgb,b=texture2D(tDiffuse,vUv-vec2(0.,uPx.y)).rgb,l=texture2D(tDiffuse,vUv+vec2(uPx.x,0.)).rgb,r=texture2D(tDiffuse,vUv-vec2(uPx.x,0.)).rgb; vec3 lo=min(c,min(min(a,b),min(l,r))),hi=max(c,max(max(a,b),max(l,r))); vec3 k=-sqrt(clamp(min(lo,1.-hi)/max(hi,1e-3),0.,1.))*uSharp; c=clamp((c+(a+b+l+r)*k)/(1.+4.*k),lo*.6,min(hi*1.25+.02,1.)); }
  if(uLook>0.){ float y=dot(c,vec3(.2126,.7152,.0722)); vec3 g=mix(c,c*c*(3.-2.*c),uTone.x)*uTone.y; g*=mix(uCold,uWarm,smoothstep(.1,.75,y)); g=mix(vec3(dot(g,vec3(.2126,.7152,.0722))),g,uTone.z); vec2 p=(vUv-.5)*vec2(min(uAsp,1.8),1.); g*=1.-uEdge.x*smoothstep(.34,1.05,length(p)*1.05); c=mix(c,g,uLook); }
  float n=fract(sin(dot(gl_FragCoord.xy+uT*61.7,vec2(12.9898,78.233)))*43758.5453)-.5; gl_FragColor=vec4(c+n*(1.+uEdge.y*uLook)/255.,1.); }`;

/** o: {camera, sun, depth: the depth texture of the street, movers(): [{c: {e, n, h, L, W, kind}, g, own}], air} */
export class Cinema extends Pass {
  constructor(o) {
    super(); this.o = o; this.needsSwap = true; const H = THREE.HalfFloatType, near = THREE.NearestFilter, soft = THREE.LinearFilter;
    /** What is on: smooth, contact, blur are set by the level of detail; drive = 0..1, how much of the driving look. */
    this.on = { smooth: true, contact: true, blur: true, drive: 0 };
    this.lit = target(H, soft); this.moved = target(H, near); this.a = target(H, soft); this.b = target(H, soft); this.i = 0; this.fresh = 1; this.px = new THREE.Vector2(1, 1);
    this.now = new THREE.Matrix4(); this.was = new THREE.Matrix4(); this.keep = new THREE.Matrix4(); this.eye = new THREE.Vector3(); this.look = new THREE.Vector3(); this.tmp = new THREE.Vector3(); this.last = new WeakMap(); this.t = performance.now();
    const vec4s = () => Array.from({ length: MOST }, () => new THREE.Vector4()), px = v(this.px);
    this.contact = quad({ tC: v(null), tD: v(null), uP: v(new THREE.Matrix4()), uPi: v(new THREE.Matrix4()), uSun: v(new THREE.Vector3()), uK: v(0), uT: v(0), uNf: v(new THREE.Vector2()) }, CONTACT);
    this.motion = quad({ tD: v(null), uVPi: v(new THREE.Matrix4()), uNow: v(this.now), uWas: v(this.was), uA: v(vec4s()), uB: v(vec4s()), uS: v(vec4s()), uN: v(0), uPx: px }, MOTION);
    this.smooth = quad({ tC: v(null), tH: v(null), tV: v(null), uPx: px, uNew: v(1), uRain: v(0) }, SMOOTH); this.blur = quad({ tC: v(null), tV: v(null), uK: v(0), uT: v(0), uPx: px }, BLUR);
  }
  setSize(w, h) { for (const t of [this.lit, this.moved, this.a, this.b]) t.setSize(w, h); this.px.set(1 / w, 1 / h); this.fresh = 1; }
  get busy() { return this.enabled && (this.on.smooth || this.on.contact || (this.on.blur && this.on.drive > 0)); }
  /** Before the street is drawn: shift the picture by a part of a pixel. */
  shift() { const c = this.o.camera; c.updateMatrixWorld(); this.now.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); this.keep.copy(c.projectionMatrix); this.i = (this.i + 1) % 1024; const go = this.enabled && this.on.smooth; this.o.air.stir.value = go ? 5.588238 * (this.i % 64) : 0; if (!go) return; const k = 1 + (this.i % STEPS), e = c.projectionMatrix.elements; e[8] += 2 * (halton(k, 2) - 0.5) * this.px.x; e[9] += 2 * (halton(k, 3) - 0.5) * this.px.y; c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); }
  /** After everything that reads the depth: put the camera back. */
  unshift() { const c = this.o.camera; c.projectionMatrix.copy(this.keep); c.projectionMatrixInverse.copy(this.keep).invert(); }
  boxes(cam) { const u = this.motion.material.uniforms, L = []; for (const m of this.o.movers()) { const c = m.c; if (!m.g || c.out) continue; const p = m.g.position, d = Math.hypot(p.x - cam.x, p.z - cam.z), q = this.last.get(c), x = { x: p.x, y: p.y, z: p.z, h: c.h }; this.last.set(c, x); if (d < 90) L.push([m.mine ? -1 : d, c, x, q, !!m.mine]); }
    L.sort((a, b) => a[0] - b[0]); const n = Math.min(MOST, L.length); for (let i = 0; i < n; i++) { const [, c, p, q, own] = L[i], big = c.kind === 'bus' || c.kind === 'truck', jump = !q || Math.hypot(p.x - q.x, p.z - q.z) > 4; let dh = jump ? 0 : p.h - q.h; dh -= Math.round(dh / (2 * Math.PI)) * 2 * Math.PI; u.uA.value[i].set(p.x, p.y, p.z, p.h); u.uB.value[i].set(jump ? 0 : p.x - q.x, jump ? 0 : p.y - q.y, jump ? 0 : p.z - q.z, dh); u.uS.value[i].set((c.W || 0.8) / 2 + 0.18, big ? 3.7 : 2.4, (c.L || 0.8) / 2 + 0.2, own ? 1 : 0); } u.uN.value = n; }
  render(r, write, read) {
    const { camera: c, sun, depth, air } = this.o, on = this.on, D = depth(), t = performance.now(), dt = Math.min(0.1, Math.max(0.004, (t - this.t) / 1000)); this.t = t; let src = read.texture; const go = (q, to) => { r.setRenderTarget(to); q.render(r); };
    c.getWorldDirection(this.tmp); if (this.eye.distanceTo(c.position) > 4 || this.look.dot(this.tmp) < 0.8) this.fresh = 1; this.eye.copy(c.position); this.look.copy(this.tmp); if (this.fresh) this.was.copy(this.now); // a cut: nothing to join with
    if (on.contact) { const u = this.contact.material.uniforms; u.tC.value = src; u.tD.value = D; u.uP.value.copy(c.projectionMatrix); u.uPi.value.copy(c.projectionMatrixInverse); u.uNf.value.set(c.near, c.far); u.uSun.value.copy(sun.userData.dir || sun.position).transformDirection(c.matrixWorldInverse); u.uK.value = 0.5 * Math.min(1, sun.intensity / 4) * air.day.value; u.uT.value = this.i % 64; go(this.contact, this.lit); src = this.lit.texture; }
    const blur = on.blur && on.drive > 0.01; if (on.smooth || blur) { const u = this.motion.material.uniforms; u.tD.value = D; u.uVPi.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse).invert(); this.boxes(c.position); go(this.motion, this.moved); }
    if (on.smooth) { const u = this.smooth.material.uniforms; u.tC.value = src; u.tH.value = this.b.texture; u.tV.value = this.moved.texture; u.uNew.value = this.fresh; u.uRain.value = air.rain.value; go(this.smooth, this.a); src = this.a.texture; [this.a, this.b] = [this.b, this.a]; this.fresh = 0; } else this.fresh = 1;
    this.unshift(); const u = this.blur.material.uniforms; u.tC.value = src; u.tV.value = this.moved.texture; u.uK.value = blur ? on.drive * (this.shutter ?? 1) * Math.min(1, SHUTTER / dt) : 0; u.uT.value = this.i % 64; go(this.blur, this.renderToScreen ? null : write); this.was.copy(this.now);
  }
}

/** The last step, after the tone curve. look = 0: only sharpening and grain, so the city keeps its measured colours; 1: the look of the race. */
export class Grade extends Pass {
  constructor() { super(); this.q = quad({ tDiffuse: v(null), uPx: v(new THREE.Vector2()), uSharp: v(0), uLook: v(0), uT: v(0), uAsp: v(1.7), uTone: v(new THREE.Vector3()), uCold: v(new THREE.Vector3()), uWarm: v(new THREE.Vector3()), uEdge: v(new THREE.Vector2()) }, GRADE); this.look = 0; this.sharp = 0; this.n = 0; }
  /** The numbers of one file in src/game/content/looks/. */
  dress(l) { const u = this.q.material.uniforms; u.uTone.value.set(l.contrast, l.brightness, l.saturation); u.uCold.value.fromArray(l.shadow_tint); u.uWarm.value.fromArray(l.light_tint); u.uEdge.value.set(l.dark_corners, l.grain); }
  setSize(w, h) { const u = this.q.material.uniforms; u.uPx.value.set(1 / w, 1 / h); u.uAsp.value = w / h; }
  render(r, write, read) { const u = this.q.material.uniforms; u.tDiffuse.value = read.texture; u.uSharp.value = this.sharp; u.uLook.value = this.look; u.uT.value = (this.n = (this.n + 1) % 60); r.setRenderTarget(this.renderToScreen ? null : write); this.q.render(r); }
}
