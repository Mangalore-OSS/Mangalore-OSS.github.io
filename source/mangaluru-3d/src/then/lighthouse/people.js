// Who is on the hill: ADDED BY US, all of them. The postcard shows nobody; so nobody stands inside its frame at the moment of the picture. Six are few for an open hill with a place of prayer and a keeper's house near by, and say nothing about any real person.
// Dress as in pictures of this coast from 1898 to 1914 (film-out/tmp/SOURCES-B.md): cotton cloth wound round the hips, coat or bare chest, wound head cloth, a cotton sari, an umbrella. Heads are plain, without faces.
import { ground, wall } from './field.js';
import { walk as round } from '../hampankatta/people.js';

/** at: [u, d]; face: degrees, 0 looks away from the photographer, 90 to the right. wear: a dress of folk.js. go: metres ahead and back they walk. */
export const PEOPLE = [
  { id: 'boy', at: [-3.5, 0.5], tall: 1.38, face: 96, wear: 'vest', seed: 41, v: 2, look: 0.15 },
  { id: 'umbrella', at: [-15.2, 43.4], tall: 1.64, face: 92, wear: 'shortcoat', has: 'umbrella', tilt: [0.05, 0.12], seed: 26, go: [1.4, 9], speed: 0.95, ph: 0.2 },
  { id: 'basket', at: [15.6, 45.2], tall: 1.53, face: 98, wear: 'darksari', has: 'load', seed: 18, go: [7, 2.2], speed: 0.85, ph: 0.74 },
  { id: 'keeper', at: wall(3.55, 2.5), tall: 1.66, face: 20, wear: 'coat', on: 'turban', seed: 23, v: 0, look: 0 },
  { id: 'neighbour', at: wall(3.3, 3.7), tall: 1.6, face: 196, wear: 'grey', seed: 22, v: 2 },
];
export const places = () => PEOPLE.map((p) => { const [u, d] = p.at; return { ...p, u, d, h: ground(u, d), H: p.tall, turn: p.face * Math.PI / 180 }; });
export const walk = round;
