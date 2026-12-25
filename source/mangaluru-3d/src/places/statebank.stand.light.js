// Lamplight round the bus stand, Rao Circle and Bunder Road: a light map of its own, made the first time somebody is there after dark (like hampan.light.js, which ends at n = -1290 and e = -660). For computers.
// It lies over the map of Hampankatta: whoever is inside BOX sees this one. Call it after the call of southLight, for the last one to speak decides.
import { LampMap, SHINING } from '../lampmap.js';
import { LAMPLIGHT, AIR } from '../reveal.js';
import { groundHeight } from '../terrain.js';
import { AXES, STALLS, FISH, YARD, CIRCLE, SOUTH } from './statebank.stand.data.js';

export const BOX = [-1000, -620, -1580, -1180];
/** High masts, about as bright as five street lamps (estimated), and small lamps under the roofs, without a pole of their own: tubes of the bus stand, bulbs of the fish market and of the open stalls. k = part of a street lamp. That they burn is seen for the stalls (film of 29 August 2025), for the stand estimated. */
const small = () => { const L = [], add = (e, n, up, k) => L.push({ e, n, y: groundHeight(e, n) + up, k, warm: false }), on = (A, B, t) => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]; for (const [A, B] of AXES) for (let i = 0; i < 7; i++) add(...on(A, B, (i + 0.5) / 7), 4.6, 0.3); for (let i = 0; i < FISH.halls; i++) add(...on(FISH.a, FISH.b, (i + 0.5) / FISH.halls), 3.2, 0.3); STALLS.forEach((s) => { if (s.kind !== 'closed') add(s.e, s.n, 2.1, 0.12); }); for (const [e, n, H] of [...YARD.masts, CIRCLE.mast, SOUTH.mast]) add(e, n, H, 4.5); add(CIRCLE.petrol[0], CIRCLE.petrol[1], 4.8, 0.9); return L; };
/** o: {heads(): every lamp, camera, bg, ground, walls}. Returns what to call once a picture. */
export function standLight({ heads, camera, bg, ground, walls }) {
  let map = null, on = false, seen = -1, back = null, own = []; const V = LAMPLIGHT, put = (m) => { V.map.value = m.tex; V.box.value.set(m.e0, -m.n1, 1 / (m.W * m.cell), 1 / (m.H * m.cell)); };
  return () => {
    const e = camera.position.x, n = -camera.position.z, m = on ? -6 : 6, here = e > BOX[0] + m && e < BOX[1] - 40 - m && n > BOX[2] + m && n < BOX[3] - 12 - m;
    if (here && !map && AIR.night.value > 0.02) { const was = { tex: V.map.value, box: V.box.value.clone() }; own = small(); map = new LampMap({ box: BOX, ground, walls: walls.filter((b) => b.p.some((p) => p[0] < BOX[1] && p[1] < BOX[3])), cell: 1 }); V.map.value = was.tex; V.box.value.copy(was.box); }
    if (!map) return; if (!here) { if (on) { on = false; if (back && V.map.value === map.tex) { V.map.value = back.tex; V.box.value.copy(back.box); } } return; }
    if (V.map.value !== map.tex) { back = { tex: V.map.value, box: V.box.value.clone() }; put(map); } on = true; // what lay there before comes back on the way out
    const k = SHINING.length * 1000 + heads().length; if (k !== seen && !bg.busy) { seen = k; bg.add('lamplight', map.add([...heads(), ...own])); }
  };
}
