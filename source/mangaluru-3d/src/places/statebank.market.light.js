// Lamplight round State Bank: Market Road west of the clock tower, Central Market Road, Bibi Alabi Road and the ground. Round the bus stand statebank.stand.light.js lays its own map; this one leaves that place alone. The light map of Hampankatta (hampan.light.js) ends at e = -660, in the middle of the market streets; west of it lamps and lit shops would throw no light on the ground. Made the first time somebody is there after dark. For computers.
import { LampMap, SHINING } from '../lampmap.js';
import { LAMPLIGHT, AIR } from '../reveal.js';
import { BOX as STAND } from './statebank.stand.light.js';
import { bulbs } from './statebank.market.stalls.js';

const BOX = [-960, -430, -1680, -880];
/** o: {heads(): every lamp, camera, bg, ground, walls}. Returns what to call once a picture, after northLight and southLight and before standLight: it lays its own map over theirs and gives back whichever they had shown. */
export function westLight({ heads, camera, bg, ground, walls }) {
  let map = null, on = false, seen = -1, wait = 0, mineToDo = false; const theirs = { tex: null, box: LAMPLIGHT.box.value.clone() };
  const keep = () => { if (LAMPLIGHT.map.value === map?.tex) return; theirs.tex = LAMPLIGHT.map.value; theirs.box.copy(LAMPLIGHT.box.value); }, back = () => { LAMPLIGHT.map.value = theirs.tex; LAMPLIGHT.box.value.copy(theirs.box); };
  const mine = () => { LAMPLIGHT.map.value = map.tex; LAMPLIGHT.box.value.set(map.e0, -map.n1, 1 / (map.W * map.cell), 1 / (map.H * map.cell)); };
  const stand = (e, n, m) => e > STAND[0] + 6 + m && e < STAND[1] - 46 - m && n > STAND[2] + 6 + m && n < STAND[3] - 18 - m;
  return () => {
    if (on && LAMPLIGHT.map.value !== map.tex) { keep(); mine(); } // another map has just come forward
    if (wait-- > 0) return; wait = 20; const e = camera.position.x, n = -camera.position.z, m = on ? 12 : 0, here = e < -585 + m && e > BOX[0] - 60 && n < -900 + m && n > BOX[2] - 60 && !stand(e, n, on ? 4 : -4); // both maps know the ground 75 m to either side of the change
    if (here && !map && AIR.night.value > 0.02) { keep(); map = new LampMap({ box: BOX, ground, walls: walls.filter((b) => b.p.some((p) => p[0] < BOX[1] && p[1] < BOX[3])), cell: 1 }); back(); }
    if (!map) return; if (here !== on) { on = here; if (on) { keep(); mine(); } else back(); }
    const k = SHINING.length * 1000 + heads().length; if (on && k !== seen && !mineToDo) { seen = k; mineToDo = true; bg.add('lamplight west', map.add([...heads(), ...bulbs(ground)]), { end: () => { mineToDo = false; } }); } // lines up behind the other work: near a street that has just been loaded the queue is hardly ever empty
  };
}
