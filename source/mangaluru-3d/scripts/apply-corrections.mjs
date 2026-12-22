// Takes corrections into the dataset. Without --write it only shows what would change.
//   node scripts/apply-corrections.mjs            show what the open rows of corrections.csv would change
//   node scripts/apply-corrections.mjs --write    do it: layer files, corrections.csv (state applied), overrides.json, summary.json
//   node scripts/apply-corrections.mjs --adopt    a layer file was edited by hand: keep that edit in overrides.json, so that the next export does not undo it
// --dir path works on another copy of the dataset. How to fill in a row: dataset/README.md
import { join } from 'node:path';
import { HEADS, csvText, fieldsOf, finish, hash, home, isMain, load, middle, readValue, ringArea, lineLength, points, save, tidy, toEN, today, validate } from './check-dataset.mjs';

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), show = (v) => (v === undefined ? '(empty)' : typeof v === 'string' ? v : JSON.stringify(v)), dist = (a, b) => { const [p, q] = [toEN(a), toEN(b)]; return Math.hypot(p[0] - q[0], p[1] - q[1]); }, point = (r) => [+(+r.lon).toFixed(7), +(+r.lat).toFixed(7)];
/** Lengths and areas that follow from the shape. */
const measure = (D, p, g) => { const P = points(g).map(toEN), o = {}, r1 = (v) => +v.toFixed(1); if (g.type === 'LineString' && D.length_m) o.length_m = r1(lineLength(P)); if (g.type === 'Polygon' && D.footprint_m2) o.footprint_m2 = r1(Math.abs(ringArea(P))); if (g.type === 'Polygon' && D.front_length_m) o.front_length_m = r1(Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1])); return o; };

/** Puts one row into the loaded dataset. Returns what it did in words; throws when the row cannot be used. */
function apply(ds, r) {
  const layer = ds.index.layers.find((l) => l.name === r.layer); if (!layer) throw new Error(`there is no layer "${r.layer}"; the layers are ${ds.index.layers.map((l) => l.name).join(', ')}`);
  const L = ds.layers[r.layer], D = fieldsOf(ds, r.layer), all = Object.values(ds.layers).flat(), src = () => { if (!r.source_url) return null; let s = ds.sources.find((q) => q.url === r.source_url); if (!s) { let i = 0; for (const q of ds.sources) if (q.id.startsWith('added-')) i = Math.max(i, +q.id.slice(6) || 0); s = { id: 'added-' + String(i + 1).padStart(3, '0'), type: 'other', title: `given with the correction of ${r.date} by ${r.by}`, author: '', url: r.source_url, date_of_image: '', date_looked: r.date, licence_note: 'Not checked yet.', may_publish_openly: 'check' }; ds.sources.push(s); } return s.id; };
  const visit = () => { let s = ds.sources.find((q) => q.type === 'survey' && q.author === r.by && q.date_looked === r.date); if (!s) { let i = 0; for (const q of ds.sources) if (q.id.startsWith('visit-')) i = Math.max(i, +q.id.slice(6) || 0); s = { id: 'visit-' + String(i + 1).padStart(3, '0'), type: 'survey', title: `word of ${r.by}, no link given`, author: r.by, url: '', date_of_image: r.date, date_looked: r.date, licence_note: 'Own observation, given for this dataset.', may_publish_openly: 'check' }; ds.sources.push(s); } return s.id; };
  const log = (o) => ds.overrides.push({ ...o, date: r.date, source_url: r.source_url || undefined, by: r.by, note: r.note || undefined });
  if (!r.id) { // a new thing
    if (r.field !== 'new') throw new Error('the id is empty; for a new thing the field must be "new"'); const p = {};
    for (const part of r.should_be.split(';')) { if (!part.trim()) continue; const i = part.indexOf('='); if (i < 0) throw new Error(`"${part.trim()}" should look like field=value`); const k = part.slice(0, i).trim(); if (['id', 'sources', 'checked', 'geometry'].includes(k)) { if (k !== 'geometry') throw new Error(`${k} is filled in by the script`); } p[k] = k === 'geometry' ? JSON.parse(part.slice(i + 1)) : readValue(D[k], part.slice(i + 1)); }
    const type = layer.geometry.split('|')[0], given = p.geometry; delete p.geometry; if (type !== 'Point' && !given) throw new Error(`a new thing in ${r.layer} needs its shape: geometry=[[lon,lat],[lon,lat]]`);
    const g = type === 'Point' ? { type, coordinates: point(r) } : { type, coordinates: type === 'Polygon' ? [given] : given }, at = middle(g); if (!at.every(Number.isFinite)) throw new Error('longitude and latitude are needed');
    const twin = L.find((f) => f.properties.kind === p.kind && f.properties.status === 'present' && dist(middle(f.geometry), at) < 3); if (twin) throw new Error(`${twin.properties.id} of the same kind stands less than 3 m from there; correct that one instead, or add it by hand`);
    const close = all.map((f) => ({ f, d: dist(middle(f.geometry), at) })).sort((a, b) => a.d - b.d)[0].f.properties, num = Math.max(0, ...[...L.map((f) => f.properties.id), ...ds.ledger.filter((q) => q.layer === r.layer).map((q) => q.id)].map((v) => +v.slice(layer.idPrefix.length))) + 1, id = layer.idPrefix + String(num).padStart(4, '0');
    const road = D.road && !p.road ? ds.layers.roads.filter((f) => f.properties.kind === 'road').map((f) => ({ f, d: Math.min(...points(f.geometry).slice(1).map((b, i) => { const [a, q, t] = [points(f.geometry)[i], b, at].map(toEN), x = q[0] - a[0], y = q[1] - a[1], u = Math.max(0, Math.min(1, ((t[0] - a[0]) * x + (t[1] - a[1]) * y) / (x * x + y * y || 1))); return Math.hypot(a[0] + x * u - t[0], a[1] + y * u - t[1]); })) })).sort((a, b) => a.d - b.d)[0].f.properties.road : undefined, basisLeft = Object.fromEntries(Object.entries(D).filter(([k, q]) => k.startsWith('basis_') && q.required === 'yes').map(([k]) => [k, 'estimated']));
    const props = tidy(ds, r.layer, { id, area: close.area, status: 'present', seen: 'yes', road, ...basisLeft, ...measure(D, p, g), ...p, sources: [src() || visit()], checked: r.date, note: p.note || r.note || undefined });
    L.push({ type: 'Feature', properties: props, geometry: g }); log({ id, layer: r.layer, action: 'add', set: props, geometry: g }); r.id = id; return `${id} is new: ${JSON.stringify(props)} at ${JSON.stringify(g.coordinates)}`;
  }
  const f = L.find((q) => q.properties.id === r.id); if (!f) throw new Error(`there is no ${r.id} in ${r.layer}`); const p = f.properties;
  if (['id', 'code_id', 'sources', 'checked'].includes(r.field)) throw new Error(`${r.field} is not changed by a correction`);
  const stamp = { checked: r.date, sources: [...new Set([...p.sources, src() || visit()])] };
  if (r.field === 'position' || r.field === 'geometry') {
    let g; if (r.field === 'position') { if (f.geometry.type !== 'Point') throw new Error('this thing is a line or an outline: use the field "geometry"'); g = { type: 'Point', coordinates: point(r) }; if (!r.lon || !r.lat) throw new Error('longitude and latitude are needed'); } else { const c = JSON.parse(r.should_be); g = { type: f.geometry.type, coordinates: f.geometry.type === 'Polygon' && !Array.isArray(c[0][0]) ? [c] : c }; }
    const from = middle(f.geometry), d = dist(from, middle(g)), set = { ...stamp, ...measure(D, p, g) }; if (same(g, f.geometry)) throw new Error('it is there already'); if (d > 200) throw new Error(`that is ${Math.round(d)} m away; longitude and latitude may be swapped or belong to another thing`); f.geometry = g; f.properties = tidy(ds, r.layer, { ...p, ...set }); log({ id: r.id, layer: r.layer, action: 'move', from: from.map((v) => +v.toFixed(7)), set, geometry: g }); return `${r.id} moves by ${d.toFixed(1)} m`;
  }
  const rule = D[r.field], now = p[r.field], next = readValue(rule, r.should_be), was = readValue({ ...rule, allowed_values: '' }, r.was);
  if (!same(now, was)) throw new Error(`"was" says ${show(was)}, but the file says ${show(now)}; look again and put the present value into "was"`); if (same(now, next)) throw new Error('that is the value already'); if (next === undefined && rule.required === 'yes') throw new Error(`${r.field} cannot be empty`);
  const at = middle(f.geometry), set = { ...stamp, ...(next === undefined ? {} : { [r.field]: next }) }, unset = next === undefined ? [r.field] : undefined; f.properties = tidy(ds, r.layer, { ...p, ...set, [r.field]: next });
  log({ id: r.id, layer: r.layer, action: r.field === 'status' && next === 'removed' ? 'remove' : 'change', from: at.map((v) => +v.toFixed(7)), was: { [r.field]: now }, set, unset }); return `${r.id} ${r.field}: ${show(now)} -> ${show(next)}`;
}

/** Edits made by hand in a layer file become overrides: the files are compared with what the export would write. */
async function adopt(ds) {
  const { build } = await import('./export-dataset.mjs'), want = build(ds.dir), said = [], when = today(), ledger = new Set(ds.ledger.map((r) => r.id)), added = new Set(ds.overrides.filter((o) => o.action === 'add').map((o) => o.id)), log = (o) => ds.overrides.push({ ...o, date: when, by: 'edit by hand' });
  for (const l of ds.index.layers) { if (l.hash === hash(ds.raw[l.name])) continue; const D = fieldsOf(ds, l.name), W = new Map(want.layers[l.name].map((f) => [f.properties.id, f])), H = new Set(ds.layers[l.name].map((f) => f.properties.id));
    for (const h of ds.layers[l.name]) { const p = h.properties, id = p.id, w = W.get(id); if (!w || (!ledger.has(id) && !added.has(id))) { log({ id, layer: l.name, action: 'add', set: p, geometry: h.geometry }); said.push(`${id} is new`); continue; }
      const moved = !same(w.geometry, h.geometry), set = moved ? measure(D, p, h.geometry) : {}, unset = [], was = {}; for (const k of new Set([...Object.keys(w.properties), ...Object.keys(p)])) if (!same(w.properties[k], p[k])) { was[k] = w.properties[k]; if (p[k] === undefined) unset.push(k); else set[k] ??= p[k]; }
      if (Object.keys(was).length || moved) { h.properties = tidy(ds, l.name, { ...p, ...set }); log({ id, layer: l.name, action: moved ? 'move' : 'change', from: middle(w.geometry).map((v) => +v.toFixed(7)), was, set, unset: unset.length ? unset : undefined, geometry: moved ? h.geometry : undefined }); said.push(`${id}: ${[...Object.keys(was), ...(moved ? ['geometry'] : [])].join(', ')}`); } }
    for (const [id, w] of W) if (!H.has(id)) { ds.layers[l.name].push(w); said.push(`${id} had been deleted; its line is put back. To take a thing away, set its status to "removed".`); } }
  return said;
}

if (isMain(import.meta.url)) {
  const dir = home(), ds = load(dir), write = process.argv.includes('--write'); let failed = 0;
  if (process.argv.includes('--adopt')) { const said = ds.faults.length ? [] : await adopt(ds), { bad } = validate(ds, false); if (bad.length) { console.log('Nothing written. WRONG:\n  ' + bad.join('\n  ')); process.exitCode = 1; } else { for (const s of said) console.log('kept: ' + s); finish(ds); console.log(said.length ? `${said.length} edits kept in overrides.json` : 'no edits by hand were found'); } }
  else {
    const open = ds.corrections.filter((r) => r.state === 'open'), touched = ds.index.layers.filter((l) => l.hash !== hash(ds.raw[l.name])), before = new Set(validate(ds, false).bad), done = [];
    if (touched.length) { console.log(`Edited by hand: ${touched.map((l) => l.file).join(', ')}. Run with --adopt first.`); process.exit(1); }
    for (const r of open) { const keep = structuredClone({ layers: ds.layers, sources: ds.sources, overrides: ds.overrides, r }); // a row that leaves a fault behind is taken back
      try { const t = apply(ds, r); r.state = 'applied'; const bad = validate(ds, false).bad.filter((b) => !before.has(b)); if (bad.length) throw new Error(bad.join('; ')); done.push(t); console.log(`${write ? 'done' : 'would do'}: ${t}`); }
      catch (e) { Object.assign(ds, { layers: keep.layers, sources: keep.sources, overrides: keep.overrides }); Object.assign(r, keep.r); failed++; console.log(`NOT taken (row of ${r.date} by ${r.by}, ${r.id || 'new'} ${r.field}): ${e.message}`); } }
    if (write && done.length) { finish(ds); save(join(dir, 'corrections.csv'), csvText(HEADS['corrections.csv'], ds.corrections)); }
    console.log(`${open.length} open, ${done.length} ${write ? 'applied' : 'can be applied'}, ${failed} not taken${!write && done.length ? '. Run again with --write to do it.' : ''}`); process.exitCode = failed ? 1 : 0;
  }
}
