// Joins the houses of the market streets at State Bank to the drawing of the town: each house by its storeys, then what stands before it. Numbers: statebank.market.data.js.
import { buildings, others } from './statebank.market.data.js';
import { house } from './statebank.market.kit.js';
import { MORE } from './statebank.market.fronts.js';
import './clocktower.longhouse.js';
import { block } from './statebank.market.block.js';
import { GROUPS } from './statebank.market.street.js';
import { MORE as MORE2, GROUPS as GROUPS2, gables } from './statebank.market.ghs.fronts.js';
import { MORE as MORE3, GROUPS as GROUPS3 } from './statebank.market.upper.fronts.js';

const more = { ...MORE, ...MORE2, ...MORE3, sbgables2: gables }, groups = { ...GROUPS, ...GROUPS2, ...GROUPS3 };

export const MODELS = { sbblock(k, S, b, h0, P) { block(k, S, b, h0, P); GROUPS.sbblock(k, S, P); }, ...Object.fromEntries([...buildings, ...others].map(({ id }) => [id, (k, S, b, h0, P) => { house(k, S, b, h0, P, more[id]); groups[id]?.(k, S, P); }])) };
