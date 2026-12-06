# Scripts for the Mangaluru city bus dataset

These build everything in [`data/dk-bus/`](../../data/dk-bus/) and feed the map in [`visualization/dk-bus-routes/`](../../visualization/dk-bus-routes/). Python 3.9+, standard library only (plus `curl` on the path). Downloads go to `data/raw/dk-bus/`. They are working copies for rebuilding: please do not commit them (the cleaned results are in `data/dk-bus/`).

Run from the repository root, in this order:

| Step | Script | What it does |
|---|---|---|
| 1 | `collect_dk_bus_sources.py` | Downloads the bus operators' association route page from 7 Wayback Machine captures (2015–2017), the Wikipedia "Mangaluru City Bus routes" table, and OpenStreetMap bus stops, stations and routes. Writes `dkboa_routes_wayback.csv`, `wikipedia_city_routes.csv` and the `osm_bus_*.csv` files. |
| 2 | `build_dk_bus_routes.py` | Joins the two route lists on the old route number, giving `city_routes_combined.csv`, and lists every stop name in `stop_names.csv`. |
| 3 | `geocode_dk_bus_stops.py` | Gives stop names a location from OSM, the place-name dataset, Wikidata, ward centres and Nominatim (1 request a second, cached). Each match must fall inside the city-bus box. Keeps `location_source` and `location_confidence`. |
| 4 | `build_dk_bus_geometry.py` | Draws each route along roads between its named stops with the public OSRM demo router (cached, 1 request a second). Writes `city_routes.geojson` and `city_stops.geojson`. |
| 5 | `build_dk_bus_places.py` | Builds `places_search.json`, the place list the map's search uses (stops, roads, landmarks, areas). |

Steps 3 and 5 also read three files fetched by hand into `data/raw/dk-bus/` (`osm/` for the first two):

- `osm/mangaluru_named_features_overpass.json`: the result of [`mangaluru_named_features.overpassql`](mangaluru_named_features.overpassql) run on overpass-api.de.
- `osm/dk_places_overpass.json`: named OSM places, stations, colleges, hospitals and places of worship in Dakshina Kannada (`out center tags`).
- `wikidata_around_mangaluru.json`: Wikidata items with coordinates within 30 km of Mangaluru (SPARQL, label and alt labels).
- Optional: `mangalore_city_corporation_wards.geojson` (ward outlines), used for ward-centre locations. Skipped if absent.

The home-page preview `data/dk-bus/home_preview.json` is `city_routes.geojson` simplified and scaled to a small box.

Please keep requests slow and cached. Do not point these at kbuses.in: its robots.txt blocks automated agents.
