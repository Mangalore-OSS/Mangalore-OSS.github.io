// Airport Road: North-east of KPT Junction: open roofs and petrol stations. All other houses are drawn by the general builder from place.json.
import { shelter } from '../ferryroad/kit.js';
import { station } from '../nhsouth/kit.js';

export function ar1h8(k, S, b, h) { shelter(k, b, h, { H: 4, c: '#a8483c' }); }
export function ar1h9(k, S, b, h) { station(k, S, b, h, { c: '#d9602c', c2: '#26386a', t: 'PETROL' }); }
