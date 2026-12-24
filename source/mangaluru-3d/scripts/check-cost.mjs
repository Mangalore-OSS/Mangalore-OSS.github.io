// What does a change cost? Opens the race in a hidden Chrome, stands at the same places every time, and measures the work of one picture, what is held in memory and what is loaded.
// node scripts/check-cost.mjs save before.json      before you begin
// node scripts/check-cost.mjs against before.json   when you are done: says what grew, and fails where it grew more than LIMITS allows
// node scripts/check-cost.mjs                       only shows the numbers
// add --phone as the last word for the page as a phone gets it. The two runs have to be on the same computer, with nothing else busy.
import { readFileSync, writeFileSync } from 'node:fs';
import { hidden, sleep } from './hidden.mjs';
/** How much one contribution may add: [at least this much is always allowed, share of what was there]. The larger of the two counts. A phone may only get what is within its own column. */
export const LIMITS = { computer: { script_ms: [0.5, 0.05], draws: [10, 0.02], triangles: [60000, 0.03], heap_mb: [12, 0.03], shapes: [40, 0.03], pictures: [6, 0.03], first_mb: [0.3, 0.03] }, phone: { script_ms: [0.2, 0.03], draws: [2, 0.01], triangles: [5000, 0.01], heap_mb: [3, 0.02], shapes: [8, 0.01], pictures: [1, 0.01], first_mb: [0.1, 0.02] } };
const MEANS = { script_ms: 'work of the code for one picture, ms (middle of 240)', draws: 'draw calls', triangles: 'triangles drawn, every pass together', heap_mb: 'memory of the code, MB', shapes: 'shapes on the graphics card', pictures: 'pictures on the graphics card', first_mb: 'loaded until the street stands, MB' };
const words = process.argv.slice(2), phone = words.includes('--phone'), [what, file] = words.filter((w) => w !== '--phone'), kind = phone ? 'phone' : 'computer', SPOTS = [['Bunts Hostel, start of the race', 297, 82, -1.45], ['Court Road junction', 8, -2, -1.3], ['City Centre', -300, -420, 0.2]];
if (what && (!['save', 'against'].includes(what) || !file)) { console.log('node scripts/check-cost.mjs [save|against <file>] [--phone]'); process.exit(2); }
let H, code = 0; try {
  H = await hidden(); await H.cmd('Page.enable', {}); await H.cmd('Page.addScriptToEvaluateOnNewDocument', { source: 'window.__work=[];window.__draw=[];{const ask=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=(f)=>ask((t)=>{const i=window.__drive?.renderer?.info;if(i){i.autoReset=false;i.reset();}const a=performance.now();f(t);__work.push(performance.now()-a);if(i&&i.render.calls>1)__draw.push([i.render.calls,i.render.triangles]);if(__work.length>240)__work.shift();if(__draw.length>240)__draw.shift();});}' });
  await H.open('?race=auto' + (phone ? '&detail=phone' : '')); await H.until('!!__drive.stats.whole', 120000, 'the whole street'); await H.until('!__drive.bg.busy', 90000, 'the rest'); const out = { kind, spots: {} };
  for (const [name, e, n, a] of SPOTS) {
    await H.js(`__drive.play.put(${e},${n},${a});1`); await sleep(3500); await H.until('!__drive.bg.busy', 60000, name); await H.js('__work.length=__draw.length=0;1'); await H.until('__work.length>=240', 60000, '240 pictures'); await H.cmd('HeapProfiler.collectGarbage', {});
    out.spots[name] = JSON.parse(await H.js(`(()=>{const w=[...__work].sort((a,b)=>a-b),i=__drive.renderer.info,mid=(k)=>__draw.map((q)=>q[k]).sort((a,b)=>a-b)[__draw.length>>1];return JSON.stringify({script_ms:+w[120].toFixed(2),draws:mid(0),triangles:mid(1),heap_mb:+(performance.memory.usedJSHeapSize/1e6).toFixed(1),shapes:i.memory.geometries,pictures:i.memory.textures})})()`));
  }
  const load = await H.js("performance.getEntriesByType('resource').reduce((s,r)=>s+(r.encodedBodySize||0),0)/1e6"); for (const k in out.spots) out.spots[k].first_mb = +load.toFixed(2);
  const old = what === 'against' ? JSON.parse(readFileSync(file, 'utf8')) : null; if (old && old.kind !== kind) throw new Error(`${file} was measured for a ${old.kind}, this run is for a ${kind}`);
  for (const k in out.spots) { console.log(`\n${k} (${kind})`); for (const m in MEANS) { const v = out.spots[k][m], b = old?.spots[k]?.[m], [least, part] = LIMITS[kind][m], may = b === undefined ? 0 : Math.max(least, b * part), over = b !== undefined && v - b > may; if (over) code = 1; console.log(`  ${over ? 'TOO MUCH ' : ''}${MEANS[m]}: ${b === undefined ? v : `${b} -> ${v} (${v - b >= 0 ? '+' : ''}${+(v - b).toFixed(2)}, allowed +${+may.toFixed(2)})`}`); } }
  if (what === 'save') { writeFileSync(file, JSON.stringify(out, null, 1) + '\n'); console.log(`\nsaved to ${file}`); } if (old) console.log(code ? '\ntoo heavy: make it lighter, or draw it only near the viewer' : '\ncost ok');
} catch (e) { console.log('cost check could not finish: ' + e.message); code = 2; } finally { await H?.end(); } process.exit(code);
