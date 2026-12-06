// Beats along the bottom of the stage, and scroll that settles on them.
//
// Every line of the film has a key moment: the time its words are fully in and its chart has settled. The
// story holds still for a short stretch of scroll at each one (an act hold), and when the reader stops
// scrolling near one, the page glides onto it. The bar shows one dot per key moment: the dot you are on is lit,
// a click glides there, and Play walks through them one by one, resting long enough to read each line.
//
// The glide is our own tween rather than the browser's smooth scroll, so long trips between scenes take long
// enough for the camera flights to read, and any wheel, touch or key from the reader stops it at once.

export function keyMoments(beats, acts, duration) {
  const actAt = (t) => acts.find((a) => t >= a.from && t < a.to) ?? acts.at(-1);
  const keys = [];
  for (const b of beats) {
    const from = Math.max(0, b.from), to = Math.min(duration, b.to);
    const at = +Math.min(duration - 0.2, Math.max(0.3, from + Math.min(1.4, (to - from) * 0.5))).toFixed(2);
    const act = actAt(at);
    // A hold has to sit inside its act and after the previous one.
    if (at <= act.from || at >= act.to || (keys.length && at <= keys.at(-1).at + 0.05)) continue;
    keys.push({ at, act: act.id, words: plainWords(b.line) + ' ' + plainWords(b.sub || '') });
  }
  return keys;
}

const plainWords = (html) => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

export function createBeatBar({ stage, scroll, keys, chapterOf, reducedMotion = false, holdLength = 0.35 }) {
  const bar = document.createElement('nav');
  bar.className = 'beats';
  bar.setAttribute('aria-label', 'Key moments');
  const play = document.createElement('button');
  play.className = 'beats-play';
  play.type = 'button';
  play.innerHTML = '<i class="fa-solid fa-play" aria-hidden="true"></i>';
  play.setAttribute('aria-label', 'Play through the key moments');
  const track = document.createElement('div');
  track.className = 'beats-track';
  const fill = document.createElement('span');
  fill.className = 'beats-fill';
  track.append(fill);
  const name = document.createElement('span');
  name.className = 'beats-name';
  const dots = keys.map((k, i) => {
    const d = document.createElement('button');
    d.type = 'button';
    d.className = 'beat-dot';
    d.style.left = `${(i / Math.max(1, keys.length - 1)) * 100}%`;
    d.setAttribute('aria-label', `${i + 1} of ${keys.length}: ${k.words}`);
    d.title = chapterOf(k.act);
    d.addEventListener('click', (e) => { e.stopPropagation(); stopPlay(); glideTo(i); });
    track.append(d);
    return d;
  });
  bar.append(play, track, name);
  bar.addEventListener('pointerdown', (e) => e.stopPropagation());
  stage.append(bar);

  // ---- Where each key moment sits on the page.
  const positionOf = (i) => scroll.timeline.positionAt(keys[i].at, { hold: 'center' });
  const pageTop = (pos) => window.scrollY + (pos - scroll.position);

  // ---- The glide: an eased tween of the page's scroll.
  let glide = null;
  function tweenTo(top, done) {
    cancelGlide();
    const from = window.scrollY, dist = top - from;
    if (Math.abs(dist) < 1 || reducedMotion) { window.scrollTo({ top, behavior: 'instant' }); done?.(); return; }
    // About a second per screen of scroll, between 0.5 and 3.2 seconds.
    const ms = Math.min(3200, Math.max(500, (Math.abs(dist) / innerHeight) * 1000));
    const start = performance.now();
    glide = { done };
    const step = (now) => {
      if (!glide) return;
      const f = Math.min(1, (now - start) / ms);
      const e = f < 0.5 ? 4 * f * f * f : 1 - (-2 * f + 2) ** 3 / 2;
      window.scrollTo({ top: from + dist * e, behavior: 'instant' });
      if (f < 1) glide.raf = requestAnimationFrame(step);
      else { const d = glide.done; glide = null; d?.(); }
    };
    glide.raf = requestAnimationFrame(step);
  }
  function cancelGlide() {
    if (glide) cancelAnimationFrame(glide.raf);
    glide = null;
  }
  const glideTo = (i, done) => tweenTo(pageTop(positionOf(i)), done);

  // ---- Play: glide to the next key moment, rest long enough to read it, go on.
  let playing = false, restTimer = 0;
  const restFor = (i) => Math.min(9000, 2600 + keys[i].words.split(' ').length * 190);
  function startPlay() {
    playing = true;
    bar.classList.add('playing');
    play.innerHTML = '<i class="fa-solid fa-pause" aria-hidden="true"></i>';
    play.setAttribute('aria-label', 'Pause');
    const here = current();
    // At the very end, play starts over.
    const next = here >= keys.length - 1 && onKey(here) ? 0 : onKey(here) ? here + 1 : Math.max(0, here + (scroll.position > positionOf(Math.max(0, here)) ? 1 : 0));
    advance(next);
  }
  function advance(i) {
    if (!playing) return;
    if (i >= keys.length) { stopPlay(); return; }
    glideTo(i, () => { if (playing) restTimer = setTimeout(() => advance(i + 1), restFor(i)); });
  }
  function stopPlay() {
    if (!playing) return;
    playing = false;
    clearTimeout(restTimer);
    cancelGlide();
    bar.classList.remove('playing');
    play.innerHTML = `<i class="fa-solid fa-${current() >= keys.length - 1 ? 'rotate-left' : 'play'}" aria-hidden="true"></i>`;
    play.setAttribute('aria-label', 'Play through the key moments');
  }
  play.addEventListener('click', (e) => { e.stopPropagation(); playing ? stopPlay() : startPlay(); });

  // ---- The reader takes over: any wheel, touch or scrolling key stops a glide and Play.
  let touching = false;
  const takeOver = (e) => { if (e?.target?.closest?.('.beats')) return; cancelGlide(); stopPlay(); };
  addEventListener('wheel', takeOver, { passive: true });
  addEventListener('touchstart', (e) => { touching = true; takeOver(e); }, { passive: true });
  addEventListener('touchend', () => { touching = false; armSnap(); }, { passive: true });
  addEventListener('touchcancel', () => { touching = false; }, { passive: true });
  addEventListener('keydown', (e) => {
    if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(e.key) && !e.target.closest?.('button')) takeOver(e);
  });
  let mouseDown = false;
  addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') mouseDown = true; });
  addEventListener('pointerup', () => { if (mouseDown) { mouseDown = false; armSnap(); } });

  // ---- Snap: once the scroll has rested a moment near a key moment, glide onto it.
  let snapTimer = 0;
  function armSnap() {
    clearTimeout(snapTimer);
    if (reducedMotion) return;
    snapTimer = setTimeout(snapNow, 260);
  }
  function snapNow() {
    if (glide || playing || touching || mouseDown || document.hidden) return;
    const pos = scroll.position;
    if (pos <= 0 || pos >= scroll.timeline.length) return; // above or below the story
    let best = -1, gap = Infinity;
    keys.forEach((_, i) => {
      const g = Math.abs(positionOf(i) - pos);
      if (g < gap) { gap = g; best = i; }
    });
    // Close enough to mean "this one", and not already resting on it.
    const reach = innerHeight * 0.6;
    if (best >= 0 && gap > innerHeight * holdLength * 0.3 && gap < reach) glideTo(best);
  }
  addEventListener('scroll', () => { if (!glide) armSnap(); }, { passive: true });

  // ---- Which key moment is showing.
  const timeNow = () => scroll.timeline.sample(scroll.position).time;
  function current() {
    const t = timeNow();
    let i = -1;
    for (let k = 0; k < keys.length; k++) if (keys[k].at <= t + 0.05) i = k;
    return i;
  }
  const onKey = (i) => i >= 0 && Math.abs(timeNow() - keys[i].at) < 0.06;

  let shown = -2, lastChapter = '';
  /** Light the current dot and move the fill; call once a frame with the story time. */
  function update(time) {
    let i = -1;
    for (let k = 0; k < keys.length; k++) if (keys[k].at <= time + 0.05) i = k;
    // The fill runs dot to dot, so equal spacing still tells you how far along the film you are.
    const next = keys[i + 1];
    const a = i < 0 ? 0 : keys[i].at, b = next ? next.at : a;
    const part = next && b > a ? Math.min(1, Math.max(0, (time - a) / (b - a))) : 0;
    const frac = Math.max(0, (i + part) / Math.max(1, keys.length - 1));
    fill.style.transform = `scaleX(${frac})`;
    if (i === shown) return;
    if (dots[shown]) dots[shown].classList.remove('on');
    dots.forEach((d, k) => d.classList.toggle('past', k < i));
    if (dots[i]) dots[i].classList.add('on');
    shown = i;
    const chapter = chapterOf(keys[Math.max(0, i)].act);
    if (chapter !== lastChapter) { name.textContent = chapter; lastChapter = chapter; }
    if (!playing && i >= keys.length - 1 && !glide) play.innerHTML = '<i class="fa-solid fa-rotate-left" aria-hidden="true"></i>';
    else if (!playing) play.innerHTML = '<i class="fa-solid fa-play" aria-hidden="true"></i>';
  }
  return { update, element: bar, glideTo, stopPlay };
}
