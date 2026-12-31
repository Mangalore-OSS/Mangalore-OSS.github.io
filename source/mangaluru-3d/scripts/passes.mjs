// How far every area has come: node scripts/passes.mjs   Also writes dataset/passes.json. The words: src/data/passes.js.
import { readFileSync, writeFileSync } from 'node:fs';
import { AREAS, COARSE, DETAILED, UNCONFIRMED, stage } from '../src/data/passes.js';
import { comparison, level, pendingReview, picturePositions } from '../src/data/compared.js';
import { SOURCES } from '../src/data/sources.js';
import { VERSION, V2, collected, missing } from '../src/data/collect.js';
import { PLACES, REPLACES, BUILDINGS } from '../src/places/index.js';
import { PARTS } from '../src/places/parts.js';
import { road, roads } from '../src/route/roads.js';
import { TOWN, SHIFT } from '../src/data/town.js';
const bad = [...PLACES, ...PARTS.filter((p) => !p.inside)].filter((p) => !AREAS[p.area || p.id]).map((p) => p.id), n = (p, k) => (p?.[k] || []).length;
// Measure ground routes before rounding, including areas still at blocks.
const layer = JSON.parse(readFileSync(new URL('../../../data/mangaluru-3d/layers/roads.geojson', import.meta.url)));
const area = new Map(layer.features.filter(f => f.properties.status !== 'removed')
  .map(({ properties: p }) => [p.code_id, p.area]));
const metres = new Map();
for (const r of roads) {
  const id = area.get(r.id);
  metres.set(id, (metres.get(id) ?? 0) + r.cum.at(-1));
}
// Campus ways use the layer id aloysius and share the pass called road.
const rows = Object.entries({ ...AREAS, aloysius: AREAS.road }).map(([id, x]) => {
  const p = PLACES.find(q => q.id === id);
  const compared = comparison(id, p, x);
  if (!compared) throw new Error(id + ': missing comparison record');
  const positions = !pendingReview.has(id) && metres.has(id) && picturePositions(SOURCES[id]?.views);
  const spacing = positions ? { metres_per_picture: Math.round(metres.get(id) / positions) } : {};
  return { id, name: x.name, compared, level: level(compared), ...spacing, stage: stage(x), ...(p ? { buildings: n(p, 'buildings'), street_lights: n(p, 'lamps'), trees_one_by_one: n(p, 'trees') } : {}), ...Object.fromEntries([...COARSE, ...DETAILED].map((k) => [k, x[k]])), open: x.open, collection: missing(collected(id, x.collected)).length ? 'V1' : 'V2', missing_for_v2: missing(collected(id, x.collected)), begun_for_v2: Object.entries(collected(id, x.collected)).filter(([, v]) => v === 'part').map(([k]) => k), ...(UNCONFIRMED[id] ? { confirmed: 'no', passes: UNCONFIRMED[id] } : {}) };
});
const c = (b) => { let e = 0, m = 0; for (let i = 0; i < b.p.length; i += 2) { e += b.p[i]; m += b.p[i + 1]; } return [e * 2 / b.p.length + SHIFT[0], m * 2 / b.p.length + SHIFT[1]]; }, free = TOWN.buildings.filter((b) => { const [e, m] = c(b); return !REPLACES.some(([x, y]) => Math.hypot(x + SHIFT[0] - e, y + SHIFT[1] - m) < 7); });
const town = { modelled: BUILDINGS.length, blocks: free.filter((b) => b.src).length, outline_only: free.filter((b) => !b.src).length };
for (const r of rows) console.log(`${r.id.padEnd(12)}${r.stage.padEnd(23)}${COARSE.map((k) => `${k} ${r[k]}`).join('  ')}  |  ${DETAILED.map((k) => `${k} ${r[k]}`).join('  ')}`); for (const r of rows) if (r.confirmed) console.log(`NOT CONFIRMED: ${r.id}  day ${r.passes.day}, night ${r.passes.night}, rain ${r.passes.rain}`); console.log('buildings on the streets:', town); console.log(`collection list V${VERSION}: ${rows.filter((r) => r.collection === 'V2').length} of ${rows.length} areas have all of it. Begun: ${rows.filter((r) => r.collection === 'V1' && (r.begun_for_v2.length || r.missing_for_v2.length < Object.keys(V2).length)).map((r) => r.id).join(', ') || 'none'}`);
const read = (f) => JSON.parse(readFileSync(new URL('../../../data/mangaluru-3d/' + f, import.meta.url))), S = read('summary.json'), P = read('progress.json'), all = P.streets_of_the_city_km, at = (w) => rows.filter((r) => w.includes(r.stage)).flatMap((r) => PLACES.find((p) => p.id === r.id)?.roads || []), km = (L) => +(L.reduce((s, r) => s + road(r.id).length, 0) / 1000).toFixed(2), pub = (r) => /Road$|Circle$/.test(r.name || '');
const coarse = km(at(['coarse', 'coarse, details begun', 'detailed']).filter(pub)), fine = km(at(['detailed']).filter(pub)), streets = { of_the_city_km: all, coarse_or_better_km: coarse, coarse_or_better_percent: +(coarse / all * 100).toFixed(3), detailed_km: fine, detailed_percent: +(fine / all * 100).toFixed(3) }, counted = { street_light_poles: S.street_lights.poles, lamp_heads: S.street_lights.lamp_heads, trees_one_by_one: S.trees.counted_one_by_one, wooded_patches: S.trees.wooded_patches };
console.log('streets:', streets); console.log('counted:', counted);
writeFileSync(new URL('../../../data/mangaluru-3d/passes.json', import.meta.url), JSON.stringify({ about: 'How far each area has come. Made by scripts/passes.mjs from src/data/passes.js and src/data/compared.js; do not edit by hand.', streets, counted, coarse: COARSE, detailed: DETAILED, collection_list: { version: VERSION, v2_adds: V2 }, buildings_outside_the_campus: town, areas: rows }, null, 1) + '\n'); if (bad.length) { console.log('WRONG: no line in src/data/passes.js for', bad.join(', ')); process.exit(1); }
