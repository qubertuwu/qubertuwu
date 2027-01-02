#!/usr/bin/env python3
"""Build the animated Projects README banner (dark + light, v17).

Redesign in the About me v5 / Tech stack v3 language: 840x450 canvas with a
10px transparent strip on top (iced glass window 840x440, r28), deep winter
night/light gradient, aurora ribbons, a hanging garland with bulbs, baubles,
bells and a star, icicles under the top rim, frost ferns in the corners and a
snowy ridge village (pines, lit cabins, corner decorations, snowmen, front
snow lip) along the bottom.

Two square showcase cards side by side in a horizontal row (qubertuwu/exCode
gold, qubertuwu/shlyuz violet) use the About v5 plaque material: About card
glass gradient + sheen/ice reflection, About rim gradient, ABOUT-style
continuous snow caps hugging the rounded top corners (capPath from
tools/build-about.mjs) with icicles and highlights.
Freezing effect: rime glaze creeping along the card edges, window frost edges,
frost ferns, ice crystals, frozen cracks, frozen droplets, a rime fade-in
animation and an edge frost overlay over the whole window.
Festive card dressing (v10): accent-coloured gold/violet rims and inner dotted
frames, a draped fairy-light garland on every card with twinkling bulbs, a
hanging star (exCode) or crystal snowflake (shlyuz) charm, side baubles, big
accent-tinted snowflakes, twinkling sparkle stars, frost vine curls and a
bottom accent glow bar.
v11 polish: side-edge fairy-light strings wrapping both card flanks, a soft
snowbank drift across the card bottom, animated rim sparkles, and accent gold /
violet halos glowing behind the cards.
v12 micro details: gold beads along the garland cord, holly sprigs on the snow
caps, crystal drop charms at the side cord ends, tiny scroll filigree in both
bottom corners, micro snowflakes / ice dots / diamonds in the glass, a bead
quartet and diamond on the bottom accent bar, and tiny twinkling stars in the
gap between the two cards.
v13 edge dressing: the side margins now carry hanging ornament strings (baubles,
star, crystal snowflake), vertical fairy-light strings down both window borders,
snow-laden pines in the lower corners, large frost snowflakes and twinkling
sparkle stars.
v15: unified light glass theme (v9.25) — blue ice base gradient
(#E4F4FF -> #C4E8FF -> #9FD9F8), translucent glass cards/chips
(not pure #FFFFFF), stronger navy outlines and blue frost; renamed
outputs to v16 (about defs now come from about-*-v8.svg).
v14: much denser snowfall (72 drifting dots in three layers plus 28 falling
crystal snowflakes), and the banner is also emitted as two seamless 420 px
halves (projects-{dark,light}-{left,right}-v14.svg) so the README can wrap the
exCode card and the shlyuz card in separate links to their repositories.
All text is outline paths from data/projects-text-shapes.json (Golos Text
SemiBold 600 for headings/repo names/body; JetBrains Mono for small meta,
chips and links) shaped by tools/shape-projects-text.py.  Village defs
(q-horizon, q-bg-decor, q-pine, q-gift, ...) are reused from the generated
About v5 asset of the same theme so both banners stay pixel-consistent.

Writes assets/projects-{dark,light}-v18.svg, -left/-right halves and data/readme-projects.html.
CSS keyframes only; no fonts, scripts, SMIL or external resources.
"""
import json
import math
import os
import random
import re

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, "assets")
VER = "v18"
TEXT = json.load(open(os.path.join(ROOT, "data/projects-text-shapes.json"), encoding="utf-8"))
ABOUT = {t: open(os.path.join(OUT, "about-%s-v10.svg" % t), encoding="utf-8").read()
         for t in ("dark", "light")}

TITLE = "Qubert — Projects"
ALT = ("Projects: qubertuwu/exCode — Rust · ★ 0 — eXCode — desktop fork of OpenCode, rewritten in Rust + Rune "
       "with Liquid Glass, Material You (M3) and 34 built-in themes. qubertuwu/shlyuz — Python · ★ 0 — Native "
       "desktop VPN & tunnel client for OpenCode — Cloudflare WARP & VLESS/Reality. Animated festive winter "
       "showcase with two square glass cards side by side wrapped in fairy lights, garlands, big and micro "
       "snowflakes, holly sprigs, gold beads, corner filigree, sparkles, rime, frost, snow pines, festive "
       "side edge decorations, dense drifting snow and falling crystal snowflakes around a snowy village. "
       "The left half links to exCode and the right half links to shlyuz.")
DESC = ("Animated Projects banner in the About me winter style: two festive square frosted glass cards side by "
        "side — exCode (Rust, 0 stars) in gold and shlyuz (Python, 0 stars) in violet — each framed with "
        "fairy-light strings on top and both sides, twinkling bulbs, hanging star or snowflake charm, baubles, "
        "accent rim, dotted inner frame, big snowflakes, sparkle stars, snowbank drift, snow cap with icicles, "
        "rimed edges, frost ferns, ice crystals, frozen cracks and droplets; gold and violet halos glow behind "
        "the cards, a hanging garland above, falling snow over a snowy village of pines, lit cabins, snowmen and "
        "gifts; micro details include gold beads on the cords, holly sprigs, crystal drop charms, tiny filigree "
        "flourishes, micro snowflakes and ice dots, and twinkling stars in the gap between the cards; the side "
        "margins are dressed with hanging baubles, star and snowflake ornaments, vertical fairy-light strings, "
        "snow-laden pines, frost snowflakes and twinkling stars. Dense snowfall: many drifting snow dots and "
        "crystal snowflakes falling across the whole window.")

HALF_ALT = {
    "left": ("Projects left half: qubertuwu/exCode — Rust · ★ 0 — eXCode — desktop fork of OpenCode, rewritten in "
             "Rust + Rune with Liquid Glass, Material You (M3) and 34 built-in themes; gold festive winter card "
             "wrapped in fairy lights with hanging ornaments, snow pines, dense falling snow and snowflakes."),
    "right": ("Projects right half: qubertuwu/shlyuz — Python · ★ 0 — Native desktop VPN & tunnel client for "
              "OpenCode — Cloudflare WARP & VLESS/Reality; violet festive winter card wrapped in fairy lights "
              "with hanging ornaments, snow pines, dense falling snow and snowflakes."),
}
HALF_DESC = {
    "left": "Left half of the animated winter Projects banner: the gold exCode card and left edge dressed with "
            "hanging ornaments, border fairy lights, snow pines, frost snowflakes, twinkling stars and dense "
            "falling snow and crystal snowflakes.",
    "right": "Right half of the animated winter Projects banner: the violet shlyuz card and right edge dressed "
             "with hanging ornaments, border fairy lights, snow pines, frost snowflakes, twinkling stars and "
             "dense falling snow and crystal snowflakes.",
}

# ---------------------------------------------------------------------------
# palettes (About v5 tokens, see tools/build-about.mjs palette())
# ---------------------------------------------------------------------------

DARK = dict(
    theme="dark",
    bg0="#060B18", bg1="#0B1226", bg2="#121C33",
    glow="rgba(76,195,242,.24)", glow2="rgba(34,211,238,.12)",
    sheen="rgba(242,251,255,.12)", topBand="rgba(242,251,255,.16)",
    rib1="rgba(34,211,238,.20)", rib2="rgba(165,228,255,.16)",
    cardGlass=("#BE E4FF").replace(" ", ""),
    title="#F2FBFF", body="#E8F3FF",
    gold="#FFD98C", violet="#D4C7FF",
    linkGold="#FFD98C", linkViolet="#CFC2FF",
    chipText="#EAF4FF", count="#F2FBFF",
    divider="rgba(207,228,250,.34)",
    dotGold="#FFC857", dotViolet="#B49CFF",
    tileGoldStroke="rgba(255,217,140,.78)", tileVioletStroke="rgba(205,191,255,.78)",
    iconGold="#FFE4A8", iconViolet="#E4DAFF",
    starA="#FFE59A", starB="#F5A623",
    capEdge="rgba(165,228,255,.62)", capHi="rgba(255,255,255,.82)",
    capSh=("rgba(6,11,24,.55)", "rgba(6,11,24,.25)", "rgba(6,11,24,0)"),
    rim=("rgba(242,251,255,.82)", "rgba(200,236,255,.46)", "rgba(76,195,242,.28)",
         "rgba(76,195,242,.38)", "rgba(165,228,255,.68)"),
    pillStroke="rgba(207,228,250,.46)", pillShadow="rgba(0,0,0,.46)",
    chipBg=("#BE E4FF").replace(" ", ""),
    snowDot="#F2FBFF", stump="#6B4530",
    smA="#F2FBFF", smB="#C6E4FA", smHat="#16304F", smScarf="#E4572E",
    spark="#F2FBFF", sparkGold="#FFD166",
    frost="#E6F6FF", fernOp=0.62, iceBot="#BFE9FF", crack="#FFFFFF",
)

LIGHT = dict(
    theme="light",
    bg0="#E4F4FF", bg1="#C4E8FF", bg2="#9FD9F8",
    glow="rgba(255,255,255,.62)", glow2="rgba(76,195,242,.14)",
    sheen="rgba(255,255,255,.42)", topBand="rgba(255,255,255,.42)",
    rib1="rgba(76,195,242,.16)", rib2="rgba(165,228,255,.20)",
    cardGlass="rgba(255,255,255,.82)",
    title="#0C2949", body="#123354",
    gold="#8A5A0B", violet="#5737BE",
    linkGold="#8A5A0B", linkViolet="#5737BE",
    chipText="#1F3F63", count="#0C2949",
    divider="rgba(18,60,110,.28)",
    dotGold="#E08A00", dotViolet="#6C4BE0",
    tileGoldStroke="rgba(199,141,25,.80)", tileVioletStroke="rgba(110,82,220,.76)",
    iconGold="#99630A", iconViolet="#5536BE",
    starA="#F8C653", starB="#E08A00",
    capEdge="rgba(18,60,110,.30)", capHi="rgba(255,255,255,.95)",
    capSh=("rgba(18,60,110,.28)", "rgba(18,60,110,.12)", "rgba(18,60,110,0)"),
    rim=("rgba(255,255,255,.95)", "rgba(214,240,255,.82)", "rgba(76,140,200,.5)",
         "rgba(18,28,51,.28)", "rgba(18,28,51,.34)"),
    pillStroke="rgba(18,28,51,.30)", pillShadow="rgba(18,28,51,.22)",
    chipBg="rgba(255,255,255,.82)",
    snowDot="#FFFFFF", stump="#8A5A3C",
    smA="#FFFFFF", smB="#BFE0F5", smHat="#27466E", smScarf="#E4572E",
    spark="#FFFFFF", sparkGold="#F2B544",
    frost="#4FA9D6", fernOp=0.62, iceBot="#6FB4E4", crack="#4FA9D6",
)

# ---------------------------------------------------------------------------
# CSS — CSS keyframes only, reduced-motion keeps the canonical static frame
# ---------------------------------------------------------------------------

CSS = (
    ".j-bg{animation:j-bgin .6s ease both}"
    ".j-scene{animation:j-scenein .7s ease both}"
    ".j-card{animation:j-card .7s cubic-bezier(.22,.8,.24,1) var(--d,0ms) both}"
    ".j-cap{transform-box:fill-box;transform-origin:center bottom;animation:j-cap 5.4s cubic-bezier(.22,.8,.25,1) var(--cd,0ms) both}"
    ".j-pop{animation:j-pop .6s cubic-bezier(.22,.8,.24,1) var(--d,0ms) both}"
    ".j-snow-a{animation:j-snow-a 9s linear infinite}"
    ".j-snow-b{animation:j-snow-b 14s linear infinite}"
    ".j-snow-c{animation:j-snow-c 21s linear infinite}"
    ".j-fall{animation:j-fall var(--fd,11s) linear var(--dl,0s) infinite}"
    ".j-tw{animation:j-tw var(--td,2.8s) ease-in-out var(--dl,0s) infinite alternate}"
    ".j-twinkle{animation:j-twinkle var(--td,4.6s) ease-in-out var(--dl,0s) infinite alternate}"
    ".j-fairy{animation:j-fairy var(--td,3.2s) ease-in-out var(--dl,0s) infinite}"
    ".j-glow{animation:j-glow var(--td,3.8s) ease-in-out var(--dl,0s) infinite alternate}"
    ".j-star{animation:j-star var(--td,2.6s) ease-in-out var(--dl,-.5s) infinite alternate;transform-box:fill-box;transform-origin:50% 50%}"
    ".j-glint{opacity:0;animation:j-glint 9.4s linear var(--gd,0s) infinite}"
    ".j-shim{animation:j-shim var(--td,5s) ease-in-out var(--dl,0s) infinite alternate}"
    ".j-freeze{transform-box:fill-box;transform-origin:50% 50%;animation:j-freeze 1.5s cubic-bezier(.22,.8,.24,1) var(--d,0ms) both}"
    "@keyframes j-bgin{from{opacity:0}to{opacity:1}}"
    "@keyframes j-scenein{from{opacity:0}to{opacity:1}}"
    "@keyframes j-card{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}"
    "@keyframes j-cap{0%{transform:scaleY(0);opacity:0}10%{opacity:1}100%{transform:scaleY(1);opacity:1}}"
    "@keyframes j-pop{from{opacity:0;transform:scale(.9)}to{opacity:1;transform:scale(1)}}"
    "@keyframes j-snow-a{0%{transform:translate(0,-440px)}50%{transform:translate(-5px,-220px)}100%{transform:translate(0,0)}}"
    "@keyframes j-snow-b{0%{transform:translate(0,-440px)}50%{transform:translate(6px,-220px)}100%{transform:translate(0,0)}}"
    "@keyframes j-snow-c{0%{transform:translate(0,-440px)}50%{transform:translate(-7px,-220px)}100%{transform:translate(0,0)}}"
    "@keyframes j-fall{0%{transform:translate(-8px,-460px);opacity:0}7%{opacity:.9}50%{transform:translate(8px,-230px)}93%{opacity:.85}100%{transform:translate(-5px,0);opacity:0}}"
    "@keyframes j-tw{from{opacity:.3}to{opacity:1}}"
    "@keyframes j-twinkle{from{opacity:.15}to{opacity:.95}}"
    "@keyframes j-fairy{0%,100%{opacity:1}50%{opacity:.52}}"
    "@keyframes j-glow{from{opacity:.66}to{opacity:1}}"
    "@keyframes j-star{from{opacity:.74;transform:scale(.94)}to{opacity:1;transform:scale(1.08)}}"
    "@keyframes j-glint{0%{opacity:0;transform:translateX(0)}3%{opacity:.32}15%{opacity:.32;transform:translateX(var(--gw,420px))}21%,100%{opacity:0;transform:translateX(var(--gw,420px))}}"
    "@keyframes j-shim{from{opacity:.38}to{opacity:.92}}"
    "@keyframes j-freeze{from{opacity:0;transform:scale(1.02)}to{opacity:1;transform:scale(1)}}"
    "@media (max-width:194px){.j-bg,.j-scene,.j-card,.j-cap,.j-pop,.j-snow-a,.j-snow-b,.j-snow-c,.j-fall,.j-tw,.j-twinkle,.j-fairy,.j-glow,.j-star,.j-glint,.j-shim,[class^='j-'],[class*=' j-']{animation-duration:0s!important;animation-delay:0s!important;animation-iteration-count:1!important;animation-fill-mode:none!important}.j-glint{opacity:0}}"
    "@media (prefers-reduced-motion:reduce){.j-bg,.j-scene,.j-card,.j-cap,.j-pop,.j-snow-a,.j-snow-b,.j-snow-c,.j-fall,.j-tw,.j-twinkle,.j-fairy,.j-glow,.j-star,.j-glint,.j-shim,[class^='j-'],[class*=' j-']{animation:none!important}.j-glint{opacity:0}}"
)

R = random.Random(20261227)


def f(v, p=1):
    s = ("%.*f" % (p, v)).rstrip("0").rstrip(".")
    return "0" if s in ("-0", "") else s


def T(style, s, x, y, fill, anchor="start", op=None, extra=""):
    e = TEXT[style + "|" + s]
    w = e["width"]
    if anchor == "end":
        x -= w
    elif anchor == "middle":
        x -= w / 2
    o = ' opacity="%s"' % f(op, 2) if op is not None else ""
    return '<path d="%s" transform="translate(%s %s)" fill="%s"%s%s/>' % (e["d"], f(x, 1), f(y, 1), fill, o, extra)


def tw(style, s):
    return TEXT[style + "|" + s]["width"]


# ---------------------------------------------------------------------------
# geometry primitives
# ---------------------------------------------------------------------------

def sparkle_d(r):
    k = r * 0.16
    segs = [((k, -k), (k, -k), (r, 0)), ((k, k), (k, k), (0, r)),
            ((-k, k), (-k, k), (-r, 0)), ((-k, -k), (-k, -k), (0, -r))]
    out = "M0 %s" % f(-r)
    for c1, c2, en in segs:
        out += "C%s %s %s %s %s %s" % (f(c1[0]), f(c1[1]), f(c2[0]), f(c2[1]), f(en[0]), f(en[1]))
    return out + "Z"


def star_d(r, inner=0.44):
    pts = []
    for i in range(10):
        a = -math.pi / 2 + i * math.pi / 5
        rr = r if i % 2 == 0 else r * inner
        pts.append("%s %s" % (f(rr * math.cos(a), 2), f(rr * math.sin(a), 2)))
    return "M" + "L".join(pts) + "Z"


def flake_d(r, branches=True):
    out = []
    for k in range(6):
        a = math.radians(k * 60)
        dx, dy = math.cos(a), math.sin(a)
        px, py = -dy, dx
        out.append("M0 0L%s %s" % (f(r * dx), f(r * dy)))
        if branches:
            for frac, bl in ((0.42, 0.30), (0.70, 0.21)):
                bx, by = r * frac * dx, r * frac * dy
                for sgn in (-1, 1):
                    ex = bx + r * bl * (dx * 0.62 + sgn * px)
                    ey = by + r * bl * (dy * 0.62 + sgn * py)
                    out.append("M%s %sL%s %s" % (f(bx), f(by), f(ex), f(ey)))
    return "".join(out)


def qpt(xa, ya, cx, cy, xb, yb, t):
    u = 1 - t
    return (u * u * xa + 2 * u * t * cx + t * t * xb, u * u * ya + 2 * u * t * cy + t * t * yb)


def cap_path(w, r, t=9.0, amp=2.2, waves=7, hang=20.0, p=1):
    """Continuous snow blanket over a rounded panel (ported from build-about.mjs)."""
    H = hang
    R0 = r + 2
    k = 0.5523 * R0
    d = ("M-2 %sV%sC-2 %s %s -2 %s -2H%sC%s -2 %s %s %s %sV%s" % (
        f(H, p), f(r - 2, p), f(r - 2 - k, p), f(r - 2 - k, p), f(r - 2, p),
        f(w - r + 2, p), f(w - r + 2 + k, p), f(w + 2, p), f(r - 2 - k, p), f(w + 2, p), f(r - 2, p), f(H, p)))
    xa = w - r * 0.55
    xb = r * 0.55
    step = (xa - xb) / waves
    d += "C%s %s %s %s %s %s" % (f(w - 2, p), f(H + 2.4, p), f(xa + 6, p), f(t + 3, p), f(xa, p), f(t + 2, p))
    for i in range(waves):
        sx = xa - i * step
        ex = xa - (i + 1) * step
        mx = (sx + ex) / 2
        dip = t - amp * 0.6 if i % 2 else t + amp * 0.5
        ctl = t - amp * 2.1 if i % 2 else t + amp * 2.3
        d += "Q%s %s %s %s" % (f(mx, p), f(ctl, p), f(ex, p), f(dip, p))
    d += "C%s %s 2 %s -2 %sZ" % (f(xb - 6, p), f(t + 3, p), f(H + 2.4, p), f(H, p))
    return d


def icicle(x, y, w, length, op=0.9):
    return ('<path d="M%s %sh%sL%s %sZ" fill="url(#j-iceGrad)" opacity="%s"/>' % (
        f(x - w / 2, 2), f(y), f(w, 2), f(x + w * 0.06, 2), f(y + length), f(op, 2)))


def frost_fern(x, y, rot, s, col, op, sw=1.0):
    d = ("M0 0C10 2 22 1 36 -2M7 1L13 -7M13 1L12 8M15 1L22 -8M21 0L27 8M23 -0.5L30 -8M29 -1L34 5"
         "M2 1C-3 4 -7 8 -11 14M-2 4L-7 2M-5 7L-2 11M28 0C33 3 39 4 45 2M32 1L36 7")
    return ('<g transform="translate(%s %s) rotate(%s) scale(%s)" fill="none" stroke="%s" stroke-width="%s" stroke-linecap="round" opacity="%s">'
            '<path d="%s"/><path d="M0 0L36 -2" stroke-width="%s" opacity=".5"/><path d="%s"/></g>' % (
                f(x), f(y), f(rot), f(s, 2), col, f(sw, 2), f(op, 2), d, f(sw * 1.5, 2),
                "M4 2L8 -3M10 2L15 -4M19 1L25 -5M24 0L28 6"))


# ---------------------------------------------------------------------------
# extract reusable About v5 village/decoration defs (same theme)
# ---------------------------------------------------------------------------

_REF_RE = re.compile(r'(?:url\(#|href="#)([A-Za-z0-9_-]+)')
_TOKEN_RE = re.compile(r'<(/?)([a-zA-Z]+)\b[^>]*?(/?)>')


def grab(s, id_):
    m = re.search(r'<([a-zA-Z]+)\b[^>]*\bid="' + re.escape(id_) + r'"[^>]*>', s)
    if not m:
        raise KeyError("missing id %s" % id_)
    tag = m.group(1)
    start = m.start()
    if m.group(0).endswith("/>"):
        return s[start:m.end()]
    depth = 0
    for mm in _TOKEN_RE.finditer(s, start):
        closing, t, selfclose = mm.group(1), mm.group(2), mm.group(3)
        if t != tag:
            continue
        if closing:
            depth -= 1
            if depth == 0:
                return s[start:mm.end()]
        elif not selfclose:
            depth += 1
    raise ValueError("unbalanced %s" % id_)


def about_resolve(theme, roots):
    """Collect elements (defs/gradients/groups) transitively referenced from roots."""
    s = ABOUT[theme]
    out = []
    seen = set()
    todo = list(roots)
    while todo:
        id_ = todo.pop()
        if id_ in seen:
            continue
        seen.add(id_)
        el = grab(s, id_)
        if id_ not in ("q-horizon", "q-bg-decor"):
            out.append(el)
        for r in _REF_RE.findall(el):
            if r not in seen and r not in ("j-frameClip",):
                todo.append(r)
    return "".join(out)


def about_content(theme, id_):
    return grab(ABOUT[theme], id_)


# ---------------------------------------------------------------------------
# defs
# ---------------------------------------------------------------------------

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


def defs(p, theme):
    d = []
    a = d.append
    a("<style><![CDATA[%s]]></style>" % CSS)
    a(lin("j-bg", [(0, p["bg0"]), (0.56, p["bg1"]), (1, p["bg2"])]))
    a(rad("j-glow", [(0, p["glow"]), (0.5, p["glow2"]), (1, p["glow"])]))
    a(lin("j-top", [(0, p["topBand"]), (1, "rgba(242,251,255,0)")]))
    gloss = "rgba(242,251,255,.10)" if theme == "dark" else "rgba(255,255,255,.24)"
    side = "rgba(165,228,255,.16)" if theme == "dark" else "rgba(255,255,255,.58)"
    a(rad("j-sheen", [(0, gloss), (0.55, gloss, 0.55), (1, gloss, 0)]))
    a(lin("j-left", [(0, side), (1, side, 0)], 0, 0, 1, 0))
    a(lin("j-right", [(0, side), (1, side, 0)], 1, 0, 0, 0))
    a("<pattern id=\"j-noise\" width=\"22\" height=\"22\" patternUnits=\"userSpaceOnUse\">"
      "<circle cx=\"4\" cy=\"5\" r=\".7\" fill=\"%s\"/><circle cx=\"15\" cy=\"16\" r=\".5\" fill=\"%s\"/></pattern>" % (
          ("rgba(242,251,255,.14)" if theme == "dark" else "rgba(18,28,51,.06)",) * 2))
    if theme == "dark":
        a(rad("j-rib1", [(0, "#22D3EE", 0.24), (0.55, "#22D3EE", 0.13), (1, "#22D3EE", 0)]))
        a(rad("j-rib2", [(0, "#A5E4FF", 0.22), (0.55, "#A5E4FF", 0.12), (1, "#A5E4FF", 0)]))
        a(rad("j-bokeh", [(0, "#A5E4FF", 0.20), (1, "#A5E4FF", 0)]))
    else:
        a(rad("j-rib1", [(0, "#4CC3F2", 0.18), (0.55, "#4CC3F2", 0.10), (1, "#4CC3F2", 0)]))
        a(rad("j-rib2", [(0, "#4CC3F2", 0.14), (0.55, "#4CC3F2", 0.08), (1, "#4CC3F2", 0)]))
        a(rad("j-bokeh", [(0, "#F2FBFF", 0.60), (1, "#F2FBFF", 0)]))

    # card glass = About v5 plaque fill (+ subtle per-accent tints)
    if theme == "dark":
        a(lin("j-card", [(0, "rgba(190,228,255,.26)"), (0.22, "rgba(100,165,230,.16)"),
                         (0.55, "rgba(32,62,110,.58)"), (1, "rgba(12,24,46,.88)")]))
        a(rad("j-tintGold", [(0, "rgba(255,209,102,.30)"), (0.55, "rgba(255,209,102,.10)"), (1, "rgba(255,209,102,0)")]))
        a(rad("j-tintViolet", [(0, "rgba(139,124,255,.34)"), (0.55, "rgba(139,124,255,.11)"), (1, "rgba(139,124,255,0)")]))
    else:
        a(lin("j-card", [(0, "rgba(255,255,255,.82)"), (0.3, "rgba(240,250,255,.80)"),
                         (0.68, "rgba(224,243,255,.76)"), (1, "rgba(214,240,255,.72)")]))
        a(rad("j-tintGold", [(0, "rgba(255,214,130,.62)"), (0.55, "rgba(255,232,186,.22)"), (1, "rgba(255,236,200,0)")]))
        a(rad("j-tintViolet", [(0, "rgba(196,178,255,.58)"), (0.55, "rgba(220,210,255,.20)"), (1, "rgba(230,224,255,0)")]))
    a(lin("j-rim", [(0, p["rim"][0]), (0.2, p["rim"][1]), (0.46, p["rim"][2]), (0.72, p["rim"][3]), (1, p["rim"][4])], 0, 0, 1, 1))
    # festive accent rims, halos and bars (stronger gold / violet contrast)
    if theme == "dark":
        a(rad("j-haloGold", [(0, "#FFD166", 0.24), (0.55, "#FFD166", 0.09), (1, "#FFD166", 0)]))
        a(rad("j-haloViolet", [(0, "#9B87FF", 0.28), (0.55, "#9B87FF", 0.11), (1, "#9B87FF", 0)]))
    else:
        a(rad("j-haloGold", [(0, "#FFD166", 0.30), (0.55, "#FFD166", 0.10), (1, "#FFD166", 0)]))
        a(rad("j-haloViolet", [(0, "#B9A5FF", 0.32), (0.55, "#B9A5FF", 0.11), (1, "#B9A5FF", 0)]))
    if theme == "dark":
        rimGold = [(0, "#FFF9E3"), (0.32, "#FFD166"), (0.68, "#D99A1E"), (1, "#FFE8A6")]
        rimViolet = [(0, "#F8F3FF"), (0.32, "#CDBBFF"), (0.68, "#8A6CF0"), (1, "#E7DEFF")]
        barGold = [(0, "rgba(255,209,102,0)"), (0.5, "rgba(255,209,102,.95)"), (1, "rgba(255,209,102,0)")]
        barViolet = [(0, "rgba(180,156,255,0)"), (0.5, "rgba(180,156,255,.95)"), (1, "rgba(180,156,255,0)")]
    else:
        rimGold = [(0, "#FFE9AE"), (0.32, "#F0A915"), (0.68, "#B87400"), (1, "#FFD166")]
        rimViolet = [(0, "#E9DFFF"), (0.32, "#9B7CF0"), (0.68, "#5B36C9"), (1, "#D7C8FF")]
        barGold = [(0, "rgba(224,138,0,0)"), (0.5, "rgba(224,138,0,.9)"), (1, "rgba(224,138,0,0)")]
        barViolet = [(0, "rgba(108,75,224,0)"), (0.5, "rgba(108,75,224,.9)"), (1, "rgba(108,75,224,0)")]
    a(lin("j-rimGold", rimGold, 0, 0, 1, 1))
    a(lin("j-rimViolet", rimViolet, 0, 0, 1, 1))
    a(lin("j-barGold", barGold, 0, 0, 1, 0))
    a(lin("j-barViolet", barViolet, 0, 0, 1, 0))
    a(lin("j-sheenA", [(0, "rgba(242,251,255,.17)" if theme == "dark" else "rgba(255,255,255,.9)"),
                       (0.62, "rgba(242,251,255,.045)" if theme == "dark" else "rgba(255,255,255,.2)"),
                       (1, "rgba(242,251,255,0)")], 0, 0, 0.4, 1))
    a(lin("j-sheenB", [(0, "rgba(242,251,255,.08)" if theme == "dark" else "rgba(255,255,255,.45)"),
                       (1, "rgba(242,251,255,0)")], 0, 0, 0.4, 1))
    a(lin("j-iceRefl", [(0, "rgba(76,195,242,.18)" if theme == "dark" else "rgba(76,195,242,.16)"),
                        (1, "rgba(76,195,242,0)")], 0, 1, 0, 0))
    a(lin("j-bot", [(0, "rgba(76,195,242,0)"), (0.5, "rgba(76,195,242,.5)" if theme == "dark" else "rgba(76,195,242,.38)"), (1, "rgba(76,195,242,0)")], 0, 0, 1, 0))
    a(lin("j-cap", [(0, "rgba(242,251,255,.98)"), (0.5, "rgba(242,251,255,.92)"), (1, "rgba(196,230,250,.76)")]) if theme == "dark" else
      lin("j-cap", [(0, "#FFFFFF"), (0.5, "rgba(255,255,255,.95)"), (1, "rgba(214,240,255,.88)")]))
    a(lin("j-capSh", [(0, p["capSh"][0]), (0.55, p["capSh"][1]), (1, p["capSh"][2])]))
    a(lin("j-iceGrad", [(0, "#FFFFFF"), (1, "#A5E4FF")]))
    # freeze / rime gradients (adapted from the Frozen Ice Station palette)
    a(lin("j-rimeTop", [(0, "rgba(255,255,255,.62)" if theme == "dark" else "rgba(255,255,255,.98)"),
                        (0.4, "rgba(230,247,255,.26)" if theme == "dark" else "rgba(214,240,255,.62)"),
                        (1, "rgba(255,255,255,0)" if theme == "dark" else "rgba(201,233,255,0)")]))
    a(lin("j-rimeBot", [(0, "rgba(255,255,255,0)"),
                        (0.55, "rgba(230,247,255,.14)" if theme == "dark" else "rgba(214,240,255,.38)"),
                        (1, "rgba(255,255,255,.5)" if theme == "dark" else "rgba(255,255,255,.88)")]))
    a(lin("j-frostL", [(0, "rgba(234,248,255,.56)" if theme == "dark" else "rgba(234,248,255,.9)"),
                       (0.55, "rgba(234,248,255,.20)" if theme == "dark" else "rgba(234,248,255,.5)"),
                       (1, "rgba(234,248,255,0)")], 0, 0, 1, 0))
    a(lin("j-frostR", [(0, "rgba(234,248,255,.56)" if theme == "dark" else "rgba(234,248,255,.9)"),
                       (0.55, "rgba(234,248,255,.20)" if theme == "dark" else "rgba(234,248,255,.5)"),
                       (1, "rgba(234,248,255,0)")], 1, 0, 0, 0))
    a(lin("j-frostT", [(0, "rgba(255,255,255,.42)" if theme == "dark" else "rgba(255,255,255,.88)"),
                       (0.55, "rgba(230,247,255,.12)" if theme == "dark" else "rgba(230,247,255,.36)"),
                       (1, "rgba(255,255,255,0)")]))
    a(lin("j-frostB", [(0, "rgba(255,255,255,.46)" if theme == "dark" else "rgba(255,255,255,.9)"),
                       (0.6, "rgba(230,247,255,.13)" if theme == "dark" else "rgba(230,247,255,.34)"),
                       (1, "rgba(255,255,255,0)")], 0, 1, 0, 0))
    a(lin("j-chip", [(0, "rgba(190,228,255,.16)" if theme == "dark" else "rgba(255,255,255,.82)"),
                     (1, "rgba(12,24,46,.44)" if theme == "dark" else "rgba(214,240,255,.72)")]))
    a(lin("j-pill", [(0, "rgba(190,228,255,.18)" if theme == "dark" else "rgba(255,255,255,.82)"),
                     (1, "rgba(12,24,46,.52)" if theme == "dark" else "rgba(214,240,255,.72)")]))
    a(lin("j-tileGold", [(0, "rgba(255,209,102,.22)" if theme == "dark" else "rgba(255,242,210,.88)"),
                         (1, "rgba(255,209,102,.05)" if theme == "dark" else "rgba(255,220,150,.76)")]))
    a(lin("j-tileViolet", [(0, "rgba(180,164,255,.24)" if theme == "dark" else "rgba(232,226,255,.88)"),
                           (1, "rgba(180,164,255,.06)" if theme == "dark" else "rgba(206,194,255,.76)")]))
    a(lin("j-starGrad", [(0, p["starA"]), (1, p["starB"])]))
    a(rad("j-bulbHalo", [(0, "rgba(255,246,216,.62)"), (1, "rgba(255,246,216,0)")]))
    a(rad("j-windowGlow", [(0, "rgba(255,201,90,.55)"), (1, "rgba(255,201,90,0)")]))
    a(lin("j-sweep", [(0, "rgba(255,255,255,0)"), (0.5, "rgba(255,255,255,.55)"), (1, "rgba(255,255,255,0)")], 0, 0, 1, 0))
    a(lin("j-smA", [(0, p["smA"]), (1, p["smB"])]))
    a(lin("j-snow", [(0, "#F2FBFF"), (1, "rgba(165,228,255,.82)")]))

    # cap path for cards + pill
    a('<path id="j-capCard" d="%s"/>' % cap_path(320, 22, t=9.5, amp=2.2, waves=4, hang=20))
    pw = 13 + tw("pill", "2 REPOS") + 8 + 3 + 8 + 11 + 4 + 4 + tw("count", "0") + 12
    a('<path id="j-capPill" d="%s"/>' % cap_path(pw, 14, t=4.8, amp=1.2, waves=4, hang=10))

    # About village + decoration definitions (same theme)
    a(about_resolve(theme, ["q-horizon", "q-bg-decor", "q-flk", "q-ball", "q-bell", "q-snow", "q-seal", "q-sealglow"]))

    a('<clipPath id="j-frame"><rect x="0" y="10" width="840" height="440" rx="28"/></clipPath>')
    a('<clipPath id="j-panelL"><rect x="84" y="84" width="320" height="320" rx="22"/></clipPath>')
    a('<clipPath id="j-panelR"><rect x="436" y="84" width="320" height="320" rx="22"/></clipPath>')
    return "<defs>" + "".join(d) + "</defs>"


# ---------------------------------------------------------------------------
# header + garland + icons
# ---------------------------------------------------------------------------

ICON_FOLDER = ("M3.4 6.6c0-1.2 1-2.2 2.2-2.2h4.2c.6 0 1.2.26 1.6.72l1.1 1.18h6.1c1.2 0 2.2 1 2.2 2.2v9"
               "c0 1.2-1 2.2-2.2 2.2H5.6c-1.2 0-2.2-1-2.2-2.2Z")
ICON_SHIELD = "M12 2.8l7.6 2.8v5.8c0 4.7-3.1 8.3-7.6 9.8-4.5-1.5-7.6-5.1-7.6-9.8V5.6Z"
ICON_CHECK = "M8.4 12.1l2.5 2.5 4.8-5.1"
ICON_EXT = 'M5 9.4V4.2h5.2M10.4 3.6L4 10M8.6 6.2H4.2v5.6h5.6V7.6'
FOLDER_SEAL = ("M36 41.2h5.7l2 2.1h9c.8 0 1.4.6 1.4 1.4v8.2c0 .8-.6 1.4-1.4 1.4H36c-.8 0-1.4-.6-1.4-1.4V42.6"
               "c0-.8.6-1.4 1.4-1.4Z")


def backdrop(p, rng):
    dark = p["theme"] == "dark"
    s = []
    s.append('<rect x="0" y="10" width="840" height="440" fill="%s"/>' % p["bg0"])
    s.append('<rect x="0" y="10" width="840" height="440" fill="url(#j-bg)"/>')
    s.append('<ellipse cx="420" cy="52" rx="344" ry="86" fill="url(#j-glow)"/>')
    s.append('<rect x="0" y="10" width="840" height="20" fill="url(#j-top)"/>')
    s.append('<rect x="0" y="10" width="86" height="440" fill="url(#j-left)"/>')
    s.append('<rect x="754" y="10" width="86" height="440" fill="url(#j-right)"/>')
    s.append('<ellipse cx="168" cy="34" rx="230" ry="36" fill="url(#j-sheen)" opacity=".6" transform="rotate(-4 168 34)"/>')
    s.append('<ellipse cx="690" cy="86" rx="200" ry="32" fill="url(#j-sheen)" opacity=".45" transform="rotate(-4 690 86)"/>')
    s.append('<rect x="0" y="10" width="840" height="440" fill="url(#j-noise)"/>')
    # soft aurora glows (About v5 radial ellipses)
    s.append('<ellipse cx="300" cy="42" rx="300" ry="40" fill="url(#j-rib1)"/>')
    s.append('<ellipse cx="560" cy="80" rx="280" ry="38" fill="url(#j-rib2)"/>')
    # accent halos glowing behind the two cards
    s.append('<g class="j-glow" style="--td:8s;--dl:-1.4s"><ellipse cx="232" cy="248" rx="250" ry="215" fill="url(#j-haloGold)"/></g>')
    s.append('<g class="j-glow" style="--td:8s;--dl:-4.2s"><ellipse cx="608" cy="248" rx="250" ry="215" fill="url(#j-haloViolet)"/></g>')
    # slow drifting bokeh
    s.append('<g class="j-glow" style="--td:7s;--dl:-2s">')
    for x, y, r in ((142, 84, 15), (92, 38, 9), (186, 100, 7), (642, 92, 12), (762, 104, 9),
                    (24, 190, 12), (820, 160, 13), (524, 92, 10), (296, 30, 6)):
        s.append('<circle cx="%s" cy="%s" r="%s" fill="url(#j-bokeh)"/>' % (f(x), f(y), f(r)))
    s.append('</g>')
    # tiny static starfield plus signs
    plus = []
    for x, y in ((30, 34), (60, 74), (128, 26), (240, 58), (312, 24), (404, 42), (498, 22), (604, 40),
                 (694, 22), (772, 58), (812, 30), (14, 304), (826, 302), (14, 214), (828, 206),
                 (190, 50), (704, 52)):
        r = rng.uniform(1.5, 2.6)
        plus.append("M%s %sH%sM%s %sV%s" % (f(x - r), f(y), f(x + r), f(x), f(y - r), f(y + r)))
    s.append('<path d="%s" fill="none" stroke="%s" stroke-width=".8" stroke-linecap="round" opacity="%s"/>' % (
        "".join(plus), "rgba(242,251,255,.46)" if dark else "rgba(18,28,51,.30)", ".58" if dark else ".52"))
    # tiny four-point stars twinkling in the gap between the two cards
    gap_stars = ((420, 142, 2.3, "#FFE59A" if dark else "#B87400", True),
                 (420, 232, 1.8, "#D9CCFF" if dark else "#6C4BE0", False),
                 (420, 318, 2.4, "#FFE59A" if dark else "#B87400", True),
                 (420, 188, 1.2, p["snowDot"] if dark else "#4F9ED8", False),
                 (420, 278, 1.3, p["snowDot"] if dark else "#4F9ED8", False),
                 (420, 358, 1.1, "#D9CCFF" if dark else "#6C4BE0", False))
    for i, (sx_, sy_, sr_, scol, anim) in enumerate(gap_stars):
        if anim:
            s.append('<g class="j-star" style="--td:%ss;--dl:%ss"><path d="%s" transform="translate(%s %s)" fill="%s" opacity=".9"/></g>' % (
                f(2.2 + i * 0.4, 2), f(-i * 0.7, 2), sparkle_d(sr_), f(sx_), f(sy_), scol))
        elif sr_ > 1.4:
            s.append('<path d="%s" transform="translate(%s %s)" fill="%s" opacity=".75"/>' % (sparkle_d(sr_), f(sx_), f(sy_), scol))
        else:
            s.append('<circle cx="%s" cy="%s" r="%s" fill="%s" opacity=".75"/>' % (f(sx_), f(sy_), f(sr_, 2), scol))
    for i in range(15):
        x = rng.uniform(16, 824)
        y = rng.uniform(16, 392)
        r = rng.uniform(0.5, 1.15)
        s.append('<circle cx="%s" cy="%s" r="%s" fill="%s" opacity="%s"/>' % (
            f(x), f(y), f(r, 2), p["snowDot"], f(rng.uniform(0.22, 0.5), 2)))
    return "".join(s)


def garland(p):
    """Top fairy-light garland between title and repo pill."""
    x0, y0, cx, cy, x1, y1 = 222, 17, 456, 60, 690, 17
    s = []
    s.append('<path d="M%s %sQ%s %s %s %s" fill="none" stroke="%s" stroke-width="1"/>' % (
        f(x0), f(y0), f(cx), f(cy), f(x1), f(y1),
        "rgba(242,251,255,.5)" if p["theme"] == "dark" else "rgba(18,28,51,.36)"))
    for xa, ya in ((x0, y0), (x1, y1)):
        s.append('<circle cx="%s" cy="%s" r="2.6" fill="#FFD166"/>' % (f(xa), f(ya)))
    bulb_cols = ["#EF4444", "#FFD166", "#A5E4FF", "#22D3EE", "#FFD166", "#EF4444", "#A5E4FF", "#FFD166"]
    for i, t in enumerate((0.06, 0.15, 0.31, 0.38, 0.61, 0.68, 0.84, 0.94)):
        x, y = qpt(x0, y0, cx, cy, x1, y1, t)
        col = bulb_cols[i]
        s.append('<g class="j-fairy" style="--td:%ss;--dl:%ss">' % (f(2.8 + (i % 4) * 0.5, 2), f(-(i % 5) * 0.55, 2)))
        s.append('<path d="M%s %sv3.6" stroke="%s" stroke-width=".8" fill="none"/>' % (f(x), f(y), "rgba(242,251,255,.42)" if p["theme"] == "dark" else "rgba(18,28,51,.32)"))
        s.append('<circle cx="%s" cy="%s" r="3.6" fill="url(#j-bulbHalo)"/>' % (f(x), f(y + 5.2)))
        s.append('<circle cx="%s" cy="%s" r="2.15" fill="%s"/>' % (f(x), f(y + 5.2), col))
        s.append('<circle cx="%s" cy="%s" r=".62" fill="#FFFFFF" opacity=".85"/>' % (f(x - 0.6), f(y + 4.5)))
        s.append('</g>')
    cord = "rgba(242,251,255,.42)" if p["theme"] == "dark" else "rgba(18,28,51,.32)"
    # hanging gold star
    xs, ys = qpt(x0, y0, cx, cy, x1, y1, 0.235)
    s.append('<g class="j-tw" style="--td:3.6s;--dl:-.8s"><path d="M%s %sv7" stroke="%s" stroke-width=".8" fill="none"/>'
             '<circle cx="%s" cy="%s" r="6.4" fill="url(#j-bulbHalo)"/>'
             '<path d="%s" transform="translate(%s %s)" fill="#FFD166" stroke="%s" stroke-width=".4" stroke-linejoin="round"/></g>' % (
                 f(xs), f(ys), cord, f(xs), f(ys + 12.6), star_d(4.6), f(xs), f(ys + 12.6),
                 "rgba(255,248,216,.72)" if p["theme"] == "dark" else "rgba(160,100,10,.45)"))
    # two golden bells at the centre of the arc
    for t in (0.465, 0.535):
        xb, yb = qpt(x0, y0, cx, cy, x1, y1, t)
        s.append('<g class="j-tw" style="--td:4.2s;--dl:%ss"><path d="M%s %sv6.4" stroke="%s" stroke-width=".8" fill="none"/>'
                 '<use href="#q-bell" transform="translate(%s %s) scale(.86)"/></g>' % (
                     f(-t, 2), f(xb), f(yb), cord, f(xb), f(yb + 9.2)))
    # crystal snowflake charm
    xf, yf = qpt(x0, y0, cx, cy, x1, y1, 0.765)
    s.append('<g class="j-tw" style="--td:4.6s;--dl:-2.1s"><path d="M%s %sv8" stroke="%s" stroke-width=".8" fill="none"/>'
             '<circle cx="%s" cy="%s" r="6.2" fill="url(#j-bulbHalo)"/>'
             '<use href="#q-flk" transform="translate(%s %s) scale(1.35)" color="%s" opacity=".92"/></g>' % (
                 f(xf), f(yf), cord, f(xf), f(yf + 12), f(xf), f(yf + 12), p["snowDot"]))
    # two glossy baubles
    for t, col in ((0.115, "#22D3EE"), (0.885, "#FFD166")):
        xb, yb = qpt(x0, y0, cx, cy, x1, y1, t)
        s.append('<g class="j-tw" style="--td:5.2s;--dl:%ss"><path d="M%s %sv9.6" stroke="%s" stroke-width=".8" fill="none"/>'
                 '<rect x="%s" y="%s" width="3.2" height="2.4" rx=".8" fill="#FFD166"/>'
                 '<circle cx="%s" cy="%s" r="5" fill="%s" stroke="rgba(255,255,255,.62)" stroke-width=".7"/>'
                 '<path d="M%s %sA5 5 0 0 1 %s %s" fill="none" stroke="#FFFFFF" stroke-width=".9" stroke-linecap="round" opacity=".6"/>'
                 '<circle cx="%s" cy="%s" r=".9" fill="#FFFFFF" opacity=".78"/></g>' % (
                     f(-t * 2, 2), f(xb), f(yb), cord, f(xb - 1.6), f(yb + 11.6), f(xb), f(yb + 19.4), col,
                     f(xb - 3.9), f(yb + 18.2), f(xb - 1.4), f(yb + 15.4), f(xb - 1.9), f(yb + 18.2)))
    return "".join(s)


def header(p, rng):
    s = []
    cx, cy = 45, 48
    # seal glow + petals + disc
    s.append('<circle cx="%s" cy="%s" r="27" fill="url(#q-sealglow)"/>' % (f(cx), f(cy)))
    petals = "".join('<circle cx="%s" cy="%s" r="5.1"/>' % (
        f(cx + math.cos(k * math.pi / 6) * 9.3, 1), f(cy + math.sin(k * math.pi / 6) * 9.3, 1)) for k in range(12))
    s.append('<g class="j-pop" style="--d:40ms"><g fill="url(#q-seal)">%s<circle cx="%s" cy="%s" r="12.6"/></g>' % (petals, f(cx), f(cy)))
    # cut-out folder glyph inside the seal
    s.append('<path d="%s" fill="none" stroke="%s" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' % (
        FOLDER_SEAL, "#060B18" if p["theme"] == "dark" else "#F2FBFF"))
    s.append('<circle cx="%s" cy="%s" r="12.6" fill="none" stroke="rgba(76,195,242,.55)" stroke-width=".9"/>' % (f(cx), f(cy)))
    s.append('<path d="M%s %sA11 11 0 0 1 %s %s" fill="none" stroke="#FFFFFF" stroke-width="1.1" stroke-linecap="round" opacity=".8"/>' % (
        f(cx - 9.4), f(cy - 4.8), f(cx - 0.6), f(cy - 10.8)))
    s.append('</g>')
    # heading with soft dark halo for legibility
    s.append(T("title", "Projects", 80, 61.2, "rgba(4,10,22,.45)" if p["theme"] == "dark" else "rgba(255,255,255,.8)", op=0.7))
    s.append(T("title", "Projects", 80, 60, p["title"]))
    # right pill: 2 REPOS · ★ 9
    pt, ct = "2 REPOS", "0"
    pw = 13 + tw("pill", pt) + 8 + 3 + 8 + 11 + 4 + 4 + tw("count", ct) + 12
    px, py = 812 - pw, 41
    s.append('<g class="j-pop" style="--d:90ms">')
    s.append('<rect x="%s" y="%s" width="%s" height="28" rx="14" fill="%s" opacity=".55"/>' % (f(px), f(py + 4), f(pw), p["pillShadow"]))
    s.append('<rect x="%s" y="%s" width="%s" height="28" rx="14" fill="url(#j-pill)" stroke="%s" stroke-width="1.1"/>' % (f(px), f(py), f(pw), p["pillStroke"]))
    s.append(T("pill", pt, px + 13, py + 18.2, p["chipText"]))
    cdot_x = px + 13 + tw("pill", pt) + 5.5
    s.append('<circle cx="%s" cy="%s" r="1.5" fill="%s" opacity=".7"/>' % (f(cdot_x), f(py + 14), p["chipText"]))
    sx = cdot_x + 8
    s.append('<path d="%s" transform="translate(%s %s)" fill="url(#j-starGrad)"/>' % (star_d(5.4, 0.46), f(sx), f(py + 14)))
    s.append(T("count", ct, sx + 6 + 3.5, py + 17.5, p["count"]))
    s.append('</g>')
    s.append('<g class="j-cap" style="--cd:180ms"><use href="#j-capPill" transform="translate(%s %s)" fill="url(#j-capSh)" opacity=".55"/>'
             '<use href="#j-capPill" transform="translate(%s %s)" fill="url(#j-cap)" stroke="%s" stroke-width=".9"/>'
             '<path d="M%s %sH%s" stroke="%s" stroke-width="1.1" stroke-linecap="round" opacity=".8"/>'
             '<path d="M%s %sC%s %s %s %s" fill="none" stroke="%s" stroke-width="1" stroke-linecap="round" opacity=".7"/></g>' % (
                 f(px), f(py + 3), f(px), f(py), p["capEdge"],
                 f(px + 15), f(py + 3.4), f(px + pw - 15), p["capHi"],
                 f(px + 7), f(py + 7.4), f(px + 7), f(py + 5.4), f(px + 10), f(py + 4.4), p["capHi"]))
    return "".join(s)


# ---------------------------------------------------------------------------
# cards
# ---------------------------------------------------------------------------

CARD = 320

LEFT = dict(
    x=84, y=84, clip="j-panelL", tint="j-tintGold",
    tile="j-tileGold", tileStroke="tileGoldStroke", iconCol="iconGold", icon=ICON_FOLDER,
    accent="gold", linkCol="linkGold", link="github.com/qubertuwu/exCode",
    dot="dotGold", repo="exCode", stars="0",
    body=["eXCode — desktop fork of OpenCode", "rewritten in Rust + Rune with",
          "Liquid Glass, Material You (M3)", "and 34 built-in themes."],
    chips=[("RUST", True), ("LIQUID GLASS", False), ("MATERIAL YOU", False)],
    delay=120, glint="-1.2s", gw=430,
)
RIGHT = dict(
    x=436, y=84, clip="j-panelR", tint="j-tintViolet",
    tile="j-tileViolet", tileStroke="tileVioletStroke", iconCol="iconViolet", icon=ICON_SHIELD,
    accent="violet", linkCol="linkViolet", link="github.com/qubertuwu/shlyuz",
    dot="dotViolet", repo="shlyuz", stars="0",
    body=["Native desktop VPN & tunnel client for", "OpenCode — Cloudflare WARP &", "VLESS/Reality."],
    chips=[("PYTHON", True), ("CLOUDFLARE WARP", False), ("VLESS / REALITY", False)],
    delay=260, glint="-4.6s", gw=430,
)


def rime_top(x, y, w):
    """Wavy rime glaze hugging the top edge of a square card."""
    pts = [(w, 11), (w - 26, 17), (w - 54, 8), (w - 82, 12), (w - 110, 19), (w - 138, 7),
           (w - 166, 12), (w - 194, 18), (w - 222, 8), (w - 250, 14), (w - 278, 8),
           (w - 304, 12), (0, 10)]
    d = "M%s %sH%sV%s" % (f(x), f(y), f(x + w), f(y + 11))
    px, py = w, 11
    for qx, qy in pts[1:]:
        mx = (px + qx) / 2.0
        d += "C%s %s %s %s %s %s" % (f(x + mx), f(y + py), f(x + mx), f(y + qy), f(x + qx), f(y + qy))
        px, py = qx, qy
    return d + "Z"


def frost_vine(x, y, sgn, col, op, sw=0.9):
    """Small curling frost vine along a card side edge (flipped by sgn)."""
    d = ("M0 0C8 6 11 14 7 22C3 30 8 38 3 46"
         "M6 11C11 8 13 3 15 -1M7 22C12 22 15 25 16 30M5 35C10 37 12 41 13 46")
    return ('<g transform="translate(%s %s) scale(%s 1)" fill="none" stroke="%s" stroke-width="%s" '
            'stroke-linecap="round" opacity="%s"><path d="%s"/><circle cx="0" cy="0" r="1.4" fill="%s" stroke="none"/></g>' % (
                f(x), f(y), f(sgn), col, f(sw, 2), f(op, 2), d, col))


def card(p, c, rng):
    x0, y0, w, h = c["x"], c["y"], CARD, CARD
    dark = p["theme"] == "dark"
    gold = c["accent"] == "gold"
    frostd = p["frost"]
    fern = p["fernOp"]
    rim_id = "j-rimGold" if gold else "j-rimViolet"
    bar_id = "j-barGold" if gold else "j-barViolet"
    acc_hi = "#FFD166" if gold else "#C4B5FD"
    acc_soft = "#FFE9B0" if gold else "#D9CCFF"
    acc_flake = ("#FFE4A0" if dark else "#D99A1E") if gold else ("#D9CCFF" if dark else "#8A6CF0")
    glass_flake = "#EAF7FF" if dark else "#5FA8DA"
    cord = "rgba(255,236,190,.62)" if dark else "rgba(138,90,11,.42)"
    s = []
    s.append('<g class="j-card" style="--d:%sms">' % c["delay"])
    # soft accent halo around the whole card
    s.append('<rect x="%s" y="%s" width="%s" height="%s" rx="25" fill="none" stroke="url(#%s)" stroke-width="1.6" opacity="%s"/>' % (
        f(x0 - 3.4), f(y0 - 3.4), f(w + 6.8), f(h + 6.8), rim_id, ".42" if dark else ".60"))
    # soft drop shadow under the glass card
    s.append('<rect x="%s" y="%s" width="%s" height="%s" rx="22" fill="%s" opacity=".55"/>' % (
        f(x0), f(y0 + 7), f(w), f(h), p["pillShadow"]))
    # glass body
    s.append('<rect x="%s" y="%s" width="%s" height="%s" rx="22" fill="url(#j-card)"/>' % (
        f(x0), f(y0), f(w), f(h)))
    s.append('<g clip-path="url(#%s)">' % c["clip"])
    s.append('<ellipse cx="%s" cy="%s" rx="196" ry="172" fill="url(#%s)"/>' % (
        f(x0 + 84), f(y0 + 76), c["tint"]))
    # second accent pool glowing from the lower-right corner
    s.append('<ellipse cx="%s" cy="%s" rx="156" ry="140" fill="url(#%s)" opacity="%s"/>' % (
        f(x0 + w - 56), f(y0 + h - 86), c["tint"], ".72" if dark else ".62"))
    s.append('<path d="M%s %sL%s %sH%sL%s %sZ" fill="url(#j-sheenA)"/>' % (
        f(x0 - 8), f(y0 + 56), f(x0 + 118), f(y0 - 12), f(x0 + 178), f(x0 - 8), f(y0 + 148)))
    s.append('<path d="M%s %sL%s %sH%sL%s %sZ" fill="url(#j-sheenB)"/>' % (
        f(x0 - 8), f(y0 + 92), f(x0 + 200), f(y0 - 8), f(x0 + 236), f(x0 - 8), f(y0 + 142)))
    s.append('<path d="M%s %sL%s %sV%sZ" fill="url(#j-iceRefl)"/>' % (
        f(x0 + w - 92), f(y0 + h - 4), f(x0 + w), f(y0 + h - 46), f(y0 + h)))
    s.append('<ellipse cx="%s" cy="%s" rx="168" ry="11" fill="url(#j-bot)"/>' % (f(x0 + w / 2), f(y0 + h + 3)))
    # inner dotted festive frame in the card accent colour
    s.append('<rect x="%s" y="%s" width="%s" height="%s" rx="17" fill="none" stroke="url(#%s)" stroke-width=".9" stroke-dasharray="1.6 5.4" opacity="%s"/>' % (
        f(x0 + 6.5), f(y0 + 6.5), f(w - 13), f(h - 13), rim_id, ".58" if dark else ".62"))
    # accent glow bar along the bottom inner edge
    s.append('<rect x="%s" y="%s" width="%s" height="2.2" rx="1.1" fill="url(#%s)" opacity=".92"/>' % (
        f(x0 + 46), f(y0 + h - 4.4), f(w - 92), bar_id))
    # glass snowflakes (bigger, accent-tinted) and twinkling sparkle stars
    for fx, fy, fr, op, col in ((x0 + w - 26, y0 + 128, 11.5, 0.30, acc_flake),
                                (x0 + w - 50, y0 + 158, 6.0, 0.22, glass_flake),
                                (x0 + w - 30, y0 + 236, 8.5, 0.26, glass_flake),
                                (x0 + 35, y0 + 252, 5.5, 0.20, acc_flake)):
        s.append('<g class="j-shim" style="--td:5.4s;--dl:%ss"><path d="%s" transform="translate(%s %s)" stroke="%s" stroke-width="1" stroke-linecap="round" fill="none" opacity="%s"/></g>' % (
            f(-(fr % 7) * 0.3, 2), flake_d(fr), f(fx), f(fy), col,
            f(op * (2.2 if dark else 2.4), 2)))
    for i, (px_, py_, pr, col) in enumerate((
            (x0 + 294, y0 + 122, 2.7, acc_hi), (x0 + 292, y0 + 174, 2.1, p["spark"]),
            (x0 + 294, y0 + 226, 2.4, acc_hi), (x0 + 48, y0 + 198, 2.2, p["spark"]),
            (x0 + 220, y0 + 252, 2.3, acc_soft))):
        s.append('<g class="j-star" style="--td:%ss;--dl:%ss"><path d="%s" transform="translate(%s %s)" fill="%s" opacity=".92"/></g>' % (
            f(2.4 + (i % 4) * 0.45, 2), f(-(i % 5) * 0.6, 2), sparkle_d(pr), f(px_), f(py_), col))
    for px_, py_, pr, op in ((x0 + 302, y0 + 200, 1.2, .7), (x0 + 34, y0 + 118, 1.1, .6),
                             (x0 + 236, y0 + 104, 1.0, .55), (x0 + 306, y0 + 98, 1.0, .55)):
        s.append('<path d="%s" transform="translate(%s %s)" fill="%s" opacity="%s"/>' % (
            sparkle_d(pr), f(px_), f(py_), p["spark"] if dark else "#4F9ED8", f(op, 2)))
    for sx_, sy_, sr in ((x0 + 304, y0 + 152, 0.9), (x0 + 300, y0 + 178, 0.7), (x0 + 286, y0 + 208, 0.8),
                         (x0 + 60, y0 + 118, 0.8), (x0 + 52, y0 + 214, 0.7), (x0 + 290, y0 + 110, 0.7)):
        s.append('<circle cx="%s" cy="%s" r="%s" fill="%s" opacity=".7"/>' % (f(sx_), f(sy_), f(sr, 2), glass_flake))
    # micro snowflakes + tiny ice dots scattered in the glass (v12)
    for fx, fy, fr in ((x0 + 302, y0 + 190, 3.0), (x0 + 283, y0 + 148, 2.4), (x0 + 84, y0 + 196, 2.7),
                       (x0 + 66, y0 + 252, 2.2), (x0 + 262, y0 + 272, 2.5), (x0 + 104, y0 + 272, 2.1)):
        s.append('<path d="%s" transform="translate(%s %s)" stroke="%s" stroke-width=".62" stroke-linecap="round" fill="none" opacity="%s"/>' % (
            flake_d(fr), f(fx), f(fy), glass_flake if fx - x0 > 90 else acc_flake, ".48" if dark else ".55"))
    for dx_, dy_, rr_ in ((282, 140, 0.75), (306, 168, 0.6), (74, 182, 0.7), (92, 208, 0.55),
                          (256, 264, 0.7), (274, 280, 0.55), (112, 262, 0.6), (196, 276, 0.65)):
        s.append('<circle cx="%s" cy="%s" r="%s" fill="%s" opacity="%s"/>' % (
            f(x0 + dx_), f(y0 + dy_), f(rr_, 2), glass_flake, ".9" if dark else ".7"))
    for dx_, dy_, sz_ in ((268, 204, 1.9), (58, 172, 1.7), (288, 264, 1.8)):
        s.append('<path d="M%s %sl%s %s-%s %s-%s-%sZ" fill="%s" opacity=".8"/>' % (
            f(x0 + dx_), f(y0 + dy_ - sz_), f(sz_), f(sz_), f(sz_), f(-sz_), f(sz_), f(-sz_), acc_hi))

    # ---- freezing effect inside the glass: rime glaze, frost ferns, crystals,
    # frozen cracks, frost vines and droplets (fades in after the card lands)
    s.append('<g class="j-freeze" style="--d:%sms">' % (c["delay"] + 380))
    # edge frost creeping inward from all four sides of the glass
    s.append('<rect x="%s" y="%s" width="18" height="%s" fill="url(#j-frostL)" opacity="%s"/>' % (
        f(x0), f(y0), f(h), ".5" if dark else ".6"))
    s.append('<rect x="%s" y="%s" width="18" height="%s" fill="url(#j-frostR)" opacity="%s"/>' % (
        f(x0 + w - 18), f(y0), f(h), ".46" if dark else ".56"))
    s.append('<rect x="%s" y="%s" width="%s" height="18" fill="url(#j-frostB)" opacity="%s"/>' % (
        f(x0), f(y0 + h - 18), f(w), ".58" if dark else ".68"))
    s.append('<rect x="%s" y="%s" width="%s" height="48" fill="url(#j-rimeTop)" opacity="%s"/>' % (
        f(x0), f(y0), f(w), ".5" if dark else ".55"))
    s.append('<path d="%s" fill="url(#j-rimeTop)" opacity="%s"/>' % (rime_top(x0, y0, w), ".95" if dark else ".98"))
    # soft snowbank drift across the whole card bottom
    s.append('<path d="M%s %sV%sC%s %s %s %s %s %sC%s %s %s %s %s %sC%s %s %s %s %s %sC%s %s %s %s %s %sC%s %s %s %s %s %sV%sZ" fill="url(#j-rimeBot)" opacity="%s"/>' % (
        f(x0), f(y0 + h), f(y0 + h - 8),
        f(x0 + 24), f(y0 + h - 6), f(x0 + 34), f(y0 + h - 15), f(x0 + 62), f(y0 + h - 13),
        f(x0 + 92), f(y0 + h - 11), f(x0 + 106), f(y0 + h - 17), f(x0 + 134), f(y0 + h - 12),
        f(x0 + 164), f(y0 + h - 7), f(x0 + 188), f(y0 + h - 16), f(x0 + 216), f(y0 + h - 12),
        f(x0 + 244), f(y0 + h - 8), f(x0 + 262), f(y0 + h - 16), f(x0 + 286), f(y0 + h - 11),
        f(x0 + 300), f(y0 + h - 8), f(x0 + w - 8), f(y0 + h - 7), f(x0 + w), f(y0 + h - 8),
        f(y0 + h), ".72" if dark else ".86"))
    s.append('<path d="M%s %sV%sC%s %s %s %s %s %sC%s %s %s %s %s %sZ" fill="url(#j-rimeBot)" opacity="%s"/>' % (
        f(x0), f(y0 + h), f(y0 + h - 20), f(x0 + 14), f(y0 + h - 17), f(x0 + 26), f(y0 + h - 9),
        f(x0 + 40), f(y0 + h - 13), f(x0 + 50), f(y0 + h - 15), f(x0 + 56), f(y0 + h - 7), f(x0 + 64), f(y0 + h),
        ".9" if dark else ".96"))
    s.append('<path d="M%s %sV%sC%s %s %s %s %s %sC%s %s %s %s %s %sZ" fill="url(#j-rimeBot)" opacity="%s"/>' % (
        f(x0 + w), f(y0 + h), f(y0 + h - 18), f(x0 + w - 14), f(y0 + h - 15), f(x0 + w - 28), f(y0 + h - 8),
        f(x0 + w - 42), f(y0 + h - 12), f(x0 + w - 52), f(y0 + h - 14), f(x0 + w - 58), f(y0 + h - 7),
        f(x0 + w - 66), f(y0 + h), ".9" if dark else ".96"))
    # frost vines curling along the left and right inner edges
    s.append(frost_vine(x0 + 7, y0 + 114, 1, frostd, fern * 0.62, 0.85))
    s.append(frost_vine(x0 + w - 7, y0 + 114, -1, frostd, fern * 0.62, 0.85))
    for fx, fy, rot, sc, op, swd in (
            (x0 + 10, y0 + h - 11, 12, 0.68, fern * 0.72, 0.95),
            (x0 + w - 8, y0 + h - 11, 166, 0.70, fern * 0.76, 1.0),
            (x0 + w - 8, y0 + 22, 158, 0.82, fern * 0.82, 1.0),
            (x0 + w - 32, y0 + 34, 150, 0.50, fern * 0.52, 0.85),
            (x0 + 10, y0 + 26, 22, 0.56, fern * 0.62, 0.95)):
        s.append(frost_fern(fx, fy, rot, sc, frostd, op, swd))
    for fx, fy, fr, op in ((x0 + 20, y0 + h - 20, 7.0, .46), (x0 + w - 20, y0 + 24, 8.5, .52),
                           (x0 + 18, y0 + 24, 6.5, .40)):
        s.append('<path d="%s" transform="translate(%s %s)" stroke="%s" stroke-width=".9" stroke-linecap="round" fill="none" opacity="%s"/>' % (
            flake_d(fr), f(fx), f(fy), frostd, f(op * (1.0 if dark else .9), 2)))
    crackc = p["crack"]
    s.append('<path d="M%s %sL%s %sL%s %sL%s %sM%s %sL%s %s" fill="none" stroke="%s" stroke-width=".75" stroke-linecap="round" opacity="%s"/>' % (
        f(x0 + 6), f(y0 + 9), f(x0 + 20), f(y0 + 17), f(x0 + 25), f(y0 + 26), f(x0 + 38), f(y0 + 31),
        f(x0 + 20), f(y0 + 17), f(x0 + 24), f(y0 + 8), crackc, ".30" if dark else ".44"))
    s.append('<path d="M%s %sL%s %sL%s %sL%s %sM%s %sL%s %s" fill="none" stroke="%s" stroke-width=".75" stroke-linecap="round" opacity="%s"/>' % (
        f(x0 + w - 6), f(y0 + h - 10), f(x0 + w - 22), f(y0 + h - 17), f(x0 + w - 27), f(y0 + h - 26),
        f(x0 + w - 42), f(y0 + h - 31), f(x0 + w - 22), f(y0 + h - 17), f(x0 + w - 27), f(y0 + h - 8),
        crackc, ".28" if dark else ".42"))
    for dx, dy, rr in ((46, 316.4, 2.1), (56, 314.8, 1.4), (154, 317.2, 1.8), (166, 315.4, 1.2),
                       (246, 316.0, 2.0), (258, 314.4, 1.3)):
        s.append('<circle cx="%s" cy="%s" r="%s" fill="%s" stroke="#FFFFFF" stroke-opacity=".55" stroke-width=".5" opacity=".85"/>' % (
            f(x0 + dx), f(y0 + dy), f(rr, 2), p["iceBot"]))
        s.append('<circle cx="%s" cy="%s" r="%s" fill="#FFFFFF" opacity=".8"/>' % (
            f(x0 + dx - rr * 0.3), f(y0 + dy - rr * 0.3), f(rr * 0.34, 2)))
    s.append('</g>')
    s.append('</g>')
    # accent rim + inner hairline
    s.append('<rect x="%s" y="%s" width="%s" height="%s" rx="22" fill="none" stroke="url(#%s)" stroke-width="1.9"/>' % (
        f(x0 + 0.9), f(y0 + 0.9), f(w - 1.8), f(h - 1.8), rim_id))
    s.append('<rect x="%s" y="%s" width="%s" height="%s" rx="20.5" fill="none" stroke="url(#j-rim)" stroke-width=".7" opacity=".65"/>' % (
        f(x0 + 2.6), f(y0 + 2.6), f(w - 5.2), f(h - 5.2)))
    s.append('<rect x="%s" y="%s" width="%s" height="%s" rx="20" fill="none" stroke="#FFFFFF" stroke-width=".7" opacity="%s"/>' % (
        f(x0 + 4), f(y0 + 4), f(w - 8), f(h - 8), ".38" if dark else ".7"))
    # micro jewellery: bead quartet + tiny diamond on the bottom accent bar,
    # and tiny scroll flourishes in both bottom corners (v12)
    for dx_ in (86, 114, 206, 234):
        s.append('<circle cx="%s" cy="%s" r="1.05" fill="%s" stroke="rgba(255,255,255,.6)" stroke-width=".3" opacity=".95"/>' % (
            f(x0 + dx_), f(y0 + 311.4), acc_hi))
    s.append('<path d="M%s %sl2.5 2.5-2.5 2.5-2.5-2.5Z" fill="%s" stroke="rgba(255,255,255,.65)" stroke-width=".4"/>' % (
        f(x0 + 160), f(y0 + 309.8), acc_hi))
    flour = "M0 0C4 -5 10 -5 12 -1C13.5 2 11 4 8.5 2.5C7 1.5 7.5 -1 9.5 -1.5"
    for fx0, fsc in ((x0 + 15, 1), (x0 + w - 15, -1)):
        s.append('<g transform="translate(%s %s) scale(%s 1)" fill="none" stroke="%s" stroke-width=".85" stroke-linecap="round" opacity="%s">'
                 '<path d="%s"/><circle cx="0" cy="0" r="1.1" fill="%s" stroke="none"/></g>' % (
                     f(fx0), f(y0 + 295), f(fsc), acc_hi, ".72" if dark else ".7", flour, acc_hi))
    # twinkling sparkles sitting on the accent rim
    for i, (sx_, sy_, sr_, col) in enumerate(((x0 + 1, y0 + 176, 2.4, acc_hi), (x0 + w - 1, y0 + 182, 2.2, p["spark"]),
                                               (x0 + 1, y0 + 96, 1.9, p["spark"]), (x0 + w - 1, y0 + 262, 2.3, acc_hi))):
        s.append('<g class="j-star" style="--td:%ss;--dl:%ss"><path d="%s" transform="translate(%s %s)" fill="%s" opacity=".95"/></g>' % (
            f(2.2 + (i % 4) * 0.5, 2), f(-(i % 3) * 0.7, 2), sparkle_d(sr_), f(sx_), f(sy_), col))
    # continuous snow cap across the card
    s.append('<g class="j-cap" style="--cd:%sms">' % (c["delay"] + 60))
    s.append('<use href="#j-capCard" transform="translate(%s %s)" fill="url(#j-capSh)" opacity=".55"/>' % (f(x0), f(y0 + 3)))
    s.append('<use href="#j-capCard" transform="translate(%s %s)" fill="url(#j-cap)" stroke="%s" stroke-width="1.1"/>' % (
        f(x0), f(y0), p["capEdge"]))
    s.append('<path d="M%s %sH%s" fill="none" stroke="%s" stroke-width="1.5" stroke-linecap="round" opacity=".78"/>' % (
        f(x0 + 26), f(y0 + 3.4), f(x0 + w - 26), p["capHi"]))
    s.append('<path d="M%s %sC%s %s %s %s %s %s" fill="none" stroke="%s" stroke-width="1.3" stroke-linecap="round" opacity=".65"/>' % (
        f(x0 + 8), f(y0 + 10), f(x0 + 8), f(y0 + 7), f(x0 + 12), f(y0 + 4.8), f(x0 + 17), f(y0 + 4.4), p["capHi"]))
    s.append('<path d="M%s %sC%s %s %s %s %s %s" fill="none" stroke="%s" stroke-width="1.3" stroke-linecap="round" opacity=".65"/>' % (
        f(x0 + w - 8), f(y0 + 10), f(x0 + w - 8), f(y0 + 7), f(x0 + w - 12), f(y0 + 4.8), f(x0 + w - 17), f(y0 + 4.4), p["capHi"]))
    for txi, iln, iw in ((36, 7.0, 2.2), (82, 5.6, 1.9), (130, 8.4, 2.4), (176, 5.8, 1.9),
                         (222, 7.8, 2.2), (266, 6.0, 2.0), (294, 7.2, 2.0)):
        s.append('<path d="M%s %sl%s %s %s-%sZ" fill="url(#j-cap)" stroke="%s" stroke-width=".65" stroke-linejoin="round"/>' % (
            f(x0 + txi), f(y0 + 12), f(iw), f(iln), f(iw + 0.1), f(iln + 0.2), p["capEdge"]))
    for dx, dy, r in ((30, 5.4, 1.05), (64, 4.4, 0.95), (102, 4.6, 1.0), (146, 5.2, 1.0), (186, 4.4, 0.9),
                      (224, 5.3, 1.05), (258, 4.5, 0.95), (290, 5.1, 1.0)):
        s.append('<circle cx="%s" cy="%s" r="%s" fill="%s" opacity=".8"/>' % (f(x0 + dx), f(y0 + dy), f(r, 2), p["capHi"]))
    for dgd in ("M64 11.4Q69 17.6 78 18.4", "M246 11.4Q241 17.6 232 18.4", "M150 11.6Q155 17.2 164 18"):
        parts_d = dgd.split(" ", 1)
        s.append('<path d="M%s %s" fill="none" stroke="%s" stroke-width="2" stroke-linecap="round" opacity=".8"/>' % (
            f(x0 + int(parts_d[0][1:])), parts_d[1], "rgba(214,240,255,.82)" if dark else "rgba(150,210,248,.82)"))
    # festive doodles on the snow cap: twinkling mini stars + berry dots
    for i, (dx, dy, r, col) in enumerate(((58, 8.2, 2.2, "#FFFFFF"), (104, 10.2, 1.8, acc_hi), (160, 7.4, 2.1, "#FFFFFF"),
                                          (214, 9.6, 1.8, acc_hi), (264, 8.0, 2.0, "#FFFFFF"))):
        s.append('<g class="j-tw" style="--td:%ss;--dl:%ss"><path d="%s" transform="translate(%s %s)" fill="%s" opacity=".92"/></g>' % (
            f(2.6 + (i % 3) * 0.5, 2), f(-(i % 4) * 0.4, 2), sparkle_d(r), f(x0 + dx), f(y0 + dy), col))
    for dx, dy, r, col in ((80, 7.2, 1.5, "#EF4444"), (188, 7.0, 1.4, acc_hi), (240, 6.4, 1.3, "#EF4444")):
        s.append('<circle cx="%s" cy="%s" r="%s" fill="%s" stroke="rgba(255,255,255,.5)" stroke-width=".4"/>' % (
            f(x0 + dx), f(y0 + dy), f(r, 2), col))
    # tiny holly sprigs tucked into the snow cap (v12)
    for hx, hy, flip in ((112, 5.4, 1), (208, 5.2, -1)):
        s.append('<g transform="translate(%s %s) scale(%s 1)" fill="#2E8B5A" opacity=".92">'
                 '<path d="M0 0C3.2 -2.4 6.6 -2.2 9 0C6.6 2.2 3.2 2.4 0 0Z"/>'
                 '<path d="M1.6 -.6C4.2 -4 7.2 -4.6 9.6 -3.4C7.6 -1.2 4.6 .2 1.6 -.6Z"/>'
                 '<circle cx="7.6" cy="1" r="1.55" fill="#E43D30" stroke="rgba(255,255,255,.55)" stroke-width=".4"/>'
                 '<circle cx="5.2" cy="-1.9" r="1.15" fill="#F05242" stroke="rgba(255,255,255,.5)" stroke-width=".35"/></g>' % (
                     f(x0 + hx), f(y0 + hy), f(flip)))
    s.append('</g>')

    # ---- festive dressing over the snow cap: draped fairy-light garland,
    # hanging star / crystal charm, side baubles ------------------------------
    gx0, gy0, gx1, gy1, gcx, gcy = x0 + 14, y0 + 11, x0 + w - 14, y0 + 11, x0 + w / 2, y0 + 38
    s.append('<path d="M%s %sQ%s %s %s %s" fill="none" stroke="%s" stroke-width="1.05"/>' % (
        f(gx0), f(gy0), f(gcx), f(gcy), f(gx1), f(gy1), cord))
    # tiny gold beads threaded between the bulbs
    for t in (0.115, 0.215, 0.32, 0.68, 0.78, 0.885):
        bx, by = qpt(gx0, gy0, gcx, gcy, gx1, gy1, t)
        s.append('<circle cx="%s" cy="%s" r=".95" fill="%s" stroke="rgba(255,255,255,.65)" stroke-width=".3" opacity=".95"/>' % (
            f(bx), f(by), acc_hi))
    bulb_cols = (["#EF4444", "#FFD166", "#22D3EE", "#FFD166", "#A5E4FF", "#FFD166", "#EF4444", "#22D3EE"] if gold
                 else ["#FFD166", "#22D3EE", "#EF4444", "#C4B5FD", "#FFD166", "#EF4444", "#22D3EE", "#FFD166"])
    for i, t in enumerate((0.07, 0.165, 0.27, 0.37, 0.63, 0.73, 0.835, 0.93)):
        x, y = qpt(gx0, gy0, gcx, gcy, gx1, gy1, t)
        col = bulb_cols[i]
        s.append('<g class="j-fairy" style="--td:%ss;--dl:%ss">' % (f(2.4 + (i % 4) * 0.45, 2), f(-(i % 5) * 0.5, 2)))
        s.append('<path d="M%s %sv3.4" stroke="%s" stroke-width=".8" fill="none"/>' % (f(x), f(y), cord))
        s.append('<circle cx="%s" cy="%s" r="5.2" fill="url(#j-bulbHalo)"/>' % (f(x), f(y + 6.2)))
        s.append('<circle cx="%s" cy="%s" r="2.5" fill="%s" stroke="rgba(255,255,255,.55)" stroke-width=".5"/>' % (f(x), f(y + 6.2), col))
        s.append('<circle cx="%s" cy="%s" r=".75" fill="#FFFFFF" opacity=".9"/>' % (f(x - 0.7), f(y + 5.4)))
        s.append('</g>')
    # side baubles hanging near the garland ends
    for bx, col in ((x0 + 26, "#EF4444" if gold else "#22D3EE"), (x0 + w - 26, "#FFD166" if gold else "#EF4444")):
        by = y0 + 13
        s.append('<g class="j-tw" style="--td:4.4s;--dl:%ss"><path d="M%s %sv7.4" stroke="%s" stroke-width=".8" fill="none"/>'
                 '<rect x="%s" y="%s" width="3.4" height="2.4" rx=".8" fill="#FFD166"/>'
                 '<circle cx="%s" cy="%s" r="5.4" fill="%s" stroke="rgba(255,255,255,.72)" stroke-width=".8"/>'
                 '<path d="M%s %sA5.4 5.4 0 0 1 %s %s" fill="none" stroke="#FFFFFF" stroke-width="1" stroke-linecap="round" opacity=".65"/>'
                 '<circle cx="%s" cy="%s" r="1" fill="#FFFFFF" opacity=".85"/></g>' % (
                     f(-(bx - x0) * 0.04, 2), f(bx), f(by), cord,
                     f(bx - 1.7), f(by + 8.0), f(bx), f(by + 16.0), col,
                     f(bx - 4.2), f(by + 14.6), f(bx - 1.5), f(by + 11.4), f(bx - 2.0), f(by + 14.6)))
    # centre charm: golden star (exCode) / crystal snowflake (shlyuz)
    xc, yc = qpt(gx0, gy0, gcx, gcy, gx1, gy1, 0.5)
    if gold:
        s.append('<g class="j-tw" style="--td:3.4s;--dl:-.6s"><path d="M%s %sv4.6" stroke="%s" stroke-width=".85" fill="none"/>'
                 '<circle cx="%s" cy="%s" r="8.4" fill="url(#j-bulbHalo)"/>'
                 '<path d="%s" transform="translate(%s %s)" fill="url(#j-starGrad)" stroke="rgba(255,246,214,.8)" stroke-width=".45" stroke-linejoin="round"/></g>' % (
                     f(xc), f(yc), cord, f(xc), f(yc + 9.8), star_d(5.7, 0.46), f(xc), f(yc + 9.8)))
    else:
        s.append('<g class="j-tw" style="--td:3.8s;--dl:-1.4s"><path d="M%s %sv4.2" stroke="%s" stroke-width=".85" fill="none"/>'
                 '<circle cx="%s" cy="%s" r="8.4" fill="url(#j-bulbHalo)"/>'
                 '<path d="%s" transform="translate(%s %s)" fill="none" stroke="%s" stroke-width="1.3" stroke-linecap="round"/>'
                 '<circle cx="%s" cy="%s" r="1.5" fill="#FFFFFF"/></g>' % (
                     f(xc), f(yc), cord, f(xc), f(yc + 9.4), flake_d(6.2), f(xc), f(yc + 9.4),
                     "#F4EEFF" if dark else "#5737BE", f(xc), f(yc + 9.4)))

    # side fairy-light strings wrapping both flanks of the card
    side_cols = ((["#EF4444", "#FFD166", "#22D3EE", "#FFD166", "#EF4444"],
                  ["#FFD166", "#22D3EE", "#EF4444", "#A5E4FF", "#FFD166"]) if gold else
                 (["#C4B5FD", "#FFD166", "#22D3EE", "#EF4444", "#C4B5FD"],
                  ["#22D3EE", "#FFD166", "#C4B5FD", "#EF4444", "#FFD166"]))
    s.append('<path d="M%s %sC%s %s %s %s %s %sC%s %s %s %s %s %s" fill="none" stroke="%s" stroke-width=".95"/>' % (
        f(x0 + 9), f(y0 + 22), f(x0 + 15), f(y0 + 88), f(x0 + 4), f(y0 + 150), f(x0 + 11), f(y0 + 210),
        f(x0 + 13), f(y0 + 232), f(x0 + 9), f(y0 + 246), f(x0 + 10), f(y0 + 256), cord))
    s.append('<path d="M%s %sC%s %s %s %s %s %sC%s %s %s %s %s %s" fill="none" stroke="%s" stroke-width=".95"/>' % (
        f(x0 + w - 9), f(y0 + 22), f(x0 + w - 15), f(y0 + 88), f(x0 + w - 4), f(y0 + 150), f(x0 + w - 11), f(y0 + 210),
        f(x0 + w - 13), f(y0 + 232), f(x0 + w - 9), f(y0 + 246), f(x0 + w - 10), f(y0 + 256), cord))
    for side_i in (0, 1):
        for j, (dx, dy) in enumerate(((12.5, 62), (10.5, 112), (8.5, 164), (10.5, 216), (10.0, 246))):
            bx = x0 + dx if side_i == 0 else x0 + w - dx
            col = side_cols[side_i][j]
            s.append('<g class="j-fairy" style="--td:%ss;--dl:%ss"><circle cx="%s" cy="%s" r="5.0" fill="url(#j-bulbHalo)"/>'
                     '<circle cx="%s" cy="%s" r="2.4" fill="%s" stroke="rgba(255,255,255,.6)" stroke-width=".5"/>'
                     '<circle cx="%s" cy="%s" r=".72" fill="#FFFFFF" opacity=".92"/></g>' % (
                         f(2.3 + ((j + side_i) % 4) * 0.42, 2), f(-((j * 2 + side_i) % 5) * 0.46, 2),
                         f(bx), f(y0 + dy), f(bx), f(y0 + dy), col, f(bx - 0.7), f(y0 + dy - 0.7)))
    # crystal drop charms with gold beads at both ends of the side cords
    drop_cols = ("#22D3EE", "#FFD166") if gold else ("#FFD166", "#C4B5FD")
    for side_k, ex in enumerate((x0 + 10, x0 + w - 10)):
        ey = y0 + 256
        s.append('<g class="j-tw" style="--td:%ss;--dl:%ss">'
                 '<circle cx="%s" cy="%s" r="1.8" fill="%s" stroke="rgba(255,255,255,.7)" stroke-width=".4"/>'
                 '<path d="M%s %sl2.1 3.2-2.1 3.2-2.1-3.2Z" fill="%s" stroke="rgba(255,255,255,.65)" stroke-width=".45"/>'
                 '<circle cx="%s" cy="%s" r=".7" fill="#FFFFFF" opacity=".9"/></g>' % (
                     f(3.6 + side_k * 0.5, 2), f(-1.2 - side_k * 0.6, 2),
                     f(ex), f(ey + 1.2), acc_hi, f(ex), f(ey + 2.6), drop_cols[side_k],
                     f(ex - 0.7), f(ey + 5.1)))
        s.append('<circle cx="%s" cy="%s" r="1.5" fill="%s" opacity=".9"/>' % (f(ex), f(y0 + 21.4), acc_hi))

    # ---- content ------------------------------------------------------------
    tx, ty = x0 + 24, y0 + 38
    s.append('<g class="j-pop" style="--d:%sms">' % (c["delay"] + 170))
    s.append('<circle cx="%s" cy="%s" r="46" fill="url(#%s)" opacity="%s"/>' % (
        f(tx + 27), f(ty + 27), c["tint"], ".85" if dark else ".8"))
    s.append('<rect x="%s" y="%s" width="54" height="54" rx="16" fill="url(#%s)" stroke="%s" stroke-width="1.4"/>' % (
        f(tx), f(ty), c["tile"], p[c["tileStroke"]]))
    s.append('<path d="M%s %sC%s %s %s %s %s %s" fill="none" stroke="#FFFFFF" stroke-width="1" stroke-linecap="round" opacity="%s"/>' % (
        f(tx + 8), f(ty + 5.4), f(tx + 16), f(ty + 3.2), f(tx + 40), f(ty + 3.2), f(tx + 46), f(ty + 5.4),
        ".34" if dark else ".75"))
    s.append('<g transform="translate(%s %s) scale(1.64)" fill="none" stroke="%s" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' % (
        f(tx + 7.4), f(ty + 7.4), p[c["iconCol"]]))
    s.append('<path d="%s"/>' % c["icon"])
    if c["icon"] == ICON_SHIELD:
        s.append('<path d="%s"/>' % ICON_CHECK)
    s.append('</g>')
    s.append('<path d="%s" transform="translate(%s %s) scale(.56)" fill="%s" opacity=".92"/>' % (
        sparkle_d(10), f(tx + 47), f(ty + 8), p[c["iconCol"]]))
    s.append('</g>')
    # owner + repo name
    s.append('<g class="j-pop" style="--d:%sms">' % (c["delay"] + 230))
    s.append(T("owner", "qubertuwu /", x0 + 90, y0 + 56, p[c["accent"]], op=0.96))
    s.append(T("repo", c["repo"], x0 + 90, y0 + 86, p["title"]))
    s.append('</g>')
    # star pill (top right)
    sw_ = 10 + 10 + 4 + tw("count", c["stars"]) + 11
    sx, sy = x0 + w - 24 - sw_, y0 + 40
    s.append('<g class="j-pop" style="--d:%sms">' % (c["delay"] + 290))
    s.append('<rect x="%s" y="%s" width="%s" height="26" rx="13" fill="url(#j-chip)" stroke="%s" stroke-width="1"/>' % (
        f(sx), f(sy), f(sw_), "rgba(255,217,140,.7)" if c["accent"] == "gold" and dark else
        ("rgba(205,191,255,.7)" if c["accent"] == "violet" and dark else "rgba(18,28,51,.28)")))
    s.append('<path d="%s" transform="translate(%s %s)" fill="url(#j-starGrad)"/>' % (star_d(5.0, 0.46), f(sx + 15), f(sy + 13)))
    s.append(T("count", c["stars"], sx + 24, sy + 16.6, p["count"]))
    s.append('</g>')
    # horizontal divider with snow diamond between identity and copy
    dyv = y0 + 106
    s.append('<path d="M%s %sH%sM%s %sH%s" stroke="%s" stroke-width="1" stroke-linecap="round" opacity=".85"/>' % (
        f(x0 + 24), f(dyv), f(x0 + 146), f(x0 + 174), f(dyv), f(x0 + w - 24), p["divider"]))
    s.append('<path d="M%s %sl3.4-3 3.4 3-3.4 3Z" fill="%s" opacity=".95"/>' % (f(x0 + 156.6), f(dyv), p[c["dot"]]))
    # body copy
    s.append('<g class="j-pop" style="--d:%sms">' % (c["delay"] + 350))
    for i, line in enumerate(c["body"]):
        s.append(T("body", line, x0 + 24, y0 + 131 + i * 20, p["body"]))
    s.append('</g>')
    # chips
    cx = x0 + 24
    cy = y0 + 210
    for i, (label, dot) in enumerate(c["chips"]):
        cw = tw("chip", label) + 14 + (9 if dot else 0)
        s.append('<g class="j-pop" style="--d:%sms">' % (c["delay"] + 410 + i * 55))
        s.append('<rect x="%s" y="%s" width="%s" height="24" rx="12" fill="url(#j-chip)" stroke="%s" stroke-width="1"/>' % (
            f(cx), f(cy), f(cw), "rgba(255,217,140,.55)" if gold and dark else
            ("rgba(205,191,255,.55)" if not gold and dark else "rgba(18,28,51,.28)")))
        if dot:
            s.append('<circle cx="%s" cy="%s" r="2.1" fill="%s"/>' % (f(cx + 9), f(cy + 12), p[c["dot"]]))
            s.append(T("chip", label, cx + 15, cy + 15.9, p["chipText"]))
        else:
            s.append(T("chip", label, cx + 7, cy + 15.9, p["chipText"]))
        s.append('</g>')
        cx += cw + 6
    # footer: festive snowflake ornament (left) + link row (right)
    ly = y0 + 286
    lw = tw("link", c["link"])
    lx = x0 + w - 24 - lw
    s.append('<path d="%s" transform="translate(%s %s)" stroke="%s" stroke-width="1" stroke-linecap="round" fill="none" opacity="%s"/>' % (
        flake_d(8.4), f(x0 + 34), f(y0 + 276.4), acc_flake, ".72" if dark else ".82"))
    s.append('<path d="%s" transform="translate(%s %s)" fill="%s" opacity=".9"/>' % (
        sparkle_d(2.6), f(x0 + 55), f(y0 + 279), p["spark"] if dark else acc_flake))
    s.append('<path d="M%s %sH%s" fill="none" stroke="%s" stroke-width="1" stroke-linecap="round" stroke-dasharray="1 3.4" opacity="%s"/>' % (
        f(x0 + 70), f(y0 + 277), f(lx - 28), p["divider"], ".75" if dark else ".85"))
    s.append('<g class="j-pop" style="--d:%sms">' % (c["delay"] + 650))
    s.append('<g transform="translate(%s %s) scale(1.0)" fill="none" stroke="%s" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" opacity=".95"><path d="%s"/></g>' % (
        f(lx - 19), f(ly - 9.4), p[c["linkCol"]], ICON_EXT))
    s.append(T("link", c["link"], lx, ly, p[c["linkCol"]]))
    s.append('<path d="M%s %sH%s" stroke="%s" stroke-width=".9" stroke-linecap="round" stroke-dasharray="1 2.6" opacity="%s"/>' % (
        f(lx), f(ly + 3.6), f(lx + lw), p[c["linkCol"]], ".5" if dark else ".48"))
    s.append('</g>')
    # clipped glass glint sweep across the card
    s.append('<g clip-path="url(#%s)"><g class="j-glint" style="--gd:%s;--gw:%spx"><path d="M%s %sL%s %sL%s %sL%s %sZ" fill="url(#j-sweep)" opacity=".3"/></g></g>' % (
        c["clip"], c["glint"], c["gw"], f(x0 - 54), f(y0 - 10), f(x0 + 6), f(y0 - 10), f(x0 - 22), f(y0 + h + 10),
        f(x0 - 82), f(y0 + h + 10)))
    s.append('</g>')
    return "".join(s)


# ---------------------------------------------------------------------------
# village extras
# ---------------------------------------------------------------------------

def snowman(cx, base_y, sc, p):
    s = '<g transform="translate(%s %s) scale(%s)">' % (f(cx), f(base_y), f(sc, 2))
    s += '<ellipse cx="0" cy="-.4" rx="16" ry="3.2" fill="#0B2242" opacity=".22"/>'
    for cy, r in ((-10, 10.4), (-24.5, 8), (-37, 6.2)):
        s += '<circle cx="0" cy="%s" r="%s" fill="url(#j-smA)" stroke="%s" stroke-width=".75"/>' % (f(cy), f(r), p["smB"])
        s += '<ellipse cx="%s" cy="%s" rx="%s" ry="%s" fill="#FFFFFF" opacity=".72"/>' % (f(-r * 0.32), f(cy - r * 0.3), f(r * 0.32), f(r * 0.44))
    s += '<path d="M-16.5 -33L-25 -39M-25 -39L-29 -43.6M-25 -39L-24 -32.4M16.5 -33L25 -39M25 -39L29 -43.6M25 -39L24 -32.4" stroke="%s" stroke-width="1.6" stroke-linecap="round" fill="none"/>' % p["stump"]
    s += '<circle cx="-2.2" cy="-39.4" r="1" fill="#16283E"/><circle cx="2.2" cy="-39.4" r="1" fill="#16283E"/>'
    s += '<path d="M0 -37.4L7.6 -35.6L0 -34.2Z" fill="#F28C28"/>'
    for by in (-33.6, -30.4, -27.2, -22, -18, -14):
        s += '<circle cx="0" cy="%s" r=".9" fill="#27405E" opacity=".8"/>' % f(by)
    s += '<path d="M-7.6 -32Q0 -29.4 7.2 -32L8.2 -27.8Q5.2 -26.6 4 -25.4L2.4 -27Q-2.6 -27 -6.8 -27.4Z" fill="%s"/>' % p["smScarf"]
    s += '<path d="M5 -30L9 -24.4L6.6 -23L3.2 -28.2Z" fill="%s"/>' % p["smScarf"]
    s += '<ellipse cx="0" cy="-44.6" rx="7.8" ry="2.2" fill="%s"/><rect x="-5.2" y="-53.6" width="10.4" height="9.6" rx="1.8" fill="%s"/>' % (p["smHat"], p["smHat"])
    s += '<rect x="-5.4" y="-47.6" width="10.8" height="2.8" fill="%s"/>' % p["smScarf"]
    s += '<path d="M-4.2 -52.8Q-2.4 -56.2 0 -55.8Q2 -56.4 3 -53.4Z" fill="#FFFFFF"/>'
    return s + "</g>"


def edge_pine(cx, base, h, w, p, rng, orn=True):
    """Snow-laden fir for the side margins (4 curved tiers + snow caps)."""
    dark = p["theme"] == "dark"
    greens = ("#0F3B3F", "#17605A") if dark else ("#2E7C65", "#40997D")
    snow_a, snow_b = ("#EAF7FF", "#BFE6FF") if dark else ("#FFFFFF", "#D6EEFF")
    s = ['<ellipse cx="%s" cy="%s" rx="%s" ry="%s" fill="%s" opacity="%s"/>' % (
        f(cx), f(base - 1), f(w * 1.55), f(w * 0.34), snow_b, ".55" if dark else ".7")]
    s.append('<rect x="%s" y="%s" width="%s" height="%s" rx="1.4" fill="%s"/>' % (
        f(cx - 2.2), f(base - 14), "4.4", "15", p["stump"]))
    # 4 tiers from top to bottom (drawn bottom-up, top overlaps)
    tiers = []
    for i in range(4):
        ti = 3 - i  # bottom tier first
        yb = base - 10 - ti * (h * 0.165)
        yt = yb - h * (0.40 if ti == 3 else 0.44)
        tw = w * (0.62 + ti * 0.13)
        tiers.append((yt, yb, tw, ti))
    for idx, (yt, yb, tw, ti) in enumerate(tiers):
        th = yb - yt
        d = ("M%s %sC%s %s %s %s %s %sC%s %s %s %s %s %sC%s %s %s %s %s %sC%s %s %s %s %s %sZ" % (
            f(cx), f(yt),
            f(cx + tw * 0.2), f(yt + th * 0.35), f(cx + tw * 0.56), f(yb - th * 0.22), f(cx + tw), f(yb),
            f(cx + tw * 0.62), f(yb - 4.5), f(cx + tw * 0.3), f(yb - 1.8), f(cx), f(yb - 2.6),
            f(cx - tw * 0.3), f(yb - 1.8), f(cx - tw * 0.62), f(yb - 4.5), f(cx - tw), f(yb),
            f(cx - tw * 0.56), f(yb - th * 0.22), f(cx - tw * 0.2), f(yt + th * 0.35), f(cx), f(yt)))
        s.append('<path d="%s" fill="%s"/>' % (d, greens[idx % 2]))
        # snow cap over the upper shoulders
        sd = ("M%s %sC%s %s %s %s %s %sC%s %s %s %s %s %sC%s %s %s %s %s %sC%s %s %s %s %s %sZ" % (
            f(cx), f(yt),
            f(cx + tw * 0.22), f(yt + th * 0.24), f(cx + tw * 0.42), f(yb - th * 0.36), f(cx + tw * 0.66), f(yb - th * 0.27),
            f(cx + tw * 0.34), f(yb - th * 0.34), f(cx + tw * 0.16), f(yb - th * 0.30), f(cx), f(yb - th * 0.40),
            f(cx - tw * 0.16), f(yb - th * 0.30), f(cx - tw * 0.34), f(yb - th * 0.34), f(cx - tw * 0.66), f(yb - th * 0.27),
            f(cx - tw * 0.42), f(yb - th * 0.36), f(cx - tw * 0.22), f(yt + th * 0.24), f(cx), f(yt)))
        s.append('<path d="%s" fill="%s" opacity="%s"/>' % (sd, snow_a, ".96" if dark else ".98"))
        if orn and ti in (1, 2) and idx < 3:
            for k in range(2):
                ox = cx + (tw * (0.26 if k == 0 else -0.24))
                oy = yb - th * (0.15 + 0.06 * k)
                col = "#EF4444" if (ti + k) % 2 else ("#FFD166" if ti % 2 else "#22D3EE")
                s.append('<circle cx="%s" cy="%s" r="1.7" fill="%s" stroke="rgba(255,255,255,.6)" stroke-width=".35"/>' % (
                    f(ox), f(oy), col))
    return "".join(s)


def edge_dressing(p, rng):
    """Festive dressing for the side margins around the two cards (v13)."""
    dark = p["theme"] == "dark"
    s = []
    cord = "rgba(255,236,190,.62)" if dark else "rgba(138,90,11,.42)"
    snow_c = "#EAF7FF" if dark else "#4F8FC8"
    out_c = "#FFE59A" if dark else "#B87400"
    # ---- large frost snowflakes and twinkling stars in the side margins
    for fx, fy, fr, col, op in ((43, 258, 11.5, snow_c, .34), (797, 268, 12.0, snow_c, .36),
                               (57, 154, 6.5, snow_c, .32), (784, 160, 6.8, snow_c, .32),
                               (62, 334, 5.2, "#FFE59A" if dark else "#B87400", .40),
                               (778, 330, 5.4, "#D9CCFF" if dark else "#6C4BE0", .42)):
        s.append('<g class="j-shim" style="--td:%ss;--dl:%ss"><path d="%s" transform="translate(%s %s)" stroke="%s" stroke-width=".95" stroke-linecap="round" fill="none" opacity="%s"/></g>' % (
            f(5.0 + (fr % 3) * 0.35, 2), f(-(fr % 5) * 0.4, 2), flake_d(fr), f(fx), f(fy), col, f(op * (1.8 if dark else 1.9), 2)))
    for i, (sx_, sy_, sr_, col) in enumerate((
            (24, 208, 2.9, out_c), (816, 216, 3.1, out_c), (58, 362, 2.3, "#22D3EE" if dark else "#1885B8"),
            (780, 352, 2.4, "#C4B5FD" if dark else "#6C4BE0"), (36, 310, 2.2, p["spark"] if dark else "#4F9ED8"),
            (804, 316, 2.2, p["spark"] if dark else "#4F9ED8"), (68, 190, 1.8, out_c), (772, 198, 1.9, out_c))):
        s.append('<g class="j-star" style="--td:%ss;--dl:%ss"><path d="%s" transform="translate(%s %s)" fill="%s" opacity=".92"/></g>' % (
            f(2.3 + (i % 4) * 0.45, 2), f(-(i % 5) * 0.55, 2), sparkle_d(sr_), f(sx_), f(sy_), col))
    for x_, y_, r_, c_ in ((20, 172, 1.0, "#FFE59A"), (62, 292, .9, "#EAF7FF"), (820, 180, 1.0, "#D9CCFF"),
                           (778, 286, .9, "#EAF7FF"), (30, 280, .8, "#EAF7FF"), (812, 302, .8, "#FFE59A"),
                           (48, 390, .9, "#EAF7FF"), (792, 392, .9, "#EAF7FF")):
        s.append('<circle cx="%s" cy="%s" r="%s" fill="%s" opacity="%s"/>' % (
            f(x_), f(y_), f(r_, 2), c_ if dark else ("#4F8FC8" if c_ == "#EAF7FF" else c_), ".85" if dark else ".65"))

    # ---- snow-laden firs framing the lower left / right margins
    s.append(edge_pine(33, 439, 118, 22, p, rng, True))
    s.append(edge_pine(59, 443, 76, 15, p, rng, False))
    s.append(edge_pine(808, 439, 114, 21, p, rng, True))
    s.append(edge_pine(781, 443, 72, 14, p, rng, False))

    # ---- vertical fairy-light strings running down both window borders
    lp = "M9 44C14 96 6 140 11 188C15 232 6 280 10 326C12 360 8 390 11 414"
    rp = "M831 44C826 96 834 140 829 188C825 232 834 280 830 326C828 360 832 390 829 414"
    s.append('<path d="%s" fill="none" stroke="%s" stroke-width="1"/>' % (lp, cord))
    s.append('<path d="%s" fill="none" stroke="%s" stroke-width="1"/>' % (rp, cord))
    bulbs = [(12, 86, "#EF4444"), (9, 132, "#FFD166"), (11, 180, "#22D3EE"), (9, 226, "#A5E4FF"),
             (11, 274, "#FFD166"), (8, 322, "#EF4444"), (10, 368, "#22D3EE"), (10, 406, "#FFD166")]
    for side in (0, 1):
        for j, (bx, by, col) in enumerate(bulbs):
            if side:
                bx = 840 - bx
                col = ["#FFD166", "#22D3EE", "#FFD166", "#EF4444", "#A5E4FF", "#FFD166", "#EF4444", "#C4B5FD"][j]
            s.append('<g class="j-fairy" style="--td:%ss;--dl:%ss">'
                     '<circle cx="%s" cy="%s" r="5.4" fill="url(#j-bulbHalo)"/>'
                     '<circle cx="%s" cy="%s" r="2.5" fill="%s" stroke="rgba(255,255,255,.62)" stroke-width=".5"/>'
                     '<circle cx="%s" cy="%s" r=".75" fill="#FFFFFF" opacity=".92"/></g>' % (
                         f(2.4 + ((j + side * 2) % 4) * 0.45, 2), f(-((j * 2 + side * 3) % 5) * 0.42, 2),
                         f(bx), f(by), f(bx), f(by), col, f(bx - 0.7), f(by - 0.7)))

    # ---- hanging ornament strings from the top corners
    def bauble(x, y, drop, r, col, td, dl):
        return ('<g class="j-tw" style="--td:%ss;--dl:%ss">'
                '<path d="M%s 12V%s" stroke="%s" stroke-width=".85" fill="none"/>'
                '<circle cx="%s" cy="%s" r="%s" fill="url(#j-bulbHalo)" opacity=".75"/>'
                '<rect x="%s" y="%s" width="3.6" height="2.5" rx=".8" fill="#FFD166"/>'
                '<circle cx="%s" cy="%s" r="%s" fill="%s" stroke="rgba(255,255,255,.68)" stroke-width=".7"/>'
                '<path d="M%s %sA%s %s 0 0 1 %s %s" fill="none" stroke="#FFFFFF" stroke-width="1" stroke-linecap="round" opacity=".6"/>'
                '<circle cx="%s" cy="%s" r=".95" fill="#FFFFFF" opacity=".85"/></g>' % (
                    f(td, 2), f(dl, 2), f(x), f(y - 8.2), cord, f(x), f(y), f(r + 2.8, 2),
                    f(x - 1.8), f(y - r - 3.0), f(x), f(y), f(r, 2), col,
                    f(x - r * 0.72), f(y - r * 0.28), f(r, 2), f(r, 2), f(x - r * 0.2), f(y - r * 0.82),
                    f(x - r * 0.35), f(y - r * 0.3)))
    s.append(bauble(17, 112, 0, 6.6, "#EF4444", 4.2, -0.4))
    s.append(bauble(39, 78, 0, 5.2, "#FFD166", 4.8, -1.8))
    s.append(bauble(823, 118, 0, 6.6, "#22D3EE", 4.4, -1.1))
    s.append(bauble(801, 82, 0, 5.2, "#FFD166", 5.0, -2.4))
    # left crystal snowflake charm + right golden star charm
    s.append('<g class="j-tw" style="--td:4.6s;--dl:-1.6s"><path d="M29 12V166" stroke="%s" stroke-width=".85" fill="none"/>'
             '<circle cx="29" cy="177" r="9" fill="url(#j-bulbHalo)" opacity=".7"/>'
             '<path d="%s" transform="translate(29 177)" stroke="%s" stroke-width="1.4" stroke-linecap="round" fill="none"/>'
             '<circle cx="29" cy="177" r="1.6" fill="#FFFFFF"/></g>' % (
                 cord, flake_d(8.6), "#EAF7FF" if dark else "#3C7FB8"))
    s.append('<g class="j-tw" style="--td:3.8s;--dl:-.9s"><path d="M811 12V172" stroke="%s" stroke-width=".85" fill="none"/>'
             '<circle cx="811" cy="182" r="9.5" fill="url(#j-bulbHalo)" opacity=".7"/>'
             '<path d="%s" transform="translate(811 182)" fill="url(#j-starGrad)" stroke="rgba(255,246,214,.8)" stroke-width=".45" stroke-linejoin="round"/></g>' % (
                 cord, star_d(7.4, 0.46)))
    return ''.join(s)


def snowy_village(p, theme):
    """About v5 horizon + corner decorations + About snow lip, shifted +118 for 450 tall."""
    s = ['<g class="j-scene">']
    # About v5 ridge / pines / cabins
    s.append('<g transform="translate(0 118)">%s</g>' % about_content(theme, "q-horizon"))
    # two snowmen on the front snow bank
    s.append(snowman(352, 438, 0.46, p))
    s.append(snowman(572, 438, 0.4, p))
    # About v5 corner clusters (gingerbread, bells, gifts, holly, canes, pines)
    s.append('<g transform="translate(0 118)">%s</g>' % about_content(theme, "q-bg-decor"))
    # About v5 front snow lip shifted +118 (edge y≈427..441 -> V450)
    edge = ("M0 309C22 307 42 311 66 315C90 318 112 316 138 317C160 318 172 311 196 308C220 305 240 314 268 318"
            "C300 322 336 320 372 321C408 322 444 321 480 320C516 319 548 317 582 318C606 318 624 322 650 321"
            "C674 320 692 311 718 309C742 307 764 314 790 316C812 318 828 315 840 312")
    d = edge + "V450H0Z"
    dots = "".join('<circle cx="%s" cy="%s" r="%s" fill="%s" opacity=".9"/>' % (f(x), f(y + 118), f(r, 2), p["snowDot"])
                   for x, y, r in ((40, 314, 1.1), (104, 320, 0.9), (170, 316, 1), (232, 314, 0.85), (318, 323, 1.05),
                                   (430, 323.4, 0.9), (536, 322, 0.95), (616, 323, 1), (684, 317, 0.9), (756, 313, 1.05), (818, 317.4, 0.85)))
    s.append('<g transform="translate(0 118)">'
             '<path d="%s" transform="translate(0 3)" fill="none" stroke="%s" stroke-width="4" opacity=".5" stroke-linecap="round"/>'
             '<path d="%s" fill="url(#q-snow)" opacity=".98"/>'
             '<path d="%s" fill="none" stroke="%s" stroke-width="1.15" opacity=".95" stroke-linecap="round"/>%s</g>' % (
                 edge, "rgba(4,10,22,.45)" if theme == "dark" else "rgba(34,135,190,.36)", d, edge,
                 "rgba(242,251,255,.6)" if theme == "dark" else "rgba(46,150,205,.62)", dots))
    s.append('</g>')
    return "".join(s)


# ---------------------------------------------------------------------------
# global freeze overlay (frosted window edges + corner ferns/crystals/cracks)
# ---------------------------------------------------------------------------

def freeze_overlay(p, rng):
    dark = p["theme"] == "dark"
    frostd = p["frost"]
    fern = p["fernOp"]
    crackc = p["crack"]
    s = []
    # rime creeping in from the window glass edges
    s.append('<rect x="0" y="10" width="28" height="440" fill="url(#j-frostL)"/>')
    s.append('<rect x="812" y="10" width="28" height="440" fill="url(#j-frostR)"/>')
    s.append('<rect x="0" y="10" width="840" height="24" fill="url(#j-frostT)"/>')
    s.append('<rect x="0" y="430" width="840" height="20" fill="url(#j-frostB)"/>')
    # bigger frost ferns along the window corners and mid sides
    for fx, fy, rot, sc, op, swd in (
            (4, 88, 8, 0.55, fern * 0.62, 1.0),
            (836, 16, 160, 0.50, fern * 0.68, 1.0),
            (836, 86, 166, 0.50, fern * 0.60, 1.0),
            (5, 431, -30, 0.74, fern * 0.82, 1.0),
            (835, 431, 210, 0.74, fern * 0.82, 1.0),
            (4, 236, 10, 0.48, fern * 0.55, 0.9),
            (836, 252, 170, 0.48, fern * 0.55, 0.9)):
        s.append(frost_fern(fx, fy, rot, sc, frostd, op, swd))
    # ice crystals in the window corners
    for x, y, r, op in ((15, 16, 9.0, .42), (825, 16, 10.5, .46), (17, 439, 9.5, .36), (823, 439, 9.5, .36)):
        s.append('<path d="%s" transform="translate(%s %s)" stroke="%s" stroke-width=".95" stroke-linecap="round" fill="none" opacity="%s"/>' % (
            flake_d(r), f(x), f(y), frostd, f(op * (1.0 if dark else .85), 2)))
        s.append('<circle cx="%s" cy="%s" r="1.4" fill="#FFFFFF" opacity="%s"/>' % (f(x), f(y), f(op, 2)))
    # frozen cracks at window corners
    for d in ("M0 11L8 15L10 22L19 26M8 15L13 10",
              "M840 11L832 15L830 22L821 26M832 15L827 10",
              "M0 426L11 421L14 411L26 407M11 421L19 429",
              "M840 426L829 421L826 411L814 407M829 421L821 429"):
        s.append('<path d="%s" fill="none" stroke="%s" stroke-width=".85" stroke-linecap="round" opacity="%s"/>' % (
            d, crackc, ".40" if dark else ".52"))
    # ice speckles near the window edges
    for i in range(26):
        side = i % 4
        if side == 0:
            x = rng.uniform(2, 24); y = rng.uniform(16, 444)
        elif side == 1:
            x = rng.uniform(816, 838); y = rng.uniform(16, 444)
        elif side == 2:
            x = rng.uniform(24, 816); y = rng.uniform(12, 26)
        else:
            x = rng.uniform(24, 816); y = rng.uniform(436, 448)
        s.append('<circle cx="%s" cy="%s" r="%s" fill="%s" opacity="%s"/>' % (
            f(x), f(y), f(rng.uniform(0.45, 1.05), 2), frostd, f(rng.uniform(.22, .48), 2)))
    return '<g class="j-freeze" style="--d:220ms">%s</g>' % "".join(s)


# ---------------------------------------------------------------------------
# snow, sparkles, frame dressing
# ---------------------------------------------------------------------------

def snow_layers(p, theme):
    layers = [
        ("a", 0.9, [
            (34, 14, 1.1), (64, 36, 0.8), (98, 62, 1.2), (128, 24, 1.4), (160, 70, 0.9), (192, 42, 1.1),
            (226, 16, 1.3), (260, 84, 0.85), (292, 54, 1.0), (330, 26, 1.25), (364, 74, 0.95), (398, 44, 1.4),
            (430, 14, 0.9), (462, 60, 1.15), (498, 30, 1.0), (532, 80, 1.3), (566, 50, 0.9), (600, 22, 1.2),
            (634, 68, 1.35), (668, 40, 0.95), (702, 12, 1.1), (736, 64, 1.25), (770, 34, 0.9), (800, 78, 1.2),
            (822, 48, 1.0), (838, 20, 1.1)]),
        ("b", 0.7, [
            (48, 58, 1.7), (84, 18, 1.5), (116, 86, 1.8), (152, 46, 1.5), (184, 76, 1.9), (218, 34, 1.6),
            (248, 64, 1.7), (282, 12, 1.5), (314, 82, 1.9), (346, 50, 1.6), (380, 24, 1.8), (412, 72, 1.5),
            (446, 42, 1.7), (478, 86, 1.9), (510, 18, 1.5), (544, 62, 1.7), (578, 38, 1.6), (612, 84, 1.8),
            (646, 54, 1.5), (680, 26, 1.9), (712, 74, 1.6), (746, 44, 1.7), (780, 14, 1.5), (806, 66, 1.8),
            (832, 36, 1.6)]),
        ("c", 0.45, [
            (26, 80, 2.4), (58, 30, 2.0), (92, 52, 2.6), (124, 12, 2.1), (158, 60, 2.3), (190, 82, 2.7),
            (222, 46, 2.0), (256, 20, 2.4), (290, 70, 2.2), (324, 38, 2.6), (358, 86, 2.3), (392, 58, 2.0),
            (426, 28, 2.5), (460, 76, 2.2), (494, 48, 2.7), (528, 16, 2.1), (562, 66, 2.4), (596, 36, 2.0),
            (630, 84, 2.6), (664, 54, 2.2), (698, 24, 2.4), (732, 72, 2.0), (766, 42, 2.7), (798, 10, 2.2),
            (820, 58, 2.5)]),
    ]
    out = []
    for name, op, dots in layers:
        id_ = "j-flk-" + name
        circles = "".join('<circle cx="%s" cy="%s" r="%s"/>' % (f(x), f(y + 10), f(r, 2)) for x, y, r in dots)
        out.append('<g class="j-snow-%s" fill="%s" opacity="%s"><g id="%s">%s</g><use href="#%s" y="440"/></g>' % (
            name, p["snowDot"], op, id_, circles, id_))
    return "".join(out)


def falling_snow(p):
    s = []
    spots = [
        (52, 10.2, 0.52, -1.1), (86, 9.8, 0.58, -4.4), (138, 12.6, 0.44, -8.2), (166, 13.4, 0.5, -10.2),
        (206, 9.1, 0.62, -3.2), (242, 11.8, 0.46, -6.0), (286, 13.0, 0.56, -9.5), (318, 9.4, 0.5, -2.6),
        (330, 11.4, 0.5, -7.6), (380, 12.2, 0.64, -5.4), (420, 10.4, 0.42, -0.6), (452, 13.8, 0.54, -11.4),
        (470, 13.0, 0.46, -7.4), (512, 9.6, 0.6, -4.8), (548, 10.6, 0.5, -3.4), (588, 12.4, 0.56, -8.8),
        (640, 9.2, 0.52, -6.6), (682, 11.6, 0.66, -10.8), (716, 12.8, 0.58, -8.1), (756, 10.0, 0.46, -2.2),
        (790, 13.2, 0.54, -5.8), (818, 9.8, 0.62, -1.6), (30, 12.8, 0.48, -7.0), (114, 9.0, 0.56, -11.8),
        (266, 10.8, 0.44, -3.8), (406, 11.0, 0.52, -9.0), (606, 12.0, 0.48, -1.4), (742, 9.4, 0.6, -4.2),
        (834, 13.6, 0.44, -8.6), (172, 10.6, 0.54, -5.0),
    ]
    for i, (x, dur, sc, dl) in enumerate(spots):
        col = p["snowDot"] if (i % 3 == 0 or p["theme"] == "dark") else "#5C9FD8"
        s.append('<g transform="translate(%s 10)"><g class="j-fall" style="--fd:%ss;--dl:%ss">'
                 '<use href="#q-flk" transform="scale(%s)" color="%s" opacity=".66"/></g></g>' % (
                     f(x), f(dur, 2), f(dl, 2), f(sc, 2), col))
    return '<g class="j-scene">%s</g>' % "".join(s)


def sparkles(p, rng):
    s = ['<g class="j-scene">']
    spots = [(72, 30), (168, 22), (256, 34), (344, 20), (452, 28), (608, 22), (682, 36), (790, 26),
             (16, 240), (826, 236), (16, 330), (826, 336), (300, 92), (560, 96), (488, 378), (250, 382)]
    for i, (x, y) in enumerate(spots):
        r = 3.2 + (i % 3) * 0.7
        col = "#FFD166" if i % 4 == 0 else p["spark"]
        cls = "j-tw" if i % 2 else "j-star"
        s.append('<g class="%s" style="--td:%ss;--dl:%ss"><path d="%s" transform="translate(%s %s)" fill="%s" opacity=".9"/></g>' % (
            cls, f(2.4 + (i % 5) * 0.45, 2), f(-(i % 4) * 0.6, 2), sparkle_d(r), f(x), f(y), col))
    for i, (x, y, r) in enumerate(((50, 98, 6.5), (300, 78, 5.5), (604, 84, 6), (790, 128, 5.5), (14, 168, 5), (826, 170, 5))):
        s.append('<g class="j-shim" style="--td:%ss;--dl:%ss"><path d="%s" transform="translate(%s %s)" stroke="%s" stroke-width="1" stroke-linecap="round" fill="none" opacity=".5"/></g>' % (
            f(4.6 + i * 0.3, 2), f(-i * 0.45, 2), flake_d(r), f(x), f(y), p["snowDot"]))
    s.append('</g>')
    return "".join(s)


def icicle_clusters(p):
    s = []
    # left and right top-rim icicle clusters (restrained)
    L = [(14, 11.4, 6, 18, 0.95), (24, 11.2, 4.5, 11, 0.9), (34, 11.4, 7, 24, 0.95), (46, 11.2, 4, 9, 0.85),
         (56, 11.4, 5.5, 15, 0.9), (68, 11.2, 4.2, 8, 0.8), (80, 11.4, 6, 20, 0.95), (92, 11.2, 4, 10, 0.85),
         (104, 11.4, 4.8, 13, 0.87), (116, 11.2, 3.6, 7, 0.8)]
    R = [(724, 11.4, 6, 18, 0.95), (736, 11.2, 4.4, 10, 0.85), (748, 11.4, 7, 24, 0.95), (760, 11.2, 4, 9, 0.85),
         (770, 11.4, 5.5, 15, 0.9), (782, 11.2, 4.2, 8, 0.8), (794, 11.4, 6, 20, 0.95), (806, 11.2, 4, 10, 0.85),
         (818, 11.4, 4.8, 13, 0.87), (828, 11.4, 4, 8, 0.8)]
    for x, y, w, ln, op in L + R:
        s.append(icicle(x, y, w, ln, op))
    return "".join(s)


def frame_dressing(p, rng):
    s = []
    # frost ferns in the corners
    dark = p["theme"] == "dark"
    fcol = "#D8F1FF" if dark else "#4FA9D6"
    fop = 0.62 if dark else 0.62
    s.append(frost_fern(12, 22, 24, 0.95, fcol, fop, 1.05))
    s.append(frost_fern(828, 22, 156, 0.95, fcol, fop, 1.05))
    s.append(frost_fern(11, 438, -22, 0.72, fcol, fop * 0.7, 0.95))
    s.append(frost_fern(829, 438, 202, 0.72, fcol, fop * 0.7, 0.95))
    # outer window rim + inner hairline + top highlight line
    s.append('<rect x="1" y="11" width="838" height="438" rx="27" fill="none" stroke="%s" stroke-width="1.6"/>' % (
        "rgba(242,251,255,.32)" if dark else "rgba(18,28,51,.34)"))
    s.append('<rect x="2.4" y="12.4" width="835.2" height="435.2" rx="25.6" fill="none" stroke="url(#j-rim)" stroke-width="1.2"/>')
    s.append('<rect x="3.6" y="13.6" width="832.8" height="432.8" rx="24.4" fill="none" stroke="%s" stroke-width="1"/>' % (
        "rgba(242,251,255,.08)" if dark else "rgba(255,255,255,.92)"))
    s.append('<path d="M30 11.4H810" fill="none" stroke="rgba(242,251,255,.82)" stroke-width="1.6" opacity="%s"/>' % ("0.5" if dark else "0.95"))
    return "".join(s)


# ---------------------------------------------------------------------------
# build
# ---------------------------------------------------------------------------

def build(theme):
    p = DARK if theme == "dark" else LIGHT
    rng = random.Random(20261227)
    parts = []
    parts.append('<svg xmlns="http://www.w3.org/2000/svg" width="840" height="450" viewBox="0 0 840 450" role="img" aria-labelledby="j-title j-desc">')
    parts.append('<title id="j-title">%s</title><desc id="j-desc">%s</desc>' % (TITLE, DESC))
    parts.append(defs(p, theme))
    parts.append('<g clip-path="url(#j-frame)">')
    parts.append('<g class="j-bg">%s%s</g>' % (backdrop(p, rng), snow_layers(p, theme)))
    parts.append(icicle_clusters(p))
    parts.append('<g class="j-scene">%s%s</g>' % (garland(p), header(p, rng)))
    parts.append(card(p, LEFT, rng))
    parts.append(card(p, RIGHT, rng))
    parts.append(edge_dressing(p, rng))
    parts.append(snowy_village(p, theme))
    parts.append(freeze_overlay(p, rng))
    parts.append(falling_snow(p))
    parts.append(sparkles(p, rng))
    parts.append(frame_dressing(p, rng))
    parts.append('</g>')
    parts.append('</svg>')
    return "\n".join(parts)


def half_svg(svg, theme, side):
    vb = "0 0 420 450" if side == "left" else "420 0 420 450"
    out = svg.replace('width="840" height="450" viewBox="0 0 840 450"',
                      'width="420" height="450" viewBox="%s"' % vb, 1)
    repo = "qubertuwu/exCode" if side == "left" else "qubertuwu/shlyuz"
    out = re.sub(r'<title id="j-title">[^<]*</title>',
                 '<title id="j-title">Qubert — Projects: %s (%s half)</title>' % (repo, side), out, count=1)
    out = re.sub(r'<desc id="j-desc">[^<]*</desc>',
                 '<desc id="j-desc">%s</desc>' % HALF_DESC[side], out, count=1)
    return out


def main():
    os.makedirs(OUT, exist_ok=True)
    full = {}
    for theme in ("dark", "light"):
        svg = build(theme)
        full[theme] = svg
        path = os.path.join(OUT, "projects-%s-%s.svg" % (theme, VER))
        with open(path, "w", encoding="utf-8") as fh:
            fh.write(svg)
        print("wrote", path, os.path.getsize(path), "bytes")
        for side in ("left", "right"):
            hsvg = half_svg(svg, theme, side)
            hpath = os.path.join(OUT, "projects-%s-%s-%s.svg" % (theme, side, VER))
            with open(hpath, "w", encoding="utf-8") as fh:
                fh.write(hsvg)
            print("wrote", hpath, os.path.getsize(hpath), "bytes")
    def half_img(side, repo):
        return ('<a href="https://github.com/qubertuwu/%s"><picture>'
                '<source media="(prefers-color-scheme: light)" srcset="assets/projects-light-%s-%s.svg">'
                '<img src="assets/projects-dark-%s-%s.svg" width="50%%" align="top" alt="%s"></picture></a>') % (
                    repo, side, VER, side, VER, HALF_ALT[side])
    block = ('<div align="center">\n'
             + half_img("left", "exCode") + half_img("right", "shlyuz") + '\n</div>\n')
    dest = os.path.join(ROOT, "data/readme-projects.html")
    with open(dest, "w", encoding="utf-8") as fh:
        fh.write(block)
    print("wrote", dest)


if __name__ == "__main__":
    main()
