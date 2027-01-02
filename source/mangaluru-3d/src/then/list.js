// Old views: places of the town as one old picture shows them, rebuilt to walk a few steps in. This list is all that is loaded before somebody asks for one; it must not lead to anything that draws (scripts/check-then.mjs looks).
// Not part of the real street and never in the dataset. Several records may stand at one place with other years: whoever arrives there chooses.

/** The one switch. true: the marks are on the map, and whoever stands there on foot sees the icon. false: nothing of the old views shows to anybody, unless the address says ?then=1. ?then=<id> opens that view at once (&photo=1 from the photographer's place without controls, &old=1 brown and white). */
export const THEN = true;

/** e, n: metres as everywhere (docs/HELPER-RULES.md), heading: degrees of the compass, the way the picture looks. reach: how near one has to come, metres. place_within: how far off the place may be, metres, estimated. from, to: approximate years. load(): the code of the view, fetched only when it is asked for. */
export const VIEWS = [
  {
    id: 'hampankatta', name: 'Hampankatta', e: -311, n: -905, heading: 294, reach: 26, from: 1901, to: 1920,
    says: 'Hampankatta, between 1901 and 1920. The place is estimated, within about 60 metres. Rebuilt after one photograph of the Basel Mission; the people and everything outside the picture are guessed.', brief: 'Rebuilt from one photograph of about 1901 to 1920. The place is estimated, the people are imagined.',
    years_basis: 'The span the archive gives for the photograph. No exact year is known.',
    place_within: 60, // metres: how far off the spot may be, estimated
    place_basis: 'Likely, not certain: estimated, within about 60 metres. The archive\'s title is the evidence: on the left the street leads to the bazaar, on the right to the seat of the bishop. The bazaar lay west of the junction along Market Road, the bishop\'s house north of it at Kodialbail, so the row most likely stood in the corner between Market Road and KS Rao Road and was seen from the south-east. The line of the houses on the left then fits the line of Market Road, and the shadows fit a morning in late December. Two other spots were weighed: beside the old well at the fig tree, 60 metres to the north-east (for it the name, a platform with water under a tree; against it, no row of houses fits the streets there), and the middle of today\'s junction (the same against it). No house of the picture is known to stand.',
    camera: 'A folding wooden field camera for glass plates or sheet film, on a wooden tripod, with a dark cloth.', camera_basis: 'typical for the time', // nobody knows which one was used; a later old view can have another
    source: { archive: 'Basel Mission Archives', numbers: ['QC-30.007.0061', 'QC-30.019.0050'], photographer: 'unknown', title: 'Street scene in Mangalore. Hampana Katta. On the left the street leads to the Bazaar, on the right it leads to the seat of the Bishop of Mangalore.', url: 'https://www.bmarchives.org/items/show/66977' },
    load: () => import('./hampankatta/index.js'),
  },
  {
    id: 'lighthouse', name: 'Light House Hill', e: -107.35, n: -473.7, heading: 38.5, reach: 30, from: 1903, to: 1914,
    says: 'Light House Hill, about 1903 to 1914. Rebuilt after one postcard of the Basel Mission Press. The tower still stands here; the spot of the photographer is estimated, the people and all outside the picture are guessed.', brief: 'Rebuilt from one postcard of about 1903 to 1914. All outside that picture, and the people, are imagined.',
    years_basis: 'Estimated. The card has no date. On it the tower has no lantern. A light still burned in January 1903, when it was announced that it would change on 15 March 1903 (London Gazette); a list of 1904 no longer has the tower, and the harbour light is dated 1903. Cards of this press are dated by the archives not later than July 1914.',
    place_basis: 'The tower is certain: it still stands in Tagore Park, with the same tablet on its west side. The spot of the photographer is estimated from the picture, within about ten metres: south-west of the tower, some 47 m away (37 to 55 possible), looking north-east.',
    camera: 'A folding wooden field camera for glass plates, its front pushed up, on a wooden tripod, with a dark cloth.', camera_basis: 'typical for the time; the raised front follows from the picture, where the tower stands upright above a low horizon',
    source: { archive: 'Basel Mission Archives', numbers: ['QC-30.012.0109'], photographer: 'unknown', title: 'Lighthouse Hill, Mangalore.', url: 'https://www.bmarchives.org/items/show/66637' },
    load: () => import('./lighthouse/index.js'),
  },
];

/** What the address asks for: null (nothing), or { id: a view to open at once or '', photo, old }. */
export function wanted(params, on = THEN, views = VIEWS) { const q = params.get('then'); if (!on && !q) return null; return { id: views.some((v) => v.id === q) ? q : '', photo: params.get('photo') === '1', old: params.get('old') === '1' }; }
export const years = (v) => `${v.from}–${v.to}`, about = (v) => `about ${v.from} to ${v.to}`;
/** The views within reach of a place, the years nearest to today first. slack: metres more, for one that is shown already. */
export const near = (e, n, views = VIEWS, slack = 0) => views.filter((v) => Math.hypot(v.e - e, v.n - n) < v.reach + slack).sort((a, b) => b.to - a.to || b.from - a.from);
