// Where the mall on Mangaladevi Temple Road and the road before it were read from. What was seen from each position: survey/statebank/s21-mall-front.jsonl (read there by eye from Street View); the lines were looked at on 24 December 2026.
// Four Street View pictures of May and June 2025 were looked at on 24 December 2026, and the front was measured in them: north end (heading 190), glass front (250), brown block (265), south end (320). Not compared yet: our own rendering beside them. No picture of the back, the roof, the parking ramp and the school was found; those parts are estimated.
const pano = (id, heading) => `https://www.google.com/maps/@?api=1&map_action=pano&pano=${id}&heading=${heading}`, view = (at, id, e, n, date, ...headings) => ({ at, date, e, n, link: pano(id, headings[0]), headings });
export const VIEWS = [
  view('north end: side road, name pillar, first part of the mall', '5RtyGxn2uwLXlU3d8bATlw', -699.7, -1877.2, '2025-05', 190), view('glass front of two floors, tiles over it', 'q55F2uTKBpzHA6vGMGWPtQ', -681.2, -1935.9, '2025-05', 250),
  view('middle: dark block, stair tower, white block with a window band', 'kXwNTk5lSuqT5A643ujxJg', -657.8, -2004.7, '2025-05', 265), view('south end: main porch, and the east side of the road', 'j6veFS-hnofBqcP_vo39Rw', -628.1, -2085.1, '2025-06', 320),
];
