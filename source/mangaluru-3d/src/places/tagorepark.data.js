// Tagore Park, the inside: the garden round the old light house on Light House Hill. Drawn by tagorepark.js as a piece of the hill part, so it goes when the hill goes.
// Metres: e to the east, n to the north, ground at campusHeight. Compass angles in degrees.
//
// HOW THE PLACES WERE FOUND
//   [sat]  the picture from the air (Google, looked at 2026-12-23, 0.0825 m for each dot at the closest step): round basin, court of the golden rider, roofs, rings, bare paths, maze.
//   [G24]  visitor photo of Dec 2024: the bearings of the light house, the pillar, the water tank and the rider cross at (-105, -467), looking 72 degrees; the round beds and slab benches in it are measured from there.
//   [A1]   Street View, May 2025: the small gate, its two round piers and what stands behind it.
// All other pictures show WHAT is there, but not exactly WHERE. What was put in place that way is called "placed" below and "estimated" in the records.
export const GATE = { at: [-67.9, -464.4], u: [0.691, 0.723], gap: 1.63, open: 0.95 }; // u runs along the fence, to the right for somebody who comes in backwards; [A1]
export const BASIN = [-88.6, -450.9, 4.05]; // [sat], and the bearing of the pillar from [A1] and [G24]
export const COURT = [[-65.1, -450.6], [-59.4, -457.8], [-64.3, -462.6], [-70.2, -455.6]]; // paved court of the rider [sat]
/** Paths of broken laterite slabs: [points, width]. Dark lines and bare strips from the air; the first one starts at the gate. */
export const PATHS = {
  gate: [[[-68.5, -463.8], [-73.6, -459.5], [-78.6, -456.4], [-83.6, -453.6]], 2.4],
  west: [[[-93.4, -454.2], [-96.4, -457.6], [-99, -461.6]], 2.6],
  ring: [[[-93.4, -447.4], [-97, -444.4], [-100, -441.8]], 2.4],
  house: [[[-86.2, -445.2], [-83, -446.8], [-76, -446.9], [-69.6, -446.6], [-63.4, -446.9], [-57.6, -448.2], [-53.7, -448.7]], 2],
  play: [[[-62.6, -446.6], [-60.4, -442.4], [-58.8, -438.6], [-59.4, -434.6]], 1.8],
  toilet: [[[-104, -462.6], [-107.6, -461.6], [-110.6, -459.6]], 1.8],
};
/** Plaza of the same slabs between the round beds, where the photographer of [G24] stood. */
export const PLAZA = [[-96, -458.6], [-93.8, -463], [-95.4, -468.4], [-100.6, -471.2], [-106.6, -469.6], [-107.8, -464.4], [-104.8, -460.2], [-100, -457.6]];
/** Round place with the stone figure, inside curved steps grown over with moss [sat]. The figure in it: placed. */
export const RINGS = { at: [-103.4, -438.6], r: 4, steps: [5.1, 6.1, 7.1], from: 150, to: 300 }, FIGURE = [-104.6, -437.4];
export const TRAIL = [[-105.6, -469.4], [-109.4, -473.6], [-111, -479.6], [-108.4, -485.4]]; // trodden earth under the trees [sat]
export const STAR = [-103.6, -452.4, 3.3]; // dry fountain in the shape of a star; hidden under trees from the air: placed
/** Round beds: [e, n, radius, height, plants]. The first three and the square one from [G24]; the others placed after the video of Dec 2022. */
export const BEDS = [[-98.3, -465, 1.2, 0.42, 'mixed'], [-97.2, -467.7, 1.35, 0.42, 'yellow'], [-102, -462.2, 1.1, 0.42, 'low'], [-95.6, -441.4, 1.3, 0.38, 'low'], [-98.4, -446.6, 1.25, 0.38, 'mixed'], [-79.4, -459.4, 1.5, 0.35, 'yellow'], [-76.2, -455.2, 1.3, 0.35, 'low'], [-71.2, -458.2, 1.1, 0.35, 'mixed']];
export const BOXBED = [-96.2, -460.2, 2.1, 1.5];
/** Slab benches: [e, n, compass angle of the long side]; green seats of slats: [e, n, angle they face]. */
export const SLABS = [[-98.6, -463, 20], [-97.7, -461.3, 25], [-104.7, -464.7, 80], [-95.2, -455.4, 40], [-100.6, -444.6, 35], [-96.4, -448.4, 130], [-74.6, -456.4, 125], [-82.4, -457.2, 120]], SEATS = [[-79.6, -447.9, 180], [-73.4, -447.8, 180], [-85.2, -458.8, 330], [-91.6, -459.4, 20], [-68.6, -449.4, 190], [-106.4, -457.8, 100], [-60.8, -436.4, 60]];
/** Steel hoops over the paths: [e, n, compass angle of the path]. The pair by the gate [A1]; the others placed. */
export const HOOPS = [[-69.5, -463.05, 310], [-77.2, -457.3, 302], [-82.2, -454.4, 300], [-95.2, -456.2, 220], [-95.4, -445.7, 305], [-98.6, -443, 308]];
/** Ball lamps on posts [e, n, height, angle of the arm]. Six stand round the stone figure in the photo of Nov 2026, two behind the fence in [A1]. */
export const BALLS = [[-107.4, -441.6, 2.7, 60], [-100, -436, 2.7, 230], [-106.6, -433.8, 2.6, 160], [-99.8, -447.8, 2.6, 330], [-95.4, -437.6, 2.6, 250], [-109.8, -436.8, 2.5, 90], [-72.4, -462.6, 2.4, 0], [-75.2, -460.8, 2.4, 40], [-85.6, -457.6, 2.6, 330], [-93.6, -459.6, 2.6, 60], [-66.8, -445.4, 2.6, 180], [-81.6, -448, 2.6, 180], [-100.8, -459, 2.6, 160]];
/** House with the wide gable and the green-blue awnings: left and right end of its front [sat]; the front itself from a photo of April 2018 and from [G24]. */
export const HOUSE = { a: [-80.2, -444.9], b: [-70.6, -444.4], depth: 5.4 };
export const TOILET = { a: [-113.9, -458.2], b: [-111.4, -462.8], depth: 3.4, h: 2.9 }; // marked "SBM Toilet" on the map; no picture of its front: placed
export const PLAY = { sand: [[-64, -429.4], [-60.2, -434.4], [-57.4, -436.6], [-51, -430.6], [-47.4, -426.4], [-51.6, -421.4], [-58, -420.4], [-62.6, -424]], maze: [-56.4, -431], fort: [-59.6, -424.4], swings: [-51.6, -425.8] };
export const TREES = [['fine', -108.6, -447.6, 0.85], ['broad', -101.4, -449.2, 0.7], ['fine', -109.8, -454.6, 0.9], ['broad', -84.6, -462.6, 0.75], ['broad', -92.6, -443.2, 0.55]]; // crowns from the air [sat]
export const AREKA = [[-72.6, -461.2, 3.2], [-74.2, -463, 3.6], [-81.4, -461.8, 4], [-92.8, -463.4, 3], [-87.4, -443.2, 3.2], [-100.8, -469.8, 3.4], [-62.4, -443.6, 3.4]];
/** Lamps of the park at night: ball lamps burn white, the four on the pillar warm (photos of 10 Nov 2026, 19:08 to 19:15). The arm of 1.55 m that src/env.js puts under every head is taken off again. */
export const LAMPS = [...BALLS.map(([e, n, H, d]) => ({ e: e + 0.42 * Math.sin(d * Math.PI / 180), n: n + 0.42 * Math.cos(d * Math.PI / 180) - 1.55, H, arm: 0, k: 0.34, basis: 'estimated' })), { e: BASIN[0], n: BASIN[1] - 0.6, H: 3.6, arm: 0, k: 0.55, warm: true, basis: 'measured' }, { e: BASIN[0], n: BASIN[1] - 2.5, H: 3.6, arm: 0, k: 0.55, warm: true, basis: 'measured' }];
