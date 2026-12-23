// Lobo Prabhu Court: things that stand on it more than once.
import * as THREE from 'three';
import { turned } from './lobo.kit.js';
export { ac, pot, win, slope, tank } from '../route/parts.js';
/** Round white water tank with a stepped lid. */
export const turnedTank = (k, x, y, z, r, h) => { turned(k, 'paint', x, y, z, [[0.01, 0], [r, 0.02], [r, h * 0.8], [r * 0.86, h * 0.9], [r * 0.32, h], [r * 0.32, h * 1.08], [0.01, h * 1.08]], '#dcdcd6', 20); for (let i = 1; i < 5; i++) { const g = new THREE.TorusGeometry(r + 0.01, 0.022, 5, 20); g.rotateX(Math.PI / 2); g.translate(x, y + h * 0.16 * i, z); k.add('paint', g, '#cfcfc8'); } };
