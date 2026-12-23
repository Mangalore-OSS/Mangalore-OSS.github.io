// St Aloysius campus, part "chapel": measurements. Pure data, no drawing.
//
// Looked at 2026-12-23. Licences belong to the pictures; no picture is copied here, everything is drawn from what they show.
// [tour]  https://vtour.aloysiuscampus.com/?scene=60bf4d6cdca3c36f6351b254 "St Aloysius Chapel" (about 2020-21): all round from the forecourt at s 126, t -30.5; compass = hlookat - 158.5 (camera found from the columns, rest 0.2 degrees).
// [side]  https://vtour.aloysiuscampus.com/?scene=60bf4c6ffbc1a8432142eb34 "Xavier Block" (about 2020-21): the whole south side from the road at s 138, t 10.
// [film]  https://www.youtube.com/watch?v=xLbXG3Nbcbo "Campus Tour | St Aloysius deemed to be University Mangalore", channel St Aloysius University Mangaluru, about 2025, 0:04.4 to 0:06.2: front, roof, terrace, crucifix, south road from the air. Newest for colours.
// [f24]   https://commons.wikimedia.org/wiki/File:St_Aloysius_chapel,_Mangaluru_Front_view.jpg (26 May 2024, CC BY-SA 4.0)
// [s24]   https://commons.wikimedia.org/wiki/File:St_Aloysius_chapel,_Mangaluru_Side_view.jpg (26 May 2024, CC BY-SA 4.0): porch from the south-west, upper windows, crucifix
// [c24]   https://commons.wikimedia.org/wiki/File:Crucified_Jesus_Christ_statue_St_Aloysius_chapel,_Mangaluru.jpg (26 May 2024, CC BY-SA 4.0)
// [i24]   https://commons.wikimedia.org/wiki/File:Information_on_St_Aloysius_chapel,_Mangaluru.jpg (26 May 2024, CC BY-SA 4.0): the round board
// [p24]   https://commons.wikimedia.org/wiki/File:Aloysius_Chapel.jpg (26 May 2024, CC BY-SA 4.0): gulmohar petals over the forecourt
// [night] https://commons.wikimedia.org/wiki/File:St_Aloysius_Chapel_at_Night.jpg (12 January 2026, CC0): lit cross, warm lamps on the four middle columns
// [f16]   https://commons.wikimedia.org/wiki/File:St.Aloysius_Chapel,Mangalore.jpg (18 August 2016, CC BY-SA 4.0), [t16] .../File:Building_top_architecture_of_St._Aloysius_Chapel,_Mangalore.jpg (18 September 2016, CC BY-SA 4.0)
// [f06]   https://commons.wikimedia.org/wiki/File:St._Aloysius_Church_Mangalore.jpg (3 September 2006, CC BY-SA 2.0): straight on, used for the widths of arches and columns
// [sat]   Google satellite picture, 60 m view, 12.87392,74.84540 / 12.87384,74.84528 / 12.87362,74.84525 ("Map data 2026", picture date not given)
// [tower] https://vtour.aloysiuscampus.com/?scene=60caffa5adff395ed2092ee5 "Aloysius Tower" (about 2020-21): roof heights
// [day]   https://www.staloysiushighschool.com/wp-content/uploads/2026/12/DSC_4748-1.jpg (December 2026): gate and chapel, the painted line on the tar
// Inside:
// [nave]  https://vtour.aloysiuscampus.com/?scene=60bf4d5cb882c43794535234 "St Aloysius Chapel" inside (about 2020-21): all round and up from the foot of the altar steps, on the long axis at t 4.5, eye 1.2 m; west = hlookat -49.6. Widths and heights inside come from this one.
// [a25]   https://commons.wikimedia.org/wiki/File:St_Aloysius_chapel_-_altar.jpg (30 September 2025, CC BY-SA 4.0): altar, apse, steps. Newest for the altar.
// [c24a]  https://commons.wikimedia.org/wiki/File:Mangalore_2024_6.jpg and .../File:Mangalore_2024_3.jpg (6 October 2024, CC BY-SA 4.0): ceiling, galleries
// [bal]   https://commons.wikimedia.org/wiki/File:Entire_Chapel_View_from_Balcony.jpg, .../File:Left_Side_View_from_Balcony.jpg, .../File:Side_View_from_Floor.jpg (18 August 2016, CC BY-SA 4.0): the whole nave from the west balcony, gallery, columns
// The paintings are by Antonio Moscheni, about 1900. They are drawn here only as fields of colour and simple ornament of our own: which colours lie where is taken from the pictures, the figures are not copied.
// How the size was found: [f06], [f24] and [film] solved together give all proportions (rest 2.5 pixels); the scale comes from a car of known length and people in the porch, [tower] and [sat] agree within 6 %.
import { world, local, flat, inside, YARD } from './aloysius.area.js';

const clamp = (v) => Math.max(0, Math.min(1, v)), soft = (v) => { const c = clamp(v); return c * c * (3 - 2 * c); };
/** Porch floor. ESTIMATED against the yard to about 0.4 m: seven steps above the forecourt, which [tour] shows level with the gate. */
export const FLOOR = YARD + 0.75;
/** Middle of the chapel in s; its long axis runs along t, the front looks down the forecourt (compass 238). */
export const AXIS = 125.8;
/** Metres from the axis (across) and along t. Heights in the drawing are counted from FLOOR. */
export const BODY = { half: 7.1, porch: 7.05, columns: -22.3, porchWall: -21.85, front: -14.7, east: 14.9 };
/** Outline of the walls at the ground, s, t. The east end is seen only from above [sat]: five sides, walls plain. */
export const OUTLINE = [[118.7, -14.7], [132.9, -14.7], [132.9, 14.9], [130.2, 19.2], [126.4, 22.3], [122.2, 22], [119.3, 19.4], [118.7, 14.9]];
/** Roof, heights above the porch floor. MEASURED [r26]: three moments of the video solved together (rest 1.7 pixels), scale from the six porch columns: ridge 14.0, the school's ridge where it joins 13.6, both about 0.3 either way; battens over the ridge at these z. The end over the altar comes out at t 14 to 16. `eave` is where aloysius.school.js puts the school's eave: the video would rather have it 0.5 m lower and the school's front 1 to 2 m further back, which it cannot settle. */
export const ROOF = { ridge: 14, join: 13.65, eave: 10.95, mid: -1.75, seam: [-8.1, -6.6], battens: [7, 0.3, -7.5] };
/** Fall of the road along the south wall: agreed with the xavier part, which carries on at s 136.6. */
export const southRoad = (t) => YARD - 0.7 - 0.8 * clamp((t + 10) / 19);
/** Forecourt and drive: nearly level by the steps [tour], falling to the crucifix (0.55 below the yard [side]) and a little to the west and down the drive (estimated from the fence in [tour]). */
export const court = (s, t) => YARD - 0.05 - 0.2 * clamp((s - 118) / 4) - 0.45 * soft((t + 26) / 16) * soft((s - 128) / 8) * (1 - soft((s - 143) / 8)) - 0.3 * clamp((-34 - t) / 9);
/** The tar, s, t: along the gate line, steps, south wall, the bed before the main block, the red wall with the trees, back to the white post, down the drive and back up its west fence. Lines read by angle in [tour]; [sat] agrees after a shift of 1.8 m, more than that nobody can say. */
export const TAR = [[118, -42.6], [118, -22], [133.4, -22], [133.4, -10], [134, 15], [137.05, 15], [137.05, -10], [145.4, -10], [145.4, -15.7], [152, -15.7], [152, -17], [158.4, -17.2], [167, -20.4], [166.4, -23.6], [157.9, -23.6], [154.9, -26.8], [155.6, -33.8], [153.4, -37.5], [149.5, -39.8], [138.2, -39.4], [137.3, -40], [142.4, -44], [147, -47.2], [151.7, -49.5], [151.8, -53.6], [147.1, -51.9], [142.6, -50.2], [138, -48.5], [133.4, -46.7], [128.9, -44.8], [124, -44.4]];
/** Low scroll of wall with a white coping that ends at a square white post; from there a wall like the fence runs down the drive [tour]. */
export const CURVE = [[134, -37], [133.6, -36.2], [133, -35.6], [132.4, -35.4], [132.1, -35.7], [132.4, -36.2], [132.9, -36.5]], DRIVEWALL = [[133.1, -36.5], [137, -39.7], [142.4, -43.9], [147, -47.1], [151.7, -49.4]];
/** Red wall under the trees, a bed behind it [tour]. In [tour] two rows of motor cycles stand before it: they come and go and are left out. */
export const REDWALL = [[160.4, -23.4], [157.8, -23.4], [154.8, -26.7], [155.5, -33.8], [153.3, -37.6], [149.4, -40]], BAYLINE = [[140.4, -31.3], [141.05, -37.2]], ROD = [140.8, -28.8], STOP2 = [135.6, -39.5];
export const FENCE = [[117.9, -42.6], [124, -44.2], [128.9, -44.6], [133.4, -46.5], [138, -48.3], [142.6, -50], [147.1, -51.7], [151.8, -53.4]]; // west side of forecourt and drive; every point but the first is a cream post, one every 4.9 m, by its angle in [tour]
export const BREAKER = [[136.2, -47.3], [138.7, -41.4], [140.4, -42.7], [138, -48]]; // yellow hump [sat], its near end just shows in [tour]
const en = (P) => P.map((p) => world(...p)), by = (f) => (e, n) => f(...local(e, n));
const APRON = [[132.6, -10.4], [136.6, -10.4], [136.6, 15], [132.6, 15]], UNDER = [[118.4, -22.6], [133, -22.6], [133, 14.9], ...OUTLINE.slice(3, 7), [118.4, 14.9]];
/** Ground with its own height: flat() and track() from aloysius.area.js, in e, n. */
export const AREAS = [
  flat(en(UNDER), by((s, t) => { const k = clamp((s - 118.4) / 14.4); return (YARD - 0.1) * (1 - k) + (t < -10 ? court(133, t) : southRoad(t)) * k; }), 3),
  flat(en(APRON), by((s, t) => southRoad(t)), 3),
  flat(en([...TAR.slice(0, 4), ...TAR.slice(7, 14), [162, -23.6], [162, -41], [154, -46], ...TAR.slice(23)]), by(court), 4),
];
/** Circles [e, n, radius] where the guessed blocks and trees of the far view have to go, besides those on AREAS. */
export const CLEAR = [[...world(126, 0), 26], [...world(148, -32), 14], [...world(122, -50), 8]];
export const onTar = (e, n) => inside(TAR, ...local(e, n));

/** South gate: posts by the middle of each, s, t [tour] [sat] [day]. Big posts carry the letter C and a small gable; the opening between them is 6 m, its iron leaves stand open. */
export const GATE = { s: 117.6, big: [-36.8, -29.7], small: [-41.2, -39, -27.7, -24.3] };
/** The crucifix at the junction, s, t of its foot [side] [film] [sat]; heights above the ground at its foot [side]. */
export const CROSS = { at: [137.3, -13.7], top: 6.05, arm: 5.05, half: 1, step: 1.55 };
export const PRAYER = [135.5, -14.4], ROUND = [118.5, -40.9], NOPARK = [118.4, -28.7], STOPSIGN = [120.9, -38.6], PLANTER = [136, -36.9, 1.52];
/** Half round pillars on the long sides by t: [side]. The four east of 1.6 belong to the choir, whose foot is higher. */
export const PILLARS = [-14.35, -11.9, -7.4, -2.9, 1.6, 6.2], CHOIR = [8.7, 13.4, 14.65];
/** Trees one by one: s, t, kind, size, name of what is seen. Trunks from [tour], crowns from [sat] and [film]. */
export const TREES = [
  [156.4, -32.4, 'broad', 1.15, 'big dark tree, two stems'], [156.2, -30.6, 'broad', 0.95, 'its neighbour'], [156.6, -35.2, 'broad', 1, 'dark tree'], [156.6, -38.7, 'fine', 1.1, 'light green tree'], [153.8, -41.4, 'fine', 1.05, 'light green tree'], [150.4, -44.4, 'fine', 1.05, 'leaning tree behind the planter'], [158.6, -25.2, 'broad', 0.42, 'small tree in the red bed'],
  [128.6, -50.5, 'broad', 0.95, 'tree behind the fence'], [134.2, -52.6, 'broad', 1.08, 'tree behind the fence'], [141.5, -55.6, 'broad', 0.92, 'tree beside the drive'], [147.6, -58, 'fine', 0.95, 'tree beside the drive'],
];
export const GULMOHAR = [120.6, -48.6]; // stands behind the fence, bare in [tour], in flower in [f24] and [p24]
export const PALMS = [[139.2, -57.6, 9.5], [144.5, -60.2, 10.5]]; // tops above the trees in [tour], heading 0
export const ARAUCARIA = [150.7, -14.6], POLE = [144.4, -14.8], REDBED = [[145.8, -15.6], [151.6, -15.6], [151.6, -13.4], [145.8, -13.4]], HEDGES = [152, 156.4, -16.4, -14];
export const POTS = [-8.6, -7.1, -5.7, -4.4, -3, -1.7, -0.4, 0.9, 2.3, 3.8, 5.6]; // red square tubs along the south wall, by t [side]

/** Inside, metres from the axis (half widths) and along t, heights above the porch floor. CHECKED by drawing these lines over four views of [nave] (camera on the axis at t 4.6, eye 1.17): columns, lower and upper arches, west doors, balcony, galleries, cornice and steps lie within about 10 pixels, 0.1 to 0.2 m. The red columns stand opposite the pillars of the south wall. The doors in the side walls, the bench ends, the ceiling's flat width and everything of the altar are ESTIMATED from the same views.
 * NOT SHOWN: the galleries' east ends, the rooms behind the two doors beside the altar, the stairs up. */
export const INSIDE = {
  wall: 6.54, face: 3.7, column: 3.42, west: -14.16, columns: [-11.9, -7.4, -2.9, 1.6, 6.1], arch: { w: 3.1, spring: 3.05, top: 4.6 }, gallery: 5.5, upper: { w: 3.1, top: 10.05 }, cornice: [10.7, 12.2], flat: 13.35, flatHalf: 2, cove: 3.15,
  balcony: { t: -11.4, under: 4.95, rail: 6.25 }, doors: [[0, 1.62, 3.15], [-2.3, 1.23, 2.86], [2.3, 1.23, 2.86]], north: [[-4.3, 1.35, 2.85], [2.2, 1.35, 2.85]], south: [[-9.65, 1.5, 3.25], [-5.15, 1.5, 3.25], [-0.65, 1.5, 3.25], [3.9, 1.5, 3.25]],
  chancel: 7.6, end: 12.7, slit: { t: -13.27, w: 1.45, spring: 3.7 }, niche: [-2.2, 1.5, 3], lamps: 3.95, apse: [[3.6, 12.7], [1.75, 15.5]], apseLedge: 4.9, platform: 0.63, steps: [6.15, 6.45, 6.75, 7.05], benches: { from: -10.9, pitch: 0.77, west: 11, gap: 0.45, n: 19, x: [0.42, 2.35], back: 0.62 }, arch3: { spring: 8.3, r: 3.3 },
};
