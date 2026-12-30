// Bajpe Road, Mullakad: petrol stations, shelters, gates, water towers, bridges. All other houses are drawn by the general builder from place.json.
import { gate, shelter } from '../ferryroad/kit.js';

export function bj2h2(k, S, b, h) { gate(k, b, h, { H: 5, tower: true, c: '#d9a08a', c2: '#b0503e' }); }
export function bj2h3(k, S, b, h) { shelter(k, b, h, { H: 3, c: '#8a8f94' }); }
export function bj2h7(k, S, b, h) { gate(k, b, h, { H: 5, tower: true, c: '#d9a08a', c2: '#b0503e' }); }
