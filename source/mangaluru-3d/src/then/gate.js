// When an old view is offered and opened. Loaded only with ?then=... in the address, as long as THEN in list.js is false. Until somebody presses there is nothing here but a distance and an icon:
// this file and what it loads must not lead to anything that draws the place (scripts/check-then.mjs looks).
import { VIEWS, near, years } from './list.js';
export { askButton, veil } from './button.js';

/** So much further off the icon goes again: it does not flicker for somebody who stands at the limit. */
const SLACK = 3;

/** may(): is somebody walking who could look just now? button(act): makes the row of years. load(view): its code. make(view, code): opens it (stage.js). start: what the address asked, from wanted() in list.js; send(view): sets somebody down there on foot, for a view the address opens at once; fail(view): its code did not come. */
export function thenGate({ may, button, load, make, send, fail, start = {}, views = VIEWS }) {
  let open = null, asked = null, there = [], row = null, first = views.find((v) => v.id === start.id) || null; const paint = (L, wait) => { if (!row && !L.length) return; row ||= button((v) => ask(v)); row.show(L, wait); };
  function ask(v, sure = false) {
    if (open || asked || (!sure && (!there.includes(v) || !may()))) return false; asked = v; paint(sure ? [] : there, true);
    load(v).then((code) => { asked = null; if (sure || (may() && there.includes(v))) open = make(v, code); }, (e) => { asked = null; fail?.(v); console.warn('old view', v.id, e); }); return true;
  }
  return { ask, get open() { return open; }, get there() { return there; }, /** The old place is on the screen now: the street stands still. */ get on() { return !!open?.on; }, /** Only walking and looking just now. */ get holds() { return !!open?.holds; },
    /** For the maps: a small mark with its years for each. */ marks: views.map((v) => ({ id: v.id, name: v.name, e: v.e, n: v.n, years: years(v) })),
    frame(dt, now) { open.frame(dt, now); if (open.state === 'done') open = null; },
    /** Once in every picture of the street. me: where the visitor is, or null. */
    update(dt, me) {
      if (first) { const v = first; first = null; setTimeout(() => { send(v); ask(v, true); }); } if (open) { open.update(dt); if (open.state === 'done') open = null; }
      there = me && may() ? near(me.e, me.n, views, there.length ? SLACK : 0) : []; paint(open && open.state !== 'away' ? [] : there, !!(open || asked));
      if (open?.state === 'away' && !there.length && open.view.id !== start.id) open.leave(); // walked off before it was ready
    } };
}
