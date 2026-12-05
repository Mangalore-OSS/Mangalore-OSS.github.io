/* Thematic coding of place names.
   Every place (the 108 in the community list, and ~1,200 region names from OpenStreetMap) is coded from its
   evidence: the list's own meaning, or the word roots in its name. Each code is a tag; tags roll up into the
   tag tree (themes), and each root sits under its tag as a leaf. Facets filter by evidence strength, name type
   and the language hint of the roots. Region codes are guesses from spelling, never sourced meanings. */
(function () {
  "use strict";
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const norm = (v) => String(v || "").toLowerCase();
  const CONF = { high: "High confidence", medium: "Medium confidence", low: "Low confidence" };
  const BASIS = { list: "the community list", blog: "a Tulu place-name blog", claim_variant: "a Reddit comment", editor_note: "an editor's note (unverified)" };
  const DISTRICTS = ["Uttara Kannada", "Udupi", "Dakshina Kannada", "Kasaragod"];
  const LANGS = ["Tulu", "Kannada", "Beary", "Malayalam", "Konkani", "Sanskrit", "Persian", "Urdu", "English"];
  const EVIDENCE = [
    ["sourced", "Meaning in the community list"],
    ["high", "High-confidence root"],
    ["medium", "Medium-confidence root"],
    ["low", "Low-confidence root"],
    ["none", "No root found"]
  ];
  const SOURCES = [
    ["reddit", "r/mangalore threads"],
    ["tulu", "Tulu Research blog"],
    ["editor", "Editor's note only"],
    ["osm", "OpenStreetMap name"],
    ["computer", "Computer-found piece"]
  ];
  const TYPE_LABEL = { listed: "In the community list", village: "Village", hamlet: "Hamlet", neighbourhood: "Neighbourhood", locality: "Locality",
    suburb: "Suburb", town: "Town", quarter: "Quarter", isolated_dwelling: "Isolated dwelling", street: "Street", ward: "City ward" };
  // map colour: the first theme a place falls under, in this order
  const KIND_ORDER = [["water", "water"], ["land", "land"], ["life", "land"], ["people", "people"], ["built", "built"], ["settlement", "built"]];

  function create({ places, tree, lexicon, nameTags, corpus, sources, process }) {
    const brk = process?.breakings || {};
    const lex = new Map(lexicon.map((r) => [r.root_id, r]));
    const langsOf = (rid) => LANGS.filter((l) => (lex.get(rid)?.language_hint || "").includes(l));

    // ---- tag tree, with roots as leaves under their tag ----
    const node = new Map(tree.map((t) => [t.tag_id, { ...t, kids: [], roots: [] }]));
    node.forEach((n) => n.parent_id && node.get(n.parent_id)?.kids.push(n));
    lexicon.forEach((r) => node.get(r.tag_id)?.roots.push(r));
    const tops = [...node.values()].filter((n) => !n.parent_id);
    const ancestors = (id) => {
      if (id.startsWith("root:")) { const r = lex.get(id.slice(5)); return r ? [...ancestors(r.tag_id), { tag_id: id, label: r.root }] : []; }
      const out = []; for (let n = node.get(id); n; n = node.get(n.parent_id)) out.unshift(n); return out;
    };
    const pathText = (id) => ancestors(id).map((n) => n.label).join(" › ");
    const label = (id) => id.startsWith("root:") ? lex.get(id.slice(5))?.root || id : node.get(id)?.label || id;

    // ---- one item per place, each with its codes ----
    function finish(it) {
      it.tags = new Set();
      it.codes.forEach((c) => {
        ancestors(c.tag_id).forEach((n) => it.tags.add(n.tag_id));
        if (c.root_id) it.tags.add("root:" + c.root_id);
      });
      it.roots = [...new Set(it.codes.filter((c) => c.root_id).map((c) => c.root_id))];
      it.conf = new Set(it.roots.map((r) => lex.get(r)?.confidence).filter(Boolean));
      if (it.scope === "list") it.conf.add("sourced");
      if (!it.roots.length) it.conf.add("none");
      // the language of each matched spelling where the lexicon gives one, else the root's hint
      it.langs = new Set(it.codes.filter((c) => c.root_id).flatMap((c) => c.language ? LANGS.filter((l) => c.language.includes(l)) : langsOf(c.root_id)));
      // where the evidence comes from: the people who posted, the Tulu research blog, an editor's note,
      // the map itself, and pieces the computer found that nobody has glossed yet
      it.srcs = new Set(it.scope === "list" ? ["reddit"] : ["osm"]);
      it.roots.forEach((r) => {
        const L = lex.get(r); if (!L) return;
        const ids = (L.source_ids || "").split(";").filter(Boolean);
        if (ids.some((x) => x.startsWith("reddit"))) it.srcs.add("reddit");
        if (ids.some((x) => x.startsWith("tulu"))) it.srcs.add("tulu");
        if (!ids.length) it.srcs.add("editor");
      });
      if (String(it.name).toLowerCase().match(/[a-z]+/g)?.some((w) => brk[w]?.[0]?.[1]?.includes("candidate"))) it.srcs.add("computer");
      const themes = new Set([...it.tags].map((t) => t.split(".")[0]));
      it.kind = it.kind || (KIND_ORDER.find(([t]) => themes.has(t)) || [null, "none"])[1];
      return it;
    }
    const codesOf = new Map(places.map((p) => [p.entry_id, []]));
    nameTags.forEach((t) => codesOf.get(t.entry_id)?.push(t));
    const items = places.map((p) => finish({
      id: p.entry_id, scope: "list", name: p.place_name, p, kind: p.kind, type: "listed",
      codes: codesOf.get(p.entry_id), text: norm(p.place_name + " " + p.meaning_or_origin), lat: "", lon: "", district: "Dakshina Kannada"
    }));
    const seen = new Set(places.map((p) => norm(p.place_name)));
    // one item per distinct region name (prefer the copy with a point)
    [...corpus].sort((a, b) => (b.lat !== "") - (a.lat !== "")).forEach((c) => {
      const k = norm(c.name);
      if (c.main_list_entry_id || seen.has(k)) return;
      seen.add(k);
      const rids = c.root_ids.split(";").filter(Boolean), forms = c.matched_forms.split(";"), langs = (c.languages || "").split(";");
      items.push(finish({
        id: c.corpus_id, scope: "region", name: c.name, c, type: c.name_type,
        codes: rids.map((r, i) => ({ tag_id: lex.get(r)?.tag_id, root_id: r, basis: "inferred_from_root_lexicon", matched: forms[i] || "", language: langs[i] || "" })).filter((x) => x.tag_id),
        text: k + " " + norm(c.name_kn) + " " + norm(c.name_ml), lat: c.lat, lon: c.lon, district: c.district || ""
      }));
    });
    const byId = new Map(items.map((it) => [it.id, it]));
    items.sort((a, b) => (a.scope === b.scope ? a.name.localeCompare(b.name) : a.scope === "list" ? -1 : 1));

    // ---- search: names and stems. A root matches a query when the query is one of its spellings,
    // its id, or a word of its gloss ("pond" finds kere and kula) ----
    function rootsForQuery(q) {
      q = norm(q).trim();
      if (q.length < 2) return [];
      return lexicon.filter((r) => {
        const forms = r.forms.split("|").map((f) => f.replace(/-$/, ""));
        return r.root_id === q || norm(r.root).replace(/^-/, "") === q || forms.includes(q) ||
          (q.length >= 3 && forms.some((f) => f.length >= 3 && (f.startsWith(q) || q.startsWith(f)))) ||
          (q.length >= 4 && norm(r.gloss).split(/[^a-z]+/).includes(q));
      });
    }
    let qCache = { q: null, ids: new Set() };
    const qRoots = (q) => { if (qCache.q !== q) qCache = { q, ids: new Set(rootsForQuery(q).map((r) => r.root_id)) }; return qCache.ids; };

    // f: { q, tags:Set, conf:Set, type:Set, lang:Set, letter, mode, modeTest }
    function match(it, f) {
      if (f.letter && it.name[0].toUpperCase() !== f.letter) return false;
      for (const t of f.tags) if (!it.tags.has(t)) return false;
      if (f.conf.size && ![...f.conf].some((v) => it.conf.has(v))) return false;
      if (f.type.size && !f.type.has(it.type)) return false;
      if (f.lang.size && ![...f.lang].some((v) => it.langs.has(v))) return false;
      if (f.district?.size && !f.district.has(it.district)) return false;
      if (f.src?.size && ![...f.src].some((v) => it.srcs.has(v))) return false;
      if (f.mode && (it.scope !== "list" || !f.modeTest(it.p))) return false;
      const q = norm(f.q).trim();
      if (q && !it.text.includes(q) && !it.roots.some((r) => qRoots(q).has(r))) return false;
      return true;
    }
    const filter = (f) => items.filter((it) => match(it, f));
    const isFiltered = (f) => !!(f.letter || f.tags.size || f.conf.size || f.type.size || f.lang.size || f.district?.size || f.src?.size || f.mode || norm(f.q).trim());

    // ---- tree, drawn the TraceCite way: quiet text, every branch folded so only themes show, each theme's
    // colour carried down to its tags and roots, a tabular count and a 2px bar for the share of its theme ----
    const open = new Set();
    const TONE = { water: "water", land: "land", life: "life", people: "people", settlement: "settlement", built: "built", qualifier: "qualifier" };
    function renderTree(el, f) {
      // counts in one pass: the places that pass every filter, tallied by each tag they carry
      const tally = new Map();
      for (const it of items) if (match(it, f)) for (const t of it.tags) tally.set(t, (tally.get(t) || 0) + 1);
      const n0 = (id) => tally.get(id) || 0;
      const row = (id, labelHTML, c, fam, on, tog, title, cls = "") =>
        `<div class="tt-row${cls}" style="--share:${fam ? Math.round((100 * c) / fam) : 0}%">${tog}<button type="button" class="tt-label${on ? " is-active" : ""}" data-tag="${esc(id)}" aria-pressed="${on}" title="${esc(title)}">${labelHTML}</button><span class="tt-count">${c.toLocaleString()}</span></div>`;
      const leafTog = `<span class="tt-toggle is-leaf" aria-hidden="true"></span>`;
      const toggle = (n, isOpen) => `<button type="button" class="tt-toggle" data-toggle="${esc(n.tag_id)}" aria-expanded="${isOpen}" aria-label="${isOpen ? "Fold" : "Unfold"} ${esc(n.label)}"><svg viewBox="0 0 10 10" aria-hidden="true"><path d="M3.5 2 L6.5 5 L3.5 8"/></svg></button>`;
      const item = (n, fam) => {
        const on = f.tags.has(n.tag_id), c = n0(n.tag_id);
        fam = fam ?? c;
        const hasKids = n.kids.length || n.roots.length;
        const isOpen = open.has(n.tag_id) || [...f.tags].some((t) => ancestors(t).slice(0, -1).some((a) => a.tag_id === n.tag_id));
        const kids = hasKids && isOpen
          ? `<ul>${n.kids.map((k) => item(k, fam)).join("")}${n.roots.map((r) => {
              const id = "root:" + r.root_id, rc = n0(id);
              return `<li class="is-root${rc || f.tags.has(id) ? "" : " is-empty"}">${row(id, `<i>${esc(r.root)}</i>`, rc, fam, f.tags.has(id), leafTog, `${r.gloss} · ${CONF[r.confidence]}`)}</li>`;
            }).join("")}</ul>` : "";
        return `<li class="${c || on ? "" : "is-empty"}">${row(n.tag_id, esc(n.label), c, fam, on, hasKids ? toggle(n, isOpen) : leafTog, n.description)}${kids}</li>`;
      };
      // the other ways to filter are branches of the same tree: evidence, source, district, name type, language.
      // OR within a branch, AND across branches, the same as tags
      const facetBranch = (name, title, hint, sortByCount) => {
        const any = f[name].size > 0, isOpen0 = facetOpen.has(name) || any;
        // the places that pass every other filter, counted by value (only for an open branch)
        const fv = facetValues(name), cnt = new Map();
        if (isOpen0) { const base = { ...f, [name]: new Set() }; for (const it of items) if (match(it, base)) for (const [v] of fv) if (facetHas(it, name, v)) cnt.set(v, (cnt.get(v) || 0) + 1); }
        let vals = fv.map(([v, lab]) => ({ v, lab, c: cnt.get(v) || 0, on: f[name].has(v) })).filter((x) => x.c || x.on);
        if (sortByCount) vals.sort((a, b) => b.c - a.c);
        const isOpen = facetOpen.has(name) || any;
        const fam = vals.reduce((a, x) => Math.max(a, x.c), 0);
        const tog = `<button type="button" class="tt-toggle" data-facet-toggle="${name}" aria-expanded="${isOpen}" aria-label="${isOpen ? "Fold" : "Unfold"} ${esc(title)}"><svg viewBox="0 0 10 10" aria-hidden="true"><path d="M3.5 2 L6.5 5 L3.5 8"/></svg></button>`;
        const head = `<div class="tt-row" style="--share:0%">${tog}<button type="button" class="tt-label${any ? " is-active" : ""}" data-facet-toggle="${name}" aria-expanded="${isOpen}" title="${esc(hint || title)}">${esc(title)}${any ? ` <b class="tt-picked">${f[name].size}</b>` : ""}</button><span class="tt-count"></span></div>`;
        const kids = isOpen ? `<ul>${vals.map((x) => `<li class="${x.c || x.on ? "" : "is-empty"}"><div class="tt-row" style="--share:${fam ? Math.round((100 * x.c) / fam) : 0}%"><span class="tt-toggle is-leaf" aria-hidden="true"></span><button type="button" class="tt-label${x.on ? " is-active" : ""}" data-facet="${name}" data-value="${esc(x.v)}" aria-pressed="${x.on}">${esc(x.lab)}</button><span class="tt-count">${x.c.toLocaleString()}</span></div></li>`).join("")}</ul>` : "";
        return `<ul class="tt-group tone-facet"><li>${head}${kids}</li></ul>`;
      };
      el.innerHTML = tops.map((t) => `<ul class="tt-group tone-${TONE[t.tag_id] || "built"}">${item(t)}</ul>`).join("") +
        `<p class="tt-divider">Also by</p>` +
        facetBranch("conf", "Evidence", "How strong the evidence for the meaning is") +
        facetBranch("src", "Source", "Who backs the meaning. A computer-found piece is a repeated ending or beginning nobody has glossed yet") +
        facetBranch("district", "District", "North to south along the coast") +
        facetBranch("type", "Name type", "", true) +
        facetBranch("lang", "Root language", "Of each matched spelling, from the lexicon; unverified", true);
    }

    // ---- facets as category bar lists: value, a 6px track, count; OR within a facet, AND across ----
    function facetValues(name) {
      if (name === "conf") return EVIDENCE;
      if (name === "lang") return LANGS.map((l) => [l, l]);
      if (name === "district") return DISTRICTS.map((d) => [d, d]);
      if (name === "src") return SOURCES;
      const counts = {}; items.forEach((it) => (counts[it.type] = (counts[it.type] || 0) + 1));
      return Object.keys(counts).sort((a, b) => (a === "listed" ? -1 : b === "listed" ? 1 : counts[b] - counts[a])).map((t) => [t, TYPE_LABEL[t] || t]);
    }
    const facetOpen = new Set();
    const facetHas = (it, name, v) => name === "conf" ? it.conf.has(v) : name === "type" ? it.type === v : name === "lang" ? it.langs.has(v) : name === "district" ? it.district === v : name === "src" ? it.srcs.has(v) : false;
    function renderFacets(el) { el.replaceChildren(); el.hidden = true; }
    function renderFacetsPanel(el, f) {
      const group = (name, title, hint, sortByCount) => {
        let vals = facetValues(name).map(([v, lab]) => ({ v, lab, c: items.filter((it) => match(it, { ...f, [name]: new Set([v]) })).length, on: f[name].has(v) })).filter((x) => x.c || x.on);
        if (sortByCount) vals.sort((a, b) => b.c - a.c);
        const max = Math.max(1, ...vals.map((x) => x.c)), any = f[name].size > 0, isOpen = facetOpen.has(name) || any;
        const rows = vals.map((x) => `<button type="button" class="facet${x.on ? " is-active" : ""}${any && !x.on ? " is-faded" : ""}" data-facet="${name}" data-value="${esc(x.v)}" aria-pressed="${x.on}" style="--w:${Math.round((100 * x.c) / max)}%"><span class="facet-name">${esc(x.lab)}</span><span class="facet-track"></span><span class="facet-count">${x.c.toLocaleString()}</span></button>`).join("");
        return `<div class="facet-group${isOpen ? " is-open" : ""}">
          <button type="button" class="facet-title" data-facet-toggle="${name}" aria-expanded="${isOpen}"><svg viewBox="0 0 10 10" aria-hidden="true"><path d="M3.5 2 L6.5 5 L3.5 8"/></svg>${esc(title)}${any ? ` <b>${f[name].size}</b>` : ""}</button>
          ${isOpen ? `<div class="facet-list">${rows || '<span class="note">None with the current filters.</span>'}</div><p class="facet-caption">${hint ? esc(hint) + ". " : ""}${any ? `<button type="button" class="facet-clear" data-facet-clear="${name}">Clear</button>` : ""}</p>` : ""}
        </div>`;
      };
      el.innerHTML = `<p class="rail-title">Filters</p>` + group("conf", "Evidence") + group("src", "Source", "Who backs the meaning. A computer-found piece is a repeated ending or beginning nobody has glossed yet") + group("district", "District", "North to south along the coast") + group("type", "Name type", "", true) + group("lang", "Root language", "Of each matched spelling, from the lexicon; unverified", true);
    }

    // ids that a hovered control would leave, given the current filters
    function previewIds(target, f) {
      if (target.dataset.facet) return new Set(filter({ ...f, [target.dataset.facet]: new Set([target.dataset.value]) }).map((it) => it.id));
      if (target.dataset.tag) return new Set(filter({ ...f, tags: new Set([...f.tags, target.dataset.tag]) }).map((it) => it.id));
      if (target.dataset.root) return new Set(items.filter((it) => it.roots.includes(target.dataset.root)).map((it) => it.id));
      return null;
    }

    // ---- per place ----
    function leafTags(it) {
      const own = [...new Set(it.codes.map((c) => c.tag_id))];
      return own.filter((t) => !own.some((o) => o !== t && ancestors(o).some((a) => a.tag_id === t)));
    }
    function srcLinks(ids) {
      return String(ids || "").split(";").filter(Boolean).map((id) => {
        const s = sources.get(id);
        if (!s) return "";
        const icon = s.subreddit ? "fa-brands fa-reddit-alien" : "fa-solid fa-book-open";
        return `<a class="text-link" href="${esc(s.source_url)}" target="_blank" rel="noopener"><i class="${icon}" aria-hidden="true"></i><span>${esc(s.source_title)}</span></a>`;
      }).join("");
    }
    function rootRow(rid, matched) {
      const L = lex.get(rid);
      const basis = L.gloss_basis.split(";").map((b) => BASIS[b] || b).join(", ");
      return `<div class="root-row" data-root="${esc(rid)}">
        <p><b class="root-word">${esc(L.root)}</b> <span class="root-gloss">${esc(L.gloss)}</span>${matched ? ` <span class="root-meta">(matched “${esc(matched)}”)</span>` : ""}</p>
        <p class="root-meta"><button type="button" class="root-path" data-tag="${esc(L.tag_id)}">${esc(pathText(L.tag_id))}</button> · <span class="conf-${esc(L.confidence)}">${esc(CONF[L.confidence])}</span> · ${esc(L.language_hint)}</p>
        <p class="root-meta">Meaning from ${esc(basis)}.${L.notes ? " " + esc(L.notes) : ""}</p>
        <div class="links">${srcLinks(L.source_ids)}</div>
      </div>`;
    }
    function detailHTML(it) {
      const rootCodes = [...new Map(it.codes.filter((c) => c.root_id).map((c) => [c.root_id, c])).values()];
      const meaningCodes = [...new Map(it.codes.filter((c) => c.basis === "list_meaning").map((c) => [c.tag_id, c])).values()];
      const meaningHTML = meaningCodes.length
        ? `<div class="root-row"><p class="root-meta">From the listed meaning:</p>${meaningCodes.map((c) => `<p class="root-meta"><button type="button" class="root-path" data-tag="${esc(c.tag_id)}">${esc(pathText(c.tag_id))}</button>, because the meaning says “${esc(c.matched)}”</p>`).join("")}</div>`
        : "";
      const n = meaningCodes.length + rootCodes.length;
      return `<p class="sub-title">Codes · ${n}</p>${meaningHTML}${rootCodes.map((c) => rootRow(c.root_id, it.scope === "region" ? c.matched : "")).join("")}${n ? "" : `<p class="note">No code yet: no listed meaning and no root from the lexicon in this name.</p>`}`;
    }

    // ---- roots across the region ----
    const listCount = (rid) => items.filter((it) => it.scope === "list" && it.roots.includes(rid)).length;
    const regionOf = (rid) => items.filter((it) => it.scope === "region" && it.roots.includes(rid));
    function renderRoots(el, f) {
      const tagPicks = [...f.tags].filter((t) => !t.startsWith("root:"));
      const rootPicks = [...f.tags].filter((t) => t.startsWith("root:")).map((t) => t.slice(5));
      const list = lexicon
        .filter((r) => (!tagPicks.length || tagPicks.some((t) => ancestors(r.tag_id).some((a) => a.tag_id === t))) && (!rootPicks.length || rootPicks.includes(r.root_id)))
        .map((r) => ({ r, inList: listCount(r.root_id), inRegion: regionOf(r.root_id) }))
        .sort((a, b) => b.inRegion.length + b.inList - (a.inRegion.length + a.inList) || a.r.root.localeCompare(b.r.root));
      el.innerHTML = list.length ? list.map(({ r, inList, inRegion }) => `<article class="root-card" data-root="${esc(r.root_id)}">
          <h3><span class="root-word">${esc(r.root)}</span> <span class="root-gloss">${esc(r.gloss)}</span></h3>
          <p class="root-meta"><button type="button" class="root-path" data-tag="${esc(r.tag_id)}">${esc(pathText(r.tag_id))}</button></p>
          <p class="root-meta"><span class="conf-${esc(r.confidence)}">${esc(CONF[r.confidence])}</span> · ${esc(r.language_hint)}</p>
          <p class="root-counts"><b>${inList}</b> in the list · <b>${inRegion.length}</b> across the region · <button type="button" class="root-path" data-tag="root:${esc(r.root_id)}">Show them</button></p>
          ${inRegion.length ? `<p class="root-examples">${inRegion.slice(0, 8).map((c) => esc(c.name)).join(", ")}${inRegion.length > 8 ? `, and ${inRegion.length - 8} more` : ""}</p>` : ""}
          <div class="links">${srcLinks(r.source_ids)}</div>
        </article>`).join("") : `<p class="note">No roots under these tags.</p>`;
    }

    // ---- search suggestions: tags and word roots first, then place names; each ranked by "starts with" before "contains" ----
    let tagCounts = null;
    function suggest(q0, nTags = 3, nNames = 6) {
      const q = norm(q0).trim();
      if (!q) return { tags: [], names: [] };
      if (!tagCounts) { tagCounts = new Map(); items.forEach((it) => it.tags.forEach((t) => tagCounts.set(t, (tagCounts.get(t) || 0) + 1))); }
      const rank = (txt) => { const t = norm(txt); return t.startsWith(q) ? 0 : t.split(/[\s-]+/).some((w) => w.startsWith(q)) ? 1 : t.includes(q) ? 2 : -1; };
      const tags = [];
      node.forEach((n, id) => { const r = rank(n.label); if (r >= 0 && tagCounts.get(id)) tags.push({ id, label: n.label, path: pathText(n.parent_id || "") , r, n: tagCounts.get(id), kind: (KIND_ORDER.find(([t]) => t === id.split(".")[0]) || [null, "built"])[1] }); });
      lexicon.forEach((x) => {
        const id = "root:" + x.root_id, r = Math.min(...[x.root, ...(x.forms || "").split("|")].map((f) => rank(f.replace(/^-|-$/g, ""))).map((v) => (v < 0 ? 9 : v)));
        if (r < 9 && tagCounts.get(id)) tags.push({ id, label: x.root, path: x.gloss, r, n: tagCounts.get(id), kind: (KIND_ORDER.find(([t]) => t === String(x.tag_id).split(".")[0]) || [null, "built"])[1], root: true });
      });
      tags.sort((a, b) => a.r - b.r || b.n - a.n);
      const names = [], seen = new Set();
      items.forEach((it) => { const r = rank(it.name); if (r >= 0 && r < 2) names.push({ it, r }); });
      names.sort((a, b) => a.r - b.r || (a.it.scope === "list" ? 0 : 1) - (b.it.scope === "list" ? 0 : 1) || a.it.name.length - b.it.name.length || a.it.name.localeCompare(b.it.name));
      const out = [];
      for (const { it } of names) { const k = norm(it.name) + "|" + (it.district || ""); if (seen.has(k)) continue; seen.add(k); out.push(it); if (out.length >= nNames) break; }
      return { tags: tags.slice(0, nTags), names: out };
    }

    return {
      suggest,
      items, byId, match, filter, isFiltered, renderTree, renderFacets, renderRoots, previewIds,
      kindOfTag: (tid) => (KIND_ORDER.find(([t]) => t === String(tid).split(".")[0]) || [null, "built"])[1],
      open, facetOpen, facetLabel: (name, v) => (facetValues(name).find(([x]) => x === v) || [v, v])[1], ancestors, pathText, label, leafTags, detailHTML, rootsForQuery, lex,
      typeLabel: (t) => TYPE_LABEL[t] || t,
      under: (id, sel) => ancestors(id).some((a) => sel.has(a.tag_id)),
      stats: {
        roots: lexicon.length,
        region: items.filter((it) => it.scope === "region").length,
        regionMatched: items.filter((it) => it.scope === "region" && it.roots.length).length
      }
    };
  }

  window.PlaceRoots = { create };
})();
