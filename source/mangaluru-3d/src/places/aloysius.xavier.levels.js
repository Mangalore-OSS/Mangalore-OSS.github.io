// Xavier Block: every floor level, in ONE place. The outside (aloysius.xavier.js), the inside (aloysius.xavier.in.js, .f2.js ...) and the dataset all read it here; no other file writes a floor height. Pure data.
// Metres above YARD. seen: 'yes' = the floor itself is in a picture, 'outside' = only its windows are, 'text' = only named in writing. basis: how the level is known.
// How: the front read by angle from the junction (tour scene Xavier, about 2020-21; camera height from the floor squares, distance from the length of the front on the satellite picture) gives the hoods and sills of the storeys above the entrance, one every 3.55 m. The same hoods seen from the pool lane count down 6 storeys below the top one.
const REEL = 'https://www.instagram.com/reel/CqCH7hPtysO/';
const FRONT = 'https://vtour.aloysiuscampus.com/?scene=60bf4c6ffbc1a8432142eb34', LANE = 'https://vtour.aloysiuscampus.com/?scene=60bf4cb11aa2a751d6129eb3', TOWER = 'https://vtour.aloysiuscampus.com/?scene=60caffa5adff395ed2092ee5';
/** Entrance floor against the yard: ties of Xavier Block from the school tower give -1.6 to -2.2, ties of the chapel's south side give -1.5. */
const F0 = -1.5, STOREY = 3.55, F1 = 3.87;
/** id: b2, b1 = below the entrance floor; f0 = the floor of the main entrance; f1, f2 ... = above it. y: top of the floor. clear: floor to ceiling, ESTIMATED as the storey less 0.35 m of slab and beam. college = the first figure of the college's own room numbers there, if proven. */
export const LEVELS = [
  { id: 'b4', name: 'fourth floor below the entrance, at the pool lane', y: F0 - 4 * STOREY, clear: 3.2, college: null, seen: 'outside', basis: 'estimated: counted down in the picture from the lane, trees hide most of it', src: [LANE] },
  { id: 'b3', name: 'third floor below the entrance', y: F0 - 3 * STOREY, clear: 3.2, college: '2', seen: 'yes', basis: 'estimated: counted down in the picture from the lane', src: [REEL, LANE] },
  { id: 'b2', name: 'second floor below the entrance', y: F0 - 2 * STOREY, clear: 3.2, college: '3', seen: 'yes', basis: 'estimated: counted down in the pictures from the lane and the tower', src: [REEL, LANE, TOWER] },
  { id: 'b1', name: 'first floor below the entrance', y: F0 - STOREY, clear: 3.2, college: null, seen: 'yes', basis: 'estimated: windows of the north wall from the tower', src: [REEL, TOWER, LANE] },
  { id: 'f0', name: 'entrance floor, signed GROUND FLOOR', y: F0, clear: 3.52, college: null, seen: 'yes', basis: 'measured against the junction to 0.2 m, against the yard to 0.5 m', src: [REEL, FRONT, TOWER] },
  { id: 'f1', name: 'first floor above the entrance', y: F0 + F1, clear: 3.2, college: null, seen: 'yes', basis: 'measured on the front to 0.3 m', src: [REEL, FRONT, TOWER] },
  { id: 'f2', name: 'second floor above the entrance', y: F0 + F1 + STOREY, clear: 3.2, college: null, seen: 'yes', basis: 'measured on the front to 0.3 m', src: [REEL, FRONT, TOWER] },
  { id: 'f3', name: 'third floor above the entrance', y: F0 + F1 + 2 * STOREY, clear: 3.2, college: null, seen: 'yes', basis: 'measured on the front to 0.3 m', src: [REEL, FRONT, TOWER] },
  { id: 'f4', name: 'top: roof terrace in front, rooms under the tiled roof behind', y: F0 + F1 + 3 * STOREY, clear: 2.6, college: null, seen: 'yes', basis: 'measured to 0.5 m from the front and the tower', src: [REEL, FRONT, TOWER] },
];
export const level = (id) => LEVELS.find((l) => l.id === id);
