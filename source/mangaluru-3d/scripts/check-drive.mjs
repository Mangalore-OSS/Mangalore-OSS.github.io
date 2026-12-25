// How do vehicles drive? Runs the traffic without drawing it, on today's street and on every imagined one, and counts what no
// driver would do: a wheel on a platform or beyond the kerb line, sliding sideways, snapping round, stopping dead.
// node scripts/check-drive.mjs                 all streets side by side
// node scripts/check-drive.mjs two normal 3    one street, how busy, minutes
import { spawn } from 'node:child_process';
import { Traffic, crowdFleet, busy, FLEET, parking, boxOf } from '../src/traffic.js';
import { EDGE } from '../src/site.js';
import { LAMPS_ALL as LAMPS } from '../src/places/index.js';
import { layout } from '../src/improve/section.js';
import { layBands, layGates } from '../src/improve/lanes.js';
import { Trams } from '../src/improve/run.js';
if (process.argv.length < 3) { const codes = await Promise.all([['none'], ['cycle'], ['one'], ['two'], ['reserved'], ['two-plain'], ['two', 'heavy'], ['long'], ['long', 'heavy']].map((a) => new Promise((ok) => spawn(process.execPath, [process.argv[1], a[0], a[1] || 'normal', '2.5'], { stdio: 'inherit' }).on('exit', ok)))); process.exit(codes.some(Boolean) ? 1 : 0); }
const [, , name, level = 'normal', minutes = 3] = process.argv, today = name === 'none', st = today ? null : { tram: name === 'cycle' ? 'none' : name.split('-')[0], cycle: !name.endsWith('plain'), foot: true }, plans = st ? [layout(st, 'main'), layout(st, 'court')] : [];
const { k, jam } = busy(level), parked = parking(EDGE, LAMPS), T = new Traffic(crowdFleet(Math.round(FLEET.length * k)), parked.map((p) => boxOf(p.e, p.n, p.h, p.L, p.W)), { jam }); T.eye = { get e() { return NaN; }, n: 0 }; for (const _ of layBands(T.paths, plans)); layGates(T.paths, plans[0] || null);
for (const c of T.cars) if (!c.out && c.P.band?.[Math.round(c.s / 2)]) { c.off = T.aim(c, c.s); T.pose(c); if (T.blocked(c, c.box, 0.2, T.cars)) { c.out = true; c.wait = 2; } }
if (process.env.CUTTERS) T.cutters = +process.env.CUTTERS; let onRails = 0, heldUp = 0; // share of drivers ready to cut into the tram's lane
const R = st && st.tram !== 'none' ? new Trams(st.tram, undefined, st.cycle) : null, dt = 1 / 60, seconds = minutes * 60, N = seconds / dt, tally = { platform: 0, kerb: 0, slide: 0, snap: 0, dead: 0, wiggle: 0 }, first = {}, prev = new Map(); let shut = 0, live = 0, moving = 0, sum = 0;
const note = (what, c) => { tally[what]++; (first[what] ||= new Map()).set(`${c.kind}/${c.path}@${Math.round(c.e / 15) * 15},${Math.round(c.n / 15) * 15}`, ((first[what].get(`${c.kind}/${c.path}@${Math.round(c.e / 15) * 15},${Math.round(c.n / 15) * 15}`)) || 0) + 1); };
for (let i = 0; i < N; i++) {
  if (R) { R.step(dt, T.cars.filter((c) => !c.out).map((c) => c.box)); T.guests = R.boxes(); T.shut = R.shuts; if (R.shut) shut++; const on = T.cars.filter((c) => !c.out && c.rail); onRails += on.length; for (const t of R.list) if (t.phase === 'run' && t.v < 1.5 && on.some((c) => { const de = c.e - t.e, dn = c.n - t.n, f = de * Math.sin(t.h) + dn * Math.cos(t.h); return f > 0 && f < 42 && Math.abs(de * Math.cos(t.h) - dn * Math.sin(t.h)) < 3; })) heldUp++; } T.step(dt);
  for (const c of T.cars) {
    if (c.out) { prev.delete(c.id); continue; } live++; sum += c.v; const q = prev.get(c.id); prev.set(c.id, { e: c.e, n: c.n, h: c.h, v: c.v, r: q?.r || 0, t: q?.t ?? -9, steer: c.steer }); if (i < 10 / dt) continue;
    if (i % 6 === 0) for (const P of plans) { const L = P.line, o = L.road.near(c.e, c.n), hc = Math.cos(c.h - L.at(o.s)[3]); if (o.over > 0 || o.d > 9 || Math.abs(hc) < 0.92) continue; const g = o.r > 0 ? 1 : 0, w = c.W / 2, tr = P.at(o.s, g, 'tram'), pl = P.at(o.s, g, 'plat'), la = P.at(o.s, g, 'lane'), bay = P.at(o.s, g, 'rest'); if (pl - tr > 0.6 && o.d + w > tr + 0.12 && o.d - w < pl - 0.12) note('platform', c); else if (o.d + w > Math.max(la, bay) + 0.15 && !L.inJunction(o.s, g, 6) && !(P.all && c.off - w > -c.P.roomL[Math.round(c.s / 2)] - 0.15 && c.off + w < c.P.roomR[Math.round(c.s / 2)] + 0.15) /* inside the kerbs of today, which the long line leaves alone */) note('kerb', c); }
    if (!q) continue; const de = c.e - q.e, dn = c.n - q.n, d = Math.hypot(de, dn); if (d / dt > 0.6) { moving++; let s = Math.atan2(de, dn) - c.h; s = Math.atan2(Math.sin(s), Math.cos(s)); if (Math.abs(s) > 0.09 && Math.abs(s) < 2) note('slide', c); }
    let y = c.h - q.h; y = Math.atan2(Math.sin(y), Math.cos(y)) / dt; if (Math.abs(y) > 0.12 + c.v / (c.two ? 1.8 : c.L > 6 ? 7 : 3.6)) note('snap', c); if (q.v > 1.2 && (q.v - c.v) / dt > 7.5) note('dead', c);
    const sign = Math.abs(c.steer) > 0.05 ? Math.sign(c.steer) : 0; const z = prev.get(c.id); if (sign && z.r && sign !== z.r && i * dt - z.t < 0.5) note('wiggle', c); if (sign) { z.r = sign; z.t = i * dt; }
  }
}
const per = live * dt / 60, limit = { platform: 0.3, kerb: 0.5, slide: 4, snap: 0.5, dead: 0.1, wiggle: 0.6 }; let bad = 0; const out = Object.entries(tally).map(([w, n]) => { const r = n / per; if (r > limit[w]) bad++; return `${w} ${r.toFixed(2)}${r > limit[w] ? '!' : ''}`; });
console.log(`${name} ${level}: ${T.cars.length} vehicles, mean ${(sum / live * 3.6).toFixed(1)} km/h; per vehicle-minute: ${out.join(', ')}${R ? `; trams ${R.list.map((t) => `${t.trips} trips ${t.km.toFixed(1)} km`).join(', ')}, single line shut ${(shut / N * 100).toFixed(0)}%${T.cutIns ? `; ${T.cutIns} cut into the tram's lane, ${(onRails / N).toFixed(1)} there at a time, trams held up by them ${(heldUp * dt).toFixed(0)} s` : ''}` : ''}`); if (process.argv[5]) for (const w in first) console.log('  ', w, [...first[w]].sort((a, b) => b[1] - a[1]).slice(0, 8).map((x) => x.join(' x')).join('  '));
process.exit(bad ? 1 : 0);
