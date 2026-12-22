// Dents. A knock pushes the real shell of a vehicle in, where it was hit: the metal gives way, buckles and shows its bare edges, lamps there go dark, glass near by cracks.
// The first half is only numbers (scripts/check-crash.mjs), the second half is the shader that bends the shell.
// How deep a dent gets for a given speed is an ESTIMATE, made to look right and to leave the vehicle drivable. It is not an engineering model.
import * as THREE from 'three';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), MOST = 6;
/** Kilos, about: who gives way in a knock. */
export const MASS = { bus: 13000, truck: 6000, ace: 1500, van: 1500, auto: 600, eauto: 550, gas: 650, ape: 700, bike: 220, scooter: 200 }, massOf = (k) => MASS[k] || (k?.startsWith('bus') ? 13000 : 1100);
/** The deepest a dent may get, metres: no further than the space before the people inside. */
const DEEP = { auto: 0.17, eauto: 0.17, gas: 0.17, ape: 0.17, bus: 0.24 };
export const fresh = () => ({ list: [], sum: 0, no: 0 });

/** Where a box touches something: goes round its outline, a hand's width outside, and asks test(e, n). Metres from the middle: f forward, x to the right; (nf, nx) points into the vehicle; spread = how wide the touch is. */
export function contact(b, test) {
  let f = 0, x = 0, nf = 0, nx = 0, k = 0, lo = 1e9, hi = -1e9; const out = 0.14, look = (u, w, of, ox) => { const F = u + of * out, X = w + ox * out; if (!test(b.e + b.c * F + b.s * X, b.n + b.s * F - b.c * X)) return; f += u; x += w; nf -= of; nx -= ox; k++; const t = of ? w : u; lo = Math.min(lo, t); hi = Math.max(hi, t); };
  const M = Math.ceil((b.w * 2) / 0.12), N = Math.ceil((b.l * 2) / 0.12); for (let i = 0; i <= M; i++) { const w = -b.w + (2 * b.w * i) / M; look(b.l, w, 1, 0); look(-b.l, w, -1, 0); } for (let i = 1; i < N; i++) { const u = -b.l + (2 * b.l * i) / N; look(u, b.w, 0, 1); look(u, -b.w, 0, -1); }
  if (!k) return null; const L = Math.hypot(nf, nx) || 1; return { f: f / k, x: x / k, nf: nf / L, nx: nx / L, spread: hi - lo };
}
/** The same place seen from another box: the point on its edge and the way into it. */
export function seenBy(b, e, n) { const de = e - b.e, dn = n - b.n, f = clamp(de * b.c + dn * b.s, -b.l, b.l), x = clamp(de * b.s - dn * b.c, -b.w, b.w); return b.l - Math.abs(f) < b.w - Math.abs(x) ? { f: Math.sign(f) * b.l, x, nf: -Math.sign(f), nx: 0 } : { f, x: Math.sign(x) * b.w, nf: 0, nx: -Math.sign(x) }; }
/** Two bodies meet at v metres a second: how much speed each one takes over. a and b in kilos. */
export const share = (v, a, b) => ({ mine: -(1.1 * v * b) / (a + b), other: (1.1 * v * a) / (a + b) });
/** Add a knock to a record. h: from contact() or seenBy(); v: metres a second straight in; part: 0..1.4, how much of it this one takes; y: height of the knock. Returns how deep it went. */
export function dent(D, kind, L, h, v, part = 1, { spread = h.spread ?? 0.6, y = 0.6, rub = false } = {}) {
  const top = DEEP[kind] || 0.27, d = rub ? 0.006 : clamp((v - 1.6) * 0.024 * part, 0, top); if (d <= 0) return 0; const z = L / 2 - h.f, r = clamp(spread * 0.55, 0.26, 0.85), old = D.list.find((q) => Math.hypot(q.x - h.x, q.z - z) < 0.42 && q.px * h.nx - q.pz * h.nf > 0.6); D.no++;
  if (old) { const was = old.d; old.d = Math.min(top, rub ? Math.max(old.d, d) : Math.hypot(old.d, d) + d * 0.15); old.r = Math.max(old.r, r * 0.9); old.s = Math.min(1, old.s + (rub ? 0.3 : 0.2)); D.sum += old.d - was; return old.d - was; }
  const q = { x: h.x, y, z, r, px: h.nx, py: 0, pz: -h.nf, d, s: rub ? 0.55 : 0.2 }; if (D.list.length >= MOST) { let w = 0; D.list.forEach((p, i) => { if (p.d < D.list[w].d) w = i; }); if (D.list[w].d > d) return 0; D.sum -= D.list[w].d; D.list.splice(w, 1); } D.list.push(q); D.sum += d; return d;
}
/** 0 as new .. 1 as bad as it gets here. */
export const worn = (D) => clamp((D?.sum || 0) / 0.42, 0, 1);

// ---- the shell bends
const HEAD = `uniform vec4 uDent[${MOST}],uPush[${MOST}]; uniform float uScr[${MOST}];`;
const VERT = `{ vec2 dg=vec2(0.); for(int i=0;i<${MOST};i++){ float dp=uPush[i].w; if(dp<=0.) continue; vec3 q=position-uDent[i].xyz, pn=uPush[i].xyz; float s=dot(q,pn); vec3 t=q-pn*s; t.y*=.62; float w=exp(-dot(t,t)/(uDent[i].w*uDent[i].w)*1.15), D=dp*w, far=3.4*dp+.06, m=D*(1.-clamp(s/far,0.,1.));
  float bk=sin(position.x*9.+position.y*7.+float(i)*2.1)*sin(position.z*8.-position.y*11.+1.)*.6+sin(position.x*15.-position.z*13.+position.y*17.)*.4; transformed+=pn*m*(1.+.42*bk)+vec3(bk*.1,-.12+bk*.12,0.)*m; /* broad buckles, as thick sheet folds, and it sags a little */ dg.x=max(dg.x,m/.13); dg.y=max(dg.y,w*uScr[i]*step(-.2,.35-abs(s))); } vDn=dg; vDP=position; }`;
const BODY = `if(vDn.x>.01||vDn.y>.02){ float k=smoothstep(.03,.9,vDn.x), n1=rvN(vDP*19.), n2=rvN(vDP*83.+3.), st=rvN(vec3(vDP.x*5.,vDP.y*140.,vDP.z*2.5));
  vec3 fn=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))); normal=normalize(mix(normal,fn,k*.5));
  #ifdef USE_CLEARCOAT
    clearcoatNormal=normalize(mix(clearcoatNormal,fn,k*.5));
  #endif
  float cr=1.-abs(rvN(vDP*6.5+11.)*2.-1.), e=n1*.5+n2*.3+cr*.2, chip=smoothstep(.76-.13*k,.785-.13*k,e)*smoothstep(.1,.45,k), rub=smoothstep(.05,.5,vDn.y)*smoothstep(.71,.8,st)*step(.42,n1), bare=clamp(chip+rub*.8,0.,1.), steel=bare*smoothstep(.4,.6,n2); float fold=smoothstep(.9,.99,cr)*k; /* paint goes along the folds first */
  if(gl_FrontFacing){ diffuseColor.rgb*=1.-.3*k*(1.-rvN(vDP*8.))-.3*fold; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.24,.23,.22),bare); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.4,.4,.41),steel); roughnessFactor=mix(roughnessFactor,.55,max(bare,k*.4)); metalnessFactor=mix(metalnessFactor,.7,steel); }
  totalEmissiveRadiance*=1.-smoothstep(.3,.6,vDn.x); }`; // a lamp that is pushed in stays dark
const GLASS = `{ float c=0.; for(int i=0;i<${MOST};i++){ float dp=uPush[i].w; if(dp<.07) continue; vec3 q=vDP-uDent[i].xyz; q.y-=.45; float l=length(q), fade=1.-smoothstep(.35,.5+dp*4.5,l); if(fade<=0.) continue; float a=atan(q.y,abs(uPush[i].z)>.5?q.x:q.z), j=rvN(vDP*2.6+float(i)*7.);
  float ray=abs(fract(a*1.9+j*.22)-.5)*l*1.7, ring=abs(fract(l*4.6+j*1.4)-.5)/4.6; c=max(c,fade*max(1.-smoothstep(.002,.007,ray),(1.-smoothstep(.0015,.005,ring))*step(.45,rvN(vDP*5.+a)))); c=max(c,fade*smoothstep(.13,.2,dp)*.25*rvN(vDP*60.)); }
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.9,.9),c); diffuseColor.a=max(diffuseColor.a,c*.9); }`;
function bendShader(sh, U, glass) {
  Object.assign(sh.uniforms, U); sh.vertexShader = `${HEAD} varying vec2 vDn; varying vec3 vDP;\n` + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + VERT);
  sh.fragmentShader = `${glass ? HEAD : ''} varying vec2 vDn; varying vec3 vDP;\n` + sh.fragmentShader.replace('#include <lights_physical_fragment>', (glass ? GLASS : BODY) + '\n#include <lights_physical_fragment>');
}
const bendable = (m) => m.isMesh && /^(vbody|vglass|autoin|carin|busin)/.test(m.material.userData?.key || '');
/** Gives a vehicle a shell that can bend. root: its body group; at: how far its drawing is moved along z. add(material): tells the fleet about it, so it gets the same reflections. */
function shell(root, at, add) {
  const v4 = () => Array.from({ length: MOST }, () => new THREE.Vector4()), U = { uDent: { value: v4() }, uPush: { value: v4() }, uScr: { value: new Array(MOST).fill(0) } }, pairs = [];
  for (const m of root.children) { if (!bendable(m)) continue; const from = m.material, glass = /^vglass/.test(from.userData.key), to = from.clone(), base = from.userData.patch; to.userData = { ...from.userData, key: from.userData.key + '-bent', patch(sh) { base?.(sh); bendShader(sh, U, glass); } }; to.envMap = from.envMap; add?.(to); pairs.push([m, from, to]); }
  return { U, pairs, at, no: -1, D: null };
}
/** Puts a record of knocks on a vehicle, or takes it off (D = null). always: keep the bending shell on even when nothing is bent, so the first knock does not make the picture stop. */
export function wear(root, D, { at = 0, always = false, add } = {}) {
  let S = root.userData.shell; const on = always || !!D?.list.length; if (!S && !on) return; S ||= root.userData.shell = shell(root, at, add);
  if (S.on !== on) { S.on = on; for (const [m, a, b] of S.pairs) { b.envMap = a.envMap || b.envMap; m.material = on ? b : a; } } if (S.D === D && S.no === (D?.no ?? 0)) return; S.D = D; S.no = D?.no ?? 0;
  for (let i = 0; i < MOST; i++) { const q = D?.list[i]; if (!q) { S.U.uPush.value[i].w = 0; S.U.uScr.value[i] = 0; continue; } S.U.uDent.value[i].set(q.x, q.y, q.z + S.at, q.r); S.U.uPush.value[i].set(q.px, q.py, q.pz, q.d); S.U.uScr.value[i] = q.s; }
}
