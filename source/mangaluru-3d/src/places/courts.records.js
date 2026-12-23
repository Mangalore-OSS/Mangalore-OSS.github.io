// Records for the open dataset: the grounds of the District and Sessions Court. Same shapes as in lobo.records.js.
// Only the outside is told: no person, no case, no number of a vehicle. `src` names the pictures by a piece of their address; all of them are in src/data/sources.js, entry "courts".
import * as D from './courts.data.js';
import { NP } from './courts.size.js';
const A = 'courts', MEA = 'measured', EST = 'estimated', things = 'courts.things.js', r2 = (P) => P.map((p) => p.map((v) => Math.round(v * 100) / 100));
/** Street View pictures of May 2025 on Court Road: at the lane, and three at the mouth of the south drive. */
export const PANOS = { bend: '1Fk67oFCzNtMGmERBAC6XA', drive: 'RBS781y_KQrJl_sw128HRQ', mouth: 'K4fy3QJQlyT9D85aStWmXg', below: 'ZDHK5FWOHj0MNVfPIftvqw' };
export const SAT = '@12.87465,74.8434', VIDEO = { front18: '10cr-pEEzr4', round20: 'CYVSF4q8abU', walk21: 'lItc9sPoMZc' };
const src = (t) => ['ONLY', ...t.split(' ').map((q) => (q === 'sat' ? SAT : PANOS[q] || VIDEO[q]))];
export const RECORDS = {
  ROADS: [
    [A, r2(D.DRIVE), { name: 'Court Road', kind: 'lane', width_m: 5.8, surface: 'asphalt', note: 'second way up to the courts, from Court Road along the south side of the new block to the yard on its east side; interlocking blocks in its upper part; only the mouth is in Street View', src: src('drive mouth sat walk21') }],
    [A, r2(D.PASS), { name: 'Passage west of the court block', kind: 'lane', width_m: 4, surface: 'cobble', note: 'interlocking blocks; between the site of the old court and the new block', src: src('walk21 sat') }],
  ],
  LIGHTS: D.LAMPS.map(({ e, n, H }, i) => ['other-light', e, n, H, 1, A, things, i < 5 ? 'dark green post with a head like a bucket, seen in videos; place read off roughly' : 'like the ones that are seen']),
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
  ],
  GROUNDS: [
    [A, 'courtyard', r2([[-206.8, -101.2], [-190, -101.4], [-160, -110], [-137.4, -114], NP(64.2, 2.6), NP(22.2, 2.6), NP(0, 0.1), [-208.4, -109.8]]), { name: 'Yard before the court complex', surface: 'interlocking blocks', src: src('round20 front18 sat') }],
    [A, 'parking-lot', r2([[-228, -164.6], [-216, -160.6], [-199, -164.6], [-182, -168], [-181, -174], [-200, -174], [-229, -171.4]]), { name: 'Lower yard south of the courts', surface: 'earth', note: 'cars side by side seen from the air; how one drives into it is in no picture; surface estimated', src: src('sat') }],
    [A, 'courtyard', r2(D.SITE), { name: 'Site of the old District Court', surface: 'earth', note: 'the old building (145 years old by one paper, 164 by another) was taken down from September 2026; a new wing is planned here; outline from the air', src: src('sat bend') }],
  ],
  WALKS: [], BOARDS: [], SIGNS: [], STOPS: [], STAIRS: [],
  PARKING: [
    [A, 'cars', r2([[-219.8, -84.6], [-200.4, -92.8]]), 'Lane to the District Courts', 'left', 'cars side by side, noses to the trees', src('sat front18')], [A, 'cars', r2([[-192.6, -95.6], [-150.4, -105.2]]), 'Lane to the District Courts', 'left', 'cars side by side, noses to the trees', src('sat')],
    [A, 'bikes', r2(D.SHELTER), 'Court Road', 'right', 'two-wheelers under a sheet roof; what stands under it is estimated', src('sat')], [A, 'cars', r2(D.WHITEWALL), 'Court Road', 'right', 'cars along the white wall', src('sat')],
  ],
  TREES: D.TREES.map(([kind, e, n, s, why]) => [kind, e, n, A, 'courts.js', { drawn_size: s, note: why.includes('m') ? 'seen from Court Road' : why.includes('v') ? 'seen in a video, place from the air' : 'crown seen from the air', src: src(why.includes('m') ? 'drive sat' : 'sat') }]),
  ROOF: {}, STOREYS: {},
};
