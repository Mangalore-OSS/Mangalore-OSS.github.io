// Administrative Block and the main blocks beside it, the yard with the ball courts before them: measurements. Pure data. s, t in metres in the campus frame; heights above the yard Y (see YARDLEVEL).
// Pictures, all looked at 2026-12-23:
// [yard]  https://vtour.aloysiuscampus.com/?scene=60bf4d9bc625f478f3593f35 "Administrative Block" (about 2020-21), camera at s 190, t -20.8; compass = hlook + 107. Headings 305 and 313 middle block, 240 and 255 north wing, 0 and 15 Administrative Block, 80 and 160 courts
// [porch] https://vtour.aloysiuscampus.com/?scene=60bf4dacaca25b215a258e97 "Administrative Block" (about 2020-21), camera at s 242, t -19.5; compass = hlook - 25. Headings 80 and 115 porch, 148 south blocks, 200 and 240 Peace Park, 0 and 300 net and courts
// [lcri]  https://vtour.aloysiuscampus.com/?scene=60bf4d1bb75c7562332b0855 heading 270: the east wall
// [sat]   Google Maps satellite, image of 2026, 145 m high, centre 12.873324, 74.845767
// How sizes were found: bearings from the two cameras cross on the same corners; the distance of the middle block (19 m) comes from the ground at its foot and fits [sat] within a metre. Everything here may be 1 m off, heights 5 %.
// CORRECTED 2026-12-23, after the project owner said a segment was missing at the corner to the chapel: on Google Maps satellite (image of 2026, 72 m high) the side to the chapel's road runs straight for about 25 m, without a notch; the tour picture from the junction, compass about 215 (scene 60bf4c6ffbc1a8432142eb34, about 2020-21), shows nine window bays in it. The part `body` now has that length; before it ended at t -1.8.
// NOT SHOWN: the south wing (only a tiled roof behind trees), the back between s 222 and 290, the court side of the cross wing. [sat] shows two newer red roofs (s 207 and 227) that no picture from the ground has: left out.
import { YARD } from './aloysius.area.js';
export const YARDLEVEL = YARD - 0.4; // ESTIMATED: the chapel's forecourt is at YARD - 0.65 and the road behind at YARD
/** Levels: floor of the ground arcade, lower and upper string course, cornice of the gables, its shoulders and steps, eaves of the parts between. MEASURED [yard] */
export const H = { floor: 0.45, string1: 5.95, string2: 11, cornice: 16.3, step: [18, 19.3, 20.5], eave: 13.05, top: 13.6, ridge: 18.2 };
/** Parts from north to south; s along the yard front, t of the front and of the back wall. */
export const PARTS = {
  north: { s: [149.2, 167.6], t: [-12.4, 11.8] }, body: { s: [144.3, 149.2], t: [-12.4, 11.8] },
  link1: { s: [167.6, 181.9], t: [-1.8, 11.8], bays: 5 }, middle: { s: [181.9, 200.3], t: [-2.2, 11.8] }, link2: { s: [200.3, 224.4], t: [-1.8, 11.8], bays: 8 },
  admin: { s: [224.4, 255], t: [-7.5, 15.5], gable: [231, 248.4] }, link3: { s: [255, 268], t: [-1.8, 15.5], bays: 4 },
  south: { s: [268, 286.4], t: [-2.2, 15.5] }, link4: { s: [286.4, 289], t: [-1.8, 15.5], bays: 1 }, end: { s: [289, 298.6], t: [-11, 17] }, // the last two ESTIMATED from [sat] and a glimpse in [porch] 148
};
/** Double stair before the middle block: x from the block's left edge, z before its wall. */
export const STAIR = { landing: [[1.4, 3.75], [14.2, 16.65]], z: [1.9, 3.5], y: 5.45, mid: [7.6, 10.4], midY: 2.7, foot: 7.4 };
export const PORCH = { s: 240, half: [1.88, 3.85], z: 7.05, beam: 3.4, top: 4.95, rail: 5.95 };
/** Hedge line, kerbs, gate; s, t. */
export const GARDEN = { outer: -17.4, inner: -12.7, north: [160, 185.8], south: [194.2, 235.4], gate: { s: [187.6, 192.5], t: -12.8 }, pine: [212.5, -7], pots: [[186.7, -17], [193.4, -16.9]], topiary: [188.4, 190.6, 192.2] };
/** Paving and courts [yard] [porch] [sat]. Volleyball: lines; the hoops stand on tar along the red wall. */
export const COURTS = { paved: [-32.4, 262], a: { s: [191.7, 209.7], t: [-21.2, -30.2] }, b: { s: [230.6, 248.6], t: [-18.2, -27.2], net: 239.6 }, tar: [[163, -31.8], [252.6, -31.8], [247.6, -56.5], [217, -53], [187, -51], [163.4, -41]], hoops: [[191.4, -42.4, 1, '#3b56b0', '#d9b33c'], [195.4, -43.2, -1, '#e2dcc0', '#e2dcc0'], [162.4, -36, -1, '#3b56b0', '#d9b33c'], [238.6, -51, 1, '#e2dcc0', '#e2dcc0'], [229, -48.6, 1, '#e2dcc0', '#e2dcc0']], lamps: [[194.4, -35.8], [214, -33]] };
/** Mother Teresa Peace Park: its red wall to the yard with three flights of three steps; big trees. [porch] 200 and 240. Beyond n -355 the ground is the hill part's. */
export const PARK = { wall: [[260.5, -17.3], [256.2, -26], [254, -30], [250.8, -39], [247.6, -56]], steps: [[253.6, -31, 4.6], [249.6, -44.5, 7.4]], up: 0.45, old: [258.4, -47], beds: [[263.5, -22.5, 'broad', 2.05, 2.5], [262.5, -34, 'broad', 2.1, 2.4]],
  // under the crowns nothing shows from above and the pictures look only at the edge: places of the trees further in from dark and light on [sat], kinds ESTIMATED. e, n
  trees: [[102, -354.5, 'broad', 1.35], [111, -362, 'broad', 1.2], [92, -356, 'broad', 1.3], [80, -354, 'broad', 1.15], [101, -368, 'rain', 1], [90, -368, 'broad', 1.1], [70, -361, 'broad', 1.05], [59, -353.5, 'broad', 1]] };
/** Line where the level top of the hill begins (from the hill part): the park climbs to it. ESTIMATED: from the yard the cars beyond the park stand about 1.4 m above the yard, and Street View gives the road beyond 33 m. */
export const CREST = [[48, -355], [102, -386]];
export const TREELINE = [[166, -46, 'broad', 1.3], [173, -49, 'rain', 1.1], [181, -53, 'broad', 1.4], [189, -55, 'rain', 1.2], [198, -56, 'broad', 1.5], [207, -57, 'broad', 1.2], [216, -58, 'rain', 1.2], [226, -59, 'broad', 1.5], [235, -60, 'broad', 1.3], [203, -58, 'palm', 11], [232, -62, 'palm', 12]];
