// Fetches what moves in Kadri Park (alive.js) once somebody is near enough to see the flag. Computers only; until then it costs one distance twice a second.
import { at, POLE } from './plan.js';

/** hour(), setHour(h): time of day. play(): the player (src/game/play.js) while somebody walks or drives outside a race, else null. Hands back { update(dt) }. */
export function kadriPark({ scene, sound, camera, hour, setHour, play }) {
  const [e, n] = at(POLE.u, POLE.v); let wait = 0, asked = false, life = null;
  return { get life() { return life; }, /** Does somebody sit in the toy train? */ get riding() { return !!life?.toy.seat; }, update(dt) { if (life) { life.update(dt); return; } if (asked || (wait -= dt) > 0) return; wait = 0.5; if (Math.hypot(camera.position.x - e, camera.position.z + n) < 1400) { asked = true; import('./alive.js').then((m) => { life = m.alive({ scene, sound, camera, hour, setHour, play }); }).catch(() => { asked = false; wait = 20; }); } } };
}
