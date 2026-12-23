// The light versions of the big places, seen from far off: src/places/light/<id>.bin. Run it after changing what a place looks like from outside.
// node scripts/bake-light.mjs                 all of them, one after the other (about a quarter of a minute each)
// node scripts/bake-light.mjs chapel xavier   only these          --dots=5 --leaf=5 ...   other measures than HOW in src/lightbake.js
// node scripts/bake-light.mjs streets        the street squares, all in one page (about a minute): src/places/light/street/<i>_<j>.bin          -3_-1  only this one
// Builds the site, opens it in a hidden Chrome, one fresh page for each place so that little memory is needed, and writes the files.
import { writeFileSync, mkdirSync, rmSync, readdirSync, existsSync, readFileSync } from 'node:fs'; import { gzipSync } from 'node:zlib';
import { hidden, root } from './hidden.mjs';
const OUT = root + 'src/places/light/', args = process.argv.slice(2), how = Object.fromEntries(args.filter((a) => a.startsWith('--')).map((a) => a.slice(2).split('=')).map(([k, v]) => [k, +v]));
const known = [...readFileSync(root + 'src/places/parts.js', 'utf8').matchAll(/^ {2}\{ id: '(\w+)'.*light: new URL/gm)].map((m) => m[1]), ids = args.filter((a) => !a.startsWith('--')), { squares } = await import('../src/route/build.js'), cells = squares().map((q) => `${q.i}_${q.j}`), all = args.includes('streets'), want = cells.filter((c) => all || args.includes(c)), odd = ids.filter((i) => i !== 'streets' && !known.includes(i) && !cells.includes(i)); if (odd.length) { console.error(`no light version for: ${odd} (known: ${known})`); process.exit(1); }
mkdirSync(OUT, { recursive: true }); for (const id of known) if (!existsSync(`${OUT}${id}.bin`)) writeFileSync(`${OUT}${id}.bin`, ''); // the site cannot be built while a file it names is missing
let H, code = 1;
try {
  H = await hidden();
  const LEAST = { most: 16000, leaf: 7, view: 1536 }, pack = (r) => `(async()=>{const r=await ${r};if(!r)return null;let s='';for(let i=0;i<r.bytes.length;i+=32768)s+=String.fromCharCode(...r.bytes.subarray(i,i+32768));return {b:btoa(s),say:r.say}})()`;
  if (want.length) {
    mkdirSync(OUT + 'street', { recursive: true }); if (all) for (const f of readdirSync(OUT + 'street')) if (/^[-\d]+_[-\d]+\.bin$/.test(f) && !cells.includes(f.slice(0, -4))) rmSync(OUT + 'street/' + f); // a square that is no more
    await H.open('?desk&bake=streets'); let sum = 0; const t0 = Date.now(); for (const c of want) { const r = await H.js(pack(`__drive.bakeStreet('${c}',${JSON.stringify({ ...LEAST, ...how })})`)); if (!r) { console.log(c, 'nothing there'); continue; } const z = gzipSync(Buffer.from(r.b, 'base64'), { level: 9 }); sum += z.length; writeFileSync(`${OUT}street/${c}.bin`, z); console.log(c, `${Math.round(z.length / 1024)} KB`, JSON.stringify(r.say)); } console.log(`streets: ${want.length} squares, ${(sum / 1048576).toFixed(1)} MB, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
  for (const part of ids.length ? ids.filter((i) => known.includes(i)) : known) {
    const t0 = Date.now(); await H.open(`?desk&bake=${part}`);
    const r = await H.js(`(async()=>{const r=await __drive.bakeLight('${part}',${JSON.stringify(how)});let s='';for(let i=0;i<r.bytes.length;i+=32768)s+=String.fromCharCode(...r.bytes.subarray(i,i+32768));return {b:btoa(s),say:r.say}})()`), z = gzipSync(Buffer.from(r.b, 'base64'), { level: 9 }); writeFileSync(`${OUT}${part}.bin`, z); console.log(part, `${Math.round(z.length / 1024)} KB, ${((Date.now() - t0) / 1000).toFixed(0)} s`, JSON.stringify(r.say));
  } code = 0;
} catch (e) { console.error(e.message); } finally { await H?.end(); }
process.exit(code);
