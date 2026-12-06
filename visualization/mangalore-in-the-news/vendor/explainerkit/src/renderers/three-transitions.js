import { KitError, assert, number, options, text } from '../core/validate.js';
import { easings } from '../core/timing.js';

// Shader transitions for Three.js stages. `explainerkit/transitions` moves from one scene state to another by
// interpolating values. This module works on pixels instead: for each frame it draws the outgoing view and the
// incoming view, both still animating, keeps a copy of each picture in a pooled frame texture, and a named
// shader combines the two copies by a progress value from 0 to 1. A frame depends only on the views, the story
// time and the progress, so seeking and playing backward give the same pictures. Three is always supplied by
// the caller (never imported here), nothing is fetched, and every object this module creates is released by
// dispose().

const clamp01 = (x) => Math.min(1, Math.max(0, x));
function whole(value, name, min, max) {
  number(value, name, min, max);
  assert(Number.isInteger(value), 'INVALID_NUMBER', `${name} must be a whole number.`);
  return value;
}
function flag(value, name) {
  assert(typeof value === 'boolean', 'INVALID_OPTIONS', `${name} is true or false.`);
  return value;
}

// ---------------------------------------------------------------------------- the transitions (pure)

// Screen directions use x to the right and y down, as the 2D scenes do. Shaders use y up.
const DIRECTIONS = Object.freeze({ right: [1, 0], left: [-1, 0], down: [0, 1], up: [0, -1] });
const directionNames = Object.keys(DIRECTIONS).join(', ');

function direction(value, name, namedOnly) {
  if (typeof value === 'string') {
    assert(Object.hasOwn(DIRECTIONS, value), 'INVALID_OPTIONS', `${name} is one of ${directionNames}.`);
    const [x, y] = DIRECTIONS[value];
    return [x, -y + 0];
  }
  assert(!namedOnly, 'INVALID_OPTIONS', `${name} is one of ${directionNames}.`);
  assert(
    Array.isArray(value) && value.length === 2,
    'INVALID_OPTIONS',
    `${name} is one of ${directionNames}, or [x, y] with x to the right and y down.`,
  );
  const x = number(value[0], `${name} x`, -1e6, 1e6),
    y = number(value[1], `${name} y`, -1e6, 1e6),
    length = Math.hypot(x, y);
  assert(length > 1e-9, 'INVALID_OPTIONS', `${name} needs a length.`);
  return [x / length, -y / length + 0];
}
function point(value, name) {
  assert(
    Array.isArray(value) && value.length === 2,
    'INVALID_OPTIONS',
    `${name} is [x, y], each from 0 to 1, measured from the top left of the picture.`,
  );
  return [number(value[0], `${name} x`, 0, 1), 1 - number(value[1], `${name} y`, 0, 1)];
}

// Every transition is one GLSL function, `vec4 transition(vec2 uv, float p)`. It reads the outgoing picture
// with fromColor(uv) and the incoming one with toColor(uv), and must return fromColor(uv) at p = 0 and
// toColor(uv) at p = 1. `uv` has its origin at the bottom left. `aspect` is width over height.
const EDGE = /* glsl */ `
float ekEdge(float along, float p, float softness){
  float lead = mix(-softness, 1.0, p);
  return 1.0 - smoothstep(lead, lead + softness, along);
}`;
const BUILT_IN = {
  fade: {
    summary: 'The incoming picture fades in over the outgoing one.',
    moves: false,
    defaults: {},
    uniforms: () => ({}),
    glsl: /* glsl */ `
vec4 transition(vec2 uv, float p){ return mix(fromColor(uv), toColor(uv), p); }`,
  },
  wipe: {
    summary: 'A soft edge crosses the frame along a direction and uncovers the incoming picture.',
    moves: false,
    defaults: { direction: 'right', softness: 0.06 },
    uniforms: (o) => ({
      direction: direction(o.direction, 'wipe direction', false),
      softness: number(o.softness, 'wipe softness', 0, 1),
    }),
    glsl: /* glsl */ `
uniform vec2 direction; uniform float softness;
${EDGE}
vec4 transition(vec2 uv, float p){
  // Measure along the direction in pixels, so a diagonal wipe keeps its angle on any frame shape.
  vec2 q = (uv - 0.5) * vec2(aspect, 1.0);
  float reach = abs(direction.x) * aspect + abs(direction.y);
  float along = dot(q, direction) / reach + 0.5;
  return mix(fromColor(uv), toColor(uv), ekEdge(along, p, max(softness, 1e-4)));
}`,
  },
  iris: {
    summary: 'A circle opens from a point and uncovers the incoming picture, or closes onto the point.',
    moves: false,
    defaults: { center: [0.5, 0.5], softness: 0.04, inward: false },
    uniforms: (o) => ({
      center: point(o.center, 'iris center'),
      softness: number(o.softness, 'iris softness', 0, 1),
      inward: flag(o.inward, 'iris inward') ? 1 : 0,
    }),
    glsl: /* glsl */ `
uniform vec2 center; uniform float softness, inward;
${EDGE}
vec4 transition(vec2 uv, float p){
  // The radius is 1 at the corner farthest from the centre, so the circle always covers the frame.
  vec2 scale = vec2(aspect, 1.0);
  float reach = length((abs(center - 0.5) + 0.5) * scale);
  float radius = length((uv - center) * scale) / reach;
  float along = mix(radius, 1.0 - radius, inward);
  return mix(fromColor(uv), toColor(uv), ekEdge(along, p, max(softness, 1e-4)));
}`,
  },
  dissolve: {
    summary: 'The incoming picture grows through the outgoing one in patches of soft noise.',
    moves: false,
    defaults: { scale: 7, softness: 0.14, seed: 0 },
    uniforms: (o) => ({
      scale: number(o.scale, 'dissolve scale', 1, 400),
      softness: number(o.softness, 'dissolve softness', 0, 1),
      seed: whole(o.seed, 'dissolve seed', 0, 65535),
    }),
    glsl: /* glsl */ `
uniform float scale, softness, seed;
${EDGE}
float ekHash(vec2 cell){ return fract(sin(dot(cell, vec2(127.1, 311.7)) + seed * 17.13) * 43758.5453); }
float ekNoise(vec2 x){
  vec2 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(ekHash(i), ekHash(i + vec2(1.0, 0.0)), f.x), mix(ekHash(i + vec2(0.0, 1.0)), ekHash(i + vec2(1.0, 1.0)), f.x), f.y);
}
vec4 transition(vec2 uv, float p){
  // 'scale' patches fit across the height of the frame. Three octaves give the patches a rough edge.
  vec2 q = uv * vec2(aspect, 1.0) * scale;
  float n = 0.6 * ekNoise(q) + 0.28 * ekNoise(q * 2.03 + 11.5) + 0.12 * ekNoise(q * 4.01 + 3.7);
  // Value noise gathers near one half. Stretch it so the patches spread over the whole of the progress.
  n = clamp((n - 0.5) * 1.7 + 0.5, 0.0, 1.0);
  return mix(fromColor(uv), toColor(uv), ekEdge(n, p, max(softness, 1e-4)));
}`,
  },
  push: {
    summary: 'The incoming picture slides in and pushes the outgoing one out of the frame.',
    moves: true,
    defaults: { direction: 'left' },
    uniforms: (o) => ({ direction: direction(o.direction, 'push direction', true) }),
    glsl: /* glsl */ `
uniform vec2 direction;
vec4 transition(vec2 uv, float p){
  // Both pictures travel along the direction. The outgoing one has moved by p, the incoming one by p - 1.
  vec2 a = uv - direction * p;
  bool inside = all(greaterThanEqual(a, vec2(0.0))) && all(lessThanEqual(a, vec2(1.0)));
  return inside ? fromColor(a) : toColor(uv - direction * (p - 1.0));
}`,
  },
  zoom: {
    summary: 'The view flies into a point of the outgoing picture and arrives in the incoming one.',
    moves: true,
    defaults: { center: [0.5, 0.5], strength: 1.4 },
    uniforms: (o) => ({
      center: point(o.center, 'zoom center'),
      strength: number(o.strength, 'zoom strength', 0.1, 6),
    }),
    glsl: /* glsl */ `
uniform vec2 center; uniform float strength;
vec2 ekMirror(vec2 uv){ return 1.0 - abs(mod(uv, 2.0) - 1.0); }
vec4 transition(vec2 uv, float p){
  // Both pictures grow steadily. The outgoing one starts at its own size and the incoming one ends at its own
  // size. While the incoming picture is still smaller than the frame, its mirror image fills the border. A
  // streak along each ray from the centre hides the change from one picture to the other.
  float rate = log(1.0 + strength);
  float zoomFrom = exp(rate * p), zoomTo = exp(0.5 * rate * (p - 1.0));
  float streak = 0.2 * strength * sin(3.14159265 * p);
  float toShare = smoothstep(0.3, 0.7, p);
  float jitter = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  vec2 ray = uv - center;
  vec4 sum = vec4(0.0);
  for (int i = 0; i < 12; i++){
    float s = 1.0 + streak * ((float(i) + jitter) / 12.0 - 0.5);
    sum += mix(fromColor(center + ray / (zoomFrom * s)), toColor(ekMirror(center + ray / (zoomTo * s))), toShare);
  }
  return sum / 12.0;
}`,
  },
};

/**
 * The named shader transitions. Each entry gives a one-line summary, whether the whole picture moves (those
 * become a fade under reduced motion) and the options it takes with their defaults.
 */
export const SHADER_TRANSITIONS = Object.freeze(
  Object.fromEntries(
    Object.entries(BUILT_IN).map(([name, t]) => [
      name,
      Object.freeze({
        summary: t.summary,
        moves: t.moves,
        options: Object.freeze(
          Object.fromEntries(
            Object.entries(t.defaults).map(([k, v]) => [k, Array.isArray(v) ? Object.freeze([...v]) : v]),
          ),
        ),
      }),
    ]),
  ),
);

const VERTEX = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const HEAD = /* glsl */ `
uniform sampler2D tFrom; uniform sampler2D tTo;
uniform float progress, time, aspect; uniform vec2 resolution; varying vec2 vUv;
vec4 fromColor(vec2 uv){ return texture2D(tFrom, uv); }
vec4 toColor(vec2 uv){ return texture2D(tTo, uv); }`;
// The two pictures are copies of finished frames, already tone mapped and in the output colour space, so the
// result is written as it is.
const MAIN = /* glsl */ `
void main(){ gl_FragColor = transition(vUv, progress); }`;
const fragment = (body) => `${HEAD}\n${body}\n${MAIN}`;
const RESERVED = ['tFrom', 'tTo', 'progress', 'time', 'aspect', 'resolution'];

function builtIn(name) {
  assert(
    typeof name === 'string' && Object.hasOwn(BUILT_IN, name),
    'UNKNOWN_TRANSITION',
    `Use one of the transitions ${Object.keys(BUILT_IN).join(', ')}.`,
  );
  return BUILT_IN[name];
}

/**
 * The shader and uniform values of a named transition, for a compositor of your own. `uniforms` holds numbers
 * and arrays ready for a shader whose y axis points up. The shader reads the two pictures from `tFrom` and
 * `tTo` and writes the colours it finds, without converting them. shaderTransitions() uses the same values.
 */
export function transitionShader(name, spec = {}) {
  const t = builtIn(name);
  options(spec, Object.keys(t.defaults), `${name} transition`);
  return Object.freeze({
    name,
    moves: t.moves,
    vertex: VERTEX,
    fragment: fragment(t.glsl),
    uniforms: Object.freeze(t.uniforms({ ...t.defaults, ...spec })),
  });
}

// A transition written by the caller: a GLSL body and the default values of its own uniforms.
function customTransition(name, spec) {
  assert(
    /^[a-z][A-Za-z0-9]{0,39}$/.test(name) && !Object.hasOwn(BUILT_IN, name),
    'INVALID_TRANSITION',
    `A transition name starts with a lower-case letter, uses letters and digits, and is not one of ${Object.keys(BUILT_IN).join(', ')}.`,
  );
  options(spec, ['glsl', 'uniforms', 'moves'], `transition ${name}`);
  const glsl = text(spec.glsl, `transition ${name} glsl`, 20000);
  assert(
    /\bvec4\s+transition\s*\(/.test(glsl),
    'INVALID_TRANSITION',
    `Transition ${name} must define vec4 transition(vec2 uv, float p).`,
  );
  const defaults = {};
  options(spec.uniforms ?? {}, Object.keys(spec.uniforms ?? {}), `transition ${name} uniforms`);
  const names = Object.keys(spec.uniforms ?? {});
  assert(names.length <= 16, 'RESOURCE_LIMIT', 'A transition takes up to 16 uniforms of its own.');
  for (const key of names) {
    assert(
      /^[A-Za-z][A-Za-z0-9_]{0,39}$/.test(key) && !RESERVED.includes(key),
      'INVALID_TRANSITION',
      `Uniform ${key} needs a plain name other than ${RESERVED.join(', ')}.`,
    );
    defaults[key] = uniformValue(spec.uniforms[key], `uniform ${key}`);
  }
  const check = (o) => {
    const out = {};
    for (const key of names) {
      out[key] = uniformValue(o[key], `uniform ${key}`);
      assert(
        Array.isArray(out[key]) === Array.isArray(defaults[key]) &&
          (!Array.isArray(out[key]) || out[key].length === defaults[key].length),
        'INVALID_OPTIONS',
        `Uniform ${key} keeps the shape of its default value.`,
      );
    }
    return out;
  };
  return { summary: '', moves: flag(spec.moves ?? false, 'moves'), defaults, uniforms: check, glsl };
}
function uniformValue(value, name) {
  if (typeof value === 'number') return number(value, name, -1e9, 1e9);
  assert(
    Array.isArray(value) && value.length >= 2 && value.length <= 4,
    'INVALID_OPTIONS',
    `${name} is a number or a list of two to four numbers.`,
  );
  return value.map((v) => number(v, name, -1e9, 1e9));
}

// ------------------------------------------------------------------------------- progress (pure)

function easing(value) {
  if (typeof value === 'function') {
    assert(
      Number.isFinite(value(0)) && Number.isFinite(value(1)),
      'INVALID_EASING',
      'An ease function returns a number for every progress from 0 to 1.',
    );
    return value;
  }
  assert(
    typeof value === 'string' && Object.hasOwn(easings, value),
    'INVALID_EASING',
    `ease is a function or one of ${Object.keys(easings).join(', ')}.`,
  );
  return easings[value];
}

/**
 * When a transition runs and how far it has come. `at` is the story time it starts, `duration` its length in
 * seconds at speed 1 and `ease` the curve of its progress. `reverse` plays the same pictures backward, so the
 * frame at a given time after the start equals the forward frame at that time before the end. `speed` plays it
 * faster or slower, and `hurry: {at, speed}` multiplies the speed again from a story time on, for a key pressed
 * while it runs. The result is a pure function of story time.
 */
export function transitionClock(spec = {}) {
  options(spec, ['at', 'duration', 'ease', 'reverse', 'speed', 'hurry'], 'transitionClock');
  const at = number(spec.at ?? 0, 'at', -1e7, 1e7),
    length = number(spec.duration ?? 0.9, 'duration', 0.01, 600),
    speed = number(spec.speed ?? 1, 'speed', 0.01, 100),
    reverse = flag(spec.reverse ?? false, 'reverse'),
    ease = easing(spec.ease ?? 'easeInOut');
  const natural = at + length / speed;
  let hurry = null;
  if (spec.hurry !== undefined) {
    options(spec.hurry, ['at', 'speed'], 'hurry');
    hurry = Object.freeze({
      at: Math.min(natural, Math.max(at, number(spec.hurry.at, 'hurry at', -1e7, 1e7))),
      speed: number(spec.hurry.speed ?? 3.5, 'hurry speed', 1, 100),
    });
  }
  // The share of the transition already played when the hurry begins.
  const played = hurry ? ((hurry.at - at) * speed) / length : 1;
  const end = hurry ? hurry.at + ((1 - played) * length) / (speed * hurry.speed) : natural;
  const linear = (time) => {
    number(time, 'time', -1e7, 1e7);
    if (time <= at) return 0;
    if (time >= end) return 1;
    if (!hurry || time <= hurry.at) return clamp01(((time - at) * speed) / length);
    return clamp01(played + ((time - hurry.at) * speed * hurry.speed) / length);
  };
  const clock = Object.freeze({
    at,
    end,
    duration: end - at,
    reverse,
    /** Linear progress from 0 at the start to 1 at the end, before the ease and the reversal. */
    linear,
    /** The progress to give render(): 0 shows the outgoing view, 1 the incoming one. */
    progress(time) {
      const u = linear(time);
      if (u <= 0) return reverse ? 1 : 0;
      if (u >= 1) return reverse ? 0 : 1;
      return clamp01(ease(reverse ? 1 - u : u));
    },
    /** 'before', 'during' or 'after' the transition. */
    phase(time) {
      number(time, 'time', -1e7, 1e7);
      return time < at ? 'before' : time < end ? 'during' : 'after';
    },
    /** The same clock, playing `by` times faster from `time` on. A clock is hurried once. */
    hurried(time, by = 3.5) {
      number(time, 'time', -1e7, 1e7);
      if (hurry || time >= end) return clock;
      return transitionClock({ at, duration: length, speed, reverse, ease, hurry: { at: time, speed: by } });
    },
  });
  return clock;
}

// -------------------------------------------------------------------------------- warm-up (pure)

const defaultNow = () => globalThis.performance.now();
const defaultWait = () => new Promise((resolve) => globalThis.setTimeout(resolve, 0));

/**
 * Run warm-up steps before play, with a time limit. A step is a function or `{label, run}`. It may return
 * nothing, a promise, or a function that answers true once its work has finished, which is polled. Steps run
 * one after another and the runner gives the page a turn whenever `slice` milliseconds of work have passed.
 * When `limit` milliseconds pass, the returned promise rejects with the code WARM_UP_TIMEOUT and a `report`
 * of what finished, so a loader always ends. `now` and `wait` replace the clock and the pause, for tests.
 */
export async function warmUp(steps, spec = {}) {
  options(spec, ['limit', 'slice', 'now', 'wait', 'onProgress'], 'warmUp');
  assert(Array.isArray(steps) && steps.length <= 4096, 'INVALID_OPTIONS', 'Pass up to 4096 warm-up steps.');
  const limit = number(spec.limit ?? 4000, 'limit', 1, 600000),
    slice = number(spec.slice ?? 8, 'slice', 0, 1000),
    now = spec.now ?? defaultNow,
    wait = spec.wait ?? defaultWait;
  assert(typeof now === 'function' && typeof wait === 'function', 'INVALID_OPTIONS', 'now and wait are functions.');
  assert(
    spec.onProgress === undefined || typeof spec.onProgress === 'function',
    'INVALID_OPTIONS',
    'onProgress is a function of (done, total).',
  );
  const list = steps.map((step, index) => {
    const run = typeof step === 'function' ? step : step?.run;
    assert(typeof run === 'function', 'INVALID_OPTIONS', 'A warm-up step is a function or {label, run}.');
    return { label: typeof step?.label === 'string' ? step.label : `step ${index + 1}`, run };
  });
  const started = now();
  let done = 0,
    sliceStart = started,
    slowest = null;
  const report = () =>
    Object.freeze({ steps: list.length, done, elapsed: now() - started, slowest: slowest && Object.freeze(slowest) });
  const stopIfLate = () => {
    if (now() - started < limit) return;
    const error = new KitError(
      'WARM_UP_TIMEOUT',
      `Warm-up stopped at its limit of ${limit} ms with ${done} of ${list.length} steps finished. The story can still play, but its first transitions may stutter.`,
    );
    error.report = report();
    throw error;
  };
  const pause = async () => {
    await wait();
    sliceStart = now();
  };
  for (const step of list) {
    stopIfLate();
    if (now() - sliceStart >= slice && done > 0) {
      await pause();
      stopIfLate();
    }
    const stepStart = now();
    let pending = step.run();
    if (pending && typeof pending.then === 'function') {
      // A promise is watched rather than awaited, so one that never settles still meets the limit.
      let settled = false,
        failure = null;
      pending.then(
        () => (settled = true),
        (error) => {
          failure = error;
          settled = true;
        },
      );
      pending = () => {
        if (failure) throw failure;
        return settled;
      };
    }
    if (typeof pending === 'function')
      while (!pending()) {
        stopIfLate();
        await pause();
      }
    const ms = now() - stepStart;
    if (!slowest || ms > slowest.ms) slowest = { label: step.label, ms };
    done++;
    spec.onProgress?.(done, list.length);
  }
  return report();
}

// ------------------------------------------------------------------------------ adaptive resolution

/**
 * A quality pack for qualityGovernor() from explainerkit/renderers/three/cinematic that steps the resolution of
 * the two views down when frames are slow and back up when they are fast. `scale` is the starting share of the
 * canvas resolution, `floor` the lowest share and `frameMs` the frame budget.
 */
export function transitionQuality(spec = {}) {
  options(spec, ['frameMs', 'scale', 'floor'], 'transitionQuality');
  const frameMs = number(spec.frameMs ?? 16.7, 'frame budget', 1, 1000),
    scale = number(spec.scale ?? 1, 'scale', 0.25, 1),
    floor = number(spec.floor ?? 0.58, 'floor', 0.25, 1);
  assert(floor <= scale, 'INVALID_OPTIONS', 'floor is at most scale.');
  return Object.freeze({
    interactive: Object.freeze({
      defaultTier: 'transition',
      tiers: Object.freeze({
        transition: Object.freeze({ frameMs, pixelRatio: scale }),
        low: Object.freeze({ frameMs, pixelRatio: floor }),
      }),
      adapt: Object.freeze({ order: Object.freeze(['pixelRatio']) }),
    }),
  });
}

// ------------------------------------------------------------------------------------ frame pool

const MAX_PIXELS = 8_294_400;

/**
 * Frame textures that are reused instead of created for every transition. A frame texture holds a copy of
 * what was just drawn. acquire(width, height) returns a texture of that size in pixels, new or reused, and
 * release(texture) hands it back. The pool keeps up to `idle` unused textures and disposes the oldest beyond that.
 */
export function framePool(T, spec = {}) {
  assert(
    T && typeof T.FramebufferTexture === 'function',
    'INVALID_THREE',
    'Pass the Three.js module namespace as the first argument.',
  );
  options(spec, ['idle'], 'framePool');
  const idleLimit = whole(spec.idle ?? 4, 'idle textures', 0, 32);
  const idle = [],
    busy = new Map();
  let created = 0,
    reused = 0,
    disposed = false;
  return {
    get stats() {
      return Object.freeze({ created, reused, idle: idle.length, busy: busy.size });
    },
    acquire(width, height) {
      assert(!disposed, 'DISPOSED', 'This frame pool was disposed.');
      const w = whole(width, 'frame width', 1, 8192),
        h = whole(height, 'frame height', 1, 8192);
      assert(w * h <= MAX_PIXELS, 'RESOURCE_LIMIT', 'A pooled frame holds up to 3840 x 2160 pixels.');
      const key = `${w}x${h}`;
      let texture;
      const found = idle.findLastIndex((entry) => entry.key === key);
      if (found >= 0) {
        texture = idle.splice(found, 1)[0].texture;
        reused++;
      } else {
        texture = new T.FramebufferTexture(w, h);
        // A push and a zoom read between pixels, so the copy is sampled smoothly.
        texture.minFilter = texture.magFilter = T.LinearFilter;
        texture.generateMipmaps = false;
        created++;
      }
      busy.set(texture, key);
      return texture;
    },
    release(texture) {
      assert(
        busy.has(texture),
        'INVALID_OPTIONS',
        'release() takes a texture that acquire() returned and that is still in use.',
      );
      const key = busy.get(texture);
      busy.delete(texture);
      if (disposed) return texture.dispose();
      idle.push({ key, texture });
      while (idle.length > idleLimit) idle.shift().texture.dispose();
    },
    /** Dispose unused textures, keeping the newest `keep`. */
    trim(keep = 0) {
      whole(keep, 'keep', 0, 32);
      while (idle.length > keep) idle.shift().texture.dispose();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const entry of idle.splice(0)) entry.texture.dispose();
      for (const texture of busy.keys()) texture.dispose();
      busy.clear();
    },
  };
}

// ------------------------------------------------------------------------------------ the stage

const isThree = (T) =>
  T &&
  ['Mesh', 'ShaderMaterial', 'FramebufferTexture', 'WebGLRenderTarget', 'OrthographicCamera', 'Vector4', 'Color'].every(
    (name) => typeof T[name] === 'function',
  );
const RENDERER_METHODS = [
  'render',
  'clear',
  'setRenderTarget',
  'getRenderTarget',
  'getDrawingBufferSize',
  'copyFramebufferToTexture',
];

/**
 * Draw transitions between two views of a Three.js stage. A view is `{scene, camera, update}`, where the
 * optional update(time) poses the scene, or a function of time that draws to the canvas as it always does.
 * render() draws the outgoing view alone at progress 0 and the incoming view alone at progress 1. In between
 * it draws each view to the canvas, copies the picture into a pooled frame texture, and draws the named
 * transition over both copies. The two ends are therefore exactly the pictures the views draw by themselves,
 * whatever tone mapping or finishing pass they use. warm() compiles and draws everything once before play,
 * inside a time limit.
 */
export function shaderTransitions(T, renderer, spec = {}) {
  assert(isThree(T), 'INVALID_THREE', 'Pass the Three.js module namespace as the first argument.');
  assert(
    renderer && RENDERER_METHODS.every((method) => typeof renderer[method] === 'function'),
    'INVALID_RENDERER',
    'Pass a THREE.WebGLRenderer.',
  );
  options(spec, ['scale', 'pool', 'governor', 'transitions', 'reducedMotion'], 'shaderTransitions');
  const governor = spec.governor ?? null;
  assert(
    governor === null || (typeof governor.record === 'function' && typeof governor.settings === 'object'),
    'INVALID_OPTIONS',
    'governor is a qualityGovernor(), for example qualityGovernor(transitionQuality()).',
  );
  let reducedMotion = flag(spec.reducedMotion ?? false, 'reducedMotion');
  let scale = number(spec.scale ?? governor?.settings.pixelRatio ?? 1, 'scale', 0.25, 1);
  const ownsPool = spec.pool === undefined;
  const pool = spec.pool ?? framePool(T);
  assert(
    typeof pool.acquire === 'function' && typeof pool.release === 'function',
    'INVALID_OPTIONS',
    'pool is a framePool().',
  );
  const custom = {};
  options(spec.transitions ?? {}, Object.keys(spec.transitions ?? {}), 'transitions');
  assert(Object.keys(spec.transitions ?? {}).length <= 32, 'RESOURCE_LIMIT', 'Add up to 32 transitions.');
  for (const [name, written] of Object.entries(spec.transitions ?? {})) custom[name] = customTransition(name, written);
  const names = Object.freeze([...Object.keys(BUILT_IN), ...Object.keys(custom)]);
  const definition = (name) => {
    if (typeof name === 'string' && Object.hasOwn(custom, name)) return custom[name];
    assert(
      typeof name === 'string' && Object.hasOwn(BUILT_IN, name),
      'UNKNOWN_TRANSITION',
      `Use one of the transitions ${names.join(', ')}.`,
    );
    return BUILT_IN[name];
  };

  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1),
    quadGeometry = new T.PlaneGeometry(2, 2),
    quad = new T.Mesh(quadGeometry),
    passScene = new T.Scene();
  quad.frustumCulled = false;
  passScene.add(quad);
  const materials = new Map();
  const sizeVector = new T.Vector2(),
    origin = new T.Vector2(0, 0),
    savedViewport = new T.Vector4(),
    savedScissor = new T.Vector4(),
    clearColor = new T.Color();
  let scratch = null,
    lastSize = '',
    disposed = false;

  const vector = (v) =>
    v.length === 2 ? new T.Vector2(...v) : v.length === 3 ? new T.Vector3(...v) : new T.Vector4(...v);
  function material(name) {
    let entry = materials.get(name);
    if (entry) return entry;
    const t = definition(name);
    const uniforms = {
      tFrom: { value: null },
      tTo: { value: null },
      progress: { value: 0 },
      time: { value: 0 },
      aspect: { value: 1 },
      resolution: { value: new T.Vector2(1, 1) },
    };
    for (const [key, value] of Object.entries(t.uniforms({ ...t.defaults })))
      uniforms[key] = { value: Array.isArray(value) ? vector(value) : value };
    entry = {
      definition: t,
      material: new T.ShaderMaterial({
        name: `ek-transition-${name}`,
        uniforms,
        vertexShader: VERTEX,
        fragmentShader: fragment(t.glsl),
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
        blending: T.NoBlending,
      }),
    };
    materials.set(name, entry);
    return entry;
  }
  const chosen = (name) => (reducedMotion && definition(name).moves ? 'fade' : name);

  const checked = new WeakSet();
  function view(value, name) {
    if (typeof value === 'function' || checked.has(value)) return value;
    assert(
      value && typeof value === 'object' && value.scene && value.camera,
      'INVALID_VIEW',
      `${name} is {scene, camera, update} or a function of time that draws to the canvas.`,
    );
    assert(
      value.update === undefined || typeof value.update === 'function',
      'INVALID_VIEW',
      `${name}.update is a function of time.`,
    );
    checked.add(value);
    return value;
  }
  // Draw one view to the canvas, exactly as it is drawn outside a transition.
  function draw(v, time) {
    renderer.setRenderTarget(null);
    if (typeof v === 'function') return void v(time);
    v.update?.(time);
    renderer.render(v.scene, v.camera);
  }
  function copy(texture) {
    // A view may leave its own render target selected. The copy is always of the canvas.
    renderer.setRenderTarget(null);
    renderer.copyFramebufferToTexture(texture, origin);
  }
  // Three.js leaves the last scene's background as the colour that clear() uses. Put the renderer's own
  // clear colour back first, so the canvas is left as it is before anything has been drawn.
  function clearCanvas() {
    renderer.setRenderTarget(null);
    if (typeof renderer.getClearColor === 'function' && typeof renderer.setClearColor === 'function')
      renderer.setClearColor(renderer.getClearColor(clearColor), renderer.getClearAlpha());
    renderer.clear();
  }
  function frameSize() {
    renderer.getDrawingBufferSize(sizeVector);
    const width = Math.max(1, Math.round(sizeVector.x)),
      height = Math.max(1, Math.round(sizeVector.y)),
      w = Math.max(1, Math.round(width * scale)),
      h = Math.max(1, Math.round(height * scale));
    // Frames of an old size will not be asked for again.
    if (lastSize !== `${w}x${h}`) pool.trim?.(0);
    lastSize = `${w}x${h}`;
    return { width, height, w, h };
  }
  // Below full scale, the views are drawn into the bottom left corner of the canvas and copied from there.
  function region(size, work) {
    if (size.w === size.width && size.h === size.height) return work();
    const ratio = renderer.getPixelRatio(),
      test = renderer.getScissorTest();
    renderer.getViewport(savedViewport);
    renderer.getScissor(savedScissor);
    renderer.setViewport(0, 0, size.w / ratio, size.h / ratio);
    renderer.setScissor(0, 0, size.w / ratio, size.h / ratio);
    renderer.setScissorTest(true);
    try {
      return work();
    } finally {
      renderer.setViewport(savedViewport);
      renderer.setScissor(savedScissor);
      renderer.setScissorTest(test);
    }
  }
  function compose(entry, a, b, size, progress, time, values) {
    const U = entry.material.uniforms;
    U.tFrom.value = a;
    U.tTo.value = b;
    U.progress.value = progress;
    U.time.value = time;
    U.aspect.value = size.width / size.height;
    U.resolution.value.set(size.width, size.height);
    for (const [key, value] of Object.entries(values))
      if (Array.isArray(value)) U[key].value.fromArray(value);
      else U[key].value = value;
    quad.material = entry.material;
    renderer.setRenderTarget(null);
    renderer.render(passScene, camera);
  }
  function setScale(next) {
    scale = number(next, 'scale', 0.25, 1);
  }
  const keeping = (work) => {
    const previous = renderer.getRenderTarget();
    try {
      return work();
    } finally {
      renderer.setRenderTarget(previous);
    }
  };
  const frames = (work) => {
    const size = frameSize(),
      a = pool.acquire(size.w, size.h),
      b = pool.acquire(size.w, size.h);
    try {
      return work(a, b, size);
    } finally {
      pool.release(a);
      pool.release(b);
    }
  };

  // Warm-up. A view is fully warm once its programs have been compiled and it has been drawn to the canvas
  // and copied. During play the canvas belongs to the story, so a view can only be made partly warm: its
  // programs are compiled and its geometry and textures are sent to the graphics card through a small target.
  const warmth = new WeakMap(),
    warmTransitions = new Map();
  let queue = Promise.resolve();
  // Commands reach the graphics process later than the call returns. A fence reports when it has caught up.
  function fence() {
    const gl = renderer.getContext?.();
    if (!gl || typeof gl.fenceSync !== 'function') return undefined;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (!sync) return undefined;
    gl.flush();
    return () => {
      if (disposed) return true;
      if (gl.clientWaitSync(sync, 0, 0) === gl.TIMEOUT_EXPIRED) return false;
      gl.deleteSync(sync);
      return true;
    };
  }
  const compiling = (scene, cam) =>
    typeof renderer.compileAsync === 'function'
      ? renderer.compileAsync(scene, cam)
      : void renderer.compile?.(scene, cam);
  function viewSteps(v, time, offscreen, index) {
    const steps = [],
      label = `view ${index + 1}`,
      scene = typeof v === 'function' ? null : v;
    if (scene)
      steps.push({
        label: `${label}: compile`,
        run: () =>
          keeping(() => {
            renderer.setRenderTarget(null);
            scene.update?.(time);
            return compiling(scene.scene, scene.camera);
          }),
      });
    if (!offscreen)
      steps.push({
        label: `${label}: draw and copy`,
        run: () =>
          keeping(() =>
            frames((a, b, size) => {
              region(size, () => {
                draw(v, time);
                copy(a);
              });
              // The canvas is left clear, so a warm-up picture is never shown.
              clearCanvas();
              return fence();
            }),
          ),
      });
    else if (scene) {
      scratch ??= new T.WebGLRenderTarget(64, 64);
      steps.push(
        {
          label: `${label}: compile for a target`,
          run: () =>
            keeping(() => {
              renderer.setRenderTarget(scratch);
              return compiling(scene.scene, scene.camera);
            }),
        },
        {
          label: `${label}: send its data`,
          run: () =>
            keeping(() => {
              renderer.setRenderTarget(scratch);
              scene.update?.(time);
              renderer.render(scene.scene, scene.camera);
              return fence();
            }),
        },
      );
    }
    steps.push({ label: `${label}: done`, run: () => void warmth.set(v, offscreen ? 'data' : 'canvas') });
    return steps;
  }
  function frameStep() {
    return {
      label: 'frame textures',
      // Copying into the two textures creates them on the graphics card. It reads the canvas and changes nothing.
      run: () =>
        keeping(() =>
          frames((a, b) => {
            copy(a);
            copy(b);
            return fence();
          }),
        ),
    };
  }
  function transitionStep(name, offscreen) {
    return {
      label: `transition ${name}`,
      run: () =>
        keeping(() => {
          const entry = material(name);
          if (offscreen) {
            quad.material = entry.material;
            renderer.setRenderTarget(null);
            renderer.compile?.(passScene, camera);
          } else
            frames((a, b, size) => {
              compose(entry, a, b, size, 0.5, 0, entry.definition.uniforms({ ...entry.definition.defaults }));
              clearCanvas();
            });
          warmTransitions.set(name, offscreen ? 'data' : 'canvas');
          return fence();
        }),
    };
  }

  return {
    /** The names this stage accepts: the built-in transitions and the ones passed as `transitions`. */
    names,
    get scale() {
      return scale;
    },
    get reducedMotion() {
      return reducedMotion;
    },
    set reducedMotion(value) {
      reducedMotion = flag(value, 'reducedMotion');
    },
    /** How many frame textures the pool has created and reused, and how many it holds. */
    get stats() {
      return pool.stats;
    },
    /**
     * Draw one frame to the canvas. `progress` 0 draws `from` alone and 1 draws `to` alone. Between them both
     * views are drawn at `time`, copied, and combined by `transition` with its `options`. Returns 'from', 'to'
     * or 'blend'.
     */
    render(s) {
      assert(!disposed, 'DISPOSED', 'These shader transitions were disposed.');
      options(s, ['from', 'to', 'progress', 'transition', 'options', 'time'], 'render');
      const progress = number(s.progress, 'progress', 0, 1),
        time = number(s.time ?? 0, 'time', -1e7, 1e7),
        from = view(s.from, 'from'),
        to = view(s.to, 'to'),
        name = chosen(s.transition ?? 'fade'),
        t = definition(name);
      // Options are read for every frame, so a mistake is reported at once and not only in the middle.
      const given = name === (s.transition ?? 'fade') ? (s.options ?? {}) : {};
      options(given, Object.keys(t.defaults), `${name} transition`);
      const values = t.uniforms({ ...t.defaults, ...given });
      return keeping(() => {
        if (progress <= 0 || progress >= 1) {
          draw(progress <= 0 ? from : to, time);
          return progress <= 0 ? 'from' : 'to';
        }
        frames((a, b, size) => {
          region(size, () => {
            draw(from, time);
            copy(a);
            draw(to, time);
            copy(b);
          });
          compose(material(name), a, b, size, progress, time, values);
        });
        return 'blend';
      });
    },
    /**
     * Compile and draw the given views and transitions once, before they are shown. Before play, call it
     * behind the loader: it draws to the canvas and leaves the canvas clear. During play pass
     * `offscreen: true`, which never draws to the canvas and prepares scene views only in part. Views that
     * are already warm are skipped. Resolves with a report, or rejects with WARM_UP_TIMEOUT after `limit`
     * milliseconds.
     */
    warm(s = {}) {
      options(s, ['views', 'transitions', 'time', 'offscreen', 'limit', 'slice', 'now', 'wait', 'onProgress'], 'warm');
      assert(!disposed, 'DISPOSED', 'These shader transitions were disposed.');
      const offscreen = flag(s.offscreen ?? false, 'offscreen'),
        time = number(s.time ?? 0, 'time', -1e7, 1e7),
        views = s.views ?? [],
        wanted = s.transitions ?? names;
      assert(Array.isArray(views) && views.length <= 256, 'INVALID_OPTIONS', 'views is a list of up to 256 views.');
      assert(Array.isArray(wanted), 'INVALID_OPTIONS', 'transitions is a list of transition names.');
      views.forEach((v, i) => view(v, `views[${i}]`));
      wanted.forEach(definition);
      const run = () => {
        if (disposed) return warmUp([], {});
        const steps = [],
          warmEnough = (level) => level === 'canvas' || (level === 'data' && offscreen);
        views.forEach((v, i) => {
          // A function draws to the canvas, so it can only be warmed before play.
          if (offscreen && typeof v === 'function') return;
          if (!warmEnough(warmth.get(v))) steps.push(...viewSteps(v, time, offscreen, i));
        });
        for (const name of new Set(wanted))
          if (!warmEnough(warmTransitions.get(name))) steps.push(transitionStep(name, offscreen));
        // Creating the two frame textures is work the first transition would otherwise do.
        if (steps.length) steps.unshift(frameStep());
        const pass = {};
        for (const key of ['limit', 'slice', 'now', 'wait', 'onProgress']) if (s[key] !== undefined) pass[key] = s[key];
        return warmUp(steps, pass);
      };
      // One warm-up runs at a time, in the order they were asked for.
      const result = queue.then(run, run);
      queue = result.catch(() => {});
      return result;
    },
    /** 'canvas' when warm() has drawn this view to the canvas, 'data' when it prepared it off screen, or null. */
    warmthOf(v) {
      return warmth.get(v) ?? null;
    },
    /**
     * Report one frame time in milliseconds to the governor. When the governor changes its setting, the
     * resolution of the two views follows. Returns 'drop', 'raise' or null.
     */
    record(ms) {
      assert(governor, 'INVALID_OPTIONS', 'record() needs the governor option.');
      const change = governor.record(ms);
      if (change) setScale(Math.min(1, Math.max(0.25, governor.settings.pixelRatio)));
      return change;
    },
    /** The share of the canvas resolution, 0.25 to 1, at which the two views are drawn during a transition. */
    setScale,
    dispose() {
      if (disposed) return;
      disposed = true;
      warmTransitions.clear();
      for (const entry of materials.values()) entry.material.dispose();
      materials.clear();
      quadGeometry.dispose();
      scratch?.dispose();
      if (ownsPool) pool.dispose();
    },
  };
}
