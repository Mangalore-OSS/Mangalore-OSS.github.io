// Evidence of comparison with real pictures, independent of how much has been built.
// A source, a drive or a test of the weather alone says nothing about a comparison.
export const LEVELS = ['built', 'part', 'once', 'several', 'all'];
export function level(record, roadId) {
  const { day, night, rain } = record.roads?.[roadId] ?? record;
  if (day === 'none') return night === 'none' && rain === 'none' ? 'built' : 'part';
  if (day === 'part') return 'part';
  return night === 'yes' && rain === 'yes' ? 'all' : day;
}

export const COMPARED = {};
export function comparison(id, place, pass = place?.passRecord) {
  return place?.compared ?? place?.passRecord?.compared ?? pass?.compared ?? COMPARED[id];
}

// Rows that wait for a picture review of their own. None at the moment.
export const pendingReview = new Set();

// The daytime street pictures are in views. Films, other photos and maps
// without a street viewpoint are not positions. One panorama can have many headings.
export function picturePositions(views = []) {
  const panos = new Set(), points = new Set();
  let count = 0;
  for (const view of views) {
    if (!view.link || view.night || view.rain || /\b(night|rain|evening|dusk)\b/i.test(view.condition ?? '')) continue;
    const params = new URL(view.link).searchParams;
    const pano = params.get('pano'), point = params.get('viewpoint');
    if (!pano && !point) continue;
    if (!panos.has(pano) && !points.has(point)) count++;
    if (pano) panos.add(pano);
    if (point) points.add(point);
  }
  return count;
}

function record(ids, day, source, night = 'none', rain = 'none') {
  for (const id of ids.split(' ')) {
    if (COMPARED[id]) throw new Error('Two comparison records for ' + id);
    const why = typeof source === 'function' ? source(id) : source;
    COMPARED[id] = { day, night, rain, why };
  }
}
const placeFile = id => `src/places/${id}/place.json`;
const spot = (ids, pr, quote) => record(ids, 'part', `docs/PULL-REQUESTS.md #${pr} “${quote}”`);
const pass = (ids, quote, night) => record(ids, 'part', `src/data/passes.js “${quote}”`, night);

// Older areas. The main road is often only one of several roads in the area.
record('junction', 'part', 'src/data/sources.js “The climb past the ITI, compared with the scene at the same place and heading”');
record('bunts krrwest lobo', 'part', id => `src/data/passes.js ${id}, roads “y” (“yes = done and compared with pictures”)`);
record('court ksr pvs', 'part', 'docs/STRETCH-LOOK.md “City Centre and its lane, Court Road, PVS Circle, the south end of MG Road: buildings, boards and kerbs match”');
record('bishop', 'part', 'src/data/passes.js bishop “yypyyy”, “pppyn” (roads and night, “yes = done and compared with pictures”)', 'part');
pass('mgroad', 'side streets beyond their first metres, backs and yards estimated');
record('hampan', 'part', 'docs/STRETCH-LOOK.md “(-373.5, -910.3, 265): shapes there, but far too wide and tidy”');
record('clocktower', 'part', 'docs/STRETCH-LOOK.md “(-576.4, -1095.6, 65, 245 and 335), Maidan 1st Cross Road: lane too wide”');
record('statebank', 'part', 'docs/STRETCH-LOOK.md “Market Road and the market: what is left” “the model was looked at beside the picture”');
pass('balmatta', 'compared once with seven pictures from five positions');
record('jyoti', 'part', 'docs/GROUND-RECORDS.md, jyoti “Taken out,” “because the pictures show plain ground there or nothing at the spot”');
pass('ornate', 'By day and at night only about half of the views were compared with pictures', 'part');
record('courts', 'part', 'docs/CAMPUS-GAPS.md “Pictures of the model were compared with The Hindu (February 2026)”');
// The road layer calls these campus ways aloysius. The building pass uses road.
record('aloysius road', 'part', 'docs/CAMPUS-GAPS.md “The model was walked at eye height” “and laid beside the pictures below”');
record('school chapel xavier hill courtaround hillaround', 'none', id => `src/data/passes.js ${id}: the record does not say whether roads here were compared.`);

// Use a road ID only when the evidence distinguishes it from the rest of the area.
function roadRecord(area, ids, day, why) {
  const roads = COMPARED[area].roads ??= {};
  for (const id of ids.split(' ')) {
    if (roads[id]) throw new Error('Two comparison records for road ' + id);
    roads[id] = { day, night: 'none', rain: 'none', why };
  }
}
roadRecord('mgroad', 'pvs-mg-2 pvs-mg-3 pvs-mg-4 pvs-mg-5 pvs-mg-6 pvs-mg-7 pvs-mg-8 pvs-mg-9 pvs-mg-10 pvs-mg-11 pvs-mg-12 pvs-mg-13 pvs-mg-14 pvs-mg-15', 'once',
  'src/data/passes.js “the main road compared by day with pictures along its whole length (four views in five fit)”');
roadRecord('hampan', 'hampan-hill hampan-hill2 hampan-hill3 hampan-hill4 hampan-link hampan-east hampan-bal hampan-mid hampan-mallya hampan-ksr hampan-ksr2', 'once',
  'src/data/passes.js “by day compared with pictures of May 2025, walked and driven” · src/places/hampan.records.js “the lower end of Light House Hill Road, Balmatta Road and KS Rao Road”');
roadRecord('hampan', 'hampan-theresa', 'none',
  'docs/HAMPANKATTA-NEXT.md “Not compared yet: rain, newer pictures by day, Mother Theresa Road”');
roadRecord('clocktower', 'ct-bal0 ct-bal ct-bal2 ct-bal3 ct-mid ct-maidan ct-bunder', 'once',
  'src/data/passes.js “by day compared with pictures of May 2025, by night with the written lines of a film” · src/places/clocktower.records.js “Balmatta Road from Hampankatta, and the first metres of Maidan Road and Bunder Road”');
roadRecord('statebank', 'sb-maidan sb-service sb-bunder sb-rao sb-west', 'once',
  'src/data/passes.js “the main road, the bus stand, Maidan Road and Bunder Road compared by day with pictures (four views in five fit on the main road)”');
roadRecord('statebank', 'sb-mangala sb-mallside', 'none',
  'src/places/statebank.mall.records.js “Not compared yet: our own rendering beside them.”');
roadRecord('statebank', 'sb-circle-w sb-southwest', 'none',
  'docs/STRETCH-LOOK.md “Hamilton Circle from outside and the mall: no picture there.”');
// Balmatta Road (bm-1 to bm-4): seven pictures from five positions on 865 m are spots, so the area's own 'part' stands.
// Bunts Hostel to City Centre, 30 December 2026: 56 views beside the model.
for (const [area, ids] of Object.entries({ junction: 'krr-1', bunts: 'krr-2 krr-3', pvs: 'pvs-krr-1 pvs-krr-2 pvs-krr-3 pvs-krr-4', ornate: 'orn-1 orn-4', ksr: 'ksr-2' }))
  roadRecord(area, ids, 'once', 'docs/COMPARE-ROUTE.md “compared once with pictures along the whole road, by day”');

// A comparison of the model from the road includes the mouths of side lanes.
const onceOnly = id => `${placeFile(id)} “The model was compared with Street View once only.”`;
record('honnakattenorth hosabettu regentpark iddya surathkal surathkalnorth', 'once', onceOnly);
record('subhashitanagar thadambail munchur nitkhostels srinivasnagar', 'once', onceOnly);
record('munchurroad beachroad fieldroad marketroad vidyanagar shivagiri cross2nd fisheries regentroad marutiroad', 'once', onceOnly);
record('subhashitaroad', 'once', id => onceOnly(id) + ' Last listed view “130 m from NH 66”, road “as far as 176 m”.');
record('campusroad', 'once', id => onceOnly(id) + ' Last listed view “127 m from NH 66”, road “as far as 163 m”.');
record('gokulanagar baikampady thokurbridge baikampadysouth panambur panambursouth panamburport panamburgate panamburyard kulurbridge kulur kulursouth fourthmile kottara', 'once', onceOnly);
record('honnakattesouth', 'once', 'src/places/honnakattesouth/place.json “The model was compared with Street View in two rounds, the second at 25 of the 48 positions.”');
record('kadrikambala', 'several', 'src/places/kadrikambala/place.json “Built and compared with the pictures in three rounds, all from the road.” “with the mouths of two side roads”');
record('kadrikambalasouth', 'several', 'src/places/kadrikambalasouth/place.json “Built and compared with the pictures in two rounds of 45 views each, all from the road and by day.”');
record('kadrikambalamid', 'several', 'src/places/kadrikambalamid/place.json “Built and compared with the pictures in two rounds of 47 views each and a third of 18, all from the road and by day”');

// Reviewers looked at spots. Even several good matches do not cover a route.
for (const [id, pr] of Object.entries({ lalbaghbejai: 15, bejaikavoor: 18, bejaijunction: 21, theresa: 24, jailroad: 23, honnakatte: 20 })) {
  spot(id, pr, 'street true, 26 Dec, day, night and rain');
}
spot('stationroad', 25, 'street true; turned back by 2.2 degrees and lowered by 1.6 m');
spot('kapikadnorth', 26, 'street true; one pole moved by 3.5 m');
spot('jailroadeast', 43, 'compared with Street View on 27 Dec at the shrine and the hall');
spot('lcpairoad lcpairoadnorth lcpaibend lcpaipark lcpaibejai', 69, 'Our own model compared with Street View at ten positions by day');
spot('georgefernandes', 114, 'the corner house at 198 m west, from 101, is dark grey here and white with red bands in reality');
spot('georgefernandes2', 114, 'Six spots beside Street View');
spot('georgefernandeschurch georgefernandesnorth georgefernandeskpt kadriparkroad', 106, 'five spots beside Street View');
spot('balmattaroad bridgeroad karangalpady', 117, 'Balmatta Road 6, Karangalpady 6, five of these pictures were blurred, Bridge Road 2');
spot('kadriparkmiddle kadriparkeast', 119, '11 spots beside Street View of May 2025');
spot('pintoslane', 120, 'Ten spots beside Street View of May 2025');
spot('kuloorferry1 kuloorferry2 kuloorferry3 kudrolilane', '128 and 136', 'Ten spots beside Street View of May 2025');
spot('georgefernandes3', 132, 'Two spots beside Street View of May 2025');
spot('georgefernandes4', 139, 'Three spots beside Street View of May 2025');
spot('ferryroad1 ferryroad2 ferryroad3 ferryroad4 ferryroad5', '146 to 150', 'Eleven spots beside Street View of May 2025; the showroom at 1,375 m and the shops at 1,625 m stand some metres too near to the road');
spot('kambalaroad1 kambalaroad2 carstreetwest', 154, 'Six spots beside Street View');
spot('kadriroad1 kadriroad2 kadriroad3 bendoorwell1 bendoorwell2 bendoorwell3 bendoorwell4', '157 and 159', 'Eight spots beside Street View of May 2025');
spot('pumpwell pumpwellbypass pumpwelloldroad pumpwelleast', '124 to 127', 'Nine spots beside Street View of April to June 2025');

// The roads field covers the road and width only. It cannot certify every view.
const roadsYes = id => `${placeFile(id)} roads “yes” (src/data/passes.js “yes = done and compared with pictures”)`;
record('balmattacross milagres bejaikapikad kapikadroad carstreetcross carstreetnorth jailroadwest ladyhill', 'part', roadsYes);
record('anegundi1 anegundi2 anegundi3 anegundi4 mullerslane bejainew policelane', 'part', roadsYes);
record('kuntikan1 kuntikan2 kuntikan3 kuntikan4 kuntikan5 kuntikanfly1 kuntikanfly2 kuntikanfly3 kuntikanfly4 kuntikanfly5 kuntikanfly6', 'part', roadsYes);
record('nhkottara1 nhkottara2 nhkottara3 nhkottara4 nhkottara5 nhkottara6', 'part', roadsYes);
record('templesquare', 'none', 'docs/PULL-REQUESTS.md #44 “NOT yet compared with Street View”. Despite roads “yes” in src/places/templesquare/place.json, the record does not say where a comparison was made.');
record('kadripark', 'none', 'Inside the park there is hardly any Street View: #141 was built from films, and nobody here has put the two side by side yet');
record('kodialguttu mullerscourt kapikadhill', 'none', id => `${placeFile(id)}: the record does not say whether the road was compared with pictures.`);

// Here the entire road was hidden or seen only from above, even at its mouth.
roadRecord('nitkhostels', 'nitkhostels-oldroad2', 'none',
  'src/places/nitkhostels/place.json “The old road west of the bank was not seen”');
roadRecord('fourthmile', 'fourthmile-canallane fourthmile-telelane', 'none',
  'src/places/fourthmile/place.json “Seen from above only.”');
roadRecord('panamburyard', 'panamburyard-yardmouth', 'none',
  'src/places/panamburyard/place.json “Seen from above.” Only the aerial picture is listed.');
roadRecord('kuntikanfly4', 'kuntikanfly4-east', 'none',
  'src/places/kuntikanfly4/place.json “Hidden behind the parapet in every picture”');

export const checkWords = {
  built: 'No comparison recorded',
  part: 'Compared at some spots',
  once: 'Compared once by day',
  several: 'Compared several times by day',
  all: 'Compared by day, at night and in rain',
};

export const checkLines = checked => checked.filter(row => row.km > 0)
  .map(row => [`${row.km.toFixed(2)} km`, checkWords[row.level]]);
