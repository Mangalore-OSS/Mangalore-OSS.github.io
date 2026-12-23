# What is not ours

Everything we made here is under the [MIT licence](LICENSE): code, 3D shapes, drawings, texts and the data we collected. You may use it, change it, sell it and build games on it. Keep the licence text with it.

Some parts come from other people. We cannot put those under MIT, so their own terms stay.

| Part | Where it is | Terms |
| --- | --- | --- |
| OpenStreetMap data | `data/dk-bus/`: `osm_*.csv`, `places_search.json`, the road-following lines in `city_routes.geojson`, places marked `osm:` in `stop_names.csv`. `data/place-name-meanings/`: `map_context.geojson`, `name_corpus.csv`, places marked as such in `place_locations.csv`. `data/school-bell-timing/schools.csv` (places). `data/mangaluru-3d/`: things that name the source `map-002`, and the street lengths in `progress.json`. The street map, the plain houses and the side roads in the distance in Mangaluru in 3D. `assets/mangaluru-3d/streets.json`. Map backgrounds in `visualization/`. | [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/): write "© OpenStreetMap contributors". If you share a changed version of this data, share it under the ODbL too. A game or a picture made with it only needs the credit. |
| Wikipedia, "Mangaluru City Bus routes" | `data/dk-bus/wikipedia_city_routes.csv` and the Wikipedia fields in `city_routes_combined.csv` | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/): name the source, share changes under the same terms. |
| News headlines | `visualization/mangalore-in-the-news/`, `visualization/mangalore-in-the-news-old/` | They belong to the newspapers. We list them so that the counts can be checked. |
| Government reports and tenders | the sources of `data/birth-death-statistics/` and `data/smart-city-tenders/` | See the source list in each folder. Our cleaning and sorting is MIT, the reports are not ours. |
| Heights of the land | place names and school bell pages | SRTM and others, through [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/). |
| three.js, ExplainerKitJS, meshoptimizer | `visualization/mangalore-in-the-news/vendor/`, `assets/mangaluru-3d/`, and inside the built 3D page | MIT, each with its own copyright line. |
| Names and signs of shops, schools and companies | in Mangaluru in 3D | They belong to their owners. They are there because the street looks like that. Nobody named has approved or paid for this. In a game you sell, replace them. |

## One open question

Many sizes in `data/mangaluru-3d/` were read from Google Street View and Google's pictures from the air. No Google picture is in this repository, only numbers we read from them. We have not confirmed that Google's terms allow this. The source of every value is written next to it (`sv-...` and most `map-...` are Google), so you can leave these out. Values that people measure on the street replace them one by one, and that is the best help you can give.

Every data folder has a `source_manifest.csv` or a list of sources in its README. If something of yours is here and should not be, open an issue.
