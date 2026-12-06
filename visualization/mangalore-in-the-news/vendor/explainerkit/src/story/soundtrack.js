import { assert, number, options } from '../core/validate.js';

// A soundtrack for a scroll story: while the song plays, its time scrolls the page; when the reader scrolls by
// hand, the song jumps to the time they scrolled to and plays on from there. The story stays the player's driver
// (scroll position -> story time), so holds, step cards, cues and arrival behave exactly as without music; the
// soundtrack only moves the scroll position and the audio. Reduced motion keeps the music but stops the automatic
// scrolling, so the page only moves when the reader moves it.

const stories = new WeakMap(),
  medias = new WeakMap();
const HAND_KEYS = new Set(['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' ', 'Spacebar']);

/**
 * Let an audio or video element drive an attached scroll story.
 * @param {any} story the object returned by attachStory
 * @param {HTMLMediaElement|any} media
 * @param {{offset?:number, afterEnd?:'stop'|'continue', settle?:number, reducedMotion?:'audio-only'|'pause',
 *   onError?:(error:any)=>void, onChange?:(state:{playing:boolean,time:number,source:string})=>void}} [spec]
 */
export function attachSoundtrack(story, media, spec = {}) {
  options(spec, ['offset', 'afterEnd', 'settle', 'reducedMotion', 'onError', 'onChange'], 'soundtrack');
  assert(
    story && typeof story.seekTime === 'function' && story.timeline && !story.disposed && 'position' in story,
    'INVALID_STORY',
    'Pass a live story from attachStory.',
  );
  assert(
    media &&
      ['play', 'pause', 'addEventListener', 'removeEventListener'].every((k) => typeof media[k] === 'function') &&
      Number.isFinite(media.currentTime),
    'INVALID_MEDIA',
    'Provide an HTMLMediaElement.',
  );
  assert(!stories.has(story) && !medias.has(media), 'MEDIA_OWNED', 'Dispose the existing soundtrack first.');
  const offset = number(spec.offset ?? 0, 'soundtrack offset', 0, 86400),
    afterEnd = spec.afterEnd ?? 'stop',
    settle = number(spec.settle ?? 450, 'settle delay', 0, 5000),
    motion = spec.reducedMotion ?? 'audio-only',
    onError =
      spec.onError ??
      ((error) => {
        throw error;
      }),
    onChange = spec.onChange ?? null;
  assert(['stop', 'continue'].includes(afterEnd), 'INVALID_OPTIONS', 'afterEnd is stop or continue.');
  assert(['audio-only', 'pause'].includes(motion), 'INVALID_OPTIONS', 'reducedMotion is audio-only or pause.');
  assert(typeof onError === 'function', 'INVALID_OPTIONS', 'onError must be a function.');
  assert(onChange === null || typeof onChange === 'function', 'INVALID_OPTIONS', 'onChange must be a function.');
  const host = media.ownerDocument?.defaultView ?? globalThis;
  assert(
    typeof host.requestAnimationFrame === 'function' && typeof host.addEventListener === 'function',
    'UNSUPPORTED_BROWSER',
    'A soundtrack needs animation frames and events.',
  );
  const now = () => host.performance?.now?.() ?? Date.now(),
    reduced = host.matchMedia?.('(prefers-reduced-motion: reduce)') ?? null;
  const duration = () => story.timeline.duration;
  const storyTime = () => story.timeline.sample(story.position).time;
  let disposed = false,
    playing = false,
    request = null,
    handUntil = -Infinity,
    tail = null, // {start: ms, from: seconds} while playing past the end of the audio
    lastTime = 0;
  const removers = [];
  const listen = (target, name, fn, opts) => {
    target.addEventListener(name, fn, opts);
    removers.push(() => target.removeEventListener(name, fn, opts));
  };
  const report = (state, source) => onChange?.(Object.freeze({ playing: state, time: lastTime, source }));
  function fail(error) {
    if (disposed) return;
    stop('error');
    onError(error);
  }
  function schedule() {
    if (!disposed && request === null && playing) request = host.requestAnimationFrame(tick);
  }
  function follow(time) {
    // move the page to the song's time, unless the reader is scrolling or prefers still pages
    lastTime = Math.max(0, Math.min(duration(), time));
    if (reduced?.matches || now() < handUntil) return;
    if (Math.abs(storyTime() - lastTime) * 60 < 1) return; // already within a frame of it
    story.seekTime(lastTime);
  }
  function tick() {
    request = null;
    if (disposed) return;
    if (story.disposed) return dispose();
    try {
      if (tail) {
        const time = tail.from + (now() - tail.start) / 1000;
        follow(time);
        if (time >= duration()) {
          tail = null;
          stop('end');
          return;
        }
      } else if (!media.paused) follow(media.currentTime - offset);
      schedule();
    } catch (error) {
      fail(error);
    }
  }
  function stop(source) {
    const was = playing;
    playing = false;
    tail = null;
    if (request !== null) host.cancelAnimationFrame(request);
    request = null;
    if (!media.paused) media.pause();
    if (was) report(false, source);
  }
  // The reader takes the wheel: for a moment the song stops steering, and when they scroll, the song follows them.
  function hand() {
    handUntil = now() + settle;
  }
  function key(event) {
    if (HAND_KEYS.has(event.key)) hand();
  }
  function scrolled() {
    if (!playing || now() >= handUntil) return;
    try {
      const time = storyTime();
      lastTime = time;
      if (tail) {
        tail = time < media.duration - offset ? null : { start: now(), from: time };
        if (!tail) {
          media.currentTime = time + offset;
          media.play().catch(fail);
        }
      } else if (Math.abs(media.currentTime - offset - time) > 0.2) media.currentTime = time + offset;
    } catch (error) {
      fail(error);
    }
  }
  function ended() {
    if (!playing) return;
    if (afterEnd === 'continue' && media.currentTime - offset < duration()) {
      tail = { start: now(), from: media.currentTime - offset };
      schedule();
    } else stop('end');
  }
  function paused() {
    // a pause from outside (media controls, the operating system) stops the soundtrack too
    if (playing && !tail && media.paused && !media.ended) stop('media');
  }

  async function play() {
    assert(!disposed, 'DISPOSED', 'The soundtrack is disposed.');
    const time = storyTime();
    lastTime = time;
    playing = true;
    report(true, 'play');
    if (time >= duration() - 0.05) story.seekTime(0);
    const from = storyTime();
    if (Number.isFinite(media.duration) && from >= media.duration - offset && afterEnd === 'continue') {
      tail = { start: now(), from };
      schedule();
      return;
    }
    media.currentTime = from + offset;
    if (reduced?.matches && motion === 'pause') {
      stop('reduced-motion');
      return;
    }
    try {
      await media.play();
    } catch (cause) {
      const error = Object.assign(new Error('Playback was refused; start the soundtrack from a click or key press.'), {
        code: 'MEDIA_PLAY_REJECTED',
        cause,
      });
      fail(error);
      throw error;
    }
    if (disposed || !playing) {
      media.pause();
      return;
    }
    schedule();
  }
  function dispose() {
    if (disposed) return;
    stop('dispose');
    disposed = true;
    for (const remove of removers.splice(0)) remove();
    stories.delete(story);
    medias.delete(media);
  }
  stories.set(story, true);
  medias.set(media, true);
  for (const name of ['wheel', 'touchstart', 'touchmove', 'pointerdown'])
    listen(host, name, hand, { passive: true, capture: true });
  listen(host, 'keydown', key, { capture: true });
  listen(host, 'scroll', scrolled, { passive: true, capture: true });
  listen(media, 'ended', ended);
  listen(media, 'pause', paused);
  listen(media, 'error', () =>
    fail(Object.assign(new Error(media.error?.message ?? 'The soundtrack failed to load.'), { code: 'MEDIA_ERROR' })),
  );
  return Object.freeze({
    get playing() {
      return playing;
    },
    get disposed() {
      return disposed;
    },
    get media() {
      return media;
    },
    /** The story time the soundtrack last followed or was moved to. */
    get time() {
      return lastTime;
    },
    play,
    pause() {
      stop('pause');
    },
    toggle() {
      return playing ? (stop('pause'), Promise.resolve()) : play();
    },
    dispose,
  });
}
