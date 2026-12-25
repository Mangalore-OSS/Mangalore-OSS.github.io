// The ground the game drives and walks on, for checks that run without a scene. src/terrain.js alone knows nothing of the parts that bring their own ground (St Aloysius hill, Lobo Prabhu Court):
// src/main.js adds their lift as each is opened. Without it Light House Hill Road lies up to 10 m too low between e -120 and 62 and ends in a bank of 8 m that nobody in the game ever drives over.
// Here all of them count as open, as they are for whoever is near. Not included: the thin layers of paving that aloysius.join.js lays on its own footpaths (under 0.2 m).
import { groundHeight } from '../src/terrain.js';
import { open, lift } from '../src/places/aloysius.data.js';
import { mine, felt } from '../src/places/lobo.data.js';
for (const p of ['school', 'chapel', 'xavier', 'hill', 'road']) open(p);
/** Lobo Prabhu Court lies over the hill and is asked first, as in src/main.js. */
export const height = (e, n) => (mine(e, n) ? felt(e, n) : groundHeight(e, n) + lift(e, n));
