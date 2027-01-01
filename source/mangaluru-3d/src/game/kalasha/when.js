// When the old Kalasha circle is seen: only when somebody asks for it. Whoever comes on foot near Pumpwell Circle sees an icon; a press shows the place as it was before 2016, a second press brings today back.
// Until then there is nothing here but a distance and an icon. This file must not lead to anything that draws (scripts/check-kalasha.mjs looks).
import { ASKS, SAYS, away, wall } from './site.js';
export { askButton } from '../kambala/button.js';
export { SAYS };

const SLACK = 5; // so much further off the icon goes again: it does not flicker at the limit

/** may(me): is somebody on foot on the ground, with no race and no page over the city? button(act): makes the icon, { show('off' | 'on' | 'wait', words) }. load(): fetches the code. make(code): builds the memory (index.js). */
export function kalashaGate({ may, button, load, make }) {
  let memory = null, code = null, asked = false, near = false, tried = false, icon = null, shown = '';
  const paint = (v, words) => { if (v + words === shown || (!icon && v === 'off')) return; icon ||= button(press); shown = v + words; icon.show(v, words); };
  const fetch = () => (code ||= load().catch((e) => { code = null; throw e; }));
  function press() {
    if (memory) { memory.back(); return true; } if (asked || !near) return false; asked = true; paint('wait', SAYS.asks);
    fetch().then((K) => { asked = false; if (near) memory = make(K); }, (e) => { asked = false; console.warn('kalasha', e); }); return true;
  }
  return { press, /** Goes round all light maps of the town: lit() lays them. */ lit(lay) { memory?.before(); lay(); memory?.after(); }, get memory() { return memory; }, get holds() { return !!memory?.holds; }, /** Is the old place there just now? */ get old() { return !!memory?.old; }, /** Does what stands here today not count? */ free: (e, n) => !!memory?.free(e, n), rise: (e, n) => memory?.rise(e, n) || 0, wall: (e, n) => (memory?.old ? wall(e, n) : 0),
    /** Once in every picture. me: where the player is, or null. */
    update(dt, me) {
      if (memory) { memory.update(dt); if (memory.state === 'done') { memory.dispose(); memory = null; } }
      near = !!me && may(me) && away(me.e, me.n) < ASKS + (near ? SLACK : 0); if (!near) tried = false; else if (!tried) { tried = true; fetch().catch(() => {}); } // the code comes while somebody stands there; it builds nothing
      const s = memory?.state; paint(s === 'there' ? 'on' : s || asked ? 'wait' : near ? 'on' : 'off', s === 'there' ? SAYS.back : SAYS.asks);
    } };
}
