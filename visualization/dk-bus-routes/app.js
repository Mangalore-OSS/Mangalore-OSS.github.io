/* Mangaluru city buses: terrain map with contour lines, floating search, skins, simulated buses through the day. */
(async function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = (s) => (s || "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  const store = { get: (k, d) => { try { const v = localStorage.getItem("bus." + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set: (k, v) => { try { localStorage.setItem("bus." + k, JSON.stringify(v)); if (k === "skin") localStorage.setItem("busSkin", v); } catch { /* storage off */ } } };

  // ---------------------------------------------------------------- skins: UI tokens + map palette
  const DARK_SHADOW = "0 8px 32px hsla(0, 0%, 0%, 0.42), 0 1px 3px hsla(0, 0%, 0%, 0.2)";
  const LIGHT_SHADOW = "0 8px 32px hsla(163, 20%, 19%, 0.13), 0 1px 3px hsla(163, 20%, 19%, 0.04)";
  const SKINS = {
    paper: { name: "Paper", dark: false,
      ui: { paper: "hsla(75, 18%, 95%, 1)", ink: "hsla(165, 11%, 17%, 1)", muted: "hsla(140, 4%, 46%, 1)", faint: "hsla(90, 6%, 68%, 1)", line: "hsla(75, 16%, 88%, 1)",
        accent: "hsla(160, 32%, 30%, 1)", coral: "hsla(168, 55%, 20%, 1)", glass: "hsla(60, 100%, 99%, 0.9)", "glass-edge": "hsla(0, 0%, 100%, 0.68)", shadow: LIGHT_SHADOW },
      map: { bg: "hsla(75, 18%, 94%, 1)", wood: "hsla(92, 17%, 76%, 1)", grass: "hsla(86, 26%, 81%, 1)", farm: "hsla(68, 25%, 85%, 1)", urban: "hsla(60, 12%, 90%, 1)",
        water: "hsla(193, 20%, 76%, 1)", waterway: "hsla(193, 20%, 70%, 1)", road: "hsla(60, 45%, 97%, 1)", major: "hsla(48, 50%, 97%, 1)", casing: "hsla(60, 10%, 82%, 1)",
        building: "hsla(60, 8%, 84%, 1)", label: "hsla(160, 8%, 34%, 1)", halo: "hsla(75, 18%, 95%, 0.9)",
        hsShadow: "hsla(150, 25%, 20%, 0.5)", hsHighlight: "hsla(60, 100%, 99%, 0.6)", hsAccent: "hsla(150, 20%, 35%, 0.25)",
        contour: "hsla(95, 18%, 32%, 0.2)", contourMajor: "hsla(95, 18%, 28%, 0.4)",
        route: "hsla(165, 22%, 28%, 0.09)", hit: "hsla(165, 30%, 34%, 1)", sel: "hsla(168, 55%, 18%, 1)", stop: "hsla(165, 12%, 22%, 1)",
        bus: "hsla(168, 52%, 22%, 1)", busCore: "hsla(168, 52%, 22%, 1)", busEdge: "hsla(60, 100%, 99%, 1)", sky: "hsla(75, 30%, 90%, 1)", horizon: "hsla(75, 25%, 96%, 1)", fog: "hsla(75, 18%, 94%, 1)" } },
    laterite: { name: "Laterite", dark: false,
      ui: { paper: "hsla(36, 35%, 94%, 1)", ink: "hsla(18, 25%, 18%, 1)", muted: "hsla(20, 10%, 44%, 1)", faint: "hsla(25, 12%, 68%, 1)", line: "hsla(30, 25%, 86%, 1)",
        accent: "hsla(12, 58%, 42%, 1)", coral: "hsla(8, 70%, 32%, 1)", glass: "hsla(36, 60%, 98%, 0.9)", "glass-edge": "hsla(0, 0%, 100%, 0.6)", shadow: LIGHT_SHADOW },
      map: { bg: "hsla(34, 38%, 91%, 1)", wood: "hsla(88, 22%, 72%, 1)", grass: "hsla(80, 28%, 78%, 1)", farm: "hsla(50, 35%, 82%, 1)", urban: "hsla(28, 30%, 88%, 1)",
        water: "hsla(188, 28%, 72%, 1)", waterway: "hsla(188, 28%, 64%, 1)", road: "hsla(36, 60%, 97%, 1)", major: "hsla(30, 70%, 96%, 1)", casing: "hsla(25, 25%, 78%, 1)",
        building: "hsla(18, 35%, 80%, 1)", label: "hsla(18, 20%, 30%, 1)", halo: "hsla(34, 38%, 92%, 0.9)",
        hsShadow: "hsla(15, 40%, 22%, 0.48)", hsHighlight: "hsla(40, 100%, 98%, 0.55)", hsAccent: "hsla(15, 40%, 35%, 0.25)",
        contour: "hsla(15, 40%, 32%, 0.2)", contourMajor: "hsla(15, 40%, 28%, 0.4)",
        route: "hsla(12, 50%, 40%, 0.1)", hit: "hsla(14, 50%, 44%, 1)", sel: "hsla(8, 70%, 30%, 1)", stop: "hsla(18, 30%, 24%, 1)",
        bus: "hsla(8, 68%, 36%, 1)", busCore: "hsla(8, 68%, 36%, 1)", busEdge: "hsla(36, 60%, 98%, 1)", sky: "hsla(30, 45%, 87%, 1)", horizon: "hsla(36, 50%, 95%, 1)", fog: "hsla(34, 38%, 91%, 1)" } },
    ink: { name: "Ink", dark: false,
      ui: { paper: "hsla(0, 0%, 98%, 1)", ink: "hsla(0, 0%, 10%, 1)", muted: "hsla(0, 0%, 45%, 1)", faint: "hsla(0, 0%, 70%, 1)", line: "hsla(0, 0%, 90%, 1)",
        accent: "hsla(0, 0%, 10%, 1)", coral: "hsla(0, 0%, 35%, 1)", glass: "hsla(0, 0%, 100%, 0.92)", "glass-edge": "hsla(0, 0%, 100%, 0.7)", shadow: LIGHT_SHADOW },
      map: { bg: "hsla(0, 0%, 97%, 1)", wood: "hsla(0, 0%, 90%, 1)", grass: "hsla(0, 0%, 92%, 1)", farm: "hsla(0, 0%, 94%, 1)", urban: "hsla(0, 0%, 94%, 1)",
        water: "hsla(210, 10%, 86%, 1)", waterway: "hsla(210, 10%, 78%, 1)", road: "hsla(0, 0%, 100%, 1)", major: "hsla(0, 0%, 100%, 1)", casing: "hsla(0, 0%, 84%, 1)",
        building: "hsla(0, 0%, 88%, 1)", label: "hsla(0, 0%, 34%, 1)", halo: "hsla(0, 0%, 98%, 0.9)",
        hsShadow: "hsla(0, 0%, 12%, 0.45)", hsHighlight: "hsla(0, 0%, 100%, 0.65)", hsAccent: "hsla(0, 0%, 25%, 0.2)",
        contour: "hsla(0, 0%, 20%, 0.16)", contourMajor: "hsla(0, 0%, 15%, 0.32)",
        route: "hsla(0, 0%, 10%, 0.08)", hit: "hsla(0, 0%, 35%, 1)", sel: "hsla(0, 0%, 4%, 1)", stop: "hsla(0, 0%, 15%, 1)",
        bus: "hsla(0, 0%, 8%, 1)", busCore: "hsla(0, 0%, 8%, 1)", busEdge: "hsla(0, 0%, 100%, 1)", sky: "hsla(0, 0%, 93%, 1)", horizon: "hsla(0, 0%, 98%, 1)", fog: "hsla(0, 0%, 97%, 1)" } },
    night: { name: "Night", dark: true,
      ui: { paper: "hsla(160, 8%, 11%, 1)", ink: "hsla(75, 18%, 92%, 1)", muted: "hsla(140, 5%, 64%, 1)", faint: "hsla(140, 4%, 42%, 1)", line: "hsla(160, 6%, 22%, 1)",
        accent: "hsla(40, 70%, 70%, 1)", coral: "hsla(42, 100%, 78%, 1)", glass: "hsla(160, 8%, 13%, 0.86)", "glass-edge": "hsla(0, 0%, 100%, 0.07)", shadow: DARK_SHADOW },
      map: { bg: "hsla(160, 8%, 10%, 1)", wood: "hsla(130, 10%, 15%, 1)", grass: "hsla(110, 8%, 14%, 1)", farm: "hsla(90, 6%, 13%, 1)", urban: "hsla(160, 5%, 13%, 1)",
        water: "hsla(200, 24%, 17%, 1)", waterway: "hsla(200, 24%, 22%, 1)", road: "hsla(160, 5%, 19%, 1)", major: "hsla(160, 5%, 24%, 1)", casing: "hsla(160, 6%, 12%, 1)",
        building: "hsla(160, 5%, 16%, 1)", label: "hsla(75, 10%, 66%, 1)", halo: "hsla(160, 8%, 10%, 0.9)",
        hsShadow: "hsla(0, 0%, 0%, 0.62)", hsHighlight: "hsla(75, 18%, 92%, 0.1)", hsAccent: "hsla(0, 0%, 0%, 0.3)",
        contour: "hsla(75, 15%, 80%, 0.1)", contourMajor: "hsla(75, 15%, 80%, 0.2)",
        route: "hsla(40, 45%, 78%, 0.12)", hit: "hsla(40, 60%, 60%, 1)", sel: "hsla(42, 100%, 76%, 1)", stop: "hsla(75, 10%, 72%, 1)",
        bus: "hsla(38, 95%, 60%, 1)", busCore: "hsla(45, 100%, 93%, 1)", busEdge: "hsla(38, 95%, 60%, 1)", sky: "hsla(200, 25%, 8%, 1)", horizon: "hsla(180, 10%, 16%, 1)", fog: "hsla(160, 8%, 10%, 1)" } },
    monsoon: { name: "Monsoon", dark: true,
      ui: { paper: "hsla(190, 25%, 10%, 1)", ink: "hsla(170, 20%, 92%, 1)", muted: "hsla(180, 10%, 64%, 1)", faint: "hsla(185, 10%, 42%, 1)", line: "hsla(190, 18%, 22%, 1)",
        accent: "hsla(165, 55%, 62%, 1)", coral: "hsla(165, 90%, 80%, 1)", glass: "hsla(190, 25%, 12%, 0.86)", "glass-edge": "hsla(0, 0%, 100%, 0.07)", shadow: DARK_SHADOW },
      map: { bg: "hsla(192, 28%, 11%, 1)", wood: "hsla(160, 25%, 16%, 1)", grass: "hsla(150, 18%, 15%, 1)", farm: "hsla(140, 12%, 14%, 1)", urban: "hsla(195, 18%, 14%, 1)",
        water: "hsla(205, 40%, 16%, 1)", waterway: "hsla(205, 40%, 22%, 1)", road: "hsla(190, 15%, 20%, 1)", major: "hsla(190, 15%, 25%, 1)", casing: "hsla(192, 28%, 9%, 1)",
        building: "hsla(192, 15%, 17%, 1)", label: "hsla(170, 15%, 70%, 1)", halo: "hsla(192, 28%, 11%, 0.9)",
        hsShadow: "hsla(200, 60%, 3%, 0.62)", hsHighlight: "hsla(165, 50%, 80%, 0.1)", hsAccent: "hsla(200, 60%, 3%, 0.3)",
        contour: "hsla(165, 40%, 70%, 0.12)", contourMajor: "hsla(165, 40%, 70%, 0.24)",
        route: "hsla(165, 50%, 65%, 0.13)", hit: "hsla(165, 45%, 55%, 1)", sel: "hsla(165, 90%, 78%, 1)", stop: "hsla(170, 20%, 75%, 1)",
        bus: "hsla(165, 85%, 58%, 1)", busCore: "hsla(165, 100%, 93%, 1)", busEdge: "hsla(165, 85%, 58%, 1)", sky: "hsla(200, 40%, 7%, 1)", horizon: "hsla(190, 25%, 16%, 1)", fog: "hsla(192, 28%, 11%, 1)" } },
  };
  const settings = { skin: store.get("skin", "paper"), relief: store.get("relief", 2.2), contours: store.get("contours", true), stops: store.get("stops", true) };
  if (!SKINS[settings.skin]) settings.skin = "paper";
  const skin = () => SKINS[settings.skin];
  const pal = () => skin().map;

  function applyUiTokens() {
    const s = skin();
    root.dataset.theme = s.dark ? "dark" : "";
    for (const [k, v] of Object.entries(s.ui)) root.style.setProperty("--" + k, v);
    root.style.setProperty("--hover", s.ui.line);
    root.style.setProperty("--thumb", s.ui.muted.replace(/, 1\)$/, ", 0.3)"));
    root.style.setProperty("--thumb-hover", s.ui.muted.replace(/, 1\)$/, ", 0.55)"));
  }
  applyUiTokens();

  // [layer id, paint property, palette key]
  const THEMED = [
    ["bg", "background-color", "bg"], ["wood", "fill-color", "wood"], ["grass", "fill-color", "grass"], ["farm", "fill-color", "farm"],
    ["urban", "fill-color", "urban"], ["water", "fill-color", "water"], ["waterway", "line-color", "waterway"],
    ["hillshade", "hillshade-shadow-color", "hsShadow"], ["hillshade", "hillshade-highlight-color", "hsHighlight"], ["hillshade", "hillshade-accent-color", "hsAccent"],
    ["contour-minor", "line-color", "contour"], ["contour-major", "line-color", "contourMajor"], ["contour-label", "text-color", "contourMajor"], ["contour-label", "text-halo-color", "halo"],
    ["building", "fill-color", "building"], ["road-casing", "line-color", "casing"], ["road-minor", "line-color", "road"], ["road-major", "line-color", "major"],
    ["place-label", "text-color", "label"], ["place-label", "text-halo-color", "halo"],
    ["routes", "line-color", "route"], ["routes-hit-casing", "line-color", "bg"], ["routes-hit", "line-color", "hit"], ["routes-sel-casing", "line-color", "bg"], ["routes-sel", "line-color", "sel"], ["pins", "circle-color", "sel"], ["pins", "circle-stroke-color", "bg"], ["pin-label", "text-color", "sel"], ["pin-label", "text-halo-color", "halo"],
    ["stops", "circle-color", "bg"], ["stops", "circle-stroke-color", "stop"], ["stop-label", "text-color", "label"], ["stop-label", "text-halo-color", "halo"],
  ];
  const skyOf = (p) => ({ "sky-color": p.sky, "horizon-color": p.horizon, "fog-color": p.fog, "sky-horizon-blend": 0.6, "horizon-fog-blend": 0.7, "fog-ground-blend": 0.75, "atmosphere-blend": 0 });

  // ---------------------------------------------------------------- elevation (Mapterhorn, Copernicus-based; shared by terrain, hillshade and contours)
  // the older Mapzen terrarium tiles draw tall false spikes around the port, so they are not used
  const demSource = new mlcontour.DemSource({ url: "https://tiles.mapterhorn.com/{z}/{x}/{y}.webp", encoding: "terrarium", maxzoom: 12, worker: true, cacheSize: 120 });
  demSource.setupMaplibre(maplibregl);

  function baseStyle() {
    const p = pal();
    const minor = ["minor", "service", "track"], major = ["motorway", "trunk", "primary", "secondary", "tertiary"];
    const roadW = (a, b) => ["interpolate", ["exponential", 1.6], ["zoom"], 10, a, 17, b];
    return {
      version: 8,
      glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
      sky: skyOf(p),
      sources: {
        omt: { type: "vector", url: "https://tiles.openfreemap.org/planet" },
        dem: { type: "raster-dem", encoding: "terrarium", tiles: [demSource.sharedDemProtocolUrl], tileSize: 512, maxzoom: 12, attribution: "© Mapterhorn" },
        contours: { type: "vector", maxzoom: 14, tiles: [demSource.contourProtocolUrl({ thresholds: { 10: [50, 250], 11: [25, 100], 12: [20, 100], 13: [10, 50], 14: [10, 50] }, contourLayer: "contours", elevationKey: "ele", levelKey: "level" })] },
      },
      layers: [
        { id: "bg", type: "background", paint: { "background-color": p.bg } },
        { id: "urban", type: "fill", source: "omt", "source-layer": "landuse", filter: ["in", ["get", "class"], ["literal", ["residential", "commercial", "industrial", "retail", "neighbourhood"]]], paint: { "fill-color": p.urban } },
        { id: "farm", type: "fill", source: "omt", "source-layer": "landcover", filter: ["==", ["get", "class"], "farmland"], paint: { "fill-color": p.farm } },
        { id: "grass", type: "fill", source: "omt", "source-layer": "landcover", filter: ["in", ["get", "class"], ["literal", ["grass", "wetland", "sand"]]], paint: { "fill-color": p.grass, "fill-opacity": 0.8 } },
        { id: "wood", type: "fill", source: "omt", "source-layer": "landcover", filter: ["==", ["get", "class"], "wood"], paint: { "fill-color": p.wood, "fill-opacity": 0.85 } },
        { id: "water", type: "fill", source: "omt", "source-layer": "water", paint: { "fill-color": p.water } },
        { id: "waterway", type: "line", source: "omt", "source-layer": "waterway", paint: { "line-color": p.waterway, "line-width": 1.5 } },
        { id: "hillshade", type: "hillshade", source: "dem", paint: { "hillshade-exaggeration": 0.8, "hillshade-shadow-color": p.hsShadow, "hillshade-highlight-color": p.hsHighlight, "hillshade-accent-color": p.hsAccent, "hillshade-illumination-direction": 315, "hillshade-illumination-anchor": "map" } },
        { id: "contour-minor", type: "line", source: "contours", "source-layer": "contours", filter: ["==", ["get", "level"], 0], paint: { "line-color": p.contour, "line-width": 0.6 } },
        { id: "contour-major", type: "line", source: "contours", "source-layer": "contours", filter: [">", ["get", "level"], 0], paint: { "line-color": p.contourMajor, "line-width": 0.9 } },
        { id: "building", type: "fill", source: "omt", "source-layer": "building", minzoom: 14, paint: { "fill-color": p.building, "fill-opacity": 0.7 } },
        { id: "road-casing", type: "line", source: "omt", "source-layer": "transportation", filter: ["in", ["get", "class"], ["literal", major]], layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": p.casing, "line-width": roadW(1.4, 15) } },
        { id: "road-minor", type: "line", source: "omt", "source-layer": "transportation", minzoom: 12, filter: ["in", ["get", "class"], ["literal", minor]], layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": p.road, "line-width": roadW(0.5, 8) } },
        { id: "road-major", type: "line", source: "omt", "source-layer": "transportation", filter: ["in", ["get", "class"], ["literal", major]], layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": p.major, "line-width": roadW(0.9, 12) } },
        { id: "contour-label", type: "symbol", source: "contours", "source-layer": "contours", minzoom: 13.5, filter: [">", ["get", "level"], 0],
          layout: { "symbol-placement": "line", "text-field": ["concat", ["to-string", ["get", "ele"]], " m"], "text-font": ["Noto Sans Regular"], "text-size": 9.5 },
          paint: { "text-color": p.contourMajor, "text-halo-color": p.halo, "text-halo-width": 1 } },
        { id: "place-label", type: "symbol", source: "omt", "source-layer": "place", filter: ["in", ["get", "class"], ["literal", ["city", "town", "village", "suburb", "neighbourhood"]]],
          layout: { "text-field": ["coalesce", ["get", "name:en"], ["get", "name:latin"], ["get", "name"]], "text-font": ["Noto Sans Regular"],
            "text-size": ["match", ["get", "class"], "city", 15, "town", 13, 11.5], "text-max-width": 8, "text-letter-spacing": 0.02 },
          paint: { "text-color": p.label, "text-halo-color": p.halo, "text-halo-width": 1.4 } },
      ],
    };
  }

  const START = { center: [74.855, 12.885], zoom: 12.4, pitch: 66, bearing: -18 };
  const map = new maplibregl.Map({ container: "map", style: baseStyle(), ...START, maxPitch: 80, attributionControl: false, minZoom: 9,
    pixelRatio: Math.min(devicePixelRatio, 2), fadeDuration: 400 });
  window.busMap = map; // handy for debugging in the console
  // smooth start: a shimmer cover stays until the first view has finished drawing (or 7 s at most), then fades away
  let revealed = false;
  const reveal = () => { if (revealed) return; revealed = true; document.body.classList.add("ready"); setTimeout(() => $("loader")?.remove(), 1200); };
  map.once("idle", reveal); setTimeout(reveal, 7000);
  map.addControl(new maplibregl.AttributionControl({ compact: false }), "bottom-right");

  let ready = false, is3D = true, busesHidden = false;
  const istNow = () => { const d = new Date(); return (d.getUTCHours() * 60 + d.getUTCMinutes() + d.getUTCSeconds() / 60 + d.getUTCMilliseconds() / 60000 + 330) % 1440; };
  let simMin = istNow();

  // ---------------------------------------------------------------- data
  const DATA_V = "2026-12-06b"; // bump when the data files change, so browsers do not keep old copies
  const [routes, stops, placeData] = await Promise.all([fetch("../../data/dk-bus/city_routes.geojson?v=" + DATA_V).then((r) => r.json()), fetch("../../data/dk-bus/city_stops.geojson?v=" + DATA_V).then((r) => r.json()),
    fetch("../../data/dk-bus/places_search.json?v=" + DATA_V).then((r) => r.json()).catch(() => [])]);
  const feats = routes.features;
  feats.forEach((f, i) => {
    const p = f.properties;
    p._i = i;
    p._places = [p.origin, p.destination, ...(p.via || "").split(","), ...(p.points_used || "").split("→")].map(norm).filter(Boolean);
    p._label = (p.route_no || p.old_route_no || "").toUpperCase();
  });
  const drawn = feats.filter((f) => f.geometry);

  // ---------------------------------------------------------------- simulated service
  // buses are drawn by a small WebGL layer: positions are worked out in JS each frame (cheap) and sent
  // straight to the GPU, instead of re-tiling a GeoJSON source, which is what made the old map stutter
  const SPEED_KMH = 18, LAYOVER = 6, FIRST = 6 * 60, LAST = 21 * 60;
  const RAD = Math.PI / 180, EARTH_C = 2 * Math.PI * 6371008.8;
  const merc = (lon, lat) => [(lon + 180) / 360, (180 - Math.log(Math.tan(Math.PI / 4 + lat * RAD / 2)) / RAD) / 360];
  const ORIGIN = merc(74.86, 12.9); // vertices are stored relative to this, so float32 on the GPU stays precise
  const hav = (a, b) => {
    const R = 6371, dLa = (b[1] - a[1]) * RAD, dLo = (b[0] - a[0]) * RAD;
    const h = Math.sin(dLa / 2) ** 2 + Math.cos(a[1] * RAD) * Math.cos(b[1] * RAD) * Math.sin(dLo / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  };
  function departures(freq, seed) {
    const f = (freq || "").toLowerCase();
    const times = f.match(/\b(\d{1,2})\s*(am|pm)\b/g);
    if (times && times.length > 1) return times.map((t) => { const [, h, ap] = t.match(/(\d+)\s*(am|pm)/); return ((+h % 12) + (ap === "pm" ? 12 : 0)) * 60; });
    let gap = 60; // unlisted frequency: assume hourly
    const m = f.match(/(\d+)\s*min/), hr = f.match(/(\d+)\s*hour/);
    if (m) gap = +m[1]; else if (/half an hour/.test(f)) gap = 30; else if (hr) gap = +hr[1] * 60; else if (/hour/.test(f)) gap = 60; else if (/irregular/.test(f)) gap = 90;
    const out = [], offset = Math.round(((seed * 0.618034) % 1) * Math.min(gap, 60)); // stagger routes: they do not all leave on the hour
    for (let t = FIRST + offset; t <= LAST; t += gap) out.push(t);
    return out;
  }
  const sims = drawn.map((f) => {
    const c = f.geometry.type === "MultiLineString" ? f.geometry.coordinates.flat() : f.geometry.coordinates;
    const n = c.length, cum = new Float64Array(n), x = new Float64Array(n), y = new Float64Array(n), zu = new Float64Array(n), el = new Float32Array(n);
    for (let k = 0; k < n; k++) {
      if (k) cum[k] = cum[k - 1] + hav(c[k - 1], c[k]);
      const m = merc(c[k][0], c[k][1]);
      x[k] = m[0] - ORIGIN[0]; y[k] = m[1] - ORIGIN[1]; zu[k] = 1 / (EARTH_C * Math.cos(c[k][1] * RAD));
    }
    const len = cum[n - 1], oneWay = (len / SPEED_KMH) * 60;
    return { i: f.properties._i, n, cum, x, y, zu, el, len, oneWay, cycle: 2 * oneWay + LAYOVER, deps: departures(f.properties.frequency, f.properties._i + 1) };
  }).filter((s) => s.len >= 0.3);

  // ground height under every route vertex, read once from the same Mapterhorn tiles the terrain uses
  let demReady = false, demReadyAt = 0;
  (async function loadDem() {
    const Z = 11, SIZE = 512, N = 2 ** Z;
    let x0 = 1, x1 = 0, y0 = 1, y1 = 0;
    sims.forEach((s) => { for (let k = 0; k < s.n; k++) { const mx = s.x[k] + ORIGIN[0], my = s.y[k] + ORIGIN[1]; x0 = Math.min(x0, mx); x1 = Math.max(x1, mx); y0 = Math.min(y0, my); y1 = Math.max(y1, my); } });
    const tiles = {}, jobs = [];
    for (let tx = Math.floor(x0 * N); tx <= Math.floor(x1 * N); tx++) for (let ty = Math.floor(y0 * N); ty <= Math.floor(y1 * N); ty++) {
      jobs.push((async () => {
        try {
          const r = await fetch(`https://tiles.mapterhorn.com/${Z}/${tx}/${ty}.webp`); if (!r.ok) return;
          const bmp = await createImageBitmap(await r.blob(), { premultiplyAlpha: "none", colorSpaceConversion: "none" });
          const cv = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(SIZE, SIZE) : Object.assign(document.createElement("canvas"), { width: SIZE, height: SIZE });
          const ctx = cv.getContext("2d", { willReadFrequently: true }); ctx.drawImage(bmp, 0, 0);
          const d = ctx.getImageData(0, 0, SIZE, SIZE).data, h = new Float32Array(SIZE * SIZE);
          for (let i = 0; i < h.length; i++) h[i] = d[i * 4] * 256 + d[i * 4 + 1] + d[i * 4 + 2] / 256 - 32768;
          tiles[tx + "/" + ty] = h;
        } catch { /* missing tile: ground stays at sea level there */ }
      })());
    }
    await Promise.all(jobs);
    const px = (ix, iy) => { const t = tiles[Math.floor(ix / SIZE) + "/" + Math.floor(iy / SIZE)]; return t ? t[(iy % SIZE) * SIZE + (ix % SIZE)] : 0; };
    sims.forEach((s) => {
      for (let k = 0; k < s.n; k++) {
        const fx = (s.x[k] + ORIGIN[0]) * N * SIZE - 0.5, fy = (s.y[k] + ORIGIN[1]) * N * SIZE - 0.5, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy;
        const e = (px(ix, iy) * (1 - tx) + px(ix + 1, iy) * tx) * (1 - ty) + (px(ix, iy + 1) * (1 - tx) + px(ix + 1, iy + 1) * tx) * ty;
        s.el[k] = Math.max(0, e);
      }
    });
    demReady = true; demReadyAt = performance.now();
    if (ready) map.triggerRepaint();
  })();

  // every bus running at a given minute: calls fn(sim, km along route, direction +1 / -1 / 0 at the far end)
  function eachBus(min, fn) {
    for (const s of sims) for (const d of s.deps) {
      const e = min - d;
      if (e < 0 || e >= s.cycle) continue;
      if (e < s.oneWay) fn(s, (e / s.oneWay) * s.len, 1, d);
      else if (e < s.oneWay + LAYOVER) fn(s, s.len, 0, d);
      else fn(s, s.len * (1 - (e - s.oneWay - LAYOVER) / s.oneWay), -1, d);
    }
  }
  function writeAt(s, km, lift, out, o) {
    let lo = 0, hi = s.n - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (s.cum[mid] < km) lo = mid; else hi = mid; }
    const t = Math.min(1, Math.max(0, (km - s.cum[lo]) / (s.cum[hi] - s.cum[lo] || 1)));
    out[o] = s.x[lo] + (s.x[hi] - s.x[lo]) * t;
    out[o + 1] = s.y[lo] + (s.y[hi] - s.y[lo]) * t;
    out[o + 2] = (s.el[lo] + (s.el[hi] - s.el[lo]) * t + 6) * lift * s.zu[lo];
  }

  const TRAIL = 22, TRAIL_KM = 0.5, STRIDE = 6; // x y z | size alpha kind (0 glow, 1 trail, 2 head)
  const bus = { buf: new Float32Array(1), n: 0, count: 0, key: "", list: [], ver: 0 };
  function buildBuses(min, lift) {
    const key = min.toFixed(3) + "|" + lift;
    if (key === bus.key) return false;
    bus.key = key;
    const list = bus.list; list.length = 0;
    eachBus(min, (s, km, dir, d) => list.push(s, km, dir, d)); // 4 values per bus
    const count = list.length / 4, need = count * (TRAIL + 2) * STRIDE;
    if (bus.buf.length < need) bus.buf = new Float32Array(need * 1.5 | 0);
    const b = bus.buf; let o = 0;
    const put = (s, km, size, alpha, kind) => { writeAt(s, km, lift, b, o); b[o + 3] = size; b[o + 4] = alpha; b[o + 5] = kind; o += STRIDE; };
    for (let j = 0; j < list.length; j += 4) if (list[j + 2]) put(list[j], list[j + 1], 22, 1, 0); // no glow while waiting at the terminus
    for (let j = 0; j < list.length; j += 4) {
      const s = list[j], km = list[j + 1], dir = list[j + 2];
      if (!dir) continue;
      for (let k = TRAIL; k >= 1; k--) {
        const f = k / TRAIL, back = Math.min(s.len, Math.max(0, km - dir * f * TRAIL_KM));
        put(s, back, 5.6 - 3.4 * f, 0.34 * (1 - f) ** 1.6, 1);
      }
    }
    for (let j = 0; j < list.length; j += 4) put(list[j], list[j + 1], 8.5, 1, 2);
    bus.n = o / STRIDE; bus.count = count; bus.ver++;
    return true;
  }

  const rgba = (h) => { // "hsla(h, s%, l%, a)" -> [r, g, b, a] in 0..1
    const [hh, ss, ll, aa] = h.match(/[\d.]+/g).map(Number), S = ss / 100, L = ll / 100;
    const k = (n) => (n + hh / 30) % 12, A = S * Math.min(L, 1 - L), f = (n) => L - A * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
    return [f(0), f(8), f(4), aa ?? 1];
  };
  const VS = `attribute vec3 a_pos; attribute vec3 a_props; uniform mat4 u_matrix; uniform float u_scale;
    varying float v_alpha; varying float v_kind;
    void main() { gl_Position = u_matrix * vec4(a_pos, 1.0); gl_PointSize = a_props.x * u_scale; v_alpha = a_props.y; v_kind = a_props.z; }`;
  const FS = `precision mediump float; uniform vec4 u_bus; uniform vec4 u_core; uniform vec4 u_edge; uniform float u_fade; uniform float u_glow;
    varying float v_alpha; varying float v_kind;
    void main() {
      float d = length(gl_PointCoord * 2.0 - 1.0); if (d > 1.0) discard;
      vec4 c;
      if (v_kind > 1.5) { c = mix(u_core, u_edge, smoothstep(0.42, 0.58, d)); c.a *= 1.0 - smoothstep(0.82, 1.0, d); }
      else if (v_kind > 0.5) { c = u_bus; c.a *= 1.0 - smoothstep(0.3, 1.0, d); }
      else { c = u_bus; c.a *= u_glow * (1.0 - d) * (1.0 - d); }
      c.a *= v_alpha * u_fade;
      gl_FragColor = vec4(c.rgb * c.a, c.a);
    }`;
  const busLayer = {
    id: "buses", type: "custom", renderingMode: "2d",
    onAdd(m, gl) {
      const sh = (t, src) => { const x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x); return x; };
      const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
      this.pr = pr; this.vbo = gl.createBuffer();
      this.loc = Object.fromEntries(["u_matrix", "u_scale", "u_bus", "u_core", "u_edge", "u_fade", "u_glow"].map((u) => [u, gl.getUniformLocation(pr, u)]));
      this.aPos = gl.getAttribLocation(pr, "a_pos"); this.aProps = gl.getAttribLocation(pr, "a_props");
      this.vao = gl.createVertexArray ? gl.createVertexArray() : null;
    },
    render(gl, args) {
      if (!demReady || busesHidden) return;
      buildBuses(simMin, is3D ? settings.relief : 0);
      if (!bus.n) return;
      const M = (args && args.defaultProjectionData && args.defaultProjectionData.mainMatrix) || (args && args.modelViewProjectionMatrix) || args;
      const R = new Float32Array(16);
      for (let i = 0; i < 16; i++) R[i] = M[i];
      for (let i = 0; i < 4; i++) R[12 + i] = M[i] * ORIGIN[0] + M[4 + i] * ORIGIN[1] + M[12 + i];
      const p = pal(), dark = skin().dark;
      if (this.vao) gl.bindVertexArray(this.vao);
      gl.useProgram(this.pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
      if (this.ver !== bus.ver) { gl.bufferData(gl.ARRAY_BUFFER, bus.buf.subarray(0, bus.n * STRIDE), gl.DYNAMIC_DRAW); this.ver = bus.ver; }
      gl.enableVertexAttribArray(this.aPos); gl.vertexAttribPointer(this.aPos, 3, gl.FLOAT, false, STRIDE * 4, 0);
      gl.enableVertexAttribArray(this.aProps); gl.vertexAttribPointer(this.aProps, 3, gl.FLOAT, false, STRIDE * 4, 12);
      gl.uniformMatrix4fv(this.loc.u_matrix, false, R);
      gl.uniform1f(this.loc.u_scale, Math.min(2.2, Math.max(0.65, 2 ** ((map.getZoom() - 12.4) * 0.45))) * map.getPixelRatio());
      gl.uniform4fv(this.loc.u_bus, rgba(p.bus)); gl.uniform4fv(this.loc.u_core, rgba(p.busCore)); gl.uniform4fv(this.loc.u_edge, rgba(p.busEdge));
      gl.uniform1f(this.loc.u_fade, Math.min(1, (performance.now() - demReadyAt) / 900));
      gl.uniform1f(this.loc.u_glow, dark ? 0.3 : 0.07);
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.STENCIL_TEST); gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, dark ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA); // light up on dark skins
      gl.drawArrays(gl.POINTS, 0, bus.n);
      if (this.vao) gl.bindVertexArray(null);
    },
  };

  // ---------------------------------------------------------------- map layers
  map.on("load", () => {
    const p = pal();
    map.setTerrain({ source: "dem", exaggeration: settings.relief });
    map.addSource("routes", { type: "geojson", data: { type: "FeatureCollection", features: drawn } });
    map.addSource("stops", { type: "geojson", data: stops });
    const w = (a, b) => ["interpolate", ["linear"], ["zoom"], 10, a, 16, b];
    const lineLayout = { "line-cap": "round", "line-join": "round" };
    // all routes: thin translucent strokes, so shared corridors build up darker where many routes run
    map.addLayer({ id: "routes", type: "line", source: "routes", layout: lineLayout, paint: { "line-color": p.route, "line-width": w(0.9, 2.6) } });
    map.addLayer({ id: "routes-hit-casing", type: "line", source: "routes", layout: lineLayout, filter: ["in", ["get", "_i"], ["literal", []]], paint: { "line-color": p.bg, "line-width": w(4, 9) } });
    map.addLayer({ id: "routes-hit", type: "line", source: "routes", layout: lineLayout, filter: ["in", ["get", "_i"], ["literal", []]], paint: { "line-color": p.hit, "line-width": w(1.8, 4.5) } });
    map.addLayer({ id: "routes-sel-casing", type: "line", source: "routes", layout: lineLayout, filter: ["==", ["get", "_i"], -1], paint: { "line-color": p.bg, "line-width": w(6, 12) } });
    map.addLayer({ id: "routes-sel", type: "line", source: "routes", layout: lineLayout, filter: ["==", ["get", "_i"], -1], paint: { "line-color": p.sel, "line-width": w(3, 6.5) } });
    map.addLayer({ id: "stops", type: "circle", source: "stops", minzoom: 12,
      paint: { "circle-radius": ["interpolate", ["linear"], ["zoom"], 12, 1.4, 16, ["+", 2.2, ["min", 3, ["/", ["sqrt", ["get", "route_mentions"]], 2]]]],
        "circle-color": p.bg, "circle-stroke-color": p.stop, "circle-stroke-width": 1.1, "circle-stroke-opacity": 0.55, "circle-pitch-alignment": "map" } }); // hollow rings, so only buses are solid dots
    // the place(s) typed in the search, as a ringed pin
    map.addSource("pins", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
    map.addLayer({ id: "pins", type: "circle", source: "pins", paint: { "circle-radius": 6, "circle-color": p.sel, "circle-stroke-color": p.bg, "circle-stroke-width": 2.5, "circle-pitch-alignment": "map" } });
    map.addLayer({ id: "pin-label", type: "symbol", source: "pins", layout: { "text-field": ["get", "name"], "text-font": ["Noto Sans Regular"], "text-size": 12, "text-offset": [0, 1.1], "text-anchor": "top" },
      paint: { "text-color": p.sel, "text-halo-color": p.halo, "text-halo-width": 1.6 } });
    map.addLayer({ id: "stop-label", type: "symbol", source: "stops", minzoom: 14,
      layout: { "text-field": ["get", "name"], "text-font": ["Noto Sans Regular"], "text-size": 11, "text-offset": [0, 0.9], "text-anchor": "top", "text-optional": true },
      paint: { "text-color": p.label, "text-halo-color": p.halo, "text-halo-width": 1.3 } });
    map.addLayer(busLayer);
    ready = true;
    applySkin(); // also covers a skin switched while the map was loading
    applyToggles();
    refreshLayers();
    showClock(true);
  });

  function applySkin() {
    applyUiTokens();
    renderSkins();
    if (!ready) return; // the base style was built with the current skin; the load handler re-applies
    const p = pal();
    THEMED.forEach(([id, prop, key]) => { try { if (map.getLayer(id)) map.setPaintProperty(id, prop, p[key]); } catch { /* ignore */ } });
    try { map.setSky(skyOf(p)); } catch { /* ignore */ }
    map.triggerRepaint();
  }
  function applyRelief() {
    $("relief").value = settings.relief;
    $("relief-val").textContent = settings.relief.toFixed(1) + "×";
    $("relief").style.setProperty("--fill", ((settings.relief - 1) / 3 * 100).toFixed(1) + "%");
    if (ready && is3D) map.setTerrain({ source: "dem", exaggeration: settings.relief });
  }
  function applyToggles() {
    [["tg-contours", settings.contours], ["tg-stops", settings.stops]].forEach(([id, on]) => {
      $(id).classList.toggle("off", !on);
      $(id).querySelector("i").className = "fa-solid " + (on ? "fa-toggle-on" : "fa-toggle-off");
      $(id).setAttribute("aria-pressed", String(on));
    });
    if (!ready) return;
    ["contour-minor", "contour-major", "contour-label"].forEach((id) => map.setLayoutProperty(id, "visibility", settings.contours ? "visible" : "none"));
    ["stops", "stop-label"].forEach((id) => map.setLayoutProperty(id, "visibility", settings.stops ? "visible" : "none"));
  }

  // ---------------------------------------------------------------- settings popover
  function renderSkins() {
    $("skins").innerHTML = Object.entries(SKINS).map(([k, s]) =>
      `<button type="button" class="skin" data-skin="${k}" aria-pressed="${k === settings.skin}">
        <span class="sw"><i style="background:${s.map.wood}"></i><i style="background:${s.map.route.replace(/[\d.]+\)$/, "1)")}"></i><i style="background:${s.map.bus}"></i></span>
        <span class="skin-name">${s.name}</span><i class="fa-solid fa-check check"></i></button>`).join("");
  }
  $("skins").addEventListener("click", (e) => {
    const b = e.target.closest(".skin"); if (!b) return;
    settings.skin = b.dataset.skin; store.set("skin", settings.skin); applySkin();
  });
  $("relief").addEventListener("input", (e) => { settings.relief = +e.target.value; store.set("relief", settings.relief); applyRelief(); });
  $("tg-contours").onclick = () => { settings.contours = !settings.contours; store.set("contours", settings.contours); applyToggles(); };
  $("tg-stops").onclick = () => { settings.stops = !settings.stops; store.set("stops", settings.stops); applyToggles(); };
  const togglePanel = (show) => {
    const s = $("settings"); s.hidden = show === undefined ? !s.hidden : !show;
    $("gear").setAttribute("aria-expanded", String(!s.hidden));
  };
  $("gear").onclick = () => togglePanel();
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") togglePanel(false); });
  map.on("mousedown", () => togglePanel(false));
  map.on("touchstart", () => togglePanel(false));
  renderSkins(); applyRelief(); applyToggles();

  // ---------------------------------------------------------------- search
  // People type landmarks, roads and spellings, not stop names. So every search box looks up a place list
  // (bus stops + OpenStreetMap roads, landmarks, areas + the place-name dataset), forgives spelling, and finds
  // routes by DISTANCE to that place, not only by name. Each suggestion shows its nearest bus stop.
  let mode = "place", matches = [], selected = null;
  const qEl = $("q"), toEl = $("to"), results = $("results"), list = $("results-list"), head = $("results-head");
  const searching = () => !!(qEl.value.trim() || (mode === "trip" && toEl.value.trim()) || selected !== null);
  const placeHit = (p, q) => p._places.some((x) => x === q || x.includes(q) || (q.length > 3 && q.includes(x)));

  // spelling keys: "Lighthouse hill" = "light house hill"; "Kankanady" ~ "Kankanadi"; "Hampanakatte" ~ "Hampankatta"
  const GENERIC = /\b(road|rd|bus stop|bus stand|stop|junction|jn|circle|cross|main road)\b/g;
  const ABBR = { fr: "father", st: "saint", dr: "doctor", govt: "government", hosp: "hospital", jn: "junction", clg: "college", centre: "center", theatre: "theater", nagara: "nagar" };
  const words = (s) => norm(s).split(" ").filter(Boolean).map((w) => ABBR[w] || w.replace(/s$/, (m) => (w.length > 4 ? "" : m)));
  const squash = (s) => words(s).join(" ").replace(GENERIC, "").replace(/ /g, "");
  const phon = (s) => squash(s).replace(/([a-z])\1+/g, "$1").replace(/([tdbkgp])h/g, "$1").replace(/sh/g, "s").replace(/w/g, "v")
    .replace(/ee|y/g, "i").replace(/oo/g, "u").replace(/[aei]$/, "a");
  function lev(a, b, max) { // edit distance, giving up past max
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i]; let best = i;
      for (let j = 1; j <= b.length; j++) { cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); best = Math.min(best, cur[j]); }
      if (best > max) return max + 1;
      prev = cur;
    }
    return prev[b.length];
  }
  const KM_X = 111.32 * Math.cos(12.9 * RAD), KM_Y = 110.57; // local flat km, fine across the city
  const PLACES = placeData.map(([n, k, x, y, alt]) => ({ n, k, x, y, alt, sq: squash(n), ph: phon(n), words: words(n), wph: words(n).map(phon) })).filter((p) => p.sq.length >= 3);
  const KIND_RANK = { "bus stop": 0, area: 1, road: 3, building: 4, restaurant: 4, cafe: 4, "fast food": 4, bank: 4, fuel: 4 };
  const routeStops = stops.features.map((s) => ({ n: s.properties.name, x: s.geometry.coordinates[0] * KM_X, y: s.geometry.coordinates[1] * KM_Y }));
  const routeKm = drawn.map((f) => {
    const c = f.geometry.type === "MultiLineString" ? f.geometry.coordinates.flat() : f.geometry.coordinates, a = new Float64Array(c.length * 2);
    c.forEach(([x, y], k) => { a[2 * k] = x * KM_X; a[2 * k + 1] = y * KM_Y; });
    return { i: f.properties._i, a };
  });
  function nearestStop(p) {
    const px = p.x * KM_X, py = p.y * KM_Y; let best = null, bd = 1e9;
    for (const s of routeStops) { const d = Math.hypot(s.x - px, s.y - py); if (d < bd) { bd = d; best = s; } }
    return best && { n: best.n, m: Math.round(bd * 1000) };
  }
  const nearCache = new Map();
  function routesNear(p, wide) { // routes whose line passes within 450 m (or 900 m if none do, or if asked wide)
    const key = p.x + "," + p.y + (wide ? "w" : ""); if (nearCache.has(key)) return nearCache.get(key);
    const px = p.x * KM_X, py = p.y * KM_Y, dist = [];
    for (const r of routeKm) {
      let bd = 1e9; const a = r.a;
      for (let k = 2; k < a.length; k += 2) {
        const x1 = a[k - 2], y1 = a[k - 1], dx = a[k] - x1, dy = a[k + 1] - y1, L = dx * dx + dy * dy;
        const t = L ? Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / L)) : 0;
        const d = Math.hypot(x1 + t * dx - px, y1 + t * dy - py); if (d < bd) bd = d;
      }
      dist.push([r.i, bd]);
    }
    let R = wide ? 0.9 : 0.45, ids = dist.filter((d) => d[1] <= R);
    if (!ids.length) { R = 0.9; ids = dist.filter((d) => d[1] <= R); }
    const out = { ids: ids.sort((a, b) => a[1] - b[1]).map((d) => d[0]), r: R };
    nearCache.set(key, out);
    return out;
  }
  function suggest(text, n = 5) {
    const qs = squash(text), qp = phon(text), qw = words(text), qwp = qw.map(phon);
    if (qs.length < 2) return [];
    const scored = [];
    for (const p of PLACES) {
      let s = 0;
      if (p.sq === qs || p.ph === qp) s = 100;
      else if (p.sq.startsWith(qs) || p.ph.startsWith(qp)) s = 88;
      else if (qw.every((w) => p.words.some((x) => x.startsWith(w)))) s = 80;
      else if (qs.length >= 4 && p.sq.includes(qs)) s = 70;
      else if (qw.length > 1 && qwp.every((w) => p.wph.some((x) => x.startsWith(w) || (w.length >= 4 && lev(w, x.slice(0, w.length + 1), 1) <= 1)))) s = 68; // each word, allowing one slip
      else if (qp.length >= 4) {
        const max = qp.length < 6 ? 1 : qp.length < 10 ? 2 : 3;
        const d = Math.min(lev(qp, p.ph, max), lev(qp, p.ph.slice(0, qp.length), max));
        if (d <= max) s = 62 - d * 6;
      }
      if (s) scored.push([s - (KIND_RANK[p.k] ?? 2) * 1.5 - (p.alt ? 2 : 0), p]);
    }
    scored.sort((a, b) => b[0] - a[0]);
    const out = [];
    for (const [s, p] of scored) { // one row per name per area
      const name = p.alt || p.n;
      if (out.some((o) => (o.p.alt || o.p.n) === name && Math.hypot((o.p.x - p.x) * KM_X, (o.p.y - p.y) * KM_Y) < 1.5)) continue;
      out.push({ s, p }); if (out.length >= n) break;
    }
    return out;
  }
  // a place a box points at: the suggestion picked, or else the best confident match for what is typed
  const picked = { q: null, to: null };
  const labelOf = (p, near) => near && near.m > 60 && norm(near.n) !== norm(p.n) ? `${p.alt || p.n} (${near.n})` : (p.alt || p.n);
  function resolve(el, key) {
    const v = el.value.trim(); if (!v) return null;
    if (picked[key] && picked[key].label === v) return picked[key];
    picked[key] = null;
    const best = suggest(v, 1)[0];
    if (!best || best.s < 55) return null; // the header always says which place was used, so a near-miss is visible
    const near = nearestStop(best.p);
    return { p: best.p, near, label: labelOf(best.p, near), auto: true };
  }
  function routesFor(el, key, wide) { // route ids matching one box: by name, by route number, and by distance to the place
    const t = norm(el.value); if (!t) return { ids: null, place: null };
    const ids = new Set(feats.filter((f) => f.properties._label.toLowerCase() === t || (f.properties.old_route_no || "").toLowerCase() === t || placeHit(f.properties, t)).map((f) => f.properties._i));
    const place = resolve(el, key);
    let r = 0;
    if (place) { const near = routesNear(place.p, wide); near.ids.forEach((i) => ids.add(i)); r = near.r; }
    return { ids, place, r };
  }

  function setMode(m) {
    mode = m;
    document.querySelectorAll(".seg button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === m)));
    $("to-row").hidden = m !== "trip";
    $("place-icon").hidden = m === "trip";
    $("from-dot").hidden = m !== "trip";
    qEl.placeholder = m === "trip" ? "From: any place, road or landmark" : "Search a place, landmark or route number";
    update();
    (m === "trip" && qEl.value ? toEl : qEl).focus();
  }

  function routeRow(p) {
    const f = feats[p._i];
    const old = p.old_route_no && p.route_no && p.old_route_no.toUpperCase() !== p.route_no.toUpperCase() ? `old no. ${esc(p.old_route_no)} · ` : "";
    const warn = !f.geometry ? ` · <span class="warn">not on the map yet</span>` : "";
    return `<div class="result${p._i === selected ? " on" : ""}" data-i="${p._i}" role="button" tabindex="0">
      <span class="no">${esc(p._label)}</span><span class="ends">${esc(p.origin)} → ${esc(p.destination)}</span>
      <span class="meta">${old}${p.frequency ? esc(p.frequency) + " · " : ""}via ${esc(p.via || "—")}${warn}</span></div>`;
  }
  const ICON = { "bus stop": "fa-bus-simple", area: "fa-location-dot", road: "fa-road", hospital: "fa-hospital", college: "fa-graduation-cap", school: "fa-school",
    university: "fa-graduation-cap", "place of worship": "fa-place-of-worship", mall: "fa-bag-shopping", station: "fa-train", cinema: "fa-film", park: "fa-tree" };
  const fmtM = (m) => (m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(1)} km`);
  function suggestRows(el, key) {
    const v = el.value.trim();
    if (v.length < 2 || (picked[key] && picked[key].label === v)) return "";
    return suggest(v, 5).map(({ p }) => {
      const near = nearestStop(p), n = routesNear(p).ids.length, same = near && norm(near.n) === norm(p.n);
      const nearTxt = !near || p.k === "bus stop" || same || near.m <= 60 ? "" : ` · ${fmtM(near.m)} from ${esc(near.n)} stop`;
      return `<div class="result" data-pick="${esc(JSON.stringify([p.n, p.x, p.y]))}" data-target="${key}" role="button" tabindex="0">
        <span class="no"><i class="fa-solid ${ICON[p.k] || "fa-location-dot"}"></i></span>
        <span class="ends">${esc(p.alt || p.n)}${near && !same && near.m > 60 ? ` <span class="near">(${esc(near.n)})</span>` : ""}</span>
        <span class="meta">${esc(p.k)}${p.alt ? " · also " + esc(p.n) : ""}${nearTxt} · ${n} route${n === 1 ? "" : "s"} nearby</span></div>`;
    }).join("");
  }
  const placeTxt = (r, typed) => !r.place ? esc(typed) : r.place.p.k === "bus stop" ? esc(r.place.label) : `near ${esc(r.place.p.alt || r.place.p.n)}${r.place.near ? ` (stop: ${esc(r.place.near.n)})` : ""}`;
  const where = (r) => !r.place ? "" : r.place.p.k === "bus stop" ? ` at ${esc(r.place.label)}` : " " + placeTxt(r);

  // ---------------------------------------------------------------- trip planner
  // For two places and the clock's time: which bus to catch, when it comes, when you arrive. Built on the same
  // simulated timetable as the moving buses (listed frequency, ~18 km/h), so times are estimates, not a published schedule.
  const WALK = 12.5 * 1.3; // minutes per straight-line km (4.8 km/h, streets are not straight)
  const MAXW = 1.0;        // walk at most ~1 km (about 15 minutes) at either end
  sims.forEach((s) => s.deps.sort((a, b) => a - b));
  const routeKmByI = new Map(routeKm.map((r) => [r.i, r.a]));
  function projectOn(s, px, py) { // nearest point of a route to (px, py) in local km: distance off the line, and km along it
    const a = routeKmByI.get(s.i); let bd = 1e9, along = 0;
    for (let k = 2; k < a.length; k += 2) {
      const x1 = a[k - 2], y1 = a[k - 1], dx = a[k] - x1, dy = a[k + 1] - y1, L = dx * dx + dy * dy;
      const t = L ? Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / L)) : 0;
      const d = Math.hypot(x1 + t * dx - px, y1 + t * dy - py);
      if (d < bd) { bd = d; const j = k / 2; along = s.cum[j - 1] + t * (s.cum[j] - s.cum[j - 1]); }
    }
    return { d: bd, along };
  }
  const projCache = new Map();
  function projectAll(p) {
    const key = p.x + "," + p.y; if (projCache.has(key)) return projCache.get(key);
    const px = p.x * KM_X, py = p.y * KM_Y, m = new Map();
    sims.forEach((s) => m.set(s.i, projectOn(s, px, py)));
    projCache.set(key, m); return m;
  }
  let stopsOn = null; // route -> named stops on its line, with km along (for boarding names and changes)
  function stopsOnRoutes() {
    if (stopsOn) return stopsOn;
    stopsOn = new Map();
    sims.forEach((s) => stopsOn.set(s.i, routeStops.map((st, j) => ({ j, ...projectOn(s, st.x, st.y) })).filter((o) => o.d < 0.12)));
    return stopsOn;
  }
  const busAt = (s, d, km, dir) => (dir > 0 ? d + (km / SPEED_KMH) * 60 : d + s.oneWay + LAYOVER + ((s.len - km) / SPEED_KMH) * 60);
  function nextBus(s, km, dir, after) { for (const d of s.deps) if (busAt(s, d, km, dir) >= after) return d; return null; }
  function stopNear(s, along) {
    let best = null, bd = 0.6;
    for (const o of stopsOnRoutes().get(s.i)) { const dd = Math.abs(o.along - along); if (dd < bd) { bd = dd; best = routeStops[o.j].n; } }
    return best;
  }
  function plan(A, B, now) {
    const pa = projectAll(A), pb = projectAll(B), opts = [];
    for (const s of sims) { // direct buses
      const a = pa.get(s.i), b = pb.get(s.i);
      if (a.d > MAXW || b.d > MAXW || Math.abs(b.along - a.along) < 0.3) continue;
      const dir = b.along > a.along ? 1 : -1, d = nextBus(s, a.along, dir, now + a.d * WALK);
      if (d == null) continue;
      const tb = busAt(s, d, a.along, dir), ta = busAt(s, d, b.along, dir);
      opts.push({ legs: [{ s, tb, ta, km: Math.abs(b.along - a.along), board: stopNear(s, a.along), off: stopNear(s, b.along) }], walkA: a.d, walkB: b.d, arrive: ta + b.d * WALK });
    }
    opts.sort((x, y) => x.arrive - y.arrive);
    const bestDirect = opts.length ? opts[0].arrive : Infinity;
    if (opts.length < 4) { // one change at a stop both routes pass
      const on = stopsOnRoutes(), byStop = new Map(), pairs = new Map();
      sims.filter((s) => pb.get(s.i).d <= MAXW).forEach((s2) => on.get(s2.i).forEach((o) => { if (!byStop.has(o.j)) byStop.set(o.j, []); byStop.get(o.j).push({ s2, along: o.along }); }));
      for (const s1 of sims) {
        const a = pa.get(s1.i); if (a.d > MAXW) continue;
        for (const st of on.get(s1.i)) {
          if (Math.abs(st.along - a.along) < 0.3 || !byStop.has(st.j)) continue;
          const dir1 = st.along > a.along ? 1 : -1, d1 = nextBus(s1, a.along, dir1, now + a.d * WALK);
          if (d1 == null) continue;
          const tb1 = busAt(s1, d1, a.along, dir1), tx = busAt(s1, d1, st.along, dir1);
          for (const { s2, along } of byStop.get(st.j)) {
            if (s2 === s1) continue;
            const b = pb.get(s2.i); if (Math.abs(b.along - along) < 0.3) continue;
            const dir2 = b.along > along ? 1 : -1, d2 = nextBus(s2, along, dir2, tx + 3);
            if (d2 == null) continue;
            const tb2 = busAt(s2, d2, along, dir2), ta2 = busAt(s2, d2, b.along, dir2), arrive = ta2 + b.d * WALK, key = s1.i + "-" + s2.i;
            if (pairs.has(key) && pairs.get(key).arrive <= arrive) continue;
            pairs.set(key, { legs: [{ s: s1, tb: tb1, ta: tx, km: Math.abs(st.along - a.along), board: stopNear(s1, a.along), off: routeStops[st.j].n },
              { s: s2, tb: tb2, ta: ta2, km: Math.abs(b.along - along), board: routeStops[st.j].n, off: stopNear(s2, b.along) }], walkA: a.d, walkB: b.d, arrive, change: routeStops[st.j].n });
          }
        }
      }
      [...pairs.values()].filter((o) => o.arrive < bestDirect - 5).sort((x, y) => x.arrive - y.arrive).slice(0, 5).forEach((o) => opts.push(o));
      opts.sort((x, y) => x.arrive - y.arrive);
    }
    // drop an option when another one lets you leave later and still arrive no later (it is never the better choice)
    const keep = opts.filter((o) => !opts.some((p) => p !== o && p.arrive <= o.arrive + 0.5 && p.legs[0].tb > o.legs[0].tb + 0.5));
    return keep.filter((o) => o.legs[0].tb - now < 180).slice(0, 8);
  }
  let tripOpts = [], tripKey = "";
  const optKey = (o) => o.legs.map((l) => l.s.i).join(">");
  function tripRow(o, k, now) {
    const l0 = o.legs[0], last = o.legs[o.legs.length - 1], lab = (l) => esc(feats[l.s.i].properties._label);
    const wait = Math.max(0, Math.round(l0.tb - now)), mins = Math.round(o.arrive - now), on = optKey(o) === tripKey;
    const walk = (km) => (km < 0.06 ? "" : `walk ${fmtM(Math.round(km * 1300))}`);
    const ride = o.legs.map((l, n) => `${n ? `change at ${esc(o.change)}, wait ${Math.max(0, Math.round(l.tb - o.legs[0].ta))} min · ` : ""}${lab(l)} ${esc(feats[l.s.i].properties.origin)} → ${esc(feats[l.s.i].properties.destination)}, ${l.km.toFixed(1)} km`).join(" · ");
    return `<div class="result trip-opt${on ? " on" : ""}" data-opt="${k}" role="button" tabindex="0">
      <span class="no">${o.legs.map(lab).join(' <i class="fa-solid fa-angle-right"></i> ')}</span>
      <span class="ends"><span class="tt">${fmt(l0.tb)} → ${fmt(last.ta)}</span> <span class="near">· ${mins} min</span></span>
      <span class="meta"><b class="soon">${wait <= 1 ? "a bus due about now" : `next bus in about ${wait} min`}</b>${l0.board ? ` at ${esc(l0.board)}` : ""}${walk(o.walkA) ? ` · ${walk(o.walkA)} to it` : ""} · ${ride}${walk(o.walkB) ? ` · then ${walk(o.walkB)}` : ""}${o.legs.length === 1 && feats[l0.s.i].properties.frequency ? ` · ${esc(feats[l0.s.i].properties.frequency.toLowerCase())}` : ""}</span></div>`;
  }
  function pickOpt(k) {
    const o = tripOpts[k]; if (!o) return;
    tripKey = tripKey === optKey(o) ? "" : optKey(o);
    list.querySelectorAll(".trip-opt").forEach((el) => el.classList.toggle("on", el.dataset.opt === String(k) && !!tripKey));
    const ids = tripKey ? o.legs.map((l) => l.s.i) : tripOpts.flatMap((x) => x.legs.map((l) => l.s.i));
    matches = [...new Set(ids)]; selected = tripKey ? o.legs[0].s.i : null;
    refreshLayers(); fitTo(matches);
  }

  function update(keepView) {
    const a = qEl.value.trim(), b = mode === "trip" ? toEl.value.trim() : "";
    $("clear").hidden = !(qEl.value || toEl.value);
    const ra = routesFor(qEl, "q"), rb = mode === "trip" ? routesFor(toEl, "to") : { ids: null };
    let shown = [], msg = "", rows = "";
    tripOpts = [];
    if (mode === "trip" && a && b && ra.place && rb.place) { // a real journey: options at the clock's time
      const now = simMin;
      tripOpts = plan(ra.place.p, rb.place.p, now);
      if (tripKey && !tripOpts.some((o) => optKey(o) === tripKey)) tripKey = "";
      const when = `Leaving ${fmt(now)}${live ? " (now)" : ""}`;
      msg = tripOpts.length
        ? `<b>${when}</b> · ${tripOpts.length} way${tripOpts.length > 1 ? "s" : ""} from ${placeTxt(ra, a)} to ${placeTxt(rb, b)}<span class="head-note">Rough estimates from listed frequencies (2015–2023), not a timetable. Drag the clock below to try another time.</span>`
        : now < FIRST || now > LAST + 60
          ? `<b>${when}</b> · no buses at this hour in the simulation (6 am to 9 pm).<span class="head-note">Drag the clock below to plan another time.</span>`
          : `<b>${when}</b> · no bus links these places within a 15-minute walk, even with one change.`;
      rows = tripOpts.map((o, k) => tripRow(o, k, now)).join("");
      shown = [];
      matches = [...new Set(tripOpts.flatMap((o) => (tripKey && optKey(o) !== tripKey ? [] : o.legs.map((l) => l.s.i))))];
    } else if (mode === "trip" && a && b) { // a box we could not place: fall back to routes that name both
      const both = (x, y) => feats.filter((f) => x.ids.has(f.properties._i) && y.ids.has(f.properties._i));
      shown = both(ra, rb);
      msg = shown.length ? `${shown.length} route${shown.length > 1 ? "s" : ""} from ${placeTxt(ra, a)} to ${placeTxt(rb, b)}. Pick a place from the suggestions to see bus times.` : "No single route links both. Pick a place from the suggestions.";
    } else if (a || b) {
      const r = a ? ra : rb, t = norm(a || b);
      shown = feats.filter((f) => r.ids.has(f.properties._i));
      shown.sort((x, y) => (y.properties._label.toLowerCase() === t) - (x.properties._label.toLowerCase() === t));
      msg = `${shown.length} route${shown.length === 1 ? "" : "s"}${where(r)}`;
      if (mode === "place" && r.place) rows = `<div class="dir-links"><button type="button" data-dir="from"><i class="fa-solid fa-diamond-turn-right"></i>Directions from here</button><button type="button" data-dir="to"><i class="fa-solid fa-location-dot"></i>Directions to here</button></div>`;
    }
    const focusTo = mode === "trip" && document.activeElement === toEl;
    const sugg = focusTo ? suggestRows(toEl, "to") : suggestRows(qEl, "q") || (mode === "trip" ? suggestRows(toEl, "to") : "");
    if (!tripOpts.length) matches = shown.map((f) => f.properties._i);
    if (!keepView) selected = null;
    results.hidden = !(a || b);
    head.innerHTML = msg;
    const top = list.scrollTop;
    list.innerHTML = sugg + rows + shown.map((f) => routeRow(f.properties)).join("");
    list.scrollTop = keepView ? top : 0;
    setPins([ra.place, rb.place].filter(Boolean));
    refreshLayers();
    if (!keepView && matches.length) fitTo(matches);
  }

  function setPins(places) {
    if (!ready) return;
    map.getSource("pins").setData({ type: "FeatureCollection", features: places.map((pl) => ({ type: "Feature", geometry: { type: "Point", coordinates: [pl.p.x, pl.p.y] }, properties: { name: pl.p.alt || pl.p.n } })) });
  }

  function refreshLayers() {
    if (!ready) return;
    const any = matches.length > 0 || selected !== null;
    ["routes-hit-casing", "routes-hit"].forEach((id) => map.setFilter(id, ["in", ["get", "_i"], ["literal", matches]]));
    ["routes-sel-casing", "routes-sel"].forEach((id) => map.setFilter(id, ["==", ["get", "_i"], selected ?? -1]));
    map.setPaintProperty("routes", "line-opacity", any ? 0.35 : 1);
    busesHidden = searching();
    map.triggerRepaint();
    showClock(true);
  }

  function bbox(ids) {
    const b = [180, 90, -180, -90];
    ids.forEach((i) => {
      const g = feats[i].geometry; if (!g) return;
      (g.type === "MultiLineString" ? g.coordinates.flat() : g.coordinates).forEach(([x, y]) => { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); });
    });
    return b[0] <= b[2] ? b : null;
  }
  function pad() {
    const r = results.hidden ? null : results.getBoundingClientRect();
    const top = Math.min(innerHeight * 0.45, (r ? r.bottom : 90) + 24);
    return { top, bottom: 90, left: innerWidth > 720 ? 60 : 24, right: innerWidth > 720 ? 90 : 70 };
  }
  function fitTo(ids) {
    const b = bbox(ids);
    if (b) map.fitBounds([[b[0], b[1]], [b[2], b[3]]], { padding: pad(), maxZoom: 15, duration: 900, pitch: is3D ? 50 : 0, bearing: map.getBearing() });
  }

  function select(i) {
    selected = selected === i ? null : i;
    list.querySelectorAll(".result[data-i]").forEach((el) => el.classList.toggle("on", +el.dataset.i === selected));
    refreshLayers();
    if (selected !== null) fitTo([selected]);
  }

  function pickPlace(data, key) {
    const [n, x, y] = JSON.parse(data), p = PLACES.find((q) => q.n === n && q.x === x && q.y === y);
    if (!p) return;
    const near = nearestStop(p), el = key === "to" ? toEl : qEl;
    picked[key] = { p, near, label: labelOf(p, near) };
    el.value = picked[key].label;
    update();
    if (mode === "trip" && key === "q" && !toEl.value) toEl.focus();
  }

  list.addEventListener("click", (e) => {
    const dir = e.target.closest("[data-dir]");
    if (dir) { // "Directions from / to here": carry the place into the A -> B boxes
      const place = picked.q || resolve(qEl, "q");
      if (dir.dataset.dir === "to") { picked.to = place; toEl.value = place ? place.label : qEl.value; picked.q = null; qEl.value = ""; }
      else { picked.q = place; if (place) qEl.value = place.label; }
      setMode("trip"); return;
    }
    const el = e.target.closest(".result"); if (!el) return;
    if (el.dataset.pick) pickPlace(el.dataset.pick, el.dataset.target); else if (el.dataset.opt) pickOpt(+el.dataset.opt); else select(+el.dataset.i);
  });
  list.addEventListener("keydown", (e) => { if (e.key === "Enter") e.target.closest(".result")?.click(); });
  [qEl, toEl].forEach((el) => {
    el.addEventListener("input", () => update());
    el.addEventListener("focus", () => { if (mode === "trip" && el.value) update(true); });
    el.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { el.value = ""; update(); }
      if (e.key === "Enter") list.querySelector(".result")?.click();
    });
  });
  document.querySelectorAll(".seg button").forEach((b) => (b.onclick = () => setMode(b.dataset.mode)));
  $("clear").onclick = () => { qEl.value = toEl.value = ""; picked.q = picked.to = null; selected = null; update(); qEl.focus(); };
  $("swap").onclick = () => { [qEl.value, toEl.value] = [toEl.value, qEl.value]; [picked.q, picked.to] = [picked.to, picked.q]; update(); };

  // click on a line or stop on the map
  const popup = new maplibregl.Popup({ closeButton: false, maxWidth: "280px", offset: 10 });
  map.on("click", (e) => {
    if (!ready) return;
    if (busClick(e.point)) return; // a bus under the finger wins over the line beneath it
    const box = [[e.point.x - 6, e.point.y - 6], [e.point.x + 6, e.point.y + 6]];
    const s = settings.stops && map.queryRenderedFeatures(box, { layers: ["stops"] })[0];
    if (s) {
      const p = s.properties;
      popup.setLngLat(s.geometry.coordinates).setHTML(`<div class="pop-title">${esc(p.name)}</div><div class="pop-muted">In ${p.route_mentions} route listings</div>`).addTo(map);
      return;
    }
    const r = map.queryRenderedFeatures(box, { layers: ["routes-sel", "routes-hit", "routes"] })[0];
    if (!r) { popup.remove(); return; }
    const p = feats[r.properties._i].properties;
    popup.setLngLat(e.lngLat).setHTML(`<div class="pop-title">${esc(p._label)} · ${esc(p.origin)} → ${esc(p.destination)}</div>` +
      `<div class="pop-muted">${p.frequency ? esc(p.frequency) + " · " : ""}via ${esc(p.via || "—")}</div>`).addTo(map);
  });
  // hover cursor: at most once per frame, and never while the map is moving (this query is costly on terrain)
  let hoverPt = null;
  map.on("mousemove", (e) => {
    if (!ready || map.isMoving()) return;
    if (!hoverPt) requestAnimationFrame(() => {
      const pt = hoverPt; hoverPt = null;
      const box = [[pt.x - 5, pt.y - 5], [pt.x + 5, pt.y + 5]];
      map.getCanvas().style.cursor = map.queryRenderedFeatures(box, { layers: ["stops", "routes"] }).length ? "pointer" : "";
    });
    hoverPt = e.point;
  });


  // ---------------------------------------------------------------- hover a moving bus: aim assist + label
  // The nearest bus within reach is picked and then followed while it moves, so nobody has to chase a dot.
  // Click or tap pins the label; clicking elsewhere lets go. Its route lights up while it is shown.
  const tip = document.createElement("div");
  tip.className = "bus-tip glass"; tip.hidden = true; tip.setAttribute("role", "status"); document.body.append(tip);
  let hovered = null, pinned = false, mouse = null, lastHit = 0;
  const unmerc = (x, y) => [(x + ORIGIN[0]) * 360 - 180, (360 / Math.PI) * Math.atan(Math.exp((180 - (y + ORIGIN[1]) * 360) * RAD)) - 90];
  const tmp3 = new Float64Array(3);
  function busPoints() { // screen points of the buses shown right now
    const out = [], L = bus.list, lift = is3D ? settings.relief : 0;
    for (let j = 0; j < L.length; j += 4) {
      writeAt(L[j], L[j + 1], lift, tmp3, 0);
      const pt = map.project(unmerc(tmp3[0], tmp3[1]));
      out.push({ s: L[j], km: L[j + 1], dir: L[j + 2], d: L[j + 3], key: L[j].i + "|" + L[j + 3], x: pt.x, y: pt.y });
    }
    return out;
  }
  function nearestBus(pt, reach) {
    if (busesHidden || !demReady || !bus.list.length) return null;
    let best = null, bd = reach;
    for (const b of busPoints()) { const d = Math.hypot(b.x - pt.x, b.y - pt.y); if (d < bd) { bd = d; best = b; } }
    return best;
  }
  function showTip(b) {
    const p = feats[b.s.i].properties;
    const where = b.dir > 0 ? `heading to ${esc(p.destination)}` : b.dir < 0 ? `heading back to ${esc(p.origin)}` : `waiting at ${esc(p.destination)}`;
    const html = `<div class="tip-top"><b>${esc(p._label)}</b><span>${esc(p.origin)} → ${esc(p.destination)}</span></div>
      <div class="tip-meta">${where}${p.frequency ? " · " + esc(p.frequency.toLowerCase()) : ""} · left ${fmt(b.d)}</div>`;
    if (tip.dataset.key !== b.key) { tip.innerHTML = html; tip.dataset.key = b.key; }
    tip.style.transform = `translate(${Math.round(b.x)}px, ${Math.round(b.y)}px)`;
    tip.hidden = false;
    if (!hovered || hovered.s !== b.s) { // light up its route (only while not searching: search owns these layers)
      map.setFilter("routes-hit", ["==", ["get", "_i"], b.s.i]); map.setFilter("routes-hit-casing", ["==", ["get", "_i"], b.s.i]);
    }
    hovered = b;
    map.getCanvas().style.cursor = "pointer";
  }
  function hideTip() {
    if (!hovered) return;
    hovered = null; pinned = false; tip.hidden = true; tip.dataset.key = "";
    if (!searching()) { map.setFilter("routes-hit", ["in", ["get", "_i"], ["literal", []]]); map.setFilter("routes-hit-casing", ["in", ["get", "_i"], ["literal", []]]); }
    map.getCanvas().style.cursor = "";
  }
  function trackHover() { // every frame: keep the label on its bus, or pick a new one under a still cursor
    if (!ready) return;
    if (busesHidden) { hideTip(); return; }
    if (hovered) {
      const b = busPoints().find((x) => x.key === hovered.key);
      if (!b) { hideTip(); return; }
      if (!pinned && mouse && Math.hypot(b.x - mouse.x, b.y - mouse.y) > 34) { // let go once the cursor wanders off
        const n = nearestBus(mouse, 20); if (n) showTip(n); else hideTip(); return;
      }
      showTip(b); return;
    }
    if (mouse && !map.isMoving()) { const n = nearestBus(mouse, 20); if (n) showTip(n); }
  }
  function busClick(pt) {
    const b = nearestBus(pt, matchMedia("(pointer: coarse)").matches ? 30 : 22);
    if (!b) { if (pinned) hideTip(); return false; }
    showTip(b); pinned = true; popup.remove(); return true;
  }
  map.on("mousemove", (e) => { mouse = e.point; });
  map.busPoints = busPoints; // for checking hover from the console
  map.getCanvas().addEventListener("mouseleave", () => { mouse = null; if (!pinned) hideTip(); });

  // ---------------------------------------------------------------- map buttons
  $("zin").onclick = () => map.zoomIn();
  $("zout").onclick = () => map.zoomOut();
  $("north").onclick = () => map.easeTo({ bearing: 0, duration: 500 });
  map.on("rotate", () => { $("north-inner").style.transform = `rotate(${-map.getBearing()}deg)`; $("north-inner").style.display = "inline-block"; });
  $("tilt").onclick = () => {
    is3D = !is3D;
    $("tilt").textContent = is3D ? "2D" : "3D";
    map.setTerrain(is3D ? { source: "dem", exaggeration: settings.relief } : null);
    map.easeTo({ pitch: is3D ? START.pitch : 0, duration: 700 });
  };
  $("about-btn").onclick = () => { const a = $("about"); a.hidden = !a.hidden; $("about-btn").setAttribute("aria-expanded", String(!a.hidden)); };

  // ---------------------------------------------------------------- clock (Mangaluru time, IST = UTC+5:30)
  let live = true, playing = false, lastFrame = 0, lastRepaint = 0, lastClock = 0, lastShown = "";
  const slider = $("slider");
  const fmt = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(Math.floor(m % 60)).padStart(2, "0")}`;

  function tick(now) {
    const dt = lastFrame ? Math.min(100, now - lastFrame) : 0; lastFrame = now;
    if (live) simMin = istNow();
    else if (playing) simMin = (simMin + dt / 1000 * 2) % 1440; // 2 simulated minutes per second
    // redraw only as often as buses visibly move: every frame while playing or fading in, 4 times a second live
    const fading = demReady && now - demReadyAt < 1000;
    if (ready && !busesHidden && (playing || fading || hovered || now - lastRepaint > 250)) { map.triggerRepaint(); lastRepaint = now; }
    if (now - lastClock > 200) { lastClock = now; showClock(false); }
    if (mouse || hovered) trackHover();
    requestAnimationFrame(tick);
  }
  function showClock(force) {
    if (!ready) return;
    if (force) bus.key = "";
    if (!busesHidden && demReady) buildBuses(simMin, is3D ? settings.relief : 0);
    const label = fmt(simMin) + "|" + bus.count + "|" + live + "|" + busesHidden + "|" + demReady;
    if (label === lastShown) return;
    lastShown = label;
    $("clock").textContent = fmt(simMin);
    $("clock-note").textContent = busesHidden ? "buses hidden while searching" : !demReady ? "loading buses" : `${bus.count} buses${live ? " · now" : ""}`;
    if (document.activeElement !== slider) slider.value = Math.floor(simMin);
    if (mode === "trip" && qEl.value && toEl.value && document.activeElement !== qEl && document.activeElement !== toEl) update(true); // journey times follow the clock
    slider.style.setProperty("--fill", (simMin / 14.39).toFixed(2) + "%");
  }
  requestAnimationFrame(tick);

  function setPlaying(on) {
    playing = on;
    if (on) live = false;
    const icon = `<i class="fa-solid ${on ? "fa-pause" : "fa-play"}"></i>`;
    $("play").innerHTML = $("play-mini").innerHTML = icon;
    ["play", "play-mini"].forEach((id) => $(id).setAttribute("aria-label", on ? "Pause" : "Play the day"));
  }
  slider.addEventListener("input", () => { live = false; simMin = +slider.value; map.triggerRepaint(); showClock(true); });
  $("play").onclick = $("play-mini").onclick = () => setPlaying(!playing);
  $("now").onclick = () => { setPlaying(false); live = true; simMin = istNow(); map.triggerRepaint(); showClock(true); };
  $("time-pill").onclick = () => {
    const open = $("time-panel").hidden;
    $("time-panel").hidden = !open;
    $("timebar").classList.toggle("open", open);
    $("time-pill").setAttribute("aria-expanded", String(open));
  };

  update();
})();
