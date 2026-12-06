#!/usr/bin/env python3
"""Give map locations to bus stop / place names in data/dk-bus/stop_names.csv.

Order of evidence (first hit wins, recorded in location_source):
  1. already located (OSM bus stops/stations, OSS place-name dataset)
  2. alias table below -> OSM named features in Dakshina Kannada (places, stations, colleges, temples, beaches...)
  3. exact / prefix match against those OSM names
  4. Nominatim search bounded to the Mangaluru-Dakshina Kannada box (1 request/second, cached)
Every row keeps location_confidence: high (exact OSM/known), medium (alias/prefix), low (Nominatim fallback).
"""
import csv, json, os, re, time, unicodedata, urllib.parse, urllib.request

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
P = os.path.join(ROOT, "data", "dk-bus"); RAW = os.path.join(ROOT, "data", "raw", "dk-bus", "osm")
CACHE = os.path.join(ROOT, "data", "raw", "dk-bus", "nominatim_cache.json")
UA = "civic-data-research/0.1 (Mangaluru bus stop geocoding; low volume)"
VIEWBOX = "74.78,13.10,75.00,12.72"
# city buses stay inside this box; same-name places elsewhere (Kuloor near Kasaragod, KSRTC stand in Sullia) are ignored
BOX = (12.72, 13.10, 74.78, 75.00)
inbox = lambda lat, lon: BOX[0] <= float(lat) <= BOX[1] and BOX[2] <= float(lon) <= BOX[3]  # lon1,lat1,lon2,lat2 around Mangaluru city region

ALIASES = {
    "lalbag": "lalbagh", "jyoti": "jyothi", "carstreet": "car street", "panamboor": "panambur", "k p t": "kpt",
    "mangalore junction": "mangaluru junction", "mangalore jn": "mangaluru junction", "mangaluru jn": "mangaluru junction",
    "airport": "mangalore international airport", "kenjar airport": "mangalore international airport",
    "nmpt": "new mangalore port", "ksrtc": "ksrtc bus stand", "urwastore": "urwa store", "urwa stores": "urwa store",
    "kunjathabail": "kunjathbail", "moodushedde": "moodushedde", "moodshedde": "moodushedde", "d konchady": "derebail konchady",
    "morgan s gate": "morgans gate", "morgansgate": "morgans gate", "thannirbavi": "tannirbhavi", "tannirbavi beach": "tannirbhavi beach",
    "sulthan battery": "sultan battery", "sultan bathery": "sultan battery", "kulashekar": "kulshekar", "mallikatta": "mallikatte",
    "chailarpadav": "chelairpadavu", "vamanjur": "vamanjoor", "falneer": "falnir", "derlakatte": "deralakatte", "kuntikana": "kuntikan",
    "sashihitlu": "sasihithlu", "shashihithulu": "sasihithlu", "jokkatte": "jokatte", "m r p l": "mangalore refinery", "mrpl": "mangalore refinery",
    "k r e c": "national institute of technology karnataka", "krec": "national institute of technology karnataka", "urwastore dambel": "dambel",
    "akashbhavan": "akashbhavana", "akasha bhavana": "akashbhavana", "lalbag shediguri": "shediguri", "jappinamogaru": "jeppinamogaru",
    "janathcolony": "janatha colony", "eleyar padav": "ellyarpadav", "kaithakumer": "kaithakumeri", "moodshedde": "moodushedde", "chelair colony": "chelair", "nanthoor": "nanthur", "akasha bhavana": "akashbhavana",
    "talapady": "talapadi", "talapady devipura": "talapadi", "morgan s gate": "morgan gate new circle", "morgansgate": "morgan gate new circle",
}


def norm(s):
    s = unicodedata.normalize("NFKD", s or "").lower()
    s = re.sub(r"[^a-z0-9 ]", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def load_osm_names():
    names = {}
    elements = json.load(open(os.path.join(RAW, "dk_places_overpass.json")))["elements"]
    extra = os.path.join(RAW, "mangaluru_named_features_overpass.json")  # roads, circles, landmarks (ranked below places)
    if os.path.exists(extra):
        elements += json.load(open(extra))["elements"]
    for e in elements:
        t = e.get("tags", {}); lat = e.get("lat") or e.get("center", {}).get("lat"); lon = e.get("lon") or e.get("center", {}).get("lon")
        if not lat or not inbox(lat, lon):
            continue
        rank = {"suburb": 0, "neighbourhood": 0, "quarter": 0, "village": 1, "hamlet": 2, "town": 0, "locality": 1}.get(t.get("place"), 3)
        for k in ("name", "name:en", "alt_name", "old_name"):
            for nm in (t.get(k) or "").split(";"):
                n = norm(nm)
                if n and (n not in names or rank < names[n][3]):
                    names[n] = (lat, lon, t.get("place") or t.get("amenity") or t.get("railway") or t.get("aeroway") or "feature", rank)
    return names


def load_wikidata():
    exact, contains = {}, []
    path = os.path.join(ROOT, "data", "raw", "dk-bus", "wikidata_around_mangaluru.json")
    if not os.path.exists(path):
        return exact, contains
    for b in json.load(open(path))["results"]["bindings"]:
        m = re.match(r"Point\(([-\d.]+) ([-\d.]+)\)", b["coord"]["value"])
        if not m:
            continue
        lon, lat = m.groups()
        if len(lat.split(".")[-1]) <= 2 and len(lon.split(".")[-1]) <= 2:
            continue  # coarse placeholder coordinates, not the real place
        if not inbox(lat, lon):
            continue
        for key in ("label", "alt"):
            if key in b:
                n = norm(b[key]["value"])
                exact.setdefault(n, (lat, lon, "wikidata:" + b["item"]["value"].rsplit("/", 1)[1]))
                contains.append((n, (lat, lon, "wikidata:" + b["item"]["value"].rsplit("/", 1)[1] + ":" + n[:40])))
    return exact, contains


def load_wards():
    path = os.path.join(ROOT, "data", "raw", "dk-bus", "mangalore_city_corporation_wards.geojson")  # optional ward map; skipped if absent
    out = {}
    if not os.path.exists(path):
        return out
    for f in json.load(open(path))["features"]:
        ring = f["geometry"]["coordinates"][0] if f["geometry"]["type"] == "Polygon" else f["geometry"]["coordinates"][0][0]
        lon = sum(c[0] for c in ring) / len(ring); lat = sum(c[1] for c in ring) / len(ring)
        out[norm(f["properties"]["ward_name"])] = (str(round(lat, 6)), str(round(lon, 6)), "ward_centroid:" + f["properties"]["ward_no"])
    return out


def nominatim(q, cache):
    if q in cache:
        return cache[q]
    url = "https://nominatim.openstreetmap.org/search?" + urllib.parse.urlencode(
        {"q": q + ", Mangaluru, Dakshina Kannada", "format": "json", "limit": 1, "viewbox": VIEWBOX, "bounded": 1, "countrycodes": "in"})
    try:
        r = json.loads(urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=60).read())
    except Exception as e:
        r = []
    time.sleep(1.1)
    cache[q] = r[0] if r else None
    return cache[q]


def main():
    rows = list(csv.DictReader(open(os.path.join(P, "stop_names.csv"))))
    osm = load_osm_names(); wd_exact, wd_contains = load_wikidata(); wards = load_wards()
    cache = json.load(open(CACHE)) if os.path.exists(CACHE) else {}
    coarse = lambda v: len(str(v).split(".")[-1]) <= 2
    for r in rows:  # out-of-box clean-up first, so self-matching only uses good points
        if r["lat"] and "wikidata" in r.get("location_source", "") and coarse(r["lat"]) and coarse(r["lon"]):
            r.update(lat="", lon="", location_source="", location_confidence="")
        if r["lat"] and not inbox(r["lat"], r["lon"]):
            r.update(lat="", lon="", location_source="", location_confidence="")
    located = {r["normalized"]: r for r in rows if r["lat"]}
    for r in rows:
        r.setdefault("location_confidence", "")
        if r["lat"] and not inbox(r["lat"], r["lon"]):
            r.update(lat="", lon="", location_source="", location_confidence="")
        if r["lat"]:  # placed on an earlier run: keep its confidence (only first-pass OSM/known points are high)
            r["location_confidence"] = r["location_confidence"] or "high"; continue
        k = norm(r["stop_name"]); k2 = ALIASES.get(k, k)
        hit = None
        if k2 != k and k2 in located:  # spelling variant of a stop that is already placed
            o = located[k2]
            r.update(lat=o["lat"], lon=o["lon"], location_source="same_as:" + o["stop_name"], location_confidence=o.get("location_confidence") or "high"); continue
        for cand, conf in ((k, "high"), (k2, "medium")):
            if cand in osm:
                hit = (osm[cand], conf, "osm:" + osm[cand][2]); break
        if not hit:
            for cand in (k, k2):
                if cand in wd_exact:
                    hit = (wd_exact[cand], "medium", wd_exact[cand][2]); break
                if cand in wards:
                    hit = (wards[cand], "medium", wards[cand][2]); break
        if not hit:
            pref = sorted((n for n in osm if n.startswith(k2 + " ") or k2.startswith(n + " ")), key=lambda n: (osm[n][3], len(n)))
            if pref:
                hit = (osm[pref[0]], "medium", f"osm:{osm[pref[0]][2]}:{pref[0]}")
        if hit:
            (lat, lon, *_), conf, src = hit
            r.update(lat=lat, lon=lon, location_source=src, location_confidence=conf); continue
        wc = [v for n, v in wd_contains if n.startswith(k2 + " ") and len(k2) > 4]
        if wc:
            r.update(lat=wc[0][0], lon=wc[0][1], location_source=wc[0][2], location_confidence="low"); continue
        # compound names like "Mangaladevi Kumpala": try the last word, then the others (low confidence)
        GENERIC = {"gate", "colony", "road", "padav", "padavu", "cross", "circle", "nagar", "junction", "stand", "ksrtc", "beach", "market", "store", "stores"}
        words = [w for w in k2.split() if len(w) > 3 and w not in GENERIC]
        if len(words) > 1:
            sub = None
            for w_ in reversed(words):
                w2 = ALIASES.get(w_, w_)
                sub = osm.get(w2) or wd_exact.get(w2) or wards.get(w2) or next((v for n, v in wd_contains if n.startswith(w2 + " ")), None)
                if sub:
                    r.update(lat=sub[0], lon=sub[1], location_source=f"part:{w2}:" + str(sub[2]), location_confidence="low"); break
            if sub:
                continue
        g = nominatim(k2, cache)
        if g:
            r.update(lat=g["lat"], lon=g["lon"], location_source="nominatim:" + g.get("display_name", "")[:80].replace(",", ";"), location_confidence="low")
    json.dump(cache, open(CACHE, "w"), indent=0)
    f = ["stop_name", "normalized", "route_mentions", "lat", "lon", "location_source", "location_confidence"]
    with open(os.path.join(P, "stop_names.csv"), "w", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=f, extrasaction="ignore"); w.writeheader(); w.writerows(rows)
    from collections import Counter
    print(len(rows), "stops;", Counter(r["location_confidence"] or "unlocated" for r in rows))
    print("unlocated:", [r["stop_name"] for r in rows if not r["lat"]][:60])


if __name__ == "__main__":
    main()
