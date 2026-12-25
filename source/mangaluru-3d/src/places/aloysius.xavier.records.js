// Records for the open dataset, part "xavier" of the campus. Same shapes as in aloysius.records.js.
// The outlines come from the data files the drawing uses, so a record and its building cannot drift apart. What each side was built from: docs/CAMPUS-BUILDINGS.md.
import { world } from './aloysius.area.js';
import { XAVIER, LCRI, POOL, LONGHOUSE, OBSERVATORY, STEPS, TREES, poolAt } from './aloysius.xavier.data.js';
import { PARTS, PORCH, STAIR, COURTS, PARK, H } from './aloysius.xavier.main.data.js';
import { TREES as BANK, PALMS as BANKPALMS } from './aloysius.campus.data.js';
import { EDGE, FIELD, SHED, LOW, MAFFEI, ARRUPE, RETAIN } from './aloysius.xavier.field.data.js';
const A = 'aloysius', EST = 'estimated', r2 = (p) => p.map((v) => Math.round(v * 100) / 100), L = (...P) => P.map((p) => r2(world(...p))), only = (...k) => ['ONLY', ...k], rect = ({ s: [a, b], t: [c, d] }) => L([a, c], [b, c], [b, d], [a, d]), pool = ({ u: [a, b], v: [c, d] }) => L(poolAt(a, c), poolAt(b, c), poolAt(b, d), poolAt(a, d));
const XAV = '60bf4c6ffbc1a8432142eb34', LCR = '60bf4d1bb75c7562332b0855', LANE = '60bf4cb11aa2a751d6129eb3', POL = '60bf4cd8b75c7562332b0854', TOWER = '60caffa5adff395ed2092ee5', YARD = '60bf4d9bc625f478f3593f35', PORCHP = '60bf4dacaca25b215a258e97', GROUND = '60bf4c901aa2a751d6129eb2', MAF = '60bf4d2ac625f478f3593f33', ARR = '60bf4d4caca25b215a258e96', FILM = 'xLbXG3Nbcbo', SAT = '@12.8739,74.8460', SAT2 = '@12.873324,74.845767', SAT3 = '@12.87256,74.847', BANKFILM = '4K-lEqhjEUw', BANKAIR = 'jUvyCh7baH4';
/** One outline round the parts of the administrative block: along the yard front, back along the other side. */
const P = Object.values(PARTS), main = L(...P.flatMap(({ s: [a, b], t: [c] }) => [[a, c], [b, c]]), ...[...P].reverse().flatMap(({ s: [a, b], t: [, d] }) => [[b, d], [a, d]]));
/** Depth of a front given by its two ends, away from the ground it looks at. */
const deep = ({ a, b, deep: d }) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), v = [(b[1] - a[1]) / l * d, -(b[0] - a[0]) / l * d]; return [a, b, [b[0] + v[0], b[1] + v[1]], [a[0] + v[0], a[1] + v[1]]].map(r2); };
export const RECORDS = {
  BUILDINGS: [
    [A, main, { name: 'Administrative Block (A-Block) with its long wings', code_id: 'aloadmin', storeys: 3, height_m: H.ridge, note: 'height from the yard to the ridge; blue-grey walls, yellow bands, stepped gables; the wing at the south end, the back between its middle and that end and the court side of the wing by the chapel are in no picture', src: only(YARD, PORCHP, LCR, XAV, SAT2) }],
    [A, rect({ s: [PORCH.s - PORCH.half[1], PORCH.s + PORCH.half[1]], t: [PARTS.admin.t[0] - PORCH.z, PARTS.admin.t[0]] }), { name: 'Porch of the Administrative Block', code_id: 'aloadminporch', storeys: 1, height_m: PORCH.rail, src: only(PORCHP, YARD) }],
    [A, XAVIER.outline.map(r2), { name: 'Xavier Block', code_id: 'aloxavier', storeys: 9, height_m: Math.round((OBSERVATORY.floor + OBSERVATORY.top - XAVIER.floors[0]) * 10) / 10, note: 'height from its lowest floor by the pool lane to the ball on the observatory; two arms with a slit for light between them; the south wall away from the front is in no picture', src: only(XAV, LANE, TOWER, FILM, SAT) }],
    [A, rect(LCRI), { name: 'LCRI Block', code_id: 'alolcri', storeys: 4, height_m: LCRI.roof.crown, note: 'height above the road before it; more storeys stand below the road at the back; the north wall is in no picture', src: only(LCR, XAV, GROUND, SAT) }],
    [A, pool(POOL.house), { name: 'House at the swimming pool', code_id: 'alopoolhouse', storeys: 2, height_m: POOL.house.top, note: 'yellow, flat roof; its north-east end is not shown clearly', src: only(LANE, POL, SAT) }],
    [A, pool(POOL.shed), { name: 'Shed with a barrel roof beyond the small pool', code_id: 'alopoolshed', storeys: 1, note: 'its roof is seen from the air and from the tower; its walls are in no picture', src: only(TOWER, SAT) }],
    [A, rect(LONGHOUSE), { name: 'Long tiled house between the school and the pool', code_id: 'alolonghouse', storeys: 2, height_m: Math.round((LONGHOUSE.ridge - LONGHOUSE.east) * 10) / 10, note: 'height at its lower side; what it is used for is unknown; its south end is in no picture, its height is uncertain by 3 m', src: only(TOWER, POL, SAT) }],
    [A, deep(SHED), { name: 'Sheet shed of the canteen at Centenary Ground', code_id: 'alofieldshed', storeys: 1, height_m: Math.round((SHED.back - SHED.floor) * 10) / 10, src: only(GROUND, SAT3) }],
    [A, LOW, { name: 'Orange low block with a round front', code_id: 'alolow', note: 'stands between the canteen shed and Maffei Block; the side to the hill is in no picture', src: only(GROUND, SAT3) }],
    [A, MAFFEI.p, { name: 'Maffei Block (IT Block)', code_id: 'alomaffei', height_m: MAFFEI.roof - MAFFEI.foot, note: 'height from its lowest ground to the flat roof; corners good to about 4 m', src: only(GROUND, MAF, SAT3) }],
    [A, [ARRUPE.n, ARRUPE.e, ARRUPE.s, ARRUPE.w], { name: 'Arrupe Block', code_id: 'aloarrupe', height_m: Math.round((ARRUPE.top - ARRUPE.foot) * 10) / 10, note: 'height from the level of Centenary Ground; its yard lies about 9 m higher; the south-west side is in no picture', src: only(GROUND, ARR, SAT3) }],
  ],
  WALLS: [[A, [RETAIN.a, RETAIN.b], { height_m: Math.round((RETAIN.top - FIELD) * 10) / 10, material: 'concrete', note: 'holds up the bank between Centenary Ground and the Administrative Block', src: only(GROUND) }]],
  STAIRS: [
    [A, L(...STEPS.map(([s, t]) => [s, t])), { width_m: 2, material: 'slab', note: 'way down from the junction to the pool lane; top and foot are seen, how the flights in between turn is told by the project owner, their lengths are estimated', src: only(XAV, LANE) }],
    [A, L([PARTS.middle.s[0] + 2.6, PARTS.middle.t[0] - STAIR.z[1]], [PARTS.middle.s[0] + 9, PARTS.middle.t[0] - STAIR.z[1]], [PARTS.middle.s[0] + 15.4, PARTS.middle.t[0] - STAIR.z[1]]), { width_m: 1.6, material: 'concrete', note: 'double stair to the first floor of the middle block', src: only(YARD) }],
  ],
  GROUNDS: [
    [A, 'playground', EDGE.map((p) => [...p]), { name: 'Centenary Ground', surface: 'earth', note: 'red earth, as it was about 2020 to 2021; since 2025 a building stands at its south end, seen from the air only', src: only(GROUND, SAT3) }],
    [A, 'basin', pool(POOL), { name: 'St Aloysius Swimming Pool', note: '50 x 25 m, ten lanes', src: only(LANE, POL, SAT) }], [A, 'basin', pool(POOL.small), { name: 'Small pool', note: 'place and size from the air only', src: only(SAT) }],
    [A, 'playground', rect(COURTS.a), { name: 'Volleyball court in the yard of the Administrative Block, north', src: only(SAT2) }], [A, 'playground', rect(COURTS.b), { name: 'Volleyball court in the yard of the Administrative Block, south', src: only(SAT2) }],
  ],
  // Leaf shapes only: no picture settles a species. A near picture of leaf, flower or fruit would.
  TREES: [
    ...[[PARK.old, 'very big old tree in Peace Park'], ...PARK.beds.map((b) => [b, 'big tree in a bed in Peace Park'])].map(([[s, t], note]) => ['broad', ...r2(world(s, t)), A, 'aloysius.xavier.yard.js', { note, src: only(PORCHP, SAT2) }]),
    ...PARK.trees.map(([e, n, kind, z]) => [kind, e, n, A, 'aloysius.xavier.yard.js', { drawn_size: z, note: 'stands under the closed crowns of Peace Park: place and kind estimated', src: only(SAT2) }]),
    ...TREES.map(([s, t, kind, z]) => [kind, ...r2(world(s, t)), A, 'aloysius.xavier.ground.js', kind === 'palm' ? { height_m: z, note: 'place good to about 2 m', src: only(XAV, LANE, TOWER, SAT) } : { drawn_size: z, note: 'the crown is seen; the trunk stands where it is judged to be; species not certain', src: only(XAV, LANE, TOWER, SAT) }]),
    ...BANK.map(([e, n, kind, z]) => [kind, e, n, A, 'aloysius.campus.js', { drawn_size: Math.round(z * 100) / 100, note: 'on the bank of St Aloysius College Road, where crowns stand close together: place and kind estimated', src: only(BANKFILM, BANKAIR) }]), ...BANKPALMS.map(([e, n, h]) => ['palm', e, n, A, 'aloysius.campus.js', { height_m: h, note: 'on the bank of St Aloysius College Road; height to the crown, estimated', src: only(BANKFILM, BANKAIR) }]),
  ],
};
const tour = 'https://vtour.aloysiuscampus.com/?scene=', uni = 'St Aloysius (Deemed to be University)', looked = '2026-12-23', pic = (what, scene) => ({ kind: 'photo', title: `St Aloysius campus tour, 360 degree picture: ${what} (about 2020-21)`, by: uni, link: tour + scene, looked });
/** Goes into src/data/sources.js. The pictures at the junction and in the forecourt of the chapel stand with the part "chapel" already. */
export const SOURCE = {
  views: [['Xavier Block, LCRI Block and the pool', '12.8739,74.8460'], ['Administrative Block, courts and Peace Park', '12.873324,74.845767'], ['Centenary Ground, Maffei Block and Arrupe Block', '12.87256,74.847']].map(([t, c]) => ({ at: `${t} from the air`, link: `https://www.google.com/maps/@${c},145m/data=!3m1!1e3`, headings: [] })),
  newer: [pic('LCRI Block', LCR), pic('lane before the swimming pool', LANE), pic('swimming pool', POL), pic('yard of the Administrative Block', YARD), pic('porch of the Administrative Block', PORCHP), pic('Centenary Ground', GROUND), pic('Maffei Block', MAF), pic('Arrupe Block', ARR)],
};
