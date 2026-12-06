// The type of the film. No caption cards: each beat is one large line set straight onto the scene, where the
// shot leaves room for it, with at most one quiet line beneath. Words rise into place through a mask when the
// story reaches the beat and lift away when it passes. Colour in a line is the colour of the data it names.
//
// A beat: { from, to, at: 'tl' | 'bl' | 'bc' | 'br' | 'c', size: 'xl' | 'l' | 'm', line, sub }.
// `line` and `sub` are HTML; <em style="--c: …"> marks a coloured word.

export function createFilm(container, beats) {
  const items = beats.map((beat) => {
    const el = document.createElement('div');
    el.className = `beat at-${beat.at || 'tl'} size-${beat.size || 'l'}`;
    const line = document.createElement('p');
    line.className = 'line';
    line.innerHTML = beat.line;
    let k = 0;
    splitWords(line, () => k++);
    el.append(line);
    if (beat.sub) {
      const sub = document.createElement('p');
      sub.className = 'sub';
      sub.innerHTML = beat.sub;
      sub.style.setProperty('--d', `${Math.min(0.5, k * 0.05) + 0.25}s`);
      el.append(sub);
    }
    el.setAttribute('aria-hidden', 'true');
    container.append(el);
    return { beat, el, state: 'before' };
  });

  function update(time) {
    for (const it of items) {
      const { from, to } = it.beat;
      const state = time < from ? 'before' : time > to ? 'after' : 'on';
      if (state === it.state) continue;
      it.state = state;
      it.el.classList.toggle('on', state === 'on');
      it.el.classList.toggle('after', state === 'after');
    }
  }
  return { update, items };
}

/** Wrap every word of an element's text in a mask, keeping inline elements such as <em> intact. */
function splitWords(root, next) {
  const walk = (node) => {
    for (const child of [...node.childNodes]) {
      if (child.nodeType === 3) {
        const parts = child.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        for (const part of parts) {
          if (!part) continue;
          if (/^\s+$/.test(part)) { frag.append(document.createTextNode(' ')); continue; }
          const mask = document.createElement('span');
          mask.className = 'w';
          const inner = document.createElement('span');
          inner.textContent = part;
          inner.style.setProperty('--d', `${Math.min(0.5, next() * 0.05)}s`);
          mask.append(inner);
          frag.append(mask);
        }
        // Punctuation right after an inline element (a comma after a coloured word) is glued to it, so the
        // line never breaks between them.
        const prev = child.previousSibling;
        const glued = prev && prev.nodeType === 1 && parts[0] && !/^\s/.test(parts[0]) ? frag.firstChild : null;
        child.replaceWith(frag);
        if (glued) {
          const glue = document.createElement('span');
          glue.className = 'glue';
          prev.before(glue);
          glue.append(prev, glued);
        }
      } else if (child.nodeType === 1) walk(child);
    }
  };
  walk(root);
}
