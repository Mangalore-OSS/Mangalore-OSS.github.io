// What moves in Kadri Park: the flag on its pole, the water of the fountain, and the sound of it. The things that stand still are in build.js.
// The flag is seen from far off, as it is from NH 66 behind the park: it does not go away with the park, and beyond 780 m it is drawn nearer and smaller, so that it looks the same.
// Seen in videos (links in place.json): which jets there are, lamps of warm white, red, green and blue. ESTIMATED: how strong the wind is, how high each jet goes, when the fountain runs. No music and no show: nobody could tell from the videos whether there is one every day.
import * as THREE from 'three';
import { clock, AIR, place } from '../../reveal.js';
import { groundHeight } from '../../terrain.js';
import { at, BASINS, JETS, GLOWS, LEDGE, WATER, POLE, FLAG } from './plan.js';
import { splash, voice, heard } from './noise.js';
import { train } from './train.js';

/** Hours in which the water runs: ESTIMATED, the videos show it by day, at dusk and at night. */
export const RUNS = [9, 21]; const G = 9.81, LIGHT = ['#ffb765', '#ffb765', '#ff4a3a', '#ffb765', '#3fe07a', '#ffb765', '#4a7dff', '#ffb765', '#ff4a3a', '#3fe07a', '#ffb765'].map((c) => new THREE.Color(c));
const dice = (q) => () => { q = (Math.imul(q, 1664525) + 1013904223) >>> 0; return q / 4294967296; };

function cloth() { // the flag of India: three bands, a wheel of 24 spokes
  const c = document.createElement('canvas'); c.width = 768; c.height = 512; const x = c.getContext('2d'); ['#ef8a35', '#f1f0ea', '#1c7a3c'].forEach((f, i) => { x.fillStyle = f; x.fillRect(0, i * 171, 768, 171); });
  x.translate(384, 256); x.strokeStyle = x.fillStyle = '#1a2f7c'; x.lineWidth = 7; x.beginPath(); x.arc(0, 0, 68, 0, 7); x.stroke(); x.beginPath(); x.arc(0, 0, 13, 0, 7); x.fill(); for (let i = 0; i < 24; i++) { x.save(); x.rotate(i * Math.PI / 12); x.beginPath(); x.moveTo(-1, 10); x.lineTo(-2.6, 34); x.lineTo(0, 66); x.lineTo(2.6, 34); x.lineTo(1, 10); x.fill(); x.rotate(Math.PI / 24); x.beginPath(); x.arc(0, 62, 3, 0, 7); x.fill(); x.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function flagpole() {
  const root = new THREE.Group(), U = { value: new THREE.Vector2(0.6, 0) }, map = cloth(), m = new THREE.MeshStandardMaterial({ map, side: THREE.DoubleSide, roughness: 0.82, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0 }), g = new THREE.PlaneGeometry(FLAG.w, FLAG.h, 56, 22); g.translate(FLAG.w / 2, -FLAG.h / 2, 0);
  // x = gust 0..1, y = how far the waves have run: the wind may change without a jump
  m.userData = { key: 'kadriflag', patch(sh) {
    sh.uniforms.uWind = U; sh.vertexShader = `uniform vec2 uWind;\nvec3 fly(vec3 p){ float s=p.x/${FLAG.w.toFixed(1)}, a=pow(max(s,0.),.75)*(.55+.55*uWind.x), h=p.y*.16, w=uWind.y;
      float z=a*(.92*sin(p.x*.78-w+h)+.36*sin(p.x*1.62-w*1.7+h*2.3+1.3)+.13*sin(p.x*3.1-w*2.9-p.y*.5)); float sag=s*s*(1.9-1.2*uWind.x)+.16*s*sin(w*.6+p.y*.3);
      return vec3(p.x*(1.-.045*a)-s*.2*sin(w*.8+p.y*.45), p.y-sag+.1*a*sin(p.x*1.1-w*1.2), z); }\n` + sh.vertexShader
      .replace('#include <beginnormal_vertex>', 'vec3 fp=fly(position), objectNormal=normalize(cross(fly(position+vec3(.12,0.,0.))-fp,fly(position+vec3(0.,.12,0.))-fp));').replace('#include <begin_vertex>', 'vec3 transformed=fly(position);'); } };
  const flag = place(new THREE.Mesh(g, m), 'always', { cast: false, receive: false }); flag.frustumCulled = false; const [e, n] = at(POLE.u, POLE.v), H = POLE.top - POLE.foot, p = new THREE.CylinderGeometry(POLE.r2 - 0.015, POLE.r - 0.015, H, 12); p.translate(0, H / 2, 0); const pm = new THREE.MeshStandardMaterial({ color: '#cfcfcc', roughness: 0.6 }); pm.userData = {}; const pole = place(new THREE.Mesh(p, pm), 'always', { cast: false, receive: false }); pole.frustumCulled = false;
  const turn = new THREE.Group(); turn.position.y = H - 0.7; flag.position.x = POLE.r2 + 0.06; turn.add(flag); root.add(turn, pole); const foot = new THREE.Vector3(e, POLE.foot, -n), to = new THREE.Vector3(); let t = 40;
  return { root, flag, update(dt, camera) {
    t += dt; const gust = 0.5 + 0.28 * Math.sin(t * 0.23) + 0.16 * Math.sin(t * 0.61 + 1) + 0.1 * Math.sin(t * 1.37 + 2) + 0.2 * AIR.rain.value; U.value.x = Math.max(0.12, Math.min(1.15, gust)); U.value.y = (U.value.y + dt * (2.1 + 1.9 * U.value.x)) % (Math.PI * 200); turn.rotation.y = 0.16 + 0.22 * Math.sin(t * 0.071) + 0.09 * Math.sin(t * 0.19 + 2); // from the sea: the wind comes from the west
    m.emissiveIntensity = 0.5 * AIR.night.value; const d = Math.hypot(camera.position.x - foot.x, camera.position.z - foot.z), k = d > 780 ? 780 / d : 1; root.scale.setScalar(k); root.position.copy(k < 1 ? to.copy(foot).sub(camera.position).multiplyScalar(k).add(camera.position) : foot);
  } };
}

/** The water that lies in the basins: still, or choppy while the jets run; lit from below at night, foam where the columns fall. */
function pools(on) {
  const pos = []; for (const b of BASINS) { const y = b.top - WATER + 0.012, c = [0, 1].map((k) => b.p.reduce((s, p) => s + p[k], 0) / 4), q = b.p.map(([u, v], i) => { const inU = u - Math.sign(u - c[0]) * (LEDGE - 0.12), shut = b.shut.length && i < 2; return at(inU, v - Math.sign(v - c[1]) * (shut ? 0.1 : LEDGE - 0.12)); }); for (const i of [0, 1, 2, 0, 2, 3]) pos.push(q[i][0], y, -q[i][1]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); if (g.attributes.normal.getY(0) < 0) { for (let i = 0; i < g.attributes.normal.count; i++) g.attributes.normal.setXYZ(i, 0, 1, 0); }
  const m = new THREE.MeshStandardMaterial({ color: '#2b3739', roughness: 0.1, side: THREE.DoubleSide }), V = (l) => l.map(([u, v]) => { const [e, n] = at(u, v); return `vec2(${e.toFixed(2)},${(-n).toFixed(2)})`; }).join(','), C = JETS.filter((j) => j.k === 'column' || j.k === 'ball').map((j) => [j.u, j.v]);
  m.userData = { key: 'kadripool', patch(sh) { sh.uniforms.uOn = on; sh.uniforms.uNightK = AIR.night; sh.uniforms.uLamp = { value: LIGHT }; const L = GLOWS.length, f = `uniform float uOn,uNightK; uniform vec3 uLamp[${L}];\nfloat pw(vec2 p){ float t=uTime; return sin(p.x*2.3+t*2.1+sin(p.y*1.7+t))*.5+sin(p.y*3.1-t*2.6+p.x*.8)*.4+rvN(vec3(p*4.2,t*1.9))*1.1+rvN(vec3(p*9.+3.,t*3.1))*.55; }\n`;
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', f + 'void main() {').replace('#include <normal_fragment_maps>', `vec2 wp=vRW.xz; float wa=mix(.004,.05,uOn), w0=pw(wp); vec3 wn=normalize(vec3((w0-pw(wp+vec2(.06,0.)))*wa/.06,1.,(w0-pw(wp+vec2(0.,.06)))*wa/.06)); normal=normalize((viewMatrix*vec4(wn,0.)).xyz);`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n { vec2 cp[${C.length}]=vec2[${C.length}](${V(C)}); float fo=0.; for(int i=0;i<${C.length};i++){ float d=distance(vRW.xz,cp[i]); fo+=exp(-d*d*.9); } diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.67,.68),uOn*clamp(fo*1.3*rvN(vec3(vRW.xz*5.,uTime*3.)),0.,.85)); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n if(uNightK*uOn>.01){ vec2 lp[${L}]=vec2[${L}](${V(GLOWS.map((q) => q.slice(1)))}); for(int i=0;i<${L};i++){ float d=distance(vRW.xz,lp[i]); totalEmissiveRadiance+=uLamp[i]*uNightK*uOn*(.85*exp(-d*d*3.)+.1*exp(-d*.75))*(.7+.6*rvN(vec3(vRW.xz*4.,uTime*2.))); } }`); } };
  return place(new THREE.Mesh(g, m), 'always', { cast: false });
}

/** Every drop knows where it starts, how fast and when: the card works out the rest, so there is one thing to draw and nothing to count. */
function jets(on) {
  const r = dice(4711), P = [], S = [], A = [], C = [], [ce, cn] = at(-2, 84), top = Object.fromEntries(BASINS.map((b) => [b.id, b.top - WATER])), lamp = (j) => { let k = 0, d = 1e9; GLOWS.forEach(([, u, v], i) => { const q = Math.hypot(u - j.u, v - j.v); if (q < d) { d = q; k = i; } }); return LIGHT[k]; };
  const drop = (j, x, y, z, vx, vy, vz, size, soft) => { const [e, n] = at(j.u, j.v), l = lamp(j), T = Math.max(0.12, (vy + Math.sqrt(vy * vy + 2 * G * y)) / G); P.push(e + x - ce, top[j.b] + y, -(n + z) + cn); S.push(vx, vy, -vz); A.push(r(), T, size, soft); C.push(l.r, l.g, l.b); };
  for (const j of JETS) { const up = Math.sqrt(2 * G * j.H);
    if (j.k === 'column') for (let i = 0; i < 760; i++) { const a = r() * 6.283, s = 0.05 + 0.42 * r() ** 2, q = Math.sqrt(0.35 + 0.65 * r()); drop(j, Math.cos(a) * 0.16, 0.05, Math.sin(a) * 0.16, Math.cos(a) * s, up * q, Math.sin(a) * s, 0.08 + 0.12 * r(), 1); }
    else if (j.k === 'thin') for (let i = 0; i < 54; i++) { const q = 0.965 + 0.035 * r(), [lu, lv] = j.lean || [0, 0], [e, n] = at(j.u + lu, j.v + lv), [e0, n0] = at(j.u, j.v); drop(j, 0, 0.05, 0, (e - e0) * 1.4 + (r() - 0.5) * 0.05, up * q, (n - n0) * 1.4 + (r() - 0.5) * 0.05, 0.035 + 0.03 * r(), 0); }
    else if (j.k === 'bell') for (let i = 0; i < 130; i++) { const a = r() * 6.283; drop(j, Math.cos(a) * 0.03, 0.42, Math.sin(a) * 0.03, Math.cos(a) * 1.15, 1.5 + 0.1 * r(), Math.sin(a) * 1.15, 0.04 + 0.03 * r(), 0); }
    else for (let i = 0; i < 620; i++) { const y = 2 * r() - 1, a = r() * 6.283, q = Math.sqrt(1 - y * y), s = 1.5 + 0.5 * r(); drop(j, Math.cos(a) * q * j.r, j.H + y * j.r, Math.sin(a) * q * j.r, Math.cos(a) * q * s, y * s, Math.sin(a) * q * s, 0.03 + 0.035 * r(), 0); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('speed', new THREE.Float32BufferAttribute(S, 3)); g.setAttribute('how', new THREE.Float32BufferAttribute(A, 4)); g.setAttribute('lamp', new THREE.Float32BufferAttribute(C, 3)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 45, 0), 26);
  const U = { uTime: clock.uTime, uOn: on, uDay: AIR.day, uNight: AIR.night, uPx: { value: 800 }, uWind: { value: 0.2 } }, m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: `
    attribute vec3 speed,lamp; attribute vec4 how; uniform float uTime,uOn,uPx,uWind; varying vec4 vC; varying float vSoft;
    void main(){ float k=fract(uTime/how.y+how.x), t=k*how.y; vec3 v=speed*vec3(1.,sqrt(uOn),1.); vec3 p=position+v*t+vec3(uWind*t*t*.5,-4.905*t*t*mix(1.,uOn,step(.01,uOn)),0.);
      vec4 q=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*q; float far=smoothstep(170.,110.,-q.z); vSoft=how.w; float s=how.z*(1.+how.w*k*1.6); float px=s*uPx/max(.3,-q.z);
      gl_PointSize=clamp(max(px,1.4)*(1.+(1.-how.w)*1.2),1.,220.); float dim=how.w>.5?.42*(1.-.65*clamp(speed.y*t*.12,0.,1.)):.8; vC=vec4(lamp*dim,min(1.,px/1.4)*far*smoothstep(0.,.12,uOn)*(how.w>.5?.3*(1.-k*.5):.62)*smoothstep(1.,.9,k)); if(uOn<.02) gl_Position=vec4(0.,0.,2.,1.); }`,
  fragmentShader: `uniform float uDay,uNight; varying vec4 vC; varying float vSoft; void main(){ vec2 p=gl_PointCoord*2.-1.; if(vSoft<.5) p.x*=2.2; float d2=dot(p,p), a=vSoft>.5?exp(-3.2*d2)*(1.-d2):1.-smoothstep(.25,1.,d2); if(a<.01) discard; vec3 c=vec3(.74,.8,.84)*(.05+1.05*uDay)+vC.rgb*uNight*.95; gl_FragColor=vec4(c,a*vC.a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }` }), size = new THREE.Vector2(), pts = new THREE.Points(g, m); pts.position.set(ce, 0, -cn); pts.renderOrder = 6; pts.onBeforeRender = (R, sc, cam) => { const T = R.getRenderTarget(); U.uPx.value = (T ? T.height : R.getDrawingBufferSize(size).y) * 0.5 * cam.projectionMatrix.elements[5]; }; return pts;
}

export function alive({ scene, sound, camera, hour, setHour, play }) {
  const root = new THREE.Group(), on = { value: 0 }, F = flagpole(), pool = pools(on), J = jets(on); root.name = 'kadripark-alive'; root.add(F.root, pool, J); scene.add(root); const toy = train({ root, sound, camera, hour, setHour, play }), [e, n] = at(-2, 84), y = groundHeight(e, n) + 1; let hum = null, full = 0;
  const ears = (x, h, z, size) => { const c = camera.position, m = camera.matrixWorld.elements, dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz, h - c.y); return [size / (size + d), d > 0.5 ? 0.8 * (dx * m[0] + dz * m[2]) / d : 0, d]; };
  root.userData.toy = toy; return { root, on, toy, get hum() { return hum; }, update(dt) {
    toy.update(dt); F.update(dt, camera); const h = hour(), want = h >= RUNS[0] && h < RUNS[1] ? 1 : 0; full += Math.max(-dt / 3, Math.min(dt / 3, want - full)); on.value = full; const [v, pan, d] = ears(e, y, -n, 11); pool.visible = d < 260; J.visible = d < 190 && full > 0.02;
    if (heard(sound)) { if (!hum && d < 130) hum = voice(sound, splash()); hum?.set(d < 120 ? v * 0.62 * full * Math.min(1, (120 - d) / 40) : 0, pan, 12000 / (1 + d / 28)); }
  } };
}
