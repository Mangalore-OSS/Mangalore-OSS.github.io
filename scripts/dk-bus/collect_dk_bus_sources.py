#!/usr/bin/env python3
"""Collect public sources for a Dakshina Kannada bus dataset.

Sources (each saved raw, then parsed):
  dkboa    Dakshina Kannada Bus Operators' Association route list (mangalorecitybus.com/routes.html),
           offline now; every Wayback Machine capture 2015-2017.
  wiki     Wikipedia "Mangaluru City Bus routes" table (new route numbers with old-number crosswalk).
  osm      OpenStreetMap bus stops, bus stations and bus route relations in Dakshina Kannada (Overpass).

Raw:       data/raw/dk-bus/<source>/...
Processed: data/dk-bus/{dkboa_routes_wayback.csv, wikipedia_city_routes.csv,
           osm_bus_stops.csv, osm_bus_stations.csv, osm_bus_routes.csv}

Usage: python3 scripts/collect_dk_bus_sources.py [dkboa] [wiki] [osm]   (default: all)
"""
import csv, html, json, os, re, sys, time, urllib.parse, urllib.request

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
RAW = os.path.join(ROOT, "data", "raw", "dk-bus")
OUT = os.path.join(ROOT, "data", "dk-bus")
UA = "civic-data-research/0.1 (Mangaluru public transport dataset)"


def fetch(url, data=None, tries=4, wait=10):
    for a in range(tries):
        try:
            req = urllib.request.Request(url, data=data, headers={"User-Agent": UA})
            return urllib.request.urlopen(req, timeout=180).read()
        except Exception as e:
            if a == tries - 1:
                raise
            print("  retry", url[:80], e)
            time.sleep(wait * (a + 1))


def write_csv(name, rows, fields):
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, name), "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=fields, extrasaction="ignore")
        w.writeheader(); w.writerows(rows)
    print(f"  {name}: {len(rows)} rows")


def clean(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s))).strip()


# ---------------------------------------------------------------- DKBOA (Wayback)
def dkboa():
    print("dkboa")
    d = os.path.join(RAW, "dkboa_wayback"); os.makedirs(d, exist_ok=True)
    cdx = json.loads(fetch("https://web.archive.org/cdx/search/cdx?url=mangalorecitybus.com/routes.html"
                           "&output=json&fl=timestamp,original&filter=statuscode:200"))[1:]
    rows = []
    for ts, orig in cdx:
        p = os.path.join(d, f"routes_{ts}.html")
        if not os.path.exists(p):
            open(p, "wb").write(fetch(f"https://web.archive.org/web/{ts}id_/{orig}")); time.sleep(2)
        t = open(p, encoding="utf-8", errors="ignore").read()
        for tr in re.findall(r"<tr[^>]*>(.*?)</tr>", t, re.S):
            tds = re.findall(r"<td[^>]*>(.*?)</td>", tr, re.S)
            if len(tds) < 2:
                continue
            no = clean(tds[0])
            parts = re.split(r"<br\s*/?>", tds[1])
            route = clean(parts[0]); via = clean(" ".join(parts[1:]))
            m = re.match(r"(.+?)\s+To\s+(.+)", route, re.I)
            if not no or not m:
                continue
            rows.append({"capture_timestamp": ts, "capture_date": f"{ts[:4]}-{ts[4:6]}-{ts[6:8]}", "route_no": no,
                         "origin": m.group(1).strip(), "destination": m.group(2).strip(),
                         "via": re.sub(r"^Via\s*-\s*", "", via, flags=re.I).strip(" ,"),
                         "wayback_url": f"https://web.archive.org/web/{ts}/{orig}"})
    write_csv("dkboa_routes_wayback.csv", rows,
              ["capture_timestamp", "capture_date", "route_no", "origin", "destination", "via", "wayback_url"])


# ---------------------------------------------------------------- Wikipedia
def wiki_text(cell):
    cell = re.sub(r"\[\[(?:[^\]|]*\|)?([^\]]*)\]\]", r"\1", cell)
    cell = re.sub(r"<ref[^>]*/>|<ref.*?</ref>", "", cell, flags=re.S)
    return re.sub(r"\s+", " ", cell).strip()


def wiki():
    print("wiki")
    d = os.path.join(RAW, "wikipedia"); os.makedirs(d, exist_ok=True)
    api = ("https://en.wikipedia.org/w/api.php?action=parse&page=Mangaluru_City_Bus_routes"
           "&prop=wikitext|revid&format=json")
    j = json.loads(fetch(api)); json.dump(j, open(os.path.join(d, "Mangaluru_City_Bus_routes.json"), "w"))
    t = j["parse"]["wikitext"]["*"]; revid = j["parse"].get("revid")
    table = t[t.index("{|"):t.index("|}", t.index("{|"))]
    rows, carry = [], None  # carry = (value, rows_left) for rowspan in the Route column
    for block in table.split("\n|-")[1:]:
        cells = [c for c in re.split(r"\n\|", "\n" + block.strip().lstrip("-").strip()) if c.strip()]
        cells = [c.strip() for c in cells]
        route = None
        if len(cells) >= 6:
            c = cells[5]
            m = re.match(r'rowspan="?(\d+)"?\s*\|\s*(.*)', c, re.S)
            if m:
                carry = [wiki_text(m.group(2)), int(m.group(1))]; route = carry[0]
            else:
                route = wiki_text(c); carry = None
        if route is None and carry:
            route = carry[0]
        if carry:
            carry[1] -= 1
            if carry[1] <= 0:
                carry = None
        if len(cells) < 5:
            continue
        rows.append({"route_no": wiki_text(cells[0]), "origin": wiki_text(cells[1]), "destination": wiki_text(cells[2]),
                     "old_route_no": wiki_text(cells[3]), "frequency": wiki_text(cells[4]), "via": route or "",
                     "wikipedia_revid": revid})
    write_csv("wikipedia_city_routes.csv", rows,
              ["route_no", "origin", "destination", "old_route_no", "frequency", "via", "wikipedia_revid"])


# ---------------------------------------------------------------- OpenStreetMap
OVERPASS = ["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter",
            "https://maps.mail.ru/osm/tools/overpass/api/interpreter"]


def overpass(q):
    last = None
    for ep in OVERPASS * 2:
        try:
            raw = fetch(ep, data=urllib.parse.urlencode({"data": q}).encode(), tries=1)
            return json.loads(raw)
        except Exception as e:
            last = e; time.sleep(15)
    raise last


def osm():
    print("osm")
    d = os.path.join(RAW, "osm"); os.makedirs(d, exist_ok=True)
    area = 'area["name"="Dakshina Kannada"]["boundary"="administrative"]->.a;'
    q = ("[out:json][timeout:180];" + area +
         '(node["highway"="bus_stop"](area.a);node["public_transport"~"platform|stop_position"]["bus"="yes"](area.a);'
         'nwr["amenity"="bus_station"](area.a);relation["type"="route"]["route"="bus"](area.a););out center tags;')
    j = overpass(q); json.dump(j, open(os.path.join(d, "dk_bus_overpass.json"), "w"))
    stops, stations, routes = [], [], []
    for e in j["elements"]:
        t = e.get("tags", {}); lat = e.get("lat") or e.get("center", {}).get("lat"); lon = e.get("lon") or e.get("center", {}).get("lon")
        base = {"osm_type": e["type"], "osm_id": e["id"], "name": t.get("name", ""), "name_kn": t.get("name:kn", ""),
                "lat": lat, "lon": lon}
        if t.get("type") == "route":
            routes.append({**base, "ref": t.get("ref", ""), "from": t.get("from", ""), "to": t.get("to", ""),
                           "operator": t.get("operator", ""), "network": t.get("network", "")})
        elif t.get("amenity") == "bus_station":
            stations.append({**base, "operator": t.get("operator", "")})
        else:
            stops.append({**base, "shelter": t.get("shelter", ""), "bench": t.get("bench", ""),
                          "highway": t.get("highway", ""), "public_transport": t.get("public_transport", "")})
    write_csv("osm_bus_stops.csv", stops, ["osm_type", "osm_id", "name", "name_kn", "lat", "lon", "shelter", "bench", "highway", "public_transport"])
    write_csv("osm_bus_stations.csv", stations, ["osm_type", "osm_id", "name", "name_kn", "lat", "lon", "operator"])
    write_csv("osm_bus_routes.csv", routes, ["osm_type", "osm_id", "ref", "name", "from", "to", "operator", "network", "lat", "lon"])


if __name__ == "__main__":
    todo = sys.argv[1:] or ["dkboa", "wiki", "osm"]
    for name in todo:
        try:
            globals()[name]()
        except Exception as e:
            print(f"{name} FAILED: {e}")
