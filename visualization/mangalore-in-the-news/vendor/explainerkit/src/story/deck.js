// A deck: a story run by key presses in front of an audience. One press plays the next beat and holds at its end;
// a press during a beat's motion speeds it up instead of skipping it; going back plays the beat in reverse, faster.
// Automatic mode moves on after each hold, which turns the deck into a film. The shell around the slides (counter,
// notes, presenter window, overview, black screen, help and themes) follows the owner's house style.
import { assert, number, options, text } from '../core/validate.js';
import { DECK_THEMES } from './deck-themes.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const EPSILON = 1e-3;

/**
 * The deck's navigation, with no page code: which beat is showing, the motion toward it, automatic mode and the
 * black screen. `player` needs `seek(time)` and `duration`; `host` supplies animation frames and the time.
 */
export function deckController(script, player, spec = {}) {
  options(
    spec,
    ['host', 'start', 'speedUp', 'reverseSpeed', 'autoHold', 'reducedMotion', 'onBeat', 'onChange'],
    'deck options',
  );
  assert(script && Array.isArray(script.beats), 'INVALID_STORY_OPTIONS', 'A deck needs a story made by createStory.');
  assert(
    player && typeof player.seek === 'function' && !player.disposed,
    'INVALID_PLAYER',
    'A deck needs a live player.',
  );
  const host = spec.host ?? globalThis;
  assert(
    typeof host.requestAnimationFrame === 'function' && typeof host.cancelAnimationFrame === 'function',
    'UNSUPPORTED_BROWSER',
    'A deck needs animation frames.',
  );
  const now = () => (host.performance?.now?.() ?? Date.now()) / 1000;
  const beats = script.beats,
    last = beats.length - 1,
    speedUp = number(spec.speedUp ?? 3.5, 'deck speedUp', 1, 50),
    reverseSpeed = number(spec.reverseSpeed ?? 1.8, 'deck reverseSpeed', 0.1, 50),
    autoHold = number(spec.autoHold ?? 2, 'deck autoHold', 0, 3600);
  for (const key of ['onBeat', 'onChange'])
    assert(
      spec[key] === undefined || typeof spec[key] === 'function',
      'INVALID_STORY_OPTIONS',
      `${key} is a function.`,
    );
  const reduced = spec.reducedMotion ?? host.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false;
  /** Where beat k holds: just before the next beat begins, so the slide shows beat k's last frame. */
  const holdAt = (k) => Math.max(beats[k].at, beats[k].end - EPSILON);
  let index = 0,
    time = 0,
    target = 0,
    speed = 1,
    direction = 0,
    frame = null,
    stamp = null,
    auto = false,
    black = false,
    autoTimer = null,
    disposed = false;
  const state = () =>
    Object.freeze({ index, beat: beats[index], moving: direction !== 0, auto, black, time, count: beats.length });
  const changed = () => spec.onChange?.(state());
  const show = (t) => {
    time = clamp(t, 0, script.duration);
    player.seek(time);
  };
  const clearAuto = () => {
    if (autoTimer !== null) host.clearTimeout?.(autoTimer);
    autoTimer = null;
  };
  const scheduleAuto = () => {
    clearAuto();
    if (!auto || index >= last || beats[index].pace.hold === 'press') return;
    autoTimer = host.setTimeout?.(() => {
      autoTimer = null;
      if (auto && direction === 0) next();
    }, autoHold * 1000);
  };
  const settle = () => {
    direction = 0;
    speed = 1;
    frame = null;
    stamp = null;
    show(target);
    changed();
    // A beat whose hold is 'none' never waits: the deck flows straight on to the next one.
    if (beats[index].pace.hold === 'none' && index < last) next();
    else scheduleAuto();
  };
  const tick = () => {
    frame = null;
    if (disposed || direction === 0) return;
    const t = now(),
      dt = stamp === null ? 0 : Math.min(0.1, t - stamp);
    stamp = t;
    const step = dt * speed * (direction > 0 ? 1 : reverseSpeed);
    const nextTime = time + direction * step;
    if ((direction > 0 && nextTime >= target) || (direction < 0 && nextTime <= target)) {
      settle();
      return;
    }
    show(nextTime);
    frame = host.requestAnimationFrame(tick);
  };
  const moveTo = (k, { animate = true } = {}) => {
    clearAuto();
    const from = time;
    index = k;
    target = holdAt(k);
    const enter = beats[k];
    spec.onBeat?.(enter, k);
    if (!animate || reduced || Math.abs(target - from) < EPSILON) {
      if (frame !== null) host.cancelAnimationFrame(frame);
      settle();
      return;
    }
    // Forward: play the beat from its start. Back: run the current beat in reverse to the previous hold.
    if (target > from) show(Math.max(from, enter.at));
    direction = target > time ? 1 : -1;
    speed = 1;
    stamp = null;
    changed();
    if (frame === null) frame = host.requestAnimationFrame(tick);
  };
  function next() {
    if (disposed) return;
    if (direction > 0) {
      speed = speedUp;
      return;
    }
    // The current beat has not played to its hold yet (a deck opens on the first beat's opening frame): play it.
    if (time < holdAt(index) - EPSILON) moveTo(index);
    else if (index < last) moveTo(index + 1);
  }
  const previous = () => {
    if (disposed) return;
    if (direction < 0) {
      speed = speedUp;
      return;
    }
    if (index > 0) moveTo(index - 1);
  };
  const goTo = (which) => {
    const k = typeof which === 'number' ? which : beats.findIndex((b) => b.id === which);
    assert(Number.isInteger(k) && k >= 0 && k <= last, 'INVALID_STORY_OPTIONS', `No beat ${String(which)}.`);
    moveTo(k, { animate: false });
  };
  const start = spec.start ?? 0;
  index =
    typeof start === 'number'
      ? clamp(Math.round(start), 0, last)
      : Math.max(
          0,
          beats.findIndex((b) => b.id === start),
        );
  target = holdAt(index);
  show(index === 0 ? beats[0].at : target);
  if (index > 0) spec.onBeat?.(beats[index], index);
  return Object.freeze({
    get index() {
      return index;
    },
    get beat() {
      return beats[index];
    },
    get state() {
      return state();
    },
    next,
    previous,
    goTo,
    setAuto(on) {
      auto = Boolean(on);
      if (auto && direction === 0) scheduleAuto();
      else if (!auto) clearAuto();
      changed();
    },
    toggleAuto() {
      this.setAuto(!auto);
    },
    setBlack(on) {
      black = Boolean(on);
      changed();
    },
    toggleBlack() {
      this.setBlack(!black);
    },
    dispose() {
      disposed = true;
      clearAuto();
      if (frame !== null) host.cancelAnimationFrame(frame);
      frame = null;
    },
  });
}

/** CSS for the deck shell: the house-style themes as tokens, then the shell's parts. */
function deckStyle() {
  const themes = DECK_THEMES.map((t, i) => {
    const sel = `${i === 0 ? '.explainerkit-deck, ' : ''}.explainerkit-deck[data-theme="${t.id}"]`;
    const body = Object.entries(t.tokens)
      .map(([k, v]) => `${k}:${v}`)
      .join(';');
    return `${sel}{${body}}`;
  }).join('\n');
  return `${themes}
.explainerkit-deck{--font:Poppins,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;--font-display:var(--font);position:fixed;inset:0;pointer-events:none;z-index:2147483000;font:14px/1.45 var(--font);color:var(--ink)}
.explainerkit-deck[data-theme]{--font-display:var(--font)}
.explainerkit-deck *{box-sizing:border-box}
.explainerkit-deck button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}
.explainerkit-deck a{text-decoration:none;color:inherit}
.explainerkit-deck .ek-hud{position:absolute;right:16px;bottom:14px;display:flex;gap:10px;align-items:center;padding:6px 12px;border-radius:999px;background:var(--panel);border:var(--panel-border);color:var(--ink2);font-variant-numeric:tabular-nums;transition:opacity .4s;pointer-events:auto}
.explainerkit-deck.idle .ek-hud{opacity:0}
.explainerkit-deck .ek-hud b{color:var(--ink);font-weight:500}
.explainerkit-deck .ek-hud .ek-auto{color:var(--accent)}
.explainerkit-deck .ek-notes{position:absolute;left:16px;right:16px;bottom:56px;max-height:34vh;overflow:auto;padding:14px 18px;border-radius:var(--radius-panel);background:var(--panel);border:var(--panel-border);pointer-events:auto}
.explainerkit-deck .ek-notes h3,.explainerkit-deck .ek-sheet h2{margin:0 0 6px;font:600 13px/1.3 var(--font-display);color:var(--ink2);letter-spacing:.02em}
.explainerkit-deck .ek-notes p{margin:0 0 8px;white-space:pre-wrap}
.explainerkit-deck .ek-notes .ek-next{color:var(--ink3)}
.explainerkit-deck .ek-black{position:absolute;inset:0;background:#000;pointer-events:auto}
.explainerkit-deck .ek-sheet{position:absolute;inset:0;overflow:auto;padding:48px max(16px,6vw);background:var(--bg);background-image:var(--page-texture);pointer-events:auto}
.explainerkit-deck .ek-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px}
.explainerkit-deck .ek-card{display:flex;flex-direction:column;gap:6px;min-height:110px;padding:14px;text-align:left;border-radius:var(--radius-panel);background:var(--panel);border:var(--panel-border);color:var(--ink2)}
.explainerkit-deck .ek-card small{color:var(--ink3);font-variant-numeric:tabular-nums}
.explainerkit-deck .ek-card:hover{color:var(--ink)}
.explainerkit-deck .ek-card.on{color:var(--accent)}
.explainerkit-deck .ek-keys{display:grid;grid-template-columns:auto 1fr;gap:6px 18px;margin:0 0 28px}
.explainerkit-deck .ek-keys dt{font-family:ui-monospace,Menlo,monospace;color:var(--accent)}
.explainerkit-deck .ek-keys dd{margin:0;color:var(--ink2)}
.explainerkit-deck .ek-themes{display:flex;flex-wrap:wrap;gap:8px 16px}
.explainerkit-deck .ek-themes button{color:var(--ink3)}
.explainerkit-deck .ek-themes button:hover{color:var(--ink)}
.explainerkit-deck .ek-themes button.on{color:var(--accent)}
.explainerkit-deck .ek-say{position:absolute;left:50%;top:16px;transform:translateX(-50%);padding:6px 14px;border-radius:999px;background:var(--panel);color:var(--ink2);pointer-events:none}
@media (max-width:600px){.explainerkit-deck .ek-notes{bottom:52px;max-height:42vh}.explainerkit-deck .ek-sheet{padding:28px 16px}}
@media (prefers-reduced-motion:reduce){.explainerkit-deck .ek-hud{transition:none}}`;
}

const KEYS = [
  ['→  Space  click', 'Next beat; press again to speed up its motion'],
  ['←', 'Previous beat, played in reverse'],
  ['Home  End', 'First or last beat'],
  ['A', 'Automatic mode on or off'],
  ['N', 'Notes on the slide'],
  ['P', 'Notes in a second window'],
  ['O', 'Overview of every beat'],
  ['B  .', 'Black screen'],
  ['F', 'Full screen'],
  ['?', 'This help'],
  ['Esc', 'Close'],
];

/**
 * Presents the story as a deck. `player` is the story's player (anything with `seek` and `duration`), and
 * `stage` is the element a click advances on. Returns the controller plus the shell's `dispose`.
 */
export function mountDeck(script, player, spec = {}) {
  options(
    spec,
    [
      'stage',
      'theme',
      'notes',
      'keys',
      'hash',
      'start',
      'speedUp',
      'reverseSpeed',
      'autoHold',
      'reducedMotion',
      'onBeat',
      'idle',
    ],
    'deck options',
  );
  const doc = spec.stage?.ownerDocument ?? globalThis.document,
    win = doc?.defaultView;
  assert(doc && win, 'UNSUPPORTED_BROWSER', 'A deck needs a document.');
  const themeIds = DECK_THEMES.map((t) => t.id);
  const storedTheme = (() => {
    try {
      return win.localStorage?.getItem('explainerkit-deck-theme');
    } catch {
      return null;
    }
  })();
  let theme = spec.theme ?? (themeIds.includes(storedTheme) ? storedTheme : 'matte');
  assert(themeIds.includes(theme), 'INVALID_STORY_OPTIONS', `theme is one of ${themeIds.join(', ')}.`);
  if (!doc.getElementById('explainerkit-deck-style')) {
    const style = doc.createElement('style');
    style.id = 'explainerkit-deck-style';
    style.textContent = deckStyle();
    doc.head.append(style);
  }
  const root = doc.createElement('div');
  root.className = 'explainerkit-deck';
  root.dataset.theme = theme;
  root.setAttribute('role', 'region');
  root.setAttribute('aria-label', 'Deck controls');
  const el = (tag, cls, txt) => {
    const node = doc.createElement(tag);
    if (cls) node.className = cls;
    if (txt !== undefined) node.textContent = txt;
    return node;
  };
  const hud = el('div', 'ek-hud'),
    counter = el('span'),
    autoMark = el('span', 'ek-auto'),
    clockText = el('span');
  hud.append(counter, autoMark, clockText);
  hud.setAttribute('aria-live', 'polite');
  const notes = el('section', 'ek-notes');
  notes.hidden = spec.notes !== 'inline';
  const black = el('div', 'ek-black');
  black.hidden = true;
  const sheet = el('div', 'ek-sheet');
  sheet.hidden = true;
  const say = el('div', 'ek-say');
  say.hidden = true;
  root.append(notes, hud, black, sheet, say);
  doc.body.append(root);

  let talkStart = null,
    presenter = null,
    sheetKind = null,
    idleTimer = null,
    sayTimer = null;
  const cleanup = [];
  const listen = (target, name, fn, opts) => {
    target.addEventListener(name, fn, opts);
    cleanup.push(() => target.removeEventListener(name, fn, opts));
  };
  const clockLabel = () => {
    if (talkStart === null) return '0:00';
    const s = Math.floor((Date.now() - talkStart) / 1000);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  };
  const flash = (message) => {
    say.textContent = message;
    say.hidden = false;
    win.clearTimeout(sayTimer);
    sayTimer = win.setTimeout(() => (say.hidden = true), 1600);
  };
  const beatText = (b) => b?.caption ?? b?.narration ?? '';
  const fillNotes = (target, k) => {
    const b = script.beats[k],
      nextBeat = script.beats[k + 1];
    target.replaceChildren();
    const head = el('h3', null, `${k + 1} / ${script.beats.length}${b.chapter ? ` · ${b.chapter}` : ''}`);
    target.append(head, el('p', null, b.notes ?? beatText(b)));
    if (nextBeat) target.append(el('p', 'ek-next', `Next: ${beatText(nextBeat) || nextBeat.id}`));
  };
  const renderPresenter = (k) => {
    if (!presenter || presenter.closed) return;
    const pdoc = presenter.document,
      body = pdoc.body;
    body.className = 'explainerkit-deck';
    body.dataset.theme = theme;
    body.style.cssText =
      'position:static;inset:auto;pointer-events:auto;margin:0;padding:24px;min-height:100vh;background:var(--bg)';
    body.replaceChildren();
    const clockLine = pdoc.createElement('h3');
    clockLine.textContent = `Talk ${clockLabel()}`;
    const box = pdoc.createElement('section');
    box.className = 'ek-notes';
    box.style.cssText = 'position:static;max-height:none';
    fillNotes(box, k);
    body.append(clockLine, box);
  };
  const update = (s) => {
    counter.replaceChildren(el('b', null, String(s.index + 1)), doc.createTextNode(` / ${s.count}`));
    autoMark.textContent = s.auto ? 'Auto' : '';
    clockText.textContent = talkStart === null ? '' : clockLabel();
    black.hidden = !s.black;
    if (!notes.hidden) fillNotes(notes, s.index);
    renderPresenter(s.index);
    if (sheetKind === 'overview') markOverview();
    if (spec.hash !== false) {
      const id = `#${encodeURIComponent(s.beat.id)}`;
      if (win.location.hash !== id) win.history.replaceState(null, '', id);
    }
  };
  const fromHash = () => {
    const id = decodeURIComponent(win.location.hash.slice(1));
    return script.beats.findIndex((b) => b.id === id);
  };
  const hashStart = spec.hash === false ? -1 : fromHash();
  const deck = deckController(script, player, {
    host: win,
    start: spec.start ?? (hashStart >= 0 ? hashStart : 0),
    speedUp: spec.speedUp,
    reverseSpeed: spec.reverseSpeed,
    autoHold: spec.autoHold,
    reducedMotion: spec.reducedMotion,
    onBeat: (b, k) => spec.onBeat?.(b, k),
    onChange: update,
  });
  const startTalk = () => {
    if (talkStart === null) talkStart = Date.now();
  };
  const tickClock = win.setInterval(() => {
    if (talkStart !== null) clockText.textContent = clockLabel();
    if (presenter && !presenter.closed) {
      const line = presenter.document.querySelector('h3');
      if (line) line.textContent = `Talk ${clockLabel()}`;
    }
  }, 1000);
  cleanup.push(() => win.clearInterval(tickClock));

  const closeSheet = () => {
    sheetKind = null;
    sheet.hidden = true;
    sheet.replaceChildren();
  };
  function markOverview() {
    sheet.querySelectorAll('.ek-card').forEach((card, i) => card.classList.toggle('on', i === deck.index));
  }
  const openOverview = () => {
    sheetKind = 'overview';
    sheet.replaceChildren(el('h2', null, 'Overview'));
    const grid = el('div', 'ek-grid');
    script.beats.forEach((b, i) => {
      const card = el('button', 'ek-card');
      card.type = 'button';
      card.append(
        el('small', null, `${i + 1}${b.chapter ? ` · ${b.chapter}` : ''}`),
        el('span', null, beatText(b) || b.id),
      );
      card.addEventListener('click', () => {
        closeSheet();
        deck.goTo(i);
      });
      grid.append(card);
    });
    sheet.append(grid);
    sheet.hidden = false;
    markOverview();
    grid.children[deck.index]?.focus?.();
  };
  const setTheme = (id) => {
    theme = id;
    root.dataset.theme = id;
    try {
      win.localStorage?.setItem('explainerkit-deck-theme', id);
    } catch {
      // Storage can be unavailable in private or embedded contexts.
    }
    renderPresenter(deck.index);
    if (sheetKind === 'help') openHelp();
  };
  function openHelp() {
    sheetKind = 'help';
    sheet.replaceChildren(el('h2', null, 'Keys'));
    const list = el('dl', 'ek-keys');
    for (const [k, v] of KEYS) list.append(el('dt', null, k), el('dd', null, v));
    const themes = el('div', 'ek-themes');
    for (const t of DECK_THEMES) {
      const b = el('button', t.id === theme ? 'on' : '', t.name);
      b.type = 'button';
      b.addEventListener('click', () => setTheme(t.id));
      themes.append(b);
    }
    sheet.append(list, el('h2', null, 'Theme'), themes);
    sheet.hidden = false;
  }
  const openPresenter = () => {
    presenter = win.open('', 'explainerkit-deck-notes', 'width=760,height=520');
    if (!presenter) {
      flash('The browser blocked the notes window');
      return;
    }
    const pdoc = presenter.document;
    pdoc.title = 'Presenter notes';
    if (!pdoc.getElementById('explainerkit-deck-style')) {
      const style = pdoc.createElement('style');
      style.id = 'explainerkit-deck-style';
      style.textContent = deckStyle();
      pdoc.head.append(style);
    }
    presenter.addEventListener('keydown', onKey);
    renderPresenter(deck.index);
  };
  const toggleNotes = () => {
    notes.hidden = !notes.hidden;
    if (!notes.hidden) fillNotes(notes, deck.index);
  };
  const fullscreen = () => {
    if (doc.fullscreenElement) doc.exitFullscreen?.();
    else doc.documentElement.requestFullscreen?.();
  };
  function onKey(e) {
    if (spec.keys === false) return;
    if (e.target?.closest?.('input, textarea, select, [contenteditable]') || e.metaKey || e.ctrlKey || e.altKey) return;
    const key = e.key;
    const act = {
      ArrowRight: () => (startTalk(), deck.next()),
      PageDown: () => (startTalk(), deck.next()),
      ' ': () => (startTalk(), deck.next()),
      ArrowLeft: () => deck.previous(),
      PageUp: () => deck.previous(),
      Home: () => deck.goTo(0),
      End: () => deck.goTo(script.beats.length - 1),
      a: () => (startTalk(), deck.toggleAuto(), flash(deck.state.auto ? 'Automatic' : 'By hand')),
      n: toggleNotes,
      p: openPresenter,
      o: () => (sheetKind === 'overview' ? closeSheet() : openOverview()),
      b: () => deck.toggleBlack(),
      '.': () => deck.toggleBlack(),
      f: fullscreen,
      '?': () => (sheetKind === 'help' ? closeSheet() : openHelp()),
      Escape: () => (sheetKind ? closeSheet() : deck.state.black ? deck.setBlack(false) : undefined),
    }[key.length === 1 ? key.toLowerCase() : key];
    if (!act) return;
    if (sheetKind && !['o', '?', 'Escape'].includes(key.length === 1 ? key.toLowerCase() : key)) closeSheet();
    e.preventDefault();
    act();
  }
  listen(win, 'keydown', onKey);
  if (spec.stage)
    listen(spec.stage, 'click', (e) => {
      if (e.target.closest?.('a, button, input, select, textarea')) return;
      startTalk();
      deck.next();
    });
  // Touch: a swipe left goes on, a swipe right goes back.
  let touchX = null;
  listen(win, 'touchstart', (e) => (touchX = e.touches?.[0]?.clientX ?? null), { passive: true });
  listen(
    win,
    'touchend',
    (e) => {
      const x = e.changedTouches?.[0]?.clientX;
      if (touchX === null || x === undefined) return;
      const dx = x - touchX;
      touchX = null;
      if (Math.abs(dx) < 50) return;
      startTalk();
      if (dx < 0) deck.next();
      else deck.previous();
    },
    { passive: true },
  );
  if (spec.hash !== false)
    listen(win, 'hashchange', () => {
      const k = fromHash();
      if (k >= 0 && k !== deck.index) deck.goTo(k);
    });
  // The counter steps out of the way when the presenter stops moving the pointer.
  const idleAfter = number(spec.idle ?? 2.5, 'deck idle', 0, 3600);
  const wake = () => {
    root.classList.remove('idle');
    win.clearTimeout(idleTimer);
    if (idleAfter > 0) idleTimer = win.setTimeout(() => root.classList.add('idle'), idleAfter * 1000);
  };
  listen(win, 'pointermove', wake);
  wake();
  update(deck.state);
  return Object.freeze({
    deck,
    get theme() {
      return theme;
    },
    setTheme: (id) => {
      assert(
        themeIds.includes(text(id, 'theme', 64)),
        'INVALID_STORY_OPTIONS',
        `theme is one of ${themeIds.join(', ')}.`,
      );
      setTheme(id);
    },
    next: () => (startTalk(), deck.next()),
    previous: () => deck.previous(),
    goTo: (k) => deck.goTo(k),
    openOverview,
    openHelp,
    openPresenter,
    closeSheet,
    toggleNotes,
    dispose() {
      deck.dispose();
      for (const fn of cleanup.splice(0)) fn();
      win.clearTimeout(idleTimer);
      win.clearTimeout(sayTimer);
      if (presenter && !presenter.closed) presenter.close();
      root.remove();
    },
  });
}
