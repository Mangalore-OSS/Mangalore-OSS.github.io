// Does every open street have its saved walls? Without them one drives and walks through its houses, walls and poles.
// On 30 December 2026 George Fernandes Road and most of L C Pai Road had none (issue 134): they had been published without making the walls again.
// node scripts/check-walls.mjs            a second, no browser; names the streets and prints the command that makes what is missing
// It only sees that there are walls, not whether they still fit: that is node scripts/bake-walls.mjs near ... --check. Streets more than 1.9 km out build their walls while one is there.
import { inflateRawSync } from 'node:zlib'; import { OPEN, wallsFor, farOut } from '../src/route/fence.js'; import { road } from '../src/route/roads.js';
const M = 32, B = (M / 0.2) ** 2 / 2, have = new Set(), key = (e, n) => Math.floor(e / M) + ',' + Math.floor(n / M);
for (const k of ['data', 'more', 'west']) { const b = inflateRawSync(Buffer.from((await import(`../src/places/walls.${k}.js`)).default, 'base64')); for (let p = 0; p < b.length; p += 4 + B) have.add(b.readInt16BE(p) + ',' + b.readInt16BE(p + 2)); }
const bad = [], spots = []; let looked = 0;
for (const o of OPEN) { const r = road(o.id), miss = []; let n = 0; for (let s = o.from ?? 0; s <= (o.to ?? r.length); s += 8) { const p = r.at(s), e = p.e ?? p[0], q = p.n ?? p[1]; if (farOut(e, q) || !(wallsFor(e, q) > 0)) continue; n++; looked++; if (!have.has(key(e, q))) miss.push([e, q]); }
  if (miss.length > 2 && miss.length > n / 2) { bad.push(`${o.id} (${r.name}): ${miss.length} of ${n} places looked at, from ${miss[0].map(Math.round)} to ${miss.at(-1).map(Math.round)}`); for (const m of miss) if (!spots.some((s) => Math.hypot(s[0] - m[0], s[1] - m[1]) < 45)) spots.push(m); } }
if (bad.length) { console.log(`WRONG: ${bad.length} open streets without walls`); for (const t of bad) console.log('  ' + t); console.log('node scripts/bake-walls.mjs near ' + spots.map(([e, n]) => `${Math.round(e)},${Math.round(n)},60`).join(' ')); process.exit(1); }
console.log(`Every open street has its walls (${have.size} squares of 32 m, ${looked} places looked at).`);
