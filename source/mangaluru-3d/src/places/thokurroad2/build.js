// Road from Kana to Thokur, Past the lorry yards: petrol stations, shelters, gates, water towers, bridges. All other houses are drawn by the general builder from place.json.
import { station } from '../nhsouth/kit.js';

export function tk2h2(k, S, b, h) { station(k, S, b, h, { c: '#2a4a9a', c2: '#e8e8e4', t: 'PETROL' }); }
