// Download the OpenStreetMap streets around Hampankatta, the city centre, once, with ExplainerKit's Overpass client,
// and save the answer to data/hampankatta.overpass.json so the page never calls Overpass itself.
// © OpenStreetMap contributors, ODbL.
//
// Run from the repository root:
//   node visualization/mangalore-in-the-news/tools/fetch-streets.mjs [/path/to/ExplainerKitJS]
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const kit = resolve(process.argv[2] || '/Volumes/Untitled/GitHub/ExplainerKitJS');
const { loadOverpass } = await import(pathToFileURL(`${kit}/src/maps/fetch.js`).href);

// About 920 m by 890 m round Hampankatta (12.868 N, 74.842 E). OpenStreetMap maps about 400 buildings
// here; at Pumpwell, Kottara Chowki and Padil it maps fewer than ten each, too few for a street scene.
export const HAMPANKATTA = { south: 12.8640, west: 74.8380, north: 12.8720, east: 74.8465 };
// The public servers refuse requests without a descriptive client name.
const named = (url, init = {}) => fetch(url, { ...init, headers: { ...(init.headers || {}), 'User-Agent': 'mangalore-news-story-build/1.0' } });
const answer = await loadOverpass({ bbox: HAMPANKATTA, fetch: named, timeout: 60 });
if (!answer.text.trimStart().startsWith('{')) throw new Error(`${answer.endpoint} sent an error page instead of JSON; run again.`);
const out = fileURLToPath(new URL('../data/hampankatta.overpass.json', import.meta.url));
writeFileSync(out, answer.text);
console.log('saved', answer.text.length, 'bytes from', answer.endpoint, '|', answer.attribution?.text || '');
