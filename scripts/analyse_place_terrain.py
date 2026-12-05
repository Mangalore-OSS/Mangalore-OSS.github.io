#!/usr/bin/env python3
"""Do place names follow the ground? Elevation, local relief, distance to the sea and shop density
for every corpus name with a point, compared across tags and roots.

Inputs:
  data/place-name-meanings/name_corpus.csv   (from build_place_roots.py)
  data/place-name-meanings/tag_tree.csv
  --dem DIR      Terrarium elevation tiles, zoom 11 (Mapzen / AWS Terrain Tiles, mostly SRTM 30 m);
                 fetched into DIR if missing
  --shops FILE   optional Overpass JSON of shops and everyday amenities (OpenStreetMap, ODbL)

Outputs:
  data/place-name-meanings/name_terrain.csv    one row per name with a point
  data/place-name-meanings/terrain_tests.csv   per tag and per root: medians, AUC, best threshold,
                                               within-area permutation p and BH q
  data/place-name-meanings/terrain_anova.json  top-level themes compared: ANOVA, Kruskal-Wallis, effect sizes
  visualization/place-name-meanings/terrain/relief.png   shaded relief for the page
  visualization/place-name-meanings/terrain/fields.json  low-res grids: name density per theme and root
                                               (Gaussian spread = heat diffusion), shops, elevation
  visualization/place-name-meanings/terrain/shop_cells.json  per 2 km cell: how many shops and amenities,
                                               the commonest kinds and a few names (for the map's hover card)

Two steps can run alone, without the elevation tiles:
  --soften FILE.png   feather the relief image's cut edges and tint the sea a faint blue, in place
  --shop-cells        only write shop_cells.json from --shops

Names are areas, points or lines, and they are measured accordingly:
  area   village, town, city, suburb (OSM gives a label point; we take the median over a disc of
         roughly the place's size, since the name covers the whole area)
  point  hamlet, locality, neighbourhood, quarter, isolated dwelling (the value at the point,
         lightly smoothed over 150 m)
  line   street (the value at the centre of the way)
These are associations across names, not causes. Neighbouring names share ground, so p-values come from
permuting tags only among names in the same 0.2 degree cell: a root is "high" only if it sits higher than
its own neighbours, not just because it is common inland.
"""
import csv, json, math, os, sys, base64, urllib.request
import concurrent.futures as cf
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage, stats

ROOT = Path(__file__).resolve().parent.parent
D = ROOT / "data" / "place-name-meanings"
OUT = ROOT / "visualization" / "place-name-meanings" / "terrain"
UA = {"User-Agent": "mangalore-oss-data-site/0.1 (static civic data site)"}
S, N, W, E = 12.45, 15.00, 74.05, 75.75
Z = 11

GEOM = {"village": ("area", 1.2), "town": ("area", 2.0), "city": ("area", 4.0), "suburb": ("area", 0.8),
        "hamlet": ("point", 0.15), "locality": ("point", 0.15), "neighbourhood": ("point", 0.15),
        "quarter": ("point", 0.15), "isolated_dwelling": ("point", 0.1), "street": ("line", 0.1), "ward": ("area", 0.8)}


def arg(flag, default=None):
    return sys.argv[sys.argv.index(flag) + 1] if flag in sys.argv else default


# ---------- elevation ----------
def tile_xy(lat, lon):
    n = 2 ** Z
    return (lon + 180) / 360 * n, (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n


def load_dem(folder):
    folder = Path(folder); folder.mkdir(parents=True, exist_ok=True)
    (x0, y0), (x1, y1) = tile_xy(N, W), tile_xy(S, E)
    x0, y0, x1, y1 = int(x0), int(y0), int(x1), int(y1)
    def get(xy):
        f = folder / f"{Z}_{xy[0]}_{xy[1]}.png"
        if not f.exists():
            url = f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{xy[0]}/{xy[1]}.png"
            f.write_bytes(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read())
    with cf.ThreadPoolExecutor(6) as ex:
        list(ex.map(get, [(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]))
    dem = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256), np.float32)
    for x in range(x0, x1 + 1):
        for y in range(y0, y1 + 1):
            a = np.asarray(Image.open(folder / f"{Z}_{x}_{y}.png").convert("RGB"), np.float32)
            dem[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
    return dem, (x0, y0)


class Dem:
    def __init__(self, folder):
        self.z, (self.x0, self.y0) = load_dem(folder)
        lat_c = (S + N) / 2
        self.px_km = 40075.016686 * math.cos(math.radians(lat_c)) / (2 ** Z * 256)   # metres per pixel, Mercator at mid-latitude
        self.sea = self.z <= 0.5
        self.coast_km = ndimage.distance_transform_edt(~self.sea) * self.px_km
        self.smooth = ndimage.gaussian_filter(self.z, 2.0 / self.px_km)                 # 2 km neighbourhood mean
        land = np.where(self.sea, np.nan, self.z)
        gy, gx = np.gradient(np.nan_to_num(land, nan=0.0), self.px_km * 1000)
        self.slope = np.degrees(np.arctan(np.hypot(gx, gy)))

    def pix(self, lat, lon):
        x, y = tile_xy(lat, lon)
        return (y - self.y0) * 256, (x - self.x0) * 256

    def sample(self, lat, lon, r_km):
        r, c = self.pix(lat, lon)
        rad = max(1, int(round(r_km / self.px_km)))
        r0, c0 = int(round(r)), int(round(c))
        yy, xx = np.ogrid[-rad:rad + 1, -rad:rad + 1]
        disc = yy ** 2 + xx ** 2 <= rad ** 2
        win = lambda a: a[max(0, r0 - rad):r0 + rad + 1, max(0, c0 - rad):c0 + rad + 1]
        m = disc[:win(self.z).shape[0], :win(self.z).shape[1]]
        z, sea = win(self.z)[m], win(self.sea)[m]
        landz = z[~sea] if (~sea).any() else z
        elev = float(np.median(landz))
        return {"elev": elev, "relief": elev - float(self.smooth[r0, c0]), "slope": float(np.median(win(self.slope)[m])),
                "coast": float(self.coast_km[r0, c0]), "span": float(landz.max() - landz.min())}


# ---------- shops ----------
def load_shops(path):
    if not path or not Path(path).exists():
        return None
    pts = []
    for e in json.load(open(path))["elements"]:
        lat = e.get("lat") or e.get("center", {}).get("lat")
        lon = e.get("lon") or e.get("center", {}).get("lon")
        if lat:
            pts.append((lat, lon))
    return np.array(pts)


# ---------- stats ----------
def auc_and_threshold(x_in, x_out):
    """AUC (probability a name with the tag scores higher than one without) and the cut that best
    separates them (Youden's J)."""
    if len(x_in) < 3 or len(x_out) < 3:
        return None, None, None
    u = stats.mannwhitneyu(x_in, x_out, alternative="two-sided").statistic
    auc = u / (len(x_in) * len(x_out))
    allv = np.unique(np.concatenate([x_in, x_out]))
    cuts = np.quantile(allv, np.linspace(0.02, 0.98, 97))
    hi = auc >= 0.5
    best, bestj = None, -1
    for c in cuts:
        tpr = np.mean(x_in > c) if hi else np.mean(x_in <= c)
        fpr = np.mean(x_out > c) if hi else np.mean(x_out <= c)
        if tpr - fpr > bestj:
            best, bestj = c, tpr - fpr
    return auc, float(best), ("above" if hi else "below")


def block_perm_p(values, member, blocks, n=2000, rng=np.random.default_rng(7)):
    """Two-sided p for the difference in mean rank between members and the rest, permuting membership
    only within spatial blocks (0.2 degree cells). Controls for the coast-to-ghats gradient."""
    ranks = stats.rankdata(values)
    obs = ranks[member].mean() - ranks[~member].mean()
    groups = [np.where(blocks == b)[0] for b in np.unique(blocks)]
    perm = member.copy()
    count = 0
    for _ in range(n):
        for g in groups:
            perm[g] = rng.permutation(member[g])
        d = ranks[perm].mean() - ranks[~perm].mean()
        count += abs(d) >= abs(obs) - 1e-12
    return (count + 1) / (n + 1)


def bh(ps):
    ps = np.array(ps, float); order = np.argsort(ps); q = np.empty_like(ps)
    m = len(ps); prev = 1.0
    for i, idx in enumerate(order[::-1]):
        rank = m - i
        prev = min(prev, ps[idx] * m / rank); q[idx] = prev
    return q


# ---------- grids ----------
GRID = 0.02  # degrees, about 2 km


def grid_shape():
    return int(round((N - S) / GRID)), int(round((E - W) / GRID))


def to_grid(lats, lons, weights=None):
    h, w = grid_shape()
    g = np.zeros((h, w))
    r = ((N - np.asarray(lats)) / GRID).astype(int).clip(0, h - 1)
    c = ((np.asarray(lons) - W) / GRID).astype(int).clip(0, w - 1)
    np.add.at(g, (r, c), 1 if weights is None else weights)
    return g


def spread(g, km=4.0):
    """Gaussian spread of counts: the solution of the heat (Laplacian diffusion) equation after a time
    that gives a ~km wide kernel."""
    return ndimage.gaussian_filter(g, km / (GRID * 111))


def enc(a, vmax=None):
    a = np.nan_to_num(a)
    vmax = vmax or (a.max() or 1)
    return base64.b64encode(np.clip(a / vmax * 255, 0, 255).astype(np.uint8).tobytes()).decode()


def relief_png(dem, path, width=900):
    """Hypsometric tint with hillshade, resampled to a plain lat/lon grid matching the site map."""
    h = int(width * (N - S) / ((E - W) * math.cos(math.radians((S + N) / 2))))
    lats = np.linspace(N, S, h); lons = np.linspace(W, E, width)
    LON, LAT = np.meshgrid(lons, lats)
    x, y = tile_xy(LAT, LON) if False else ((LON + 180) / 360 * 2 ** Z, (1 - np.arcsinh(np.tan(np.radians(LAT))) / np.pi) / 2 * 2 ** Z)
    rr, cc = (y - dem.y0) * 256, (x - dem.x0) * 256
    z = ndimage.map_coordinates(dem.z, [rr, cc], order=1)
    sea = z <= 0.5
    dzdy, dzdx = np.gradient(ndimage.gaussian_filter(z, 1), 1)
    az, alt = math.radians(315), math.radians(40)
    slope = np.arctan(np.hypot(dzdx, dzdy) / 40.0)
    aspect = np.arctan2(-dzdx, dzdy)
    shade = np.sin(alt) * np.cos(slope) + np.cos(alt) * np.sin(slope) * np.cos(az - aspect)
    t = np.clip(np.log1p(np.clip(z, 0, None)) / np.log1p(1800), 0, 1)
    # warm paper lowlands to deep olive ghats (HSL-ish ramp kept quiet)
    stops = np.array([[0.00, 236, 232, 220], [0.35, 214, 214, 190], [0.60, 178, 184, 150], [0.80, 140, 146, 112], [1.00, 98, 100, 80]])
    rgb = np.stack([np.interp(t, stops[:, 0], stops[:, k]) for k in (1, 2, 3)], -1)
    rgb *= (0.72 + 0.38 * np.clip(shade, 0, 1))[..., None]
    alpha = np.where(sea, 0, 255)
    soften(np.dstack([rgb.clip(0, 255), alpha]).astype(np.uint8)).quantize(128, method=Image.Quantize.FASTOCTREE).save(path, optimize=True)
    return {"bbox": [W, S, E, N], "width": width, "height": h}


SEA = (150, 190, 214, 34)   # a faint blue where the ground is at sea level

# The page's elevation picture covers far more than the study area, sea included, so its edges sit well
# outside anything the map shows. It needs less detail than the analysis: zoom 10 tiles (about 150 m).
WIDE = (11.6, 15.9, 72.6, 77.2)   # S, N, W, E
WZ = 10


def relief_wide(folder, path, width=1800):
    """Shaded elevation for the map from zoom-10 Terrarium tiles over WIDE: land tinted by height, the sea
    a pale blue that deepens a little with depth, and only the outermost edges faded."""
    S2, N2, W2, E2 = WIDE
    n = 2 ** WZ
    txy = lambda lat, lon: ((lon + 180) / 360 * n, (1 - np.arcsinh(np.tan(np.radians(lat))) / np.pi) / 2 * n)
    (fx0, fy0), (fx1, fy1) = txy(N2, W2), txy(S2, E2)
    x0, y0, x1, y1 = int(fx0), int(fy0), int(fx1), int(fy1)
    folder = Path(folder); folder.mkdir(parents=True, exist_ok=True)
    def get(xy):
        f = folder / f"{WZ}_{xy[0]}_{xy[1]}.png"
        if not f.exists():
            url = f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{WZ}/{xy[0]}/{xy[1]}.png"
            f.write_bytes(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read())
    with cf.ThreadPoolExecutor(6) as ex:
        list(ex.map(get, [(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]))
    dem = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256), np.float32)
    for x in range(x0, x1 + 1):
        for y in range(y0, y1 + 1):
            a = np.asarray(Image.open(folder / f"{WZ}_{x}_{y}.png").convert("RGB"), np.float32)
            dem[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
    h = int(width * (N2 - S2) / ((E2 - W2) * math.cos(math.radians((S2 + N2) / 2))))
    LON, LAT = np.meshgrid(np.linspace(W2, E2, width), np.linspace(N2, S2, h))
    x, y = txy(LAT, LON)
    z = ndimage.map_coordinates(dem, [(y - y0) * 256, (x - x0) * 256], order=1)
    sea = z <= 0.5
    zl = np.where(sea, 0, z)
    dzdy, dzdx = np.gradient(ndimage.gaussian_filter(zl, 1), 1)
    az, alt = math.radians(315), math.radians(40)
    px_m = (E2 - W2) / width * 111320 * math.cos(math.radians((S2 + N2) / 2))
    slope = np.arctan(np.hypot(dzdx, dzdy) / (px_m / 3.5))
    aspect = np.arctan2(-dzdx, dzdy)
    shade = np.sin(alt) * np.cos(slope) + np.cos(alt) * np.sin(slope) * np.cos(az - aspect)
    t = np.clip(np.log1p(np.clip(zl, 0, None)) / np.log1p(1800), 0, 1)
    stops = np.array([[0.00, 236, 232, 220], [0.35, 214, 214, 190], [0.60, 178, 184, 150], [0.80, 140, 146, 112], [1.00, 98, 100, 80]])
    rgb = np.stack([np.interp(t, stops[:, 0], stops[:, k]) for k in (1, 2, 3)], -1)
    rgb *= (0.72 + 0.38 * np.clip(shade, 0, 1))[..., None]
    # sea: pale blue, a touch deeper offshore (depth from the same tiles' bathymetry)
    d = np.clip(np.log1p(np.clip(-z, 0, None)) / np.log1p(3000), 0, 1)
    seac = np.stack([np.interp(d, [0, 1], c) for c in ((198, 168), (222, 200), (234, 222))], -1)
    rgb[sea] = seac[sea]
    alpha = np.where(sea, 150 + 60 * d, 255)
    hh, ww = sea.shape
    yy, xx = np.mgrid[0:hh, 0:ww]
    edge = np.minimum.reduce([yy, hh - 1 - yy, xx, ww - 1 - xx]).astype(float)
    k = np.clip(edge / 90, 0, 1); k = k * k * (3 - 2 * k)
    img = np.dstack([rgb.clip(0, 255), alpha * k]).astype(np.uint8)
    Image.fromarray(img).quantize(160, method=Image.Quantize.FASTOCTREE).save(path, optimize=True)
    return {"bbox": [W2, S2, E2, N2], "width": width, "height": h}


def soften(rgba, feather=70):
    """The elevation download is a rectangle, so its north, east and south edges cut the ground off in a
    hard line. Fade the ground out over `feather` pixels toward those edges, and draw the sea (alpha 0 in
    the source) as a faint blue that fades out the same way. The west edge is open sea, so it is left."""
    a = np.asarray(rgba).astype(float)
    h, w = a.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    edge = np.minimum.reduce([yy, h - 1 - yy, w - 1 - xx]).astype(float)
    k = np.clip(edge / feather, 0, 1)
    k = k * k * (3 - 2 * k)                       # smoothstep, so the fade has no visible start
    sea = a[..., 3] < 8
    a[sea, :3] = SEA[:3]
    a[sea, 3] = SEA[3]
    a[..., 3] *= k
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))


SHOP_KIND = {"place_of_worship": "worship", "fast_food": "fast food", "mobile_phone": "phones", "bus_station": "bus stand",
             "convenience": "convenience", "yes": "shop", "general": "general store", "jewelry": "jewellery"}


def shop_cells(path, out):
    """For each 2 km cell of the fields grid: how many shops and amenities OpenStreetMap maps there,
    the three commonest kinds and up to three names. The map's shop layer is these counts spread over
    about 2 km, so the hover card can say what makes a patch dense."""
    h, w = grid_shape()
    cells = {}
    for e in json.load(open(path))["elements"]:
        lat = e.get("lat") or e.get("center", {}).get("lat")
        lon = e.get("lon") or e.get("center", {}).get("lon")
        if not lat or not (S <= lat <= N and W <= lon <= E):
            continue
        t = e.get("tags", {})
        kind = next((t[k] for k in ("shop", "amenity", "office", "craft") if k in t), "other")
        kind = SHOP_KIND.get(kind, kind.replace("_", " "))
        i = min(h - 1, int((N - lat) / GRID)) * w + min(w - 1, int((lon - W) / GRID))
        c = cells.setdefault(i, [0, {}, []])
        c[0] += 1
        c[1][kind] = c[1].get(kind, 0) + 1
        if t.get("name") and len(c[2]) < 3:
            c[2].append(t["name"])
    json.dump({"rows": h, "cols": w, "grid": GRID, "bbox": [W, S, E, N],
               "note": "Shops and everyday amenities mapped in OpenStreetMap (ODbL), counted per 2 km cell: [count, 'kind:n|kind:n|kind:n', 'name|name|name'].",
               "cells": {str(i): [c[0], "|".join(f"{k}:{n}" for k, n in sorted(c[1].items(), key=lambda kv: -kv[1])[:3]), "|".join(c[2])] for i, c in cells.items()}},
              open(out, "w"), ensure_ascii=False, separators=(",", ":"))
    return len(cells)


def main():
    if arg("--soften"):
        soften(Image.open(arg("--soften")).convert("RGBA")).quantize(128, method=Image.Quantize.FASTOCTREE).save(arg("--soften"), optimize=True)
        return print("softened", arg("--soften"))
    if "--shop-cells" in sys.argv:
        return print("shop cells", shop_cells(arg("--shops"), OUT / "shop_cells.json"))
    corpus = [r for r in csv.DictReader(open(D / "name_corpus.csv")) if r["lat"]]
    tree = {r["tag_id"]: r for r in csv.DictReader(open(D / "tag_tree.csv"))}
    top = lambda t: t.split(".")[0]
    if "--relief-wide" in sys.argv:
        meta = relief_wide(arg("--relief-wide"), OUT / "relief.png")
        fp = OUT / "fields.json"; fj = json.load(open(fp)); fj["relief"] = meta
        json.dump(fj, open(fp, "w"), separators=(",", ":"))
        print("relief", meta); return
    dem = Dem(arg("--dem", "dem-tiles"))
    shops = load_shops(arg("--shops"))
    shop_grid = None
    if shops is not None and len(shops):
        shop_grid = spread(to_grid(shops[:, 0], shops[:, 1]), 2.0) / (GRID * 111) ** 2  # shops per km2, ~2 km spread

    rows = []
    for r in corpus:
        lat, lon = float(r["lat"]), float(r["lon"])
        if not (S <= lat <= N and W <= lon <= E):
            continue
        kind, rad = GEOM.get(r["name_type"], ("point", 0.15))
        m = dem.sample(lat, lon, rad)
        shop = ""
        if shop_grid is not None:
            h, w = shop_grid.shape
            shop = round(float(shop_grid[min(h - 1, int((N - lat) / GRID)), min(w - 1, int((lon - W) / GRID))]), 2)
        rows.append({"corpus_id": r["corpus_id"], "name": r["name"], "name_type": r["name_type"], "geometry": kind,
                     "sample_radius_km": rad, "lat": lat, "lon": lon, "district": r.get("district", ""),
                     "elevation_m": round(m["elev"], 1), "relief_m": round(m["relief"], 1), "slope_deg": round(m["slope"], 1),
                     "span_m": round(m["span"], 1), "coast_km": round(m["coast"], 2), "shops_per_km2": shop,
                     "root_ids": r["root_ids"], "tag_ids": r["tag_ids"]})
    with open(D / "name_terrain.csv", "w", newline="") as f:
        w = csv.DictWriter(f, list(rows[0].keys())); w.writeheader(); w.writerows(rows)

    # ---- tests: places only (streets are named for people and institutions more than ground)
    P = [r for r in rows if r["geometry"] != "line"]
    tags_of = [set(t for x in r["tag_ids"].split(";") if x for t in [x] + [".".join(x.split(".")[:i]) for i in range(1, x.count(".") + 1)]) for r in P]
    roots_of = [set(x for x in r["root_ids"].split(";") if x) for r in P]
    blocks = np.array([f"{int(r['lat'] / 0.2)}_{int(r['lon'] / 0.2)}" for r in P])
    VARS = ["elevation_m", "relief_m", "slope_deg", "coast_km"] + (["shops_per_km2"] if shop_grid is not None else [])
    V = {v: np.array([float(r[v]) for r in P]) for v in VARS}

    tests = []
    for level, sets, ids in (("tag", tags_of, sorted(tree)), ("root", roots_of, sorted({x for s in roots_of for x in s}))):
        for i in ids:
            mem = np.array([i in s for s in sets])
            if mem.sum() < 8:
                continue
            row = {"level": level, "id": i, "label": tree[i]["label"] if level == "tag" else i, "n": int(mem.sum())}
            for v in VARS:
                auc, cut, side = auc_and_threshold(V[v][mem], V[v][~mem])
                row[f"{v}_median"] = round(float(np.median(V[v][mem])), 2)
                row[f"{v}_auc"] = round(auc, 3)
                row[f"{v}_cut"] = round(cut, 2)
                row[f"{v}_side"] = side
                row[f"{v}_p"] = block_perm_p(V[v], mem, blocks, n=999)
            tests.append(row)
    for v in VARS:
        q = bh([t[f"{v}_p"] for t in tests])
        for t, qq in zip(tests, q):
            t[f"{v}_p"] = round(t[f"{v}_p"], 4); t[f"{v}_q"] = round(float(qq), 4)
    allrow = {"level": "all", "id": "all", "label": "All places", "n": len(P), **{f"{v}_median": round(float(np.median(V[v])), 2) for v in VARS}}
    with open(D / "terrain_tests.csv", "w", newline="") as f:
        keys = list(tests[0].keys())
        w = csv.DictWriter(f, keys); w.writeheader(); w.writerow({k: allrow.get(k, "") for k in keys}); w.writerows(tests)

    # ---- ANOVA across top-level themes: names with exactly one top-level theme, so groups don't overlap
    single = [(i, next(iter({top(t) for t in s}))) for i, s in enumerate(tags_of) if len({top(t) for t in s}) == 1]
    themes = sorted({th for _, th in single})
    anova = {"unit": "place names with exactly one top-level theme (streets excluded)", "n": len(single), "themes": {}, "tests": {}}
    for v in VARS:
        groups = {th: V[v][[i for i, t in single if t == th]] for th in themes}
        groups = {k: g for k, g in groups.items() if len(g) >= 8}
        arrs = list(groups.values())
        F, pF = stats.f_oneway(*[np.log1p(np.clip(a, 0, None)) if v != "relief_m" else a for a in arrs])
        H, pH = stats.kruskal(*arrs)
        k, n = len(arrs), sum(len(a) for a in arrs)
        allv = np.concatenate(arrs); gm = allv.mean()
        eta2 = sum(len(a) * (a.mean() - gm) ** 2 for a in arrs) / ((allv - gm) ** 2).sum()
        anova["tests"][v] = {"anova_F": round(float(F), 2), "anova_p": float(pF), "anova_on": "log(1+x)" if v != "relief_m" else "raw",
                             "eta_squared": round(float(eta2), 3), "kruskal_H": round(float(H), 2), "kruskal_p": float(pH),
                             "epsilon_squared": round(float((H - k + 1) / (n - k)), 3)}
        for th, g in groups.items():
            anova["themes"].setdefault(th, {"n": len(g)})[v] = {"median": round(float(np.median(g)), 2), "q1": round(float(np.percentile(g, 25)), 2),
                                                                "q3": round(float(np.percentile(g, 75)), 2)}
    anova["caveat"] = ("Neighbouring names share terrain, so ANOVA and Kruskal-Wallis p-values here overstate certainty; "
                       "read the effect sizes, and the within-area permutation p-values in terrain_tests.csv.")
    json.dump(anova, open(D / "terrain_anova.json", "w"), indent=1)

    # ---- fields for the page
    OUT.mkdir(parents=True, exist_ok=True)
    meta = relief_wide(arg("--wide-tiles", "dem-tiles-z10"), OUT / "relief.png")
    if shops is not None:
        shop_cells(arg("--shops"), OUT / "shop_cells.json")
    lat_a, lon_a = np.array([r["lat"] for r in P]), np.array([r["lon"] for r in P])
    base = spread(to_grid(lat_a, lon_a))
    h, w = grid_shape()
    layers = {"all": {"label": "All place names", "n": len(P), "data": enc(base)}}
    for level, sets, ids in (("tag", tags_of, [t for t in tree if t.count(".") <= 1]), ("root", roots_of, [t["id"] for t in tests if t["level"] == "root"])):
        for i in ids:
            mem = np.array([i in s for s in sets])
            if mem.sum() < (8 if level == "tag" else 15):
                continue
            dens = spread(to_grid(lat_a[mem], lon_a[mem]))
            share = dens / np.maximum(base, 1e-9) / (mem.sum() / len(P))   # 1 = as common as anywhere
            lift = np.where(base > base.max() * 0.01, 1 + np.clip(share, 0, 4) / 4 * 254, 0)            # 0 = too few names to say
            L = {"label": tree[i]["label"] if level == "tag" else i, "n": int(mem.sum()), "lift": base64.b64encode(lift.astype(np.uint8).tobytes()).decode()}
            if level == "tag":
                L["data"] = enc(dens)
            layers[f"{level}:{i}"] = L
    if shop_grid is not None:
        layers["shops"] = {"label": "Shops and everyday amenities per km²", "n": int(len(shops)), "data": enc(np.log1p(shop_grid)), "max": round(float(shop_grid.max()), 1)}
    outlines = {}
    if arg("--admin"):
        sys.path.insert(0, str(ROOT / "scripts"))
        from build_place_roots import load_districts, COAST
        for name, rings in load_districts(arg("--admin")):
            if name in COAST:
                outlines[name] = [[[round(x, 3), round(y, 3)] for x, y in ring[::6] + ring[-1:]] for ring in rings if len(ring) > 20]
    json.dump({"bbox": [W, S, E, N], "grid": GRID, "districts": outlines, "rows": h, "cols": w, "relief": meta, "layers": layers,
               "note": "Each layer is uint8, row-major from the north-west corner. 'data' is density scaled to its own maximum; "
                       "'lift' is 0 where there are too few names to say, else 1 + share/4*254, where share is the theme's local share of names over its overall share, capped at 4 (1 = typical)."},
              open(OUT / "fields.json", "w"), separators=(",", ":"))

    print(f"terrain rows {len(rows)}; tested {len(tests)}; themes {themes}")
    for v in VARS:
        print(v, anova["tests"][v])


if __name__ == "__main__":
    main()
