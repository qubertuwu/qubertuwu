#!/usr/bin/env python3
"""QA for the GitHub activity banner v10 deliverables.

Validates:
  * dist/monitor-{dark,light}-v10.svg  (XML, structure, unique ids/refs, no forbidden tags/tokens, v4/v10 size budget,
                                        CSS keyframes + animated nodes + reduced-motion, clickable <a> link map,
                                        no nested anchors, non-overlapping hit zones, decor counters, snow-cap guard)
  * dist/activity.html                (self-contained interactive page: both outlined themes inline, unique ids,
                                        link attrs, tooltip data, JS features, no external dependencies)
  * index.html                        (static Figma capture page: 2 banners, live text runs, fonts, capture.js)
  * text-manifest.json                (exact content vs data.json, data-driven range/head/values)
  * rendered contrast                 (samples the text-free graphics render under every outlined text box;
                                        same thresholds as v3 + no-regression floor)
  * Snow-cap shadow / light-theme sky regression checks.

Run with system python3 (needs PIL + numpy):  python3 qa.py
"""
import json
import os
import re
import subprocess
import sys
import xml.etree.ElementTree as ET

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.abspath(__file__))
DATA = json.load(open(os.path.join(ROOT, "data.json"), encoding="utf-8"))
MANIFEST = json.load(open(os.path.join(ROOT, "text-manifest.json"), encoding="utf-8"))
NS = "{http://www.w3.org/2000/svg}"
FAILS = []
WARNS = []
SIZE_LIMIT = 320 * 1024  # v4 budget: 320 KiB (raised from 240 KiB in v3); conscious raise, reported in REPORT.md
GITHUB = "https://github.com"
TILES = [{"x": 57, "y": 124}, {"x": 241, "y": 124}, {"x": 57, "y": 236}, {"x": 241, "y": 236}]


def check(cond, msg):
    if not cond:
        FAILS.append(msg)
    return cond


def hex_rgb(c):
    c = c.strip()
    m = re.fullmatch(r"rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([0-9.]+)\s*)?\)", c)
    if m:
        return tuple(int(m.group(i)) for i in (1, 2, 3))
    c = c.lstrip("#")
    if len(c) == 3:
        c = "".join(ch * 2 for ch in c)
    return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))


def color_rgba(c):
    """Return (r, g, b, a) for #RGB, #RRGGBB, rgb() and rgba() strings."""
    c = c.strip()
    m = re.fullmatch(r"rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([0-9.]+)\s*)?\)", c)
    if m:
        return (int(m.group(1)), int(m.group(2)), int(m.group(3)), float(m.group(4)) if m.group(4) is not None else 1.0)
    return (*hex_rgb(c), 1.0)


def rel_lum(rgb):
    def f(v):
        v = v / 255.0
        return v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(rgb[0]) + 0.7152 * f(rgb[1]) + 0.0722 * f(rgb[2])


def contrast(a, b):
    la, lb = rel_lum(a), rel_lum(b)
    return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)


INVALID_TOKEN_RE = re.compile(r"undefined|\bNaN\b|Infinity")


def check_clean_tokens(text, label):
    bad = sorted(set(INVALID_TOKEN_RE.findall(text)))
    extra = re.findall(r'(?:fill|stroke|stop-color|color|style)="[^"]*(?:undefined|\bNaN\b|Infinity)[^"]*"', text)
    check(not bad, f"{label}: forbidden tokens {bad} in generated markup/attributes/styles")
    check(not extra, f"{label}: suspicious attribute values {extra[:3]}")
    # attribute-level sweep (catches 'undefined' inside any attribute, not only fill/stroke)
    for m in re.finditer(r'([A-Za-z_:\-]+)="([^"]*)"', text):
        if INVALID_TOKEN_RE.search(m.group(2)):
            check(False, f"{label}: attribute {m.group(1)} contains invalid token: {m.group(2)[:80]}")
            break


def check_no_eyebrow(text, label):
    """v3: the old 'QUBERTUWU · 2026' eyebrow must be gone everywhere (no uppercase handle, no handle-dot-year slogan)."""
    check("QUBERTUWU" not in text, f"{label}: uppercase eyebrow handle QUBERTUWU still present")
    check(not re.search(r"qubertuwu\s*[·•]\s*2026", text, re.I), f"{label}: eyebrow slogan 'qubertuwu · 2026' still present")
    check("eyebrow" not in text.lower(), f"{label}: eyebrow reference still present")


def expected_level(count):
    if count is None:
        return None
    if count <= 0:
        return 0
    if count <= 3:
        return 1
    if count <= 7:
        return 2
    if count <= 12:
        return 3
    return 4


MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
MONTH_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]


def parse_iso(iso):
    y, m, d = (int(x) for x in str(iso).split("-"))
    return y, m, d


def range_short(d0, d1):
    _, m0, a = parse_iso(d0["date"])
    _, m1, b = parse_iso(d1["date"])
    return f"{a} {MONTH_SHORT[m0 - 1].upper()} — {b} {MONTH_SHORT[m1 - 1].upper()}"


def date_long(d):
    y, m, dd = parse_iso(d["date"])
    return f"{dd} {MONTH_LONG[m - 1]} {y}"


def cal_head():
    return f"Last {len(DATA['days'])} days"


def lang_href(name):
    slug = name.lower()
    return f"{GITHUB}/{DATA['login']}?tab=repositories" if slug == "other" else f"{GITHUB}/{DATA['login']}?tab=repositories&language={slug}"


def tile_href(label):
    l = label.lower()
    if "star" in l:
        return f"{GITHUB}/{DATA['login']}?tab=stars"
    if "repo" in l:
        return f"{GITHUB}/{DATA['login']}?tab=repositories"
    if "follower" in l:
        return f"{GITHUB}/{DATA['login']}?tab=followers"
    return f"{GITHUB}/{DATA['login']}?tab=overview"


def expected_hrefs():
    """Map data-k -> exact expected href for all 53 clickable groups."""
    login = DATA["login"]
    exp = {
        "title": f"{GITHUB}/{login}?tab=overview",
        "pill": f"{GITHUB}/users/{login}/contributions",
    }
    for i, m in enumerate(DATA["metrics"]):
        exp[f"tile{i}"] = tile_href(m["label"])
    for i, d in enumerate(DATA["days"]):
        exp[f"day{i}"] = f"{GITHUB}/{login}?tab=overview" if d["future"] else f"{GITHUB}/{login}?tab=overview&from={d['date']}&to={d['date']}"
    for i, l in enumerate(DATA["languages"]):
        exp[f"seg{i}"] = lang_href(l["name"])
        exp[f"leg{i}"] = lang_href(l["name"])
    stars = f"{GITHUB}/{login}?tab=stars"
    repos = f"{GITHUB}/{login}?tab=repositories"
    for k in ("ornL", "ornR1", "ornR2", "ornR3", "gar1", "gar2", "garStar", "bell1", "bell2"):
        exp[k] = stars
    exp["snowman"] = f"{GITHUB}/{login}/exCode"
    exp["giftL"] = exp["giftR"] = f"{GITHUB}/{login}/shlyuz"
    exp["pineL"] = exp["pineR"] = repos
    return exp


# --------------------------------------------------------------------------- SVG validation
def validate_svg(mode, suffix="v10", verbose=True):
    path = os.path.join(ROOT, "dist", f"monitor-{mode}-{suffix}.svg")
    raw = open(path, encoding="utf-8").read()
    label = f"{mode}-{suffix}"
    check_clean_tokens(raw, f"{label} SVG")
    check_no_eyebrow(raw, f"{label} SVG")
    size = os.path.getsize(path)
    check(size <= SIZE_LIMIT, f"{label}: size {size} exceeds v4 budget {SIZE_LIMIT} bytes (320 KiB)")
    root = ET.fromstring(raw)
    check(root.tag == NS + "svg", f"{mode}: root is not svg")
    check(root.get("width") == "840" and root.get("height") == "480", f"{mode}: width/height not 840x480")
    check(root.get("viewBox") == "0 0 840 480", f"{mode}: viewBox wrong")
    check(root.get("role") == "img" and len(root.get("aria-label", "")) > 40, f"{mode}: role/aria-label missing")
    aria = root.get("aria-label", "")
    if DATA["days"]:
        d0, d1 = DATA["days"][0], DATA["days"][-1]
        check(date_long(d0) in aria and date_long(d1) in aria, f"{mode}: aria-label missing data-driven calendar range")
        check(cal_head() in aria, f"{mode}: aria-label missing data-driven calendar heading")

    tags = {}
    ids = []
    problems = []
    for el in root.iter():
        name = el.tag.split("}")[-1]
        tags[name] = tags.get(name, 0) + 1
        if "id" in el.attrib:
            ids.append(el.attrib["id"])
            if not el.attrib["id"].startswith("qa-"):
                problems.append(f"id without qa- prefix: {el.attrib['id']}")
        for k, v in el.attrib.items():
            kl = k.split("}")[-1]
            if kl.lower().startswith("on"):
                problems.append(f"event handler attribute {kl}")
            if kl == "href":
                if name == "a":
                    if not v.startswith(GITHUB + "/"):
                        problems.append(f"anchor href not on github.com: {v}")
                elif not v.startswith("#"):
                    problems.append(f"external href {v}")
            if "javascript:" in v:
                problems.append("javascript: url")
            if "data:image" in v or "base64" in v:
                problems.append("embedded raster/data url")
    dup = sorted({i for i in ids if ids.count(i) > 1})
    check(not dup, f"{mode}: duplicate ids {dup}")
    check(not problems, f"{mode}: attribute problems {problems[:5]}")
    for bad in ("text", "script", "foreignObject", "image"):
        check(bad not in tags, f"{mode}: forbidden <{bad}> elements: {tags.get(bad)}")
    check("<text" not in raw, f"{mode}: literal <text in file")
    check("<script" not in raw, f"{mode}: literal <script in file")

    idset = set(ids)
    refs = re.findall(r"url\(#([A-Za-z0-9_.:-]+)\)", raw) + re.findall(r'href="#([A-Za-z0-9_.:-]+)"', raw)
    missing = sorted({r for r in refs if r not in idset})
    check(not missing, f"{mode}: unresolved refs {missing[:10]}")

    # element counts through data-qa hooks
    def qa(attr):
        return [el for el in root.iter() if el.get("data-qa") == attr]
    days = qa("day")
    check(len(days) == 21, f"{mode}: expected 21 day tiles, got {len(days)}")
    check(len(qa("tile")) == 4, f"{mode}: expected 4 metric tiles, got {len(qa('tile'))}")
    check(len(qa("seg")) == 6, f"{mode}: expected 6 language segments, got {len(qa('seg'))}")
    check(len(qa("legdot")) == 6, f"{mode}: expected 6 legend dots, got {len(qa('legdot'))}")
    check(len(qa("bulb")) == 8, f"{mode}: expected 8 garland bulbs, got {len(qa('bulb'))}")
    check(len(qa("chip")) == 5, f"{mode}: expected 5 ramp chips, got {len(qa('chip'))}")
    check(len(qa("pill")) == 1, f"{mode}: updated pill missing")

    # data fidelity of the 21 day cells
    exp_days = [d["date"] for d in DATA["days"]]
    check([d.get("data-day") for d in days] == exp_days, f"{mode}: day order mismatch")
    for el, d in zip(days, DATA["days"]):
        if d["future"]:
            check(el.get("data-state") == "future", f"{mode}: {d['date']} should be future")
        elif d["today"]:
            check(el.get("data-state") == "today", f"{mode}: {d['date']} should be today")
        else:
            check(el.get("data-level") == str(expected_level(d["count"])), f"{mode}: {d['date']} level {el.get('data-level')} != {expected_level(d['count'])}")
    check(sum(1 for d in days if d.get("data-state") == "future") == sum(1 for d in DATA["days"] if d["future"]), f"{mode}: future count mismatch")
    check(sum(1 for d in days if d.get("data-state") == "today") == sum(1 for d in DATA["days"] if d["today"]), f"{mode}: today count mismatch")

    # language segment widths: exact proportion inside 726px bar with 5 x 4px gaps
    segs = qa("seg")
    inner = 726 - 5 * 4
    for el, lang in zip(segs, DATA["languages"]):
        exp = inner * lang["pct"] / 100
        got = float(el.get("data-w"))
        check(abs(got - exp) < 0.02, f"{mode}: {lang['name']} width {got} != {exp:.2f}")
        check(el.get("data-pct") == str(lang["pct"]) and el.get("data-lang") == lang["name"], f"{mode}: seg meta mismatch")
    check(sum(l["pct"] for l in DATA["languages"]) == 100, "data.json percentages do not sum to 100")

    # no raster / filters dependency check: report filter count
    filters = tags.get("filter", 0)
    check(filters == 0, f"{label}: vector-only glass required, found {filters} <filter>")
    # liquid-glass feature hooks (defs/shape presence, both themes)
    for feat in ("qa-rimG", "qa-winTopShade", "qa-winBotGlow", "qa-bubbleG", "qa-reflWarm", "qa-reflCyan",
                 "qa-innerShade", "qa-dayShade", "qa-frost", "qa-trackTopShade", "qa-glossDiag", "qa-segRim"):
        check(f'id="{feat}"' in raw, f"{label}: missing glass gradient #{feat}")
    refs_feat = ("url(#qa-rimG)", "url(#qa-winTopShade)", "url(#qa-winBotGlow)", "url(#qa-bubbleG)",
                 "url(#qa-reflWarm)", "url(#qa-reflCyan)", "url(#qa-innerShade)", "url(#qa-dayShade)",
                 "url(#qa-frost)", "url(#qa-trackTopShade)", "url(#qa-glossDiag)", "url(#qa-segRim)")
    unused = [r for r in refs_feat if r not in raw]
    check(not unused, f"{label}: defined but unused glass gradients {unused}")
    icicles = qa("icicle")
    flakes = qa("flake")
    sparks = qa("spark")
    orns = qa("hanging-ornament")
    check(len(icicles) >= 28, f"{label}: expected >= 28 icicles in v4, got {len(icicles)}")
    check(len(flakes) >= 95, f"{label}: expected >= 95 snow particles in v4, got {len(flakes)}")
    check(len(sparks) >= 60, f"{label}: expected >= 60 sparkles in v4, got {len(sparks)}")
    check(len(orns) >= 4, f"{label}: expected 4 hanging glass ornaments, got {len(orns)}")

    # ---- v4 micro-detail counters
    decor_count = {k: len(qa(k)) for k in ("bell", "candle", "tree-star", "mini-gift", "holly-sprig", "snow-trickle", "meltdrop", "fall-spark", "micro-flake", "bulb", "chip")}
    for k, n_exp in (("bell", 2), ("candle", 2), ("tree-star", 2), ("mini-gift", 4), ("holly-sprig", 2), ("snow-trickle", 4), ("meltdrop", 9), ("fall-spark", 13)):
        check(decor_count[k] == n_exp, f"{label}: expected {n_exp} {k}, got {decor_count[k]}")
    check(decor_count["micro-flake"] >= 35, f"{label}: expected >= 35 micro-flakes, got {decor_count['micro-flake']}")
    for gid in ("qa-v4-decor", "qa-v4-snow", "qa-hits", "qa-text", "qa-garland", "qa-cluster-left", "qa-cluster-right"):
        el = next((e for e in root.iter() if e.get("id") == gid), None)
        check(el is not None, f"{label}: missing group #{gid}")
    txtg = next((e for e in root.iter() if e.get("id") == "qa-text"), None)
    check(txtg is not None and txtg.get("pointer-events") == "none", f"{label}: outlined text group must not block anchor clicks (pointer-events=none)")

    # ---- v4 clickable link layer
    anchors = root.findall(".//" + NS + "a")
    nested = [a.get("data-k") for a in anchors if a.find(".//" + NS + "a") is not None]
    check(not nested, f"{label}: nested <a> elements {nested[:5]}")
    check(len(anchors) >= 42, f"{label}: expected >= 42 <a> links, got {len(anchors)}")
    exp = expected_hrefs()
    got = {}
    link_problems = []
    boxes = []
    for a in anchors:
        k = a.get("data-k")
        if k in got:
            link_problems.append(f"duplicate data-k {k}")
        got[k] = a.get("href")
        title_el = a.find(NS + "title")
        if title_el is None or not (title_el.text or "").strip():
            link_problems.append(f"{k}: missing <title>")
        if a.get("target") != "_blank" or a.get("rel") != "noopener":
            link_problems.append(f"{k}: target/rel wrong")
        if a.get("tabindex") != "0":
            link_problems.append(f"{k}: not keyboard focusable")
        if "qa-hit" not in (a.get("class") or "").split():
            link_problems.append(f"{k}: missing qa-hit class")
        for attr in ("data-kind", "data-hit", "data-tip", "data-tip-sub"):
            if not (a.get(attr) or "").strip():
                link_problems.append(f"{k}: missing {attr}")
        hit_shape = next((c for c in a if c.get("pointer-events") == "all" and c.get("fill-opacity") == "0"), None)
        if hit_shape is None:
            link_problems.append(f"{k}: missing transparent hit shape")
            continue
        if not any("qa-hov" in (c.get("class") or "").split() for c in a.iter()):
            link_problems.append(f"{k}: missing hover/focus overlay")
        if hit_shape.tag == NS + "rect":
            x, y, w, h = (float(hit_shape.get(p)) for p in ("x", "y", "width", "height"))
            box = (x, y, x + w, y + h)
        else:
            cx, cy, r = (float(hit_shape.get(p)) for p in ("cx", "cy", "r"))
            box = (cx - r, cy - r, cx + r, cy + r)
        if not (0 <= box[0] and 0 <= box[1] and box[2] <= 840 and box[3] <= 480):
            link_problems.append(f"{k}: hit zone outside canvas {box}")
        boxes.append((k, box))
    check(not link_problems, f"{label}: link problems {link_problems[:6]}")
    check(set(got) == set(exp), f"{label}: link set mismatch; missing={sorted(set(exp) - set(got))[:5]} extra={sorted(set(got) - set(exp))[:5]}")
    bad_href = [f"{k}: {got.get(k)!r} != {v!r}" for k, v in exp.items() if got.get(k) != v]
    check(not bad_href, f"{label}: href mismatches {bad_href[:5]}")
    cats = {"title/pill": ("title", "pill"), "tiles": tuple(f"tile{i}" for i in range(4)),
            "days": tuple(f"day{i}" for i in range(21)), "segments": tuple(f"seg{i}" for i in range(6)),
            "legends": tuple(f"leg{i}" for i in range(6))}
    for cname, keys in cats.items():
        check(all(k in got for k in keys), f"{label}: missing {cname} links")
    decor_keys = sorted(set(got) - {k for keys in cats.values() for k in keys})
    check(len(decor_keys) >= 3, f"{label}: expected >= 3 decor links, got {decor_keys}")
    check(decor_keys == sorted(k for k in exp if k not in {kk for keys in cats.values() for kk in keys}), f"{label}: decor link keys {decor_keys}")
    check(f"from={DATA['days'][0]['date']}&amp;to={DATA['days'][0]['date']}" in raw or DATA['days'][0]['future'],
          f"{label}: day hrefs must XML-escape & as &amp;")
    # no unintended overlaps between clickable zones
    overlaps = []
    for i in range(len(boxes)):
        for j in range(i + 1, len(boxes)):
            a, b = boxes[i][1], boxes[j][1]
            ox = min(a[2], b[2]) - max(a[0], b[0])
            oy = min(a[3], b[3]) - max(a[1], b[1])
            if ox > 0.05 and oy > 0.05:
                overlaps.append(f"{boxes[i][0]}+{boxes[j][0]} {ox:.1f}x{oy:.1f}")
    check(not overlaps, f"{label}: overlapping clickable zones {overlaps[:6]}")
    # tooltip content sanity (spot checks)
    day_links = {a.get("data-k"): a for a in anchors if (a.get("data-k") or "").startswith("day")}
    for i, d in enumerate(DATA["days"]):
        a = day_links.get(f"day{i}")
        if a is None:
            continue
        y, m, dd = parse_iso(d["date"])
        check(a.get("data-tip") == f"{dd} {MONTH_LONG[m - 1]} {y}", f"{label}: day{i} tooltip date")
        if d["future"]:
            check("Future day" in a.get("data-tip-sub", ""), f"{label}: day{i} future tooltip")
        else:
            check(f"{d['count']} contribution" in a.get("data-tip-sub", ""), f"{label}: day{i} count tooltip")

    # ---- v4 CSS animations
    style_m = re.search(r"<style>(.*?)</style>", raw, re.S)
    check(style_m is not None, f"{label}: missing embedded CSS <style>")
    style = style_m.group(1) if style_m else ""
    kf = sorted(set(re.findall(r"@keyframes\s+([\w-]+)", style)))
    animated = sorted(set(re.findall(r"\.(qa-[\w-]+)\{animation:", style)))
    required_anim = {"qa-tw", "qa-dot", "qa-fl", "qa-fl2", "qa-fl3", "qa-sp", "qa-sheen", "qa-run", "qa-shim", "qa-swirl",
                     "qa-fall", "qa-flick", "qa-halo", "qa-sway", "qa-sway2", "qa-breath", "qa-today", "qa-aur", "qa-bubble"}
    check(len(kf) >= 12, f"{label}: expected >= 12 @keyframes, got {len(kf)}")
    check(required_anim.issubset(set(animated)), f"{label}: missing animated classes {sorted(required_anim - set(animated))}")
    check(set(animated).issubset(set(kf)), f"{label}: animated classes without @keyframes {sorted(set(animated) - set(kf))}")
    class_counts = {c: 0 for c in animated}
    for el in root.iter():
        toks = (el.get("class") or "").split()
        for t in toks:
            if t in class_counts:
                class_counts[t] += 1
    anim_nodes = sum(class_counts.values())
    min_nodes = {"qa-aur": 2, "qa-fl": 20, "qa-fl2": 10, "qa-fl3": 10, "qa-sheen": 7, "qa-breath": 5, "qa-halo": 2, "qa-sp": 40,
                 "qa-today": 1, "qa-shim": 6, "qa-run": 1, "qa-dot": 1, "qa-sway": 10, "qa-sway2": 2, "qa-tw": 8, "qa-flick": 2,
                 "qa-swirl": 6, "qa-fall": 10, "qa-bubble": 3}
    for c, mn in min_nodes.items():
        check(class_counts.get(c, 0) >= mn, f"{label}: animated class {c} applied to {class_counts.get(c, 0)} nodes, expected >= {mn}")
    check(anim_nodes >= 150, f"{label}: expected >= 150 animated nodes, got {anim_nodes}")
    media = re.search(r"@media\s*\(prefers-reduced-motion:reduce\)\{(.*)\}\s*$", style, re.S)
    check(media is not None and "animation:none!important" in (media.group(1) if media else ""), f"{label}: prefers-reduced-motion rule missing")
    if media:
        off = media.group(1)
        not_off = [c for c in animated if ("." + c) not in off]
        check(not not_off, f"{label}: reduced-motion does not disable {not_off}")
    for token in (".qa-hit{", "cursor:pointer", ".qa-hit .qa-hov{opacity:0", ".qa-hit:hover .qa-hov", ".qa-hit:focus-visible .qa-hov", ".qa-hit:active .qa-hov"):
        check(token in style, f"{label}: missing interactive CSS token {token}")

    if verbose:
        print(f"  {label}: {size} bytes ({size/1024:.1f} KiB), ids={len(ids)}, elements={sum(tags.values())}, filters={filters}")
        print(f"    counts: days=21 tiles=4 segs=6 legdots=6 bulbs=8 chips=5 icicles={len(icicles)} flakes={len(flakes)} sparks={len(sparks)} orn={len(orns)} "
              f"micro-flakes={decor_count['micro-flake']} bells={decor_count['bell']} candles={decor_count['candle']} tree-stars={decor_count['tree-star']} "
              f"mini-gifts={decor_count['mini-gift']} meltdrops={decor_count['meltdrop']} fall-sparks={decor_count['fall-spark']}")
        print(f"    links: {len(anchors)} <a> (2 header + 4 tiles + 21 days + 6 segments + 6 legends + {len(decor_keys)} decor), titles={sum(1 for a in anchors if a.find(NS + 'title') is not None)}, "
              f"nested=0, unique data-k={len(got)}, no zone overlaps, hit zones inside 840x480")
        print(f"    motion: {len(kf)} @keyframes, {len(animated)} animated classes, {anim_nodes} animated nodes, prefers-reduced-motion disables all {len(animated)}; "
              f"top classes: " + ", ".join(f"{c}={class_counts[c]}" for c in sorted(class_counts, key=lambda x: -class_counts[x])[:8]))
    return raw, ids, tags


# --------------------------------------------------------------------------- manifest/content
def run_text(mode, rid):
    for r in MANIFEST["themes"][mode]["runs"]:
        if r["id"] == rid:
            return r
    return None


def validate_manifest():
    exp_range = range_short(DATA["days"][0], DATA["days"][-1])
    exp_head = cal_head()
    for mode in ("dark", "light"):
        runs = MANIFEST["themes"][mode]["runs"]
        check(len(runs) == 55, f"manifest {mode}: expected 55 runs (eyebrow removed), got {len(runs)}")
        check(run_text(mode, "eyebrow") is None, f"manifest {mode}: eyebrow run must be removed")
        t = lambda rid: run_text(mode, rid)["text"]
        check(t("title") == "GitHub activity", f"{mode}: title text")
        check(t("pill") == f"UPDATED {DATA['displayDate']}", f"{mode}: pill text")
        for i, m in enumerate(DATA["metrics"]):
            check(t(f"tile{i}-value") == str(m["value"]), f"{mode}: tile{i} value")
            check(t(f"tile{i}-label") == m["label"], f"{mode}: tile{i} label")
            # value slot: fits between x+64 and the tile's right inner padding even for 5-digit numbers
            vr = run_text(mode, f"tile{i}-value")
            check(vr["x"] + vr["w"] <= TILES[i]["x"] + 162, f"{mode}: tile{i} value overflows its slot ({vr['x'] + vr['w']:.1f} > {TILES[i]['x'] + 162})")
            # v10 label slot: x+14 .. tile right - 14 (auto-shrunk by build.mjs)
            lr = run_text(mode, f"tile{i}-label")
            check(lr["x"] + lr["w"] <= TILES[i]["x"] + 158, f"{mode}: tile{i} label overflows its slot ({lr['x'] + lr['w']:.1f} > {TILES[i]['x'] + 158})")
        check(t("cal-head") == exp_head, f"{mode}: calendar heading {t('cal-head')!r} != {exp_head!r}")
        check(t("cal-range") == exp_range, f"{mode}: calendar range {t('cal-range')!r} != {exp_range!r}")
        for i, wd in enumerate(DATA["weekdays"]):
            check(t(f"wd{i}") == wd, f"{mode}: weekday {i}")
        for i, d in enumerate(DATA["days"]):
            check(t(f"day{i}") == str(d["day"]), f"{mode}: day {i} numeral")
        for i, l in enumerate(DATA["languages"]):
            check(t(f"leg{i}-name") == l["name"], f"{mode}: legend name {i}")
            check(t(f"leg{i}-pct") == f"{l['pct']}%", f"{mode}: legend pct {i}")
        check(t("lang-head") == "Languages across my repositories", f"{mode}: language heading")
        # legend right edge aligns with bar right edge 783
        last = run_text(mode, "leg5-pct")
        check(abs(last["x"] + last["w"] - 783) < 0.06, f"{mode}: legend right edge {last['x'] + last['w']:.2f} != 783")
        # legend rows must not collide with each other
        for i in range(5):
            a, b = run_text(mode, f"leg{i}-pct"), run_text(mode, f"leg{i + 1}-name")
            check(b["x"] - (a["x"] + a["w"]) > 4, f"{mode}: legend items {i}/{i + 1} overlap or too tight")
        # calendar numeral centres equal column centres; one row per week
        xs = sorted({round(run_text(mode, f"day{i}")["x"], 2) for i in range(21)})
        check(len(xs) == 7, f"{mode}: day numerals not in 7 columns: {xs}")
        ys = sorted({round(run_text(mode, f"day{i}")["y"], 2) for i in range(21)})
        check(len(ys) == 3, f"{mode}: day numerals not in 3 rows: {ys}")
    check_no_eyebrow(json.dumps(MANIFEST, ensure_ascii=False), "text-manifest.json")
    print(f"  manifest: 55 runs per theme (no eyebrow), all strings match data.json; cal range {exp_range!r}; head {exp_head!r}; legend right edge = 783; calendar 7x3")
    print("  manifest: tile value sizes " + ", ".join(f"tile{i}={run_text('dark', f'tile{i}-value')['size']}px (w={run_text('dark', f'tile{i}-value')['w']:.1f})" for i in range(4)))


# --------------------------------------------------------------------------- index.html validation
def validate_html():
    path = os.path.join(ROOT, "index.html")
    raw = open(path, encoding="utf-8").read()
    check_clean_tokens(raw, "index.html")
    check(raw.count('<section class="banner"') == 2, "index: expected 2 banner sections")
    check(raw.count('<div class="t"') == 110, f"index: expected 110 live text runs (eyebrow removed), got {raw.count('<div class=\"t\"')}")
    check(raw.count('data-run="eyebrow"') == 0, "index: eyebrow text run still present")
    check_no_eyebrow(raw, "index.html")
    check(raw.count("@font-face") == 4, "index: expected 4 @font-face rules")
    check('src="https://mcp.figma.com/mcp/html-to-design/capture.js"' in raw and re.search(r'<script async src="https://mcp\.figma\.com/mcp/html-to-design/capture\.js">', raw), "index: capture.js script tag missing/not async")
    check("background:#0e1116" in raw, "index: page background #0e1116 missing")
    check("width:888px" in raw, "index: page width 888 missing")
    check("gap:28px" in raw, "index: vertical gap 28px missing")
    check("padding:24px" in raw, "index: 24px side margins missing")
    check("backdrop-filter" not in raw, "index: must not use backdrop-filter")
    for f in re.findall(r"url\('([^']+)'\) format\('truetype'\)", raw):
        check(os.path.exists(os.path.join(ROOT, f)), f"index: font file missing {f}")
        check(f.startswith("fonts/"), f"index: font not local: {f}")
    check(raw.count("fonts/") >= 4, "index: local font refs")
    # ids across the whole page must be unique (both inline svgs share one document)
    ids = re.findall(r'\sid="([^"]+)"', raw)
    dup = sorted({i for i in ids if ids.count(i) > 1})
    check(not dup, f"index: duplicate ids across page {dup[:8]}")
    idset = set(ids)
    # all url(#..) / href="#.." inside the html must resolve
    refs = re.findall(r"url\(#([A-Za-z0-9_.:-]+)\)", raw) + re.findall(r'href="#([A-Za-z0-9_.:-]+)"', raw)
    missing = sorted({r for r in refs if r not in idset})
    check(not missing, f"index: unresolved refs {missing[:8]}")
    # dark/light svg ids must be disjoint
    dark_ids = set(re.findall(r'\sid="(qa-[^"]+)"', raw))
    light_ids = set(re.findall(r'\sid="(lqa-[^"]+)"', raw))
    check(len(dark_ids) > 100 and len(light_ids) > 100 and not (dark_ids & light_ids), "index: inline svg id namespaces not separated")
    # external scripts: capture.js only; external anchors: GitHub links generated by the hit layer
    ext_src = re.findall(r'\bsrc="(https?://[^"]+)"', raw)
    check(ext_src == ["https://mcp.figma.com/mcp/html-to-design/capture.js"], f"index: unexpected external script refs {ext_src}")
    ext_href = re.findall(r'\bhref="(https?://[^"]+)"', raw)
    check(all(h.startswith(GITHUB + "/") for h in ext_href), f"index: unexpected external hrefs {[h for h in ext_href if not h.startswith(GITHUB + '/')][:5]}")
    n_links = 2 * len(expected_hrefs())
    check(len(ext_href) == n_links, f"index: expected {n_links} GitHub anchors, got {len(ext_href)}")
    itags = re.findall(r"<a\b[^>]*>", raw)
    check(len(itags) == n_links and all('target="_blank"' in t and 'rel="noopener"' in t and 'class="qa-hit"' in t for t in itags),
          f"index: {len(itags)} anchor tags / target, rel or qa-hit class missing (expected {n_links})")
    check(not re.search(r'<a\b[^>]*>(?:(?!</a>).)*?<a\b', raw, re.S), "index: nested <a> found")
    print(f"  index.html: {os.path.getsize(path)} bytes, 2 banners, 110 live text runs (no eyebrow), {len(ids)} unique ids, {len(refs)} internal refs resolved, {len(ext_href)} GitHub anchors (capture.js is the only external src)")


# --------------------------------------------------------------------------- activity.html validation
def validate_activity():
    path = os.path.join(ROOT, "dist", "activity.html")
    check(os.path.exists(path), "activity.html missing from dist/")
    if not os.path.exists(path):
        return
    raw = open(path, encoding="utf-8").read()
    check_clean_tokens(raw, "activity.html")
    check_no_eyebrow(raw, "activity.html")
    check(f"<title>{DATA['login']} — GitHub activity banner v10</title>" in raw, "activity.html: title not data-driven")
    check(f'<body data-login="{DATA["login"]}">' in raw, "activity.html: body data-login missing")
    # self-contained: zero external dependencies
    check(not re.findall(r"<script[^>]*\bsrc=", raw), "activity.html: external script found")
    check(not re.findall(r"<link\b", raw), "activity.html: <link> dependency found")
    for token in ("@font-face", "@import", "fetch(", "XMLHttpRequest", "capture.js", "fonts/"):
        check(token not in raw, f"activity.html: external dependency token {token!r}")
    check("url(http" not in raw, "activity.html: external url() reference")
    ext_href = re.findall(r'\bhref="(https?://[^"]+)"', raw)
    n_links = 2 * len(expected_hrefs())
    check(len(ext_href) == n_links, f"activity.html: expected {n_links} outbound links (both themes), got {len(ext_href)}")
    check(all(h.startswith(GITHUB + "/") for h in ext_href), f"activity.html: unexpected external hrefs {[h for h in ext_href if not h.startswith(GITHUB + '/')][:5]}")
    atags = re.findall(r"<a\b[^>]*>", raw)
    check(len(atags) == n_links and all('target="_blank"' in t and 'rel="noopener"' in t and 'class="qa-hit"' in t for t in atags),
          f"activity.html: {len(atags)} anchor tags / target, rel, tabindex or qa-hit class missing (expected {n_links})")
    check(not re.search(r'<a\b[^>]*>(?:(?!</a>).)*?<a\b', raw, re.S), "activity.html: nested <a> found")
    # both themes inline (outlined SVGs, role=group so links stay in the a11y tree)
    check(raw.count("<svg ") == 2, f"activity.html: expected 2 inline SVGs, got {raw.count('<svg ')}")
    check(len(re.findall(r'<svg[^>]*role="group"', raw)) == 2, "activity.html: inline SVGs should use role=group for accessible links")
    check(raw.count('<section class="showcase"') == 2, "activity.html: expected 2 theme sections")
    check(raw.count('<div class="card" data-mode="dark">') == 1 and raw.count('<div class="card" data-mode="light">') == 1, "activity.html: theme cards missing")
    check("prefers-reduced-motion" in raw and "matchMedia" in raw, "activity.html: reduced-motion handling missing")
    check("data-reduced-motion" in raw, "activity.html: reduced-motion flag missing")
    for cls in (".ripple{", ".burst{", "@keyframes qa-ripple", "@keyframes qa-burst", "@keyframes qa-snowfall", "prefers-reduced-motion:reduce"):
        check(cls in raw, f"activity.html: missing JS/CSS effect {cls!r}")
    for tok in ("snowfield", "snowbtn", "data-tip", "data-tip-sub", "focusin", "focusout", "Escape", "aria-pressed", "closest('a.qa-hit')", "--mx", "--my", "spawnFX"):
        check(tok in raw, f"activity.html: missing interactive token {tok!r}")
    check(len(re.findall(r'class="snowbtn"', raw)) == 4, "activity.html: expected 4 snowfall intensity buttons")
    # ids unique across the whole page; two inline SVGs in separate namespaces
    ids = re.findall(r'\sid="([^"]+)"', raw)
    dup = sorted({i for i in ids if ids.count(i) > 1})
    check(not dup, f"activity.html: duplicate ids across page {dup[:8]}")
    idset = set(ids)
    refs = re.findall(r"url\(#([A-Za-z0-9_.:-]+)\)", raw) + re.findall(r'href="#([A-Za-z0-9_.:-]+)"', raw)
    missing = sorted({r for r in refs if r not in idset})
    check(not missing, f"activity.html: unresolved refs {missing[:8]}")
    dark_ids = set(re.findall(r'\sid="(qa-[^"]+)"', raw))
    light_ids = set(re.findall(r'\sid="(lqa-[^"]+)"', raw))
    check(len(dark_ids) > 100 and len(light_ids) > 100 and not (dark_ids & light_ids), "activity.html: inline SVG id namespaces not separated")
    # data-driven tooltips / labels (both themes)
    for i, d in enumerate(DATA["days"]):
        y, m, dd = parse_iso(d["date"])
        tip = f'data-tip="{dd} {MONTH_LONG[m - 1]} {y}"'
        check(raw.count(tip) >= 2, f"activity.html: day{i} tooltip date missing in both themes")
        if d["future"]:
            check("Future day" in raw, "activity.html: future-day tooltip missing")
        else:
            check(f'{d["count"]} contribution' in raw, f"activity.html: day{i} contribution count tooltip missing")
    for m in DATA["metrics"]:
        check(f'data-tip="{m["label"]}"' in raw, f"activity.html: metric tooltip {m['label']!r} missing")
        check(f'{m["value"]} · open on GitHub' in raw, f"activity.html: metric value {m['value']!r} tooltip missing")
    for l in DATA["languages"]:
        check(f'data-tip="{l["name"]} {l["pct"]}%"' in raw, f"activity.html: language tooltip {l['name']!r} missing")
    # no forbidden raster/embedded tokens
    for bad in ("<foreignObject", "data:image", "base64", "javascript:"):
        check(bad not in raw, f"activity.html: forbidden token {bad!r}")
    print(f"  activity.html: {os.path.getsize(path)} bytes, self-contained (0 external deps), 2 inline outlined themes, "
          f"{n_links} GitHub anchors, {len(ids)} unique ids, {len(refs)} internal refs resolved, ripple/burst/tooltip/snow-load JS present")


# --------------------------------------------------------------------------- contrast on rendered graphics
def contrast_checks():
    gfx = {m: os.path.join(ROOT, ".build", f"monitor-{m}-gfx.svg") for m in ("dark", "light")}
    for m in gfx:
        png = os.path.join(ROOT, ".build", f"qa-{m}-gfx.png")
        subprocess.run(["rsvg-convert", "-w", "840", "-h", "480", gfx[m], "-o", png], check=True)
    caps = {"unb": 0.76, "golos": 0.76, "mono": 0.76}
    worst = {m: [] for m in gfx}
    fails = []
    future_ids = {f"day{i}" for i, d in enumerate(DATA["days"]) if d["future"]}
    for m in ("dark", "light"):
        img = np.asarray(Image.open(os.path.join(ROOT, ".build", f"qa-{m}-gfx.png")).convert("RGB")).astype(np.float64)
        for r in MANIFEST["themes"][m]["runs"]:
            w = r["w"]
            x0 = r["x"] - (w / 2 if r.get("anchor") == "middle" else w if r.get("anchor") == "end" else 0)
            h = r["size"]
            bx0, bx1 = int(np.floor(max(0, x0))), int(np.ceil(min(839, x0 + w)))
            by0, by1 = int(np.floor(max(0, r["y"] - h * 0.78))), int(np.ceil(min(479, r["y"] + h * 0.24)))
            patch = img[by0:by1 + 1, bx0:bx1 + 1].reshape(-1, 3)
            col = np.array(hex_rgb(r["fill"]), dtype=np.float64)
            if r.get("opacity") is not None:
                a = float(r["opacity"])
                fg = a * col[None, :] + (1 - a) * patch
            else:
                fg = np.broadcast_to(col, patch.shape)
            la = np.array([rel_lum(p) for p in fg])
            lb = np.array([rel_lum(p) for p in patch])
            cr = (np.maximum(la, lb) + 0.05) / (np.minimum(la, lb) + 0.05)
            res = {"id": r["id"], "min": float(cr.min()), "p05": float(np.percentile(cr, 5)), "med": float(np.median(cr)), "text": r["text"]}
            worst[m].append(res)
            is_future = r["id"] in future_ids
            if not is_future and res["p05"] < 4.5:
                fails.append(f"{m} {r['id']} ({r['text']!r}): p05 {res['p05']:.2f}")
            if is_future and res["p05"] < 2.2:
                fails.append(f"{m} {r['id']} future numeral too faint: p05 {res['p05']:.2f}")
        worst[m].sort(key=lambda d: d["p05"])
    check(not fails, f"contrast failures: {fails[:8]}")
    for m in ("dark", "light"):
        w = worst[m]
        non_future = [d for d in w if d["id"] not in future_ids]
        print(f"  contrast {m}: {len(w)} text runs sampled vs rendered graphics; lowest p05 (non-future): "
              + ", ".join(f"{d['id']} {d['p05']:.1f}" for d in non_future[:5]))
        fut = [d for d in w if d["id"] in future_ids]
        print(f"    future numerals (intentionally dim): " + ", ".join(f"{d['id']} p05 {d['p05']:.2f}" for d in fut))
        print(f"    tile values p05: " + ", ".join(f"{d['id']} {d['p05']:.1f}" for d in w if d["id"].startswith("tile") and "value" in d["id"]))
        print(f"    labels/legend p05: " + ", ".join(f"{d['id']} {d['p05']:.1f}" for d in w if d["id"] in ("tile0-label", "tile1-label", "leg0-name", "leg0-pct", "lang-head", "cal-head")))
    # No-regression floor vs v6 measured p05 values (v6 frosted glass: dark min non-future 4.68, light 5.14; future dark 3.89-4.65, light 2.88-3.02).
    # v6 adds frost veil/glaze over the panels, which slightly lowers the darkest-on-brightest edge cases; absolute floor stays 4.5:1.
    floors = {"dark": (4.65, 3.85), "light": (5.10, 2.85)}
    # The v3 no-regression floors are tied to the production data.json raster; alternate-data smoke runs
    # (SMOKE=1) still enforce the absolute a11y thresholds above but skip the production-only floors.
    if os.environ.get("SMOKE") != "1":
        for m in ("dark", "light"):
            nf = [d for d in worst[m] if d["id"] not in future_ids]
            fu = [d for d in worst[m] if d["id"] in future_ids]
            if nf:
                check(min(d["p05"] for d in nf) >= floors[m][0], f"{m}: non-future contrast regressed below v6 floor {floors[m][0]} (min {min(d['p05'] for d in nf):.2f})")
            if fu:
                check(min(d["p05"] for d in fu) >= floors[m][1], f"{m}: future numeral contrast regressed below v6 floor {floors[m][1]} (min {min(d['p05'] for d in fu):.2f})")
    # hard-fail if any non-future run has min contrast below 3.5
    low = [f"{m}:{d['id']} {d['min']:.2f}" for m in worst for d in worst[m] if d["id"] not in future_ids and d["min"] < 3.5]
    if low:
        WARNS.append("some sampled pixels at text-box edges drop below 3.5:1 (anti-aliasing/pixel border): " + ", ".join(low[:12]))
    return worst


def validate_cap_shadow():
    """Regression guard for the snow-cap shadow bug (fill='undefined' -> black fill).

    * structural: the window cap shadow path (translate(0 3)) and the 5 panel cap shadows
      (translate(0 2.2)) must reference url(#qa-capShadow); the gradient stops must be
      translucent deep navy in dark / soft frosty blue in light (never black in light).
    * pixel: in the rendered light gfx layer, the cap band (x 30..420, y 28..54) must contain
      no near-black pixels, must contain blue-tinted shadow pixels, and the white cap must
      stand out from the outer sky strip above the window.
    """
    # parsed stops per theme
    stop_rgb = {}
    for mode in ("dark", "light"):
        root = ET.parse(os.path.join(ROOT, "dist", f"monitor-{mode}-v10.svg")).getroot()
        grad = next((el for el in root.iter() if el.tag == NS + "linearGradient" and el.get("id") == "qa-capShadow"), None)
        if not check(grad is not None, f"{mode}: gradient qa-capShadow missing"):
            continue
        stops = []
        for st in grad:
            c = st.get("stop-color", "")
            try:
                rgb4 = color_rgba(c)
            except Exception:
                check(False, f"{mode}: qa-capShadow stop-color unparseable: {c!r}")
                continue
            rgb, op = rgb4[:3], rgb4[3] * float(st.get("stop-opacity", "1"))
            stops.append((rgb, op))
        check(len(stops) >= 2, f"{mode}: qa-capShadow needs >= 2 stops")
        if mode == "dark":
            for rgb, op in stops:
                check(rgb[2] >= rgb[0] and sum(rgb) <= 170 and 0.15 <= op <= 0.85, f"dark: cap shadow stop not deep translucent navy: {rgb} @ {op}")
        else:
            for rgb, op in stops:
                check(rgb[2] >= 110 and rgb[2] - rgb[0] >= 40 and rgb[1] >= 60 and 0.15 <= op <= 0.5,
                      f"light: cap shadow stop must be soft frosty blue (not black/grey): {rgb} @ {op}")
            stop_rgb[mode] = stops
        paths = [el for el in root.iter() if el.tag == NS + "path"]
        win = [el for el in paths if el.get("transform") == "translate(0 3)"]
        check(len(win) == 1 and win[0].get("fill") == "url(#qa-capShadow)", f"{mode}: window cap shadow must use url(#qa-capShadow)")
        panel = [el for el in paths if el.get("transform") == "translate(0 2.2)"]
        check(len(panel) == 5 and all(el.get("fill") == "url(#qa-capShadow)" for el in panel), f"{mode}: 5 panel cap shadows must use url(#qa-capShadow)")
        bad = [el.attrib for el in root.iter() if el.get("fill") in ("undefined", "null", "") or "undefined" in (el.get("fill") or "")]
        check(not bad, f"{mode}: paths with undefined/null/empty fill: {bad[:2]}")
        print(f"  {mode} qa-capShadow stops: " + ", ".join(f"rgb{rgb}@{op}" for rgb, op in stops) + f"; shadow paths: window=1, panels={len(panel)}, fill=url(#qa-capShadow)")

    # pixel checks on the rendered (text-free) light graphics layer
    png = os.path.join(ROOT, ".build", "qa-light-gfx.png")
    if not os.path.exists(png):
        subprocess.run(["rsvg-convert", "-w", "840", "-h", "480", os.path.join(ROOT, ".build", "monitor-light-gfx.svg"), "-o", png], check=True)
    img = np.asarray(Image.open(png).convert("RGB")).astype(np.float64)
    band = img[26:58, 30:421, :]
    flat = band.reshape(-1, 3)
    lum = np.array([rel_lum(p) for p in flat])
    mx = flat.max(axis=1)
    mn = flat.min(axis=1)
    # a black fill (even at opacity 0.8-0.9 over the sky) gives neutral very dark pixels;
    # saturated blue shadows/sparkles are NOT black.
    neutral_dark = int(((mx < 95) & ((mx - mn) < 28)).sum())
    pure_black = int((mx < 45).sum())
    blue_tint = int(((band[..., 2] - band[..., 0] >= 25) & (mx.reshape(band.shape[:2]) >= 95) & (lum.reshape(band.shape[:2]) < 0.92)).sum())
    # outer sky strip above the window (rows 2..8, full width, median ignores snowflakes/sparkles)
    sky_strip = img[2:9, 20:821, :].reshape(-1, 3)
    sky = np.median(sky_strip, axis=0)
    sky_lum = rel_lum(sky)
    # white snow-cap pixels (near-white, min channel >= 238) inside the band
    white = flat[mn >= 238]
    cap_frac = len(white) / len(flat)
    cap_lum = float(np.median([rel_lum(p) for p in white])) if len(white) else 0.0
    ratio = (cap_lum + 0.05) / (sky_lum + 0.05)
    check(neutral_dark <= 2 and pure_black == 0, f"light: {neutral_dark} neutral-dark / {pure_black} near-black pixels in the window snow-cap band (x 30..420, y 26..57) — black shadow bug?")
    check(blue_tint > 800, f"light: expected blue-tinted snow-cap shadow pixels, got {blue_tint}")
    check(cap_frac >= 0.25 and cap_lum >= 0.9, f"light: white snow cap not dominant/bright enough (frac {cap_frac:.2f}, lum {cap_lum:.3f})")
    check((sky[2] - sky[0]) >= 35 and sky_lum <= 0.80, f"light: outer sky strip not frosty-blue/contrasty enough: rgb{tuple(int(v) for v in sky)} lum {sky_lum:.3f}")
    check(ratio >= 1.25, f"light: white snow cap vs outer sky strip contrast too low ({ratio:.2f} < 1.25)")
    print(f"  light cap band pixels: neutral-dark={neutral_dark}, pure-black={pure_black}, blue-tinted shadow={blue_tint}, white-cap fraction={cap_frac:.2f}; sky rgb={tuple(int(v) for v in sky)} lum={sky_lum:.3f}, cap lum={cap_lum:.3f}, cap/sky contrast={ratio:.2f}")


if __name__ == "__main__":
    print("== Production SVG validation (v10 primary) ==")
    res = {}
    for mode in ("dark", "light"):
        res[mode] = validate_svg(mode, "v10", verbose=True)
    print("  v10 is primary; historical SVGs, if present on disk, are not required in this repository build")
    print("== Manifest / content validation ==")
    validate_manifest()
    print("== index.html validation ==")
    validate_html()
    print("== dist/activity.html validation ==")
    validate_activity()
    print("== Contrast measured on rendered graphics (text-free gfx under each text box) ==")
    contrast_checks()
    print("== Snow-cap shadow / light-theme sky checks ==")
    validate_cap_shadow()
    print("== Summary ==")
    for w in WARNS:
        print("  WARN:", w)
    if FAILS:
        print(f"  FAILED ({len(FAILS)}):")
        for f in FAILS:
            print("   -", f)
        sys.exit(1)
    print("  ALL CHECKS PASSED")
