// Stairs, escalators, lifts, doors and gates of the buildings one can walk in: is every record complete, and do they join up? node scripts/check-ways.mjs      a second
// The form: schemas/building-way.schema.json. A new building puts its WAYS file here.
import { readFileSync } from 'node:fs';
import { against } from './against.mjs';
import { WAYS as mall } from '../src/places/citycentre.ways.js';
const S = JSON.parse(readFileSync(new URL('../schemas/building-way.schema.json', import.meta.url))), bad = [], ids = new Set();
for (const [name, L] of Object.entries({ 'City Centre': mall })) {
  const n = {}, was = bad.length; for (const w of L) { const say = (t) => bad.push(`${w.id}: ${t}`); n[w.kind] = (n[w.kind] || 0) + 1; for (const [at, t] of against(S, JSON.parse(JSON.stringify(w)))) say(`${at}: ${t}`);
    if (ids.has(w.id)) say('this id is used twice'); ids.add(w.id); if (w.who !== 'all' && !(Array.isArray(w.who) && w.who.length)) say("who must be 'all' or a list");
    if (w.kind === 'lift') { if (w.stops.map((s) => s.place).join() !== w.joins.join()) say('its stops and joins are not the same floors in the same order'); if (w.stops.some((s, i, a) => i && s.y <= a[i - 1].y)) say('its stops must go from the lowest to the highest'); if (!w.stops.some((s) => s.floor === w.rest)) say('it waits on a floor where it does not stop'); }
    if (['stair', 'escalator'].includes(w.kind) && !w.shut) { const rise = Math.abs(w.line.at(-1)[2] - w.line[0][2]); if (rise < 0.5) say('it does not go up or down'); if (w.risers && w.rise && Math.abs(w.risers * w.rise - rise) > 0.4) say(`${w.risers} steps of ${w.rise} m do not make ${rise.toFixed(2)} m`); } }
  if (was === bad.length) console.log(`${name}: ${L.length} ways in order: ${Object.entries(n).map(([k, c]) => `${c} ${k}`).join(', ')}`); }
if (bad.length) console.log('WRONG:\n  ' + bad.join('\n  ')); process.exit(bad.length ? 1 : 0);
