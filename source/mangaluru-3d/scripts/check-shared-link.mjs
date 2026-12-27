// The first script of the published page, which cleans the address of a shared link. node scripts/check-shared-link.mjs
import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
const text = readFileSync(new URL('./publish-oss.mjs', import.meta.url), 'utf8'), at = text.indexOf('(function sharedLink'), end = text.indexOf('</script>', at);
const run = Function('location', 'history', Function(`return '${text.slice(at, end)}'`)());
const opens = (search, hash = '') => { let to = search + hash; run({ search, hash }, { replaceState: (a, b, c) => { to = c; } }); return to; };
for (const [from, to] of [['', '?race'], ['?race', '?race'], ['?view=bishops', '?view=bishops'], ['?fbclid=IwAR0x', '?race'], ['?utm_source=reddit&utm_medium=web', '?race'], ['?at=-430_-1295_1.7_car&fbclid=1', '?at=-430_-1295_1.7_car'], ['?race=car&igsh=a==', '?race=car'], ['?place=iti&slow', '?place=iti&slow'], ['?size=2', '?size=2'], ['?refx=1', '?refx=1']]) assert.equal(opens(from), to, from);
assert.equal(opens('?fbclid=1', '#a'), '?race#a'); assert.equal(opens('?race', '#a'), '?race#a');
console.log('shared links ok');
