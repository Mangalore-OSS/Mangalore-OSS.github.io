// Outlines of the trees round the mall on Mangaladevi Temple Road. No picture settles a species; what each one looked like is written in survey/statebank/s21-mall-front.jsonl. They join the outlines of src/places/jyoti.trees.js.
import { SHAPES } from './jyoti.trees.js';

const ring = (n, r, y, w, h, turn = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283 + turn; return [+(Math.cos(a) * r).toFixed(2), +(y + (i % 3) * 0.3 - 0.3).toFixed(2), +(Math.sin(a) * r).toFixed(2), w, h]; });
Object.assign(SHAPES, {
  /** Young tree at the north end of the divider: thin stem, light feathery leaves; its pale yellow flower heads are drawn in statebank.mall.street.js. */
  mallyoung: { thin: true, r: 0.09, fork: 2, leaf: 'fine', size: 0.95, density: 2.6, twigs: 7, tone: 1.3, bark: '#8d8171', crown: [[0, 5.7, 0, 1.5, 1.1], ...ring(4, 1.5, 4.7, 1.2, 0.8, 0.4)] },
  /** Feathery trees of 8 to 10 m on the divider: slender, crown open, sky seen through it. */
  mallfeather: { thin: true, r: 0.17, fork: 3.6, leaf: 'fine', size: 1.2, density: 2.7, twigs: 8, tone: 1.15, bark: '#837767', crown: [[0, 8.6, 0, 2, 1.6], ...ring(5, 1.9, 7, 1.7, 1.2), ...ring(4, 1.2, 5.6, 1.4, 0.9, 0.8)] },
  /** Large round tree with dark leaves, trunk close to the kerb. */
  mallround: { r: 0.36, fork: 3.2, leaf: 'broad', size: 1.05, density: 4.4, twigs: 9, tone: 0.62, bark: '#77695a', crown: [[0, 8.6, 0, 3.2, 2.5], ...ring(6, 2.9, 6.6, 2.5, 2.1), ...ring(4, 1.6, 5.2, 2.2, 1.5, 0.6)] },
  /** Thin grey trunk, 6 to 8 m, a small loose crown at the top. */
  mallthin: { thin: true, r: 0.12, fork: 3.4, leaf: 'broad', size: 0.9, density: 2.6, twigs: 7, tone: 0.95, bark: '#9a9285', crown: [[0, 6.4, 0, 1.4, 1.1], ...ring(4, 1.3, 5.2, 1.2, 0.8, 0.3)] },
  /** The one that stood nearly bare in May. */
  mallbare: { thin: true, r: 0.13, fork: 3, leaf: 'broad', size: 0.75, density: 0.4, twigs: 15, tone: 0.95, bark: '#9b9488', crown: [[0, 6.3, 0, 1.5, 1.2], ...ring(4, 1.4, 5, 1.2, 0.9, 0.5)] },
  /** Wider than high, three stems from a metre up, long narrow light green leaves in tufts at the ends of the branches; the strip before the middle of the mall. */
  mallumbrella: { r: 0.13, fork: 1.3, leaf: 'fine', size: 1.05, density: 4.6, twigs: 12, tone: 1.2, bark: '#5b4a3a', crown: [[0, 4.4, 0, 1.7, 0.9], ...ring(6, 1.8, 3.6, 1.35, 0.85), ...ring(5, 2.5, 2.9, 0.9, 0.6, 0.5)] },
  /** The very large tree behind the curved wall: branches almost level, leaves in flat layers, sky between them. */
  mallspread: { r: 0.62, fork: 3.4, leaf: 'fine', size: 1.35, density: 4.6, twigs: 10, tone: 0.95, bark: '#5d5347', crown: [[0, 13.2, 0, 4.4, 1.9], ...ring(7, 5.4, 11.2, 3.6, 1.6), ...ring(6, 7.6, 8.4, 3, 1.3, 0.5), ...ring(5, 4.2, 7.4, 2.8, 1.2, 0.2)] },
  /** Full of yellow flower clusters, which are drawn in statebank.mall.street.js. */
  mallyellow: { thin: true, r: 0.14, fork: 2.4, leaf: 'fine', size: 1, density: 2.4, twigs: 8, tone: 1.2, bark: '#8a7e6e', crown: [[0, 5.2, 0, 1.7, 1.1], ...ring(5, 1.6, 4.2, 1.3, 0.9, 0.2)] },
});
