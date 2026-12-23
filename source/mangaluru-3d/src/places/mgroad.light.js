// Lamplight along MG Road. The light map of the open route (src/lampmap.js, made in src/main.js) ends 100 m north of PVS Circle, and one map for everything would take too much memory.
// So MG Road has a map of its own, a little coarser, made the first time somebody is there after dark. The two take turns: whichever holds the ground round the camera is the one that shines. For computers.
import { LampMap, SHINING } from '../lampmap.js';
import { LAMPLIGHT, AIR } from '../reveal.js';

const BOX = [-800, -150, -330, 1260], CELL = 1.5;
/** o: {main: the other LampMap, heads(): every lamp, camera, bg, ground, walls}. Returns what to call once a picture. */
export function northLight({ main, heads, camera, bg, ground, walls }) {
  let map = null, on = false, seen = -1, wait = 0; const show = (m) => { LAMPLIGHT.map.value = m.tex; LAMPLIGHT.box.value.set(m.e0, -m.n1, 1 / (m.W * m.cell), 1 / (m.H * m.cell)); };
  return () => {
    if (wait-- > 0) return; wait = 20; const e = camera.position.x, n = -camera.position.z, m = on ? 0 : 14, here = n > -20 + m && e < -285 - m;
    if (here && !map && AIR.night.value > 0.02) { map = new LampMap({ box: BOX, ground, walls: walls.filter((b) => b.p.some((p) => p[0] < BOX[1] && p[1] > BOX[2])), cell: CELL }); show(main); }
    if (!map) return; if (here !== on) { on = here; show(on ? map : main); }
    const k = SHINING.length * 1000 + heads().length; if (on && k !== seen && !bg.busy) { seen = k; bg.add('lamplight', map.add(heads())); }
  };
}
