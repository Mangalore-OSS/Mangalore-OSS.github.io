// Solid primitives as plain triangle meshes: cone, frustum, cylinder, sphere, torus, capsule, wedge, lathe (a profile
// turned around the y axis), extrude (an outline pushed into a slab), rounded box and a seeded rock. Each mesh is a
// pure function of its options, so the same options always give the same triangles. The meshes do not depend on any
// renderer: the Three kit turns them into BufferGeometry, and the 3D audits read them as triangles.
//
// Every solid rests on y = 0 and is centred on x = 0 and z = 0, with y pointing up, so a group placed at a point
// stands the solid on that point. Normals point outward and triangles wind counter-clockwise seen from outside.
// Work is bounded: segment counts are capped and a mesh has at most MAX_VERTICES vertices.
import { assert, number, options } from '../core/validate.js';
import { noiseRaw, randomAt, seedValue } from '../noise/vector.js';

export const MAX_VERTICES = 400000;
const MAX_PROFILE = 1024;
const MAX_OUTLINE = 2048;

/** Segment counts for each quality level. `standard` is smooth at normal viewing sizes; `draft` is for previews. */
export const SOLID_QUALITY = Object.freeze({
  draft: Object.freeze({ around: 16, along: 8, detail: 2 }),
  standard: Object.freeze({ around: 48, along: 16, detail: 4 }),
  high: Object.freeze({ around: 96, along: 32, detail: 5 }),
  film: Object.freeze({ around: 160, along: 48, detail: 6 }),
});

export const SOLID_KINDS = Object.freeze([
  'cone',
  'frustum',
  'cylinder',
  'sphere',
  'torus',
  'capsule',
  'wedge',
  'lathe',
  'extrude',
  'roundedBox',
  'rock',
]);

function quality(value) {
  const name = value ?? 'standard';
  assert(
    Object.hasOwn(SOLID_QUALITY, name),
    'INVALID_SOLID',
    `quality is one of ${Object.keys(SOLID_QUALITY).join(', ')}, not ${String(name)}.`,
  );
  return SOLID_QUALITY[name];
}
function integer(value, fallback, name, min, max) {
  const v = number(value ?? fallback, name, min, max);
  assert(Number.isInteger(v), 'INVALID_SOLID', `${name} must be a whole number.`);
  return v;
}
function positive(value, fallback, name, max = 1e6) {
  return number(value ?? fallback, name, 1e-6, max);
}

// A growing mesh with shared vertex arrays.
function builder() {
  const p = [],
    n = [],
    uv = [],
    idx = [];
  return {
    p,
    n,
    uv,
    idx,
    vertex(x, y, z, nx, ny, nz, u = 0, v = 0) {
      assert(p.length / 3 < MAX_VERTICES, 'RESOURCE_LIMIT', `A solid may have at most ${MAX_VERTICES} vertices.`);
      p.push(x, y, z);
      n.push(nx, ny, nz);
      uv.push(u, v);
      return p.length / 3 - 1;
    },
    triangle(a, b, c) {
      idx.push(a, b, c);
    },
  };
}

// Fix winding against the vertex normals, rest the mesh on y = 0, and freeze the result.
function finish(kind, b, { rest = true, colors = null } = {}) {
  const positions = new Float32Array(b.p),
    normals = new Float32Array(b.n),
    indices = new Uint32Array(b.idx);
  for (let t = 0; t < indices.length; t += 3) {
    const [i, j, k] = [indices[t] * 3, indices[t + 1] * 3, indices[t + 2] * 3];
    const ux = positions[j] - positions[i],
      uy = positions[j + 1] - positions[i + 1],
      uz = positions[j + 2] - positions[i + 2],
      vx = positions[k] - positions[i],
      vy = positions[k + 1] - positions[i + 1],
      vz = positions[k + 2] - positions[i + 2];
    const cx = uy * vz - uz * vy,
      cy = uz * vx - ux * vz,
      cz = ux * vy - uy * vx;
    const nx = normals[i] + normals[j] + normals[k],
      ny = normals[i + 1] + normals[j + 1] + normals[k + 1],
      nz = normals[i + 2] + normals[j + 2] + normals[k + 2];
    if (cx * nx + cy * ny + cz * nz < 0) {
      indices[t + 1] = k / 3;
      indices[t + 2] = j / 3;
    }
  }
  const min = [Infinity, Infinity, Infinity],
    max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < positions.length; i += 3)
    for (let a = 0; a < 3; a++) {
      min[a] = Math.min(min[a], positions[i + a]);
      max[a] = Math.max(max[a], positions[i + a]);
    }
  if (rest && positions.length) {
    const lift = -min[1];
    for (let i = 1; i < positions.length; i += 3) positions[i] += lift;
    max[1] += lift;
    min[1] = 0;
  }
  return Object.freeze({
    kind,
    positions,
    normals,
    uvs: new Float32Array(b.uv),
    indices,
    colors,
    vertexCount: positions.length / 3,
    triangleCount: indices.length / 3,
    bounds: Object.freeze({ min: Object.freeze(min), max: Object.freeze(max) }),
  });
}

function profilePoints(profile, name) {
  assert(
    Array.isArray(profile) && profile.length >= 2 && profile.length <= MAX_PROFILE,
    'INVALID_SOLID',
    `${name} is a list of 2–${MAX_PROFILE} points [radius, y].`,
  );
  return profile.map((q, i) => {
    const r = Array.isArray(q) ? q[0] : (q?.r ?? q?.x),
      y = Array.isArray(q) ? q[1] : q?.y;
    number(r, `${name}[${i}] radius`, 0, 1e6);
    number(y, `${name}[${i}] y`, -1e6, 1e6);
    return [r, y];
  });
}

// Revolve a profile of [radius, y] points around the y axis. Corners sharper than `crease` radians get separate
// vertices so caps and rims stay crisp, while smooth runs share vertices and averaged normals.
function revolve(b, profile, { segments, closed = false, crease = 0.6, arc = Math.PI * 2 }) {
  const count = profile.length,
    edges = closed ? count : count - 1;
  const edgeNormal = (i) => {
    const [r0, y0] = profile[i],
      [r1, y1] = profile[(i + 1) % count];
    const dr = r1 - r0,
      dy = y1 - y0,
      length = Math.hypot(dr, dy);
    return length > 0 ? [dy / length, -dr / length] : null;
  };
  const normalsOf = [];
  for (let i = 0; i < edges; i++) normalsOf.push(edgeNormal(i));
  // Split the profile into smooth runs at creases.
  const runs = [];
  let run = [];
  for (let i = 0; i < edges; i++) {
    if (!normalsOf[i]) continue;
    const previous = run.length ? normalsOf[run.at(-1)] : null;
    if (previous) {
      const turn = Math.acos(Math.max(-1, Math.min(1, previous[0] * normalsOf[i][0] + previous[1] * normalsOf[i][1])));
      if (turn > crease) {
        runs.push(run);
        run = [];
      }
    }
    run.push(i);
  }
  if (run.length) runs.push(run);
  // A closed profile whose last run joins the first smoothly becomes one run.
  if (closed && runs.length > 1) {
    const a = normalsOf[runs.at(-1).at(-1)],
      c = normalsOf[runs[0][0]];
    if (Math.acos(Math.max(-1, Math.min(1, a[0] * c[0] + a[1] * c[1]))) <= crease)
      runs[0] = [...runs.pop(), ...runs[0]];
  }
  const total =
    profile.reduce((s, q, i) => (i ? s + Math.hypot(q[0] - profile[i - 1][0], q[1] - profile[i - 1][1]) : 0), 0) || 1;
  const full = arc >= Math.PI * 2 - 1e-9;
  for (const edgesOfRun of runs) {
    const smoothClosed = closed && runs.length === 1 && edgesOfRun.length === edges;
    const points = edgesOfRun.map((e) => e).concat(smoothClosed ? [] : [(edgesOfRun.at(-1) + 1) % count]);
    const ring = [];
    let along = 0;
    points.forEach((pi, k) => {
      // Normal at a point: average of its neighbouring edges within this run.
      const before =
          k > 0 || smoothClosed ? normalsOf[edgesOfRun[(k - 1 + edgesOfRun.length) % edgesOfRun.length]] : null,
        after = k < edgesOfRun.length ? normalsOf[edgesOfRun[k]] : null;
      let nr = (before?.[0] ?? 0) + (after?.[0] ?? 0),
        ny = (before?.[1] ?? 0) + (after?.[1] ?? 0);
      const length = Math.hypot(nr, ny) || 1;
      nr /= length;
      ny /= length;
      if (k > 0)
        along += Math.hypot(profile[pi][0] - profile[points[k - 1]][0], profile[pi][1] - profile[points[k - 1]][1]);
      const [r, y] = profile[pi];
      const row = [];
      for (let s = 0; s <= segments; s++) {
        if (full && s === segments) {
          row.push(row[0]);
          continue;
        }
        const phi = (s / segments) * arc,
          sin = Math.sin(phi),
          cos = Math.cos(phi);
        row.push(b.vertex(r * sin, y, r * cos, nr * sin, ny, nr * cos, s / segments, along / total));
      }
      ring.push(row);
    });
    if (smoothClosed) ring.push(ring[0]);
    for (let k = 0; k + 1 < ring.length; k++)
      for (let s = 0; s < segments; s++) {
        const a = ring[k][s],
          c = ring[k + 1][s],
          d = ring[k + 1][s + 1],
          e = ring[k][s + 1];
        b.triangle(a, c, e);
        b.triangle(c, d, e);
      }
  }
}

function lathe(spec, kind = 'lathe') {
  options(spec, ['profile', 'segments', 'closed', 'crease', 'arc', 'quality'], kind);
  const q = quality(spec.quality),
    profile = profilePoints(spec.profile, 'profile'),
    segments = integer(spec.segments, q.around, 'segments', 3, 512),
    crease = number(spec.crease ?? 0.6, 'crease', 0, Math.PI),
    arc = number(spec.arc ?? Math.PI * 2, 'arc', 1e-3, Math.PI * 2);
  assert(spec.closed === undefined || typeof spec.closed === 'boolean', 'INVALID_SOLID', 'closed is true or false.');
  const b = builder();
  revolve(b, profile, { segments, closed: !!spec.closed, crease, arc });
  return finish(kind, b, { rest: false });
}

function frustumProfile(bottom, top, height, open) {
  const profile = [];
  if (!open && bottom > 0) profile.push([0, 0]);
  profile.push([bottom, 0], [top, height]);
  if (!open && top > 0) profile.push([0, height]);
  return profile;
}
function frustum(spec, kind) {
  const keys =
    kind === 'cone'
      ? ['radius', 'height', 'segments', 'open', 'quality']
      : kind === 'cylinder'
        ? ['radius', 'height', 'segments', 'open', 'quality']
        : ['radiusBottom', 'radiusTop', 'height', 'segments', 'open', 'quality'];
  options(spec, keys, kind);
  const q = quality(spec.quality);
  const bottom =
      kind === 'frustum' ? number(spec.radiusBottom ?? 1, 'radiusBottom', 0, 1e6) : positive(spec.radius, 1, 'radius'),
    top = kind === 'cone' ? 0 : kind === 'cylinder' ? bottom : number(spec.radiusTop ?? 0.5, 'radiusTop', 0, 1e6),
    height = positive(spec.height, kind === 'cone' ? 2 : 1, 'height');
  assert(bottom > 0 || top > 0, 'INVALID_SOLID', 'A frustum needs a radius above zero at the bottom or the top.');
  const segments = integer(spec.segments, q.around, 'segments', 3, 512);
  const b = builder();
  revolve(b, frustumProfile(bottom, top, height, !!spec.open), { segments, crease: 0.35 });
  return finish(kind, b);
}

function sphere(spec) {
  options(spec, ['radius', 'segments', 'rings', 'quality'], 'sphere');
  const q = quality(spec.quality),
    radius = positive(spec.radius, 1, 'radius'),
    segments = integer(spec.segments, q.around, 'segments', 3, 512),
    rings = integer(spec.rings, Math.max(4, Math.round(q.around / 2)), 'rings', 2, 512);
  const profile = [];
  for (let i = 0; i <= rings; i++) {
    const a = -Math.PI / 2 + (i / rings) * Math.PI;
    profile.push([Math.max(0, Math.cos(a) * radius), radius + Math.sin(a) * radius]);
  }
  profile[0][0] = 0;
  profile[rings][0] = 0;
  const b = builder();
  revolve(b, profile, { segments, crease: Math.PI });
  return finish('sphere', b);
}

function capsule(spec) {
  options(spec, ['radius', 'length', 'segments', 'rings', 'quality'], 'capsule');
  const q = quality(spec.quality),
    radius = positive(spec.radius, 0.5, 'radius'),
    length = number(spec.length ?? 1, 'length', 0, 1e6),
    segments = integer(spec.segments, q.around, 'segments', 3, 512),
    rings = integer(spec.rings, Math.max(3, Math.round(q.along / 2)), 'rings', 2, 256);
  const profile = [];
  for (let i = 0; i <= rings; i++) {
    const a = -Math.PI / 2 + (i / rings) * (Math.PI / 2);
    profile.push([Math.cos(a) * radius, radius + Math.sin(a) * radius]);
  }
  for (let i = 0; i <= rings; i++) {
    const a = (i / rings) * (Math.PI / 2);
    profile.push([Math.cos(a) * radius, radius + length + Math.sin(a) * radius]);
  }
  profile[0][0] = 0;
  profile.at(-1)[0] = 0;
  const b = builder();
  revolve(b, profile, { segments, crease: Math.PI });
  return finish('capsule', b);
}

function torus(spec) {
  options(spec, ['radius', 'tube', 'segments', 'tubeSegments', 'arc', 'quality'], 'torus');
  const q = quality(spec.quality),
    radius = positive(spec.radius, 1, 'radius'),
    tube = positive(spec.tube, 0.3, 'tube');
  assert(
    tube < radius,
    'INVALID_SOLID',
    'A torus tube must be thinner than its radius, or the ring passes through itself.',
  );
  const segments = integer(spec.segments, q.around, 'segments', 3, 512),
    tubeSegments = integer(spec.tubeSegments, Math.max(8, Math.round(q.around / 2)), 'tubeSegments', 3, 512),
    arc = number(spec.arc ?? Math.PI * 2, 'arc', 1e-3, Math.PI * 2);
  const profile = [];
  for (let i = 0; i < tubeSegments; i++) {
    const a = -Math.PI / 2 + (i / tubeSegments) * Math.PI * 2;
    profile.push([radius + Math.cos(a) * tube, tube + Math.sin(a) * tube]);
  }
  const b = builder();
  revolve(b, profile, { segments, closed: true, crease: Math.PI, arc });
  return finish('torus', b);
}

// Flat-shaded polygon faces: each face gets its own vertices and normal.
function face(b, points) {
  const [a, c, d] = points;
  const ux = c[0] - a[0],
    uy = c[1] - a[1],
    uz = c[2] - a[2],
    vx = d[0] - a[0],
    vy = d[1] - a[1],
    vz = d[2] - a[2];
  let nx = uy * vz - uz * vy,
    ny = uz * vx - ux * vz,
    nz = ux * vy - uy * vx;
  const length = Math.hypot(nx, ny, nz) || 1;
  nx /= length;
  ny /= length;
  nz /= length;
  const ids = points.map((q, i) => b.vertex(q[0], q[1], q[2], nx, ny, nz, i === 1 || i === 2 ? 1 : 0, i >= 2 ? 1 : 0));
  for (let i = 1; i + 1 < ids.length; i++) b.triangle(ids[0], ids[i], ids[i + 1]);
}

function wedge(spec) {
  options(spec, ['width', 'height', 'depth'], 'wedge');
  const w = positive(spec.width, 1, 'width') / 2,
    h = positive(spec.height, 1, 'height'),
    d = positive(spec.depth, 1, 'depth') / 2;
  // A ramp: full height at x = -w/2, sloping down to nothing at x = +w/2.
  const b = builder();
  face(b, [
    [-w, 0, d],
    [w, 0, d],
    [-w, h, d],
  ]); // front
  face(b, [
    [w, 0, -d],
    [-w, 0, -d],
    [-w, h, -d],
  ]); // back
  face(b, [
    [-w, 0, -d],
    [w, 0, -d],
    [w, 0, d],
    [-w, 0, d],
  ]); // bottom
  face(b, [
    [-w, 0, -d],
    [-w, 0, d],
    [-w, h, d],
    [-w, h, -d],
  ]); // tall side
  face(b, [
    [w, 0, d],
    [w, 0, -d],
    [-w, h, -d],
    [-w, h, d],
  ]); // slope
  // Outward normals are fixed by finish() from each face's own normal, which `face` computes from its winding;
  // wedge faces are listed counter-clockwise from outside, so no flip is needed.
  return finish('wedge', b);
}

function roundedBox(spec) {
  options(spec, ['width', 'height', 'depth', 'radius', 'segments', 'quality'], 'roundedBox');
  const q = quality(spec.quality),
    size = [positive(spec.width, 1, 'width'), positive(spec.height, 1, 'height'), positive(spec.depth, 1, 'depth')],
    radius = number(spec.radius ?? Math.min(...size) * 0.1, 'radius', 0, Math.min(...size) / 2),
    s = integer(spec.segments, Math.max(2, Math.round(q.around / 12)), 'segments', 1, 64);
  const inner = size.map((v) => v / 2 - radius);
  // Coordinates along each axis: a rounded band at each end, cosine-spaced so the curve gets even detail.
  const axis = (k) => {
    const values = [];
    for (let i = 0; i <= s; i++) values.push(-inner[k] - radius * Math.cos((Math.PI / 2) * (i / s)));
    for (let i = 0; i <= s; i++) values.push(inner[k] + radius * Math.sin((Math.PI / 2) * (i / s)));
    return radius > 0 ? values : [-inner[k], inner[k]];
  };
  const coordinates = [axis(0), axis(1), axis(2)];
  const b = builder();
  for (const normalAxis of [0, 1, 2])
    for (const sign of [-1, 1]) {
      const [ua, va] = [0, 1, 2].filter((k) => k !== normalAxis);
      const us = coordinates[ua],
        vs = coordinates[va];
      const grid = [];
      for (let i = 0; i < us.length; i++) {
        const row = [];
        for (let j = 0; j < vs.length; j++) {
          const p = [0, 0, 0];
          p[normalAxis] = sign * (inner[normalAxis] + radius);
          p[ua] = us[i];
          p[va] = vs[j];
          const c = p.map((v, k) => Math.max(-inner[k], Math.min(inner[k], v)));
          let o = p.map((v, k) => v - c[k]);
          const length = Math.hypot(...o);
          let normal;
          if (radius > 0 && length > 1e-12) {
            normal = o.map((v) => v / length);
            o = normal.map((v) => v * radius);
          } else {
            normal = [0, 0, 0];
            normal[normalAxis] = sign;
            o = [0, 0, 0];
            o[normalAxis] = sign * radius;
          }
          row.push(
            b.vertex(
              c[0] + o[0],
              c[1] + o[1] + size[1] / 2,
              c[2] + o[2],
              normal[0],
              normal[1],
              normal[2],
              i / (us.length - 1),
              j / (vs.length - 1),
            ),
          );
        }
        grid.push(row);
      }
      for (let i = 0; i + 1 < grid.length; i++)
        for (let j = 0; j + 1 < grid[i].length; j++) {
          b.triangle(grid[i][j], grid[i + 1][j], grid[i + 1][j + 1]);
          b.triangle(grid[i][j], grid[i + 1][j + 1], grid[i][j + 1]);
        }
    }
  return finish('roundedBox', b);
}

// --- extrude ---------------------------------------------------------------------------------------------

function outlinePoints(outline) {
  assert(
    Array.isArray(outline) && outline.length >= 3 && outline.length <= MAX_OUTLINE,
    'INVALID_SOLID',
    `outline is a list of 3–${MAX_OUTLINE} points [x, y] or {x, y}.`,
  );
  const points = outline.map((q, i) => {
    const x = Array.isArray(q) ? q[0] : q?.x,
      y = Array.isArray(q) ? q[1] : q?.y;
    return [number(x, `outline[${i}] x`, -1e6, 1e6), number(y, `outline[${i}] y`, -1e6, 1e6)];
  });
  if (points.length > 3 && points[0][0] === points.at(-1)[0] && points[0][1] === points.at(-1)[1]) points.pop();
  const area =
    points.reduce(
      (s, p, i) => s + p[0] * points[(i + 1) % points.length][1] - points[(i + 1) % points.length][0] * p[1],
      0,
    ) / 2;
  assert(Math.abs(area) > 1e-12, 'INVALID_SOLID', 'The outline encloses no area.');
  return area > 0 ? points : points.reverse(); // counter-clockwise
}
function segmentsCross(a, b, c, d) {
  const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0;
}
/** Ear-clipping triangulation of a simple counter-clockwise polygon. Bounded by MAX_OUTLINE² steps. */
export function triangulate(points) {
  const n = points.length;
  for (let i = 0; i < n; i++)
    for (let j = i + 2; j < n; j++) {
      if (i === 0 && j === n - 1) continue;
      assert(
        !segmentsCross(points[i], points[(i + 1) % n], points[j], points[(j + 1) % n]),
        'INVALID_SOLID',
        'The outline crosses itself. Extrude a simple outline, or use a scene path with depth for compound shapes.',
      );
    }
  const left = [...points.keys()],
    triangles = [];
  const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const inside = (p, a, b, c) => cross(a, b, p) >= 0 && cross(b, c, p) >= 0 && cross(c, a, p) >= 0;
  let guard = 0;
  while (left.length > 3 && guard++ < n * n) {
    let clipped = false;
    for (let i = 0; i < left.length; i++) {
      const ia = left[(i - 1 + left.length) % left.length],
        ib = left[i],
        ic = left[(i + 1) % left.length];
      const [a, b, c] = [points[ia], points[ib], points[ic]];
      if (cross(a, b, c) <= 1e-14) continue;
      if (left.some((k) => k !== ia && k !== ib && k !== ic && inside(points[k], a, b, c))) continue;
      triangles.push([ia, ib, ic]);
      left.splice(i, 1);
      clipped = true;
      break;
    }
    if (!clipped) break;
  }
  if (left.length === 3) triangles.push([left[0], left[1], left[2]]);
  assert(
    triangles.length === n - 2,
    'INVALID_SOLID',
    'The outline could not be triangulated. Check that it is a simple polygon.',
  );
  return triangles;
}
function inset(points, amount) {
  const n = points.length;
  return points.map((p, i) => {
    const a = points[(i - 1 + n) % n],
      c = points[(i + 1) % n];
    const e1 = [p[0] - a[0], p[1] - a[1]],
      e2 = [c[0] - p[0], c[1] - p[1]];
    const l1 = Math.hypot(...e1) || 1,
      l2 = Math.hypot(...e2) || 1;
    // Inward normals of a counter-clockwise outline point to the left of each edge.
    const n1 = [-e1[1] / l1, e1[0] / l1],
      n2 = [-e2[1] / l2, e2[0] / l2];
    const m = [n1[0] + n2[0], n1[1] + n2[1]];
    const ml = Math.hypot(...m) || 1;
    const scale = Math.min(4, 1 / Math.max(0.25, (m[0] / ml) * n1[0] + (m[1] / ml) * n1[1]));
    return [p[0] + (m[0] / ml) * amount * scale, p[1] + (m[1] / ml) * amount * scale];
  });
}
function extrude(spec) {
  options(spec, ['outline', 'depth', 'bevel', 'bevelSegments', 'axis', 'quality'], 'extrude');
  const q = quality(spec.quality),
    outline = outlinePoints(spec.outline),
    depth = positive(spec.depth, 1, 'depth'),
    bevel = number(spec.bevel ?? 0, 'bevel', 0, depth / 2),
    bevelSegments = integer(spec.bevelSegments, Math.max(1, Math.round(q.along / 4)), 'bevelSegments', 1, 32),
    axis = spec.axis ?? 'y';
  assert(
    axis === 'y' || axis === 'z',
    'INVALID_SOLID',
    "axis is 'y' (stand the outline up from the ground) or 'z' (like a scene path with depth).",
  );
  // Layers from bottom to top: each is an outline inset by some amount at some height.
  const layers = [];
  if (bevel > 0) {
    for (let i = 0; i <= bevelSegments; i++) {
      const a = (i / bevelSegments) * (Math.PI / 2);
      layers.push({ h: bevel - Math.sin(Math.PI / 2 - a) * bevel, inset: bevel * (1 - Math.sin(a)) });
    }
    for (let i = 0; i <= bevelSegments; i++) {
      const a = (i / bevelSegments) * (Math.PI / 2);
      layers.push({ h: depth - bevel + Math.sin(a) * bevel, inset: bevel * (1 - Math.cos(a)) });
    }
  } else layers.push({ h: 0, inset: 0 }, { h: depth, inset: 0 });
  const rings = layers.map((l) => (l.inset > 0 ? inset(outline, l.inset) : outline));
  // Map outline (x, y) and height h to 3D: axis 'y' lays the outline on the ground (outline y becomes -z, as for a
  // rectangle turned flat with rotationX -π/2) and stands it up; axis 'z' keeps the outline in x-y and pushes it +z.
  const at = (p, h) => (axis === 'y' ? [p[0], h, -p[1]] : [p[0], p[1], h]);
  const up = axis === 'y' ? [0, 1, 0] : [0, 0, 1];
  const b = builder();
  const triangles = triangulate(outline);
  for (const [ring, h, sign] of [
    [rings[0], layers[0].h, -1],
    [rings.at(-1), layers.at(-1).h, 1],
  ]) {
    const ids = ring.map((p) => {
      const v = at(p, h);
      return b.vertex(v[0], v[1], v[2], up[0] * sign, up[1] * sign, up[2] * sign, p[0], p[1]);
    });
    for (const [i, j, k] of triangles) b.triangle(ids[i], ids[j], ids[k]);
  }
  // Side walls: one strip per outline edge so corners stay sharp, smooth across bevel layers.
  const n = outline.length,
    perimeter = outline.reduce(
      (s, p, i) => s + Math.hypot(outline[(i + 1) % n][0] - p[0], outline[(i + 1) % n][1] - p[1]),
      0,
    );
  let travelled = 0;
  for (let e = 0; e < n; e++) {
    const p0 = outline[e],
      p1 = outline[(e + 1) % n];
    const ex = p1[0] - p0[0],
      ey = p1[1] - p0[1],
      el = Math.hypot(ex, ey) || 1;
    const out2 = [ey / el, -ex / el]; // outward for a counter-clockwise outline
    const columns = [];
    for (const [k, local] of [
      [e, 0],
      [(e + 1) % n, 1],
    ]) {
      const column = layers.map((l, li) => {
        const p = rings[li][k];
        // Bevel normals tilt from horizontal to vertical across the rounded band.
        const tilt =
          bevel > 0 ? (li <= bevelSegments ? -(1 - li / bevelSegments) : (li - bevelSegments - 1) / bevelSegments) : 0;
        const c = Math.cos((tilt * Math.PI) / 2),
          s = Math.sin((tilt * Math.PI) / 2);
        const normal2 = [out2[0] * c, out2[1] * c];
        const v = at(p, l.h);
        const nv = axis === 'y' ? [normal2[0], s, -normal2[1]] : [normal2[0], normal2[1], s];
        return b.vertex(v[0], v[1], v[2], nv[0], nv[1], nv[2], (travelled + local * el) / perimeter, l.h / depth);
      });
      columns.push(column);
    }
    for (let li = 0; li + 1 < layers.length; li++) {
      b.triangle(columns[0][li], columns[1][li], columns[1][li + 1]);
      b.triangle(columns[0][li], columns[1][li + 1], columns[0][li + 1]);
    }
    travelled += el;
  }
  return finish('extrude', b, { rest: axis === 'y' });
}

// --- rock ------------------------------------------------------------------------------------------------

function icosphere(detail) {
  const t = (1 + Math.sqrt(5)) / 2;
  let vertices = [
    [-1, t, 0],
    [1, t, 0],
    [-1, -t, 0],
    [1, -t, 0],
    [0, -1, t],
    [0, 1, t],
    [0, -1, -t],
    [0, 1, -t],
    [t, 0, -1],
    [t, 0, 1],
    [-t, 0, -1],
    [-t, 0, 1],
  ].map((v) => {
    const l = Math.hypot(...v);
    return v.map((c) => c / l);
  });
  let faces = [
    [0, 11, 5],
    [0, 5, 1],
    [0, 1, 7],
    [0, 7, 10],
    [0, 10, 11],
    [1, 5, 9],
    [5, 11, 4],
    [11, 10, 2],
    [10, 7, 6],
    [7, 1, 8],
    [3, 9, 4],
    [3, 4, 2],
    [3, 2, 6],
    [3, 6, 8],
    [3, 8, 9],
    [4, 9, 5],
    [2, 4, 11],
    [6, 2, 10],
    [8, 6, 7],
    [9, 8, 1],
  ];
  for (let level = 0; level < detail; level++) {
    const cache = new Map(),
      next = [];
    const middle = (a, b) => {
      const key = a < b ? a * 1e6 + b : b * 1e6 + a;
      if (cache.has(key)) return cache.get(key);
      const m = vertices[a].map((c, i) => (c + vertices[b][i]) / 2),
        l = Math.hypot(...m);
      vertices.push(m.map((c) => c / l));
      cache.set(key, vertices.length - 1);
      return vertices.length - 1;
    };
    for (const [a, b, c] of faces) {
      const ab = middle(a, b),
        bc = middle(b, c),
        ca = middle(c, a);
      next.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]);
    }
    faces = next;
  }
  return { vertices, faces };
}
function rock(spec) {
  options(spec, ['radius', 'seed', 'roughness', 'facets', 'squash', 'stretch', 'detail', 'flat', 'quality'], 'rock');
  const q = quality(spec.quality),
    radius = positive(spec.radius, 1, 'radius'),
    seed = seedValue(spec.seed ?? 1),
    roughness = number(spec.roughness ?? 0.35, 'roughness', 0, 1),
    facets = integer(spec.facets, 7, 'facets', 0, 32),
    squash = number(spec.squash ?? 0.7, 'squash', 0.1, 4),
    stretch = number(spec.stretch ?? 1.2, 'stretch', 0.1, 4),
    detail = integer(spec.detail, q.detail, 'detail', 0, 6);
  assert(spec.flat === undefined || typeof spec.flat === 'boolean', 'INVALID_SOLID', 'flat is true or false.');
  const { vertices, faces } = icosphere(detail);
  // Random cutting planes flatten parts of the surface into the broad faces that split boulders have.
  const planes = [];
  for (let i = 0; i < facets; i++) {
    const u = randomAt(seed, i, 0) * 2 - 1,
      a = randomAt(seed, i, 1) * Math.PI * 2,
      s = Math.sqrt(1 - u * u);
    planes.push({ n: [s * Math.cos(a), u, s * Math.sin(a)], d: 0.72 + randomAt(seed, i, 2) * 0.22 });
  }
  const s0 = seed >>> 0,
    s1 = (seed + 0x9e3779b9) >>> 0;
  const shaped = vertices.map(([x, y, z]) => {
    let r = 1;
    for (const p of planes) {
      const along = x * p.n[0] + y * p.n[1] + z * p.n[2];
      if (along > p.d) r = Math.min(r, p.d / along);
    }
    const bump =
      0.6 * noiseRaw(x * 1.6 + 11, y * 1.6, z * 1.6, s0) +
      0.3 * noiseRaw(x * 3.4, y * 3.4 + 5, z * 3.4, s1) +
      0.1 * noiseRaw(x * 7, y * 7, z * 7 + 9, s0);
    r *= 1 + roughness * 0.45 * bump;
    return [x * r * radius * stretch, y * r * radius * squash, z * r * radius];
  });
  // Smooth normals from the shaped faces, or one normal per face when flat.
  const b = builder();
  if (spec.flat) {
    for (const [i, j, k] of faces) face(b, [shaped[i], shaped[j], shaped[k]]);
  } else {
    const normals = shaped.map(() => [0, 0, 0]);
    for (const [i, j, k] of faces) {
      const [a, c, d] = [shaped[i], shaped[j], shaped[k]];
      const u = [c[0] - a[0], c[1] - a[1], c[2] - a[2]],
        v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
      const nrm = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const outward = nrm[0] * a[0] + nrm[1] * a[1] + nrm[2] * a[2] >= 0 ? 1 : -1;
      for (const index of [i, j, k]) for (let c2 = 0; c2 < 3; c2++) normals[index][c2] += nrm[c2] * outward;
    }
    shaped.forEach((p, i) => {
      const nrm = normals[i],
        l = Math.hypot(...nrm) || 1;
      b.vertex(
        p[0],
        p[1],
        p[2],
        nrm[0] / l,
        nrm[1] / l,
        nrm[2] / l,
        Math.atan2(p[2], p[0]) / (2 * Math.PI) + 0.5,
        vertices[i][1] * 0.5 + 0.5,
      );
    });
    for (const [i, j, k] of faces) b.triangle(i, j, k);
  }
  return finish('rock', b);
}

const BUILDERS = {
  cone: (s) => frustum(s, 'cone'),
  frustum: (s) => frustum(s, 'frustum'),
  cylinder: (s) => frustum(s, 'cylinder'),
  sphere,
  torus,
  capsule,
  wedge,
  lathe: (s) => lathe(s),
  extrude,
  roundedBox,
  rock,
};

/**
 * Build a solid as a triangle mesh: {kind, positions, normals, uvs, indices, vertexCount, triangleCount, bounds}.
 * `kind` is one of SOLID_KINDS. The solid rests on y = 0, centred on x and z (an extrusion along z keeps its outline
 * coordinates instead).
 */
export function solid(kind, spec = {}) {
  assert(
    typeof kind === 'string' && Object.hasOwn(BUILDERS, kind),
    'INVALID_SOLID',
    `Solid kinds are ${SOLID_KINDS.join(', ')}. For a box use a scene rect with depth, or roundedBox with radius 0.`,
  );
  return BUILDERS[kind](spec);
}
