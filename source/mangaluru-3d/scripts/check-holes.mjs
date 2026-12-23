// Hard mode without drawing it: do the holes lie on a street that is built, and does every vehicle feel them, once for each wheel? node scripts/check-holes.mjs      2 seconds
import { HOLES, Rough, onCourse } from '../src/game/holes.js';
import { course, ROUTES } from '../src/game/race/course.js';
import { makePaths } from '../src/traffic.js';
import { VEHICLES } from '../src/game/handling.js';
const paths = makePaths(), bad = []; for (const id in ROUTES) console.log(`${ROUTES[id].name}: ${onCourse(course(paths, id))} damaged places on the way`);
for (const q of HOLES) if (![q.e, q.n, q.h, q.L, q.W, q.deep].every(Number.isFinite) || q.L > 60 || q.W > 15) bad.push(`${q.id}: no proper size`);
for (const type of ['auto', 'car', 'bus']) { const S = VEHICLES[type], me = { type, e: 0, n: -20, h: 0, v: 8, W: S.W, wb: S.wb }, side = type === 'auto' ? 0 : S.W * 0.4, R = new Rough([{ e: side, n: 0, h: 0.4, L: 0.8, W: 0.6, deep: 8 }]), L = []; for (; me.n < 20; me.n += 8 / 60) R.feel(me, false, (k, f) => L.push([k, f])); const want = type === 'auto' ? 1 : 2; if (L.length !== want) bad.push(`${type}: ${L.length} knocks, should be ${want}`); if (L.some(([k]) => !(k > 0.3 && k < 1.5))) bad.push(`${type}: a knock is out of range`); }
{ const me = { type: 'car', e: 0, n: 0, h: 0, v: 0, W: 1.5, wb: 2.4 }, R = new Rough([{ e: 0.6, n: 1.2, h: 0, L: 1, W: 1, deep: 8 }]); let k = 0; for (let i = 0; i < 60; i++) R.feel(me, false, () => k++); if (k) bad.push('a standing car gets knocks'); }
console.log(`${HOLES.length} holes from ${new Set(HOLES.map((q) => q.id)).size} records: ${[...new Set(HOLES.map((q) => q.id))].join(', ')}`); console.log(bad.length ? 'WRONG: ' + bad.join('; ') : 'holes ok'); process.exit(bad.length ? 1 : 0);
