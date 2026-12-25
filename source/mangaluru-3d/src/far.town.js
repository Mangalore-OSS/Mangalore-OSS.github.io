// The far town, for computers: when it comes. Everything about it (the layout in src/data/town.far.js, the outlines of the open map, the drawing in src/far.town.build.js) is fetched only once the page stands and is being looked at, so no start waits for it.
// Phones never ask. ?desk and ?bake do without; ?race, the start page, asks as soon as somebody has left the starting line.
import { clock } from './reveal.js';
import { LEAN } from './lean.js';

/** The outlines, if the file is there: the build takes it along by itself as soon as it is in src/data. */
const outlines = async () => { const F = import.meta.glob('./data/town-osm.json', { import: 'default' }), get = Object.values(F)[0]; return get ? import('./data/town.osm.js').then(async (m) => m.read(await get())) : []; };
const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });

/** Called once by a place that draws its own far view (src/places/mgroad.far.js). far: the group of src/far.js. */
export async function townSoon(far) {
  if (LEAN.on || typeof location !== 'object') return; const P = new URLSearchParams(location.search); if (P.has('desk') || P.has('bake')) return;
  const ring = far.getObjectByName('skyline'); if (!ring) return; let cam = null; const was = ring.onBeforeRender; ring.onBeforeRender = (...a) => { was.apply(ring, a); cam = a[2]; }; // only a picture that is really drawn counts, and it says where the viewer is
  const now = P.has('now'); while (!cam || clock.uT.value < 1e3 || !far.parent) await wait(400); if (!now) { const e = cam.matrixWorld.elements, x = e[12], z = e[14]; await wait(2500); if (P.has('race')) while (Math.hypot(e[12] - x, e[14] - z) < 60) await wait(500); }
  try { const [M, L] = await Promise.all([import('./far.town.build.js'), outlines()]); await M.raise(far, ring, cam, L, now ? 200 : 5); } catch (e) { console.warn('the far town did not come: ' + e.message); }
}
