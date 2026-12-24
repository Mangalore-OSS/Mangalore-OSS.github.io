// Lamplight round Hampankatta and the clock tower. The light map of the open route (src/main.js) ends at n = -680; this one goes on from there and is made the first time somebody is there after dark, like the one along MG Road (mgroad.light.js). For computers.
import { LampMap, SHINING } from '../lampmap.js';
import { LAMPLIGHT, AIR } from '../reveal.js';

const BOX = [-660, -60, -1290, -590]; // down to the clock tower and Gandhi Park
/** o: {main: the other LampMap, heads(): every lamp, camera, bg, ground, walls}. Returns what to call once a picture. */
export function southLight({ main, heads, camera, bg, ground, walls }) {
  let map = null, on = false, seen = -1, wait = 0; const show = (m) => { LAMPLIGHT.map.value = m.tex; LAMPLIGHT.box.value.set(m.e0, -m.n1, 1 / (m.W * m.cell), 1 / (m.H * m.cell)); };
  return () => {
    if (wait-- > 0) return; wait = 20; const e = camera.position.x, n = -camera.position.z, m = on ? 0 : 12, here = n < -640 - m && n > BOX[2] - 60 && e > BOX[0] - 60 && e < BOX[1] + 60;
    if (here && !map && AIR.night.value > 0.02) { map = new LampMap({ box: BOX, ground, walls: walls.filter((b) => b.p.some((p) => p[1] < BOX[3])), cell: 1 }); show(main); }
    if (!map) return; if (here !== on) { on = here; show(on ? map : main); }
    const k = SHINING.length * 1000 + heads().length; if (on && k !== seen && !bg.busy) { seen = k; bg.add('lamplight', map.add(heads())); }
  };
}
