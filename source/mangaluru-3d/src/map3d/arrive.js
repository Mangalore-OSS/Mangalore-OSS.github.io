// From the map of the whole city down into a street: the city's side of it. The map (index.js) flies; this gets the place below ready, sets whoever goes there down on the road, and lets the picture come down from where the map ended, so that nothing jumps.
import * as THREE from 'three';
import { address } from './go.js';

const LENS = { walk: 68, in: 72, back: 56, top: 56 }, ease = (t) => t * t * (3 - 2 * t), calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** o: {camera, controls, height, mode(), play(), go(kind), look(), leave(): what goes on now is over, a race for one, share(e, n) -> 0..1: how much of what is needed there stands, hook(f or null): f places the camera of the next pictures, address: write it into the bar, lens(): the angle of view down there, if it is not the usual one} */
export function buildArrival(o) {
  const { camera, controls, height } = o; let was = null, best = 0, since = 0, spot = null;
  const moving = () => { const p = o.mode() === 'play' && o.play(); return p?.me ? p : null; };
  return {
    /** The way of moving one had before; on foot for whoever was only looking. */
    kind() { const k = moving()?.kind || 'walk'; return k === 'ride' ? 'auto' : k; },
    /** Traffic keeps to its lanes: of all places, one that lies on a lane and looks along it, if there is one close by. */
    best(list) { const p = o.play(); return !p || !['walk', 'look'].includes(list[0]?.kind) ? (p && list[0] && p.onLane(list[0])) || list[0] : list[0]; },
    start(to) { o.leave?.(); was = { p: camera.position.clone(), q: camera.quaternion.clone() }; spot = to; best = 0; since = performance.now(); camera.position.set(to.e, height(to.e, to.n) + 1.7, -to.n); camera.rotation.set(0, -to.h, 0, 'YXZ'); camera.updateMatrixWorld(); },
    get to() { return spot; },
    /** Never waits for ever: when nothing has come for 25 s, what is there has to do. */
    ready() { const s = o.share(spot.e, spot.n), t = performance.now(); if (s > best) { best = s; since = t; } return s >= 1 || t - since > 25000 ? 1 : Math.min(0.99, best); },
    stay() { if (!was) return; camera.position.copy(was.p); camera.quaternion.copy(was.q); camera.updateMatrixWorld(); was = spot = null; },
    /** to: the place asked for. list: more of them, best first, in case something stands there. from: what the map last showed. */
    land(to, from, list = [to]) {
      was = spot = null; const veil = from.picture; veil.className = 'm3-veil'; veil.setAttribute('aria-hidden', 'true'); document.body.append(veil);
      let at = to; if (to.kind === 'look') o.look(); else { o.go(to.kind); at = o.play().arrive(list) || to; }
      const y = height(at.e, at.n), P = from.camera.add(new THREE.Vector3(0, y, 0)), m = new THREE.Matrix4().lookAt(P, from.target.add(new THREE.Vector3(0, y, 0)), new THREE.Vector3(0, 1, 0)), Q = new THREE.Quaternion().setFromRotationMatrix(m), p1 = new THREE.Vector3(at.e, y + 1.62, -at.n), q1 = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -at.h, 0, 'YXZ'));
      const begun = performance.now(), long = calm() ? 1 : 2100; let t0 = 0, last = begun, even = 0; if (to.kind === 'look') controls.enabled = false;
      o.hook(() => { // the first pictures of a new place may take long: the veil waits until they come evenly
        const t = performance.now(); if (!t0) { even = t - last < 60 ? even + 1 : 0; if (even > 3 || t - begun > 1500) { t0 = t; veil.classList.add('gone'); setTimeout(() => veil.remove(), 1000); } } last = t;
        const k = t0 ? ease(Math.min(1, (t - t0) / long)) : 0, play = moving(), look = to.kind === 'look', lens = o.lens ? o.lens() : look ? 70 : LENS[play?.kind === 'walk' ? 'walk' : play?.view] || 60; if (!look && !play) { veil.remove(); o.hook(null); return; }
        if (!look) { p1.copy(camera.position); q1.copy(camera.quaternion); } camera.position.lerpVectors(P, p1, k); camera.quaternion.slerpQuaternions(Q, q1, k); camera.fov = from.fov + (lens - from.fov) * k; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
        if (k < 1) return; o.hook(null); if (look) { controls.target.set(at.e + Math.sin(at.h) * 9, p1.y, -(at.n + Math.cos(at.h) * 9)); controls.enabled = true; controls.update(); }
      }); o.address?.(address(at)); return at;
    },
  };
}
