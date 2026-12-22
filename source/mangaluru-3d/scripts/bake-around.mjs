// Turns an OpenStreetMap extract (Overpass JSON) and a list of SRTM heights into the small file the
// distance is built from. Usage: node scripts/bake-around.mjs osm.json heights.json
import { readFileSync, writeFileSync } from 'node:fs';
import { ORIGIN } from '../src/site.js';
const [osm, elev] = process.argv.slice(2).map((f) => JSON.parse(readFileSync(f)));
const en = (p) => [+((p.lon - ORIGIN.lon) * 108530).toFixed(1), +((p.lat - ORIGIN.lat) * 110620).toFixed(1)];
// Buildings already modelled by hand (centre in the map's own coordinates)
const DONE = [[16, 21], [-18, 20], [-1, 38], [15, -35], [52, -42], [18, -65], [-175, -24], [-104, -42]];
const area = (P) => Math.abs(P.reduce((s, a, i) => { const b = P[(i + 1) % P.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
const hash = (i) => { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); };
const buildings = []; for (const w of osm.elements) {
  if (w.type !== 'way' || !w.tags?.building || !w.geometry) continue; let P = w.geometry.map(en); if (P.length > 3 && P[0][0] === P.at(-1)[0] && P[0][1] === P.at(-1)[1]) P = P.slice(0, -1); if (P.length < 3) continue;
  const c = [0, 1].map((k) => P.reduce((s, p) => s + p[k], 0) / P.length); if (DONE.some((d) => Math.hypot(d[0] - c[0], d[1] - c[1]) < 6) || Math.hypot(...c) > 780) continue; const A = area(P); if (A < 14 || /Ground/.test(w.tags.name || '')) continue;
  const known = +w.tags['building:levels'], tall = /tower|apartment|residenc|enclave|mall|hotel|block|comforts/i.test(w.tags.name || ''), r = hash(w.id % 9973); const levels = known || (tall ? 6 + Math.floor(r * 4) : A > 700 ? 3 + Math.floor(r * 3) : A > 260 ? 2 + Math.floor(r * 3) : 1 + Math.floor(r * 2)); buildings.push({ p: P.flat(), l: levels, k: known ? 1 : 0 });
}
const W = { primary: 11, secondary: 9, tertiary: 7, residential: 5, unclassified: 11, service: 4, steps: 2 };
const roads = osm.elements.filter((w) => w.type === 'way' && w.tags?.highway && w.geometry).map((w) => ({ w: W[w.tags.highway] || 5, p: w.geometry.map(en).flat() }));
writeFileSync(new URL('../src/data/around.json', import.meta.url), JSON.stringify({ source: 'Buildings and roads (c) OpenStreetMap contributors, ODbL. Heights: SRTM 30 m.', grid: { from: -800, step: 100, n: 17, h: elev }, buildings, roads }));
console.log(buildings.length, 'buildings,', buildings.filter((b) => b.k).length, 'with mapped floor counts,', roads.length, 'roads');
