// The market kit (src/places/market.*.js) without a picture: does every stall stay in its place, leave the walking width free, come out the same twice, and cost no more than it may?
//   node scripts/check-market.mjs            prints what is wrong, and the triangles of rows of twelve
import { stall, row, problems, corners, KINDS, STALLS } from '../src/places/market.stalls.js';
import { GOODS, inSeason } from '../src/places/market.goods.js';
import { SHAPES, TILES } from '../src/places/market.lot.js';
import { Market } from '../src/places/market.draw.js';
const bad = [], MOST = 60000, sum = (L, i) => L.reduce((s, p) => s + Market.cost(p.stall ?? p)[i], 0), key = (s) => JSON.stringify([s.w, s.d, s.people, s.bulbs, s.list.map((i) => [i.s, i.m, i.c, i.A, i.B])]);
let n = 0; for (const kind of Object.keys(KINDS)) for (let seed = 1; seed <= 40; seed++) {
  const s = stall(kind, seed); n++; bad.push(...problems([{ stall: s, e: 0, n: 0, yaw: 0 }])); if (seed < 3 && key(s) !== key(stall(kind, seed))) bad.push(`${kind} ${seed} is not the same twice`); if (seed < 3 && key(s) === key(stall(kind, seed + 1))) bad.push(`${kind} ${seed} and ${seed + 1} look alike`);
  for (const i of s.list) if (!SHAPES.includes(i.s) || ![...i.m, ...i.c, ...i.A, ...i.B, ...i.sky].every(Number.isFinite) || (i.s !== 'ball' && !(i.A[0] >= 0 && i.A[0] < TILES.length))) { bad.push(`${kind} ${seed}: a ${i.s} without proper numbers`); break; }
  for (const p of s.people) if (p.kind === 'seller' ? p.z > 0 || p.z < -s.d || Math.abs(p.x) > s.w / 2 : p.z < 0.2 || p.z > 0.8) bad.push(`${kind} ${seed}: a ${p.kind} stands at ${p.x.toFixed(2)}, ${p.z.toFixed(2)}`);
}
for (const g in GOODS) if (GOODS[g].months && inSeason(g, 10)) bad.push(`${g} is there in October`);
const T = []; for (let seed = 1; seed <= 12; seed++) { const A = row(STALLS, seed, { pts: [[0, 0], [22, 1.5], [60, 0]], side: 1 }, { most: 12 }), B = row(STALLS, seed + 50, { pts: [[0, 3.6], [22, 5.1], [60, 3.6]], side: -1 }, { others: A, walk: 1.6 }); T.push([sum(A, 0), sum(A, 1), sum(A, 2)]); bad.push(...problems([...A, ...B])); if (A.length < 12) bad.push(`row ${seed}: only ${A.length} stalls in 60 m`); void corners; }
const mid = (i) => Math.round(T.reduce((s, t) => s + t[i], 0) / T.length), top = Math.max(...T.map((t) => t[0])); if (top > MOST) bad.push(`a row of twelve has ${top} triangles`); if (SHAPES.length > 20) bad.push(`${SHAPES.length} shapes`);
console.log(bad.length ? 'WRONG:\n  ' + [...new Set(bad)].slice(0, 40).join('\n  ') : `market ok: ${n} stalls of ${Object.keys(KINDS).length} kinds keep to their place; twelve in a row have ${mid(0)} triangles near by (at most ${top}), ${mid(1)} in the middle, ${mid(2)} far off; ${SHAPES.length} shapes`); process.exitCode = bad.length ? 1 : 0;
