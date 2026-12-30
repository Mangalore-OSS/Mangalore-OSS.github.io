// Airport Road, Up to the circle at Bondel: petrol stations, shelters, gates, water towers, bridges. All other houses are drawn by the general builder from place.json.
import { gate, shelter } from '../ferryroad/kit.js';

export function ar12h1(k, S, b, h) { shelter(k, b, h, { H: 3, c: '#c2502f' }); }
export function ar12h6(k, S, b, h) { gate(k, b, h, { H: 5, tower: true, c: '#d9a08a', c2: '#b0503e' }); }
