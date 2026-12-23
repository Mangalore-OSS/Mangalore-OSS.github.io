// Records for the open dataset, part "hill" of the campus. Same shapes as in aloysius.records.js.
// Things without `src` were seen from the road: the export looks up the nearest Street View itself.
import * as D from './aloysius.hill.data.js';
/** The Street View pictures this part was built from, all of May 2025: id, latitude, longitude, altitude Google gives (whole metres). */
export const PANOS = {
  A0: ['KtIuGDtNa75dVvDVnguqQg', 12.871255, 74.8440933, 73],
  A1: ['-vj5FKYik0SNg0zBmuObxQ', 12.8716, 74.8445257, 74],
  A2: ['wUshmzQDi-1yHyDz7qhcAA', 12.8716356, 74.8446125, 74],
  A3: ['7dzPFxnpDSg9AtsBYRUxzw', 12.8716558, 74.8447082, 74],
  A4: ['uAmW30n9WjQmRxiCFBnBNA', 12.8716619, 74.844808, 74],
  A5: ['5VsxC6L98hO1TMm5ACXLrA', 12.8716597, 74.8448985, 74],
  A6: ['ihyscH5058UvIWNpKL6RQA', 12.8716511, 74.8449954, 75],
  A7: ['TlNXQTgOCRIrVOpSWv3niA', 12.8716381, 74.8450898, 75],
  A8: ['gg1yu3DvUNvHI_vi9sN9Zw', 12.8716229, 74.8451822, 75],
  A9: ['XsW2vKmxJIWuAb5hu79ZYQ', 12.8716071, 74.8452741, 75],
  A10: ['6SCDmY7CY5j4dBen3PDS9A', 12.87159, 74.8453656, 74],
  A11: ['0jrWZcZ2IIXAV2OkcmY_kg', 12.8715764, 74.8454568, 74],
  A12: ['cxLwuogm2lQVHf9W6ouNdg', 12.8715657, 74.8455505, 74],
  A13: ['GgTFQSaFH1nwuli2XUKqdg', 12.8715579, 74.8456426, 73],
  A14: ['LC1SRjwdkHERPiLeFVw_vw', 12.8715527, 74.8457279, 73],
  A15: ['NysogOjzfA_3U1jfQh1Ofw', 12.871552, 74.8458078, 73],
  C1: ['p66RcOh2c1Yc0odntxAMIQ', 12.8716651, 74.8445763, 74],
  C2: ['zvJqcCCev6dDCJlFzBdq_g', 12.8717177, 74.8446144, 74],
  C3: ['4IztJ63ub25qO3CDfqkh-g', 12.871794, 74.8446639, 74],
  C4: ['o4ccv4f8jMWyxqRYbvHcgQ', 12.8718661, 74.8447249, 74],
  C5: ['ghb_z8mqvhYu6J3jRNUwPA', 12.8719396, 74.8447766, 74],
  C6: ['kruTBiU_EEjknJqiyt0YWA', 12.8720122, 74.8448305, 74],
  C7: ['Vqnk1ax0iAhOti9aG9SXHg', 12.8720856, 74.8448863, 74],
  C8: ['6Gp5uR9NSs24DWBesYSGuQ', 12.8721622, 74.8449448, 74],
  C9: ['6y2_CryofoxvfdBLaNDdNw', 12.8722357, 74.8449994, 74],
  G1: ['1uxQ9770rA5EdziKIcuuLw', 12.8722466, 74.8451206, 74],
  G2: ['MW2Le7_yHDQfYXcYCi2l0Q', 12.8722055, 74.8452053, 74],
  G3: ['OLBq5eRw82s23o81nMhbQg', 12.8721365, 74.8453802, 74],
  G4: ['Evxk71bypjS4HKncaRO8Kw', 12.8720906, 74.8454783, 74],
  G5: ['erJv3qmCAdVDgUjo-3uweQ', 12.8719308, 74.8455891, 74],
  G6: ['Fd0qMwmLldh2jHsAeYOffw', 12.8718479, 74.845621, 74],
  G7: ['d32yF0KX1Qfg9gvAih3HCA', 12.8717679, 74.8456684, 74],
  G8: ['NPKoLmX3hLUToAy4_hK-UA', 12.8716916, 74.8457207, 73],
  G9: ['yG8mO6f6_x7POkFF5ZW6Hg', 12.8716088, 74.8457733, 73],
};
const A = 'aloysius', MEA = 'measured', EST = 'estimated', main = 'aloysius.hill.js', gate = 'aloysius.hill.gate.js', parkf = 'aloysius.hill.park.js', south = 'aloysius.hill.south.js', mosq = 'aloysius.hill.mosque.js', only = (...k) => ['ONLY', ...k], r2 = (p) => p.map((v) => Math.round(v * 100) / 100);
const S1 = '@12.87187,74.84515', S2 = '@12.87235,74.84555', S3 = '@12.8718,74.84585', S4 = '@12.87185,74.84445', S5 = '@12.8725,74.8449', TOUR = 'scene=60bf4d0af7c10d558a110778', AIR = only(S1, S2, S3, S4, S5), id = (k) => PANOS[k][0], seen = (tag) => (tag === 'sat' ? AIR : only(...tag.split(' ').filter((k) => PANOS[k]).map(id)));
const near = (e, n) => (e < -42 && n > -470 ? S4 : e > 60 ? S3 : n > -405 ? S2 : S1);
const M = (...P) => P.map(([x, y]) => r2(D.mosque(x, y))), back = ({ a, b, depth }) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), v = [-(b[1] - a[1]) / l * depth, (b[0] - a[0]) / l * depth], q = (p) => [p[0] + v[0], p[1] + v[1]]; return [a, b, q(b), q(a)].map(r2); };
const HILLROAD = 'Light House Hill Road', LOOP = 'loop past the college gate and the library', mid = (P, d) => P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [...r2([p[0] - (b[1] - a[1]) / l * d, p[1] + (b[0] - a[0]) / l * d]), Math.round(D.level(...p) * 10) / 10]; });
const [LH, ST, FO, TK] = [D.LIGHTHOUSE, D.STATUE, D.FOUNTAIN, D.TANK], round = ([e, n], r) => Array.from({ length: 12 }, (_, i) => r2([e + r * Math.cos(i * Math.PI / 6), n + r * Math.sin(i * Math.PI / 6)]));
const KIND = { rain: 'rain', fine: 'fine', broad: 'broad' };
export const RECORDS = {
  ROADS: [
    [A, mid(D.SK, 6.2), { kind: 'road', name: HILLROAD, width_m: 12.6, surface: 'concrete', note: 'south lane beside the mosque and the shelters; between the kerbs it is 12 to 13 m wide; yellow lane line, bus bay marked with a cross' }],
    [A, mid(D.LW, -6.2), { kind: 'road', name: LOOP, width_m: 11, surface: 'concrete', note: 'its own name is on no sign' }],
    [A, mid(D.CE, 5), { kind: 'road', name: 'St Aloysius College Road', width_m: 9.5, surface: 'concrete', note: 'from ' + HILLROAD + ' to the college road gate; no kerb on the east side, the paving simply begins' }],
  ],
  LIGHTS: [...D.LAMPS.map(([e, n, , h, k]) => ['street-light', e, n, h, 1, A, main, 'curved arm; seen in ' + k]), ...D.HIGHMAST.map(([e, n, h]) => ['floodlight', e, n, h, 8, A, mosq, 'mast with a ring of lamps in the open yard, crossed from C7 and G1; the number of lamps is not certain']), ['floodlight', ...M([1, 6.5])[0], 10.2, 4, A, mosq, 'on a short post over the west gable of the mosque']],
  POLES: [
    ...D.LINES.flat().map(([e, n, h]) => [e, n, h, A, main, { material: 'concrete' }]), ...D.TRAFO.flatMap(([a, b, h]) => [a, b].map(([e, n]) => [e, n, h, A, main, { b: MEA, material: 'concrete', note: 'one of two poles that carry a transformer' }])),
    [D.PHONEMAST[0], D.PHONEMAST[1], D.PHONEMAST[2], A, parkf, { material: 'steel', note: 'carries telephone aerials' }], [ST[0] - 1.6, ST[1] + 1.4, 6.6, A, parkf, { material: 'steel', note: 'flag pole beside the statue' }],
  ],
  PLANT: D.TRAFO.map(([a, b]) => ['transformer', ...r2([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]), , A, main, 'on a shelf between two poles']),
  BUILDINGS: [
    [A, M([-0.3, -0.3], [35.5, -3.4], [35.5, 16.6], [-0.3, 13.3]), { name: 'Idgah mosque, Light House Hill', code_id: 'hillmosque', storeys: 1, height_m: D.HALL.ridge, basis_front: MEA, note: 'height to the ridge; two white minarets of ' + D.MINARET.h + ' m on the west gable, sheet roofs on posts along both long sides, boarded gable to the east; nothing inside was looked at' }],
    [A, D.SAHODAYA, { name: 'Sahodaya', code_id: 'hillsahodaya', storeys: 1, height_m: 6.8, note: 'yellow walls, dark red tiled roof; its north and west side are in no picture', src: only(S2, id('G1')) }],
    [A, D.BRIO, { name: 'Building of Brio Cafe', code_id: 'hillbrio', note: 'dark glazed front with the boards of several shops; its north side is in no picture', src: only(S5, id('C9')) }],
    ...D.GREY.wings.map((w, i) => [A, w, { name: 'Dark grey block with orange bands, ' + (i ? 'east' : 'west') + ' wing', code_id: 'hillgrey' + (i + 1), storeys: 8, height_m: D.GREY.h, note: 'what is in it is unknown', src: only(S5, id('A1'), id('A7')) }]),
    [A, back(D.GATEBOX), { name: 'Low building with a brown steel double door', code_id: 'hillgatebox', storeys: 1, height_m: D.GATEBOX.h, basis_front: MEA, note: 'how far back it goes is estimated', src: seen('G4 G5') }], [A, back({ ...D.KIOSK, depth: 2.8 }), { name: 'Small white building with a porch beside the transformer', code_id: 'hillkiosk', storeys: 1, height_m: D.KIOSK.h, src: seen('G4') }],
    [A, D.REDSHED, { name: 'Long shed with a red roof', code_id: 'hillredshed', storeys: 1, note: 'seen from the air only; its west end is not certain', src: only(S3) }], [A, D.LIBRARY, { name: 'City Central Library', code_id: 'hilllibrary', storeys: 2, note: 'red tiled roof; the front is partly behind trees', src: only(S3, id('G5'), id('G7'), id('G9')) }], [A, D.YARDBLOCK, { name: 'Unfinished block behind the library', code_id: 'hillyard', note: 'seen from the air only', src: only(S3) }],
    [A, back(D.CLINIC), { name: 'Clinic building on the south side', code_id: 'hillclinic', height_m: D.CLINIC.h, basis_front: MEA, note: 'how far back it goes is unknown' }], [A, back(D.ROW), { name: 'Row of shops with an upper part set back', code_id: 'hillrow', height_m: D.ROW.top, basis_front: MEA, note: 'how far back it goes is unknown' }], [A, back(D.SHOPS), { name: 'Two-storey shops on the south side', code_id: 'hillshops', storeys: 2, height_m: D.SHOPS.h, basis_front: MEA, note: 'how far back it goes is unknown' }],
    [A, round(LH, 1.7), { name: 'Old light house in Tagore Park', code_id: 'hilllighthouse', height_m: 19, note: 'round white shaft, square dark cabin with a flat roof that stands out', src: only(id('A1'), id('A2'), TOUR, S4) }], [A, round(TK, TK[2].r), { name: 'Water tank', code_id: 'hilltank', height_m: TK[2].top, note: 'round bowl on a ring of columns; crossed from A6, A7, A8 and G5 to about 1 m', src: only(id('A6'), id('A7'), id('C5'), S4, TOUR) }],
    [A, D.REDHOUSE, { name: 'Tiled house in Tagore Park', code_id: 'hillredhouse', storeys: 1, height_m: 5.8, src: only(S4) }], [A, back({ a: D.SOUTHTOWER.a, b: D.SOUTHTOWER.b, depth: D.SOUTHTOWER.depth }), { name: 'Grey violet tower south of the road', code_id: 'hillsouthtower', height_m: D.SOUTHTOWER.h, note: 'front corners good to about 6 m, height to about 4 m; the number of floors, about 25, comes from the height', src: seen('A3 A5 G1 G3') }],
  ],
  WALLS: [
    [A, D.LOOPWALL, { height_m: 1.7, material: 'brick', note: 'cream panels between cream piers', basis_position: MEA }], [A, D.GATEWALL, { height_m: 1.65, material: 'brick', note: 'cream panels between cream piers', basis_position: MEA }], [A, D.LIBWALL, { material: 'rubble', note: 'dark rough wall of the library' }], [A, D.SB.slice(0, 9), { material: 'coursed', note: 'old wall of grey stone with piers, south side' }],
    [A, [D.ARCH.a, D.ARCH.b], { kind: 'gate', height_m: D.ARCH.h + D.ARCH.rise + 1.35, basis_position: MEA, note: 'arch of St Aloysius (Deemed to be University) in English and Kannada, "Gate 2" on the legs, steel leaves and a guard room below' }], [A, [[-2.4, -379.7], [3.8, -379.7]], { kind: 'gate', height_m: 2.4, note: 'two cream piers with sheet steel leaves, across the college road', src: seen('C9') }], [A, D.SGATE, { kind: 'gate', material: 'steel', note: 'black iron gate in the south wall', src: seen('A8') }],
    [A, M([D.FENCE.from, D.FENCE.y], [D.FENCE.gate[0], D.FENCE.y]), { kind: 'fence', height_m: D.FENCE.top, note: 'white slats above a steel rail, short posts, before the mosque', basis_position: MEA }], [A, M([D.FENCE.gate[1], D.FENCE.y], [D.FENCE.to, D.FENCE.y]), { kind: 'fence', height_m: D.FENCE.top, note: 'white slats above a steel rail, short posts, before the mosque', basis_position: MEA }], [A, M([D.FENCE.gate[0], D.FENCE.y], [D.FENCE.gate[1], D.FENCE.y]), { kind: 'gate', note: 'gate of the mosque', basis_position: MEA }],
    [A, D.PARKFRONT.slice(0, 3), { height_m: 1.9, note: 'cream wall with waves on top, front of Tagore Park, west part' }], [A, D.PARKFRONT.slice(2, 5), { kind: 'fence', height_m: 1.7, material: 'steel', note: 'iron rail on a low wall, front of Tagore Park' }], [A, [[-64.6, -461.4], [-61, -458.6]], { kind: 'gate', material: 'steel', note: 'gate of Tagore Park' }], [A, D.PARKSIDE.slice(1, 3), { height_m: 1.9, note: 'cream wall with waves on top and round ornaments, side of Tagore Park' }], [A, D.PARKSIDE.slice(0, 2), { kind: 'gate', height_m: 1.75, material: 'steel', note: 'side gate of Tagore Park, grown over', src: seen('C3') }], [A, D.PARKSIDE.slice(2), { height_m: 1.3, note: 'plain grey wall below the water tank', src: seen('C5') }],
    [A, mid(D.SK, -0.42).slice(0, 12).map((p) => p.slice(0, 2)), { kind: 'rail', height_m: 1.05, material: 'steel', note: 'rail with grey panels along the south kerb' }],
  ],
  STAIRS: [[A, M([14.6, D.DOOR.y], [14.6, D.DOOR.y - 1]), { width_m: 2.2, material: 'slab', note: 'three steps to the south door of the mosque; seen past the fence' }]],
  GROUNDS: [
    [A, 'forecourt', D.ISLAND.map(r2), { name: 'Open yard round the Idgah mosque', surface: 'interlocking blocks', note: 'the whole island between the three roads, used for parking and food stalls', src: only(S1, id('C5'), id('G5'), id('C7')) }], [A, 'parking-lot', D.LOT, { name: 'Parking lot behind the college gate', surface: 'earth and worn tar', note: 'no painted bays can be seen', src: only(S2, id('G3')) }],
    [A, 'garden', D.GARDEN, { name: 'Planted bed in the parking lot', src: only(S2) }], [A, 'park', [...D.PARKFRONT, ...D.PARKSIDE, [-44, -412], [-70, -408], [-104, -420], [-118, -450]].map(r2), { name: 'Tagore Park', note: 'name from the letters over the front rail, "ಠಾಗೋರ್ ಪಾರ್ಕ್"; the north and west edge are estimated', src: only(S4, TOUR, id('A1')) }], [A, 'basin', round(FO, FO[2]), { name: 'Round basin with a white pillar in Tagore Park', src: only(S4, id('A1')) }],
  ],
  WALKS: [[D.SK, D.SB, A, main, 'tiles', MEA], [D.NKM.slice(5, 16), M([-7.6, D.FENCE.y], [-4.9, D.FENCE.y], [30.5, D.FENCE.y]), A, main, 'tiles', MEA], [D.NKW.slice(0, 7), D.PARKFRONT, A, main, 'tiles', EST], [D.LE1.slice(2), D.LOOPWALL.slice(1), A, main, 'tiles', EST], [D.LE2.slice(0, 5), [[46, -405.2], [51.7, -407.2], [57.8, -410], [61.6, -416], [66, -424]], A, main, 'tiles', EST], [D.LE2.slice(4), [[65, -427], ...D.LIBWALL], A, main, 'tiles', EST]],
  BOARDS: [
    ...Object.entries(D.BOARDS).map(([k, b]) => [b.a, b.b, b.y, b.h, A, k === 'jewel' || k === 'sham' || k === 'stylite' ? parkf : k === 'rohan' || k === 'estate2' || k === 'snooze' ? south : gate, b.src.length > 1 ? MEA : EST, /gate|law|courses/.test(k) ? 'name-board' : 'hoarding', seen(b.src.join(' '))]),
    [...D.PARKSIGN.map(r2), 2.42, 2, A, parkf, EST, 'name-board', seen('A1')], [[65.2, -430.4], [66.1, -433.1], D.TOTEM[4], r2([D.TOTEM[5] - D.TOTEM[4]])[0], A, gate, EST, 'hoarding', seen('G5')], [[57.7, -409.2], [55, -406.8], 1.7, 3.4, A, gate, EST, 'hoarding', seen('G4')], [[-57.9, -456.2], [-57.7, -453.4], 2, 0.75, A, parkf, EST, 'name-board', seen('A2')], [[-61.7, -455.3], [-57.3, -456.9], 2.6, 1.1, A, parkf, MEA, 'name-board', seen('A1 A2')],
  ],
  SIGNS: [['no-parking', 32.2, -406.2, A, gate], ['warning-sign', 7.4, -474.9, A, main], ['warning-sign', -20.1, -473.9, A, main]],
  STOPS: [...D.SHELTERS.map(({ a, b }) => ['bus-shelter', [a, b], A, mosq]), ['police-kiosk', [r2([(D.CABIN.a[0] + D.CABIN.b[0]) / 2, D.CABIN.a[1] + 1.1])], A, main]],
  PARKING: [
    [A, 'cars', [[52.4, -377], [62.6, -381.6]], 'Parking lot behind the college gate', 'left', 'rows between low kerbs, as they stood in the picture from the air', only(S2)], [A, 'cars', [[54, -391.6], [66.6, -397.6]], 'Parking lot behind the college gate', 'left', 'rows between low kerbs, as they stood in the picture from the air', only(S2)], [A, 'cars', [[15.8, -415.2], [38, -424.4]], LOOP, 'right', 'on the yard of the mosque', only(S1, id('G1'), id('G3'))],
    [A, 'cars', [[44.6, -422.2], [52, -431.4]], LOOP, 'right', 'along the kerb', seen('G4 G5')], [A, 'bikes', [[7, -394.8], [17, -399.4]], LOOP, 'left', 'on the footpath before the college wall', only(id('G1'), S2)], [A, 'bikes', [[70.6, -442.4], [77.4, -457.8]], LOOP, 'left', 'before the library wall', seen('G7')], [A, 'bikes', [[-42.6, -441], [-33.6, -428.8]], 'St Aloysius College Road', 'left', 'below the park wall and the water tank', seen('C3 C5')], [A, 'bikes', [[70.6, -482.2], [82.4, -481.4]], HILLROAD, 'right', 'before the shops', seen('A14')],
  ],
  TREES: [
    ...D.TREES.map(([kind, e, n, z, k]) => [KIND[kind], e, n, A, main, k === 'sat' ? { drawn_size: z, note: 'the crown is seen from the air; the trunk stands where it is judged to be', src: only(near(e, n)) } : { drawn_size: z, note: 'seen in ' + k, src: seen(k) }]), ...D.BANYANS.map(([e, n, w, z]) => ['banyan', e, n, A, main, { drawn_size: z, note: 'trunk about ' + w + ' m wide, with hanging roots' }]),
    ...D.PALMS.map(([e, n, height_m], i) => ['palm', e, n, A, main, { height_m, src: seen(i < 2 ? 'G4' : 'A2') }]), ...D.MASTTREES.map(([e, n, height_m]) => ['fine', e, n, A, parkf, { height_m, note: 'narrow drooping mast tree by the side gate of the park; place from one picture and its width', src: seen('C3') }]),
  ],
};
/** Goes into src/data/sources.js. */
const looked = '2026-12-23', pano = ([key, lat, lon], h) => `https://www.google.com/maps/@?api=1&map_action=pano&pano=${key}&viewpoint=${lat},${lon}&heading=${h}`, HEAD = { A0: [20], A1: [320, 309, 327], A2: [300], A3: [180], A4: [0], A5: [0, 180], A6: [0], A7: [350], A8: [330, 180], A9: [350], A10: [0, 180], A12: [0, 170], A14: [20, 170], C3: [110, 300], C5: [110, 310], C7: [120, 320], C9: [0, 310], G1: [20, 160], G3: [20, 210, 330], G4: [60, 350], G5: [70, 240], G7: [60], G9: [30] };
export const SOURCE = {
  views: [
    ...Object.entries(PANOS).map(([k, p]) => ({ at: (k[0] === 'A' ? HILLROAD : k[0] === 'C' ? 'St Aloysius College Road, lower end' : 'college gate, parking lot and library') + ' (' + k + ')', link: pano(p, (HEAD[k] || [90])[0]), headings: HEAD[k] || [] })),
    ...[['Idgah mosque and shelters', '12.87187,74.84515'], ['parking lot and Sahodaya', '12.87235,74.84555'], ['City Central Library', '12.8718,74.84585'], ['Tagore Park, light house, water tank', '12.87185,74.84445'], ['cafes at the road gate', '12.8725,74.8449']].map(([t, c]) => ({ at: t + ' from the air', link: 'https://www.google.com/maps/@' + c + ',73m/data=!3m1!1e3', headings: [] })),
  ],
  newer: [{ kind: 'photo', at: 'water tank, roof of the mosque and Tagore Park from the air', title: 'St Aloysius (Deemed To Be University) Campus, 360 degree picture (date not given)', by: 'St Aloysius (Deemed to be University)', link: 'https://vtour.aloysiuscampus.com/?scene=60bf4d0af7c10d558a110778', looked }],
};
