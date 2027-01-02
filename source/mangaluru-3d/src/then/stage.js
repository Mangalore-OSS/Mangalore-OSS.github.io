// Opens one old view and gives today's street back exactly. Fetched only when somebody asks (gate.js).
// How today goes away: the old place lies in a layer of its own, and while it is open the camera draws that layer only. No wall, tree or vehicle of today is changed, hidden or taken out, so nothing has to be put back;
// the street stands still meanwhile, as it does under the map of the whole city. (The Kambala cuts a hole into today's ground instead, because there the houses round about go on being seen.) What is changed for a while is the light, and env.set() works that out anew.
//
//   away (being built in small steps: today goes on) -> in (a veil in the colour of old paper) -> here -> out (the veil) -> done
import * as THREE from 'three';
import { sunAt } from '../env.js';
import { holds } from '../game/kambala/hold.js';
import { LEAN } from '../lean.js';
import { leaveButton, lensButton, veil } from './button.js';

/** The layer of the old places. The mirror of the Kambala uses 5 (src/game/kambala/water.js). */
export const LAYER = 6;
const damp = (k, dt) => 1 - Math.exp(-k * dt), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), EYE = 1.6, DAY = 0.75 /* seconds the veil takes */;

/** o: { scene, renderer, camera, sky, sun, composer, env, clock, input, ui, height(e, n) of today, mats, admit(root), job(steps, done), cover: a veil that lies there already }. view: a record of list.js. code: its module, with build(). photo: from the photographer's place, nothing else on the screen. Print: the brown print laid over the picture (print.js), or null. */
export function stage(o, view, code, { photo = false, Print = null, quick = false /* opened by itself (alone.js): nothing of today is there to be covered first */ } = {}) {
  const { scene, camera, env, sun, clock } = o, V = o.cover || veil(), keys = new Set(), only = holds(o.shut, { button: '.then-out,.then-lens' }), A = view.heading * Math.PI / 180, me = { u: 0, d: 0, y: 0, yaw: 0, pitch: 0.06, v: 0, t: 0 }; let asked = performance.now(), took = 0, state = 'away', P = null, base = 0, t = 0, kept = null, out = null, glass = null, shade = null, through = false, print = null, frame_ = null, lens = 0, frames = 0, film = false, left = false, was = null, moved = false;
  const turnOf = new THREE.Euler(0, 0, 0, 'YXZ'), focus = new THREE.Vector3(), world = (u, d) => [view.e + u * Math.cos(A) + d * Math.sin(A), view.n - u * Math.sin(A) + d * Math.cos(A)];
  function* prepare() {
    P = yield* code.build({ mats: o.mats, enter: o.admit }); base = o.height(view.e, view.n); P.root.position.set(view.e, base, -view.n); P.root.rotation.y = -A; P.root.updateMatrixWorld(true);
    P.root.visible = false; yield* o.admit(P.root); scene.add(P.root); stand(); for (let i = 0; i < 34; i++) { P.update(0, camera_()); yield null; } // the people close by get their full bodies one after the other
    if (Print) print = new (code.Print || Print)(); // a view can bring its own paper and browns
  }
  const ghost = new THREE.PerspectiveCamera(60, 1.5, 0.1, 500);
  /** Where the visitor will stand, for whoever has to know before they do. */
  const camera_ = () => { ghost.position.set(view.e, base + EYE, -view.n); turnOf.set(0, -A, 0); ghost.quaternion.setFromEuler(turnOf); ghost.updateMatrixWorld(true); return ghost; };
  const stand = () => { const at = P.start || { u: 0, d: 0, yaw: 0 }; Object.assign(me, { u: at.u, d: at.d, y: P.ground(at.u, at.d), yaw: at.yaw, pitch: P.photo.pitch * 0.7, v: 0, t: 0 }); lens = 40; moved = false; };
  o.job(prepare(), () => { if (left) { finish(); return; } state = 'in'; t = 0; V.show(true); only.set(true); });

  const key = (ev) => { if (ev.metaKey || ev.ctrlKey || ev.altKey) return; const k = ev.code; if (ev.type === 'keyup') { keys.delete(k); return; } if (k === 'Escape' && (state === 'here' || state === 'in')) { ev.stopImmediatePropagation(); ev.preventDefault(); api.leave(); return; } if (k === 'KeyL' && glass?.there && !ev.repeat) { ev.stopImmediatePropagation(); ev.preventDefault(); look(!through); return; } if (/^(Key[WASD]|Arrow|Shift)/.test(k)) keys.add(k); }, lost = () => keys.clear();
  addEventListener('keydown', key, true); addEventListener('keyup', key, true); addEventListener('blur', lost);

  function enter() {
    kept = { hour: env.st.hour, sky: env.st.sky, drift: env.st.drift }; was = { fov: camera.fov, near: camera.near, p: camera.position.clone(), q: camera.quaternion.clone() };
    let hour = 13; while (sunAt(hour).el > P.sun.up) hour += 0.02; env.set({ hour, sky: 0, drift: false }, true); // the colours of an afternoon with the sun as high as in the picture; where it stands follows from the shadows
    const az = A + P.sun.turn * Math.PI / 180, up = P.sun.up * Math.PI / 180, dir = new THREE.Vector3(Math.sin(az) * Math.cos(up), Math.sin(up), -Math.cos(az) * Math.cos(up)); sun.userData.dir = dir.clone(); sun.color.setRGB(...P.sun.color); sun.intensity = P.sun.power;
    const S = o.sky.material.uniforms; S.s.value.copy(dir); if (P.sky) { S.zen.value.set(...P.sky.zenith); S.hor.value.set(...P.sky.horizon); S.band.value.set(...P.sky.horizon); } if (P.exposure) o.renderer.toneMappingExposure = P.exposure;
    if (sun.shadow?.camera && P.sun.reach) { const c = sun.shadow.camera, r = P.sun.reach; shade = { left: c.left, right: c.right, top: c.top, bottom: c.bottom, radius: sun.shadow.radius }; Object.assign(c, { left: -r, right: r, top: r, bottom: -r }); sun.shadow.radius = 1.8; c.updateProjectionMatrix(); } /* a small place: finer shadows */ o.air.hazeD.value.copy(dir); scene.fog.density = P.haze.density; scene.fog.color.setRGB(...P.haze.color);
    P.root.visible = true; P.root.traverse((x) => x.layers.set(LAYER)); scene.traverse((x) => { if (x.isLight) x.layers.enable(LAYER); }); o.sky.layers.enable(LAYER); camera.near = 0.08; stand(); const dark = document.getElementById('fade'); if (dark) dark.style.opacity = 0; if (print) { print.setSize(innerWidth, innerHeight); o.composer.addPass(print); }
    if (photo) { P.through?.(true); o.ui.show(false); frame_ = document.createElement('div'); frame_.className = 'then-frame'; document.body.append(frame_); } else { o.ui.el.classList.add('then-on'); /* no jumping and no looking back here: their keys go from the corner */ out = leaveButton({ root: o.ui.el, act: () => api.leave() }); if (P.through) glass = lensButton({ root: o.ui.el, act: () => look(!through) }); o.hint(LEAN.on ? view.brief : view.says, LEAN.on ? 7000 : 9000); }
  }
  /** Through the photographer's camera, or back beside it. */
  function look(yes) { if (state !== 'here' || photo || yes === through) return; through = yes; P.through(yes); keys.clear(); o.ui.el.classList.toggle('then-through', yes); if (yes) { o.hint(''); frame_ = document.createElement('div'); frame_.className = 'then-frame thin'; document.body.append(frame_); } else { frame_?.remove(); frame_ = null; lens = 58; camera.view = null; } }
  function leave() {
    if (sun.shadow) sun.shadow.autoUpdate = true;
    if (shade) { const { radius, ...q } = shade; Object.assign(sun.shadow.camera, q); sun.shadow.radius = radius; sun.shadow.camera.updateProjectionMatrix(); shade = null; } glass?.remove(); glass = null; through = false;
    P.root.visible = false; o.sky.layers.disable(LAYER); scene.traverse((x) => { if (x.isLight) x.layers.disable(LAYER); }); if (print) { o.composer.removePass(print); print.dispose(); print = null; } env.set(kept, true); camera.view = null; camera.near = was.near; camera.fov = was.fov; camera.position.copy(was.p); camera.quaternion.copy(was.q); camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
    o.ui.el.classList.remove('then-on', 'then-through'); out?.remove(); out = null; frame_?.remove(); frame_ = null; if (photo) o.ui.show(true); o.hint(''); o.input.cancel();
  }
  function finish() { state = 'done'; removeEventListener('keydown', key, true); removeEventListener('keyup', key, true); removeEventListener('blur', lost); only.set(false); V.show(false); setTimeout(() => V.remove(), 1200); P?.dispose(); P = null; }

  /** On foot, as in the town (src/game/play.js): W goes the way one looks, A and D turn while one walks and step aside while one stands. */
  function walk(dt) {
    const c = o.input.read(dt), k = (...a) => (a.some((q) => keys.has(q)) ? 1 : 0), side = k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft'), y = clamp(k('KeyW', 'ArrowUp') - k('KeyS', 'ArrowDown') + c.y, -1, 1), x = clamp((y ? 0 : side) + c.x, -1, 1), run = c.run || k('ShiftLeft', 'ShiftRight');
    if (y || side || c.look.dx || c.look.dy) moved = true; me.yaw += c.look.dx + (y ? side * 1.6 * Math.sign(y) * dt : 0); me.pitch = clamp(me.pitch + c.look.dy, -1.3, 1.3); const m = Math.min(1, Math.hypot(x, y)); me.v += (m * (run ? 2.8 : 1.4) - me.v) * damp(7, dt); if (m > 0.05) me.dir = me.yaw + Math.atan2(x, y);
    const s = me.v * dt; if (s > 1e-4) { const a = Math.sin(me.dir) * s, b = Math.cos(me.dir) * s, stuck = !P.free(me.u, me.d), go = (p, q) => { if (!P.free(me.u + p, me.d + q) && !stuck) return false; me.u += p; me.d += q; return true; }; if (!go(a, b) && !go(a, 0) && !go(0, b)) me.v *= 0.5; me.t += s; }
    me.y += (P.ground(me.u, me.d) - me.y) * damp(12, dt); if (moved || t > 9) lens += (58 - lens) * damp(1.1, dt);
    const [e, n] = world(me.u, me.d), bob = Math.min(1, me.v / 1.4) * 0.014 * Math.cos(me.t * 9.4); camera.position.set(e, base + me.y + EYE + bob, -n); turnOf.set(me.pitch, -(A + me.yaw), 0); camera.quaternion.setFromEuler(turnOf); camera.fov = lens;
  }
  /** The photographer's place and lens. The picture fills the height or the breadth of the window. */
  function still() { const q = P.photo, a = innerWidth / innerHeight; camera.position.set(view.e, base + q.eye, -view.n); turnOf.set(q.pitch, -A, 0); camera.quaternion.setFromEuler(turnOf); camera.fov = a >= q.aspect ? q.fov : 2 * Math.atan(Math.tan(q.fov * Math.PI / 360) * q.aspect / a) * 180 / Math.PI; const w = Math.min(innerWidth, innerHeight * q.aspect); Object.assign(frame_.style, { width: `${w}px`, height: `${w / q.aspect}px` }); if (q.shift) camera.setViewOffset(innerWidth, innerHeight, 0, -q.shift * w / q.aspect, innerWidth, innerHeight); } // shift: the front of the camera pushed up, so that a tower stays upright although the horizon lies low

  const api = {
    get state() { return state; }, /** Milliseconds from the press until the old place shows. */ get took() { return took; }, get on() { return state === 'here' || (state === 'out' && !!kept); }, get holds() { return only.on; }, view, get parts() { return { P, me, world, base, look }; }, /** The film (hampankatta/fly.js) moves the people and draws the pictures itself. */ film(yes) { film = yes; },
    /** While today's street goes on: before and after. */
    update(dt) { if (state === 'in') { t += dt; if (t > DAY || quick) { state = 'here'; t = 0; frames = 0; enter(); } } },
    /** One picture of the old place, in place of the street's (src/main.js, loop). */
    frame(dt, now) {
      if (film) return;
      t += dt; frames++; clock.uT.value = 1e3; clock.uTime.value = now; if (photo || through) still(); else walk(dt); if (glass) glass.show(through || (!!P.lens && Math.hypot(me.u - P.lens.u, me.d - P.lens.d) < 1.7), through); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true); if (!film) P.update(photo ? 0 : dt, camera); if (sun.shadow) { const few = P.sun.every && !film && !photo; /* a view may ask for its shadows only every so many pictures: nearly everything stands still there */ sun.shadow.autoUpdate = !few; if (few && frames % P.sun.every === 0) sun.shadow.needsUpdate = true; }
      P.root.traverse((x) => { if (x.layers.mask !== 1 << LAYER) x.layers.set(LAYER); }); const [e, n] = world(0, P.focus ?? 9); focus.set(e, 0, -n); env.update(dt, focus); scene.environmentIntensity *= P.sun.shade; // shade under trees is darker than the open sky alone would make it
      const mask = camera.layers.mask; camera.layers.set(LAYER); try { o.composer.render(dt); } finally { camera.layers.mask = mask; }
      if (state === 'here' && V.on && (quick ? frames > 1 : frames > 6 && t > 0.35)) { V.show(false); took ||= performance.now() - asked; } // the first pictures come behind the veil
      if (state === 'out' && t > DAY) { leave(); kept = null; finish(); }
    },
    leave() { if (state === 'away') { left = true; return; } if (state === 'in') { state = 'done'; finish(); return; } if (state !== 'here') return; state = 'out'; t = 0; V.show(true); },
  };
  return api;
}
