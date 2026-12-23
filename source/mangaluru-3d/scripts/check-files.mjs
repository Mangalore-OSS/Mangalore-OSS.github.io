// Are the files that people write in order? Places (place.json), and the routes, looks, vehicles and things of the game. Says what is wrong, and where.
//   node scripts/check-files.mjs                       every file
//   node scripts/check-files.mjs src/places/corner     only this folder or file
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const HOME = join(dirname(fileURLToPath(import.meta.url)), '..'), rd = (f) => JSON.parse(readFileSync(f, 'utf8')), rel = (f) => relative(HOME, f), bad = [], warn = [];
const schema = (n) => rd(join(HOME, 'schemas', n)), read = (f) => { try { return rd(f); } catch (e) { bad.push(`${rel(f)}: this is not valid JSON. ${e.message}`); return null; } };

/** A small reader of JSON Schema, for the words that our schemas use. Gives [where, what]. */
function against(S, v, root = S, at = '') {
  const out = [], say = (t, w = at) => out.push([w || 'the file', t]), kind = Array.isArray(v) ? 'array' : v === null ? 'null' : typeof v;
  if (S.$ref) return against(S.$ref.slice(2).split('/').reduce((o, k) => o[k], root), v, root, at);
  if (S.const !== undefined && v !== S.const) say(`must be ${JSON.stringify(S.const)}, not ${JSON.stringify(v)}`); if (S.enum && !S.enum.includes(v)) say(`must be one of ${S.enum.map((x) => JSON.stringify(x)).join(', ')}, not ${JSON.stringify(v)}. ${S.description || ''}`);
  const want = S.type; if (want && !(want === kind || (want === 'integer' && Number.isInteger(v)))) { say(`must be ${want === 'integer' ? 'a whole number' : 'of the type ' + want}, not ${kind}. ${S.description || ''}`); return out; }
  if (kind === 'string') { if (S.pattern && !new RegExp(S.pattern).test(v)) say(`"${v}" does not have the right form. ${S.description || ''}`); if (S.minLength && v.length < S.minLength) say('is too short'); if (S.maxLength && v.length > S.maxLength) say(`is too long: at most ${S.maxLength} letters`); }
  if (kind === 'number') { if (v < S.minimum) say(`${v} is too small: ${S.minimum} to ${S.maximum ?? 'any'}. ${S.description || ''}`); if (v > S.maximum) say(`${v} is too big: ${S.minimum ?? 'any'} to ${S.maximum}. ${S.description || ''}`); }
  if (kind === 'array') { if (v.length < (S.minItems || 0)) say(`needs at least ${S.minItems} entries. ${S.description || ''}`); if (v.length > (S.maxItems ?? Infinity)) say(`may have at most ${S.maxItems} entries. ${S.description || ''}`); if (S.items) v.forEach((x, i) => out.push(...against(S.items, x, root, `${at}[${i}]`))); }
  if (kind === 'object') { const p = S.properties || {}; for (const k of S.required || []) if (!(k in v)) say(`"${k}" is missing. ${p[k]?.description || ''}`); for (const k in v) if (p[k]) out.push(...against(p[k], v[k], root, at ? `${at}.${k}` : k)); else if (S.additionalProperties === false) say(`"${k}" is not a known field. Known: ${Object.keys(p).join(', ')}`); }
  if (S['x-by-layer']) { const l = v?.properties?.layer, q = S['x-by-layer'][l]; if (q) out.push(...against({ $ref: q }, v, root, at)); else say(`properties.layer must be one of ${Object.keys(S['x-by-layer']).join(', ')}, not ${JSON.stringify(l)}`); }
  return out;
}
const form = (f, S, v) => { const L = against(S, v); for (const [at, t] of L.slice(0, 25)) { const i = /^features\[(\d+)\]/.exec(at), n = i && v.features?.[+i[1]]?.properties; bad.push(`${rel(f)}: ${at}${n ? ` (${n.layer} ${n.code_id || n.name || ''})`.replace(' )', ')') : ''}: ${t}`.trim()); } if (L.length > 25) bad.push(`${rel(f)}: and ${L.length - 25} more`); return !L.length; };

const only = process.argv[2] && resolve(process.argv[2]), want = (f) => !only || f === only || f.startsWith(only + '/');
const { toMetres } = await import('../src/geo.js'), { fromMap } = await import('../src/places/frommap.js'), { PLACES } = await import('../src/places/index.js');
const CITY = { lon: [74.78, 74.93], lat: [12.8, 12.96] }, area = (P) => P.reduce((s, a, i) => { const b = P[(i + 1) % P.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2, deep = (c) => (typeof c[0] === 'number' ? [c] : c.flatMap(deep));

// ---- places
const PLACE = schema('place.schema.json'), folders = [...readdirSync(join(HOME, 'src/places')).map((d) => join(HOME, 'src/places', d)).filter((d) => statSync(d).isDirectory() && existsSync(join(d, 'place.json'))), join(HOME, 'templates/place')], seen = { place: 0, game: 0 };
const taken = new Map(PLACES.filter((p) => !p.made).flatMap((p) => [...(p.roads || []), ...(p.buildings || [])].map((x) => [x.id, p.id])));
for (const d of folders) {
  const f = join(d, 'place.json'); if (!want(f)) continue; seen.place++; const J = read(f); if (!J) continue; const no = (t) => bad.push(`${rel(f)}: ${t}`), hm = (t) => warn.push(`${rel(f)}: ${t}`); if (!form(f, PLACE, J)) continue; const I = J.place, here = rel(d), real = I.status === 'built';
  if (real && here !== `src/places/${I.id}`) no(`the folder must have the same name as the id: src/places/${I.id}`);
  if (I.made.with === 'by hand' ? I.made.setting !== 'none' : I.made.setting === 'none') no('made.setting is the effort of the model, or "none" for work by hand');
  const ids = new Set(I.sources.map((s) => s.id)), used = new Set(); if (ids.size !== I.sources.length) no('two sources have the same id'); for (const s of I.sources) if (s.type !== 'visit' && !s.url) no(`source ${s.id} needs a link; only a visit has none`);
  for (const [i, x] of J.features.entries()) { const p = x.properties, w = `features[${i}] (${p.layer} ${p.code_id || p.name || ''})`.replace(' )', ')');
    for (const c of deep(x.geometry.coordinates)) if (c[0] < CITY.lon[0] || c[0] > CITY.lon[1] || c[1] < CITY.lat[0] || c[1] > CITY.lat[1]) { no(`${w}: ${c} lies outside the city.${c[0] < 20 ? ' Longitude comes first.' : ''}`); break; }
    for (const s of p.sources) if (ids.has(s)) used.add(s); else no(`${w}: the source "${s}" is not in the list of sources`);
    if (p.layer === 'roads' && p.line_heights_m.length !== x.geometry.coordinates.length) no(`${w}: ${x.geometry.coordinates.length} points but ${p.line_heights_m.length} heights`);
    if (x.geometry.type === 'Polygon') { const R = x.geometry.coordinates[0]; if (R[0].join() !== R.at(-1).join()) no(`${w}: the last point must be the first one again`); else { const a = area(R.slice(0, -1).map((c) => toMetres(...c))); if (a < 0) no(`${w}: the outline runs with the clock. Turn it round, and begin with the front, left to right as you stand before it`); if (Math.abs(a) < 2) no(`${w}: the outline is smaller than 2 square metres`); } }
    if (p.code_id) { const q = taken.get(p.code_id); if (q) no(`${w}: the code_id is already used in ${q}`); taken.set(p.code_id, I.id); }
    if (p.basis_position === 'measured' || p.basis_width === 'measured') if (!p.sources.some((s) => I.sources.find((q) => q.id === s)?.type === 'visit') && p.sources.length < 2) hm(`${w}: says measured, but names one picture only. Read it from two places, or write estimated`); }
  for (const s of ids) if (!used.has(s)) hm(`the source ${s} is used by nothing`); let P = null; try { P = fromMap(J); } catch (e) { no(e.message); continue; }
  const own = P.buildings.filter((b) => b.custom).map((b) => b.id), code = existsSync(join(d, 'build.js')) ? readFileSync(join(d, 'build.js'), 'utf8') : ''; for (const id of own) if (!new RegExp(`export function ${id}\\b`).test(code)) no(`${id} has "model": true, so build.js needs: export function ${id}(k, S, b, h, P)`);
  for (const [, n] of code.matchAll(/export function (\w+)/g)) if (!own.includes(n)) hm(`build.js draws ${n}, but no building with that code_id has "model": true`); if (/Math\.random|toMetres|https?:\/\/(?!www\.google|maps)/.test(code)) hm('build.js should not use Math.random (use rr and rnd), nor longitude and latitude, nor files from the web');
  if (real) { if (!PLACES.some((p) => p.id === I.id)) no('is not in src/places/added.js yet, so nobody sees it'); if (own.length && !readFileSync(join(HOME, 'src/places/added.models.js'), 'utf8').includes(`./${I.id}/build.js`)) no('its models are not in src/places/added.models.js yet'); }
  else if (PLACES.some((p) => p.id === I.id)) no('is an example and must not be in src/places/added.js');
}

// ---- the game
const G = join(HOME, 'src/game/content'), { ROUTES_ALL, THINGS } = await import('../src/game/content/index.js'), list = readFileSync(join(G, 'index.js'), 'utf8');
for (const [dir, name] of [['routes', 'game-route'], ['looks', 'game-look'], ['things', 'game-things']]) { const S = schema(name + '.schema.json'); for (const x of readdirSync(join(G, dir)).filter((q) => q.endsWith('.json') && !q.startsWith('._'))) { const f = join(G, dir, x); if (!want(f)) continue; seen.game++; const J = read(f); if (!J || !form(f, S, J)) continue; if (x !== J.id + '.json') bad.push(`${rel(f)}: the file must be named ${J.id}.json`); if (!list.includes(`./${dir}/${x}`)) bad.push(`${rel(f)}: is not in src/game/content/index.js yet, so nobody sees it`); } }
if (want(join(G, 'vehicles.json'))) { seen.game++; const J = read(join(G, 'vehicles.json')); if (J && form(join(G, 'vehicles.json'), schema('game-vehicles.schema.json'), J)) for (const [k, v] of Object.entries(J.vehicles)) if (v.gear_top_speeds_mps.some((x, i, a) => i && x <= a[i - 1])) bad.push(`vehicles.json: the gears of ${k} must go up`); }
const { makePaths, boxOf, overlap, parking } = await import('../src/traffic.js'), { KINDS } = await import('../src/game/things.js'), ways = makePaths();
for (const [id, r] of Object.entries(ROUTES_ALL)) { if (!want(join(G, 'routes', id + '.json'))) continue; const W = ways[r.path]; let last = -1; for (const [n, [e, q]] of r.marks) { const o = W.nearest(e, q); if (o.d > 25) bad.push(`routes/${id}.json: ${n} lies ${o.d.toFixed(0)} m beside the way "${r.path}"`); if (o.s <= last) bad.push(`routes/${id}.json: ${n} comes before the checkpoint in front of it`); last = o.s; } }
{ const { EDGE } = await import('../src/site.js'), { LAMPS_ALL } = await import('../src/places/index.js'), still = parking(EDGE, LAMPS_ALL).map((o) => boxOf(o.e, o.n, o.h, o.L, o.W)); // a bus is 2.46 m wide: it has to get past
  for (const [id, s] of Object.entries(THINGS)) { if (!want(join(G, 'things', id + '.json'))) continue; const ids = new Set(); for (const t of s.things) { if (ids.has(t.id)) bad.push(`things/${id}.json: ${t.id} is there twice`); ids.add(t.id); const K = KINDS[t.kind]; if (!K) { bad.push(`things/${id}.json: ${t.id}: no drawing for "${t.kind}". Known: ${Object.keys(KINDS).join(', ')}`); continue; }
    const d = Math.min(...Object.values(ways).map((w) => w.nearest(t.e, t.n).d)), need = 1.23 + 0.3 + Math.min(...K.size) / 2; if (d < need) bad.push(`things/${id}.json: ${t.id} stands ${d.toFixed(1)} m from the middle of a lane; vehicles need ${need.toFixed(1)} m`); const b = boxOf(t.e, t.n, (t.heading_deg * Math.PI) / 180, K.size[1], K.size[0]); if (still.some((q) => overlap(b, q))) bad.push(`things/${id}.json: ${t.id} stands in a parked vehicle`); } } }

for (const w of warn) console.log('look at: ' + w); for (const b of bad) console.log('wrong: ' + b);
console.log(`${seen.place} places written as map files, ${seen.game} files of the game: ${bad.length ? bad.length + ' things to put right' : 'in order'}`); process.exit(bad.length ? 1 : 0);
