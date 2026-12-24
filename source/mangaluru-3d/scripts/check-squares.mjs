// Goes along the whole route in a hidden Chrome and looks whether every street square is seen exactly once: in full near by, in its light version far off, never both and never neither.
// node scripts/check-squares.mjs        about a minute. Run it after changing src/route/build.js, src/light.js or the part of src/main.js that shelves squares.
import { hidden } from './hidden.mjs';
const FULL = 200, GONE = 290, bad = []; let H;
try {
  H = await hidden(); await H.open('?view=krrwest'); const loaded = await H.js('__drive.stats.load'), S = () => H.js('__drive.squares()');
  await H.until('__drive.stats.whole', 60000, 'the whole city'); const one = await S(); if (one.have !== one.all.length) bad.push(`${one.all.length - one.have} squares have no light version: node scripts/bake-light.mjs streets`);
  const count = () => H.js('(()=>{const i=__drive.renderer.info.memory;return{t:i.textures,g:i.geometries,h:Math.round(performance.memory.usedJSHeapSize/1e6)}})()'), stops = [...one.all].filter((q, i) => i % 7 === 3), home = one.all[0], tour = [home, ...stops, home, ...stops, home], mem = []; // twice: what is seen for the first time is handed to the graphics chip and stays, only growth from the first round to the second is a leak
  for (const q of tour) {
    const t = Date.now(); await H.js(`window.__q=0;__drive.sv(${q.e},${q.n},0,0,60,3);1`); await H.until(`(()=>{const s=__drive.squares(),f=new Set(s.full);return !__drive.bg.busy&&s.all.every(q=>Math.hypot(q.e-(${q.e}),q.n-(${q.n}))>${FULL - 5}||f.has(q.id))})()`, 60000, 'the squares around ' + q.id); await new Promise((r) => setTimeout(r, 700));
    const s = await S(), full = new Set(s.full), lit = new Set(s.light); for (const c of s.all) { const d = Math.hypot(c.e - q.e, c.n - q.n); if (full.has(c.id) && lit.has(c.id)) bad.push(`at ${q.id}: ${c.id} stands twice`); if (!full.has(c.id) && !lit.has(c.id)) bad.push(`at ${q.id}: ${c.id} is missing`); if (d > GONE + 5 && full.has(c.id)) bad.push(`at ${q.id}: ${c.id} is ${Math.round(d)} m away and still in full`); }
    if (q === home) await H.cmd('HeapProfiler.collectGarbage', {}); const m = await count(); if (q === home) mem.push(m); console.log(q.id.padEnd(7), `${full.size} in full, ${lit.size} light, ready after ${((Date.now() - t) / 1000).toFixed(1)} s, ${m.t} pictures, ${m.g} shapes, ${m.h} MB`);
  }
  const [, a, b] = mem; if (b.t > a.t + 6 || b.g > a.g + 40 || b.h > a.h + 40) bad.push(`more is left after the second round than after the first: ${a.t} -> ${b.t} pictures, ${a.g} -> ${b.g} shapes, ${a.h} -> ${b.h} MB`); console.log(`start after ${(loaded / 1000).toFixed(1)} s`);
} catch (e) { bad.push(e.message); } finally { await H?.end(); }
const gone = new Map(), rest = bad.filter((b) => { const m = b.match(/: (\S+) is missing$/); if (m) gone.set(m[1], (gone.get(m[1]) || 0) + 1); return !m; }); if (gone.size) rest.push(`missing far off, and at how many stops: ${[...gone].map(([q, n]) => `${q} ${n}`).join(', ')}`); // in one line, so that they do not hide another fault
console.log(bad.length ? 'WRONG:\n' + rest.slice(0, 20).join('\n') : 'every square is seen exactly once'); process.exit(bad.length ? 1 : 0);
