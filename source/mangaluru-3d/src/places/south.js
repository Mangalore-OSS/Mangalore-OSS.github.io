// Everything that is only needed south of City Centre: how the houses of Hampankatta and the clock tower are built, their lamplight and signals.
// src/main.js fetches it when somebody comes near (southSoon in src/route/fence.js), so that a page that starts at Bunts Hostel does not wait for it. The plain data of these places (roads, footprints, trees) is still there from the start.
import { MODELS } from './hampan.build.js';
import { southLight } from './hampan.light.js';
import { signalsHere } from './hampan.signal.js';
export const STAND_ROOFS = [];
export { MODELS };
/** Gives back what has to be done once a picture. o: scene, camera, bg, height, walls, grid, main (the lamplight of the older streets), heads(), traffic(), signals ({SIGNALS, ROUND, stands} or null), on() people wanted. */
export function southLife({ scene, camera, bg, height, walls, grid, main, heads, traffic, signals, on }) {
  const light = { heads, camera, bg, ground: height, walls };
  const all = [southLight({ main, ...light }), signals && signalsHere({ scene, traffic: traffic(), ...signals })].filter((f) => typeof f === 'function');
  return () => { for (const f of all) f(); };
}
