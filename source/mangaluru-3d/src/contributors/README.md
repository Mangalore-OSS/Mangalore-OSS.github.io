# Who helped

Whoever adds something to this city gets the credit for it, in one small file. **Your name or your GitHub name is enough**, with what you added and which model helped. Everything else is up to you: who you are, a few words about it, pages where people may reach you, and a placard in the city.

| Field | Needed? | What it is |
| --- | --- | --- |
| `name`, `github` | one of the two | your name, a nickname or a group; your name on GitHub |
| `did` | yes | what you added, in a few words |
| `made_with` | yes | model and setting, or `by hand` |
| `since` | yes | year and month |
| `who` | no | who you are: architecture student, a school class |
| `about` | no | more, in your own words |
| `contact` | no | up to four public pages: `website` `github` `gitlab` `mastodon` `bluesky` `linkedin` `orcid` `openstreetmap` `other` |
| `areas` | no | the places you built; they glow in your colour on the map |
| `place`, `facing_deg` | no | where your placard floats, and where it looks |

**For agents:** ask your person which name they want to appear. Write `who`, `about` and `contact` only if they ask for it: everybody can read them. Never take them from their computer, their account or their commits.

A placard is **not part of the real city**. It floats beside the street and glows a little, so that nobody takes it for a real sign. It stands in this folder only and never goes into the dataset.

## Write yours

1. Write a file `src/contributors/by-<your-name>.json`. The fields are explained in `schemas/contributors.schema.json`. An example:

```json
{
  "$schema": "../../schemas/contributors.schema.json",
  "id": "by-your-name",
  "name": "Your name or nickname",
  "github": "your-github-name",
  "did": "What you added, in a few words",
  "made_with": [{ "model": "Claude Opus 5.6", "effort": "high" }],
  "since": "2026-12",
  "who": "Architecture student",
  "contact": [{ "kind": "website", "link": "https://example.org" }],
  "place": [74.8477221, 12.8766239],
  "facing_deg": 112
}
```

2. For a placard, choose the place: `[longitude, latitude]`, with 7 places after the point, longitude first. It has to stand beside a street that is already built.
3. Run `node scripts/check-contributors.mjs`. It says in plain words what is wrong.
4. Send it in the same pull request as your work.

## The map of contributors

`node scripts/contributor-map.mjs` draws the whole city in black and white, and what has been built glows. Everybody who has a file here gets a colour of their own there, by itself: the places named in `areas` light up in it, or a point where the placard stands. What nobody has put a name to belongs to Mangalore OSS.

## Rules

- Only one placard in each area, and one for each contributor. An area is a named stretch or place, such as Bunts Hostel, PVS Circle or Tagore Park; the list is in `rules.js`. If yours is taken, choose another one, or ask to share the placard as a group.
- Not on the road, not inside a building.
- Your own name or nickname only. No e-mail address, no telephone number, no advertising.
- Say truthfully which model you used and on which setting, or write "by hand".
