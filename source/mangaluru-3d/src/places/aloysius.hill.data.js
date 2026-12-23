// St Aloysius campus, part "hill": Light House Hill Road along the campus, the college gate and its parking lot, the Idgah mosque, the old light house with Tagore Park, the City Central Library. Pure data, no drawing.
//
// Looked at 2026-12-23. Places come from two sight lines crossed (scripts/triangulate.mjs) or from the ground in one picture; good to about 0.5 m close to the road and 1 to 2 m further off.
// [A0]..[A15] Google Street View along Light House Hill Road, May 2025, west to east, e -104.8 to 81.2. Ids of all of them: PANOS in aloysius.hill.records.js.
// [C1]..[C9]  Street View up St Aloysius College Road, May 2025. [G1]..[G9] Street View round the loop past the college gate and the library, May 2025.
// [sat]       Google satellite view, 12.87187,74.84515 / 12.87235,74.84555 / 12.8718,74.84585 / 12.87185,74.84445 / 12.8725,74.8449, 73 m high ("Map data 2026", picture date not given).
// [sat2]      The same, 12.87268,74.84515 and 12.87325,74.84515, 60 m high, looked at 2026-12-23.
//             It leans: a roof h metres up lies about 0.42 h too far east and 0.19 h too far north. Taken off here.
// Heights: Street View gives 74 m for the hill road (73 at both ends of the stretch), which is 33 (32) here; whole metres only.
import { off, track } from './aloysius.area.js';
import { HILL1 } from './jyoti.line.js';

const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** The one level everything on the hill stands on. MEASURED to a metre: Street View altitudes. */
export const HILL = 33;
/** Ground of the hill: level, one metre lower at the library corner and at the west end. */
export const level = (e, n) => HILL - ss(52, 74, e) * ss(-446, -464, n) - ss(-62, -102, e);
/** Edge of the level top. Beyond it the ground runs out into the survey over 34 m: how the real slope lies there is in no picture. */
export const TOP = [[-122, -532], [-100, -530], [-52, -494], [4, -494], [40, -503], [104, -503], [122, -494], [122, -440], [106, -416], [102, -386], [84, -364], [48, -355], [14, -355], [-6, -364], [-22, -368], [-60, -370], [-104, -406], [-122, -440]];
const GAP = 34, wide = (P, h, ease) => ({ P, d: off(P, ease + 4), h, ease });
/** St Aloysius College Road inside the college's Gate 1, from the gate down to the drive before the chapel: [e, n, h], width between the fences.
 * SEEN: gate, bend, fences and both slopes from the road before the gate ([C9] at 18 and 25 degrees, May 2025): a person 63 m on stands 2.7 m below the level of the gate, so the road falls most in its first half.
 * The middle line is from the air [sat2] (12.87268,74.84515 and 12.87325,74.84515, 60 m), under trees, good to 1.5 m. The lower end is the level of the chapel forecourt; what lies between is ESTIMATED. */
export const WAY = [[-1.6, -383.9, 33], [-0.4, -382.4, 33], [4.6, -376.5, 32.75], [7.8, -369.5, 32.35], [10.6, -362.5, 31.95], [14, -354, 31.4], [17.4, -344.5, 30.85], [20.6, -334, 30.4], [23, -323, 30.1], [23.8, -312, 29.85], [22.6, -300, 29.6], [19.5, -289, 29.35], [16.3, -278, 29.15], [13.6, -269, 29], [12, -263.7, 28.93]], WAYWIDE = 6.6;
/** The two piers of Gate 1, left and right as one comes from the hill [C9]. */
export const GATE1 = { a: [-2.2, -380.8], b: [1.5, -383.9] };
/** Ground with its own height, in e, n. The second entry has no ground of its own: it only makes the box of this part wide enough for the long slope. Light House Hill Road from the library on goes down with the street (jyoti.line.js), so that both roads meet at the same height. The road in Gate 1 is laid over the slope and runs out over 12 m on both sides. */
export const AREAS = [wide(TOP, level, GAP), track(WAY, WAYWIDE + 1, 12), track(HILL1.slice(0, 4), 20.2, 4.5), { P: [[-140, -550], [140, -550], [140, -345], [-140, -345]], d: () => 99, h: () => HILL, ease: 3 }];
/** Circles [e, n, radius] where the guessed blocks and trees of the far view have to go, besides those on AREAS. */
export const CLEAR = [[-60, -440, 60], [-125, -422, 62], [10, -440, 62], [75, -430, 62], [0, -385, 40], [55, -385, 40], [20, -490, 30], [70, -492, 30], [14, -350, 9], [22, -325, 11], [22, -305, 11], [17, -283, 9]];

// ---- roads. Lines run west to east and south to north; each is the face of the kerb.
/** South kerb of Light House Hill Road [A0] [A3] [A5] [A8] [A10] [A12] [A14] */
export const SK = [[-116, -528.6], [-100.4, -515], [-76.7, -494.7], [-61.2, -480.2], [-53.4, -475.9], [-45, -473.6], [-38, -473.1], [-31, -472.9], [-17.4, -472.6], [-5, -473.2], [8.2, -474.7], [13.3, -475.3], [20.7, -477], [27.5, -479], [33.3, -480.1], [40.9, -481.3], [50, -482.8], [60.7, -483.4], [70, -484], [78, -483.2], [92, -481], [108.9, -477.2], [122, -474]];
/** North kerb west of the mouth of College Road [A0] [A1], then its west kerb up to the road gate [C1]..[C9]. */
export const NKW = [[-121.3, -514.4], [-109.5, -504.7], [-85, -484.8], [-67.6, -469.8], [-62.4, -465.9], [-57.8, -462.2], [-54, -459.6], [-50.6, -456.6], [-45.2, -448.2], [-38.6, -440.1], [-33, -432.1], [-27.1, -424], [-21.1, -415.9], [-14.7, -407.4], [-10.6, -400.6], [-10, -395.6], [-8.4, -393.2], [-5.6, -388.4], [-2.4, -380]];
/** East edge of College Road from its mouth to the corner of the loop: no kerb, the paving of the yard simply begins [C5] [C7]. */
export const CE = [[-41.5, -459.8], [-39.7, -452.4], [-33.1, -444.2], [-27.5, -436.1], [-21.6, -428], [-15.4, -419.8], [-9.6, -412], [-4, -409.4]];
/** North kerb of the main road past the mosque, round the bed of the banyan, past the shelters to the tip of the island [A4] [A6] [A7] [A9] [A10] [A12] */
export const NKM = [[-41.5, -459.8], [-31.9, -459.9], [-27.3, -459.4], [-21.6, -459.2], [-13.4, -459.7], [-6.9, -460], [1.5, -460.9], [4, -461.3], [6.8, -461.7], [11, -462.7], [14.6, -464.6], [16.5, -465.7], [18.4, -466.3], [19.5, -466.1], [20.1, -464.4], [21, -463.9], [22.8, -464.5], [27.7, -464.6], [31.2, -463.9], [37.4, -462.9], [43, -462.7], [48, -462.9], [55.8, -464.4], [61.5, -467.3], [65.4, -469.4], [67, -469.7]];
/** West and south edge of the loop road, from the tip of the island back to the corner of College Road [G3] [G5] [sat] */
export const LW = [[67, -469.7], [67.6, -468.6], [66, -463.4], [62.6, -456.6], [59.6, -450.6], [56.8, -446.4], [53.3, -441.3], [50.7, -434.8], [47, -429], [41, -423.2], [37, -420.8], [32.1, -418], [25.5, -414.4], [16, -411.2], [8, -409.8], [-4, -409.4]];
/** North and east kerb of the loop road: from the road gate past the wall to the college gate, then from the gate to the corner by the library [C9] [G1] [G3] [G4] [G5] [G7] [A14] */
export const LE1 = [[1.3, -384.2], [-0.4, -387.4], [-0.7, -389.4], [2.5, -392.7], [6.1, -395.5], [14, -399], [22, -402.8], [27.8, -406.1], [31.3, -404.9], [33, -403.1]];
export const LE2 = [[45.8, -406.2], [48, -408.7], [55.4, -414.4], [59.7, -421], [62.6, -428], [65.6, -436], [69, -446.6], [72, -453.7], [78, -464], [82, -470.8], [88, -471.5], [97.3, -469.4], [108.9, -466], [122, -461.8]];
/** Backs of the footpaths: south wall and shops [A3] [A8] [A10] [A14]; walls on the north side. */
export const SB = [[-111.6, -529.2], [-101.7, -520.7], [-78, -500.4], [-62.6, -485.6], [-55, -480], [-46, -477.4], [-27.4, -477.3], [5.9, -477.6], [15.6, -479], [20.8, -479.9], [27.4, -481.6], [28.2, -484], [39, -486.1], [47.6, -487], [68.2, -489.9], [92, -485], [108.9, -481.4], [122, -478.2]];
export const LOOPWALL = [[-0.5, -388.3], [2.2, -389.2], [9.2, -392.7], [16, -395.4], [22, -399.4], [27.8, -403.7], [33.3, -403.2]];
export const GATEWALL = [[45.9, -405], [51.7, -407], [56.8, -409.2], [58.5, -410.4]];
/** Dark rough wall of the library [G5] [G7] [G9] [A14] */
export const LIBWALL = [[69.6, -431.4], [70.2, -441], [72.6, -448.6], [76.8, -455.6], [79.8, -462], [83, -467.6], [87, -468.6], [97, -466.6], [108.9, -463.2], [122, -459]];

// ---- the Idgah mosque [A4]..[A10] [C3]..[C7] [G1] [G3] [G5] [sat]
/** Its own axes: zero at the south-west minaret, x along the hall (compass 110), y across it to the north. */
export const MO = [-7.4, -442.6], MX = [0.94, -0.342], MY = [0.342, 0.94], mosque = (x, y) => [MO[0] + x * MX[0] + y * MY[0], MO[1] + x * MX[1] + y * MY[1]];
export const HALL = { x: [0, 30.5], y: [0, 12.97], wall: 5.5, eave: 6.1, ridge: 8.4 }; // two minarets on the west gable, 13 m apart: crossed from five cameras, all within a metre
export const MINARET = { h: 9.2, at: [[0, 0], [0, 12.97]] };
/** Lean-to sheet roofs along both long sides: post lines, height at the posts and at the wall. */
export const EAVES = { south: { y: -7.6, x: [-1, 32.6], low: 3.5, high: 4.7 }, north: { y: 20.5, x: [-1.6, 31.4], low: 3.4, high: 4.8 } };
/** White slat fence on short posts before the south side, in x: up to the gate, and from the gate on. */
export const FENCE = { y: -7.6, gate: [13.2, 15.4], from: -4.9, to: 30.5, low: 1.15, top: 2.25 }, DOOR = { x: [10.6, 14.8], y: -3.6 };
/** Open paving round the mosque, from College Road to the loop: the whole island between the three roads. */
export const ISLAND = [...CE, ...[...LW].reverse().slice(1), ...[...NKM].reverse().slice(1, -1)];

// ---- street furniture, each from the pictures named
/** Curved-arm street lights [e, n, compass of the arm, height, picture] */
export const LAMPS = [[-96.4, -512.6, 325, 9, 'A0'], [-51.6, -449.4, 125, 9, 'C3'], [-23.4, -411.6, 125, 9, 'C7'], [-21.9, -458.2, 180, 9, 'A4'], [3, -460.2, 190, 9, 'A7'], [-10.7, -473.9, 0, 9, 'A5'], [5.8, -394.4, 200, 9, 'G1'], [27.7, -405.3, 215, 9, 'G3'], [83.4, -469.8, 200, 9, 'A14']];
/** Concrete poles with cross arms, in the order in which the wires run [e, n, height, picture] */
export const LINES = [
  [[-104, -520.6, 9, 'A0'], [-74, -496, 9, 'A0'], [-46, -474.8, 9.2, 'A3'], [-20.1, -474.6, 9, 'A5'], [8.7, -475.9, 9.4, 'A8'], [49.7, -484, 9, 'A12'], [76.2, -485, 9, 'A14'], [106, -479.4, 9, 'A15']],
  [[1.9, -387, 8, 'C9'], [5.1, -416.2, 8.6, 'G1'], [19.3, -418, 9, 'G3'], [52.2, -439.9, 9.4, 'G5'], [53.3, -441.9, 9.4, 'G5']],
];
/** Pairs of poles that carry a transformer [e, n], [e, n], height, picture */
export const TRAFO = [[[11.4, -476.2], [8.7, -475.9], 9.4, 'A8'], [[54.4, -410.6], [56, -412], 9, 'G4']];
export const HIGHMAST = [[18, -414.4, 11.7, 'C7 G1']], PHONEMAST = [58.6, -450.4, 12];
/** Advertising boards: [left end, right end as seen, height of the lower edge, height of the board, art, pictures] */
export const BOARDS = {
  gateL: { a: [27.2, -404], b: [31.5, -403.4], y: 2.5, h: 4, art: 'hilladmission', src: ['G3'] }, gateR: { a: [46.1, -402.3], b: [54.6, -405.2], y: 3.2, h: 6.1, art: 'hilladmission2', src: ['G4'] }, lawname: { a: [46.2, -402.9], b: [50.5, -404.4], y: 1.85, h: 1.25, art: 'hilllaw', src: ['G4'] },
  courses: { a: [2.3, -388.2], b: [5.9, -390.1], y: 1.7, h: 3.7, art: 'hillcourses', src: ['C9', 'G1'] },
  jewel: { a: [74.6, -454.6], b: [84.6, -469.4], y: 4.5, h: 4.6, art: 'hilljewel', src: ['A14', 'G9'] }, sham: { a: [72.7, -451.8], b: [75.2, -455.3], y: 2.9, h: 4.9, art: 'hilltraining', src: ['A12', 'G7'] },
  stylite: { a: [-41.6, -451.6], b: [-36.3, -453.7], y: 2.6, h: 4.8, art: 'hillsuit', src: ['A1', 'C3'] }, rohan: { a: [-10.4, -478.8], b: [-14, -488], y: 6.1, h: 3.65, art: 'hillestate', src: ['A5'] }, estate2: { a: [-46.3, -489.6], b: [-47.2, -479.4], y: 4.8, h: 3.65, art: 'hillestate', src: ['A3'] },
  home: { a: [-110, -498.6], b: [-107.3, -498.4], y: 2.9, h: 5.7, art: 'hillhome', src: ['A0'] },
  sofa: { a: [-114.9, -502.3], b: [-109.9, -498.1], y: 2.3, h: 3.5, art: 'hillsofa', src: ['A0'] }, helmet: { a: [-108.9, -500.4], b: [-107.4, -499.2], y: 1.75, h: 0.85, art: 'hillhelmet', src: ['A0'] },
  snooze: { a: [26.8, -482.6], b: [21.9, -481.6], y: 3.4, h: 8, art: 'hillmattress', src: ['A8'] },
};
/** The two bus shelters: front corners, left to right as seen from the road [A10] [A12] */
export const SHELTERS = [{ a: [31.07, -460.7], b: [40.26, -458.4] }, { a: [46.95, -458.4], b: [56.2, -460.7] }]; // middle of the first and the last column of the front row, crossed from [A9] to [A13]
export const CABIN = { a: [-30.8, -454], b: [-27, -454], d: 2.2, h: 3 }; // grey police cabin [A4]

// ---- the college gate and what lies behind it
export const ARCH = { a: [33.6, -402.5], b: [44.9, -405.6], h: 5.3, rise: 1.0 }; // outer faces of the two legs, crossed from [G3] and [G4]
/** The parking lot [sat] [G3]. Rows of cars are in STANDING. */
export const LOT = [[33.4, -403.2], [27.8, -403.7], [19.9, -397.6], [18.4, -391.4], [28.6, -369.4], [33.6, -362], [48.4, -366.6], [76.4, -376], [88.7, -382.4], [68.4, -407.4], [58.5, -410.4], [45.9, -405]];
export const GARDEN = [[82, -392.6], [89.6, -392.8], [92, -396], [95.2, -405.6], [93, -408.4], [79, -409], [76.4, -406.6]]; // three-sided bed with bikes stood all round it [sat]
export const SAHODAYA = [[14, -364.2], [27.2, -370.3], [17.2, -391.6], [5.8, -384.8]]; // dark red sheet roof [sat]; the front is hidden by trees in [G1]
export const BRIO = [[-18.6, -373.8], [-3.8, -383.3], [-8.9, -391.4], [-24.4, -382.8]]; // red hipped roof [sat], front from [C9]
/** Dark grey block of eight floors with orange bands, in two wings: roofs [sat], height and the south-west corner crossed from [A1] and [A7] (27 m both times) */
export const GREY = { h: 27, wings: [[[-66.1, -379.8], [-54.1, -377.8], [-50.7, -399.6], [-62.4, -401.7]], [[-44.3, -384.4], [-36, -382.3], [-34.4, -392.2], [-43, -394.3]]] };
/** White towers with blue glass bands behind the park. Ground plan: open building outlines (src/data/around.json), which the sight lines from [A1] and [A2] to the four blue bands meet within a metre or two. Tops from [A1] [A2], give or take 5 m.
 * Wings as seen from the park, left to right: [left end, right end, height, blue band or not]. */
export const TOWERS = [[[-163, -462], [-153.4, -456], 53], [[-153.4, -456], [-147, -449], 59, 1], [[-147, -449], [-139.4, -438], 56], [[-139.4, -438], [-132.6, -431], 67, 1], [[-132.6, -431], [-120, -420.6], 63], [[-120, -420.6], [-113, -416.6], 67.5, 1], [[-113, -416.6], [-100, -408.6], 64], [[-100, -408.6], [-94, -401.4], 54, 1], [[-94, -401.4], [-80.4, -395.4], 50]];
/** South-west end of the same towers. Seen from City Centre Road (picture C6 there, IJGmH46wrzIgDCz3vn6KCQ) its wall runs from compass 14.4 to 30.4 and its top is 60 degrees up; the outline as it stands in the open data, without the shift used for other blocks, gives 13.8 and 31.5 and a top at 85 to 90 m;
 * from [G3] the same end shows at 253.3 to 255.2, 14 degrees up: 85 m. So 86 m, good to 3 m, and the outline is not moved. s: end wall, west: north end of the narrow side, back: wall set back on the right; T, T2: metres over the hill. */
export const TOWEREND = { s: [[-167.4, -468.5], [-155.4, -469.3]], west: [-167, -461.8], back: [[-155.2, -460.9], [-147.1, -461.4]], T: 53, T2: 55.5 };
export const REDSHED = [[79, -413.2], [104.4, -420.4], [103.4, -424], [78, -416.8]]; // long narrow red roof north of the library [sat]; its west end is hidden from the road by the low building in front
/** Low cream building with a brown double gate, east of the college gate [G4] [G5] */
export const GATEBOX = { a: [66.6, -417.1], b: [67.1, -421.8], depth: 10, h: 4.4 }, KIOSK = { a: [57.8, -411.4], b: [61, -415.8], h: 3.1 };
/** City Central Library: long red roof [sat], front seen between trees [G5] [G7] [G9] */
export const LIBRARY = [[79.9, -422.2], [90.8, -421.2], [92.4, -448.8], [96, -453.6], [94.2, -457.8], [97.2, -464.4], [85.4, -464.8], [84.5, -459.4], [82, -459.4]];
export const YARDBLOCK = [[106.4, -427], [119.6, -429.4], [124.4, -438.4], [122, -445], [102.2, -440.2]]; // unfinished grey block behind the library, from the air only

// ---- south side
/** Buildings along the south footpath: left and right end of the front as seen from the road, storeys, height. */
export const CLINIC = { a: [39, -486.1], b: [28.2, -483.9], h: 11.8, depth: 11 }, ROW = { a: [68.2, -489.9], b: [39, -486.1], h: 7.2, top: 11, depth: 10 }, SHOPS = { a: [92, -485], b: [69.3, -488.3], h: 6.9, depth: 10 };
export const SGATE = [[20.8, -480], [17.2, -479.3]]; // black iron gate in the south wall [A8]

// ---- the park [A0] [A1] [A2] [C3] [C5] [sat]
export const LIGHTHOUSE = [-78, -437.1], STATUE = [-64.6, -456.1], FOUNTAIN = [-88.6, -450.9, 4.05], TANK = [-38.4, -419, { r: 8.2, foot: 14.6, rim: 18.6, top: 21.6 }];
export const PARKFRONT = [[-117, -506.6], [-101, -493.4], [-78, -474.8], [-72.5, -469.2], [-66, -462.4], [-59.4, -457.4], [-56.6, -453.6]], PARKSIDE = [[-53.6, -450.4], [-50.6, -446], [-41, -434.4], [-37.7, -430.1], [-34.9, -426.3]];
export const PARKSIGN = [[-68.9, -465.5], [-66.6, -463.1]], REDHOUSE = [[-86, -421.6], [-68, -422], [-69.4, -436.6], [-74.4, -439.6], [-79.4, -426.8], [-86.4, -426.8]];

/** Tall sign of a training institute on the footpath before the library [G5]: middle, compass it faces, width, lower and upper edge */
export const TOTEM = [65.6, -431.8, 250, 1.45, 2.2, 8.2];
/** Tower of about 25 floors south of the road, lilac grey with white beams [A4]. Ground plan: near corner from three sight lines ([A0] [A4] [A10]) that meet within 3 m, the east and west corner from two each; the far corner follows from them.
 * tops: roof in steps, [metres along the front from the near corner, height over the hill]; beams: white slabs across, heights read off [A4], every third floor. Heights good to 3 m. */
/** Long house with a red tiled roof behind the stone wall: two corners from the air, crossed with [A4] (bearings 217 to 231); height from [A4]: ridge 4.3 m over the road there. Its back half and its walls are estimated. */
export const TILED = { p: [[-57.9, -504.4], [-71.9, -518.6], [-79.9, -510.7], [-65.9, -496.5]], ridge: 4.3, rise: 2.5 };
export const SOUTHTOWER = { p: [[-42.7, -551.5], [-51, -533.2], [-79.6, -541.5], [-71.3, -559.8]], tops: [[6, 79], [13, 77.5], [21, 76], [40, 74.5]], beams: [6.9, 17.2, 27.5, 38.2, 48.7, 59, 69.4] };
/** Trees one by one: [kind, e, n, size, pictures]. Crowns from [sat] with the lean taken off, trunks from Street View where it shows them. */
/** Low stained wall between College Road and the water tank, from the end of the park wall to the way in below the tank; crossed from [C7] and [C8]. */
export const TANKWALL = [[-34.9, -426.3], [-30.1, -420.2], [-28.6, -413.6], [-30.3, -410]];
/** Paved corner with a round kerb where the way in below the tank leaves College Road: kerb and back edge, two poles with a transformer frame, a lamp post, boards; foot points from the look down out of [C8], good to a metre. */
export const TANKCORNER = { kerb: [[-23.9, -417.4], [-23.6, -416.1], [-22.2, -413.5], [-21.7, -412], [-22.5, -410.6], [-24.4, -409], [-27.4, -407.5], [-30.8, -407]], back: [[-28, -417.4], [-28.3, -413.7], [-30, -410.1], [-31.2, -408]], poles: [[-24.3, -413.5], [-25.8, -413.1]], lamp: [-24.1, -415.8], board: [-29.3, -409.3] };
/** The way in below the tank, old grey-brown tar with dust on it, and the low orange wall with grey piers before the dark grey block [C8]. */
export const TANKLANE = [[-22.6, -410.6], [-21.8, -412], [-22.3, -413.5], [-23.6, -416.1], [-23.9, -417.4], [-22, -417.2], [-20.8, -416.1], [-14.4, -407.6], [-10.3, -400.8], [-13, -396.4], [-24, -396], [-37.2, -399.4], [-41, -406.6], [-31.4, -407], [-27.4, -407.2], [-24.2, -408.7]], ORANGEWALL = [[-43, -409], [-41.4, -406.1], [-38.6, -396.5]];
/** [kind, e, n, size, seen in]. Where a picture settles the species: its name in src/flora/species.js, height in metres and radius of the crown, read from the picture [C7] [G5] [A4]. The others are only groups: nobody could tell them for certain. */
export const TREES = [
  ['broad', -30.6, -423.2, 0.7, 'C7'], ['broad', -27.7, -417.6, 0.75, 'C7'], ['broad', -31.6, -411.6, 0.75, 'C7 C8'], ['broad', -37, -431, 0.7, 'C5'],
  ['broad', -33.4, -456.9, 1.35, 'A4'], ['broad', -24.6, -457.6, 1.05, 'A4'], ['badam', -7.4, -425, 8.2, 'C7', 2.3], ['broad', 8.1, -410.9, 1, 'G1 G3'], ['broad', 10.9, -411.4, 1.05, 'G1 G3'], ['badam', 48.6, -446.4, 8, 'G5', 4.2], ['broad', 62.4, -455, 0.45, 'A12'],
  ['gulmohar', -25.4, -417.6, 10.5, 'C7 A4', 7], ['broad', -58, -441.6, 0.8, 'C3'], ['broad', -44.6, -432.6, 0.85, 'C5'], ['broad', -80.6, -471.4, 1.2, 'A0'], ['broad', -92.4, -481.6, 1.3, 'A0'], ['broad', -101.6, -489.4, 1.35, 'A0'], ['broad', -110.4, -496.6, 1.3, 'A0'], ['rain', -106.8, -489.8, 1.1, 'A0'], ['broad', -96.6, -484.6, 1.2, 'A0'], ['fine', -87.2, -477.6, 1.2, 'A0'], ['broad', -113.6, -488, 1.15, 'A0'], ['broad', -92.4, -471.6, 1.1, 'sat'], ['broad', -108, -474, 1.1, 'sat'], ['broad', -99.6, -420, 1.25, 'sat'], ['broad', -110, -436, 1.2, 'sat'], ['broad', -57, -425.4, 1.1, 'sat'], ['broad', -47, -417.6, 1, 'sat'], ['broad', -91, -409.6, 1.1, 'sat'], ['broad', -68, -447.4, 0.55, 'sat'],
  ['broad', -26.6, -398.6, 1.1, 'sat'], ['broad', -35.6, -397.4, 1.1, 'sat'], ['broad', -44, -407, 1, 'sat'], ['broad', -1.6, -375.4, 1.2, 'C9'], ['broad', 1.6, -371.6, 0.9, 'sat'],
  ['broad', 10.3, -393.6, 0.75, 'G1'], ['broad', 16.4, -396.6, 1, 'G1'], ['broad', 21, -399.6, 0.8, 'G3'], 
  ['rain', 34, -358, 0.7, 'G3'], ['rain', 47, -360, 0.75, 'G3'], ['rain', 60, -365.6, 0.75, 'G3'], ['rain', 73, -369.6, 0.75, 'G3'], ['broad', 84.4, -372.4, 1.05, 'sat'], ['rain', 76.1, -416.1, 1.05, 'G4 G5'], ['broad', 79, -421.6, 0.95, 'G4 G5'], ['broad', 86.6, -399.4, 0.5, 'sat'],
  ['broad', 69, -438.2, 0.85, 'G5'], ['broad', 72.4, -444.6, 0.95, 'G7'], ['broad', 75.6, -439.4, 0.8, 'G7'], ['rain', 100, -462, 0.65, 'sat'], ['broad', 109.4, -457.4, 1.05, 'sat'], ['broad', 98, -447, 0.75, 'sat'], ['broad', 117, -453.6, 1, 'sat'],
  ['broad', -27, -484, 0.85, 'A3'], ['broad', -32.6, -485, 0.45, 'A3'], ['broad', -19.6, -491.5, 1.35, 'A5'], ['broad', -6.4, -491.4, 0.95, 'A5'], ['broad', 7.4, -486, 1.2, 'A8'], ['fine', 14.6, -484.6, 0.8, 'A8'], ['broad', 3.6, -489, 1.05, 'A8'], ['broad', 11.4, -488.4, 1.1, 'A8'],
];
/** Banyans with trunks of many roots: [e, n, width of the trunk, size] [A9] [A10] [C9] [C3] */
export const BANYANS = [[18.2, -464.4, 3.2, 1.2], [34.4, -449.4, 4.2, 1.35], [-14.6, -400.4, 2.4, 0.75], [-49.6, -451.2, 1.5, 0.8], [24.3, -459.9, 0.95, 0.62]]; // the last one leans over the way into the yard [A9]
export const PALMS = [[40.5, -357.6, 9], [37, -356.4, 8.4], [-88.4, -462, 7], [-91.2, -462.4, 6.4]]; // two behind the gate [G4], two in the park [A2]
/** Tall drooping mast trees by the park gate on College Road [C3] */
export const MASTTREES = [[-54, -445.3, 14], [-51.9, -440, 13.5]];

/** Vehicles that stood still in the pictures, in the form src/traffic.js reads (standing: [kind, e, n, compass, extras]). Extras are explained in aloysius.parked.js. Drawn by aloysius.parked.js, not part of the traffic. [sat] [A0] [C3] [C5] [C9] [G1] [G3] [G4] [G7] */
const row = (n, a, b, deg, kinds) => Array.from({ length: n }, (_, i) => [kinds[i % kinds.length], +(a[0] + (b[0] - a[0]) * i / (n - 1)).toFixed(1), +(a[1] + (b[1] - a[1]) * i / (n - 1)).toFixed(1), deg]), CARS = ['hatch', 'suv', 'sedan', 'hatch', 'tall', 'mpv', 'suv'];
export const STANDING = [
  ...row(5, [37.6, -368.2], [46.4, -371.6], 12, CARS), ...row(5, [30.4, -382.6], [37.8, -385.6], 40, CARS), ...row(6, [52.4, -377], [62.6, -381.6], 12, CARS), ...row(4, [61.6, -382.6], [72.4, -388.4], 12, CARS), ...row(7, [54, -391.6], [66.6, -397.6], 38, CARS), ...row(3, [68, -376.8], [82, -380.2], 105, ['hatch', 'sedan', 'suv']),
  ...row(8, [15.8, -415.2], [38, -424.4], 15, CARS), ...row(4, [-5.6, -418.4], [1.4, -420.4], 15, CARS), ...row(3, [44.6, -422.2], [52, -431.4], 145, CARS), ...row(12, [70.6, -442.4], [77.4, -457.8], 60, ['scooter', 'bike', 'scooter']), ...row(10, [7, -394.8], [17, -399.4], 20, ['scooter', 'bike']), ...row(12, [-42.6, -441], [-33.8, -429.2], 120, ['bike', 'scooter', 'bike']), ...row(8, [70.6, -482.2], [82.4, -481.4], 15, ['scooter', 'bike', 'scooter']),
  ['sedan', 60.2, -433.2, 150], ['suv', 64.3, -441, 152], ['hatch', 67.4, -447, 332], ['suv', 57.6, -446, 332], ['suv', 55, -441, 331], ['hatch', 53, -436.8, 330], // both sides of the loop before the library [G5] [G7]; two more that stood there are vehicles of the race over the hill
  ...row(2, [-32.7, -454.9], [-31.7, -454.7], 6, ['scooter', 'bike']), ...row(3, [-26, -454.9], [-24, -454.4], 352, ['scooter', 'bike', 'scooter']), // both sides of the police cabin [A4]
  // yard west of the mosque: three cars nose to the gable, a row along the kerb with a box lorry, two white tempo travellers by the police cabin, a rickshaw with its driver [C3] [C5]
  ['sedan', -9.1, -437.3, 110, { color: '#e4e4e0' }], ['hatch', -8.2, -434.9, 108, { color: '#dcdedc' }], ['suv', -7.4, -432.4, 112, { color: '#2a3038' }],
  ['truck', -23.3, -435.9, 92, { color: '#e8e6e0', v: { closed: true }, size: 1.15, fixed: true }], ['hatch', -24.7, -438.6, 93, { color: '#e6e6e2' }], ['sedan', -27, -441.1, 90, { color: '#55585c' }], ['suv', -21.2, -441.2, 95, { color: '#1f2f4c' }], ['hatch', -19.4, -444, 100, { color: '#e0e0dc' }], ['hatch', -16.4, -446.2, 104, { color: '#8e1f22' }],
  ['van', -33.4, -446.1, 238, { color: '#eeece6', size: 1.6 }], ['van', -27, -448.9, 264, { color: '#e9e8e2', size: 1.6 }], ['sedan', -37, -450.7, 140, { color: '#e4e4e0' }], ['auto', -41.9, -452.6, 44, { crew: true, v: { back: 0 } }],
  // bus at the stop, set down between the two shelters so that both are seen; the place is ESTIMATED, a bus on the road before them is in [A13]
  ['bus', 43.6, -464.55, 91, { crew: true, fixed: true }],
  // rickshaws that wait in the yard behind the shelters, more or less in a file [A9] [A12]
  ['auto', 31.4, -441.6, 86, { crew: true, v: { back: 0 } }], ['auto', 34.5, -441, 90, { v: { back: 0, driver: false, band: '#24508f', word: 'NAMMA AUTO' } }], ['auto', 37.7, -440.9, 84, { v: { back: 0, driver: false, band: '#24508f', word: 'NAMMA AUTO' } }], ['auto', 41, -440.2, 95, { crew: true, v: { back: 0 } }], ['auto', 44.4, -440.6, 88, { v: { back: 0, driver: false, band: '#24508f', word: 'NAMMA AUTO' } }], ['auto', 49.6, -452.6, 246, { v: { back: 0, driver: false, band: '#24508f', word: 'NAMMA AUTO' } }], ['auto', 52.9, -451.2, 238, { crew: true, v: { back: 0 } }],
  ['bike', 23.5, -457.7, 200], ['scooter', 26.6, -455.2, 75], ['bike', 27.1, -453.9, 101], ['scooter', 26.5, -452.3, 82], ['scooter', 12.4, -424.4, 192], ['bike', 13.6, -424.9, 176], ['scooter', 15.7, -425.8, 214], ['bike', 19.4, -427, 188], ['scooter', 20.6, -427.2, 196], // two-wheelers, unevenly, at the corner of the mosque and before its north side [A9] [G1] [G3]
  ['suv', -20.2, -414.6, 36], ['suv', -24.1, -419.6, 35], ['bike', -26.4, -423.4, 100], ['scooter', -27.2, -424.4, 104], ['hatch', -30.4, -428.3, 217], // nose to tail along the low wall below the water tank [C7]
  ['hatch', -47.2, -452.2, 39], ['scooter', -45.3, -449.4, 120], ['scooter', -8.6, -397.4, 330], ['scooter', -7.9, -396.3, 322], ['bike', -7.2, -394.8, 250], // at the west kerb [C3], before the steps of the cafes [C9]
  ...row(8, [-108.1, -501.1], [-100.9, -495.1], 318, ['scooter', 'bike', 'scooter', 'scooter']), ...row(7, [-96.6, -491.5], [-90, -486], 322, ['bike', 'scooter', 'scooter']), ...row(6, [-86.5, -483.2], [-81.2, -478.9], 316, ['scooter', 'scooter', 'bike']), // on the footpath, noses to the wavy wall of the park [A0]
];
