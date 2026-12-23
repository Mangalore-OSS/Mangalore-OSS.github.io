// Do the big places come and go cleanly? Walks up to every place and away again, and looks what is left: node scripts/check-places.mjs [rounds, 3 if not given]
// Wrong: a place that does not come, one that does not go, nothing in its stead when it is away, or more left in memory after every round.
import { hidden, sleep } from './hidden.mjs';
const rounds = +process.argv[2] || 3, bad = []; let H;
try {
  H = await hidden(); await H.open('?desk'); await H.until('__drive.places().every((s)=>s.light||s.id.endsWith("in"))', 40000, 'the light versions');
  const look = async (name) => { await H.cmd('HeapProfiler.collectGarbage', {}); const r = await H.js(`(()=>{const d=__drive,m=d.renderer.info.memory;return {full:d.places().filter((s)=>s.full).map((s)=>s.id),nothing:d.places().filter((s)=>s.shown==='nothing'&&s.light).map((s)=>s.id),triangles:d.places().reduce((a,s)=>a+s.triangles,0),geometries:m.geometries,textures:m.textures,heap:Math.round(performance.memory.usedJSHeapSize/1e6)}})()`); console.log(name.padEnd(16), `${(r.triangles / 1e6).toFixed(2)} million triangles, ${r.geometries} shapes, ${r.textures} pictures, ${r.heap} MB, full: ${r.full.join(' ') || 'none'}`); if (r.nothing.length) bad.push(`${name}: nothing stands for ${r.nothing}`); return r; };
  const spots = await H.js('__drive.spots()'), away = []; for (let i = 1; i <= rounds; i++) {
    for (const s of spots) { await H.js(`__drive.look(${s.e},${s.n},${s.h},${s.e + 1},${s.n + 1},${s.h - 0.2},60)`); await H.until(`__drive.places().find((s)=>s.id==='${s.id}').full&&!__drive.bg.busy`, 40000, `${s.id} to come`); } await look(`round ${i}, there`);
    await H.js('__drive.look(1500,1500,60,1400,1400,20,60)'); await H.until('!__drive.places().some((s)=>s.full)', 15000, 'all of them to go'); await sleep(700); away.push(await look(`round ${i}, away`)); }
  const [a, b] = [away[Math.min(1, rounds - 1)], away[rounds - 1]]; for (const [k, more] of [['geometries', 0], ['textures', 0], ['heap', 12]]) if (b[k] > a[k] + more) bad.push(`${k} grow from round to round: ${away.map((q) => q[k]).join(', ')}`);
} catch (e) { bad.push(e.message); } finally { await H?.end(); }
console.log(bad.length ? 'WRONG:\n  ' + bad.join('\n  ') : 'every place comes and goes cleanly'); process.exit(bad.length ? 1 : 0);
