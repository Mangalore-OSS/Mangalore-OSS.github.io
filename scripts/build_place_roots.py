#!/usr/bin/env python3
"""Tag place names with roots and a tag tree.

Inputs (hand-edited, in data/place-name-meanings/):
  root_lexicon.csv  roots, their forms, glosses, tags and sources
  tag_tree.csv      the tag hierarchy
  place_meanings.csv
Outputs:
  name_tags.csv     tags for the 108 listed names, each with its basis:
                      list_meaning  the community list's own gloss mentions it
                      name_root     the name contains a root from the lexicon
  name_corpus.csv   wider OpenStreetMap place and street names, tagged only by
                    the root lexicon (basis: inferred_from_root_lexicon). These are
                    guesses from word endings, not sourced meanings.

Usage:
  python3 scripts/build_place_roots.py            # re-tag using the saved corpus names
  python3 scripts/build_place_roots.py --fetch    # refresh corpus names from OpenStreetMap first
  python3 scripts/build_place_roots.py --from-json overpass.json   # same, from a saved Overpass download
  add --admin districts.json (OSM admin_level 5 relations, `out geom`) to fill the district column
"""
import csv, json, re, sys, time, urllib.parse, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
D = ROOT / "data" / "place-name-meanings"
NEWS_CTX = ROOT / "visualization" / "mangalore-in-the-news-old" / "data" / "osm_map_context.geojson"

# Meaning-text rules for the listed names: the list's own words, mapped to the most specific tag.
MEANING_RULES = [
    ("water.river", r"river|confluence|inlet|split water|juncture"),
    ("water.pond", r"pond|lake|\bkere\b|\bkula\b"),
    ("water.well", r"\bwell\b|baavi"),
    ("water.island", r"island"),
    ("water.port", r"\bport\b|\bdock\b"),
    ("land.hill", r"\bhill|\bpeak\b|quarry"),
    ("land.plateau", r"plateau|elevated"),
    ("land.field.open", r"open ground|open area|grounds?\b"),
    ("land.field.farm", r"fields?\b"),
    ("land.valley", r"valley"),
    ("land.forest", r"forest|grove|tall trees"),
    ("land.dry", r"\bdry\b"),
    ("land.material", r"\bsand\b|stone|gravel|soil|rock"),
    ("life.plant", r"bamboo|palm toddy"),
    ("life.animal", r"tiger|birds?\b|snakes?\b"),
    ("settlement.village", r"settlement|village|\btown\b|urban"),
    ("settlement.house", r"\bhouses?\b|landlord"),
    ("settlement.colony", r"colony|housing board"),
    ("people.community", r"tribe|communit|bunts?\b|family"),
    ("people.faith", r"goddess|\blord\b|naga worship|nandi|mahaveer|mother mary|church|mosque|temple|chariot|priest|monk|apostolic|mission"),
    ("people.person", r"\bking\b|named after the alupa|collector|trader|\brao road|gandhi|appana|ganapathi"),
    ("people.history", r"british|firangi|freedom|tipu|military"),
    ("built.market", r"shop|traded|commercial|market"),
    ("built.platform", r"resting"),
    ("built.road", r"\broad\b|street|junction|circle"),
    ("built.institution", r"school|hostel|theatre|bank|newspaper|pumping|press"),
    ("built.military", r"battery|outpost"),
    ("qualifier.direction", r"\bwest\b|\beast\b"),
    ("qualifier.age", r"\bnew\b|\bold\b"),
    ("qualifier.position", r"centre|higher point"),
    ("qualifier.colour", r"green|yellow"),
]

# English words that end like a Tulu suffix (Central, Internal) and would be false matches
EN_STOP = {"central", "internal", "national", "hospital", "general", "royal", "canal", "temple", "capital", "regional",
           "municipal", "medical", "terminal", "international", "memorial", "industrial", "residential", "rural", "cultural",
           "tour", "hour", "colour", "manor", "four", "your", "our", "ganesh", "mahal", "mall", "hall", "school"}
STOP = {"road", "cross", "street", "lane", "main", "the", "and", "of", "new", "old", "st", "rd", "nagar", "colony"}


def read(name):
    return list(csv.DictReader(open(D / name, encoding="utf-8")))


def write(name, header, rows):
    with open(D / name, "w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(header)
        w.writerows(rows)


def tokens(name):
    return [t for t in re.sub(r"[^a-z]+", " ", name.lower()).split() if t]


def compile_lexicon(rows):
    out = []
    for r in rows:
        # a form ending in "-" (kal-) only matches as a prefix when the next letter is a consonant:
        # Kalbavi (kal + bavi) but not Kalasa
        forms = sorted(r["forms"].split("|"), key=lambda f: len(f.rstrip("-")), reverse=True)
        out.append({**r, "forms_l": forms, "pos": set(r["position"].split("|"))})
    return out


def match_roots(name, lex):
    """Return [(root_row, form, token)] for one name. Per token: the longest suffix match,
    the longest prefix match (not overlapping it), whole-word matches and substring matches."""
    hits = []
    for tok in tokens(name):
        if tok in STOP or tok in EN_STOP:
            if tok in STOP:  # still allow whole-word roots such as road, street, nagar, colony
                for r in lex:
                    if "word" in r["pos"] and tok in r["forms_l"]:
                        hits.append((r, tok, tok))
            continue
        words = [(r, tok, tok) for r in lex if "word" in r["pos"] and tok in r["forms_l"]]
        if words:  # a whole-word match (Kudru, Padavu, Chowki, Nagara) wins over partial matches
            hits.extend(words)
            continue
        best_suf = best_pre = None
        for r in lex:
            for f0 in r["forms_l"]:
                cons = f0.endswith("-")
                f = f0.rstrip("-")
                short = len(f) <= 2
                if "suffix" in r["pos"] and not cons and tok.endswith(f) and tok != f and len(tok) - len(f) >= (3 if short else 2):
                    if not best_suf or len(f) > len(best_suf[1]):
                        best_suf = (r, f, tok)
                if "prefix" in r["pos"] and tok.startswith(f) and len(tok) - len(f) >= 2 and (not cons or tok[len(f)] not in "aeiouy"):
                    if not best_pre or len(f) > len(best_pre[1]):
                        best_pre = (r, f, tok)
                if "any" in r["pos"] and not cons and f in tok and len(f) >= 3:
                    hits.append((r, f, tok))
                    break
        if best_suf:
            hits.append(best_suf)
        if best_pre and (not best_suf or len(best_pre[1]) <= len(tok) - len(best_suf[1]) + 1) and (not best_suf or best_pre[0] is not best_suf[0]):  # parts may share one letter: Nag(a)+uri
            hits.append(best_pre)
    seen, out = set(), []
    for h in hits:
        k = (h[0]["root_id"], h[2])
        if k not in seen:
            seen.add(k)
            out.append(h)
    return out


# Coast from Manjeshwar (Kasaragod) to Ankola (Uttara Kannada), inland to the ghats; streets for Mangaluru and Udupi
BBOX = "12.45,74.05,15.00,75.75"
QUERY = ('[out:json][timeout:220];('
         f'node["place"~"village|hamlet|locality|suburb|neighbourhood|town|city|isolated_dwelling|quarter"]({BBOX});'
         'way["highway"]["name"](12.80,74.78,12.98,74.95);way["highway"]["name"](13.30,74.70,13.38,74.80););out tags center;')
COAST = {"Kasaragod", "Dakshina Kannada", "Udupi", "Uttara Kannada"}
UA = {"User-Agent": "mangalore-oss-data-site/0.1 (static civic data site)"}


def overpass(q):
    req = urllib.request.Request("https://overpass-api.de/api/interpreter", data=urllib.parse.urlencode({"data": q}).encode(), headers=UA)
    with urllib.request.urlopen(req, timeout=260) as resp:
        return json.load(resp)["elements"]


def fetch_corpus(saved=None):
    """Village, hamlet, locality and neighbourhood names along the coast and hinterland, plus named city
    streets, from OpenStreetMap (ODbL). `saved` is a previously downloaded Overpass JSON file."""
    return corpus_rows(json.load(open(saved))["elements"] if saved else overpass(QUERY))


def load_districts(path):
    """District polygons (OSM admin_level 5 relations, `out geom`) as [(name, [rings])]."""
    if not path:
        return []
    out = []
    for rel in json.load(open(path))["elements"]:
        name = rel.get("tags", {}).get("name:en") or rel.get("tags", {}).get("name")
        ways = [[(p["lon"], p["lat"]) for p in m["geometry"]] for m in rel.get("members", []) if m.get("role") == "outer" and m.get("geometry")]
        if name and ways:
            out.append((re.sub(r"\s+district$", "", name, flags=re.I), stitch(ways)))
    return out


def stitch(ways):
    """Join outer ways end to end into closed rings."""
    rings, ways = [], [w[:] for w in ways]
    while ways:
        ring = ways.pop(0)
        changed = True
        while changed and ring[0] != ring[-1]:
            changed = False
            for i, w in enumerate(ways):
                if w[0] == ring[-1]: ring += w[1:]
                elif w[-1] == ring[-1]: ring += w[::-1][1:]
                elif w[-1] == ring[0]: ring = w[:-1] + ring
                elif w[0] == ring[0]: ring = w[::-1][:-1] + ring
                else: continue
                ways.pop(i); changed = True; break
        rings.append(ring)
    return rings


def in_ring(x, y, ring):
    inside = False
    for i in range(len(ring) - 1):
        (x1, y1), (x2, y2) = ring[i], ring[i + 1]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
            inside = not inside
    return inside


def district_of(lat, lon, districts):
    if lat == "" or not districts:
        return ""
    for name, rings in districts:
        if any(in_ring(float(lon), float(lat), r) for r in rings):
            return name
    return ""


def corpus_rows(els):
    rows = {}
    for e in els:
        t = e.get("tags", {})
        n = (t.get("name:en") or t.get("name") or "").strip()
        if not n or not re.search("[A-Za-z]", n):
            continue
        typ = t.get("place") or "street"
        lat = e.get("lat") or e.get("center", {}).get("lat")
        lon = e.get("lon") or e.get("center", {}).get("lon")
        key = (n.lower(), typ)
        if key not in rows:
            rows[key] = {"name": n, "name_type": typ, "lat": round(lat, 5) if lat else "", "lon": round(lon, 5) if lon else "",
                         "name_kn": t.get("name:kn", ""), "name_ml": t.get("name:ml", ""), "source": "OpenStreetMap"}
    if NEWS_CTX.exists():
        for f in json.load(open(NEWS_CTX))["features"]:
            p = f["properties"]
            if p.get("ward_name"):
                rows.setdefault((p["ward_name"].lower(), "ward"), {"name": p["ward_name"], "name_type": "ward", "lat": "", "lon": "", "name_kn": "", "name_ml": "", "source": "OpenStreetMap", "district": "Dakshina Kannada"})
    return sorted(rows.values(), key=lambda r: (r["name_type"], r["name"].lower()))


def hit_language(r, form):
    """Language of one match: the spelling's own language if the lexicon gives one, else the root's hint."""
    for pair in filter(None, r.get("form_languages", "").split("|")):
        f, _, lang = pair.partition(":")
        if f == form:
            return lang
    return r["language_hint"]


def arg(flag):
    return sys.argv[sys.argv.index(flag) + 1] if flag in sys.argv else None


def main():
    lex = compile_lexicon(read("root_lexicon.csv"))
    tree = {r["tag_id"]: r for r in read("tag_tree.csv")}
    places = read("place_meanings.csv")
    by_name = {p["place_name"].lower(): p["entry_id"] for p in places}

    # 1. the listed names
    out = []
    for p in places:
        seen = set()
        text = p["meaning_or_origin"]
        for tag, rx in MEANING_RULES:
            m = re.search(rx, text, re.I)
            if m and (tag, "list_meaning") not in seen:
                seen.add((tag, "list_meaning"))
                out.append([p["entry_id"], p["place_name"], tag, "list_meaning", "", m.group(0), "", "The list's own gloss mentions it."])
        for r, f, tok in match_roots(p["place_name"], lex):
            out.append([p["entry_id"], p["place_name"], r["tag_id"], "name_root", r["root_id"], tok, hit_language(r, f), f"Name contains '{f}' ({r['gloss']}); {r['confidence']} confidence."])
    for row in out:
        assert row[2] in tree, row
    write("name_tags.csv", ["entry_id", "place_name", "tag_id", "basis", "root_id", "matched", "language", "evidence"], out)

    # 2. the wider corpus
    saved = arg("--from-json")
    if saved or "--fetch" in sys.argv or not (D / "name_corpus.csv").exists():
        base = fetch_corpus(saved)
    else:
        base = read("name_corpus.csv")
    districts = load_districts(arg("--admin"))
    H = ["corpus_id", "name", "name_type", "lat", "lon", "district", "name_kn", "name_ml", "source", "main_list_entry_id",
         "root_ids", "tag_ids", "matched_forms", "languages", "basis"]
    corpus = []
    for b in base:
        i = len(corpus) + 1
        n = b["name"]
        hits = match_roots(n, lex)
        dist = (district_of(b["lat"], b["lon"], districts) if districts and b["lat"] != "" else "") or b.get("district", "")
        if districts and dist not in COAST:
            continue  # keep the four coastal districts, Manjeshwar to Ankola and inland to the ghats
        corpus.append([f"corpus_{i:05d}", n, b["name_type"], b["lat"], b["lon"], dist, b.get("name_kn", ""), b.get("name_ml", ""), b.get("source", "OpenStreetMap"),
                       by_name.get(n.lower(), ""), ";".join(h[0]["root_id"] for h in hits), ";".join(dict.fromkeys(h[0]["tag_id"] for h in hits)),
                       ";".join(h[1] for h in hits), ";".join(hit_language(h[0], h[1]) for h in hits), "inferred_from_root_lexicon" if hits else ""])
    write("name_corpus.csv", H, corpus)

    matched = sum(1 for c in corpus if c[10])
    print(f"name_tags: {len(out)} tags on {len({o[0] for o in out})} of {len(places)} names")
    print(f"name_corpus: {len(corpus)} names, {matched} with at least one root")
    if districts:
        from collections import Counter
        print("districts:", Counter(c[5] or "(outside)" for c in corpus).most_common())


if __name__ == "__main__":
    main()
