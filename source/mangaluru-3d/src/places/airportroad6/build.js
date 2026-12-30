// Airport Road, Konchady: petrol stations, shelters, gates, water towers, bridges. All other houses are drawn by the general builder from place.json.
import { station } from '../nhsouth/kit.js';
import { shelter } from '../ferryroad/kit.js';

export function ar6h5(k, S, b, h) { shelter(k, b, h, { H: 3, c: '#8a4a30' }); }
export function ar6h23(k, S, b, h) { station(k, S, b, h, { c: '#2a4a9a', c2: '#e8c83a', t: 'PETROL' }); }
