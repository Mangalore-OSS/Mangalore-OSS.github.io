// Does anybody jump, or do what no driver would? Runs the walkers and the traffic together, without drawing, and watches every one of them (src/watch.js).
// node scripts/check-jumps.mjs [minutes 3]      today's street in light, normal and heavy traffic, side by side
// The drawn walls are not known here, only buildings, lanes and parked vehicles. In the running scene: await __drive.jumps(60)
import { spawn } from 'node:child_process';
import * as THREE from 'three';
import { plan, footing, senses } from '../src/people/join.js';
import { buildCrowd } from '../src/people/crowd.js';
import { Obstacles } from '../src/game/play.js';
import { Traffic, FLEET, crowdFleet, busy, parking, boxOf } from '../src/traffic.js';
import { EDGE } from '../src/site.js';
import { LAMPS_ALL } from '../src/places/index.js';
import { height as groundHeight } from './campus-ground.mjs'; // with the ground of the campus parts, as in the game
import { SHELTER } from '../src/people/cross.js';
import { Watch } from '../src/watch.js';
globalThis.document = { createElement: () => ({ style: {}, getContext: () => new Proxy({}, { get: () => () => ({ data: [] }) }) }) }; globalThis.ImageData = class {}; // nothing is painted
const [min = 3, level] = process.argv.slice(2);
if (!level) { const codes = await Promise.all(['light', 'normal', 'heavy'].map((l) => new Promise((ok) => spawn(process.execPath, [process.argv[1], String(min), l], { stdio: 'inherit' }).on('exit', ok)))); process.exit(codes.some(Boolean) ? 1 : 0); }
const { k, jam } = busy(level), T = new Traffic(crowdFleet(Math.round(FLEET.length * k)), [...parking(EDGE, LAMPS_ALL).map((p) => boxOf(p.e, p.n, p.h, p.L, p.W)), SHELTER], { jam }), grid = new Obstacles(groundHeight), root = new THREE.Group(); T.eye = { get e() { return NaN; }, n: 0 };
const G = plan({ updateMatrixWorld() {}, traverse() {} }, { height: groundHeight, fleet: { T }, grid }), crowd = buildCrowd(root, { height: footing(groundHeight), spots: [], walks: G.walks, blocked: (e, n) => G.G.look(e, n) > 0, ...senses(G.G, T), seed: 5 }), eye = new THREE.PerspectiveCamera(), W = new Watch(), dt = 1 / 60;
for (let i = 0; i < min * 60 / dt; i++) {
  T.step(dt); for (const x of crowd.people) x.d = 50; eye.position.set(0, 3000, 0); eye.updateMatrixWorld(); crowd.update(dt, eye); W.tick(dt); if (i < 30) continue;
  for (const x of crowd.people) if (x.out && !x.still) W.see('person', x.id, { e: x.e, n: x.n, y: x.y, h: x.h, v: x.v, ground: groundHeight(x.e, x.n) }, dt); else W.gone('person', x.id);
  for (const c of T.cars) if (c.out) W.gone('vehicle', c.id); else W.see('vehicle', c.id, { e: c.e, n: c.n, y: groundHeight(c.e, c.n), h: c.h, v: c.v }, dt, `${c.kind} on ${c.path}`);
  if (i % 3 === 0) { const out = crowd.people.filter((x) => x.out && !x.still); for (const c of T.cars) W.drive(T, c, dt * 3, out); }
}
const R = W.report(); console.log(`${level}: ${R.total} things nobody would do, in ${R.minutes.person} walker-minutes and ${R.minutes.vehicle} vehicle-minutes`); for (const [k, l] of Object.entries(R.by)) console.log(`  ${k}: ${l.length}; worst ${l.slice(0, 6).map((f) => `${f.much.toFixed(2)} at ${f.e},${f.n}${f.name ? ' ' + f.name : ''}`).join(' | ')}`);
process.exit(R.total ? 1 : 0);
