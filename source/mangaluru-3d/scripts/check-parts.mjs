// Do the lists of ready-made parts in AGENTS.md still fit the code? Every file named there must be there, and every part and choice in back ticks must stand in one of the files of its row.
// Also: no real place may take something from the creative side. Run: node scripts/check-parts.mjs
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const HOME = join(dirname(fileURLToPath(import.meta.url)), '..'), page = [join(HOME, 'scripts/oss/AGENTS.md'), join(HOME, '../../AGENTS.md')].find(existsSync), bad = [], read = (f) => readFileSync(join(HOME, f), 'utf8');
const part = (title) => { const t = readFileSync(page, 'utf8'), i = t.indexOf(`### ${title}\n`); if (i < 0) { bad.push(`the list "${title}" is missing`); return []; } return t.slice(i).split('\n').slice(1).join('\n').split(/\n##/)[0].split('\n').filter((l) => /^\| (?!To |---)/.test(l)).map((l) => l.split('|').slice(1, -1).map((c) => c.trim())); };
// words that say what a place writes down are read by the builder, names of parts are drawn by it
const ALSO = { 'src/route/props.js': ['src/route/build.js', 'src/route/roads.js', 'src/route/facade.js'], 'src/route/facade.js': ['src/route/build.js'], 'src/route/goods.js': ['src/route/parts.js'], 'src/flora/species.js': ['src/plantkit.js'], 'src/vehicle/index.js': ['src/vehicle/cars.js', 'src/fleet.js', 'src/traffic.js'], 'src/game/things.js': ['src/game/content/index.js'] };
let n = 0; for (const title of ['Real parts', 'Creative parts']) for (const [what, call, choices, files] of part(title)) {
  const F = [...files.matchAll(/`([^`]+)`/g)].map((m) => m[1]); for (const f of F) if (!existsSync(join(HOME, f))) bad.push(`${what}: ${f} is not there`);
  const code = F.filter((f) => existsSync(join(HOME, f))).flatMap((f) => [f, ...(ALSO[f] || [])]).map(read).join('\n'), has = (w) => new RegExp(`(^|[^\\w-])${w}([^\\w-]|$)`, 'm').test(code);
  const names = [...call.matchAll(/`([^`]+)`/g)].map((m) => m[1]).filter((c) => !/[/<]/.test(c)).map((c) => /^(?:P\.)?([a-z]\w*)/i.exec(c)?.[1]).filter(Boolean), C = [...choices.matchAll(/`([^`]+)`/g)].map((m) => m[1]).filter((c) => /^[a-z-]+$/.test(c));
  for (const w of [...names, ...C]) { n++; if (!has(w)) bad.push(`${what}: "${w}" is not in ${F.join(', ')}`); }
}
for (const f of readdirSync(join(HOME, 'src/places'), { recursive: true })) if (f.endsWith('.js') && !/(^|\/)\._/.test(f)) for (const m of read(`src/places/${f}`).matchAll(/from '([^']*\/(?:game|improve|contributors)\/[^']*)'/g)) bad.push(`src/places/${f} takes ${m[1]}: a real place may not use a creative part`);
console.log(bad.length ? 'WRONG:\n  ' + bad.join('\n  ') : `parts ok: ${n} names and choices of ready-made parts are in the code`); process.exitCode = bad.length ? 1 : 0;
