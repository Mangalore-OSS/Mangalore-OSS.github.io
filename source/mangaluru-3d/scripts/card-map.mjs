// The small map on the home page of the public site: which streets of the city are lit there. Writes `built` in its assets/mangaluru-3d/streets.json; everything else in that file stays.
// node scripts/card-map.mjs <folder of the public repository>        after a street was added
import { readFileSync, writeFileSync } from 'node:fs';
import { roads } from '../src/route/roads.js';
const file = process.argv[2] + '/assets/mangaluru-3d/streets.json', J = JSON.parse(readFileSync(file)), far = (p, a, b) => { const x = b[0] - a[0], y = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y || 1))); return Math.hypot(p[0] - a[0] - x * t, p[1] - a[1] - y * t); };
/** As few points as the map needs: none is further than 2 m from the line. */
const thin = (L) => { if (L.length < 3) return L; let w = 0, k = 0; for (let i = 1; i < L.length - 1; i++) { const d = far(L[i], L[0], L.at(-1)); if (d > w) { w = d; k = i; } } return w > 2 ? [...thin(L.slice(0, k + 1)).slice(0, -1), ...thin(L.slice(k))] : [L[0], L.at(-1)]; };
J.built = roads.map((r) => thin(r.line.map((p) => [p[0], p[1]])).flatMap((p) => p.map((v) => Math.round(v) / 10))); const before = JSON.parse(readFileSync(file)).built.length; writeFileSync(file, JSON.stringify(J)); console.log(`${before} streets lit before, ${J.built.length} now`);
