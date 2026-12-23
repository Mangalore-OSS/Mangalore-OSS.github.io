// St Aloysius Pre-University College and St Aloysius College Road: measurements in the campus frame of aloysius.data.js (s along the school front to the south-east, t to the north-east, metres). Pure data.
// Looked at 2026-12-22:
// [sat]    Google satellite picture, 12.87395,74.8444 / 12.87405,74.84452 / 12.87355,74.84395 / 12.87465,74.84365 / 12.87365,74.8441: every outline. Roofs are moved back by 0.42 m west and 0.19 m south for each metre of height.
// [tower]  vtour.aloysiuscampus.com, scene "Aloysius Tower" (about 2020-21): Science Block, red roof, canopy, heights by angle.
// [road]   karnatakajesuits.org/page/st-aloysius-pu-college-mangaluru, front of the Science Block from the road (date not given).
// [sphere] Google Maps photo sphere CIHM0ogKEICAgIDq7YzhkQE, 12.8740529,74.8444264, December 2016: the courtyard all round. The map puts it 20 m too far north-east: the angles to both buildings only fit near s 62, t -108.
// [film]   youtube.com/watch?v=gPhE_xhhY68, "St Aloysius PU College, Mangalore", channel St Aloysius Pre University College, about 2015: 1:32-1:46 forecourt and courtyard, 6:39-6:45 Loyola Hall, 12:48-12:51 General Block.
import { off, along, world, YARD } from './aloysius.area.js';
/** The levels of the road and the Science Block were read against a yard at 21.6; this carries them to the level the yard has now. */
export const RISE = YARD - 21.6;
export const SCIENCE = { main: { s: [63.5, 115], t: [-78.5, -50] }, ext: { s: [54, 63.5], t: [-79.7, -61.8] }, bay: [84, 92], eave: 8.8, ridge: 16.5, extRidge: 13.2, ridgeS: [78.7, 102.8] }; // heights above the school yard [tower]
export const GABLE = { s: [37.5, 55.5], t: [-64, -48.5], eave: 5.3, apex: 8.9 }, BACK = { s: [10, 37.5], t: [-86.4, -64], eave: 4.3, ridge: 8.5 }, BOXROOM = { s: [9.4, 24], t: [-78, -66], top: 11.3 };
export const GENERAL = { s: [26.9, 88.6], t: [-139, -126.3], floors: 4, floor: 3.55, bays: 14, curves: [31.6, 84.2] }, NWING = { s: [8.4, 18.5], t: [-144, -97], floors: 4, floor: 3.55 };
export const STAGE = { s: [49.5, 74.5], t: [-126.3, -120.4], h: 0.95 }, BRIDGE = { s: [45, 53, 72, 80], t: [-101.4, -99.5], deck: 4.75 }, KERB = -103.6;
export const LOYOLA = [[68.6, -173], [77.8, -161.4], [87.7, -154.1], [101.6, -147.3], [115, -165.4], [97.3, -185.2], [83.8, -191.2]];
export const SOUTH = [[104.5, -140], [95.7, -140.2], [96.5, -130.2], [101, -123.5], [107.8, -120.8], [133, -150], [121.9, -158.5]]; // only its roof is seen [sat]
export const SHEDS = { s: [60.7, 83.8], t: [-157, -143] };
/** Middle of St Aloysius College Road and its level. North-west of the first point it goes under trees and no picture shows it; the first point is the last bit of its surface to be seen from the air (12.87482,74.84393, 60 m). */
export const ROAD = [[-17, -79, 18.9], [-11.5, -70.4, 19.2], [-2.8, -65, 19.5], [9, -57.7, 20], [20, -50.9, 20.45], [30, -46.9, 20.8], [43, -43.7, 21.2], [60, -43.3, 21.5], [72, -43.2, 21.6], [90, -43, 21.6], [104, -41.6, 21.6], [111, -39.5, 21.6]].map(([s, t, h]) => [s, t, h + RISE]), WIDE = 5.4;
/** Courtyard level. ESTIMATED: the angles in [sphere] put the Science Block's roof edge 22 to 25 m above the courtyard, so it lies 11 to 15 m below the school yard; the satellite survey gives about 20 here, trees and roofs included. */
export const COURTLEVEL = YARD - 12;
export const PAVED = [[19, -126.3], [100, -126.3], [104, -119], [104, -103.4], [19, -103.4]];
export const FORECOURT = [[54, -192], [60, -176], [61, -157.5], [84.2, -157.5], [77.8, -161.4], [68.6, -173], [83.8, -191.2], [76, -200], [64, -200]], GROUND = [[3, -192.7], [14.3, -166.9], [44.8, -162.8], [52.7, -168.7], [48.6, -189.3], [32.8, -200.7], [17.8, -202.9]];
/** From the end of College Road to the courts, in e, n: the paved yard on the east side of the court building ([sat] 12.87482,74.84393, seen, 1 to 2 m; Google calls it Court Rd as well), level with the lane to the District Courts,
 *  and the 20 m under trees between the two. NO PICTURE SHOWS THAT 20 M: whether there is a path, steps, a wall or a gate is unknown. A trodden path stands for it, so that one can walk on; levels are the straight line between both ends. */
export const COURTYARD = [[-140.5, -95.6], [-131.6, -96.2], [-127, -101], [-125, -112], [-124.8, -124], [-126, -133], [-130, -142.4], [-136.8, -142.6], [-134.4, -106.6], [-140.5, -103.4]], COURTPATH = [[-101, -135.7, 26.8], [-107.6, -135.2, 26.45], [-113.4, -133, 26.1], [-119.4, -130.6, 25.6], [-125.6, -127, 25.2]];
const en = (P) => P.map(([e, n]) => { const x = e + 24.97, y = n + 108.23; return [x * Math.sin(148 * Math.PI / 180) + y * Math.cos(148 * Math.PI / 180), -x * Math.cos(148 * Math.PI / 180) + y * Math.sin(148 * Math.PI / 180)]; });
const WOODTOP = en([[-141, -95], [-130, -95], [-117, -112], [-100, -124], [-90, -130], [-90, -141], [-106, -142], [-126, -144], [-138, -144]]), COURTROAD = en([[-190, -73.2], [-157, -79.8], [-112, -64], [-60, -40]]).map((p) => [...p, 0]), woodoff = off(WOODTOP, 22);
/** The wood keeps clear of Court Road: within 8 m of its middle nothing is raised, from 18 m on all of it. */
const woodEdge = (s, t) => { const d = woodoff(s, t); if (d > 18) return 99; return Math.max(d, 18 * (1 - Math.max(0, Math.min(1, (along(COURTROAD, s, t)[0] - 8) / 10)))); }, woodLevel = (s, t) => { const e = world(s, t)[0], k = Math.max(0, Math.min(1, (e + 126) / 25)); return 25.2 + 1.6 * k; };
const LOW = [[4, -206], [4, -98.6], [106, -98.6], [128, -150], [118, -162], [100, -190], [78, -206]], BANK = [[19, -98.7], [122, -98.7], [122, -85], [19, -85]], SHELF = [[4, -87], [118, -87], [118, -47], [30, -49], [4, -66]];
/** Distance from the middle of the road and its level there. */
export const road = (x, y) => along(ROAD, x, y);
/** Level areas, laid over the slope one after the other: how far a point is from each, its level, and over how many metres it runs out. */
export const AREAS = [
  { d: woodEdge, h: woodLevel, ease: 18, P: WOODTOP },
  { d: off(LOW), h: () => COURTLEVEL, ease: 11, P: LOW }, { d: off(SHELF), h: (x) => RISE + Math.min(20.6, 18.9 + Math.max(0, x) * 0.04), ease: 3, P: SHELF },
  { d: off(BANK), h: (x, y) => RISE + 14.35 + 6.1 * Math.max(0, Math.min(1, (y + 98) / 13)), ease: 0.6, P: BANK }, { d: (x, y) => Math.max(0, road(x, y)[0] - WIDE / 2 - 1.5), h: (x, y) => road(x, y)[1], ease: 2.2, P: ROAD },
];
/** Trees one by one: crowns from [sat], kinds from [tower], [sphere] and [film]. [s, t, kind, size] */
export const TREES = [[44, -97, 'fine', 1.25], [50.5, -92, 'rain', 0.85], [57, -95.5, 'fine', 1.3], [63, -90, 'rain', 0.9], [69, -95, 'broad', 1.1], [75.5, -91, 'rain', 0.95], [82, -95.5, 'fine', 1.2], [89, -91, 'rain', 1], [96, -96, 'broad', 1.25], [103, -92, 'rain', 0.95], [35, -95, 'broad', 1.1], [27, -92, 'rain', 0.8], [101.5, -106, 'broad', 1.2], [36, -47.6, 'fine', 0.42], [71, -47.4, 'fine', 0.5], [96, -47.4, 'fine', 0.5], [57, -161, 'broad', 0.8], [52, -156, 'fine', 1.1], [55, -179, 'broad', 0.85], [50, -193, 'rain', 0.7], [24, -159, 'rain', 0.95], [36, -156, 'broad', 1.1], [90, -147, 'broad', 0.8], [22.5, -106.5, 'broad', 0.75], [25, -101, 'fine', 0.9], [97, -100.5, 'rain', 1.1], [110, -99, 'broad', 1.3], [117, -93, 'fine', 1.2]];
/** Closed wood between the college and the court: [sat] shows one roof of leaves, no single trees, so these stand for it. ESTIMATED. [s, t, kind, size] */
export const WOOD = [[-24, -84], [-14, -88], [-3, -84], [-30, -96], [-19, -99], [-7, -97], [2, -103], [-36, -108], [-25, -111], [-13, -110], [-2, -114], [-40, -121], [-29, -124], [-17, -122], [-5, -126], [-34, -136], [-22, -137], [-10, -139], [0, -148], [-27, -150], [-14, -152], [-4, -161], [-20, -165], [8, -156]].map(([s, t], i) => [s, t, ['broad', 'rain', 'fine'][i % 3], [1.25, 0.95, 1.2, 1.05][i % 4]]).filter((_, i) => ![7, 8, 11, 12, 15].includes(i)); // these five would stand on the drive, the yard or the block of the court; dropped after the map, so the others keep kind and size
export const PALMS = [[42, -111, 8.6], [79, -201, 9], [61, -203, 8]]; // the leaning palm in its red planter [sphere]
