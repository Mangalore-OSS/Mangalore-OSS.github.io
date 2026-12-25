// City Centre mall, inside: where everything stands. Pure data. Frame of all floors: x along the glass front from its north end to the south (as `on(G0, G1)` in ksr.build.js), u = metres behind the front line, y above the floor.
// SOURCES, by the letters used here (links in src/data/sources.js, `citycentre`): E, A round hall from the ground; B, C from rings f1 and f2; H entrance hall from f1, Jul 2019; F food court; O entrance from outside, Jul 2019; W walk through the whole mall, posted 10 Oct 2025.
// MEASURED: plan of the round hall on the ground (E, eye taken 1.70 m high, both shop walls come out straight and 8 m from the middle); its floor pattern (E, checked against C); radius of the opening (C and E agree at 5.0 m, to 0.3 m); opening of the entrance hall (H, to 0.6 m); order of everything from the door to the round hall (W).
// ESTIMATED: how far the round hall is from the door. Google puts sphere A 55.6 m behind the front, indoors good to perhaps 10 m; here 51 m, so that all of it stays inside the drawn outline of the building. The parts behind the round hall are some metres shorter than they are for the same reason.
export const G0 = [-293.4, -448.4], G1 = [-303.7, -500.2], L = Math.hypot(G1[0] - G0[0], G1[1] - G0[1]);
const X = [(G1[0] - G0[0]) / L, (G1[1] - G0[1]) / L], U = [-X[1], X[0]];
/** Scene place [e, n] of a point of the plan. */
export const world = (x, u) => [G0[0] + X[0] * x + U[0] * u, G0[1] + X[1] * x + U[1] * u];
export const local = (e, n) => { const a = e - G0[0], b = n - G0[1]; return [a * X[0] + b * X[1], a * U[0] + b * U[1]]; };
/** The round hall: middle, radius of the opening, radius where the stepped ceiling ends. */
export const RING = { x: 29.2, u: 51, r: 5, out: 6.35 };
/** Openings, clockwise seen from above. HALL: the entrance hall; DOOR: the high space right behind the doors; WEST, EAST: the two wells with escalators. */
const box = (x0, x1, u0, u1) => [[x0, u0], [x0, u1], [x1, u1], [x1, u0]];
/** The same with a tongue of floor on the street side, where the next escalator begins, with open space on both sides of it (H, first floor). */
const tongue = (x0, x1, u0, u1, t0, t1, ut) => [...box(x0, x1, u0, u1), [t1, u0], [t1, ut], [t0, ut], [t0, u0]];
export const HALL = box(25, 35.7, 13.3, 21.4), DOOR = box(24.2, 36.7, 7.5, 10.5), W0 = [25, 35.7, 26.5, 36.6], E0 = [24.4, 34.9, 62.6, 73.2], WEST = box(...W0), EAST = box(...E0), WEST_T = tongue(...W0, 27.7, 31.3, 29), EAST_T = tongue(...E0, 27.9, 31.5, 65.7);
export const HOLES = { f1: [DOOR, HALL, WEST_T, EAST_T], f2: [HALL, WEST_T, EAST_T], f3: [HALL, WEST, EAST_T], f4: [EAST] };
/** Escalators: middle of the pair, where its lower comb begins, how far it runs. Lower end toward the street at both wells: W 1:54, 3:00; B. Which of the pair goes up: not certain. */
export const ESC = { wide: 3.05, run: 9.7, flat: 1.2, west: { x: 29.5, u: 27.7, floors: ['f0', 'f1', 'f2'] }, east: { x: 29.7, u: 64.4, floors: ['f0', 'f1', 'f2', 'f3'] } }; // east on all four: W 4:08, 7:10, 10:24, 14:56; west on f0 and f1: W 1:52, 6:19, on f2 taken for likely; on f4 the food court lies over it
/** The fourth floor turned round, 2026-12-23: the food court lies on the street side of the ring, over the entrance hall and the west well (W 14:56 to 19:32 followed step by step). Its pieces are still written in the old frame, in which it lay behind the ring; this turns them by half a turn about the ring. */
export const T4 = (x, u) => [2 * 29.2 - x, 2 * 51 - u];
/** Where no rail stands: an escalator arrives at the far end of a well, or leaves from its tongue. [x0, x1, u] */
export const GAPS = [[27.9, 31.1, 36.6], [28.1, 31.3, 73.2], [27.7, 31.3, 29], [27.9, 31.5, 65.7]];
/** The three-step dais under the east escalator on the ground, and the frame round its foot. E */
export const DAIS = { x: [27.2, 32.2], u: [61.7, 74.2], h: 0.45, step: 0.35 };
/** The glass box over the escalator down to the basement shop: opens to the round hall. E, W 2:05 */
export const DOWN = { x: [27.3, 32], u: [36.9, 44.1], pillars: [[27.55, 44.6], [31.35, 44.9]] }; // measured 8.5 m long; here 7.2, because the hall stands nearer to the street (see above)

// ---- shop lines: from A to B as somebody in front of them reads them, left to right. S = [width, name or null, look]. A number alone is a pier. Widths are shares: they are stretched to fill the line.
// Names only where a picture shows them, on that floor and side: E and W on the ground, B on f1, C on f2, H and W above. null: a lit front, name not read or not seen.
const P = 0.9, W1 = '#f4f1ea', DK = '#17181b';
const o = (bg, fg, more = {}) => ({ bg, fg, ...more });
export const LINES = {
  f0: [
    { a: [21.5, 7.4], b: [21.5, 20.6], s: [[12, 'WESTSIDE', o('#2a2220', W1, { font: 'flare', wt: 400 })], P] }, // then the lifts of the street end and a small stair: citycentre.up.data.js
    { a: [23.2, 30.2], b: [23.2, 42.8], s: [0.5, [4.4, null, o('#2b1f1b', '#e8c25a')], P, [4, 'LOUIS PHILIPPE', o('#33251f', '#f1ddb0')], P, [3.4, null, o('#231c1a', W1)], P] },
    { a: [23.3, 42.8], b: [22.4, 43.8], s: [1] },
    { a: [22.4, 43.8], b: [21.2, 46.9], s: [[1, 'WOODLAND', o('#1c4632', W1)]] },
    { a: [21.2, 46.9], b: [21.2, 48.4], s: [1] },
    { a: [21.2, 48.4], b: [21.2, 53.4], s: [[1, 'Pepe Jeans', o('#14161c', W1, { word2: 'LONDON', font: 'flare' })]] },
    { a: [21.2, 53.4], b: [20.7, 58.7], s: [P, [3.4, null, o('#20201f', W1)], P] },
    { a: [20.7, 58.7], b: [19.9, 63.6], s: [[1, 'THE BODY SHOP', o('#16352c', W1)]] },
    // the far corner is cut off here: the hillside behind the house stands in it in this model. How the real corner looks nobody has shown (ESTIMATED)
    { a: [19.9, 63.6], b: [19.6, 71.6], s: [P, [3.2, 'health & glow', o('#c4502c', W1)], P, [3.2, 'BLACKBERRYS', o('#1c1a19', W1)]] },
    { a: [19.6, 71.6], b: [22.6, 76.6], deep: 0.5, s: [0.9, [3.4, 'SNITCH', o('#121214', W1)], 1.5] },
    { a: [22.6, 76.6], b: [38.3, 76.6], s: [0.8, [4.6, null, o(DK, W1)], P, [5, "LEVI'S", o('#a81e24', W1)], P, [4.6, null, o(DK, W1)], 1.6] },
    { a: [38.3, 76.6], b: [38.3, 74.8], s: [1] }, // then the open lobby with stair and lifts [W 3:34 to 3:42]
    { a: [38.2, 64.3], b: [38, 61.2], s: [[1, 'max', o('#8f8ba6', '#2b49d8', { wt: 800 })]] },
    { a: [38, 61.2], b: [37.3, 60.6], s: [1] },
    { a: [37.3, 60.6], b: [37.3, 54.8], s: [[1, 'TITAN WORLD', o('#201d1b', W1)]] },
    { a: [37.3, 54.8], b: [37.3, 53.4], s: [1] },
    { a: [37.3, 53.4], b: [36.8, 49.6], s: [[1, 'SUVARNA WATCHES', o('#3a2c1e', '#f0d38e')]] },
    { a: [36.8, 49.6], b: [36.8, 48.5], s: [1] },
    { a: [36.8, 48.5], b: [36.8, 44.7], s: [[1, 'adidas', o('#17181a', W1, { wt: 800 })]] },
    { a: [36.8, 44.7], b: [36.4, 43.7], s: [1] },
    { a: [36.4, 43.7], b: [36.5, 27], s: [0.6, [4.6, 'RAYMOND', o('#5a1418', W1)], P, [4, null, o(DK, W1)], P, [3.8, 'U.S. POLO ASSN.', o('#6d4a2e', W1)], 0.5] },
    { a: [36.5, 27], b: [39.2, 27], s: [[1, null, o('#e9ecef', '#26282c')]] },
    { a: [39.2, 27], b: [39.2, 7.4], s: [P, [9, 'lifestyle', o('#e7e5e1', '#1c1c1e')], P, [5.6, 'STARBUCKS', o('#22342c', W1, { room: '#8a6a4a' })], 1] },
  ],
  f1: [
    { a: [21, 8], b: [21, 20.6], s: [0.6, [12, 'WESTSIDE', o('#17407f', W1, { font: 'flare', wt: 400 })], 0.4] }, { a: [21, 32.65], b: [21, 40], s: [0.3, [3, null, o('#191a20', W1)], P, [2.8, null, o('#8e1f22', W1)], 0.35] },
    { a: [21, 40], b: [19.8, 40], s: [1] },
    { a: [19.8, 40], b: [19.8, 62], s: [P, [4.6, 'REVLON', o('#121214', '#e2323a')], P, [5.2, 'VAN HEUSEN', o('#15161a', W1)], P, [5.2, 'Allen Solly', o('#1d1c24', W1)], P] },
    { a: [19.8, 62], b: [20.5, 62], s: [1] },
    { a: [20.5, 62], b: [20.5, 76.6], deep: 0.7, s: [0.5, [5, null, o('#17202e', W1)], P, [4.8, 'JOCKEY', o('#191b22', W1)], 0.6] },
    { a: [20.5, 76.6], b: [38.6, 76.6], s: [0.7, [10, 'crocs', o('#e6e8e6', '#2f8a3a')], P, [4.6, null, o(DK, W1)], 0.7] },
    { a: [38.6, 76.6], b: [38.6, 74.8], s: [1] }, { a: [38.6, 64.3], b: [38.6, 40], s: [0.4, [6, 'TRENDS', o('#17223a', W1)], P, [5.2, 'MOCHI', o('#1a1a1e', '#7fc4ff')], P, [5, 'SOLES', o('#1b1c22', W1)], P, [4.6, null, o(DK, W1)], P] },
    { a: [38.6, 40], b: [39.3, 40], s: [1] },
    { a: [39.3, 40], b: [39.3, 8], s: [0.8, [4.6, 'ARROW', o('#1b2550', W1)], P, [4.4, null, o('#20201f', W1)], P, [11.5, 'lifestyle', o('#e7e5e1', '#1c1c1e')], 1] },
  ],
  f2: [
    { a: [39.3, 8.2], b: [21, 8.2], deep: 0.7, s: [1, [6, null, o('#d8c48c', '#2c2c30')], [9, 'Baby Care', o('#d8c48c', '#d8322e', { wt: 800 })], 1.4] }, // name: H, 2019
    { a: [21, 8], b: [21, 20.6], s: [0.6, [12, null, o('#1e2126', W1)], 0.4] }, { a: [21, 32.65], b: [21, 40], s: [0.3, [3, null, o('#4a1e22', W1)], P, [2.8, null, o('#1c2a26', W1)], 0.35] },
    { a: [21, 40], b: [19.8, 40], s: [1] },
    { a: [19.8, 40], b: [19.8, 62], s: [P, [4.8, null, o('#191a1e', W1)], P, [5.4, 'Soch', o('#17171b', W1)], P, [5, null, o('#1f1a1a', W1)], P] },
    { a: [19.8, 62], b: [20.5, 62], s: [1] },
    { a: [20.5, 62], b: [20.5, 76.6], s: [0.5, [5, null, o('#1b2030', W1)], P, [5, null, o('#6a1c22', W1)], 0.6] },
    { a: [20.5, 76.6], b: [38.6, 76.6], s: [0.7, [7, null, o('#22201f', W1)], P, [7, null, o('#1c2436', W1)], 0.7] },
    { a: [38.6, 76.6], b: [38.6, 74.8], s: [1] }, { a: [38.6, 64.3], b: [38.6, 40], s: [0.4, [5.4, null, o('#7a1c20', W1)], P, [5, 'POSH', o('#1a2140', W1)], P, [5, null, o('#1d1c1b', W1)], P, [5, null, o(DK, W1)], P] },
    { a: [38.6, 40], b: [39.3, 40], s: [1] },
    { a: [39.3, 40], b: [39.3, 8], s: [0.8, [5, null, o('#1b1c22', W1)], P, [5, null, o('#24201d', W1)], P, [11, 'lifestyle', o('#e7e5e1', '#1c1c1e')], 1] },
  ],
  f3: [
    { a: [39.3, 8.2], b: [21, 8.2], deep: 0.7, s: [1, [7.4, null, o('#24201d', W1)], P, [7.4, null, o('#1b1c22', W1)], 1] },
    { a: [21, 8], b: [21, 20.6], s: [0.4, [6, null, o('#1b1c22', W1)], P, [5, null, o('#22302c', W1)], 0.4] }, { a: [21, 32.65], b: [21, 40], s: [0.3, [3, null, o('#1d1c1b', W1)], P, [2.8, null, o('#7a1c20', W1)], 0.35] },
    { a: [21, 40], b: [19.8, 40], s: [1] },
    { a: [19.8, 40], b: [19.8, 62], s: [P, [4.8, null, o('#191a1e', W1)], P, [5.4, null, o('#2a1d30', W1)], P, [5, null, o('#1f1a1a', W1)], P] },
    { a: [19.8, 62], b: [20.5, 62], s: [1] },
    { a: [20.5, 62], b: [20.5, 76.6], s: [0.5, [5, null, o('#1b2030', W1)], P, [5, null, o('#20201f', W1)], 0.6] },
    { a: [20.5, 76.6], b: [38.6, 76.6], s: [0.7, [7, null, o('#22201f', W1)], P, [7, null, o('#1c2436', W1)], 0.7] },
    { a: [38.6, 76.6], b: [38.6, 74.8], s: [1] }, { a: [38.6, 64.3], b: [38.6, 40], s: [0.4, [5.4, null, o('#7a1c20', W1)], P, [5, null, o('#1a2140', W1)], P, [5, null, o('#1d1c1b', W1)], P, [5, null, o(DK, W1)], P] },
    { a: [38.6, 40], b: [39.3, 40], s: [1] },
    { a: [39.3, 40], b: [39.3, 8], s: [0.8, [5, null, o('#1b1c22', W1)], P, [5, null, o('#24201d', W1)], P, [8, null, o('#2b2f36', W1)], P, [5, null, o('#1c1c1e', W1)], 1] },
  ],
  // W 14:56 to 19:32, J 0:23 to 0:49. From the head of the east escalators toward the hill: play zone straight on, way up to the fifth floor to its right, then lifts, a bargain market, a hall with massage chairs before the cinema, spectacles, flowers; on the north side gifts, pizza, a house of horror. ESTIMATED: all widths; how deep the hall before the cinema is.
  f4: [
    { a: [38.6, 64.3], b: [38.6, 60.2], s: [0.5, [3.4, null, o('#17181b', W1)], 0.3] },
    { a: [38.6, 60.2], b: [54.4, 60.2], s: [0.4, [13, 'MARKET99', o('#17181b', '#f2c21a', { wt: 800 })], 0.6] }, { a: [54.4, 60.2], b: [54.4, 44], s: [1.6, [12.6, 'cinépolis', o('#0f1118', W1, { shut: true })], 1.6] }, { a: [54.4, 44], b: [38.6, 44], s: [0.6, [5.6, null, o('#1b1c22', W1)], P, [4.4, 'SUN GLASSES', o('#26282c', '#e8a03a')], P, [3.2, 'PARIS GARDEN', o('#2b1f2a', '#e8cf9a')], 0.4] },
    { a: [46, 84], b: [46, 74.8], s: [0.6, [4.2, null, o('#1c1b1d', W1)], P, [3, null, o('#24201d', W1)], 0.5] },
    { a: [19.8, 43.4], b: [19.8, 62], s: [0.5, [5, 'ROYAL GIFTS', o('#8e1f22', W1)], P, [5, null, o('#1b1c22', W1)], P, [5, 'DREAM GIFT', o('#7c2430', W1)], 0.6] },
    { a: [19.8, 62], b: [20.5, 62], s: [1] },
    { a: [20.5, 62], b: [20.5, 76], s: [0.5, [8, 'PIZZA HUT', o('#1c1c1f', '#f1f1ee', { room: '#8a4a3a' })], P, [3.6, null, o('#2a2320', '#e8c25a')], 0.5] },
    { a: [20.5, 76], b: [20.5, 86.9], s: [0.5, [9, 'HOUSE OF HORROR', o('#16171a', '#d8322e', { shut: true })], 0.5] },
  ],
  // W 19:32 to 21:26: the round hall by the back doors, a supermarket whose long front runs down one side of a straight corridor toward the street, toys, clothes, bags. ESTIMATED: widths; the far end of the corridor.
  f5: [
    { a: [36.3, 88], b: [20.4, 88], deep: 0.7, s: [0.5, [7, 'SPAR', o('#c5232a', W1, { wt: 800 })], P, [6, 'SPAR', o('#e9ebe8', '#1e7a3c', { wt: 800 })], 0.7] },
    { a: [20.4, 88], b: [20.4, 27], s: [0.6, [9, 'SPAR', o('#e9ebe8', '#1e7a3c', { wt: 800, shut: true, film: '#dfe6df' })], P, [9, 'SPAR', o('#c5232a', W1, { wt: 800 })], P, [9, null, o('#1e7a3c', W1)], P, [9, 'EASYBUY', o('#1f5fae', W1)], P, [7, 'EASYBUY', o('#e9ebe8', '#1f5fae')], P, [5, null, o('#4a1e22', W1)], P, [5, null, o('#1b2030', W1)], 1] },
    { a: [20.4, 27], b: [12.5, 27], s: [0.5, [6, null, o('#e7e5e1', '#1c1c1e', { shut: true })], 0.5] },
    { a: [12.5, 27], b: [12.5, 92], s: [1, [6, null, o('#22302c', W1)], P, [8, 'STYLE UNION', o('#17181b', W1)], P, [6, null, o('#2b2f36', W1)], P, [8, 'LUGGAGE', o('#23262c', '#e8c25a')], P, [7, 'SHOE MAKER', o('#8e1f22', W1)], P, [6, null, o('#1d1c1b', W1)], P, [8, 'VISION', o('#1f4f8a', W1)], 0.8] },
    { a: [12.5, 92], b: [18, 103.5], deep: 1.1, s: [0.6, [4.6, 'U.T.', o('#1c1c1e', W1)], P, [5, 'FUNKY SHOP', o('#6a2c7a', '#f4d43a')], 0.6] }, { a: [18, 103.5], b: [27.5, 112.4], deep: 1.1, s: [0.6, [5, null, o('#24507a', W1)], P, [5, 'TOY WORLD', o('#d8a21c', '#a8242a')], 0.6] },
    { a: [59.7, 82.5], b: [39.6, 82.5], s: [1.4, [6, null, o('#1a2140', W1, { shut: true })], P, [6, null, o('#24201d', W1, { shut: true })], 4] },
  ],
};
/** The way in, metres behind the front line: four risers from the terrace, landing, five risers, platform, doors. W 0:57 to 1:09 (all depths ESTIMATED to 0.4 m); width as the outside has it. */
export const PORCH = { x: [23.5, 36.18], low: [0.3, 1.5], land: 3, high: [3, 4.5], door: 7.25, rise: [0.668, 0.832] };
/** What the floors reach over, rooms behind the shop fronts included. Kept inside the walls of ksr.build.js. */
export const SLAB = { x: [17.6, 41.6], u: [7.25, 77.6] };
/** Food court on f4, written in the frame that T4 turns: from the ring to the end wall on the street side. F, W 16:36 to 17:26, J 0:54 to 1:44. Its side of the ring is SEEN (W), its length is what the house has there, 33 m, close to what the pictures show. seats: the part between the low boards; south of it (x over 34.5) the aisle stays free for the way to the lifts and washrooms. */
export const FOOD = { x: [20.6, 38.4], u: [59, 92.3], seats: { x: [22.9, 34.4], u: [58.75, 88.6] }, pillars: [[30.9, 62.5], [30.9, 68.95], [30.9, 75.4], [30.9, 81.85]] };
/** The same as it lies in the house. */ export const FOODBOX = { x: [20, 37.8], u: [9.7, 43] };
/** The play zone at the hill end of f4: line of its red gate, depth. W 15:22, J 0:23; the depth nobody has shown. */
export const PLAY = { x: [20.5, 40.5], u: [87, 98.6] };
/** Clad pillars standing free at the corners of the openings, on every floor. H, W. */
export const PILLARS = [[24.45, 12.75], [36.25, 12.75], [24.45, 21.95], [36.25, 21.95], [24.45, 37.15], [36.25, 37.15], [23.85, 62.05], [35.45, 62.05]];
/** Boards on the edges of the entrance hall. H (2019) and W (2025) show other ones every time, so these are plain and made up, in the colours seen. [floor, side, colour, colour 2] */
export const BANNERS = [['f1', 'n', '#5f8f3a', '#7fae4d'], ['f1', 's', '#b9b2a0', '#8f7f62'], ['f1', 'w', '#a5272c', '#8a1d22'], ['f1', 'e', '#cfd3d6', '#9fb0bd'], ['f2', 'e', '#d8d3cb', '#b9b0a4'], ['f3', 's', '#c79b2c', '#a97d1c']];
