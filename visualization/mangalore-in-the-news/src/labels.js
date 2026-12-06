// Labels that stand on points in either world. Each label has a world, a point (or a function of time that
// returns one), and a visibility that is a function of time. Every frame projects the points through the
// world's camera and moves the HTML labels; labels are hidden from screen readers, since the captions carry
// the same facts.
// Where a label sits against its point: above it (bottom), to its right (left), or below it (top).
const ANCHOR = { bottom: 'translate(-50%, -100%)', left: 'translate(0, -50%)', top: 'translate(-50%, 0)', 'bottom-left': 'translate(0, -100%)', right: 'translate(-100%, -50%)' };
// Labels never leave the stage: they slide in from the edge, keeping this many pixels clear.
const MARGIN = 14;

export function createLabels(THREE, container) {
  const items = [];
  const v = new THREE.Vector3();
  function add({ world, at, html, show, className = '', color, size, anchor = 'bottom' }) {
    const el = document.createElement('div');
    el.className = `label ${className}`;
    el.innerHTML = html;
    if (color) el.style.setProperty('--c', color);
    if (size) el.style.fontSize = `${size}px`;
    el.style.opacity = '0';
    container.append(el);
    const item = { world, at, show, el, last: -1, shift: ANCHOR[anchor] || ANCHOR.bottom };
    if (anchor === 'left' || anchor === 'bottom-left') el.style.textAlign = 'left';
    if (anchor === 'right') el.style.textAlign = 'right';
    item.anchor = anchor;
    items.push(item);
    return item;
  }
  function update(worldName, camera, time, width, height) {
    for (const item of items) {
      const o = item.world === worldName ? Math.max(0, Math.min(1, item.show(time))) : 0;
      if (o <= 0.01) {
        if (item.last !== 0) { item.el.style.opacity = '0'; item.last = 0; }
        continue;
      }
      const p = typeof item.at === 'function' ? item.at(time) : item.at;
      v.set(p[0], p[1], p[2]).project(camera);
      if (v.z > 1 || v.z < -1) { item.el.style.opacity = '0'; item.last = 0; continue; }
      let x = (v.x * 0.5 + 0.5) * width, y = (-v.y * 0.5 + 0.5) * height;
      if (item.last <= 0) item.w = item.el.offsetWidth; // measured once each time the label appears
      const left = item.anchor === 'left' || item.anchor === 'bottom-left' ? x : item.anchor === 'right' ? x - item.w : x - item.w / 2;
      if (left + item.w > width - MARGIN) x -= left + item.w - (width - MARGIN);
      else if (left < MARGIN) x += MARGIN - left;
      item.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) ${item.shift}`;
      item.el.style.opacity = o.toFixed(2);
      item.last = o;
    }
  }
  return { add, update };
}

/** A window of time: fades in over `fade` seconds after `from` and out before `to`. */
export const during = (from, to, fade = 0.6) => (t) => Math.min((t - from) / fade, (to - t) / fade, 1);
