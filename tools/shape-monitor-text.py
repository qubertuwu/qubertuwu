#!/usr/bin/env python3
"""Shape SYSTEM MONITOR copy with HarfBuzz and export glyph outlines as em-normalised SVG paths.

Usage: python tools/shape-monitor-text.py   (needs fonttools + uharfbuzz, e.g. from /tmp/opencode/fontenv)
Reads  data/stats.json
Writes data/monitor-text-shapes.json   (committed, so build-monitor.mjs needs Node only)
"""
import json
import os
import tempfile

import uharfbuzz as hb
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

FONTS = {
    # Golos Text SemiBold: title, metric values, language names, mini stats values.
    "golos": {"file": "assets/fonts/GolosText[wght].ttf", "wght": 600},
    # JetBrains Mono Medium: captions, metric labels, percentages, legends.
    "mono500": {"file": "assets/fonts/JetBrainsMono-Medium.ttf"},
    # JetBrains Mono SemiBold: section headings.
    "mono600": {"file": "assets/fonts/JetBrainsMono-SemiBold.ttf"},
}

PRECISION = 2


def ntos(v):
    s = f"{v:.{PRECISION}f}".rstrip("0").rstrip(".")
    return "0" if s in ("-0", "") else s


def load_font(path, wght=None):
    """Return (TTFont, temp path or None) with variable axes pinned if needed."""
    font = TTFont(path)
    if "fvar" in font:
        location = {a.axisTag: a.defaultValue for a in font["fvar"].axes}
        location["wght"] = wght
        instantiateVariableFont(font, location, inplace=True)
        fd, tmp = tempfile.mkstemp(suffix=".ttf")
        os.close(fd)
        font.save(tmp)
        return font, tmp
    return font, None


def typeset(text):
    """Shape one string into per-glyph outlines in em units (y-down)."""
    buf = hb.Buffer()
    buf.add_str(text)
    buf.guess_segment_properties()
    hb.shape(HBFONT, buf, {"kern": True, "liga": False, "clig": False, "calt": False})
    glyphs = []
    pen_x = 0.0
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        gname = ORDER[info.codepoint]
        raw = SVGPathPen(GLYPH_SET, ntos=ntos)
        # font units, y-up -> em units, y-down
        tpen = TransformPen(raw, (1.0 / UPEM, 0, 0, -1.0 / UPEM, 0, 0))
        GLYPH_SET[gname].draw(tpen)
        glyphs.append(
            {
                "d": raw.getCommands(),
                "x": round((pen_x + pos.x_offset) / UPEM, 4),
                "adv": round(pos.x_advance / UPEM, 4),
                "c": info.cluster,
            }
        )
        pen_x += pos.x_advance
    return {"glyphs": glyphs, "width": round(pen_x / UPEM, 4)}


def main():
    global HBFONT, GLYPH_SET, ORDER, UPEM
    stats = json.load(open(os.path.join(ROOT, "data/stats.json"), encoding="utf-8"))
    year = stats["year"]
    weeks = stats["weeks"]
    max_week = max(weeks)
    active_weeks = sum(1 for v in weeks if v > 0)
    metrics = [
        str(stats["commits"]),
        str(stats["stars"]),
        str(stats["publicRepos"]),
        str(stats["followers"]),
    ]
    langs = stats["languages"]

    specs = {
        "golos": [
            "SYSTEM MONITOR",
            *metrics,
            *[l["name"] for l in langs],
            str(max_week),
            str(active_weeks),
        ],
        "mono500": [
            f"UPDATED {stats['displayDate']}",
            f"COMMITS · {year}",
            "STARS",
            "PUBLIC REPOS",
            "FOLLOWERS",
            *[f"{l['pct']}%" for l in langs],
            f"JAN — DEC {year}",
            "PEAK WEEK",
            "ACTIVE WEEKS",
        ],
        "mono600": ["TOP LANGUAGES", "52-WEEK ACTIVITY"],
    }

    out = {}
    for key, conf in FONTS.items():
        font, tmp = load_font(os.path.join(ROOT, conf["file"]), conf.get("wght"))
        try:
            UPEM = font["head"].unitsPerEm
            GLYPH_SET = font.getGlyphSet()
            ORDER = font.getGlyphOrder()
            path = tmp or os.path.join(ROOT, conf["file"])
            blob = hb.Blob.from_file_path(path)
            face = hb.Face(blob)
            HBFONT = hb.Font(face)
            hhea = font["hhea"]
            os2 = font["OS/2"]
            shapes = {}
            for text in dict.fromkeys(specs[key]):
                missing = [ch for ch in text if ord(ch) not in font.getBestCmap()]
                if missing:
                    raise SystemExit(f"{key}: missing glyphs for {missing!r} in {text!r}")
                shapes[text] = typeset(text)
            out[key] = {
                "upem": UPEM,
                "ascent": round(hhea.ascent / UPEM, 4),
                "descent": round(hhea.descent / UPEM, 4),
                "capHeight": round(getattr(os2, "sCapHeight", 0) / UPEM, 4),
                "xHeight": round(getattr(os2, "sxHeight", 0) / UPEM, 4),
                "shapes": shapes,
            }
        finally:
            if tmp:
                os.unlink(tmp)

    dest = os.path.join(ROOT, "data/monitor-text-shapes.json")
    with open(dest, "w", encoding="utf-8") as fh:
        json.dump(out, fh, ensure_ascii=False, separators=(",", ":"))
    print("wrote", dest, os.path.getsize(dest), "bytes")
    for key, data in out.items():
        print(f"  {key}: {len(data['shapes'])} strings")


if __name__ == "__main__":
    main()
