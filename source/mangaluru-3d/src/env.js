// Time of day, weather and everything that glows. Place-independent: it is given lamp positions and a height function.
import * as THREE from 'three';
import { clock, AIR, LAYERS, LAMPLIGHT } from './reveal.js';
import { LEAN } from './lean.js';

const D = Math.PI / 180, clamp = THREE.MathUtils.clamp, ss = THREE.MathUtils.smoothstep, lerp = THREE.MathUtils.lerp;
export const LAT = 12.876, DECL = 22, NOON = 12.45; // late May to mid July; clock time of local noon at 74.8 E
export function sunAt(hour) { const H = (hour - NOON) * 15 * D, f = LAT * D, d = DECL * D, el = Math.asin(Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.cos(H)), x = -Math.cos(d) * Math.sin(H), y = Math.sin(d) * Math.cos(f) - Math.cos(d) * Math.cos(H) * Math.sin(f); return { el: el / D, az: (Math.atan2(x, y) / D + 360) % 360 }; }

// Sun height (degrees) -> zenith, horizon, warm band, sunlight colour, sunlight strength, exposure. Linear colour.
const KEY = [
  [-18, [0.0035, 0.0048, 0.012], [0.014, 0.015, 0.02], [0.022, 0.017, 0.013], [0.42, 0.55, 0.9], 0.13, 1.5],
  [-9, [0.007, 0.013, 0.04], [0.03, 0.036, 0.062], [0.05, 0.032, 0.03], [0.42, 0.55, 0.9], 0.12, 1.45],
  [-4, [0.022, 0.046, 0.125], [0.13, 0.12, 0.17], [0.42, 0.17, 0.1], [0.9, 0.5, 0.4], 0.05, 1.36],
  [0, [0.055, 0.12, 0.28], [0.34, 0.3, 0.32], [0.95, 0.42, 0.18], [1, 0.42, 0.16], 0.8, 1.42],
  [6, [0.09, 0.2, 0.46], [0.5, 0.52, 0.56], [0.98, 0.68, 0.4], [1, 0.6, 0.3], 3.3, 1.38],
  [18, [0.12, 0.28, 0.61], [0.6, 0.69, 0.78], [0.95, 0.83, 0.67], [1, 0.77, 0.5], 4.6, 1.08],
  [45, [0.13, 0.31, 0.66], [0.62, 0.74, 0.86], [0.93, 0.88, 0.78], [1, 0.84, 0.6], 5.2, 0.92],
  [80, [0.12, 0.3, 0.68], [0.62, 0.75, 0.88], [0.88, 0.87, 0.82], [1, 0.92, 0.78], 5.6, 0.86],
];
function at(el) { let i = 0; while (i < KEY.length - 2 && KEY[i + 1][0] < el) i++; const a = KEY[i], b = KEY[i + 1], t = clamp((el - a[0]) / (b[0] - a[0]), 0, 1), m = (k) => a[k].map((v, j) => lerp(v, b[k][j], t)); return { zen: m(1), hor: m(2), band: m(3), sun: m(4), power: lerp(a[5], b[5], t), exp: lerp(a[6], b[6], t) }; }

export function makeSky() {
  const u = { s: { value: new THREE.Vector3(0, 1, 0) }, t: clock.uTime, env: { value: 0 }, zen: { value: new THREE.Vector3() }, hor: { value: new THREE.Vector3() }, band: { value: new THREE.Vector3() }, sunC: { value: new THREE.Vector3(1, 1, 1) }, night: AIR.night, ovc: { value: 0 }, grey: { value: new THREE.Vector3() }, flash: AIR.flash, disc: { value: 1 } };
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: u,
    vertexShader: 'varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader: `varying vec3 d; uniform vec3 s,zen,hor,band,sunC,grey; uniform float t,env,night,ovc,flash,disc;
    float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
    float fb(vec2 p){ float a=.5,r=0.; for(int i=0;i<6;i++){ r+=a*n(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return r; }
    void main(){ vec3 v=normalize(d); float y=clamp(v.y,0.,1.), m=clamp(dot(v,s),0.,1.), side=.5+.5*dot(normalize(v.xz+1e-5),normalize(s.xz+1e-5)); float low=1.-smoothstep(0.,.35,s.y);
      vec3 c=mix(hor,zen,pow(y,.52)); c=mix(c,band,pow(1.-y,mix(7.,5.,low))*mix(.55,.25+.7*side*side,low)); c+=sunC*(pow(m,9.)*.16+pow(m,120.)*.4)*(1.-night)*disc;
      vec2 p=v.xz/(y+.16)*1.15+t*.0025; float q=fb(p), k=smoothstep(.5,.78,q)*smoothstep(.02,.2,y), lit=clamp((q-fb(p+s.xz*.09))*3.4+.62,0.,1.); vec3 cl=mix(mix(zen,hor,.7)*.95,mix(hor,sunC,.55)*1.25+.12*(1.-night)*hor,lit); cl=mix(cl,vec3(.0125,.0115,.0125)*(.7+.6*lit),night); /* over a lit city the clouds are a faint warm grey; in the night videos the sky is simply black */ c=mix(c,cl,k*.88);
      c+=sunC*smoothstep(.99965,.9999,m)*28.*(1.-env)*(1.-k)*disc;
      if(night>.01){ vec2 sp=vec2(atan(v.z,v.x)*70.,asin(clamp(v.y,-1.,1.))*110.), id=floor(sp); float r=h(id); vec2 o=fract(sp)-.5-.3*(vec2(h(id+3.),h(id+7.))-.5); c+=vec3(.8,.88,1.)*step(.988,r)*smoothstep(.11,.0,length(o))*(.35+.65*h(id+t*.00001))*night*(1.-k)*smoothstep(.05,.4,y)*.5*(1.-env); }
      if(ovc>.001){ vec2 a=v.xz/(y+.22); float w=fb(a*.9+t*.012)*.6+fb(a*2.3-t*.02)*.4; vec3 g=grey*mix(1.,.42+1.0*w,smoothstep(.02,.3,y)); g*=1.+.25*pow(m,3.); g+=vec3(.7,.78,1.)*flash*(.35+w); c=mix(c,g,ovc); }
      if(v.y<0.) c=mix(c,mix(vec3(.36,.29,.21)*dot(hor,vec3(.45)),grey*.5,ovc*.7),smoothstep(0.,-.12,v.y)*env); c=mix(c,vec3(dot(c,vec3(.3,.55,.15)))*vec3(1.08,1.,.9),env*.55*(1.-night)); c+=env*night*vec3(.02,.019,.02); gl_FragColor=vec4(c*1.12,1.); }` });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), m); sky.frustumCulled = false; sky.renderOrder = -1; sky.name = 'sky'; return sky;
}

// ---- glow sprites: lamp heads, head and tail lamps
const MAXG = 420;
function glowPoints() {
  const g = new THREE.BufferGeometry(), P = new Float32Array(MAXG * 3), C = new Float32Array(MAXG * 3), S = new Float32Array(MAXG); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('size', new THREE.BufferAttribute(S, 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { scale: { value: 600 }, rain: AIR.rain, dens: { value: 0.0013 } }, vertexShader: 'attribute vec3 color; attribute float size; varying vec3 c; uniform float scale,rain,dens; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); float z=-p.z, f=dens*z; c=color*mix(exp(-f*f*.55),1.,.12); gl_Position=projectionMatrix*p; gl_PointSize=clamp(size*(1.+rain*1.3)*scale/max(z,.4),1.5,420.); }', fragmentShader: 'varying vec3 c; uniform float rain; void main(){ float r=length(gl_PointCoord-.5)*2.; if(r>1.) discard; float core=smoothstep(.16,.0,r), halo=pow(max(0.,1.-r),3.); gl_FragColor=vec4(c*(core*5.+halo*mix(.32,.6,rain)),1.); }' });
  const o = new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = 5; o.name = 'glow'; o.userData = { P, C, S, n: 0 }; return o;
}
// ---- strips that lie on the ground: light pools in front of vehicles, the shade under them, and long reflections on a wet road
// A strip may be wider at one end. Its picture is then carried as (across x width, width) and divided again for every pixel: plain corner values
// bend along the diagonal of each piece, which used to split a headlight's pool into two blades.
const MAXS = 260, SEG = 5;
const STRIP = {
  // the road the lamps shine on is taken as worn concrete (it sends back about a third of the light); two lobes, one a lamp, that grow into each other
  pool: { mix: { blending: THREE.AdditiveBlending }, frag: 'float two=c.b<0.?0.:1.; float y=q.y, x=(q.x-.5)*2., o=two*.3*(1.-smoothstep(0.,.45,y)), w=mix(.2,.62,smoothstep(0.,.75,y)); float a=exp(-pow((x-o)/w,2.)*1.9)+exp(-pow((x+o)/w,2.)*1.9); a*=smoothstep(0.,.13,y)*exp(-y*2.6)*(1.-smoothstep(.72,1.,y))*(1.-smoothstep(.8,1.,abs(x))); a*=.86+.28*n(w3.xz*7.); gl_FragColor=vec4(vec3(c.r,c.g,abs(c.b))*a,1.);' },
  shade: { mix: { blending: THREE.NormalBlending }, frag: 'vec2 d=abs(q-.5)*2.; float a=(1.-smoothstep(.62,1.,d.x))*(1.-smoothstep(.8,1.,d.y)); gl_FragColor=vec4(0.,0.,0.,a*c.r);' },
  wet: { mix: { blending: THREE.AdditiveBlending }, frag: 'float r=n(w3.xz*vec2(13.,13.)+vec2(0.,t*2.4))*.55+n(w3.xz*31.-t*4.)*.45; float x=abs(q.x-.5+(r-.5)*.5)*2., a=pow(max(0.,1.-x),1.6)*pow(max(0.,sin(3.14159*clamp(q.y,0.,1.))),1.5); a*=mix(.62,1.2,smoothstep(.2,.8,r)); gl_FragColor=vec4(c*a,1.);' },
};
function strips(kind) {
  const V = MAXS * SEG * 2, g = new THREE.BufferGeometry(), P = new Float32Array(V * 3), U = new Float32Array(V * 3), C = new Float32Array(V * 3), I = []; for (let i = 0; i < MAXS; i++) for (let k = 0; k < SEG; k++) { const a = (i * SEG + k) * 2; if (k < SEG - 1) I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('span', new THREE.BufferAttribute(U, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setIndex(I);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, ...STRIP[kind].mix, uniforms: { t: clock.uTime }, vertexShader: 'attribute vec3 color, span; varying vec3 c, k, w3; void main(){ c=color; k=span; w3=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 c, k, w3; uniform float t; float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); } void main(){ vec2 q=vec2(k.x/k.y,k.z); ${STRIP[kind].frag} }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = kind === 'shade' ? 1 : 3; o.name = 'light-' + kind; o.userData = { P, U, C, n: 0 }; return o;
}

// ---- floodlit walls: a sheet just in front of a wall that brightens what is behind it in its own colour (light times the picture so far), so a lit front costs no real light.
// It is drawn right after everything solid; boards with their own light come after it (renderOrder in route/signs.js), or they would shine many times over.
function washes(dens) {
  const m = new THREE.ShaderMaterial({ depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { on: { value: 0 }, dens }, vertexShader: 'attribute vec3 color; attribute float up; varying vec3 c; varying vec2 q; varying float s, z; void main(){ c=color; q=uv; s=up; vec4 p=modelViewMatrix*vec4(position,1.); z=-p.z; gl_Position=projectionMatrix*p; }',
    fragmentShader: 'varying vec3 c; varying vec2 q; varying float s, z; uniform float on,dens; void main(){ float x=abs(q.x-.5)*2., y=q.y, cone=exp(-pow(x/mix(.42,.95,y),2.)*2.)*pow(1.-y,1.2)*smoothstep(0.,.03,y), g1=length((q-vec2(.2,.3))*vec2(1.5,1.)), g2=length((q-vec2(.72,.3))*vec2(1.5,1.)), wall=(.5+.75*exp(-g1*g1*9.)+.75*exp(-g2*g2*9.))*mix(1.,.45,y)*smoothstep(0.,.08,y)*smoothstep(1.,.9,y)*smoothstep(1.,.94,x); float f=dens*z; gl_FragColor=vec4(c*mix(wall,cone,s)*on*7.*exp(-f*f),1.); }' }); // 7: how much stronger a floodlight is than the light of the night around it, estimated by eye
  const o = new THREE.Mesh(new THREE.BufferGeometry(), m); o.frustumCulled = false; o.renderOrder = 1; o.name = 'walllight'; o.visible = false; const P = [], U = [], C = [], K = [], I = [];
  /** w: {a, b: [e, n] left and right end as the viewer sees them, y: [low, high], k: strength, warm, up: a narrow beam from below, off: metres in front of the wall, g: [e, n] where the ground is read}, h = that height. */
  o.userData.add = (w, h) => { const dx = w.b[0] - w.a[0], dy = w.b[1] - w.a[1], L = Math.hypot(dx, dy), d = w.off ?? 0.3, e = dy / L * d, n = -dx / L * d, i = P.length / 3; for (const [v, y, u, t] of [[w.a, w.y[0], 0, 0], [w.b, w.y[0], 1, 0], [w.b, w.y[1], 1, 1], [w.a, w.y[1], 0, 1]]) { P.push(v[0] + e, h + y, -(v[1] + n)); U.push(u, t); C.push(...(w.warm ? [1.15, 0.78, 0.42] : [0.92, 1.02, 1.03]).map((q) => q * (w.k ?? 1))); K.push(w.up ? 1 : 0); } I.push(i, i + 1, i + 2, i, i + 2, i + 3); const g = new THREE.BufferGeometry(); for (const [k, v, z] of [['position', P, 3], ['uv', U, 2], ['color', C, 3], ['up', K, 1]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, z)); g.setIndex(I); o.geometry.dispose(); o.geometry = g; };
  return o;
}

// One dial for the monsoon: 0 dry, 1 just stopped, 2 raining, 3 downpour. Anything in between is a blend.
export const SKY = { rain: [0, 0.035, 0.45, 1], wet: [0, 0.92, 1, 1], pool: [0, 0.55, 0.72, 1], run: [0, 0.1, 0.45, 1], flood: [-0.2, -0.1, -0.06, 0.02], cloud: [0, 0.72, 0.96, 1], haze: [0, 0.14, 0.42, 1] };
const mixSky = (s) => { const i = Math.min(2, Math.floor(s)), t = s - i, o = {}; for (const k in SKY) o[k] = lerp(SKY[k][i], SKY[k][i + 1], t); return o; };
export const skyOf = (rain) => (rain > 0 ? Math.min(3, 1 + 2 * rain) : 0);

/** o: {scene, camera, renderer, sun, sky, height, lamps:[{e,n,H,arm,double}], fleet, capture()} */
export function buildEnv(o) {
  const { scene, camera, renderer, sun, sky, height, fleet } = o, U = sky.material.uniforms, st = { hour: 15.4, sky: 0, s: 0, drift: false, applied: 0, exposure: 0.92, lightning: true, el: 47 }, gen = new THREE.PMREMGenerator(renderer), box = new THREE.Scene(), tmp = new THREE.Vector3(); let envRT = null, dirty = 0, capT = -1, flashT = 14, boards = null, spotOn = false, since = 0;
  const glow = glowPoints(), pool = strips('pool'), shade = strips('shade'), wetline = strips('wet'), wall = washes(glow.material.uniforms.dens); scene.add(shade, pool, wetline, glow, wall);
  const heads = []; const addLamps = (L) => { for (const l of L) { if (l.wash) { wall.userData.add(l.wash, height(...(l.wash.g || [l.e, l.n]))); wall.userData.at ||= l; continue; } const h = height(l.e, l.n), a = l.arm * D, put = (f, r, y) => heads.push({ e: l.e + Math.sin(a) * f + Math.cos(a) * r, n: l.n + Math.cos(a) * f - Math.sin(a) * r, y: h + l.H + y, g: h, k: l.k ?? 1, warm: !!l.warm, phase: (l.e * 7.3 + l.n * 3.1) % 1 }); if (l.heads) { for (const q of l.heads) put(...q); continue; } /* where each head hangs: [metres along the arm, to its right, over H] */ put(1.55, 0, 0); if (l.double && !l.one) put(0.9, 1.7, 0.28); } }; addLamps(o.lamps);
  let close = []; const beam = new THREE.SpotLight('#fff0d2', 0, 40, 0.5, 0.8, 1); beam.visible = false; scene.add(beam, beam.target);
  const lampOn = () => ss(-(st.el), -3.5, 3) ;
  function apply() { // everything that only depends on the clock and the weather
    const s = sunAt(st.hour), k = at(s.el), day = ss(s.el, -7, 14), W = mixSky(st.s), r = W.haze, cast = W.cloud; st.applied = st.s; st.el = s.el; const nightSun = s.el < -5, az = (nightSun ? 128 : s.az) * D, el = (nightSun ? 52 : Math.max(2.5, s.el)) * D; tmp.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)); sun.userData.dir = tmp.clone();
    U.s.value.set(Math.sin(s.az * D) * Math.cos(s.el * D), Math.sin(s.el * D), -Math.cos(s.az * D) * Math.cos(s.el * D)); for (const [n, v] of [['zen', k.zen], ['hor', k.hor], ['band', k.band], ['sunC', k.sun]]) U[n].value.set(...v); U.disc.value = ss(s.el, -3, 1) * (1 - ss(cast, 0.25, 0.7)); U.ovc.value = cast; const g = lerp(0.012, 0.6, Math.pow(day, 1.4)) * lerp(1, 0.62, r); U.grey.value.set(g * 0.93, g * 0.99, g * 1.07); if (day < 0.5) U.grey.value.add(new THREE.Vector3(0.012, 0.011, 0.0115));
    AIR.night.value = 1 - ss(s.el, -5, 3.5); AIR.dim.value = Math.max(AIR.night.value, r * 0.6); AIR.day.value = day; sun.color.setRGB(...k.sun); sun.intensity = k.power * lerp(1, 0.07, cast); AIR.hazeD.value.copy(U.s.value); AIR.hazeC.value.set(...k.sun).multiplyScalar((0.34 + 0.26 * (1 - ss(s.el, 8, 30))) * U.disc.value * ss(s.el, -4, 6) * (1 - 0.5 * ss(s.el, 20, 60)));
    const hz = new THREE.Vector3(...k.hor).lerp(new THREE.Vector3(...k.band), 0.35), c = new THREE.Vector3(0.62, 0.65, 0.62).multiplyScalar(Math.pow(day, 1.2)).lerp(hz, 0.25 + 0.6 * (1 - ss(s.el, 0, 25))).lerp(U.grey.value.clone().multiplyScalar(1.05), cast); scene.fog.color.setRGB(c.x, c.y, c.z); scene.fog.density = 0.0013 + 0.0125 * Math.pow(r, 1.25); glow.material.uniforms.dens.value = scene.fog.density;
    st.exposure = lerp(k.exp, k.exp * 1.12, cast); renderer.toneMappingExposure = st.exposure * (st.boost || 1); scene.environmentIntensity = lerp(1.12, 1.25, Math.max(cast * day, 1 - day));
    const lit = AIR.night.value > 0.04; if (lit !== spotOn) { spotOn = lit; beam.visible = lit; } shineBoards(); dirty = 1; capT = 0.5;
  }
  /** Lit boards. Streets come and go while it is night, so this is done all the time, not only when the hour changes. */
  function shineBoards() { boards ||= o.boards(); const v = AIR.night.value; for (const b of boards) b.m.emissiveIntensity = b.k * v; }
  function envMap() { const p = sky.parent; box.add(sky); U.env.value = 1; const f = U.flash.value; U.flash.value = 0; const rt = gen.fromScene(box, 0.01, 0.1, 10); U.env.value = 0; U.flash.value = f; p.add(sky); scene.environment = rt.texture; envRT?.dispose(); envRT = rt; }
  const strip = (S, a, b, w0, w1, c, lift = 0.03) => { const d = S.userData; if (d.n >= MAXS) return; const i = d.n++ * SEG * 2, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, rx = dy / L, ry = -dx / L; for (let k = 0; k < SEG; k++) { const t = k / (SEG - 1), e = a[0] + dx * t, n = a[1] + dy * t, w = (w0 + (w1 - w0) * t) / 2; for (const s of [-1, 1]) { const j = (i + k * 2 + (s > 0 ? 1 : 0)) * 3, x = e + rx * w * s, y = n + ry * w * s; d.P[j] = x; d.P[j + 1] = height(x, y) + lift; d.P[j + 2] = -y; d.U[j] = s > 0 ? 2 * w : 0; d.U[j + 1] = 2 * w; d.U[j + 2] = t; d.C[j] = c[0]; d.C[j + 1] = c[1]; d.C[j + 2] = c[2]; } } };
  const spark = (e, y, n, c, size) => { const d = glow.userData; if (d.n >= MAXG) return; const i = d.n++; d.P[i * 3] = e; d.P[i * 3 + 1] = y; d.P[i * 3 + 2] = -n; d.C.set(c, i * 3); d.S[i] = size; };
  function shine(e, y, n, c, k, wide) { // the mirror image of a light, smeared toward the eye by the wet road
    if (AIR.wet.value < 0.15 || k < 0.02) return; const ce = camera.position.x, cn = -camera.position.z, g = height(e, n), hl = Math.max(0.15, y - g), hc = Math.max(0.3, camera.position.y - g), d = Math.hypot(ce - e, cn - n); if (d > 95 || d < 1.5 || o.blocked?.(e, n, ce, cn)) return; if (AIR.scrOn.value > 0.5) k *= 0.6; const t = hl / (hl + hc), len = Math.min(0.42, 0.16 + 1.1 / d) , a = Math.max(0.02, t - len * 0.55), b = Math.min(0.97, t + len), f = Math.exp(-((scene.fog.density * d) ** 2)) * AIR.wet.value * k; strip(wetline, [e + (ce - e) * a, n + (cn - n) * a], [e + (ce - e) * b, n + (cn - n) * b], wide * (0.6 + d * 0.02), wide * 0.55, c.map((v) => v * f), 0.045); }
  // During the slow build nothing may shine before the thing that carries it has appeared.
  const at3 = new THREE.Vector3(), appeared = (layer, e, n, h) => { const [s, d, u] = LAYERS[layer]; return ss(clock.uT.value - (s + Math.hypot(e + 6, -n - 8) * d + h * u), 0.6, 2.2); };
  function lights(focus) {
    AIR.hour = st.hour; fleet.setHour?.(st.hour); const on = Math.max(AIR.night.value, 0), dim = AIR.dim.value; for (const s of [glow, pool, shade, wetline]) s.userData.n = 0; const under = Math.max(AIR.night.value * 0.8, (1 - AIR.day.value) * 0.6, AIR.dim.value * 0.7, 0.3); const lamp = lampOn(); LAMPLIGHT.on.value = lamp * appeared('street', focus.x, -focus.z, 8); { const w = wall.userData.at, k = w ? lamp * appeared('buildings', w.e, w.n, 8) : 0; wall.visible = k > 0.02; wall.material.uniforms.on.value = k; }
    if (lamp > 0.02) { for (const h of heads) { h.d = Math.hypot(h.e - focus.x, h.n + focus.z); const c = h.warm ? [1, 0.68, 0.34] : [0.8, 0.9, 1], k = lamp * h.k * appeared('street', h.e, h.n, h.y - h.g); if (k < 0.01) continue; spark(h.e, h.y, h.n, c.map((v) => v * 1.5 * k * (h.shine || 1)), 1.15 * (h.halo || 1)); if (h.d < 110) shine(h.e, h.y, h.n, c, 0.42 * k, 0.5); } close = heads.filter((h) => h.d < 60).sort((a, b) => a.d - b.d).slice(0, 6); } else close = [];
    for (const m of [...fleet.movers, ...(o.extra?.() || [])]) { const c = m.c, g = m.g, L = g.userData.lit; if (c.out || m.hidden || !L) continue; const shown = appeared('traffic', c.e, c.n, 1.6), D0 = dim * shown, brake = c.a < -0.8 || c.v < 0.3; L.uHead.value = ss(dim, 0.04, 0.3) * shown * (0.45 + 0.55 * dim); L.uTail.value = shown * (dim * 0.75 + (brake ? 0.9 : 0)); L.uCab.value = Math.max(0, dim - 0.25) / 0.75 * shown;
      const f = [Math.sin(c.h), Math.cos(c.h)]; { const far = Math.hypot(camera.position.x - c.e, camera.position.z + c.n), a = under * shown * (1 - ss(far, ...(LEAN.on ? [35, 50] : [60, 90]))), r = c.two ? c.L / 2 - 0.1 : c.L / 2 + 0.3; if (a > 0.02) strip(shade, [c.e - f[0] * r, c.n - f[1] * r], [c.e + f[0] * r, c.n + f[1] * r], c.two ? 0.75 : c.W + 0.75, c.two ? 0.75 : c.W + 0.75, [c.two ? a * 0.75 : a, 0, 0], 0.012); } /* where the vehicle keeps the light of the sky and the lamps off the road */
      if (D0 < 0.05) continue; const y = g.position.y, l = c.L / 2, z0 = g.userData.L / 2, to = [camera.position.x - c.e, -camera.position.z - c.n], near = Math.hypot(...to), face = (to[0] * f[0] + to[1] * f[1]) / (near || 1), own = c.hero && o.inside?.(), B = g.userData.body; if (near > 420) continue; B.updateWorldMatrix(true, false); const small = c.two || g.userData.lamps.head.length < 2;
      if (!own) { const H = g.userData.lamps.head, a = ss(face, -0.1, 0.7) * (H.length > 2 ? 0.7 : 1); if (a > 0.01) H.forEach((h, i) => { at3.set(h[0], h[1], h[2] - z0 - 0.025).applyMatrix4(B.matrixWorld); spark(at3.x, at3.y, -at3.z, [1.5 * a * D0, 1.36 * a * D0, 1.08 * a * D0], 0.26 + h[3] * 3.2); if (i < 2) shine(at3.x, at3.y, -at3.z, [1, 0.9, 0.7], 0.9 * a * D0, small ? 0.4 : 0.5); });
        const q = ss(-face, -0.1, 0.6) * (brake ? 1.5 : 0.62); if (q > 0.01) g.userData.lamps.tail.forEach((h, i) => { at3.set(h[0], h[1], h[2] - z0 + 0.02).applyMatrix4(B.matrixWorld); spark(at3.x, at3.y, -at3.z, [0.95 * q * D0, 0.035 * q * D0, 0.02 * q * D0], 0.3); if (i < 2) shine(at3.x, at3.y, -at3.z, [1, 0.05, 0.03], 0.55 * q * D0, 0.35); }); }
      if (on > 0.05 && near < 120) { const k = on * shown * (1 - 0.45 * AIR.wet.value) * (small ? 0.75 : 1), a = l - 0.25, z = small || c.kind === 'auto' ? 13 : 19; strip(pool, [c.e + f[0] * a, c.n + f[1] * a], [c.e + f[0] * (a + z), c.n + f[1] * (a + z)], c.two ? 1.5 : c.W + 1.1, c.two ? 4.6 : 7.5, [0.35 * k, 0.32 * k, (small ? -0.26 : 0.26) * k]); if (g.userData.kind === 'bus') for (const s of [-1, 1]) { const w = c.W / 2, r = [f[1] * s, -f[0] * s]; strip(pool, [c.e + r[0] * w, c.n + r[1] * w], [c.e + r[0] * (w + 3.4), c.n + r[1] * (w + 3.4)], 8, 9, [0.07 * k, 0.076 * k, -0.08 * k]); } } // light falling out of a bus's windows
      if (c.hero) { const h = g.userData.lamps.head[0] || [0, 0.8, 0]; at3.set(0, h[1], -z0 - 0.15) /* clear of the bonnet, or the light would sit on it */.applyMatrix4(B.matrixWorld); beam.position.copy(at3); beam.target.position.set(c.e + f[0] * (l + 14), y - 0.1, -(c.n + f[1] * (l + 14))); beam.intensity = on * (c.kind === 'auto' ? 5 : 7) /* only for what stands in the way; the road itself is lit by the pool. It fades slowly, so a rider close by is not bleached */; } }
    for (const m of o.cycles?.() || []) { // bicycles and kick scooters: one small lamp in front, one red at the back, and the light they keep off the road
      const f = [Math.sin(m.h), Math.cos(m.h)], to = [camera.position.x - m.e, -camera.position.z - m.n], near = Math.hypot(...to), face = (to[0] * f[0] + to[1] * f[1]) / (near || 1), a = under * (1 - ss(near, 35, 55)); if (a > 0.02) strip(shade, [m.e - f[0] * m.l, m.n - f[1] * m.l], [m.e + f[0] * m.l, m.n + f[1] * m.l], 0.5, 0.5, [a * 0.6, 0, 0], 0.012); if (dim < 0.05 || near > 160) continue;
      const F = ss(face, -0.1, 0.7) * dim, B = ss(-face, -0.1, 0.6) * dim; if (F > 0.01) { spark(...m.front, [1.25 * F, 1.2 * F, 1.05 * F], 0.3); shine(...m.front, [1, 0.94, 0.8], 0.5 * F, 0.25); } if (B > 0.01) { spark(...m.rear, [0.8 * B, 0.03 * B, 0.02 * B], 0.22); shine(...m.rear, [1, 0.05, 0.03], 0.35 * B, 0.22); }
      if (on > 0.05 && near < 70) { const k = on * (1 - 0.45 * AIR.wet.value) * 0.45, z = m.l - 0.1; strip(pool, [m.e + f[0] * z, m.n + f[1] * z], [m.e + f[0] * (z + 7), m.n + f[1] * (z + 7)], 0.8, 2.6, [0.33 * k, 0.32 * k, -0.28 * k]); } }
    if (!(o.extra?.() || []).length) beam.intensity = 0;
    for (const s of [pool, shade, wetline]) { s.visible = s.userData.n > 0; s.geometry.setDrawRange(0, s.userData.n * (SEG - 1) * 6); if (s.visible) { s.geometry.attributes.position.needsUpdate = s.geometry.attributes.span.needsUpdate = s.geometry.attributes.color.needsUpdate = true; } } glow.visible = glow.userData.n > 0; glow.geometry.setDrawRange(0, glow.userData.n); if (glow.visible) for (const k of ['position', 'color', 'size']) glow.geometry.attributes[k].needsUpdate = true; glow.material.uniforms.scale.value = renderer.domElement.height / (2 * Math.tan(camera.fov * D / 2));
  }
  return {
    st, heads, addLamps, glow, /** The street lamps nearest to the eye, for the rain. */ get close() { return close; },
    set(v, instant) { if (v.rain !== undefined) v.sky = skyOf(v.rain); if (v.sky !== undefined && v.drift === undefined) v.drift = false; for (const k of ['hour', 'sky', 'drift']) if (v[k] !== undefined) st[k] = v[k]; if (instant) { st.s = st.sky; const W = mixSky(st.s); for (const k of ['rain', 'wet', 'pool', 'run', 'flood']) AIR[k].value = W[k]; AIR.screen.value = W.rain > 0.12 ? 1 : 0; } apply(); },
    boost(k) { if (st.boost === k) return; st.boost = k; renderer.toneMappingExposure = st.exposure * k; },
    update(dt, focus) {
      shineBoards(); const t = clock.uTime.value; if (st.drift) st.sky = clamp(2 + 1.15 * Math.sin(t * 0.045) + 0.5 * Math.sin(t * 0.11 + 1), 1, 3); st.s += clamp(st.sky - st.s, -dt / 8, dt / 8); since += dt; if (since > 0.25 && Math.abs(st.s - st.applied) > 0.012 || (st.s === st.sky && st.applied !== st.s && !st.drift)) { since = 0; apply(); }
      // the sky changes first, rain follows in gusts, then the road wets, puddles fill and the slope starts to run; draining is slower than filling
      const W = mixSky(st.s), gust = 1 + 0.22 * Math.sin(t * 0.7) * Math.sin(t * 0.23 + 2), to = (k, v, up, down) => { AIR[k].value += clamp(v - AIR[k].value, -dt / down, dt / up); };
      to('rain', Math.min(1, W.rain * gust), 2.5, 4); const rn = AIR.rain.value; to('wet', W.wet, 5 / (0.35 + rn), 45); to('pool', W.pool, 14 / (0.4 + rn), 60); to('run', W.run, 6, 12); to('flood', W.flood, 40, 130); to('screen', rn > 0.12 ? 1 : 0, 2.2, 3.5);
      if (st.s > 2.6 && st.lightning) { flashT -= dt; if (flashT < 0) flashT = 11 + Math.random() * 22; const q = flashT < 0.9 ? 0.9 - flashT : -1; AIR.flash.value = q < 0 ? 0 : (Math.exp(-Math.abs(q - 0.12) * 18) + 0.6 * Math.exp(-Math.abs(q - 0.42) * 12)) * 0.55; } else AIR.flash.value = 0;
      scene.environmentIntensity = lerp(1.12, 1.25, Math.max(Math.min(1, st.s) * AIR.day.value, 1 - AIR.day.value)) * (1 + AIR.flash.value * (1.5 + 7 * AIR.night.value));
      if (dirty) { dirty = 0; envMap(); } if (capT > 0) { capT -= dt; if (capT <= 0) o.capture(); }
      const sx = Math.round(focus.x / 3) * 3, sz = Math.round(focus.z / 3) * 3; sun.target.position.set(sx, Math.round(height(sx, -sz)), sz); sun.position.copy(sun.target.position).addScaledVector(sun.userData.dir, 160); lights(focus);
    },
  };
}
