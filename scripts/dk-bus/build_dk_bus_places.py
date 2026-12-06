#!/usr/bin/env python3
"""Build the place list the bus map searches, so people can type any landmark, road or area, not only stop names.

Sources (all located in the Mangaluru box):
  - bus stops already on the map            data/dk-bus/city_stops.geojson
  - OSM named features (roads, landmarks...)  data/raw/dk-bus/osm/mangaluru_named_features_overpass.json
  - OSM places in Dakshina Kannada          data/raw/dk-bus/osm/dk_places_overpass.json
  - Mangalore-OSS place-name dataset        ../Mangalore-OSS.github.io/data/place-name-meanings/place_locations.csv (if present)
Same name within 1.5 km is merged into one point (roads are many OSM pieces). Alternative names point to the main name.

Output: data/dk-bus/places_search.json  ->  [[name, kind, lon, lat, main_name_or_empty], ...]
"""
import csv, json, math, os, re, unicodedata

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
P = os.path.join(ROOT, "data", "dk-bus")
RAW = os.path.join(ROOT, "data", "raw", "dk-bus", "osm")
OSS = os.path.join(ROOT, "data", "place-name-meanings", "place_locations.csv")
BOX = (12.72, 13.08, 74.76, 75.0)

LANDMARK = {"bus_station", "station", "halt", "mall", "department_store", "supermarket", "hospital", "clinic", "college", "university", "school",
            "place_of_worship", "marketplace", "cinema", "theatre", "stadium", "park", "garden", "sports_centre", "library", "townhall",
            "courthouse", "police", "post_office", "community_centre", "arts_centre", "government"}


def norm(s):
    s = unicodedata.normalize("NFKD", s or "").lower()
    return re.sub(r"\s+", " ", re.sub(r"[^a-z0-9 ]", " ", s)).strip()


def kind_of(t):
    if t.get("highway") == "bus_stop": return "bus stop"
    if t.get("place"): return "area"
    if t.get("highway"): return "road"
    if t.get("landuse"): return "area"
    for k in ("amenity", "railway", "shop", "leisure", "office"):
        if t.get(k) in LANDMARK: return t[k].replace("_", " ")
    if t.get("tourism") or t.get("historic"): return "landmark"
    if t.get("amenity"): return t["amenity"].replace("_", " ")
    return "building"


def main():
    pts = []  # name, kind, lon, lat, alt-of
    for f in json.load(open(os.path.join(P, "city_stops.geojson")))["features"]:
        x, y = f["geometry"]["coordinates"]; pts.append((f["properties"]["name"], "bus stop", x, y, ""))
    for fn in ("mangaluru_named_features_overpass.json", "dk_places_overpass.json"):
        for e in json.load(open(os.path.join(RAW, fn)))["elements"]:
            t = e.get("tags", {}); y = e.get("lat") or e.get("center", {}).get("lat"); x = e.get("lon") or e.get("center", {}).get("lon")
            if not y or not (BOX[0] <= y <= BOX[1] and BOX[2] <= x <= BOX[3]): continue
            name = t.get("name:en") or t.get("name")
            if not name or not re.search(r"[A-Za-z]", name): continue
            k = kind_of(t)
            pts.append((name, k, x, y, ""))
            for a in ("alt_name", "old_name", "short_name", "name"):
                for v in (t.get(a) or "").split(";"):
                    if v.strip() and norm(v) != norm(name) and re.search(r"[A-Za-z]", v): pts.append((v.strip(), k, x, y, name))
    if os.path.exists(OSS):
        for r in csv.DictReader(open(OSS)):
            if r["lat"]: pts.append((r["place_name"], "area", float(r["lon"]), float(r["lat"]), ""))

    # merge same name within 1.5 km (centroid); keep the most useful kind
    rank = lambda k: 0 if k == "bus stop" else 1 if k == "area" else 3 if k == "road" else 4 if k in ("building", "restaurant", "cafe", "fast food", "bank", "fuel") else 2
    groups = {}
    for n, k, x, y, alt in pts:
        key = norm(n)
        if len(key) < 3: continue
        bucket = groups.setdefault(key, [])
        for g in bucket:
            if math.hypot((g["x"] / g["c"] - x) * math.cos(math.radians(y)), g["y"] / g["c"] - y) * 111 < 1.5:
                g["x"] += x; g["y"] += y; g["c"] += 1
                if rank(k) < rank(g["k"]): g.update(k=k, n=n)
                break
        else:
            bucket.append({"n": n, "k": k, "x": x, "y": y, "c": 1, "alt": alt})
    out = [[g["n"], g["k"], round(g["x"] / g["c"], 5), round(g["y"] / g["c"], 5), g["alt"]] for b in groups.values() for g in b]
    out.sort(key=lambda r: (rank(r[1]), r[0]))
    json.dump(out, open(os.path.join(P, "places_search.json"), "w"), separators=(",", ":"), ensure_ascii=False)
    from collections import Counter
    print(len(out), "places;", Counter(r[1] for r in out).most_common(12))


if __name__ == "__main__":
    main()
