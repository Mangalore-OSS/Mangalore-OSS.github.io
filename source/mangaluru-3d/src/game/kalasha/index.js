// The old Kalasha circle at Pumpwell, for whoever asks for it (when.js): the picture swells into light, and the place is there as it was before 2016, without the flyover. It stays until today is asked back.
// REMEMBERED after old pictures, partly IMAGINED (docs/KALASHA.md). Nothing of the real street is changed: what the memory covers comes back as it was.
//   away (being made ready: nothing is seen) -> comes -> there -> goes -> done (dispose() gives everything back; it may be asked for again)
import * as THREE from 'three';
import { groundSteps, height } from './ground.js';
import { driverSteps } from './drivers.js';
import { gone } from './gone.js';
import { night } from './night.js';
import { gold } from './pot.js';
import { Flash } from '../kambala/flash.js';
import { holds } from '../kambala/hold.js';
import { later } from '../kambala/later.js';
import { groundHeight } from '../../terrain.js';
import { LATER, LEAVES, POT, REACH, SAYS, away, today } from './site.js';

const ss = THREE.MathUtils.smoothstep, COMES = 1.1, GOES = 0.9;
/** o: scene, renderer, camera, composer, mats, player(), free(me) is somebody there who could look on?, fleet, folk() the people of the town, hint(text, ms), old(on): the flyovers count or do not, shut() closes open lists, drop(root), admit(root), job(steps, done, name), heads() the lamps that burn. */
export function kalasha(o) {
  const { scene, renderer } = o; let state = 'away', t = 0, G = null, D = null, H = null, flash = null, again = null, whole = false, left = false, town = null, litter = null; const only = holds(o.shut, { button: '.kl-ask', key: 'KeyK' }), N = later(scene, LATER), L = night(o), skin = gold(); skin.userData.at(...POT);
  function* prepare() { G = yield* groundSteps(o.mats, skin); D = yield* driverSteps(); for (const r of [G.root, D.root]) { r.visible = false; yield* o.admit(r); } flash = new Flash(); H = gone(scene, renderer, [G.root, D.root]); yield* H.look(); yield* H.warm(o.camera); yield* N.look(); scene.add(G.root, D.root); whole = true; }
  const post = (on) => { const i = o.composer.passes.indexOf(flash); if (on && i < 0) { flash.setSize(innerWidth, innerHeight); o.composer.addPass(flash); } else if (!on && i >= 0) o.composer.removePass(flash); };
  const here = (me = o.player()) => !!me && o.free(me) && away(me.e, me.n) < LEAVES;
  o.job(prepare(), () => { if (!whole || left || !here()) { state = 'done'; return; } only.set(true); post(true); state = 'comes'; t = 0; });
  function enter() { H.open(); N.open(); L.open(); again = setInterval(() => { H.again(); N.again(); L.look(); }, 900); G.root.visible = D.root.visible = true; o.fleet.root.removeFromParent(); o.old(true); town = o.folk()?.crowd?.root || null; litter = scene.children.find((q) => q.name === 'litter' && q.visible) || null; /* the wind moves it all the time */ if (litter) litter.visible = false; o.hint(SAYS.opens, 9000); }
  function leave() { if (!again) return; clearInterval(again); again = null; H.close(); N.close(); L.close(); G.root.visible = D.root.visible = false; scene.add(o.fleet.root); o.old(false); if (litter) litter.visible = true; litter = null; if (town) town.visible = true; town = null; }
  const stop = () => { leave(); post(false); only.set(false); state = 'done'; };
  function update(dt) {
    if (state === 'done') return; if (state === 'away') { left ||= !here(); return; } const me = o.player(); if (!here(me)) { stop(); return; } t += dt; let light = 0;
    if (state === 'comes') { light = ss(t, 0, COMES); if (t > COMES + 0.05) { enter(); state = 'there'; t = 0; light = 1; } } else if (state === 'there') light = 1 - ss(t, 0.15, 1.4); else if (again) { light = ss(t, 0, GOES); if (t > GOES + 0.05) { leave(); t = 0; light = 1; } } else { light = 1 - ss(t, 0.15, 1.2); if (t > 1.25) { stop(); return; } }
    if (again) { D.update(dt, me); if (town) town.visible = false; }
    const q = flash.U; q.uT.value = performance.now() / 1000 % 1000; q.uSwim.value = light * 0.5; q.uLight.value = light; q.uGold.value = again ? 0.22 : 0;
  }
  function dispose() { leave(); post(false); only.set(false); for (const r of [G?.root, D?.root]) if (r) { o.drop(r); r.removeFromParent(); } flash?.dispose(); G?.dispose(); L.dispose(); skin.dispose(); }
  return { update, dispose, /** The light map of the memory, round those of the town. */ before: L.before, after: L.after, back() { if (state === 'there') { state = 'goes'; t = 0; } }, /** Today's pillars and walls are not in the way where the memory lies. */ free: (e, n) => !!again && today(e, n), /** How much higher than today's ground one stands: the garden is filled up. */ rise: (e, n) => (again && away(e, n) < REACH ? height(e, n) - groundHeight(e, n) : 0), /** Is the old place there just now? */ get old() { return !!again; }, get holds() { return only.on; }, get state() { return state; }, get parts() { return { G, D, H, N, flash }; }, get movers() { return again ? D.all.map((q) => ({ g: q.g, c: q.g.userData })) : []; } };
}
