// St Aloysius campus, part "xavier": Xavier Block, LCRI Block, the swimming pool, the main blocks with their yard, the Centenary Ground, Maffei and Arrupe Block, outsides only. Where each measurement comes from: aloysius.xavier.data.js. The inside of Xavier Block: aloysius.xavier.in.js.
import { world, burns } from './aloysius.area.js';
import { xavier } from './aloysius.xavier.block.js';
import { shutXavier } from './aloysius.closed.js';
import { lcri } from './aloysius.xavier.lcri.js';
import { ground } from './aloysius.xavier.ground.js';
import { pool } from './aloysius.xavier.pool.js';
import { down } from './aloysius.xavier.down.js';
import { longhouse } from './aloysius.xavier.house.js';
import { main } from './aloysius.xavier.main.js';
import { yard } from './aloysius.xavier.yard.js';
import { field } from './aloysius.xavier.field.js';
import { setSeed } from '../textures.js';
import { lcriSide, xavierSide, longSides, shedSides, lowSides, adminFoot } from './aloysius.out.xavier.js';

/** The street lamp drawn in aloysius.xavier.ground.js. */
export const LAMPS = [burns(...world(137.5, 16.5), 4.9, 0.6)];
export function* build(K) { yield* ground(K); yield* xavier(K); shutXavier(K.kb); yield null; yield* lcri(K); yield* pool(K); yield* down(K); yield* longhouse(K); yield* main(K); yield* yard(K); yield* field(K);
  setSeed(41824); yield* lcriSide(K); yield* xavierSide(K); yield* longSides(K); yield* shedSides(K); yield* lowSides(K); yield* adminFoot(K); // what no picture shows comes last, with a seed of its own
}
