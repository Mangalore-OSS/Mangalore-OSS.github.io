// One old view by itself, for a phone: no city, no traffic, no map. Light, sky, walking and the way out are those of stage.js; this file only gives it the few things the whole town gives it on a computer.
// Opened by door.js. On a computer the old view goes on opening inside the city (gate.js), because there one walks out of it into today's street.
import * as THREE from 'three';
import { clock, AIR } from '../reveal.js';
import { makeSky, buildEnv } from '../env.js';
import { LEAN, settleSteps } from '../lean.js';
import { setAniso } from '../textures.js';
import { mixAll } from '../mixer.js';
import { createControls } from '../ui/controls.js';
import { icon } from '../ui/icons.js';
import { stage } from './stage.js';
import { veil } from './button.js';

const wait = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0); });
/** About how many steps each view takes: only for the number on the loading picture. */
const STEPS = { hampankatta: 400, lighthouse: 400 };

/** The few walls the old houses share with the town, in the same colours (src/main.js, M). */
function materials() {
  const { S, ready } = mixAll(['plaster', 'bark', 'soil']), std = (s, o = {}, u = {}) => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, ...(s ? { roughness: 1 } : {}), ...o }); m.userData = u; if (s) for (const k of ['map', 'normalMap', 'roughnessMap']) m[k] = s[k]; return m; };
  for (const s of Object.values(S)) for (const k of ['map', 'normalMap', 'roughnessMap']) s[k].repeat.set(1 / s.metres, 1 / s.metres);
  const M = { plaster: std(S.plaster, {}, { macro: 0.34, streak: 0.07 }), conc: std(S.plaster, {}, { macro: 0.8 }), wood: std(S.bark, {}, { macro: 0.4 }), soil: std(S.soil), paint: std(null, { roughness: 0.62 }, { macro: 0.3 }), dark: std(null, { roughness: 0.85 }) }; for (const k in M) M[k].userData.kit = k; /* by this name ready.js finds them again */ return { ready, M };
}

/** What lies on the screen: the finger's ripple, one big button to walk and to stop, a line of words. */
function surface(canvas) {
  const el = document.createElement('div'); el.className = 'u'; el.dataset.input = matchMedia('(pointer: coarse)').matches ? 'touch' : 'keys';
  el.innerHTML = `<div class="u-layer" aria-hidden="true"><span class="u-cue l">${icon('left')}</span><span class="u-cue r">${icon('right')}</span><span class="u-stick"><i></i></span><span class="u-tapdot"></span></div><div class="u-c br"><div class="u-pad"><button type="button" class="u-b big"></button></div></div><p class="u-hint" role="status"></p>`; document.body.append(el);
  const go = el.querySelector('.big'), line = el.querySelector('.u-hint'); let t = 0, was = '';
  const face = (s) => { const k = s.moving ? 'halt' : 'go'; if (k === was) return; was = k; go.innerHTML = icon(k); go.setAttribute('aria-label', k === 'go' ? 'Walk' : 'Stop'); };
  const controls = createControls({ dom: canvas, layer: el.querySelector('.u-layer'), onChange: face }); controls.set({ kind: 'walk', speed: 0 }); face(controls.state); go.onclick = () => { controls.press(was === 'halt' ? 'stop' : 'go'); go.blur(); };
  return { el, controls, show(yes) { el.style.opacity = yes ? 1 : 0; }, hint(text, ms = 4000) { clearTimeout(t); if (text) line.textContent = text; line.classList.toggle('on', !!text); if (text) t = setTimeout(() => line.classList.remove('on'), ms); } };
}

export async function alone({ view, code, coming, screen }) {
  const t0 = performance.now(), stats = { marks: [] }, mark = (n) => stats.marks.push([n, Math.round(performance.now() - t0)]), canvas = document.querySelector('#view');
  let told = 0; const tell = (v) => { const t = performance.now(); if (t - told > 300) { told = t; screen.set(v); } }; // not at every scrap that arrives: turning the digits took a phone more than a second altogether
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; LEAN.gl = renderer; LEAN.bare = true; renderer.setOpaqueSort((a, b) => a.groupOrder - b.groupOrder || a.renderOrder - b.renderOrder || a.z - b.z || a.id - b.id); /* from near to far, whatever it is made of: what is hidden then costs next to nothing */ setAniso(2); renderer.setSize(innerWidth, innerHeight, false); /* at once: later it would wait for everything the chip has been given to do */
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 1000), sun = new THREE.DirectionalLight('#ffeccb', 5.2), sky = makeSky(); scene.fog = new THREE.FogExp2('#cfd3cf', 0.0013); scene.add(sun, sun.target, sky, camera); clock.uT.value = 1e3;
  sun.castShadow = true; sun.shadow.mapSize.setScalar(1024); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.05; Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 40, bottom: -40, near: 10, far: 320 });
  sky.material.fragmentShader = sky.material.fragmentShader.replace(/\}\s*$/, '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'); // drawn straight to the screen: the sky has to do itself what the last pass does on a computer
  const env = buildEnv({ scene, camera, renderer, sun, sky, height: () => 0, lamps: [], fleet: { movers: [] }, boards: () => [], capture() {} }), ui = surface(canvas), { M, ready } = materials(); env.set({ hour: 15.4, sky: 0 }, true); env.update(0, new THREE.Vector3()); // the light of the sky has to be there before any material is made ready, or all of them are made twice
  const made = await code; mark('code'); const kept = made.ready?.((q) => tell(0.1 + 0.45 * q), coming), warm = kept ? kept.head.then((R) => R && warmUp(R)).catch((e) => { console.warn(e); return false; }) : null;
  /** The materials, while the shapes are still on their way: one speck of each kind is drawn behind the loading picture. */
  async function warmUp(R) { const one = R.specks(M), [body, shade, cloth, ...things] = made.looks(); one.add(...R.folkSpecks(body, shade, cloth, things)); await ready; /* one after the other, each waiting until the chip is done with it: given all at once, a phone needed twice as long */ for (const o of one.children) { renderer.compile(o, camera, scene); for (const p of renderer.info.programs) p.getUniforms(); /* p.isReady() says yes too early on a phone, and the first picture then waits for all of them */ await wait(); } mark('made'); scene.add(one); renderer.render(scene, camera); one.removeFromParent(); mark('warm'); return [body, shade, cloth, ...things]; }
  const finished = kept ? await kept.body : null; if (finished) mark('fetched'); let job = null, old = null;
  /** A phone draws the shadows anew only now and then: nearly everything stands still in an old picture. */
  /* the veil is for the way out only: on the way in the loading picture lies there */ const paper = veil(); let lies = false, in_ = true; const cover = { get on() { return lies; }, show(yes) { lies = yes; if (yes && in_) { in_ = false; return; } paper.show(yes); }, remove: paper.remove };
  const light = { ...made, *build(o) { const P = yield* made.build({ ...o, ready: finished }); P.sun = { ...P.sun, every: Math.max(4, P.sun.every || 1) }; return P; } };
  old = stage({ scene, renderer, camera, sky, sun, env, clock, air: AIR, input: ui.controls, ui, height: () => 0, mats: M, cover, shut() {}, hint: (t, ms) => ui.hint(t, ms), admit: (root) => settleSteps(root),
    composer: { render() { renderer.setRenderTarget(null); renderer.render(scene, camera); }, addPass() {}, removePass() {} }, job: (steps, done) => { job = { steps, done }; } }, view, light, { quick: true });
  let n = 0, last = performance.now(); for (;;) { const s = job.steps.next(); n++; if (s.done) break; if (performance.now() - last > 40) { tell(finished ? Math.min(0.8, 0.55 + 0.25 * n / 300) : Math.min(0.94, 0.1 + 0.84 * n / STEPS[view.id])); await wait(); last = performance.now(); } } stats.steps = n; mark('built');
  await ready; const spare = await warm; if (!spare) { await renderer.compileAsync(scene, camera).catch(() => {}); mark('warm'); } screen.set(0.94); job.done();
  const resize = () => { const d = renderer.domElement, q = renderer.getPixelRatio(); if (d.width !== Math.floor(innerWidth * q) || d.height !== Math.floor(innerHeight * q)) renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }; addEventListener('resize', resize); resize();
  const away = () => { if (document.referrer.startsWith(location.origin) && history.length > 1) history.back(); else location.assign(location.pathname); };
  let sharp = Math.min(devicePixelRatio, 1.5), then = performance.now(), shown = false, over = false, frames = 0, since = then;
  const draw = (ms) => {
    if (over) return; requestAnimationFrame(draw); const dt = Math.min(0.05, Math.max(0, (ms - then) / 1000)); then = ms;
    if (old.on) { ui.controls.set({ kind: 'walk', speed: old.parts.me.v, fov: camera.fov }); old.frame(dt, ms / 1000); if (++frames >= 8 && ms - since > 1200) { stats.fps = Math.round(1000 * frames / (ms - since)); if (shown && stats.fps < 25 && sharp > 1.2 && document.visibilityState === 'visible') { sharp *= 0.85; renderer.setPixelRatio(sharp); resize(); stats.sharp = sharp; } /* too slow: a little less sharp */ since = ms; frames = 0; } if (!shown && old.took) { shown = true; screen.done(); mark('here'); stats.tris = renderer.info.render.triangles; stats.calls = renderer.info.render.calls; } } else old.update(dt);
    if (old.state === 'done') { over = true; away(); }
  };
  window.__then = { old, stats, renderer, scene, camera, ui }; requestAnimationFrame(draw);
}
