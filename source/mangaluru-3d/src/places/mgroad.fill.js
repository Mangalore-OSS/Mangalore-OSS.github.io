// MG Road, filled in after the first round (24 Dec 2026): what stands on the bare ground between and behind the houses, and the parked vehicles before them.
// Two kinds, kept apart: what the survey lines name (survey/mgroad/s1-rows, s2-lalbagh, s3-mid.jsonl; Street View of May 2025) but give no single place for, and plain second rows where the pictures show nothing. The second kind is marked `basis: 'estimated'`
// and says "look whether it is there". The plain map has no outlines north of n 1200, so the houses there are only a guess at a usual row; no outline of the map is covered by one of these.
import { tree } from './mgroad.trees.js';
import { by, way } from './mgroad.north.js';

const fill = (told, rows) => rows.map(([e, n, sort, H, W]) => tree([e, n, sort, H, W, '', told, '', 0, { basis: 'estimated' }]));
const TONE = ['#e4e4e1', '#8f9497', '#2a2c30', '#c9cccd', '#8d2a2a', '#e8e8e4', '#5f7f9e', '#b9bdbf', '#24272b', '#d9dbda', '#7b6a4e'], CAR = ['hatch', 'suv', 'hatch', 'sedan', 'tall', 'hatch', 'mpv', 'suv', 'hatch', 'sedan'];
/** A row beside the road: from n on, step metres apart, o metres right (east) of the middle; turn = how they stand to the road. The kind, colour and slant go round in a fixed order. */
const cars = (n, count, o, turn = 90, step = 2.9) => Array.from({ length: count }, (_, i) => { const m = n + i * step, q = Math.round(n) + i; return [CAR[q * 7 % 10], ...by(m, o + (q * 5 % 7 - 3) * 0.09), (way(m) + turn + (q % 4 === 1 ? 180 : 0) + (q * 11 % 9) - 4 + 360) % 360, { color: TONE[q * 5 % 11] }]; });
const twos = (n, count, o, turn = 90, step = 1.12) => Array.from({ length: count }, (_, i) => { const m = n + i * step, q = Math.round(n) + i; return [q * 7 % 5 < 2 ? 'bike' : 'scooter', ...by(m, o + (q * 3 % 5 - 2) * 0.07), (way(m) + turn + (q * 37 % 17) - 8 + 360) % 360]; });

/** Places of the rows where something already stands (e at that spot): left out. */
const FULL = new Set([-577.5, -581.3, -583.8, -584.4, -585, -594.1, -595.5, -567.7, -570.5, -600.9, -603.1, -636, -640.4, -622.5, -644, -679.7, -688.7, -663.6, -687.5, -703, -634.8, -694.9]);

/** Low green on the open ground: long grass and bushes along a line, thicker where the lines speak of wild green. A plain house draws no things of its own, so each strip hangs on the nearest house that does (its id). */
const green = (pts, n, w, shrub) => ['weeds', ...pts[0], 0, { pts, n, w, shrub }];
export const GREEN = {
  // n 606 W: wild green behind the railing of the stream; the planted garden south of it
  mgbankblock: [green([[-566, 603], [-580, 607], [-596, 606], [-612, 612], [-628, 613]], 150, 3.4, 60), green([[-574, 596], [-590, 600.5], [-602, 594], [-622, 588], [-640, 584]], 130, 4, 44)],
  mgvillan: [green([[-667, 921], [-684, 918], [-702, 915], [-722, 911], [-738, 907]], 120, 3, 26), green([[-690, 933], [-706, 937], [-726, 934]], 50, 2.6, 12)],
  mgcreamery: [green([[-703, 1229], [-717, 1236], [-732, 1240], [-748, 1242.4]], 90, 1.5, 22), green([[-771, 1242], [-786, 1242], [-804, 1241.4], [-822, 1240]], 90, 1.6, 20), green([[-734, 1203], [-742, 1199], [-760, 1198], [-780, 1199]], 90, 2.2, 22)],
  mgterran: [green([[-694, 1218], [-684, 1226], [-668, 1232], [-648, 1230]], 110, 2.6, 26), green([[-664, 1183], [-660, 1170], [-652, 1160], [-646, 1148]], 110, 4, 34)],
};

export default {
  // plain houses, 1 to 4 storeys: behind the trees of the bend, behind the garden, in the green behind the stream, behind Nehru Avenue, on the south side of the west road
  buildings: [
    { id: 'mgsec1', name: 'Plain house of the second row at the bend', p: [[-703.3, 1243], [-690.7, 1237], [-686.4, 1246.1], [-699.1, 1252]], fl: 1, gh: 3.4, fh: 3.1, style: 'highwindow', bay: 3.2, wall: '#d9d0ba', trim: '#e9e4d6', roof: 'gable', roofc: '#9a4a38', old: 0.4, shops: 0, basis: 'estimated' },
    { id: 'mgsec2', name: 'Plain house of the second row at the bend', p: [[-729.5, 1240], [-714.5, 1240], [-714.5, 1251], [-729.5, 1251]], fl: 1, gh: 3.4, fh: 3.1, style: 'punched', bay: 3.6, wall: '#cfd3cf', trim: '#a5543f', roof: 'flat', old: 0.8, shops: 0, basis: 'estimated' },
    { id: 'mgsec3', name: 'Plain house of the second row at the bend', p: [[-750, 1243], [-738, 1243], [-738, 1253], [-750, 1253]], fl: 3, gh: 3.4, fh: 3.1, style: 'balcony', bay: 4.0, wall: '#e2d3b0', trim: '#8f8a80', roof: 'flat', old: 0.4, shops: 0, basis: 'estimated' },
    { id: 'mgsec4', name: 'Plain house of the second row at the bend', p: [[-772, 1243.7], [-756, 1244.3], [-756.4, 1255.3], [-772.4, 1254.7]], fl: 1, gh: 3.4, fh: 3.1, style: 'highwindow', bay: 3.4, wall: '#c9b79a', trim: '#e9e4d6', roof: 'tile', roofc: '#8a5a48', old: 0.8, shops: 0, basis: 'estimated' },
    { id: 'mgsec5', name: 'Plain house of the second row at the bend', p: [[-793.5, 1244.2], [-780.5, 1243.8], [-780.2, 1253.8], [-793.1, 1254.2]], fl: 2, gh: 3.4, fh: 3.1, style: 'punched', bay: 3.8, wall: '#d8c1a8', trim: '#a5543f', roof: 'flat', old: 0.4, shops: 0, basis: 'estimated' },
    { id: 'mgsec6', name: 'Plain house of the second row at the bend', p: [[-817.5, 1243.3], [-802.5, 1242.7], [-802.1, 1253.7], [-817.1, 1254.3]], fl: 1, gh: 3.4, fh: 3.1, style: 'highwindow', bay: 3.2, wall: '#dcdcd4', trim: '#8f8a80', roof: 'gable', roofc: '#8a5a48', old: 0.8, shops: 0, basis: 'estimated' },
    { id: 'mgsec7', name: 'Plain house of the second row at the bend', p: [[-740, 1262], [-726, 1262], [-726, 1272], [-740, 1272]], fl: 1, gh: 3.4, fh: 3.1, style: 'punched', bay: 3.6, wall: '#b9c4bd', trim: '#e9e4d6', roof: 'gable', roofc: '#9a4a38', old: 0.4, shops: 0, basis: 'estimated' },
    { id: 'mgsec8', name: 'Plain house of the second row at the bend', p: [[-765.5, 1264], [-750.5, 1264], [-750.5, 1274], [-765.5, 1274]], fl: 2, gh: 3.4, fh: 3.1, style: 'balcony', bay: 4.0, wall: '#e0cfa6', trim: '#a5543f', roof: 'flat', old: 0.8, shops: 0, basis: 'estimated' },
    { id: 'mgsec9', name: 'Plain house of the second row at the bend', p: [[-789.5, 1264], [-776.5, 1264], [-776.5, 1274], [-789.5, 1274]], fl: 1, gh: 3.4, fh: 3.1, style: 'highwindow', bay: 3.4, wall: '#d9d0ba', trim: '#8f8a80', roof: 'flat', old: 0.4, shops: 0, basis: 'estimated' },
    { id: 'mgsec10', name: 'Plain house of the second row at the bend', p: [[-714.4, 1263.1], [-701.6, 1260.9], [-699.9, 1270.7], [-712.7, 1273]], fl: 1, gh: 3.4, fh: 3.1, style: 'punched', bay: 3.8, wall: '#cfd3cf', trim: '#e9e4d6', roof: 'tile', roofc: '#8a5a48', old: 0.8, shops: 0, basis: 'estimated' },
    { id: 'mgsec11', name: 'Plain house of the second row at the bend', p: [[-679, 1238.6], [-665, 1237.4], [-664.1, 1248.3], [-678, 1249.6]], fl: 1, gh: 3.4, fh: 3.1, style: 'highwindow', bay: 3.2, wall: '#e2d3b0', trim: '#a5543f', roof: 'flat', old: 0.4, shops: 0, basis: 'estimated' },
    { id: 'mgsec12', name: 'Plain house of the second row at the bend', p: [[-656.5, 1234], [-643.5, 1234], [-643.5, 1244], [-656.5, 1244]], fl: 1, gh: 3.4, fh: 3.1, style: 'punched', bay: 3.6, wall: '#c9b79a', trim: '#8f8a80', roof: 'gable', roofc: '#8a5a48', old: 0.8, shops: 0, basis: 'estimated' },
    { id: 'mgsec13', name: 'Plain house of the second row at the bend', p: [[-693, 1260.6], [-679, 1259.4], [-678.2, 1269.4], [-692.1, 1270.6]], fl: 1, gh: 3.4, fh: 3.1, style: 'balcony', bay: 4.0, wall: '#d8c1a8', trim: '#e9e4d6', roof: 'gable', roofc: '#9a4a38', old: 0.4, shops: 0, basis: 'estimated' },
    { id: 'mgsec14', name: 'Plain house of the second row at the bend', p: [[-667.5, 1258], [-652.5, 1258], [-652.5, 1268], [-667.5, 1268]], fl: 2, gh: 3.4, fh: 3.1, style: 'highwindow', bay: 3.4, wall: '#dcdcd4', trim: '#a5543f', roof: 'flat', old: 0.8, shops: 0, basis: 'estimated' },
    { id: 'mgsec15', name: 'Plain house of the second row at the bend', p: [[-743, 1210], [-757, 1210], [-757, 1200], [-743, 1200]], fl: 1, gh: 3.4, fh: 3.1, style: 'punched', bay: 3.8, wall: '#b9c4bd', trim: '#8f8a80', roof: 'flat', old: 0.4, shops: 0, basis: 'estimated' },
    { id: 'mgsec16', name: 'Plain house of the second row at the bend', p: [[-763.5, 1213], [-778.5, 1213], [-778.5, 1202], [-763.5, 1202]], fl: 1, gh: 3.4, fh: 3.1, style: 'highwindow', bay: 3.2, wall: '#e0cfa6', trim: '#e9e4d6', roof: 'tile', roofc: '#8a5a48', old: 0.8, shops: 0, basis: 'estimated' },
    { id: 'mgsec17', name: 'Plain house of the second row at the bend', p: [[-786.5, 1211.8], [-799.5, 1212.2], [-799.8, 1202.2], [-786.9, 1201.8]], fl: 1, gh: 3.4, fh: 3.1, style: 'punched', bay: 3.6, wall: '#d9d0ba', trim: '#a5543f', roof: 'flat', old: 0.4, shops: 0, basis: 'estimated' },
    { id: 'mgsec18', name: 'Plain house of the second row at the bend', p: [[-807, 1209.8], [-821, 1210.2], [-821.3, 1200.3], [-807.4, 1199.8]], fl: 1, gh: 3.4, fh: 3.1, style: 'balcony', bay: 4.0, wall: '#cfd3cf', trim: '#8f8a80', roof: 'gable', roofc: '#8a5a48', old: 0.8, shops: 0, basis: 'estimated' },
    { id: 'mgsec19', name: 'Plain house behind the garden', p: [[-638.9, 1174.4], [-637.1, 1161.6], [-627.2, 1163], [-629, 1175.8]], fl: 1, gh: 3.4, fh: 3.1, style: 'highwindow', bay: 3.4, wall: '#e2d3b0', trim: '#e9e4d6', roof: 'gable', roofc: '#9a4a38', old: 0.4, shops: 0, basis: 'estimated' },
    { id: 'mgsec20', name: 'Plain house behind the garden', p: [[-634.8, 1145.9], [-633.2, 1134.1], [-623.3, 1135.5], [-624.9, 1147.3]], fl: 1, gh: 3.4, fh: 3.1, style: 'punched', bay: 3.8, wall: '#c9b79a', trim: '#a5543f', roof: 'flat', old: 0.8, shops: 0, basis: 'estimated' },
    { id: 'mgsec21', name: 'Plain house in the green behind the stream', p: [[-603, 598.8], [-609, 609.2], [-617.7, 604.2], [-611.7, 593.8]], fl: 1, gh: 3.4, fh: 3.1, style: 'highwindow', bay: 3.2, wall: '#d8c1a8', trim: '#8f8a80', roof: 'flat', old: 0.4, shops: 0, basis: 'estimated' },
    { id: 'mgsec22', name: 'Plain house behind Nehru Avenue', p: [[-718.3, 922.7], [-705.7, 919.3], [-703.4, 928], [-715.9, 931.4]], fl: 1, gh: 3.4, fh: 3.1, style: 'punched', bay: 3.6, wall: '#dcdcd4', trim: '#e9e4d6', roof: 'tile', roofc: '#8a5a48', old: 0.8, shops: 0, basis: 'estimated' },
    { id: 'mgsec23', name: 'Plain house on the south side of the west road', p: [[-653, 737], [-667, 737], [-667, 726.5], [-653, 726.5]], fl: 2, gh: 3.4, fh: 3.1, style: 'balcony', bay: 3.6, wall: '#e0cfa6', trim: '#8f8a80', roof: 'flat', old: 0.6, shops: 0, basis: 'estimated' },
    { id: 'mgsec24', name: 'Plain house on the south side of the west road', p: [[-675, 737.6], [-688, 737.6], [-688, 727], [-675, 727]], fl: 1, gh: 3.4, fh: 3.1, style: 'highwindow', bay: 3.6, wall: '#dcdcd4', trim: '#a5543f', roof: 'tile', roofc: '#8a5a48', old: 0.6, shops: 0, basis: 'estimated' },
    { id: 'mgsec25', name: 'Plain house on the south side of the west road', p: [[-697, 738], [-711, 738], [-711, 727], [-697, 727]], fl: 2, gh: 3.4, fh: 3.1, style: 'punched', bay: 3.6, wall: '#cfd3cf', trim: '#8f8a80', roof: 'flat', old: 0.6, shops: 0, basis: 'estimated' },
  ],
  trees: [
    // the west road at Lalbagh Towers
    ...fill('filled in along the west road, nothing seen there; look whether it is there', [[-648, 731, 'round', 9, 8], [-671, 729, 'coconut', 13, 7], [-693, 733, 'wide', 14, 13], [-660, 721, 'round', 12, 12], [-683, 720, 'wide', 14, 13], [-704, 721, 'coconut', 13, 7], [-656, 763, 'round', 9, 8], [-652, 793.5, 'wide', 14, 13], [-664, 797, 'round', 12, 12], [-717, 745, 'round', 12, 12]]),
    // bend
    ...fill('tall trees on both sides of the bend, single places filled in', [[-736, 1212.4, 'wide', 15, 13], [-748, 1215, 'round', 12, 12], [-763, 1217, 'wide', 14, 13], [-782, 1217.2, 'round', 12, 12], [-716, 1226, 'wide', 15, 13], [-729, 1229.6, 'round', 12, 12], [-744, 1232.8, 'wide', 14, 13], [-760, 1235.4, 'round', 12, 12], [-779, 1236, 'wide', 14, 13], [-697, 1207, 'wide', 14, 13], [-700, 1218.4, 'round', 12, 12]]),
    // nehru
    ...fill('trees on both sides of the avenue, single places filled in', [[-672.4, 913, 'wide', 14, 13], [-683, 910.4, 'round', 12, 12], [-694, 907.4, 'wide', 14, 13], [-706, 904, 'round', 12, 12], [-718, 900.2, 'wide', 14, 13], [-666, 896, 'round', 12, 12]]),
    // stream
    ...fill('wild green and a tall coconut palm behind the railing of the stream, single places filled in', [[-606.5, 617.6, 'round', 9, 8], [-616.8, 611.8, 'coconut', 13, 7], [-592.1, 608.6, 'round', 12, 12], [-585.8, 604.1, 'coconut', 13, 7], [-629.9, 610.5, 'round', 12, 12], [-580.2, 608.5, 'coconut', 15, 7], [-617.7, 595.4, 'wide', 14, 13], [-603.3, 607.6, 'banana', 3.5, 3], [-600.9, 613.1, 'coconut', 15, 7], [-590.5, 615.1, 'coconut', 15, 7], [-599.2, 600.6, 'coconut', 15, 7], [-622.7, 605.6, 'banana', 3.5, 3]]),
    // garden
    ...fill('planted garden with palms and bushes behind the low cream wall, single places filled in', [[-616.5, 572.9, 'round', 9, 8], [-600.6, 586.6, 'wide', 14, 13], [-613.2, 582.5, 'cane', 3, 2], [-633.6, 570.9, 'wide', 14, 13], [-597.9, 579.6, 'round', 12, 12], [-624.2, 583.8, 'cane', 3, 2], [-622.1, 566.7, 'wide', 14, 13], [-639.7, 565.9, 'wide', 14, 13], [-589.2, 574.4, 'round', 9, 8], [-608.5, 576.1, 'round', 9, 8], [-587.9, 596, 'cane', 3, 2], [-601.3, 572.5, 'round', 12, 12], [-608, 592.7, 'round', 9, 8], [-629.9, 578.3, 'wide', 14, 13]]),
    // corp
    ...fill('filled in between the avenue and the corporation, nothing seen there; look whether it is there', [[-691.7, 919.2, 'round', 9, 8], [-666.6, 921.2, 'round', 12, 12], [-720.2, 926.8, 'wide', 14, 13], [-695.7, 927.7, 'round', 9, 8], [-737.6, 928.8, 'coconut', 13, 7], [-701.3, 916.4, 'round', 12, 12], [-717.2, 913.7, 'round', 9, 8], [-687.2, 926.4, 'round', 12, 12], [-713.4, 933.8, 'round', 9, 8], [-705.3, 933.6, 'round', 9, 8], [-679, 928.6, 'round', 9, 8], [-728.4, 930.6, 'coconut', 13, 7]]),
    // east garden
    ...fill('trees round the low house in the garden, single places filled in', [[-647.5, 1157, 'round', 12, 12], [-637.1, 1193.9, 'round', 9, 8], [-653.8, 1200.6, 'coconut', 13, 7], [-672.5, 1192.1, 'wide', 14, 13], [-662, 1212.3, 'coconut', 15, 7], [-673.1, 1211.4, 'round', 12, 12], [-690.1, 1201.8, 'coconut', 13, 7], [-661, 1160.1, 'round', 12, 12], [-684.5, 1190.7, 'coconut', 15, 7], [-669.9, 1180.2, 'coconut', 15, 7], [-681.1, 1209.3, 'wide', 14, 13], [-670.2, 1203.3, 'round', 9, 8], [-649.2, 1210.7, 'coconut', 15, 7], [-644.4, 1170.6, 'coconut', 15, 7], [-629, 1158.1, 'round', 12, 12], [-669.5, 1166.7, 'coconut', 13, 7], [-661.4, 1174.7, 'wide', 14, 13], [-641.8, 1203, 'round', 9, 8]]),
    // north of the bend
    ...fill('filled in between the second rows, nothing seen there; look whether it is there', [[-704.5, 1235.8, 'coconut', 15, 7], [-642.2, 1247.7, 'wide', 14, 13], [-659.6, 1271.1, 'round', 12, 12], [-812.7, 1267.3, 'coconut', 13, 7], [-696.4, 1263, 'wide', 14, 13], [-809.8, 1239.9, 'round', 9, 8], [-720.3, 1237.3, 'round', 12, 12], [-685.1, 1235.5, 'round', 9, 8], [-789, 1277.6, 'coconut', 15, 7], [-782.7, 1259.3, 'coconut', 13, 7], [-670.9, 1251.6, 'coconut', 13, 7], [-827, 1241.2, 'wide', 14, 13], [-668.4, 1235, 'round', 9, 8], [-682.7, 1222.6, 'round', 12, 12], [-708.9, 1251, 'coconut', 13, 7], [-735.4, 1239.2, 'coconut', 15, 7], [-829.2, 1277.3, 'round', 12, 12], [-658.6, 1248.6, 'round', 12, 12], [-748.8, 1259.5, 'coconut', 15, 7], [-728.4, 1276.5, 'coconut', 13, 7], [-646.9, 1274.2, 'round', 9, 8], [-796, 1263.9, 'coconut', 13, 7], [-829.4, 1251, 'round', 9, 8], [-808.2, 1259.2, 'round', 12, 12], [-672.2, 1264.3, 'coconut', 15, 7], [-686.7, 1249.5, 'round', 9, 8]]),
    // south of the bend
    ...fill('filled in behind the stalls and second rows, nothing seen there; look whether it is there', [[-753.1, 1193.8, 'banana', 3.5, 3], [-824.3, 1180.2, 'round', 9, 8], [-739.1, 1179.6, 'round', 12, 12], [-808.7, 1196.7, 'round', 12, 12], [-771.9, 1190, 'round', 12, 12], [-784.2, 1190.8, 'coconut', 13, 7], [-796.5, 1194.2, 'round', 12, 12], [-796.1, 1181.2, 'round', 12, 12], [-749.9, 1178.9, 'round', 9, 8], [-774.8, 1180.4, 'round', 12, 12], [-763.8, 1198.6, 'round', 12, 12], [-827.7, 1202, 'banana', 3.5, 3], [-789.5, 1174.9, 'banana', 3.5, 3], [-781.4, 1205.6, 'round', 9, 8], [-806.9, 1183.1, 'banana', 3.5, 3], [-740, 1193, 'coconut', 13, 7], [-816.9, 1191.7, 'round', 9, 8], [-758, 1175.5, 'round', 12, 12]]),
  ],
  walls: [
    { pts: [[-643, 740.4], [-655, 740.2], [-672, 741], [-692, 741.4], [-714, 741.6]], h: 1.4, mat: 'plaster', color: '#cbbf9f', basis: 'estimated' },
    // garden walls along the bend and the north side of the avenue: usual there, not seen
    { pts: [[-706, 1225], [-717.6, 1231.6], [-731, 1236], [-746, 1238.6], [-762, 1239.8]], h: 1.5, mat: 'plaster', color: '#cbbf9f', basis: 'estimated' }, { pts: [[-770, 1239.8], [-800, 1238.6], [-822, 1237]], h: 1.4, mat: 'laterite', color: '#7d5f4c', basis: 'estimated' }, { pts: [[-734, 1208.6], [-741, 1212], [-759, 1215]], h: 1.5, mat: 'laterite', color: '#7d5f4c', basis: 'estimated' }, { pts: [[-764.6, 1215.6], [-782, 1215.4], [-803, 1214.4], [-822, 1212.6]], h: 1.4, mat: 'plaster', color: '#d8ceb4', basis: 'estimated' },
    { pts: [[-664.6, 916.8], [-672, 914.9], [-690, 909.9]], h: 1.6, mat: 'plaster', color: '#d3c8a8', cap: '#8a4a38', basis: 'estimated' }, { pts: [[-695, 908.5], [-710, 904.3], [-730, 898.6]], h: 1.6, mat: 'laterite', color: '#7d5f4c', basis: 'estimated' },
  ],
  standing: [
    // before the corner block, the stone-clad silk shop and the brick-red shops: cars at right angles, about eight before the last two (n 643 W, n 679 W)
    ...cars(626, 2, -12.7), ...cars(640.5, 1, -13), ...cars(646.3, 2, -12.7), ...twos(652, 1, -11.6), ...twos(657.4, 4, -11.6), ...cars(666.5, 3, -12.6), ...cars(681, 3, -12.6), ...twos(694.6, 5, -10.95),
    // petrol station, telephone showroom, the red shops north of it with their two-wheelers (n 643 E)
    ['hatch', -549.4, 641.6, 338, { color: '#c9cccd' }], ['auto', -546.4, 646.8, 336], ['suv', -543.4, 638.6, 157, { color: '#24272b' }], ['scooter', -551, 648.4, 336], ...twos(664.6, 5, 10.7), ...twos(673.4, 3, 10.7), ...twos(684, 10, 10.6),
    ['hatch', -624.6, 741.4, 350, { color: '#c9cccd' }], ['suv', -627.5, 740.8, 168, { color: '#24272b' }], ['hatch', -630.3, 740.2, 346, { color: '#8d2a2a' }], ['scooter', -632.6, 738.6, 350], ['bike', -633.7, 738.4, 344], ['scooter', -634.8, 738.1, 352], // before the shops of the towers on the west road (n 758 W: shops and parked cars)
    ['auto', -640.6, 753.7, 252], // the fourth along the wall at the west road (n 758 W: three or four)
    // parking strip about 6 m wide and the forecourt north of it (n 799 E), City Square, Punja Buildings
    ...cars(799, 2, 13.8), ...cars(812, 2, 14), ...twos(817.5, 6, 12.2), ...twos(833, 2, -13.3), ...twos(841.2, 2, -13.2), ...cars(855.5, 2, -14.9),
    // yard of the concrete decks: cars and two-wheelers (n 934 E); before the hoarding house
    ...twos(925.4, 7, 19.4), ...cars(912, 2, 19.4), ...twos(1021, 12, 16.7), ...cars(1036, 4, 18.4),
    // yard of the City Corporation: a few cars and more two-wheelers behind the railing
    ...cars(941, 6, -27, 90, 3.1), ...cars(966, 2, -20.5, 0, 5.4), ...twos(972, 10, -28.4), ...cars(1010, 3, -26.6, 90, 3.1), ...twos(1022, 14, -27.4),
    // paved strip before the terracotta complex, the bank with the ice cream
    ...twos(1077, 13, -22.4), ...cars(1094, 4, -26), ...twos(1112, 12, -22.4), ...cars(1147.5, 4, -21), ...twos(1160.5, 10, -19),
    // the bend: rickshaws under the trees on the west side, the yellow lorry (a crane in the picture) at the roadside before the garden house (n 1178 E)
    ['auto', -713, 1181.6, 336], ['auto', -724.4, 1210.8, 297], ['auto', -728, 1212.4, 293], ['auto', -731.6, 1214, 291], ['truck', ...by(1171, 7.7), way(1171), { color: '#d9a21f' }],
    // Nehru Avenue: the row of rickshaws goes on along its south side
    ...[5, 6, 7, 8].map((i) => ['auto', +(-658 - i * 3.6).toFixed(1), +(903.2 - i * 1.03).toFixed(1), 254]), ['hatch', -689, 902, 254, { color: '#c9cccd' }], ['scooter', -662.6, 910.4, 346], ['bike', -663.6, 910.2, 340], ['scooter', -664.6, 909.9, 352],
  ].filter((s) => !FULL.has(s[1])),
};
