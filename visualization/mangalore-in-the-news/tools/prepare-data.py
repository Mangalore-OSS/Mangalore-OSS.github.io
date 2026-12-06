"""Bake the compact story file for Mangalore in the News 2.

Reads the tables that the first story already publishes in
visualization/mangalore-in-the-news-old/data/ and writes data/story.json:
one row per news record (as parallel integer arrays), the accident and
vehicle-mention subsets keyed to those rows, the checked map points, and
the ward and road outlines.

Run from the repository root:
    python3 visualization/mangalore-in-the-news/tools/prepare-data.py
"""

import csv
import json
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
SRC = ROOT / "visualization" / "mangalore-in-the-news-old" / "data"
OUT = Path(__file__).resolve().parents[1] / "data" / "story.json"

FAMILIES = ["Road safety", "Health", "Civic work", "Rain and weather", "Fire and emergency",
            "Education", "Governance", "Public safety", "Other"]
SOURCES = ["daijiworld", "mangalorean_com", "nammakudla_news", "mangalore_today"]
SOURCE_LABELS = ["Daijiworld", "Mangalorean.com", "Namma Kudla News", "Mangalore Today", "Other sources"]
SCOPES = ["Clear Mangaluru places", "Mangaluru, needs review", "Dakshina Kannada context",
          "Nearby coastal context", "Outside city counts"]
VEHICLES = ["Two-wheeler", "Car / van", "Bus", "Truck / lorry", "Auto-rickshaw", "Train"]
OUTCOMES = {"No extracted casualty count": 0, "Deaths mentioned": 1, "Injuries mentioned": 2,
            "Hospitalized mentioned": 3}
WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
MAP_TOPICS = ["Road safety", "Rain and weather", "Civic work", "Fire and emergency", "Transport",
              "Coastal environment"]


def rows(name):
    with open(SRC / name, newline="", encoding="utf-8") as handle:
        return list(csv.DictReader(handle))


def rnd(value, places=5):
    return round(float(value), places)


records = rows("event_sample.csv")
index = {row["event_cluster_id"]: i for i, row in enumerate(records)}
year, month, fam, src, scope, multi = [], [], [], [], [], []
for row in records:
    year.append(int(row["event_year"]) - 2000 if row["event_year"] else 0)
    month.append(int(row["event_month"][5:7]) if row["event_month"] else 0)
    fam.append(FAMILIES.index(row["family_group_label"]))
    first = row["source_ids"].split("|")[0]
    src.append(SOURCES.index(first) if first in SOURCES else 4)
    scope.append(SCOPES.index(row["scope_bucket"]))
    multi.append(1 if int(row["topic_tag_count"]) > 1 else 0)

# The rain chapter's text counts every record tagged "Rain and weather", primary or secondary.
rain_tag = [0] * len(records)
for row in rows("record_topics.csv"):
    if row["topic_label"] == "Rain and weather":
        rain_tag[index[row["event_cluster_id"]]] = 1

incidents = rows("road_incidents.csv")
acc = []
for row in incidents:
    acc.extend([index[row["event_cluster_id"]], int(row["month"]), WEEKDAYS.index(row["weekday_name"])])

mentions = rows("road_vehicle_mentions.csv")
men = []
for row in mentions:
    men.extend([index[row["event_cluster_id"]], VEHICLES.index(row["vehicle_label"]),
                OUTCOMES[row["outcome_class"]]])

points = []
for row in rows("map_points.csv"):
    points.append({
        "lat": rnd(row["map_lat"]), "lon": rnd(row["map_lon"]),
        "topic": MAP_TOPICS.index(row["topic_label"]),
        "place": row["selected_location_name"], "year": row["event_year"],
        "source": row["source_label"], "title": row["title"], "url": row["url"],
    })

geo = json.loads((SRC / "osm_map_context.geojson").read_text(encoding="utf-8"))
wards, roads_major, roads_minor = [], [], []
MAJOR = {"trunk", "primary", "trunk_link", "primary_link", "motorway"}
for feature in geo["features"]:
    layer = feature["properties"].get("map_layer")
    geometry = feature["geometry"]
    if layer == "ward":
        polys = geometry["coordinates"] if geometry["type"] == "MultiPolygon" else [geometry["coordinates"]]
        for poly in polys:
            ring = poly[0]
            wards.append([v for lon, lat in ring for v in (rnd(lon), rnd(lat))])
    elif layer == "road" and geometry["type"] == "LineString":
        line = [v for lon, lat in geometry["coordinates"] for v in (rnd(lon), rnd(lat))]
        (roads_major if feature["properties"].get("highway") in MAJOR else roads_minor).append(line)

story = {
    "note": "Baked from visualization/mangalore-in-the-news-old/data by tools/prepare-data.py.",
    "families": FAMILIES, "sources": SOURCE_LABELS, "scopes": SCOPES, "vehicles": VEHICLES,
    "weekdays": WEEKDAYS, "mapTopics": MAP_TOPICS,
    "records": {"year": year, "month": month, "family": fam, "source": src, "scope": scope, "multi": multi,
                "rain": rain_tag},
    "accidents": acc, "mentions": men, "points": points,
    "wards": wards, "roads": {"major": roads_major, "minor": roads_minor},
}
OUT.write_text(json.dumps(story, separators=(",", ":")), encoding="utf-8")

# Check the numbers the story text quotes.
rain = Counter(m for r, m in zip(rain_tag, month) if r)
print("records", len(year), "rain Jul/Jun/Aug/May", rain[7], rain[6], rain[8], rain[5])
print("accidents", len(incidents), "mentions", len(mentions),
      "with numbers", sum(1 for i in range(2, len(men), 3) if men[i]))
by_topic = Counter((p["topic"], p["place"]) for p in points)
for t in (0, 1, 2):
    print(MAP_TOPICS[t], sorted(((n, pl) for (tt, pl), n in by_topic.items() if tt == t), reverse=True)[:4])
print("wards", len(wards), "roads", len(roads_major), len(roads_minor), "bytes", OUT.stat().st_size)


# ---- Places whose names appear in headlines, at the coordinates of the checked map points.
# A headline that names a place is not a story located there; the page says so.
import re
from statistics import mean

ALIASES = {"Kottara Chowki": ["Kottara"], "Attavar": ["Attavar"], "KPT": ["KPT"]}
DROP = {"Kottara", "KMC Attavar"}
coords = {}
for p in points:
    name = "Attavar" if p["place"] == "KMC Attavar" else p["place"]
    if name in DROP:
        continue
    coords.setdefault(name, []).append((p["lat"], p["lon"]))
PERIODS = [(2007, 2012), (2013, 2017), (2018, 2021), (2022, 2026)]
period_of = lambda y: next((k for k, (a, b) in enumerate(PERIODS) if a <= y + 2000 <= b), -1) if y else -1
place_rows = []
taken = set()
for name in sorted(coords, key=lambda n: -len(n)):
    words = ALIASES.get(name, [name])
    rx = re.compile(r"\b(" + "|".join(re.escape(w) for w in words) + r")\b", re.I if name != "KPT" else 0)
    ids = [i for i, r in enumerate(records) if i not in taken and rx.search(r["title"])]
    taken.update(ids)
    by = [0, 0, 0, 0]
    for i in ids:
        k = period_of(year[i])
        if k >= 0:
            by[k] += 1
    lat = mean(c[0] for c in coords[name]); lon = mean(c[1] for c in coords[name])
    place_rows.append({"name": name, "lat": rnd(lat), "lon": rnd(lon), "count": len(ids), "byPeriod": by, "ids": ids})
place_rows.sort(key=lambda p: -p["count"])
story["places"] = place_rows
story["periods"] = [f"{a}–{b}" for a, b in PERIODS]
OUT.write_text(json.dumps(story, separators=(",", ":")), encoding="utf-8")
print("places", [(p["name"], p["count"], p["byPeriod"]) for p in place_rows])

# ---- Headlines for hovering, loaded only when someone points at a light.
TITLES = OUT.parent / "titles.json"
TITLES.write_text(json.dumps({"title": [r["title"] for r in records], "url": [r["url"] for r in records]},
                             separators=(",", ":"), ensure_ascii=False), encoding="utf-8")
print("titles bytes", TITLES.stat().st_size)
