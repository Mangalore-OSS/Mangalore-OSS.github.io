// What asks whether one wants to see a place as it once was: a clock that runs back, and the years, in the look of the other icons (src/ui). With more than one old view a slim row of years, the nearest first. O opens the first one.
// Also the icon that leads back to today, and the veil between the two. Nothing here draws the place.
import { icon } from '../ui/icons.js';
import { about, years } from './list.js';

const GLOW = 'text-shadow:0 0 2px var(--u-dark),0 1px 8px var(--u-dark),0 0 16px var(--u-glow)';
/** In the middle, where the icon of the Kambala stands too (src/game/kambala/button.js). */
const CSS = `.then-ask{position:absolute;left:50%;bottom:calc(var(--u-b) + 146px);transform:translateX(-50%);display:flex;align-items:center;gap:4px;max-width:calc(100vw - 28px);font-size:14.5px;${GLOW}}.u .then-ask button{display:flex;align-items:center;gap:9px;min-height:48px;padding:0 9px;white-space:nowrap;pointer-events:auto;transition:color .2s}
.then-ask svg.ic{width:26px;height:26px;flex:none;filter:drop-shadow(0 0 1px var(--u-glow)) drop-shadow(0 1px 5px var(--u-glow))}.then-ask>svg.ic{margin-right:2px}@media(hover:hover){.u .then-ask button:hover{color:var(--u-on)}}.then-ask[aria-busy=true]{animation:then-ask 1.1s ease-in-out infinite alternate}.u .then-ask[aria-busy=true] button{cursor:default}@keyframes then-ask{to{opacity:.35}}
.u .then-out{position:absolute;right:calc(var(--u-r) - 6px);top:calc(var(--u-t) - 4px);pointer-events:auto}.then-out svg.ic{filter:drop-shadow(0 0 1px var(--u-glow)) drop-shadow(0 1px 5px var(--u-glow))}
.u.then-on .u-keys :is([data-k=space],[data-k=b]){display:none}
.then-veil{position:fixed;inset:0;z-index:3;pointer-events:none;background:hsla(37,32%,76%,1);opacity:0;transition:opacity .7s ease-in-out}.then-veil.on{opacity:1}
.then-ask.then-lens{bottom:calc(var(--u-b) + 92px)}
.then-frame{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:3;pointer-events:none;box-shadow:0 0 0 100vmax hsla(28,16%,7%,1)}.then-frame.thin{z-index:1;box-shadow:0 0 0 1px hsla(40,40%,92%,.75),0 0 0 100vmax hsla(28,16%,7%,.5)}
.then-through .u-pad{visibility:hidden}@media(max-width:600px){.then-ask{bottom:calc(var(--u-b) + 236px)}}@media(max-height:500px){.then-ask{bottom:calc(var(--u-b) + 128px)}.then-ask.then-lens{left:calc(var(--u-l,14px) + 4px);bottom:var(--u-b);transform:none}}@media(prefers-reduced-motion:reduce){.then-ask[aria-busy=true]{animation:none;opacity:.5}.then-veil{transition-duration:.01s}}`;
let styled = false; const style = () => { if (styled) return; styled = true; const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); };

/** root: the interface (ui.el). act(view): it was pressed. show(views, wait): the views to offer, none = away; wait: one is being made ready. */
export function askButton({ root, act }) {
  style(); const el = document.createElement('div'); el.className = 'then-ask'; el.hidden = true; root.append(el); let list = [], busy = false;
  const press = (v) => { if (!busy) act(v); };
  addEventListener('keydown', (ev) => { if (ev.code !== 'KeyO' || !list.length || ev.repeat || ev.metaKey || ev.ctrlKey || ev.altKey || root.inert || /INPUT|SELECT|TEXTAREA/.test(ev.target.tagName)) return; ev.preventDefault(); press(list[0]); });
  return { el, show(views, wait = false) {
    const same = views.length === list.length && views.every((v, i) => v === list[i]); busy = wait; el.setAttribute('aria-busy', wait); if (same) return; list = views; el.hidden = !views.length; el.replaceChildren(); if (!views.length) return; const many = views.length > 1; if (many) el.insertAdjacentHTML('beforeend', icon('then'));
    for (const v of views) { const b = document.createElement('button'), s = document.createElement('span'); b.type = 'button'; b.title = `${v.name}, ${about(v)}`; b.setAttribute('aria-label', `See ${v.name} as it was ${about(v)}`); s.textContent = many ? years(v) : about(v); if (!many) b.innerHTML = icon('then'); b.append(s); b.onclick = () => { b.blur(); press(v); }; el.append(b); }
  } };
}
/** The way back to today. Escape does the same (stage.js). */
export function leaveButton({ root, act }) { style(); const b = document.createElement('button'); b.type = 'button'; b.className = 'u-b then-out'; b.title = 'Back to today'; b.setAttribute('aria-label', 'Back to today'); b.innerHTML = icon('close'); b.onclick = () => { b.blur(); act(); }; root.append(b); return b; }
/** Close to the photographer's camera: look through it, and back. Key L (stage.js). show(there, through). */
export function lensButton({ root, act }) {
  style(); const el = document.createElement('div'), b = document.createElement('button'), s = document.createElement('span'); el.className = 'then-ask then-lens'; el.hidden = true; b.type = 'button'; b.innerHTML = icon('lens'); b.append(s); b.onclick = () => { b.blur(); act(); }; el.append(b); root.append(el); let was = '';
  return { get there() { return !el.hidden; }, show(there, through) { const now = `${there}${through}`; if (now === was) return; was = now; el.hidden = !there; const t = through ? 'Step back' : 'Look through the camera'; s.textContent = t; b.title = t; b.setAttribute('aria-label', t); }, remove() { el.remove(); } };
}
/** A sheet of old paper over the picture while one place gives way to the other. */
export function veil(now = false) { style(); const v = document.createElement('div'); v.className = 'then-veil' + (now ? ' on' : ''); v.setAttribute('aria-hidden', 'true'); document.body.append(v); let on = now; return { get on() { return on; }, show(yes) { on = yes; void v.offsetWidth; v.classList.toggle('on', yes); }, remove: () => v.remove() }; }
