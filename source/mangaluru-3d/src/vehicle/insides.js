// Which vehicles have an inside to drive from, and where it is made. Each file is fetched only when somebody first gets in: name -> a promise of the function that builds it.
// Phones never fetch the ones of LARGE: there these vehicles are driven from behind or above, with the drawing that also stands in the traffic (plain() below).
import * as THREE from 'three';
import { make } from './index.js';
import { ME } from '../people/me.js';
const cabin = () => import('./cabin.js');
export const INSIDES = {
  auto: () => cabin().then((m) => m.heroAuto), car: () => cabin().then((m) => m.heroCar), bus: () => cabin().then((m) => m.heroBus),
  truck: () => import('./lorrycabin.js').then((m) => m.heroLorry),
  bike: () => import('./bikecabin.js').then((m) => m.heroBike), scooter: () => import('./bikecabin.js').then((m) => m.heroScooter),
  ape: () => import('./goodscabin.js').then((m) => m.heroApe), ace: () => import('./goodscabin.js').then((m) => m.heroAce),
};
export const LARGE = ['truck', 'bike', 'scooter', 'ape', 'ace'];
/** One of LARGE without an inside: the drawing of the traffic with its driver. outside: it is never looked out of. */
export function plain(type) {
  const G = make(type, type === 'bike' || type === 'scooter' ? { crew: 1, v: { rider: true, who: ME, helmet: '#1c1d21' } } : { crew: 1 }), whole = G.getObjectByName('crew') || new THREE.Group(), self = new THREE.Group(); G.userData.body.add(self);
  G.userData.cabin = { outside: true, seats: { front: { eye: [0, 1.5, 1.2], yaw: 0 } }, whole, self, group: new THREE.Group(), update() {} }; return G;
}
