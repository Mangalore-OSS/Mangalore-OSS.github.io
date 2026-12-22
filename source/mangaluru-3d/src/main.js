import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { CopyShader } from 'three/addons/shaders/CopyShader.js';
import { clock, AIR, REVEAL_END } from './reveal.js';
import { setAniso } from './textures.js';
import { mixAll } from './mixer.js';
import { VIEWS, CAMERA_HEIGHT, ORIGIN, EDGE, courtPoint, litterEdges, SHADE_TREES } from './site.js';
import { groundHeight } from './terrain.js';
/** Ground under wheels and feet: the street as it is, or the new one laid over it (src/improve). */
let improved = null; const height = (e, n) => groundHeight(e, n) + (improved ? improved.lift(e, n) : 0), soft = easy(height);
import { PLACES, LAMPS_ALL, BUILDINGS } from './places/index.js';
import { TILES, TILE, groundTile, tileSteps } from './route/ground.js';
import { squares, buildRoute } from './route/build.js';
import { groundSteps } from './ground.js';
import { wallSteps } from './walls.js';
import { buildingSteps, BOARDS } from './buildings.js';
import { plantSteps } from './plants.js';
import { streetSteps } from './street.js';
import { buildFar } from './far.js';
import { buildLitter } from './litter.js';
import { makeSky, buildEnv, skyOf } from './env.js';
import { buildRain } from './rain.js';
import { PRESETS, KNOBS, load, save, apply, pace } from './quality.js';
import { buildFleet } from './fleet.js';
import { coplanar, coplanarSteps, solids } from './zfix.js';
import { buildPlay } from './play.js';
import { joinSteps } from './people/join.js';
import { Watch } from './watch.js';
import { Background } from './background.js';
import { LEAN, settleAll, trim, release, easy } from './lean.js';
import { Fine } from './fine.js';
import { LampMap } from './lampmap.js';
import { createSound } from './sound/index.js';
import { gatherLeaves } from './plantkit.js';
import { createUI, mapData, loader } from './ui/index.js';
import { buildRace } from './race/index.js';
import { buildCrash } from './crash/index.js';
import { icon } from './ui/icons.js';
import { room, OPEN } from './route/fence.js';
import { roads, road } from './route/roads.js';
import AROUND from './data/around.json' with { type: 'json' };
import { heroAuto, heroCar, heroBus } from './vehicle/cabin.js';

// ---- How it is drawn. Nothing here changes a dimension of the place. -------------
const $ = (s) => document.querySelector(s), params = new URLSearchParams(location.search);
const renderer = new THREE.WebGLRenderer({ canvas: $('#view'), powerPreference: 'high-performance' });
const Q = load(renderer, params.get('detail')); renderer.setPixelRatio(Math.min(devicePixelRatio, Q.sharp)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.92;
setAniso(LEAN.on ? 2 : renderer.capabilities.getMaxAnisotropy()); LEAN.still = LEAN.on && (params.has('race') || matchMedia('(pointer: coarse)').matches); LEAN.gl = renderer;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(60, 1, 0.1, 1000);

// Default clock time matches Street View, where lamp shadows on the slope point east in late May.
const sun = new THREE.DirectionalLight('#ffeccb', 5.2); sun.castShadow = Q.shadow > 0; sun.shadow.mapSize.set(Q.shadow || 1024, Q.shadow || 1024); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.05; sun.shadow.radius = 2.2;
Object.assign(sun.shadow.camera, { left: -72, right: 72, top: 60, bottom: -60, near: 10, far: 320 }); if (LEAN.on) { Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 40, bottom: -40 }); renderer.shadowMap.autoUpdate = false; } // phones: shadows close by, drawn again every third picture
scene.add(sun, sun.target);
const sky = makeSky(); scene.add(sky); scene.fog = new THREE.FogExp2('#cfd3cf', 0.0013);

// ---- Post: one multisampled scene pass that also feeds its depth to ambient occlusion ----
class ScenePass extends Pass {
  constructor() { super(); this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: Q.samples, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) }); this.q = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: THREE.UniformsUtils.clone(CopyShader.uniforms), vertexShader: CopyShader.vertexShader, fragmentShader: 'uniform sampler2D tDiffuse; uniform float opacity; varying vec2 vUv; void main(){ vec4 c=texture2D(tDiffuse,vUv); if(any(isnan(c))||any(isinf(c))) c=vec4(0.,0.,0.,1.); gl_FragColor=vec4(clamp(c.rgb,0.,200.),1.)*opacity; }', depthTest: false, depthWrite: false })); this.needsSwap = true;
    this.back = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, depthBuffer: false }); this.mirror = true;
    this.keep = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: { c: { value: null }, z: { value: null }, nf: { value: new THREE.Vector2() } }, vertexShader: CopyShader.vertexShader, fragmentShader: 'uniform sampler2D c,z; uniform vec2 nf; varying vec2 vUv; void main(){ vec4 a=texture2D(c,vUv); float d=texture2D(z,vUv).x; float v=nf.x*nf.y/(nf.y-d*(nf.y-nf.x)); if(any(isnan(a))||any(isinf(a))) a=vec4(0.); gl_FragColor=vec4(clamp(a.rgb,0.,24.),min(v,6000.)); }', depthTest: false, depthWrite: false })); }
  setSize(w, h) { this.rt.setSize(w, h); this.back.setSize(Math.max(2, w >> 1), Math.max(2, h >> 1)); AIR.scrOn.value = 0; }
  setSamples(n) { if (this.rt.samples !== n) { this.rt.samples = n; this.rt.dispose(); } }
  render(r, write) { const on = this.mirror && AIR.wet.value > 0.03; if (!on) AIR.scrOn.value = 0; AIR.proj.value.copy(camera.projectionMatrix); r.setRenderTarget(this.rt); r.clear(); r.render(scene, camera); if (on) { const u = this.keep.material.uniforms; u.c.value = this.rt.texture; u.z.value = this.rt.depthTexture; u.nf.value.set(camera.near, camera.far); r.setRenderTarget(this.back); this.keep.render(r); AIR.scr.value = this.back.texture; AIR.scrOn.value = 1; } this.q.material.uniforms.tDiffuse.value = this.rt.texture; r.setRenderTarget(this.renderToScreen ? null : write); this.q.render(r); }
}
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType })), first = new ScenePass(); composer.addPass(first);
const ao = new GTAOPass(scene, camera, 4, 4); ao.setGBuffer(first.rt.depthTexture, undefined); ao.updateGtaoMaterial({ radius: 0.9, distanceExponent: 1.4, thickness: 1.2, scale: 1.15, samples: 12 }); ao.blendIntensity = 0.9; ao.enabled = Q.ao; composer.addPass(ao);
const bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.14, 0.55, 1); composer.addPass(bloom); composer.addPass(new OutputPass());
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); } addEventListener('resize', resize);

// ---- Camera ----------------------------------------------------------------------
const controls = new OrbitControls(camera, renderer.domElement); controls.enableDamping = true; controls.maxDistance = 110; controls.minDistance = 0.5; controls.maxPolarAngle = Math.PI * 0.52; controls.enabled = false;
const eye = (e, n, h = CAMERA_HEIGHT) => new THREE.Vector3(e, height(e, n) + h, -n), look = (s, r = 0, h = 2.6) => { const [e, n] = courtPoint(s, r); return eye(e, n, h); };
// The film: high over the bare ground, down to the street, then up Court Road.
const SHOT = [
  [0, [34, 27, 46], [-10, 0, 14]], [9, [22, 19, 39], [-11, 0.5, 16]], [17, [16, 11, 25], [-11, 2, 17]], [25, [15, 5.6, 8.5], [-9, 3.6, 17]], [33, [9.5, 2.9, 1.5], [-13, 3.8, 21]], [39, [3, 2.45, 2.6], [-15, 3.6, 24]], [44, [-2.6, 2.35, 8.6], [-19, 3.2, 26]],
  ...[[49, 13], [54, 26], [60, 42], [67, 62], [74, 84], [80, 102]].map(([t, s]) => { const p = look(s, -0.8, 2.3), q = look(s + 17, -0.4, 2.2); return [t, p.toArray(), q.toArray()]; }),
];
const END = 80, cp = SHOT.map((s) => new THREE.Vector3(...s[1])), ct = SHOT.map((s) => new THREE.Vector3(...s[2]));
function hermite(P, t, out) { let i = 0; while (i < SHOT.length - 2 && SHOT[i + 1][0] <= t) i++; const a = SHOT[i][0], b = SHOT[i + 1][0], u = THREE.MathUtils.clamp((t - a) / (b - a), 0, 1), T = (j) => { const p = Math.max(0, j - 1), n = Math.min(P.length - 1, j + 1); return new THREE.Vector3().subVectors(P[n], P[p]).divideScalar(SHOT[n][0] - SHOT[p][0]); }, m0 = T(i).multiplyScalar(b - a), m1 = T(i + 1).multiplyScalar(b - a), u2 = u * u, u3 = u2 * u; return out.copy(P[i]).multiplyScalar(2 * u3 - 3 * u2 + 1).addScaledVector(m0, u3 - 2 * u2 + u).addScaledVector(P[i + 1], -2 * u3 + 3 * u2).addScaledVector(m1, u3 - u2); }
let mode = 'film', T = 0, playing = true; const tmp = new THREE.Vector3();
const SPOTS = [...Object.entries(VIEWS).map(([id, v]) => ({ id, group: 'Court Road entrance', ...v })), ...PLACES.flatMap((p) => Object.entries(p.views || {}).map(([id, v]) => ({ id, group: p.label, ...v })))];
for (const p of PLACES) Object.assign(VIEWS, p.views || {});
function setView(id) { const v = VIEWS[id]; if (!v) return; $('#fade').style.opacity = 0; enter('look'); if (T < REVEAL_END + 21) T = REVEAL_END + 21; const a = v.heading * Math.PI / 180, p = 5 * Math.PI / 180; camera.fov = 80; camera.updateProjectionMatrix(); camera.position.copy(eye(v.e, v.n)); controls.target.copy(camera.position).add(new THREE.Vector3(Math.sin(a) * Math.cos(p), Math.sin(p), -Math.cos(a) * Math.cos(p)).multiplyScalar(2)); controls.maxPolarAngle = Math.PI; controls.enabled = true; controls.update(); }

// ---- Page: src/ui draws the icons, this part says what they do ---------------------
const SOUND = 'm3d-sound', sound = createSound({ few: Q.base === 'phone', prefs: (() => { try { return { on: true, music: true, ...JSON.parse(localStorage.getItem(SOUND) || '{}') }; } catch { return { on: true, music: true }; } })() }), setSound = (p) => { sound.set(p); try { localStorage.setItem(SOUND, JSON.stringify(sound.prefs)); } catch { /* private window */ } };
let wantsRace = false; // the race button was pressed while the street was still loading
let crash = null, warmed = false; // crash: knocks and dents, only for the game (src/crash)
/** Back on the road, in a race or not. */ const backToRoad = () => { if (race?.on) { race.back(); return; } if (mode === 'play' && play3.respawn()) { ui.controls.cancel(); hint('Back on the road'); } };
let race = null, env = null, rain = null, litter = null, people = null; // people: the crowd of src/people, set where it is built; it needs setAmount(0..1)
const enter = (m) => { mode = m; race?.stop(); ui.hint(''); ui.controls.cancel(); if (m !== 'play') { play3?.leave(); crash?.clean(); } else if (crash && !warmed) { warmed = true; const g = crash.warm(), off = () => { scene.remove(g); }; renderer.compileAsync(g, camera, scene).then(off, off); } }, hint = (t) => race?.on || ui.hint(t);
function go(k) { enter('play'); T = Math.max(T, REVEAL_END + 21); controls.enabled = false; play3.go(k); }
function free() { enter('look'); T = Math.max(T, REVEAL_END + 21); camera.fov = 60; camera.updateProjectionMatrix(); controls.target.copy(camera.position).addScaledVector(camera.getWorldDirection(tmp), 9); controls.maxPolarAngle = Math.PI * 0.52; controls.enabled = true; }
function film(t) { enter('film'); T = t; playing = true; controls.enabled = false; camera.fov = 56; camera.updateProjectionMatrix(); }
function shots(t = 0) { enter('shots'); shotAt = t; T = Math.max(T, REVEAL_END + 21); controls.enabled = false; }
addEventListener('keydown', (e) => { if (e.code === 'Space' && mode === 'film' && !/BUTTON|INPUT/.test(e.target.tagName)) { e.preventDefault(); playing = !playing; } if (e.code === 'Escape' && (mode === 'film' || mode === 'shots') && env) free(); });
function air(v, instant) { if (v.hour !== undefined) v.hour = ((v.hour % 24) + 24) % 24; env.set(v, instant); }
// Detail. Q.flow is the traffic the person chose; "auto" follows the time of day. Q.base is the last detail level picked.
// The fleet turns it into vehicles and queues; the detail level only limits how many of them are drawn.
Q.flow ||= 'auto'; Q.base = PRESETS[Q.preset] ? Q.preset : Q.base || 'balanced'; if (Q.people === undefined) Q.people = true;
const setDetail = (v) => { Object.assign(Q, v); if (PRESETS[Q.preset]) Q.base = Q.preset; Q.traffic = PRESETS[Q.base].traffic; save(Q); apply(Q, { scene, renderer, sun, passes: { first, ao }, fleet, litter, rain, env, fine, resize }); if (!race?.on || v.flow) fleet?.setTraffic(Q.flow); people?.setAmount(Q.people ? 1 : 0); ui.level(); };
const FINISH = road('ksr-2').at(road('ksr-2').near(VIEWS.citycentre.e, VIEWS.citycentre.n).s), START = road('krr-3').at(road('krr-3').length);
/** Trams, cycle lanes, wider footpaths. The code for them is fetched the first time somebody asks. */
async function improve(v) { improving = { ...improving, ...v }; if (!improved) { const { joinImprove } = await import('./improve/join.js'); improved ||= joinImprove({ scene, M: mats, fleet, fine, env }); } improved.set(improving); soft.forget(); }
let improving = { tram: 'none', cycle: false, foot: false }, mats = null;
/** Maps over the street: 'flow' (where traffic slows), 'light' (how far the street lights reach), 'city' (how much of Mangaluru is done), null. Fetched the first time. */
let heat = null, cityView = null; async function data(k) { if (k === 'flow' || k === 'light' || heat) { if (!heat) { const { buildHeat } = await import('./data/heat.js'); heat ||= buildHeat({ scene, height, fleet }); } heat.set(k === 'city' ? null : k); } if (k === 'city' || cityView) { if (!cityView) { const { buildCityView } = await import('./data/cityview.js'); cityView ||= buildCityView({ onClose: () => ui.data(null) }); } cityView.show(k === 'city'); } }
const ui = createUI({ surface: renderer.domElement,
  state: { places: SPOTS, presets: Object.keys(PRESETS), knobs: KNOBS.filter(([k]) => k !== 'traffic'), quality: Q, map: mapData({ places: PLACES, roads, around: AROUND, trees: SHADE_TREES, open: OPEN, start: START.slice(0, 2), finish: FINISH.slice(0, 2) }), 
    streetView: (p) => `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${(ORIGIN.lat + p.n / 110620).toFixed(6)},${(ORIGIN.lon + p.e / 108530).toFixed(6)}&heading=${p.heading.toFixed(0)}&pitch=5&fov=80` },
  actions: { setWeather: (sky) => air({ sky }), setDrift: (drift) => air({ drift }), setHour: (hour) => air({ hour }), setMode: (k) => (k === 'look' ? free() : go(k)), nextView: () => play3.nextView(), respawn: () => backToRoad(), race: () => { ui.controls.cancel(); if (!race) { wantsRace = true; return; } if (race.on || race.asking) race.stop(); else race.ask(); }, bestTime: (k) => race?.best(k) || '', goPlace: setView, setAuto: (on) => play3.auto(on), replay: () => film(0), cinematic: () => shots(), stop: free,
    setImprove: (v) => improve(v), setData: (k) => data(k), setPreset: (k) => setDetail({ preset: k, ...PRESETS[k], own: true }), setKnob: (k, v) => setDetail({ preset: 'custom', [k]: v, own: true }), setTraffic: (flow) => setDetail({ flow }), setPeople: (on) => setDetail({ people: on }), setSound: (p) => setSound(p), sound: () => sound.prefs } });
ui.loading(true); const screen1 = loader();
/** What the icons and the map need to know, once a frame. */
function tell(dt) { const h = mode === 'play' ? play3.me : null; camera.getWorldDirection(tmp); ui.update({ mode: mode === 'play' ? play3.kind : mode, view: mode === 'play' ? play3.look : 'in', hour: env.st.hour, sky: env.st.sky, drift: env.st.drift, e: h ? h.e : camera.position.x, n: h ? h.n : -camera.position.z, heading: Math.atan2(tmp.x, -tmp.z), speed: h?.v || 0, fps: stats.fps, driving: !!play3?.driving, racing: !!race?.on, fov: camera.fov }, dt); }
// Cinematic: slow single moves in the light and weather that are set now. [seconds, from, to, look from, look to, lens]; heights are above the ground.
/** Where every journey begins: on the footpath beside the Bunts Hostel circle, or on KRR Road there. */
const STAND = [297, 89], DRIVE_OFF = [300, 73];
const REEL = [
  [9, [14, -7.4, 0.5], [6, -6.6, 0.65], [-14, -9, 1.6], [-16, -12, 2.4], 32], [10, [-26, 6, 9], [-16, 3, 6.5], [-14, -14, 4], [-10, -12, 2], 44], [9, [-9, -13.4, 0.35], [-10.5, -14.6, 0.45], [-32, -27, 2], [-34, -30, 2.4], 36], [10, [27, 2.5, 1.5], [15, 2.2, 1.5], [-20, -6, 4.4], [-20, -8, 5], 40], [9, [-41, -33.8, 1.3], [-30, -28.6, 1.7], [-6, -13, 1], [8, -4, 0.8], 38], [9, [2, 8.4, 1.4], [-6, 8.2, 1.8], [-6, -10, 1.2], [-19, -13, 6], 42],
]; let shotAt = 0;
function reel() { let t = shotAt % REEL.reduce((s, r) => s + r[0], 0), i = 0; while (t > REEL[i][0]) t -= REEL[i++][0]; const [L, a, b, c, d, fov] = REEL[i], u = t / L, k = u * u * (3 - 2 * u), mix = (p, q) => p.map((v, j) => v + (q[j] - v) * k), P = mix(a, b), W = mix(c, d); camera.position.set(P[0], height(P[0], P[1]) + P[2], -P[1]); camera.lookAt(tmp.set(W[0], height(W[0], W[1]) + W[2], -W[1])); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } $('#fade').style.opacity = Math.max(0, 1 - Math.min(t, L - t) / 0.5); }

const bg = new Background(); let play3 = null, fleet = null, fine = null, last = 0, frames = 0, acc = 0; const stats = { fps: 0, tris: 0, calls: 0 };
let camHook = null; // the film may place the camera itself while somebody drives
let held = false, draw = true; // held: the showcase film (src/film) decides when the next picture comes
let pictures = 0;
function step(dt, now) {
  if (mode === 'film') { if (playing && !held) T = Math.min(END, T + dt); hermite(cp, T, camera.position); hermite(ct, T, tmp); camera.lookAt(tmp); if (T >= END && playing && !held) free(); } else { T += dt; if (mode === 'look') controls.update(); }
  clock.uT.value = mode === 'film' ? (T >= REVEAL_END + 12 ? 1e3 : T) : 1e3; clock.uTime.value = now; if (fleet) fleet.update(dt, camera); if (people) people.update(dt, camera); improved?.update(dt, camera); if (heat) { heat.u.gain.value = heat.show === 'light' ? 1.1 - 0.88 * AIR.night.value : 1.15 - 0.6 * AIR.night.value; heat.update(dt); }
  if (mode === 'play') { play3.update(dt); const was = race.state; race.update(dt, now); if (race.state === 'done' && was !== 'done') ui.controls.cancel(); $('#fade').style.opacity = play3.fade; } else if (mode === 'shots') { if (!held) { shotAt += dt; reel(); } } else $('#fade').style.opacity = 0;
  crash?.update(dt, camera, mode === 'play' ? play3.me : null, mode === 'play' ? play3.mover : null);
  if (camHook) camHook();
  if (env) { const h = mode === 'play' ? play3.me : null, inside = !!h && play3.kind !== 'walk' && play3.view === 'in'; focus.set(h ? h.e : camera.position.x, 0, h ? -h.n : camera.position.z); if ((mode === 'film' || mode === 'look') && Math.hypot(focus.x + 14, focus.z - 12) < 90) focus.lerp(tmp.set(-14, 0, 12), 0.7 * (1 - Math.hypot(focus.x + 14, focus.z - 12) / 90)); else if (mode === 'look') focus.addScaledVector(camera.getWorldDirection(tmp).setY(0).normalize(), 34); env.boost(inside ? 1.22 : 1); env.update(dt, focus); camera.updateMatrixWorld(); rain.update(dt, env); litter.update(dt, camera.position); tell(dt); hear(dt); if (taking) { if (taking.next().done) taking = null; } else if (Q.base !== 'phone' && Math.hypot(camera.position.x - seenAt[0], camera.position.z + seenAt[1]) > 70) taking = newReflections(camera.position.x, -camera.position.z); } fine?.update(); if (LEAN.on) { if (++pictures % 3 === 0) renderer.shadowMap.needsUpdate = true; bloom.enabled = AIR.dim.value > 0.2; } /* the glow round lamps takes twelve extra passes: phones have it only when lamps are lit */ if (draw) composer.render(dt);
}
const focus = new THREE.Vector3();
// ---- sound: the first touch, click or key starts it. H is the horn, M silence.
const heard = { mode: '', kind: '', inside: false, v: 0, a: 0, gait: 0, x: 0, y: 0, z: 0, right: [1, 0], movers: [], rain: 0, wet: 0, night: 0, day: 1, flash: 0, jam: 0, soil: false, racing: false, film: false }, FLOW = { light: 0, normal: 0.35, heavy: 0.7, jam: 1 };
function hear(dt) { const me = mode === 'play' ? play3.me : null, m = camera.matrixWorld.elements; Object.assign(heard, { mode, kind: me ? play3.kind : mode, inside: !!me && play3.kind !== 'walk' && play3.view === 'in', v: me?.v || 0, a: me?.a || 0, revs: me && !me.auto ? me.revs : undefined, gas: me && !me.auto ? me.gas : undefined, gait: me?.t || 0, x: camera.position.x, y: camera.position.y, z: camera.position.z, movers: fleet.movers, rain: AIR.rain.value, wet: AIR.wet.value, night: AIR.night.value, day: AIR.day.value, flash: AIR.flash.value, jam: Math.min(1, fleet.want.n / 300) || FLOW[Q.flow] || 0.3, racing: !!race?.on && race.state !== 'done', film: mode === 'film' || mode === 'shots' }); const l = Math.hypot(m[0], m[2]) || 1; heard.right[0] = m[0] / l; heard.right[1] = m[2] / l; sound.update(heard, dt); }
addEventListener('keydown', (ev) => { if (ev.repeat || ev.metaKey || ev.ctrlKey || /INPUT|SELECT|TEXTAREA/.test(ev.target.tagName)) return; if (ev.code === 'KeyH' && mode === 'play' && play3.kind !== 'walk') sound.horn(play3.kind); if (ev.code === 'KeyM') { setSound({ on: !sound.prefs.on }); hint(sound.prefs.on ? 'Sound on' : 'Sound off'); } });
// A phone short of memory may take the drawing surface away. Sign pictures and reflections lived only there, so start again at the same place and hour; the second time with the phone's detail.
/** The phone can take the graphics card away when it needs the room. Then the page lets go of everything it had there, waits a moment and opens again at the same spot; if that does not help, a tap does it. */
let lost = false; setTimeout(() => sessionStorage.removeItem('m3d-lost'), 18e4); const gone = (e) => {
  e?.preventDefault(); if (lost) return; lost = true; hint('The picture is being restored'); const again = +sessionStorage.getItem('m3d-lost') || 0, u = new URL(location), h = play3?.me; sessionStorage.setItem('m3d-lost', again + 1); if (again) save({ ...Q, preset: 'phone', ...PRESETS.phone });
  if (env) { u.searchParams.set('hour', env.st.hour.toFixed(2)); u.searchParams.set('sky', env.st.sky); } u.searchParams.set('at', (h ? [h.e, h.n, h.h, play3.kind] : [camera.position.x, -camera.position.z, Math.atan2(camera.getWorldDirection(tmp).x, -tmp.z), 'look']).map((v) => (v.toFixed ? v.toFixed(2) : v)).join('_')); u.searchParams.set('back', again + 1);
  const open = () => location.replace(u), ask = () => { hint('Tap to carry on'); addEventListener('pointerup', open, { once: true, capture: true }); setInterval(() => hint('Tap to carry on'), 4000); };
  setTimeout(() => { scene.clear(); renderer.domElement.width = renderer.domElement.height = 1; }, 300); if (again < 3) setTimeout(open, 2200); setTimeout(ask, again < 3 ? 9000 : 1500);
}; renderer.domElement.addEventListener('webglcontextlost', gone); setInterval(() => { if (!lost && renderer.getContext().isContextLost()) gone(); }, 3000);
const steady = pace(Q); let keepNear = null, tidy = 0;
function loop(ms) { if (LEAN.on && ms / 1000 - last < 0.026) { requestAnimationFrame(loop); return; } /* phones: 30 pictures a second are enough, and it stays cool */ const now = ms / 1000, dt = Math.min(0.05, now - last); if (bg.busy) bg.tick(now - last, race?.asking ? 45 : race?.state === 'ready' ? 26 : 0); const lower = steady(now - last, held || lost || bg.busy); if (lower) setDetail({ preset: lower, ...PRESETS[lower] }); acc += now - last; last = now; if (++frames === 30) { stats.fps = Math.round(30 / acc); frames = 0; acc = 0; } if (keepNear && (tidy += dt) > 0.5) { tidy = 0; keepNear(); } if (!lost && !held) step(dt, now); requestAnimationFrame(loop); }

/** What shiny paint and glass reflect: the street itself, seen from one spot, without the vehicles. */
/** One side of the street for the reflections. It goes through the same filter as the picture on screen: the blur that follows would spread a single broken pixel over all of it, and every vehicle would turn black. */
let side = null;
function takeSide(rt, i, cam) { side ||= new THREE.WebGLRenderTarget(256, 256, { type: THREE.HalfFloatType }); renderer.setRenderTarget(side); renderer.clear(); renderer.render(scene, cam); first.q.material.uniforms.tDiffuse.value = side.texture; renderer.setRenderTarget(rt, i, 0); first.q.render(renderer); renderer.setRenderTarget(null); }
function reflections(e, h, n) { AIR.scrOn.value = 0; const u = clock.uT.value; clock.uT.value = 1e3; fleet.root.visible = false; const rt = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: false }), c = new THREE.CubeCamera(0.3, 400, rt); c.position.set(e, h + height(e, n), -n); c.coordinateSystem = renderer.coordinateSystem; c.updateCoordinateSystem(); c.updateMatrixWorld(true); renderer.toneMapping = THREE.NoToneMapping; for (let i = 0; i < 6; i++) takeSide(rt, i, c.children[i]); renderer.toneMapping = THREE.ACESFilmicToneMapping; const g = new THREE.PMREMGenerator(renderer), r2 = g.fromCubemap(rt.texture), t = r2.texture; g.dispose(); rt.dispose(); fleet.root.visible = true; clock.uT.value = u; reflT?.dispose(); reflT = r2; seenAt = [e, n]; return t; }
/** Paint reflects the street it is in: once you are 70 m from the last picture a new one is taken, one side a frame. Phones keep the first. */
let seenAt = [0, 0], taking = null;
function* newReflections(e, n) { const rt = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: false }), c = new THREE.CubeCamera(0.3, 400, rt); c.position.set(e, 1.5 + height(e, n), -n); c.coordinateSystem = renderer.coordinateSystem; c.updateCoordinateSystem(); c.updateMatrixWorld(true); seenAt = [e, n]; for (let i = 0; i < 6; i++) { const on = AIR.scrOn.value, hero = heroMover()[0]?.g, lit = hero?.visible; AIR.scrOn.value = 0; fleet.root.visible = false; if (hero) hero.visible = false; renderer.toneMapping = THREE.NoToneMapping; takeSide(rt, i, c.children[i]); renderer.toneMapping = THREE.ACESFilmicToneMapping; fleet.root.visible = true; if (hero) hero.visible = lit; AIR.scrOn.value = on; yield; } const g = new THREE.PMREMGenerator(renderer), r2 = g.fromCubemap(rt.texture); g.dispose(); rt.dispose(); const old = reflT; reflT = r2; fleet.setEnv(r2.texture); old?.dispose(); }
let reflT = null, i0 = 0; const squaresDone = [];
const heroMover = () => (play3?.me && play3.kind !== 'walk' ? [{ c: play3.me, g: play3.mover.g, own: true }] : []), allMovers = () => [...fleet.movers.filter((m) => !m.hidden), ...heroMover()];
const wait = () => new Promise((r) => setTimeout(r, 0));
/** The race starts at Bunts Hostel, so there the page opens as soon as that end stands. Everything else is built while you are already there, always what comes next on the way first. Any other opening starts at the Court Road junction and builds that whole end first, except on phones: they cannot hold it all at once, so they always open this way, at the place the address asks for. */
const early = !params.has('now') && (LEAN.on || (params.has('race') && !params.has('at') && !params.has('view'))), at = params.get('at')?.split('_'), FIRST_AT = at ? [+at[0], +at[1]] : VIEWS[params.get('view')] ? [VIEWS[params.get('view')].e, VIEWS[params.get('view')].n] : params.has('race') ? DRIVE_OFF : [0, 0];
(async () => {
  const t0 = performance.now(), mixed = mixAll(), S = mixed.S, say = async (t) => { screen1.set(Math.min(1, ++done / (early ? 13 : 27)), t); (stats.steps ||= []).push([t, Math.round(performance.now() - t0)]); await wait(); await new Promise((r) => { requestAnimationFrame(r); setTimeout(r, 120); }); }; let done = 0; // a tab in the background gets no frames, so do not wait for one for ever
  await document.fonts.ready;
  const std = (s, o = {}, u = {}) => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, ...(s ? { map: s.map, normalMap: s.normalMap, roughnessMap: s.roughnessMap, roughness: 1 } : {}), ...o }); m.userData = u; if (s) for (const k of ['map', 'normalMap', 'roughnessMap']) { m[k] = s[k].clone(); m[k].repeat.set(1 / s.metres, s === S.laterite ? 1 / 2 : 1 / s.metres); m[k].needsUpdate = true; } return m; };
  const M = { laterite: std(S.laterite, {}, { macro: 0.85, streak: 0.42 }), rubble: std(S.rubble, {}, { macro: 0.7 }), coursed: std(S.coursed, {}, { macro: 0.6, streak: 0.2 }), algae: std(S.algae, {}, { macro: 0.6, streak: 0.35 }), plaster: std(S.plaster, {}, { macro: 0.34, streak: 0.07 }), conc: std(S.plaster, {}, { macro: 0.8 }), paver: std(S.paver, {}, { macro: 0.6 }), chequer: std(S.chequer, {}, { macro: 0.55 }), flag: std(S.flag, {}, { macro: 0.55 }), cobble: std(S.cobble, {}, { macro: 0.5 }), tile: std(S.tile, {}, { macro: 0.7 }), sheet: std(S.sheet, {}, { macro: 0.7, streak: 0.12 }), bark: std(S.bark, {}, { macro: 0.5 }), wood: std(S.bark, {}, { macro: 0.4 }),
    clad: std(S.plaster, { roughness: 0.55, metalness: 0.35 }, { macro: 0.35 }), paint: std(null, { roughness: 0.62 }, { macro: 0.3 }), metal: std(null, { roughness: 0.55, metalness: 0.45 }, { macro: 0.5 }), dark: std(null, { roughness: 0.85 }), acp: std(null, { roughness: 0.46, metalness: 0.12 }, { macro: 0.16 }), panel: std(null, { roughness: 0.14, metalness: 0.08, envMapIntensity: 1.05 }, { macro: 0.22 }), glass: std(null, { roughness: 0.07, metalness: 0.25, envMapIntensity: 1.35 }, { litglass: true }) };
  M.tile.map.repeat.set(0.5, 0.5); mats = M;
  /** The Court Road junction, the part that was made first and by hand. */
  const junction = [['Laying the ground', (G) => groundSteps(G, S)], ['Stacking laterite', (G) => wallSteps(G, M)], ['Raising the buildings', (G) => buildingSteps(G, M)], ['Growing the banyan', function* (G) { yield* plantSteps(G, M); stats.leaves = gatherLeaves(G); }], ['Stringing the wires', (G) => streetSteps(G, M)]];
  if (!early) for (const [t, f] of junction) { await say(t); for (const _ of f(scene)) void _; }
  for (const [t, f] of [['Filling in the town', () => buildFar(scene)], ['Letting the traffic in', () => { fleet = buildFleet(scene, { height, soft, EDGE, LAMPS: LAMPS_ALL, near: early ? [...FIRST_AT, 110] : null }); settleAll(fleet.root); }], ['Scattering leaves', () => { litter = buildLitter({ scene, height, edges: litterEdges(), trees: SHADE_TREES, movers: allMovers }); }]]) { await say(t); f(); }
  if (!early) { await say('Separating touching surfaces'); const t = performance.now(), a = coplanar(solids(scene)); coplanar(solids(scene)); stats.zfound = a.pairs; stats.zmoved = a.moved; stats.zms = Math.round(performance.now() - t); }
  // ---- the routes: ground tiles and squares of buildings, nearest first
  const begin = [[0, 0], STAND, ...(at ? [[+at[0], +at[1]]] : [])], way = fleet.T.paths.climb, line = []; for (let s = way.nearest(...DRIVE_OFF).s - 40; s < way.nearest(FINISH[0], FINISH[1]).s + 40; s += 30) line.push([...way.at(s).slice(0, 2), s]);
  /** How far away a place still is. In the race: along the way ahead of you, so what you reach first is built first; what lies behind counts as far. */
  const off = (q) => { if (!early) return Math.min(...begin.map(([e, n]) => Math.hypot(q.e - e, q.n - n))); const me = play3?.me, [e0, n0] = me ? [me.e, me.n] : FIRST_AT, s0 = way.nearest(e0, n0).s; let d = Math.hypot(q.e - e0, q.n - n0); for (const [e, n, s] of line) d = Math.min(d, Math.hypot(q.e - e, q.n - n) + (s < s0 ? 200 : (s - s0) * 0.7)); return d; };
  const bare = new Set(TILES), tileAt = (t) => ({ e: t.e0 + TILE / 2, n: t.n0 + TILE / 2 }), lay = function* (t) { bare.delete(t); yield* tileSteps(scene, S, t, LEAN.part); trim(scene.children[scene.children.length - 1]); yield null; };
  { const t = performance.now(), T = TILES.map((q) => [Math.min(...(early ? [FIRST_AT] : [[-40, -40]]).map(([e, n]) => Math.hypot(q.e0 + TILE / 2 - e, q.n0 + TILE / 2 - n))), q]).filter(([d]) => !early || d < 200).sort((a, b) => a[0] - b[0]); let i = 0; for (const [, q] of T) { if (i++ % 8 === 0) await say('Laying the roads'); for (const _ of lay(q)) void _; } stats.tiles = Math.round(performance.now() - t); }
  // Squares near the start are finished before the curtain goes up. The rest, and then the people, follow while you are already looking. ?now builds all of it first.
  const reach = params.has('now') ? 1e9 : early ? 125 : 190; let next = 0, corner = early;
  /** New things in a scene that is already on screen: as many leaves and thin parts as the level of detail allows, walls that stop you, and no drawings kept that the graphics card has. It stays hidden until all of that is done: a shape that is drawn and then rewritten would leave its first copy on the graphics card for good. */
  const settleIn = function* (root) { settleAll(root); trim(root); if (env) { root.traverse((m) => { if (m.userData.leaves) m.count = Math.round(m.userData.leaves * Q.leaves); }); yield null; fine.add(root); yield null; } if (walls && play3) play3.grid.know(root); else if (play3) yield* play3.grid.fill(root); root.visible = true; };
  const apart = function* (root) { const L = solids(root); for (let k = 0; k < 3; k++) { let r; for (const c = coplanarSteps(L); !(r = c.next()).done;) yield null; if (!r.value.moved) break; } }; // a lifted board may land on the next one, so look again
  function* corners() { corner = false; const G = new THREE.Group(); for (const [, f] of junction) { yield* f(G); yield null; } yield* apart(G); renderer.compile(G, camera, scene); for (const t = performance.now(); performance.now() - t < 400;) yield null; for (const c of [...G.children]) { c.visible = false; scene.add(c); yield null; yield* settleIn(c); } }
  function* before(q) { if (corner && off({ e: -20, n: -20 }) <= off(q) + 40) yield* corners(); for (const t of [...bare]) { const c = tileAt(t); if (bare.has(t) && Math.abs(c.e - q.e) < 110 && Math.abs(c.n - q.n) < 110) yield* lay(t); } }
  // Phones have the walls of the whole route from a file, so they only ever build what is near; without it (an old browser) every square has to be built once.
  const walls = LEAN.on && typeof DecompressionStream === 'function' ? await import('./places/walls.data.js').then((m) => m.default).catch(() => null) : null, NEAR = 200, AWAY = 290;
  function* cars() { const at = (k) => () => (play3?.me || { e: FIRST_AT[0], n: FIRST_AT[1] })[k]; for (const r of fleet.later(at('e'), at('n'), walls ? 240 : undefined)) { if (r) settleAll(r); yield null; } stats.cars = Math.round(performance.now() - t0); }
  // A phone cannot hold the whole route. There every square is built once, so that its walls are known to people and vehicles, but only the squares around the camera stay. The others come back when you get near.
  const shelf = LEAN.on ? new Set() : null, strings = LEAN.on ? new Set() : null, away = (q) => Math.hypot(q.e - camera.position.x, q.n + camera.position.z), here = (q) => (play3 ? away(q) : off(q)) < NEAR;
  const shelve = (q) => { fine?.drop(q.root); const gone = release(q.root); for (let i = BOARDS.length; i--;) if (gone.has(BOARDS[i].m)) BOARDS.splice(i, 1); const i = squaresDone.indexOf(q); if (i >= 0) squaresDone.splice(i, 1); shelf.add(q.square); };
  function* refill() { for (const q of buildRoute(scene, M, { off: away, left: shelf, within: here, strings, before: walls ? before : null })) { if (!q) { yield null; continue; } q.root.visible = false; yield* apart(q.root); if (q.square) squaresDone.push(q); yield* settleIn(q.root); } }
  if (shelf) keepNear = () => { for (const q of [...squaresDone]) if (away(q) > AWAY) shelve(q); if (bg.busy) return; for (const q of shelf) if (here(q)) { bg.add('squares', refill()); return; } if (!walls) return; const e = camera.position.x, n = -camera.position.z; if (corner && away({ e: -20, n: -20 }) < NEAR) bg.add('junction', corners()); else if (fleet.waits(e, n, 170)) bg.add('cars', cars()); else if (floor().length) bg.add('ground', ground()); };
  const floor = () => [...bare].filter((t) => away(tileAt(t)) < 330), ground = function* () { for (const t of floor()) yield* lay(t); };
  function* streets() { const left = new Set(squares()); if (walls) for (const q of left) if (!here(q)) { left.delete(q); shelf.add(q); } for (const q of buildRoute(scene, M, { off, before, strings, left })) { if (!q) { yield null; continue; } q.root.visible = false; if (shelf && play3 && q.square && !here(q)) { yield* play3.grid.fill(q.root); shelve(q); yield q; continue; } if (q.strings) { yield* settleIn(q.root); continue; } yield* apart(q.root); squaresDone.push(q); yield* settleIn(q.root); yield q; if (fleet.missing && q.off > reach) yield* cars(); } if (walls) { if (fleet.missing) yield* cars(); return; } if (corner) yield* corners(); for (const t of [...bare]) yield* lay(t); }
  bg.add('streets', streets(), { each: (q) => { next = q.off; } });
  { const t = performance.now(); let k = -1; await bg.run(() => next > reach, async () => { if (squaresDone.length !== k) { k = squaresDone.length; if (k % 2 === 0) await say('Building along the road'); } }); stats.route = Math.round(performance.now() - t); stats.first = squaresDone.length; }
  crash = buildCrash({ scene, height, fleet, few: Q.base === 'phone', sound, people: () => people });
  let told = -99; play3 = buildPlay({ crash, onBack: backToRoad, onStuck: () => { if (!race?.on) hint(ui.el.dataset.input === 'touch' ? 'Stuck? The round arrow puts you back on the road' : 'Stuck? Press R to get back on the road'); }, room, onFence: () => { const t = clock.uTime.value; if (t - told > 12) { told = t; hint('This road is not built yet. Turn back to stay on the route'); } }, scene, camera, input: ui.controls, height, fleet, now: () => clock.uTime.value, heroes: { auto: heroAuto, car: heroCar, bus: heroBus }, starts: { walk: { e: STAND[0], n: STAND[1], h: 3.75 }, car: { path: 'climb', at: DRIVE_OFF }, auto: { path: 'climb', at: DRIVE_OFF }, bus: { path: 'west', at: DRIVE_OFF } }, onHero: (g) => fleet.setEnv(fleet.env), onLeave: free, onNote: hint });
  if (walls) await play3.grid.load(walls, scene);
  bg.add('people', (function* () { stats.streets = Math.round(performance.now() - t0); const q = yield* joinSteps(scene, { height, fleet, detail: Q.base, grid: play3.grid, player: () => (play3.kind === 'walk' ? play3.me : null) }); q.setAmount(Q.people ? 1 : 0); people = q; fine?.add(scene); })(), { end: () => { stats.whole = Math.round(performance.now() - t0); } });
  if (params.has('now')) { await say('Letting people out'); await bg.run(); }
  race = buildRace({ enter: go, playing: () => mode === 'play', touch: () => ui.el.dataset.input === 'touch', onSignal: (n) => sound.chime(n), onFresh: () => crash.repair(), scene, play: play3, fleet, height, icon, onEnd: () => { ui.controls.cancel(); fleet.setTraffic(Q.flow); } });
  env = buildEnv({ scene, camera, renderer, sun, sky, height: soft, lamps: LAMPS_ALL, fleet, boards: () => BOARDS, extra: heroMover, inside: () => play3?.view === 'in', blocked: (e, n, ce, cn) => play3.grid.between(e, n, ce, cn), capture: () => { taking = null; fleet.setEnv(reflections(camera.position.x, 1.5, -camera.position.z)); } }); rain = buildRain({ scene, camera, renderer, height, movers: allMovers, hero: () => heroMover()[0], inside: () => play3?.kind !== 'walk' && play3?.view === 'in', roofs: () => [...fleet.movers.filter((m) => !m.hidden && !m.c.out && !m.c.two).map((m) => m.g), ...fleet.lodded, ...heroMover().map((m) => m.g)] });
  fine = new Fine(camera).add(scene); const lampMap = new LampMap({ box: [-470, 420, -680, 210], ground: height, walls: BUILDINGS, cell: Q.base === 'phone' ? 2 : 1 }); for (const _ of lampMap.add(env.heads)) void _;
  bg.add('lamplight', (function* () { yield* lampMap.add(env.heads); })());
  resize(); air({ hour: +(params.get('hour') || 15.4), sky: params.has('sky') ? +params.get('sky') : skyOf(+(params.get('rain') || 0)) }, true); setDetail({}); await say('Mixing the last textures'); await mixed.ready; settleAll(scene); env.update(0.016, focus); fleet.setEnv(early ? reflections(FIRST_AT[0], 1.5, FIRST_AT[1]) : reflections(0, 1.5, 0)); await say('Compiling light'); clock.uT.value = 1e3; await renderer.compileAsync(scene, camera); stats.load = Math.round(performance.now() - t0);
  ui.loading(false); screen1.done();
  /** Watches everybody on foot within 160 m and every vehicle within 100 m of a place for so many seconds, in the real scene with its walls: await __drive.jumps(60, -80, -20). Nothing is drawn meanwhile. */
  const jumps = async (sec = 30, e = camera.position.x, n = -camera.position.z) => {
    const W = new Watch(), dt = 1 / 30, C = fleet.T; held = true; draw = false; camera.position.set(e, height(e, n) + 14, -n); camera.updateMatrixWorld(); fleet.update(dt, camera); people.update(dt, camera);
    for (let i = 0; i < sec / dt; i++) { fleet.update(dt, camera); people.update(dt, camera); W.tick(dt); if (i < 30) continue; for (const x of people.crowd.people) if (x.out && !x.still && x.d < 160) W.see('person', x.id, { e: x.e, n: x.n, y: x.y, h: x.h, v: x.v, ground: height(x.e, x.n) }, dt); else W.gone('person', x.id);
      for (const c of C.cars) if (c.out || Math.hypot(c.e - e, c.n - n) > 100) W.gone('vehicle', c.id); else { W.see('vehicle', c.id, { e: c.e, n: c.n, y: height(c.e, c.n), h: c.h, v: c.v }, dt, `${c.kind} on ${c.path}`); if (i % 3 === 0) W.drive(C, c, dt * 3, people.crowd.people.filter((x) => x.out && !x.still && x.d < 160)); } if (i % 60 === 59) await new Promise((r) => setTimeout(r)); }
    held = false; draw = true; return W.report();
  };
  window.__drive = { fine, crash, data, jumps, get heat() { return heat; }, improve, get improved() { return improved; }, sound, /** Stand where a Street View picture was taken: metres, compass degrees, pitch, upright angle of view. */ sv(e, n, deg, pitch = 12, fov = 90, eye = 2.1) { const a = deg * Math.PI / 180, q = pitch * Math.PI / 180, g = height(e, n) + eye; this.look(e, n, g, e + Math.sin(a) * Math.cos(q) * 20, n + Math.cos(a) * Math.cos(q) * 20, g + Math.sin(q) * 20, fov); }, scene, controls, fleet, bg, get people() { return people; }, play: play3, go, air, env, rain, litter, Q, setDetail, reel: shots, ui, race, clock, THREE, camera, renderer, composer, stats, setView, zcheck: () => coplanar(solids(scene), { fix: false }), look(e, n, h, te, tn, th, fov = 60) { enter('look'); if (T < REVEAL_END + 21) T = REVEAL_END + 21; camera.fov = fov; camera.updateProjectionMatrix(); camera.position.set(e, h, -n); controls.maxPolarAngle = Math.PI; controls.target.set(te, th, -tn); controls.enabled = true; controls.update(); }, shot(t, now = 12) { film(t); playing = false; step(0, now); step(0, now); }, info: () => { renderer.info.autoReset = false; renderer.info.reset(); composer.render(0); const i = { ...renderer.info.render, ...renderer.info.memory }; renderer.info.autoReset = true; return i; } };
  // ?race=auto (or car, bus, walk) goes straight to the start line; ?race asks which one first
  if (['auto', 'car', 'bus', 'walk'].includes(params.get('race'))) race.start(params.get('race')); else if (params.has('race') || wantsRace) { go('auto'); play3.auto(false); play3.setView('back'); race.ask(); } else if (params.get('view')) setView(params.get('view')); else film(+(params.get('t') || 0)); if (params.has('hold')) playing = false; if (at) { if (at[3] in play3.kinds) { go(at[3]); play3.put(+at[0], +at[1], +at[2]); } else window.__drive.sv(+at[0], +at[1], +at[2] * 57.2958, 0, 70); }
  requestAnimationFrame((ms) => { last = ms / 1000; loop(ms); });
})().catch((e) => { screen1.fail('Could not build the scene: ' + e.message); console.error(e); });
