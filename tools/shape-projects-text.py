#!/usr/bin/env python3
"""Shape Projects banner copy into SVG path outlines.

Reads TTF variable fonts (Unbounded, Golos Text, JetBrains Mono) from FONT_DIR
(default /tmp/opencode/fonts, override with env FONT_DIR) and writes
data/projects-text-shapes.json.  Needs fonttools + uharfbuzz (venv at
/tmp/opencode/fontenv).  The build script tools/build-projects.py only reads
the cached JSON, so it can run with the system python.
"""
import json
import os
import tempfile

import uharfbuzz as hb
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT_DIR = os.environ.get("FONT_DIR", "/tmp/opencode/fonts")

FONTS = {
    "unbounded": {"file": "Unbounded.ttf", "wght": 600},
    "golos": {"file": "GolosText.ttf", "wght": 500},
    "mono": {"file": "JetBrainsMono.ttf", "wght": 600},
}

STYLES = {
    "title": {"font": "unbounded", "size": 31, "tracking": 0, "wght": 600},
    "repo": {"font": "unbounded", "size": 19.5, "tracking": 0, "wght": 600},
    "owner": {"font": "mono", "size": 9, "tracking": 0.55, "wght": 600},
    "pill": {"font": "mono", "size": 10.5, "tracking": 0.9, "wght": 700},
    "count": {"font": "mono", "size": 11, "tracking": 0, "wght": 700},
    "body": {"font": "golos", "size": 13.4, "tracking": 0, "wght": 500},
    "chip": {"font": "mono", "size": 8.2, "tracking": 0.55, "wght": 600},
    "link": {"font": "mono", "size": 7.8, "tracking": 0.25, "wght": 500},
}

TEXTS = {
    "title": ["Projects"],
    "owner": ["qubertuwu /"],
    "repo": ["whitelist", "shlyuz"],
    "count": ["9", "0"],
    "pill": ["2 REPOS"],
    "body": [
        "Проверенные VPN-конфиги vless/vmess/trojan/ss",
        "с TCP-проверкой и автообновлением",
        "каждый час.",
        "Native desktop VPN & tunnel client for",
        "OpenCode — Cloudflare WARP &",
        "VLESS/Reality.",
    ],
    "chip": [
        "HTML", "VLESS / VMESS", "TCP CHECK", "HOURLY",
        "PYTHON", "CLOUDFLARE WARP", "VLESS / REALITY",
    ],
    "link": ["github.com/qubertuwu/whitelist", "github.com/qubertuwu/shlyuz"],
}


def n(v, p=2):
    s = ("%.*f" % (p, v)).rstrip("0").rstrip(".")
    return "0" if s in ("-0", "") else s


def load_font(fname, wght):
    f = TTFont(os.path.join(FONT_DIR, fname))
    if "fvar" in f:
        loc = {a.axisTag: a.defaultValue for a in f["fvar"].axes}
        loc["wght"] = wght
        instantiateVariableFont(f, loc, inplace=True)
    fd, tmp = tempfile.mkstemp(suffix=".ttf")
    os.close(fd)
    f.save(tmp)
    return f, tmp


def shape(style, text):
    font_key = STYLES[style]
    conf = FONTS[font_key["font"]]
    tt, tmp = load_font(conf["file"], font_key.get("wght", conf["wght"]))
    try:
        upem = tt["head"].unitsPerEm
        gs = tt.getGlyphSet()
        order = tt.getGlyphOrder()
        blob = hb.Blob.from_file_path(tmp)
        hf = hb.Font(hb.Face(blob))
        buf = hb.Buffer()
        buf.add_str(text)
        buf.guess_segment_properties()
        hb.shape(hf, buf, {"kern": True, "liga": False, "clig": False, "calt": False})
        size = font_key["size"]
        scale = size / upem
        track = font_key.get("tracking", 0)
        pen_x = 0.0
        parts = []
        for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
            gname = order[info.codepoint]
            raw = SVGPathPen(gs, ntos=lambda v, p=1: n(v, p))
            raw._transform = None
            from fontTools.pens.transformPen import TransformPen
            tp = TransformPen(raw, (scale, 0, 0, -scale, (pen_x + pos.x_offset * scale), 0))
            gs[gname].draw(tp)
            d = raw.getCommands()
            if d:
                parts.append(d)
            pen_x += pos.x_advance * scale + track
        width = pen_x - (track if len(buf.glyph_infos) else 0)
        return {"d": "".join(parts), "width": round(width, 2)}
    finally:
        os.unlink(tmp)


def main():
    out = {}
    for style, texts in TEXTS.items():
        for text in texts:
            out[style + "|" + text] = shape(style, text)
    dest = os.path.join(ROOT, "data/projects-text-shapes.json")
    with open(dest, "w", encoding="utf-8") as fh:
        json.dump(out, fh, ensure_ascii=False, separators=(",", ":"))
    print("wrote", dest, os.path.getsize(dest), "bytes")
    for k, v in out.items():
        print("  %-58s %6.1f" % (k[:58], v["width"]))


if __name__ == "__main__":
    main()
