// Kulur Ferry Road, Kottara: petrol stations, shelters, gates, water towers, bridges. All other houses are drawn by the general builder from place.json.
import { gate, shelter } from '../ferryroad/kit.js';

export function kf2h13(k, S, b, h) { shelter(k, b, h, { H: 3, c: '#8f979b' }); }
export function kf2h20(k, S, b, h) { gate(k, b, h, { H: 4.4, tower: false, c: '#ece4da', c2: '#d9683a' }); }
