// Records for the open dataset: St Aloysius College Road and the Pre-University College. Same shapes as in aloysius.records.js.
import { world } from './aloysius.area.js';
import { SCIENCE, GABLE, BACK, BOXROOM, GENERAL, NWING, STAGE, BRIDGE, KERB, LOYOLA, SOUTH, SHEDS, ROAD, WIDE, RISE, PAVED, FORECOURT, GROUND, TREES, WOOD, PALMS } from './aloysius.pu.data.js';
const ROAD_AT = 21.2 + RISE; // level of the road before the gable
const EST = 'estimated', r1 = (v) => Math.round(v * 10) / 10, file = 'aloysius.pu.js', A = 'aloysius', only = (...k) => ['ONLY', ...k], L = (...P) => P.map(([s, t]) => world(s, t).map((v) => Math.round(v * 100) / 100)), box = ({ s: [a, b], t: [c, d] }) => L([a, d], [b, d], [b, c], [a, c]), far = 'height above the courtyard, whose level is estimated';
const SAT = '@12.87395,74.8444', LOY = '@12.87355,74.8439', CAN = '@12.87345,74.8443', WOODS = '@12.87465,74.84365', TOWER = 'vtour.aloysiuscampus.com/?scene=60caffa5', FRONT = 'karnatakajesuits.org', SPHERE = 'CIHM0ogKEICAgIDq7YzhkQE', FILM = 'gPhE_xhhY68';
export const RECORDS = {
  ROADS: [[A, ROAD.map(([s, t, h]) => [...world(s, t), h]), { kind: 'lane', name: 'St Aloysius College Road', width_m: WIDE, surface: 'concrete', note: 'from the chapel forecourt down between the high school and the Pre-University College; heights are estimated; to the north-west it goes on under trees where no picture shows it', src: only(SAT, WOODS, TOWER, FRONT) }]],
  BUILDINGS: [
    [A, box(SCIENCE.main), { name: 'St Aloysius PU College, Science Block: long part', code_id: 'puscience', storeys: 4, height_m: 16.5, note: 'red tiled roof; height from the high school yard to the ridge; three rows of windows towards the road, four towards the courtyard; the north side is in no picture', src: only(SAT, TOWER, FRONT, SPHERE) }],
    [A, box(SCIENCE.ext), { name: 'St Aloysius PU College, Science Block: north extension', code_id: 'puscienceext', height_m: 13.2, note: 'height from the high school yard to the ridge', src: only(SAT, TOWER) }],
    [A, box(GABLE), { name: 'St Aloysius PU College, Science Block: gable towards the road', code_id: 'pugable', storeys: 3, height_m: 8.9, note: 'two rows of windows and a half-sunk row below; name in dark red letters', src: only(SAT, TOWER, FRONT) }],
    [A, box(BACK), { name: 'St Aloysius PU College: long brown-roofed part behind the gable', code_id: 'puback', height_m: 8.5, note: 'seen from the tower and the air only', src: only(SAT, TOWER) }], [A, box(BOXROOM), { name: 'St Aloysius PU College: flat-topped box above the brown roof', code_id: 'pubox', height_m: 11.3, note: 'what is in it is unknown', src: only(SAT, TOWER) }],
    [A, box(GENERAL), { name: 'St Aloysius PU College, General Block', code_id: 'pugeneral', storeys: GENERAL.floors, height_m: 14.2, note: far + '; buff walls, pink posts, open corridors; its back is seen from the air only', src: only(SAT, SPHERE, FILM) }],
    [A, box(NWING), { name: 'St Aloysius PU College, north building of the courtyard', code_id: 'punorth', storeys: NWING.floors, height_m: 17.1, note: far + '; only its courtyard side is seen, partly behind trees', src: only(SAT, SPHERE) }],
    [A, L(...LOYOLA), { name: 'Loyola Hall', code_id: 'loyolahall', height_m: 11.4, note: far + '; only the front is in a picture (about 2015)', src: only(LOY, FILM) }],
    [A, L(...SOUTH), { name: 'Building of the Al-Cafe PU Canteen', code_id: 'pucanteen', height_m: 13.9, note: far + ', worked out from how far the roof leans in the satellite picture; its walls are in no picture', src: only(CAN, SAT) }],
    [A, box(SHEDS), { name: 'Four red sheet roofs behind the General Block', code_id: 'pusheds', storeys: 1, height_m: 4.5, note: 'seen from the air only', src: only(LOY, SAT) }],
  ],
  WALLS: [
    [A, L([19, KERB], [104, KERB]), { kind: 'fence', height_m: 1.6, material: 'steel', note: 'dark red iron rail on a red kerb wall, between courtyard and planted strip; its length is judged by eye', src: only(SPHERE) }],
    [A, L([19, -98.8], [122, -98.8]), { height_m: 4.8, note: 'dark wall grown over with creepers below the wooded bank; how far it runs is unknown', src: only(SPHERE) }],
    ...[[45.4, 55.4], [64.6, 82.5], [93.5, 113]].map(([a, b]) => [A, L([a, -48.2], [b, -48.2]), { kind: 'rail', height_m: 1, material: 'steel', note: 'black pipe rail behind the planted strip along the road; seen before the gable, further south judged from the tower', src: only(FRONT, TOWER) }]),
  ],
  STAIRS: [[A, L([BRIDGE.s[0], -100.45], [BRIDGE.s[1], -100.45]), { width_m: 1.9, material: 'concrete', note: 'north leg of the yellow footbridge', src: only(SPHERE, FILM) }], [A, L([BRIDGE.s[3], -100.45], [BRIDGE.s[2], -100.45]), { width_m: 1.9, material: 'concrete', note: 'south leg of the yellow footbridge', src: only(SPHERE, FILM) }], ...GENERAL.curves.map((s) => [A, L([s - 3, -124.5], [s + 3, -124.5]), { width_m: 1.5, material: 'concrete', note: 'round stair tower of the General Block, four storeys; how the flights run is estimated', src: only(SPHERE, SAT, FILM) }])],
  BOARDS: [
    [...L([52.4, -47.9], [41, -47.9]), r1(23.65 + RISE - ROAD_AT), 1.35, A, file, EST, 'name-board', only(FRONT)], [...L([62, -125.9], [53.4, -125.9]), 6.8, 1.55, A, file, EST, 'name-board', only(SPHERE)], [...L([60.3, -126.1], [55.2, -126.1]), 15.1, 0.5, A, file, EST, 'name-board', only(FILM, SPHERE)],
    [...L([68, -101.4], [57.2, -101.4]), 4, 0.85, A, file, EST, 'name-board', only(SPHERE)],
  ],
  GROUNDS: [[A, 'courtyard', L(...PAVED), { name: 'Courtyard of the PU college', surface: 'interlocking blocks', note: 'stripes in yellow, red, light grey and dark grey, each about 1 m', src: only(SPHERE, FILM) }], [A, 'forecourt', L(...FORECOURT), { name: 'Forecourt of Loyola Hall', surface: 'interlocking blocks', src: only(LOY, FILM) }], [A, 'playground', L(...GROUND), { name: 'Loyola Ground', surface: 'earth', src: only(LOY, SAT, FILM) }], [A, 'stage', box(STAGE), { name: 'Stage before the General Block', surface: 'concrete', height_m: STAGE.h, note: 'bow-shaped front in yellow with dark red edges', src: only(SPHERE) }]],
  TREES: [...TREES.map(([s, t, kind, z]) => [kind, ...L([s, t])[0], A, 'aloysius.main.js', { drawn_size: z, note: 'the crown is seen from the air; the trunk stands where it is judged to be', src: only(SAT, SPHERE, TOWER) }]), ...PALMS.map(([s, t, h], i) => ['palm', ...L([s, t])[0], A, 'aloysius.main.js', { height_m: h, note: i ? 'palm near Loyola Hall' : 'leaning palm in a red planter in the courtyard', src: only(i ? LOY : SPHERE) }])],
  WOODS: [[A, L([-5, -80], [-28, -78], [-44, -120], [-38, -152], [-22, -170], [2, -165], [4, -110]), { trees_drawn: WOOD.length, note: 'one closed roof of leaves between the college and the court; the drawn trees only stand for it', src: only(WOODS) }]],
};
const v = 'https://www.google.com/maps/', video = 'https://www.youtube.com/watch?v=gPhE_xhhY68';
export const SOURCE = {
  views: [['PU college from the air', '@12.87395,74.8444,100m/data=!3m1!1e3'], ['Loyola Hall, sheds, General Block from the air', '@12.87355,74.8439,60m/data=!3m1!1e3'], ['canteen building from the air', '@12.87345,74.8443,60m/data=!3m1!1e3'], ['wood between the court and the college, College Road', '@12.87465,74.84365,100m/data=!3m1!1e3']].map(([at, l]) => ({ at, link: v + l, headings: [] })),
  newer: [
    { kind: 'photo', title: 'Courtyard of the PU college, 360 degree picture on Google Maps', by: 'a visitor', link: v + '@12.8740529,74.8444264,3a,75y,225h,105t/data=!3m6!1e1!3m4!1sCIHM0ogKEICAgIDq7YzhkQE!2e10!7i8192!8i4096', posted: '2016-12', looked: '2026-12-22' },
    { kind: 'photo', title: 'St Aloysius PU College, Mangaluru: Science Block from the road (date of the picture not given)', by: 'Karnataka Jesuits', link: 'https://www.karnatakajesuits.org/page/st-aloysius-pu-college-mangaluru', looked: '2026-12-22' },
    { kind: 'video', at: 'forecourt, courtyard, Loyola Hall, General Block', title: 'St Aloysius PU College, Mangalore', by: 'St Aloysius Pre University College', link: video, posted: '2015', looked: '2026-12-22', times: ['1:32', '1:40', '1:46', '6:39', '6:45', '12:48'] },
  ],
};
