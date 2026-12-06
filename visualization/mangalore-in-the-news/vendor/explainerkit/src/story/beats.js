// One beat script, shown in several ways. A beat is one step of the telling: one caption, one reveal or one
// pause. The script holds each beat's story time and its pace in every manifestation, and each manifestation
// (scroll, video, modes and narration; the deck later) is derived from it. See docs/plans/story-unification-plan.md.
import { assert, number, options, text } from '../core/validate.js';
import { createClock } from '../player/clock.js';
import { attachStory } from './index.js';
import { mountDeck } from './deck.js';

const BEAT_KEYS = ['id', 'chapter', 'caption', 'narration', 'notes', 'enter', 'at', 'pace', 'pauses', 'demo', 'data'];
const SPEECH_KEYS = ['wordsPerSecond', 'lead', 'min', 'max', 'demo'];
/** How long a line takes to say when `pace.say` is 'auto': words / wordsPerSecond + lead, kept in [min, max], plus `demo` seconds when the beat has a demo. */
const SPEECH = Object.freeze({ wordsPerSecond: 2.6, lead: 1.8, min: 3.4, max: 12, demo: 1.4 });
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** The words a beat says: its narration, or else its caption, without Markdown emphasis marks. */
const spoken = (beat) => (beat.narration ?? beat.caption ?? '').replace(/[*_`]/g, '').trim();
const countWords = (line) => (line ? line.split(/\s+/).length : 0);
const PACE_KEYS = ['read', 'say', 'hold'];
const LENGTH = /^\d+(?:\.\d+)?(?:px|vh)$/;
const isLength = (v) =>
  (typeof v === 'number' && Number.isFinite(v) && v > 0) || (typeof v === 'string' && LENGTH.test(v));

function optionalText(value, name, max) {
  if (value === undefined) return undefined;
  return text(value, name, max);
}

function prepareBeat(beat, index, ids, speech) {
  assert(beat && typeof beat === 'object' && !Array.isArray(beat), 'INVALID_STORY_BEAT', 'Each beat is an object.');
  options(beat, BEAT_KEYS, 'story beat');
  const id = beat.id ?? String(index);
  assert(
    typeof id === 'string' && id.length > 0 && id.length <= 128 && !ids.has(id),
    'INVALID_STORY_BEAT',
    'Beat IDs must be unique nonempty strings of at most 128 characters.',
  );
  ids.add(id);
  const pace = beat.pace ?? {};
  assert(pace && typeof pace === 'object' && !Array.isArray(pace), 'INVALID_STORY_BEAT', 'pace is an object.');
  options(pace, PACE_KEYS, 'beat pace');
  assert(pace.read === undefined || isLength(pace.read), 'INVALID_STORY_BEAT', 'pace.read is positive pixels or vh.');
  assert(
    pace.say === undefined || pace.say === 'auto' || (Number.isFinite(pace.say) && pace.say > 0),
    'INVALID_STORY_BEAT',
    "pace.say is a positive number of seconds or 'auto'.",
  );
  assert(
    pace.hold === undefined || ['press', 'time', 'none'].includes(pace.hold),
    'INVALID_STORY_BEAT',
    "pace.hold is 'press', 'time' or 'none'.",
  );
  const pauses = beat.pauses ?? [];
  assert(Array.isArray(pauses) && pauses.length <= 128, 'INVALID_STORY_BEAT', 'pauses is a list of at most 128.');
  const preparedPauses = pauses.map((pause) => {
    assert(pause && typeof pause === 'object', 'INVALID_STORY_BEAT', 'Each pause is an object.');
    options(pause, ['at', 'read', 'controls'], 'beat pause');
    assert(
      pause.read === undefined || isLength(pause.read),
      'INVALID_STORY_BEAT',
      'pause.read is positive pixels or vh.',
    );
    return Object.freeze({
      at: number(pause.at, 'pause time', 0, 86400),
      read: pause.read,
      controls: pause.controls,
    });
  });
  assert(beat.demo === undefined || typeof beat.demo === 'function', 'INVALID_STORY_BEAT', 'demo is a function.');
  return {
    id,
    index,
    chapter: optionalText(beat.chapter, 'beat chapter', 200),
    caption: optionalText(beat.caption, 'beat caption', 2000),
    narration: optionalText(beat.narration, 'beat narration', 2000),
    notes: optionalText(beat.notes, 'beat notes', 10000),
    enter: optionalText(beat.enter, 'beat enter', 64),
    given: beat.at === undefined ? undefined : number(beat.at, 'beat at', 0, 86400),
    say: typeof pace.say === 'number' ? pace.say : undefined,
    auto: pace.say === 'auto',
    pace: Object.freeze({ read: pace.read, say: pace.say, hold: pace.hold }),
    pauses: Object.freeze(preparedPauses),
    demo: beat.demo,
    data: beat.data,
  };
}

/** Fills in `say` for beats whose pace.say is 'auto', from the words they say. */
function estimateSpeech(beat, speech) {
  if (!beat.auto) return;
  const words = countWords(spoken(beat));
  assert(words > 0, 'INVALID_STORY_BEAT', `Beat "${beat.id}" has pace.say 'auto' but no narration or caption to time.`);
  beat.say = clamp(words / speech.wordsPerSecond + speech.lead, speech.min, speech.max) + (beat.demo ? speech.demo : 0);
}

function prepareSpeech(value = {}) {
  assert(value && typeof value === 'object', 'INVALID_STORY_OPTIONS', 'speech is an object.');
  options(value, SPEECH_KEYS, 'story speech');
  const out = { ...SPEECH, ...value };
  number(out.wordsPerSecond, 'speech.wordsPerSecond', 0.1, 20);
  number(out.lead, 'speech.lead', 0, 60);
  number(out.min, 'speech.min', 0, 600);
  number(out.max, 'speech.max', out.min, 600);
  number(out.demo, 'speech.demo', 0, 600);
  return Object.freeze(out);
}

/**
 * Works out each beat's story time. A beat starts at its `at` when one is written, and otherwise where the beat
 * before it ends. Between two written times, beats with `pace.say` keep that length and the others share what is
 * left equally. The last beat ends at the story's duration.
 */
function placeBeats(beats, duration) {
  const anchors = beats.map((b, i) => (i === 0 ? (b.given ?? 0) : b.given));
  assert(anchors[0] === 0, 'INVALID_STORY_BEAT', 'The first beat starts at time 0.');
  let i = 0;
  while (i < beats.length) {
    let j = i + 1;
    while (j < beats.length && anchors[j] === undefined) j++;
    const from = anchors[i],
      to = j < beats.length ? anchors[j] : duration,
      run = beats.slice(i, j);
    assert(to > from, 'INVALID_STORY_BEAT', 'Beat times must increase and lie inside the story duration.');
    const said = run.reduce((sum, b) => sum + (b.say ?? 0), 0),
      open = run.filter((b) => b.say === undefined).length,
      spare = to - from - said;
    assert(
      spare >= -1e-9,
      'INVALID_STORY_BEAT',
      'The spoken lengths of these beats are longer than the time they have.',
    );
    let t = from;
    run.forEach((b, k) => {
      const share = b.say ?? (open ? spare / open : 0);
      const last = k === run.length - 1;
      b.at = t;
      b.end = last ? to : t + share;
      assert(b.end > b.at, 'INVALID_STORY_BEAT', 'Every beat needs some story time.');
      t = b.end;
    });
    i = j;
  }
}

/**
 * Creates a story from one beat script. Each manifestation is a method on the result; `scroll` is the first.
 * @param {{beats: readonly object[], duration?: number, scene?: {duration?: number}}} spec
 */
export function createStory(spec = {}) {
  options(spec, ['beats', 'duration', 'scene', 'speech', 'blend'], 'story');
  const list = spec.beats;
  assert(Array.isArray(list) && list.length > 0 && list.length <= 256, 'INVALID_STORY_BEATS', 'Use one to 256 beats.');
  const speech = prepareSpeech(spec.speech),
    blend = number(spec.blend ?? 0, 'story blend', 0, 600);
  const ids = new Set(),
    prepared = list.map((beat, i) => prepareBeat(beat, i, ids));
  for (const beat of prepared) estimateSpeech(beat, speech);
  const said = prepared.every((b, i) => b.say !== undefined && (i === 0 || b.given === undefined))
    ? prepared.reduce((sum, b) => sum + b.say, 0)
    : undefined;
  const duration = number(spec.duration ?? spec.scene?.duration ?? said, 'story duration', 0.000001, 86400);
  placeBeats(prepared, duration);
  const beats = Object.freeze(
    prepared.map((b) => {
      for (const pause of b.pauses)
        assert(
          pause.at >= b.at && pause.at <= b.end,
          'INVALID_STORY_BEAT',
          `Pause at ${pause.at} lies outside beat "${b.id}" (${b.at} to ${b.end}).`,
        );
      const { given: _given, say: _say, auto: _auto, ...rest } = b;
      return Object.freeze(rest);
    }),
  );
  const byId = new Map(beats.map((b) => [b.id, b]));

  const beatAt = (time) => {
    number(time, 'story time', -1e9, 1e9);
    let found = beats[0];
    for (const b of beats) if (time >= b.at) found = b;
    return found;
  };

  /** The scroll acts for attachStory: one act per beat, its pauses as holds. */
  const acts = ({ read = '220vh', pause = '40vh' } = {}) => {
    assert(isLength(read) && isLength(pause), 'INVALID_STORY_OPTIONS', 'read and pause are positive pixels or vh.');
    return beats.map((b) => ({
      id: b.id,
      from: b.at,
      to: b.end,
      length: b.pace.read ?? read,
      holds: b.pauses.map((p) => ({
        at: p.at,
        length: p.read ?? pause,
        ...(p.controls === undefined ? {} : { controls: p.controls }),
      })),
    }));
  };

  /**
   * Shows the story as a scroll story. Takes every attachStory option except `acts`, plus `read` and `pause`
   * (default scroll lengths) and `onBeat(beat)`.
   */
  const scroll = (player, options_ = {}) => {
    assert(options_ && typeof options_ === 'object', 'INVALID_STORY_OPTIONS', 'Scroll options are an object.');
    assert(!Object.hasOwn(options_, 'acts'), 'INVALID_STORY_OPTIONS', 'A story makes its own acts from its beats.');
    const { read, pause, onBeat, onAct, ...rest } = options_;
    assert(onBeat === undefined || typeof onBeat === 'function', 'INVALID_STORY_OPTIONS', 'onBeat is a function.');
    assert(
      Math.abs((player?.duration ?? duration) - duration) < 1e-6,
      'INVALID_STORY_OPTIONS',
      `The player lasts ${player?.duration} seconds but the beats cover ${duration}.`,
    );
    const handle = attachStory(player, {
      ...rest,
      acts: acts({ read, pause }),
      onAct:
        onBeat || onAct
          ? (id, ...more) => {
              onAct?.(id, ...more);
              onBeat?.(byId.get(id), ...more);
            }
          : undefined,
    });
    return handle;
  };

  /**
   * The story position for a story time: the beat's index plus how far the story has moved on toward the next
   * beat. The fraction rises from 0 to 1 over the last `blend` seconds of a beat, so a camera or caption can ease
   * from one beat to the next.
   */
  const position = (time) => {
    number(time, 'story time', -1e9, 1e9);
    const beat = beatAt(time);
    if (beat.index === beats.length - 1) return beat.index;
    const span = Math.min(blend, beat.end - beat.at);
    if (span <= 0) return beat.index;
    return beat.index + clamp((time - (beat.end - span)) / span, 0, 1);
  };
  /** The story time for a story position; the inverse of `position` wherever the position is moving. */
  const timeAt = (value) => {
    number(value, 'story position', -1e9, 1e9);
    const k = clamp(Math.floor(value), 0, beats.length - 1),
      f = clamp(value - k, 0, 1),
      beat = beats[k],
      span = Math.min(blend, beat.end - beat.at);
    return f > 0 ? beat.end - span + f * span : beat.at;
  };
  const chapters = Object.freeze(
    beats.filter((b) => b.chapter !== undefined).map((b) => Object.freeze({ title: b.chapter, at: b.at, beat: b.id })),
  );

  /**
   * Plays the story by itself on a clock, with an optional player bar. Returns a controller; `modes` switches
   * between it and a scroll story.
   */
  const video = (spec_ = {}) => {
    options(spec_, ['host', 'bar', 'keys', 'onTime', 'onBeat', 'onInteract', 'active'], 'story video');
    const host = spec_.host ?? globalThis;
    for (const key of ['onTime', 'onBeat', 'onInteract'])
      assert(
        spec_[key] === undefined || typeof spec_[key] === 'function',
        'INVALID_STORY_OPTIONS',
        `${key} is a function.`,
      );
    const bar = spec_.bar ?? null;
    if (bar) options(bar, ['element', 'play', 'track', 'fill', 'time', 'ticks'], 'story video bar');
    assert(
      !bar?.ticks || bar.ticks === 'chapters' || typeof bar.ticks === 'function',
      'INVALID_STORY_OPTIONS',
      "bar.ticks is 'chapters' or a function of (beat, index).",
    );
    const format = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
    let time = 0,
      current = null,
      active = spec_.active ?? true;
    const paint = () => {
      if (bar?.fill) bar.fill.style.transform = `scaleX(${(time / duration).toFixed(4)})`;
      if (bar?.time) bar.time.textContent = `${format(time)} / ${format(duration)}`;
    };
    const clock = createClock({
      host,
      duration,
      sample: (t) => {
        time = t;
        paint();
        spec_.onTime?.(t);
        const beat = beatAt(t);
        if (beat !== current) {
          current = beat;
          spec_.onBeat?.(beat);
        }
      },
    });
    const cleanup = [];
    const listen = (target, name, fn, opts) => {
      target.addEventListener(name, fn, opts);
      cleanup.push(() => target.removeEventListener(name, fn, opts));
    };
    const toggle = () => {
      if (clock.playing) clock.pause();
      else {
        if (clock.time >= duration - 0.05) clock.seek(0);
        clock.play();
      }
    };
    const seekKeepingPlay = (t) => {
      const playing = clock.playing;
      clock.seek(clamp(t, 0, duration));
      if (playing) clock.play();
    };
    const step = (delta) => {
      const k = clamp(Math.round(position(clock.time)) + delta, 0, beats.length - 1);
      seekKeepingPlay(beats[k].at);
    };
    if (bar) {
      if (bar.element) bar.element.hidden = !active;
      cleanup.push(clock.on('play', () => bar.element?.classList.add('playing')));
      cleanup.push(clock.on('pause', () => bar.element?.classList.remove('playing')));
      if (bar.play)
        listen(bar.play, 'click', () => {
          spec_.onInteract?.();
          toggle();
        });
      if (bar.track) {
        const fromPointer = (e) => {
          const r = bar.track.getBoundingClientRect();
          clock.seek(clamp((e.clientX - r.left) / r.width, 0, 1) * duration);
        };
        listen(bar.track, 'pointerdown', (e) => {
          spec_.onInteract?.();
          const playing = clock.playing;
          fromPointer(e);
          bar.track.setPointerCapture?.(e.pointerId);
          const move = (ev) => fromPointer(ev);
          bar.track.addEventListener('pointermove', move);
          bar.track.addEventListener(
            'pointerup',
            () => {
              bar.track.removeEventListener('pointermove', move);
              if (playing) clock.play();
            },
            { once: true },
          );
        });
        if (bar.ticks) {
          const doc = bar.track.ownerDocument;
          beats.forEach((beat, i) => {
            const mark = bar.ticks === 'chapters' ? beat.chapter !== undefined : bar.ticks(beat, i);
            if (!mark) return;
            const tick = doc.createElement('i');
            tick.style.left = `${(beat.at / duration) * 100}%`;
            bar.track.appendChild(tick);
            cleanup.push(() => tick.remove());
          });
        }
      }
    }
    if (spec_.keys !== false && typeof host.addEventListener === 'function')
      listen(host, 'keydown', (e) => {
        if (!active || e.target?.closest?.('a, input, textarea, select, [contenteditable]')) return;
        if (e.code === 'Space') {
          e.preventDefault();
          spec_.onInteract?.();
          toggle();
        } else if (e.code === 'ArrowRight' || e.code === 'ArrowLeft') step(e.code === 'ArrowRight' ? 1 : -1);
      });
    paint();
    return Object.freeze({
      clock,
      get time() {
        return clock.time;
      },
      get playing() {
        return clock.playing;
      },
      get active() {
        return active;
      },
      get position() {
        return position(clock.time);
      },
      get beat() {
        return beatAt(clock.time);
      },
      play: () => clock.play(),
      pause: () => clock.pause(),
      toggle,
      seek: (t) => seekKeepingPlay(number(t, 'story time', 0, duration)),
      seekBeat: (which) => {
        const beat = typeof which === 'number' ? beats[which] : byId.get(which);
        assert(beat, 'INVALID_STORY_OPTIONS', `No beat ${String(which)}.`);
        seekKeepingPlay(beat.at);
      },
      next: () => step(1),
      previous: () => step(-1),
      setActive(on) {
        active = Boolean(on);
        if (bar?.element) bar.element.hidden = !active;
        if (!active) clock.pause();
      },
      dispose() {
        for (const fn of cleanup.splice(0)) fn();
        clock.dispose();
      },
    });
  };

  /**
   * Switches between showing the story as a scroll story and as a video, and keeps the reader's beat. `scroll` is
   * the object `script.scroll` returns, or `{position(), go(position)}` for a page that scrolls by itself.
   */
  const modes = (spec_ = {}) => {
    options(spec_, ['start', 'scroll', 'video', 'onChange', 'storageKey'], 'story modes');
    const v = spec_.video;
    assert(
      v && typeof v.setActive === 'function',
      'INVALID_STORY_OPTIONS',
      'modes needs the controller script.video returns.',
    );
    const given = spec_.scroll;
    assert(given && typeof given === 'object', 'INVALID_STORY_OPTIONS', 'modes needs a scroll story or adapter.');
    const scroller =
      typeof given.position === 'function' && typeof given.go === 'function'
        ? given
        : {
            position: () => position(given.timeline.sample(given.position).time),
            go: (p) => given.seekTime(timeAt(p)),
          };
    assert(
      typeof scroller.position === 'function' && typeof scroller.go === 'function',
      'INVALID_STORY_OPTIONS',
      'A scroll adapter has position() and go(position).',
    );
    assert(
      spec_.onChange === undefined || typeof spec_.onChange === 'function',
      'INVALID_STORY_OPTIONS',
      'onChange is a function.',
    );
    const key = spec_.storageKey === undefined ? null : text(spec_.storageKey, 'storageKey', 200);
    const remember = (value) => {
      if (!key) return;
      try {
        globalThis.localStorage?.setItem(key, value);
      } catch {
        // Storage can be unavailable in private or embedded contexts.
      }
    };
    let saved = null;
    if (key)
      try {
        saved = globalThis.localStorage?.getItem(key) ?? null;
      } catch {
        saved = null;
      }
    const start = saved === 'video' || saved === 'scroll' ? saved : (spec_.start ?? 'scroll');
    assert(start === 'scroll' || start === 'video', 'INVALID_STORY_OPTIONS', "start is 'scroll' or 'video'.");
    let mode = null;
    const set = (next, { play = true } = {}) => {
      assert(next === 'scroll' || next === 'video', 'INVALID_STORY_OPTIONS', "A mode is 'scroll' or 'video'.");
      if (next === mode) return;
      const previous = mode;
      if (next === 'video') {
        const k = clamp(Math.round(scroller.position()), 0, beats.length - 1);
        v.setActive(true);
        v.clock.seek(Math.min(duration - 0.01, beats[k].at));
        if (play) v.play();
      } else {
        const k = clamp(Math.round(v.position), 0, beats.length - 1);
        v.setActive(false);
        if (previous) scroller.go(k);
      }
      mode = next;
      remember(mode);
      spec_.onChange?.(mode, previous);
    };
    if (start === 'video') set('video', { play: !saved });
    else {
      v.setActive(false);
      mode = 'scroll';
      spec_.onChange?.(mode, null);
    }
    return Object.freeze({
      get mode() {
        return mode;
      },
      set,
      toggle: () => set(mode === 'video' ? 'scroll' : 'video'),
    });
  };

  /**
   * The narration as text: Markdown with one paragraph per beat and a heading where a chapter starts, or the
   * lines themselves with their times.
   */
  const narration = (spec_ = {}) => {
    options(spec_, ['title', 'format', 'timing'], 'story narration');
    const fmt = spec_.format ?? 'markdown';
    assert(fmt === 'markdown' || fmt === 'lines', 'INVALID_STORY_OPTIONS', "format is 'markdown' or 'lines'.");
    let chapter;
    const lines = beats.map((b) => {
      if (b.chapter !== undefined) chapter = b.chapter;
      return Object.freeze({ id: b.id, at: b.at, end: b.end, chapter, text: spoken(b) });
    });
    if (fmt === 'lines') return Object.freeze(lines);
    const clockText = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
    const out = [];
    if (spec_.title !== undefined) out.push(`# ${text(spec_.title, 'narration title', 500)}`, '');
    for (const b of beats) {
      const line = lines[b.index];
      if (!line.text) continue;
      if (b.chapter !== undefined) out.push(`## ${b.chapter}`, '');
      out.push(spec_.timing ? `<!-- ${clockText(b.at)} ${b.id} -->` : null, line.text, '');
    }
    return (
      out
        .filter((l) => l !== null)
        .join('\n')
        .trimEnd() + '\n'
    );
  };

  /**
   * Presents the story as a deck run by key presses, with notes, an overview, a black screen, automatic mode and a
   * help panel in the house style. `player` is the story's player; see `mountDeck` in deck.js for the options.
   */
  const deck = (player, spec_ = {}) => mountDeck(api, player, spec_);

  const api = Object.freeze({
    duration,
    blend,
    beats,
    chapters,
    beat: (id) => byId.get(id),
    beatAt,
    position,
    timeAt,
    acts,
    scroll,
    video,
    modes,
    narration,
    deck,
  });
  return api;
}
