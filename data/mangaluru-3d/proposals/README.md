# Proposals

Ideas for how the streets could be: a tram, cycle lanes, wider footpaths, more lights. **Nothing in this folder exists.** That is why it is kept apart from `layers/`, and why nothing here is counted in `summary.json`.

There are no proposal files yet. The ideas shown in the app are in its code, in `src/improve/`. The guides they follow and the things they take for granted are listed in `src/improve/SOURCES.js`.

When a proposal is written down as data:

- Give it its own file, for example `tram-ks-rao-road.geojson`, with the same shape as the layer files.
- Every thing in it has `"status":"proposed"` and an id that starts with `prop-`, for example `prop-tram-ks-rao-road-0001`.
- Say who proposes it, when, and what it replaces: give the ids of the things in `layers/` that would go.
- When it is really built, the thing gets a new line and a new id in `layers/`. The proposal stays as it was.
