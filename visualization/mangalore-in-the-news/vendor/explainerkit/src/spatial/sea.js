// An open sea as a sum of Gerstner waves: each wave lifts the surface and also pushes it sideways toward its crests,
// so crests sharpen and troughs flatten the way real swell does. The model is a pure function of position and time,
// so a renderer can draw the surface from it and a story can float a boat on exactly the same waves, at any time.
// The Three kit evaluates the same sum on the GPU from `uniforms()`.
import { assert, number, options } from '../core/validate.js';
import { randomAt, seedValue } from '../noise/vector.js';

export const MAX_WAVES = 8;
const GRAVITY = 9.81;

/**
 * Build a sea. Options: seed, swell (height of the largest wave from its middle to its crest, in world units),
 * wavelength (of the largest wave), direction (radians, the way the waves travel, 0 = toward +x), spread (radians of
 * directional scatter), choppiness (0–1, how sharp the crests are), count (waves, 1–8), speed (time scale), level (the
 * height of the calm surface). Returns {waves, level, displacement(x, z, t), height(x, z, t), normal(x, z, t),
 * foam(x, z, t), uniforms()}.
 */
export function seaWaves(spec = {}) {
  options(
    spec,
    ['seed', 'swell', 'wavelength', 'direction', 'spread', 'choppiness', 'count', 'speed', 'level'],
    'seaWaves',
  );
  const seed = seedValue(spec.seed ?? 1),
    swell = number(spec.swell ?? 0.6, 'swell', 0, 1e4),
    wavelength = number(spec.wavelength ?? 24, 'wavelength', 1e-3, 1e5),
    direction = number(spec.direction ?? 0, 'direction', -100, 100),
    spread = number(spec.spread ?? 0.9, 'spread', 0, Math.PI),
    choppiness = number(spec.choppiness ?? 0.55, 'choppiness', 0, 1),
    count = number(spec.count ?? 6, 'count', 1, MAX_WAVES),
    speed = number(spec.speed ?? 1, 'speed', 0, 100),
    level = number(spec.level ?? 0, 'level', -1e5, 1e5);
  assert(Number.isInteger(count), 'INVALID_SEA', 'count is a whole number of waves from 1 to 8.');
  const waves = [];
  for (let i = 0; i < count; i++) {
    const L = wavelength * 0.63 ** i * (0.85 + 0.3 * randomAt(seed, i, 0));
    const angle = direction + (randomAt(seed, i, 1) - 0.5) * spread * (i === 0 ? 0.3 : 1);
    const k = (2 * Math.PI) / L;
    const amplitude = swell * (L / wavelength) ** 0.9;
    waves.push({
      dx: Math.cos(angle),
      dz: Math.sin(angle),
      k,
      amplitude,
      omega: Math.sqrt(GRAVITY * k) * speed,
      phase: randomAt(seed, i, 2) * Math.PI * 2,
      q: 0,
    });
  }
  // Steepness per wave, shared so that the sum of q·k·A stays below 1 and crests never fold over themselves.
  const totalKA = waves.reduce((s, w) => s + w.k * w.amplitude, 0) || 1;
  for (const w of waves) w.q = (choppiness * 0.9) / totalKA;
  waves.forEach(Object.freeze);
  Object.freeze(waves);

  function check(x, z, t) {
    number(x, 'sea x', -1e7, 1e7);
    number(z, 'sea z', -1e7, 1e7);
    number(t, 'sea time', 0, 86400);
  }
  // Displacement of the calm-surface point (x, z).
  function shift(x, z, t) {
    let ox = 0,
      oy = 0,
      oz = 0;
    for (const w of waves) {
      const theta = w.k * (w.dx * x + w.dz * z) - w.omega * t + w.phase,
        c = Math.cos(theta),
        s = Math.sin(theta);
      ox += w.q * w.amplitude * w.dx * c;
      oz += w.q * w.amplitude * w.dz * c;
      oy += w.amplitude * s;
    }
    return [ox, oy, oz];
  }
  // The calm-surface point whose displaced position lies above (x, z): a few fixed-point steps converge because
  // the sideways push is less than the wave spacing.
  function source(x, z, t) {
    let px = x,
      pz = z;
    for (let i = 0; i < 4; i++) {
      const [ox, , oz] = shift(px, pz, t);
      px = x - ox;
      pz = z - oz;
    }
    return [px, pz];
  }
  function normalAt(px, pz, t) {
    let nx = 0,
      ny = 1,
      nz = 0;
    for (const w of waves) {
      const theta = w.k * (w.dx * px + w.dz * pz) - w.omega * t + w.phase,
        c = Math.cos(theta),
        s = Math.sin(theta),
        wa = w.k * w.amplitude;
      nx -= w.dx * wa * c;
      nz -= w.dz * wa * c;
      ny -= w.q * wa * s;
    }
    const l = Math.hypot(nx, ny, nz) || 1;
    return [nx / l, ny / l, nz / l];
  }
  return Object.freeze({
    seed,
    level,
    waves,
    /** The displaced position [x, y, z] of the calm-surface point (x, level, z) at time t. */
    displacement(x, z, t = 0) {
      check(x, z, t);
      const [ox, oy, oz] = shift(x, z, t);
      return [x + ox, level + oy, z + oz];
    },
    /** Height of the water surface above the world point (x, z) at time t, for floating things on it. */
    height(x, z, t = 0) {
      check(x, z, t);
      const [px, pz] = source(x, z, t);
      return level + shift(px, pz, t)[1];
    },
    /** Unit normal of the surface above (x, z) at time t, for tilting a floating object with the waves. */
    normal(x, z, t = 0) {
      check(x, z, t);
      const [px, pz] = source(x, z, t);
      return normalAt(px, pz, t);
    },
    /** Whitecap amount from 0 to 1 above (x, z): where crests are pinched sharpest. */
    foam(x, z, t = 0) {
      check(x, z, t);
      const [px, pz] = source(x, z, t);
      let pinch = 0;
      for (const w of waves) {
        const theta = w.k * (w.dx * px + w.dz * pz) - w.omega * t + w.phase;
        pinch += w.q * w.k * w.amplitude * Math.sin(theta);
      }
      const u = Math.max(0, Math.min(1, (pinch / (choppiness * 0.9 || 1) - 0.55) / 0.45));
      return u * u * (3 - 2 * u);
    },
    /** The waves packed for a shader: two vec4 per wave, [dx, dz, k, amplitude] and [omega, phase, q, 0]. */
    uniforms() {
      const data = new Float32Array(MAX_WAVES * 8);
      waves.forEach((w, i) => data.set([w.dx, w.dz, w.k, w.amplitude, w.omega, w.phase, w.q, 0], i * 8));
      return { count: waves.length, data, choppiness };
    },
  });
}
