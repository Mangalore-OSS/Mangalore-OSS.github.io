// How much of the city stands in 3D, everywhere the public site says it: the picture and the numbers in the README, the card on the home page with its small map, and the README of the source. All from the public dataset.
// node scripts/readme-coverage.mjs <folder of the public repository>        before every publish that adds a street. Use --text-only to update the words without Chrome or map assets.
import { execFileSync, spawn } from 'node:child_process'; import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path'; import { pathToFileURL } from 'node:url';
import { checkLines } from '../src/data/compared.js';
const pub = process.argv.slice(2).find(arg => !arg.startsWith('--'));
if (!pub) throw new Error('Which folder?');
const read = file => readFileSync(join(pub, file), 'utf8');
const dataset = file => JSON.parse(read('data/mangaluru-3d/' + file));
const P = dataset('progress.json'), city = Math.round(P.streets_of_the_city_km).toLocaleString('en');
const count = name => dataset('layers/' + name + '.geojson').features.filter(f => f.properties.status !== 'removed').length.toLocaleString('en');
const buildings = count('buildings'), lamps = count('street-lights'), trees = count('trees');
const lines = checkLines(P.checked).map(([km, label]) => `${label} — ${km}`);
const summary = (indent = '') => ['Street picture checks', ...lines.map(line => indent + '- ' + line)].join('\n');
const oldChecks = /Street picture checks by area — [^\r\n]*?\.(?=\s|$)/;
const currentChecks = /Street picture checks(?:\r?\n *- [^\r\n]+ — [\d.]+ km)+/;
const original = /[\d.]+ km of road count as finished\. Another [\d.]+ km are built but still count as begun[^\r\n]*?\.(?=\s|$)/;
const share = `**${P.in_3d_percent} % of the streets stand in 3D**, ${P.streets_in_3d_km} of ${city} km.`;

// Check every match before writing anything. A second run must find each new sentence once.
function revised(file, edits) {
  let text = read(file);
  for (const [what, pattern, replacement] of edits) {
    const matches = text.match(pattern)?.length ?? 0;
    if (matches !== 1) throw new Error(`${file}: expected one match for ${what}, found ${matches}`);
    text = text.replace(pattern, () => replacement);
  }
  return text;
}
const T = revised('README.md', [
  ['street share', /^\*\*[\d.]+ % of the streets stand in 3D\*\*, [\d.,]+ of [\d,]+ km\.(?: [\d.]+ km of them are finished: compared with pictures all along\.| Areas with some views checked against street pictures account for [\d.]+ km\.)?$/gm, share],
  ['description', /about [\d.]+ % of the city's streets so far/g, `about ${P.in_3d_percent} % of the city's streets so far`],
  ['counts', /Scope: [\d,]+ buildings, [\d,]+ street lights, [\d,]+ trees(?: standing one by one, [\d,]+ patches of woodland)?,/g, `Scope: ${buildings} buildings, ${lamps} street lights, ${trees} trees standing one by one, ${count('woods')} patches of woodland,`],
  ['road comparisons', new RegExp(String.raw` (?:${original.source}|${oldChecks.source})|\r?\n- ${currentChecks.source}`, 'g'), '\n- ' + summary('  ')],
]);
const index = revised('index.html', [
  ['street share', /<b>[\d.]+%<\/b><small>of the city’s streets in 3D<br>[\d.,]+ of [\d,]+ km<\/small>/g, `<b>${P.in_3d_percent}%</b><small>of the city’s streets in 3D<br>${P.streets_in_3d_km} of ${city} km</small>`],
  ['counts', /[\d,]+ buildings, [\d,]+ trees and [\d,]+ street lights so far/g, `${buildings} buildings, ${trees} trees and ${lamps} street lights so far`],
]);
const source = 'source/mangaluru-3d/README.md';
const text = revised(source, [
  ['street share', new RegExp(String.raw`about [\d.]+ % of the city's streets stand in 3D so far(?:, [\d.]+ % are finished\.|\. ${oldChecks.source}|\.\r?\n\r?\n${currentChecks.source})(?: |\r?\n\r?\n|$)`, 'g'),
    `about ${P.in_3d_percent} % of the city's streets stand in 3D so far.\n\n${summary()}\n\n`],
]);
writeFileSync(join(pub, 'index.html'), index);
writeFileSync(join(pub, source), text);
if (process.argv.includes('--text-only')) {
  writeFileSync(join(pub, 'README.md'), T);
  console.log(share, summary());
  process.exit(0);
}
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
execFileSync(process.execPath, [join(import.meta.dirname, 'card-map.mjs'), pub], { stdio: 'inherit' });
const tmp = mkdtempSync(join(tmpdir(), 'readme-')), door = 9500 + process.pid % 90, c = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--no-first-run', `--user-data-dir=${tmp}`, `--remote-debugging-port=${door}`, 'about:blank'], { stdio: 'ignore' });
try {
  let L; for (let i = 0; i < 60 && !L; i++) { await sleep(300); L = await fetch(`http://127.0.0.1:${door}/json`).then((r) => r.json()).catch(() => null); }
  const ws = new WebSocket(L.find((t) => t.type === 'page').webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r)); let id = 0; const wait = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); wait.get(d.id)?.(d.result); }; const cmd = (method, params = {}) => new Promise((r) => { wait.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  await cmd('Emulation.setDeviceMetricsOverride', { width: 1050, height: 900, deviceScaleFactor: 2, mobile: false }); await cmd('Page.navigate', { url: pathToFileURL(join(pub, 'visualization/mangaluru-3d/contributions/index.html')).href + '#clean' }); await sleep(3000);
  writeFileSync(join(pub, 'assets/mangaluru-3d/contributions.png'), Buffer.from((await cmd('Page.captureScreenshot', { format: 'png' })).data, 'base64')); writeFileSync(join(pub, 'README.md'), T); console.log(`README: ${P.in_3d_percent} % of the streets, new picture`);
} finally { c.kill('SIGKILL'); await sleep(400); rmSync(tmp, { recursive: true, force: true }); }
