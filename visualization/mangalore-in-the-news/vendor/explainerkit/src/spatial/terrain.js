// A seeded terrain: a heightfield built from noise, optionally shaped into an island with cliffs and beaches, with
// mountains or volcano cones added where the author places them. The result answers height(x, z) anywhere, so other
// objects can stand on the ground or float on the sea beside it, and it carries a coloured triangle mesh for a
// renderer. Coordinates are world units with y up; the terrain is centred on x = 0, z = 0.
//
// Work is bounded: the grid has at most MAX_TERRAIN_CELLS cells per side and the mesh is built once.
import { assert, number, options } from '../core/validate.js';
import { noiseRaw, seedValue } from '../noise/vector.js';
import { toRGBA } from '../color/space.js';

export const MAX_TERRAIN_CELLS = 1024;
const RESOLUTION = Object.freeze({ draft: 96, standard: 192, high: 320, film: 512 });

/** Ground colours by height and slope, as hex or HSL. Each is mottled a little so large areas are not flat. */
export const TERRAIN_PALETTE = Object.freeze({
  seabed: '#5d6b5f',
  sand: '#d9c7a0',
  grass: '#5f7d45',
  forest: '#3e5a35',
  rock: '#7b7166',
  snow: '#f1f2f0',
});

const smoothstep = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function fractal(x, z, seed, octaves, ridge) {
  let total = 0,
    weight = 1,
    sum = 0,
    f = 1;
  for (let i = 0; i < octaves; i++) {
    const a = 0.5 + i * 1.2,
      c = Math.cos(a),
      s = Math.sin(a);
    const v = noiseRaw((x * c - z * s) * f + i * 17.3, (x * s + z * c) * f, 0, (seed + i) >>> 0);
    total += weight * (ridge ? 1 - Math.abs(v) : v);
    sum += weight;
    weight *= 0.5;
    f *= 2.03;
  }
  return total / sum;
}

function peakSpec(value, i) {
  options(value, ['x', 'z', 'height', 'radius', 'crater', 'sharpness'], `peaks[${i}]`);
  const crater = value.crater === undefined ? null : value.crater;
  if (crater) options(crater, ['radius', 'depth'], `peaks[${i}].crater`);
  return {
    x: number(value.x ?? 0, `peaks[${i}].x`),
    z: number(value.z ?? 0, `peaks[${i}].z`),
    height: number(value.height ?? 20, `peaks[${i}].height`, -1e5, 1e5),
    radius: number(value.radius ?? 30, `peaks[${i}].radius`, 1e-3, 1e6),
    sharpness: number(value.sharpness ?? 1.6, `peaks[${i}].sharpness`, 0.2, 8),
    crater: crater
      ? {
          radius: number(crater.radius ?? 3, 'crater radius', 1e-3, 1e6),
          depth: number(crater.depth ?? 2, 'crater depth', 0, 1e5),
        }
      : null,
  };
}

/**
 * Build a terrain. Options: seed, size (width along x), depth (along z, default size), height (relief of the noise),
 * seaLevel, island (true or {radius, coast}), cliffs (0–1), beach (height band above the sea that flattens into sand),
 * peaks ([{x, z, height, radius, crater: {radius, depth}}]), noise ({scale, octaves, ridged}), snowLine, palette,
 * resolution (cells per side) or quality. Returns {height(x, z), normal(x, z), seaLevel, size, depth, bounds, mesh}.
 */
export function terrain(spec = {}) {
  options(
    spec,
    [
      'seed',
      'size',
      'depth',
      'height',
      'seaLevel',
      'seabed',
      'island',
      'cliffs',
      'beach',
      'peaks',
      'noise',
      'snowLine',
      'palette',
      'resolution',
      'quality',
    ],
    'terrain',
  );
  const seed = seedValue(spec.seed ?? 1),
    size = number(spec.size ?? 200, 'size', 1e-3, 1e6),
    depth = number(spec.depth ?? size, 'depth', 1e-3, 1e6),
    relief = number(spec.height ?? size * 0.12, 'height', 0, 1e5),
    seaLevel = number(spec.seaLevel ?? 0, 'seaLevel', -1e5, 1e5),
    seabed = number(spec.seabed ?? relief * 0.5, 'seabed', 0, 1e5),
    cliffs = number(spec.cliffs ?? 0.3, 'cliffs', 0, 1),
    beach = number(spec.beach ?? relief * 0.04, 'beach', 0, 1e5),
    snowLine = spec.snowLine === undefined ? null : number(spec.snowLine, 'snowLine', -1e5, 1e5);
  const quality = spec.quality ?? 'standard';
  assert(
    Object.hasOwn(RESOLUTION, quality),
    'INVALID_TERRAIN',
    `quality is one of ${Object.keys(RESOLUTION).join(', ')}.`,
  );
  const cells = number(spec.resolution ?? RESOLUTION[quality], 'resolution', 2, MAX_TERRAIN_CELLS);
  assert(Number.isInteger(cells), 'INVALID_TERRAIN', 'resolution is a whole number of cells per side.');
  const noise = spec.noise ?? {};
  options(noise, ['scale', 'octaves', 'ridged'], 'terrain noise');
  const scale = number(noise.scale ?? 3 / Math.max(size, depth), 'noise scale', 1e-8, 1e4),
    octaves = number(noise.octaves ?? 5, 'noise octaves', 1, 8),
    ridged = number(noise.ridged ?? 0.35, 'noise ridged', 0, 1);
  assert(Number.isInteger(octaves), 'INVALID_TERRAIN', 'noise octaves is a whole number.');
  let island = null;
  if (spec.island) {
    const given = spec.island === true ? {} : spec.island;
    options(given, ['radius', 'coast'], 'terrain island');
    island = {
      radius: number(given.radius ?? Math.min(size, depth) * 0.36, 'island radius', 1e-3, 1e6),
      coast: number(given.coast ?? 0.25, 'island coast roughness', 0, 1),
    };
  }
  assert(
    spec.peaks === undefined || (Array.isArray(spec.peaks) && spec.peaks.length <= 64),
    'INVALID_TERRAIN',
    'peaks is a list of at most 64 {x, z, height, radius}.',
  );
  const peaks = (spec.peaks ?? []).map(peakSpec);
  const palette = { ...TERRAIN_PALETTE, ...(spec.palette ?? {}) };
  options(palette, Object.keys(TERRAIN_PALETTE), 'terrain palette');
  const colours = Object.fromEntries(Object.entries(palette).map(([k, v]) => [k, toRGBA(v)]));

  function raw(x, z) {
    const nx = x * scale,
      nz = z * scale;
    const smooth = fractal(nx, nz, seed, octaves, false),
      ridges = fractal(nx * 0.8 + 31, nz * 0.8, (seed + 101) >>> 0, Math.min(octaves, 4), true);
    let h = (smooth * 0.5 + 0.5) * (1 - ridged) + ridges * ridged; // about 0..1
    h *= relief;
    if (island) {
      const angleNoise = fractal(
        Math.atan2(z, x) * 1.3 + 7,
        Math.hypot(x, z) * scale * 0.4,
        (seed + 7) >>> 0,
        3,
        false,
      );
      const d = Math.hypot(x, z) / island.radius + angleNoise * island.coast;
      const mask = 1 - smoothstep(0.55, 1.05, d);
      // Land rises above the sea inside the coast; outside it the seabed falls away.
      h = seaLevel + (h + relief * 0.08) * mask - seabed * (1 - mask);
      const above = h - seaLevel;
      if (above > 0 && cliffs > 0) {
        // Cliffs: lift the land just inside the coast quickly, so the shore is steep.
        const u = Math.min(1, above / Math.max(1e-6, relief * 0.5));
        h = seaLevel + relief * 0.5 * (1 - (1 - u) ** (1 + cliffs * 5)) * (1 - cliffs * 0.35) + above * cliffs * 0.35;
      }
    } else h += seaLevel - relief * 0.35;
    for (const p of peaks) {
      const d = Math.hypot(x - p.x, z - p.z) / p.radius;
      if (d < 1.6) {
        let lift = p.height * Math.max(0, 1 - d) ** p.sharpness;
        lift += p.height * 0.08 * Math.max(0, 1 - d / 1.6) ** 2; // a gentle apron
        if (p.crater) {
          // Inside the crater radius the cone is cut off at the rim height and hollowed into a bowl.
          const r = Math.min(0.95, p.crater.radius / p.radius);
          if (d < r) {
            const rim = p.height * (1 - r) ** p.sharpness + p.height * 0.08 * Math.max(0, 1 - d / 1.6) ** 2;
            lift = rim - p.crater.depth * (1 - (d / r) ** 2);
          }
        }
        h += lift;
      }
    }
    // Beaches: the band just above the sea flattens out.
    if (beach > 0) {
      const a = h - seaLevel;
      if (a > -beach * 0.5 && a < beach)
        h = seaLevel + (a < 0 ? a : a * (0.25 + 0.75 * smoothstep(beach * 0.5, beach, a)));
    }
    return h;
  }

  const width = cells + 1;
  const heights = new Float32Array(width * width);
  const x0 = -size / 2,
    z0 = -depth / 2,
    dx = size / cells,
    dz = depth / cells;
  for (let j = 0; j < width; j++)
    for (let i = 0; i < width; i++) heights[j * width + i] = raw(x0 + i * dx, z0 + j * dz);

  /** Height of the ground at a world point, interpolated from the grid (exact at grid points). */
  function height(x, z) {
    number(x, 'terrain x', -1e7, 1e7);
    number(z, 'terrain z', -1e7, 1e7);
    const fx = Math.max(0, Math.min(cells, (x - x0) / dx)),
      fz = Math.max(0, Math.min(cells, (z - z0) / dz));
    const i = Math.min(cells - 1, Math.floor(fx)),
      j = Math.min(cells - 1, Math.floor(fz)),
      u = fx - i,
      v = fz - j;
    const h00 = heights[j * width + i],
      h10 = heights[j * width + i + 1],
      h01 = heights[(j + 1) * width + i],
      h11 = heights[(j + 1) * width + i + 1];
    return h00 * (1 - u) * (1 - v) + h10 * u * (1 - v) + h01 * (1 - u) * v + h11 * u * v;
  }
  function normal(x, z) {
    const e = Math.min(dx, dz);
    const gx = (height(x + e, z) - height(x - e, z)) / (2 * e),
      gz = (height(x, z + e) - height(x, z - e)) / (2 * e);
    const l = Math.hypot(gx, 1, gz);
    return [-gx / l, 1 / l, -gz / l];
  }

  // Mesh: shared vertices on the grid with smooth normals and colours from height and slope.
  const count = width * width;
  const positions = new Float32Array(count * 3),
    normals = new Float32Array(count * 3),
    uvs = new Float32Array(count * 2),
    colors = new Float32Array(count * 3);
  let min = Infinity,
    max = -Infinity;
  for (let j = 0; j < width; j++)
    for (let i = 0; i < width; i++) {
      const k = j * width + i,
        x = x0 + i * dx,
        z = z0 + j * dz,
        h = heights[k];
      min = Math.min(min, h);
      max = Math.max(max, h);
      const hl = heights[j * width + Math.max(0, i - 1)],
        hr = heights[j * width + Math.min(cells, i + 1)],
        hd = heights[Math.max(0, j - 1) * width + i],
        hu = heights[Math.min(cells, j + 1) * width + i];
      const gx = (hr - hl) / ((Math.min(cells, i + 1) - Math.max(0, i - 1)) * dx),
        gz = (hu - hd) / ((Math.min(cells, j + 1) - Math.max(0, j - 1)) * dz);
      const l = Math.hypot(gx, 1, gz);
      positions.set([x, h, z], k * 3);
      normals.set([-gx / l, 1 / l, -gz / l], k * 3);
      uvs.set([i / cells, j / cells], k * 2);
      const slope = 1 - 1 / l; // 0 flat, towards 1 vertical
      const mottle = noiseRaw(x * 0.21, z * 0.21, 3, seed) * 0.5 + noiseRaw(x * 0.9, z * 0.9, 5, seed) * 0.25;
      const above = h - seaLevel;
      const snow =
        snowLine === null
          ? 0
          : smoothstep(snowLine - relief * 0.05, snowLine + relief * 0.05, h + mottle * relief * 0.04) *
            (1 - smoothstep(0.35, 0.6, slope));
      const sand = above < beach * 1.2 ? 1 - smoothstep(beach * 0.6, beach * 1.4, above + mottle * beach * 0.3) : 0;
      const rock = smoothstep(0.28, 0.5, slope + mottle * 0.06);
      const forest = smoothstep(0.1, 0.45, mottle + 0.25) * (1 - smoothstep(relief * 0.6, relief * 0.9, above));
      let c = colours.grass.slice(0, 3);
      const blend = (target, t) => {
        c = c.map((v, n) => v + (target[n] - v) * t);
      };
      blend(colours.forest, forest * 0.7);
      blend(colours.sand, sand);
      blend(colours.rock, rock);
      if (above < -beach * 0.3) blend(colours.seabed, smoothstep(-beach * 0.3, -beach * 2, above));
      blend(colours.snow, snow);
      const shade = 1 + mottle * 0.12;
      colors.set(
        c.map((v) => Math.max(0, Math.min(1, v * shade))),
        k * 3,
      );
    }
  const indices = new Uint32Array(cells * cells * 6);
  let t = 0;
  for (let j = 0; j < cells; j++)
    for (let i = 0; i < cells; i++) {
      const a = j * width + i,
        b = a + 1,
        c = a + width,
        d = c + 1;
      // Counter-clockwise seen from above (+y), alternating the diagonal to avoid a visible grain.
      if ((i + j) % 2) indices.set([a, c, b, b, c, d], t);
      else indices.set([a, c, d, a, d, b], t);
      t += 6;
    }
  const mesh = Object.freeze({
    kind: 'terrain',
    positions,
    normals,
    uvs,
    indices,
    colors,
    vertexCount: count,
    triangleCount: indices.length / 3,
    bounds: Object.freeze({ min: Object.freeze([x0, min, z0]), max: Object.freeze([x0 + size, max, z0 + depth]) }),
  });
  return Object.freeze({
    seed,
    size,
    depth,
    seaLevel,
    cells,
    heights,
    height,
    normal,
    bounds: mesh.bounds,
    mesh,
  });
}
