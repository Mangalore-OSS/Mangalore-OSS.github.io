#!/usr/bin/env python3
"""Join DKBOA (Wayback 2017) and Wikipedia city route lists; extract stop names and match to known locations.
Inputs: data/dk-bus/{dkboa_routes_wayback.csv, wikipedia_city_routes.csv, osm_bus_stops.csv, osm_bus_stations.csv}
Outputs: data/dk-bus/{city_routes_combined.csv, stop_names.csv}
"""
import csv, os, re, collections, unicodedata
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); P = os.path.join(ROOT, "data", "dk-bus")
OSS_PLACES = os.path.join(ROOT, "data", "place-name-meanings", "place_locations.csv")
rd = lambda n: list(csv.DictReader(open(os.path.join(P, n))))
def norm(s):
    s = unicodedata.normalize("NFKD", s).lower()
    s = re.sub(r"[^a-z0-9 ]", " ", s)
    for a, b in [("statebank", "state bank"), ("jn", "junction"), ("bathery", "battery"), ("thannirbavi", "tannirbhavi"), ("kankanadi", "kankanady")]:
        s = re.sub(rf"\b{a}\b", b, s)
    return re.sub(r"\s+", " ", s).strip()

dk = rd("dkboa_routes_wayback.csv"); last = max(r["capture_date"] for r in dk)
dk = [r for r in dk if r["capture_date"] == last]
wk = rd("wikipedia_city_routes.csv")
dk_by_no = collections.defaultdict(list)
for r in dk: dk_by_no[r["route_no"].upper()].append(r)
rows, used = [], set()
for w in wk:
    old = w["old_route_no"].upper(); m = dk_by_no.get(old, [])
    match = next((x for x in m if norm(x["destination"])[:5] == norm(w["destination"])[:5]), m[0] if m else None)
    if match: used.add(id(match))
    rows.append({"route_no": w["route_no"], "old_route_no": w["old_route_no"], "origin": w["origin"], "destination": w["destination"],
                 "via_wikipedia": w["via"], "via_dkboa_2017": match["via"] if match else "", "frequency": w["frequency"],
                 "dkboa_destination_2017": match["destination"] if match else "",
                 "in_wikipedia": 1, "in_dkboa_2017": int(bool(match)), "dkboa_wayback_url": match["wayback_url"] if match else ""})
for r in dk:
    if id(r) not in used:
        rows.append({"route_no": "", "old_route_no": r["route_no"], "origin": r["origin"], "destination": r["destination"],
                     "via_wikipedia": "", "via_dkboa_2017": r["via"], "frequency": "", "dkboa_destination_2017": r["destination"],
                     "in_wikipedia": 0, "in_dkboa_2017": 1, "dkboa_wayback_url": r["wayback_url"]})
f = ["route_no", "old_route_no", "origin", "destination", "via_wikipedia", "via_dkboa_2017", "frequency", "dkboa_destination_2017", "in_wikipedia", "in_dkboa_2017", "dkboa_wayback_url"]
with open(os.path.join(P, "city_routes_combined.csv"), "w", newline="") as fh:
    w = csv.DictWriter(fh, fieldnames=f); w.writeheader(); w.writerows(rows)

# stop names
cnt = collections.Counter(); raw = {}
for r in rows:
    for s in [r["origin"], r["destination"]] + re.split(r",|/|\band\b", r["via_wikipedia"] + "," + r["via_dkboa_2017"]):
        s = s.strip(" .-")
        if len(s) > 2: k = norm(s); cnt[k] += 1; raw.setdefault(k, s)
known = {}
for n in ["osm_bus_stops.csv", "osm_bus_stations.csv"]:
    for r in rd(n):
        if r["name"]: known.setdefault(norm(r["name"]), (r["lat"], r["lon"], "osm:" + n.split("_", 2)[2][:-4]))
if os.path.exists(OSS_PLACES):
    for r in csv.DictReader(open(OSS_PLACES)):
        nm = r.get("place_name") or r.get("name") or ""; lat = r.get("lat") or r.get("latitude"); lon = r.get("lon") or r.get("longitude")
        if nm and lat: known.setdefault(norm(nm), (lat, lon, "oss:place_locations"))
out = []
for k, c in cnt.most_common():
    hit = known.get(k) or next((v for kk, v in known.items() if kk and (kk == k.replace(" junction", "") or k.startswith(kk + " ") )), None)
    out.append({"stop_name": raw[k], "normalized": k, "route_mentions": c, "lat": hit[0] if hit else "", "lon": hit[1] if hit else "", "location_source": hit[2] if hit else ""})
with open(os.path.join(P, "stop_names.csv"), "w", newline="") as fh:
    w = csv.DictWriter(fh, fieldnames=list(out[0].keys())); w.writeheader(); w.writerows(out)
print(len(rows), "routes;", sum(r["in_dkboa_2017"] and r["in_wikipedia"] for r in rows), "in both;", len(out), "stop names;", sum(1 for o in out if o["lat"]), "located")
