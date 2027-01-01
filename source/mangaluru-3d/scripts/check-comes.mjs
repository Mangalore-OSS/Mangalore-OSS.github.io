// Some squares of the city wait for houses that are fetched only when somebody gets near (Balmatta Road east, the south, the mall). A new street that lies in such a square by accident would show plain grey blocks for ever, as Bendoorwell did.
// node scripts/check-comes.mjs   from every open street, every 8 m: each square closer than 70 m has to come. Numbers only, no browser, a second or two.
import * as B from '../src/places/balmatta.open.js';
import * as F from '../src/route/fence.js';
import { squares } from '../src/route/build.js';
import { road } from '../src/route/roads.js';
const Q = squares(), bad = new Map(); let asked = 0;
const RULES = [['Balmatta Road east', (e, n) => B.eastSoon(e, n), Q.filter((q) => B.eastCol(q.i, q.j))], ['the south', (e, n) => F.southSoon(n), Q.filter((q) => F.southRow(q.j))], ['the mall', (e, n) => F.mallSoon(e, n), Q.filter((q) => F.mallSquare(q.i, q.j))]];
for (const o of F.OPEN) { const R = road(o.id); if (!R) continue;
  for (let s = Math.max(0, o.from ?? 0); s <= Math.min(R.length, o.to ?? R.length); s += 8) { const [e, n] = R.at(s, 0); asked++;
    for (const [name, soon, list] of RULES) if (!soon(e, n)) for (const q of list) if (Math.hypot(Math.max(0, Math.abs(q.e - e) - 60), Math.max(0, Math.abs(q.n - n) - 60)) < 70) { const k = `square ${q.i}_${q.j} beside ${o.id} waits for ${name}`; bad.set(k, (bad.get(k) || 0) + 1); } } }
for (const [k, n] of bad) console.log(`${k}: at ${n} points`);
console.log(bad.size ? 'WRONG: these squares would stay grey blocks' : `every square comes (${asked} points on the open streets)`); process.exit(bad.size ? 1 : 0);
