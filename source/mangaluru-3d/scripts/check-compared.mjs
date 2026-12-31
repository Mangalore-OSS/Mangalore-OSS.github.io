// node scripts/check-compared.mjs — check the records and recount without rounding any road.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LEVELS, checkLines, comparison, level, pendingReview, picturePositions } from '../src/data/compared.js';
import { SOURCES } from '../src/data/sources.js';
import { AREAS, stage } from '../src/data/passes.js';
import { PLACES } from '../src/places/index.js';
import { roads } from '../src/route/roads.js';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const progress = JSON.parse(read('../../../data/mangaluru-3d/progress.json'));
const passes = JSON.parse(read('../../../data/mangaluru-3d/passes.json')).areas;
const features = JSON.parse(read('../../../data/mangaluru-3d/layers/roads.geojson')).features.filter(f => f.properties.status !== 'removed');
const area = new Map(features.map(({ properties: p }) => [p.code_id, p.area]));
const ids = new Set(features.map(f => f.properties.area));
const rows = new Map(passes.map(p => [p.id, p]));
const ground = new Set(roads.map(r => r.id));
const sources = new Map();
function checkRecord(id, c) {
  assert.ok(c, id + ': no comparison record');
  assert.ok(['none', 'part', 'once', 'several'].includes(c.day), id + ': invalid day');
  for (const k of ['night', 'rain']) assert.ok(['none', 'part', 'yes'].includes(c[k]), id + ': invalid ' + k);
  assert.ok(typeof c.why === 'string' && c.why.trim(), id + ': missing evidence');
  if (!['once', 'several'].includes(c.day)) return;
  let compared = false, file;
  for (const [, path, quote] of c.why.matchAll(/\b((?:src|docs)\/[\w./-]+\.(?:js|json|md))\b|“([^”]+)”/g)) {
    if (path) { file = path; continue; }
    assert.ok(file && !file.includes('..') && file !== 'src/data/compared.js', id + ': invalid evidence file');
    if (!sources.has(file)) sources.set(file, read('../' + file));
    assert.ok(sources.get(file).includes(quote), id + ': quote missing from ' + file + ': ' + quote);
    if (/\bcompar(?:ed|ing|isons?)\b/i.test(quote) && /\b(?:pictures?|photos?|Street View)\b/i.test(quote)
        && !/\b(?:not|never|no) (?:yet )?(?:compared|comparison)\b/i.test(quote)) compared = true;
  }
  assert.ok(compared, id + ': quote the comparison in its source file');
}
for (const id of ids) assert.ok(rows.has(id), id + ': missing from passes.json');
for (const row of passes) {
  const id = row.id, place = PLACES.find(p => p.id === id);
  const c = comparison(id, place, AREAS[id] ?? (id === 'aloysius' ? AREAS.road : undefined));
  checkRecord(id, c);
  if ('roads' in c) assert.ok(c.roads && typeof c.roads === 'object' && !Array.isArray(c.roads), id + ': invalid roads');
  for (const [road, record] of Object.entries(c.roads ?? {})) {
    assert.ok(ground.has(road) && area.get(road) === id, id + ': wrong road ' + road);
    checkRecord(road, record);
  }
  assert.deepEqual(row.compared, c, id + ': stale record in passes.json');
  assert.equal(row.level, level(c), id + ': wrong level');
}
// Exercise levels that may have no examples yet, including a local record taking precedence.
for (const [day, night, rain, expected] of [
  ['none', 'none', 'none', 'built'], ['part', 'yes', 'yes', 'part'],
  ['once', 'yes', 'part', 'once'], ['several', 'none', 'yes', 'several'],
  ['once', 'yes', 'yes', 'all'], ['several', 'yes', 'yes', 'all'],
]) {
  const compared = { day, night, rain, why: 'test' };
  const id = ids.values().next().value;
  assert.equal(level(comparison(id, { passRecord: { compared } })), expected);
  assert.equal(comparison(id, { compared }), compared);
}
// Multiple headings and a repeated panorama with a slightly different map pin
// still give one position. A pin without a panorama can stand on its own.
const view = query => ({ link: 'https://example.invalid/?' + query });
assert.equal(picturePositions([
  view('pano=a&viewpoint=1,2&heading=10'), view('pano=a&viewpoint=1,2&heading=90'),
  view('pano=a&viewpoint=1,2.01'), view('viewpoint=1,2'), view('viewpoint=2,3'),
  view('map=aerial'), { ...view('pano=b'), condition: 'night' },
]), 2);

const metres = Object.fromEntries(LEVELS.map(k => [k, 0]));
const lengths = new Map();
for (const road of roads) {
  const id = area.get(road.id);
  assert.ok(AREAS[id], road.id + ': no road area or pass');
  const record = rows.get(id).compared, length = road.cum.at(-1);
  lengths.set(id, (lengths.get(id) ?? 0) + length);
  if (stage(AREAS[id]) !== 'blocks') metres[level(record.roads?.[road.id] ?? record)] += length;
}
for (const [id, length] of lengths) {
  if (pendingReview.has(id)) continue;
  const positions = picturePositions(SOURCES[id]?.views);
  assert.equal(rows.get(id).metres_per_picture, positions ? Math.round(length / positions) : undefined, id + ': wrong metres per picture');
}
const total = Object.values(metres).reduce((a, b) => a + b, 0);
assert.deepEqual(progress.checked.map(r => r.level), LEVELS);
const lines = checkLines(progress.checked);
assert.equal(lines.length, progress.checked.filter(r => r.km > 0).length);
for (const [km, label] of lines) assert.ok(parseFloat(km) > 0 && label?.trim(), 'empty public row');
assert.equal(progress.streets_in_3d_km, +(total / 1000).toFixed(2));
for (const { level: key, km, percent_of_built: pct } of progress.checked) {
  assert.ok(Number.isFinite(km) && km >= 0 && Math.abs(km - metres[key] / 1000) < 0.01, key + ': wrong km');
  assert.ok(Number.isFinite(pct) && pct >= 0 && Math.abs(pct - (total ? 100 * metres[key] / total : 0)) < 0.01, key + ': wrong share');
}
const sum = key => progress.checked.reduce((n, r) => n + r[key], 0);
assert.ok(Math.abs(sum('km') - progress.streets_in_3d_km) < 1e-8, 'lengths do not add up');
assert.ok(Math.abs(sum('percent_of_built') - (total ? 100 : 0)) < 1e-8, 'shares do not add up');

const exporter = read('./export-progress.mjs');
for (const { properties: p } of features) {
  for (const name of [p.name, p.road]) if (name) assert.ok(!exporter.includes(name), 'street name in export: ' + name);
}
assert.doesNotMatch(exporter, /streets_built|begun_only|streets_begun/);
console.log(`Comparisons OK for ${ids.size} road areas, ${progress.streets_in_3d_km} km in five levels.`);
