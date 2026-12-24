// Every video this street was compared with has to be named somewhere in src/data/sources.js or in the records of its place, with its link. This file holds the rest: videos that belong to no single place
// (vehicles, clothes, the campus as a whole), and the day of posting where only YouTube's own page tells it. We keep links, times and what was seen, never the video itself: it belongs to its author.
// scripts/export-videos.mjs writes them all into one list, docs/VIDEOS.md, and says which one is missing here. The days were read on 2026-12-24.
const yt = (id) => 'https://www.youtube.com/watch?v=' + id, v = (id, posted, by, title, at, looked = '2026-12-23', times) => ({ kind: 'video', at, title, by, link: yt(id), posted, looked, times });
export const OTHER = {
  vehicles: [
    v('JoyA23ZkedY', '2025-03-31', 'Mangalore Meri Jaan Official', 'LIFE AND STORIES ON BUS LOCAL MANGALORE', 'inside of a city bus'),
    v('nwGd4ZfQUow', '2021-03-03', 'Kumble Travel Diaries', 'Mangalore Local Bus Fanning', 'inside of a city bus'),
    v('WZYzYjXgVb4', '2022-01-09', 'KTD Voyage', 'Bus no.42 Talapady to StateBank Cabin Ride | Video 1 | Mangalore Local Bus Fanning', 'driver\'s place of a city bus'),
    v('avNJ9wty4tc', '2025-11-05', 'WALK IN CITY', 'Night Bus Ride in Mangalore | From State Bank Bus stand to Nanthoor', 'inside of a city bus at night: short white lamps', undefined, ['0:20']),
    v('ZTRIlmF1NJk', '2021-09-22', 'KTD Voyage', '4-B Statebank to Saripalla | Mangalore Local Bus fanning', 'rails across the open windows of a city bus'),
  ],
  clothes: [v('qVt49vgnYZM', '2026-10-17', 'WALK IN CITY', 'Hampankatta Market & Central Market Road, Mangaluru City Walk 4K', 'what people wear at Hampankatta and the Central Market')],
  campus: [
    v('gxNe1FYICr8', '2025-09-11', 'Tenzin Nyibum', 'St. Aloysius College Mangalore, A Timeless Legacy', 'inner roads of the Aloysius campus', undefined, ['4:30', '5:30']),
    v('S25-BQTh3N0', '2022-07-06', 'Rickson Rodrigues', 'ST ALOYSIUS COLLEGE CAMPUS TOUR | KANNADA PROJECT', 'the Aloysius campus in rain'),
    v('_Ii3Psg3Bsc', '2026-01-28', 'Travel Traveller', 'Aloyseum, Museum at St Aloysius College, Mangalore', 'south end of the Aloyseum and the Science Block'),
  ],
};
/** Day of posting of videos named elsewhere without it. */
export const POSTED = { '1c4xRYU6Uc0': '2025-06-28', AnE7FXp9kN4: '2018-11-24', WZj4zd2e4eg: '2025-10-04', rkUt2zxEvLk: '2026-09-01', 'v--gZPzMwf0': '2026-11-10', yIzpb7Mts1M: '2025-09-09', 'gJbkCB7-Fdk': '2026-01-12', k6OChnvJwRA: '2023-09-21', xLbXG3Nbcbo: '2025-02-03', gPhE_xhhY68: '2015-01-13', '10cr-pEEzr4': '2018-08-01', lItc9sPoMZc: '2021-02-20' };
export const videoId = (link) => /(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/)([\w-]{11})/.exec(link || '')?.[1];
