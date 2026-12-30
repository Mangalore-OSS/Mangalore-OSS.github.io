// Surathkal-Kaikamba Road (SH 101), Bala, northern part: petrol stations, shelters, gates, water towers. All other houses are drawn by the general builder from place.json.
import { station } from '../nhsouth/kit.js';
import { gate } from '../kanaroad/kit.js';

export function ka8h11(k, S, b, h) { station(k, S, b, h, { c: '#7a3a6a', c2: '#e8e8e4', t: 'PETROL' }); }
export function ka8h12(k, S, b, h) { gate(k, b, h, { H: 4.4, tower: false, c: '#d9a08a', c2: '#b0503e' }); }
