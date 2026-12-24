// How far each area has come. In the project owner's words, 23 December 2026:
//   coarse     all buildings are there with the right shape, structure and height; street lights are marked and counted; every tree and wood as right as possible; roads with their width; and it works by day, at night and in the rain
//   detailed   windows in their true places, boards and banners, surfaces, night and rain matched closely, and the insides of buildings as far as pictures reach
// Below coarse: `blocks` (place, height, floors and colours looked up, plain painted windows) and `outline` (only the map's outline, the rest guessed).
// yes = done and compared with pictures, part = begun or not compared everywhere, no = not begun or guessed. When in doubt the lower word stands.
// A new area gets a line here with its first drawing. `node scripts/passes.mjs` prints the table with counts; the finest version there is always the one that is shown.
import { ADDED } from '../places/added.js';
export const COARSE = ['roads', 'lights', 'trees', 'shapes', 'heights', 'conditions'], DETAILED = ['windows', 'boards', 'surfaces', 'night', 'inside'];
const a = (name, coarse, detailed, open = '') => ({ name, ...Object.fromEntries([...COARSE.map((k, i) => [k, W[coarse[i]]]), ...DETAILED.map((k, i) => [k, W[detailed[i]]])]), open }), W = { y: 'yes', p: 'part', n: 'no' };
/** Letters: roads lights trees shapes heights conditions, then windows boards surfaces night inside. */
export const AREAS = {
  junction: a('Court Road junction', 'yyyyyy', 'yyyyn', 'insides'), bunts: a('Bunts Hostel', 'yypyyy', 'ppypn', 'backs of buildings, the cream flats behind the gym lane (estimated), a few shop boards that changed since, insides'), krrwest: a('KRR Road by AJ Grand Hotel', 'yypyyy', 'ppypn', 'insides'),
  court: a('Court Road', 'yypyyy', 'pypnn', 'night light is estimated: no night picture found; insides'), bishop: a('Bishop\'s House road', 'yypyyy', 'pppyn', 'insides'), ksr: a('KS Rao Road and City Centre', 'yypyyy', 'ppppp', 'City Centre mall: insides of shops, basement, cinema, lifts, east end; insides of all other buildings'),
  mgroad: a('MG Road, PVS to Lalbagh', 'pppppn', 'npnnn', 'built in pieces from PVS outwards; the lamps on the divider are not counted yet, night and rain not compared, insides'),
  road: a('College Road and inner roads of the Aloysius campus', 'pppppn', 'pppnn', 'which lamps burn at night is estimated, backs of buildings, rain: one picture of the Science Block on a wet day is there but not compared yet, insides'), courts: a('District and Sessions Court', 'yppppn', 'pppnn', 'no picture at night or in rain found, so the lamps are lit where posts are seen by day; width and kind of the gate to the campus, levels and wall south of it, lower yard and the south drive beyond its mouth (estimated), insides'),
  hampan: a('Hampankatta Junction', 'yyppyp', 'ppnpn', 'by day compared with pictures of May 2025, walked and driven; night only held against the written lines of a film; rain is estimated: no such picture found; backs and yards guessed, insides'),
  clocktower: a('Clock tower', 'pppppp', 'ppppn', 'by day compared with written lines of pictures of May 2025, by night with those of a film; house depths, backs and yards estimated, rain not compared, insides'),
  jyoti: a('Jyoti Circle and Balmatta Road', 'pppppp', 'ppppn', 'backs of buildings, the arms to the east and south-west beyond the circle, insides'),
  pvs: a('PVS Circle', 'yypyyy', 'ppppn', 'backs of buildings, height of the food court\'s back wing and place of the blue lattice hoarding (estimated), KS Rao Road by the sweet shop at night and in rain (no picture found), insides'), ornate: a('Inland Ornate', 'yypppp', 'ppppn', 'wires and poles, comparing half of the views, side lanes, night in the side lanes; rain is estimated: no picture of this stretch in rain found'),
  school: a('St Aloysius High School', 'yppppp', 'pppnn', 'insides'), chapel: a('St Aloysius Chapel', 'ypppyp', 'pppnn', 'inside with its paintings'), xavier: a('Xavier Block', 'ypppyp', 'ppppp', 'laboratories, washrooms, upper classrooms'), hill: a('Light House Hill', 'yypypp', 'pppnn', 'backs, insides'),
  lobo: a('Lobo Prabhu Court', 'yppyyp', 'pppnn', 'back and west side, night and rain are estimated: no such picture found; the stair hall is in no picture'),
  courtaround: a('Around the courts and the Gonzaga school', 'pnnppp', 'nnnnn', 'street lights, trees, fronts; from the walk trees hide nearly all of it, one side of the Gonzaga school is after a picture of January 2023'), hillaround: a('Below Light House Hill: Balmatta Road and the medical college', 'pnnppp', 'nnnnn', 'roads measured, street lights, trees, fronts from Street View'),
};
/** Areas that must not be called confirmed yet, with how far each pass has come. The owner's word, 23 December 2026: Inland Ornate cannot be confirmed. Everything of such an area carries `passes_unfinished` in the dataset. An area that is not here has only its letters above: that is no promise that it is finished. */
export const UNCONFIRMED = { ornate: { day: 'part', night: 'part', rain: 'no', why: 'By day and at night only about half of the views were compared with pictures, and no picture of this stretch in rain was found.' } };
/** 'day, night, rain' for an area that is not confirmed, '' for the others. */
export const unfinished = (id) => ['day', 'night', 'rain'].filter((k) => UNCONFIRMED[id] && UNCONFIRMED[id][k] !== 'yes').join(', ');
const all = (x, L, v) => L.every((k) => v.includes(x[k]));
/** One word for an area. A place counts as coarse from the moment nothing coarse is missing altogether. */
export const stage = (x) => (all(x, [...COARSE, ...DETAILED], ['yes']) ? 'detailed' : !all(x, COARSE, ['yes', 'part']) ? 'blocks' : DETAILED.some((k) => x[k] !== 'no') ? 'coarse, details begun' : 'coarse');
for (const p of ADDED) AREAS[p.id] = p.passRecord; // places written as map files say it themselves
