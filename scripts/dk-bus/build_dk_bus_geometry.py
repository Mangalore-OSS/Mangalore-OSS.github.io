#!/usr/bin/env python3
"""Draw approximate route lines for Mangaluru city buses.

For each route in city_routes_combined.csv: origin -> via stops -> destination, using located stops from
stop_names.csv (via stops need high/medium confidence; endpoints may be low). Lines follow roads using the
public OSRM demo router (cached, ~1 request/second); if routing fails, a straight polyline is used.

These are APPROXIMATE paths: the router picks a plausible road path between named places, not the
bus's actual path. Output: data/dk-bus/city_routes.geojson, city_stops.geojson
"""
import csv, json, os, re, subprocess, time, unicodedata

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
P = os.path.join(ROOT, "data", "dk-bus")
CACHE = os.path.join(ROOT, "data", "raw", "dk-bus", "osrm_cache.json")
UA = "civic-data-research/0.1 (Mangaluru bus route sketch; low volume)"


def norm(s):
    s = unicodedata.normalize("NFKD", s or "").lower()
    s = re.sub(r"[^a-z0-9 ]", " ", s)
    for a, b in [("statebank", "state bank"), ("jn", "junction"), ("bathery", "battery"), ("thannirbavi", "tannirbhavi"), ("kankanadi", "kankanady")]:
        s = re.sub(rf"\b{a}\b", b, s)
    return re.sub(r"\s+", " ", s).strip()


def split_via(v):
    return [x.strip(" .-") for x in re.split(r",|/|\band\b", v or "") if len(x.strip(" .-")) > 2]


def main():
    stops = {r["normalized"]: r for r in csv.DictReader(open(os.path.join(P, "stop_names.csv"))) if r["lat"]}
    routes = list(csv.DictReader(open(os.path.join(P, "city_routes_combined.csv"))))
    cache = json.load(open(CACHE)) if os.path.exists(CACHE) else {}
    feats, used_stops = [], {}
    for r in routes:
        via = split_via(r["via_dkboa_2017"]) or split_via(r["via_wikipedia"])
        names = [r["origin"]] + via + [r["destination"]]
        pts, named, missing = [], [], []
        for i, n in enumerate(names):
            s = stops.get(norm(n))
            endpoint = i in (0, len(names) - 1)
            if s and (endpoint or s["location_confidence"] in ("high", "medium")):
                pt = (round(float(s["lon"]), 6), round(float(s["lat"]), 6))
                if not pts or pts[-1] != pt:
                    pts.append(pt); named.append(n)
                used_stops[norm(n)] = s
            else:
                missing.append(n)
        props = {"route_no": r["route_no"], "old_route_no": r["old_route_no"], "origin": r["origin"], "destination": r["destination"],
                 "via": ", ".join(via), "frequency": r["frequency"], "in_wikipedia": int(r["in_wikipedia"]), "in_dkboa_2017": int(r["in_dkboa_2017"]),
                 "points_used": " → ".join(named), "names_not_located": ", ".join(missing)}
        if len(pts) < 2:  # keep it in the list, just not drawn
            feats.append({"type": "Feature", "geometry": None, "properties": {**props, "geometry_quality": "not_drawn"}}); continue
        key = ";".join(f"{x},{y}" for x, y in pts)
        geom, quality = None, "straight_line"
        if key not in cache:
            try:
                url = f"https://router.project-osrm.org/route/v1/driving/{key}?overview=full&geometries=geojson"
                # curl, because the bundled Python 3.9 SSL cannot handshake with this host
                j = json.loads(subprocess.run(["curl", "-s", "-m", "60", "-A", UA, url], capture_output=True, check=True).stdout)
                cache[key] = j["routes"][0]["geometry"] if j.get("code") == "Ok" else None
            except Exception:
                cache[key] = None
            time.sleep(1.1)
        if cache.get(key):
            geom, quality = cache[key], "road_routed"
        else:
            geom = {"type": "LineString", "coordinates": [list(p) for p in pts]}
        feats.append({"type": "Feature", "geometry": geom, "properties": {**props, "geometry_quality": quality}})
    json.dump(cache, open(CACHE, "w"))
    json.dump({"type": "FeatureCollection", "features": feats}, open(os.path.join(P, "city_routes.geojson"), "w"))
    sf = [{"type": "Feature", "geometry": {"type": "Point", "coordinates": [round(float(s["lon"]), 6), round(float(s["lat"]), 6)]},
           "properties": {"name": s["stop_name"], "route_mentions": int(s["route_mentions"]), "confidence": s["location_confidence"],
                          "source": s["location_source"]}} for s in used_stops.values()]
    json.dump({"type": "FeatureCollection", "features": sf}, open(os.path.join(P, "city_stops.geojson"), "w"))
    from collections import Counter
    print(sum(1 for f in feats if f["geometry"]), "of", len(routes), "routes drawn;", Counter(f["properties"]["geometry_quality"] for f in feats), ";", len(sf), "stops")


if __name__ == "__main__":
    main()
