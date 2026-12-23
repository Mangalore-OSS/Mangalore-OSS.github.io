// City Centre mall: the escalators, drawn standing still. Seven pairs, one above the other in the two wells. MEASURED: width of a pair and black steps between steel and glass (A, B, W 4:12); ESTIMATED: slope 30 degrees, the usual one, and that the upper ones stand exactly above the lower.
import { ESC, DAIS } from './citycentre.in.data.js';
import { level } from './citycentre.levels.js';
import { floor, hexa, C } from './citycentre.kit.js';
import { PAIRS } from './citycentre.ways.js';

export function* escalators(k) {
  for (const p of PAIRS) { floor(k); const end = k.open('escalator', { name: `escalator.${p.floor}.${p.x < 29.6 ? 'west' : 'east'}` }), W = ESC.wide, x0 = p.x - W / 2, lane = 0.98, L = [x0 + 0.3, x0 + W - 0.3 - lane], n = Math.round((p.y1 - p.y0) / 0.2), d = (p.b - p.a) / n, r = (p.y1 - p.y0) / n;
    const slope = (x, w, lo, hi, mat, c, e = 0) => hexa(k, mat, [[x, p.y0 + lo, -p.a + e], [x + w, p.y0 + lo, -p.a + e], [x + w, p.y0 + hi, -p.a + e], [x, p.y0 + hi, -p.a + e]], [[x, p.y1 + lo, -p.b], [x + w, p.y1 + lo, -p.b], [x + w, p.y1 + hi, -p.b], [x, p.y1 + hi, -p.b]], c);
    for (const x of L) { for (let i = 0; i < n; i++) { k.box('ccgloss', x, p.y0 + r * i - 0.12, -(p.a + d * (i + 1)), lane, r + 0.12, d, '#232427'); k.box('ccwall', x, p.y0 + r * (i + 1) - 0.004, -(p.a + d * i) - 0.03, lane, 0.008, 0.03, '#b79a45'); } for (const [a, b, y] of [[p.u0, p.a, p.y0], [p.b, p.u1, p.y1]]) { k.box('ccsteel', x, y - 0.06, -b, lane, 0.075, b - a, '#6f7376'); k.box('ccgloss', x, y + 0.004, y === p.y0 ? -b : -a - 0.35, lane, 0.014, 0.35, '#2a2b2e'); } }
    // truss below, steel skirts, panes, black handrails that turn round at the ends
    slope(x0, W, -0.72, -0.12, 'ccgloss', '#b9b6b0'); for (const x of [x0, L[0] + lane, L[1] - 0.18, x0 + W - 0.3]) { const w = x === x0 || x === x0 + W - 0.3 ? 0.3 : 0.18; slope(x, w, -0.2, 0.28, 'ccsteel', '#9ea3a6'); for (const [a, b, y] of [[p.u0 - 0.1, p.a, p.y0], [p.b, p.u1 + 0.1, p.y1]]) k.box('ccsteel', x, y - 0.05, -b, w, 0.33, b - a, '#9ea3a6'); }
    for (const x of [L[0] - 0.07, L[0] + lane + 0.07, L[1] - 0.07, L[1] + lane + 0.07]) { slope(x - 0.006, 0.012, 0.28, 0.93, 'ccpane', '#9fb9b4'); for (const [a, b, y] of [[p.u0, p.a, p.y0], [p.b, p.u1, p.y1]]) k.box('ccpane', x - 0.006, y + 0.28, -b, 0.012, 0.65, b - a, '#9fb9b4');
      const Y = 0.96, turn = (u, y, s) => Array.from({ length: 7 }, (_, i) => { const a = Math.PI * i / 6; return [x, y + Y - 0.36 + Math.cos(a) * 0.36, -(u + s * Math.sin(a) * 0.36)]; }), P = [...turn(p.u0, p.y0, -1).reverse(), [x, p.y0 + Y, -p.a], [x, p.y1 + Y, -p.b], ...turn(p.u1, p.y1, 1)]; for (let i = 1; i < P.length; i++) k.tube('ccgloss', [P[i - 1], P[i]], 0.038, '#141416', 6); }
    end(); yield null; }
  void C;
}
