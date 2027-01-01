// When the Kadri Kambala is remembered: only when somebody asks for it. Whoever stands on foot near the railing sees an icon (button.js); a press builds the memory, and at its end all of it is given back.
// Until then there is nothing here but a distance and an icon: nobody on the road, nothing drawn, nothing in the way, nothing to hear. This file must not lead to anything that draws or sounds (scripts/check-kambala.mjs looks).
import MEMORY from '../content/memories/play-kadri-kambala.json' with { type: 'json' };
import { uv, edge, LINE } from './field.js';
export { askButton } from './button.js';
export { MEMORY };

/** Metres to the part of the railing where one stands and watches. */
export const metresAway = (e, n) => { const [u, v] = uv(e, n), w = Math.max(LINE.u0, Math.min(LINE.u1, u)); return Math.hypot(u - w, v - edge(w)); };
/** So much further off the icon goes again: it does not flicker for somebody who stands at the limit. */
const SLACK = 3;

/** may(): is somebody walking who could look on just now: on foot, no race, no page over the city? button(act): makes the icon, { show('off' | 'on' | 'wait') }. load(): fetches the code of the memory. make(code): builds it (index.js). */
export function kambalaGate({ may, button, load, make }) {
  let memory = null, code = null, asked = false, near = false, tried = false, icon = null, shown = 'off';
  const paint = (v) => { if (v === shown) return; icon ||= button(ask); shown = v; icon.show(v); };
  /** The code comes while somebody stands there, so that a press does not wait for it. It builds nothing. */
  const fetch = () => (code ||= load().catch((e) => { code = null; throw e; }));
  function ask() {
    if (memory || asked || !near || !may()) return false; asked = true; paint('wait');
    fetch().then((K) => { asked = false; if (near && may()) memory = make(K); }, (e) => { asked = false; console.warn('kambala', e); }); return true;
  }
  return { ask, get memory() { return memory; }, get shown() { return shown; },
    /** Only walking and looking just now. */ get holds() { return !!memory?.holds; },
    /** What stands in the way here, in centimetres: nothing, unless somebody remembers. */ wall: (e, n) => memory?.wall(e, n) || 0,
    /** Once in every picture. me: where the player is, or null. */
    update(dt, me) {
      if (memory) { memory.update(dt); if (memory.state === 'done') { memory.dispose(); memory = null; } }
      near = !!me && may() && metresAway(me.e, me.n) < MEMORY.asks_within_m + (near ? SLACK : 0);
      if (!near) tried = false; else if (!tried) { tried = true; fetch().catch(() => {}); } // once for each time somebody comes; a press tries again and says what went wrong
      paint(!near || (memory && memory.state !== 'away') ? 'off' : memory || asked ? 'wait' : 'on');
    } };
}
