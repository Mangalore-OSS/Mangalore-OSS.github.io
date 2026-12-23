// Records for the open dataset: Lobo Prabhu Court with its yard, the lane and the stretch of Light House Hill Road before it. Same shapes as in aloysius.records.js.
// Only the outside is told: no resident, no flat, no number of a door, telephone or vehicle. `src` names the pictures by a piece of their address; all of them are in src/data/sources.js, entry "lobo".
import * as D from './lobo.data.js';
const A = 'lobo', MEA = 'measured', EST = 'estimated', main = 'lobo.js', near = 'lobo.near.js', r1 = (v) => Math.round(v * 10) / 10, r2 = (p) => p.map((v) => Math.round(v * 100) / 100), w = (x, z) => r2(D.W(x, z)), L = (P) => P.map(([x, z]) => w(x, z)), box = (x0, x1, z0, z1) => L([[x0, z0], [x1, z0], [x1, z1], [x0, z1]]), over = (h, x, z) => r1(h - D.Hx(x, z));
/** The Street View pictures this part was built from: id. L = lane, R = Light House Hill Road, both May 2025; J = the same road in January 2023. */
export const PANOS = { A0: 'KtIuGDtNa75dVvDVnguqQg', R2: 'KfWRXNBVdAmp-jcpanMqMw', R3: 'niKjCGr9YTqQLF-6G3YC4A', R4: 'BwDuprFRzMrAptWOciGl4A', R5: 'V_3gRjtNnVOmymX7NEczQg', R6: 'Yx4L8L4TVmelfPfAcbfDUQ', R7: 'odJB-5C4fPVM_BdbT2mE0Q', R8: 's3MEOvhFUGrMeZMyYRjilQ', L1: 'B-TcJ3KD3a-VGAiHwaziyg', L2: '33dWdNsCFeGV6w7nXoIi_Q', L3: 'nS8xbvaceDlwiIrIWxALjw', L4: 'VQ5nD-hTDmYXauZgP4dmiw', L5: 'NCI1deEF6nKOh4orbneJZg', L6: 'PkjB2d3HRlNw-ts694_vcA', L7: 'CQpJa8n_ziH4KkSS2Lv4Xw', L8: 'tQ0gWkHFeHnr3oR_E2m1rg', J2: '7RdCSSRSZy86Wp2VhRV2bQ', J3: 'k7uuv6hroyCOZFNghv5MDw', J5: 'R-pk3yDojTEPJMmSutNJ4A', J7: 'PLmFqhctShL-J4LO0z0b1A' };
export const SAT = '@12.87078,74.8434';
const src = (tags) => ['ONLY', ...tags.split(' ').map((t) => (t === 'sat' ? SAT : PANOS[t]))], ROAD = 'Light House Hill Road', LANE = 'City Centre Road';
const up = (P) => P.map(([e, n]) => [e, n, r1(D.H(e, n))]), LOOK = { mass: 'thick tangle of cables at the top', pair: 'one of two poles that carry a transformer', thin: 'thin post', coils: 'coils of cable hang on it', dark: 'dark pole' };
export const RECORDS = {
  ROADS: [
    [A, up(L([[69.8, -11], [64.1, -21], [59.7, -36], [56, -46], [53.4, -56], [50.3, -66]])), { kind: 'road', name: ROAD, width_m: 11, surface: 'asphalt', note: 'stretch beside Lobo Prabhu Court, falling to the south; about 15 m between the kerbs by the lane, 10 m further down; two-wheelers and cars stand along its west kerb', src: src('R4 R5 R6 R7 R8') }],
    [A, up([[-128.2, -520.5], [-136.6, -522.3], [-145.1, -525.8], [-154.5, -529.6], [-163.8, -533.7], [-173.4, -537.1], [-183, -540.4], [-192.7, -543.5]]), { name: LANE, width_m: 5.6, surface: 'concrete', note: 'line of the picture car; grey blocks in the west part', src: src('L1 L2 L3 L4 L5 L6 L7 L8') }],
  ],
  LIGHTS: D.POLES.filter((p) => p[3] === 'steel').map(([x, z, h]) => ['street-light', ...w(x, z), h + 0.6, 1, A, main, 'curved arm; how strong it shines is in no picture']),
  POLES: D.POLES.filter((p) => p[3] !== 'steel').map(([x, z, h, look]) => [...w(x, z), h, A, main, { material: look === 'thin' ? 'steel' : 'concrete', b: MEA, note: LOOK[look] }]),
  PLANT: [['transformer', ...w(56.7, -5.2), , A, main, 'on a frame between two poles']],
  BUILDINGS: [
    [A, box(...D.WEST, D.BACK, 0), { name: 'Lobo Prabhu Court, west wing', code_id: 'lobowest', storeys: 6, height_m: over(D.ROOF[1], 10, 1), basis_front: MEA, basis_height: MEA, note: 'flats; ground floor and five more, balconies between two rooms on the north and south front; west side not seen in full, back wall seen from the road only', src: src('L4 L5 L6 L7 L8 sat') }],
    [A, box(...D.EAST, D.BACK, 0), { name: 'Lobo Prabhu Court, east wing', code_id: 'loboeast', storeys: 6, height_m: over(D.ROOF[1], 35, 1), basis_front: MEA, basis_height: MEA, note: 'flats; the front to Light House Hill Road', src: src('R4 R6 J3 J5 J7 L4 L6 sat') }],
    [A, box(D.WEST[1], D.EAST[0], ...D.LINK), { name: 'Lobo Prabhu Court, stair between the wings', code_id: 'lobostair', storeys: 6, height_m: over(D.ROOF[0], 22, -5), basis_front: MEA, note: 'open landings with railings at the end of the driveway; the stair behind them is in no picture', src: src('L6 sat') }],
    [A, L([[42.5, -37.4], [40.9, -53.6], [23.6, -52], [25.2, -35.8]]), { name: 'Maximus', code_id: 'lobomaximus', height_m: 17, basis_front: MEA, note: 'dark red frame round a glass front, banks and a cafe below; how far back it goes is estimated', src: src('R7 R6 J7 sat') }],
    [A, L([[37.2, -57.6], [46, -70.4], [32, -80], [23.2, -67.2]]), { name: 'Hotel at the bend', code_id: 'lobohotel', storeys: 8, height_m: 20, note: 'grey front with small sunk windows, being rebuilt in May 2025 (green net); depth estimated', src: src('R7 R3 R5 sat') }],
    [A, L([[82.4, -30], [65.3, -36.4], [72.7, -56], [89.8, -49.6]]), { name: 'White block opposite', code_id: 'lobocollege', height_m: 23, note: 'cream boards, windows under sloping shades, stone faced stair tower; depth estimated', src: src('R5 J5 L2') }],
    [A, box(40.4, 56.2, 12.4, 26), { name: 'Cosmopolitan Club', code_id: 'loboclub', height_m: over(48.6, 48, 11), basis_front: MEA, note: 'black glass over open steps, ramp to the floor below on its east side', src: src('L3 L2 L1 R2') }],
    [A, box(25.6, 39, 14.6, 27), { name: 'Flats behind bushes north of the lane', code_id: 'loboflats', height_m: 17, src: src('L6 L5') }],
    [A, box(5.2, 21, 12.4, 22), { name: 'House with red boards', code_id: 'loboredhouse', height_m: 13, note: 'two gables', src: src('L8 L6') }],
    [A, box(0.9, 5, 11.4, 20), { name: 'Block clad in steel sheets', code_id: 'lobosteel', height_m: 14, src: src('L8') }],
    [A, box(-11.5, 0.6, 10.7, 21), { name: 'Offices over an open ground floor', code_id: 'lobooffices', storeys: 3, height_m: 11, src: src('L8') }],
  ],
  WALLS: [
    ...D.LANEWALL.map((P) => [A, L(P), { height_m: 1.2, material: 'plaster', basis_position: MEA, note: 'boundary wall with a maroon coping; green chain-link on rusty posts above it', src: src('L2 L4 L5 L6 L8') }]),
    [A, L(D.WESTWALL), { height_m: 1.2, material: 'plaster', note: 'low wall of the west yard', src: src('L8') }],
    [A, L([D.GATE.w, D.GATE.e]), { kind: 'gate', basis_position: MEA, note: 'arch on two slanting round posts with the letters LOBO PRABHU COURT, the first and the seventh are gone; the leaves stand open', src: src('L6') }],
    [A, L([[D.GATE2[0], 4.2], [D.GATE2[1], 4.2]]), { kind: 'gate', material: 'steel', note: 'black gate of the yard, seen open', src: src('L4 L3') }],
    [A, L(D.WALLR), { height_m: 2.1, material: 'plaster', basis_position: MEA, note: 'stained wall along Light House Hill Road', src: src('R4 R6 J3 J7') }],
  ],
  GROUNDS: [[A, 'courtyard', L(D.YARD), { name: 'Yard of Lobo Prabhu Court', surface: 'interlocking blocks', note: 'red blocks; its west end is concrete', src: src('L3 L4 L6 L8 sat') }]],
  WALKS: [[L(D.WKERB.slice(0, 9)), L([[69, 2], [61.4, 1], [58.4, -5], [55.8, -12], [54.6, -14.6], [53.2, -18.6], [52, -24], [51.3, -31.4], [50.2, -35.6]]), A, main, 'tiles', EST]],
  BOARDS: D.HOARDINGS.map((q) => [w(...q.a), w(...q.b), over(q.h0, ...q.a), r1(q.h1 - q.h0), A, main, q.art === 'resort' ? EST : MEA, 'hoarding', src(q.from.split(',')[0])]),
  SIGNS: [], STOPS: [], STAIRS: [],
  PARKING: [[A, 'bikes', L([[54.4, -34], [60, -14.8]]), ROAD, 'right', 'two-wheelers nose to the kerb', src('R4 J3 J5')], [A, 'cars', L([[53.2, -41.5], [46.4, -66.6]]), ROAD, 'right', 'cars along the kerb', src('R7 R8')]],
  TREES: [
    ...D.TREES.map(([kind, x, z, s, why]) => [kind === 'own' ? (z < -18 ? 'broad' : 'fine') : kind, ...w(x, z), A, main, { drawn_size: s, note: why.replace(/ ?\[.*\]/, ''), src: src((why.match(/\b([ALRJ]\d|sat)\b/g) || ['sat']).join(' ')) }]),
    ...D.PALMS.map(([x, z, height_m], i) => ['palm', ...w(x, z), A, main, { height_m, src: src(i ? 'L8' : 'R4 J7') }]),
  ],
  ROOF: {}, STOREYS: {},
};
