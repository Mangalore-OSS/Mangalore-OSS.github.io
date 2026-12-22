// Everything flat that the improvements lay on the ground: tram track, grass track, cycle lanes, paving, platforms, kerbs.
// One material draws them all from metres (joints, rails, tactile bars stay sharp close up and calm far away), and it gets
// wet, puddled and lamp-lit by itself. Also the grow-in: each piece rises from the road, nearest to the viewer first.
import * as THREE from 'three';
import { AIR } from '../reveal.js';
import { canvas, fbm, noise } from '../textures.js';

export const K = { slab: 0, grass: 1, cycle: 2, paver: 3, cobble: 4, platform: 5, asphalt: 6, kerb: 7, soil: 8, cross: 9 };
export const RAMP = 1.2; // seconds a change takes

/** Grow clock of one part: g 0 hidden .. 1 standing, x = where along the line the viewer is. */
export const grower = () => ({ uG: { value: 0 }, uX: { value: 0 } });
const GROW = 'uniform float uG,uX; float rise(float x){ float d=min(abs(x-uX)/320.,1.)*.5; float t=clamp((uG-d)/.5,0.,1.); return t*t*(3.-2.*t); }\n';
/** Flat pieces: attribute aA.x is the chainage. Sinks a little so the piece hides under the road. */
const flatGrow = (sh, u) => { Object.assign(sh.uniforms, u); sh.vertexShader = GROW + 'attribute vec4 aA;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n { float g_=rise(aA.x); transformed.y-=(1.-g_)*.42; if(g_<.004) transformed.y-=60.; }'); };
/** Standing pieces: attribute aS = chainage, foot height. They grow up out of the ground. */
export const tallGrow = (sh, u) => { Object.assign(sh.uniforms, u); sh.vertexShader = GROW + 'attribute vec2 aS;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n { float g_=rise(aS.x); transformed.y=aS.y+(transformed.y-aS.y)*g_-(1.-g_)*.05; if(g_<.004) transformed.y-=60.; }'); };
/** Instances: attribute aS too, but the shape grows from its own origin. */
export const spotGrow = (sh, u) => { Object.assign(sh.uniforms, u); sh.vertexShader = GROW + 'attribute vec2 aS;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n { float g_=rise(aS.x); transformed*=g_; if(g_<.004) transformed.y-=60.; }'); };
const depths = new Map(); export function depthMaterial(kind, u, map) { const k = kind + u.id + (map?.uuid || ''); if (!depths.has(k)) { const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide, ...(map ? { map, alphaTest: 0.45 } : {}) }); d.userData = { layer: 'street', key: 'impd' + kind + !!map, patch: (sh) => (kind === 'spot' ? spotGrow : tallGrow)(sh, u.u) }; depths.set(k, d); } return depths.get(k); }
export const freeDepths = (id) => { for (const [k, d] of depths) if (k.startsWith('tall' + id) || k.startsWith('spot' + id)) { d.dispose(); depths.delete(k); } };

let grain = null;
/** R fine speckle, G slow cloud, B grass-like streaks; tiles every 1.5 m. */
function grainMap() { if (grain) return grain; const N = 384, c = canvas(N), x = c.getContext('2d'), d = x.createImageData(N, N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const u = i / N, v = j / N, k = (j * N + i) * 4; d.data[k] = 255 * (0.55 * noise(u * 192, v * 192, 192, 192, 3) + 0.45 * noise(u * 96, v * 96, 96, 96, 4)); d.data[k + 1] = 255 * fbm(u, v, 5, 5, 60); d.data[k + 2] = 255 * (0.6 * noise(u * 150, v * 26, 150, 26, 8) + 0.4 * noise(u * 40, v * 130, 40, 130, 9)); d.data[k + 3] = 255; } x.putImageData(d, 0, 0); grain = new THREE.CanvasTexture(c); grain.wrapS = grain.wrapT = THREE.RepeatWrapping; grain.anisotropy = 8; return grain; }

const HEAD = `uniform sampler2D tG; uniform float uRain,uPool,uShell,uScrOn; uniform sampler2D tScr; uniform mat4 uProj; varying vec4 vA,vB; varying vec3 vR; varying vec2 vW; float gM=0.,gWat=0.,gRo=.9; vec2 gB=vec2(0.);
 float h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
 float n2(vec2 x){ vec2 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
 // how much of the pixel a line of half width w covers when its middle is d away
 float ln(float d,float w){ float f=fwidth(d)+1e-4; return clamp((w-abs(d))/f+.5,0.,1.)*min(1.,2.*w/f); }
 float ln2(float d,float w,float f){ return clamp((w-abs(d))/f+.5,0.,1.)*min(1.,2.*w/f); }
 float per(float x,float p){ return mod(x+p*.5,p)-p*.5; }
 // stones laid in rows: joint, stone id, slope of the worn edge
 vec4 brick(vec2 p,vec2 s,float off,float j){ vec2 fw=fwidth(p)+1e-4; float r=floor(p.y/s.y); vec2 q=vec2(p.x/s.x+off*mod(r,2.),p.y/s.y), i=floor(q), f=(q-i-.5)*s, a=s*.5-abs(f); float J=max(ln2(a.x,j,fw.x),ln2(a.y,j,fw.y)); float calm=1.-smoothstep(.12,.5,max(fw.x/s.x,fw.y/s.y)); vec2 e=smoothstep(.02,.0,a)*sign(f)*calm; return vec4(J*mix(.45,1.,calm),h2(i),e); }
 vec2 rings(vec2 p,float t,float rate){ vec2 i=floor(p); float h=h2(i),T=t*(.9+.5*h)+h*19.,n=floor(T),a=T-n; if(h2(i+n*3.7)>rate) return vec2(0.); vec2 d=fract(p)-.3-.4*vec2(h2(i+n*1.3),h2(i+n*2.1)); float r=length(d),x=(r-a*.5)/.045; return d/(r+1e-3)*sin(x*1.6)*exp(-x*x*.14)*(1.-a)*smoothstep(0.,.05,r); }
 vec4 mirror(vec3 P,vec3 R,float blur){ float t=.18,dt=.24,z; vec2 uv=vec2(0.); bool hit=false; for(int i=0;i<18;i++){ t+=dt; dt*=1.36; vec3 Q=P+R*t; if(Q.z>-.1) break; vec4 c=uProj*vec4(Q,1.); uv=c.xy/c.w*.5+.5; if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.) break; z=textureLod(tScr,uv,0.).a; float d=-Q.z-z; if(d>0.&&(d<dt*1.5+.5||z>5.)&&z<5000.){ hit=true; break; } }
  if(!hit){ vec4 c=uProj*vec4(R,0.); if(c.w<=0.) return vec4(0.); uv=c.xy/c.w*.5+.5; } vec2 e=smoothstep(vec2(0.),vec2(.1),uv)*smoothstep(vec2(0.),vec2(.1),1.-uv); return vec4(textureLod(tScr,uv,hit?clamp(blur*log2(2.+t*2.),0.,5.):3.).rgb,e.x*e.y); }
`;
const BODY = `
 int k=int(vA.w+.5); vec2 w2=vec2(vRW.x,-vRW.z), p=vA.xy; float w=vA.z, o=w-p.y, x=p.x; vec3 g=texture2D(tG,w2/1.5).rgb, gb=texture2D(tG,mat2(.8,.6,-.6,.8)*w2/4.7+.3).rgb; float sp=g.r-.5, cl=gb.g*.6+n2(w2*.31)*.4, far_=length(vViewPosition); vec3 a=vec3(.3); vec2 b=vec2(0.); float dirt=n2(w2*vec2(.9,.9)+4.)*.5+n2(w2*.23)*.5;
 vec3 ad=abs(vR); float soak=.5, flatk=1.;
 if(k==0){ // paved track: long concrete panels, a little darker where tyres run
  a=vec3(.27,.25,.222)*(.74+.5*cl+sp*.3); float j=ln(per(x+.6,5.6),.007)*.75; a*=1.-.6*j; a*=1.-.14*smoothstep(.5,.0,abs(min(ad.x,min(ad.y,ad.z))-.86))*(.5+.5*gb.g); a=mix(a,vec3(.15,.125,.1),smoothstep(.45,.85,dirt)*.42); float es=max(ln(p.y-.06,.06),ln(o-.06,.06)); a=mix(a,vec3(.44,.42,.38)*(.85+sp*.4),es*.9); a*=1.-.5*max(ln(p.y-.125,.006),ln(o-.125,.006)); b=vec2(sp*.16); gRo=.86; }
 else if(k==1){ float gl=n2(w2*3.1)*.5+n2(w2*11.)*.5; a=mix(vec3(.052,.092,.018),vec3(.12,.17,.04),gl*.7+g.b*.5)*(.62+.6*cl); a=mix(a,vec3(.2,.17,.075),smoothstep(.56,.86,dirt)*.45); gRo=.95; soak=.35; flatk=0.; b=vec2(g.b-.5,g.r-.5)*.5; float s=max(ln2(p.y-.075,.075,fwidth(p.y)),ln2(o-.075,.075,fwidth(p.y))); if(uShell<.001){ float bed=0.; for(int i=0;i<3;i++) bed=max(bed,ln2(ad[i]-.745,.1,fwidth(p.y))); vec3 co=vec3(.33,.31,.28)*(.8+.4*cl+sp*.3); a=mix(a,co,max(bed,0.)); vec3 st=vec3(.46,.44,.41)*(.86+sp*.4+.1*gb.g)*(1.-.6*ln(per(x,1.),.005)); a=mix(a,st,s); gRo=mix(gRo,.8,max(bed,s)); b*=1.-max(bed,s); }
  else { float cut=n2(w2*46.)*.62+g.b*.38; for(int i=0;i<3;i++) if(abs(ad[i]-.745)<.115) discard; if(s>.01||cut<.34+uShell*.5||far_>42.) discard; a*=.75+uShell*.9; } }
 else if(k==2){ a=vec3(.335,.112,.062)*(.8+.42*cl+sp*.5); a=mix(a,vec3(.21,.13,.1),smoothstep(.55,.95,dirt)*.35); float e=max(ln(p.y-.13,.05),ln(o-.13,.05)); if(vB.x>.5) e=max(ln(p.y-.22,.16),ln(o-.22,.16))*step(.5,fract(x*.9)); else e*=step(.05,fract(x/24.)); if(w>2.7) e=max(e,ln(p.y-w*.5,.045)*step(fract(x/3.),.42)*(1.-vB.x)); a=mix(a,vec3(.62,.6,.55)*(.85+sp*.3),e*(.82+.18*step(.35,g.g))); b=vec2(sp*.2); gRo=.82; }
 else if(k==3||k==9){ vec4 q; float tac=vB.w, z=clamp((w-1.9)/.5,0.,1.)*1.05; vec3 gr=vec3(.35,.322,.285), rd=vec3(.285,.13,.085);
  if(k==9){ q=brick(p,vec2(.2,.1),.5,.0035); a=mix(rd,vec3(.24,.12,.085),q.y)*(.85+sp*.4); }
  else if(p.y<.16){ q=brick(vec2(x,p.y+5.),vec2(.9,9.),0.,.004); a=vec3(.47,.45,.42)*(.88+.16*q.y+sp*.4); if(p.y>.03&&p.y<.13&&fract(x/7.3)<.075){ float sl=step(.45,fract(x*22.)); a=mix(a,vec3(.03),sl*.9); } }
  else if(p.y<z){ q=brick(p,vec2(.2,.2),.0,.004); a=mix(vec3(.27,.25,.23),vec3(.36,.33,.3),q.y)*(.85+sp*.5); }
  else { float band=step(fract((x+1.3)/8.4),.107); q=band>.5?brick(p.yx,vec2(.6,.3),.5,.0035):brick(p,vec2(.6,.3),.5,.0035); a=mix(gr*(.8+.34*q.y),rd*(.85+.3*q.y),max(band,step(.965,h2(floor(p*2.)+q.y)))); a*=.9+sp*.45; }
  a=mix(a,vec3(.17,.15,.12),q.x*.85); b=q.zw*.22+vec2(sp*.12); gRo=.8-.12*q.y; a=mix(a,a*vec3(.66,.62,.55),smoothstep(.5,.9,dirt)*.5);
  // yellow guiding bars, and warning studs where the path meets a road
  if(tac>.1&&k==3){ float d=p.y-tac; float on=ln2(d,.15,fwidth(p.y)); vec2 f=vec2(per(x,.3),per(d+.0375,.075)); float bar=ln2(f.y,.0175,fwidth(p.y))*(1.-ln2(abs(f.x)-.15,.008,fwidth(x))); a=mix(a,vec3(.56,.38,.075)*(.82+sp*.3+.12*bar),on); b=mix(b,vec2(0.,-sign(f.y)*smoothstep(.008,.02,abs(f.y))*smoothstep(.03,.02,abs(f.y))*.6),on); }
  if(vB.x>.02&&vB.x<.5&&p.y>.16&&k==3){ vec2 f=vec2(per(x,.06),per(p.y,.06)); float r=length(f); a=vec3(.56,.38,.075)*(.8+sp*.3); float fd=1.-smoothstep(.006,.03,fwidth(p.y)); b=f/max(r,1e-3)*smoothstep(.006,.014,r)*smoothstep(.022,.015,r)*.8*fd; }
  if(k==9){ float s=ln2(per(x,1.),.25,fwidth(x)); a=mix(a,vec3(.64,.62,.57)*(.86+sp*.35),s*.92); } }
 else if(k==4){ vec4 q=brick(p.yx+vec2(0.,floor(x/.2)*.0),vec2(.2,.1),.5,.004); a=mix(vec3(.2,.185,.17),vec3(.3,.27,.24),q.y)*(.85+sp*.5); a=mix(a,vec3(.1,.085,.07),q.x*.8); a*=.8+.3*cl; b=q.zw*.25; gRo=.85; float m=max(ln(p.y-.06,.05),ln(o-.06,.05)*.0); a=mix(a,vec3(.6,.58,.53),m*.85); }
 else if(k==5){ vec4 q=brick(p,vec2(.6,.6),0.,.004); a=vec3(.375,.348,.308)*(.86+.2*q.y+sp*.4); if(p.y<.32){ q=brick(vec2(x,p.y+5.),vec2(1.2,9.),0.,.004); a=vec3(.52,.5,.46)*(.9+.12*q.y+sp*.3); a=mix(a,vec3(.7,.69,.65),ln(p.y-.06,.05)); } a=mix(a,vec3(.18,.16,.13),q.x*.85); b=q.zw*.18; gRo=.72; float d=p.y-.56; if(w>1.2&&abs(d)<.2){ vec2 f=vec2(per(x,.06),per(d+.02,.06)); float r=length(f),fd=1.-smoothstep(.006,.03,fwidth(p.y)); a=vec3(.56,.38,.075)*(.82+sp*.3); b=f/max(r,1e-3)*smoothstep(.006,.014,r)*smoothstep(.022,.015,r)*.8*fd; } a=mix(a,a*vec3(.72,.68,.62),smoothstep(.6,.95,dirt)*.4); }
 else if(k==6){ a=vec3(.135,.127,.118)*(.75+.5*cl+sp*.7); a=mix(a,vec3(.2,.18,.155),smoothstep(1.6,.2,min(p.y,o))*.6); b=vec2(sp*.3); gRo=.9; float e=max(ln(p.y-.35,.055),ln(o-.35,.055)); a=mix(a,vec3(.55,.54,.5),e*.7*step(.35,g.g+.1)); }
 else if(k==8){ float e=max(step(p.y,.13),step(o,.13)); a=mix(vec3(.085,.055,.038),vec3(.16,.1,.065),g.r*.7+gb.g*.4)*(.7+.5*cl); a=mix(a,vec3(.055,.095,.022)*(.7+.7*g.b),smoothstep(.3,.6,n2(w2*2.3)+smoothstep(25.,90.,far_)*.4)*.8); b=vec2(g.r-.5,g.g-.5)*.9; gRo=.96; flatk=.3; if(e>.5){ a=vec3(.46,.44,.41)*(.86+sp*.4)*(1.-.55*ln(per(x,.9),.004)); b=vec2(0.); gRo=.8; flatk=1.; } }
 else { a=vec3(.46,.44,.405)*(.84+sp*.42+.12*gb.g)*(1.-.6*ln(per(x,.9),.004)); a=mix(a,vec3(.2,.17,.13),smoothstep(.1,-.02,p.y)*.4+smoothstep(.55,.9,dirt)*.3); gRo=.82; b=vec2(sp*.15); }
 // rails sit flush: running face, groove for the wheel flange, sealing strip
 if(k<=1&&uShell<.001){ float fw=fwidth(p.y)+1e-4, ra=0.,gv=0.,se=0.; for(int i=0;i<3;i++){ ra=max(ra,max(ln2(ad[i]-.7455,.029,fw),ln2(ad[i]-.664,.011,fw))); gv=max(gv,ln2(ad[i]-.6955,.021,fw)); se=max(se,max(ln2(ad[i]-.786,.012,fw),ln2(ad[i]-.642,.011,fw))); } a=mix(a,vec3(.03,.028,.026),se*.75); b*=1.-max(max(ra,gv),se); a=mix(a,vec3(.022,.018,.016),gv); a=mix(a,mix(vec3(.62,.62,.63),vec3(.5,.42,.35),smoothstep(.5,.9,n2(vec2(x*.7,p.y*40.))) *.6),ra); gM=ra*.9; gRo=mix(gRo,.2+.1*g.r,ra); flatk*=1.-ra*.5; }
 if(uWet>.01){ float up=smoothstep(.6,.95,abs(normalize(cross(dFdx(vRW),dFdy(vRW))).y)); float damp=smoothstep(n2(w2*.8)*.5,n2(w2*.8)*.5+.4,uWet); a*=1.-damp*mix(.48,.3,soak)*(1.-gM); gRo=mix(gRo,mix(.2,.5,1.-flatk),damp*(1.-gM)*.9); float dip=n2(w2*.42+3.)*.55+n2(w2*1.4+8.)*.45; gWat=smoothstep(.79-uPool*.24,.83-uPool*.24,dip)*uPool*up*flatk*smoothstep(0.,.15,min(p.y,o)); gRo=mix(gRo,.05,gWat); a*=1.-.35*gWat; b*=1.-.75*damp-.2*gWat; if(uRain>.02&&far_<16.) b+=(rings(w2*5.,uTime*1.4,uRain*.85)+rings(w2*9.3+3.,uTime*1.8,uRain)*.7)*(.045+.3*gWat)*smoothstep(16.,6.,far_)*up; }
 a*=mix(1.,.9,smoothstep(20.,90.,far_)*0.); diffuseColor.rgb*=a; gB=b;`;

/** The one ground material. id = {id, u} of the part it belongs to; shell > 0 = a layer of grass blades at that share of their height. */
export function streetMaterial(id, shell = 0) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.9 }); m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -2;
  m.userData = { layer: 'street', key: 'impstreet', patch: (sh) => { // its own rain, so the shared wetness is taken out again
    flatGrow(sh, id.u); Object.assign(sh.uniforms, { tG: { value: grainMap() }, uRain: AIR.rain, uPool: AIR.pool, uShell: { value: shell }, tScr: AIR.scr, uScrOn: AIR.scrOn, uProj: AIR.proj });
    sh.vertexShader = 'attribute vec4 aB; attribute vec3 aR; attribute vec2 aW; varying vec4 vA,vB; varying vec3 vR; varying vec2 vW;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vA=aA; vB=aB; vR=aR; vW=aW;');
    const f = sh.fragmentShader, i0 = f.indexOf('if(uWet>.01){ vec3 wN='), i1 = f.indexOf('\n', i0); sh.fragmentShader = (i0 > 0 ? f.slice(0, i0) + f.slice(i1) : f).replace('void main() {', HEAD + '\nvoid main() {').replace('#include <map_fragment>', BODY).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor=gRo;').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n metalnessFactor=gM;')
      .replace('#include <normal_fragment_maps>', 'if(abs(dot(gB,gB))>1e-7){ vec3 T=vec3(vW.x,0.,-vW.y), S=vec3(vW.y,0.,vW.x); normal=normalize(normal+(viewMatrix*vec4(T*gB.x+S*gB.y,0.)).xyz); }')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*vB.y*uNight*vec3(1.,.8,.54)*2.1;')
      .replace('#include <opaque_fragment>', 'if(uWet>.03&&uScrOn>.5&&vB.z<.5){ vec3 Vv=normalize(vViewPosition); vec4 s=mirror(-vViewPosition,reflect(-Vv,normal),mix(1.9,.35+.9*uRain,gWat)); float F=.02+.98*pow(1.-clamp(dot(normal,Vv),0.,1.),5.), am=max(gWat,.6*uWet*(1.-gRo)); F=mix(F,.6,gM); outgoingLight=mix(outgoingLight,max(vec3(0.),outgoingLight-reflectedLight.indirectSpecular)+s.rgb*F*mix(.62,1.,max(gWat,gM)),s.a*am); }\n #include <opaque_fragment>');
  } }; return m;
}

/** Collects strips and faces in pieces of `size` metres along the line. at(x, q) -> [e, n, h, heading]; lit(x, q) -> 0..1; rails(x) -> [q, q, q]. */
export class Sheet {
  constructor(line, { size = 140, lit = () => 0, rails = null } = {}) { Object.assign(this, { line, size, lit, rails }); this.bins = new Map(); }
  bin(x, tag) { const k = Math.floor(x / this.size) + '|' + tag; if (!this.bins.has(k)) this.bins.set(k, { at: Math.floor(x / this.size), tag, pos: [], A: [], B: [], R: [], W: [], idx: [] }); return this.bins.get(k); }
  put(b, x, q, y, u, w, kind, jn, face, tac) { const p = this.line.at(x, q), r = this.rails && kind <= 1 ? this.rails(x) : null; b.pos.push(p[0], y, -p[1]); b.A.push(x, u, w, kind); b.B.push(jn, this.lit(x, q), face, tac); b.R.push(...(r ? r.map((v) => (v === null ? 9 : q - v)) : [9, 9, 9])); b.W.push(Math.sin(p[3]), Math.cos(p[3])); return b.pos.length / 3 - 1; }
  xs(a, b, step = 1) { const o = [a], cut = this.size; for (let x = Math.floor(a / step) * step + step; x < b - 0.05; x += step) if (x > a + 0.05) o.push(x); o.push(b); void cut; return o; }
  /** Surface between q0(x) and q1(x) (signed, any order). y(x, q) = height. o: {kind, cols, jn(x), tac(x), tag, step} */
  strip(a, b, q0, q1, y, o = {}) {
    const X = this.xs(a, b, o.step), C = o.cols || 1, kind = o.kind || 0, kf = typeof kind === 'function'; let prev = null; for (let i = 0; i < X.length; i++) {
      const x = X[i], A = q0(x), D = q1(x), w = Math.abs(D - A), sg = D >= A ? 1 : -1, mk = (B, kd) => { const r = []; for (let j = 0; j <= C; j++) { const t = j / C, q = A + (D - A) * t; r.push(this.put(B, x, q, y(x, q), w * t, w, kd, o.jn ? o.jn(x) : 0, 0, o.tac ? o.tac(x) : 0)); } return r; };
      if (i) { const xm = (X[i - 1] + x) / 2, kd = kf ? kind(xm) : kind, B = this.bin(xm, o.tag || 'street'); if (kd !== null && (w > 0.04 || prev.w > 0.04)) { let P = prev.rows.get(B); if (!P || P.kd !== kd) { const x2 = X[i - 1], A2 = q0(x2), D2 = q1(x2), r = []; for (let j = 0; j <= C; j++) { const t = j / C, q = A2 + (D2 - A2) * t; r.push(this.put(B, x2, q, y(x2, q), Math.abs(D2 - A2) * t, Math.abs(D2 - A2), kd, o.jn ? o.jn(x2) : 0, 0, o.tac ? o.tac(x2) : 0)); } P = { r, kd }; } const N = mk(B, kd); for (let j = 0; j < C; j++) { const [p, q, r, s] = [P.r[j], P.r[j + 1], N[j + 1], N[j]]; sg > 0 ? B.idx.push(p, q, r, p, r, s) : B.idx.push(p, r, q, p, s, r); } prev = { w, rows: new Map([[B, { r: N, kd }]]) }; continue; } } prev = { w, rows: new Map() }; }
  }
  /** Upright face along q(x) from bot(x) up to top(x), looking toward dir (+1 right, -1 left). */
  face(a, b, q, top, bot, dir, o = {}) { const X = this.xs(a, b, o.step); for (let i = 1; i < X.length; i++) { const x0 = X[i - 1], x1 = X[i], t0 = top(x0), t1 = top(x1), b0 = bot(x0), b1 = bot(x1); if (t0 - b0 < 0.012 && t1 - b1 < 0.012) continue; const B = this.bin((x0 + x1) / 2, o.tag || 'street'), P = (x, y, yb, h) => this.put(B, x, q(x), y, h, 0.16, o.kind ?? K.kerb, 0, 1, 0), A = P(x0, t0, b0, t0 - b0), C = P(x1, t1, b1, t1 - b1), D = P(x1, b1, b1, 0), E = P(x0, b0, b0, 0); dir > 0 ? B.idx.push(E, D, A, D, C, A) : B.idx.push(E, A, D, D, A, C); } }
  /** End face across the strip at x, looking along the line toward dir. */
  cap(x, q0, q1, top, bot, dir, o = {}) { const lo = Math.min(q0, q1), hi = Math.max(q0, q1), B = this.bin(x, o.tag || 'street'), P = (q, y, h) => this.put(B, x, q, y, h, 0.16, o.kind ?? K.kerb, 0, 1, 0), t = top - bot; if (t < 0.012) return; const A = P(lo, top, t), C = P(hi, top, t), D = P(hi, bot, 0), E = P(lo, bot, 0); dir < 0 ? B.idx.push(E, D, A, D, C, A) : B.idx.push(E, A, D, D, A, C); }
  build(add, mats) { let tris = 0; for (const b of this.bins.values()) { if (!b.idx.length) continue; const g = new THREE.BufferGeometry(); for (const [n, a, s] of [['position', b.pos, 3], ['aA', b.A, 4], ['aB', b.B, 4], ['aR', b.R, 3], ['aW', b.W, 2]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, s)); g.setIndex(b.idx); g.computeVertexNormals(); tris += b.idx.length / 3; const m = new THREE.Mesh(g, mats(b.tag)); m.receiveShadow = true; m.castShadow = false; m.userData.solid = 'improve'; add(m, b.at, b.tag); } this.bins.clear(); return tris; }
}
