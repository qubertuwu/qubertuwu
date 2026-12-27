#!/usr/bin/env python3
"""Build the animated Projects README banner (dark + light, v7).

Concept: "Orbital Mission Control" — a deep-space telemetry HUD (dark) and a
daylight aerospace blueprint (light). 840x450 canvas with a 10px transparent
strip on top and a 440px tall clipped window (r28). Two chamfered mission
panels for the repositories (qubertuwu/whitelist in gold, qubertuwu/shlyuz in
violet), star-chart grid, orbital rings, constellation lines, radar dial,
telemetry bars and a glowing planet horizon. All copy is outline paths from
data/projects-text-shapes.json (Golos Text SemiBold 600 for headings, repo
names and body; JetBrains Mono for owner, meta, chips and links).

CSS keyframes only; no fonts, scripts, SMIL or external resources.
Writes assets/projects-{dark,light}-v7.svg and data/readme-projects.html.
"""
import json
import math
import os
import random

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, "assets")
VER = "v7"
TEXT = json.load(open(os.path.join(ROOT, "data/projects-text-shapes.json"), encoding="utf-8"))

TITLE = "Qubert — Projects"
ALT = ("Projects: qubertuwu/whitelist — HTML · ★ 9 — Проверенные VPN-конфиги vless/vmess/trojan/ss "
       "с TCP-проверкой и автообновлением каждый час. qubertuwu/shlyuz — Python · ★ 0 — Native desktop "
       "VPN & tunnel client for OpenCode — Cloudflare WARP & VLESS/Reality. Animated mission-control "
       "banner with orbital rings, star chart and telemetry panels.")
DESC = ("Animated Projects banner in an orbital mission-control style: two chamfered telemetry panels — "
        "whitelist (HTML, 9 stars) and shlyuz (Python, 0 stars) — over a star chart with concentric orbit "
        "rings, a rotating radar sweep, constellation lines, signal bars, a planet horizon and satellite "
        "track. Dark theme is deep-space HUD, light theme is an aerospace blueprint.")

DARK = dict(
    theme="dark",
    bg0="#030711", bg1="#071326", bg2="#0B1D39",
    grid="rgba(140,205,255,.075)", gridMajor="rgba(140,205,255,.14)",
    star="#F2FBFF", starDim="rgba(190,225,255,.62)",
    title="#F5FAFF", body="#DCEBFA", ownerGold="#FFD98C", ownerViolet="#D4C7FF",
    linkGold="#FFD98C", linkViolet="#CFC2FF", chipText="#E8F3FF",
    gold="#FFD166", violet="#B49CFF", cyan="#66DFFF",
    panel0="rgba(18,38,70,.95)", panel1="rgba(5,12,27,.97)",
    panelGoldEdge="rgba(255,209,102,.82)", panelVioletEdge="rgba(180,164,255,.86)",
    panelInGold="rgba(255,209,102,.10)", panelInViolet="rgba(164,146,255,.12)",
    divider="rgba(170,210,245,.32)", tick="rgba(170,215,255,.34)",
    chipBg="rgba(10,24,46,.9)", chipGold="rgba(255,217,140,.58)", chipViolet="rgba(205,191,255,.6)",
    iconGold="#FFE4A8", iconViolet="#E4DAFF",
    starA="#FFE59A", starB="#F5A623",
    planet0="#123A60", planet1="#07162C", planetRim="rgba(102,223,255,.72)",
    orbit="rgba(140,208,255,.30)", orbitBright="rgba(102,223,255,.55)",
    halo="rgba(76,195,242,.20)", halo2="rgba(139,124,255,.16)",
    glint="rgba(200,236,255,.22)", shadow="rgba(0,0,0,.55)",
    radar1="rgba(102,223,255,.34)", radar2="rgba(102,223,255,0)",
)

LIGHT = dict(
    theme="light",
    bg0="#F5FBFF", bg1="#E3F2FF", bg2="#CBE6FC",
    grid="rgba(20,96,160,.09)", gridMajor="rgba(20,96,160,.18)",
    star="#1A5B94", starDim="rgba(26,91,148,.52)",
    title="#09213C", body="#123553", ownerGold="#8A5A0B", ownerViolet="#5737BE",
    linkGold="#8A5A0B", linkViolet="#5737BE", chipText="#173959",
    gold="#D98A00", violet="#6A4BD0", cyan="#0A86B8",
    panel0="rgba(255,255,255,.96)", panel1="rgba(241,249,255,.97)",
    panelGoldEdge="rgba(190,128,12,.88)", panelVioletEdge="rgba(106,75,208,.86)",
    panelInGold="rgba(255,214,140,.38)", panelInViolet="rgba(206,192,255,.36)",
    divider="rgba(22,86,140,.26)", tick="rgba(22,86,140,.38)",
    chipBg="rgba(255,255,255,.92)", chipGold="rgba(183,120,8,.72)", chipViolet="rgba(106,75,208,.7)",
    iconGold="#99630A", iconViolet="#5536BE",
    starA="#F8C653", starB="#E08A00",
    planet0="#BFE2FB", planet1="#E8F6FF", planetRim="rgba(28,118,180,.72)",
    orbit="rgba(24,106,170,.32)", orbitBright="rgba(10,134,184,.62)",
    halo="rgba(76,195,242,.20)", halo2="rgba(139,124,255,.14)",
    glint="rgba(255,255,255,.72)", shadow="rgba(20,62,105,.18)",
    radar1="rgba(10,134,184,.28)", radar2="rgba(10,134,184,0)",
)

CSS = (
    ".j-bg{animation:j-fade .6s ease both}"
    ".j-scene{animation:j-fade .7s ease both}"
    ".j-panel{animation:j-panel .75s cubic-bezier(.2,.8,.24,1) var(--d,0ms) both}"
    ".j-pop{animation:j-pop .55s cubic-bezier(.2,.8,.24,1) var(--d,0ms) both}"
    ".j-orbit{transform-box:view-box;transform-origin:420px 454px;animation:j-orbit var(--od,26s) linear infinite}"
    ".j-orbit-r{transform-box:view-box;transform-origin:420px 454px;animation:j-orbit var(--od,26s) linear infinite}"
    ".j-sweep{transform-box:fill-box;transform-origin:center;animation:j-sweep 9s linear infinite}"
    ".j-sweep2{transform-box:fill-box;transform-origin:center;animation:j-sweep 12s linear reverse infinite}"
    ".j-tw{animation:j-tw var(--td,3.2s) ease-in-out var(--dl,0s) infinite alternate}"
    ".j-blink{animation:j-blink var(--td,2.4s) steps(1,end) var(--dl,0s) infinite}"
    ".j-signal{transform-box:fill-box;transform-origin:center bottom;animation:j-signal var(--td,1.8s) ease-in-out var(--dl,0s) infinite alternate}"
    ".j-scan{animation:j-scan var(--sd,6s) linear var(--sl,0s) infinite}"
    ".j-glint{opacity:0;animation:j-glint 10s linear var(--gd,0s) infinite}"
    ".j-dash{animation:j-dash var(--dd,14s) linear infinite}"
    ".j-float{animation:j-float var(--td,7s) ease-in-out var(--dl,0s) infinite alternate}"
    "@keyframes j-fade{from{opacity:0}to{opacity:1}}"
    "@keyframes j-panel{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}"
    "@keyframes j-pop{from{opacity:0;transform:scale(.94)}to{opacity:1;transform:scale(1)}}"
    "@keyframes j-orbit{to{transform:rotate(360deg)}}"
    "@keyframes j-orbit-r{to{transform:rotate(-360deg)}}"
    "@keyframes j-sweep{to{transform:rotate(360deg)}}"
    "@keyframes j-sweep2{to{transform:rotate(360deg)}}"
    "@keyframes j-tw{from{opacity:.25}to{opacity:1}}"
    "@keyframes j-blink{0%,60%{opacity:1}61%,100%{opacity:.22}}"
    "@keyframes j-signal{from{transform:scaleY(.35)}to{transform:scaleY(1)}}"
    "@keyframes j-scan{0%{transform:translateX(-380px);opacity:0}8%{opacity:.55}92%{opacity:.55}100%{transform:translateX(390px);opacity:0}}"
    "@keyframes j-glint{0%{opacity:0;transform:translateX(0)}2.5%{opacity:.5}11%{opacity:.5;transform:translateX(var(--gw,460px))}17%,100%{opacity:0;transform:translateX(var(--gw,460px))}}"
    "@keyframes j-dash{to{stroke-dashoffset:-160}}"
    "@keyframes j-float{from{transform:translateY(-1.6px)}to{transform:translateY(1.8px)}}"
    "@media (prefers-reduced-motion:reduce){.j-bg,.j-scene,.j-panel,.j-pop,.j-orbit,.j-orbit-r,.j-sweep,.j-sweep2,.j-tw,.j-blink,.j-signal,.j-scan,.j-glint,.j-dash,.j-float,[class^='j-'],[class*=' j-']{animation:none!important}.j-glint{opacity:0}}"
)


def f(v, p=1):
    s = ("%.*f" % (p, v)).rstrip("0").rstrip(".")
    return "0" if s in ("-0", "") else s


def T(style, s, x, y, fill, op=None, extra=""):
    e = TEXT[style + "|" + s]
    o = ' opacity="%s"' % f(op, 2) if op is not None else ""
    return '<path d="%s" transform="translate(%s %s)" fill="%s"%s%s/>' % (
        e["d"], f(x, 1), f(y, 1), fill, o, extra)


def tw(style, s):
    return TEXT[style + "|" + s]["width"]


def Tscaled(style, s, x, y, scale, fill, anchor="start"):
    e = TEXT[style + "|" + s]
    w = e["width"] * scale
    if anchor == "middle":
        x -= w / 2
    elif anchor == "end":
        x -= w
    return '<g transform="translate(%s %s) scale(%s)"><path d="%s" fill="%s"/></g>' % (
        f(x, 2), f(y, 2), f(scale, 3), e["d"], fill)


def sparkle_d(r):
    k = r * 0.16
    pts = [(-r, 0), (-k, -k), (0, -r), (k, -k), (r, 0), (k, k), (0, r), (-k, k)]
    d = "M%s 0" % f(-r)
    ctrl = [(pts[0], pts[1], pts[2]), (pts[2], pts[3], pts[4]), (pts[4], pts[5], pts[6]), (pts[6], pts[7], pts[0])]
    for a, c, b in ctrl:
        d += "Q%s %s %s %s" % (f(c[0]), f(c[1]), f(b[0]), f(b[1]))
    return d + "Z"


def star_d(r, inner=0.44):
    pts = []
    for i in range(10):
        a = -math.pi / 2 + i * math.pi / 5
        rr = r if i % 2 == 0 else r * inner
        pts.append("%s %s" % (f(rr * math.cos(a), 2), f(rr * math.sin(a), 2)))
    return "M" + "L".join(pts) + "Z"


def poly(points):
    return "M" + "L".join("%s %s" % (f(x, 2), f(y, 2)) for x, y in points) + "Z"


def chamfer(x, y, w, h, tl=14, br=14):
    """Asymmetric HUD panel: top-left and bottom-right corners cut."""
    return ("M%s %sH%sV%sL%s %sH%sV%sZ" % (
        f(x + tl), f(y), f(x + w), f(y + h - br), f(x + w - br), f(y + h), f(x), f(y + tl)))


def lin(id_, stops, x1=0, y1=0, x2=0, y2=1):
    body = "".join('<stop offset="%s" stop-color="%s"%s/>' % (
        f(o, 2), c, (' stop-opacity="%s"' % f(a, 2)) if a is not None else "")
        for o, c, a in [((s + (None,))[:3] if len(s) == 2 else s) for s in stops])
    return '<linearGradient id="%s" x1="%s" y1="%s" x2="%s" y2="%s">%s</linearGradient>' % (id_, x1, y1, x2, y2, body)


def rad(id_, stops, cx=0.5, cy=0.5, r=0.5):
    body = "".join('<stop offset="%s" stop-color="%s"%s/>' % (
        f(o, 2), c, (' stop-opacity="%s"' % f(a, 2)) if a is not None else "")
        for o, c, a in [((s + (None,))[:3] if len(s) == 2 else s) for s in stops])
    return '<radialGradient id="%s" cx="%s" cy="%s" r="%s">%s</radialGradient>' % (id_, f(cx, 2), f(cy, 2), f(r, 2), body)


def defs(p):
    d = []
    a = d.append
    a("<style><![CDATA[%s]]></style>" % CSS)
    a(lin("j-bg", [(0, p["bg0"]), (0.55, p["bg1"]), (1, p["bg2"])]))
    a(rad("j-haloA", [(0, p["halo"]), (0.55, p["halo"], 0.4), (1, p["halo"], 0)]))
    a(rad("j-haloB", [(0, p["halo2"]), (0.55, p["halo2"], 0.4), (1, p["halo2"], 0)]))
    a(lin("j-planet", [(0, p["planet0"]), (0.35, p["planet0"]), (1, p["planet1"])]))
    a(lin("j-planetRim", [(0, "rgba(255,255,255,0)"), (0.42, p["planetRim"]), (0.58, p["planetRim"]), (1, "rgba(255,255,255,0)")], 0, 0, 1, 0))
    a(rad("j-sweep", [(0, p["radar1"]), (0.68, p["radar1"], 0.34), (1, p["radar2"])]))
    a(lin("j-panel", [(0, p["panel0"]), (0.55, p["panel0"]), (1, p["panel1"])]))
    a(rad("j-inGold", [(0, p["panelInGold"]), (0.6, p["panelInGold"], 0.4), (1, p["panelInGold"], 0)]))
    a(rad("j-inViolet", [(0, p["panelInViolet"]), (0.6, p["panelInViolet"], 0.4), (1, p["panelInViolet"], 0)]))
    a(lin("j-glint", [(0, "rgba(255,255,255,0)"), (0.5, p["glint"]), (1, "rgba(255,255,255,0)")], 0, 0, 1, 0))
    a(lin("j-iconGold", [(0, "rgba(255,209,102,.24)" if p["theme"] == "dark" else "rgba(255,235,190,.96)"),
                         (1, "rgba(255,209,102,.05)" if p["theme"] == "dark" else "rgba(255,218,140,.9)")]))
    a(lin("j-iconViolet", [(0, "rgba(180,164,255,.26)" if p["theme"] == "dark" else "rgba(233,226,255,.96)"),
                           (1, "rgba(180,164,255,.06)" if p["theme"] == "dark" else "rgba(211,198,255,.9)")]))
    a(lin("j-starGrad", [(0, p["starA"]), (1, p["starB"])]))
    a(rad("j-led", [(0, "rgba(102,223,255,.55)"), (0.55, "rgba(102,223,255,.22)"), (1, "rgba(102,223,255,0)")]))
    a('<pattern id="j-gridS" width="28" height="28" patternUnits="userSpaceOnUse">'
      '<path d="M28 0H0V28" fill="none" stroke="%s" stroke-width=".6"/></pattern>' % p["grid"])
    a('<pattern id="j-gridL" width="112" height="112" patternUnits="userSpaceOnUse">'
      '<path d="M112 0H0V112" fill="none" stroke="%s" stroke-width=".8"/>'
      '<path d="M0 0h5M0 0v5" fill="none" stroke="%s" stroke-width="1"/></pattern>' % (p["gridMajor"], p["gridMajor"]))
    a('<clipPath id="j-win"><rect x="0" y="10" width="840" height="440" rx="28"/></clipPath>')
    a('<clipPath id="j-cardL"><path d="%s"/></clipPath>' % chamfer(28, 108, 384, 270))
    a('<clipPath id="j-cardR"><path d="%s"/></clipPath>' % chamfer(428, 108, 384, 270))
    return "<defs>" + "".join(d) + "</defs>"


def backdrop(p, rng):
    dark = p["theme"] == "dark"
    s = []
    s.append('<rect x="0" y="10" width="840" height="440" fill="%s"/>' % p["bg0"])
    s.append('<rect x="0" y="10" width="840" height="440" fill="url(#j-bg)"/>')
    # blueprint / star-chart grid
    s.append('<rect x="0" y="10" width="840" height="440" fill="url(#j-gridS)"/>')
    s.append('<rect x="0" y="10" width="840" height="440" fill="url(#j-gridL)"/>')
    # soft nebula / daylight glows
    s.append('<ellipse cx="176" cy="48" rx="270" ry="130" fill="url(#j-haloA)"/>')
    s.append('<ellipse cx="704" cy="352" rx="290" ry="150" fill="url(#j-haloB)"/>')
    # faint perspective axis lines converging at orbital center
    cx0, cy0 = 420, 454
    axes = []
    for ang in range(205, 336, 13):
        a = math.radians(ang)
        x1, y1 = cx0 + math.cos(a) * 92, cy0 + math.sin(a) * 92
        x2, y2 = cx0 + math.cos(a) * 520, cy0 + math.sin(a) * 520
        axes.append("M%s %sL%s %s" % (f(x1), f(y1), f(x2), f(y2)))
    s.append('<path d="%s" fill="none" stroke="%s" stroke-width=".7" opacity="%s"/>' % (
        "".join(axes), p["orbit"], ".55" if dark else ".45"))
    # starfield (densely scattered, tiny) + a few bright stars with plus flares
    for i in range(74):
        x = rng.uniform(8, 832)
        y = rng.uniform(16, 438)
        r = rng.uniform(0.45, 1.25)
        op = rng.uniform(0.22, 0.78)
        s.append('<circle cx="%s" cy="%s" r="%s" fill="%s" opacity="%s"/>' % (
            f(x), f(y), f(r, 2), p["star"], f(op * (1.0 if dark else .62), 2)))
    for x, y, r in ((66, 84, 2.2), (150, 22, 1.8), (238, 92, 2.1), (520, 26, 2.0), (636, 72, 2.3),
                    (760, 28, 1.9), (812, 146, 2.2), (24, 268, 1.9), (822, 318, 2.0), (404, 94, 1.7)):
        s.append('<g class="j-tw" style="--td:%ss;--dl:%ss"><path d="%s" transform="translate(%s %s)" fill="%s"/>'
                 '<path d="M%s %sH%sM%s %sV%s" stroke="%s" stroke-width=".65" stroke-linecap="round" opacity="%s"/></g>' % (
                     f(rng.uniform(2.6, 4.8), 2), f(-rng.uniform(0, 4), 2), sparkle_d(r), f(x), f(y), p["star"],
                     f(x - r * 2.2), f(y), f(x + r * 2.2), f(x), f(y - r * 2.2), f(y + r * 2.2),
                     p["star"], ".38" if dark else ".32"))
    # constellation lines in the upper corners
    const = [(16, 128), (54, 108), (92, 124), (128, 92), (170, 106)]
    const2 = [(676, 76), (712, 58), (748, 84), (790, 66), (826, 92)]
    for pts, col in ((const, p["orbit"]), (const2, p["orbit"])):
        line_d = "M" + "L".join("%s %s" % (f(x), f(y)) for x, y in pts)
        s.append('<path d="%s" fill="none" stroke="%s" stroke-width=".8" stroke-dasharray="2 4"/>' % (line_d, col))
        for x, y in pts:
            s.append('<circle cx="%s" cy="%s" r="1.7" fill="%s" opacity=".9"/>' % (f(x), f(y), p["star"]))
    return "".join(s)


def emblem(p):
    """Header HUD emblem: planet with tilted orbit ring and pulsing satellite."""
    dark = p["theme"] == "dark"
    cx, cy = 48, 48
    s = []
    s.append('<g class="j-pop" style="--d:60ms">')
    s.append('<circle cx="%s" cy="%s" r="27" fill="url(#j-haloA)"/>' % (f(cx), f(cy)))
    # outer tech ring with breaks
    s.append('<circle cx="%s" cy="%s" r="23" fill="%s" stroke="%s" stroke-width="1.1"/>' % (
        f(cx), f(cy), "rgba(8,20,40,.82)" if dark else "rgba(255,255,255,.82)", p["panelGoldEdge"]))
    s.append('<g class="j-sweep" style="--td:14s"><path d="M%s %sa23 23 0 0 1 15.5-6" fill="none" stroke="%s" stroke-width="2.2" stroke-linecap="round"/></g>' % (
        f(cx - 23), f(cy), p["cyan"]))
    for ang in range(0, 360, 45):
        a = math.radians(ang + 22.5)
        x1, y1 = cx + math.cos(a) * 25.4, cy + math.sin(a) * 25.4
        x2, y2 = cx + math.cos(a) * 28, cy + math.sin(a) * 28
        s.append('<path d="M%s %sL%s %s" stroke="%s" stroke-width="1" stroke-linecap="round" opacity=".7"/>' % (
            f(x1), f(y1), f(x2), f(y2), p["panelGoldEdge"]))
    # core planet
    s.append('<circle cx="%s" cy="%s" r="13" fill="url(#j-planet)" stroke="%s" stroke-width=".8"/>' % (f(cx), f(cy), p["planetRim"]))
    # orbit ring rotated
    s.append('<g transform="rotate(-26 %s %s)"><ellipse cx="%s" cy="%s" rx="21" ry="7.4" fill="none" stroke="%s" stroke-width="1.15"/>'
             '<circle cx="%s" cy="%s" r="2.2" fill="%s"/></g>' % (f(cx), f(cy), f(cx), f(cy), p["orbitBright"], f(cx + 19), f(cy + 0.5), p["star"]))
    s.append('</g>')
    return "".join(s)


def header(p, rng):
    s = []
    s.append(emblem(p))
    s.append('<g class="j-pop" style="--d:120ms">')
    s.append(Tscaled("title", "Projects", 86, 63.5, 1.12, p["title"]))
    s.append('</g>')
    # decorative datum line under title + ticks
    s.append('<path d="M86 76H336" stroke="%s" stroke-width="1"/>' % p["divider"])
    ticks = "".join("M%s 73V79" % f(x) for x in range(86, 337, 25))
    s.append('<path d="%s" stroke="%s" stroke-width="1"/>' % (ticks, p["tick"]))
    s.append('<path d="M86 76h34" stroke="%s" stroke-width="2.4" stroke-linecap="round"/>' % p["gold"])
    s.append('<path d="M124 76h12" stroke="%s" stroke-width="2.4" stroke-linecap="round"/>' % p["violet"])
    # right telemetry tag: 2 REPOS · ★ 9 in chamfered HUD frame
    pt, ct = "2 REPOS", "9"
    pw = 14 + tw("pill", pt) + 9 + 3 + 9 + 11 + 4 + 4 + tw("count", ct) + 14
    px, py = 812 - pw, 35
    s.append('<g class="j-pop" style="--d:180ms">')
    s.append('<path d="%s" transform="translate(3 4)" fill="%s" opacity=".55"/>' % (chamfer(px, py, pw, 29, 8, 8), p["shadow"]))
    s.append('<path d="%s" fill="%s" stroke="%s" stroke-width="1.2"/>' % (
        chamfer(px, py, pw, 29, 8, 8), p["chipBg"], p["panelGoldEdge"]))
    s.append('<path d="M%s %sh14" stroke="%s" stroke-width="2"/>' % (f(px + 8), f(py), p["cyan"]))
    s.append('<path d="M%s %sv9" stroke="%s" stroke-width="2"/>' % (f(px + pw), f(py + 20), p["violet"]))
    s.append(T("pill", pt, px + 14, py + 18.8, p["chipText"]))
    cdot = px + 14 + tw("pill", pt) + 5.5
    s.append('<circle cx="%s" cy="%s" r="1.6" fill="%s" opacity=".8"/>' % (f(cdot), f(py + 14.5), p["chipText"]))
    sx = cdot + 8.5
    s.append('<path d="%s" transform="translate(%s %s)" fill="url(#j-starGrad)"/>' % (star_d(5.4, 0.46), f(sx), f(py + 14.5)))
    s.append(T("count", ct, sx + 9.5, py + 18.2, p["chipText"]))
    # status LED
    s.append('<circle cx="%s" cy="%s" r="7" fill="url(#j-led)"/>' % (f(px - 13), f(py + 14.5)))
    s.append('<circle class="j-blink" cx="%s" cy="%s" r="2.3" fill="%s"/>' % (f(px - 13), f(py + 14.5), p["cyan"]))
    s.append('</g>')
    return "".join(s)


ICON_FOLDER = ("M3.4 6.6c0-1.2 1-2.2 2.2-2.2h4.2c.6 0 1.2.26 1.6.72l1.1 1.18h6.1c1.2 0 2.2 1 2.2 2.2v9"
               "c0 1.2-1 2.2-2.2 2.2H5.6c-1.2 0-2.2-1-2.2-2.2Z")
ICON_SHIELD = "M12 2.8l7.6 2.8v5.8c0 4.7-3.1 8.3-7.6 9.8-4.5-1.5-7.6-5.1-7.6-9.8V5.6Z"
ICON_CHECK = "M8.4 12.1l2.5 2.5 4.8-5.1"
ICON_EXT = 'M5 9.4V4.2h5.2M10.4 3.6L4 10M8.6 6.2H4.2v5.6h5.6V7.6'

LEFT = dict(
    x=28, clip="j-cardL", tint="j-inGold", tile="j-iconGold",
    edge="panelGoldEdge", iconCol="iconGold", icon=ICON_FOLDER,
    owner="ownerGold", linkCol="linkGold", link="github.com/qubertuwu/whitelist",
    gold=True, repo="whitelist", stars="9",
    body=["Проверенные VPN-конфиги vless/vmess/trojan/ss", "с TCP-проверкой и автообновлением", "каждый час."],
    chips=["HTML", "VLESS / VMESS", "TCP CHECK", "HOURLY"],
    delay=150, glint="-1.4s", gw=470, index=1,
)
RIGHT = dict(
    x=428, clip="j-cardR", tint="j-inViolet", tile="j-iconViolet",
    edge="panelVioletEdge", iconCol="iconViolet", icon=ICON_SHIELD,
    owner="ownerViolet", linkCol="linkViolet", link="github.com/qubertuwu/shlyuz",
    gold=False, repo="shlyuz", stars="0",
    body=["Native desktop VPN & tunnel client for", "OpenCode — Cloudflare WARP &", "VLESS/Reality."],
    chips=["PYTHON", "CLOUDFLARE WARP", "VLESS / REALITY"],
    delay=290, glint="-5.2s", gw=880, index=2,
)

CARD_Y, CARD_W, CARD_H = 108, 384, 270


def index_digits(n, x, y, col):
    """Tiny seven-segment 01 / 02 index markers drawn as strokes (not text)."""
    def seg(w, h, active):
        # x=0..w, y=-h..0, thickness omitted (stroke)
        s = []
        if "a" in active: s.append("M2 %sH%s" % (f(-h), f(w - 2)))
        if "b" in active: s.append("M%s %sV%s" % (f(w), f(-h + 1.5), f(-h / 2 - 1)))
        if "c" in active: s.append("M%s %sV%s" % (f(w), f(-h / 2 + 1), f(-1.5)))
        if "d" in active: s.append("M2 0H%s" % f(w - 2))
        if "e" in active: s.append("M0 %sV%s" % (f(-h / 2 + 1), f(-1.5)))
        if "f" in active: s.append("M0 %sV%s" % (f(-h + 1.5), f(-h / 2 - 1)))
        if "g" in active: s.append("M2 %sH%s" % (f(-h / 2), f(w - 2)))
        return "".join(s)

    s = '<g transform="translate(%s %s)" stroke="%s" stroke-width="1.6" fill="none" stroke-linecap="round">' % (f(x), f(y), col)
    s += '<path d="%s"/>' % seg(7, 11, "abcdef")
    if n == 1:
        s += '<g transform="translate(12 0)"><path d="%s"/></g>' % seg(7, 11, "bc")
    else:
        s += '<g transform="translate(12 0)"><path d="%s"/></g>' % seg(7, 11, "abged")
    return s + "</g>"


def card(p, c, rng):
    x0, y0, w, h = c["x"], CARD_Y, CARD_W, CARD_H
    dark = p["theme"] == "dark"
    acc = p["gold"] if c["gold"] else p["violet"]
    s = []
    s.append('<g class="j-panel" style="--d:%sms">' % c["delay"])
    # offset hard shadow
    s.append('<path d="%s" transform="translate(4 6)" fill="%s" opacity=".7"/>' % (chamfer(x0, y0, w, h), p["shadow"]))
    # body
    s.append('<path d="%s" fill="url(#j-panel)"/>' % chamfer(x0, y0, w, h))
    s.append('<g clip-path="url(#%s)">' % c["clip"])
    # accent glow in top-left + bottom-right
    s.append('<ellipse cx="%s" cy="%s" rx="215" ry="168" fill="url(#%s)"/>' % (f(x0 + 48), f(y0 + 26), c["tint"]))
    # micro grid inside panel (subtle blueprint texture)
    grid_lines = []
    for gx in range(x0 + 28, x0 + w, 28):
        grid_lines.append("M%s %sV%s" % (f(gx), f(y0), f(y0 + h)))
    for gy in range(y0 + 20, y0 + h, 28):
        grid_lines.append("M%s %sh%s" % (f(x0), f(gy), f(w)))
    s.append('<path d="%s" fill="none" stroke="%s" stroke-width=".6" opacity="%s"/>' % (
        "".join(grid_lines), p["grid"], ".55" if dark else ".5"))
    # corner accent fan lines
    fan = "".join("M%s %sL%s %s" % (f(x0 + 2), f(y0 + 18 + i * 9), f(x0 + 44 - i * 4), f(y0 + 2)) for i in range(4))
    s.append('<path d="%s" stroke="%s" stroke-width=".8" opacity=".35"/>' % (fan, acc))
    # sweeping scanline inside panel
    s.append('<g clip-path="url(#%s)"><g class="j-scan" style="--sd:%ss;--sl:%ss">'
             '<rect x="%s" y="%s" width="1.4" height="%s" fill="%s" opacity=".0"/>'
             '<rect x="%s" y="%s" width="90" height="%s" fill="url(#j-glint)" opacity=".55"/></g></g>' % (
                 c["clip"], f(6.8 + c["index"] * 1.3, 2), f(-c["index"] * 2.3, 2), f(x0), f(y0), f(h), acc,
                 f(x0), f(y0), f(h)))
    s.append('</g>')
    # luminous chamfer border + double edge
    s.append('<path d="%s" fill="none" stroke="%s" stroke-width="1.3"/>' % (chamfer(x0, y0, w, h), p[c["edge"]]))
    s.append('<path d="%s" fill="none" stroke="%s" stroke-width=".7" opacity=".55"/>' % (
        chamfer(x0 + 4, y0 + 4, w - 8, h - 8, 11, 11), p["tick"]))
    # thick corner brackets
    s.append('<path d="M%s %sH%sM%s %sV%s" fill="none" stroke="%s" stroke-width="2.4" stroke-linecap="square"/>' % (
        f(x0 - 2), f(y0 + 22), f(x0 + 22), f(x0 - 2), f(y0 + 22), f(x0 - 2), acc))
    s.append('<path d="M%s %sH%sM%s %sV%s" fill="none" stroke="%s" stroke-width="2.4" stroke-linecap="square"/>' % (
        f(x0 + w + 2), f(y0 + h - 22), f(x0 + w - 22), f(x0 + w + 2), f(y0 + h - 22), f(x0 + w + 2), acc))
    # top accent bar and index
    s.append('<path d="M%s %sh110" stroke="%s" stroke-width="2.6"/>' % (f(x0 + 40), f(y0), acc))
    s.append(index_digits(c["index"], x0 + w - 44, y0 + 25, p["tick"]))

    # ---- icon tile (chamfered, no glass) ----
    tx, ty = x0 + 20, y0 + 24
    s.append('<g class="j-pop" style="--d:%sms">' % (c["delay"] + 180))
    s.append('<path d="%s" fill="url(#%s)" stroke="%s" stroke-width="1.2"/>' % (
        chamfer(tx, ty, 48, 48, 10, 10), c["tile"], p[c["edge"]]))
    s.append('<path d="%s" fill="none" stroke="%s" stroke-width=".8" opacity=".55"/>' % (
        chamfer(tx + 4, ty + 4, 40, 40, 8, 8), p["tick"]))
    s.append('<g transform="translate(%s %s) scale(1.4)" fill="none" stroke="%s" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">' % (
        f(tx + 7.4), f(ty + 7.4), p[c["iconCol"]]))
    s.append('<path d="%s"/>' % c["icon"])
    if c["icon"] == ICON_SHIELD:
        s.append('<path d="%s"/>' % ICON_CHECK)
    s.append('</g>')
    s.append('<circle cx="%s" cy="%s" r="2" fill="%s"/>' % (f(tx + 42), f(ty + 6), acc))
    s.append('</g>')

    # owner + repo title
    s.append('<g class="j-pop" style="--d:%sms">' % (c["delay"] + 240))
    s.append(T("owner", "qubertuwu /", x0 + 82, y0 + 43, p[c["owner"]], op=0.96))
    s.append(T("repo", c["repo"], x0 + 82, y0 + 72, p["title"]))
    s.append('</g>')

    # star badge (angular tag)
    sbw = 10 + 9 + 4.5 + tw("count", c["stars"]) + 12
    sbx, sby = x0 + w - 22 - sbw, y0 + 36
    s.append('<g class="j-pop" style="--d:%sms">' % (c["delay"] + 300))
    s.append('<path d="%s" fill="%s" stroke="%s" stroke-width="1.05"/>' % (
        chamfer(sbx, sby, sbw, 26, 7, 7), p["chipBg"], p[c["edge"]]))
    s.append('<path d="%s" transform="translate(%s %s)" fill="url(#j-starGrad)"/>' % (star_d(5.0, 0.46), f(sbx + 14.5), f(sby + 13)))
    s.append(T("count", c["stars"], sbx + 23, sby + 16.7, p["chipText"]))
    s.append('</g>')

    # description copy
    s.append('<g class="j-pop" style="--d:%sms">' % (c["delay"] + 360))
    for i, line in enumerate(c["body"]):
        s.append(T("body", line, x0 + 22, y0 + 106 + i * 19, p["body"]))
    s.append('</g>')

    # HUD divider with ticks and diamond
    dy = y0 + 169
    s.append('<path d="M%s %sH%sM%s %sH%s" stroke="%s" stroke-width="1"/>' % (
        f(x0 + 22), f(dy), f(x0 + w / 2 - 12), f(x0 + w / 2 + 12), f(dy), f(x0 + w - 22), p["divider"]))
    ticks = "".join("M%s %sv3" % (f(x0 + 22 + i * 12), f(dy)) for i in range(0, 12))
    s.append('<path d="%s" stroke="%s" stroke-width="1" opacity=".75"/>' % (ticks, p["tick"]))
    s.append('<path d="M%s %sl4-4 4 4-4 4Z" fill="%s"/>' % (f(x0 + w / 2 - 4), f(dy), acc))
    s.append('<circle cx="%s" cy="%s" r="6" fill="none" stroke="%s" stroke-width=".7" opacity=".55"/>' % (
        f(x0 + w / 2), f(dy), acc))

    # chips as angular HUD tags (no rounded pills)
    cx, cy = x0 + 22, y0 + 182
    for i, label in enumerate(c["chips"]):
        cw = tw("chip", label) + 20
        s.append('<g class="j-pop" style="--d:%sms">' % (c["delay"] + 420 + i * 55))
        s.append('<path d="%s" fill="%s" stroke="%s" stroke-width=".9"/>' % (
            chamfer(cx, cy, cw, 24, 5, 5), p["chipBg"], p["chipGold"] if c["gold"] else p["chipViolet"]))
        if i == 0:
            s.append('<rect x="%s" y="%s" width="2.4" height="10" fill="%s"/>' % (f(cx + 6), f(cy + 7), acc))
            s.append(T("chip", label, cx + 12, cy + 15.8, p["chipText"]))
        else:
            s.append(T("chip", label, cx + 10, cy + 15.8, p["chipText"]))
        s.append('</g>')
        cx += cw + 6

    # link row + arrow; telemetry bars on the right
    ly = y0 + 240
    s.append('<g class="j-pop" style="--d:%sms">' % (c["delay"] + 660))
    s.append('<g transform="translate(%s %s)" fill="none" stroke="%s" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">'
             '<path d="%s"/></g>' % (f(x0 + 21), f(ly - 9.4), p[c["linkCol"]], ICON_EXT))
    s.append(T("link", c["link"], x0 + 40, ly, p[c["linkCol"]]))
    lw = tw("link", c["link"])
    s.append('<path d="M%s %sH%s" stroke="%s" stroke-width="1" stroke-dasharray="1.5 3" opacity=".6"/>' % (
        f(x0 + 40), f(ly + 3.8), f(x0 + 40 + lw), p[c["linkCol"]]))
    # telemetry bars flush right
    bx = x0 + w - 22 - 6 * 6
    for i in range(6):
        bh = 5 + ((i * 5 + (3 if c["gold"] else 2)) % 13)
        s.append('<rect class="j-signal" style="--td:%ss;--dl:%ss" x="%s" y="%s" width="3.6" height="%s" rx=".8" fill="%s" opacity="%s"/>' % (
            f(1.2 + i * 0.21, 2), f(-i * 0.37, 2), f(bx + i * 6), f(ly - 6 - bh), f(bh), acc, ".82" if dark else ".72"))
    s.append('</g>')

    # clipped glint sweep across panel
    s.append('<g clip-path="url(#%s)"><g class="j-glint" style="--gd:%s;--gw:%spx">'
             '<path d="M%s %sL%s %sL%s %sL%s %sZ" fill="url(#j-glint)" opacity=".5"/></g></g>' % (
                 c["clip"], c["glint"], c["gw"], f(x0 - 40), f(y0 - 10), f(x0 + 4), f(y0 - 10),
                 f(x0 - 42), f(y0 + h + 10), f(x0 - 86), f(y0 + h + 10)))
    s.append('</g>')
    return "".join(s)


def orbit_backdrop(p, rng):
    """Planet horizon + concentric orbit rings centered at (420, 454)."""
    dark = p["theme"] == "dark"
    s = []
    cx, cy = 420, 454
    # concentric orbit arcs clipped by window
    arcs = []
    for i, (r, dash, sw, op) in enumerate((
            (128, "3 6", 0.9, .75), (196, "1 5", 1.0, .7), (270, "10 7", 1.0, .75),
            (348, "2 8", 1.1, .7), (432, "16 9", 1.3, .8), (522, "1 6", 1.0, .6))):
        arcs.append('<circle cx="%s" cy="%s" r="%s" fill="none" stroke="%s" stroke-width="%s" stroke-dasharray="%s" opacity="%s" class="%s" style="--dd:%ss"/>' % (
            f(cx), f(cy), f(r), p["orbit"] if i % 2 == 0 else p["orbitBright"], f(sw, 2), dash,
            f(op, 2), "j-dash" if i in (2, 4) else "", f(18 + i * 5, 1)))
    s.append("".join(arcs))
    # radar dial in bottom-left corner
    rx, ry, rr = 58, 414, 34
    s.append('<circle cx="%s" cy="%s" r="%s" fill="%s" stroke="%s" stroke-width="1"/>' % (
        f(rx), f(ry), f(rr), "rgba(6,16,32,.62)" if dark else "rgba(255,255,255,.72)", p["orbit"]))
    for i in range(1, 4):
        s.append('<circle cx="%s" cy="%s" r="%s" fill="none" stroke="%s" stroke-width=".7" opacity=".75"/>' % (
            f(rx), f(ry), f(rr * i / 4), p["orbit"]))
    s.append('<path d="M%s %sh%sM%s %sv%s" stroke="%s" stroke-width=".7" opacity=".65"/>' % (
        f(rx - rr), f(ry), f(rr * 2), f(rx), f(ry - rr), f(rr * 2), p["orbit"]))
    s.append('<g class="j-sweep" style="--td:8s"><path d="M%s %sL%s %sA%s %s 0 0 1 %s %sZ" fill="url(#j-sweep)"/>'
             '<path d="M%s %sL%s %s" stroke="%s" stroke-width="1.1" stroke-linecap="round"/></g>' % (
                 f(rx), f(ry), f(rx + rr), f(ry), f(rr), f(rr), f(rx), f(ry - rr),
                 f(rx), f(ry), f(rx + rr), f(ry), p["orbitBright"]))
    for ang in range(0, 360, 30):
        a = math.radians(ang)
        s.append('<circle cx="%s" cy="%s" r="1.1" fill="%s" opacity=".8"/>' % (
            f(rx + math.cos(a) * (rr - 4)), f(ry + math.sin(a) * (rr - 4)), p["star"]))
    # planet horizon: huge circle peeking from below the window
    pcx, pcy, pr = 420, 700, 302
    top = pcy - pr  # 398
    s.append('<circle cx="%s" cy="%s" r="%s" fill="url(#j-planet)"/>' % (f(pcx), f(pcy), f(pr)))
    s.append('<path d="M%s %sA%s %s 0 0 1 %s %s" fill="none" stroke="%s" stroke-width="1.6" opacity=".9"/>' % (
        f(pcx - pr + 8), f(pcy - 14), f(pr), f(pr), f(pcx + pr - 8), f(pcy - 14), p["planetRim"]))
    s.append('<path d="M%s %sA%s %s 0 0 1 %s %s" fill="none" stroke="%s" stroke-width="11" opacity=".12"/>' % (
        f(pcx - pr + 2), f(pcy - 8), f(pr), f(pr), f(pcx + pr - 2), f(pcy - 8), p["planetRim"]))
    # subtle lat/long arcs on planet surface
    for dx in (-190, -110, 0, 110, 190):
        s.append('<path d="M%s %sQ420 %s %s %s" fill="none" stroke="%s" stroke-width=".8" opacity=".25"/>' % (
            f(420 + dx), f(top + 10 + abs(dx) * .14), f(top + 76), f(420 + dx * .82), f(top + 52 + abs(dx) * .12), p["orbitBright"]))
    # orbital satellites (rotate around center at radii)
    for r, dur, col, size, phase in ((128, 13, p["cyan"], 2.8, 0), (196, 22, p["gold"], 3.2, 110), (270, 34, p["violet"], 3.6, 205), (348, 48, p["star"], 2.6, 315)):
        ang = math.radians(phase)
        sx, sy = cx + math.cos(ang) * r, cy + math.sin(ang) * r
        s.append('<g class="j-orbit" style="--od:%ss"><g transform="rotate(%s %s %s)">'
                 '<circle cx="%s" cy="%s" r="%s" fill="%s" opacity=".22"/>'
                 '<circle cx="%s" cy="%s" r="%s" fill="%s"/>'
                 '<circle cx="%s" cy="%s" r="%s" fill="#FFFFFF" opacity=".8"/></g></g>' % (
                     f(dur, 1), f(-phase), f(cx), f(cy), f(sx), f(sy), f(size * 2.8), col,
                     f(sx), f(sy), f(size, 2), col, f(sx - size * .3), f(sy - size * .3), f(size * .36, 2)))
    # satellite path dashes in bottom band
    s.append('<g class="j-float" style="--td:8s"><g transform="translate(%s %s)">'
             '<path d="M0 0L12 -7L17 2L5 9Z" fill="%s" stroke="%s" stroke-width=".8"/>'
             '<rect x="-7" y="-3.6" width="9" height="6" rx="1" fill="%s" stroke="%s" stroke-width=".7"/>'
             '<path d="M-12 -5.6V-1.6M-12 -1.6L-7 -.6" stroke="%s" stroke-width=".8"/></g></g>' % (
                 f(742), f(404), p["planet0"], p["planetRim"], p["chipBg"], p["panelVioletEdge"], p["tick"]))
    return "".join(s)


def foreground(p, rng):
    """Top/bottom HUD rulers, frame rim and small "star signal" accents."""
    dark = p["theme"] == "dark"
    s = []
    # bottom ruler ticks over the planet horizon
    ticks = []
    for x in range(96, 744, 16):
        big = (x - 96) % 80 == 0
        ticks.append("M%s 438V%s" % (f(x), f(439 - (5 if big else 2.5))))
    s.append('<path d="%s" stroke="%s" stroke-width=".8" opacity=".62"/>' % ("".join(ticks), p["tick"]))
    s.append('<path d="M96 438H744" stroke="%s" stroke-width=".8" opacity=".55"/>' % p["tick"])
    # signal dots travelling on the bottom ruler
    for i, (x, col, dur, dl) in enumerate(((204, p["cyan"], 3.1, -.2), (358, p["gold"], 2.6, -1.1),
                                            (512, p["violet"], 3.4, -.7), (648, p["cyan"], 2.9, -1.8))):
        s.append('<g class="j-blink" style="--td:%ss;--dl:%ss"><circle cx="%s" cy="439" r="2" fill="%s"/></g>' % (
            f(dur, 2), f(dl, 2), f(x), col))
    # top small crosshairs
    for x in (338, 420, 502):
        s.append('<path d="M%s 17v8M%s 21h8" stroke="%s" stroke-width=".9" stroke-linecap="round" opacity=".6"/>' % (
            f(x), f(x - 4), p["tick"]))
    # frame rim + inner hairline
    s.append('<rect x="1" y="11" width="838" height="438" rx="27" fill="none" stroke="%s" stroke-width="1.6"/>' % (
        p["panelGoldEdge"] if dark else "rgba(24,86,140,.62)"))
    s.append('<rect x="3.3" y="13.3" width="833.4" height="433.4" rx="25" fill="none" stroke="%s" stroke-width="1"/>' % (
        "rgba(140,205,255,.12)" if dark else "rgba(255,255,255,.85)"))
    s.append('<path d="M30 11.4H810" stroke="rgba(255,255,255,.7)" stroke-width="1.6" opacity="%s"/>' % ("0.45" if dark else "0.9"))
    # corner brackets outside content
    s.append('<path d="M14 34V24Q14 14 24 14H34M806 14H816Q826 14 826 24V34M826 416V426Q826 436 816 436H806M14 416V426Q14 436 24 436H34" '
             'fill="none" stroke="%s" stroke-width="1.5" opacity=".75"/>' % p["panelGoldEdge"])
    return "".join(s)


def build(theme):
    p = DARK if theme == "dark" else LIGHT
    rng = random.Random(20261228)
    parts = []
    parts.append('<svg xmlns="http://www.w3.org/2000/svg" width="840" height="450" viewBox="0 0 840 450" role="img" aria-labelledby="j-title j-desc">')
    parts.append('<title id="j-title">%s</title><desc id="j-desc">%s</desc>' % (TITLE, DESC))
    parts.append(defs(p))
    parts.append('<g clip-path="url(#j-win)">')
    parts.append('<g class="j-bg">%s</g>' % backdrop(p, rng))
    parts.append('<g class="j-scene">%s</g>' % orbit_backdrop(p, rng))
    parts.append('<g class="j-scene">%s</g>' % header(p, rng))
    parts.append(card(p, LEFT, rng))
    parts.append(card(p, RIGHT, rng))
    parts.append(foreground(p, rng))
    parts.append('</g>')
    parts.append('</svg>')
    return "\n".join(parts)


def main():
    os.makedirs(OUT, exist_ok=True)
    for theme in ("dark", "light"):
        svg = build(theme)
        path = os.path.join(OUT, "projects-%s-%s.svg" % (theme, VER))
        with open(path, "w", encoding="utf-8") as fh:
            fh.write(svg)
        print("wrote", path, os.path.getsize(path), "bytes")
    block = ('<picture><source media="(prefers-color-scheme: light)" srcset="assets/projects-light-%s.svg">'
             '<img src="assets/projects-dark-%s.svg" width="100%%" align="top" alt="%s"></picture>\n') % (VER, VER, ALT)
    dest = os.path.join(ROOT, "data/readme-projects.html")
    with open(dest, "w", encoding="utf-8") as fh:
        fh.write(block)
    print("wrote", dest)


if __name__ == "__main__":
    main()
