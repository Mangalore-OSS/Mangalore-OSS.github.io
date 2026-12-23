// Records for the open dataset, part "chapel" of the campus. Same shapes as in aloysius.records.js.
import { world } from './aloysius.area.js';
import { OUTLINE, AXIS, BODY, INSIDE as I, GATE, CROSS, PRAYER, ROUND, NOPARK, STOPSIGN, PLANTER, FENCE, DRIVEWALL, CURVE, REDWALL, TREES, GULMOHAR, PALMS, ARAUCARIA, POLE, TAR } from './aloysius.chapel.data.js';
const EST = 'estimated', A = 'aloysius', only = (...k) => ['ONLY', ...k], L = (...P) => P.map(([s, t]) => world(s, t).map((v) => Math.round(v * 100) / 100)), yard = 'aloysius.chapel.yard.js';
const TOUR = '60bf4d6cdca3c36f6351b254', SIDE = '60bf4c6ffbc1a8432142eb34', NAVE = '60bf4d5cb882c43794535234', FILM = 'xLbXG3Nbcbo', SAT = '@12.87392,74.84540', FRONT = 'Mangaluru_Front_view', WEST = 'Mangaluru_Side_view', CROSSP = 'Crucified_Jesus', INFO = 'Information_on_St_Aloysius', NIGHT = 'Chapel_at_Night', ALTAR = 'chapel_-_altar', CEIL = 'Mangalore_2024_6', BALCONY = 'Entire_Chapel_View_from_Balcony';
const room = (code_id, name, floor, P, clear_m, use, note, src) => [A, L(...P.map(([x, t]) => [AXIS + x, t])), { code_id, name, building: 'alochapel', floor, clear_m, use, seen: 'yes', note, src }], rect = (x0, x1, t0, t1) => [[x0, t0], [x1, t0], [x1, t1], [x0, t1]];
export const RECORDS = {
  BUILDINGS: [
    [A, L(...OUTLINE), { name: 'St Aloysius Chapel', code_id: 'alochapel', height_m: 15, note: 'height from the porch floor to the ridge; walls 9 m to the eaves; five-sided east end seen from above only, its walls and the north side behind the school are in no picture', src: only(TOUR, SIDE, FILM, SAT, FRONT, WEST) }],
    [A, L([AXIS - BODY.porch, BODY.columns], [AXIS + BODY.porch, BODY.columns], [AXIS + BODY.porch, BODY.front], [AXIS - BODY.porch, BODY.front]), { name: 'Porch of St Aloysius Chapel', code_id: 'alochapelporch', storeys: 1, height_m: 6, note: 'five round arches, six columns in front, a flat terrace with a rail on top', src: only(TOUR, FRONT, WEST, FILM) }],
  ],
  WALLS: [
    [A, L(...FENCE), { kind: 'fence', height_m: 1.6, material: 'plaster', note: 'west side of forecourt and drive, cream posts about 4.9 m apart; placed by angle from one picture', src: only(TOUR, SAT) }], [A, L(...DRIVEWALL), { height_m: 1, material: 'plaster', note: 'east side of the drive; height estimated', src: only(TOUR, SAT) }],
    [A, L(...CURVE), { height_m: 0.8, material: 'plaster', note: 'low scroll of wall with a white coping', src: only(TOUR) }], [A, L(...REDWALL), { height_m: 0.9, material: 'plaster', note: 'red wall under the trees', src: only(TOUR, SAT) }],
    [A, L([GATE.s, GATE.big[0]], [GATE.s, GATE.big[1]]), { kind: 'gate', height_m: 2.4, material: 'steel', note: 'south gate of the school yard seen from the chapel side, leaves open; opening about 6 m between the big posts', src: only(TOUR, SAT, '2026/12/DSC_4748-1.jpg') }],
  ],
  STAIRS: [[A, L([AXIS, -24.9], [AXIS, -22.78]), { width_m: 15.2, material: 'slab', note: 'seven red-brown steps before the porch', src: only(TOUR, FRONT) }]],
  GROUNDS: [[A, 'forecourt', L(...TAR), { name: 'Forecourt and drive of the chapel', surface: 'asphalt', note: 'lines read by angle from the ground; the satellite picture agrees after a shift of 1.8 m', src: only(TOUR, SAT) }]],
  BOARDS: [[...L([PRAYER[0], PRAYER[1] - 0.4], [PRAYER[0], PRAYER[1] + 0.4]), 0.8, 0.9, A, yard, EST, 'notice', only(SIDE, CROSSP)]],
  SIGNS: [['no-parking', ...L(NOPARK)[0], A, yard, 'round sign by the gate', only(TOUR)], ['stop', ...L(STOPSIGN)[0], A, yard, 'its small text cannot be read', only(TOUR)], ['information', ...L(ROUND)[0], A, yard, 'round board about the chapel', only(INFO)]],
  POLES: [[...L([PLANTER[0], PLANTER[1]])[0], 11.4, A, yard, { note: 'lamp mast in a round planter with a clipped hedge; the 2026 satellite picture does not show the planter clearly', src: only(TOUR, SAT) }], [...L(POLE)[0], 7, A, yard, { note: 'height estimated', src: only(TOUR) }]],
  PLANT: [['crucifix', ...L(CROSS.at)[0], CROSS.top, A, yard, 'white figure of Christ on a cross over a stepped foot, at the junction of the drive and the south road', only(CROSSP, SIDE)]],
  LIGHTS: [['mast-light', ...L([PLANTER[0], PLANTER[1]])[0], 11.4, 1, A, yard, 'on the mast in the planter; whether it is lit at night is in no picture', only(TOUR)]],
  TREES: [
    ...TREES.map(([s, t, kind, z, what]) => [kind, ...L([s, t])[0], A, yard, { drawn_size: z, note: `${what}; species not certain`, src: only(TOUR, SAT, FILM) }]),
    ['fine', ...L(GULMOHAR)[0], A, yard, { note: 'gulmohar behind the fence: bare in the tour, in flower in May 2024', src: only(TOUR, FRONT) }],
    ...PALMS.map(([s, t, h]) => ['palm', ...L([s, t])[0], A, yard, { height_m: h, note: 'only its top is seen above the trees; place and height estimated', src: only(TOUR) }]),
    ['araucaria', ...L(ARAUCARIA)[0], A, yard, { note: 'in the red bed before the main block', src: only(TOUR, SAT) }],
  ],
};
const tour = 'https://vtour.aloysiuscampus.com/?scene=', wiki = 'https://commons.wikimedia.org/wiki/File:', looked = '2026-12-23', uni = 'St Aloysius (Deemed to be University)', cc = 'CC BY-SA 4.0', pic = (title, file, posted, licence = cc) => ({ kind: 'photo', title: `${title} (Wikimedia Commons, ${licence})`, by: 'a Wikimedia Commons user', link: wiki + file, posted, looked });
/** Goes into src/data/sources.js. Pictures were looked at, none is copied; the paintings (Antonio Moscheni, about 1900) are drawn as fields of colour only. */
export const SOURCE = {
  views: [{ at: 'chapel, forecourt and junction from the air', link: 'https://www.google.com/maps/@12.87392,74.84540,60m/data=!3m1!1e3', headings: [] }],
  newer: [
    { kind: 'photo', title: 'St Aloysius campus tour, 360 degree picture in the forecourt of the chapel (about 2020-21)', by: uni, link: tour + TOUR, looked }, { kind: 'photo', title: 'St Aloysius campus tour, 360 degree picture on the road along the south side of the chapel (about 2020-21)', by: uni, link: tour + SIDE, looked }, { kind: 'photo', title: 'St Aloysius campus tour, 360 degree picture inside the chapel (about 2020-21)', by: uni, link: tour + NAVE, looked },
    { kind: 'video', at: 'chapel front, roof, terrace and south road from the air', title: 'Campus Tour | St Aloysius deemed to be University Mangalore', by: 'St Aloysius University Mangaluru', link: 'https://www.youtube.com/watch?v=xLbXG3Nbcbo', posted: '2025', looked, times: ['0:04', '0:05', '0:06'] },
    pic('Chapel at night, cross and columns lit', 'St_Aloysius_Chapel_at_Night.jpg', '2026-01', 'CC0'), pic('Altar and choir', 'St_Aloysius_chapel_-_altar.jpg', '2025-09'), pic('Ceiling and gallery', 'Mangalore_2024_6.jpg', '2024-10'), pic('Ceiling and choir arch', 'Mangalore_2024_3.jpg', '2024-10'),
    pic('Front view', 'St_Aloysius_chapel,_Mangaluru_Front_view.jpg', '2024-05'), pic('Porch from the side', 'St_Aloysius_chapel,_Mangaluru_Side_view.jpg', '2024-05'), pic('Crucifix at the junction', 'Crucified_Jesus_Christ_statue_St_Aloysius_chapel,_Mangaluru.jpg', '2024-05'), pic('Round information board', 'Information_on_St_Aloysius_chapel,_Mangaluru.jpg', '2024-05'), pic('Forecourt with fallen petals', 'Aloysius_Chapel.jpg', '2024-05'),
    pic('Whole nave from the west balcony', 'Entire_Chapel_View_from_Balcony.jpg', '2016-08'), pic('Gallery from the balcony', 'Left_Side_View_from_Balcony.jpg', '2016-08'), pic('Gallery seen through an arch', 'Side_View_from_Floor.jpg', '2016-08'), pic('Front', 'St.Aloysius_Chapel,Mangalore.jpg', '2016-08'), pic('Top of the front', 'Building_top_architecture_of_St._Aloysius_Chapel,_Mangalore.jpg', '2016-09'), pic('Front, straight on', 'St._Aloysius_Church_Mangalore.jpg', '2006-09', 'CC BY-SA 2.0'),
  ],
};
