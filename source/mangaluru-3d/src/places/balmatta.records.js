// Where Balmatta Road and Collector's Gate Circle were read from, looked at on 24 December 2026. What was seen from each position: survey/balmatta/b1-jyoti-collector.jsonl.
const ll = (e, n) => [+(12.87586 + n / 110620).toFixed(7), +(74.8450592 + e / 108530).toFixed(7)], pano = (id, e, n, h) => `https://www.google.com/maps/@?api=1&map_action=pano&pano=${id}&viewpoint=${ll(e, n)}&heading=${h}`;
const view = (at, id, e, n, ...headings) => ({ at, link: pano(id, e, n, headings[0]), headings });
export const BALMATTA = {
  file: 'src/places/balmatta.data.js, balmatta.line.js, balmatta.roads.js, balmatta.build.js, balmatta.street.js, balmatta.trees.js, balmatta.fill.js', imagery: '2025-05', looked: '2026-12-24',
  what: 'Balmatta Road from Jyoti Circle past Juice Junction to Collector\'s Gate Circle and the first metres of its arms. Heights: camera altitude less 41 m. Houses that no picture shows are in balmatta.fill.js and say so in their names',
  views: [view('Balmatta Road, beginning of the divider (June 2025)', 'eKWU_7ryKS4XuVgc0d8nNg', 514.7, -322.6, 75), view('Balmatta Road, before the empty white house', 'wBT6e8kcWX3AEhxRpSqdYQ', 588.5, -296.1, 75), view('Balmatta Road, Juice Junction', '5Ea9Ag1zj3udYyXrnf_6-A', 652.1, -282.4, 75), view('Balmatta Road, 45 m before Collector\'s Gate Circle', '1xvuWPlmwWZq6D9IMAnEFg', 720.6, -277.4, 80), view('Collector\'s Gate Circle, in the middle', 'xt-jcOdXjn0i8fpHZtpTVQ', 773.4, -274.7, 100, 10, 190)],
};
