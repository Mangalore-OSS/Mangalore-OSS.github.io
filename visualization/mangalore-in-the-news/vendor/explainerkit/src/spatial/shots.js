// Camera shots for 3D scenes: a list of cuts, moves, orbits, dollies, zooms, framings and flight paths that
// becomes a camera pose for any time. Sampling is a pure function of time, so a scroll story or an export can seek
// backwards and forwards and always gets the same view.
import { assert, number, options } from '../core/validate.js';
import { easings } from '../core/timing.js';
import { noise2 } from '../noise/vector.js';
import { makePerspectiveCamera } from './camera.js';

/** @typedef {[number, number, number] | {x?: number, y?: number, z?: number}} Point3 */
/** @typedef {{position?: Point3, target?: Point3, fov?: number, up?: Point3}} ShotPose */
/**
 * One shot. `at` is when it starts in seconds; give exactly one of cut, to, frame, orbit, dolly, zoom or path.
 * @typedef {{at: number, duration?: number, ease?: string | ((progress: number) => number), cut?: ShotPose, to?: ShotPose, frame?: {center: Point3, radius: number, from?: Point3, fov?: number}, orbit?: {angle: number, elevation?: number, around?: Point3}, dolly?: number, zoom?: number, path?: Point3[], target?: Point3, look?: 'ahead'}} SpatialShot
 */
/** @typedef {Readonly<{position: readonly number[], target: readonly number[], up: readonly number[], fov: number, moving: boolean, shot: number}>} SpatialPose */

const KINDS = ['cut', 'to', 'frame', 'orbit', 'dolly', 'zoom', 'dollyZoom', 'path'];
const MAX_SHOTS = 256,
  MAX_PATH_POINTS = 64,
  PATH_SAMPLES = 24,
  DEFAULT_FOV = 50,
  DEFAULT_MOVE = 1.1,
  MAX_ASPECTS = 8;

function fail(message) {
  assert(false, 'SPATIAL_SHOTS', message);
}
/** A point as [x, y, z] or {x, y, z}. */
function point(value, name) {
  if (Array.isArray(value)) {
    assert(value.length === 3, 'SPATIAL_SHOTS', `${name} is [x, y, z].`);
    return value.map((v, i) => number(v, `${name}[${i}]`, -1e7, 1e7));
  }
  if (value && typeof value === 'object') {
    options(value, ['x', 'y', 'z'], name);
    return [
      number(value.x ?? 0, `${name}.x`, -1e7, 1e7),
      number(value.y ?? 0, `${name}.y`, -1e7, 1e7),
      number(value.z ?? 0, `${name}.z`, -1e7, 1e7),
    ];
  }
  return fail(`${name} is [x, y, z] or {x, y, z}.`);
}
function degrees(value, name) {
  assert(
    typeof value === 'number' && Number.isFinite(value) && value >= 1 && value <= 170,
    'SPATIAL_SHOTS',
    typeof value === 'number' && value > 0 && value < 1
      ? `${name} is in degrees, like Three.js. ${value} looks like radians; ${((value * 180) / Math.PI).toFixed(1)} degrees is probably what you meant.`
      : `${name} is a vertical field of view in degrees, from 1 to 170.`,
  );
  return value;
}
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const scale = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const length = (a) => Math.hypot(a[0], a[1], a[2]);
const mix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const unit = (a, name) => {
  const n = length(a);
  assert(n > 1e-9, 'SPATIAL_SHOTS', `${name} needs a nonzero length.`);
  return scale(a, 1 / n);
};

function pose(value, name, partial) {
  options(value, ['position', 'target', 'fov', 'up'], name);
  const result = {};
  if (value.position !== undefined) result.position = point(value.position, `${name}.position`);
  if (value.target !== undefined) result.target = point(value.target, `${name}.target`);
  if (value.fov !== undefined) result.fov = degrees(value.fov, `${name}.fov`);
  if (value.up !== undefined) result.up = unit(point(value.up, `${name}.up`), `${name}.up`);
  assert(
    partial ? Object.keys(result).length > 0 : result.position && result.target,
    'SPATIAL_SHOTS',
    partial
      ? `${name} needs at least one of position, target, fov or up.`
      : `${name} needs a position and a target, such as {position: [0, 5, 20], target: [0, 0, 0]}.`,
  );
  return result;
}

function captureShot(shot, index) {
  assert(
    shot && typeof shot === 'object' && !Array.isArray(shot),
    'SPATIAL_SHOTS',
    `Shot ${index + 1} must be an object such as {at: 0, cut: {position: [0, 5, 20], target: [0, 0, 0]}}.`,
  );
  options(shot, ['at', 'duration', 'ease', 'target', 'look', ...KINDS], `shot ${index + 1}`);
  const kinds = KINDS.filter((k) => shot[k] !== undefined);
  assert(
    kinds.length === 1,
    'SPATIAL_SHOTS',
    `Shot ${index + 1} needs exactly one of ${KINDS.join(', ')}${kinds.length ? `, not ${kinds.join(' and ')}` : ''}.`,
  );
  const kind = kinds[0],
    name = `shot ${index + 1} ${kind}`,
    value = shot[kind];
  assert(
    shot.target === undefined || kind === 'path',
    'SPATIAL_SHOTS',
    `Only a path shot takes a separate target. Put the target inside ${kind}.`,
  );
  assert(shot.look === undefined || kind === 'path', 'SPATIAL_SHOTS', 'Only a path shot takes look.');
  const captured = { kind, at: number(shot.at ?? 0, `shot ${index + 1} at`, 0, 86400) };
  if (kind === 'cut' || kind === 'to') captured.pose = pose(value, name, true);
  else if (kind === 'frame') {
    options(value, ['center', 'radius', 'from', 'fov'], name);
    captured.center = point(value.center, `${name}.center`);
    captured.radius = number(value.radius, `${name}.radius`, 1e-6, 1e7);
    captured.from = value.from === undefined ? null : unit(point(value.from, `${name}.from`), `${name}.from`);
    captured.fov = value.fov === undefined ? null : degrees(value.fov, `${name}.fov`);
  } else if (kind === 'orbit') {
    options(value, ['angle', 'elevation', 'around'], name);
    captured.angle = number(value.angle ?? 0, `${name}.angle (radians)`, -100, 100);
    captured.elevation = number(value.elevation ?? 0, `${name}.elevation (radians)`, -Math.PI, Math.PI);
    captured.around = value.around === undefined ? null : point(value.around, `${name}.around`);
  } else if (kind === 'dolly') captured.distance = number(value, `${name} distance`, -1e7, 1e7);
  else if (kind === 'zoom') captured.factor = number(value, `${name} factor`, 0.01, 100);
  else if (kind === 'dollyZoom') captured.fov = degrees(value, `${name} field of view`);
  else {
    assert(
      Array.isArray(value) && value.length >= 1 && value.length <= MAX_PATH_POINTS,
      'SPATIAL_SHOTS',
      `${name} is a list of 1 to ${MAX_PATH_POINTS} points, such as [[10, 4, 20], [0, 6, 10]].`,
    );
    captured.points = value.map((p, i) => point(p, `${name}[${i}]`));
    captured.target = shot.target === undefined ? null : point(shot.target, `shot ${index + 1} target`);
    assert(
      shot.look === undefined || shot.look === 'ahead',
      'SPATIAL_SHOTS',
      "look is 'ahead', which turns the camera along the path.",
    );
    assert(!(captured.target && shot.look), 'SPATIAL_SHOTS', 'Give a path shot a target or look, not both.');
    captured.ahead = shot.look === 'ahead';
  }
  const instant = kind === 'cut';
  captured.duration = number(shot.duration ?? (instant ? 0 : DEFAULT_MOVE), `shot ${index + 1} duration`, 0, 86400);
  assert(!instant || captured.duration === 0, 'SPATIAL_SHOTS', 'A cut is instant. Use to for a move that takes time.');
  const ease = shot.ease ?? 'easeInOut';
  assert(
    typeof ease === 'function' || (typeof ease === 'string' && Object.hasOwn(easings, ease)),
    'INVALID_EASING',
    `Shot ${index + 1} ease is a named easing (${Object.keys(easings).join(', ')}) or a function from progress to progress.`,
  );
  captured.curve = typeof ease === 'function' ? ease : easings[ease];
  captured.end = number(captured.at + captured.duration, `shot ${index + 1} end`, 0, 86400);
  return captured;
}

// A Catmull-Rom curve through the points, measured so that equal progress covers equal distance.
function flight(points) {
  const pts = [points[0], ...points, points.at(-1)],
    segments = points.length - 1;
  const at = (s) => {
    const k = Math.min(segments - 1, Math.max(0, Math.floor(s))),
      t = Math.min(1, Math.max(0, s - k)),
      [p0, p1, p2, p3] = [pts[k], pts[k + 1], pts[k + 2], pts[k + 3]],
      t2 = t * t,
      t3 = t2 * t;
    return [0, 1, 2].map(
      (i) =>
        0.5 *
        (2 * p1[i] +
          (-p0[i] + p2[i]) * t +
          (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * t2 +
          (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * t3),
    );
  };
  if (segments < 1) return () => points[0];
  const table = [0];
  let previous = at(0);
  for (let i = 1; i <= segments * PATH_SAMPLES; i++) {
    const next = at(i / PATH_SAMPLES);
    table.push(table.at(-1) + length(sub(next, previous)));
    previous = next;
  }
  const total = table.at(-1);
  return (u) => {
    if (total <= 1e-12) return points[0];
    const wanted = Math.min(1, Math.max(0, u)) * total;
    let lo = 0,
      hi = table.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (table[mid] < wanted) lo = mid;
      else hi = mid;
    }
    const span = table[hi] - table[lo] || 1;
    return at((lo + (wanted - table[lo]) / span) / PATH_SAMPLES);
  };
}

function spherical(offset) {
  const radius = length(offset);
  return {
    radius,
    yaw: Math.atan2(offset[0], offset[2]),
    pitch: Math.asin(Math.max(-1, Math.min(1, offset[1] / (radius || 1)))),
  };
}
function fromSpherical({ radius, yaw, pitch }) {
  return [radius * Math.cos(pitch) * Math.sin(yaw), radius * Math.sin(pitch), radius * Math.cos(pitch) * Math.cos(yaw)];
}
const LIMIT = (89 * Math.PI) / 180;

// Turn the captured shots into segments with a start and end pose for one aspect ratio. Framing a sphere depends on
// the narrower field of view, so a portrait screen frames from farther away.
function compile(captured, startPose, aspect) {
  let current = startPose;
  const segments = [];
  captured.forEach((shot, index) => {
    const from = current;
    let to = from,
      move = null;
    if (shot.kind === 'cut' || shot.kind === 'to') to = { ...from, ...shot.pose };
    else if (shot.kind === 'frame') {
      const fov = shot.fov ?? from.fov,
        vertical = (fov * Math.PI) / 360,
        horizontal = Math.atan(Math.tan(vertical) * Math.min(aspect, 1e4)),
        distance = shot.radius / Math.sin(Math.min(vertical, horizontal)),
        direction = shot.from ?? unit(sub(from.position, from.target), `shot ${index + 1} frame direction`);
      to = { ...from, fov, target: shot.center, position: add(shot.center, scale(direction, distance)) };
    } else if (shot.kind === 'orbit') {
      const pivot = shot.around ?? from.target,
        start = spherical(sub(from.position, pivot)),
        end = {
          ...start,
          yaw: start.yaw + shot.angle,
          pitch: Math.max(-LIMIT, Math.min(LIMIT, start.pitch + shot.elevation)),
        };
      to = { ...from, position: add(pivot, fromSpherical(end)) };
      move = (u) => ({
        ...from,
        position: add(
          pivot,
          fromSpherical({
            radius: start.radius,
            yaw: start.yaw + (end.yaw - start.yaw) * u,
            pitch: start.pitch + (end.pitch - start.pitch) * u,
          }),
        ),
      });
    } else if (shot.kind === 'dolly') {
      const view = sub(from.target, from.position),
        reach = length(view);
      assert(
        shot.distance < reach,
        'SPATIAL_SHOTS',
        `Shot ${index + 1} dollies ${shot.distance} units but the target is only ${reach.toFixed(3)} away.`,
      );
      to = { ...from, position: add(from.position, scale(view, shot.distance / reach)) };
    } else if (shot.kind === 'dollyZoom') {
      // change the lens while backing away (or closing in) so the target keeps its size: a wide 3D view can slide
      // into a nearly flat, orthographic-looking one and back
      to = dollyZoom(from, shot.fov);
      move = (u) => dollyZoom(from, from.fov + (shot.fov - from.fov) * u);
    } else if (shot.kind === 'zoom') {
      const fov = (2 * Math.atan(Math.tan((from.fov * Math.PI) / 360) / shot.factor) * 180) / Math.PI;
      to = { ...from, fov: degrees(fov, `shot ${index + 1} zoomed field of view`) };
    } else {
      const curve = flight([from.position, ...shot.points]),
        endTarget = shot.target ?? from.target,
        look = (u) => {
          const here = curve(u),
            there = curve(Math.min(1, u + 0.02));
          return length(sub(there, here)) > 1e-9 ? there : add(here, sub(here, curve(Math.max(0, u - 0.02))));
        };
      move = (u) => ({ ...from, position: curve(u), target: shot.ahead ? look(u) : mix(from.target, endTarget, u) });
      to = move(1);
    }
    assert(
      length(sub(to.position, to.target)) > 1e-9,
      'SPATIAL_SHOTS',
      `Shot ${index + 1} puts the camera on its own target. Move the position or the target apart.`,
    );
    move ??= (u) => ({
      position: mix(from.position, to.position, u),
      target: mix(from.target, to.target, u),
      fov: from.fov + (to.fov - from.fov) * u,
      up: unit(mix(from.up, to.up, u), 'up'),
    });
    segments.push({ ...shot, from, to, move });
    current = to;
  });
  return segments;
}

/**
 * The same view through a different lens: the camera moves along its line of sight so that the target keeps its
 * size on screen while the field of view changes to `fov` degrees. A narrow fov from far away looks almost flat
 * (orthographic), a wide fov from close up looks deep. Returns a new pose.
 * @param {ShotPose & {position: Point3, target: Point3, fov?: number}} view
 * @param {number} fov
 */
export function dollyZoom(view, fov) {
  const from = pose(view, 'dollyZoom view', true),
    start = from.fov ?? DEFAULT_FOV,
    end = degrees(fov, 'dollyZoom field of view'),
    ratio = Math.tan((start * Math.PI) / 360) / Math.tan((end * Math.PI) / 360);
  return { ...view, ...from, fov: end, position: add(from.target, scale(sub(from.position, from.target), ratio)) };
}

/**
 * Plan a 3D camera as a list of shots and sample it at any time. Positions and targets are world points; fov is a
 * vertical field of view in degrees. The result gives a pose, a prepared perspectiveCamera for the ExplainerKit
 * Three renderer, or sets an existing Three.js camera.
 * @param {SpatialShot[]} shots
 * @param {{start?: ShotPose, near?: number, far?: number, reducedMotion?: boolean, handheld?: {amplitude?: number, frequency?: number, seed?: number}}} [spec]
 */
export function spatialShots(shots, spec = {}) {
  options(spec, ['start', 'near', 'far', 'reducedMotion', 'handheld'], 'spatialShots');
  assert(
    Array.isArray(shots) && shots.length >= 1 && shots.length <= MAX_SHOTS,
    'SPATIAL_SHOTS',
    `spatialShots takes a list of 1 to ${MAX_SHOTS} shots, such as [{at: 0, cut: {position: [0, 5, 20], target: [0, 0, 0]}}].`,
  );
  const captured = [];
  for (let i = 0; i < shots.length; i++) {
    const descriptor = Object.getOwnPropertyDescriptor(shots, i);
    assert(descriptor && 'value' in descriptor, 'SPATIAL_SHOTS', 'Shots must be a dense list of plain objects.');
    const shot = captureShot(descriptor.value, i);
    const previous = captured.at(-1);
    assert(
      !previous || shot.at >= previous.end,
      'SPATIAL_SHOTS',
      `Shots must be in time order without overlapping: shot ${i + 1} starts at ${shot.at} s, before shot ${i} ends at ${previous?.end} s.`,
    );
    captured.push(shot);
  }
  // The opening view comes from start, or from a first cut or move that names both a position and a target.
  const first = captured[0],
    opening = spec.start === undefined ? null : pose(spec.start, 'start', false);
  let startPose;
  if (opening) startPose = opening;
  else {
    assert(
      (first.kind === 'cut' || first.kind === 'to') && first.pose.position && first.pose.target,
      'SPATIAL_SHOTS',
      'Give the first shot a position and a target, such as {at: 0, cut: {position: [0, 5, 20], target: [0, 0, 0]}}, or pass start: {position, target}.',
    );
    startPose = first.pose;
    // A first move at time zero with no duration is the opening view itself.
    if (first.kind === 'to' && first.at === 0 && shots[0].duration === undefined) {
      first.duration = 0;
      first.end = 0;
    }
  }
  startPose = { fov: DEFAULT_FOV, up: [0, 1, 0], ...startPose };
  const near = number(spec.near ?? 0.1, 'near', 1e-6, 1e7),
    far = number(spec.far ?? 1e5, 'far', 1e-6, 1e8);
  assert(far > near, 'SPATIAL_SHOTS', 'far must be larger than near.');
  assert(
    spec.reducedMotion === undefined || typeof spec.reducedMotion === 'boolean',
    'SPATIAL_SHOTS',
    'reducedMotion is true or false.',
  );
  const reduced = spec.reducedMotion ?? false;
  let handheld = null;
  if (spec.handheld !== undefined) {
    options(spec.handheld, ['amplitude', 'frequency', 'seed'], 'handheld');
    handheld = {
      amplitude: number(spec.handheld.amplitude ?? 0.1, 'handheld amplitude', 0, 1e4),
      frequency: number(spec.handheld.frequency ?? 0.25, 'handheld frequency', 0, 30),
      seed: spec.handheld.seed ?? 1,
    };
  }
  const plans = new Map();
  const plan = (aspect) => {
    const key = Math.round(number(aspect, 'aspect ratio', 1e-3, 1e3) * 100) / 100;
    if (!plans.has(key)) {
      if (plans.size >= MAX_ASPECTS) plans.delete(plans.keys().next().value);
      plans.set(key, compile(captured, startPose, key));
    }
    return plans.get(key);
  };
  plan(16 / 9); // Report invalid shots now rather than on the first frame.
  const end = captured.at(-1).end;

  function sample(time, aspect = 16 / 9) {
    number(time, 'time', -1e7, 1e7);
    const segments = plan(aspect);
    let result = segments[0].from,
      moving = false,
      index = 0;
    for (let i = 0; i < segments.length; i++) {
      const s = segments[i];
      if (time < s.at) break;
      index = i;
      if (time >= s.end || s.duration === 0) {
        result = s.to;
        continue;
      }
      const u = (time - s.at) / s.duration;
      moving = true;
      if (reduced) result = u < 0.5 ? s.from : s.to;
      else result = s.move(number(s.curve(u), 'eased shot progress', -10, 10));
      break;
    }
    let { position, target } = result;
    if (handheld && handheld.amplitude > 0 && !reduced) {
      const t = time * handheld.frequency,
        shake = [0, 1, 2].map((axis) => noise2(t, axis * 17.3, { seed: handheld.seed }) * handheld.amplitude);
      position = add(position, shake);
      target = add(target, scale(shake, 0.5));
    }
    return Object.freeze({
      position: Object.freeze(position),
      target: Object.freeze(target),
      up: Object.freeze(result.up),
      fov: result.fov,
      moving,
      shot: index,
    });
  }

  return Object.freeze({
    /** When the last shot ends, in seconds. */
    duration: end,
    count: captured.length,
    /**
     * The pose at a time: {position, target, up, fov (degrees), moving, shot}.
     * @param {number} time @param {{aspect?: number}} [settings] @returns {SpatialPose}
     */
    pose(time, settings = {}) {
      options(settings, ['aspect'], 'pose');
      return sample(time, settings.aspect);
    },
    /**
     * A prepared perspectiveCamera for a time and a viewport. Pass the sampled frame as the viewport, since it has
     * width and height: renderer.render(frame, {camera: shots.camera(time, frame)}).
     * @param {number} time @param {{width: number, height: number}} [viewport]
     */
    camera(time, viewport = { width: 960, height: 540 }) {
      const width = number(viewport?.width, 'viewport width', 1, 8192),
        height = number(viewport?.height, 'viewport height', 1, 8192),
        p = sample(time, width / height);
      return makePerspectiveCamera(
        {
          x: p.position[0],
          y: p.position[1],
          z: p.position[2],
          target: { x: p.target[0], y: p.target[1], z: p.target[2] },
          up: { x: p.up[0], y: p.up[1], z: p.up[2] },
          fov: (p.fov * Math.PI) / 180,
          near,
          far,
        },
        { width, height },
      );
    },
    /**
     * Set a Three.js PerspectiveCamera you own to the pose at a time.
     * @param {any} threeCamera @param {number} time @returns {SpatialPose}
     */
    applyTo(threeCamera, time) {
      assert(
        threeCamera?.isPerspectiveCamera && typeof threeCamera.lookAt === 'function',
        'SPATIAL_SHOTS',
        'applyTo takes a THREE.PerspectiveCamera.',
      );
      const p = sample(time, threeCamera.aspect || 16 / 9);
      threeCamera.position.set(...p.position);
      threeCamera.up.set(...p.up);
      threeCamera.lookAt(...p.target);
      threeCamera.fov = p.fov;
      threeCamera.near = near;
      threeCamera.far = far;
      threeCamera.updateProjectionMatrix();
      return p;
    },
  });
}
