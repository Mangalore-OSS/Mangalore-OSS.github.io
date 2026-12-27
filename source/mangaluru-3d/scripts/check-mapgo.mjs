// "Go here?" on the map of the whole city (src/map3d/go.js), without a browser: node scripts/check-mapgo.mjs        about half a minute
// 1 the streets of the map still fit the fence and the data  2 every 15 m of every open street, both ways, on foot and in three vehicles: one arrives inside the geofence of that way of moving, on the road, and touches no wall, parked vehicle, lamp, tree or divider
// 3 closed, begun, unbuilt streets and phones get the right answer  4 every built area has a name, and each name leads to a street one can go to
// The walls are those of the page. Surathkal has none in the files (src/main.js reads them from the street itself), so there the outlines of the houses, lamps and trees count instead.
import { execFileSync } from 'node:child_process';
import { playground } from './playground.mjs'; import { STREETS, WAYS, AREAS, pieces, nearest, stands, above, says, address } from '../src/map3d/go.js';
import { room, farOut, OPEN, ON_PHONES } from '../src/route/fence.js'; import { around, road } from '../src/route/roads.js'; import { BUILDINGS, PLACES, LAMPS_ALL } from '../src/places/index.js'; import names from '../src/data/city.names.json' with { type: 'json' }; import CITY from '../src/data/city.json' with { type: 'json' };
const bad = [], wrong = (t) => { bad.push(t); }, p1 = (q) => `${q.e.toFixed(0)}, ${q.n.toFixed(0)}`, ok = (v, t) => { if (!v) wrong(t); return v; };

// 1
try { execFileSync(process.execPath, ['scripts/bake-mapgo.mjs', '--check'], { cwd: new URL('..', import.meta.url).pathname.replaceAll('%20', ' ') }); } catch { wrong('src/map3d/streets.json is old: node scripts/bake-mapgo.mjs'); }

// 2
const P = pieces(), G = await playground(), KINDS = ['walk', 'auto', 'car', 'bus'], inside = (p, e, n) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > n) !== (p[j][1] > n) && e < (p[j][0] - p[i][0]) * (n - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const far = { houses: BUILDINGS.filter((b) => farOut(...b.p[0])), posts: [...LAMPS_ALL, ...PLACES.flatMap((p) => p.trees || [])].filter((q) => farOut(q.e, q.n)) }; let tried = 0, moved = 0, most = 0;
for (const kind of KINDS) { G.play.go(kind); const S = kind === 'walk' ? { L: 0.5, W: 0.5 } : G.play.sizes[kind];
  for (const q of P) { if (!says(q).yes || q.state === 'look' || (kind !== 'walk' && q.state === 'foot')) continue; for (let s = q.a; s <= q.b; s += Math.min(15, Math.max(1, q.b - q.a))) for (const turn of [0, Math.PI]) {
    const h = q.R.at(s)[3], list = [...stands({ q, s }, kind, h + turn)], to = G.play.arrive(list), w = `${kind} on ${q.name} (${q.id}) at ${s.toFixed(0)} m`; tried++; if (!ok(to, `${w}: nowhere to stand`)) continue;
    const e0 = q.R.at(s), off = Math.hypot(to.e - e0[0], to.n - e0[1]); most = Math.max(most, off); if (off > 12) moved++; ok(off < 95, `${w}: set down ${off.toFixed(0)} m away`);
    ok(room(to.e, to.n, kind, kind === 'walk') > 0, `${w}: outside the geofence at ${p1(to)}`); ok(room(list[0].e, list[0].n, kind, kind === 'walk') > 0, `${w}: the first place asked for is outside the geofence`);
    ok(G.play.clear(to.e, to.n, to.h) && !G.play.grid.at(to.e, to.n), `${w}: something stands at ${p1(to)}`); const R = around(to.e, to.n)[0], lane = Object.values(G.traffic.paths).some((L) => { const r = L.nearest(to.e, to.n); return r.d < 1 && Math.cos(L.heading(r.s) - to.h) > 0.8; }) /* where the traffic runs is road, also across a junction, and the side it keeps to is the right one, also in a one-way street */; ok(lane || q.id in { ...Object.fromEntries(WAYS.map((o) => [o.id, 1])) } || (R && R.gap < 0.2), `${w}: beside the road at ${p1(to)}`);
    if (R?.R.median && R.R.id === q.id && kind !== 'walk' && !(R.R.median.gaps || []).some(([a, b]) => R.s > a && R.s < b)) ok(Math.abs(R.r) > (R.R.median.w || 0) / 2 + S.W / 2 - 0.6, `${w}: on the divider at ${p1(to)}`); ok(list[0].kind === kind, `${w}: arrives as ${list[0].kind}`); ok(/^-?\d+\.\d_-?\d+\.\d_-?\d\.\d\d_\w+$/.test(address(to)), `${w}: address ${address(to)}`);
    if (!lane && R && R.gap < 0 && q.state === 'open' && road(q.id)) ok(Math.cos(to.h - R.R.at(R.s)[3]) * (R.r > 0 ? -1 : 1) > 0.2 || Math.abs(R.r) < 1.6 || around(to.e, to.n).filter((x) => x.gap < 0).length > 1, `${w}: on the right side at ${p1(to)}`);
    if (farOut(to.e, to.n)) { ok(!far.houses.some((b) => inside(b.p, to.e, to.n)), `${w}: in a house at ${p1(to)}`); ok(!far.posts.some((l) => Math.hypot(l.e - to.e, l.n - to.n) < S.W / 2 + 0.2), `${w}: in a lamp or a tree at ${p1(to)}`); }
    const up = above(nearest(q, to.e, to.n), to.h); ok(Math.hypot(up.e - to.e, up.n - to.n) < 100, `${w}: the flight ends ${Math.hypot(up.e - to.e, up.n - to.n).toFixed(0)} m off`); } } }

// 3
const LINE = { open: '', foot: 'On foot', look: 'Only to look at' }; let count = {};
for (const q of P) { const a = says(q); count[q.state] = (count[q.state] || 0) + 1; ok(a.yes, `${q.id}: a built street without a Yes`); ok(a.line === (q.state === 'foot' ? 'On foot' : q.begun ? 'Still being built' : LINE[q.state]), `${q.id}: says "${a.line}"`); }
for (const o of STREETS) { const R = road(o.id), is = OPEN.find((x) => x.id === o.id), ph = ON_PHONES.find((x) => x.id === o.id); ok(!!o.open === !!is && !!o.phone === !!ph, `${o.id}: open here and shut there`); ok(Math.abs(R.length - o.R.length) < 0.5, `${o.id}: not as long as in the city`);
  for (let s = 1; s < R.length; s += 5) { const [e, n] = R.at(s), a = is && s > (is.from ?? 0) + 10 && s < (is.to ?? R.length) - 10, q = P.filter((x) => x.id === o.id && s >= x.a && s <= x.b)[0]; if (a) ok(q?.state === 'open', `${o.id} at ${s} m is open, the map says ${q?.state}`); if (q?.state === 'look' && !around(e, n).some((x) => x.R !== R && x.gap < 8)) ok(room(e, n, 'car') < 2 || WAYS.some((w) => nearest({ R: w.R, a: 0, b: w.R.length }, e, n).d < w.R.left * 4 + 20), `${o.id} at ${s} m: the map says closed, but one may drive there`); } }
for (const q of pieces(true)) { const a = says(q), phone = ON_PHONES.some((o) => o.id === q.id); if (q.state === 'open') ok(phone && a.yes, `phone: ${q.id} is not in its part`); else ok(!a.yes && a.line === 'On a computer for now', `phone: ${q.id} says "${a.line}"${a.yes ? ' with a Yes' : ''}`); }
{ const a = says({ state: 'none', name: 'x' }); ok(!a.yes && a.line === 'Not built yet', 'a street that is not built'); const lines = CITY.roads.map((g) => g.length); for (const [t, L] of Object.entries(names.names)) for (const i of L) if (!(i % 10000 < lines[Math.floor(i / 10000)])) wrong(`name "${t}" belongs to no street`); }

// 4: streets that lie within 60 m of each other are one area
const groups = []; for (const q of P) { const pts = []; for (let s = q.a; s <= q.b; s += 10) pts.push(q.R.at(s)); const mine = groups.filter((g) => g.some((a) => pts.some((b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 60))), all = [...pts, ...mine.flat()]; for (const g of mine) groups.splice(groups.indexOf(g), 1); groups.push(all); }
for (const g of groups) ok(AREAS.some((a) => g.some((p) => Math.hypot(p[0] - a.e, p[1] - a.n) < 60)), `no name for the area at ${g[0][0].toFixed(0)}, ${g[0][1].toFixed(0)}`);
for (const p of PLACES) for (const r of p.roads || []) { const R = STREETS.find((x) => x.id === r.id)?.R; if (!R) continue; const [e, n] = R.at(R.length / 2); ok(AREAS.some((a) => Math.hypot(a.e - e, a.n - n) < 700), `${r.id} is more than 700 m from any name`); }
for (const a of AREAS) { const q = P.map((x) => nearest(x, a.e, a.n)).sort((x, y) => x.d - y.d)[0]; ok(q.d < 5 && says(q.q).yes, `"${a.name}" leads to no street`); } for (const t of ['Surathkal', 'Kapikad', 'State Bank', 'Lalbagh']) ok(AREAS.some((a) => a.name === t), `"${t}" is not on the map`);

console.log(`${P.length} pieces of street (${Object.entries(count).map(([k, v]) => `${v} ${k}`).join(', ')}), ${tried} arrivals, furthest from the pin ${most.toFixed(0)} m, ${moved} further than 12 m; ${groups.length} separate areas, ${AREAS.length} names`);
console.log(bad.length ? `WRONG (${bad.length}):\n  ${bad.slice(0, 40).join('\n  ')}` : 'mapgo ok'); process.exit(bad.length ? 1 : 0);
