// The placards of the contributors (src/contributors/*.json): filled in properly, in a place where they may stand, and nowhere in the data of the real city.
//   node scripts/check-contributors.mjs
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { against } from './against.mjs';
import { wrong } from '../src/contributors/rules.js';
const HOME = join(dirname(fileURLToPath(import.meta.url)), '..'), bad = [], S = JSON.parse(readFileSync(join(HOME, 'schemas/contributors.schema.json'), 'utf8')), dir = join(HOME, 'src/contributors'), files = readdirSync(dir).filter((f) => f.endsWith('.json') && !f.startsWith('._')).sort();
const { roads } = await import('../src/route/roads.js'), { PLACES, BUILDINGS } = await import('../src/places/index.js'), done = [];
for (const f of files) {
  let q; try { q = JSON.parse(readFileSync(join(dir, f), 'utf8')); } catch (e) { bad.push(`${f}: this is not valid JSON. ${e.message}`); continue; }
  const L = against(S, q); for (const [at, t] of L) bad.push(`${f}: ${at}: ${t}`); if (L.length) continue; if (`${q.id}.json` !== f) bad.push(`${f}: the file must have the name of its id: ${q.id}.json`);
  for (const t of wrong(q, { roads, buildings: BUILDINGS, others: done })) bad.push(`${f}: ${t}`); done.push(q);
}
{ const t = readFileSync(join(dir, 'README.md'), 'utf8').match(/```json\n([\s\S]*?)```/), q = t && JSON.parse(t[1]); if (!q) bad.push('README.md: the example is missing'); else for (const x of [...against(S, q).map((l) => l.join(': ')), ...wrong(q, { roads, buildings: BUILDINGS })]) bad.push(`README.md, example: ${x}`); } // the example has to be right too
{ const n = new Map(); for (const q of done) { const k = (q.github || q.name).toLowerCase(); n.set(k, (n.get(k) || 0) + 1); } for (const [k, c] of n) if (c > 1) bad.push(`${k}: ${c} files. One for each contributor`); }
// The real city knows nothing of them: neither its source files nor the dataset. Sources, credits and the readme may name whom they like.
for (const p of PLACES) for (const [k, L] of Object.entries(p)) if (Array.isArray(L)) for (const x of L) if (x && typeof x === 'object' && /^by-/.test(x.id || x.code_id || '')) bad.push(`src/places: ${p.id}.${k} holds "${x.id || x.code_id}", which is the id of a placard. Placards belong into src/contributors only`);
for (const d of ['dataset', 'data/mangaluru-3d', '../../data/mangaluru-3d']) { const D = join(HOME, d); if (!existsSync(D)) continue; const look = (p) => { for (const f of readdirSync(p, { withFileTypes: true })) { if (f.name.startsWith('._')) continue; const g = join(p, f.name); if (f.isDirectory()) look(g); else if (/\.(geojson|csv|json)$/.test(f.name)) { const t = readFileSync(g, 'utf8'); for (const q of done) if (t.includes(q.id)) bad.push(`${g.slice(HOME.length + 1)}: the placard "${q.id}" got into the data of the real city`); } } }; look(D); }
console.log(bad.length ? 'WRONG:\n  ' + bad.join('\n  ') : `contributors ok: ${files.length} contributor${files.length === 1 ? '' : 's'}, ${done.filter((q) => q.place).length} with a placard, none in the data of the real city`); process.exit(bad.length ? 1 : 0);
