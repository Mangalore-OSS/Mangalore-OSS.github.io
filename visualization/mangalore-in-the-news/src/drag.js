// Drag to look around. A drag slides the camera over the ground at the same height and keeps its aim and
// lens, so the view never zooms; the slide is held inside a small radius that grows with the camera's
// distance from what it looks at. When the story moves on, the camera drifts back onto its shot, so the
// film always finds its framing again. Vertical drags on touch screens stay with the page's scroll.
export function createDrag(THREE, element, { reducedMotion = false } = {}) {
  const target = { x: 0, y: 0 }; // where the reader has dragged to, in units of the allowed radius
  const shown = { x: 0, y: 0 }; // where the camera is, easing toward the target
  let dragging = false, lastX = 0, lastY = 0, moved = 0, lastTime = null;
  const LIMIT = 1;

  element.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || e.target.closest('a, button, .tooltip')) return;
    dragging = true;
    moved = 0;
    lastX = e.clientX;
    lastY = e.clientY;
    element.classList.add('dragging');
  });
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const r = element.getBoundingClientRect();
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    moved += Math.abs(dx) + Math.abs(dy);
    // A full-width drag crosses the whole allowed radius twice.
    target.x = clamp(target.x - (dx / r.width) * 4, -LIMIT, LIMIT);
    target.y = clamp(target.y - (dy / r.height) * 4, -LIMIT, LIMIT);
  });
  const end = () => {
    if (!dragging) return;
    dragging = false;
    element.classList.remove('dragging');
  };
  window.addEventListener('pointerup', end);
  window.addEventListener('pointercancel', end);

  const right = new THREE.Vector3(), fwd = new THREE.Vector3();
  /** Apply the drag to a camera already posed by its shot. `time` is the story time. */
  function apply(camera, time, dt) {
    // Scrolling the story pulls the view home again, faster the more the story moves.
    if (lastTime !== null && !dragging) {
      const k = Math.exp(-Math.abs(time - lastTime) * 1.6);
      target.x *= k;
      target.y *= k;
    }
    lastTime = time;
    const ease = reducedMotion ? 1 : 1 - Math.exp(-dt * 7);
    shown.x += (target.x - shown.x) * ease;
    shown.y += (target.y - shown.y) * ease;
    if (Math.abs(shown.x) + Math.abs(shown.y) < 1e-4) return;
    camera.getWorldDirection(fwd);
    // How far the camera is from what it looks at: where its view meets the ground, or 120 units.
    const reach = fwd.y < -0.05 ? Math.min(400, camera.position.y / -fwd.y) : 120;
    const radius = Math.max(4, reach * 0.22);
    fwd.y = 0;
    if (fwd.lengthSq() < 1e-6) fwd.set(0, 0, -1);
    fwd.normalize();
    right.set(-fwd.z, 0, fwd.x);
    camera.position.addScaledVector(right, shown.x * radius).addScaledVector(fwd, -shown.y * radius);
    camera.updateMatrixWorld();
  }
  return { apply, get moved() { return moved; }, get dragging() { return dragging; } };
}

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
