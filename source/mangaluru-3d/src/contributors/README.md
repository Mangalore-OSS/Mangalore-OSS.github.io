# Who helped

Whoever adds something to this city may put up one small placard in it. None is up yet: the first can be yours. It carries a name, what was added, and which model helped.

A placard is **not part of the real city**. It floats beside the street and glows a little, so that nobody takes it for a real sign. It stands in this folder only and never goes into the dataset.

## Put up yours

1. Write a file `src/contributors/by-<your-name>.json`. The fields are explained in `schemas/contributors.schema.json`. An example:

```json
{
  "$schema": "../../schemas/contributors.schema.json",
  "id": "by-your-name",
  "name": "Your name or nickname",
  "link": "https://example.org",
  "did": "What you added, in a few words",
  "made_with": [{ "model": "Claude Opus 5.6", "effort": "high" }],
  "since": "2026-12",
  "place": [74.8477221, 12.8766239],
  "facing_deg": 112
}
```

2. Choose the place: `[longitude, latitude]`, with 7 places after the point, longitude first. It has to stand beside a street that is already built.
3. Run `node scripts/check-contributors.mjs`. It says in plain words what is wrong.
4. Send it in the same pull request as your work.

## The map of contributors

`node scripts/contributor-map.mjs` draws the whole city in black and white, and what has been built glows. Everybody who has a file here gets a colour of their own there, by itself: the places named in `areas` light up in it, or a point where the placard stands. What nobody has put a name to belongs to Mangalore OSS.

## Rules

- Only one placard in each area, and one for each contributor. An area is a named stretch or place, such as Bunts Hostel, PVS Circle or Tagore Park; the list is in `rules.js`. If yours is taken, choose another one, or ask to share the placard as a group.
- Not on the road, not inside a building.
- Your own name or nickname only. No e-mail address, no telephone number, no advertising.
- Say truthfully which model you used and on which setting, or write "by hand".
