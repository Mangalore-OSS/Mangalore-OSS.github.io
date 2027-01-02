// The way straight into an old view on a phone: ?then=<id> opens the old place as a small world of its own, and the city is not loaded behind it (alone.js).
// This file is small on purpose: it puts up a picture of the place, as one will see it, before anything that draws has arrived.
import { loader } from '../ui/loader.js';
import { VIEWS, about } from './list.js';

const FIRST = { hampankatta: new URL('./hampankatta/first.webp', import.meta.url).href, lighthouse: new URL('./lighthouse/first.webp', import.meta.url).href };
/** The finished place (ready.js). */
const WHOLE = { hampankatta: new URL('./hampankatta/place.bin', import.meta.url).href, lighthouse: new URL('./lighthouse/place.bin', import.meta.url).href };

export async function open(id) {
  const view = VIEWS.find((v) => v.id === id), screen = loader({ place: view.name, kind: 'then' }); document.title = `${view.name}, ${about(view)}`;
  const poster = new Image(); poster.className = 'sk'; poster.alt = ''; poster.decoding = 'async'; poster.fetchPriority = 'high'; poster.style.objectFit = 'cover'; poster.src = FIRST[id]; screen.el.classList.add('sketch'); screen.el.prepend(poster); screen.set(0.06, about(view));
  await Promise.race([new Promise((r) => { poster.onload = poster.onerror = r; }), new Promise((r) => setTimeout(r, 1500))]); // alone on the line first: beside the code it came three seconds later on a slow one
  const code = view.load(); code.catch(() => {}); const coming = fetch(WHOLE[id], { priority: 'low' }); coming.catch(() => {}); // asked for at the same time as what draws it
  try { const { alone } = await import('./alone.js'); await alone({ view, code, coming, screen }); } catch (e) { console.error(e); screen.fail('This place could not be opened. Reload the page to try again'); }
}
