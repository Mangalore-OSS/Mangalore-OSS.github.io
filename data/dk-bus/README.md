# Mangaluru city buses

Numbered city bus routes in Mangaluru, their stops, approximate route lines, and a place list for searching. This is the data behind the [bus map](../../visualization/dk-bus-routes/).

> **Old data: 2015 to 2023.** The route list comes from the Dakshina Kannada Bus Operators' Association website, archived March 2015 to May 2017, and from the Wikipedia "Mangaluru City Bus routes" table, which has been flagged as out of date since January 2023. Routes, numbers and frequencies may have changed. There are **no timetables** here: bus times on the map are simulated from listed frequencies.

Built on 6 December 2026 by the scripts in [`scripts/dk-bus/`](../../scripts/dk-bus/).

## Files

| File | What it is | Rows |
| --- | --- | --- |
| `city_routes_combined.csv` | **Start here.** One row per route: new number, old number, start, end, stops along the way from each source, frequency. Joined on the old route number. | 239 (148 in both lists, 35 only on Wikipedia, 56 only in the 2017 list) |
| `wikipedia_city_routes.csv` | The Wikipedia table: new route number, old number, start, end, frequency, via. `wikipedia_revid` is the revision read. | 183 |
| `dkboa_routes_wayback.csv` | The operators' association route page, once per Wayback capture (7 captures, the same 192 routes each). | 1,344 |
| `stop_names.csv` | Every stop or place name the routes mention, with a location where one could be found, `location_source` (how it was placed) and `location_confidence` (high / medium / low). | 214 (103 high, 33 medium, 30 low, 48 not placed) |
| `city_routes.geojson` | Route lines. `geometry_quality` is `road_routed` (drawn along roads between the named stops) or `not_drawn` (fewer than two stops could be placed). | 239 (228 drawn) |
| `city_stops.geojson` | The placed stops used by the route lines. | 153 |
| `places_search.json` | The map's search list: `[name, kind, lon, lat, main_name]`, from the stops above, OpenStreetMap roads, landmarks and areas, and the [place-name dataset](../place-name-meanings/). `main_name` is set when the row is an alternative name. | 2,317 |
| `osm_bus_stops.csv`, `osm_bus_stations.csv`, `osm_bus_routes.csv` | Everything OpenStreetMap had for buses in Dakshina Kannada on 6 Dec 2026. | 140 / 24 / 2 |
| `home_preview.json` | Simplified route lines for the home-page tile. | 228 |
| `data_dictionary.csv` | Column definitions. | |
| `source_manifest.csv` | Every source, with its link, date read and licence. | |

## What to keep in mind

- **Route lines are approximate.** A router joins the named stops along roads. Buses may take other streets, and some stops along the way could not be placed, so some lines take shortcuts.
- **Locations can be wrong.** Low-confidence stops come from a place search or from part of a name. Two fixes so far: Talapady had been placed in the city centre (Wikidata gives it the city's own rounded coordinates), and Morgan's Gate is now matched to Morgan Gate New Circle.
- **48 stop names are not placed** (Lalbagh, Moger, Gorigudda…). They are in no open source we found and need local knowledge.
- **The 56 routes found only in the 2017 list** are probably renumbered or withdrawn. They need checking.
- **Not covered yet:** service and intercity buses, KSRTC routes, timetables, fares, and the names painted on buses (these belong to owners and change with them).
- News since 2023 shows changes, for example an electric bus on route 27 (Feb 2026) and requests for route extensions (May 2026).

## Licences

- Wikipedia-derived columns (`wikipedia_city_routes.csv` and the Wikipedia fields in `city_routes_combined.csv`): CC BY-SA 4.0, from the Wikipedia article "Mangaluru City Bus routes".
- OpenStreetMap-derived files (`osm_*.csv`, locations marked `osm:` in `stop_names.csv`, `places_search.json`, the road-following route lines): © OpenStreetMap contributors, ODbL 1.0.
- Wikidata-derived locations: CC0.
- The operators' association list is reproduced as facts (route numbers and stop names) from public Wayback captures, with a link to each capture.

## How it was made

1. Download the two route lists and OpenStreetMap bus data (`collect_dk_bus_sources.py`).
2. Join the lists on the old route number (`build_dk_bus_routes.py`).
3. Place stop names (`geocode_dk_bus_stops.py`). Every match must fall inside the city-bus box, 12.72–13.10 N and 74.78–75.00 E, so same-name places elsewhere are rejected.
4. Draw the routes along roads (`build_dk_bus_geometry.py`, OSRM).
5. Build the search list (`build_dk_bus_places.py`).

Help wanted: photos of route boards at bus stands, places for the missing stops, and any newer official route list.
