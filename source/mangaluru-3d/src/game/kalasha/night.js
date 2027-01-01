// The old circle after dark. Today's lamps on the flyover do not burn while the memory is there, and the mast beside the Kalasha does.
// ESTIMATED: how bright the mast is and its white light. No picture of the circle at night from before the move was found (docs/KALASHA.md).
// The light falls through a map of its own (src/lampmap.js), made once, when somebody is there after dark. before() gives back what the other maps had shown, after() lays this one on top: none of them notices.
import { LampMap, lampGround } from '../../lampmap.js';
import { AIR, LAMPLIGHT } from '../../reveal.js';
import { BUILDINGS } from '../../places/index.js';
import { LATER, MAST, MID, today } from './site.js';
import { height } from './ground.js';

const WIDE = 260, CELL = 1.5, BOX = [MID[0] - WIDE, MID[0] + WIDE, MID[1] - WIDE, MID[1] + WIDE];
const inside = ([e, n]) => e > BOX[0] && e < BOX[1] && n > BOX[2] && n < BOX[3];
const g = height(...MAST), OWN = Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2; return { e: MAST[0] + Math.sin(a) * 1.25, n: MAST[1] - Math.cos(a) * 1.25, y: g + 24.72 /* just below the lamp */, g, k: 1.5, warm: false, phase: i / 8 }; });

/** heads(): every lamp that burns in the town, changed in place. job(steps, done, name). */
export function night({ heads, job }) {
  let on = false, off = [], map = null, ready = false, lies = false, over = false; const theirs = { tex: null, box: LAMPLIGHT.box.value.clone() };
  /** Streets that open later bring lamps too: asked again now and then. */
  function look() { if (!on) return; const H = heads(); for (let i = H.length; i--;) if (!OWN.includes(H[i]) && today(H[i].e, H[i].n)) off.push(...H.splice(i, 1)); }
  function* make() { const G = yield* lampGround(BOX, height); if (over) return; before(); const keep = [LAMPLIGHT.map.value, LAMPLIGHT.box.value.clone()]; map = new LampMap({ box: BOX, ground: height, samples: G, cell: CELL, walls: BUILDINGS.filter((b) => b.p?.some(inside) && !LATER.includes(b.id)) }); LAMPLIGHT.map.value = keep[0]; LAMPLIGHT.box.value.copy(keep[1]); yield null; yield* map.add(heads()); }
  function before() { if (!lies) return; lies = false; LAMPLIGHT.map.value = theirs.tex; LAMPLIGHT.box.value.copy(theirs.box); }
  let asked = false;
  return {
    look, before,
    after() {
      if (!on) return; if (!asked && AIR.night.value > 0.02) { asked = true; job(make(), () => { ready = !!map; }, 'kalasha light'); }
      if (!ready) return; theirs.tex = LAMPLIGHT.map.value; theirs.box.copy(LAMPLIGHT.box.value); lies = true; LAMPLIGHT.map.value = map.tex; LAMPLIGHT.box.value.set(map.e0, -map.n1, 1 / (map.W * map.cell), 1 / (map.H * map.cell));
    },
    open() { if (on) return; on = true; look(); heads().push(...OWN); },
    close() { if (!on) return; before(); on = false; const H = heads(); for (const h of OWN) { const i = H.indexOf(h); if (i >= 0) H.splice(i, 1); } H.push(...off); off = []; },
    dispose() { this.close(); over = true; map?.tex.dispose(); map = null; ready = false; },
  };
}
