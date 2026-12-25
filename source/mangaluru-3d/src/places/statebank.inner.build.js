// Joins the houses of the inner roads (statebank.inner.data.js) to the drawing of the town: each house by its storeys, then what only it has, then what stands before it.
// NOT SWITCHED ON YET (24 December 2026). Still to be written before it can be:
//   statebank.inner.fronts.js: MORE, the storeys bangles, tradeboards, holes, woodupper, glassbalcony, lodgefoot, frames6, gablefloor, smallsquare and the roof "moulded" (all used in the data);
//   statebank.inner.street.js: GROUPS, what stands before the houses.
// Then two lines each in two shared files:
//   statebank.data.js: import { join as inner } from './statebank.inner.data.js'; and in the last line `export default inner({ ...BASE, ... });`
//   statebank.build.js: import { MODELS as INNER } from './statebank.inner.build.js'; and `...INNER` after `...MARKET` in MODELS.
import { houses } from './statebank.inner.data.js';
import { house } from './statebank.market.kit.js';
import { MORE } from './statebank.inner.fronts.js';
import { GROUPS } from './statebank.inner.street.js';

export const MODELS = Object.fromEntries(houses.map(({ id }) => [id, (k, S, b, h0, P) => { house(k, S, b, h0, P, MORE[id]); GROUPS[id]?.(k, S, P); }]));
