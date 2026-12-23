// Centenary Ground below the main blocks, and what stands round it: canteen, Maffei Block, Arrupe Block. Pure data. e, n in metres, heights above the sea of the scene.
// Pictures, all looked at 2026-12-23, all about 2020-21:
// [field] https://vtour.aloysiuscampus.com/?scene=60bf4c901aa2a751d6129eb2 "Centenary Ground": camera at e 192, n -302, compass = hlook + 151.6. Headings 35 Arrupe Block and canteen, 62 Maffei Block, 93 east side of the main block, 125 cliff and concrete wall, 154 and 169 LCRI Block from below, 188 cars and trees, 300 flats
// [maffei] .../?scene=60bf4d2ac625f478f3593f33 "Maffei Block (IT Block)": camera about e 131, n -371 (4 m); compass = hlook + 246
// [arrupe] .../?scene=60bf4d4caca25b215a258e96 "Arrupe Block": camera about e 182.4, n -428.3, 5.9 m before the wall, straight before the entrance; compass = hlook + 23
// [canteen] .../?scene=60caffe1cef0a24d51152127 (inside the sheet shed) and 60caffd2ed77e057d03effe4 (a hall, inside only): which building the hall is in, no picture shows
// [sat] Google satellite picture (imagery 2026), 290 m high, centre 12.87256, 74.847
// The bearings of eight corners agree with [sat] within 2 degrees at the main block, LCRI and the north corner of Arrupe Block, within 5 at its east corner and at Maffei Block (there the middle between both is drawn). Heights from three buildings disagree by several metres: the level of the ground is ESTIMATED between them and agrees with the survey (13 to 17).
// NEWER: on [sat] of 2026 a big new building stands on the south end of the ground and a steel frame before it. No picture from the ground shows them, so the ground is drawn as it was in 2020-21.
import { off, track } from './aloysius.area.js';
import { GATEWAY, STAIR } from './jyoti.line.js';
export const FIELD = 13.5;
export const EDGE = [[153, -262], [155, -286], [157, -305], [161, -328], [166, -347], [180, -352], [204, -359], [231, -363], [233, -290], [233, -200], [178, -200], [163, -226]];
/** Goals: middle, compass of the opening, width, height, depth. Bearing and foot measured, sizes of the big ones as the rules have them. */
export const GOALS = [[190.4, -333.5, 0, 7.32, 2.44], [190.2, -266, 180, 7.32, 2.44], [175.8, -340, 25, 3, 2.1], [219.8, -338.5, 325, 3, 2.1], [170.5, -256.5, 150, 3, 2.1], [229.6, -290, 255, 3, 2.1]];
/** Concrete wall in the cliff: ends, foot and top. MEASURED [field] 125, 1.5 m */
export const RETAIN = { a: [151.3, -304.5], b: [151.1, -293.6], top: 21.8 };
export const SHED = { a: [166.3, -353.6], b: [178.8, -358.4], deep: 7, floor: 16, eave: 19.2, back: 20 }; // canteen, front edge towards the ground
export const LOW = [[149.5, -353.5], [155, -351.5], [160.5, -356], [163.6, -363.5], [164.5, -374], [160, -383], [155.5, -382], [145.5, -361]], FIN = [169, -377]; // orange block with the round front; a slanted wall runs from its fourth corner to FIN
/** Corners: north, east, south, west, then the inner corner and the west side of the wing towards the main block. ESTIMATED to 4 m. */
export const MAFFEI = { p: [[145, -361], [155, -381.5], [118.5, -409], [114.8, -393.3], [140, -379.6], [142, -363]], foot: 17, roof: 38, attic: 41, tower: 44.5 };
/** Roof corners [sat], heights from [field] 35. door: middle of the entrance, metres from the east corner, width, height [arrupe] 300 and 20. */
export const ARRUPE = { n: [179.3, -378.2], e: [200.4, -407.3], s: [146.5, -448], w: [125.4, -418.5], foot: 13.6, top: 37.1, storey: 2.95, yard: 22.6, door: [27, 6.6, 5.2] };
/** Ground with its own height; d, h take e, n. */
const en = (P, h, ease) => ({ P, d: off(P, ease + 4), h: typeof h === 'function' ? h : () => h, ease }), mix = (a, b, k) => a + (b - a) * Math.max(0, Math.min(1, k));
export const AREAS = [
  en([[118, -365], [126, -358], [131, -366], [128, -378], [116, -384], [108, -378]], 29.2, 4),
  en(EDGE, FIELD, 4.9),
  en([[147.5, -307], [158, -307], [158, -291], [147.5, -291]], FIELD, 0.9),
  en([[153, -349.5], [161, -346], [180, -351], [233, -361], [236, -402], [208, -405], [198, -412], [172, -392], [160, -385], [158, -360]], FIELD, 3),
  en([[150, -448], [197, -412.5], [206, -424], [160, -458]], (e, n) => mix(17.8, ARRUPE.yard, (-n - 398 + (192 - e) * 0.7) / 22), 4),
  // from the gate on Light House Hill Road into the yard, and the steps down to the ground. SEEN [arrupe]: gate, yard, head of the steps; the run of the steps is ESTIMATED
  track(GATEWAY, 3.4, 2.5), track(STAIR, 3, 1.6),
];
