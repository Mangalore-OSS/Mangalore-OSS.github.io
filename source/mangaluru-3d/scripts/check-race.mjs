// Drives the race course along its line without drawing it: order of checkpoints, times, best run, wrong turns, and that all of it lies inside the open route.
import { makePaths } from '../src/traffic.js';
import { room } from '../src/route/fence.js';
import { course, Race, clockText, ROUTES, wrongWays, closed } from '../src/game/race/course.js';
const paths = makePaths(); let faults = 0; for (const id in ROUTES) {
const C = course(paths, id), bad = []; let last = -1; for (const m of C.marks) { if (m.s <= last) bad.push(m.name + ' is out of order'); last = m.s; if (room(m.e, m.n) < 1) bad.push(m.name + ' lies outside the open route'); }
for (let s = C.start.s; s < C.finish.s + 25; s += 2) { const [e, n] = C.P.at(s); if (room(e, n) < 0.5) { bad.push('closed at ' + e.toFixed(0) + ',' + n.toFixed(0)); break; } }
const drive = (R, v, side = 0) => { const seen = []; let s = C.start.s; for (let i = 0; i < 60 * 600 && R.state !== 'done'; i++) { const [e, n] = C.P.at(s), h = C.P.heading(s), ev = R.update(1 / 60, { e: e + Math.cos(h) * side, n: n - Math.sin(h) * side, h }); if (ev === 'mark' || ev === 'finish') seen.push(ev); if (R.state === 'run') s += v / 60; } return seen; };
const R = new Race(C), a = drive(R, 9); if (a.join() !== [...C.marks.slice(2).map(() => 'mark'), 'finish'].join()) bad.push('checkpoints: ' + a); if (!R.record) bad.push('first run is no record'); const t = R.t, want = C.length / 9; if (Math.abs(t - want) > 0.5) bad.push(`time ${t} instead of ${want}`);
const Q = new Race(C, R.best); drive(Q, 8, 1.5); if (Q.record || Q.best.time !== t) bad.push('a slower run replaced the best'); if (!(Q.gap > 0)) bad.push('gap ' + Q.gap); const F = new Race(C, R.best); drive(F, 11); if (!F.record) bad.push('a faster run was not kept');
const W = new Race(C); for (let i = 0; i < 60 * 60; i++) W.update(1 / 60, { e: 330 + i * 0.01, n: 100, h: 1 }); if (W.next !== 1) bad.push('driving the wrong way passed a checkpoint');
const ways = wrongWays(C), shut = closed(ways, paths, C.P); for (const g of ways) for (const b of g.bars) if (C.P.nearest(b.e, b.n).d < 3.2) bad.push('barricade on the way at ' + g.name); console.log(ways.map((g) => `${g.id}: ${g.bars.length} barricades, sign ${g.name} ${g.side > 0 ? 'right' : 'left'}`).join('; ') + '. No traffic on ' + (shut.join(', ') || 'none')); if (shut.length > Object.keys(paths).length - 2) bad.push('no traffic left');
console.log(`${C.name}: ${C.length.toFixed(0)} m, ` + C.marks.map((m) => `${m.name} ${(m.s - C.start.s).toFixed(0)} m (${m.e.toFixed(0)},${m.n.toFixed(0)})`).join(', ')); console.log(`at 32 km/h: ${clockText(t)}, trail ${R.best.trail.length} points`); console.log(bad.length ? 'WRONG: ' + bad.join('; ') : 'race ok'); faults += bad.length; }
process.exit(faults ? 1 : 0);
