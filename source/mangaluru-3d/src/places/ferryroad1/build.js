// Kulur Ferry Road, South of Kottara Chowki: petrol stations, shelters, gates, water towers, bridges. All other houses are drawn by the general builder from place.json.
import { station } from '../nhsouth/kit.js';
import { gate } from '../ferryroad/kit.js';

export function kf1h10(k, S, b, h) { station(k, S, b, h, { c: '#d9602c', c2: '#e8e8e4', t: 'PETROL' }); }
export function kf1h17(k, S, b, h) { gate(k, b, h, { H: 5, tower: true, c: '#e8902c', c2: '#c2443a' }); }
