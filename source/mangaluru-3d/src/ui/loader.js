// The first screen: the place's name, one slim line and a few words. Works before anything else is loaded.
// loader({root, place}) -> {set(progress 0..1, note), done(), fail(text)}
// It takes over markup that is already in the page (see ui.html), so there is something to see before any script has run.
export function loader({ root = document.body, place = '' } = {}) {
  let el = root.querySelector('.u-load'); if (!el) { el = document.createElement('div'); el.className = 'u-load'; el.innerHTML = '<h1></h1><div class="u-line" role="progressbar" aria-label="Loading" aria-valuemin="0" aria-valuemax="100"><i></i></div><p role="status"></p>'; root.append(el); }
  const h = el.querySelector('h1'), bar = el.querySelector('.u-line'), p = el.querySelector('p'); if (place) h.textContent = place; let at = 0;
  return {
    el, set(v, note) { at = Math.max(at, Math.min(1, v || 0)); bar.firstElementChild.style.transform = `scaleX(${at})`; bar.setAttribute('aria-valuenow', Math.round(at * 100)); if (note !== undefined && p.textContent !== note) p.textContent = note; },
    done() { this.set(1); el.classList.add('gone'); setTimeout(() => el.remove(), 1500); }, fail(t) { el.classList.add('bad'); p.textContent = t; },
  };
}
