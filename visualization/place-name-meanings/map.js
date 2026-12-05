/* Map of every place with a point, every place drawn the same way: how sure a meaning is lives in the
   filters (evidence, source), not in the dot. Coloured by kind,
   over ward outlines, main roads and district borders. Zoom with the wheel, a pinch or the buttons; drag to pan.
   A ground layer can sit underneath: shaded relief, shop density, or where the picked tag's names gather.
   Linked both ways with the explorer: filters and hovers dim dots, cards highlight dots, dots select places. */
(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };

  // items: [{ id, name, kind, scope: "list" | "region", lat, lon, tip: { title, body, small } }]
  // fields: terrain/fields.json (grids + relief metadata + district outlines), optional
  function create(root, { items, context, fields, ground = "terrain/", onSelect }) {
    const svg = root.querySelector("svg");
    const tip = root.querySelector(".map-tip");
    const note = document.getElementById("map-note");
    const block = root.closest(".map-block") || root; // the switches sit in the block header, outside the map surface

    // equirectangular projection, scaled for latitude, in an arbitrary unit space
    const lat0 = 13.4, kx = Math.cos((lat0 * Math.PI) / 180), K = 10000;
    const proj = (lon, lat) => [(lon - 74.0) * kx * K, (15.0 - lat) * K];
    const grow = (b, x, y) => { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); };
    const pathOf = (pts) => pts.map(([lon, lat], i) => { const [x, y] = proj(lon, lat); return (i ? "L" : "M") + x.toFixed(0) + "," + y.toFixed(0); }).join("");

    // ---- one canvas under the SVG draws the ground, wards, roads and every dot in a single pass per frame;
    // the SVG on top keeps only district borders, the focus label and the selection ring ----
    const cv = document.createElement("canvas");
    cv.className = "map-canvas"; cv.setAttribute("aria-hidden", "true");
    root.insertBefore(cv, svg);
    const g2 = cv.getContext("2d");
    let COL = {};
    const probe = (v) => { const p = document.createElement("i"); p.style.color = `var(${v})`; root.append(p); const c = getComputedStyle(p).color; p.remove(); return c; };
    const readColours = () => { COL = { water: probe("--k-water"), land: probe("--k-land"), people: probe("--k-people"), built: probe("--k-built"), none: probe("--faded"), panel: probe("--panel"), line: probe("--line"), road: probe("--faded"), accent: probe("--map-accent") }; };
    readColours();
    new MutationObserver(() => { readColours(); heatCache.clear(); paintGround(); schedule(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    let groundMode = "plain", heatKey = null, heatCache = new Map(), groundSrc = null, groundRect = null;
    const relief = new Image();
    relief.decoding = "async";
    relief.onload = () => schedule();
    function placeImage(bbox) {
      const [x0, y0] = proj(bbox[0], bbox[3]), [x1, y1] = proj(bbox[2], bbox[1]);
      groundRect = [x0, y0, x1 - x0, y1 - y0];
    }
    // a field grid (uint8, base64) painted to a canvas: one hue, light to dark; lift uses a diverging pair around 1
    function gridURL(key, kind) {
      const id = key + "|" + kind;
      if (heatCache.has(id)) return heatCache.get(id);
      const L = fields.layers[key];
      const raw = atob(kind === "lift" ? L.lift : L.data);
      const c = document.createElement("canvas"); c.width = fields.cols; c.height = fields.rows;
      const g = c.getContext("2d"), img = g.createImageData(c.width, c.height);
      const rgb = (v) => probe(v).match(/[\d.]+/g).map(Number).slice(0, 3);
      const hot = rgb("--map-accent"), cool = rgb("--k-water");
      for (let i = 0; i < raw.length; i++) {
        const v = raw.charCodeAt(i) / 255;
        let r, gg, b, a;
        if (kind === "lift") {
          const code = raw.charCodeAt(i), lift = ((code - 1) / 254) * 4; // code 0: too few names; else 0..4, 1 = as common as anywhere
          if (code === 0) { a = 0; r = gg = b = 0; }
          else if (lift >= 1) { const t = Math.min(1, (lift - 1) / 2); [r, gg, b] = hot; a = 30 + t * 200; }
          else { const t = 1 - lift; [r, gg, b] = cool; a = t * 150; }
        } else {
          const t = Math.sqrt(v);
          [r, gg, b] = hot;
          a = t < 0.04 ? 0 : 20 + t * 200;
        }
        img.data.set([r, gg, b, a], i * 4);
      }
      g.putImageData(img, 0, 0);
      heatCache.set(id, c);
      return c;
    }
    let shopCells = null, hoverCell = null;
    const loadShops = () => { if (!shopCells) shopCells = fetch(ground + "shop_cells.json").then((r) => (r.ok ? r.json() : { cells: {} })).catch(() => ({ cells: {} })); return shopCells; };
    function paintGround() {
      root.dataset.ground = groundMode;
      if (groundMode === "shops") loadShops();
      if (box) setBox(box); // the zoom limit depends on the layer
      const legend = block.querySelector(".map-ground-legend");
      if (!fields || groundMode === "plain") { groundSrc = null; if (legend) legend.textContent = ""; schedule(); return; }
      if (groundMode === "relief") {
        placeImage(fields.relief.bbox);
        if (!relief.src) relief.src = ground + "relief.png";
        groundSrc = relief;
        if (legend) legend.textContent = "Elevation from SRTM (AWS Terrain Tiles), shaded so slopes show. Darker green is higher; the blue is the sea, deeper offshore.";
      } else {
        placeImage(fields.bbox);
        const key = groundMode === "shops" ? "shops" : (heatKey && fields.layers[heatKey] ? heatKey : "all");
        const kind = groundMode === "heat" && key !== "all" ? "lift" : "data";
        groundSrc = gridURL(key, kind);
        if (legend) legend.textContent = groundMode === "shops"
          ? `Shops and everyday amenities mapped in OpenStreetMap (${fields.layers.shops.n.toLocaleString()} points), spread over about 2 km. Mapping is far denser in towns, so empty is not always empty.`
          : key === "all"
            ? (heatKey ? `Too few names under this pick for a heat layer (15 or more needed), so this shows every name with a point, spread over about 4 km.` : "Where place names gather: every name with a point, spread over about 4 km. Pick a tag or root to see where its names are more common than usual.")
            : `${fields.layers[key].label}: orange where its names are more common than its overall share (${fields.layers[key].n} names), blue where rarer, spread over about 4 km.`;
      }
      schedule();
    }

    // ---- context: wards and roads (city), district borders (region) ----
    const wardPath = new Path2D(), roadPath = new Path2D();
    const wardBox = [Infinity, Infinity, -Infinity, -Infinity];
    (context?.features || []).forEach((f) => {
      const g = f.geometry;
      if (f.properties.layer === "ward") {
        const d = g.coordinates.map((poly) => poly.map((ring) => ring.map(([lon, lat], i) => { const [x, y] = proj(lon, lat); grow(wardBox, x, y); return (i ? "L" : "M") + x.toFixed(1) + "," + y.toFixed(1); }).join("") + "Z").join("")).join("");
        wardPath.addPath(new Path2D(d));
      } else if (g.type === "LineString") {
        roadPath.addPath(new Path2D(pathOf(g.coordinates)));
      }
    });
    const distG = el("g", { class: "map-districts" }, svg);
    const distBox = [Infinity, Infinity, -Infinity, -Infinity];
    Object.entries(fields?.districts || {}).forEach(([name, rings]) => {
      rings.forEach((r) => { r.forEach(([lon, lat]) => grow(distBox, ...proj(lon, lat))); el("path", { d: pathOf(r) + "Z", class: "map-district" }, distG); });
      const pts = rings.flat(), c = pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length], [0, 0]);
      const [x, y] = proj(c[0], c[1]);
      const t = el("text", { x, y, class: "map-district-label", "text-anchor": "middle" }, distG);
      t.textContent = name; t.__xy = [x, y];
    });

    const labelG = el("g", { class: "map-labels" }, svg);
    const dots = new Map();
    const allBox = [Infinity, Infinity, -Infinity, -Infinity];
    const placed = items.filter((it) => it.lat !== "" && it.lat != null && it.lon !== "" && it.lon != null);
    placed.forEach((it) => {
      const [x, y] = proj(Number(it.lon), Number(it.lat));
      grow(allBox, x, y);
      dots.set(it.id, { __it: it, __xy: [x, y], kind: COL[it.kind] ? it.kind : "none", region: it.scope === "region" });
    });
    const dotList = [...dots.values()].sort((a, b) => b.region - a.region); // rings first, listed dots on top
    const listedTotal = items.filter((it) => it.scope === "list").length;
    const listedPlaced = placed.filter((it) => it.scope === "list").length;
    const regionBox = allBox; // the places themselves; district borders run further inland and north than the data

    const inCity = ([x, y]) => x >= wardBox[0] && x <= wardBox[2] && y >= wardBox[1] && y <= wardBox[3];
    let view = "city", matching = null, filtered = false, autoRegion = false, selected = null, hovered = null, box = null, preview = null;
    const label = el("text", { class: "map-label", "text-anchor": "middle" }, labelG);
    const ring = el("circle", { r: 15, class: "map-ring" }, labelG);

    // ---- view box: presets, zoom and pan ----
    const aspect = () => { const r = svg.getBoundingClientRect(); return r.width && r.height ? r.width / r.height : 1.6; };
    function fit(b) {
      // fit a box to the element's aspect so zoom and pan math stays simple
      const pad = (b[2] - b[0]) * 0.04, w0 = b[2] - b[0] + 2 * pad, h0 = b[3] - b[1] + 2 * pad, cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, a = aspect();
      const w = Math.max(w0, h0 * a), h = w / a;
      return [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2];
    }
    // the floating tag tree covers the left edge of the canvas: fit content into what stays visible
    const inset = () => {
      const side = block.querySelector(".map-side");
      if (!side || block.classList.contains("tree-collapsed") || getComputedStyle(side).position !== "absolute") return 0;
      const r = svg.getBoundingClientRect();
      return r.width ? Math.min(side.offsetWidth, r.width * 0.45) / r.width : 0;
    };
    function fitIn(b) {
      const k = inset(), f = fit(b);
      if (!k) return f;
      const r = svg.getBoundingClientRect(), a = (r.width * (1 - k)) / r.height;
      const pad = (b[2] - b[0]) * 0.04, w0 = b[2] - b[0] + 2 * pad, h0 = b[3] - b[1] + 2 * pad, cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2;
      const w = Math.max(w0, h0 * a), h = w / a, full = w / (1 - k);
      return [cx + w / 2 - full, cy - h / 2, cx + w / 2, cy + h / 2];
    }
    const maxW = () => { const f = fitIn(regionBox); return (f[2] - f[0]) * 1.6; };
    // the closest zoom: a street-level view, or for elevation, no closer than its pixels stay soft
    const minW = () => {
      const base = (wardBox[2] - wardBox[0] || 1000) / 14;
      if (groundMode !== "relief" || !groundRect || !fields) return base;
      const r = svg.getBoundingClientRect();
      return Math.max(base, (groundRect[2] / fields.relief.width) * (r.width || 800) / 3);
    };
    function setBox(b) {
      const w = b[2] - b[0];
      if (w > maxW()) { const s = maxW() / w, cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2; b = [cx - (w * s) / 2, cy - ((b[3] - b[1]) * s) / 2, cx + (w * s) / 2, cy + ((b[3] - b[1]) * s) / 2]; }
      if (w < minW()) { const s = minW() / w, cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2; b = [cx - (w * s) / 2, cy - ((b[3] - b[1]) * s) / 2, cx + (w * s) / 2, cy + ((b[3] - b[1]) * s) / 2]; }
      box = b;
      svg.setAttribute("viewBox", `${box[0].toFixed(0)} ${box[1].toFixed(0)} ${(box[2] - box[0]).toFixed(0)} ${(box[3] - box[1]).toFixed(0)}`);
      schedule();
    }
    function setView(v) {
      view = v;
      setBox(fitIn(v === "city" && isFinite(wardBox[0]) ? wardBox : regionBox));
      block.querySelectorAll("[data-map-view]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.mapView === v));
    }
    function zoomAt(factor, sx, sy) {
      // sx, sy: 0..1 position inside the element that stays put
      const w = box[2] - box[0], h = box[3] - box[1];
      const px = box[0] + sx * w, py = box[1] + sy * h, nw = w / factor, nh = h / factor;
      setBox([px - sx * nw, py - sy * nh, px - sx * nw + nw, py - sy * nh + nh]);
      block.querySelectorAll("[data-map-view]").forEach((b) => b.setAttribute("aria-pressed", "false"));
    }
    svg.addEventListener("wheel", (e) => {
      // a plain wheel scrolls the page until the map has been pressed; pinch (ctrl + wheel) always zooms
      if (!e.ctrlKey && !e.metaKey && !active) { hint(); return; }
      e.preventDefault();
      const r = svg.getBoundingClientRect();
      zoomAt(Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0018)), (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
    }, { passive: false });
    // drag to pan, two fingers to pinch; a press that barely moves is still a click on a dot
    const ptrs = new Map();
    let drag = null, moved = false, active = false, hintT = 0;
    const hintEl = root.querySelector(".map-hint");
    function hint() {
      if (!hintEl) return;
      hintEl.hidden = false; clearTimeout(hintT);
      hintT = setTimeout(() => (hintEl.hidden = true), 1400);
    }
    root.addEventListener("pointerleave", () => { active = false; });
    svg.addEventListener("pointerdown", (e) => {
      active = true; if (hintEl) hintEl.hidden = true;
      ptrs.set(e.pointerId, [e.clientX, e.clientY]);
      const r = svg.getBoundingClientRect();
      drag = { box: box.slice(), r, pts: new Map(ptrs) };
      moved = false;
    });
    svg.addEventListener("pointermove", (e) => {
      if (!drag || !ptrs.has(e.pointerId)) return;
      ptrs.set(e.pointerId, [e.clientX, e.clientY]);
      const { r, box: b0 } = drag, w = b0[2] - b0[0], h = b0[3] - b0[1];
      const start = [...drag.pts.values()], now = [...ptrs.values()];
      if (now.length >= 2 && start.length >= 2) {
        const d0 = Math.hypot(start[0][0] - start[1][0], start[0][1] - start[1][1]), d1 = Math.hypot(now[0][0] - now[1][0], now[0][1] - now[1][1]);
        const m0 = [(start[0][0] + start[1][0]) / 2, (start[0][1] + start[1][1]) / 2], m1 = [(now[0][0] + now[1][0]) / 2, (now[0][1] + now[1][1]) / 2];
        const s = d0 / Math.max(1, d1), nw = w * s, nh = h * s;
        const sx = (m0[0] - r.left) / r.width, sy = (m0[1] - r.top) / r.height;
        const px = b0[0] + sx * w - ((m1[0] - m0[0]) / r.width) * nw, py = b0[1] + sy * h - ((m1[1] - m0[1]) / r.height) * nh;
        setBox([px - sx * nw, py - sy * nh, px - sx * nw + nw, py - sy * nh + nh]);
        moved = true;
      } else {
        const dx = e.clientX - start[0][0], dy = e.clientY - start[0][1];
        if (!moved && Math.hypot(dx, dy) < 5) return;
        if (!moved) { svg.setPointerCapture(e.pointerId); root.classList.add("is-panning"); tip.hidden = true; }
        moved = true;
        const ox = (dx / r.width) * w, oy = (dy / r.height) * h;
        setBox([b0[0] - ox, b0[1] - oy, b0[2] - ox, b0[3] - oy]);
      }
      block.querySelectorAll("[data-map-view]").forEach((b) => b.setAttribute("aria-pressed", "false"));
    });
    const endPtr = (e) => {
      ptrs.delete(e.pointerId);
      root.classList.remove("is-panning");
      drag = ptrs.size ? { box: box.slice(), r: svg.getBoundingClientRect(), pts: new Map(ptrs) } : null;
    };
    svg.addEventListener("pointerup", endPtr);
    svg.addEventListener("pointercancel", endPtr);
    root.querySelectorAll("[data-zoom]").forEach((b) => b.addEventListener("click", () => {
      if (b.dataset.zoom === "reset") { autoRegion = false; setView(view === "city" ? "city" : "region"); }
      else zoomAt(b.dataset.zoom === "in" ? 1.6 : 1 / 1.6, 0.5, 0.5);
    }));
    root.addEventListener("keydown", (e) => {
      if (e.target.closest("input, select")) return;
      if (e.key === "+" || e.key === "=") { e.preventDefault(); zoomAt(1.4, 0.5, 0.5); }
      if (e.key === "-" || e.key === "_") { e.preventDefault(); zoomAt(1 / 1.4, 0.5, 0.5); }
    });

    // keep dot and label size constant on screen whatever the zoom
    const unit = () => { const r = svg.getBoundingClientRect(); return r.width ? (box[2] - box[0]) / r.width : 1; };
    const inView = ([x, y]) => x >= box[0] && x <= box[2] && y >= box[1] && y <= box[3];
    let raf = 0;
    const schedule = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; paint(); }); };

    // Paint touches as little as it can: sizes come from CSS through --u, so a zoom frame writes one variable;
    // dim classes change only when the matching set changes; only the hovered and selected dots change size.
    let districtEls = null, dpr = 1;
    function sizeCanvas() {
      const r = svg.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    }
    function draw(u, set) {
      sizeCanvas();
      const W = cv.width, H = cv.height, bw = box[2] - box[0], bh = box[3] - box[1];
      g2.setTransform(1, 0, 0, 1, 0, 0);
      g2.clearRect(0, 0, W, H);
      g2.setTransform(W / bw, 0, 0, H / bh, (-box[0] * W) / bw, (-box[1] * H) / bh);
      if (groundSrc && groundRect && (groundSrc.width || groundSrc.naturalWidth)) {
        g2.globalAlpha = groundMode === "relief" ? (document.documentElement.dataset.theme === "dark" ? 0.55 : 0.82) : 0.9;
        g2.imageSmoothingEnabled = true;
        g2.drawImage(groundSrc, ...groundRect);
        g2.globalAlpha = 1;
      }
      const wide = root.classList.contains("is-wide");
      g2.lineJoin = "round"; g2.lineCap = "round";
      g2.strokeStyle = COL.line; g2.lineWidth = 0.8 * u; g2.stroke(wardPath);
      g2.globalAlpha = 0.55; g2.strokeStyle = COL.road; g2.lineWidth = 1.1 * u; g2.stroke(roadPath); g2.globalAlpha = 1;
      // dots, batched by style: one path per kind and state, so a frame is a handful of fills
      // three looks by zoom: far out, small plain dots (outlines would merge into white blobs); middle, a hairline
      // outline; close in, bigger dots with a clear outline so neighbours stay apart
      const zf = bw / (regionBox[2] - regionBox[0]);
      const look = zf > 0.6 ? { r: 2.1, line: 0, a: 0.9 } : zf > 0.35 ? { r: 3.0, line: 0.7, a: 1 } : { r: 4.6, line: 1.2, a: 1 };
      const rR = look.r * u, rL = rR, TAU = Math.PI * 2;
      const batches = new Map();
      for (const d of dotList) {
        const [x, y] = d.__xy;
        if (x < box[0] - 20 * u || x > box[2] + 20 * u || y < box[1] - 20 * u || y > box[3] + 20 * u) continue;
        const dim = set && !set.has(d.__it.id);
        const key = (d.region ? "r" : "l") + (dim ? "d" : "") + d.kind;
        let p = batches.get(key); if (!p) batches.set(key, (p = new Path2D()));
        const r = d.region ? rR : rL;
        p.moveTo(x + r, y); p.arc(x, y, r, 0, TAU);
      }
      const dimA = preview ? 0.06 : 0.12;
      ["r", "l"].forEach((kind) => [true, false].forEach((dim) => Object.keys(COL).forEach((k) => {
        const p = batches.get(kind + (dim ? "d" : "") + k); if (!p) return;
        g2.globalAlpha = dim ? dimA : look.a;
        g2.fillStyle = COL[k]; g2.fill(p);
        if (look.line && !dim) { g2.strokeStyle = COL.panel; g2.lineWidth = look.line * u; g2.stroke(p); }
      })));
      g2.globalAlpha = 1;
      [dots.get(hovered), dots.get(selected)].filter(Boolean).forEach((d) => {
        const [x, y] = d.__xy, r = 7.5 * u;
        g2.beginPath(); g2.arc(x, y, r, 0, TAU);
        g2.fillStyle = COL[d.kind]; g2.fill(); g2.strokeStyle = COL.panel; g2.lineWidth = 2 * u; g2.stroke();
      });
      // the shop square under the pointer: the patch the hover card is counting
      if (hoverCell && groundMode === "shops") {
        g2.strokeStyle = COL.accent; g2.lineWidth = 1.6 * u; g2.setLineDash([4 * u, 3 * u]);
        g2.strokeRect(...hoverCell); g2.setLineDash([]);
      }
    }
    function paint() {
      if (!box) return;
      const u = unit();
      svg.style.setProperty("--u", u.toFixed(5));
      const set = preview || matching;
      root.classList.toggle("is-wide", !inCity([(box[0] + box[2]) / 2, (box[1] + box[3]) / 2]) || (box[2] - box[0]) > (wardBox[2] - wardBox[0]) * 2);
      draw(u, set);
      let shownList = 0, shownRegion = 0, outside = 0;
      for (const d of dotList) {
        if (set && !set.has(d.__it.id)) continue;
        if (!inView(d.__xy)) outside++; else if (d.region) shownRegion++; else shownList++;
      }
      const focus = dots.get(hovered) || dots.get(selected);
      if (focus && inView(focus.__xy)) {
        const [x, y] = focus.__xy;
        label.textContent = focus.__it.name;
        label.setAttribute("x", x); label.setAttribute("y", y - 18 * u);
        label.style.fontSize = 15 * u + "px";
        label.style.display = "";
      } else label.style.display = "none";
      const sel = dots.get(selected);
      if (sel && inView(sel.__xy)) { ring.setAttribute("cx", sel.__xy[0]); ring.setAttribute("cy", sel.__xy[1]); ring.setAttribute("r", 14 * u); ring.style.strokeWidth = 2 * u + "px"; ring.style.display = ""; }
      else ring.style.display = "none";
      districtEls = districtEls || [...root.querySelectorAll(".map-district")];
      districtEls.forEach((r) => (r.style.strokeDasharray = `${6 * u} ${5 * u}`));
      root.classList.toggle("is-previewing", !!preview);
      note.textContent = `${preview ? "Previewing: " : ""}${(shownList + shownRegion).toLocaleString()} place${shownList + shownRegion === 1 ? "" : "s"} in this view (${shownList} from the community list, ${shownRegion.toLocaleString()} from OpenStreetMap)` +
        (outside ? `; ${outside.toLocaleString()} more outside it` : "") +
        `. Every place is drawn the same way; filter by source or evidence to see how sure a meaning is. ${listedTotal - listedPlaced} listed names have no point yet.`;
    }

    function placeTip(px, py) {
      const r = root.getBoundingClientRect();
      let x = px + 14, y = py - 10;
      if (x + tip.offsetWidth > r.width - 8) x = px - tip.offsetWidth - 14;
      tip.style.left = Math.max(8, x) + "px";
      tip.style.top = Math.max(8, Math.min(y, r.height - tip.offsetHeight - 8)) + "px";
    }
    // the shop layer under the pointer: the smoothed density, and what OpenStreetMap maps in that 2 km square
    function showShopTip(e) {
      const L = fields?.layers?.shops; if (!L || !shopCells) return false;
      const sr = svg.getBoundingClientRect(), rr = root.getBoundingClientRect();
      const wx = box[0] + ((e.clientX - sr.left) / sr.width) * (box[2] - box[0]), wy = box[1] + ((e.clientY - sr.top) / sr.height) * (box[3] - box[1]);
      const lon = wx / (kx * K) + 74.0, lat = 15.0 - wy / K;
      const [W0, S0, E0, N0] = fields.bbox, G = fields.grid;
      if (lon < W0 || lon > E0 || lat < S0 || lat > N0) { hoverCell = null; tip.hidden = true; schedule(); return true; }
      const row = Math.floor((N0 - lat) / G), col = Math.floor((lon - W0) / G), i = row * fields.cols + col;
      const raw = (L.__raw = L.__raw || atob(L.data)).charCodeAt(i) / 255;
      const perKm = Math.expm1(raw * Math.log1p(L.max));
      const [a, b] = proj(W0 + col * G, N0 - row * G), [c2, d2] = proj(W0 + (col + 1) * G, N0 - (row + 1) * G);
      hoverCell = [a, b, c2 - a, d2 - b]; schedule();
      Promise.resolve(shopCells).then((sc) => {
        const cell = sc.cells?.[String(i)];
        tip.replaceChildren();
        const add = (tag, cls, text) => { const x = document.createElement(tag); if (cls) x.className = cls; x.textContent = text; tip.append(x); return x; };
        add("b", "", perKm >= 0.95 ? `About ${perKm < 10 ? perKm.toFixed(1) : Math.round(perKm)} shops and amenities per km²` : "Almost no shops mapped here");
        add("span", "tip-meta", `${lat.toFixed(2)}° N, ${lon.toFixed(2)}° E · the dashed square is about 2 × 2 km`);
        if (cell) {
          const kinds = cell[1].split("|").filter(Boolean).map((k) => k.replace(":", " "));
          add("span", "", `In this square: ${cell[0]} mapped${kinds.length ? ", mostly " + kinds.join(", ") : ""}.`);
          if (cell[2]) add("span", "tip-cut", "For example: " + cell[2].split("|").join(" · "));
        } else add("span", "", "Nothing mapped inside this square itself.");
        const sm = document.createElement("small");
        sm.textContent = "Counted from OpenStreetMap shops and everyday amenities (worship, schools, banks, food…). The colour spreads each square’s count over about 2 km, so a square can glow from a busy neighbour. Towns are mapped far more fully than villages.";
        tip.append(sm);
        tip.hidden = false;
        placeTip(e.clientX - rr.left, e.clientY - rr.top);
      });
      return true;
    }
    function showTip(c) {
      const t = c.__it.tip || {};
      tip.replaceChildren();
      const b = document.createElement("b"); b.textContent = t.title || c.__it.name;
      tip.append(b);
      const add = (tag, cls, text, parent = tip) => { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = text; parent.append(e); return e; };
      if (t.script) b.append(Object.assign(document.createElement("i"), { className: "tip-script", textContent: " " + t.script }));
      if (t.meta) add("span", "tip-meta", t.meta);
      if (t.body) add("span", "", t.body);
      (t.codes || []).forEach((c) => {
        const row = add("span", "tip-code" + (c.kind ? " k-" + c.kind : ""), "");
        add("em", "tip-stem", c.stem, row);
        add("span", "tip-gloss", ` → ${c.root}: ${c.gloss}`, row);
        add("span", "tip-path", `${c.path} · ${c.conf} confidence · ${c.src}${c.lang ? " · " + c.lang : ""}`, row);
      });
      if (t.cut) add("span", "tip-cut", "Computer’s cut: " + t.cut);
      if (t.small) { const s = document.createElement("small"); s.textContent = t.small; tip.append(s); }
      tip.hidden = false;
      const r = root.getBoundingClientRect(), sr = svg.getBoundingClientRect();
      const px = sr.left - r.left + ((c.__xy[0] - box[0]) / (box[2] - box[0])) * sr.width, py = sr.top - r.top + ((c.__xy[1] - box[1]) / (box[3] - box[1])) * sr.height;
      let x = px + 14, y = py - 10;
      if (x + tip.offsetWidth > r.width - 8) x = px - tip.offsetWidth - 14;
      tip.style.left = Math.max(8, x) + "px";
      tip.style.top = Math.max(8, Math.min(y, r.height - tip.offsetHeight - 8)) + "px";
    }

    // hit test: the nearest dot within a few pixels, listed dots before rings
    function dotAt(e) {
      const sr = svg.getBoundingClientRect(), u = unit();
      const wx = box[0] + ((e.clientX - sr.left) / sr.width) * (box[2] - box[0]), wy = box[1] + ((e.clientY - sr.top) / sr.height) * (box[3] - box[1]);
      let best = null, bd = Infinity;
      for (const d of dotList) {
        const dx = d.__xy[0] - wx, dy = d.__xy[1] - wy, dd = dx * dx + dy * dy, lim = (8 * u) ** 2;
        if (dd > lim) continue;
        const score = dd;
        if (score < bd) { bd = score; best = d; }
      }
      return best;
    }
    svg.addEventListener("pointermove", (e) => {
      if (drag && moved) return;
      const d = dotAt(e), id = d ? d.__it.id : null;
      svg.style.cursor = d ? "pointer" : "";
      if (!d && groundMode === "shops") { if (hovered) { hovered = null; } showShopTip(e); return; }
      if (hoverCell) { hoverCell = null; schedule(); }
      if (id === hovered) return;
      hovered = id; schedule();
      if (d) showTip(d); else tip.hidden = true;
    });
    svg.addEventListener("pointerleave", () => { hoverCell = null; if (hovered) hovered = null; tip.hidden = true; schedule(); });
    // a hover tip stays with the pointer, not the page: scrolling clears it
    window.addEventListener("scroll", () => { if (tip.hidden && !hovered && !hoverCell) return; hoverCell = null; hovered = null; tip.hidden = true; schedule(); }, { passive: true });
    svg.addEventListener("click", (e) => { if (moved) return; const d = dotAt(e); if (d) onSelect(d.__it.id); });
    block.querySelectorAll("[data-map-view]").forEach((b) => b.addEventListener("click", () => { autoRegion = false; setView(b.dataset.mapView); }));
    block.querySelectorAll("[data-ground]").forEach((b) => {
      if (!fields && b.dataset.ground !== "plain") b.hidden = true;
      b.addEventListener("click", () => {
        groundMode = b.dataset.ground;
        block.querySelectorAll("[data-ground]").forEach((x) => x.setAttribute("aria-pressed", x === b));
        if (groundMode !== "plain" && view === "city" && groundMode !== "relief") setView("region");
        paintGround();
      });
    });
    let lastW = 0;
    new ResizeObserver(() => { const w = svg.getBoundingClientRect().width; if (w && Math.abs(w - lastW) > 2) { lastW = w; box ? setBox(fit(box)) : null; } else schedule(); }).observe(svg);
    setView("city");
    paintGround();
    // the tree folding or unfolding changes what is visible: re-frame the current view
    block.addEventListener("mapinset", () => { if (view) setView(view); });

    return {
      // ids: places that pass the filters; isFiltered: whether any filter or search is on
      update(ids, sel, isFiltered) {
        matching = ids; selected = sel; filtered = isFiltered;
        // zoom out by itself when most matching places lie outside the city, and come back when filters clear
        const hits = [...ids].map((id) => dots.get(id)).filter(Boolean);
        const out = hits.filter((c) => !inCity(c.__xy)).length;
        if (filtered && hits.length && out > hits.length / 2 && view === "city") { autoRegion = true; setView("region"); }
        else if (autoRegion && !filtered) { autoRegion = false; setView("city"); }
        else schedule();
      },
      // the tag or root whose names the heat layer shows ("tag:water", "root:adka"), or null for all names
      heat(key) { heatKey = key; if (groundMode === "heat") paintGround(); },
      // hover preview: dim everything except these ids until preview(null)
      preview(ids) { preview = ids; schedule(); },
      highlight(id) {
        hovered = id;
        paint();
        const c = dots.get(id);
        if (c && inView(c.__xy)) showTip(c); else tip.hidden = true;
      },
      has: (id) => dots.has(id)
    };
  }

  window.PlaceMap = { create };
})();
