// What stands on the grounds of St Aloysius, as records for the open dataset (scripts/export-dataset.mjs). Only facts: no drawing, nothing that is loaded by the app.
// `src` names the pictures by a piece of their address; every one is listed in src/data/sources.js. MEA = crossed sight lines from two or more places; EST = judged from one picture or from the satellite view.
import { TREES as YARD_TREES, PALMS, ROADWALL, CABIN, ANNEX, PARTS, KONKANI, world } from './aloysius.data.js';
import { RECORDS as PU } from './aloysius.pu.records.js';
import { RECORDS as CHAPEL } from './aloysius.chapel.records.js';
import { RECORDS as XAVIER } from './aloysius.xavier.records.js';
import { RECORDS as HILL } from './aloysius.hill.records.js';
const MEA = 'measured', EST = 'estimated';
const SAT = '@12.87488,74.84483', SAT2 = '@12.873909,74.845068', TOWER = 'vtour.aloysiuscampus.com/?scene=60caffa5', F1 = '2020/05/slider1-1.jpg', F2 = '2021/09/slider3.jpg', only = (...k) => ['ONLY', ...k]; // the high school: no street view shows it
const L = (...P) => P.map(([s, t]) => world(s, t).map((v) => Math.round(v * 100) / 100)), school = 'aloysius.school.js';
const ITI = ['2022/03/building.jpg', '2022/03/garden.jpg', '2022/03/playground.jpg'];
export const RECORDS = {
  // e, n, height, area, file, more
  POLES: [[-116.7, -11.9, 8.4, 'court', 'aloysius.iti.js'], [-137, -13, 9, 'court', 'aloysius.iti.js']],
  PLANT: [['transformer', -74.4, -22.9, , 'court', 'aloysius.iti.js', 'on two concrete posts behind a low wall']],
  // a, b, bottom, height, area, file, basis, kind
  BOARDS: [
    [[-128.5, -17.3], [-128.7, -10.6], 6.4, 6.45, 'court', 'aloysius.iti.js', MEA], [[-130.4, -10.7], [-129.3, -17.3], 6.4, 6.45, 'court', 'aloysius.iti.js', MEA], [[-133, -11.6], [-141.4, -12.2], 2.3, 3.44, 'court', 'aloysius.iti.js', EST],
    [[-91.7, -12.75], [-94.3, -12.75], 1.6, 3.1, 'court', 'aloysius.iti.js', EST], [[-69.6, -15.25], [-72.6, -16.05], 0.6, 4.35, 'court', 'aloysius.iti.js', EST], [[-87.8, -20.1], [-93.9, -19.6], 5.5, 1.25, 'court', 'aloysius.iti.js', EST, 'roof-hoarding'],
    [...L([61.8, -21.6], [61.8, -16.2]), 5.75, 1, 'aloysius', school, EST, 'hoarding', only('2026/12/DSC_4750-1.jpg')],
  ],
  SIGNS: [['no-parking', -91.1, -12.5, 'court', 'aloysius.iti.js']],
  // kerb line, back line, area, file, material, basis
  WALKS: [
    [[[-150, -9.9], [-134, -10.5], [-121, -10.5], [-104, -10.4], [-88.4, -9.9]], [[-150, -12.6], [-134, -12.8], [-121, -12.5], [-104, -12], [-88.4, -11.8]], 'court', 'aloysius.iti.js', 'tiles', EST],
    [[[-78.4, -10.1], [-66, -10.2], [-48, -9.2], [-34, -8.4]], [[-78.4, -13.3], [-66, -13], [-48, -11.9], [-34, -10.4]], 'court', 'aloysius.iti.js', 'tiles', EST],
  ],
  // area, line, fields
  WALLS: [
    ['court', [[-150, -48.9], [-150, -31]], { height_m: 2.2, material: 'laterite', note: 'west end of the ball court', src: ITI }],
    ['court', [[-150.2, -49], [-124, -40], [-121.4, -38.4]], { kind: 'fence', height_m: 2.6, material: 'steel', note: 'green net above the ball court, on a wall that holds up the lane', src: ITI }],
    ['court', [[-60.6, -29.6], [-65.2, -29.2], [-74, -27]], { height_m: 0.55, material: 'plaster', basis_position: MEA, note: 'low terracotta parapet between the yard and the hall' }],
    ['court', [[-103.4, -37.6], [-99.7, -40.4], [-87.9, -34.9], [-82.6, -37.2], [-81.4, -48]], { height_m: 3.7, note: 'holds up the terrace of the canteen; its lower part is in no picture, so height and material are unknown' }],
    ['court', [[-91, -16.4], [-84.2, -16.9]], { kind: 'gate', height_m: 1.7, material: 'steel', basis_position: MEA, note: 'sliding gate of the workshops, standing open' }],
    ['aloysius', L(...ROADWALL), { note: 'pale line between the yard and St Aloysius College Road, seen from the air only: height, make and even that it is a wall are unknown', src: only(SAT) }],
    ['aloysius', L([100.2, -10.9], [116.6, -10.9]), { kind: 'rail', height_m: 1, material: 'steel', note: 'white pipe rail along a lawn strip before the arches; which arches is judged by eye', src: only('2026/06/DSC_0045.jpg') }],
  ],
  STAIRS: [['court', [[-149.6, -41], [-147.6, -41]], { width_m: 4.2, material: 'slab', note: 'six stone steps at the west end of the ball court', src: ITI }],
    ['aloysius', L([24.35, -11.2], [24.35, -8]), { width_m: 10, material: 'concrete', note: 'four red steps before the middle of the front, with a white statue on a red foot and a flag pole', src: only(F1, F2) }],
    ['aloysius', L([58.3, -16], [58.3, -14.5]), { width_m: 4.6, material: 'slab', note: 'steps under the porch', src: only('2026/12/DSC_4767.jpg') }],
  ],
  PARKING: [['court', 'bikes', [[-99, -14.8], [-117.4, -16]], 'KRR Road', 'left', 'under a sheet roof beside the workshops'],
    ['aloysius', 'cars', L([72, -15.3], [116, -15.3]), 'St Aloysius College Road', 'left', 'marked bays before the south part of the school', only(SAT2, '2026/12/DSC_4754.jpg')], ['aloysius', 'cars', L([74, -23.4], [114, -23.4]), 'St Aloysius College Road', 'left', 'second row in the yard', only(SAT2)]],
  // kinds: rain = wide flat crown, fine = feathery leaves, broad = plain broad leaves. The species could not be told for certain, some had yellow flowers.
  TREES: [
    ...YARD_TREES.map(([s, t, kind, z]) => [kind, ...L([s, t])[0], 'aloysius', 'aloysius.join.js', { drawn_size: z, note: 'the crown is seen from the air; where the trunk stands under it is judged by eye', src: only(SAT, '2026/12/DSC_4754.jpg') }]),
    ...PALMS.map(([s, t, h]) => ['palm', ...L([s, t])[0], 'aloysius', school, { height_m: h, note: 'young palm before the south part', src: only('2026/12/DSC_4767.jpg') }]),
  ],
  LIGHTS: [], // no picture of the yard shows a lamp clearly
  // drawn, but not among the buildings of a place
  BUILDINGS: [
    ['court', [[-101.4, -19.9], [-79.6, -21.55], [-80.6, -33], [-101.7, -33]], { name: 'ITI workshops under the yard', code_id: 'itiworkshop', storeys: 1, height_m: 5.1, basis_front: MEA, note: 'its roof is the paved yard; how far back it goes is unknown' }],
    ['court', [[-131.9, -17], [-139.2, -17], [-139.2, -19], [-131.9, -19]], { name: 'ITI outbuilding with a sheet roof', code_id: 'itished', storeys: 1, height_m: 4.6, basis_front: MEA, note: 'only its road side is seen' }],
    ['aloysius', L([68, -7.5], [117.4, -7.5], [117.4, 11], [62.5, 11], [62.5, 21], [53, 21], [53, 11], [-0.4, 11], [-0.4, 17], [-17.4, 17], [-17.4, -14.9], [-0.4, -14.9], [-0.4, -7.5], [48.5, -7.5], [48.5, -14.5], [68, -14.5]), { name: 'St Aloysius High School', code_id: 'alohigh', storeys: 2, height_m: 14.7, note: 'walls 11.8 m, ridge 17.8 m, tower deck 22.4 m above the yard; the north side of the north wing and the east side below the roof edge are in no picture', src: only(SAT, TOWER, F1, F2) }],
    ['aloysius', L([PARTS.porch.s[0], PARTS.porch.t[0]], [PARTS.porch.s[1], PARTS.porch.t[0]], [PARTS.porch.s[1], PARTS.porch.t[1]], [PARTS.porch.s[0], PARTS.porch.t[1]]), { name: 'Porch of St Aloysius High School', code_id: 'aloporch', storeys: 1, height_m: 5.6, src: only(SAT, '2026/12/DSC_4767.jpg', '2026/12/DSC_4750-1.jpg') }],
    ...ANNEX.map(({ s: [a, b], t: [c, d] }, i) => ['aloysius', L([a, d], [b, d], [b, c], [a, c]), { name: 'Low wing with a red roof behind the school', code_id: 'aloannex' + (i + 1), height_m: 7, note: 'only its roof is seen', src: only(SAT, TOWER) }]),
    ['aloysius', L([PARTS.hall.s[0], PARTS.hall.t[0]], [PARTS.hall.s[1], PARTS.hall.t[0]], [PARTS.hall.s[1], PARTS.hall.t[1]], [PARTS.hall.s[0], PARTS.hall.t[1]]), { name: 'Hall with solar panels east of the school', code_id: 'alohall', height_m: 9.2, note: 'height above the yard; seen from the tower only, its lower part and what it is used for are unknown', src: only(SAT, TOWER) }],
    ['aloysius', (() => { const { a, b, depth: d } = KONKANI, l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], v = [-u[1] * d, u[0] * d]; return [a, b, [b[0] + v[0], b[1] + v[1]], [a[0] + v[0], a[1] + v[1]]]; })(), { name: 'Institute of Konkani', code_id: 'alokonkani', storeys: 2, height_m: 9.3, note: 'red ground floor, veranda above, dark tiled roof; its back is in no picture', src: only(SAT, TOWER, '2026/12/DSC_4783.jpg', '2026/12/DSC_4933.jpg') }],
    ['aloysius', L([CABIN.s[0], CABIN.t[1]], [CABIN.s[1], CABIN.t[1]], [CABIN.s[1], CABIN.t[0]], [CABIN.s[0], CABIN.t[0]]), { name: 'Security cabin in the school yard', code_id: 'alocabin', storeys: 1, height_m: 2.6, note: 'stands under the trees, so the picture from the air does not show it; its place is a guess', src: only('2026/12/DSC_4754.jpg') }],
  ],
  ROOF: { itimain: 18.2, itiblock: 7.7 }, STOREYS: { itimain: 5 },
};
for (const part of [PU, CHAPEL, XAVIER, HILL]) for (const [k, v] of Object.entries(part)) if (Array.isArray(v)) (RECORDS[k] ||= []).push(...v); else RECORDS[k] = { ...RECORDS[k], ...v };
