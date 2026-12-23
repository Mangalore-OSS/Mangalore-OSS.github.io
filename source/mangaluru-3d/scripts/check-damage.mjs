// Are the records of what was seen in pictures in order: potholes, broken footpaths, crossings? node scripts/check-damage.mjs      a second
import { readFileSync, readdirSync } from 'node:fs';
const bad = [], ids = new Set(), read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url)));
for (const [name, folder, form] of [['damage', 'damage', 'road-damage'], ['crossings', 'crossings', 'street-crossing']]) {
  const S = read(`../schemas/${form}.schema.json`).items, D = `../src/data/${folder}/`, count = {}, was = bad.length; let all = 0;
  for (const f of readdirSync(new URL(D, import.meta.url)).filter((q) => /^[^.].*\.json$/.test(q))) { let L; try { L = read(D + f); } catch (e) { bad.push(`${f}: ${e.message}`); continue; }
    L.forEach((r, i) => { const say = (t) => bad.push(`${folder}/${f} ${r.id || i}: ${t}`), c = r.condition || r.kind; all++; count[c] = (count[c] || 0) + 1;
      for (const k of S.required) if (r[k] === undefined) say(`${k} is missing`);
      for (const [k, v] of Object.entries(r)) { const p = S.properties[k]; if (!p) { say(`${k} is not a known field`); continue; } if (p.enum && !p.enum.includes(v)) say(`${k} may not be ${v}`); if (p.type === 'number' && !(v >= p.minimum && v <= p.maximum)) say(`${k} is ${v}, should lie from ${p.minimum} to ${p.maximum}`); if (p.type === 'string' && (typeof v !== 'string' || (p.pattern && !new RegExp(p.pattern).test(v)) || v.length < (p.minLength || 0) || v.length > (p.maxLength || 999))) say(`${k} has the wrong form`); if (p.type === 'array' && !(Array.isArray(v) && v.length === 2 && v[0] > 74.78 && v[0] < 74.93 && v[1] > 12.8 && v[1] < 12.96)) say(`${k} should be longitude, then latitude`); }
      if (r.to && Math.hypot((r.to[0] - r.lon) * 108530, (r.to[1] - r.lat) * 110620) > (form === 'street-crossing' ? 45 : 90)) say('its two ends lie too far apart'); if (r.seen_on > r.looked) say('the picture cannot be newer than the day it was looked at');
      if (ids.has(r.id)) say('this id is used twice'); ids.add(r.id); }); }
  if (was === bad.length) console.log(`${all} records of ${name} in order${all ? ': ' + Object.entries(count).map(([k, n]) => `${n} ${k}`).join(', ') : ''}`); }
if (bad.length) console.log('WRONG:\n  ' + bad.join('\n  ')); process.exit(bad.length ? 1 : 0);
