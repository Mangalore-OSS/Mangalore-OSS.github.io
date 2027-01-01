// What everybody of this old view wears, one dress for each, under the same names as in people.js.
// READ FROM THE PHOTOGRAPH where it shows it: light or dark, long or short, covered or bare, and how the cloth hangs. The cuts are SEEN in other pictures of this coast of about 1890 to 1920 (Basel Mission Archives, links in SOURCES.js):
// jackets and shirts that end at the hip; the mundu wound to the shin or folded up at the knee; the cloth drawn between the legs; men at work with a bare chest and a cloth round the head; a shawl over one shoulder, over both, or under one arm and over the other shoulder;
// women in dark sarees with pleats in front, the hem well above the ankle. Colours are a GUESS: the photograph has none. Nobody here is a real person.

/** Washed cotton, unbleached: nobody's white is quite the white of another. */
export const WHITE = ['#c4baa7', '#b7ab95', '#cac0ae', '#aea28b', '#bfb19a'];
const RED = '#6d2f28', BLUE = '#39435a', GREEN = '#3f4a3a';
/** Heights in metres above the ground for somebody 1.7 m tall. wound: round the hips, one end over the other. up: the same, folded up at the knee. drawn: between the legs and tucked in behind. */
const wound = (color, hem, o = {}) => ({ kind: 'wound', color, hem, ...o }), up = (color, hem = 0.5, o = {}) => ({ kind: 'wound', color, hem, turns: 1.3, gather: 1.28, drop: 0.13, ...o }), drawn = (color, hem, o = {}) => ({ kind: 'dhoti', color, hem, ...o }), saree = (color, hem, edge, o = {}) => ({ kind: 'saree', color, hem, edge, ...o });
const jacket = (color, len = 0.84, o = {}) => ({ color, len, sleeve: 1.86, ease: 0.013, wide: 0.013, crisp: true, collar: true, placket: true, flare: 0.035, ...o }), shirt = (color, len = 0.83, o = {}) => ({ color, len, sleeve: 1.5, ease: 0.014, wide: 0.015, flare: 0.03, placket: true, ...o });

export const WEAR = {
  edge: (w) => ({ cloth: wound(w, 0.24, { edge: RED }), shawl: { kind: 'cross', color: w, end: 0.72 } }),
  jacket: (w) => ({ cloth: wound(w, 0.27, { gather: 1.38, drop: 0.05 }), shirt: jacket('#40372f', 0.83, { sleeve: 1.2 }) }),
  street: (w) => ({ cloth: wound(w, 0.3, { front: -0.1 }), shirt: shirt('#b9ad96', 0.85) }),
  street2: (w) => ({ cloth: up(w, 0.52) }),
  beard: (w) => ({ cloth: wound('#b3a892', 0.15, { front: 0.62, drop: 0.07, edge: BLUE }), shirt: jacket('#c6bca9', 0.77, { ease: 0.019, open: 0.16 }) }),
  behind: (w) => ({ cloth: wound(w, 0.27, { edge: BLUE, drop: 0.05 }), shawl: { kind: 'over', color: '#b4a78e', front: 0.86, back: 0.72, wide: 0.2, edge: BLUE } }),
  'white umbrella': (w) => ({ cloth: wound(w, 0.1), shirt: jacket('#c3b8a3', 0.78), sandal: true }),
  basket: (w) => ({ cloth: wound(w, 0.4, { gather: 1.25, drop: 0.06 }), shawl: { kind: 'over', color: '#96826a', front: 0.9, back: 0.84, wide: 0.27 } }),
  dark: () => ({ cloth: saree('#33282b', 0.3, '#7b4038'), bodice: '#33282b', pallu: { color: '#33282b', edge: '#7b4038', back: 0.72 } }),
  'dark turban': (w) => ({ cloth: wound(w, 0.3) }),
  halo: (w) => ({ cloth: wound(w, 0.24, { front: -0.2, edge: BLUE }), shirt: shirt('#c9bfab', 0.86) }),
  shawl: (w) => ({ cloth: wound(w, 0.28, { edge: RED, gather: 1.3, drop: 0.09 }), shirt: shirt('#c3b9a6', 0.84, { sleeve: 1.25 }), shawl: { kind: 'over', color: '#cabda2', front: 0.72, back: 0.86, wide: 0.17, edge: RED }, sandal: true }),
  second: () => ({ cloth: up('#5a4a3c', 0.46) }),
  alone: (w) => ({ cloth: wound('#c2b7a2', 0.15, { front: -0.42, drop: 0.07 }), shirt: jacket('#b5a98f', 0.8, { open: 0.24 }), sandal: true }),
  left: (w) => ({ cloth: wound(w, 0.25, { gather: 1.42, drop: 0.04 }), shirt: shirt('#b7ac98', 0.9, { sleeve: 0.95 }), shawl: { kind: 'round', color: '#beb39d', len: 0.86, gap: 0.75 } }),
  patterned: () => ({ cloth: saree('#7d6650', 0.32, '#4b2f2a', { stripe: '#63503f' }), bodice: '#352f38', pallu: { color: '#7d6650', stripe: '#63503f', edge: '#4b2f2a', back: 0.84 } }),
  'black umbrella': (w) => ({ cloth: wound(w, 0.27, { edge: RED }), shirt: jacket('#cdc4b2', 0.83) }),
  'far umbrella': (w) => ({ cloth: wound(w, 0.18), shirt: shirt('#c9c0ae', 0.84) }),
  shade: () => ({ cloth: wound('#7d7467', 0.24), shirt: jacket('#4f463e', 0.87, { stripe: '#6d6156', sleeve: 1.7 }) }),
  'big umbrella': (w) => ({ cloth: up(w, 0.5), shawl: { kind: 'over', color: '#cbc1ad', front: 0.84, back: 0.5, wide: 0.2, edge: RED } }),
  away: (w) => ({ cloth: up(w, 0.44), shirt: shirt('#c6bba5', 0.86, { sleeve: 1.3 }) }),
  striped: (w) => ({ cloth: wound(w, 0.3), shirt: jacket('#a99c86', 0.86, { stripe: '#7c6f60', sleeve: 1.5 }) }),
  boy: () => ({ cloth: up('#4b4038', 0.5), shirt: shirt('#d1c7b4', 0.88, { sleeve: 0.4, ease: 0.016 }) }),
  'dark umbrella': () => ({ cloth: saree('#3c3434', 0.24, '#8a7a5c'), shirt: shirt('#8f8470', 1.1, { sleeve: 0.72, ease: 0.009, wide: 0.01, placket: false, crisp: true }), pallu: { color: '#3c3434', edge: '#8a7a5c', back: 0.78 } }),
  'behind her': (w) => ({ cloth: wound(w, 0.3, { edge: GREEN }), shawl: { kind: 'cross', color: '#bcae95', edge: GREEN, end: 0.86 } }),
  near: (w) => ({ cloth: wound('#b6aa92', 0.2, { front: 0.05, drop: 0.07, edge: RED, gather: 1.3 }), shirt: jacket('#c3b9a4', 0.86, { sleeve: 1.6 }) }),
  doorway: (w) => ({ cloth: wound(w, 0.34, { seated: true }), shawl: { kind: 'over', color: '#a3937a', front: 0.95, back: 0.95, wide: 0.14 } }),
  shop: () => ({ cloth: wound('#a89a82', 0.4, { seated: true, gather: 1.3 }) }),
  photographer: () => ({ cloth: wound('#a39780', 0.16, { front: -0.2, drop: 0.05 }), shirt: jacket('#877a66', 0.82), sandal: true }),
};
