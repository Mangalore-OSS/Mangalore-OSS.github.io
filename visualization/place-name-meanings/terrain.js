/* Do names follow the ground? One row per root (or tag): every place carrying it as a faint dot, its middle
   half as a thin bar, its median as a larger dot, over the band of all places. Rows whose places sit apart
   from their own neighbours (within-area permutation, BH-adjusted q < 0.05) get the accent and their best
   threshold. Rows carry data-tag, so hovering previews them on the map and clicking filters by them. */
(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  const VARS = {
    elevation_m: { label: "Elevation", unit: "m", scale: "log", fmt: (v) => `${Math.round(v)} m`, ticks: [5, 10, 20, 50, 100, 200, 500, 1000],
      hi: "higher", lo: "lower", say: "metres above the sea, across the place (a village is an area, so its median ground)" },
    relief_m: { label: "Above its surroundings", unit: "m", scale: "sym", fmt: (v) => `${v > 0 ? "+" : ""}${Math.round(v)} m`, ticks: [-100, -50, -20, 0, 20, 50, 100],
      hi: "on rises", lo: "in hollows", say: "metres above (or below) the average ground within about 2 km: positive on a rise, negative in a valley" },
    slope_deg: { label: "Slope", unit: "°", scale: "lin", fmt: (v) => `${v.toFixed(1)}°`, ticks: [0, 2, 4, 6, 8, 10, 15],
      hi: "steeper", lo: "flatter", say: "median steepness of the ground across the place" },
    coast_km: { label: "From the sea", unit: "km", scale: "log", fmt: (v) => `${v < 10 ? v.toFixed(1) : Math.round(v)} km`, ticks: [0.5, 1, 2, 5, 10, 20, 50, 100],
      hi: "further inland", lo: "nearer the sea", say: "straight-line distance to the sea" },
    shops_per_km2: { label: "Shops nearby", unit: "/km²", scale: "log1p", fmt: (v) => `${v < 1 ? v.toFixed(2) : v.toFixed(1)} per km²`, ticks: [0, 0.1, 0.5, 1, 2, 5, 10, 20],
      hi: "busier", lo: "quieter", say: "shops and everyday amenities mapped in OpenStreetMap, per km², spread over about 2 km" }
  };

  function create(root, { terrain, tests, anova, roots }) {
    const chart = root.querySelector(".terrain-chart");
    const tip = root.querySelector(".terrain-tip");
    const sum = root.querySelector(".terrain-summary");
    const state = { v: "elevation_m", level: "root" };
    const places = terrain.filter((r) => r.geometry !== "line");
    const withAnc = (t) => t.split(".").map((_, i, a) => a.slice(0, i + 1).join("."));
    places.forEach((r) => {
      r.roots = r.root_ids.split(";").filter(Boolean);
      r.tags = new Set(r.tag_ids.split(";").filter(Boolean).flatMap(withAnc));
    });
    const all = tests.find((t) => t.level === "all");
    const kindOf = (t) => { const top = (t.level === "root" ? roots.lex.get(t.id)?.tag_id || "" : t.id).split(".")[0]; return { water: "water", land: "land", life: "land", people: "people" }[top] || "built"; };

    function scaleFor(v, w) {
      const V = VARS[v], vals = places.map((r) => +r[v]);
      const f = V.scale === "log" ? (x) => Math.log10(Math.max(x, V.ticks[0])) : V.scale === "log1p" ? (x) => Math.log10(1 + Math.max(0, x) * 10)
        : V.scale === "sym" ? (x) => Math.sign(x) * Math.log10(1 + Math.abs(x) / 5) : (x) => x;
      const lo = V.scale === "sym" ? f(V.ticks[0]) : f(Math.min(...vals, V.ticks[0])), hi = f(Math.max(V.ticks[V.ticks.length - 1], quant(vals, 0.995)));
      return (x) => ((f(x) - lo) / (hi - lo)) * w;
    }
    const quant = (a, q) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(q * s.length))]; };

    function render() {
      root.querySelectorAll("[data-tvar]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.tvar === state.v));
      root.querySelectorAll("[data-tlevel]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.tlevel === state.level));
      const v = state.v, V = VARS[v];
      const rows = tests.filter((t) => t.level === state.level && (state.level === "root" ? roots.lex.has(t.id) : true))
        .map((t) => ({ t, vals: places.filter((r) => state.level === "root" ? r.roots.includes(t.id) : r.tags.has(t.id)).map((r) => +r[v]) }))
        .filter((r) => r.vals.length >= 8)
        .sort((a, b) => +a.t[`${v}_median`] - +b.t[`${v}_median`]);
      const W = Math.max(520, chart.clientWidth), LW = W < 640 ? 110 : 170, RW = W < 640 ? 0 : 190, PW = W - LW - RW - 16, RH = 24, TOP = 34;
      const x = scaleFor(v, PW);
      chart.replaceChildren();
      const svg = el("svg", { viewBox: `0 0 ${W} ${TOP + rows.length * RH + 30}`, width: W, height: TOP + rows.length * RH + 30, role: "img", "aria-label": `${V.label} of places by ${state.level}` }, chart);
      const plot = el("g", { transform: `translate(${LW},0)` }, svg);
      // all places: middle half as a band, median as a line
      const allv = places.map((r) => +r[v]);
      const q1 = quant(allv, 0.25), q3 = quant(allv, 0.75), med = +all[`${v}_median`];
      el("rect", { x: x(q1), y: TOP - 6, width: Math.max(1, x(q3) - x(q1)), height: rows.length * RH + 6, class: "t-band" }, plot);
      el("line", { x1: x(med), x2: x(med), y1: TOP - 10, y2: TOP + rows.length * RH, class: "t-allmed" }, plot);
      const at = el("text", { x: x(med), y: TOP - 14, class: "t-axis t-allmed-label", "text-anchor": "middle" }, plot);
      at.textContent = `all places ${V.fmt(med)}`;
      V.ticks.forEach((tk) => {
        const xx = x(tk); if (xx < -1 || xx > PW + 1) return;
        el("line", { x1: xx, x2: xx, y1: TOP + rows.length * RH, y2: TOP + rows.length * RH + 5, class: "t-tick" }, plot);
        const t = el("text", { x: xx, y: TOP + rows.length * RH + 20, class: "t-axis", "text-anchor": "middle" }, plot);
        t.textContent = tk + (tk === V.ticks[V.ticks.length - 1] ? ` ${V.unit}` : "");
      });
      let seed = 1; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      rows.forEach(({ t, vals }, i) => {
        const y = TOP + i * RH + RH / 2, sig = +t[`${v}_q`] < 0.05, kind = kindOf(t);
        const tag = state.level === "root" ? "root:" + t.id : t.id;
        const g = el("g", { class: `t-row k-${kind}${sig ? " is-sig" : ""}`, "data-tag": tag, tabindex: 0, role: "button" }, svg);
        el("rect", { x: 0, y: y - RH / 2, width: W, height: RH, class: "t-hit" }, g);
        const name = el("text", { x: LW - 12, y: y + 4, class: "t-name", "text-anchor": "end" }, g);
        name.textContent = state.level === "root" ? roots.lex.get(t.id).root : t.label;
        if (state.level === "root") name.classList.add("is-root");
        const pg = el("g", { transform: `translate(${LW},0)` }, g);
        vals.forEach((val) => el("circle", { cx: x(val).toFixed(1), cy: (y + (rnd() - 0.5) * (RH - 10)).toFixed(1), r: 2, class: "t-dot" }, pg));
        const a = quant(vals, 0.25), b = quant(vals, 0.75), m = +t[`${v}_median`];
        el("line", { x1: x(a), x2: x(b), y1: y, y2: y, class: "t-iqr" }, pg);
        if (sig) {
          const cut = +t[`${v}_cut`];
          el("line", { x1: x(cut), x2: x(cut), y1: y - 8, y2: y + 8, class: "t-cut" }, pg);
        }
        el("circle", { cx: x(m), cy: y, r: 4.5, class: "t-med" }, pg);
        if (RW) {
          const r = el("text", { x: LW + PW + 16, y: y + 4, class: "t-stat" }, g);
          const side = t[`${v}_side`] === "above" ? V.hi : V.lo;
          r.textContent = sig ? `${side} · AUC ${(+t[`${v}_auc`]).toFixed(2)}` : `n ${t.n}`;
        }
        g.__t = t; g.__vals = vals;
      });
      // summary across themes
      const A = anova.tests[v];
      const sig = rows.filter((r) => +r.t[`${v}_q`] < 0.05);
      sum.innerHTML = `<b>${esc(V.label)}</b>: ${esc(V.say)}. ` +
        `Across the ${Object.keys(anova.themes).length} themes the differences are small: η² ${A.eta_squared} (ANOVA F ${A.anova_F}, on ${esc(A.anova_on)}), ε² ${A.epsilon_squared} (Kruskal–Wallis H ${A.kruskal_H}). ` +
        (sig.length ? `${sig.length} of ${rows.length} ${state.level === "root" ? "roots" : "tags"} sit apart from their own neighbours: ${sig.map((r) => `<b>${esc(state.level === "root" ? roots.lex.get(r.t.id).root : r.t.label)}</b> ${esc(r.t[`${v}_side`] === "above" ? V.hi : V.lo)}`).join(", ")}.` : `None of the ${rows.length} ${state.level === "root" ? "roots" : "tags"} sits clearly apart from its neighbours.`);
    }

    function showTip(g, e) {
      const t = g.__t, v = state.v, V = VARS[v], sig = +t[`${v}_q`] < 0.05;
      const name = state.level === "root" ? `${roots.lex.get(t.id).root}, ${roots.lex.get(t.id).gloss}` : t.label;
      tip.innerHTML = `<b>${esc(name)}</b><span>${t.n} places · median ${esc(V.fmt(+t[`${v}_median`]))} (all places ${esc(V.fmt(+all[`${v}_median`]))})</span>` +
        `<span>AUC ${(+t[`${v}_auc`]).toFixed(2)}: the chance one of its places is ${esc(V.hi)} than a place without it.</span>` +
        (sig ? `<span>Best split: ${esc(t[`${v}_side`])} ${esc(V.fmt(+t[`${v}_cut`]))}.</span>` : "") +
        `<small>Within-area permutation p ${t[`${v}_p`]}, BH q ${t[`${v}_q`]}. ${sig ? "Clearer than chance among its neighbours." : "Not clearer than chance among its neighbours."} Click to filter the map.</small>`;
      tip.hidden = false;
      const r = root.getBoundingClientRect(), gr = g.getBoundingClientRect();
      tip.style.top = gr.bottom - r.top + 6 + "px";
      tip.style.left = Math.min(Math.max(8, e.clientX - r.left - 140), r.width - 300) + "px";
    }
    chart.addEventListener("pointermove", (e) => { const g = e.target.closest(".t-row"); if (g) showTip(g, e); else tip.hidden = true; });
    chart.addEventListener("pointerleave", () => (tip.hidden = true));
    root.querySelectorAll("[data-tvar]").forEach((b) => b.addEventListener("click", () => { state.v = b.dataset.tvar; render(); }));
    root.querySelectorAll("[data-tlevel]").forEach((b) => b.addEventListener("click", () => { state.level = b.dataset.tlevel; render(); }));
    let lw = 0;
    new ResizeObserver(() => { if (Math.abs(chart.clientWidth - lw) > 20) { lw = chart.clientWidth; render(); } }).observe(chart);
    render();
    return { render };
  }

  window.PlaceTerrain = { create, VARS };
})();
