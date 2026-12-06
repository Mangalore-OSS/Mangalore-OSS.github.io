import { Scene } from '../core/index.js';
import { assert, options, number } from '../core/validate.js';
import { createClock } from './clock.js';
import { sharedFrameHost } from './frame-host.js';
import { hint, enterProjection, leaveProjection } from '../core/hints.js';

/**
 * Play a native scene through an application-owned projection. The existing
 * player clock owns scheduling; the scene owns inputs, tracks and sampling.
 * No renderer or third-party animation engine is installed by this function.
 * @param {Scene} scene
 * @param {{host?:any,project:(frame:any,context:any)=>void,reducedMotion?:boolean,size?:any,controls?:any}} spec
 */
function noticeEmptyScene() {
  hint('empty-scene-clock', [
    'This projection player plays a scene with no shapes, so it only serves as a clock. Whatever you draw yourself, such as Three.js meshes or canvas calls, is invisible to seeking, export and audits. Put the drawing in the scene: add shapes, or hang your own Three.js objects on scene groups and let the Three renderer draw them:',
    '  const lamp = drawing.group({y: 15}); lamp.to(2, {rotationY: Math.PI}, {duration: 4});',
    "  const renderer = createThreeRenderer(mount, {THREE, coordinateSystem: 'world', assets: [{id: lamp.id, object: myLampMesh}]});",
    '  createProjectionPlayer(drawing, {project: (frame, {time}) => renderer.render(frame, {camera: shots.camera(time, frame), time})});',
    'Guide: docs/modules/spatial-three.md#bring-your-own-threejs-objects',
  ]);
}
const isElement = (value) => !!value && typeof value === 'object' && typeof value.getBoundingClientRect === 'function';

/**
 * Resolves the optional sampling size. An element is measured on every sample and falls back to the scene size
 * while it has no area; a function is trusted application code and must return a valid size.
 */
function sampleSize(size, scene) {
  if (size === undefined) return { width: scene.width, height: scene.height };
  if (isElement(size)) {
    const bounds = size.getBoundingClientRect();
    if (!(bounds.width > 0 && bounds.height > 0)) return { width: scene.width, height: scene.height };
    return { width: Math.min(8192, Math.max(1, bounds.width)), height: Math.min(8192, Math.max(1, bounds.height)) };
  }
  const value = size();
  assert(
    value && typeof value === 'object',
    'INVALID_PROJECTION_SIZE',
    'The size function must return {width, height} in CSS pixels.',
  );
  return {
    width: number(value.width, 'projection width', 1, 8192),
    height: number(value.height, 'projection height', 1, 8192),
  };
}

export function createProjectionPlayer(scene, spec) {
  assert(scene instanceof Scene, 'INVALID_SCENE', 'Use an ExplainerKit scene.');
  options(spec, ['host', 'project', 'reducedMotion', 'size', 'controls'], 'projection player');
  assert(
    spec.size === undefined || typeof spec.size === 'function' || isElement(spec.size),
    'INVALID_PROJECTION_SIZE',
    'size must be a page element to measure or a function that returns {width, height}.',
  );
  assert(
    spec.controls === undefined ||
      (!!spec.controls &&
        typeof spec.controls.append === 'function' &&
        typeof spec.controls.ownerDocument?.createElement === 'function'),
    'INVALID_CONTROL',
    "controls must be a page element that receives the scene's range inputs.",
  );
  assert(typeof spec.project === 'function', 'INVALID_PROJECTION', 'Provide a trusted frame projection callback.');
  assert(
    spec.reducedMotion === undefined || typeof spec.reducedMotion === 'boolean',
    'INVALID_OPTIONS',
    'reducedMotion must be boolean.',
  );
  const host = sharedFrameHost(spec.host ?? globalThis);
  const now = () => host.performance?.now?.() ?? Date.now();
  let model = scene,
    project = spec.project,
    frame = null,
    view = null,
    cost = null,
    error = null,
    lastDuration = scene.duration,
    resetting = false,
    panel = null,
    observer = null,
    unsubscribe = () => {};
  const controlBindings = [];
  const clock = createClock({
    host,
    duration: () => (model ? (lastDuration = model.duration) : lastDuration),
    reducedMotion: spec.reducedMotion,
    sample(time, { reset = false } = {}) {
      const sampledModel = model,
        checkpoint = reset ? sampledModel._checkpoint() : null;
      try {
        if (reset) {
          resetting = true;
          try {
            sampledModel.reset();
          } finally {
            resetting = false;
          }
        }
        const started = now(),
          { width, height } = sampleSize(spec.size, sampledModel),
          sampled = sampledModel.sampleView({ time, ambient: time, width, height }),
          sampledAt = now();
        if (sampled.frame.children.length === 0) noticeEmptyScene();
        enterProjection();
        try {
          project(sampled.frame, { time, ambient: time, view: sampled.view });
        } finally {
          leaveProjection();
        }
        assert(!clock.disposed, 'DISPOSED', 'The player was disposed during projection.');
        const projectedAt = now(),
          nextCost = Object.freeze({
            sampleMS: sampledAt - started,
            projectMS: projectedAt - sampledAt,
            totalMS: projectedAt - started,
          });
        // A projection failure must not commit the new player frame or time.
        frame = sampled.frame;
        view = sampled.view;
        cost = nextCost;
        error = null;
        for (const { parameter, input, output } of controlBindings) {
          const v = parameter.sample(time);
          input.value = String(v);
          output.value = Number(v.toFixed(2)).toString();
        }
        return { frame, view, ambient: time, cost };
      } catch (cause) {
        if (checkpoint) {
          resetting = true;
          try {
            sampledModel._restore(checkpoint);
          } finally {
            resetting = false;
          }
        }
        error = cause;
        throw cause;
      }
    },
  });
  // The same range inputs a mounted player shows for scene.control(), placed in an element the page owns.
  function renderControls(container, list) {
    const doc = container.ownerDocument,
      group = doc.createElement('div');
    group.className = 'explainerkit-controls';
    for (const { parameter, label, step } of list) {
      const wrap = doc.createElement('label'),
        caption = doc.createElement('span'),
        input = doc.createElement('input'),
        output = doc.createElement('output');
      caption.textContent = label;
      input.type = 'range';
      input.min = String(parameter.min);
      input.max = String(parameter.max);
      input.step = String(step);
      input.setAttribute('aria-label', label);
      const handler = () => {
        player.pause();
        parameter.set(Number(input.value));
        clock.emit('interact', { label, value: parameter.value });
      };
      input.addEventListener('input', handler);
      wrap.append(caption, input, output);
      group.append(wrap);
      controlBindings.push({ parameter, input, output, handler });
    }
    container.append(group);
    return group;
  }
  const player = {
    get time() {
      return clock.time;
    },
    get duration() {
      return clock.duration;
    },
    get playing() {
      return clock.playing;
    },
    get disposed() {
      return clock.disposed;
    },
    get reducedMotion() {
      return clock.reducedMotion;
    },
    get frame() {
      return frame;
    },
    get view() {
      return view;
    },
    get error() {
      return error;
    },
    get cost() {
      return cost;
    },
    get speed() {
      return clock.speed;
    },
    set speed(value) {
      clock.speed = value;
    },
    get driver() {
      return clock.driver;
    },
    on(name, listener) {
      return clock.on(name, listener);
    },
    reportError(cause) {
      clock.reportError(cause);
    },
    setDriver(driver) {
      clock.setDriver(driver);
      return player;
    },
    syncTime(seconds, syncOptions) {
      clock.sync(seconds, syncOptions);
      return player;
    },
    seek(seconds, seekOptions = {}) {
      options(seekOptions, ['reset', 'source'], 'projection seek');
      assert(
        seekOptions.reset === undefined || typeof seekOptions.reset === 'boolean',
        'INVALID_OPTIONS',
        'reset must be boolean.',
      );
      clock.seek(seconds, { reset: false, ...seekOptions });
      return player;
    },
    play() {
      clock.play();
      return player;
    },
    pause() {
      clock.pause();
      return player;
    },
    refresh() {
      return clock.refresh();
    },
    profile() {
      assert(!clock.disposed, 'DISPOSED', 'This player has been disposed.');
      return model.profile({ time: clock.time, ambient: clock.time });
    },
    dispose() {
      clock.dispose();
    },
  };
  clock.on('dispose', () => {
    unsubscribe();
    observer?.disconnect();
    for (const c of controlBindings) c.input.removeEventListener('input', c.handler);
    controlBindings.length = 0;
    panel?.remove();
    model = project = frame = view = cost = panel = observer = null;
  });
  try {
    unsubscribe = model.onChange(() => {
      if (!resetting) clock.invalidate();
    });
    // A measured element redraws when its size changes, so the frame always fills the stage.
    const Observer = spec.host?.ResizeObserver ?? globalThis.ResizeObserver;
    if (isElement(spec.size) && typeof Observer === 'function') {
      observer = new Observer(() => {
        if (!clock.disposed) clock.invalidate();
      });
      observer.observe(spec.size);
    }
    if (spec.controls && model.controls.length) panel = renderControls(spec.controls, model.controls);
    clock.refresh();
  } catch (cause) {
    clock.dispose();
    throw cause;
  }
  return Object.freeze(player);
}
