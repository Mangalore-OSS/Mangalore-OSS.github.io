// The remembered Kalasha circle at Pumpwell (src/game/kalasha) without a picture. Is there nothing of it before somebody asks? Does the icon come only on foot, near the circle, and bring today back at the second press?
// Is every corner of today's street put back exactly as it was? Does the Kalasha stand free, in the middle, 7.9 m high? Do the vehicles keep off the garden and never cross?
// node scripts/check-kalasha.mjs
import { readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { kalashaGate } from '../src/game/kalasha/when.js';
import { ASKS, BRIDGE, GARDEN, LATER, MAST, MID, POT, REACH, SAYS, at, away, near, place, today, wall } from '../src/game/kalasha/site.js';

const bad = [], ok = (v, what) => { if (!v) bad.push(what); }, SRC = join(dirname(fileURLToPath(import.meta.url)), '../src'), wait = () => new Promise((r) => setTimeout(r));
const close = { e: MID[0] + 60, n: MID[1], y: -9 }, far = { e: MID[0] + 400, n: MID[1], y: -9 };

// ---- before the press: what the page loads for it can neither draw nor sound
{
  const seen = new Set(), files = (f) => { if (seen.has(f)) return; seen.add(f); if (!f.endsWith('.js')) return; for (const m of readFileSync(f, 'utf8').matchAll(/^\s*(?:import|export)\b[^'"\n]*?from\s*['"]([^'"]+)['"]|^\s*import\s*['"]([^'"]+)['"]/gm)) { const q = m[1] || m[2]; if (q[0] === '.') files(join(dirname(f), q)); else bad.push(`${relative(SRC, f)} needs ${q} before anybody asks`); } };
  files(join(SRC, 'game/kalasha/when.js')); for (const f of seen) if (/\bTHREE\b|AudioContext|new Worker|import\(/.test(readFileSync(f, 'utf8'))) bad.push(`${relative(SRC, f)} draws, sounds or fetches before anybody asks`);
  ok(seen.size <= 9, `${seen.size} files are loaded before anybody asks`); const main = readFileSync(join(SRC, 'main.js'), 'utf8'); ok(/if \(!LEAN\.on\) import\('\.\/game\/kalasha\/when\.js'\)/.test(main), 'main.js: phones would load it'); ok(!/^import[^\n]*game\/kalasha/m.test(main), 'main.js loads the memory with the page');
  ok(SAYS.id.startsWith('play-') && /imagined/.test(SAYS.asks) && /imagined/.test(SAYS.opens), 'it does not say that it is partly imagined');
}
// ---- the icon
{
  let shown = 'off', words = '', walks = true, built = 0, freed = 0, act = null, last = null;
  const G = kalashaGate({ may: () => walks, button: (f) => { act = f; return { show(v, w) { shown = v; words = w; } }; }, load: async () => ({}), make: () => { built++; return (last = { state: 'away', holds: false, old: false, free: () => false, rise: () => 0, update() {}, back() { this.state = 'goes'; }, dispose() { freed++; } }); } });
  G.update(1, null); G.update(1, far); ok(shown === 'off' && !act, 'far away: an icon'); ok(G.press() === false, 'far away: a press worked'); walks = false; G.update(1, close); ok(shown === 'off', 'not on foot: an icon'); walks = true; G.update(1, close); ok(shown === 'on' && words === SAYS.asks, 'near the circle: no icon'); ok(!built && !G.old && !G.wall(...POT), 'something is there without a press');
  for (const [d, want] of [[ASKS - 1, 'on'], [ASKS + 3, 'on'], [ASKS + 7, 'off'], [ASKS + 3, 'off'], [ASKS - 1, 'on']]) { G.update(1, { e: MID[0] + d, n: MID[1], y: 0 }); ok(shown === want, `${d} m from the middle: the icon is ${shown}`); }
  ok(act() === true && shown === 'wait' && act() === false, 'a press does not begin'); await wait(); ok(built === 1, 'a press built nothing, or twice'); G.update(1, close); ok(shown === 'wait', 'no sign that it is made ready');
  Object.assign(last, { state: 'there', holds: true, old: true, free: today }); G.update(1, close); ok(shown === 'on' && words === SAYS.back, 'in the memory the icon does not offer the way back'); ok(G.wall(...POT) === 400 && G.free(...MID), 'one walks through the Kalasha, or against pillars of today');
  act(); G.update(1, close); ok(last.state === 'goes' && built === 1, 'the second press does not bring today back'); last.state = 'done'; G.update(1, close); ok(freed === 1 && !G.memory && !G.holds && !G.old && !G.wall(...POT) && !G.free(...MID) && shown === 'on' && words === SAYS.asks, 'at the end something is left');
}
// ---- where things stand
{
  ok(Math.abs(Math.PI * GARDEN ** 2 - 1740) < 40, 'the garden is not 43 cents of land'); ok(away(...POT) < 2, 'the Kalasha is not in the middle'); ok(away(...MAST) < GARDEN - 3, 'the lamp mast stands outside the garden'); ok(!wall(...at(0, -12)), 'something stands on the path');
  for (let s = BRIDGE.from + 2; s < BRIDGE.to; s += 5) for (const r of [-8, 0, 8]) ok(today(...place(s, r)), `the flyover stays at ${s}, ${r}`); ok(!today(MID[0] + 90, MID[1]) && !today(MID[0] - 80, MID[1]), 'the town beside it goes too');
}
// ---- the real scene: the numbers of today come back
{
  const any = new Proxy(() => any, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'measureText' ? () => ({ width: 10 }) : k === 'getImageData' || k === 'createImageData' ? (...a) => ({ data: new Uint8ClampedArray(4 * (a.at(-2) || 1) * (a.at(-1) || 1)) }) : any), set: () => true });
  globalThis.document = { createElement: () => ({ getContext: () => any, style: {}, width: 1, height: 1, append() {} }), head: { append() {} } }; globalThis.ImageData = class { constructor(d, w, h) { Object.assign(this, { data: d, width: w, height: h }); } };
  const { BUILDINGS } = await import('../src/places/index.js'), { groundHeight } = await import('../src/terrain.js'), { gone } = await import('../src/game/kalasha/gone.js'), { Kit } = await import('../src/kit.js'), { pot } = await import('../src/game/kalasha/pot.js');
  for (const id of LATER) ok(BUILDINGS.some((b) => b.id === id), `no house ${id}`);
  const scene = new THREE.Scene(), route = new THREE.Group(), mat = new THREE.MeshStandardMaterial(), put = (e, n, y = 0, w = 2) => { const g = new THREE.BoxGeometry(w, 3, w); g.translate(e, groundHeight(e, n) + 2 + y, -n); const m = new THREE.Mesh(g, mat); route.add(m); return m; }, on = (m) => m.geometry.attributes.position.array.every((v, i) => i % 3 !== 1 || v > -60); route.name = 'route'; scene.add(route);
  const pier = put(...place(250, 3)), deck = put(...place(430, 0), 6), H = BUILDINGS.find((b) => b.id === 'pwclinic1'), house = put(H.p[0][0] - 3, H.p[0][1] - 8), many = new THREE.InstancedMesh(new THREE.BoxGeometry(), mat, 2); for (const [i, d] of [[0, 10], [1, 90]]) many.setMatrixAt(i, new THREE.Matrix4().makeTranslation(MID[0] + d, groundHeight(MID[0] + d, MID[1]), -MID[1])); route.add(many); scene.updateMatrixWorld(true);
  const all = () => [pier, deck, house].flatMap((m) => [...m.geometry.attributes.position.array]).concat([...many.instanceMatrix.array]).join(), was = all(), R = { localClippingEnabled: false }, G = gone(scene, R, []);
  for (let i = 0; i < 2; i++) { G.open(); ok(!on(pier) && !on(deck), 'the flyover is still there'); ok(on(house), 'a house that stays is cut'); ok(many.instanceMatrix.array[0] === 0 && many.instanceMatrix.array[16] === 1, 'the wrong one of many things went'); ok(R.localClippingEnabled, 'nothing is left out'); G.close(); ok(all() === was, 'a corner of today is not where it was'); ok(!R.localClippingEnabled && !mat.clippingPlanes?.length && !mat.clipIntersection, 'the materials of the town are changed'); }
  const k = new Kit({ gold: mat, conc: mat, paint: mat }), root = new THREE.Group(); pot(k); k.build(root, 'street'); const B = new THREE.Box3().setFromObject(root); ok(Math.abs(B.max.y - 7.9) < 0.05, `the Kalasha is ${B.max.y.toFixed(2)} m high, not 7.9`); ok(B.min.y < 0, 'its legs do not reach the ground');
}
// ---- the vehicles
{
  const { WAYS } = await import('../src/game/kalasha/drivers.js'), { paved } = await import('../src/game/kalasha/ground.js'); for (const [i, W] of WAYS.entries()) for (const [e, n] of W) { const d = away(e, n); ok(d > GARDEN + 2.2, `row ${i} drives over the garden`); ok(d < REACH + 2.6 ? paved(e, n, 1.25) : Math.abs(near(e, n)[1]) + 1.25 < 7.4, `row ${i} drives beside the asphalt, ${d.toFixed(0)} m from the middle`); if (bad.length > 12) break; }
  let m = 1e9; for (const a of WAYS[0]) for (const b of WAYS[1]) m = Math.min(m, Math.hypot(a[0] - b[0], a[1] - b[1])); ok(m > 4.5, `the two rows come as near as ${m.toFixed(1)} m`);
}
console.log(bad.length ? 'WRONG\n' + [...new Set(bad)].join('\n') : `check-kalasha: all right (circle of ${GARDEN * 2} m, flyover of ${BRIDGE.to - BRIDGE.from} m away while it lasts, ${REACH} m round the middle drawn as it was)`); process.exit(bad.length ? 1 : 0);
