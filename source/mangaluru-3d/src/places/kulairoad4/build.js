// Vidya Nagar Road, Uphill to Kana: petrol stations, shelters, gates, water towers, bridges. All other houses are drawn by the general builder from place.json.
import { station } from '../nhsouth/kit.js';
import { watertower } from '../kanaroad/kit.js';

export function ku4h3(k, S, b, h) { watertower(k, b, h, { c: '#e8e8e4', H: 12 }); }
export function ku4h30(k, S, b, h) { station(k, S, b, h, { c: '#6a2a5a', c2: '#c8403a', t: 'PETROL' }); }
