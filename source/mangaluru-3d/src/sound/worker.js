// Makes the sounds and the music away from the picture, so nothing stutters.
import { all } from './make.js';
onmessage = async ({ data }) => {
  if (data.do === 'sounds') { for (const [name, x, loop] of all(data.few)) postMessage({ name, x, loop: !!loop }, [x.buffer]); postMessage({ end: 'sounds' }); }
  if (data.do === 'music') { try { const { render } = await import('./music.js'), t = render(data.name, data.rate); postMessage({ music: data.name, left: t.left, right: t.right, loop: t.loop }, [t.left.buffer, t.right.buffer]); } catch (e) { postMessage({ music: data.name, error: String(e) }); } }
};
