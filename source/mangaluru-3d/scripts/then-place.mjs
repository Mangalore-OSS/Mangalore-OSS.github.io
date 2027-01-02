// A whole old view built without a browser, as a phone has it: for bake-then.mjs and check-then.mjs.
import * as THREE from 'three'; import { LEAN } from '../src/lean.js'; import { kept } from './then-folk.mjs'; import { pack, unpack } from '../src/then/ready.js';
/** Stands for the walls the town lends the old houses (src/then/alone.js, materials). */
export const walls = () => Object.fromEntries(['plaster', 'conc', 'wood', 'soil', 'paint', 'dark'].map((k) => { const m = new THREE.MeshStandardMaterial({ vertexColors: true }); m.userData = { kit: k }; return [k, m]; }));
const run = (it) => { let q; while (!(q = it.next()).done); return q.value; };
/** ready: the finished place to build it from, or null to work it out. */
export async function onPhone(view, ready = null) { const was = LEAN.on; LEAN.on = true; try { const { build } = await import(`../src/then/${view}/index.js`); return run(build({ mats: walls(), enter: function* () {}, dry: kept(view), ready })); } finally { LEAN.on = was; } }
export const packed = async (view) => { const P = await onPhone(view); return pack(P.root, P.folk); };
export { unpack };
