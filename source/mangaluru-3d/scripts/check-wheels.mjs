// Can one drive over Light House Hill? Drives the roads below in a hidden Chrome, with the real walls, kerbs, slopes and the edge of the open area, there and back, by rickshaw, car and bus.
// Then the lanes the traffic uses through Hampankatta, from KS Rao Road by City Centre round the junction and over the hill, each the way it runs: node scripts/check-wheels.mjs auto Hampankatta (a second word: only ways with it in their name)
// Then sits down in every vehicle that stands ready on the upper race route and drives it off its place, forwards or backwards.
// node scripts/check-wheels.mjs [auto|car|bus]        about a minute and a half. Run it after changing ground, walls, kerbs or WHEELS in src/route/fence.js.
// Wrong: the vehicle is held, touches something, or cannot leave its place.
import { readFileSync } from 'node:fs';
import { PARTS } from '../src/places/parts.js';
import { hidden, sleep } from './hidden.mjs';
import { toMetres } from '../src/geo.js';
import { makePaths } from '../src/traffic.js'; import { OPEN } from '../src/route/fence.js'; import { road } from '../src/route/roads.js'; import { DECKS } from '../src/route/decks.js'; import { freeLine, way } from './free-line.mjs';
const only = process.argv[2], part = process.argv[3], bad = [];
/** A lane of the traffic as points about 7 m apart, from near one place to near another. */
const PATHS = makePaths(), along = (k, a, b) => { const P = PATHS[k], s0 = P.nearest(...a).s, s1 = P.nearest(...b).s, o = []; for (let s = s0; s < s1; s += 7) o.push(P.at(s)); return [...o, P.at(s1)]; };
/** NH 66 from Honnakatte to Kottara Chowki, 7.4 km. The way south is on the eastern side; bridges and the parts with a carriageway of their own are driven in the middle. "<" is driven from its end to its beginning. */
const SOUTH = /^(honnakattesouth|gokulanagar|baikampady|thokurbridge|baikampadysouth|panambur|panambursouth|panamburport|panamburgate|panamburyard|kulurbridge|kulur|kulursouth|fourthmile|kottara|nhkottara\d|kuntikanfly\d)-/;
const some = (id, a, b) => Array.from({ length: Math.abs(b - a) + 1 }, (_, i) => `${id}-${a + i * Math.sign(b - a || 1)}`), chain = (ids, dir) => { const o = [], K = ids.map((w) => { const back = w[0] === '<', R = road(w.replace('<', '')); if (!R) throw Error('no road ' + w); return [R, back]; });
  K.forEach(([R, back], i) => { const own = !/-\d+$/.test(R.id) || /^(kulur-\d|kulurbridge-\d|panamburyard-[45])/.test(R.id), north = R.at(R.length, 0)[1] > R.at(0, 0)[1], x = own ? 0 : (dir > 0) !== north ? -R.left / 2 : R.right / 2, p = []; for (let s = i || back ? 5 : 10; s < R.length - (i === K.length - 1 || back ? 10 : 4); s += 7) p.push(R.at(s, x).slice(0, 2)); if (!p.length) p.push(R.at(R.length / 2, x).slice(0, 2)); o.push(...(back ? p.reverse() : p)); }); return o; };
const TOKUNTIKAN = ['nhkottara5-1', 'nhkottara4-1', 'nhkottara3-1', 'nhkottara2-1', 'nhkottara1-1', 'kuntikanfly6-1', 'kuntikanfly5-1', 'kuntikanfly3-1']; // from Kottara up to Kuntikan
const back = (...ids) => ids.flat().map((w) => '<' + w), LONG = [
  ['Honnakatte to Gokula Nagara', [back(some('honnakattesouth', 1, 6)), some('gokulanagar', 1, 4)], [back(some('gokulanagar', 4, 1)), some('honnakattesouth', 6, 1)]],
  ['Baikampady and over the railway', [some('baikampady', 1, 4), some('thokurbridge', 1, 3), some('thokurbridge-east', 1, 3).map((w) => w.replace('east-', 'east')), some('thokurbridge', 4, 8)], [back(some('thokurbridge', 8, 4)), 'thokurbridge-west1', 'thokurbridge-west2', 'thokurbridge-west3', back(some('thokurbridge', 3, 1), some('baikampady', 4, 1))]],
  ['past the power plant to Panambur', [some('baikampadysouth', 1, 4), some('panambur', 1, 4)], [back(some('panambur', 4, 1), some('baikampadysouth', 4, 1))]],
  ['Panambur Beach Road to the port', [some('panambursouth', 1, 4), some('panamburport', 1, 4)], [back(some('panamburport', 4, 1), some('panambursouth', 4, 1))]],
  ['the gate of the port', [some('panamburgate', 1, 4), some('panamburyard', 1, 3), 'panamburyard-south1', 'panamburyard-south2'], [back(some('panamburyard', 5, 1), some('panamburgate', 4, 1))]],
  ['over the river at Kulur', ['kulurbridge-south1', 'kulurbridge-south2', 'kulurbridge-east1', 'kulurbridge-east2', 'kulurbridge-east3', 'kulurbridge-south3', 'kulurbridge-south4', 'kulur-south1'], [back(some('kulur', 2, 1)), '<kulurbridge-3', 'kulurbridge-west1', 'kulurbridge-west2', 'kulurbridge-west3', back(some('kulurbridge', 2, 1))]],
  ['Kulur flyover, the road beside it the other way', ['kulur-south1', 'kulur-flyover1', 'kulur-flyover2', 'kulur-flyover3', 'kulur-south2', some('kulursouth', 1, 2)], [back(some('kulursouth', 2, 1), some('kulur', 4, 1))]],
  ['Fourth Mile to Kottara Chowki', [some('kulursouth', 3, 4), some('fourthmile', 1, 4), some('kottara', 1, 3)], [back('kottara-service3', 'kottara-service2', 'fourthmile-service1', some('fourthmile', 3, 1), some('kulursouth', 4, 3))]],
  ['down from Kottara flyover, up to Kuntikan flyover and over it', ['<nhkottara6-slabs', '<nhkottara5-slabs', '<nhkottara5-east', back(TOKUNTIKAN), 'kuntikanfly1-flyover4', 'kuntikanfly1-flyover5', 'kuntikanfly1-flyover6', 'kuntikanfly2-1', 'kuntikanfly2-2'], ['<kuntikanfly2-2', '<kuntikanfly2-1', 'kuntikanfly1-flyover1', 'kuntikanfly1-flyover2', 'kuntikanfly1-flyover3', [...TOKUNTIKAN].reverse(), 'nhkottara5-approach', 'nhkottara5-flyover', 'nhkottara6-ramp', 'nhkottara6-flyover', 'kottara-flyover1', 'kottara-flyover2']],
  ['the road beside Kulur flyover', ['kulur-service1', 'kulur-service2', 'kulursouth-service1', 'kulursouth-service2'], null],
].flatMap(([name, down, up]) => [[down, 1, 'south'], [up, -1, 'north']].filter(([w]) => w && road('kottara-1')).map(([w, dir, to]) => ({ name: `NH 66 southern part, ${name}, to the ${to}`, one: true, by: /beside Kulur/.test(name) ? ['auto', 'car'] : ['auto', 'car', 'bus'], at: chain(w.flat(), dir) })));
/** Pumpwell: over the flyover both ways, both service roads with the circle, and the three roads that join, out and in. [id, metres right of the middle in the direction driven, from here, to here]; "<" is driven from its end to its beginning. */
const pump = (...L) => L.flatMap(([w, x = 0, a = 3, b = 3]) => { const back = w[0] === '<', R = road(w.replace('<', '')), o = []; for (let s = a; s < R.length - b; s += 6) o.push(R.at(s, back ? -x : x).slice(0, 2)); return back ? o.reverse() : o; }), PUMP = !road('pumpwell-1') ? [] : [
  ['over the flyover to the south', ['pumpwell-1', -4.6, 12, 14], ['pumpwell-south1', 0, 8], ['pumpwell-south2'], ['pumpwell-south3', 0, 3, 8], ['pumpwell-2', -4.6, 14, 12]],
  ['over the flyover to the north', ['<pumpwell-2', -4.6, 14, 12], ['pumpwell-north1', 0, 8], ['pumpwell-north2'], ['pumpwell-north3', 0, 3, 8], ['<pumpwell-1', -4.6, 12, 14]],
  ['the service road on the west and the circle', ['pumpwell-west1', 0, 12], ['pumpwell-west2'], ['pumpwell-west3', 0, 3, 12]], ['the service road on the east and the circle', ['pumpwell-east1', 0, 12], ['pumpwell-east2'], ['pumpwell-east3', 0, 3, 12]],
  ['out into Kankanady Bypass Road', ['pumpwell-bypass', -2.3, 14, 8], ['pumpwellbypass-1', -3.6, 8, 12]], ['in from Kankanady Bypass Road', ['<pumpwellbypass-1', -3.6, 8, 12], ['<pumpwell-bypass', -2.3, 14, 8]],
  ['out into Kankanady Old Road', ['pumpwell-old', -1.5, 14], ['pumpwelloldroad-1', -1.4, 3, 12]], ['in from Kankanady Old Road', ['<pumpwelloldroad-1', -1.4, 3, 12], ['<pumpwell-old', -1.5, 14]],
  ['out into Capitanio School Road', ['pumpwell-in', 0, 14, 8], ['pumpwell-east', -3.6], ['pumpwelleast-1', -3.8, 3, 12]], ['in from Capitanio School Road', ['<pumpwelleast-1', -3.8, 3, 12], ['<pumpwell-east', -3.6], ['pumpwell-out', 0, 8, 14]],
].map(([name, ...L]) => ({ name: `Pumpwell: ${name}`, one: true, by: ['auto', 'car', 'bus'], at: pump(...L) }));
/** Every other open street there: lanes, drives and service roads, in the middle, from its mouth to 8 m before its end and back. */
/** Where something stands at one side of a narrow lane one drives past it on the other: metres from the middle. */
const ASIDE = { 'kuntikanfly5-west': 0.9, 'kuntikanfly6-east': -0.9, 'kuntikanfly1-west': 0.8, 'kuntikanfly4-west': -0.6 };
const LANES = OPEN.filter((o) => SOUTH.test(o.id) && !/-\d+$/.test(o.id) && !/-(east|west|flyover|south)\d$|kottara-foot/.test(o.id)).map((o) => road(o.id)).filter((R) => R.length > 16 && !R.level).map((R) => { const at = []; for (let s = 4; s < R.length - 8; s += 6) at.push(R.at(s, ASIDE[R.id] || 0).slice(0, 2)); return { name: `Lane there: ${R.id}, ${R.name}`, by: Math.min(R.left, R.right) < 1.5 ? ['auto'] : ['auto', 'car'], at }; }).filter((w) => w.at.length > 1);
/** Beside the flyover only the northbound carriageway stays on the ground, under a name of its own: whoever drives north goes on there, whoever comes south drives over the flyover. */
/** From the road on the ground before the ramp up over the flyover, in its middle. */
const over = () => { const D = DECKS.all[0], R = road('surathkal-4'), o = [30, 37, 44, 51, 58].map((s) => R.at(s, 5.6).slice(0, 2)); for (let s = D.length - 3; s > 16; s -= 7) o.push(D.road.at(s, 0).slice(0, 2)); return o; };
const highway = (side) => { const R = OPEN.map((o) => road(o.id)).filter((q) => !SOUTH.test(q.id)).filter((q) => q.name === 'NH 66' || (side < 0 && q.name.startsWith('NH 66, northbound'))), D = side > 0 && road('subhashitanagar-2') && DECKS.all[0].road, o = [];
  for (const q of R) { for (let s = q === R[0] ? 14 : 4; s < q.length - (q === R.at(-1) ? 14 : 3); s += 7) o.push(q.at(s, side * (side < 0 ? q.left : q.right) / 2).slice(0, 2)); if (D && q.id === 'surathkal-4') for (let s = D.length - 3; s > 3; s -= 7) o.push(D.at(s, 0).slice(0, 2)); } return o; };
/** The side roads of NH 66 around Surathkal, from their mouth to 8 m before the barricades and back: in the middle where there is one lane, on the left (x metres from the middle) where there are two. */
const SIDE = [['Market Road', 'marketroad', 4.6], ['Vidya Nagar Road', 'vidyanagar', 2.4], ['Shivagiri Nagar Road', 'shivagiri'], ['2nd Cross Road', 'cross2nd'], ['Fisheries Road', 'fisheries'], ['Regent Park Road', 'regentroad'], ['Road to Maruti Nagar', 'marutiroad'], ['Road beside the college campus', 'campusroad'], ['Munchur Road', 'munchurroad'], ['NITK Beach Road', 'beachroad'], ['Subhashitanagar Road', 'subhashitaroad'], ['Road across the low land', 'fieldroad']].flatMap(([name, id, x = 0]) => {
  const R = OPEN.map((o) => road(o.id)).filter((q) => q.id.replace(/-\d+$/, '') === id), line = (d) => R.flatMap((q, i) => { const o = []; for (let s = i ? 2 : 4; s < q.length - (i === R.length - 1 ? 8 : 2); s += 6) o.push(q.at(s, d).slice(0, 2)); return o; }), by = x ? ['auto', 'car', 'bus'] : ['auto', 'car'];
  return R.length ? x ? [{ name: `Side road: ${name}, out`, one: true, by, at: line(-x) }, { name: `Side road: ${name}, in`, one: true, by, at: line(x).reverse() }] : [{ name: `Side road: ${name}`, by, at: line(0) }] : []; });
/** Round Temple Square: up its west side, along the north, down the east side, over the open ground at its south end and up again, then into Car Street as far as the barricades. */
const square = () => { const line = (id, a, b, x = 0) => { const R = road(id), o = []; for (let s = a; s < Math.min(R.length, R.length + b); s += 6) o.push(R.at(s, x).slice(0, 2)); return o; }; return [...line('carstreetnorth-3', 20, -2), ...line('carstreetnorth-4', 3, 0), ...line('templesquare-1', 2, -2), ...line('templesquare-2', 3, -3), [-728.4, -636.5], ...line('templesquare-3', 6, -2), [-731.6, -680], [-739, -682.4], [-747, -681], [-750.6, -674], ...line('templesquare-1', 16, -6), ...line('templesquare-4', 5, -9)]; };
// A bus turns into College Road as a bus must: out to the far side of the hill road first, then between the car at the west kerb (-47.2, -452.2) and the rickshaw across from it (-41.9, -452.6). There are 2.9 m between them, and a bus is 2.5 m wide.
// The line for cars passes the middle of that parked car at 1.6 m; a bus on it had to drive through the car. [there, back]
const REST = [[-35.4, -441], [-29.6, -433.4], [-18.8, -417.5], [-9, -406], [2, -404], [16, -406.5], [33, -410.5], [46, -417.5], [52.4, -426.6], [56.7, -435], [59.8, -441], [62.6, -446.6], [68.6, -458], [84, -474], [110, -470.5]], BUS = [[[-20, -467], [-28, -466], [-40, -470.5], [-47, -464], [-44.9, -452.6], [-40.3, -446.7], ...REST], [...[...REST].reverse(), [-43.4, -451], [-48.4, -457.6], [-48, -461.6], [-38, -465.4], [-20, -466]]];
const gfRoad = (back) => { const n = (w, ...i) => i.map((k) => `${w}-${k}`), ids = ['lcpai-20', 'lcpaie-east', ...n('gfr', 1, 2, 3, 4, 5, 6), ...n('gfn', 1, 2, 3, 4, 5, 6, 7, 13, 8, 9, 10, 11, 12), ...n('gfk', 1, 2, 3, 4, 5, 6, 7)], o = []; for (const id of back ? [...ids].reverse() : ids) { const R = road(id), S = []; for (let s = 2; s < R.length - 1; s += 6) S.push(s); if (back) S.reverse(); for (const s of S) o.push(R.at(s, (back ? 1 : -1) * Math.min(2.4, (back ? R.right : R.left) - 1.8)).slice(0, 2)); } return o; };
/** Contributions of 29 December 2026: along these roads on the left, at most x metres from the middle, there and back. "<" is driven from its end to its beginning. */
const tour = (name, ids, x, by = ['auto', 'car'], most = 0) => [false, true].map((home) => { const o = [], L = home ? [...ids].reverse().map((w) => w[0] === '<' ? w.slice(1) : '<' + w) : ids; L.forEach((w, i) => { const turned = w[0] === '<', R = road(w.replace('<', '')), S = []; if (!R) throw Error('no road ' + w); const end = (w.replace('<', '') === ids.at(-1).replace('<', '')) ? most || R.length - 2 : R.length - 2; for (let q = 3; q < end; q += 6) S.push(q); if (turned) S.reverse(); for (const q of S) o.push(R.at(q, (turned ? 1 : -1) * Math.min(x, (turned ? R.right : R.left) - 1.3)).slice(0, 2)); }); return { name: `${name}, ${home ? 'back' : 'out'}`, one: true, by, at: o, line: { ids, x, home, most } }; });
/** The same points, but past what is parked there (scripts/free-line.mjs): from the wanted side only as far as needed. */
const round = async ({ ids, x, home, most }, type) => { const L = await freeLine(ids, x, home, type), o = []; for (const id of home ? [...ids].reverse() : ids) { const R = way(id), S = [], end = id === ids.at(-1) ? (most || R.length - 2) - (type === 'bus' ? 5 : 0) /* a bus is longer in front */ : R.length - 2; for (let q = 3; q < end; q += 3) S.push(q); if (home) S.reverse(); for (const q of S) o.push(R.at(q, L[id][q]).slice(0, 2)); } return o; };
const upTo = (id, a, b) => Array.from({ length: b - a + 1 }, (_, i) => `${id}-${a + i}`);
const DECEMBER = () => [
  ...tour('George Fernandes Road, the next stretches past the garden wall, the tall flats and the market to the junction at Bejai church', ['georgefernandes-6', 'georgefernandes-7', ...upTo('georgefernandes2', 1, 6), ...upTo('georgefernandes3', 1, 6), ...upTo('georgefernandes4', 1, 7), '<lcpaie-west'], 2.4, ['auto', 'car', 'bus']),
  ...tour('Kuloor Ferry Road, from Ladyhill Circle to the arch of Kudroli temple', ['ladyhill-south', ...upTo('kuloorferry1', 1, 4), ...upTo('kuloorferry2', 1, 5), ...upTo('kuloorferry3', 1, 7)], 3.4 /* cars stand along the kerb and leave 5.1 m from the middle */, ['auto', 'car', 'bus'], 62),
  ...tour('Kudroli lane, from the arch to the square', ['kuloorferry3-arch', ...upTo('kudrolilane', 1, 3)], 1.5, ['auto', 'car'], 40),
  ...tour('Kadri Park Road, from KPT to the barricades at NH 66', [...upTo('kpr', 1, 4), ...upTo('kpm', 1, 9), ...upTo('kpe', 1, 14)], 1.9, ['auto', 'car', 'bus'], 4),
  ...tour("Pinto's Lane from L C Pai Road and Kadri Kambala Road", ['lcpai-pinto', ...upTo('pintoslane', 1, 10), 'pintoslane-kambala-n', ...upTo('kadrikambala', 1, 5)], 1.5, ['auto', 'car'], 18),
  ...tour('Karangalpady Cross Road, from KRR Road by the north arm to Jail Road', [...upTo('karangalpady', 1, 4), ...upTo('karangalpady-north', 1, 2).map((w) => w.replace('north-', 'north'))], 1.6),
  ...tour('Karangalpady Cross Road, the west arm to Jail Road', ['karangalpady-4', 'karangalpady-west1', 'karangalpady-west2'], 1.6),
  ...tour('Balmatta Road down to Hampankatta', ['balmattacross-4', 'balmattacross-5', ...upTo('balmattaroad', 1, 4), 'hampan-east'], 1.9, ['auto', 'car', 'bus'], 95),
  ...tour('Shivagiri Nagar Road from NH 66', ['hosabettu-shivagiri', ...upTo('shivagiri', 1, 3)], 1),
  ...tour('Bridge Road from Jyoti Circle to the barricades', ['jyoti-bridge', 'bridgeroad-1'], 1.1, ['auto', 'car'], 74),
];
/** From the end of Anegundi Road past the circle and up to the lane at Mathais Mullers Court, in the middle, about 7 m apart; round the two corners by hand. */
const hill = () => { const run = (id, a = 3.5, b = 0) => { const R = road(id), o = []; for (let s = a; s < R.length - b; s += 7) o.push(R.at(s, 0).slice(0, 2)); return o; }; return [...run('anegundi4-3'), ...run('bejainew-1'), [176.5, 1580], [181.5, 1577], [185.6, 1580.5], ...run('bejainew-3', 14), ...run('bejainew-4'), ...run('bejainew-5', 3.5, 8), [191, 1736.4], [187, 1738.6], ...run('mullerslane-1', 8), ...run('mullerslane-2')]; };
const HILL = [[150, -462], [121, -468], [100, -474], [78, -475.5], [40, -472], [10, -467.5], [-20, -465.5], [-46, -468], [-64, -476], [-80, -489.5], [-103, -508.5]], WAYS = [
  { name: 'Light House Hill Road', by: ['auto', 'car', 'bus'], at: HILL },
  { name: 'on to the court of Lobo Prabhu', by: ['auto', 'car'], at: [[-64, -476], [-80, -489.5], [-103, -508.5], [-113, -517.5], [-124, -520]] },
  { name: 'foot of College Road and the loop by the gate', by: ['auto', 'car', 'bus'], bus: BUS, at: [[-20, -466], [-40, -463.6], [-46.6, -458.6], [-45.4, -450.6], [-37.6, -441], [-31.2, -433.4], [-18.8, -417.5], [-9, -406], [2, -404], [16, -406.5], [33, -410.5], [46, -417.5], [52.4, -426.6], [56.7, -435], [59.8, -441], [62.6, -446.6], [68.6, -458], [84, -474], [110, -470.5]] }, // between the parked vehicles, not through them
  { name: 'Hampankatta: KS Rao Road, round the divider and towards the clock tower', one: true, by: ['auto', 'car'], at: along('climb', [-334, -580], [-344, -937]) },
  { name: 'Hampankatta: from the clock tower, KS Rao Road to City Centre', one: true, by: ['auto', 'car', 'bus'], at: along('kn', [-351, -932], [-337, -540]) },
  { name: 'Clock tower: down from Hampankatta into Maidan Road', one: true, by: ['auto', 'car', 'bus'], at: along('hdown', [-330, -905], [-529, -1220]) },
  { name: 'Clock tower: from Bunder Road up to Hampankatta', one: true, by: ['auto', 'car', 'bus'], at: along('hup', [-618, -1202], [-345, -925]) },
  { name: 'Hampankatta: up to Jyoti Circle', one: true, by: ['auto', 'car', 'bus'], at: along('hup', [-351, -932], [364, -369]) },
  { name: 'Hampankatta: down from Jyoti Circle', one: true, by: ['auto', 'car', 'bus'], at: along('hdown', [326, -394], [-344, -937]) },
  { name: 'Hampankatta: in from the lower Balmatta Road and into Mother Theresa Road', one: true, by: ['auto', 'car', 'bus'], at: [...along('heast', [-98, -727], [-215, -795]), ...along('htheresa', [-222, -802], [-206, -894])] },
  { name: 'KRR Road: from PVS Circle to Karangalpady Cross Road', one: true, by: ['auto', 'car', 'bus'], at: along('east', [-290, 16], [195, 20]) },
  { name: 'KRR Road: from Karangalpady Cross Road to PVS Circle', one: true, by: ['auto', 'car', 'bus'], at: along('west', [195, 14], [-290, 8]) },
  { name: 'Jail Road: from PVS Circle up MG Road and to the bend', one: true, by: ['auto', 'car', 'bus'], at: along('jout', [-331, 40], [-104, 250]) },
  { name: 'Jail Road: from the bend down to PVS Circle', one: true, by: ['auto', 'car', 'bus'], at: along('jin', [-104, 245], [-327, 40]) },
  { name: 'Jail Road: from the bend on to the junction before Pio Mall', one: true, by: ['auto', 'car', 'bus'], at: along('jout', [-120, 249], [12, 404]) },
  { name: 'Jail Road: from the junction before Pio Mall back to the bend', one: true, by: ['auto', 'car', 'bus'], at: along('jin', [16, 404], [-120, 244]) },
  { name: 'L C Pai Road: from Jail Road past Pinto\'s Lane', one: true, by: ['auto', 'car', 'bus'], at: along('jout', [14, 418], [34, 563]) },
  { name: 'L C Pai Road: from Pinto\'s Lane back to Jail Road', one: true, by: ['auto', 'car', 'bus'], at: along('jin', [32, 566], [18, 415]) },
  { name: 'George Fernandes Road, from L C Pai Road to KPT Junction', one: true, by: ['auto', 'car', 'bus'], at: gfRoad(false) }, { name: 'George Fernandes Road, from KPT Junction back to L C Pai Road', one: true, by: ['auto', 'car', 'bus'], at: gfRoad(true) },
  { name: 'Police Lane, from Market Road to the barricades and back', by: ['auto', 'car'], at: (() => { const R = road('policelane-1'), o = []; for (let s = 4; s < R.length - 9; s += 6) o.push(R.at(s, 0).slice(0, 2)); return o; })() },
  { name: 'L C Pai Road: from the bend past Kodialguttu Road', one: true, by: ['auto', 'car', 'bus'], at: along('jout', [34, 563], [102, 698]) },
  { name: 'L C Pai Road: from the white gate house back to the bend', one: true, by: ['auto', 'car', 'bus'], at: along('jin', [100, 698], [32, 566]) },
  { name: 'L C Pai Road: from the white gate house over the stream', one: true, by: ['auto', 'car', 'bus'], at: along('jout', [102, 698], [54, 811]) },
  { name: 'L C Pai Road: from the high flats back to the white gate house', one: true, by: ['auto', 'car', 'bus'], at: along('jin', [54, 814], [100, 698]) },
  { name: 'L C Pai Road: from the high flats past the park', one: true, by: ['auto', 'car', 'bus'], at: along('jout', [54, 811], [86, 929]) },
  { name: 'L C Pai Road: from the way to the shrine back to the high flats', one: true, by: ['auto', 'car', 'bus'], at: along('jin', [86, 929], [54, 814]) },
  { name: 'L C Pai Road: from the way to the shrine to the junction at Bejai', one: true, by: ['auto', 'car', 'bus'], at: along('jout', [86, 928], [256, 1018]) },
  { name: 'L C Pai Road: from the junction at Bejai back to the way to the shrine', one: true, by: ['auto', 'car', 'bus'], at: along('jin', [258, 1012], [86, 929]) },
  { name: 'Maidan Road: from the clock tower to the junction and out to Hamilton Circle', one: true, by: ['auto', 'car', 'bus'], at: along('sbloop', [-606, -1191], [-893.6, -1530]) },
  { name: 'Maidan Road: down from Hampankatta', one: true, by: ['auto', 'car', 'bus'], at: along('hdown', [-507, -1151], [-561, -1326]) },
  { name: 'Maidan Road: Hamilton Circle and out to the south', one: true, by: ['auto', 'car'], at: along('sbdown', [-792, -1606], [-854, -1632]) },
  { name: 'Maidan Road: in from the south, round Hamilton Circle', one: true, by: ['auto', 'car'], at: along('sbup', [-859.5, -1632], [-893.6, -1530]) },
  { name: 'Maidan Road: out of Service Bus Stand Road and round Hamilton Circle', one: true, by: ['auto', 'car', 'bus'], at: along('sbservice', [-790, -1580], [-893.6, -1530]) },
  { name: 'Bejai: from the mall over Lalbagh Road and Bejai Kavoor Road to Kapikad', one: true, by: ['auto', 'car', 'bus'], at: along('gfs', [-404, 1138], [-381, 1944]) },
  { name: 'Ladyhill: from Lalbagh up MG Road and round the circle', one: true, by: ['auto', 'car', 'bus'], at: along('gfm', [-681, 1120], [-1094, 1427]) },
  { name: 'Ladyhill: from the circle down MG Road to Lalbagh', one: true, by: ['auto', 'car', 'bus'], at: along('gfn', [-1081, 1428], [-681, 1120]) },
  { name: 'George Fernandes Road: from the bus station to the next junction', one: true, by: ['auto', 'car', 'bus'], at: along('gfo', [-420, 1102], [-236, 1099]) },
  { name: 'George Fernandes Road: from the next junction back to the bus station', one: true, by: ['auto', 'car', 'bus'], at: along('gfi', [-236, 1106], [-420, 1110]) },
  { name: 'Kuntikan: from Kapikad to the bridge of NH 66', one: true, by: ['auto', 'car', 'bus'], at: along('gfs', [-381, 1944], [-160, 2586]) },
  { name: 'Kuntikan: from the bridge of NH 66 back to Kapikad', one: true, by: ['auto', 'car', 'bus'], at: along('gft', [-160, 2580], [-374, 1944]) },
  { name: 'Bejai: from Kapikad down to the mall', one: true, by: ['auto', 'car', 'bus'], at: along('gft', [-374, 1944], [-396, 1140]) },
  // no traffic runs there: the middle of each carriageway, from barricade to barricade
  { name: 'Temple Square: up Car Street Cross Road, round the great tree and out into Car Street', one: true, by: ['auto', 'car'], at: square() },
  { name: 'Bejai New Road: from Anegundi Road round the circle and up the hill to Mathais Mullers Court', by: ['auto', 'car'], at: hill() },
  { name: 'NH 66 at Surathkal, to the north', one: true, by: ['auto', 'car', 'bus'], at: highway(-1) },
  { name: 'NH 66 at Surathkal, back to the south', one: true, by: ['auto', 'car', 'bus'], at: highway(1).reverse() },
  { name: 'NH 66 at Surathkal: up the flyover, over it to its northern end and down again', by: ['auto', 'car', 'bus'], at: over() },
  ...DECEMBER(),
  ...SIDE,
  ...LONG,
  ...PUMP,
  ...LANES,
  { name: 'Hampankatta: round the end of the bank', one: true, by: ['auto', 'car'], at: along('hlink', [-99, -727], [-140, -692]) },
];
if (part && !WAYS.some((w) => w.name.includes(part))) { console.log(`WRONG:\n  no way has "${part}" in its name, nothing was driven`); process.exit(1); }
const tools = () => { const P = __drive.play, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), keys = (w, s, a, d) => { P.press('KeyW', w); P.press('KeyS', s); P.press('KeyA', a); P.press('KeyD', d); };
  window.__wheel = {
    to(P1) { const M = P.me; const o = { run: 0, held: null, hit: [], top: 0, off: 0 }; let near = 1e9, still = 0; const from = [M.e, M.n];
      for (let i = 0; i < 4000; i++) { const x = P1[0] - from[0], y = P1[1] - from[1], L = Math.hypot(x, y) || 1, t = ((M.e - from[0]) * x + (M.n - from[1]) * y) / L, d = Math.hypot(P1[0] - M.e, P1[1] - M.n); if (t > L - 2.5 || d < 2.5) break; const q = Math.min(L + 3, t + 5 + M.v * 0.5), g = wrap(Math.atan2(from[0] + x / L * q - M.e, from[1] + y / L * q - M.n) - M.h), want = Math.abs(g) > 0.5 ? 2.2 : Math.abs(g) > 0.2 ? 4 : 8; o.off = Math.max(o.off, Math.abs((M.e - from[0]) * y - (M.n - from[1]) * x) / L);
        keys(M.v < want, M.v > want + 1.5, g < -0.035, g > 0.035); const p = [M.e, M.n]; P.update(1 / 60); o.run += Math.hypot(M.e - p[0], M.n - p[1]); o.top = Math.max(o.top, M.v); if (M.touch) o.hit.push([M.e, M.n]); if (d < near - 0.05) { near = d; still = 0; } else if (++still > 200) { o.held = [M.e, M.n, d]; break; } }
      return o; },
    /** While a part of the street is still on its way the page goes on by itself: the vehicle must not drive on meanwhile. */
    freeze() { const M = P.me; this.kept = { e: M.e, n: M.n, h: M.h, v: M.v }; keys(0, 0, 0, 0); P.press('Space', 1); }, thaw() { P.press('Space', 0); Object.assign(P.me, this.kept); },
    stop() { keys(0, 0, 0, 0); P.press('Space', 1); for (let i = 0; i < 90; i++) P.update(1 / 60); P.press('Space', 0); },
    leave(dir) { const M = P.me, a = [M.e, M.n]; for (let i = 0; i < 260 && Math.hypot(M.e - a[0], M.n - a[1]) < 4; i++) { keys(dir > 0, dir < 0, 0, 0); P.update(1 / 60); } const d = Math.hypot(M.e - a[0], M.n - a[1]); keys(0, 0, 0, 0); return d; } }; return 1; };
const at = ([e, n]) => `${e.toFixed(1)}, ${n.toFixed(1)}`, settled = `!__drive.bg.busy&&__drive.places().every((s)=>s.metres===null||s.full||s.id.endsWith("in")||s.metres>=(${JSON.stringify(Object.fromEntries(PARTS.map((p) => [p.id, p.r])))})[s.id]-1)`; let H;
try {
  const t0 = Date.now(); H = await hidden(); await H.open('?view=hill&detail=full'); await H.until('__drive.stats.whole&&!__drive.bg.busy', 150000, 'the streets'); await H.js("window.addEventListener('error',(e)=>{window.__stopped||=((e.error&&e.error.stack)||e.message).split('\\n').slice(0,4).join(' ')});__drive.fleet.setAmount(0);__drive.people?.setAmount(0);1"); await H.js(`(${tools})()`); console.log(`ready after ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  // play.put sets a vehicle down on the nearest lane of the traffic, and there is none up here: sit down as the race does, exactly on the spot.
  let now = null, up = false; /* up: set down on the flyover, not under it */ const sit = (e, n, h) => H.js(`__drive.play.getIn('${now}',{e:${e},n:${n},h:${h}${up ? ',y:1e9' : ''}});[__drive.play.me.e,__drive.play.me.n]`), put = async (e, n, h) => { await sit(e, n, h); await sleep(500); await H.until(settled, 60000, `the places at ${at([e, n])}`); const [x, y] = await sit(e, n, h); if (Math.hypot(x - e, y - n) > 1) throw new Error(`could not be set down at ${at([e, n])}, stands at ${at([x, y])}`); };
  for (const type of ['auto', 'car', 'bus'].filter((t) => !only || t === only)) { now = type; await H.js(`__drive.go('${type}');1`); await sleep(500);
    for (const w of WAYS.filter((q) => q.by.includes(type) && (!part || q.name.includes(part)))) for (const back of w.one ? [false] : [false, true]) { const P = w.line ? await round(w.line, type) : type === 'bus' && w.bus ? w.bus[+back] : back ? [...w.at].reverse() : w.at, name = `${type}: ${w.name}${back ? ', back' : ''}`, before = bad.length; up = back && /flyover/.test(w.name); let run = 0, top = 0, off = 0; await put(...P[0], Math.atan2(P[1][0] - P[0][0], P[1][1] - P[0][1]));
      for (let i = 1; i < P.length; i++) { const r = await H.js(`(()=>{const r=__wheel.to([${P[i]}]);__wheel.freeze();return r})()`); run += r.run; top = Math.max(top, r.top); off = Math.max(off, r.off); if (r.hit.length) bad.push(`${name}: touches something at ${at(r.hit[0])}, ${r.hit.length} times`); if (r.held) { bad.push(`${name}: held at ${at(r.held)}, ${r.held[2].toFixed(1)} m before ${at(P[i])}`); if (i < P.length - 1) await put(...P[i], Math.atan2(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1])); } await H.until(settled, 60000, `the places at ${at(P[i])}`); await H.js(r.held ? "__drive.play.press('Space',0);1" : '__wheel.thaw();1'); }
      await H.js('__wheel.stop();1'); console.log(`${name.padEnd(62)} ${Math.round(run)} m, up to ${(top * 3.6).toFixed(0)} km/h, at most ${off.toFixed(1)} m beside the line, ${bad.length - before} faults`); } }
  for (const v of JSON.parse(readFileSync(new URL('../src/game/content/routes/upper.json', import.meta.url))).vehicles.filter((q) => !part && (!only || q.type === only))) { const [e, n] = toMetres(v.lon, v.lat), h = v.heading_deg * Math.PI / 180; now = v.type; await H.js(`__drive.go('${v.type}');1`); await put(e, n, h); const a = await H.js('__wheel.leave(1)'); await put(e, n, h); const b = await H.js('__wheel.leave(-1)'); if (Math.max(a, b) < 3.6) bad.push(`${v.type} at ${at([e, n])} cannot leave its place: ${a.toFixed(1)} m forwards, ${b.toFixed(1)} m back`); console.log(`${v.type} ready at ${at([e, n])}: ${a.toFixed(1)} m forwards, ${b.toFixed(1)} m back`); }
  console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s`);
} catch (e) { bad.push(e.message); }
const stop = await H?.js('window.__stopped||null').catch(() => null); if (stop) bad.push('an error on the page: ' + stop); await H?.end();
console.log(bad.length ? 'WRONG:\n  ' + bad.join('\n  ') : 'the hill can be driven'); process.exit(bad.length ? 1 : 0);
