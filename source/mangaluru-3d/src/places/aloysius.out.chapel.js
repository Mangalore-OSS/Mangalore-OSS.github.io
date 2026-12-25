// The chapel's five-sided east end and the short piece of its north side behind the school.
// ESTIMATED: the outline and the eaves are measured from above, everything on these walls continues what the south side shows: plinth, two string courses, corner strips, tall windows with a round head.
import { world, campusHeight } from './aloysius.data.js';
import { OUTLINE, FLOOR } from './aloysius.chapel.frame.js';
import { WALL } from './aloysius.chapel.body.js';
import { wallOn, win, pipe, foot, ledge } from './aloysius.out.kit.js';

const DEEP = '#8fb6c4', CREAM = '#ece6d6', PALE = '#bcd8df', EAVE = 9.3;
export function* eastEnd({ kb: k }) {
  const P = [...OUTLINE.slice(2), [118.7, 12.7]], low = (p) => campusHeight(...world(...p)) - FLOOR;
  for (let i = 0; i + 1 < P.length; i++) {
    const [a, b] = [P[i], P[i + 1]], L = wallOn(k, a, b, FLOOR), g = Math.min(low(a), low(b)), short = L < 3, y0 = Math.max(g + 0.9, 0.98);
    foot(k, 0, L, g - 0.8, Math.max(g + 0.35, -0.2), '#9cc0cc'); if (g < 0) ledge(k, 0, L, 0.22, { h: 0.12, d: 0.17, c: WALL }); ledge(k, 0, L, 5.26, { h: 0.14, d: 0.2, c: CREAM }); ledge(k, 0, L, EAVE - 0.3, { h: 0.2, d: 0.14, c: PALE });
    for (const x of [0, L - 0.36]) k.box('plaster', x, g - 0.6, 0, 0.36, EAVE - g + 0.4, 0.14, PALE);
    if (short) continue; const c = L / 2; // the middle one stands behind the altar: only its upper window
    if (i !== 1 && i !== 4) win(k, c - 0.65, y0, 1.3, 2.3, { nx: 2, arch: true, frame: '#f3f2ec', glass: '#4a5257', rim: CREAM, wall: DEEP });
    if (i !== 1) win(k, c - 0.6, 6.05, 1.2, 2.4, { nx: 2, arch: true, frame: '#f3f2ec', glass: '#39444c', rim: CREAM, wall: DEEP }); else k.box('plaster', c - 0.6, 6.05, 0, 1.2, 2.2, 0.05, DEEP);
    if (i % 2 === 0) pipe(k, 0.55, g, EAVE - 0.4, { c: '#a5bcc6' }); yield null;
  }
}
