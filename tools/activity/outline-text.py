#!/usr/bin/env python3
"""Shape text runs for the GitHub activity banner (v3) with HarfBuzz and emit SVG outlines.

Usage:
  python outline-text.py measure <req.json> <res.json>
  python outline-text.py outline <manifest.json>

`measure` returns advance widths + font metrics (used by build.mjs for layout and for
the live HTML text layers in index.html). `outline` replaces the <!--QA-TEXT--> marker in
each graphics-only SVG with <path> outlines (no <text> elements remain).
"""
import json
import os
import re
import sys
import tempfile

import uharfbuzz as hb
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = os.path.dirname(os.path.abspath(__file__))

FONTS = {
    "unb600": {"file": "fonts/Unbounded-var.ttf", "wght": 600},
    "golos500": {"file": "fonts/GolosText-var.ttf", "wght": 500},
    "golos600": {"file": "fonts/GolosText-var.ttf", "wght": 600},
    "mono500": {"file": "fonts/JetBrainsMono-Medium.ttf"},
    "mono600": {"file": "fonts/JetBrainsMono-SemiBold.ttf"},
}


def ntos(v):
    s = f"{v:.1f}".rstrip("0").rstrip(".")
    return "0" if s in ("-0", "") else s


class Face:
    def __init__(self, key):
        conf = FONTS[key]
        font = TTFont(os.path.join(ROOT, conf["file"]))
        tmp = None
        if "fvar" in font:
            loc = {a.axisTag: a.defaultValue for a in font["fvar"].axes}
            loc["wght"] = conf["wght"]
            instantiateVariableFont(font, loc, inplace=True)
            fd, tmp = tempfile.mkstemp(suffix=".ttf")
            os.close(fd)
            font.save(tmp)
        self._tmp = tmp
        self.upem = font["head"].unitsPerEm
        self.glyphset = font.getGlyphSet()
        self.order = font.getGlyphOrder()
        self.cmap = set(font.getBestCmap().keys())
        self.asc = font["hhea"].ascent / self.upem
        self.desc = font["hhea"].descent / self.upem
        path = tmp or os.path.join(ROOT, conf["file"])
        blob = hb.Blob.from_file_path(path)
        self.hb = hb.Font(hb.Face(blob))

    def shape(self, text, size, ls=0.0):
        for ch in text:
            if ord(ch) not in self.cmap:
                raise SystemExit(f"missing glyph {ch!r} in font for {text!r}")
        buf = hb.Buffer()
        buf.add_str(text)
        buf.guess_segment_properties()
        hb.shape(self.hb, buf, {"kern": True, "liga": False, "clig": False, "calt": False})
        s = size / self.upem
        glyphs = []
        pen = 0.0
        for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
            glyphs.append((self.order[info.codepoint], pen + pos.x_offset * s, -pos.y_offset * s))
            pen += pos.x_advance * s + ls
        width = sum(p.x_advance for p in buf.glyph_positions) * s + ls * max(0, len(glyphs) - 1)
        return glyphs, width, s

    def close(self):
        if self._tmp and os.path.exists(self._tmp):
            os.unlink(self._tmp)


_FACES = {}


def face(key):
    if key not in _FACES:
        _FACES[key] = Face(key)
    return _FACES[key]


def measure(req, res):
    widths = {}
    metrics = {}
    for item in req:
        fc = face(item["font"])
        _, w, _ = fc.shape(item["text"], item["size"], item.get("ls", 0.0))
        widths[item["k"]] = round(w, 3)
        metrics[item["font"]] = {"asc": round(fc.asc, 4), "desc": round(fc.desc, 4), "upem": fc.upem}
    json.dump({"widths": widths, "metrics": metrics}, open(res, "w", encoding="utf-8"), indent=1)
    print(f"measured {len(widths)} strings")


_PATH_TOK = re.compile(r"([MLHVQZ])([^MLHVQZ]*)")
_PATH_NUM = re.compile(r"-?\d+(?:\.\d+)?")


def relpath(d):
    """Re-encode an absolute SVGPathPen path as compact relative commands.

    Every absolute target parsed here is already rounded to 1 decimal (ntos), so
    relative deltas computed from those rounded points are exact 1-decimal values:
    the geometry is identical, only the command encoding changes (saves ~34% bytes).
    """
    out = []
    px = py = 0.0
    sx = sy = 0.0
    last = None
    for m in _PATH_TOK.finditer(d):
        cmd = m.group(1)
        nums = [float(x) for x in _PATH_NUM.findall(m.group(2))]
        if cmd == "Z":
            out.append("z")
            last = "z"
            px, py = sx, sy
            continue
        if cmd == "M":
            x, y = nums[0], nums[1]
            out.append(f"M{ntos(x)} {ntos(y)}")
            px, py, sx, sy, last = x, y, x, y, "M"
            rest = nums[2:]
            for i in range(0, len(rest), 2):
                x, y = rest[i], rest[i + 1]
                seg = ntos(x - px) + " " + ntos(y - py)
                out.append((" " if last == "l" else "l") + seg)
                last = "l"
                px, py = x, y
        elif cmd == "L":
            for i in range(0, len(nums), 2):
                x, y = nums[i], nums[i + 1]
                seg = ntos(x - px) + " " + ntos(y - py)
                out.append((" " if last == "l" else "l") + seg)
                last = "l"
                px, py = x, y
        elif cmd == "H":
            for x in nums:
                seg = ntos(x - px)
                out.append((" " if last == "h" else "h") + seg)
                last = "h"
                px = x
        elif cmd == "V":
            for y in nums:
                seg = ntos(y - py)
                out.append((" " if last == "v" else "v") + seg)
                last = "v"
                py = y
        elif cmd == "Q":
            for i in range(0, len(nums), 4):
                x1, y1, x, y = nums[i:i + 4]
                # in SVG relative q all coordinate pairs are relative to the current point
                seg = " ".join((ntos(x1 - px), ntos(y1 - py), ntos(x - px), ntos(y - py)))
                out.append((" " if last == "q" else "q") + seg)
                last = "q"
                px, py = x, y
    return "".join(out).replace(" -", "-")


def outline_run(run):
    fc = face(run["font"])
    size = float(run["size"])
    ls = float(run.get("ls", 0.0))
    glyphs, width, s = fc.shape(run["text"], size, ls)
    anchor = run.get("anchor", "start")
    x = float(run["x"])
    y = float(run["y"])
    start = x - (width / 2 if anchor == "middle" else width if anchor == "end" else 0)
    parts = []
    for gname, gx, gy in glyphs:
        raw = SVGPathPen(fc.glyphset, ntos=ntos)
        tp = TransformPen(raw, (s, 0, 0, -s, start + gx, y + gy))
        fc.glyphset[gname].draw(tp)
        d = raw.getCommands()
        if d:
            parts.append(relpath(d))
    attrs = [f'fill="{run["fill"]}"']
    if run.get("opacity") is not None and abs(run["opacity"] - 1) > 1e-6:
        attrs.append(f'fill-opacity="{run["opacity"]}"')
    return f'<path {" ".join(attrs)} d="{"".join(parts)}"/>'


def outline(manifest_path):
    manifest = json.load(open(manifest_path, encoding="utf-8"))
    for theme, info in manifest["themes"].items():
        svg = open(os.path.join(ROOT, info["gfx"]), encoding="utf-8").read()
        marker = "<!--QA-TEXT-->"
        if marker not in svg:
            raise SystemExit(f"{info['gfx']}: marker missing")
        group = ['<g id="qa-text" role="presentation" pointer-events="none">']
        for run in info["runs"]:
            group.append(outline_run(run))
        group.append("</g>")
        out = svg.replace(marker, "\n".join(group))
        dest = os.path.join(ROOT, info["out"])
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        open(dest, "w", encoding="utf-8").write(out)
        print(f"wrote {info['out']}  {os.path.getsize(dest)} bytes  ({len(info['runs'])} text runs)")


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    if cmd == "measure":
        req = json.load(open(sys.argv[2], encoding="utf-8"))
        measure(req, sys.argv[3])
    elif cmd == "outline":
        outline(sys.argv[2])
    else:
        raise SystemExit("usage: outline-text.py measure <req> <res> | outline <manifest>")
