// Lamplight round the maidan and Telecom House Road. The light map of Hampankatta (hampan.light.js) ends at n = -1290, that of the bus stand (statebank.stand.light.js) at e = -620 and n = -1580;
// this one covers the rest and is made the first time somebody comes to the clock tower after dark. For computers. Called once a picture from src/places/south.js, after southLight and westLight and before standLight, which decides inside its own box.
// It takes over at the clock tower, so that whoever drives into Maidan Road sees the lit road all the way ahead, and only once its lamps are in it: before that the street would go dark for a moment.
import { LampMap, SHINING } from '../lampmap.js';
import { LAMPLIGHT, AIR } from '../reveal.js';
import { BOX as STAND } from './statebank.stand.light.js';
import { sideLamps } from './statebank.side.js';

const BOX = [-1000, -380, -2230, -950], FROM = -1130, NEAR = 260;
/** o: {main: the first LampMap, heads(): every lamp, camera, bg, ground, walls}. Returns what to call once a picture. */
export function maidanLight({ main, heads, camera, bg, ground, walls }) {
  heads().push(...sideLamps()); // the lamps of the side streets are in no list
  let map = null, on = false, ready = false, seen = -1, wait = 0; const show = (m) => { LAMPLIGHT.map.value = m.tex; LAMPLIGHT.box.value.set(m.e0, -m.n1, 1 / (m.W * m.cell), 1 / (m.H * m.cell)); };
  /** First the lamps round whoever looks and those ahead, then all the others and the boards. */
  const fill = function* () {
    const all = heads(); if (!ready) { const e = camera.position.x, n = -camera.position.z; let i = 0; for (const h of all) { if (map.done.has(h) || Math.hypot(h.e - e, h.n - n) > NEAR) continue; map.done.add(h); map.light({ e: h.e, n: h.n, y: h.y, I: 125 * h.k, c: h.warm ? [1, 0.6, 0.27] : [0.77, 0.86, 1], R: 38 }); if (++i % 4 === 0) yield null; } map.publish(); ready = true; wait = 0; yield null; }
    yield* map.add(all);
  };
  return () => {
    if (on && LAMPLIGHT.map.value !== map.tex) show(map); // another map has just let go or come forward
    if (wait-- > 0) return; wait = 20; const e = camera.position.x, n = -camera.position.z, m = on ? 8 : 0, here = e < BOX[1] - 40 && n > BOX[2] - 60 && n < (e < -585 ? -1351 : FROM) + m, // Bunder Road and the market streets belong to westLight
      stand = e > STAND[0] - 8 && e < STAND[1] - 32 && n > STAND[2] - 8 && n < STAND[3]; // standLight holds on to this much; it takes over from what lies there and gives it back
    if (here && !stand && !map && AIR.night.value > 0.02) { const now = LAMPLIGHT.map.value, box = LAMPLIGHT.box.value.clone(); map = new LampMap({ box: BOX, ground, walls: walls.filter((b) => b.p.some((p) => p[1] < BOX[3] && p[0] < BOX[1])), cell: 1 }); LAMPLIGHT.map.value = now; LAMPLIGHT.box.value.copy(box); }
    if (stand) { on = false; return; } if (!map) return; if (on && !(here && ready) && LAMPLIGHT.map.value === map.tex) show(main); /* southLight or westLight puts its own there with the next picture */ on = here && ready; if (on && LAMPLIGHT.map.value !== map.tex) show(map);
    const k = SHINING.length * 1000 + heads().length; if (here && !ready && seen < 0) { seen = 0; bg.add('lamplight', fill()); bg.jobs.unshift(bg.jobs.pop()); /* before everything else, as at Hampankatta */ } else if (here && ready && k !== seen && !bg.busy) { seen = k; bg.add('lamplight', fill()); }
  };
}
