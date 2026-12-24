// Records for the open dataset: the grounds of the District and Sessions Court. Same shapes as in lobo.records.js.
// Only the outside is told: no person, no case, no number of a vehicle. `src` names the pictures by a piece of their address; all of them are in src/data/sources.js, entry "courts".
import { TREES as LEAFY } from '../flora/species.js';
import * as D from './courts.data.js';
import { NP } from './courts.size.js';
const A = 'courts', MEA = 'measured', EST = 'estimated', things = 'courts.things.js', r2 = (P) => P.map((p) => p.map((v) => Math.round(v * 100) / 100));
/** Street View pictures of May 2025 on Court Road: at the lane, and three at the mouth of the south drive. */
export const PANOS = { bend: '1Fk67oFCzNtMGmERBAC6XA', drive: 'RBS781y_KQrJl_sw128HRQ', mouth: 'K4fy3QJQlyT9D85aStWmXg', below: 'ZDHK5FWOHj0MNVfPIftvqw' };
export const SAT = '@12.87465,74.8434', VIDEO = { front18: '10cr-pEEzr4', round20: 'CYVSF4q8abU', walk21: 'lItc9sPoMZc', road17: 'tqWDL5Upqqs', hindu26: 'article70634814', old: 'livingatlas.arcgis.com/wayback' };
const src = (t) => ['ONLY', ...t.split(' ').map((q) => (q === 'sat' ? SAT : PANOS[q] || VIDEO[q]))];
export const RECORDS = {
  ROADS: [
    [A, r2(D.DRIVE), { name: 'Court Road', kind: 'lane', width_m: 5.8, surface: 'asphalt', note: 'second way up to the courts, from Court Road along the south side of the new block to the yard on its east side; interlocking blocks in its upper part; only the mouth is in Street View', src: src('drive mouth sat walk21') }],
    [A, r2(D.PASS), { name: 'Passage west of the court block', kind: 'lane', width_m: 4, surface: 'cobble', note: 'interlocking blocks; between the site of the old court and the new block', src: src('walk21 sat') }],
    [A, r2(D.COLLEGE), { name: 'St Aloysius College Road', kind: 'lane', width_m: 5.4, surface: 'asphalt', note: 'last piece, beside the Pre-University College, to the gate of the yard of the courts; seen from the air before the crowns closed over it, levels estimated', src: src('old') }],
    [A, r2(D.TOCOLLEGE), { name: 'Drive to the north door of the Pre-University College', kind: 'lane', width_m: 3.8, surface: 'concrete', note: 'seen from the air only, levels estimated', src: src('old') }],
  ],
  LIGHTS: D.LAMPS.map(({ e, n, H }, i) => ['other-light', e, n, H, 1, A, things, [0, 1, 2, 3, 4, 8, 9].includes(i) ? 'dark green post with a head like a bucket, seen in videos; place read off roughly' : 'like the ones that are seen']),
  POLES: D.POLES.map(([e, n, h], i) => [e, n, h, A, things, { material: 'concrete', b: i ? EST : MEA, ...(i ? {} : { src: src('drive') }) }]),
  PLANT: [],
  BUILDINGS: [
    [A, r2(D.SOUTH.p), { name: 'Long building below the south drive (post office)', code_id: 'courtssouth', height_m: 13, note: 'one storey over the drive, two below; roof from the air, one wall in a video, the rest estimated; the post office has its place here on the map', src: src('sat walk21') }],
    [A, r2(D.STAIR), { name: 'Stair with pierced screens', code_id: 'courtsstair', height_m: 7, note: 'red frames filled with cream blocks; seen from the drive', src: src('walk21') }],
    [A, r2([[-145.2, -159.6], [-140, -160.9], [-141.2, -165.5], [-146.4, -164.3]]), { name: 'Small house with a red roof', code_id: 'courtshut', storeys: 1, height_m: 4.1, note: 'only its roof is seen, from the air', src: src('sat') }],
  ],
  WALLS: [
    [A, r2(D.LOWWALL), { height_m: 0.72, material: 'plaster', note: 'stained low wall over the drop beside the south drive; line from the air', src: src('walk21 sat') }],
    [A, r2(D.WHITEWALL), { height_m: 0.95, material: 'plaster', note: 'white wall along the south drive', src: src('sat') }],
    ...D.EASTWALL.map((P, i) => [A, r2(P), { height_m: 2, material: 'stone', note: i ? 'wall at the east end of the yard, south of the gate; hidden in the picture, so its line is estimated' : 'dark wall at the east end of the yard; line and height worked out from one picture', src: src('hindu26') }]),
    [A, r2([D.GATE.a, D.GATE.b]), { kind: 'gate', height_m: D.GATE.h, material: 'steel', note: 'gate from the yard of the courts to College Road and the Pre-University College, standing open. That it is there is local knowledge; its north post and open leaf are measured in one picture, about 2 m either way; width and kind estimated', src: src('hindu26') }],
  ],
  GROUNDS: [
    [A, 'courtyard', r2([[-206.8, -101.2], [-190, -92.7], [-160, -101], [-143, -104.4], [-141.4, -95.4], [-131.6, -96], [-126.9, -102.4], [-124.7, -115.6], [-124.9, -127], [-129.5, -141.6], [-137, -141.6], NP(64.2, 2.6), NP(22.2, 2.6), NP(0, 0.1), [-208.4, -109.8]]), { name: 'Yard before the court complex', surface: 'interlocking blocks', note: 'grey blocks, worn and uneven, a broken drain and a red row along it', src: src('hindu26 round20 road17 sat') }],
    [A, 'garden', r2(D.LAWN), { name: 'Lawn of the Pre-University College below College Road', surface: 'grass', note: 'seen from the air; today bushes, small trees and bare clay', src: src('old sat') }],
    [A, 'parking-lot', r2([[-228, -164.6], [-216, -160.6], [-199, -164.6], [-182, -168], [-181, -174], [-200, -174], [-229, -171.4]]), { name: 'Lower yard south of the courts', surface: 'earth', note: 'cars side by side seen from the air; how one drives into it is in no picture; surface estimated', src: src('sat') }],
    [A, 'courtyard', r2(D.SITE), { name: 'Site of the old District Court', surface: 'earth', note: 'the old building (145 years old by one paper, 164 by another) was taken down from September 2026; a new wing is planned here; outline from the air', src: src('sat bend') }],
  ],
  WALKS: [], BOARDS: [], SIGNS: [], STOPS: [], STAIRS: [],
  PARKING: [
    [A, 'cars', r2([[-219.8, -84.6], [-200.4, -92.8]]), 'Lane to the District Courts', 'left', 'cars side by side, noses to the trees', src('sat front18')], [A, 'cars', r2([[-192.6, -95.6], [-150.4, -105.2]]), 'Lane to the District Courts', 'left', 'cars side by side, noses to the trees', src('sat')],
    [A, 'bikes', r2(D.SHELTER), 'Court Road', 'right', 'two-wheelers under a sheet roof; what stands under it is estimated', src('sat')], [A, 'cars', r2(D.WHITEWALL), 'Court Road', 'right', 'cars along the white wall', src('sat')],
  ],
  // One record for each tree. Species only where a picture settles it: feathery leaves, upright yellow flowers and brown pods over the lane (Street View 1Fk67, May 2025, 100 degrees). For the rest one would need a near picture of leaf, flower or fruit
  TREES: [...D.TREES.map(([kind, e, n, s, why]) => { const L = LEAFY[kind], pic = kind === 'copperpod' ? 'bend sat' : why.includes('m') ? 'drive sat' : why.includes('v') ? (e > -126 ? 'hindu26 sat' : 'sat walk21') : 'sat'; return [kind === 'mango' ? 'broad' : L ? 'fine' : kind, e, n, A, 'courts.js', { drawn_size: s, ...(kind === 'copperpod' ? { height_m: +(12.5 * s).toFixed(1), species: L.name, basis_species: 'seen' } : {}), note: (kind === 'copperpod' ? 'copperpod in flower, seen from Court Road; trunk hidden, place about 5 m, height by eye' : kind === 'mango' ? 'dense round dark crown behind the wall of the yard; no leaf or fruit can be made out' : why.includes('v') ? 'seen in a video, place from the air' : 'crown seen from the air') + (kind === 'copperpod' ? '' : '; species open'), src: src(pic) }]; }), ...D.GARDENPALMS.map(([e, n, h]) => ['palm', e, n, A, 'courts.way.js', { height_m: h, note: 'young garden palm on the lawn below College Road, seen from the yard; place about 3 m, height by eye; species open', src: src('round20') }])],
  ROOF: {}, STOREYS: {},
};
