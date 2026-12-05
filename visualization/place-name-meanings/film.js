/* Place-name meanings: a scroll-driven explainer film.
   Scrolling through #film moves the timeline; the play button advances it and scrolls in step.
   Choreography engine adapted from the explainer template (show / pose / dim / tick by beat). */
(function () {
  "use strict";

  /* ================= toolkit ================= */
  const NS = "http://www.w3.org/2000/svg";
  const STY = new Set(["fill", "stroke", "opacity", "stroke-width", "font-size", "font-weight", "letter-spacing", "stroke-dasharray", "stroke-dashoffset", "stroke-linecap", "text-anchor", "pointer-events"]);
  const PX = new Set(["stroke-width", "font-size", "letter-spacing"]);
  function S(tag, a, p) {
    const e = document.createElementNS(NS, tag);
    if (a) for (const k in a) {
      const v = a[k];
      if (v == null) continue;
      if (k === "text") e.textContent = v;
      else if (k === "cls") e.setAttribute("class", v);
      else if (STY.has(k)) e.style.setProperty(k, (typeof v === "number" && PX.has(k)) ? v + "px" : String(v));
      else e.setAttribute(k, v);
    }
    if (p) p.appendChild(e);
    return e;
  }
  const C = {
    ink: "var(--film-ink)", mut: "var(--film-ink2)", dim: "var(--film-ink3)", line: "var(--film-line)",
    card: "var(--film-card)", acc: "var(--film-accent)", soft: "var(--film-accent-soft)",
    water: "var(--k-water)", land: "var(--k-land)", people: "var(--k-people)", built: "var(--k-built)"
  };
  const Gp = (p) => S("g", {}, p);
  function T(p, x, y, s, o = {}) {
    // upright screens frame scenes closer but still smaller than a wide one, so the smallest labels grow a little
    return S("text", { x, y, text: s, "font-size": PH ? Math.max(o.size || 24, 25) : o.size || 24, "font-weight": o.w || 600, fill: o.fill || C.ink, "text-anchor": o.anchor || "middle", cls: "t-" + (o.f || "b") + " mid" + (o.cls ? " " + o.cls : "") }, p);
  }
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const eo = (x) => 1 - Math.pow(1 - clamp(x), 3);
  const eio = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const lerp = (a, b, k) => a + (b - a) * k;
  function hot(el, title, body, extra = {}) { el.classList.add("hot"); el.__info = { title, body, ...extra }; return el; }
  function fbtn(p, x, y, w, h, label, fn) {
    const g = S("g", { cls: "fbtn", transform: `translate(${x},${y})` }, p);
    S("rect", { width: w, height: h, rx: h / 2 }, g);
    T(g, w / 2, h / 2, label, { size: 22 });
    g.addEventListener("click", (e) => { e.stopPropagation(); fn(); });
    g.on = (v) => g.classList.toggle("on", !!v);
    return g;
  }

  /* ================= choreography engine ================= */
  const TITLE = 2.6;
  function makeA(s) {
    const reg = [], ticks = [];
    const bt = (b) => { if (b === Infinity) return 1e9; if (typeof b === "object") return b.s; const i = Math.floor(b), f = b - i; if (i >= s.bs.length) return s.dur; if (i < 0) return 0; return s.bs[i] + f * s.bd[i]; };
    const entry = (el) => { let r = reg.find((q) => q.el === el); if (!r) { r = { el, from: -1, to: Infinity, o: {} }; reg.push(r); } return r; };
    const A = {
      st: {}, bt,
      show(el, from, to = Infinity, o = {}) { const r = entry(el); r.from = from; r.to = to; r.o = o; return el; },
      pose(el, kf, d = 1.1) { const r = entry(el); r.kf = kf; r.kd = d; return el; },
      dim(el, kf) { const r = entry(el); r.dk = kf; return el; },
      tick(fn) { ticks.push(fn); },
      bi(t) { let k = -1; while (k + 1 < s.bs.length && t >= s.bs[k + 1]) k++; return k; },
      run(t) {
        for (const r of reg) {
          const o = r.o; let k = 1, ex = 1;
          if (r.from !== -1) k = eo((t - bt(r.from) - (o.delay || 0)) / (o.d || 0.9));
          if (r.to !== Infinity) ex = 1 - eo((t - bt(r.to) - (o.outDelay || 0)) / (o.out || 0.55));
          let x = 0, y = 0, sc = 1;
          if (r.kf) { let cur = r.kf[0].slice(1); for (let i = 1; i < r.kf.length; i++) { const [b, ...v] = r.kf[i]; const p = eio((t - bt(b)) / r.kd); if (p <= 0) break; cur = cur.map((c, j) => lerp(c, v[j] ?? c, p)); } x = cur[0]; y = cur[1]; sc = cur[2] ?? 1; }
          let dv = 1;
          if (r.dk) { dv = r.dk[0][1]; for (let i = 1; i < r.dk.length; i++) { const p = eo((t - bt(r.dk[i][0])) / 0.7); if (p <= 0) break; dv = lerp(dv, r.dk[i][1], p); } }
          const rise = o.rise ?? 18;
          r.el.setAttribute("transform", `translate(${x.toFixed(2)},${(y + (1 - k) * rise - (1 - ex) * 8).toFixed(2)})${sc !== 1 ? " scale(" + sc.toFixed(4) + ")" : ""}`);
          const op = k * ex * dv;
          r.el.style.opacity = op.toFixed(3);
          r.el.style.pointerEvents = op < 0.2 ? "none" : "";
          r.el.style.display = op < 0.003 ? "none" : "";
        }
        for (const f of ticks) f(t);
      }
    };
    return A;
  }
  function pulse(p, A, x, y, from, to, col) {
    const g = Gp(p);
    const c = S("circle", { cx: x, cy: y, r: 10, fill: "none", stroke: col || C.acc, "stroke-width": 2 }, g);
    A.show(g, from, to, { rise: 0 });
    A.tick((t) => { const u = (t * 0.6) % 1; c.setAttribute("r", (14 + u * 40).toFixed(1)); c.style.opacity = ((1 - u) * 0.8).toFixed(2); });
    return g;
  }
  // scale an element in place around (cx, cy): returns the pose [x, y, s]
  const around = (cx, cy, tx, ty, s) => [tx - cx * s, ty - cy * s, s];

  /* ================= data-derived facts ================= */
  const KINDS = ["water", "land", "people", "built"];
  const KIND_NAME = { water: "water", land: "land", people: "people & gods", built: "built & named" };
  const RULES = [
    ["built", /\broad\b|circle|colony|theatre|church|hostel|school|mosque|newspaper|pumping|statebank|mission|junction|shop|battery/i],
    ["people", /tribe|communit|family|king|monk|priest|britisher|firangi|freedom|guru|sisters|mother mary|appana|morgan|lee morris|muller|mahaveer|goddess|naga|nandi|chariot|people/i],
    ["water", /river|water|pond|kere|\bwell\b|island|lake|\bport\b|dock|confluence|inlet|shore|kula|baavi/i],
    ["land", /hill|field|forest|grove|tree|valley|plateau|ground|rock|soil|dry|land|green|paddy|sand|gravel|stone|quarry|elevated|bamboo|peak|scenic/i]
  ];
  const kindOf = (p) => (RULES.find(([, re]) => re.test(p.place_name + " " + p.meaning_or_origin)) || ["built"])[0];

  let D = null;
  const chapters = [], scenes = [];
  const chapter = (name) => chapters.push({ name, scenes: [] });
  const scene = (def) => { def.ch = chapters.length - 1; chapters[def.ch].scenes.push(scenes.length); scenes.push(def); };

  // PH: the stage is taller than wide (a phone held upright). Scenes lay out in a column then, so the camera can frame them big.
  let PH = false;
  const ph = (wide, tall) => (PH ? tall : wide);
  function gridPos(i, n) {
    const big = n > 300, cols = big ? (PH ? 32 : 64) : PH ? 10 : 18, rows = Math.ceil(n / cols), sp = big ? 17 : 56;
    const c = i % cols, r = Math.floor(i / cols);
    return [800 + (c - (cols - 1) / 2) * sp, 430 + (r - (rows - 1) / 2) * sp];
  }
  const CLUSTER_X = { water: 290, land: 630, people: 970, built: 1310 };
  // upright: the four piles sit two by two
  const CLUSTER_PH = { water: [600, 300], land: [1000, 300], people: [600, 900], built: [1000, 900] };
  const clusterAt = (k) => (PH ? CLUSTER_PH[k] : [CLUSTER_X[k], 400]);
  function clusterPos(p) {
    // piles of every coded name: a sunflower spiral per kind; the city's listed names sit at each centre
    const k = p.kindIndex, a = k * 2.39996, r = 6.4 * Math.sqrt(k + 0.6), [cx, cy] = clusterAt(p.kind);
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  }
  function srcInfo(id) {
    const s = D.sources.find((q) => q.source_id === id);
    return s ? { src: s.source_title, href: s.source_url } : {};
  }
  function dots(g, list, r = 10) {
    return list.map((p) => {
      const c = S("circle", { r, cx: 0, cy: 0, fill: C.dim }, g);
      hot(c, p.place_name, p.meaning_or_origin, p.src || srcInfo(p.primary_source_id));
      return c;
    });
  }
  // move each dot through a list of layouts, one per beat, with a small stagger so they flow
  function flow(A, list, els, steps, stagger = 0.006) {
    return (t) => list.forEach((p, i) => {
      let [x, y] = steps[0][1](p, i);
      for (let s = 1; s < steps.length; s++) {
        const q = eio((t - A.bt(steps[s][0]) - i * stagger) / 1.3);
        if (q <= 0) break;
        const [nx, ny] = steps[s][1](p, i);
        x = lerp(x, nx, q); y = lerp(y, ny, q);
      }
      els[i].setAttribute("cx", x.toFixed(1));
      els[i].setAttribute("cy", y.toFixed(1));
    });
  }

  function defineScenes() {
    const byName = (n) => D.places.find((p) => p.place_name === n) || { place_name: n, meaning_or_origin: "" };
    const count = {};
    KINDS.forEach((k) => (count[k] = D.all.filter((p) => p.kind === k).length));

    /* Structure follows ExplainerKitJS design rules: a concrete hook in the first seconds with no title
       card or caveat, an open loop planted by 25% (Kudla's two stories), river cues planted in disguise,
       the reveal past the midpoint, the caveat as the turn rather than a hedge, and a ring back to the
       opening name. Every number is counted from the CSVs. */
    const primary = D.sources.find((s) => s.source_status === "primary_source") || D.sources[0];
    const others = D.sources.filter((s) => s !== primary && s.subreddit); // Reddit threads only; blog sources are not "threads"
    const P = [primary.source_id];
    const nameGroup = (g, A, name, short, col, x, y, size, from, o = {}) => {
      const w = Gp(g);
      const nm = T(w, x, y, name, { size, f: "d", w: 700 });
      const p = byName(name);
      hot(nm, name, p.meaning_or_origin, srcInfo(p.primary_source_id));
      const m = T(w, x, y + size * 0.95, short, { size: Math.max(26, size * 0.38), fill: col, w: 700 });
      A.show(w, from, o.to ?? Infinity, { delay: o.delay || 0, d: o.d });
      return { w, nm, m };
    };

    /* ---------- 1 · hook: no title, the surprise is on screen at the first frame ---------- */
    chapter("A pump, a tiger, an island");
    scene({
      label: "A pump, a tiger, an island",
      cite: P,
      beats: [
        "Pumpwell is named after a «built|water pumping station» that once stood there. Literally.",
        "Pilikula means «water|tiger’s pond». Kudroli means «water|village on an island».",
        "So a place name is often a tiny description of the place: a «acc|machine», a «acc|tiger», an «acc|island».",
        "Most names along this coast work like that, in the city and in thousands of villages around it. Let’s learn to read them."
      ],
      build(g, A) {
        const pw = nameGroup(g, A, "Pumpwell", "water pumping station", C.built, 800, 380, 112, { s: -1 }, { to: 3 });
        A.pose(pw.w, [[0, 0, 0, 1], [1, ...around(800, 380, ...ph([1220, 400], [800, 700]), 0.64)]]);
        A.dim(pw.w, [[0, 1], [1, 0.4], [2, 1]]);
        nameGroup(g, A, "Pilikula", "tiger’s pond", C.water, ph(380, 800), ph(400, 140), 72, 1, { to: 3 });
        nameGroup(g, A, "Kudroli", "village on an island", C.water, 800, ph(400, 420), 72, 1, { to: 3, delay: 0.9 });
        [["machine", 1220, 830], ["tiger", 380, 270], ["island", 800, 550]].forEach(([w, x, y], i) => A.show(T(g, ph(x, 800), ph(560, y), w, { size: 28, fill: C.acc, w: 800 }), 2, 3, { delay: i * 0.3 }));
      }
    });

    /* ---------- the city's names: every coded name sorted into piles, then the city map, one kind at a time.
       Defined here, added after the pieces and the tag tree, since the piles are made of those pieces ---------- */
    const cityScenes = () => {
    chapter("What names remember");
    scene({
      title: "What do | names remember?",
      cite: P,
      beats: [
        `Each dot is a place name with at least one word we understand: ${D.all.length.toLocaleString()} of them. For some, people who live there explained the meaning. For the rest, we worked it out from the words in the name.`,
        "Now sort every name by what its words are about. Four piles appear.",
        `${count.water.toLocaleString()} names are about «water»: rivers, wells, ponds and islands.`,
        `${count.land.toLocaleString()} are about the «land», like hills, fields and rocks. ${count.people.toLocaleString()} are about the «people» or gods who lived there.`,
        `And ${count.built.toLocaleString()} are about things people «built», like markets, forts and pumps. Pumpwell is in this pile.`,
        "Hover over a pile to see the names in it. Click a pile to keep it highlighted."
      ],
      build(g, A) {
        const st = A.st;
        const list = D.all;
        // the count sits above the grid, never on it
        const gTop = Math.min(...[0, list.length - 1].map((i) => gridPos(i, list.length)[1]));
        const num = T(g, 800, gTop - 90, list.length.toLocaleString(), { size: 110, f: "d", w: 700 });
        A.show(num, 0, 1, { d: 0.7, rise: 30 });
        const dg = Gp(g); A.show(dg, 0, Infinity, { rise: 0 });
        const els = dots(dg, list, 4);
        A.tick(flow(A, list, els, [[0, (p, i) => gridPos(i, list.length)], [1, (p) => clusterPos(p)]]));
        const focusAt = { 2: ["water"], 3: ["land", "people"], 4: ["built"] };
        const labels = {}, examples = {};
        KINDS.forEach((k, ki) => {
          const lg = Gp(g);
          const [lx, cy] = clusterAt(k), ly = cy + Math.max(0, 6.4 * Math.sqrt(count[k]) - 110); // labels clear the pile, however big
          T(lg, lx, ly + 160, count[k].toLocaleString(), { size: 54, f: "d", w: 700, fill: C[k] });
          T(lg, lx, ly + 210, KIND_NAME[k], { size: 24, fill: C.mut });
          S("rect", { x: lx - 110, y: ly + 120, width: 220, height: 115, rx: 18, fill: "transparent" }, lg);
          hot(lg, KIND_NAME[k], `${count[k].toLocaleString()} names. The city's listed names are sorted by the words of their meaning, the rest by the first piece in their name we can read. Click to keep this pile in focus.`);
          lg.classList.add("keep");
          lg.addEventListener("pointerenter", () => { st.hover = k; });
          lg.addEventListener("pointerleave", () => { if (st.hover === k) st.hover = null; });
          lg.addEventListener("click", (e) => { e.stopPropagation(); st.focus = st.focus === k ? "none" : k; st.touched = true; });
          A.show(lg, 1, Infinity, { delay: 2.1 + ki * 0.12 });
          labels[k] = lg;
          const ex = Gp(g);
          list.filter((p) => p.kind === k).slice(0, 5).forEach((p, j) => T(ex, lx, ly + 270 + j * 34, p.place_name, { size: 21, fill: C.mut, w: 700 }));
          ex.style.transition = "opacity .4s ease";
          examples[k] = ex;
        });
        const pIdx = list.findIndex((p) => p.place_name === "Pumpwell");
        // label above the pile with a leader to its dot, so it never sits on other dots
        const pTagG = Gp(g);
        const [bx, by] = clusterAt("built");
        const top = by - 6.4 * Math.sqrt(count.built) - 30;
        const pTag = T(pTagG, bx, top - 18, "Pumpwell", { size: 24, fill: C.acc, w: 800 });
        const pLead = S("line", { x1: bx, y1: top, x2: bx, y2: top + 20, stroke: C.acc, "stroke-width": 2, "stroke-linecap": "round" }, pTagG);
        A.show(pTagG, 4, 5, { delay: 0.6, rise: 0 });
        let lastKey = "";
        A.tick((t) => {
          const b = A.bi(t);
          const colored = eo((t - A.bt(1) - 0.4) / 1);
          const scripted = st.focus ? (st.focus === "none" ? null : [st.focus]) : (focusAt[b] || null);
          const f = st.hover ? [st.hover] : scripted;
          if (pIdx >= 0) { pLead.setAttribute("x2", els[pIdx].getAttribute("cx")); pLead.setAttribute("y2", Number(els[pIdx].getAttribute("cy")) - 10); }
          // 1,500 dots: restyle only when the colouring or the focus changes
          const key = [b === 4, colored > 0.5, f && f.join()].join("|");
          if (key === lastKey) return;
          lastKey = key;
          KINDS.forEach((k) => {
            labels[k].firstChild.style.opacity = f && !f.includes(k) ? 0.3 : 1;
            examples[k].style.opacity = (st.touched || st.hover) && f && f.includes(k) ? 1 : 0;
          });
          list.forEach((p, i) => {
            els[i].style.fill = i === pIdx && b === 4 ? C.acc : colored > 0.5 ? C[p.kind] : C.dim;
            els[i].style.opacity = f && !f.includes(p.kind) ? 0.18 : 1;
          });
        });
      }
    });

    /* ---------- 2b · the city's names back on its map, then one kind at a time, with names to point at ---------- */
    if (D.geo && D.geo.placed.size) {
      chapter("Where they are");
      // a few names per kind, each with the words the film says about it
      const EX = {
        water: [["Kudroli", "a village on an island"], ["Bunder", "the port"], ["Ullal", "where the river came in"], ["Kulai", "a village with a pond"], ["Thannirbhavi", "a cold-water well"]],
        people: [["Kulshekhar", "King Kulashekara of the Alupas"], ["Maryhill", "Mother Mary"], ["Bokkapattana", "the Vijayanagara king Bokka"], ["Farangipet", "the town of the Firangis"]],
        land: [["Kadri", "paddy fields"], ["Mannagudde", "a hill of loose red soil"], ["Kavoor", "a protected forest"], ["Padavu", "a raised strip of land"]],
        built: [["Pumpwell", "a water pumping station"], ["Sulthan Battheri", "Tipu Sultan’s battery"], ["Statebank", "a bank"], ["Jyothi", "a theatre, now gone"]]
      };
      const picks = {};
      KINDS.forEach((k) => (picks[k] = EX[k].filter(([n]) => { const p = byName(n); return p.entry_id && p.kind === k && D.geo.placed.has(p.entry_id); }).slice(0, 3)));
      const say = (k, lead) => lead + picks[k].map(([n, m]) => `«${k}|${n}», ${m}`).join("; ") + ".";
      const ORDER = ["water", "people", "land", "built"];
      scene({
        label: "Where they are",
        cite: P,
        beats: [
          "Now let’s put the city’s names back where they are on the map.",
          say("water", "Names about water: "),
          say("people", "Names about people and gods: "),
          say("land", "Names about the land: "),
          say("built", "Names about things people built: "),
          "Hover over any dot to read its name and meaning. Tap a colour to show only that kind of name."
        ],
        build(g, A) {
          const st = A.st;
          const list = D.places;
          const mapG = Gp(g);
          D.geo.wards.forEach((d) => S("path", { d, fill: "none", stroke: C.line, "stroke-width": 1.2, "stroke-linejoin": "round" }, mapG));
          // roads run past the city; clip them to the map frame so nothing spills toward the key or the caption
          const [fx, fy, fw, fh] = D.geo.frame;
          const clip = S("clipPath", { id: "film-map-clip" }, mapG);
          S("rect", { x: fx, y: fy, width: fw, height: fh }, clip);
          const roadG = S("g", { "clip-path": "url(#film-map-clip)" }, mapG);
          D.geo.roads.forEach((d) => S("path", { d, fill: "none", stroke: C.dim, "stroke-width": 1.2, opacity: 0.45, "stroke-linecap": "round" }, roadG));
          A.show(mapG, 0, Infinity, { rise: 0, d: 1.4, delay: 0.3 });
          const dg = Gp(g); A.show(dg, { s: -1 }, Infinity, { rise: 0 });
          const els = dots(dg, list, 8);
          list.forEach((p, i) => {
            const xy = D.geo.xy.get(p.entry_id);
            if (xy) els[i].__info.body = `${p.meaning_or_origin} · ${D.geo.how.get(p.entry_id)}`;
          });
          A.tick(flow(A, list, els, [[{ s: -1 }, (p) => clusterPos(p)], [{ s: A.bt(0) + 0.9 }, (p) => D.geo.xy.get(p.entry_id) || clusterPos(p)]], 0.008));
          // each kind's names: labels stacked beside their dots, west or east of the map's middle, with a leader
          const midX = fx + fw / 2, named = {};
          ORDER.forEach((k, ki) => {
            const spots = picks[k].map(([n]) => { const p = byName(n); return { n, id: p.entry_id, xy: D.geo.xy.get(p.entry_id) }; }).sort((a, b) => a.xy[1] - b.xy[1]);
            named[k] = new Set(spots.map((q) => q.id));
            const tg = Gp(g); A.show(tg, ki + 1, ki + 2, { delay: 0.5, rise: 0 });
            const last = { w: -Infinity, e: -Infinity };
            spots.forEach((q) => {
              const [x, y] = q.xy, side = x < midX ? "w" : "e", dir = side === "w" ? -1 : 1;
              const ly = Math.max(y, last[side] + ph(46, 60)); last[side] = ly;
              // wide screens: labels sit outside the map, so they never cover other dots
              const lx = PH ? x + dir * 70 : (side === "w" ? fx - 24 : fx + fw + 24);
              const kx = lx - dir * Math.min(40, Math.abs(lx - x) / 3);
              S("path", { d: `M${x + dir * 11},${y} L${kx},${ly} L${lx - dir * 4},${ly}`, fill: "none", stroke: C[k], "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round" }, tg);
              T(tg, lx, ly, q.n, { size: ph(28, 40), fill: C[k], w: 800, anchor: side === "w" ? "end" : "start" });
            });
          });
          // the colour key doubles as a filter
          const key = Gp(g); A.show(key, 5, Infinity, { delay: 0.4 });
          KINDS.forEach((k, i) => {
            const [fx0, fy0, , fh0] = D.geo.frame;
            const kx = ph(D.geo.keyX, fx0 + 30 + (i % 2) * 300), ky = ph(345 + i * 70, fy0 + fh0 + 60 + Math.floor(i / 2) * 64);
            const kg = S("g", { cls: "fbtn keep" }, key);
            S("rect", { x: kx - 20, y: ky - 26, width: 300, height: 52, rx: 26, fill: "transparent", stroke: "none" }, kg);
            S("circle", { cx: kx, cy: ky, r: 9, fill: C[k] }, kg);
            T(kg, kx + 24, ky, `${KIND_NAME[k]} · ${list.filter((p) => p.kind === k && D.geo.placed.has(p.entry_id)).length}`, { size: ph(24, 32), fill: C.mut, anchor: "start" });
            hot(kg, KIND_NAME[k], "Click to show only this kind on the map. Click again to show all.");
            kg.addEventListener("click", (e) => { e.stopPropagation(); st.kind = st.kind === k ? null : k; });
            kg.__k = k;
          });
          A.tick((t) => {
            const b = A.bi(t);
            const gone = eo((t - A.bt(0) - 1.8) / 0.8); // names with no point yet leave once the others have landed
            const focus = st.kind || (b >= 1 && b <= 4 ? ORDER[b - 1] : null);
            list.forEach((p, i) => {
              const placed = D.geo.placed.has(p.entry_id);
              let o = placed ? 1 : 1 - gone;
              if (placed && focus && p.kind !== focus) o = 0.12;
              els[i].style.fill = C[p.kind];
              els[i].style.opacity = o.toFixed(3);
              els[i].setAttribute("r", !st.kind && focus && named[focus].has(p.entry_id) ? 11 : 8);
              els[i].style.display = o < 0.01 ? "none" : "";
            });
            [...key.children].forEach((kg) => (kg.style.opacity = st.kind && st.kind !== kg.__k ? 0.4 : 1));
          });
        }
      });
    }

    };

    /* ---------- 4b · names come in pieces: roots, reuse, the tag tree ---------- */
    if (D.corpus && D.lexicon && D.tree) {
      const LX = new Map(D.lexicon.map((r) => [r.root_id, r]));
      const TAG = new Map(D.tree.map((t) => [t.tag_id, t]));
      const rootKind = (rid) => { const top = (LX.get(rid)?.tag_id || "").split(".")[0]; return { water: "water", land: "land", life: "land", people: "people", qualifier: "acc" }[top] || "built"; };
      // a short gloss for the stage: the first phrase, and of "x or y" the fuller half ("raised or upland ground" → "upland ground")
      const shortGloss = (g) => { const parts = g.split(/[,;(]/)[0].trim().split(" or "); return parts.reduce((a, b) => (b.split(" ").length > a.split(" ").length ? b : a)); };
      const corpusRow = (n) => D.corpus.find((c) => c.name.toLowerCase() === n.toLowerCase());
      // cut a name into its matched pieces and the letters between them
      const pieces = (name) => {
        const c = corpusRow(name);
        if (!c || !c.root_ids) return [{ text: name }];
        const low = name.toLowerCase(), rids = c.root_ids.split(";"), forms = c.matched_forms.split(";");
        const spans = rids.map((rid, i) => { const f = (forms[i] || "").replace(/-$/, "").toLowerCase(), at = low.indexOf(f); return at < 0 ? null : { a: at, b: at + f.length, rid }; }).filter(Boolean).sort((p, q) => p.a - q.a);
        for (let i = 1; i < spans.length; i++) if (spans[i].a < spans[i - 1].b) spans[i - 1].b = spans[i].a; // a shared letter goes to the later piece
        const out = []; let at = 0;
        spans.forEach((s) => { if (s.a > at) out.push({ text: name.slice(at, s.a) }); out.push({ text: name.slice(s.a, s.b), rid: s.rid }); at = s.b; });
        if (at < name.length) out.push({ text: name.slice(at) });
        return out;
      };
      // a word drawn as separate pieces that can drift apart; glosses sit under the matched pieces
      // text widths are measured once per string and size: each measurement forces a layout
      const measured = new Map();
      const measure = (txt, size) => {
        const k = size + "|" + txt;
        if (measured.has(k)) return measured.get(k);
        const m = T(stage, 0, -999, txt, { size, f: "d", w: 700 });
        const w = m.getComputedTextLength() || txt.length * size * 0.56; m.remove();
        measured.set(k, w);
        return w;
      };
      function splitWord(g, name, x, y, size, o = {}) {
        const segs = pieces(name).map((s) => ({ ...s, w: measure(s.text, size) }));
        const w = Gp(g), parts = [], gl = [];
        segs.forEach((s) => {
          const col = s.rid ? (o.color ? o.color(s.rid) : C[rootKind(s.rid)]) : C.dim;
          const t = T(w, 0, y, s.text, { size, f: "d", w: 700, anchor: "start" });
          t.__col = col; parts.push(t);
          if (s.rid && o.gloss !== false) {
            const L = LX.get(s.rid);
            const gt = T(w, 0, y + size * 0.8, shortGloss(L.gloss), { size: Math.max(20, size * 0.24), fill: col, w: 800 });
            hot(gt, L.root, `${L.gloss}. ${TAG.get(L.tag_id)?.label || ""}; ${L.confidence} confidence.`);
            gl.push([gt, parts.length - 1]);
          }
        });
        w.set = (k) => { // k: 0 joined, 1 apart
          const gap = k * size * 0.42, total = segs.reduce((a, s) => a + s.w, 0) + gap * (segs.length - 1);
          let cx = (o.anchor === "start" ? x : x - total / 2);
          segs.forEach((s, i) => { parts[i].setAttribute("x", cx.toFixed(1)); s.cx = cx + s.w / 2; cx += s.w + gap; parts[i].style.fill = k > 0.05 ? parts[i].__col : C.ink; });
          gl.forEach(([gt, i]) => { gt.setAttribute("x", segs[i].cx.toFixed(1)); gt.style.opacity = clamp(k * 1.4 - 0.4).toFixed(3); });
        };
        w.set(0);
        hot(w, name, segs.filter((s) => s.rid).map((s) => `${s.text}: ${LX.get(s.rid).gloss}`).join(" · ") + ". Read from the spelling with the root lexicon, so it is a guess, not a sourced meaning.");
        return w;
      }

      const matched = D.corpus.filter((c) => c.root_ids).length;
      chapter("Names come in pieces");
      scene({
        title: "Names come | in pieces.",
        beats: [
          "Take Kalladka. It is two words joined together: «land|kallu», stone, and «land|adka», open ground. A stony open field.",
          "Most names are built the same way. One word says what kind of place it is, like a field, a hill or a pond. The other word describes it.",
          `We split every place name along the coast into its words. In ${matched.toLocaleString()} of the ${D.corpus.length.toLocaleString()} names, at least one word is one we know the meaning of.`
        ],
        build(g, A) {
          const st = A.st;
          const k1 = splitWord(g, "Kalladka", 800, 420, 150);
          A.show(k1, 0, 1, { d: 0.8 });
          A.tick((t) => k1.set(eio((t - A.bt(0) - 1.6) / 1.1)));
          // a page of names, breaking one after another
          const names = ["Maroli", "Kodialbail", "Nirkere", "Padubidri", "Nadubettu", "Padubengere"].filter((n) => corpusRow(n));
          const many = Gp(g); A.show(many, 1, 2, { delay: 0.2 });
          const autoWords = names.map((n, i) => {
            const col = i % 2, row = Math.floor(i / 2);
            return [n, PH ? splitWord(many, n, 800, 120 + i * 165, 70) : splitWord(many, n, 520 + col * 560, 260 + row * 190, 70), i];
          });
          A.tick((t) => {
            autoWords.forEach(([, w, i]) => w.set(eio((t - A.bt(1) - 1.0 - i * 0.45) / 0.9)));
          });
          const cnt = Gp(g); A.show(cnt, 2, 3, { d: 0.7, rise: 30 });
          T(cnt, 800, 400, matched.toLocaleString(), { size: 190, f: "d", w: 700, fill: C.acc });
          T(cnt, 800, 540, `of ${D.corpus.length.toLocaleString()} coast names hold a piece we know`, { size: 30, fill: C.mut, w: 700 });
        }
      });

      /* ---------- 4b2 · sorting the pieces: each gets a label, the labels gather into groups, the groups into a tree ---------- */
      {
        const count = new Map();
        D.corpus.forEach((c) => c.root_ids.split(";").filter(Boolean).forEach((r) => count.set(r, (count.get(r) || 0) + 1)));
        const THEMES = [["water", C.water, "water"], ["land", C.land, "land"], ["settlement", C.built, "settlement"], ["built", C.built, "built"], ["people", C.people, "people"]];
        const topOf = (id) => id.split(".")[0];
        // for each theme: its two busiest tags, and up to three pieces in each
        const cols = THEMES.map(([th, col, word]) => {
          const tags = D.tree.filter((t) => t.tag_id.startsWith(th + ".")).map((t) => ({ t, roots: D.lexicon.filter((r) => r.tag_id === t.tag_id && (count.get(r.root_id) || 0) > 0).sort((a, b) => count.get(b.root_id) - count.get(a.root_id)).slice(0, 3) }))
            .filter((x) => x.roots.length).sort((a, b) => b.roots.reduce((s, r) => s + count.get(r.root_id), 0) - a.roots.reduce((s, r) => s + count.get(r.root_id), 0)).slice(0, 2);
          return { th, col, word, label: TAG.get(th)?.label || th, tags };
        }).filter((c) => c.tags.length);
        // a tree read left to right: theme → group → the pieces of that group on one row.
        // Upright screens read it top to bottom: theme, then each group indented with its pieces below it.
        const layout = () => {
          const pcs = [], W = (r) => measure(r.root, 30) + 26;
          const flow = (list, x0, y0, xMax, gap) => { let x = x0, y = y0; return list.map((r) => { const w = W(r); if (x > x0 && x + w > xMax) { x = x0; y += gap; } const at = [x, y]; x += w; return at; }); };
          let y = 0;
          if (!PH) {
            const TX = 560, GX = 640, PX = 920, ROW = 62;
            cols.forEach((c) => {
              const y0 = y;
              c.tags.forEach((tg) => { tg.gy = y; flow(tg.roots, PX, y, 1420, 44).forEach((at, k) => pcs.push({ r: tg.roots[k], col: c.col, word: c.word, c, tree: at })); y += ROW; });
              c.ty = (y0 + y - ROW) / 2; c.tx = TX; c.anchor = "end";
              c.tags.forEach((tg) => { tg.gx = GX; tg.branch = [TX + 18, c.ty, GX - 14, tg.gy]; });
              y += 30;
            });
            const off = 450 - (y - 30 - ROW) / 2;
            cols.forEach((c) => { c.ty += off; c.tags.forEach((tg) => { tg.gy += off; tg.branch[1] += off; tg.branch[3] += off; }); });
            pcs.forEach((p) => (p.tree[1] += off));
            // the pile: every piece of a theme on its theme's line, before the groups split it
            cols.forEach((c) => { const mine = pcs.filter((p) => p.c === c); flow(mine.map((p) => p.r), PX, c.ty, 1420, 44).forEach((at, k) => (mine[k].pile = at)); });
            pcs.forEach((p) => (p.curve = (k) => k)); // straight moves
          } else {
            cols.forEach((c) => {
              c.ty = y; c.tx = 470; c.anchor = "start"; y += 62;
              c.tags.forEach((tg) => {
                tg.gy = y; tg.gx = 520; tg.branch = [482, c.ty + 20, 506, tg.gy];
                const at = flow(tg.roots, 520, y + 44, 1130, 44);
                at.forEach((a, k) => pcs.push({ r: tg.roots[k], col: c.col, word: c.word, c, tree: a }));
                y = at[at.length - 1][1] + 66;
              });
              y += 24;
            });
            cols.forEach((c) => { const mine = pcs.filter((p) => p.c === c); flow(mine.map((p) => p.r), 520, c.ty + 50, 1130, 44).forEach((at, k) => (mine[k].pile = at)); });
          }
          const top = PH ? 0 : Math.min(...cols.map((c) => c.ty)), bot = Math.max(...pcs.map((p) => p.tree[1]));
          // where they start: a loose grid, as if just broken off their names
          const n = pcs.length, gc = PH ? 4 : Math.ceil(Math.sqrt(n * 1.8)), gr = Math.ceil(n / gc), GW = PH ? 520 : 1200;
          const midY = (top + bot) / 2;
          let seed = 3; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
          const order = pcs.map((_, i) => i).sort(() => rnd() - 0.5);
          order.forEach((pi, k) => { const c = k % gc, r = Math.floor(k / gc); pcs[pi].grid = [800 + (c - (gc - 1) / 2) * (GW / gc) - 40, midY + (r - (gr - 1) / 2) * (PH ? 90 : 110)]; });
          return pcs;
        };

        chapter("Sorting the pieces");
        scene({
          title: "Sorting | the pieces.",
          beats: [
            "Each of these words is about something: «water|water», the «land|land», «built|things people built», or «people|people and gods».",
            "So we put the words about the same thing together.",
            "Then we split each group into smaller ones. Land words become hills, fields and so on. Water words become ponds, rivers and so on.",
            "Tap any word to see what it means. Next, we sort the place names themselves by the words inside them."
          ],
          build(g, A) {
            const pcs = layout();
            const pg = Gp(g); A.show(pg, 0, Infinity, { rise: 0 });
            const els = pcs.map((p, i) => {
              const grp = Gp(pg);
              const t = T(grp, 0, 0, p.r.root, { size: 30, f: "d", w: 700, anchor: "start" });
              t.style.fontStyle = "italic";
              const lab = T(grp, 0, 34, p.word, { size: 18, w: 800, fill: p.col, anchor: "start" });
              hot(grp, p.r.root, `${p.r.gloss}. ${(count.get(p.r.root_id) || 0).toLocaleString()} places along the coast hold it.`);
              grp.classList.add("keep");
              return { grp, t, lab, p, i };
            });
            const heads = Gp(g); A.show(heads, 1, Infinity, { delay: 0.6 });
            cols.forEach((c) => T(heads, c.tx, c.ty, c.label, { size: 34, f: "d", w: 700, fill: c.col, anchor: c.anchor }));
            // the groups: a branch grows from the theme to each group, then the group's name appears
            const tags = Gp(g); A.show(tags, 2, Infinity, { rise: 0 });
            const branches = [];
            cols.forEach((c) => c.tags.forEach((tg) => {
              const [x1, y1, x2, y2] = tg.branch;
              const d = PH ? `M${x1},${y1} C${x1},${y2} ${x1},${y2} ${x2},${y2}` : `M${x1},${y1} C${(x1 + x2) / 2},${y1} ${(x1 + x2) / 2},${y2} ${x2},${y2}`;
              const br = S("path", { d, fill: "none", stroke: c.col, "stroke-width": 2, "stroke-linecap": "round", opacity: 0.45, pathLength: 1, "stroke-dasharray": "1 1", "stroke-dashoffset": 1 }, tags);
              const lb = T(tags, tg.gx, tg.gy, tg.t.label, { size: 22, w: 800, fill: C.mut, anchor: "start" });
              branches.push([br, lb]);
            }));
            A.tick((t) => branches.forEach(([br, lb], i) => {
              const k = eio((t - A.bt(2) - 1.2 - i * 0.06) / 0.9);
              br.style.strokeDashoffset = (1 - k).toFixed(3);
              lb.style.opacity = eo((t - A.bt(2) - 1.7 - i * 0.06) / 0.5).toFixed(3);
            }));
            A.tick((t) => {
              const kLab = eo((t - A.bt(0) - 1.0) / 0.8);
              els.forEach(({ grp, t: tx, lab, p, i }) => {
                const d = i * 0.025; // a small stagger in time, so the pieces leave one after another
                const k1 = eio((t - A.bt(1) - 0.3 - d) / 1.3), k2 = eio((t - A.bt(2) - 0.3 - d) / 1.2), kPile = k1;
                let x = lerp(p.grid[0], p.pile[0], k1), y = lerp(p.grid[1], p.pile[1], k1);
                x = lerp(x, p.tree[0], k2); y = lerp(y, p.tree[1], k2);
                grp.setAttribute("transform", `translate(${x.toFixed(1)},${y.toFixed(1)})`);
                tx.style.fill = kLab > 0.5 ? p.col : C.ink;
                lab.style.opacity = (kLab * (1 - kPile)).toFixed(3);
                grp.style.opacity = eo((t - A.bt(0) - 0.1 - i * 0.03) / 0.5).toFixed(3);
              });
            });
          }
        });
      }

      cityScenes();

      /* ---------- 4c · up the coast: the endings change with the region ---------- */
      const pts = D.corpus.filter((c) => c.lat !== "" && c.name_type !== "street");
      if (pts.length) {
        const lat0 = Math.min(...pts.map((c) => +c.lat)), lat1 = Math.max(...pts.map((c) => +c.lat));
        const lon0 = Math.min(...pts.map((c) => +c.lon)), lon1 = Math.max(...pts.map((c) => +c.lon));
        const kx = Math.cos((((lat0 + lat1) / 2) * Math.PI) / 180), FY = 60, FH = 780;
        const sc = FH / (lat1 - lat0), MW = (lon1 - lon0) * kx * sc, FX = 560 - MW / 2;
        const P = (c) => [FX + (+c.lon - lon0) * kx * sc, FY + (lat1 - +c.lat) * sc];
        const has = (c, rid) => c.root_ids.split(";").includes(rid);
        const NORTH = ["halli", "koppa", "mane"], SOUTH = ["adka", "para"];
        const share = (set, dists) => { const hits = pts.filter((c) => set.some((r) => has(c, r))); return [hits.length, Math.round((100 * hits.filter((c) => dists.includes(c.district)).length) / Math.max(1, hits.length))]; };
        const [nN, nPct] = share(NORTH, ["Uttara Kannada"]), [sN, sPct] = share(SOUTH, ["Kasaragod", "Dakshina Kannada"]);
        const KEYR = ["halli", "koppa", "mane", "gadde", "bail", "adka", "para", "ooru"].filter((r) => LX.has(r));
        chapter("Up the coast");
        scene({
          title: "The coast | changes accent.",
          beats: [
            "The city’s list ends at the city’s edge. But place names keep going, up and down the coast.",
            `Here are ${pts.length.toLocaleString()} village and neighbourhood names, from Manjeshwar in the south to Karwar in the north, each split into its words.`,
            `In the north, many names end in «acc|-halli» (village), «acc|-koppa» (hamlet) or «acc|-mane» (house). ${nPct}% of these ${nN} places are in Uttara Kannada.`,
            `In the south, names more often end in «acc|-adka» (open ground) or «acc|-para» (rocky flat). ${sPct}% of these ${sN} places are in Kasaragod and Dakshina Kannada.`,
            "So the same coast names its places differently as you travel along it, a bit like an accent that changes from town to town. Tap an ending to see where it is used."
          ],
          build(g, A) {
            const st = A.st;
            const dg = Gp(g); A.show(dg, 0, Infinity, { rise: 0 });
            // they appear from south to north, the way the film travels
            const rank = new Map(pts.map((c, i) => [i, +c.lat]).sort((a, b) => a[1] - b[1]).map(([i], r) => [i, r]));
            const els = pts.map((c) => {
              const [x, y] = P(c);
              const e = S("circle", { cx: x.toFixed(1), cy: y.toFixed(1), r: 3.2, fill: "none", stroke: C.dim, "stroke-width": 1.2 }, dg);
              const rids = c.root_ids.split(";").filter(Boolean);
              hot(e, c.name, rids.length ? rids.map((r) => `${LX.get(r)?.root}: ${LX.get(r)?.gloss}`).join(" · ") : "No piece from the lexicon yet", { src: `${c.district} · OpenStreetMap` });
              return e;
            });
            // district names beside the coast, at the middle of their places
            const dl = Gp(g); A.show(dl, 1, Infinity, { delay: 0.5 });
            ["Uttara Kannada", "Udupi", "Dakshina Kannada", "Kasaragod"].forEach((d) => {
              const ds = pts.filter((c) => c.district === d); if (!ds.length) return;
              const ys = ds.map((c) => P(c)[1]).sort((a, b) => a - b), y = ys[Math.floor(ys.length / 2)];
              const xmin = Math.min(...ds.filter((c) => Math.abs(P(c)[1] - y) < 40).map((c) => P(c)[0]));
              T(dl, xmin - 24, y, d, { size: 24, fill: C.mut, w: 800, anchor: "end" });
            });
            // the ending key doubles as a filter
            const key = Gp(g); A.show(key, 4, Infinity, { delay: 0.3 });
            KEYR.forEach((r, i) => {
              const L = LX.get(r), n = pts.filter((c) => has(c, r)).length;
              const kg = S("g", { cls: "fbtn keep" }, key);
              const kx = ph(1060, 330), ky = ph(200 + i * 66, FY + FH + 120 + i * 60);
              S("rect", { x: kx - 20, y: ky - 26, width: 420, height: 52, rx: 26, fill: "transparent", stroke: "none" }, kg);
              T(kg, kx, ky, `-${L.root.replace(/^-/, "")}`, { size: 30, f: "d", w: 700, anchor: "start" });
              T(kg, kx + 150, ky, `${shortGloss(L.gloss)} · ${n}`, { size: 22, fill: C.mut, anchor: "start" });
              hot(kg, L.root, `${L.gloss}. ${n} places. Click to light them; click again to clear.`);
              kg.addEventListener("click", (e) => { e.stopPropagation(); st.r = st.r === r ? null : r; });
              kg.__r = r;
            });
            const lab = T(g, ph(1060, 330), ph(130, FY + FH + 50), "", { size: 26, fill: C.acc, w: 800, anchor: "start" });
            let lastKey = "";
            A.tick((t) => {
              const b = A.bi(t);
              const grow = (t - A.bt(0) - 0.6) / 2.4;
              const set = st.r ? [st.r] : b === 2 ? NORTH : b === 3 ? SOUTH : null;
              const shown = Math.floor(clamp(grow) * pts.length) + (grow >= 1 ? pts.length : 0);
              const key2 = (set || []).join() + "|" + Math.min(shown, pts.length);
              if (key2 === lastKey) return;
              lastKey = key2;
              pts.forEach((c, i) => {
                const on = set && set.some((r) => has(c, r));
                const appear = rank.get(i) < shown ? 1 : 0;
                els[i].style.display = appear ? "" : "none";
                els[i].style.stroke = on ? C.acc : C.dim;
                els[i].style.fill = on ? C.acc : "none";
                els[i].style.opacity = set && !on ? 0.35 : 1;
                els[i].setAttribute("r", on ? 5 : 3.2);
              });
              [...key.children].forEach((kg) => (kg.style.opacity = st.r && st.r !== kg.__r ? 0.45 : 1));
              lab.textContent = set ? set.map((r) => "-" + LX.get(r).root.replace(/^-/, "")).join(", ") + ` · ${pts.filter((c) => set.some((r) => has(c, r))).length} places` : "";
            });
          }
        });
      }
    }

    /* ---------- 4d · does the ground agree? elevation, then height above the surroundings ---------- */
    if (D.terrain && D.tests && D.anova && D.lexicon) {
      const LX = new Map(D.lexicon.map((r) => [r.root_id, r]));
      const TP = D.terrain.filter((r) => r.geometry !== "line");
      const test = (lvl, id) => D.tests.find((t) => t.level === lvl && t.id === id) || {};
      const all = test("all", "all"), gud = test("root", "gudde"), adk = test("root", "adka"), par = test("root", "para");
      const ngr = test("root", "nagar"), col = test("root", "colony"), cir = test("root", "circle"), kop = test("root", "koppa");
      if (gud.n && adk.n && par.n && ngr.n && kop.n) {
        const withRoot = (rid) => TP.filter((r) => r.root_ids.split(";").includes(rid));
        const fmtR = (v) => `${+v > 0 ? "+" : ""}${(+v).toFixed(1)} m`, fmtS = (v) => `${+v === 0 ? "0" : (+v).toFixed(+v < 1 ? 2 : 1)} per km²`;
        chapter("Does the ground agree?");
        // No hypotheses on screen: each beat shows a measure, and names step in only where a pattern shows.
        scene({
          title: "Do names | match the ground?",
          beats: [
            "Does a name match the land it sits on? To check, we measured how much higher or lower each place is than the land around it.",
            "Each dot here is one place. Further right means higher than its surroundings, further left means lower. Most places sit a little lower than the land around them, in valleys and on plains.",
            `«land|Adka» means open upland. And the ${adk.n} places with adka in their name do usually sit higher than the land around them.`,
            "Places with «land|para» in their name, which means a rocky flat, sit higher still.",
            "But «land|gudde» means hill, and places named gudde are only about as high as their surroundings. Their ground isn’t steeper than average either. Here, the name and the land don’t match.",
            "Now a different question. We counted the shops, banks, clinics and other businesses on the map around each place, per square kilometre.",
            "A typical place has very few of them: about one for every four square kilometres.",
            "Names that sound like parts of a town, ending in «built|nagar», «built|colony» or «built|circle», have far more, often several in every square kilometre.",
            "Names with «acc|koppa» in them, which means a small hamlet, have almost none.",
            "These are patterns across many places. They don’t tell us what any single name originally meant."
          ],
          build(g, A) {
            const X0 = ph(400, 500), X1 = ph(1450, 1100), W = X1 - X0;
            const sym = (v) => Math.sign(v) * Math.log10(1 + Math.abs(v) / 5);
            const rx = (v) => X0 + ((sym(clamp(+v, -150, 150)) - sym(-150)) / (sym(150) - sym(-150))) * W;
            const sx = (v) => X0 + (Math.log10(1 + clamp(+v, 0, 20) * 4) / Math.log10(81)) * W;
            let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
            // one panel: rows of dots on one measure, an axis, and each row's median as a tick with its value
            const panel = (from, to, rows, key, xf, fmt, ticks, axisLabel) => {
              const pg = Gp(g); A.show(pg, from, to, { rise: 0, d: 0.6 });
              const gap = ph(rows.length > 4 ? 124 : 140, rows.length > 4 ? 150 : 175), y0 = ph(rows.length > 4 ? 220 : 300, 150);
              const AY = y0 + gap * (rows.length - 1) + ph(80, 110);
              ticks.forEach(([v, t]) => T(pg, xf(v), AY, t, { size: 20, fill: C.dim, w: 700 }));
              T(pg, X1, AY + 38, axisLabel, { size: 22, fill: C.mut, w: 800, anchor: "end" });
              rows.forEach((row, ri) => {
                const y = y0 + ri * gap, base = row.id === "all";
                const rg = Gp(pg); A.show(rg, row.from, Infinity, { delay: row.delay || 0.3, rise: 0 });
                const spread = base ? 80 : 48, lab = `${row.label}`, nTxt = `${row.data.length.toLocaleString()} places`;
                if (PH) {
                  T(rg, X0, y + spread / 2 + 32, lab, { size: base ? 26 : 30, f: "d", w: 700, fill: base ? C.mut : C.ink, anchor: "start" });
                  T(rg, X1, y + spread / 2 + 32, nTxt, { size: 20, fill: C.dim, w: 700, anchor: "end" });
                } else {
                  T(rg, X0 - 30, y, lab, { size: base ? 26 : 30, f: "d", w: 700, fill: base ? C.mut : C.ink, anchor: "end" });
                  T(rg, X0 - 30, y + 32, nTxt, { size: 20, fill: C.dim, w: 700, anchor: "end" });
                }
                row.data.forEach((r) => {
                  const c = S("circle", { r: base ? 2.2 : 4.5, cx: xf(r[key]).toFixed(1), cy: (y + (rnd() - 0.5) * spread).toFixed(1), fill: row.col || C.dim }, rg);
                  c.style.opacity = base ? 0.32 : 0.62;
                  if (!base) hot(c, r.name, `${fmt(r[key])}. ${r.district}.`);
                });
                const mx = xf(row.med);
                S("line", { x1: mx, x2: mx, y1: y - spread / 2 - 8, y2: y + spread / 2 + 8, stroke: base ? C.ink : row.col, "stroke-width": 3, "stroke-linecap": "round" }, rg);
                T(rg, mx, y - spread / 2 - 24, base ? fmt(row.med) : fmt(row.med).replace(" per km²", ""), { size: 22, w: 800, fill: base ? C.ink : row.col });
              });
              return pg;
            };
            const relief = panel(0, 5, [
              { id: "all", label: "every place", data: TP, med: all.relief_m_median, from: 0 },
              { id: "adka", label: "adka · open upland", data: withRoot("adka"), med: adk.relief_m_median, from: 2, col: C.acc },
              { id: "para", label: "para · rocky flat", data: withRoot("para"), med: par.relief_m_median, from: 3, col: C.acc },
              { id: "gudde", label: "gudde · hill", data: withRoot("gudde"), med: gud.relief_m_median, from: 4, col: C.land }
            ], "relief_m", rx, fmtR, [[-100, "−100"], [-20, "−20"], [-5, "−5"], [0, "0"], [5, "+5"], [20, "+20"], [100, "+100 m"]], "metres higher or lower than the land around it");
            S("line", { x1: rx(0), x2: rx(0), y1: ph(240, 110), y2: ph(800, 860), stroke: C.line, "stroke-width": 1.5, "stroke-dasharray": "4 6" }, relief).parentNode.insertBefore(relief.lastChild, relief.firstChild);
            panel(5, Infinity, [
              { id: "all", label: "every place", data: TP, med: all.shops_per_km2_median, from: 6 },
              { id: "nagar", label: "nagar · town quarter", data: withRoot("nagar"), med: ngr.shops_per_km2_median, from: 7, delay: 0.6, col: C.built },
              { id: "colony", label: "colony", data: withRoot("colony"), med: col.shops_per_km2_median, from: 7, delay: 1.0, col: C.built },
              { id: "circle", label: "circle", data: withRoot("circle"), med: cir.shops_per_km2_median, from: 7, delay: 1.4, col: C.built },
              { id: "koppa", label: "koppa · hamlet", data: withRoot("koppa"), med: kop.shops_per_km2_median, from: 8, delay: 0.4, col: C.acc }
            ], "shops_per_km2", sx, fmtS, [[0, "0"], [0.5, "0.5"], [1, "1"], [2, "2"], [5, "5"], [20, "20 per km²"]], "shops and businesses per square kilometre around it");
          }
        });
      }
    }

    /* ---------- 5 · the turn (who says so?), then the ring back to Pumpwell ---------- */
    chapter("Who says so?");
    {
      const threads = D.sources.filter((s) => s.subreddit);
      const blog = D.sources.filter((s) => s.source_id.startsWith("tulu_research"));
      const lexN = D.lexicon?.length || 0, corpusN = D.corpus?.length || 0;
      const backed = (pre) => (D.lexicon || []).filter((r) => (r.source_ids || "").split(";").some((x) => x.startsWith(pre))).length;
      const editorOnly = (D.lexicon || []).filter((r) => !(r.source_ids || "").trim()).length;
      scene({
        title: "Who | says so?",
        cite: P,
        cites: [P, threads.map((s) => s.source_id).slice(0, 2), blog.map((s) => s.source_id).slice(0, 2), [], [], []],
        beats: [
          "So where do all these meanings come from? «ink|From three kinds of source.»",
          `First, people. Someone posted a list of place names and their meanings on the r/mangalore forum, and others shared it, argued over it and added to it across ${threads.length} threads. It explains ${D.places.length} names and supports ${backed("reddit")} of the ${lexN} words we use.`,
          `Second, researchers. ${blog.length} posts on a Tulu language research blog explain common name endings like -bettu and -adka. They support ${backed("tulu")} words. Another ${editorOnly} words have no outside source yet.`,
          `Third, the map. ${corpusN.toLocaleString()} place names come from OpenStreetMap, each split into its words.`,
          "Every meaning on this page says where it came from, and you can filter by source. A story is only as trustworthy as the person who told it.",
          "All the names are below."
        ],
        build(g, A) {
          // upright: the three sources stack, and their lines run down the left into one place
          const NODES = [
            { x: 330, from: 1, big: String(threads.length), lab: "r/mangalore threads", sub: `${D.places.length} names explained`, col: C.people, list: threads },
            { x: 800, from: 2, big: String(blog.length), lab: "Tulu research posts", sub: `${backed("tulu")} pieces traced`, col: C.land, list: blog },
            { x: 1270, from: 3, big: corpusN.toLocaleString(), lab: "names on the map", sub: "broken into pieces", col: C.water, list: [] }
          ];
          const q = T(g, 800, 440, "Not from one place.", { size: 72, f: "d", w: 700 });
          A.show(q, 0, 1, { delay: 0.6 });
          const END = ph(360 + 350, 1240);
          NODES.forEach((n, ni) => {
            const NY = ph(360, 200 + ni * 330), nx = ph(n.x, 800);
            n.x = nx;
            const ng = Gp(g); A.show(ng, n.from, 5, { delay: 0.3 });
            T(ng, n.x, NY, n.big, { size: n.big.length > 3 ? 110 : 150, f: "d", w: 700, fill: n.col });
            T(ng, n.x, NY + 100, n.lab, { size: 30, w: 800 });
            T(ng, n.x, NY + 142, n.sub, { size: 24, fill: C.mut, w: 700 });
            hot(ng, n.lab, n.list.length ? n.list.map((s) => s.source_title).join(" · ") : "Every village, hamlet, locality and street name from Manjeshwar to Karwar in OpenStreetMap. A name on the map is not a meaning: the meaning comes from the pieces it holds.",
              n.list[0] ? { src: n.list[0].subreddit ? "r/mangalore" : "Tulu research blog", href: n.list[0].source_url } : {});
            // lines down into one place: the evidence each meaning carries
            const ln = S("path", { d: PH ? `M600,${NY + 40} L${486 + ni * 18},${NY + 40} L${486 + ni * 18},${END - 10} L560,${END - 10}` : `M${n.x},${NY + 175} C${n.x},${NY + 260} 800,${NY + 230} 800,${NY + 300}`, fill: "none", stroke: n.col, "stroke-width": 2.5, pathLength: 1, "stroke-dasharray": "1 1" }, ng);
            A.tick((t) => (ln.style.strokeDashoffset = (1 - eio((t - A.bt(4) - 0.3) / 1.1)).toFixed(3)));
          });
          const end = T(g, 800, END, "every meaning keeps its source", { size: 30, w: 800, fill: C.acc });
          A.show(end, 4, 5, { delay: 1.4 });
          const cta = Gp(g); A.show(cta, 5, Infinity, { delay: 0.8 });
          T(cta, 800, 420, "Every name is below.", { size: 66, f: "d", w: 700 });
          const arrow = S("path", { d: "M800,510 l0,70 M776,556 l24,24 l24,-24", fill: "none", stroke: C.acc, "stroke-width": 5, "stroke-linecap": "round", "stroke-linejoin": "round" }, cta);
          A.tick((t) => arrow.setAttribute("transform", `translate(0,${(Math.sin(t * 2.4) * 6).toFixed(1)})`));
        }
      });
    }
  }

  /* ================= player: scroll is the timeline ================= */
  const PX_PER_S = 110; // pixels of scroll per second of film: a flick of the wheel moves the story a little, not a lot
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let TOTAL = 0, Tm = 0, target = 0, playing = false, cur = -1, A = null, root = null, capKey = "", lastNow = performance.now(), autoY = null;
  let clearHover = () => {};
  let filmEl, stage, capEl, citeEl, bar, bartip, timeEl, playBtn, hintEl, tip, pin, segs = [];
  const fmt = (s) => { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
  const T0 = 0.4; // the first scene has no title: its hook is on screen at the first frame

  const jump = (y) => window.scrollTo({ top: y, left: 0, behavior: "instant" });
  const filmTop = () => filmEl.getBoundingClientRect().top + window.scrollY;
  const timeToY = (t) => filmTop() + ((t - T0) / (TOTAL - T0)) * TOTAL * PX_PER_S;
  const yToTime = (y) => T0 + clamp((y - filmTop()) / (TOTAL * PX_PER_S)) * (TOTAL - T0 - 0.001);

  function caption(txt) {
    const esc = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
    return esc(txt).replace(/«(\w+)\|([^»]+)»/g, (m, k, w) => `<span class="k-${k}">${w}</span>`).replace(/«([^»|]+)»/g, (m, w) => `<span class="k-${w.toLowerCase()}">${w}</span>`);
  }

  let citeKey = "";
  function renderCite(ids) {
    const key = (ids || []).join(",");
    if (key === citeKey) return;
    citeKey = key;
    citeEl.replaceChildren();
    const srcs = (ids || []).map((id) => D.sources.find((q) => q.source_id === id)).filter(Boolean);
    citeEl.classList.toggle("is-empty", !srcs.length);
    if (!srcs.length) return;
    citeEl.append("Source: ");
    srcs.forEach((q, i) => {
      if (i) citeEl.append(" · ");
      const a = document.createElement("a");
      a.href = q.source_url; a.target = "_blank"; a.rel = "noopener";
      a.innerHTML = '<i class="fa-brands fa-reddit-alien" aria-hidden="true"></i>';
      a.append(" " + q.source_title);
      citeEl.append(a);
    });
    citeEl.append(" (r/mangalore)");
  }

  const sceneAt = (t) => { for (let i = scenes.length - 1; i >= 0; i--) if (t >= scenes[i].t0) return i; return 0; };
  function buildScene(i) {
    [...stage.children].forEach((old) => {
      if (old === root) { old.classList.add("leaving"); old.style.opacity = "0"; setTimeout(() => old.remove(), reduce ? 0 : 240); }
      else old.remove();
    });
    const s = scenes[i];
    clearHover();
    PH = stageAspect() < 1.15;
    root = Gp(stage); A = makeA(s);
    if (!reduce) {
      root.style.opacity = "0";
      root.classList.add("entering");
      setTimeout(() => { if (root && root.classList.contains("entering")) { root.style.opacity = "1"; root.classList.remove("entering"); } }, 250);
    }
    if (s.title) {
    const tc = Gp(root);
    const [a, b] = s.title.split(" | ");
    const ht = S("text", { x: 800, y: 440, "text-anchor": "middle", "font-size": 76, "font-weight": 700, cls: "t-d mid" }, tc);
    S("tspan", { text: a + (b ? " " : ""), fill: C.ink }, ht);
    if (b) S("tspan", { text: b, fill: C.acc }, ht);
    A.show(tc, { s: 0.05 }, { s: TITLE - 0.55 }, { d: 0.9, rise: 14, out: 0.5 });
    }
    try { s.build(Gp(root), A); } catch (e) { console.error("scene", i, e); }
    cur = i;
    segs.forEach((sg, j) => (sg.b.style.width = j < i ? "100%" : "0"));
  }

  /* ---- a camera for tall screens: the stage is drawn 16:9, so on a phone it would shrink to a strip.
     For each beat, frame what is on stage at the end of that beat, fit the frame to the screen's shape,
     and ease from the previous beat's frame. Wide screens keep the whole 1600 × 900 stage. ---- */
  const FULL = [0, 0, 1600, 900], camCache = new Map();
  let camAspect = 0, lastVB = "";
  const stageAspect = () => { const r = stage.getBoundingClientRect(); return r.width && r.height ? r.width / r.height : 16 / 9; };
  function effOpacity(el) {
    let o = 1;
    for (let e = el; e && e !== stage; e = e.parentNode) {
      // a scene root fading in counts as shown: the camera frames where things will be, not the fade
      if (e === root) continue;
      if (e.style) { if (e.style.display === "none") return 0; const v = e.style.opacity; if (v !== "") o *= +v; }
    }
    return o;
  }
  function frameOf(i, b, lt) {
    const key = i + ":" + b;
    if (camCache.has(key)) return camCache.get(key);
    const s = scenes[i];
    const tEnd = b < 0 ? TITLE - 0.7 : Math.min(s.dur - 0.02, (b + 1 < s.bs.length ? s.bs[b + 1] : s.dur) - 0.05);
    try { A.run(tEnd); } catch (e) { /* measured below with what is there */ }
    const inv = stage.getScreenCTM()?.inverse();
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    if (inv) root.querySelectorAll("text, circle, path, line, rect, ellipse, polygon, polyline").forEach((el) => {
      if (effOpacity(el) < 0.25) return;
      const r = el.getBoundingClientRect();
      if (r.width < 0.5 && r.height < 0.5) return;
      const a = new DOMPoint(r.left, r.top).matrixTransform(inv), c = new DOMPoint(r.right, r.bottom).matrixTransform(inv);
      x0 = Math.min(x0, a.x); y0 = Math.min(y0, a.y); x1 = Math.max(x1, c.x); y1 = Math.max(y1, c.y);
    });
    try { A.run(lt); } catch (e) { /* restored */ }
    // upright layouts run taller than the 900-unit stage, so the frame is not clipped to it
    let box = isFinite(x0) ? [Math.max(-40, x0 - 50), Math.max(-400, y0 - 50), Math.min(1640, x1 + 50), Math.min(1800, y1 + 50)] : FULL.slice();
    camCache.set(key, box);
    return box;
  }
  function fitTo(b, a) {
    // at least 560 units wide so nothing is blown up past reading size; then grow to the screen's shape
    let [x0, y0, x1, y1] = b, w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    w = Math.max(w, 560); h = Math.max(h, 200);
    if (w / h > a) h = w / a; else w = h * a;
    return [cx - w / 2, cy - h / 2, w, h];
  }
  function camera(i, lt, b) {
    const a = Math.round(stageAspect() * 40) / 40; // rounded, so the header sliding away does not re-measure every frame
    if (a !== camAspect) { camAspect = a; camCache.clear(); }
    if (a >= 1.15) { if (lastVB !== "full") { stage.setAttribute("viewBox", FULL.join(" ")); lastVB = "full"; } return; }
    const s = scenes[i];
    const now = fitTo(frameOf(i, b, lt), a), prev = fitTo(frameOf(i, b - 1 >= -1 ? b - 1 : -1, lt), a);
    const start = b < 0 ? 0 : s.bs[b];
    const k = b < 0 ? 1 : eio((lt - start) / 1.0);
    const vb = now.map((v, j) => lerp(prev[j], v, k).toFixed(1)).join(" ");
    if (vb !== lastVB) { stage.setAttribute("viewBox", vb); lastVB = vb; }
  }

  function render() {
    const i = sceneAt(Tm);
    if (i !== cur || (stageAspect() < 1.15) !== PH) { camCache.clear(); buildScene(i); }
    const s = scenes[i], lt = Tm - s.t0;
    try { A.run(lt); } catch (e) { console.error("run", i, e); }
    { let bb = -1; while (bb + 1 < s.bs.length && lt >= s.bs[bb + 1]) bb++; try { camera(i, lt, bb); } catch (e) { console.error("camera", e); } }
    let b = -1; while (b + 1 < s.bs.length && lt >= s.bs[b + 1]) b++;
    const key = i + ":" + b;
    if (key !== capKey) {
      capKey = key;
      const html = b < 0 ? "" : caption(s.beats[b]);
      capEl.classList.add("fade");
      setTimeout(() => { capEl.innerHTML = html; capEl.classList.remove("fade"); }, reduce ? 0 : 180);
      renderCite(b < 0 ? null : ((s.cites && s.cites[b]) || s.cite));
    }
    segs[i].b.style.width = (lt / s.dur * 100).toFixed(2) + "%";
    timeEl.textContent = fmt(Tm) + " / " + fmt(TOTAL);
    bar.setAttribute("aria-valuenow", Math.round(Tm));
    bar.setAttribute("aria-valuetext", fmt(Tm) + ", " + s.plain);
    const front = Tm < T0 + 1.2 && !playing;
    hintEl.style.opacity = front ? 1 : 0;
    // the first screen belongs to the search field until the film starts; typing in it keeps it there
    filmEl.classList.toggle("is-front", front || document.activeElement?.id === "front-q");
  }

  function frame(now) {
    const dt = Math.min(0.1, (now - lastNow) / 1000); lastNow = now;
    if (playing) {
      Tm = Math.min(TOTAL - 0.001, Tm + dt);
      target = Tm;
      autoY = timeToY(Tm);
      jump(autoY);
      if (Tm >= TOTAL - 0.002) setPlaying(false);
    } else if (reduce) Tm = target;
    else {
      const gap = target - Tm;
      Tm = Math.abs(gap) < 0.002 ? target : Tm + gap * (1 - Math.exp(-dt * 7));
    }
    render();
    requestAnimationFrame(frame);
  }

  function setPlaying(p) {
    playing = p;
    if (p && Tm >= TOTAL - 0.05) { Tm = T0; target = T0; }
    if (p) { pin.hidden = true; Tm = target; autoY = timeToY(Tm); jump(autoY); }
    else autoY = null;
    playBtn.setAttribute("aria-label", p ? "Pause film" : "Play film");
    playBtn.querySelector("svg").innerHTML = p ? '<path d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z"/>' : '<path d="M3 1.5v13l11-6.5z"/>';
  }
  function seek(t) { target = clamp(t, T0, TOTAL - 0.001); Tm = target; jump(timeToY(target)); }

  let pinY = 0;
  function onScroll() {
    // a pinned card or hover tip belongs to the moment it was opened: scrolling on moves past it
    if (!pin.hidden && Math.abs(window.scrollY - pinY) > 24) pin.hidden = true;
    const y = window.scrollY;
    clearHover();
    if (playing) {
      if (autoY != null && Math.abs(y - autoY) > 24) setPlaying(false);
      else return;
    }
    target = yToTime(y);
  }

  function setupDom() {
    filmEl = document.getElementById("film");
    stage = document.getElementById("stage");
    capEl = document.getElementById("cap");
    citeEl = document.getElementById("film-cite");
    bar = document.getElementById("bar");
    bartip = document.getElementById("bartip");
    timeEl = document.getElementById("film-time");
    playBtn = document.getElementById("film-play");
    hintEl = document.getElementById("scroll-hint");
    tip = document.getElementById("film-tip");
    pin = document.getElementById("film-pin");
    const screen = document.getElementById("film-screen");

    filmEl.style.height = `calc(${Math.round(TOTAL * PX_PER_S)}px + 100vh)`;
    const head = document.querySelector(".topbar");
    // the site header scrolls away with the page; the pinned stage gives its room back as it goes
    let headH = 0;
    const fitHead = () => { if (head) headH = Math.round(head.getBoundingClientRect().bottom + window.scrollY); placeHead(); };
    const placeHead = () => { filmEl.style.setProperty("--film-head", headH + "px"); filmEl.style.setProperty("--film-top", Math.max(12, headH - window.scrollY) + "px"); };
    fitHead();
    window.addEventListener("resize", fitHead);
    window.addEventListener("scroll", placeHead, { passive: true });
    segs = scenes.map((s, i) => { const sg = document.createElement("i"); sg.style.flex = String(s.dur); const b = document.createElement("b"); sg.appendChild(b); bar.appendChild(sg); sg.b = b; return sg; });
    bar.setAttribute("aria-valuemax", Math.round(TOTAL));

    playBtn.addEventListener("click", () => setPlaying(!playing));
    document.getElementById("film-skip").addEventListener("click", () => { setPlaying(false); document.getElementById("explore").scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); });

    let seeking = false;
    const tAt = (e) => { const r = bar.getBoundingClientRect(); return clamp((e.clientX - r.left) / r.width) * TOTAL; };
    bar.addEventListener("pointerdown", (e) => { seeking = true; try { bar.setPointerCapture(e.pointerId); } catch (_) {} setPlaying(false); seek(tAt(e)); });
    bar.addEventListener("pointermove", (e) => {
      const t = tAt(e), s = scenes[sceneAt(t)], r = bar.getBoundingClientRect();
      bartip.hidden = false; bartip.innerHTML = ""; const i = document.createElement("i"); i.textContent = fmt(t); bartip.append(i, s.plain);
      bartip.style.left = clamp(e.clientX - r.left, 90, r.width - 90) + "px";
      if (seeking) seek(t);
    });
    bar.addEventListener("pointerup", () => (seeking = false));
    bar.addEventListener("pointerleave", () => { if (!seeking) bartip.hidden = true; });
    bar.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); setPlaying(false); seek(Tm + (e.key === "ArrowRight" ? 5 : -5)); }
    });

    const hotOf = (e) => { let n = e.target; while (n && n !== stage) { if (n.__info) return n; n = n.parentNode; } return null; };
    let hovered = null;
    clearHover = () => { tip.hidden = true; setHover(null); };
    const setHover = (h) => { if (hovered === h) return; hovered?.classList.remove("is-hover"); hovered = h; h?.classList.add("is-hover"); };
    stage.addEventListener("pointermove", (e) => {
      const h = hotOf(e);
      setHover(h);
      if (!h) { tip.hidden = true; return; }
      tip.innerHTML = "";
      const b = document.createElement("b"); b.textContent = h.__info.title;
      tip.append(b, h.__info.body || "");
      if (h.__info.src) { const sm = document.createElement("small"); sm.textContent = h.__info.src; tip.append(sm); }
      tip.hidden = false;
      const r = screen.getBoundingClientRect();
      let x = e.clientX - r.left + 18, y = e.clientY - r.top + 18;
      if (x + tip.offsetWidth > r.width - 8) x = e.clientX - r.left - tip.offsetWidth - 18;
      if (y + tip.offsetHeight > r.height - 8) y = e.clientY - r.top - tip.offsetHeight - 18;
      tip.style.left = Math.max(8, x) + "px"; tip.style.top = Math.max(8, y) + "px";
    });
    stage.addEventListener("pointerleave", () => { tip.hidden = true; setHover(null); });
    stage.addEventListener("click", (e) => {
      const h = hotOf(e);
      if (!h) return;
      setPlaying(false);
      document.getElementById("film-pin-title").textContent = h.__info.title;
      document.getElementById("film-pin-body").textContent = h.__info.body || "";
      const link = document.getElementById("film-pin-link");
      link.hidden = !h.__info.href;
      if (h.__info.href) { link.href = h.__info.href; link.lastChild.textContent = h.__info.src && h.__info.src !== "r/mangalore" ? h.__info.src : "Open the thread"; }
      pin.hidden = false; tip.hidden = true; pinY = window.scrollY;
    });
    document.getElementById("film-pin-close").addEventListener("click", () => (pin.hidden = true));

    document.addEventListener("keydown", (e) => {
      const tg = e.target.tagName;
      if (tg === "INPUT" || tg === "SELECT" || tg === "TEXTAREA" || tg === "BUTTON") return;
      const r = filmEl.getBoundingClientRect();
      if ((e.key === " " || e.code === "Space") && r.top <= 1 && r.bottom > window.innerHeight) { e.preventDefault(); setPlaying(!playing); }
      if (e.key === "Escape") pin.hidden = true;
    });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", () => { if (!playing) target = yToTime(window.scrollY); });
  }

  const METHOD_TEXT = {
    ward_centroid: "placed at the centre of its city ward",
    news_map_point: "placed at a junction from the news dataset",
    osm_poi: "placed at an OpenStreetMap landmark",
    osm_road_midpoint: "placed at the middle of its road",
    nominatim_search: "placed by OpenStreetMap search"
  };
  // fit the city (wards plus every placed point except far outliers) into the stage's left two-thirds
  function prepGeo(locations, context) {
    const pts = locations.filter((l) => l.lat !== "" && l.lon !== "");
    const geo = { placed: new Set(pts.map((l) => l.entry_id)), xy: new Map(), how: new Map(), wards: [], roads: [] };
    if (!pts.length) return geo;
    const kx = Math.cos((12.9 * Math.PI) / 180);
    const box = [Infinity, Infinity, -Infinity, -Infinity];
    const grow = (lon, lat) => { box[0] = Math.min(box[0], lon); box[1] = Math.min(box[1], lat); box[2] = Math.max(box[2], lon); box[3] = Math.max(box[3], lat); };
    (context?.features || []).filter((f) => f.properties.layer === "ward").forEach((f) => f.geometry.coordinates.forEach((poly) => poly[0].forEach(([lon, lat]) => grow(lon, lat))));
    // fit the city and its near suburbs; the one or two far-off villages are pinned to the frame edge instead of shrinking everything
    pts.filter((l) => +l.lat < 13.0).forEach((l) => grow(+l.lon, +l.lat));
    // the map and the colour key (about 250 wide, 100 gap) are centred together on the stage
    const KEYW = 250, GAP = 100, FY = 40, FH = 800;
    const sc = Math.min(FH / (box[3] - box[1]), (1600 - 2 * 80 - KEYW - GAP) / ((box[2] - box[0]) * kx));
    const mw = (box[2] - box[0]) * kx * sc, mh = (box[3] - box[1]) * sc;
    const FX = (1600 - (mw + GAP + KEYW)) / 2;
    const oy = FY + (FH - mh) / 2;
    const P = (lon, lat) => [FX + (lon - box[0]) * kx * sc, oy + (box[3] - lat) * sc];
    const pad = 14, clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    pts.forEach((l) => {
      const [x, y] = P(+l.lon, +l.lat);
      const cx = clamp(x, FX - pad, FX + mw + pad), cy = clamp(y, oy - pad, oy + mh + pad);
      geo.xy.set(l.entry_id, [cx, cy]);
      geo.how.set(l.entry_id, (METHOD_TEXT[l.method] || "placed approximately") + (cy < y ? "" : cy > y ? ", further north than this map shows" : ""));
    });
    geo.frame = [FX - pad, oy - pad, mw + 2 * pad, mh + 2 * pad];
    geo.keyX = FX + mw + GAP;
    const path = (ring) => ring.map(([lon, lat], i) => { const [x, y] = P(lon, lat); return (i ? "L" : "M") + x.toFixed(1) + "," + y.toFixed(1); }).join("");
    (context?.features || []).forEach((f) => {
      if (f.properties.layer === "ward") geo.wards.push(f.geometry.coordinates.map((poly) => poly.map((r) => path(r) + "Z").join("")).join(""));
      else if (f.geometry.type === "LineString") geo.roads.push(path(f.geometry.coordinates));
    });
    return geo;
  }

  window.startFilm = function (data) {
    D = data;
    D.geo = prepGeo(data.locations || [], data.context);
    const kindCount = {};
    D.places.forEach((p) => { p.kind = kindOf(p); p.kindIndex = (kindCount[p.kind] = (kindCount[p.kind] || 0) + 1) - 1; });
    // every name we can read: the city's listed names first (by their meaning), then each coast name by the
    // first piece in it whose theme we know. Listed names keep their index, so they sit at each pile's centre.
    const LXK = new Map((D.lexicon || []).map((r) => [r.root_id, r]));
    const TOPK = { water: "water", land: "land", life: "land", people: "people", built: "built", settlement: "built" };
    const listed = new Set(D.places.map((p) => p.place_name.toLowerCase()));
    D.all = D.places.slice();
    const allCount = { ...kindCount };
    (D.corpus || []).forEach((c) => {
      if (!c.root_ids || listed.has(c.name.toLowerCase())) return;
      const rids = c.root_ids.split(";").filter(Boolean);
      const kind = rids.map((r) => TOPK[(LXK.get(r)?.tag_id || "").split(".")[0]]).find(Boolean);
      if (!kind) return;
      D.all.push({ place_name: c.name, kind, kindIndex: (allCount[kind] = (allCount[kind] || 0) + 1) - 1,
        meaning_or_origin: rids.map((r) => `${LXK.get(r)?.root}: ${LXK.get(r)?.gloss}`).join(" · "),
        src: { src: `${c.district || "Coast"} · name from OpenStreetMap, meaning read from its pieces` } });
    });
    defineScenes();
    scenes.forEach((s) => {
      s.plain = (s.title || s.label || "").replace(" | ", " ");
      s.bd = s.beats.map((b) => Math.max(4, b.replace(/«\w+\||»|«/g, "").length / 15 + 1.3));
      s.bd[s.bd.length - 1] += 1;
      s.bs = []; let a = s.title ? TITLE : 0; s.bd.forEach((d) => { s.bs.push(a); a += d; }); s.dur = a; s.t0 = TOTAL; TOTAL += a;
    });
    setupDom();
    target = Tm = yToTime(window.scrollY);
    requestAnimationFrame(frame);
    return { total: TOTAL, scenes: scenes.length, kinds: kindCount };
  };
  window.__film = { seek: (t) => seek(t), frame: () => render(), get T() { return Tm; }, get total() { return TOTAL; }, scenes };
})();
