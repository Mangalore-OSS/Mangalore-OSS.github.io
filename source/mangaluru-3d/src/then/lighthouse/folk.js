// The people on the hill, made as those of old Hampankatta (../hampankatta/folk.js): figure.js gives body and clothes, drape.js lets the clothes fall. A copy of that file with this view's own people, ground, photographer and dress, because it reads all four by itself.
// ADDED BY US, all of them. Heads are plain, nobody has a face. Where everybody is depends on the time alone (at), so that the film can show the same second twice.
import * as THREE from 'three';
import { person } from '../../people/record.js';
import { POSES, gait, habits, mix, shade, solve, NB } from '../../people/pose.js';
import { stream, clamp, unit } from '../../people/mesh.js';
import { ground } from './field.js';
import { places, walk } from './people.js';
import { figure } from '../hampankatta/figure.js';
import { fall } from '../hampankatta/drape.js';
import { stamp } from '../hampankatta/cloth.js';
import { LEAN } from '../../lean.js';
import { THROUGH } from '../hampankatta/soft.js';
import { PERSON, HOOD } from './photographer.js';
import { turban, cap, umbrella, furled, basket, bundle, material } from '../hampankatta/things.js';

const WHITE = ['#c4baa7', '#b7ab95', '#cac0ae', '#a99c84'], SKIN = [[112, 78, 59], [126, 90, 69], [99, 70, 54], [136, 99, 77], [119, 84, 64]];
const wound = (color, hem, o = {}) => ({ kind: 'wound', color, hem, ...o }), RED = '#6d2f28';
/** Dress by name, for people.js. w: a white of their own. Heights in metres above the ground for somebody 1.7 m tall. */
const WEAR = {
  shortcoat: (w) => ({ cloth: wound(w, 0.16, { edge: RED }), shirt: { color: '#ccc3b1', len: 0.72, sleeve: 1.9 }, sandal: true }), coat: (w) => ({ cloth: wound(w, 0.12), shirt: { color: '#a8997f', len: 0.55, ease: 0.03, placket: true, flare: 0.1, sleeve: 1.88 }, sandal: true }), grey: () => ({ cloth: wound('#8d8170', 0.42), shawl: { kind: 'round', len: 0.72, color: '#a3957f', gap: 0.7 } }),
  vest: () => ({ cloth: wound('#75675a', 0.4, { turns: 1.25, stripe: '#4b4038' }), shirt: { color: '#d9cfbc', len: 0.84, sleeve: 0.5, ease: 0.014 } }), darksari: () => ({ cloth: wound('#5d2b2a', 0.14, { edge: '#a5864a', gather: 1.35 }), shirt: { color: '#2c2322', len: 1.02, ease: 0.008, sleeve: 0.75, wide: 0.009 }, shawl: { kind: 'pallu', color: '#5d2b2a', edge: '#a5864a', back: 0.62 } }),
  photographer: () => ({ cloth: wound('#d6ccb8', 0.1, { edge: RED, gather: 1.25 }), shirt: { color: '#57565c', len: 0.56, ease: 0.026, placket: true, flare: 0.12, sleeve: 1.9, wide: 0.021 }, sandal: true, hood: HOOD }),
};
const WOMEN = ['darksari'];
function record(p) {
  const r = stream(p.seed * 31), f = WOMEN.includes(p.wear), old = r() < 0.3, thin = p.H < 1.42;
  return person(p.seed + 400, { sex: f ? 'f' : 'm', group: f ? 'woman' : 'man', outfit: 'mundu', age: old ? 58 : 34, role: null, bag: null, carry: null, cap: null, watch: null, badge: null, tie: null, over: null, scarf: null, helmet: null, ear: null, wisp: 0, bangles: false, drape: null, gajra: false, umbrella: { has: false, color: '#222' }, H: p.H, build: r.range(-0.75, -0.25), skin: r.pick(SKIN), hair: [27, 24, 23], silver: old ? [120, 114, 106] : [40, 36, 34], grey: old ? 0.6 : 0, tail: f ? 'bun' : null, style: f ? 'tied' : p.on ? 'buzz' : r.pick(['short', 'side', 'crop']), shoe: { kind: 'slipper', color: '#4a3222', sole: '#4a3222' }, ...(thin ? { head: 1.04 } : {}) });
}

const UP = new THREE.Vector3(0, 1, 0);
/** One hand holds the stick of an umbrella; side 1 is the right one. back: it rests on the shoulder. */
const hold = (J, o, side, back) => { const s = J.s, g = side ? 1 : -1, x = o.hip[0]; if (side && !back) return shade(J, o, 1); const two = Array.isArray(o.elbow?.[0]) ? [...o.elbow] : [[-(o.elbow?.[0] ?? 0.35), -0.2, 0.9], [o.elbow?.[0] ?? 0.35, -0.2, 0.9]]; o.hands = [...o.hands]; o.hands[side] = [x + g * 0.16 * s, (back ? 1.2 : 1.17) * s, o.hip[2] - 0.2 * s]; two[side] = [g * 0.45, -0.9, 0.2]; o.elbow = two; o.palm = [o.palm?.[0] || null, o.palm?.[1] || null]; o.palm[side] = [-g * 0.7, 0, 0.7]; o.handDir = [o.handDir?.[0] || null, o.handDir?.[1] || null]; o.handDir[side] = unit([-g * 0.35, 0.35, -0.85]); o.curl = [...(o.curl || ['easy', 'easy'])]; o.curl[side] = 'grip'; return o; };
/** The posture of p, t seconds after the picture was taken, st = where they are on their way (state). */
function posture(J, t, r, p, st) {
  const s = J.s; if (p.custom) return p.custom(J, t); if (p.seat) { const o = POSES.sit(J, t, r, { seat: p.seat }); o.planted = false; return o; }
  let o = POSES.stand(J, t, r, p.v ?? 0); o.lean += 0.02; if (p.go && st.k > 0) { const u = p.has === 'umbrella' ? { umbrella: 1 } : {}, w = gait(J, st.phase, Math.max(0.5, p.speed), r, u); o = mix(o, w, st.k); if (Array.isArray(o.elbow?.[0]) !== true) o.elbow = [0.35, -0.2, 0.9]; }
  if (p.has === 'umbrella') o = hold(J, o, p.also ? 0 : 1, Math.abs(p.tilt[1]) > 0.5 || Math.abs(p.tilt[0]) > 0.5);
  const arm = (i, to, e) => { const q = Array.isArray(o.elbow?.[0]) ? [...o.elbow] : [[-0.35, -0.2, 0.9], [0.35, -0.2, 0.9]]; q[i] = e; o.elbow = q; o.hands = [...o.hands]; o.hands[i] = [o.hip[0] + to[0] * s, to[1] * s, o.hip[2] + to[2] * s]; if (o.palm) o.palm = o.palm.map((v, k) => (k === i ? null : v)); if (o.handDir) o.handDir = o.handDir.map((v, k) => (k === i ? null : v)); };
  if (p.has === 'hip') arm(1, [0.35, 0.94, -0.1], [0.6, -0.1, 0.7]); if (p.has === 'load') arm(1, [0.17, 1.74, -0.04], [0.9, -0.1, 0.1]); if (p.has === 'bundle') arm(0, [-0.27, 0.9, -0.17], [-0.45, -0.4, 0.8]); if (p.also === 'tray') arm(1, [0.36, 0.84, -0.12], [0.45, -0.3, 0.8]); if (p.has === 'closed') arm(1, [0.1, 1.2, -0.21], [0.7, -0.8, 0.2]); if (p.has === 'furled') arm(1, [0.27, 0.86, -0.12], [0.4, -0.3, 0.85]);
  if (p.arms === 'fore') { arm(0, [-0.12, 1.0, -0.34], [-0.5, -0.6, 0.4]); arm(1, [0.14, 1.03, -0.36], [0.5, -0.6, 0.4]); } if (p.arms === 'clasp') { arm(0, [-0.05, 1.06, -0.24], [-0.8, -0.5, 0.3]); arm(1, [0.03, 1.05, -0.26], [0.8, -0.5, 0.3]); }
  if (p.look !== undefined && !(st.k > 0.5)) o.head = { turn: p.look + 0.35 * (o.head?.turn || 0), pitch: 0.02 };
  o.planted = true; return o;
}

// ---- how a body and its cloth are drawn
const BONES = `attribute vec4 joints; attribute vec4 weights; attribute float who; uniform highp sampler2D uBones;
mat4 tBone(float i){ int y=int(who+.5), x=int(i+.5)*3; vec4 a=texelFetch(uBones,ivec2(x,y),0),b=texelFetch(uBones,ivec2(x+1,y),0),c=texelFetch(uBones,ivec2(x+2,y),0); return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.); }
mat4 tMix(){ return tBone(joints.x)*weights.x+tBone(joints.y)*weights.y+tBone(joints.z)*weights.z+tBone(joints.w)*weights.w; }\n`;
function bodyMaterials(U) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.6, side: THREE.DoubleSide }), d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); m.name = 'then-body';
  m.userData = { layer: 'traffic', key: 'then-body', patch(sh) { sh.uniforms.uBones = U; sh.vertexShader = BONES + 'attribute vec4 ca; varying vec3 vSk,vRest; varying float vKd;\n' + sh.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n mat4 tm=tMix(); objectNormal=mat3(tm)*objectNormal;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vSk=pow(ca.rgb,vec3(2.2)); vKd=ca.a*5.1; vRest=position+vec3(mod(who,5.)*.37,0.,0.); transformed=(tm*vec4(transformed,1.)).xyz;');
    sh.fragmentShader = 'varying vec3 vSk,vRest; varying float vKd;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      float kd=floor(vKd+.5); bool skin=kd>.5&&kd<1.5, hair=kd>1.5&&kd<2.5; float sA=rvN(vRest*13.), sB=rvN(vRest*61.), sH=rvN(vec3(vRest.x*260.,vRest.y*42.,vRest.z*150.)); diffuseColor.rgb=vSk*(skin?.86+.2*sA+.08*sB:hair?.45+.95*sH:.9+.2*sB);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=skin?.5+.16*sA:hair?.62:.93;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { float H=hair?sH*.0016:skin?sB*.0004:rvN(vRest*vec3(60.,60.,60.))*.0012; vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition), r1=cross(sy,normal), r2=cross(normal,sx); float dt=dot(sx,r1); vec3 gr=sign(dt)*(dFdx(H)*r1+dFdy(H)*r2); normal=normalize(max(abs(dt),1e-9)*normal-gr*(1.-smoothstep(4.,14.,length(vViewPosition)))); }`)
      .replace('#include <lights_fragment_begin>', `#include <lights_fragment_begin>
      #if NUM_DIR_LIGHTS > 0
        if(skin){ float sN=dot(geometryNormal,directLight.direction); reflectedLight.directDiffuse+=diffuseColor.rgb*directLight.color*vec3(.034,.014,.009)*smoothstep(-.4,.1,sN)*(1.-smoothstep(0.,.45,sN)); }
      #endif`); } };
  d.userData = { layer: 'traffic', key: 'then-body-depth', patch(sh) { sh.uniforms.uBones = U; sh.vertexShader = BONES + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed=(tMix()*vec4(transformed,1.)).xyz;'); } }; return [m, d];
}
/** Washed cotton: the weave, small creases, darker in the folds, and light through it. */
function clothMaterial() { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, side: THREE.DoubleSide, envMapIntensity: 0.95 }); m.name = 'then-cloth'; m.userData = { layer: 'traffic', key: 'then-cloth', patch(sh) {
  sh.vertexShader = 'attribute float fold; varying vec3 vCl;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vCl=vec3(uv,fold);'); sh.fragmentShader = 'varying vec3 vCl;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
    float cN=1.-smoothstep(3.,16.,length(vViewPosition)), cA=rvN(vec3(vCl.xy*vec2(13.,6.5),3.)), cB=rvN(vec3(vCl.xy*vec2(38.,21.),7.)); float rid=1.-abs(2.*cA-1.); diffuseColor.rgb*=vCl.z*(.9+.1*cB);`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
    { float H=(rid*rid*.0085+cB*.0019)*(.35+.65*cN); vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition), r1=cross(sy,normal), r2=cross(normal,sx); float dt=dot(sx,r1); vec3 gr=sign(dt)*(dFdx(H)*r1+dFdy(H)*r2); normal=normalize(max(abs(dt),1e-9)*normal-gr); }`).replace('#include <lights_fragment_begin>', THROUGH([0.3, 0.26, 0.19])); } }; return m; }

/** One of each, to have them ready early (../alone.js): [body, its shadow, cloth, things, thin things]. */
export const looks = () => { const one = new THREE.DataTexture(new Float32Array(NB * 12), NB * 3, 1, THREE.RGBAFormat, THREE.FloatType); one.needsUpdate = true; return [...bodyMaterials({ value: one }), clothMaterial(), material(), material(true)]; };
const FRAMES = 18;
/** Where p is t seconds after the picture: { u, d, turn, k: how much they walk, phase: of the stride }. */
function state(p, t) { if (!p.go) return { u: p.u, d: p.d, turn: p.turn, k: 0, phase: 0 }; const q = walk(p, t); return { u: q.u, d: q.d, turn: q.turn, k: clamp(q.v / p.speed), phase: (((p.phase || 0) + q.way / p.stride) % 1 + 1) % 1 }; }

/** In steps. enter: makes new shapes ready out of sight. Gives { root, crowd: { people, stats }, spots, update(dt), at(t): everybody as t seconds after the picture, wall(u, d), dispose() }. */
export function* folkSteps({ enter, baked = null, ready = null /* their shapes, made beforehand: ../ready.js */ }) {
  const root = new THREE.Group(), spots = [...places(), { ...PERSON, h: ground(PERSON.u, PERSON.d) }].map((p) => ({ ...p, phase: p.ph || 0, t: 0, alive: 1 })), P = [], buf = new Float32Array(NB * 12); root.name = 'then-people';
  for (const p of spots) { // body, clothes, and the clothes fall
    const r = stream(p.seed * 977 + 5), w = r.pick(WHITE), wear = WEAR[p.wear](w), rec = record(p), grip = (i) => (p.has === 'umbrella' && (p.also ? 0 : 1) === i) || (i === 1 && ['closed', 'furled', 'hip'].includes(p.has)) || (i === 1 && p.also) || (i === 0 && p.has === 'bundle') ? 'grip' : 'easy', f = ready ? ready.person(p.id, rec) : figure(rec, wear, r, [grip(0), grip(1)]), h = habits(p.seed), J = f.J; if (!ready && wear.shirt?.sleeve > 1.5) for (const { sheet: c } of f.sheets) if (c.nu === 22) c.held.fill(1, c.n - 23); /* a long sleeve is buttoned at the wrist: else it slides down a lifted arm */ if (p.go) p.stride = gait(J, 0, Math.max(0.5, p.speed), h, {}).stride;
    const still = (t, st) => solve(J, posture(J, t, h, p, st), buf).m, zero = state(p, 0), rest = { ...zero, k: 0 }, x = { p, f, h, J, e: p.u, n: p.d, y: p.h, turn: p.turn, cloth: [] }; if (!ready) yield null;
    x.hip = [...posture(J, 0, h, p, rest).hip]; const poses = [0, 0.3, 0.7].map((phase) => Float32Array.from(still(0, p.go ? { ...rest, k: phase ? 1 : 0, phase } : rest))); const kept = baked?.get(p.id); x.stamp = ready ? kept.stamp : stamp(f.sheets, f.bars, poses, p.go ? [p.speed, p.stride] : []); if (kept?.stamp === x.stamp) { x.cloth = kept.cloth(); x.kept = true; P.push(x); if (!ready) yield null; continue; } // fallen once and kept: ../hampankatta/cloth.js
    const run = p.go ? p.speed / p.stride : 0, F = fall(f.sheets.map((c) => c.sheet), f.bars, (t) => (p.go && t > 1.15 ? still(0, { ...rest, k: clamp((t - 1.15) / 0.5), phase: ((t - 1.15) * run) % 1 }) : still(0, rest)));
    for (let i = 0; i < 5; i++) { F.run(0.23, { damp: 0.975 }); yield null; } f.sheets.forEach((c, i) => x.cloth.push({ still: F.out(i), walk: [] }));
    if (p.go) { const one = 1 / run, begin = Math.ceil(0.9 / one) * one; F.run(begin - (F.t - 1.15), { wind: 0.5 * p.speed }); yield null; const extra = 4; for (let k = 0; k < FRAMES + extra; k++) { x.cloth.forEach((c, i) => { const now = F.out(i); if (k < FRAMES) c.walk.push(now); else { const w0 = 1 - (k - FRAMES + 0.5) / extra, a = c.walk[k - FRAMES]; for (let v = 0; v < a.length; v++) a[v] = a[v] * (1 - w0) + now[v] * w0; } }); F.run(one / FRAMES, { wind: 0.5 * p.speed }); if (k % 5 === 4) yield null; } } // the round closes: its end runs softly into its beginning
    P.push(x); yield null;
  }
  // ---- all bodies are one shape, all clothes another
  const bones = new THREE.DataTexture(new Float32Array(NB * 3 * P.length * 4), NB * 3, P.length, THREE.RGBAFormat, THREE.FloatType), U = { value: bones }, [skinMat, skinDepth] = bodyMaterials(U), clothMat = clothMaterial(); bones.needsUpdate = true;
  let bodies; if (ready) bodies = ready.bodies; else { let n = 0, t = 0; for (const x of P) for (const q of x.f.skin) { n += q.n; t += q.index.length; } const A = { position: new Float32Array(n * 3), normal: new Float32Array(n * 3), ca: new Uint8Array(n * 4), joints: new Uint8Array(n * 4), weights: new Float32Array(n * 4), who: new Float32Array(n) }, I = new Uint32Array(t); let v = 0, e = 0; P.forEach((x, w) => { for (const q of x.f.skin) { A.position.set(q.pos, v * 3); A.normal.set(q.nor, v * 3); A.ca.set(q.ca, v * 4); A.joints.set(q.joints, v * 4); A.weights.set(q.weights, v * 4); A.who.fill(w, v, v + q.n); for (let i = 0; i < q.index.length; i++) I[e++] = q.index[i] + v; v += q.n; } x.f.skin = null; });
    const g = (bodies = new THREE.BufferGeometry()); for (const [k, s] of [['position', 3], ['normal', 3], ['ca', 4], ['joints', 4], ['weights', 4], ['who', 1]]) g.setAttribute(k, new THREE.BufferAttribute(A[k], s, k === 'ca')); g.setIndex(new THREE.BufferAttribute(I, 1)); }
  { const m = new THREE.Mesh(bodies, skinMat); m.customDepthMaterial = skinDepth; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.name = 'then-bodies'; root.add(m); yield null; }
  let cloth; { const by = LEAN.on ? 2 : 1; /* phones: every second thread */ let n = 0; const I = [], col = [], uv = []; P.forEach((x) => { x.from = n; x.f.sheets.forEach(({ sheet: c, tint, metres }, i) => { const C = x.cloth[i]; C.from = n; C.nu = c.nu; C.nv = c.nv; C.closed = c.closed; C.n = c.n; if (!ready) for (let j = 0; j <= c.nv; j++) for (let k = 0; k <= c.nu; k++) { const a = k / c.nu, b = j / c.nv; uv.push(a * metres[0] + (x.p.seed % 7) * 0.31, b * metres[1]); col.push(...tint(a, b, C.still[(j * (c.nu + 1) + k) * 3 + 1], a * metres[0], b * metres[1])); if (k < c.nu && j < c.nv && !(k % by) && !(j % by)) { const q = n + j * (c.nu + 1) + k, a1 = Math.min(by, c.nu - k), b1 = Math.min(by, c.nv - j) * (c.nu + 1); I.push(q, q + a1, q + b1 + a1, q, q + b1 + a1, q + b1); } } n += c.n; }); x.to = n; });
    const g = new THREE.BufferGeometry(), R = ready?.cloth; for (const [k, s, a, dyn] of [['position', 3, new Float32Array(n * 3), 1], ['normal', 3, new Float32Array(n * 3), 1], ['fold', 1, new Float32Array(n).fill(1), 1], ['color', 3, R ? R.color.array : new Float32Array(col)], ['uv', 2, R ? R.uv.array : new Float32Array(uv)]]) { const b = new THREE.BufferAttribute(a, s); if (dyn) b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, b); } g.setIndex(R ? R.index : I); cloth = new THREE.Mesh(g, clothMat); cloth.castShadow = cloth.receiveShadow = true; cloth.frustumCulled = false; cloth.name = 'then-cloth'; root.add(cloth); yield null; }
  const pos = cloth.geometry.attributes.position.array, nor = cloth.geometry.attributes.normal.array, fold = cloth.geometry.attributes.fold.array;
  /** Which way every point of a sheet looks, and how deep in a fold it lies. */
  const face = (c) => { const { from, nu, nv, closed } = c, w = nu + 1; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = (from + j * w + i) * 3, a = (from + j * w + (i ? i - 1 : closed ? nu - 1 : 0)) * 3, b = (from + j * w + (i < nu ? i + 1 : closed ? 1 : nu)) * 3, u = (from + Math.max(0, j - 1) * w + i) * 3, d = (from + Math.min(nv, j + 1) * w + i) * 3, ax = pos[b] - pos[a], ay = pos[b + 1] - pos[a + 1], az = pos[b + 2] - pos[a + 2], bx = pos[d] - pos[u], by = pos[d + 1] - pos[u + 1], bz = pos[d + 2] - pos[u + 2]; let x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx; const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l; nor[q] = x; nor[q + 1] = y; nor[q + 2] = z; const deep = ((pos[a] + pos[b]) / 2 - pos[q]) * x + ((pos[a + 1] + pos[b + 1]) / 2 - pos[q + 1]) * y + ((pos[a + 2] + pos[b + 2]) / 2 - pos[q + 2]) * z; fold[q / 3] = clamp(1 - deep * 85 * c.out, 0.45, 1.08); } };
  for (const x of P) x.cloth.forEach((c) => { c.out = 1; }); // both ways of a sheet lie outside somewhere; set below, when it first gets its places

  // ---- what they carry
  const mat = material(), thin = material(true), made = new Map(ready ? ready.things : []), once = (k, f) => made.get(k) || made.set(k, f()).get(k), G = new THREE.Group(), L = []; G.name = 'then-things'; root.add(G);
  const put = (x, geo, set) => { const m = new THREE.Mesh(geo, x.p.light ? thin : mat); m.castShadow = true; m.receiveShadow = !x.p.light; m.matrixAutoUpdate = false; m.frustumCulled = false; G.add(m); (x.things ||= []).push({ m, set }); L.push(m); };
  const inHead = (y, z = -0.008) => (S, M) => { const R = S.headR; M.set(R[0], R[1], R[2], S.head[0] + R[1] * y + R[2] * z, R[3], R[4], R[5], S.head[1] + R[4] * y + R[5] * z, R[6], R[7], R[8], S.head[2] + R[7] * y + R[8] * z, 0, 0, 0, 1); }, q = new THREE.Quaternion(), v = new THREE.Vector3(), a3 = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  const inHand = (side, axis, off = [0, 0, 0], down = 0.085, sway = 0) => (S, M, x, o, t) => { const h = S.hands[side], w = sway * Math.sin(t * 0.7 + x.p.seed), z = sway * Math.sin(t * 0.46 + x.p.seed * 2.3); q.setFromUnitVectors(UP, a3.set(axis[0] + w, axis[1], axis[2] + z).normalize()); v.set(...h.p.map((c, k) => c + h.d[k] * down * x.J.s + h.n[k] * 0.02 + off[k])); M.compose(v, q, one); }, onHip = (off) => (S, M, x, o) => { q.identity(); v.set(o.hip[0] + off[0] * x.J.s, o.hip[1] + off[1] * x.J.s, o.hip[2] + off[2] * x.J.s); M.compose(v, q, one); };
  P.forEach((x, i) => { const p = x.p;
    if (p.on === 'turban') put(x, once(`t${i % 3}`, () => turban(['#e4dcc8', '#d8cbb0', '#c7ab88'][i % 3], i, 1.05)), inHead(0.074)); if (p.on === 'cap') put(x, once('cap', () => cap('#d9ceb6')), inHead(0.074));
    if (p.has === 'umbrella') { const [a, z] = p.tilt, light = p.light; put(x, once(light ? 'white' : p.also ? 'big' : 'black', () => umbrella(light ? '#d6cdba' : '#161515', p.also ? 0.6 : 0.56)), inHand(p.also ? 0 : 1, [a, 1 - 0.45 * Math.hypot(a, z), z], undefined, undefined, 0.035)); }
    if (p.has === 'furled') put(x, once('furled', () => furled('#2a2624')), inHand(1, [0.18, 1, 0.28])); if (p.has === 'closed') put(x, once('furled', () => furled('#2a2624')), inHand(1, [-0.25, 1, 0.12]));
    if (p.has === 'hip') put(x, once('hip', () => basket('#5b4230', 0.2, 0.17, '#6a5a35')), onHip([0.31, 0.06, -0.02])); if (p.also === 'tray') put(x, once('tray', () => basket('#4f3a2a', 0.21, 0.1)), inHand(1, [0.45, 1, 0], [0.05, -0.02, 0])); if (p.has === 'load') put(x, once('load', () => basket('#3d2d22', 0.19, 0.1, '#4a4028')), inHead(0.262)); if (p.has === 'bundle') put(x, once(p.pack || 'bundle', () => bundle(p.pack || '#7a6248')), inHand(0, [0, 1, 0], [0, -0.09, 0]));
  }); yield null;

  const P1 = new THREE.Matrix4(), P2 = new THREE.Matrix4(), T = bones.image.data; let first = true, gone = false;
  /** One person, t seconds after the picture; st from state(). */
  function set(x, i, t, st) {
    const { p, J } = x, o = posture(J, t, x.h, p, st), S = solve(J, o, buf), c = Math.cos(st.turn), s = Math.sin(st.turn), y = ground(st.u, st.d) + (p.under ? p.h - ground(p.u, p.d) : 0); x.y = y; x.e = st.u; x.n = st.d; x.turn = st.turn; x.now = y;
    for (let b = 0; b < NB; b++) { const k = b * 12, w = (i * NB + b) * 12; for (let e = 0; e < 4; e++) { const a = buf[k + e], d = buf[k + 8 + e]; T[w + e] = c * a - s * d + (e === 3 ? st.u : 0); T[w + 4 + e] = buf[k + 4 + e] + (e === 3 ? y : 0); T[w + 8 + e] = s * a + c * d + (e === 3 ? -st.d : 0); } }
    const dx = o.hip[0] - x.hip[0], dy = o.hip[1] - x.hip[1], dz = o.hip[2] - x.hip[2], hy = x.hip[1], K = st.k, ph = st.phase * FRAMES, f0 = Math.floor(ph) % FRAMES, f1 = (f0 + 1) % FRAMES, m = ph - Math.floor(ph);
    if (p.go || first || Math.abs(dx - (x.dx ?? 9)) + Math.abs(dz - (x.dz ?? 9)) > 2e-4) { x.dx = dx; x.dz = dz; for (const C of x.cloth) { const A = C.still, B = C.walk[f0], D = C.walk[f1]; for (let v0 = 0; v0 < C.n; v0++) { const k = v0 * 3, g = Math.min(1, Math.max(0, A[k + 1] / hy)), low = (1 - K) * (p.go ? 1 : g); let a = A[k] + dx * (p.go ? g : 1), b = A[k + 1] + dy * g, e = A[k + 2] + dz * (p.go ? g : 1); if (!p.go) { a = A[k] + dx * g; e = A[k + 2] + dz * g; } if (K > 0) { a = a * low + K * (B[k] + (D[k] - B[k]) * m); b = b * low + K * (B[k + 1] + (D[k + 1] - B[k + 1]) * m); e = e * low + K * (B[k + 2] + (D[k + 2] - B[k + 2]) * m); } const w = (C.from + v0) * 3; pos[w] = c * a - s * e + st.u; pos[w + 1] = b + y; pos[w + 2] = s * a + c * e - st.d; } if (first || p.go) face(C); } }
    if (x.things) { P1.makeRotationY(-st.turn).setPosition(st.u, y, -st.d); for (const { m: M, set: how } of x.things) { how(S, P2, x, o, t); M.matrix.multiplyMatrices(P1, P2); M.matrixWorldNeedsUpdate = true; } }
  }
  const done = () => { bones.needsUpdate = true; for (const k of ['position', 'normal', 'fold']) cloth.geometry.attributes[k].needsUpdate = true; first = false; };
  /** The photographer is not there while one stands in their place. */
  const without = (yes) => { gone = yes; const i = P.findIndex((x) => x.p.photographer), x = P[i]; if (!yes) { x.dx = 9; first = true; set(x, i, now, state(x.p, 0)); done(); return; } T.fill(0, i * NB * 12, (i + 1) * NB * 12); pos.fill(-50, x.from * 3, x.to * 3); done(); };
  let now = 0; const at = (t) => { now = t; P.forEach((x, i) => { if (gone && x.p.photographer) return; x.p.t = t; set(x, i, t, state(x.p, t)); }); done(); }; at(0);
  // the shaded side of a sheet: outwards is away from the middle of the body
  for (const x of P) for (const C of x.cloth) { let sum = 0; for (let v0 = 0; v0 < C.n; v0++) { const w = (C.from + v0) * 3; sum += (pos[w] - x.e) * nor[w] + (pos[w + 2] + x.n) * nor[w + 2]; } C.out = sum < 0 ? -1 : 1; face(C); }
  if (enter) yield* enter(root);
  /** Somebody who walks waits while another stands close before them. */
  const free = (x, to) => !P.some((y) => { if (y === x) return false; const a = y.e - to.u, b = y.n - to.d; if (a * a + b * b > 0.42) return false; return a * a + b * b < (y.e - x.e) ** 2 + (y.n - x.n) ** 2; });
  const stats = { people: P.length, cloth: cloth.geometry.index.count / 3, body: root.children[0].geometry.index.count / 3 };
  return { root, spots, at, without, /** for ready.js */ get kit() { return { bodies, cloth: cloth.geometry, things: made, people: Object.fromEntries(P.map((x) => [x.p.id, x.cloth.map(({ nu, nv, closed, n }) => ({ nu, nv, closed, n }))])) }; }, crowd: { stats, people: P }, update(dt) { if (!dt) return; now += dt; P.forEach((x, i) => { const p = x.p; if (gone && p.photographer) return; if (!p.go) { set(x, i, now, state(p, 0)); return; } const go = free(x, state(p, p.t + dt * 4)); p.alive = clamp(p.alive + (go ? 2.2 : -2.6) * dt); p.t += dt * p.alive; const st = state(p, p.t); st.k *= clamp(p.alive * 2); set(x, i, now, st); }); done(); },
    /** Is somebody's body here? For the feet of whoever visits. */ wall: (u, d) => P.some((x) => !(gone && x.p.photographer) && (x.e - u) ** 2 + (x.n - d) ** 2 < 0.16),
    dispose() { for (const m of [mat, thin, skinMat, skinDepth, clothMat, bones]) m.dispose(); for (const g of made.values()) g.dispose(); } };
}
