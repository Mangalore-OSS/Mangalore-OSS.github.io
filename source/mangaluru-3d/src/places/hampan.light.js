// Lamplight round Hampankatta and the clock tower. The light map of the open route (src/main.js) ends at n = -680; this one goes on from there and is made the first time somebody is there after dark, like the one along MG Road (mgroad.light.js). For computers.
// The two lie over each other by 260 m, and the change comes in the middle of that, so that from there the street ahead is lit both ways. Every lamp is worked out in both, so nothing changes to the eye.
// How bright: the lamps are as strong as those of KS Rao Road by City Centre (lampmap.js), the two high masts by eye. ESTIMATED as numbers. Held against the lines of a night film (https://www.youtube.com/watch?v=v--gZPzMwf0, 12:45 to 16:35, looked at on 24 December 2026; survey/statebank/s16): small cool white lamps in pairs, road dark grey and readable, nothing orange, walls above the shops nearly black.
import { LampMap, SHINING } from '../lampmap.js';
import { LAMPLIGHT, AIR } from '../reveal.js';

const BOX = [-660, -40, -1290, -420], TURN = -560; // down to the clock tower and Gandhi Park; TURN: south of it this map shines
/** Ground that a place of its own lifts when it stands (Lobo Prabhu Court with the hill road before it): measured anew whenever lamps or boards were added. */
const LIFTED = [-240, -40, -640, -440];
/** o: {main: the other LampMap, heads(): every lamp, camera, bg, ground, walls}. Returns what to call once a picture. */
export function southLight({ main, heads, camera, bg, ground, walls }) {
  let map = null, on = false, ready = false, seen = -1, wait = 0; const show = (m) => { LAMPLIGHT.map.value = m.tex; LAMPLIGHT.box.value.set(m.e0, -m.n1, 1 / (m.W * m.cell), 1 / (m.H * m.cell)); };
  /** First the lamps round whoever looks, and the light is on; then all the others and the boards. Before, the street stayed black until the last board far away had been worked out. */
  const fill = function* () {
    const all = heads(), e = camera.position.x, n = -camera.position.z; if (ready || n > LIFTED[2] - 210) yield* map.level(LIFTED, ground); // further south no lamp of the first round reaches that ground: it can wait
    if (!ready) { let i = 0; for (const h of all) { if (map.done.has(h) || Math.hypot(h.e - e, h.n - n) > 170) continue; map.done.add(h); map.light({ e: h.e, n: h.n, y: h.y, I: 125 * h.k, c: h.warm ? [1, 0.6, 0.27] : [0.77, 0.86, 1], R: 38 }); if (++i % 4 === 0) yield null; } map.publish(); ready = true; wait = 0; yield null; if (n <= LIFTED[2] - 210) yield* map.level(LIFTED, ground); }
    yield* map.add(all); ready = true;
  };
  return () => {
    if (on && LAMPLIGHT.map.value !== map.tex) show(map); // the maps of State Bank lie over this one; it is back as soon as they let go
    if (wait-- > 0) return; wait = 20; const e = camera.position.x, n = -camera.position.z, m = on ? 0 : 12, here = n < TURN - m && n > BOX[2] - 60 && e > BOX[0] - 60 && e < BOX[1] + 40;
    if (here && !map && AIR.night.value > 0.02) { map = new LampMap({ box: BOX, ground, walls: walls.filter((b) => b.p.some((p) => p[1] < BOX[3])), cell: 1 }); show(main); }
    if (!map) return; if (here !== on && (!here || ready)) { on = here; show(on ? map : main); } // only once its lamps are in it: before that the street would go dark for a moment
    const k = SHINING.length * 1000 + heads().length; if (here && !ready && seen < 0) { seen = 0; bg.add('lamplight', fill()); bg.jobs.unshift(bg.jobs.pop()); /* the first time before everything else, also before the job under way, which goes on afterwards: with the people before it the road lay black beside its burning lamps for seconds */ } else if (here && k !== seen && !bg.busy) { seen = k; bg.add('lamplight', fill()); }
  };
}
