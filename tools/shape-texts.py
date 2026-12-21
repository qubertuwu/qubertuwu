#!/usr/bin/env python3
"""Shape banner copy with HarfBuzz and export glyph outlines as em-normalised SVG paths.

Usage: python tools/shape-texts.py   (needs fonttools + uharfbuzz, e.g. from /tmp/opencode/fontenv)
Reads  data/banner-copy.json
Writes data/text-shapes.json   (committed, so build-hero.mjs needs Node only)
"""
import json
import os
import tempfile

import uharfbuzz as hb
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

FONTS = {
    # Main banner typeface: Golos Text SemiBold, used for every text string
    # except the nickname.
    "golos": {"file": "assets/fonts/GolosText[wght].ttf", "wght": 600, "precision": 2},
    # Nickname "Qbert": Fredoka SemiBold (wght=600, wdth=100).
    "fredoka": {
        "file": "assets/fonts/Fredoka[wdth,wght].ttf",
        "wght": 600,
        "wdth": 100,
        "precision": 2,
    },
}


PRECISION = 3


def ntos(v):
    s = f"{v:.{PRECISION}f}".rstrip("0").rstrip(".")
    return "0" if s in ("-0", "") else s


def load_static(path, wght, wdth=None):
    font = TTFont(path)
    if "fvar" in font:
        # Pin every axis: wght (and optional wdth) to the requested value,
        # any remaining axes to their default so the instance is fully static.
        location = {axis.axisTag: axis.defaultValue for axis in font["fvar"].axes}
        location["wght"] = wght
        if wdth is not None:
            location["wdth"] = wdth
        instantiateVariableFont(font, location, inplace=True)
    fd, tmp = tempfile.mkstemp(suffix=".ttf")
    os.close(fd)
    font.save(tmp)
    return font, tmp


def main():
    copy = json.load(open(os.path.join(ROOT, "data/banner-copy.json"), encoding="utf-8"))
    specs = {}
    for item in copy.values():
        specs.setdefault(item["font"], []).append(item["text"])

    out = {}
    global PRECISION
    for key, conf in FONTS.items():
        if key not in specs:
            continue
        PRECISION = conf["precision"]
        font, tmp = load_static(
            os.path.join(ROOT, conf["file"]), conf["wght"], conf.get("wdth")
        )
        try:
            upem = font["head"].unitsPerEm
            glyph_set = font.getGlyphSet()
            order = font.getGlyphOrder()
            os2 = font["OS/2"]
            hhea = font["hhea"]
            blob = hb.Blob.from_file_path(tmp)
            face = hb.Face(blob)
            hbfont = hb.Font(face)
            shapes = {}
            for text in specs[key]:
                buf = hb.Buffer()
                buf.add_str(text)
                buf.guess_segment_properties()
                hb.shape(
                    hbfont,
                    buf,
                    {"kern": True, "liga": False, "clig": False, "calt": False},
                )
                glyphs = []
                pen_x = 0.0
                for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
                    gname = order[info.codepoint]
                    raw = SVGPathPen(glyph_set, ntos=ntos)
                    # font units, y-up -> em units, y-down
                    tpen = TransformPen(raw, (1.0 / upem, 0, 0, -1.0 / upem, 0, 0))
                    glyph_set[gname].draw(tpen)
                    d = raw.getCommands()
                    x = (pen_x + pos.x_offset) / upem
                    adv = pos.x_advance / upem
                    glyphs.append(
                        {
                            "d": d,
                            "x": round(x, 4),
                            "adv": round(adv, 4),
                            "c": info.cluster,
                        }
                    )
                    pen_x += pos.x_advance
                width = round(pen_x / upem, 4)
                bp = BoundsPen(glyph_set)
                glyph_set[order[buf.glyph_infos[0].codepoint]].draw(bp)
                lsb = round(bp.bounds[0] / upem, 4) if bp.bounds else 0.0
                n = len(text)
                char_x = [None] * (n + 1)
                char_x[n] = width
                for g in glyphs:
                    c = g["c"]
                    if 0 <= c < n and char_x[c] is None:
                        char_x[c] = g["x"]
                # fill any gaps (combining marks etc.)
                last = 0.0
                for i in range(n + 1):
                    if char_x[i] is None:
                        char_x[i] = last
                    else:
                        last = char_x[i]
                shapes[text] = {"glyphs": glyphs, "width": width, "charX": char_x, "lsb": lsb}
            out[key] = {
                "upem": upem,
                "ascent": round(hhea.ascent / upem, 4),
                "descent": round(hhea.descent / upem, 4),
                "capHeight": round(getattr(os2, "sCapHeight", 0) / upem, 4),
                "xHeight": round(getattr(os2, "sxHeight", 0) / upem, 4),
                "shapes": shapes,
            }
        finally:
            os.unlink(tmp)

    dest = os.path.join(ROOT, "data/text-shapes.json")
    with open(dest, "w", encoding="utf-8") as fh:
        json.dump(out, fh, ensure_ascii=False, separators=(",", ":"))
    print("wrote", dest, os.path.getsize(dest), "bytes")


if __name__ == "__main__":
    main()
