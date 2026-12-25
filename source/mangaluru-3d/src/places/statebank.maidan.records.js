// Where the maidan of State Bank was read from, looked at on 24 December 2026. What was seen from each position: survey/statebank/s10-street.jsonl, s14-telecom-junction.jsonl, s16-maidan.jsonl and s17-telecom-road.jsonl.
const pano = (id, lat, lon, heading) => `https://www.google.com/maps/@?api=1&map_action=pano&pano=${id}&viewpoint=${lat},${lon}&heading=${heading}`;
/** The place of a spot in metres (e, n) on the map. */
const ll = (e, n) => [+(12.87586 + n / 110620).toFixed(7), +(74.8450592 + e / 108530).toFixed(7)];
const view = (at, id, e, n, ...headings) => ({ at, link: pano(id, ...ll(e, n), headings[0]), headings });
export const VIEWS = [
  view('junction of Maidan Road, Telecom House Road and Mangaladevi Temple Road (June 2025)', 'zZuTILa7Pl33P32K2GyitA', -652, -1663, 290, 322, 79, 200),
  view('Maidan Road, north end (May 2025)', 'AYM_dwzHpW6mGc5wK1BFlA', -542.4, -1249.8, 286, 106), view('Maidan Road, way in to the football pitch', 'P-9Sa9NFkdf83hW6xHweEA', -563.8, -1328.8, 286, 106), view('Maidan Road, beside the football pitch', 's5oGB75YbWhD8PfPwIKnjg', -575.1, -1367.6, 286, 106),
  view('Maidan Road, beside the red ground', 'oPhS_hPDedk40ObTAlIItQ', -595.4, -1455.9, 286, 106), view('Maidan Road, before the long office block', 'IMKuMTbbeHaE6ry-Xq_dMQ', -617.8, -1533.9, 106), view('Maidan Road, south end', 'GpIHhj6JZy1jOrNXWbwBsA', -636.2, -1576.4, 286), view('Telecom House Road', 'zhkde7h_Vjf04EIOgK2fGQ', -728.1, -1620, 20),
  view('Telecom House Road, by the mosque', 'Yqs0K5MSam5AplDHNCBYKg', -700.1, -1635.1, 200, 295), view('Telecom House Road, before the public office', 'LlcB_AcNb75dk17OwvZtTw', -743.3, -1614.6, 190, 15), view('Telecom House Road, south-west corner of the ground', 'RlrfvrYRzkcmcq3Au4i0UA', -792.6, -1605.9, 185, 5), view('Telecom House Road, west end', 'ypJThJpo5V3neBhc4A4xQA', -836.2, -1604, 275, 185),
  { at: 'the ground from the air (map data 2026)', link: 'https://www.google.com/maps/@12.8623,74.8388,18z/data=!3m1!1e3', headings: [] },
];
