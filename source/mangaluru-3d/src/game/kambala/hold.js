// While somebody remembers, there is only walking and looking: no vehicle, no race, no map, no settings. The buttons fade away, their keys do nothing, and everything is back when the memory ends.
const KEYS = /^(Key[WASDB]|Arrow(Up|Down|Left|Right)|Shift(Left|Right)|Space|Tab|F\d+)$/, OURS = '#view, .u-layer, .u-pad' /* the picture, and what a thumb walks with */;
const CSS = `.u-c.tr,.u-c.tl,.u-c.bl,.u-map,.u-pop,.town-get,.u-keys [data-k=c],.u-keys [data-k=r]{transition:opacity .8s}
.remembers .u-c.tr,.remembers .u-c.tl,.remembers .u-c.bl,.remembers .u-map,.remembers .u-pop,.remembers .town-get,.remembers .u-keys [data-k=c],.remembers .u-keys [data-k=r]{opacity:0!important;pointer-events:none!important}`;

/** shut(): closes whatever list or map is open. let_: { button, key }, a button (selector) and its key that still work, for a memory that is ended by a press. */
export function holds(shut, let_ = {}) {
  let on = false, style = null; const root = document.documentElement;
  const key = (ev) => { if (ev.ctrlKey || ev.metaKey || ev.altKey) return; /* the browser's own */ if ((KEYS.test(ev.code) || (let_.key && ev.code === let_.key)) && !ev.target.closest?.('input,select')) return; ev.stopImmediatePropagation(); if (ev.target.closest?.('button,input,select')) ev.preventDefault(); };
  const touch = (ev) => { if (ev.target === document || ev.target === window || ev.target.closest?.(OURS) || (let_.button && ev.target.closest?.(let_.button))) return; ev.stopImmediatePropagation(); if (ev.cancelable) ev.preventDefault(); };
  const L = [['keydown', key], ...['pointerdown', 'click', 'dblclick', 'contextmenu', 'input', 'change', 'wheel'].map((k) => [k, touch])];
  return { get on() { return on; }, set(v) {
    if (v === on) return; if (v) { shut?.(); /* an open list or the big map closes */ document.activeElement?.closest?.('.u,.town-get') && document.activeElement.blur(); if (!style) { style = document.createElement('style'); style.textContent = CSS; document.head.append(style); } }
    on = v; root.classList.toggle('remembers', v); for (const [k, f] of L) (v ? addEventListener : removeEventListener)(k, f, { capture: true, passive: false });
  } };
}
