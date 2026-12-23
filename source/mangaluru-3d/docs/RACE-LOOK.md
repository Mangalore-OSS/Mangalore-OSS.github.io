# How the race looks: checklist

Asked for on 2026-12-23. Code: `src/cinema.js` (everything after the street is drawn), `src/reveal.js` (light, haze and surfaces of every material), `src/quality.js` (which level gets what).

| Wanted | State | How |
|---|---|---|
| Light from an HDR sky | done | The sky is worked out in high range for the hour and the weather, and lights everything. No photographed HDRI file: it would be right for one hour only. |
| Physical materials with normal and roughness maps | done | Ground, walls, roofs, bark, people: pictures made by the project. Paint, metal and glass get their fine relief and smudges worked out close by (computers only). |
| Contact shadows | done | A few centimetres toward the sun through the depth of the picture, on top of the soft corner shading. Full level. |
| Atmospheric depth | done | Haze by distance and height, blue scattered first, glowing toward the sun. All levels, phones too. |
| Reflections | done | Vehicles, window glass and glossy panels reflect the street they stand in (a new picture every 70 m). Wet roads mirror what is on screen. No ray tracing. |
| Tone curve | done | ACES, as before; in the race also mild contrast, warmer lights, darker corners. |
| Bloom | done | As before, small. Phones only when lamps are lit. |
| Smoothing over time | done | Replaces drawing every edge four times. Vehicles are followed by their own movement. |
| Motion blur by movement | done | Only while driving, the own vehicle stays sharp. Off when the device asks for less motion; own switch under DETAIL. |
| Sharpening, grain | done | Last step. |

The numbers of the look (contrast, tints, dark corners, grain, blur) are in `src/game/content/looks/race.json`. A second look is one more file there; try it with `?race&look=<id>`.

Outside the race only the light, haze, surfaces and smoothing apply, so places can still be compared with Street View.

Cost of one picture at the start line, M4, window of 1280 x 633 (`composer.render`, median of 9 x 6), before and after: full level at its own sharpness 28.5 ms (1.5) and 21.7 ms (1.25); at sharpness 1, 18.4 and 17.3 ms; phone level 4.4 to 4.7 and 4.1 to 4.4 ms, measured on the computer, not on a phone.

Not done: shadows of the sun beyond about 70 m, movement of single people in the blur (they are smoothed, not followed).
