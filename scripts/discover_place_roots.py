#!/usr/bin/env python3
"""Find candidate name pieces by computer, then break every name every plausible way.

Reads name_corpus.csv and root_lexicon.csv. Nothing here assigns a meaning: a piece found by the
computer is a candidate until a source glosses it.

Step 1  Words. Every name is split into words (letters only, four or more), and each distinct word
        counts once, so a name repeated across many villages does not dominate.
Step 2  Endings and beginnings. Every ending (and beginning) of two to seven letters that leaves at
        least two letters behind is counted across the distinct words.
Step 3  Boundaries. A real piece is preceded (or followed) by many different letters: Harris's
        successor variety, measured here as the entropy of the neighbouring letter in bits. An ending
        like "ettu" fails because almost every word with it really ends in "bettu".
Step 4  Breakings. Each word is cut into one to four pieces in every possible way. Pieces that are
        known forms or candidates cost -log2 of their share of all piece uses; leftover letters cost
        more per letter. The cheapest three breakings are kept, with their share of the probability.
"""
import csv, json, math, re, sys, collections
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data" / "place-name-meanings"
OUT_VIS = ROOT / "visualization" / "place-name-meanings" / "process.json"

MIN_TYPES, MIN_H, MAX_SHARE = 6, 1.5, 0.5
LEFTOVER_BITS = 4.5   # cost per leftover letter, plus a fixed cost per leftover chunk
LEFTOVER_FIXED = 6.0

def words_of(name):
    return [w for w in re.findall(r"[a-z]+", name.lower()) if len(w) >= 4]

def entropy(counter):
    n = sum(counter.values())
    return -sum(c / n * math.log2(c / n) for c in counter.values()) if n else 0.0

def main():
    corpus = list(csv.DictReader(open(DATA / "name_corpus.csv", encoding="utf-8")))
    lex = list(csv.DictReader(open(DATA / "root_lexicon.csv", encoding="utf-8")))
    form_root = {}
    for r in lex:
        for f in r["forms"].split("|"):
            f = f.strip("-").lower()
            if len(f) >= 2: form_root.setdefault(f, r["root_id"])

    occ = collections.Counter()
    for r in corpus:
        for w in words_of(r["name"]): occ[w] += 1
    types = sorted(occ)

    stages = {"names": len(corpus), "word_tokens": sum(occ.values()), "distinct_words": len(types)}
    found = []
    for pos in ("suffix", "prefix"):
        seen = collections.defaultdict(set); nb = collections.defaultdict(collections.Counter)
        for w in types:
            for k in range(2, 8):
                if len(w) - k < 2: break
                piece = w[-k:] if pos == "suffix" else w[:k]
                neighbour = w[-k - 1] if pos == "suffix" else w[k]
                seen[piece].add(w); nb[piece][neighbour] += 1
        stages[f"{pos}_strings_tried"] = len(seen)
        often = [p for p in seen if len(seen[p]) >= MIN_TYPES]
        stages[f"{pos}_frequent"] = len(often)
        for p in often:
            h = entropy(nb[p]); share = max(nb[p].values()) / sum(nb[p].values())
            if h < MIN_H or share > MAX_SHARE or len(p) < 3: continue
            ex = sorted(seen[p], key=lambda w: (-occ[w], w))
            # a known form with a letter or two stuck on (a linking vowel: "a+katte") is not a new piece
            inner = next((p[i:] if pos == "suffix" else p[:len(p) - i] for i in (1, 2)
                          if len(p) - i >= 3 and (p[i:] if pos == "suffix" else p[:len(p) - i]) in form_root), "")
            found.append({"morph": p, "position": pos, "words": len(seen[p]), "uses": sum(occ[w] for w in seen[p]),
                          "branch_bits": round(h, 2), "top_neighbour_share": round(share, 2),
                          "known_root": form_root.get(p, ""), "extends": form_root.get(inner, "") if not form_root.get(p) else "", "examples": ex[:6]})
        stages[f"{pos}_boundaries"] = sum(1 for f in found if f["position"] == pos)

    found.sort(key=lambda f: (-f["words"], f["morph"]))
    stages["candidates"] = len(found)
    stages["candidates_known"] = sum(1 for f in found if f["known_root"])
    stages["candidates_extend_known"] = sum(1 for f in found if f["extends"])
    stages["candidates_new"] = stages["candidates"] - stages["candidates_known"] - stages["candidates_extend_known"]
    known_roots_hit = {f["known_root"] for f in found if f["known_root"]}
    stages["lexicon_roots"] = len(lex)
    stages["lexicon_roots_rediscovered"] = len(known_roots_hit)

    # piece costs: candidate counts plus known forms (weighted by the words they end or start)
    uses = collections.Counter()
    for f in found: uses[f["morph"]] += f["words"]
    for form in form_root:
        if form not in uses:
            uses[form] += max(1, sum(1 for w in types if w.endswith(form) or w.startswith(form)))
    total = sum(uses.values())
    cost = {p: -math.log2(c / total) for p, c in uses.items()}
    ext = {f["morph"] for f in found if f["extends"]}
    status = lambda p: ("known" if p in form_root or p in ext else "candidate") if p in cost else "leftover"

    def breakings(w):
        n = len(w); out = []
        def rec(i, parts):
            if i == n:
                out.append(parts); return
            if len(parts) == 4:
                return
            for j in range(i + 2, n + 1):
                if n - j == 1: continue
                rec(j, parts + [w[i:j]])
        rec(0, [])
        scored = []
        for parts in out:
            bits = 0.0
            for p in parts:
                bits += cost[p] if p in cost else LEFTOVER_FIXED + LEFTOVER_BITS * len(p)
            scored.append((bits, parts))
        scored.sort(key=lambda t: (t[0], len(t[1])))
        top = scored[:3]
        z = sum(2 ** -(b - top[0][0]) for b, _ in top)
        return [{"pieces": parts, "status": [status(p) for p in parts], "bits": round(b, 1),
                 "share": round(2 ** -(b - top[0][0]) / z, 2)} for b, parts in top]

    rows, by_word = [], {}
    for w in types:
        by_word[w] = breakings(w)
    for r in corpus:
        for w in words_of(r["name"]):
            for k, b in enumerate(by_word[w], 1):
                rows.append({"corpus_id": r["corpus_id"], "name": r["name"], "word": w, "rank": k,
                             "breaking": "·".join(b["pieces"]), "piece_status": "·".join(b["status"]),
                             "bits": b["bits"], "share": b["share"]})
    best = [by_word[w][0] for w in types]
    stages["words_fully_explained"] = sum(1 for b in best if "leftover" not in b["status"] and len(b["pieces"]) > 1)
    stages["words_with_new_piece"] = sum(1 for b in best if "candidate" in b["status"])
    stages["words_ambiguous"] = sum(1 for w in types if len(by_word[w]) > 1 and by_word[w][0]["share"] < 0.6)

    with open(DATA / "root_candidates.csv", "w", newline="", encoding="utf-8") as fh:
        wr = csv.writer(fh)
        wr.writerow(["morph", "position", "distinct_words", "uses", "branch_entropy_bits", "top_neighbour_share", "status", "known_root_id", "examples"])
        for f in found:
            wr.writerow([f["morph"], f["position"], f["words"], f["uses"], f["branch_bits"], f["top_neighbour_share"],
                         "known form" if f["known_root"] else ("known form plus a linking letter" if f["extends"] else "new candidate (unglossed)"), f["known_root"] or f["extends"], ";".join(f["examples"])])
    with open(DATA / "name_breakings.csv", "w", newline="", encoding="utf-8") as fh:
        wr = csv.DictWriter(fh, fieldnames=list(rows[0])); wr.writeheader(); wr.writerows(rows)

    # what the film and the page need
    def nbr(p, pos):
        c = collections.Counter()
        for w in types:
            if len(w) - len(p) >= 2 and (w.endswith(p) if pos == "suffix" else w.startswith(p)):
                c[w[-len(p) - 1] if pos == "suffix" else w[len(p)]] += 1
        return c.most_common()
    demo = {}
    for p in ("bettu", "ettu", "tu", "adka", "dka"):
        demo[p] = {"neighbours": nbr(p, "suffix")[:10], "bits": round(entropy(collections.Counter(dict(nbr(p, "suffix")))), 2)}
    picks = ["kalladka", "hosabettu", "nirmarga", "kodikal", "padubidri", "kallianpur", "bolumbettu", "moodabidri",
             "panambur", "surathkal", "kotekar", "bajpe", "mulki", "kateel", "kinnigoli", "haleyangadi", "belthangady"]
    examples = {w: by_word[w] for w in picks if w in by_word}
    json.dump({"stages": stages, "thresholds": {"min_words": MIN_TYPES, "min_branch_bits": MIN_H, "max_neighbour_share": MAX_SHARE,
                                                 "leftover_bits_per_letter": LEFTOVER_BITS, "leftover_fixed_bits": LEFTOVER_FIXED},
               "candidates": [{k: f[k] for k in ("morph", "position", "words", "branch_bits", "top_neighbour_share", "known_root", "extends", "examples")} for f in found],
               "boundary_demo": demo, "examples": examples,
               "breakings": {w: [[b["pieces"], b["status"], b["share"]] for b in by_word[w]] for w in types}},
              open(OUT_VIS, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print(json.dumps(stages, indent=1))
    print("new:", [(f["morph"], f["words"]) for f in found if not f["known_root"] and not f["extends"]][:70])
    print("ext:", [(f["morph"], f["extends"]) for f in found if f["extends"]])
    print("known:", [(f["morph"], f["known_root"]) for f in found if f["known_root"]][:60])
    for w, bs in examples.items():
        print(w, [("·".join(b["pieces"]), b["share"]) for b in bs])

if __name__ == "__main__":
    main()
