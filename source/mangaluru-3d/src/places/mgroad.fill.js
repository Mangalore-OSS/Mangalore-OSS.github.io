// MG Road, filled in after the first round (24 Dec 2026): what stands on the bare ground between and behind the houses, and the parked vehicles before them.
// Two kinds, kept apart: what the survey lines name (survey/mgroad/s1-rows, s2-lalbagh, s3-mid.jsonl; Street View of May 2025) but give no single place for, and plain second rows where the pictures show nothing. The second kind is marked `basis: 'estimated'`
// and says "look whether it is there". The plain map has no outlines north of n 1200, so the houses there are only a guess at a usual row; no outline of the map is covered by one of these.
import { tree } from './mgroad.trees.js';
import { by, way } from './mgroad.north.js';

const fill = (told, rows) => rows.map(([e, n, sort, H, W]) => tree([e, n, sort, H, W, '', told, '', 0, { basis: 'estimated' }]));
const TONE = ['#e4e4e1', '#8f9497', '#2a2c30', '#c9cccd', '#8d2a2a', '#e8e8e4', '#5f7f9e', '#b9bdbf', '#24272b', '#d9dbda', '#7b6a4e'], CAR = ['hatch', 'suv', 'hatch', 'sedan', 'tall', 'hatch', 'mpv', 'suv', 'hatch', 'sedan'];
/** A row beside the road: from n on, step metres apart, o metres right (east) of the middle; turn = how they stand to the road. The kind, colour and slant go round in a fixed order. */
export const cars = (n, count, o, turn = 90, step = 2.9) => Array.from({ length: count }, (_, i) => { const m = n + i * step, q = Math.round(n) + i; return [CAR[q * 7 % 10], ...by(m, o + (q * 5 % 7 - 3) * 0.09), (way(m) + turn + (q % 4 === 1 ? 180 : 0) + (q * 11 % 9) - 4 + 360) % 360, { color: TONE[q * 5 % 11] }]; });
export const twos = (n, count, o, turn = 90, step = 1.12) => Array.from({ length: count }, (_, i) => { const m = n + i * step, q = Math.round(n) + i; return [q * 7 % 5 < 2 ? 'bike' : 'scooter', ...by(m, o + (q * 3 % 5 - 2) * 0.07), (way(m) + turn + (q * 37 % 17) - 8 + 360) % 360]; });

/** Places of the rows where something already stands (e at that spot): left out. */
const FULL = new Set([-571.6, -572.4, -568.9, -577.5, -581.3, -583.8, -584.4, -585, -594.1, -595.5, -567.7, -570.5, -600.9, -603.1, -636, -640.4, -622.5, -644, -679.7, -688.7, -663.6, -687.5, -703, -634.8, -694.9, -569.3, -574.8, -678.6]);

/** Low green on the open ground: long grass and bushes along a line, thicker where the lines speak of wild green. A plain house draws no things of its own, so each strip hangs on the nearest house that does (its id). */
const green = (pts, n, w, shrub) => ['weeds', ...pts[0], 0, { pts, n, w, shrub }];
export const GREEN = {
  // n 606 W: wild green behind the railing of the stream; the planted garden south of it
  mgbankblock: [green([[-566, 603], [-580, 607], [-596, 606], [-612, 612], [-628, 613]], 150, 3.4, 60), green([[-574, 596], [-590, 600.5], [-602, 594], [-622, 588], [-640, 584]], 130, 4, 44)],
  mgvillan: [green([[-662, 929.6], [-676, 931], [-690, 932]], 70, 1.4, 12), green([[-711, 936.4], [-724, 937.6], [-738, 939]], 60, 2.4, 14), green([[-662, 911], [-680, 912.4], [-700, 914.4], [-730, 917]], 90, 2, 24)],
  mgcreamery: [green([[-703, 1229], [-717, 1236], [-732, 1240], [-748, 1242.4]], 90, 1.5, 22), green([[-771, 1242], [-786, 1242], [-804, 1241.4], [-822, 1240]], 90, 1.6, 20), green([[-734, 1203], [-742, 1199], [-760, 1198], [-780, 1199]], 90, 2.2, 22)],
  mgterran: [green([[-694, 1218], [-684, 1226], [-668, 1232], [-648, 1230]], 110, 2.6, 26), green([[-664, 1183], [-660, 1170], [-652, 1160], [-646, 1148]], 110, 4, 34)],
};

export default {
  // plain houses, 1 to 4 storeys: behind the garden, in the green behind the stream, behind Nehru Avenue, on the south side of the west road
  buildings: [
    { id: 'mgsec19', name: 'Plain house behind the garden', p: [[-638.9, 1174.4], [-637.1, 1161.6], [-627.2, 1163], [-629, 1175.8]], fl: 1, gh: 3.4, fh: 3.1, style: 'highwindow', bay: 3.4, wall: '#e2d3b0', trim: '#e9e4d6', roof: 'gable', roofc: '#9a4a38', old: 0.4, shops: 0, basis: 'estimated' },
    { id: 'mgsec20', name: 'Plain house behind the garden', p: [[-634.8, 1145.9], [-633.2, 1134.1], [-623.3, 1135.5], [-624.9, 1147.3]], fl: 1, gh: 3.4, fh: 3.1, style: 'punched', bay: 3.8, wall: '#c9b79a', trim: '#a5543f', roof: 'flat', old: 0.8, shops: 0, basis: 'estimated' },
    { id: 'mgsec21', name: 'White block of flats with a red sheet roof behind the stream', p: [[-637, 584], [-631, 624], [-644.8, 626], [-650.8, 586]], fl: 4, gh: 3.4, fh: 3.1, style: 'balcony', bay: 3.4, wall: '#d6c8b4', trim: '#8f3f36', roof: 'flat', old: 0.5, shops: 0, basis: 'measured' }, // crossed from (-553.6, 606) looking 246, (-557.8, 615.4) looking 275 and (-536.2, 569.8) looking 272
    { id: 'mgsec22', name: 'Plain house behind Nehru Avenue', p: [[-726, 939.4], [-712, 938], [-713, 948.4], [-727, 949.8]], fl: 3, gh: 3.4, fh: 3.1, style: 'punched', bay: 3.6, wall: '#dcdcd4', trim: '#e9e4d6', roof: 'tile', roofc: '#8a5a48', old: 0.8, shops: 0, basis: 'estimated' },
    { id: 'mgsec23', name: 'Plain house on the south side of the west road', p: [[-653, 737], [-667, 737], [-667, 726.5], [-653, 726.5]], fl: 2, gh: 3.4, fh: 3.1, style: 'balcony', bay: 3.6, wall: '#e0cfa6', trim: '#8f8a80', roof: 'flat', old: 0.6, shops: 0, basis: 'estimated' },
    { id: 'mgsec25', name: 'Plain house on the south side of the west road', p: [[-697, 723], [-711, 720.4], [-713, 709.6], [-699, 712.2]], fl: 2, gh: 3.4, fh: 3.1, style: 'punched', bay: 3.6, wall: '#cfd3cf', trim: '#8f8a80', roof: 'flat', old: 0.6, shops: 0, basis: 'estimated' },
    { id: 'mgwest1', name: 'Tall block of flats behind the palms of the west road', p: [[-662, 708], [-676, 726], [-687, 717.4], [-673, 699.4]], fl: 7, gh: 3.4, fh: 3.1, style: 'balcony', bay: 3.4, wall: '#a9aaa6', trim: '#c9c9c2', roof: 'flat', old: 0.5, shops: 0, basis: 'seen' }, // grey, seven storeys between palms from (-610.5, 758.4) looking 238
    { id: 'mgwest2', name: 'Red and cream house on the north side of the west road', p: [[-716, 748], [-704, 750.4], [-706.4, 762.4], [-718.4, 760]], fl: 4, gh: 3.4, fh: 3.1, style: 'balcony', bay: 3, wall: '#a8553f', trim: '#ddd2b8', roof: 'flat', old: 0.5, shops: 0, basis: 'seen' }, // far off down the west road
    { id: 'mgwest3', name: 'Cream house on the north side of the west road', p: [[-733.7, 744.5], [-719.6, 747.2], [-722, 759.2], [-736, 756.6]], fl: 4, gh: 3.4, fh: 3.1, style: 'balcony', bay: 3.4, wall: '#c9a58a', trim: '#e2d8c2', roof: 'flat', old: 0.6, shops: 0, basis: 'seen' }, // far off down the west road
    { id: 'mgwest4', name: 'House at the end of the view down the west road', p: [[-752, 740.9], [-738, 743.6], [-740.4, 756], [-754.4, 753.3]], fl: 3, gh: 3.4, fh: 3.1, style: 'punched', bay: 3.2, wall: '#cfc3ae', trim: '#8f5a44', roof: 'flat', old: 0.6, shops: 0, basis: 'seen' }, // far off down the west road
    { id: 'mgwest5', name: 'Shops on the south side of the west road', p: [[-672, 733.6], [-690, 730.1], [-691.8, 721], [-680.5, 723]], fl: 1, gh: 3.4, fh: 3.1, style: 'highwindow', bay: 3.4, wall: '#d8d2c2', trim: '#4a7fa8', roof: 'flat', old: 0.6, shops: [{ open: true, awning: '#3f6fa8' }, { open: true, awning: '#3f6fa8' }, { open: false }, { open: true, awning: '#4a78ad' }], basis: 'seen' }, // low shops with a blue awning under the trees
  ],
  trees: [
    // the west road at Lalbagh Towers
    ...fill('filled in along the west road, nothing seen there; look whether it is there', [[-648, 731, 'round', 9, 8], [-671, 729, 'coconut', 13, 7], [-693, 733, 'wide', 14, 13], [-652, 793.5, 'wide', 14, 13], [-664, 797, 'round', 12, 12], [-716, 726, 'round', 11, 11], [-730, 724, 'wide', 13, 13], [-748, 721, 'round', 12, 12], [-766, 738, 'wide', 14, 15], [-772, 727, 'wide', 13, 14], [-693, 762, 'round', 9, 8]]),
    // bend
    ...fill('tall trees on both sides of the bend, single places filled in', [[-736, 1212.4, 'lush', 20, 14], [-748, 1215, 'lush', 15, 12], [-763, 1217, 'lush', 19, 14], [-782, 1217.2, 'lush', 15, 12], [-729, 1229.6, 'lush', 15, 12], [-744, 1232.8, 'lush', 19, 14], [-760, 1235.4, 'lush', 15, 12], [-779, 1236, 'lush', 19, 14], [-697, 1207, 'lush', 19, 14], [-700, 1218.4, 'lush', 15, 12]]),
    // nehru
    ...fill('trees on both sides of the avenue, single places filled in', [[-703.1, 933.1, 'round', 12, 12], [-715.7, 933.9, 'wide', 14, 13], [-668.7, 911.1, 'round', 12, 12]]),
    // stream
    ...fill('wild green and a tall coconut palm behind the railing of the stream, single places filled in', [[-606.5, 617.6, 'round', 9, 8], [-616.8, 611.8, 'coconut', 13, 7], [-592.1, 608.6, 'round', 12, 12], [-585.8, 604.1, 'coconut', 13, 7], [-629.9, 610.5, 'round', 12, 12], [-617.7, 595.4, 'wide', 14, 13], [-603.3, 607.6, 'banana', 3.5, 3], [-600.9, 613.1, 'coconut', 15, 7], [-599.2, 600.6, 'coconut', 15, 7], [-622.7, 605.6, 'banana', 3.5, 3]]),
    // garden
    ...fill('planted garden with palms and bushes behind the low cream wall, single places filled in', [[-616.5, 572.9, 'round', 9, 8], [-600.6, 586.6, 'wide', 14, 13], [-613.2, 582.5, 'cane', 3, 2], [-633.6, 570.9, 'wide', 14, 13], [-597.9, 579.6, 'round', 12, 12], [-624.2, 583.8, 'cane', 3, 2], [-622.1, 566.7, 'wide', 14, 13], [-639.7, 565.9, 'wide', 14, 13], [-589.2, 574.4, 'round', 9, 8], [-608.5, 576.1, 'round', 9, 8], [-587.9, 596, 'cane', 3, 2], [-601.3, 572.5, 'round', 12, 12], [-608, 592.7, 'round', 9, 8], [-629.9, 578.3, 'wide', 14, 13]]),
    // corp
    ...fill('filled in behind the corporation, nothing seen there; look whether it is there', [[-712, 956, 'lush', 11, 10], [-716, 966, 'lush', 10, 9], [-731, 943, 'wide', 14, 13], [-722, 973, 'coconut', 13, 7], [-733, 956, 'lush', 11, 10], [-738, 938, 'coconut', 13, 7]]),
    // east garden
    ...fill('trees round the low house in the garden, single places filled in', [[-647.5, 1157, 'lush', 15, 12], [-637.1, 1193.9, 'lush', 12, 8], [-653.8, 1200.6, 'coconut', 13, 7], [-672.5, 1192.1, 'lush', 19, 14], [-662, 1212.3, 'coconut', 15, 7], [-673.1, 1211.4, 'lush', 15, 12], [-690.1, 1201.8, 'coconut', 13, 7], [-661, 1160.1, 'lush', 15, 12], [-684.5, 1190.7, 'coconut', 15, 7], [-669.9, 1180.2, 'coconut', 15, 7], [-681.1, 1209.3, 'lush', 19, 14], [-670.2, 1203.3, 'lush', 12, 8], [-649.2, 1210.7, 'coconut', 15, 7], [-644.4, 1170.6, 'coconut', 15, 7], [-629, 1158.1, 'lush', 15, 12], [-669.5, 1166.7, 'coconut', 13, 7], [-661.4, 1174.7, 'lush', 19, 14], [-641.8, 1203, 'lush', 12, 8]]),
    // north of the bend
    ...fill('filled in between the second rows, nothing seen there; look whether it is there', [[-704.5, 1235.8, 'coconut', 15, 7], [-642.2, 1247.7, 'lush', 19, 14], [-659.6, 1271.1, 'lush', 15, 12], [-812.7, 1267.3, 'coconut', 13, 7], [-696.4, 1263, 'lush', 19, 14], [-809.8, 1239.9, 'lush', 12, 8], [-720.3, 1237.3, 'lush', 15, 12], [-685.1, 1235.5, 'lush', 12, 8], [-789, 1277.6, 'coconut', 15, 7], [-782.7, 1259.3, 'coconut', 13, 7], [-670.9, 1251.6, 'coconut', 13, 7], [-827, 1241.2, 'lush', 19, 14], [-668.4, 1235, 'lush', 12, 8], [-682.7, 1222.6, 'lush', 15, 12], [-708.9, 1251, 'coconut', 13, 7], [-735.4, 1239.2, 'coconut', 15, 7], [-829.2, 1277.3, 'lush', 15, 12], [-658.6, 1248.6, 'lush', 15, 12], [-748.8, 1259.5, 'coconut', 15, 7], [-728.4, 1276.5, 'coconut', 13, 7], [-646.9, 1274.2, 'lush', 12, 8], [-796, 1263.9, 'coconut', 13, 7], [-829.4, 1251, 'lush', 12, 8], [-808.2, 1259.2, 'lush', 15, 12], [-672.2, 1264.3, 'coconut', 15, 7], [-686.7, 1249.5, 'lush', 12, 8]]),
    // south of the bend
    ...fill('filled in behind the stalls and second rows, nothing seen there; look whether it is there', [[-753.1, 1193.8, 'banana', 3.5, 3], [-824.3, 1180.2, 'lush', 12, 8], [-739.1, 1179.6, 'lush', 15, 12], [-808.7, 1196.7, 'lush', 15, 12], [-771.9, 1190, 'lush', 15, 12], [-784.2, 1190.8, 'coconut', 13, 7], [-796.5, 1194.2, 'lush', 15, 12], [-796.1, 1181.2, 'lush', 15, 12], [-749.9, 1178.9, 'lush', 12, 8], [-774.8, 1180.4, 'lush', 15, 12], [-763.8, 1198.6, 'lush', 15, 12], [-827.7, 1202, 'banana', 3.5, 3], [-789.5, 1174.9, 'banana', 3.5, 3], [-781.4, 1205.6, 'lush', 12, 8], [-806.9, 1183.1, 'banana', 3.5, 3], [-740, 1193, 'coconut', 13, 7], [-816.9, 1191.7, 'lush', 12, 8], [-758, 1175.5, 'lush', 15, 12]]),
  ],
  walls: [
    { pts: [[-641.5, 741.3], [-652.4, 739.2]], h: 1.4, mat: 'plaster', color: '#cbbf9f', basis: 'estimated' },
    // garden walls along the bend and the north side of the avenue: usual there, not seen
    { pts: [[-706, 1225], [-717.6, 1231.6], [-731, 1236], [-746, 1238.6], [-762, 1239.8]], h: 1.5, mat: 'plaster', color: '#cbbf9f', basis: 'estimated' }, { pts: [[-770, 1239.8], [-800, 1238.6], [-822, 1237]], h: 1.4, mat: 'laterite', color: '#7d5f4c', basis: 'estimated' }, { pts: [[-764.6, 1215.6], [-782, 1215.4], [-803, 1214.4], [-822, 1212.6]], h: 1.4, mat: 'plaster', color: '#d8ceb4', basis: 'estimated' },
    { pts: [[-659.9, 929.9], [-667.5, 930.9], [-686.1, 932.7]], h: 1.6, mat: 'plaster', color: '#d3c8a8', cap: '#8a4a38', basis: 'estimated' }, { pts: [[-691.2, 933.3], [-706.7, 934.8], [-727.4, 936.8]], h: 1.6, mat: 'laterite', color: '#7d5f4c', basis: 'estimated' },
  ],
  standing: [
    // before the corner block, the stone-clad silk shop and the brick-red shops: cars at right angles, about eight before the last two (n 643 W, n 679 W)
    ...cars(626, 2, -12.7), ...twos(645, 4, -13.4), ...twos(694.6, 5, -10.95),
    // petrol station, telephone showroom, the red shops north of it with their two-wheelers (n 643 E)
    ['hatch', -543, 640.8, 64, { color: '#c9cccd' }], ['auto', -533.4, 645.6, 64], ['suv', -536.4, 638.4, 66, { color: '#24272b' }], ['scooter', -551, 648.4, 336], ...twos(664.6, 5, 10.7), ...twos(673.4, 3, 10.7), ...twos(684, 8, 10.6),
    ['scooter', -632.6, 738.6, 350], ['bike', -633.7, 738.4, 344], ['scooter', -634.8, 738.1, 352], // before the shops of the towers on the west road (n 758 W: shops and parked cars)
    // the fourth along the wall at the west road (n 758 W: three or four)
    // parking strip about 6 m wide and the forecourt north of it (n 799 E), City Square, Punja Buildings
    ...cars(799, 2, 13.8), ...cars(812, 2, 14), ['scooter', -605.8, 817.4, 96, { color: '#5e646b' }], ['scooter', -612.7, 829, 168, { color: '#8f979b' }], ['bike', -612.1, 827.4, 165, { color: '#2a2d31' }], ...twos(833, 2, -13.3), ...twos(841.2, 2, -13.2), ...cars(855.5, 2, -14.9),
    // yard of the concrete decks: cars and two-wheelers (n 934 E); before the hoarding house
    ...twos(925.4, 7, 19.4), ...cars(912, 2, 19.4), ...twos(1021, 12, 16.7), ...cars(1036, 4, 18.4),
    // yard of the City Corporation: a few cars and more two-wheelers behind the railing
    ...cars(941, 6, -27, 90, 3.1), ...cars(966, 2, -20.5, 0, 5.4), ...twos(972, 10, -26.2),
    // paved strip before the terracotta complex, the bank with the ice cream
    ...twos(1077, 13, -22.4), ...cars(1094, 4, -26), ...twos(1112, 12, -22.4), ...cars(1144.5, 3, -19), ...twos(1158.6, 9, -15.4),
    // Nehru Avenue: the row of rickshaws goes on along its south side
    ...[5, 6, 7, 8].map((i) => ['auto', +(-658.7 - i * 3.73).toFixed(1), +(914.9 + i * 0.36).toFixed(1), 275]), ['hatch', -688.0, 925.0, 275, { color: '#c9cccd' }], ['scooter', -660.3, 923.3, 7], ['bike', -661.4, 923.4, 1], ['scooter', -662.4, 923.5, 13],
  ].filter((s) => !FULL.has(s[1])),
};
