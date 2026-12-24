// City Centre mall: every floor level, in ONE place. The inside (citycentre.in.js, .f0.js ...), the way people walk and the dataset all read it here. Pure data.
// Metres above the entrance floor f0. That floor lies UP metres above the terrace in front, which is itself DECK above the pavement (ksr.build.js).
// UP: nine granite risers counted in the walk (1:03 four up to a landing with the scanners, 1:07 five more up to the doors), 0.167 m each: ESTIMATED to 0.15 m.
// How: f1, f2 and the ground seen from one point on the second ring (photo sphere C): people standing on the ground (1.7 m taken for each of three) give 9.9 m from the camera down to the ground; the four edges of the rings on the far side then give 4.1 to 4.3 m a storey.
// The same storeys on a corner pillar of the entrance hall (photo sphere H) come out equal to each other within 6 %. MEASURED to about 0.3 m a storey; only the sameness of the storeys is better known than that.
// Not counted here: a lower ground floor and the basement shop (Pantaloons), reached by escalators down; not built.
import { groundHeight } from '../terrain.js';
import { SILL, TOP } from './citycentre.back.data.js';
export const DECK = 2.6, UP = 1.5, STOREY = 4.2, CLEAR = 3.2;
/** Height of f0 in the city: over the pavement in front. */ export const BASE = groundHeight(-315, -478) + DECK + UP;
const SRC = ['ring', 'hall', 'walk'], MEA = 'measured from photo spheres to about 0.3 m a storey';
/** y: top of the floor. clear: floor to ceiling, estimated to 0.2 m from the shop signs. */
export const LEVELS = [
  { id: 'f0', name: 'ground floor', y: 0, clear: CLEAR, seen: 'yes', basis: 'nine steps above the terrace, counted in the walk', src: SRC },
  { id: 'f1', name: 'first floor', y: STOREY, clear: CLEAR, seen: 'yes', basis: MEA, src: SRC },
  { id: 'f2', name: 'second floor', y: 2 * STOREY, clear: CLEAR, seen: 'yes', basis: MEA, src: SRC },
  { id: 'f3', name: 'third floor', y: 3 * STOREY, clear: CLEAR, seen: 'yes', basis: MEA, src: SRC },
  { id: 'f4', name: 'fourth floor, with the food court', y: 4 * STOREY, clear: 3.05, seen: 'yes', basis: MEA, src: ['ring', 'food', 'walk'] },
  { id: 'f5', name: 'fifth floor, with the way to City Centre Road', y: +(SILL - BASE).toFixed(2), clear: 3.05, seen: 'yes', basis: 'seen in the walk; its height is that of the back doors on City Centre Road, which lies one storey over the food court (Street View altitude, whole metres)', src: ['walk'] },
  { id: 'f7', name: 'seventh floor: car park on the roof, with the bowling alley', y: +(TOP - BASE).toFixed(2), clear: 3.3, seen: 'yes', basis: 'told by the project owner; the listings of the bowling alley say "7th floor, car parking"; deck, sheds and the hut over the escalators seen from the air. Its height is the top of the walls on City Centre Road, two storeys over the back doors (Street View, about 1 m)', src: ['air', 'listing'] },
];
// The sixth floor, between the fifth and the roof, is passed by the long escalators without a stop; nobody has shown it.
// f4: the pictures show about 3.3 m; the roof of the outside leaves 3.05. The golden disc over the round hall sits 0.65 m above that ceiling, in the pictures about 1 m.
export const DISC = 3.7;
export const level = (id) => LEVELS.find((l) => l.id === id);
