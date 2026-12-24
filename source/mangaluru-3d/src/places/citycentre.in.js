// City Centre mall, inside: only calls the parts in turn. Levels: citycentre.levels.js. Plan, sources and what is measured: citycentre.in.data.js. What is known of each part and what was never seen: citycentre.in.records.js.
import { materials } from './citycentre.kit.js';
import { door } from './citycentre.door.js';
import { f0 } from './citycentre.f0.js';
import { upper, top, lights } from './citycentre.floors.js';
import { escalators, steps } from './citycentre.stairs.js';
import { ups, liftParts } from './citycentre.up.js';
import { f5 } from './citycentre.f5.js';
import { f4 } from './citycentre.f4.js';
import { f7, setBase } from './citycentre.f7.js';
import { washrooms } from './citycentre.wc.js';
import { BASE } from './citycentre.levels.js';
import { life } from './citycentre.life.js';

export { solids, BOX, under } from './citycentre.walk.js';
export { carry } from './citycentre.ways.js';
export { PARTS } from './citycentre.up.js';
export function* build({ kb: k, S, root }) {
  const M = k.mats; materials(M); k.place = 'citycentre.f0'; door(k, S); yield null; yield* f0(k, S); for (const id of ['f1', 'f2', 'f3', 'f4']) yield* upper(k, S, id); top(k); yield null; k.place = 'citycentre'; yield* escalators(k); steps(root, M); yield* ups(k, S); yield* f5(k, S); yield* liftParts(M, root); yield* f4(k, S); yield* washrooms(k, S); setBase(BASE); yield* f7(k, S, root); yield* life(k, S, root, M); lights(root, M);
}
