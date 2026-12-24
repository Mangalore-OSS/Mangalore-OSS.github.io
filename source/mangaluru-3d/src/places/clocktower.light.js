// Light after dark round the clock tower, besides the street lamps of clocktower.data.js. Pure numbers; every surface gets it through the light map of the south (hampan.light.js reaches down to n = -1290), so not one real light is added.
// The junction is made the way Hampankatta is: ornate lamps, plain ones, one high mast. How strong the ornate ones are, against KS Rao Road by City Centre: at the foot of this file.
// The numbers are ESTIMATED. What they give was held against the lines of a night film (https://www.youtube.com/watch?v=v--gZPzMwf0, 14:20 to 16:35, looked at on 24 December 2026, festival lights left out; survey/statebank/s16): lamps cool white in pairs every 25 to 30 m, road dark grey between them, tower small and lit. Whether the light on the tower is warm the lines do not say.
// k = strength in street lamps (1 = one cool white lamp), so these are not counted as street lamps; `drawn`: the thing that shines is modelled elsewhere. Phones get none.
import { LEAN } from '../lean.js';

const T = { e: -522.4, n: -1151.9, turn: 122, half: 2.6 };
/** Warm floodlight up one side of the tower: a sheet before the wall that brightens what is behind it (src/env.js, washes). i: side, 0 looks to 122 degrees. */
const flood = (i) => { const a = (T.turn + i * 90) * Math.PI / 180, f = [Math.sin(a), Math.cos(a)], r = [-f[1], f[0]], p = (x) => [T.e + f[0] * T.half + r[0] * x, T.n + f[1] * T.half + r[1] * x]; return { e: T.e + f[0] * 4, n: T.n + f[1] * 4, H: 0, arm: T.turn + i * 90, drawn: true, wash: { g: [T.e + f[0] * 9, T.n + f[1] * 9], a: p(-2.55), b: p(2.55), y: [0.9, 9.2], k: 0.42, warm: true, up: true, off: 0.5 }, basis: 'estimated' }; };
/** Tubes under the sheets: [e, n, height over the ground, strength]. The tubes themselves are drawn in clocktower.street.js and clocktower.fronts.js. */
export const TUBES = [[-586.6, -1197.2, 2, 0.28], [-594.2, -1202.8, 2, 0.28], [-631.2, -1192.4, 2.1, 0.28], [-635.8, -1195.4, 2.1, 0.28], [-493.4, -1074.2, 2.4, 0.3], [-512.4, -1109.4, 2.4, 0.3], [-524.6, -1118.4, 2.5, 0.26]];
/** Ring of floods on the high mast: three lights for its six lamps, 0.95 m from the post, together 3.3 street lamps. */
const mast = [0, 120, 240].map((arm) => { const a = arm * Math.PI / 180; return { e: +(-516.4 - Math.sin(a) * 0.6).toFixed(2), n: +(-1143.3 - Math.cos(a) * 0.6).toFixed(2), H: 9.45, arm, k: 1.1, shine: 0.6, halo: 0.8, drawn: true, basis: 'estimated' }; });
export const LIGHTS = LEAN.on ? [] : [0, 1, 2, 3].map(flood).concat(mast, TUBES.map(([e, n, H, k]) => ({ e, n: n - 1.55, H, arm: 0, /* the light sits 1.55 m along the arm, src/env.js */ k, shine: 0.25, halo: 0.35, drawn: true, basis: 'estimated' })));
/** The ornate lamps on the divider carry two heads across the road, each as strong as one head of the lamps of KS Rao Road by City Centre. The record in `lamps` holds the head over the south-east side; this gives the other one.
 *  Light on the road without boards, mean and darkest tenth: KS Rao Road 2.7 and 1.6, here 2.0 to 2.4 and 0.7 to 1.2, because this road is almost twice as wide and its posts stand as far apart. Tried half as strong again (24 December 2026): beside the lamps the road
 *  turns nearly white, against the night film, where it is dark grey (s16, "What holds for the whole way"). So it stays. The film gives no number: ESTIMATED. */
export const across = (l) => (LEAN.on ? [] : [{ e: l.e, n: l.n, H: l.H, arm: l.arm + 180, k: l.k, drawn: true, basis: l.basis }]);
