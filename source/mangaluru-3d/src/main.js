import { request } from './ready/start.js';
import { acceptVehicles } from './ready/vehicles.js';
import { restoreTraffic } from './ready/traffic.js';
import { ask as fetchReady, readyTraffic, readyPeople, readyTown } from './ready/computer.js';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { Cinema, Grade } from './cinema.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { CopyShader } from 'three/addons/shaders/CopyShader.js';
import { clock, AIR, REVEAL_END } from './reveal.js';
import { setAniso } from './textures.js';
import { mixAll } from './mixer.js';
import { VIEWS, CAMERA_HEIGHT, ORIGIN, EDGE, courtPoint, litterEdges, SHADE_TREES } from './site.js';
import { groundHeight, mound, rise, without } from './terrain.js';
import { DECKS, surface } from './route/decks.js';
import { eastCol, eastTile, nearEast, eastSoon } from './places/balmatta.open.js';
/** Ground under wheels and feet: the street as it is, or the new one laid over it (src/improve). */
/** Placards of the contributors: not part of the real street, so never in the film or in shots (src/contributors/). ?placards=0 leaves them out. */ let thanks = null, /** and their names beside the credit of the map */ named = null, signed = null;
let storeys = null, improved = null, campus = null, places = null, openPlaces = null, bakeLight = null, bakeStreet = null; const even = without((e, n) => groundHeight(e, n) + (improved ? improved.lift(e, n) : 0) + (campus ? campus.lift(e, n) : 0)), coarse = easy(even), height = surface((e, n) => even(e, n) + rise(e, n)) /* height(e, n, y): the road that counts for somebody at height y, on a flyover or under it */, soft = Object.assign(surface((e, n) => coarse(e, n) + rise(e, n)), { forget: () => coarse.forget() }); /* humps come last, on whatever ground lies here: a campus with its own ground has them too, and the half metre steps of `easy` do not blur them */
import { PLACES, LAMPS_ALL, BUILDINGS } from './places/index.js';
import { TILES, TILE, groundTile, tileSteps } from './route/ground.js';
import { squares, squareSteps, giveSquares, buildRoute, addModels, hang, CELL, SHUT } from './route/build.js';
import { first as firstPicture, Shapes } from './skeleton.js';
import { groundSteps } from './ground.js';
import { wallSteps } from './walls.js';
import { buildingSteps, BOARDS } from './buildings.js';
import { plantSteps } from './plants.js';
import { streetSteps } from './street.js';
import { readHeights } from './ready/heights.js';
import { finishStreet, readStreets, readTown } from './ready/streets.js';
import { buildFar, farSteps } from './far.js';
import { northLight } from './places/mgroad.light.js';
import { gapLight, GAPS } from './places/added.light.js';
import { SOUTH, SIGNALS, ROUND } from './traffic.js';
import { buildLitter, litterSteps } from './litter.js';
import { makeSky, buildEnv, skyOf } from './env.js';
import { buildRain } from './rain.js';
import { PRESETS, KNOBS, load, save, apply, pace } from './quality.js';
import { buildFleet } from './fleet.js';
import { coplanar, coplanarSteps, solids } from './zfix.js';
import { buildPlay } from './game/play.js';
import { joinSteps } from './people/join.js';
import { Watch } from './watch.js';
import { Background } from './background.js';
import { paintCloth } from './ready/cloth.js';
import { admit } from './admit.js';
import { crews } from './vehicle/index.js';
import { LEAN, RICH, forScene, settleAll, settleSteps, trim, release, easy } from './lean.js';
import { Fine } from './fine.js';
import { Faraway } from './faraway.js';
import { LampMap, lampGround } from './lampmap.js';
import { createSound } from './sound/index.js';
import { gatherLeaves } from './plantkit.js';
import { createUI, mapData, loader } from './ui/index.js';
import { buildRace } from './game/race/index.js';
import { buildSwap } from './game/swap.js'; import { buildWayHome } from './game/wayhome.js'; import { buildRearView } from './game/rearview.js';
import { LOOK } from './game/content/index.js';
import { buildCrash } from './game/crash/index.js';
import { icon } from './ui/icons.js';
import { kadriPark } from './places/kadripark/near.js';
import { room, beyond, farOut, backFar, OPEN, CLOSED, wallsFor, southSquare, southTile, nearSouth, southRow, southSoon, mallSquare, mallSoon, westSoon, northSquare, northTile, nearNorth } from './route/fence.js';
import { roads, RAISED, road, around } from './route/roads.js'; import { NAV } from './vehicle/satnav.js';
import { TOWN as AROUND } from './data/town.js';
import { heroAuto, heroAutoSteps, heroCar, heroBus } from './vehicle/cabin.js'; import { INSIDES, LARGE, plain } from './vehicle/insides.js'; import { CAR_INSIDES } from './vehicle/carinsides.js';
import { PARTS } from './places/parts.js';
import { nearby, away as metresTo, ALL } from './nearby.js';

/** Set when this page is built behind the ready-made street (src/behind.js): it then works in small portions and shows itself only when it stands. */ const BEHIND = globalThis.__behind || null;
// ---- How it is drawn. Nothing here changes a dimension of the place. -------------
const $ = (s) => document.querySelector(s), params = new URLSearchParams(location.search);
const renderer = new THREE.WebGLRenderer({ canvas: $('#view'), powerPreference: 'high-performance' });
const Q = load(renderer, params.get('detail')); RICH.on = !LEAN.on && (PRESETS[Q.preset] ? Q.preset : Q.base) === 'full'; /* already here: the first squares are built before setDetail() runs, and tree.js asks while it builds */ renderer.setPixelRatio(Math.min(devicePixelRatio, Q.sharp)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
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
  render(r, write) { cinema.shift(); const on = this.mirror && AIR.wet.value > 0.03; if (!on) AIR.scrOn.value = 0; AIR.proj.value.copy(camera.projectionMatrix); r.setRenderTarget(this.rt); r.clear(); const deep = improved?.below; if (!deep?.inside) r.render(scene, camera); if (deep?.inside || deep?.on) deep.draw(r, camera); /* the world under the street (src/improve/metro.layer.js) */ if (on) { const u = this.keep.material.uniforms; u.c.value = this.rt.texture; u.z.value = this.rt.depthTexture; u.nf.value.set(camera.near, camera.far); r.setRenderTarget(this.back); this.keep.render(r); AIR.scr.value = this.back.texture; AIR.scrOn.value = 1; } this.q.material.uniforms.tDiffuse.value = this.rt.texture; r.setRenderTarget(this.renderToScreen ? null : write); this.q.render(r); }
}
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType })), first = new ScenePass(); composer.addPass(first); if (!LEAN.on) LEAN.target = first.rt;
const ao = new GTAOPass(scene, camera, 4, 4); ao.setGBuffer(first.rt.depthTexture, undefined); ao.updateGtaoMaterial({ radius: 0.9, distanceExponent: 1.4, thickness: 1.2, scale: 1.15, samples: 12 }); ao.blendIntensity = 0.9; ao.enabled = Q.ao; composer.addPass(ao);
// contact shadows, smoothing over time and motion blur (src/cinema.js) come before the glow, the look of the race after the tone curve. Phones have neither.
const cinema = new Cinema({ camera, sun, air: AIR, depth: () => first.rt.depthTexture, movers: () => (fleet ? allMovers() : []) }), grade = new Grade(), wear = (l) => { grade.dress(l); cinema.shutter = l.motion_blur; }; wear(LOOK[params.get('look')] || LOOK.race); composer.addPass(cinema);
const bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.14, 0.55, 1); composer.addPass(bloom); composer.addPass(new OutputPass()); composer.addPass(grade);
const driving = (dt) => { const to = mode === 'play' && !play3?.free ? 1 : 0; cinema.on.drive += (to - cinema.on.drive) * (1 - Math.exp(-dt * 4)); grade.look = cinema.on.drive; };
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
for (const p of PLACES) Object.assign(VIEWS, p.views || {}); for (let i = SPOTS.length; i--;) if (beyond(SPOTS[i].e, SPOTS[i].n)) { delete VIEWS[SPOTS[i].id]; SPOTS.splice(i, 1); }
function setView(id) { const v = VIEWS[id]; if (!v) return; $('#fade').style.opacity = 0; enter('look'); if (T < REVEAL_END + 21) T = REVEAL_END + 21; const a = v.heading * Math.PI / 180, p = 5 * Math.PI / 180; camera.fov = 80; camera.updateProjectionMatrix(); camera.position.copy(eye(v.e, v.n, v.h)); controls.target.copy(camera.position).add(new THREE.Vector3(Math.sin(a) * Math.cos(p), Math.sin(p), -Math.cos(a) * Math.cos(p)).multiplyScalar(2)); controls.maxPolarAngle = Math.PI; controls.enabled = true; controls.update(); }

// ---- Page: src/ui draws the icons, this part says what they do ---------------------
const SOUND = 'm3d-sound', sound = createSound({ few: Q.base === 'phone', prefs: (() => { try { return { on: true, music: true, ...JSON.parse(localStorage.getItem(SOUND) || '{}') }; } catch { return { on: true, music: true }; } })() }), setSound = (p) => { sound.set(p); try { localStorage.setItem(SOUND, JSON.stringify(sound.prefs)); } catch { /* private window */ } };
let wantsRace = false; // the race button was pressed while the street was still loading
let crash = null, warmed = false; // crash: knocks and dents, only for the game (src/crash)
/** Back on the road, in a race or not. */ const backToRoad = () => { if (race?.on) { race.back(); return; } if (mode === 'play' && play3.respawn()) { ui.controls.cancel(); hint('Back on the road'); } };
let town = null, home = null; // getting into the vehicles that stand about or wait in the traffic (src/game/swap.js), and the way back from the edge of the open streets (src/game/wayhome.js), outside a race
let kambala = null, /** old views of a place (src/then) */ past = null, kalasha = null /* memories: src/game/kambala, src/game/kalasha */, race = null, env = null, rain = null, litter = null, people = null; // people: the crowd of src/people, set where it is built; it needs setAmount(0..1)
const enter = (m) => { if (above) { above = null; improved?.metro?.look(null); ui.eye('street'); } mode = m; race?.stop(); ui.hint(''); ui.controls.cancel(); if (m !== 'play') { town?.stop(); play3?.leave(); crash?.clean(); } else if (crash && !warmed) { warmed = true; const g = crash.warm(), off = () => { scene.remove(g); }; forScene(renderer, () => renderer.compileAsync(g, camera, scene)).then(off, off); } }, hint = (t) => race?.on || ui.hint(t);
function go(k, stay = false) { if (!stay) town?.stop(); enter('play'); T = Math.max(T, REVEAL_END + 21); controls.enabled = false; play3.go(k); }
/** The icons for walking and each vehicle: go on that way from where you are now, seen the same way as before. */
function change(k) {
  if (kambala?.holds || past?.holds || kalasha?.holds) return; // while somebody remembers there is only walking
  if (mode === 'play' && !race?.on && !race?.asking) { // in the town: no new start, only another way of going
    if (play3.kind === k) return; if (k !== 'walk') { const s = play3.kind === 'walk' && town?.beside(k, play3.me); if (s) { town.take(s); return; } town?.keep(k === 'ride' ? 'auto' : k); } if (play3.become(k)) return; if (k === 'walk' && play3.driving && Math.abs(play3.me.v) < 1.2 && town?.act()) return;
  }
  const m = mode === 'play' && !race?.asking ? play3.me : null, was = m && play3.kind, y = m ? m.y ?? height(m.e, m.n) : camera.position.y - 1.6, e = m ? m.e : camera.position.x, n = m ? m.n : -camera.position.z; if (was === k) return; camera.getWorldDirection(tmp);
  const at = { e, n, h: m ? m.h : Math.atan2(tmp.x, -tmp.z), y, up: m ? 0 : y - height(e, n, y), from: was && was !== 'walk' ? (was === 'ride' ? 'auto' : was) : null }, look = was && was !== 'walk' && k !== 'walk' && k !== 'ride' ? play3.view : null; go(k, true); play3.land(at); if (look) play3.setView(look);
}
function free() { enter('look'); T = Math.max(T, REVEAL_END + 21); camera.fov = 60; camera.updateProjectionMatrix(); controls.target.copy(camera.position).addScaledVector(camera.getWorldDirection(tmp), 9); controls.maxPolarAngle = Math.PI * 0.52; controls.enabled = true; }
function film(t) { enter('film'); T = t; playing = true; controls.enabled = false; camera.fov = 56; camera.updateProjectionMatrix(); }
function shots(t = 0) { enter('shots'); shotAt = t; T = Math.max(T, REVEAL_END + 21); controls.enabled = false; }
addEventListener('keydown', (e) => { if (e.code === 'Space' && mode === 'film' && !/BUTTON|INPUT/.test(e.target.tagName)) { e.preventDefault(); playing = !playing; } if (e.code === 'Escape' && (mode === 'film' || mode === 'shots') && env) free(); });
function air(v, instant) { if (v.hour !== undefined) v.hour = ((v.hour % 24) + 24) % 24; env.set(v, instant); }
// Detail. Q.flow is the traffic the person chose; "auto" follows the time of day. Q.base is the last detail level picked.
// The fleet turns it into vehicles and queues; the detail level only limits how many of them are drawn.
Q.flow ||= 'auto'; Q.base = PRESETS[Q.preset] ? Q.preset : Q.base || 'balanced'; if (Q.people === undefined) Q.people = true;
const setDetail = (v) => { Object.assign(Q, v); if (PRESETS[Q.preset]) Q.base = Q.preset; Q.traffic = PRESETS[Q.base].traffic; save(Q); apply(Q, { scene, renderer, sun, passes: { first, ao, cinema, grade }, fleet, litter, rain, env, fine, faraway, resize }); if (!race?.on || v.flow) fleet?.setTraffic(Q.flow); people?.setAmount(Q.people ? 1 : 0); ui.level(); };
const FINISH = road('ksr-2').at(road('ksr-2').near(VIEWS.citycentre.e, VIEWS.citycentre.n).s), START = road('krr-3').at(road('krr-3').length);
/** Trams, cycle lanes, wider footpaths. The code for them is fetched the first time somebody asks. */
async function improve(v) { improving = { ...improving, ...v }; if (!improved) { const { joinImprove } = await import('./improve/join.js'); improved ||= joinImprove({ scene, M: mats, fleet, fine, env, people: () => people }); } if (improving.metro !== 'none' && !improved.metro) { const { buildMetro } = await import('./improve/metro.layer.js'); improved.bring(buildMetro(scene, mats, fine)); } improved.set(improving); soft.forget(); }
let improving = { tram: 'none', cycle: false, foot: false, metro: 'none' }, mats = null;
/** Where the imagined metro is looked at from: 'street' (wherever one is), 'see' (from above, through the ground), 'stop' (on a platform), 'ride' (front of a train). The place in the street is kept and given back. Returns the name of the stop. */
let above = null; function metroView(k) {
  const m = improved?.metro; if (!m) return ''; if (k === 'street') { m.look(null); const b = above; above = null; if (b) { controls.enabled = true; camera.position.copy(b.p); controls.target.copy(b.t); camera.fov = b.fov; camera.updateProjectionMatrix(); controls.update(); } return ''; }
  if (!above) { if (mode !== 'look') free(); above = { p: camera.position.clone(), t: controls.target.clone(), fov: camera.fov }; } const name = m.look(k, { e: above.p.x, n: -above.p.z }); controls.enabled = k === 'see'; if (k === 'see') { const v = m.over(); camera.fov = 55; camera.updateProjectionMatrix(); camera.position.set(...v.eye); controls.target.set(...v.at); controls.maxPolarAngle = Math.PI * 0.49; controls.update(); } return name;
}
/** Maps over the street: 'flow' (where traffic slows), 'light' (how far the street lights reach), 'city' (how much of Mangaluru is done), null. Fetched the first time. */
/** The screens in the cars show the street one is on (src/vehicle/satnav.js). */
NAV.paint = (...a) => ui.map.paint(...a); NAV.where = () => { const m = mode === 'play' && play3?.me; return m && { e: m.e, n: m.n, h: m.h, name: DECKS?.on(m.e, m.n, m.y ?? -1e9)?.D.name || around(m.e, m.n)[0]?.R.name || '' }; };
let heat = null, cityView = null; async function data(k) { if (k === 'flow' || k === 'light' || heat) { if (!heat) { const { buildHeat } = await import('./data/heat.js'); heat ||= buildHeat({ scene, height, fleet }); } heat.set(k === 'city' ? null : k); } if (k === 'city' || cityView) { if (!cityView) { const { buildCityView } = await import('./data/cityview.js'); cityView ||= buildCityView({ onClose: () => ui.data(null) }); } cityView.show(k === 'city'); } }
/** The city from the air, with its layers (src/map3d). It borrows the renderer, and while it is open the street stands still, so the two never cost at the same time. */
/** The visitor of the ready-made street goes on here: the same way of moving, place, speed and view, and the keys that are down. */
function arrive(p) {
  if (p.looking) { window.__drive.sv(p.e, p.n, p.heading * 57.2958, 0, 70, 2.1); } else {
    if (mode !== 'play' || play3.kind !== p.kind) go(p.kind); play3.over(p); play3.setView(p.view === 'far' ? 'back' : p.view); }
  resize(); ui.show(true); const W = BEHIND.wish; if (W.race) race.ask(); for (const [code, key] of BEHIND.held) setTimeout(() => dispatchEvent(new KeyboardEvent('keydown', { code, key, bubbles: true })));
}
let covered = false /* a page lies over the city: it stands still */, fromAir = null, arrival = null, /** How much of what somebody needs at a place stands already, 0 to 1; and hurry with it. Set where the streets are built. */ standsAt = () => 0; async function openMap() { if (!fromAir) { const [{ buildMap3D }, { buildArrival }] = await Promise.all([import('./map3d/index.js'), import('./map3d/arrive.js')]);
  arrival ||= buildArrival({ camera, controls, height, mode: () => mode, play: () => play3, share: (e, n) => standsAt(e, n), hook: (f) => { camHook = f; }, leave: () => { if (race?.on || race?.asking) race.stop(); openPlaces?.(); }, look: () => { enter('look'); T = Math.max(T, REVEAL_END + 21); controls.maxPolarAngle = Math.PI; },
    go: (k) => { home?.stop(); if (mode === 'play' && play3.kind === k) return; if (mode === 'play' && k !== 'walk' && play3.kind !== 'walk' && play3.become(k)) return; go(k, true); },
    /** The bar says where one is, so that the link can be sent to somebody else. */ address: (at) => { const u = new URL(location); for (const k of ['race', 'route', 'view', 'place', 't', 'back']) u.searchParams.delete(k); u.searchParams.set('at', at); history.replaceState(null, '', u); } });
  fromAir ||= buildMap3D({ renderer, places: SPOTS, then: past?.marks, go: arrival, sign: (el) => named?.signature(el), me: () => (mode === 'play' && play3?.me ? { e: play3.me.e, n: play3.me.n, h: play3.me.h } : { e: camera.position.x, n: -camera.position.z, h: Math.atan2(camera.getWorldDirection(tmp).x, -tmp.z) }), onClose: () => { ui.show(true); renderer.domElement.style.zIndex = ''; } }); } ui.controls.cancel(); ui.closeAll(); ui.show(false); fromAir.show(true); }
const ui = createUI({ surface: renderer.domElement,
  state: { places: SPOTS, longTram: !LEAN.on, presets: Object.keys(PRESETS), knobs: KNOBS.filter(([k]) => k !== 'traffic'), quality: Q, map: mapData({ places: PLACES, roads: LEAN.on ? roads : [...roads, ...RAISED] /* last, so that a flyover is drawn over the street below it */, around: AROUND, trees: SHADE_TREES, open: OPEN, start: START.slice(0, 2), finish: FINISH.slice(0, 2) }), 
    streetView: (p) => `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${(ORIGIN.lat + p.n / 110620).toFixed(6)},${(ORIGIN.lon + p.e / 108530).toFixed(6)}&heading=${p.heading.toFixed(0)}&pitch=5&fov=80` },
  actions: { setWeather: (sky) => air({ sky }), setDrift: (drift) => air({ drift }), setHour: (hour) => air({ hour }), setMode: (k) => (k === 'look' ? free() : change(k)), nextView: () => play3.nextView(), respawn: () => backToRoad(), race: () => { ui.controls.cancel(); if (!race) { wantsRace = true; return; } if (race.on || race.asking) race.stop(); else race.ask(); }, bestTime: (k) => race?.best(k) || '', goPlace: setView, openMap: () => openMap(), cover: (on) => { covered = on; last = performance.now() / 1000; }, setAuto: (on) => play3.auto(on), replay: () => film(0), cinematic: () => shots(), stop: free,
    setImprove: (v) => improve(v), setWater: (on) => { if (!on) return; const h = play3?.me, w = h ? [h.e, h.n, h.h, play3.kind, ...(play3.level ? [play3.level] : [])] : null, q = new URLSearchParams(); if (w) q.set('at', w.map((v) => (v.toFixed ? v.toFixed(2) : v)).join('_')); if (env) { q.set('hour', env.st.hour.toFixed(2)); q.set('sky', env.st.sky); } location.assign(`${location.pathname}?imagine=water&home=${encodeURIComponent(q)}`); } /* the water metro is a page of its own; it leads back to this spot */, metroView, setData: (k) => data(k), setPreset: (k) => setDetail({ preset: k, ...PRESETS[k], own: true }), setKnob: (k, v) => setDetail({ preset: 'custom', [k]: v, own: true }), setTraffic: (flow) => setDetail({ flow }), setPeople: (on) => setDetail({ people: on }), setSound: (p) => setSound(p), sound: () => sound.prefs } });
const phoneRace = LEAN.on && params.has('race') && !params.has('now') && !params.has('at') && !params.has('view');
ui.loading(true); const screen1 = loader({ kind: BEHIND ? 'behind' : phoneRace ? 'phone' : params.has('desk') || LEAN.on || (params.has('race') && !params.has('at') && !params.has('view')) ? 'race' : 'full' });
/** What the icons and the map need to know, once a frame. */
function tell(dt) { const h = mode === 'play' ? play3.me : null; camera.getWorldDirection(tmp); ui.update({ mode: mode === 'play' ? play3.kind : mode, view: mode === 'play' ? play3.look : 'in', hour: env.st.hour, sky: env.st.sky, drift: env.st.drift, e: h ? h.e : camera.position.x, n: h ? h.n : -camera.position.z, heading: Math.atan2(tmp.x, -tmp.z), speed: h?.v || 0, gear: race?.on && h && !h.auto && h.gear !== undefined && play3.kind !== 'walk' ? h.gear + 1 : 0, fps: stats.fps, driving: !!play3?.driving, racing: !!race?.on, fov: camera.fov }, dt); signed?.(h ? h.e : camera.position.x, h ? h.n : -camera.position.z, dt); }
// Cinematic: slow single moves in the light and weather that are set now. [seconds, from, to, look from, look to, lens]; heights are above the ground.
/** Where every journey begins: on the footpath beside the Bunts Hostel circle, or on KRR Road there. */
const STAND = [297, 89], DRIVE_OFF = [300, 73];
const REEL = [
  [9, [14, -7.4, 0.5], [6, -6.6, 0.65], [-14, -9, 1.6], [-16, -12, 2.4], 32], [10, [-26, 6, 9], [-16, 3, 6.5], [-14, -14, 4], [-10, -12, 2], 44], [9, [-9, -13.4, 0.35], [-10.5, -14.6, 0.45], [-32, -27, 2], [-34, -30, 2.4], 36], [10, [27, 2.5, 1.5], [15, 2.2, 1.5], [-20, -6, 4.4], [-20, -8, 5], 40], [9, [-41, -33.8, 1.3], [-30, -28.6, 1.7], [-6, -13, 1], [8, -4, 0.8], 38], [9, [2, 8.4, 1.4], [-6, 8.2, 1.8], [-6, -10, 1.2], [-19, -13, 6], 42],
]; let shotAt = 0;
function reel() { let t = shotAt % REEL.reduce((s, r) => s + r[0], 0), i = 0; while (t > REEL[i][0]) t -= REEL[i++][0]; const [L, a, b, c, d, fov] = REEL[i], u = t / L, k = u * u * (3 - 2 * u), mix = (p, q) => p.map((v, j) => v + (q[j] - v) * k), P = mix(a, b), W = mix(c, d); camera.position.set(P[0], height(P[0], P[1]) + P[2], -P[1]); camera.lookAt(tmp.set(W[0], height(W[0], W[1]) + W[2], -W[1])); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } $('#fade').style.opacity = Math.max(0, 1 - Math.min(t, L - t) / 0.5); }

/** From now on somebody is looking: new things are made ready out of sight first (src/admit.js). */ let opened = false; const bg = new Background(); let play3 = null, fleet = null, fine = null, faraway = null, north = null, last = 0, frames = 0, acc = 0; const stats = { fps: 0, tris: 0, calls: 0 };
let sketch = null, shapes = null; /** Behind the vehicle that waits at Bunts Hostel, along KRR Road. */ const START_LOOK = { e: DRIVE_OFF[0], n: DRIVE_OFF[1], h: -1.99 };
/** Flag, fountain and toy train of Kadri Park. */ let park = null;
let camHook = null; // the film may place the camera itself while somebody drives
let held = false, draw = true; // held: the showcase film (src/film) decides when the next picture comes
let pictures = 0, rear = null; // what the mirrors show (src/game/rearview.js)
function step(dt, now) {
  if (mode === 'film') { if (playing && !held) T = Math.min(END, T + dt); hermite(cp, T, camera.position); hermite(ct, T, tmp); camera.lookAt(tmp); if (T >= END && playing && !held) free(); } else { T += dt; if (mode === 'look' && !improved?.metro?.inside()) controls.update(); }
  clock.uT.value = mode === 'film' ? (T >= REVEAL_END + 12 ? 1e3 : T) : 1e3; clock.uTime.value = now; if (fleet) fleet.update(dt, camera); if (people) people.update(dt, camera); improved?.update(dt, camera); { const me = mode === 'play' && !race?.on ? play3.me : null; kambala?.update(dt, me); kalasha?.update(dt, me); past?.update(dt, me); } if (heat) { heat.u.gain.value = heat.show === 'light' ? 1.1 - 0.88 * AIR.night.value : 1.15 - 0.6 * AIR.night.value; heat.update(dt); }
  if (mode === 'play') { play3.update(dt); const was = race.state; race.update(dt, now); if (race.state === 'done' && was !== 'done') ui.controls.cancel(); $('#fade').style.opacity = play3.fade; if (race.on || race.asking) { town.stop(); home.stop(); } else { if (!town.on) town.start(); if (kambala?.holds || kalasha?.holds) home.stop(); else { if (!park?.riding) home.update(dt, now); /* the way back waits while somebody sits in the toy train */ town.update(now, play3.me); } } } else if (mode === 'shots') { if (!held) { shotAt += dt; reel(); } } else $('#fade').style.opacity = 0;
  if (Q.base !== 'phone') { const m = mode === 'play' && play3.view === 'in' && play3.kind !== 'walk' ? play3.me : null; if (m && !rear) rear = buildRearView({ renderer, scene, air: AIR }); rear?.update(m ? play3.mover.g : null, m && play3.mover.g.userData.body, m?.L, { bus: 2.3, truck: 1.9 }[m?.type] || 1.25); }
  shapes?.update(dt); crash?.update(dt, camera, mode === 'play' ? play3.me : null, mode === 'play' ? play3.mover : null);
  if (thanks) { thanks.root.visible = mode === 'play' || mode === 'look'; thanks.update(camera, now); }
  if (camHook) camHook(); else if (above) improved?.metro?.place(dt, camera); driving(dt);
  if (env) { const h = mode === 'play' ? play3.me : null, inside = !!h && play3.kind !== 'walk' && play3.view === 'in'; focus.set(h ? h.e : camera.position.x, 0, h ? -h.n : camera.position.z); if ((mode === 'film' || mode === 'look') && Math.hypot(focus.x + 14, focus.z - 12) < 90) focus.lerp(tmp.set(-14, 0, 12), 0.7 * (1 - Math.hypot(focus.x + 14, focus.z - 12) / 90)); else if (mode === 'look') focus.addScaledVector(camera.getWorldDirection(tmp).setY(0).normalize(), 34); env.boost(inside ? 1.22 : 1); env.update(dt, focus); camera.updateMatrixWorld(); rain.update(dt, env); litter.update(dt, camera.position); park?.update(dt); tell(dt); hear(dt); if (taking) { if (taking.next().done) taking = null; } else if (Q.base !== 'phone' && (!BEHIND || BEHIND.stats.swap) && Math.hypot(camera.position.x - seenAt[0], camera.position.z + seenAt[1]) > 70) taking = newReflections(camera.position.x, -camera.position.z); } fine?.update(); faraway?.update(); north?.(); if (LEAN.on) { if (++pictures % 3 === 0) renderer.shadowMap.needsUpdate = true; bloom.enabled = AIR.dim.value > 0.2; } /* the glow round lamps takes twelve extra passes: phones have it only when lamps are lit */ if (draw) { const deep = improved?.below?.inside, x = renderer.toneMappingExposure, touch = cinema.on.contact; if (deep) renderer.toneMappingExposure = 0.92; /* lamps, not the sky, light it down there */ if (deep || improved?.below?.on) cinema.on.contact = false; composer.render(dt); renderer.toneMappingExposure = x; cinema.on.contact = touch; }
}
const focus = new THREE.Vector3();
// ---- sound: the first touch, click or key starts it. H is the horn, M silence.
const heard = { mode: '', kind: '', inside: false, v: 0, a: 0, gait: 0, x: 0, y: 0, z: 0, right: [1, 0], movers: [], rain: 0, wet: 0, night: 0, day: 1, flash: 0, jam: 0, soil: false, racing: false, film: false }, FLOW = { light: 0, normal: 0.35, heavy: 0.7, jam: 1 };
function hear(dt) { const me = mode === 'play' ? play3.me : null, m = camera.matrixWorld.elements; Object.assign(heard, { mode, tone: me ? play3.tone : 1, kind: me ? play3.kind : mode, inside: !!me && play3.kind !== 'walk' && play3.view === 'in', v: me?.v || 0, a: me?.a || 0, revs: me && !me.auto ? me.revs : undefined, gas: me && !me.auto ? me.gas : undefined, gait: me?.t || 0, x: camera.position.x, y: camera.position.y, z: camera.position.z, movers: fleet.movers, rain: AIR.rain.value, wet: AIR.wet.value, night: AIR.night.value, day: AIR.day.value, flash: AIR.flash.value, jam: Math.min(1, fleet.want.n / 300) || FLOW[Q.flow] || 0.3, racing: !!race?.on && race.state !== 'done', film: mode === 'film' || mode === 'shots' }); const l = Math.hypot(m[0], m[2]) || 1; heard.right[0] = m[0] / l; heard.right[1] = m[2] / l; sound.update(heard, dt); }
addEventListener('keydown', (ev) => { if (ev.repeat || ev.metaKey || ev.ctrlKey || /INPUT|SELECT|TEXTAREA/.test(ev.target.tagName)) return; if (ev.code === 'KeyH' && mode === 'play' && play3.kind !== 'walk') sound.horn(play3.kind); if (ev.code === 'KeyM') { setSound({ on: !sound.prefs.on }); hint(sound.prefs.on ? 'Sound on' : 'Sound off'); } });
// A phone short of memory may take the drawing surface away. Sign pictures and reflections lived only there, so start again at the same place and hour; the second time with the phone's detail.
/** The phone can take the graphics card away when it needs the room. Then the page lets go of everything it had there, waits a moment and opens again at the same spot; if that does not help, a tap does it. */
let lost = false; setTimeout(() => sessionStorage.removeItem('m3d-lost'), 18e4); const gone = (e) => {
  e?.preventDefault(); if (lost) return; lost = true; hint('The picture is being restored'); const again = +sessionStorage.getItem('m3d-lost') || 0, u = new URL(location), h = play3?.me; sessionStorage.setItem('m3d-lost', again + 1); if (again) save({ ...Q, preset: 'phone', ...PRESETS.phone });
  if (env) { u.searchParams.set('hour', env.st.hour.toFixed(2)); u.searchParams.set('sky', env.st.sky); } u.searchParams.set('at', (h ? [h.e, h.n, h.h, play3.kind, ...(play3.level ? [play3.level] : [])] : [camera.position.x, -camera.position.z, Math.atan2(camera.getWorldDirection(tmp).x, -tmp.z), 'look']).map((v) => (v.toFixed ? v.toFixed(2) : v)).join('_')); u.searchParams.set('back', again + 1);
  const open = () => location.replace(u), ask = () => { hint('Tap to carry on'); addEventListener('pointerup', open, { once: true, capture: true }); setInterval(() => hint('Tap to carry on'), 4000); };
  setTimeout(() => { scene.clear(); renderer.domElement.width = renderer.domElement.height = 1; }, 300); if (again < 3) setTimeout(open, 2200); setTimeout(ask, again < 3 ? 9000 : 1500);
}; renderer.domElement.addEventListener('webglcontextlost', gone); setInterval(() => { if (!lost && renderer.getContext().isContextLost()) gone(); }, 3000);
/** Somebody is driving: smooth pictures come before quick building, and what is built lies further ahead (src/main.js, lead). */ const moving = () => Math.abs(play3?.me?.v || 0) >= 2;
const steady = pace(Q); let keepNear = null, tidy = 0, rush = 0; /* rush: milliseconds a frame for building while something close by is still a plain block (computers; set in keepNear) */
function loop(ms) { if (LEAN.on && ms / 1000 - last < 0.026) { requestAnimationFrame(loop); return; } /* phones: 30 pictures a second are enough, and it stays cool */ const now = ms / 1000, dt = Math.min(0.05, now - last); if (bg.busy) bg.tick(now - last, race?.asking ? 45 : race?.state === 'ready' ? 26 : arrival?.to ? 28 : past?.open?.state === 'away' ? 36 /* somebody has asked for an old view and waits for it */ : ms / 1000 - last < 0.12 ? rush : 0, moving() ? 16 : 40); const lower = steady(now - last, held || covered || lost || bg.busy || fromAir?.on); if (lower) setDetail({ preset: lower, ...PRESETS[lower] }); acc += now - last; last = now; if (++frames === 30) { stats.fps = Math.round(30 / acc); frames = 0; acc = 0; } if (keepNear && (tidy += dt) > 0.5) { tidy = 0; keepNear(); } if (!lost && !held && !covered) { if (fromAir?.on) fromAir.frame(dt); else if (past?.on) past.frame(dt, now); else step(dt, now); } requestAnimationFrame(loop); }

/** What shiny paint and glass reflect: the street itself, seen from one spot, without the vehicles. */
/** One side of the street for the reflections. It goes through the same filter as the picture on screen: the blur that follows would spread a single broken pixel over all of it, and every vehicle would turn black. */
let side = null;
function takeSide(rt, i, cam) { side ||= new THREE.WebGLRenderTarget(256, 256, { type: THREE.HalfFloatType }); renderer.setRenderTarget(side); renderer.clear(); renderer.render(scene, cam); first.q.material.uniforms.tDiffuse.value = side.texture; renderer.setRenderTarget(rt, i, 0); first.q.render(renderer); renderer.setRenderTarget(null); }
function reflections(e, h, n) {
  const steps = reflectionSteps(e, h, n);
  for (;;) { const r = steps.next(); if (r.done) return r.value; }
}
function* reflectionSteps(e, h, n, warm = null) {
  AIR.scrOn.value = 0;
  const u = clock.uT.value;
  clock.uT.value = 1e3;
  fleet.root.visible = false;
  const rt = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: false });
  const c = new THREE.CubeCamera(0.3, 400, rt);
  c.position.set(e, h + height(e, n), -n);
  c.coordinateSystem = renderer.coordinateSystem;
  c.updateCoordinateSystem();
  c.updateMatrixWorld(true);
  renderer.toneMapping = THREE.NoToneMapping;
  if (warm) {
    side ||= new THREE.WebGLRenderTarget(256, 256, { type: THREE.HalfFloatType });
    // Compile for the same half-float target as takeSide. The cabin
    // stays off the scene until the player enters, as before.
    const previous = renderer.getRenderTarget();
    let compiling;
    try {
      renderer.setRenderTarget(side);
      compiling = renderer.compileAsync(scene, c.children[0]);
    } finally { renderer.setRenderTarget(previous); }
    yield Promise.all([compiling, warm()]);
  }
  for (let i = 0; i < 6; i++) { takeSide(rt, i, c.children[i]); yield; }
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const g = new THREE.PMREMGenerator(renderer), r2 = g.fromCubemap(rt.texture, reflT);
  g.dispose(); rt.dispose();
  fleet.root.visible = true; clock.uT.value = u; reflT = r2; seenAt = [e, n];
  return r2.texture;
}
// A sketch update resizes the drawing buffer. Let pending GL commands
// finish first instead of blocking the tab inside a synchronous resize.
async function submitted() {
  const gl = renderer.getContext(), sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  if (!sync) return;
  gl.flush();
  const end = performance.now() + 6000;
  try {
    while (performance.now() < end && gl.clientWaitSync(sync, 0, 0) === gl.TIMEOUT_EXPIRED)
      await new Promise(resolve => setTimeout(resolve, 12));
  } finally { gl.deleteSync(sync); }
}
/** Paint reflects the street it is in: once you are 70 m from the last picture a new one is taken, one side a frame. Phones keep the first. */
let seenAt = [0, 0], taking = null;
function* newReflections(e, n) { const rt = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: false }), c = new THREE.CubeCamera(0.3, 400, rt); c.position.set(e, 1.5 + height(e, n), -n); c.coordinateSystem = renderer.coordinateSystem; c.updateCoordinateSystem(); c.updateMatrixWorld(true); seenAt = [e, n]; for (let i = 0; i < 6; i++) { const on = AIR.scrOn.value, hero = heroMover()[0]?.g, lit = hero?.visible; AIR.scrOn.value = 0; fleet.root.visible = false; if (hero) hero.visible = false; renderer.toneMapping = THREE.NoToneMapping; takeSide(rt, i, c.children[i]); renderer.toneMapping = THREE.ACESFilmicToneMapping; fleet.root.visible = true; if (hero) hero.visible = lit; AIR.scrOn.value = on; yield; } const g = new THREE.PMREMGenerator(renderer), r2 = g.fromCubemap(rt.texture, reflT); g.dispose(); rt.dispose(); reflT = r2; fleet.setEnv(r2.texture); streetGlass(); }
/** Window glass and glossy panels reflect the street they stand in, as the vehicles do. Every square and every place has its own copy of these materials, so there is one picture for good, drawn over each time: a copy that held an old, deleted one would turn black. */
function streetGlass() { if (!reflT || LEAN.on) return; const give = (m) => { if (!m || m.envMap === reflT.texture) return; if (!m.envMap) m.needsUpdate = true; m.envMap = reflT.texture; }; give(mats.glass); give(mats.panel); scene.traverse((o) => { if (o.material?.userData?.litglass && o.material.isMeshStandardMaterial) give(o.material); }); }
let reflT = null, i0 = 0; const squaresDone = [];
/** Hidden now, seen soon: made ready together with the rest. */ let figures = null; const soon = () => [figures ||= crews(scene), fleet?.root, heroMover()[0]?.g];
const heroMover = () => (play3?.me && play3.kind !== 'walk' ? [{ c: play3.me, g: play3.mover.g, mine: true }] : []), allMovers = () => [...(kalasha?.old ? kalasha.memory.movers : fleet.movers.filter((m) => !m.hidden)), ...heroMover(), ...(kambala?.memory?.movers || [])];
const wait = () => new Promise((r) => setTimeout(r, 0));
// Keep the generator's return value while giving Chrome time to paint.
async function slices(steps) {
  let last = performance.now();
  for (;;) {
    const r = steps.next();
    if (r.done) return r.value;
    if (r.value instanceof Promise) await r.value;
    if (BEHIND) { if (BEHIND.full()) await BEHIND.turn(); } else if (performance.now() - last > 32) { await wait(); last = performance.now(); }
  }
}
/** The race starts at Bunts Hostel, so there the page opens as soon as that end stands. Everything else is built while you are already there, always what comes next on the way first. Any other opening starts at the Court Road junction and builds that whole end first, except on phones: they cannot hold it all at once, so they always open this way, at the place the address asks for. */
/** ?desk: a page for working on one place (?view=xavier&desk). Only what stands within DESK metres of it is built (120, or as many as you write: &desk=600 for trying a longer street), without the crowd and the far traffic, so that it takes much less memory. Full detail otherwise. */
const desk = params.has('desk'), DESK = +params.get('desk') || 120, /** A computer sent straight to a place far from the ready-made street: what stands there first, the rest while one looks. */ direct = !LEAN.on && !BEHIND && params.has('at') && !['hold', 'all', 'now', 'bake', 'film', 'desk'].some((k) => params.has(k)), early = !params.has('now') && (desk || BEHIND || direct || LEAN.on || (params.has('race') && !params.has('at') && !params.has('view'))), at = BEHIND ? ((p) => [p.e, p.n, p.h, p.looking ? 'look' : p.kind])(BEHIND.pose()) : params.has('at') && !beyond(...params.get('at').split('_', 2).map(Number)) ? params.get('at').split('_') : undefined, PART = desk && PARTS.find((p) => p.id === params.get('view'))?.view, FIRST_AT = at ? [+at[0], +at[1]] : PART ? [PART.e, PART.n] : VIEWS[params.get('view')] ? [VIEWS[params.get('view')].e, VIEWS[params.get('view')].n] : params.has('race') ? DRIVE_OFF : [0, 0];
(async () => {
  if (!LEAN.on) { if (early) fetchReady('town'); fetchReady('traffic'); if (!desk) fetchReady('people'); }
  const live = BEHIND && setInterval(() => { const p = BEHIND.pose(); FIRST_AT[0] = p.e; FIRST_AT[1] = p.n; }, 250); // whoever drives in front is somewhere else by now
  const cloth = (LEAN.on ? early : !desk) && paintCloth(2048 * LEAN.part);
  const t0 = performance.now(); /* the first thing to see: plain blocks where the visitor will stand (src/skeleton.js) */ if (!BEHIND) { const V = VIEWS[params.get('view')], K = START_LOOK; sketch = firstPicture({ renderer, el: screen1.el, height: groundHeight, buildings: BUILDINGS, light: LEAN.on, view: at ? { e: +at[0], n: +at[1], h: +at[2] || 0 } : PART || V ? { e: FIRST_AT[0], n: FIRST_AT[1], h: ((PART || V).heading || 0) * Math.PI / 180 } : params.has('race') ? K : { from: SHOT[0][1], to: SHOT[0][2] } }); await new Promise((r) => { requestAnimationFrame(r); setTimeout(r, 120); }); }
  const mixed = mixAll(undefined, LEAN.on && early ? request('textures') : null), S = mixed.S, say = async (t) => { const progress = screen1.step(t); sketch?.step(Math.min(0.97, progress)); (stats.steps ||= []).push([t, Math.round(performance.now() - t0)]); if (BEHIND) return BEHIND.turn(); await wait(); await new Promise((r) => { requestAnimationFrame(r); setTimeout(r, 120); }); }; // a tab in the background gets no frames, so do not wait for one for ever
  await document.fonts.ready;
  const std = (s, o = {}, u = {}) => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, ...(s ? { map: s.map, normalMap: s.normalMap, roughnessMap: s.roughnessMap, roughness: 1 } : {}), ...o }); m.userData = u; if (s) for (const k of ['map', 'normalMap', 'roughnessMap']) { m[k] = s[k].clone(); m[k].repeat.set(1 / s.metres, s === S.laterite ? 1 / 2 : 1 / s.metres); m[k].needsUpdate = true; } return m; };
  const M = { laterite: std(S.laterite, {}, { macro: 0.85, streak: 0.42 }), rubble: std(S.rubble, {}, { macro: 0.7 }), coursed: std(S.coursed, {}, { macro: 0.6, streak: 0.2 }), algae: std(S.algae, {}, { macro: 0.6, streak: 0.35 }), plaster: std(S.plaster, {}, { macro: 0.34, streak: 0.07 }), conc: std(S.plaster, {}, { macro: 0.8 }), paver: std(S.paver, {}, { macro: 0.6 }), chequer: std(S.chequer, {}, { macro: 0.55 }), flag: std(S.flag, {}, { macro: 0.55 }), cobble: std(S.cobble, {}, { macro: 0.5 }), tile: std(S.tile, {}, { macro: 0.7 }), sheet: std(S.sheet, {}, { macro: 0.7, streak: 0.12 }), bark: std(S.bark, {}, { macro: 0.5 }), wood: std(S.bark, {}, { macro: 0.4 }),
    clad: std(S.plaster, { roughness: 0.55, metalness: 0.35 }, { macro: 0.35 }), paint: std(null, { roughness: 0.62 }, { macro: 0.3 }), metal: std(null, { roughness: 0.55, metalness: 0.45 }, { macro: 0.5 }), dark: std(null, { roughness: 0.85 }), acp: std(null, { roughness: 0.46, metalness: 0.12 }, { macro: 0.16 }), panel: std(null, { roughness: 0.14, metalness: 0.08, envMapIntensity: 1.05 }, { macro: 0.22 }), glass: std(null, { roughness: 0.07, metalness: 0.25, envMapIntensity: 1.35 }, { litglass: true }),
    /* the hill at Kapikad (src/places/anegundi3/earth.js): its laterite is brown-red there, its old stones brown */ hillstone: std(S.laterite, { color: new THREE.Color().setRGB(1.78, 1.5, 1.34) }, { macro: 0.5, streak: 0.18 }), hillcourse: std(S.coursed, { color: new THREE.Color().setRGB(1.7, 1.46, 1.26) }, { macro: 0.5, streak: 0.18 }),
    /* boards far off: one colour each, and that colour shines at night */ lit: std(null, { roughness: 0.6, emissive: '#ffffff', emissiveIntensity: 0 }, { key: 'lit', patch: (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance*=vColor.rgb;'); } }) };
  M.tar = std(S.asphalt, { roughness: 0.95 }, { macro: 0.5 }); /* the asphalt on the decks of the flyover at Kuntikan: the same stones as in the roads on the ground */
  M.tile.map.repeat.set(0.5, 0.5); mats = M;
  /** The Court Road junction, the part that was made first and by hand. */
  const junction = [['Laying the ground', (G) => groundSteps(G, S)], ['Stacking laterite', (G) => wallSteps(G, M)], ['Raising the buildings', (G) => buildingSteps(G, M)], ['Growing the banyan', function* (G) { yield* plantSteps(G, M); stats.leaves = gatherLeaves(G); }], ['Stringing the wires', (G) => streetSteps(G, M)]];
  if (!early) for (const [t, f] of junction) { await say(t); for (const _ of f(scene)) void _; }
  const patches = {};
  async function piece(name, decode) {
    if (!LEAN.on || !early) return;
    try {
      const bytes = await request(name);
      return bytes && decode(bytes);
    } catch { return null; }
  }
  const receive = name => piece(name, readStreets).then(p => Object.assign(patches, p));
  const heights = await piece('heights', readHeights) || {};
  const farther = () => Promise.all([receive('streets-road'), piece('heights-road', readHeights).then(h => Object.assign(heights, h))]);
  let further;
  if (LEAN.on && early && FIRST_AT[0] < 160) await (further = farther());
  const townFile = LEAN.on || !early ? null : await readyTown(); if (townFile) giveSquares(townFile.squares);
  let prepared = LEAN.on ? null : await readyTraffic(); // 9 to 13 seconds of work, out of a file
  if (LEAN.on && early) {
    acceptVehicles(await request('vehicles'));
    const bytes = await request('traffic');
    if (bytes) try { prepared = restoreTraffic(bytes); } catch { /* use the original simulation */ }
  }
  for (const [t, f] of [['Filling in the town', async () => { if (LEAN.on && early) await slices(farSteps(scene, await piece('town', readTown), heights.far)); else if (BEHIND) await slices(farSteps(scene, townFile || undefined)); else buildFar(scene); }], ['Letting the traffic in', async () => {
    const defer = (LEAN.on || BEHIND) && early;
    if (cloth) await cloth;
    fleet = buildFleet(scene, { prepared, defer, height, soft, EDGE, LAMPS: LAMPS_ALL, near: early ? [...FIRST_AT, 110] : null });
    if (defer) await slices(fleet.later(() => FIRST_AT[0], () => FIRST_AT[1], 110));
    if (BEHIND) await slices(settleSteps(fleet.root)); else settleAll(fleet.root);
  }], ['Scattering leaves', async () => {
    const o = { scene, height, edges: litterEdges(), trees: SHADE_TREES, movers: allMovers };
    litter = LEAN.on || BEHIND ? await slices(litterSteps(o)) : buildLitter(o);
  }]]) { await say(t); await f(); }
  if (!early) { await say('Separating touching surfaces'); const t = performance.now(), a = coplanar(solids(scene)); coplanar(solids(scene)); stats.zfound = a.pairs; stats.zmoved = a.moved; stats.zms = Math.round(performance.now() - t); }
  // ---- the routes: ground tiles and squares of buildings, nearest first
  const begin = [[0, 0], STAND, ...(at ? [[+at[0], +at[1]]] : [])], line = []; let way = null;
  /** What is built next follows the way ahead: Court Road, or the route chosen for the race. */
  const follow = (P) => { way = P; line.length = 0; for (let s = way.nearest(...DRIVE_OFF).s - 40; s < way.nearest(FINISH[0], FINISH[1]).s + 40; s += 30) line.push([...way.at(s).slice(0, 2), s]); }; follow(fleet.T.paths[params.get('route') === 'pvs' && !LEAN.on ? 'thru' : 'climb']);
  /** How far away a place still is. In the race: along the way ahead of you, so what you reach first is built first; what lies behind counts as far. */
  const off = (q) => { if (direct && play3?.me) return Math.hypot(q.e - play3.me.e, q.n - play3.me.n); if (desk || direct || BEHIND?.stats && !BEHIND.stats.swap) return Math.hypot(q.e - FIRST_AT[0], q.n - FIRST_AT[1]); if (!early) return Math.min(...begin.map(([e, n]) => Math.hypot(q.e - e, q.n - n))); const me = play3?.me, [e0, n0] = me ? [me.e, me.n] : FIRST_AT, s0 = way.nearest(e0, n0).s; let d = Math.hypot(q.e - e0, q.n - n0); for (const [e, n, s] of line) d = Math.min(d, Math.hypot(q.e - e, q.n - n) + (s < s0 ? 200 : (s - s0) * 0.7)); return d; };
  const bare = new Set(TILES), tileAt = (t) => ({ e: t.e0 + TILE / 2, n: t.n0 + TILE / 2 }), lay = function* (t) { bare.delete(t); yield* tileSteps(scene, S, t, LEAN.part, heights[t.i + ',' + t.j]); trim(scene.children[scene.children.length - 1]); yield null; };
  /* What lies within sight of the beginning now, the rest while one moves (floor, streets), as the race always did: the mapped city has over a thousand of these pieces. Only for a film (?hold) and for tests is all of it laid first. */
  { const some = !early && !LEAN.on && !['all', 'now', 'bake', 'hold'].some((k) => params.has(k)) && typeof DecompressionStream === 'function', t = performance.now(), T = TILES.map((q) => [Math.min(...(early ? [FIRST_AT] : some ? [...begin, FIRST_AT] : [[-40, -40]]).map(([e, n]) => Math.hypot(q.e0 + TILE / 2 - e, q.n0 + TILE / 2 - n))), q]).filter(([d]) => (some ? d < 330 : !early || d < Math.max(200, desk ? DESK + 80 : 0))).sort((a, b) => a[0] - b[0]); let i = 0; for (const [, q] of T) { if (i++ % 8 === 0) await say('Laying the roads'); if (LEAN.on || BEHIND) await slices(lay(q)); else for (const _ of lay(q)) void _; } stats.tiles = Math.round(performance.now() - t); }
  // Squares near the start are finished before the curtain goes up. The rest, and then the people, follow while you are already looking. ?now builds all of it first.
  const reach = params.has('now') ? 1e9 : early ? 125 : 190; let next = 0, corner = early;
  /** New things in a scene that is already on screen: as many leaves and thin parts as the level of detail allows, walls that stop you, and no drawings kept that the graphics card has. It stays hidden until all of that is done: a shape that is drawn and then rewritten would leave its first copy on the graphics card for good. */
  const settleIn = function* (root, own = false /* its walls are not in the file: scripts/bake-walls.mjs does not reach Surathkal */) { settleAll(root); trim(root); if (env) { root.traverse((m) => { if (m.userData.leaves) m.count = Math.round(m.userData.leaves * Q.leaves); }); yield null; fine.add(root); yield null; } if (walls && play3 && !own) play3.grid.know(root); else if (play3) yield* play3.grid.fill(root); if (opened) yield* admit(root, { renderer, scene, camera }); root.visible = true; improved?.came(root); };
  const apart = function* (root, beside = []) { const L = solids(root), zone = beside.length ? new THREE.Box3().setFromObject(root).expandByScalar(0.1) : null; for (const o of beside) for (const q of solids(o)) L.push({ ...q, fixed: true }); for (let k = 0; k < (zone ? 5 : 3); k++) { let r; for (const c = coplanarSteps(L, { zone }); !(r = c.next()).done;) yield null; if (!r.value.moved) break; } }; // a lifted board may land on the next one, so look again. beside: finished parts it touches (they stay as they are)
  function* corners() { corner = false; const G = new THREE.Group(); for (const [, f] of junction) { yield* f(G); yield null; } yield* apart(G); forScene(renderer, () => renderer.compile(G, camera, scene)); for (const t = performance.now(); performance.now() - t < 400;) yield null; for (const c of [...G.children]) { c.visible = false; scene.add(c); yield null; yield* settleIn(c); } }
  function* before(q) { if (corner && off({ e: -20, n: -20 }) <= off(q) + 40) yield* corners(); for (const t of [...bare]) { const c = tileAt(t); if (bare.has(t) && Math.abs(c.e - q.e) < 110 && Math.abs(c.n - q.n) < 110) yield* lay(t); } }
  // Phones have the walls of the whole route from a file, so they only ever build what is near; without it (an old browser) every square has to be built once.
  // Computers have them too, and see the squares far off in their light version (src/places/light/street, made by scripts/bake-light.mjs streets). ?all builds every square in full and keeps it, for films and for making things from the whole city.
  const part = !desk && !['all', 'now', 'bake'].some((k) => params.has(k)), walls = (LEAN.on || part) && typeof DecompressionStream === 'function' ? await import('./places/walls.data.js').then((m) => m.default).catch(() => null) : null, NEAR = 200, AWAY = 290;
  let roadModels;
  /* Every kind of vehicle hangs in one group: looking through all of it after each new one took 18 s of a drive (29 Dec 2026). */ const settled = new WeakSet(); let hung = 0;
  function* cars() {
    if (LEAN.on && !roadModels) roadModels = request('vehicles-road').then(acceptVehicles);
    const at = (k) => () => (play3?.me || { e: FIRST_AT[0], n: FIRST_AT[1] })[k]; for (const r of fleet.later(at('e'), at('n'), LEAN.on && walls ? 240 : undefined)) { if (r && ++hung % 40 === 0) yield* settleSteps(r, settled); yield null; } yield* settleSteps(fleet.root, settled); stats.cars = Math.round(performance.now() - t0); }
  // A phone cannot hold the whole route. There every square is built once, so that its walls are known to people and vehicles, but only the squares around the camera stay. The others come back when you get near.
  const shelf = LEAN.on || walls ? new Set() : null, strings = shelf ? new Set() : null, light = new Map(), nameOf = (q) => `${q.i}_${q.j}`, show = (q, full) => { const L = light.get(nameOf(q)); if (L) L.visible = !full; }, away = (q) => Math.hypot(q.e - camera.position.x, q.n + camera.position.z), here = (q) => (south || !southRow(q.j)) && (mall || !mallSquare(q.i, q.j)) && (east || !eastCol(q.i, q.j)) && (play3 ? Math.min(away(q), lead(q)) : off(q)) < NEAR, /** The same from the place one reaches in the next seconds: driving fast, streets ahead begin to be built earlier. */ lead = (q) => { const m = play3?.me; if (LEAN.on || !m || !moving()) return 1e9; const d = Math.max(-90, Math.min(90, m.v * 6)); return Math.hypot(q.e - m.e - Math.sin(m.h) * d, q.n - m.n - Math.cos(m.h) * d); };
  // What only the south needs comes when somebody gets near it, and at once where every square is built or the visit starts there.
  let west = null, westIn = false, moreIn = false; const westWalls = () => (west ||= import('./places/walls.west.js').then((m) => play3.grid.load(m.default, scene)).then(() => { westIn = true; }).catch(() => { setTimeout(() => { west = null; }, 5000); })); // the walls of State Bank, when somebody comes near
  let south = null, coming = null; const getSouth = () => (coming ||= import('./places/south.js').then(async (m) => { addModels(m.MODELS); if (BEHIND) await slices(m.pieceSteps()); south = m; }).catch(() => { setTimeout(() => { coming = null; }, 5000); })), southWait = function* () { for (const C = coming; C && C === coming && !south && bg.jobs.length < 2;) yield null; } /* it makes way for any other work: on a slow line the streets by City Centre come all the same */; if (!LEAN.on && (!shelf || southSoon(FIRST_AT[1]))) { await getSouth(); }
  let mall = null, onWay = null; const getMall = () => (onWay ||= import('./places/mgroad.mall.build.js').then((m) => { addModels(m.MODELS); mall = m; }).catch(() => { setTimeout(() => { onWay = null; }, 5000); })), mallWait = function* () { for (const C = onWay; C && C === onWay && !mall && bg.jobs.length < 2;) yield null; }; if (!LEAN.on && (!shelf || mallSoon(...FIRST_AT))) await getMall(); // the same for the houses between Lalbagh and the mall
  let east = null, fetching = null; const getEast = () => (fetching ||= import('./places/balmatta.east.js').then((m) => { addModels(m.MODELS); east = m; }).catch(() => { setTimeout(() => { fetching = null; }, 5000); })); if (!LEAN.on && (!shelf || eastSoon(...FIRST_AT))) await getEast(); // and for Balmatta Road east of Jyoti Circle
  const shelve = (q) => { fine?.drop(q.root); improved?.left(q.root); const gone = release(q.root); for (let i = BOARDS.length; i--;) if (gone.has(BOARDS[i].m)) BOARDS.splice(i, 1); const i = squaresDone.indexOf(q); if (i >= 0) squaresDone.splice(i, 1); shelf.add(q.square); show(q.square, false); };
  /** The light versions of all squares that are not there in full. One that cannot be fetched is simply not seen until you come near. */
  function* lights(got) { for (const [name, data, X] of got) { let root = null; for (const g of X.build(data, M, `light-${name}`)) { if (g) root = g; yield null; } settleAll(root); root.traverse((m) => { if (m.material?.userData.key === 'lit') { BOARDS.push({ m: m.material, k: 0.62 }); m.renderOrder = 2; } }); light.set(name, root); if (opened) yield* admit(root, { renderer, scene, camera }); scene.add(root); improved?.came(root); root.visible = !squaresDone.some((q) => nameOf(q.square) === name); yield null; } }
  if (LEAN.on && early) await receive('streets');
  function* finish(q) {
    if (LEAN.on && q.square && patches[nameOf(q.square)] && finishStreet(solids(q.root), patches[nameOf(q.square)])) {
      (stats.preparedStreets ||= []).push(nameOf(q.square));
      return;
    }
    yield* apart(q.root);
  }
  /** What lies ahead of the camera comes before what lies behind it: at 90 m and more a square right behind counts as 90 m further away. */
  const ahead = (q) => { const d = away(q), m = camera.matrixWorld.elements, l = Math.hypot(m[8], m[10]) || 1, c = d > 1 ? (-(q.e - camera.position.x) * m[8] + (q.n + camera.position.z) * m[10]) / d / l : 1; return d + Math.min(d, 90) * (1 - c) / 2; };
  /** Work for the whole city at once, half a minute and more on a computer: houses and ground close by do not wait for it. */ const SLOW = ['people', 'lamplight'];
  function* refill() { for (const q of buildRoute(scene, M, { off: LEAN.on ? away : ahead, left: shelf, within: here, strings, before: walls ? before : null })) { if (!q) { yield null; continue; } q.root.visible = false; yield* finish(q); if (q.square) squaresDone.push(q); yield* settleIn(q.root, !!q.square && farOut(q.e, q.n)); if (q.square) show(q.square, true); } }
  if (shelf) keepNear = () => {
    if (!LEAN.on) rush = !race?.on && bg.busy && ([...shelf].some((q) => away(q) < 160 && here(q)) || [...bare].some((t) => away(tileAt(t)) < 130)) ? (moving() ? 10 : 40) : 0;
    if (LEAN.on && !further && camera.position.x < 260) further = farther();
    for (const q of [...squaresDone]) if (away(q) > AWAY && !here(q)) shelve(q); if (bg.jobs.some((j) => j.name !== 'south' && j.name !== 'mall' && (LEAN.on || !SLOW.includes(j.name)))) return; for (const q of shelf) if (here(q)) { bg.before(SLOW, 'squares', refill()); return; } if (!LEAN.on && floor().length) { bg.before(SLOW, 'ground', ground()); return; } if (!walls || !LEAN.on) return; const e = camera.position.x, n = -camera.position.z; if (corner && away({ e: -20, n: -20 }) < NEAR) bg.add('junction', corners()); else if (fleet.waits(e, n, 170)) bg.add('cars', cars()); else if (floor().length) bg.add('ground', ground()); };
  // Somebody comes down from the map of the whole city: what stands within 70 m of there goes before all other work.
  standsAt = (() => { let at = '', need = [], land = []; return (e, n, plain = false /* the plain version of a big place will do */) => {
    if (at !== `${e},${n}`) { at = `${e},${n}`; const by = (q, half, r) => Math.hypot(Math.max(0, Math.abs(q.e - e) - half), Math.max(0, Math.abs(q.n - n) - half)) < r; need = squares().filter((q) => by(q, CELL / 2, 70)).map(nameOf); land = TILES.filter((t) => by(tileAt(t), TILE / 2, 110)); tidy = 1; }
    const up = new Set(squaresDone.filter((q) => q.square && q.root.visible).map((q) => nameOf(q.square))), parts = [...need.map((k) => [up.has(k), 3]), ...land.map((t) => [!bare.has(t), 1])]; if (!LEAN.on) for (const [asked, there] of [[southSoon(n), south], [mallSoon(e, n), mall], [eastSoon(e, n), east], [walls && westSoon(n), westIn], [walls && wallsFor(e, n) > 1 && !farOut(e, n), moreIn]]) if (asked) parts.push([!!there, 2]);
    if (!LEAN.on && places && !plain) { const full = new Map(places.state().map((s) => [s.id, s.full])); for (const p of PARTS) if (!p.inside && !p.street && metresTo(p, e, n) < 45) parts.push([full.get(p.id), 4]); } // the big places, of which only the plain version is seen from far
    if (need.every((k) => up.has(k)) && AIR.night.value > 0.02) { north?.(); parts.push([!bg.jobs.some((j) => j.name === 'lamps'), 2]); } /* no road that lies dark under burning lamps */
    if (!bg.jobs.some((j) => j.name === 'down')) { if (land.some((t) => bare.has(t))) bg.first('down', (function* () { for (const t of land) if (bare.has(t)) yield* lay(t); })()); else if (need.some((k) => !up.has(k)) && shelf && [...shelf].some((q) => here(q))) bg.first('down', refill()); }
    const all = parts.reduce((s, [, w]) => s + w, 0); return all ? parts.reduce((s, [ok, w]) => s + (ok ? w : 0), 0) / all : 1; }; })();
  /* From a roof or a hill one sees further: on computers the ground is then laid further out, the nearest first. */ const reachOf = () => (LEAN.on ? 330 : Math.min(1600, 330 + 8 * Math.max(0, camera.position.y - groundHeight(camera.position.x, -camera.position.z) - 12))), byNear = (a, b) => away(tileAt(a)) - away(tileAt(b)), floor = () => { const r = reachOf(), L = [...bare].filter((t) => away(tileAt(t)) < r); return LEAN.on ? L : L.sort(byNear); }, ground = function* () { for (const t of floor()) yield* lay(t); };
  function* streets() { yield* squareSteps(); const left = new Set(squares()); if (walls) for (const q of left) if (!here(q)) { left.delete(q); shelf.add(q); } if (desk) for (const q of left) if (off(q) > DESK) left.delete(q); for (const q of buildRoute(scene, M, { off, before, strings, left })) { if (!q) { yield null; continue; } q.root.visible = false; if (shelf && play3 && q.square && !here(q)) { yield* play3.grid.fill(q.root); shelve(q); yield q; continue; } if (q.strings) { yield* settleIn(q.root); continue; } yield* finish(q); squaresDone.push(q); yield* settleIn(q.root, !!q.square && farOut(q.e, q.n)); yield q; if (!desk && fleet.missing && q.off > (BEHIND ? Math.max(reach, 70 + CELL) : reach)) yield* cars(); /* behind the ready-made street first everything the swap waits for */ } if (desk) return; if (walls && fleet.missing) yield* cars(); if (walls && LEAN.on) return; if (corner) yield* corners(); for (const t of LEAN.on ? [...bare] : [...bare].sort(byNear)) { yield null; if (bare.has(t) && (!shelf || (wallsFor(tileAt(t).e, tileAt(t).n) && !southTile(tileAt(t).e, tileAt(t).n) && !eastTile(tileAt(t).e, tileAt(t).n) && !northTile(tileAt(t).e, tileAt(t).n)))) yield* lay(t); } /* ground nobody gets to yet waits until somebody can see it */ }
  bg.add('streets', streets(), { each: (q) => { next = q.off; } });
  { const t = performance.now(); let k = -1; await bg.run(() => next > reach, async () => { if (BEHIND) await BEHIND.turn(); else if (LEAN.on) await wait(); if (squaresDone.length !== k) { k = squaresDone.length; if (k % 2 === 0) await say('Building along the road'); } }, BEHIND ? () => BEHIND.full() : undefined); stats.route = Math.round(performance.now() - t); stats.first = squaresDone.length; }
  if (shelf && !LEAN.on) { await say('Drawing the distance'); const { streets: get } = await import('./places/light/streets.js'), mid = (f) => (i, j) => f((i + 0.5) * CELL, (j + 0.5) * CELL), there = new Set(squares().map(nameOf)), late = mid(southSquare), upper = mid(northSquare), stands = (i, j) => there.has(`${i}_${j}`) /* a version of the page can leave streets out */; bg.add('light', lights(await get((i, j) => stands(i, j) && !late(i, j) && !upper(i, j) && !eastCol(i, j)))); { const near = keepNear; let asked = false, above = false, waited = false, waited2 = false, right = false; keepNear = () => { const e = camera.position.x, n = -camera.position.z; if (!coming && southSoon(n)) { getSouth(); if (!waited) { waited = true; bg.add('south', southWait()); } } if (!onWay && mallSoon(e, n)) { getMall(); if (!waited2) { waited2 = true; bg.add('mall', mallWait()); } } if (play3 && !west && westSoon(n)) westWalls(); if (!fetching && eastSoon(e, n)) getEast(); near(); if (!right && nearEast(e, n)) { right = true; get((i, j) => stands(i, j) && !late(i, j) && eastCol(i, j)).then((L) => bg.before(SLOW, 'light', lights(L))); } if (!asked && nearSouth(n)) { asked = true; get((i, j) => stands(i, j) && late(i, j)).then((L) => bg.before(SLOW, 'light', lights(L))); } if (!above && nearNorth(e, n)) { above = true; get((i, j) => stands(i, j) && upper(i, j)).then((L) => bg.before(SLOW, 'light', lights(L))); } }; } bg.add('strings', (function* () { for (const g of hang(scene, M, strings)) { if (g) yield* settleIn(g); else yield null; } })()); }
  crash = buildCrash({ scene, height, fleet, few: Q.base === 'phone', sound, people: () => people });
  if (params.get('placards') !== '0') import('./contributors/placards.js').then((m) => { thanks = m.placards(scene, height); }), import('./contributors/here.js').then((m) => { named = m; signed = m.signature(ui.el.querySelector('.u-by span')); });
  let firstAuto;
  let told = -99; play3 = buildPlay({ far: backFar, decks: DECKS, storeys: () => storeys, mound: (e, n) => (kalasha?.old ? kalasha.rise(e, n) : mound(e, n)), alone: () => !!kalasha?.old, crash, onBack: backToRoad, onStuck: () => { if (home?.on || home?.pushing) return; /* at the edge the way back says what happens */ const ask = document.getElementById('lift-ask'); if (!race?.on && !(ask && ask.style.display !== 'none') /* a shut lift door says itself what to do */) hint(ui.el.dataset.input === 'touch' ? 'Stuck? The round arrow puts you back on the road' : 'Stuck? Press R to get back on the road'); }, room: (e, n, how, level) => room(e, n, how, how === 'walk' ? !race?.on || !!race.course.free : null, level) /* a race keeps to the roads, unless it is a free one */, onFence: () => { if (park?.riding) return; home?.held(); const t = clock.uTime.value; if (home?.on) return; if (t - told > 12) { told = t; hint(LEAN.on ? 'On phones the open streets end here. On a computer more of them are open' : 'This road is not built yet. Turn back to stay on the route'); } }, scene, camera, input: ui.controls, height, fleet, now: () => clock.uTime.value, heroes: { auto: () => firstAuto || heroAuto(), car: heroCar, bus: heroBus, ...Object.fromEntries([...LARGE, ...Object.keys(CAR_INSIDES)].map((k) => [k, () => plain(k)])) }, inside: (k) => (CAR_INSIDES[k] ? CAR_INSIDES[k]() : LEAN.on || !LARGE.includes(k) ? null : INSIDES[k]()) /* fetched when somebody first gets in, never on phones */, starts: { walk: { e: STAND[0], n: STAND[1], h: 3.75 }, car: { path: 'climb', at: DRIVE_OFF }, auto: { path: 'climb', at: DRIVE_OFF }, bus: { path: 'west', at: DRIVE_OFF }, ...Object.fromEntries(LARGE.map((k) => [k, { path: k === 'truck' ? 'west' : 'climb', at: DRIVE_OFF }])) }, onHero: (g) => fleet.setEnv(fleet.env), onLeave: free, onNote: hint }); play3.grid.extra = (e, n) => improved?.wall?.(e, n) || kambala?.wall(e, n) || kalasha?.wall(e, n) || 0; // pillars of an imagined line, the crowd of a remembered race: only while they are switched on
    play3.grid.gone = (e, n) => !!kalasha?.free(e, n); // and today's pillars are not, while somebody sees Pumpwell as it was before them
  const moreWalls = () => import('./places/walls.more.js').then((m) => play3.grid.load(m.default, scene)).catch(() => {}).then(() => { moreIn = true; }); // the streets only computers have; a start on the route of the phones does not wait for them
  if (walls) { await play3.grid.load(walls, scene); if (!LEAN.on && wallsFor(...FIRST_AT) !== 1) await moreWalls(); if (!LEAN.on && westSoon(FIRST_AT[1])) await westWalls(); }
  if (!desk) bg.add('people', (function* () { stats.streets = Math.round(performance.now() - t0); const enter = (root) => admit(root, { renderer, scene, camera }); const q = yield* joinSteps(scene, { enter: opened ? enter : null, height, fleet, detail: Q.base, grid: play3.grid, ready: LEAN.on ? null : readyPeople(), player: () => (play3.kind === 'walk' ? play3.me : null) }); q.setAmount(Q.people ? 1 : 0); people = q; fine?.add(scene); })(), { end: () => { stats.whole = Math.round(performance.now() - t0); } });
  if (params.has('now')) { await say('Letting people out'); await bg.run(); }
  let raceLamps = () => {}; { const el = document.createElement('div'); el.className = 'town-get'; document.body.append(el); town = buildSwap({ scene, play: play3, fleet, height, el, icon, quiet: true, now: () => clock.uTime.value, fetch: (v) => home.fetch(v) }); home = buildWayHome({ play: play3, town, traffic: fleet.T, hint, back: () => play3.respawn() }); } race = buildRace({ elsewhere: (id, k) => { if (!params.has('desk')) return false; location.search = `?race=${k}&route=${id}`; return true; } /* a page for one place (?desk) has no streets for a race: open the whole city with it */, onStart: () => town.stop(), route: params.get('route'), onRoute: (C) => { if (C.free) openPlaces?.(); else follow(C.P); }, enter: go, playing: () => mode === 'play', touch: () => ui.el.dataset.input === 'touch', onSignal: (n) => sound.chime(n), onFresh: () => crash.repair(), lamps: (L) => raceLamps(L), scene, play: play3, fleet, height, icon, onEnd: () => { ui.controls.cancel(); fleet.setTraffic(Q.flow); } });
  env = buildEnv({ scene, camera, renderer, sun, sky, height: soft, lamps: LAMPS_ALL, fleet, boards: () => BOARDS, extra: heroMover, cycles: () => improved?.cycles?.lamps || [], inside: () => play3?.view === 'in', blocked: (e, n, ce, cn) => play3.grid.between(e, n, ce, cn), capture: () => { taking = null; fleet.setEnv(reflections(camera.position.x, 1.5, -camera.position.z)); streetGlass(); } }); rain = buildRain({ scene, camera, renderer, height, movers: allMovers, hero: () => heroMover()[0], inside: () => play3?.kind !== 'walk' && play3?.view === 'in', roofs: () => [...fleet.movers.filter((m) => !m.hidden && !m.c.out && !m.c.two).map((m) => m.g), ...fleet.lodded, ...heroMover().map((m) => m.g)],
    halls: () => south?.STAND_ROOFS,
    trains: () => improved?.layer?.metro ? improved.layer.lines[improved.layer.state.metro]?.models : improved?.layer?.trams?.models,
    underground: () => improved?.below?.inside });
  if (!LEAN.on) park = kadriPark({ scene, sound, camera, hour: () => env?.st.hour ?? 12, setHour: (hour) => air({ hour }), play: () => (mode === 'play' && !race?.on && !race?.asking ? play3 : null) }); fine = new Fine(camera).add(scene); if (!LEAN.on && !['all', 'now', 'bake'].some((k) => params.has(k))) faraway = new Faraway(camera, scene); const lampBox = [-590, 420, -680, 210], lampMap = new LampMap({ box: lampBox, samples: BEHIND ? await slices(lampGround(lampBox, height)) : !improved && !campus ? heights.lamps : null, ground: height, walls: BUILDINGS, cell: Q.base === 'phone' ? 2 : 1 }); if (BEHIND) await slices(lampMap.add(env.heads)); else for (const _ of lampMap.add(env.heads)) void _;
  { let lit = []; raceLamps = (L) => { for (const h of lit) { const i = env.heads.indexOf(h); if (i >= 0) env.heads.splice(i, 1); } env.heads.push(...L); lit = L; for (const h of L) lampMap.done.add(h); /* never for good, even if a place lights its own lamps first */ bg.add('lamplight', lampMap.guests(L)); }; } // lanterns of a race: they burn only as long as it lasts
  bg.add('lamplight', (function* () { yield* lampMap.add(env.heads); })()); if (!LEAN.on) north = northLight({ main: lampMap, heads: () => env.heads, camera, bg, ground: height, walls: BUILDINGS, roofs: DECKS?.roofs, hurry: () => !!arrival?.to });
  if (!LEAN.on) { const up = north; let life = null; north = () => { up(); if (!south) return; life ||= south.southLife({ scene, camera, bg, height, walls: BUILDINGS, grid: play3.grid, main: lampMap, heads: () => env.heads, traffic: () => fleet?.T, on: () => Q.people !== false && !!Q.people, signals: SOUTH ? { SIGNALS, ROUND, stands: (e, n) => squaresDone.some((q) => q.root.visible && q.square?.i === Math.floor(e / CELL) && q.square.j === Math.floor(n / CELL)) } : null }); life(); }; } // lamplight, signals, sellers and passers-by round Hampankatta, the clock tower and State Bank
  if (!LEAN.on && GAPS.length) { const up = north, gap = gapLight({ heads: () => env.heads, camera, bg, ground: height, walls: BUILDINGS, roofs: DECKS?.roofs }); north = () => { gap.before(); up(); gap.after(); }; } // streets that lie between the light maps
  if (!LEAN.on) { const up = north; north = () => (kalasha ? kalasha.lit(up) : up()); } // the old Kalasha circle after dark
  if (!LEAN.on) { const up = north; let lamps = null; north = () => { up(); if (!mall || !fleet?.T) return; (lamps ||= mall.mallSignals({ scene, traffic: fleet.T, ROUND, stands: (e, n) => squaresDone.some((q) => q.root.visible && q.square?.i === Math.floor(e / CELL) && q.square.j === Math.floor(n / CELL)) }))(); }; } // signals at Lalbagh and at the mall
  if (!LEAN.on) { const up = north; let life = null; north = () => { up(); if (east) life ||= east.eastLife({ scene }); }; } // land beyond Collector's Gate Circle
  resize(); air({ hour: +(params.get('hour') || 15.4), sky: params.has('sky') ? +params.get('sky') : skyOf(+(params.get('rain') || 0)) }, true); setDetail({}); await say('Mixing the last textures'); await mixed.ready; if (BEHIND) await slices(settleSteps(scene)); else settleAll(scene); env.update(0.016, focus); if (phoneRace) await say('Drawing reflections');
  const warm = phoneRace ? async () => {
    if (['', 'auto'].includes(params.get('race'))) firstAuto = await slices(heroAutoSteps());
  } : null;
  if (BEHIND && ['auto', 'ride'].includes(BEHIND.pose().kind)) firstAuto = await slices(heroAutoSteps());
  const [e, n] = early ? FIRST_AT : [0, 0];
  /* Behind the street only the sky is taken: the houses round about follow, one side in a picture, just before it is seen (src/handover.js). */ /* The regular page does the same: once with the sky alone, so that all programs can be made side by side, then with the houses. */ let warmUp = null; const twice = !LEAN.on && !BEHIND && !params.has('bake'), unlit = BEHIND || twice ? scene.children.filter((c) => c.visible && c !== sky && !c.isLight) : []; for (const c of unlit) c.visible = false;
  const reflection = (LEAN.on || BEHIND) && early ? await slices(reflectionSteps(e, 1.5, n, warm)) : reflections(e, 1.5, n);
  for (const c of unlit) c.visible = true; 
  fleet.setEnv(reflection); streetGlass();
  if (phoneRace) await submitted();
  await say('Compiling light');
  clock.uT.value = 1e3;
  if (twice) {
    const { warm: ready } = await import('./handover.js'); let t = performance.now(); const known = new WeakSet(), quick = { turn: async () => { await wait(); t = performance.now(); }, full: () => performance.now() - t > 30 };
    warmUp = async () => { const a = performance.now(), w = await ready({ curtain: true, B: quick, renderer, scene, camera, target: first.rt, passes: composer.passes, known, extra: soon }); (stats.warms ||= []).push([w.things, w.kinds, Math.round(performance.now() - a)]); return w; }; await warmUp(); const seen = reflections(e, 1.5, n); fleet.setEnv(seen); streetGlass(); reflection.dispose?.();
  } else if (!BEHIND) await forScene(renderer, () => renderer.compileAsync(scene, camera));
  if (phoneRace) await submitted();
  if (!LEAN.on && !direct) stats.load = Math.round(performance.now() - t0); if (walls && !LEAN.on && wallsFor(...FIRST_AT) === 1) moreWalls();
  // The big places that come and go: only on computers, and in a race only when it is one without a fixed line. Which: src/places/parts.js, when: src/nearby.js.
  openPlaces = () => { if (LEAN.on || places) return; openPlaces = null;
    for (const p of PARTS) VIEWS[p.id] = p.view; const asked = params.get('view'), base = { ...M, soil: std(S.soil), verge: std(S.verge) }, mats = { ...base }, seen = new Set(), ready = (C) => () => { if (!lifts.includes(C.lift)) lifts[C.OVER ? 'unshift' : 'push'](C.lift); campus = { lift: (e, n) => { for (const l of lifts) { const v = l(e, n); if (v) return v; } return 0; } }; soft.forget(); play3?.grid.forget(); }, lifts = [] /* each place knows the ground it stands on; several are open at once, and one that lies over another (OVER) is asked first */, shone = new Set(), shine = (C, p) => { if (shone.has(p.id)) return; shone.add(p.id); const E = p.on.map((q) => q[0]), N = p.on.map((q) => q[1]), r = p.r + 20; if (C.LAMPS) env.addLamps(C.LAMPS); bg.add('lamplight', (function* () { yield* lampMap.level([Math.min(...E) - r, Math.max(...E) + r, Math.min(...N) - r, Math.max(...N) + r], height); yield* lampMap.add(env.heads); })()); } /* street lamps and lit boards that come with a place light the ground from then on */, count = (root) => { let n = 0; root.traverse((m) => { if (m.isMesh) n += (m.geometry.userData.whole || m.geometry.index?.array || { length: m.geometry.attributes.position.count }).length / 3 * (m.userData.leaves || (m.isInstancedMesh ? m.count : 1)); }); return Math.round(n); };
    const near = keepNear; if (!params.has('bake')) { places = nearby(PARTS, { asked, most: () => (Q.base === 'full' && !LEAN.on ? ALL : undefined), racing: () => race.on && !race.course.free, free: () => (!race.on || race.course.free) && (arrival?.to ? !bg.jobs.some((j) => ['down', 'lamps', 'place'].includes(j.name)) : !bg.busy), at: () => (mode !== 'film' || arrival?.to) && [camera.position.x, -camera.position.z],
      build: async (p, end) => { const t = performance.now(), again = seen.has(p.id); let root = null; try { const [C, code] = await Promise.all([p.join(), p.load()]);
        bg[arrival?.to ? 'first' : 'add']('place', C.buildPart(p, code, scene, mats, { apart, settleIn: function* (g) { if (again) play3.grid.know(g); yield* settleIn(g, true); }, ready: ready(C) }), { each: (g) => { root = g; }, end: () => { (stats.campus ||= {})[p.id] = Math.round(performance.now() - t); seen.add(p.id); end(root, root ? count(root) : 0); if (!root) return; shine(C, p); if (C.floors) storeys = C.floors(storeys); if (again) { storeys?.again?.(p.id); return; } if (asked === p.id && mode !== 'play') setView(p.id); } }); } catch (e) { console.error(e); end(null); } },
      lighten: async (p, end) => { const t = performance.now(); let root = null; try { const [C, X] = await Promise.all([p.join(), import('./light.js')]), data = await X.read(p.light); bg.add('light', (function* () { for (const g of X.build(data, base, `light-${p.id}`)) { if (g) root = g; yield null; } settleAll(root); yield* C.ground(scene, p.id, ready(C)); scene.add(root); })(), { end: () => { (stats.light ||= {})[p.id] = Math.round(performance.now() - t); end(root, data.head.whole); } }); } catch (e) { console.warn(e.message); end(null); } },
      drop: (p, root) => { fine.drop(root); const gone = release(root); p.join().then((C) => { C.forget(p.id, mats, gone); if (C.floors) storeys = C.floors(null); }); } }); keepNear = () => { near?.(); places(); }; }
    /** For scripts/bake-light.mjs: builds one place in full, here, and makes its light version. Leaves the scene unfit for anything else. */
    bakeStreet = async (name, how) => { const B = await import('./lightbake.js'), q = squares().find((s) => `${s.i}_${s.j}` === name); let out = null; for (const r of buildRoute(scene, M, { left: new Set([q]), strings: new Set() })) { if (!r) continue; if (r.square) { for (const _ of apart(r.root)) void _; out = B.bake(r.root, renderer, { base }, how); } const gone = release(r.root); for (let i = BOARDS.length; i--;) if (gone.has(BOARDS[i].m)) BOARDS.splice(i, 1); } return out; };
    bakeLight = async (id, how) => { const p = PARTS.find((q) => q.id === id), [C, code, B] = await Promise.all([p.join(), p.load(), import('./lightbake.js')]); let out = null; for (const _ of C.buildPart(p, code, scene, { ...base }, { apart, ready: ready(C), settleIn: function* (root) { settleAll(root); out = B.bake(root, renderer, { base }, how); } })) void _; return out; };
  }; if (!params.has('race') || race.course.free) openPlaces?.();
  const finishLoading = () => { opened = !BEHIND; ui.loading(false); sketch?.step(1); screen1.done(); };
  if (BEHIND) finishLoading();
  if (!LEAN.on && params.get('tram') === 'long' && !race?.on) { ui.setImprove({ tram: 'long' }); const say = setInterval(() => { if (!improved || improved.busy) return; clearInterval(say); ui.hint('Imagined: a tram from State Bank to KSRTC. It is not there today.', 15000); }, 500); } // ?tram=long opens with the imagined line laid, and says so
  if (!LEAN.on && ['up', 'down'].includes(params.get('metro')) && !race?.on) { const w = params.get('metro'); ui.setImprove({ metro: w }); const say = setInterval(() => { if (!improved?.metro?.lines[w]?.ready || improved.busy) return; clearInterval(say); if (['see', 'stop', 'ride'].includes(params.get('eye'))) ui.setEye(params.get('eye')); ui.hint(w === 'up' ? 'Imagined: a metro on pillars. It is our own idea; nobody plans it.' : 'Imagined: a metro under the street. It is our own idea; nobody plans it.', 15000); }, 500); } // ?metro=up or down, and &eye=see, stop or ride
  // The Kadri Kambala, remembered: an icon near its railing asks first, and only a press fetches and builds it (docs/KAMBALA.md). Computers only: phones load nothing of it.
  if (!LEAN.on) import('./game/kambala/when.js').then(({ kambalaGate, askButton, MEMORY }) => { const walks = () => mode === 'play' && play3.kind === 'walk' && !race.on && !race.asking && !held && !covered; let earth = null /* the same at every press */; kambala = kambalaGate({ may: walks, button: (act) => askButton({ root: ui.el, label: MEMORY.says.asks, act }), load: () => import('./game/kambala/index.js'), make: (K) => K.kambala({ M: MEMORY, scene, renderer, camera, sky, composer, env, sound, height, mats: (earth ||= { ...M, soil: std(S.soil), verge: std(S.verge) }), drop: (root) => fine?.drop(root), player: () => (mode === 'play' ? play3.me : null), folk: () => people, free: walks, hint: (t, ms) => ui.hint(t, ms), shut: () => ui.closeAll(), gaze: (g) => { play3.gaze = g; }, admit: (root) => admit(root, { renderer, scene, camera }), job: (steps, end) => bg.first('kambala', steps, { end }) }) }); }).catch((e) => console.warn('kambala', e));
  // Old views of a place (src/then): only their list and the icon are loaded; the place itself comes after a press, or at once with ?then=<id>. Computers only: a phone is told so.
  if (LEAN.on && params.has('then')) import('./then/list.js').then(({ VIEWS }) => { const v = VIEWS.find((x) => x.id === params.get('then')); if (v) setTimeout(() => ui.hint(`Old ${v.name} opens on a computer, not on a phone yet. This is the city of today.`, 12000), 1500); });
  if (!LEAN.on) import('./then/list.js').then(async ({ wanted }) => { const start = wanted(params); if (!start) return; const { thenGate, askButton, veil } = await import('./then/gate.js'), may = () => mode === 'play' && play3.kind === 'walk' && !race.on && !race.asking && !held && !covered && !kambala?.holds && !kalasha?.holds; let earth = null, cover = start.id ? veil(true) : null;
    past = thenGate({ start, may, button: (act) => askButton({ root: ui.el, act }), send: (v) => { go('walk'); play3.put(v.e, v.n, v.heading * Math.PI / 180); }, fail: () => { cover?.show(false); cover = null; }, load: async (v) => { const [code, S, Q] = await Promise.all([v.load(), import('./then/stage.js'), start.old ? import('./then/print.js') : null]); return { code, S, Print: Q?.Print }; },
      make: (v, { code, S, Print }) => { const was = cover; cover = null; return S.stage({ scene, renderer, camera, sky, sun, composer, env, clock, air: AIR, input: ui.controls, ui, height, cover: was, mats: (earth ||= { ...M, soil: std(S.soil), verge: std(S.verge) }), hint: (t, ms) => ui.hint(t, ms), shut: () => ui.closeAll(), admit: (root) => admit(root, { renderer, scene, camera }), job: (steps, end) => bg.first('then', steps, { end }) }, v, code, { photo: start.photo && v.id === start.id, Print }); } }); ui.map.old(past.marks); }).catch((e) => console.warn('old views', e));
  if (!LEAN.on) import('./game/kalasha/when.js').then(({ kalashaGate, askButton, SAYS }) => { const walks = (me) => mode === 'play' && play3.kind === 'walk' && !race.on && !race.asking && !held && !covered && !DECKS?.on(me.e, me.n, me.y); let earth = null; kalasha = kalashaGate({ may: walks, button: (act) => askButton({ root: ui.el, label: SAYS.asks, act, picture: 'kalasha', name: 'kl-ask' }), load: () => import('./game/kalasha/index.js'), make: (K) => K.kalasha({ scene, renderer, camera, composer, fleet, mats: (earth ||= { ...M, soil: std(S.soil), verge: std(S.verge) }), drop: (root) => fine?.drop(root), player: () => (mode === 'play' ? play3.me : null), free: walks, folk: () => people, old: (on) => { if (DECKS) DECKS.away = on; }, hint: (t, ms) => ui.hint(t, ms), shut: () => ui.closeAll(), admit: (root) => admit(root, { renderer, scene, camera }), heads: () => env.heads, job: (steps, end, name = 'kalasha') => bg.first(name, steps, { end }) }) }); }).catch((e) => console.warn('kalasha', e));
  if (phoneRace) await say('Getting ready to drive');
  if (part && !params.has('hold')) shapes = new Shapes(scene, BUILDINGS.filter((b) => !SHUT.has(b.place)), CELL, { stands: (q) => !!light.get(nameOf(q))?.visible || squaresDone.some((d) => d.square && nameOf(d.square) === nameOf(q) && d.root.visible), far: LEAN.on ? 230 : undefined, tiles: TILES, tile: TILE, bare: (t) => bare.has(t), height: groundHeight, defer: LEAN.on || !!BEHIND });
  if ((LEAN.on || BEHIND) && shapes) await slices(shapes.steps);
  /** Watches everybody on foot within 160 m and every vehicle within 100 m of a place for so many seconds, in the real scene with its walls: await __drive.jumps(60, -80, -20). Nothing is drawn meanwhile. */
  const jumps = async (sec = 30, e = camera.position.x, n = -camera.position.z) => {
    const W = new Watch(), dt = 1 / 30, C = fleet.T; held = true; draw = false; camera.position.set(e, height(e, n) + 14, -n); camera.updateMatrixWorld(); fleet.update(dt, camera); people.update(dt, camera);
    for (let i = 0; i < sec / dt; i++) { fleet.update(dt, camera); people.update(dt, camera); W.tick(dt); if (i < 30) continue; for (const x of people.crowd.people) if (x.out && !x.still && x.d < 160) W.see('person', x.id, { e: x.e, n: x.n, y: x.y, h: x.h, v: x.v, ground: height(x.e, x.n) }, dt); else W.gone('person', x.id);
      for (const c of C.cars) if (c.out || Math.hypot(c.e - e, c.n - n) > 100) W.gone('vehicle', c.id); else { W.see('vehicle', c.id, { e: c.e, n: c.n, y: height(c.e, c.n), h: c.h, v: c.v }, dt, `${c.kind} on ${c.path}`); if (i % 3 === 0) W.drive(C, c, dt * 3, people.crowd.people.filter((x) => x.out && !x.still && x.d < 160)); } if (i % 60 === 59) await new Promise((r) => setTimeout(r)); }
    held = false; draw = true; return W.report();
  };
  window.__drive = { get kambala() { return kambala; }, get past() { return past; }, get kalasha() { return kalasha; }, wallsFor, get map() { return fromAir; }, /** for scripts/check-home.mjs: time by hand, without pictures, and the edge of the open streets */ tick: (dt, now) => { held = true; draw = false; try { step(dt, now); } finally { draw = true; } }, room, change, get town() { return town; }, get home() { return home; }, ends: () => CLOSED.map(({ R, s, out }) => { const p = R.at(s - out * 14, out > 0 ? -1.8 : 1.8); return { id: R.id, e: p[0], n: p[1], h: p[3] + (out > 0 ? 0 : Math.PI), ...(R.level && { y: p[2], level: R.level }) }; }), /** for checks: the map of the lamplight */ lamps: () => lampMap, fine, faraway, places: () => places?.state(), /** street squares: which stand in full, which show their light version; for scripts/check-squares.mjs */ shapes: () => shapes?.state, squares: () => ({ all: squares().map((q) => ({ id: nameOf(q), e: q.e, n: q.n })), full: squaresDone.map((q) => nameOf(q.square || q)), light: [...light].filter(([, L]) => L.visible).map(([k]) => k), have: light.size }), /** a point in the middle of every big place, for scripts/check-places.mjs */ spots: () => PARTS.map((p) => { const q = p.on, k = Math.floor((q.length - 1) / 2), e = (q[k][0] + q[k + 1][0]) / 2, n = (q[k][1] + q[k + 1][1]) / 2; return { id: p.id, e, n, h: height(e, n) + 2 }; }), bakeLight: (...a) => bakeLight(...a), bakeStreet: (...a) => bakeStreet(...a), crash, data, jumps, get heat() { return heat; }, improve, get improved() { return improved; }, sound, /** Stand where a Street View picture was taken: metres, compass degrees, pitch, upright angle of view. */ sv(e, n, deg, pitch = 12, fov = 90, eye = 2.1, level = 0) { const a = deg * Math.PI / 180, q = pitch * Math.PI / 180, g = height(e, n, level ? 1e9 : undefined) + eye; this.look(e, n, g, e + Math.sin(a) * Math.cos(q) * 20, n + Math.cos(a) * Math.cos(q) * 20, g + Math.sin(q) * 20, fov); }, scene, controls, fleet, bg, get people() { return people; }, play: play3, go, air, env, rain, litter, Q, setDetail, reel: shots, ui, race, clock, THREE, camera, renderer, composer, stats, setView, zcheck: () => coplanar(solids(scene), { fix: false }), look(e, n, h, te, tn, th, fov = 60) { enter('look'); if (T < REVEAL_END + 21) T = REVEAL_END + 21; camera.fov = fov; camera.updateProjectionMatrix(); camera.position.set(e, h, -n); controls.maxPolarAngle = Math.PI; controls.target.set(te, th, -tn); controls.enabled = true; controls.update(); }, shot(t, now = 12) { film(t); playing = false; step(0, now); step(0, now); }, info: () => { renderer.info.autoReset = false; renderer.info.reset(); composer.render(0); const i = { ...renderer.info.render, ...renderer.info.memory }; renderer.info.autoReset = true; return i; } };
  // ?race=auto (or car, bus, walk) goes straight to the start line; ?race asks which one first. &route=pvs takes the way by PVS Circle
  if (['auto', 'car', 'bus', 'walk', 'any'].includes(params.get('race'))) race.start(params.get('race')); else if (params.has('race') || wantsRace) { go('auto'); play3.auto(false); play3.setView('back'); race.ask(); } else if (params.get('view')) setView(params.get('view')); else film(+(params.get('t') || 0)); if (params.has('hold')) playing = false; if (at) { const level = +at[4] || 0; /* a fifth part: the flyover; without it the ground, as ever */ if (at[3] in play3.kinds) { go(at[3]); const [e, n, h] = at.map(Number), y = (level && DECKS?.top(e, n, level)) || undefined; if (at[3] === 'walk' || (!farOut(e, n) && (play3.onLane({ e, n, h }) || room(e, n, at[3]) < 0)) || !play3.land({ e, n, h, y, up: 0 })) play3.put(e, n, h, y); /* far out, and on the hill, no traffic drives whose lane a vehicle could take: it stands where it was sent */ } else window.__drive.sv(+at[0], +at[1], +at[2] * 57.2958, 0, 70, 2.1, level); }
  if (LEAN.on) { finishLoading(); stats.load = Math.round(performance.now() - t0); }
  if (BEHIND) { clearInterval(live); const { handover } = await import('./handover.js'), put = (p) => { if (play3.me && mode === 'play') Object.assign(play3.me, { e: p.e, n: p.n, h: p.h, v: p.v }); };
    await handover(BEHIND, { renderer, scene, camera, target: first.rt, passes: composer.passes, extra: soon, bg, height, stands: (e, n) => standsAt(e, n), keepNear: () => keepNear?.(), put, step: (dt) => step(dt, performance.now() / 1000), mirror: (e, n) => newReflections(e, n), settled: () => shapes?.look(true), show: arrive }); opened = true; }
  // An address off the road sends the vehicle to the nearest street, which can be hundreds of metres away: what stands round it there comes before the curtain goes up.
  if (direct) { const m = mode === 'play' && play3.me, e = m ? m.e : camera.position.x, n = m ? m.n : -camera.position.z, end = performance.now() + 15000; if (m) { camera.position.set(e, height(e, n) + 2, -n); camera.updateMatrixWorld(); }
    for (;;) { keepNear?.(); if (standsAt(e, n, true) >= 1 || performance.now() > end) break; const t = performance.now(); while (bg.busy && performance.now() - t < 60) bg.step(); await wait(); }
    shapes?.look(true); }
  if (!LEAN.on && !BEHIND) { if (warmUp) { await warmUp(); draw = false; try { step(0.016, performance.now() / 1000); } finally { draw = true; } await warmUp(); } /* what came since then, and the vehicle one sits in: ready before the curtain goes up */ finishLoading(); if (direct) stats.load = Math.round(performance.now() - t0); }
  requestAnimationFrame((ms) => { last = ms / 1000; loop(ms); });
})().catch((e) => { if (BEHIND && !BEHIND.stats.swap) { BEHIND.fail(e); return; } screen1.fail('Could not build the scene: ' + e.message); console.error(e); });
