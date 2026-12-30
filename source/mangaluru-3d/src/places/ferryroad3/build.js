// Kulur Ferry Road, Urva Store: petrol stations, shelters, gates, water towers, bridges. All other houses are drawn by the general builder from place.json.
import { gate, shelter } from '../ferryroad/kit.js';

export function kf3h11(k, S, b, h) { shelter(k, b, h, { H: 3, c: '#a8583c' }); }
export function kf3h14(k, S, b, h) { shelter(k, b, h, { H: 3, c: '#8f979b' }); }
export function kf3h22(k, S, b, h) { gate(k, b, h, { H: 4.4, tower: false, c: '#e09a5a', c2: '#c97a3a' }); }
