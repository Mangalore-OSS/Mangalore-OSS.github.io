// St Aloysius campus, part "xavier": Xavier Block, LCRI Block, the swimming pool, the main blocks with their yard, the Centenary Ground, Maffei and Arrupe Block, outsides only. Where each measurement comes from: aloysius.xavier.data.js. The inside of Xavier Block: aloysius.xavier.in.js.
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

export function* build(K) { yield* ground(K); yield* xavier(K); shutXavier(K.kb); yield null; yield* lcri(K); yield* pool(K); yield* down(K); yield* longhouse(K); yield* main(K); yield* yard(K); yield* field(K); }
