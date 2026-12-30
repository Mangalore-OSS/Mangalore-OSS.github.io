// Surathkal-Kaikamba Road (SH 101), Bala: petrol stations, shelters, gates, water towers. All other houses are drawn by the general builder from place.json.
import { station } from '../nhsouth/kit.js';
import { watertower } from '../kanaroad/kit.js';

export function ka7h7(k, S, b, h) { station(k, S, b, h, { c: '#2f55a8', c2: '#e8e8e4', t: 'PETROL' }); }
export function ka7h8(k, S, b, h) { watertower(k, b, h, { c: '#d9cfb4', H: 11 }); }
export function ka7h9(k, S, b, h) { watertower(k, b, h, { c: '#6a6258', H: 10 }); }
