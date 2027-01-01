// The icon that asks whether one wants to remember a Kambala: two horns in a ring, in the look of the other icons (src/ui). Its words are only in the title and for screen readers. K does the same.
import { icon } from '../../ui/icons.js';

/** In the middle, above the key that gets one into a vehicle (.race-get) and above the hints; on a narrow window above the keys in the corner too. */
const CSS = `.u .u-b.big.kb-ask{position:absolute;left:50%;bottom:calc(var(--u-b) + 146px);width:52px;height:52px;margin-left:-26px;pointer-events:auto}.u-b.big.kb-ask svg.ic{width:28px;height:28px;filter:drop-shadow(0 0 1px var(--u-glow)) drop-shadow(0 1px 5px var(--u-glow))}
.u-b.kb-ask[aria-busy=true]{cursor:default;animation:kb-ask 1.1s ease-in-out infinite alternate}@keyframes kb-ask{to{opacity:.35}}
@media(max-width:600px){.u .u-b.big.kb-ask{bottom:calc(var(--u-b) + 236px)}}@media(max-height:500px){.u .u-b.big.kb-ask{bottom:calc(var(--u-b) + 128px)}}@media(prefers-reduced-motion:reduce){.u-b.kb-ask[aria-busy=true]{opacity:.5}}`;
const KEY = 'KeyK';

/** root: the interface (ui.el): when it is put away, the icon goes with it. label: what it does. act(): it was pressed. picture: which icon (src/ui/icons.js). name: a class of its own. */
export function askButton({ root, label, act, picture = 'horns', name = '' }) {
  const style = document.createElement('style'); style.textContent = CSS; document.head.append(style);
  const b = document.createElement('button'); b.type = 'button'; b.className = ('u-b big kb-ask ' + name).trim(); b.hidden = true; b.title = label; b.setAttribute('aria-label', label); b.setAttribute('aria-keyshortcuts', 'K'); b.innerHTML = icon(picture); root.append(b);
  // the key stands with the other keys in the corner, as long as the icon is there
  const key = document.createElement('span'); key.dataset.k = 'k'; key.hidden = true; key.innerHTML = `<kbd>K</kbd>${icon(picture)}`; root.querySelector('.u-keys .x')?.append(key);
  let now = 'off'; const press = () => { b.blur(); if (now === 'on') act(); };
  b.addEventListener('click', press);
  addEventListener('keydown', (ev) => { if (ev.code !== KEY || now !== 'on' || ev.repeat || ev.metaKey || ev.ctrlKey || ev.altKey || root.inert || /INPUT|SELECT|TEXTAREA/.test(ev.target.tagName)) return; ev.preventDefault(); press(); });
  return { el: b, /** 'off', 'on', or 'wait' while the memory is being made ready. words: what a press does now, where that changes. */ show(v, words = label) { now = v; if (b.title !== words) { b.title = words; b.setAttribute('aria-label', words); } b.hidden = key.hidden = v === 'off'; b.setAttribute('aria-busy', v === 'wait'); } };
}
