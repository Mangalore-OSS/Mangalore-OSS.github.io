// Other things seen along a street: parking places, wires, widths of the walk, advertising, road markings, ages of buildings, drains, ground.
// Real observations only. One file for each stretch. Form: schemas/street-record.schema.json. Check: node scripts/check-damage.mjs
import { toMetres } from '../../geo.js';
import court from './court.json' with { type: 'json' };
import courts from './courts.json' with { type: 'json' };
import hampankatta from './hampankatta.json' with { type: 'json' };
import clocktower from './clocktower.json' with { type: 'json' };
import mgroad from './mgroad.json' with { type: 'json' };
import maidan from './statebank-maidan.json' with { type: 'json' };
import balmattacross from './balmattacross.json' with { type: 'json' };
/** All records, with e and n in metres added (and to: the other end, for a stretch). */
export const STREET = [court, courts, hampankatta, clocktower, mgroad, maidan, balmattacross].flat().map((d) => { const [e, n] = toMetres(d.lon, d.lat); return { ...d, e, n, ...(d.to && { to: toMetres(...d.to) }) }; });
