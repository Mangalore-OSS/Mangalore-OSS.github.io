// Everything that is only needed south of City Centre: how the houses of Hampankatta, the clock tower and State Bank are built, their lamplight, signals, sellers and passers-by.
// src/main.js fetches it when somebody comes near (southSoon in src/route/fence.js), so that a page that starts at Bunts Hostel does not wait for it. The plain data of these places (roads, footprints, trees) is still there from the start.
import { MODELS } from './hampan.build.js';
import { hpsalmon } from './ksr.row.js';
import { hpkulya, hpadarsh, hpboards } from './ksr.west.js';
import { hpnoella, hpjos } from './ksr.balmatta.js';
import { hpcanjewel } from './ksr.jeweller.js';
import { hpround } from './ksr.yard.js';
import { hpxerox, hpcatholic, hpmoras } from './ksr.court.js';
import { hpwine, hpkala } from './ksr.verandah.js';
import { hpmayuri } from './ksr.corner.js';
Object.assign(MODELS, { hpsalmon, hpkulya, hpadarsh, hpboards, hpnoella, hpjos, hpcanjewel, hpround, hpxerox, hpcatholic, hpmoras, hpwine, hpkala, hpmayuri }); // the red and salmon house on KS Rao Road, built anew from Street View of May 2025; its new outline: src/places/ksr.row.data.js
import { southLight } from './hampan.light.js';
import { signalsHere } from './hampan.signal.js';
import { maidanLight } from './statebank.maidan.light.js';
import { maidanLife } from './statebank.maidan.life.js';
import { standLight } from './statebank.stand.light.js';
import { standLife } from './statebank.stand.life.js';
import { westLight } from './statebank.market.light.js';
import { marketStreet } from './statebank.market.stalls.js';
export { STAND_ROOFS } from './statebank.stand.rain.js';
export { MODELS };
/** Gives back what has to be done once a picture. o: scene, camera, bg, height, walls, grid, main (the lamplight of the older streets), heads(), traffic(), signals ({SIGNALS, ROUND, stands} or null), on() people wanted. */
export function southLife({ scene, camera, bg, height, walls, grid, main, heads, traffic, signals, on }) {
  const light = { heads, camera, bg, ground: height, walls }, town = { scene, height, camera, bg, traffic, grid }, crowd = () => (on() ? 1 : 0);
  const all = [southLight({ main, ...light }), westLight(light), maidanLight({ main, ...light }), standLight(light), signals && signalsHere({ scene, traffic: traffic(), ...signals }), marketStreet({ ...town, crowd }), maidanLife({ ...town, on }), standLife({ ...town, crowd })].filter((f) => typeof f === 'function');
  return () => { for (const f of all) f(); };
}
