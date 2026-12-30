// How much of Mangaluru stands in the 3D city: the length of the streets built, against the length of all streets inside the 60 city wards.
// node scripts/export-progress.mjs <overpass answer .json> <wards .geojson>
// Without the files: counts again what has been built and keeps the numbers of the city.
// The answer comes from https://overpass-api.de with: way["highway"~"^(trunk|primary|secondary|tertiary|trunk_link|primary_link|secondary_link|tertiary_link|unclassified|residential|living_street)$"](12.80,74.77,13.07,75.01);out geom;
// Streets and wards: OpenStreetMap contributors, ODbL. Writes dataset/progress.json (the numbers) and src/data/city.json (the drawing).
import { readFileSync, writeFileSync } from 'node:fs';
import { landBuilt, BESIDE, ROUND } from './coverage.mjs';
import { roads as ROADS } from '../src/route/roads.js';
import { AREAS, stage } from '../src/data/passes.js';
import { LEVELS, comparison, level } from '../src/data/compared.js';
import { PLACES } from '../src/places/index.js';

const progress = new URL('../../../data/mangaluru-3d/progress.json', import.meta.url);
const read = file => JSON.parse(readFileSync(new URL('../../../data/mangaluru-3d/' + file, import.meta.url)));
const round = v => +v.toFixed(2);

// Round the total once. Give the last hundredths to the largest remainders.
function distribute(values, total) {
  const units = values.map(v => Math.floor(v * 100));
  const order = values.map((v, i) => ({ i, fraction: v * 100 - units[i] })).sort((a, b) => b.fraction - a.fraction);
  const left = Math.round(total * 100) - units.reduce((a, b) => a + b, 0);
  for (const { i } of order.slice(0, left)) units[i]++;
  return units.map(v => v / 100);
}

function writeProgress(city) {
  const area = new Map(read('layers/roads.geojson').features.filter(f => f.properties.status !== 'removed')
    .map(({ properties: p }) => [p.code_id, p.area]));
  const places = new Map(PLACES.map(p => [p.id, p]));
  const metres = Object.fromEntries(LEVELS.map(key => [key, 0]));
  const standing = [];
  for (const road of ROADS) {
    const id = area.get(road.id), pass = AREAS[id];
    if (!pass) throw new Error(road.id + ': no road area or pass');
    if (stage(pass) === 'blocks') continue;
    standing.push(road);
    const compared = comparison(id, places.get(id), pass);
    if (!compared) throw new Error(id + ': missing comparison record');
    const key = level(compared, road.id);
    metres[key] += road.cum.at(-1);
  }
  const lengths = LEVELS.map(key => metres[key] / 1000);
  const total = lengths.reduce((a, b) => a + b, 0);
  const km = distribute(lengths, total);
  const shares = distribute(lengths.map(v => total ? v * 100 / total : 0), total ? 100 : 0);
  const land = landBuilt(standing), lights = read('summary.json').street_lights;
  const out = {
    about: 'How much of Mangaluru is in the 3D city so far. Made by scripts/export-progress.mjs.',
    state: 'work in progress',
    ...city,
    streets_in_3d_km: round(total),
    in_3d_percent: +(total / city.streets_of_the_city_km * 100).toFixed(1),
    checked: LEVELS.map((level, i) => ({ level, km: km[i], percent_of_built: shares[i] })),
    checked_how: 'Ground routes past the blocks stage, grouped by road. Each road uses its area’s record unless listed separately. Part counts the full length even when only some spots were compared. See passes.json.',
    area_built_km2: +(land / 1e6).toFixed(3),
    area_share_percent: round(land / 1e4 / city.area_km2),
    area_how: `Land within ${BESIDE} m of the middle of a street counted in 3D or within ${ROUND} m of a listed building, including its footprint.`,
    street_lights_listed: lights.poles, lamps_listed: lights.lamp_heads,
  };
  writeFileSync(progress, JSON.stringify(out, null, 1) + '\n');
  console.log(`In 3D ${out.streets_in_3d_km} km (${out.in_3d_percent}%), land ${out.area_built_km2} km²`, out.checked);
}

const [osmFile, wardFile] = process.argv.slice(2), LAT = 12.87586, LON = 74.8450592, KX = 108530, KY = 110620;
if (!osmFile) {
  const { streets_of_the_city_km, wards, area_km2, length_by_kind_km, as_drawn_on_the_map_km, how, source, map_date } = read('progress.json');
  writeProgress({ streets_of_the_city_km, wards, area_km2, length_by_kind_km, as_drawn_on_the_map_km, how, source, map_date });
  process.exit(0);
}
const osm = JSON.parse(readFileSync(osmFile)), wards = JSON.parse(readFileSync(wardFile)).features.filter((f) => f.properties.layer === 'ward' || f.properties.map_layer === 'ward');
const xy = ([lon, lat]) => [(lon - LON) * KX, (lat - LAT) * KY], rings = wards.flatMap((f) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).map((p) => p[0].map(xy)));
const boxes = rings.map((r) => r.reduce((b, [x, y]) => [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)], [1e9, 1e9, -1e9, -1e9]));
const inside = (x, y) => rings.some((r, k) => { const b = boxes[k]; if (x < b[0] || y < b[1] || x > b[2] || y > b[3]) return false; let I = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y) && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) I = !I; return I; });
const area = rings.reduce((s, r) => { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += r[j][0] * r[i][1] - r[i][0] * r[j][1]; return s + Math.abs(a / 2); }, 0) / 1e6;
// pieces of about 10 m, those inside the wards
const pieces = [], ways = osm.elements.filter((w) => w.geometry).map((w) => ({ t: w.tags, id: w.id, p: w.geometry.map((g) => xy([g.lon, g.lat])) }));
for (const w of ways) { w.in = false; const one = w.t.oneway === 'yes' && w.t.junction !== 'roundabout'; for (let i = 1; i < w.p.length; i++) { const [a, b] = [w.p[i - 1], w.p[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 10)); for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u; if (!inside(x, y)) continue; w.in = true; pieces.push({ x, y, L: L / n, dx: (b[0] - a[0]) / (L || 1), dy: (b[1] - a[1]) / (L || 1), one, w }); } } }
// The two sides of a divided road are two lines on the map but one street: each counts half where the other side runs beside it the other way.
const C = 30, cell = new Map(); for (const p of pieces) if (p.one) { const k = Math.floor(p.x / C) + ',' + Math.floor(p.y / C); (cell.get(k) || cell.set(k, []).get(k)).push(p); }
let total = 0, raw = 0, halved = 0; const kinds = {}; for (const p of pieces) { let half = false; if (p.one) for (let i = -1; i <= 1 && !half; i++) for (let j = -1; j <= 1 && !half; j++) half = (cell.get((Math.floor(p.x / C) + i) + ',' + (Math.floor(p.y / C) + j)) || []).some((q) => q.w !== p.w && q.dx * p.dx + q.dy * p.dy < -0.8 && Math.hypot(q.x - p.x, q.y - p.y) < 30); const L = half ? p.L / 2 : p.L; raw += p.L; total += L; if (half) halved += p.L; const k = p.w.t.highway.replace('_link', ''); kinds[k] = (kinds[k] || 0) + L; }
const km = v => +(v / 1000).toFixed(1);
writeProgress({
  streets_of_the_city_km: km(total), wards: rings.length, area_km2: +area.toFixed(1),
  length_by_kind_km: Object.fromEntries(Object.entries(kinds).map(([k, v]) => [k, km(v)])),
  as_drawn_on_the_map_km: km(raw),
  how: 'All public streets of OpenStreetMap from trunk road down to residential, inside the 60 wards. Service lanes, private drives, tracks and footpaths are left out. The two sides of a divided road count once. Lanes missing from the map are missing here too, so the real share is a little lower.', source: 'OpenStreetMap contributors, ODbL', map_date: osm.osm3s.timestamp_osm_base.slice(0, 10) });
// the drawing: whole metres / 5, every line simplified to 12 m, first point then steps
const simple = (p, tol) => { if (p.length < 3) return p; let m = 0, k = 0; const [a, b] = [p[0], p[p.length - 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-9; for (let i = 1; i < p.length - 1; i++) { const d = L < 1 ? Math.hypot(p[i][0] - a[0], p[i][1] - a[1]) : Math.abs((p[i][0] - a[0]) * (b[1] - a[1]) - (p[i][1] - a[1]) * (b[0] - a[0])) / L; if (d > m) { m = d; k = i; } } return m < tol ? [a, b] : [...simple(p.slice(0, k + 1), tol).slice(0, -1), ...simple(p.slice(k), tol)]; };
const pack = (p, tol) => { const q = simple(p, tol).map((v) => v.map((x) => Math.round(x / 5))), o = [...q[0]]; for (let i = 1; i < q.length; i++) o.push(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); return o; }, big = (h) => (/trunk|primary/.test(h) ? 0 : /secondary|tertiary/.test(h) ? 1 : 2), roads = [[], [], []]; for (const w of ways) if (w.in) roads[big(w.t.highway)].push(pack(w.p, 12));
writeFileSync(new URL('../src/data/city.json', import.meta.url), JSON.stringify({ about: 'Streets and wards of Mangaluru for the progress map. Metres / 5 from the model origin, first point then steps. OpenStreetMap contributors, ODbL', roads, wards: rings.map((r) => pack(r, 25)) }));
