// Speed humps and other rises in the road, as seen in pictures. Real observations only. One file for each stretch.
// Form: schemas/road-hump.schema.json. Check: node scripts/check-damage.mjs. A crossing painted on a hump is in ../crossings as a raised-crossing.
import { toMetres } from '../../geo.js';
import campus from './campus.json' with { type: 'json' };
import bejaikapikad from './bejaikapikad.json' with { type: 'json' };
import bejaijunction from './bejaijunction.json' with { type: 'json' };
import hosabettu from './hosabettu.json' with { type: 'json' };
import surathkal from './surathkal.json' with { type: 'json' };
import subhashitanagar from './subhashitanagar.json' with { type: 'json' };
import lcpairoad from './lcpairoad.json' with { type: 'json' };
import honnakattesouth from './honnakattesouth.json' with { type: 'json' };
import kodialguttu from './kodialguttu.json' with { type: 'json' };
import pintoslane from './pintoslane.json' with { type: 'json' };
import anegundi1 from './anegundi1.json' with { type: 'json' };
import anegundi4 from './anegundi4.json' with { type: 'json' };
import krishnapura3 from './krishnapura3.json' with { type: 'json' };
import krishnapura6 from './krishnapura6.json' with { type: 'json' };
/** All records; e, n: one end of the hump in metres, to: the other end, across the road. */
export const HUMPS = [campus, bejaikapikad, bejaijunction, hosabettu, surathkal, subhashitanagar, lcpairoad, honnakattesouth, kodialguttu, pintoslane, anegundi1, anegundi4, krishnapura3, krishnapura6].flat().map((d) => { const [e, n] = toMetres(d.lon, d.lat); return { ...d, e, n, to: toMetres(...d.to) }; });
