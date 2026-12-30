// Industrial Area Road, The level crossing at Jokatte: petrol stations, shelters, gates, water towers, bridges. All other houses are drawn by the general builder from place.json.
import { shelter } from '../ferryroad/kit.js';
import { railway } from '../jokatteroad/rail.js';

export function jk2h1(k, S, b, h) { shelter(k, b, h, { H: 3, c: '#7a4238' }); railway(k); }
