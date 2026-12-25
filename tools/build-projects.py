#!/usr/bin/env python3
"""Build the animated Projects README banner (dark + light, v5).

Redesign in the style of the About me banner (v5) and Tech stack (v3):
840x450 canvas with a 10px transparent strip on top (iced glass window
840x440, r28).  Two repo cards for qubertuwu/whitelist (gold accent) and
qubertuwu/shlyuz (violet accent) sit inside a restrained winter-night window:
frosted glass cards with continuous snow caps, a thin fairy-light swag,
icy outline icons (folder / shield-check), frost ferns, icicles, falling snow
and a small snowy village beneath the cards.  All text is Golos Text SemiBold
600 outlines (headings, repo names, body) plus JetBrains Mono for small
meta/chips/links — shaped by tools/shape-projects-text.py into
data/projects-text-shapes.json.  CSS animations only; the SVG needs no fonts,
scripts or external resources.

Writes assets/projects-{dark,light}-v5.svg and data/readme-projects.html.
"""
import json
import math
import os
import random

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, "assets")
VER = "v5"
TEXT = json.load(open(os.path.join(ROOT, "data/projects-text-shapes.json"), encoding="utf-8"))

TITLE = "Qubert — Projects"
ALT = ("Projects: qubertuwu/whitelist — HTML · ★ 9 — Проверенные VPN-конфиги vless/vmess/trojan/ss "
       "с TCP-проверкой и автообновлением каждый час. qubertuwu/shlyuz — Python · ★ 0 — Native desktop "
       "VPN & tunnel client for OpenCode — Cloudflare WARP & VLESS/Reality. Animated winter banner "
       "with snow, frost and a snowy village.")
DESC = ("Animated Projects banner: two repositories — whitelist (HTML, 9 stars) and shlyuz (Python, 0 stars). "
        "Frosted glass cards with snow caps, thin fairy lights, icy outline icons, frost ferns and falling snow "
        "over a small snowy village with pines, houses, a snowman and gifts.")

# ---------------------------------------------------------------------------
# palettes — shared tokens from docs/DESIGN.md, dark/light mirrors
# ---------------------------------------------------------------------------

DARK = dict(
    theme="dark",
    bg0="#060B18", bg1="#0B1226", bg2="#121C33",
    auroraA="#22D3EE", auroraB="#4CC3F2", auroraOp=0.16, auroraOp2=0.10,
    rimA="#BFE2FF", rimB="#4CC3F2", rimOp=0.75,
    topSheen="#FFFFFF", topSheenOp=0.13,
    title="#F6FBFF", titleShadow="#040A14", body="#D6E6F8",
    ownerGold="#FFE3A3", ownerViolet="#D9CDFF",
    linkGold="#FFD98C", linkViolet="#C9BBFF",
    count="#F3F7FF", pillText="#E9F2FF",
    pillBgA="#162A47", pillBgB="#0D1A30", pillStroke="#BFE2FF", pillStrokeOp=0.34,
    cardGoldTop="#142C4B", cardGoldBot="#0A1730",
    cardVioletTop="#1A2148", cardVioletBot="#0C1630",
    cardStroke="#BFE2FF", cardStrokeOp=0.30,
    cardSheenOp=0.10,
    tileTop="#FFFFFF", tileTopOp=0.12, tileBot="#FFFFFF", tileBotOp=0.03,
    tileGoldStroke="#F3CE84", tileVioletStroke="#C5B5FF", tileStrokeOp=0.78,
    iconGold="#FFE3A3", iconViolet="#DED4FF",
    starGold="#FFD166", starGoldB="#F5A623",
    capTop="#FFFFFF", capBot="#C9E6FB", capStroke="#FFFFFF",
    divider="#CFE4FA", dividerOp=0.30,
    chipBgTop="#FFFFFF", chipBgTopOp=0.11, chipBgBot="#FFFFFF", chipBgBotOp=0.04,
    chipStroke="#D7EAFF", chipStrokeOp=0.30, chipText="#E9F5FF",
    dotGold="#FFC857", dotViolet="#B49CFF",
    underlineOp=0.45,
    frost="#E6F6FF", frostOp=0.62, fernOp=0.50,
    iceTop="#FFFFFF", iceBot="#A5E4FF", iceOp=0.92,
    wire="#CFE4FF", wireOp=0.34,
    pineA="#2A7A76", pineB="#0C3D4B", pineStroke="#062A36",
    trunk="#6B4530",
    houseA="#4C72A2", houseB="#2B476E", houseStroke="#1A3355",
    windowA="#FFF3BD", windowB="#FFBE45", windowGlow="#FFC95A",
    door="#6B4226", smoke="#FFFFFF", smokeOp=0.5,
    snowManA="#FFFFFF", snowManB="#CFE6F7", hat="#1B3152",
    scarfA="#FF9C8A", scarfB="#E4572E", bark="#6B4530",
    groundBackA="#E4F3FE", groundBackB="#9FCBEA",
    snowFrontA="#FFFFFF", snowFrontB="#D4EBFB",
    hillStroke="#8AB9DF",
    giftRibbon="#FFF1C9", giftGoldA="#FFD36B", giftGoldB="#E08A00",
    giftRedA="#FF9C8A", giftRedB="#E4572E", giftTealA="#7DE8F5", giftTealB="#0E9FBE",
    metal="#2E4A6E",
    snowDot="#FFFFFF", snowDotAlt="#C9ECFF", snowOmn=0.85, snowOmx=0.85,
    bokeh="#FFFFFF", bokehOp=0.22, flake="#FFFFFF",
    spark="#FFFFFF", sparkGold="#FFD166",
)

LIGHT = dict(
    theme="light",
    bg0="#F2FAFF", bg1="#D8EEFC", bg2="#BBDDF6",
    auroraA="#FFFFFF", auroraB="#7CC8F5", auroraOp=0.55, auroraOp2=0.30,
    rimA="#FFFFFF", rimB="#5E9ACD", rimOp=0.9,
    topSheen="#FFFFFF", topSheenOp=0.6,
    title="#0C2949", titleShadow="#FFFFFF", body="#25476B",
    ownerGold="#96650C", ownerViolet="#5B3EC2",
    linkGold="#96650C", linkViolet="#5B3EC2",
    count="#0C2949", pillText="#284A70",
    pillBgA="#FFFFFF", pillBgB="#E7F3FF", pillStroke="#6FA3D6", pillStrokeOp=0.5,
    cardGoldTop="#FFFFFF", cardGoldBot="#ECF6FF",
    cardVioletTop="#FFFFFF", cardVioletBot="#EDEBFF",
    cardStroke="#6FA3D6", cardStrokeOp=0.5,
    cardSheenOp=0.40,
    tileTop="#FFFFFF", tileTopOp=0.95, tileBot="#DCEFFF", tileBotOp=0.75,
    tileGoldStroke="#D79B2C", tileVioletStroke="#8B72F0", tileStrokeOp=0.85,
    iconGold="#A66C06", iconViolet="#5334B8",
    starGold="#F5B93B", starGoldB="#E08A00",
    capTop="#FFFFFF", capBot="#CFE9FC", capStroke="#FFFFFF",
    divider="#5E8FBF", dividerOp=0.34,
    chipBgTop="#FFFFFF", chipBgTopOp=0.92, chipBgBot="#E5F2FF", chipBgBotOp=0.78,
    chipStroke="#7FAAD4", chipStrokeOp=0.48, chipText="#27496E",
    dotGold="#E08A00", dotViolet="#6C4BE0",
    underlineOp=0.5,
    frost="#FFFFFF", frostOp=0.78, fernOp=0.62,
    iceTop="#FFFFFF", iceBot="#9FD8F6", iceOp=0.95,
    wire="#6FA3D6", wireOp=0.4,
    pineA="#6FBFC3", pineB="#2E7C8A", pineStroke="#1F5C69",
    trunk="#8A5A3C",
    houseA="#F0F8FF", houseB="#BCD9F1", houseStroke="#6E9BC3",
    windowA="#FFF0B0", windowB="#FFB733", windowGlow="#FFC24B",
    door="#3B5F8A", smoke="#FFFFFF", smokeOp=0.75,
    snowManA="#FFFFFF", snowManB="#CFE7F8", hat="#27466E",
    scarfA="#FF8E7C", scarfB="#E4572E", bark="#8A5A3C",
    groundBackA="#FFFFFF", groundBackB="#B4D9F2",
    snowFrontA="#FFFFFF", snowFrontB="#C9E7FA",
    hillStroke="#7FB0D6",
    giftRibbon="#FFFFFF", giftGoldA="#FFD36B", giftGoldB="#E08A00",
    giftRedA="#FF9C8A", giftRedB="#E4572E", giftTealA="#7DE8F5", giftTealB="#0E9FBE",
    metal="#3B5E88",
    snowDot="#FFFFFF", snowDotAlt="#6BA9DB", snowOmn=0.72, snowOmx=0.95,
    bokeh="#FFFFFF", bokehOp=0.55, flake="#5C9FD8",
    spark="#FFFFFF", sparkGold="#F2B544",
)

CSS = (
    ".j-bg{animation:j-bgin .6s ease both}"
    ".j-scene{animation:j-scenein .7s ease both}"
    ".j-card{animation:j-card .7s cubic-bezier(.22,.8,.24,1) var(--d,0ms) both}"
    ".j-cap{transform-box:fill-box;transform-origin:center bottom;animation:j-cap 5.6s cubic-bezier(.22,.8,.25,1) var(--cd,0ms) both}"
    ".j-pop{animation:j-pop .6s cubic-bezier(.22,.8,.24,1) var(--d,0ms) both;transform-box:fill-box;transform-origin:50% 50%}"
    ".j-snow-a{animation:j-snow-a 9s linear infinite}"
    ".j-snow-b{animation:j-snow-b 14s linear infinite}"
    ".j-snow-c{animation:j-snow-c 21s linear infinite}"
    ".j-fall{animation:j-fall var(--fd,11s) linear var(--dl,0s) infinite}"
    ".j-tw{animation:j-tw var(--td,2.8s) ease-in-out var(--dl,0s) infinite alternate}"
    ".j-twinkle{animation:j-twinkle var(--td,4.6s) ease-in-out var(--dl,0s) infinite alternate}"
    ".j-fairy{animation:j-fairy var(--td,3.2s) ease-in-out var(--dl,0s) infinite}"
    ".j-glow{animation:j-glow var(--td,3.8s) ease-in-out var(--dl,0s) infinite alternate}"
    ".j-star{animation:j-star var(--td,2.6s) ease-in-out var(--dl,-.5s) infinite alternate;transform-box:fill-box;transform-origin:50% 50%}"
    ".j-steam{animation:j-steam 5.4s ease-in-out var(--dl,0s) infinite;transform-box:fill-box;transform-origin:50% 50%}"
    ".j-glint{opacity:0;animation:j-glint 9.4s linear var(--gd,0s) infinite}"
    ".j-shim{animation:j-shim var(--td,5s) ease-in-out var(--dl,0s) infinite alternate}"
    "@keyframes j-bgin{from{opacity:0}to{opacity:1}}"
    "@keyframes j-scenein{from{opacity:0}to{opacity:1}}"
    "@keyframes j-card{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}"
    "@keyframes j-cap{0%{transform:scaleY(0);opacity:0}10%{opacity:1}100%{transform:scaleY(1);opacity:1}}"
    "@keyframes j-pop{from{opacity:0;transform:scale(.9)}to{opacity:1;transform:scale(1)}}"
    "@keyframes j-snow-a{0%{transform:translate(0,-450px)}50%{transform:translate(-5px,-225px)}100%{transform:translate(0,0)}}"
    "@keyframes j-snow-b{0%{transform:translate(0,-450px)}50%{transform:translate(6px,-225px)}100%{transform:translate(0,0)}}"
    "@keyframes j-snow-c{0%{transform:translate(0,-450px)}50%{transform:translate(-7px,-225px)}100%{transform:translate(0,0)}}"
    "@keyframes j-fall{0%{transform:translate(-8px,-470px);opacity:0}7%{opacity:.9}50%{transform:translate(8px,-235px)}93%{opacity:.85}100%{transform:translate(-5px,0);opacity:0}}"
    "@keyframes j-tw{from{opacity:.3}to{opacity:1}}"
    "@keyframes j-twinkle{from{opacity:.15}to{opacity:.95}}"
    "@keyframes j-fairy{0%,100%{opacity:1}50%{opacity:.52}}"
    "@keyframes j-glow{from{opacity:.66}to{opacity:1}}"
    "@keyframes j-star{from{opacity:.74;transform:scale(.94)}to{opacity:1;transform:scale(1.08)}}"
    "@keyframes j-steam{0%{opacity:0;transform:translate(0,2px) scale(.7)}25%{opacity:.55}100%{opacity:0;transform:translate(5px,-15px) scale(1.25)}}"
    "@keyframes j-glint{0%{opacity:0;transform:translateX(0)}3%{opacity:.30}15%{opacity:.30;transform:translateX(var(--gw,420px))}21%,100%{opacity:0;transform:translateX(var(--gw,420px))}}"
    "@keyframes j-shim{from{opacity:.38}to{opacity:.92}}"
    "@media (prefers-reduced-motion:reduce){.j-bg,.j-scene,.j-card,.j-cap,.j-pop,.j-snow-a,.j-snow-b,.j-snow-c,.j-fall,.j-tw,.j-twinkle,.j-fairy,.j-glow,.j-star,.j-steam,.j-glint,.j-shim,[class^='j-'],[class*=' j-']{animation:none!important}.j-glint{opacity:0}}"
)

R = random.Random(20261225)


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


def snow_cap(x, y, w, r, rng, depth=6.0, side=18.0, lumps=True, cls="j-cap", cd=0):
    """Continuous snow cap hugging the top rounded corners of a rect.

    Starts at the left side under the corner arc, follows the top edge with
    gentle lumps, wraps the right corner and returns along a wavy scalloped
    bottom edge (drooping tongues of snow)."""
    d = ["M%s %s" % (f(x), f(y + r))]
    d.append("A%s %s 0 0 1 %s %s" % (f(r), f(r), f(x + r), f(y)))
    x1 = x + w - r
    cur = x + r
    if lumps:
        n = max(2, int(round((x1 - cur) / 46.0)))
        step = (x1 - cur) / n
        for i in range(n):
            a = cur + i * step
            b = a + step
            amp = 1.1 + 0.6 * (i % 2)
            d.append("C%s %s %s %s %s %s" % (
                f(a + step * 0.30), f(y - amp), f(a + step * 0.70), f(y - amp * 0.7), f(b), f(y + (0.25 if i % 2 else -0.1))))
        cur = x1
    else:
        d.append("H%s" % f(x1))
    d.append("A%s %s 0 0 1 %s %s" % (f(r), f(r), f(x + w), f(y + r)))
    d.append("V%s" % f(y + side))
    d.append("C%s %s %s %s %s %s" % (f(x + w - 0.6), f(y + side + 1.8), f(x + w - 3.2), f(y + 8.4), f(x + w - 8.2), f(y + 8.2)))
    cx = x + w - 8.2
    lo = x + 7.2
    base = y + 8.2
    while cx - lo > 2:
        nw = min(cx - lo, rng.uniform(17, 31))
        xn = cx - nw
        dd = depth * rng.uniform(0.62, 1.28)
        d.append("C%s %s %s %s %s %s" % (
            f(cx - nw * 0.30), f(base + dd), f(xn + nw * 0.30), f(base + dd), f(xn), f(base + rng.uniform(-0.7, 0.7))))
        cx = xn
    d.append("C%s %s %s %s %s %s" % (f(x + 3.6), f(base + 1.0), f(x + 0.8), f(y + side), f(x), f(y + side)))
    d.append("Z")
    body = '<path d="%s" fill="url(#capGrad)" stroke="none"/>' % "".join(d)
    if cls:
        return '<g class="%s" style="--cd:%sms">%s</g>' % (cls, f(cd, 0), body)
    return body


def icicle(x, y, w, length, op=0.95):
    return ('<path d="M%s %sh%sL%s %sZ" fill="url(#iceGrad)" opacity="%s"/>' % (
        f(x - w / 2, 2), f(y), f(w, 2), f(x + w * 0.06, 2), f(y + length), f(op, 2)))


def frost_fern(x, y, rot, s, col, op, sw=1.0):
    d = ("M0 0C10 2 22 1 36 -2M7 1L13 -7M13 1L12 8M15 1L22 -8M21 0L27 8M23 -0.5L30 -8M29 -1L34 5"
         "M2 1C-3 4 -7 8 -11 14M-2 4L-7 2M-5 7L-2 11M28 0C33 3 39 4 45 2M32 1L36 7")
    return ('<g transform="translate(%s %s) rotate(%s) scale(%s)" fill="none" stroke="%s" stroke-width="%s" stroke-linecap="round" opacity="%s">'
            '<path d="%s"/><path d="M0 0L36 -2" stroke-width="%s" opacity=".5"/><path d="%s"/></g>' % (
                f(x), f(y), f(rot), f(s, 2), col, f(sw, 2), f(op, 2), d, f(sw * 1.5, 2),
                "M4 2L8 -3M10 2L15 -4M19 1L25 -5M24 0L28 6"))


# ---------------------------------------------------------------------------
# background, defs
# ---------------------------------------------------------------------------

def defs(p):
    d = []
    a = d.append
    a('<style><![CDATA[%s]]></style>' % CSS)
    a('<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="%s"/><stop offset=".58" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % (p["bg0"], p["bg1"], p["bg2"]))
    a('<linearGradient id="rimGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="%s" stop-opacity="%s"/><stop offset=".45" stop-color="%s" stop-opacity="%s"/><stop offset="1" stop-color="%s" stop-opacity=".25"/></linearGradient>' % (
        p["rimA"], f(p["rimOp"], 2), p["rimA"], f(p["rimOp"] * 0.45, 2), p["rimB"]))
    a('<linearGradient id="topSheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="%s" stop-opacity="%s"/><stop offset="1" stop-color="%s" stop-opacity="0"/></linearGradient>' % (p["topSheen"], f(p["topSheenOp"], 2), p["topSheen"]))
    a('<linearGradient id="auroraA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="%s" stop-opacity="%s"/><stop offset="1" stop-color="%s" stop-opacity="0"/></linearGradient>' % (p["auroraA"], f(p["auroraOp"], 2), p["auroraA"]))
    a('<linearGradient id="auroraB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="%s" stop-opacity="%s"/><stop offset="1" stop-color="%s" stop-opacity="0"/></linearGradient>' % (p["auroraB"], f(p["auroraOp2"], 2), p["auroraB"]))
    a('<linearGradient id="capGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % (p["capTop"], p["capBot"]))
    a('<linearGradient id="snowGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="%s"/></linearGradient>' % p["snowManB"])
    a('<linearGradient id="iceGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % (p["iceTop"], p["iceBot"]))
    a('<linearGradient id="cardGoldBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % (p["cardGoldTop"], p["cardGoldBot"]))
    a('<linearGradient id="cardVioletBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % (p["cardVioletTop"], p["cardVioletBot"]))
    a('<linearGradient id="tileGlass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="%s" stop-opacity="%s"/><stop offset="1" stop-color="%s" stop-opacity="%s"/></linearGradient>' % (
        p["tileTop"], f(p["tileTopOp"], 2), p["tileBot"], f(p["tileBotOp"], 2)))
    a('<linearGradient id="pillBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % (p["pillBgA"], p["pillBgB"]))
    a('<linearGradient id="chipBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="%s" stop-opacity="%s"/><stop offset="1" stop-color="%s" stop-opacity="%s"/></linearGradient>' % (
        p["chipBgTop"], f(p["chipBgTopOp"], 2), p["chipBgBot"], f(p["chipBgBotOp"], 2)))
    a('<linearGradient id="sheen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0"/><stop offset=".5" stop-color="#FFFFFF" stop-opacity=".55"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>')
    a('<linearGradient id="relSheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity="%s"/><stop offset=".5" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>' % f(p["cardSheenOp"], 2))
    a('<linearGradient id="starGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % (p["starGold"], p["starGoldB"]))
    a('<radialGradient id="glowGoldR"><stop offset="0" stop-color="#FFC857" stop-opacity=".34"/><stop offset="1" stop-color="#FFC857" stop-opacity="0"/></radialGradient>')
    a('<radialGradient id="glowVioletR"><stop offset="0" stop-color="#8B7CFF" stop-opacity=".32"/><stop offset="1" stop-color="#8B7CFF" stop-opacity="0"/></radialGradient>')
    a('<radialGradient id="bokeh"><stop offset="0" stop-color="%s" stop-opacity="%s"/><stop offset="1" stop-color="%s" stop-opacity="0"/></radialGradient>' % (p["bokeh"], f(p["bokehOp"], 2), p["bokeh"]))
    a('<radialGradient id="windowGlow"><stop offset="0" stop-color="%s" stop-opacity=".62"/><stop offset="1" stop-color="%s" stop-opacity="0"/></radialGradient>' % (p["windowGlow"], p["windowGlow"]))
    a('<linearGradient id="pineGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % (p["pineA"], p["pineB"]))
    a('<linearGradient id="houseGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % (p["houseA"], p["houseB"]))
    a('<linearGradient id="windowGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % (p["windowA"], p["windowB"]))
    a('<linearGradient id="snowManGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % (p["snowManA"], p["snowManB"]))
    a('<linearGradient id="scarfGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % (p["scarfA"], p["scarfB"]))
    a('<linearGradient id="groundBack" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % (p["groundBackA"], p["groundBackB"]))
    a('<linearGradient id="snowFront" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % (p["snowFrontA"], p["snowFrontB"]))
    for nm, a1, b1 in (("gold", p["giftGoldA"], p["giftGoldB"]), ("red", p["giftRedA"], p["giftRedB"]), ("teal", p["giftTealA"], p["giftTealB"])):
        a('<linearGradient id="gift_%s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % (nm, a1, b1))
    for nm, c1, c2 in (("gold", "#FFE59A", "#F5A623"), ("red", "#FFB3A3", "#EF4444"), ("teal", "#9AF2FF", "#22C3E6"), ("pink", "#FFC9E2", "#EC4899"), ("violet", "#D9CDFF", "#8B7CFF")):
        a('<linearGradient id="bulb_%s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % (nm, c1, c2))
    a('<radialGradient id="bulbHalo"><stop offset="0" stop-color="#FFF6D8" stop-opacity=".55"/><stop offset="1" stop-color="#FFF6D8" stop-opacity="0"/></radialGradient>')
    a('<filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>')
    a('<clipPath id="frameClip"><rect x="0" y="10" width="840" height="440" rx="28"/></clipPath>')
    a('<clipPath id="cardL"><rect x="28" y="104" width="384" height="272" rx="22"/></clipPath>')
    a('<clipPath id="cardR"><rect x="428" y="104" width="384" height="272" rx="22"/></clipPath>')
    return "<defs>" + "".join(d) + "</defs>"


BULBS = {"gold": "bulb_gold", "red": "bulb_red", "teal": "bulb_teal", "pink": "bulb_pink", "violet": "bulb_violet"}


def backdrop(p, rng):
    s = []
    s.append('<rect x="0" y="10" width="840" height="440" fill="url(#bg)"/>')
    # faint star field in the sky band
    for i in range(18):
        x = rng.uniform(16, 824)
        y = rng.uniform(20, 390)
        r = rng.uniform(0.5, 1.15)
        s.append('<circle cx="%s" cy="%s" r="%s" fill="%s" opacity="%s"/>' % (f(x), f(y), f(r, 2), p["spark"], f(rng.uniform(0.18, 0.5), 2)))
    # soft aurora ribbons (clipped by the frame)
    s.append('<path d="M-30 214C120 132 250 172 392 96C520 28 672 108 870 44L870 10H-30Z" fill="url(#auroraA)"/>')
    s.append('<path d="M-30 260C150 196 272 232 430 168C566 112 716 176 870 118L870 10H-30Z" fill="url(#auroraB)"/>')
    s.append('<path d="M300 10C380 78 520 70 650 10Z" fill="url(#auroraA)" opacity=".55"/>')
    for cx, cy, rr, op in ((160, 74, 150, 0.20), (676, 88, 170, 0.16), (420, 250, 190, 0.12)):
        s.append('<circle cx="%s" cy="%s" r="%s" fill="url(#bokeh)" opacity="%s"/>' % (f(cx), f(cy), f(rr), f(op, 2)))
    return "".join(s)


# ---------------------------------------------------------------------------
# header
# ---------------------------------------------------------------------------

ICON_BOOK = ("M6 4.2h8.8a2.8 2.8 0 0 1 2.8 2.8V19.8H8.2A2.6 2.6 0 0 1 5.6 17.2V4.6c.1-.3.2-.4.4-.4Z"
             "M5.8 17.2A2.6 2.6 0 0 1 8.4 14.6h9.2")
ICON_FOLDER = ("M3.4 6.6c0-1.2 1-2.2 2.2-2.2h4.2c.6 0 1.2.26 1.6.72l1.1 1.18h6.1c1.2 0 2.2 1 2.2 2.2v9c0 1.2-1 2.2-2.2 2.2H5.6c-1.2 0-2.2-1-2.2-2.2Z")
ICON_SHIELD = "M12 2.8l7.6 2.8v5.8c0 4.7-3.1 8.3-7.6 9.8-4.5-1.5-7.6-5.1-7.6-9.8V5.6Z"
ICON_CHECK = "M8.4 12.1l2.5 2.5 4.8-5.1"


def header(p, rng):
    s = []
    # tile with the book/repo glyph
    s.append('<rect x="28" y="32" width="48" height="48" rx="15" fill="url(#tileGlass)" stroke="%s" stroke-opacity="%s" stroke-width="1.2"/>' % (p["rimA"], f(p["rimOp"] * 0.55, 2)))
    s.append('<g transform="translate(41 45) scale(1.42)" fill="none" stroke="%s" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' % p["iconViolet"])
    s.append('<path d="%s"/>' % ICON_BOOK)
    s.append('<path d="M9.4 4.4v6.2l2-1.4 2 1.4V4.4"/>')
    s.append('</g>')
    s.append(snow_cap(28, 29.6, 48, 15, rng, depth=2.8, side=8.5, lumps=False, cd=120))
    # heading
    s.append(T("title", "Projects", 90, 69.6, p["titleShadow"], op=0.5))
    s.append(T("title", "Projects", 90, 68, p["title"]))
    # small overline under the heading: "REPOSITORIES"
    # (drawn as three small ice diamonds + a thin line, no extra copy needed)
    s.append('<path d="M90 79.5H214" stroke="%s" stroke-width="1" stroke-linecap="round" opacity=".35"/>' % p["rimA"])
    for i, dx in enumerate((90, 98, 106)):
        s.append('<path d="M%s 79.5l2.6-2.2 2.6 2.2-2.6 2.2Z" fill="%s" opacity="%s"/>' % (f(dx), p["rimB"], f(0.55 + i * 0.12, 2)))
    # right pill: 2 REPOS · ★ 9
    pt = "2 REPOS"
    ct = "9"
    pw = 13 + tw("pill", pt) + 8 + 3 + 8 + 11 + 4 + tw("count", ct) + 12
    px = 812 - pw
    py = 38
    s.append('<rect x="%s" y="%s" width="%s" height="28" rx="14" fill="url(#pillBg)" stroke="%s" stroke-opacity="%s" stroke-width="1"/>' % (f(px), f(py), f(pw), p["pillStroke"], f(p["pillStrokeOp"], 2)))
    s.append(T("pill", pt, px + 13, py + 18, p["pillText"]))
    cx = px + 13 + tw("pill", pt) + 8 + 1.5
    s.append('<circle cx="%s" cy="%s" r="1.5" fill="%s" opacity=".7"/>' % (f(cx), f(py + 14), p["pillText"]))
    sx = cx + 8 + 6.2
    s.append('<path d="%s" transform="translate(%s %s)" fill="url(#starGrad)"/>' % (star_d(6.2, 0.46), f(sx), f(py + 14)))
    s.append(T("count", ct, sx + 5 + 4, py + 17.8, p["count"]))
    s.append(snow_cap(px, 35.6, pw, 14, rng, depth=2.2, side=7.6, lumps=False, cd=220))
    return "".join(s)


# ---------------------------------------------------------------------------
# cards
# ---------------------------------------------------------------------------

CARD_Y = 104
CARD_H = 272
CARD_W = 384

LEFT = dict(
    x=28, clip="cardL", grad="cardGoldBg", glow="glowGoldR",
    tileStroke="tileGoldStroke", iconCol="iconGold", icon=ICON_FOLDER,
    accent="ownerGold", linkCol="linkGold", link="github.com/qubertuwu/whitelist",
    dot="dotGold", repo="whitelist", stars="9",
    body=["Проверенные VPN-конфиги vless/vmess/trojan/ss", "с TCP-проверкой и автообновлением", "каждый час."],
    chips=[("HTML", True), ("VLESS / VMESS", False), ("TCP CHECK", False), ("HOURLY", False)],
    lights=["gold", "teal", "red", "pink", "gold", "violet", "teal", "gold", "red"],
    delay=110, glint="-1.2s", gw=480,
)
RIGHT = dict(
    x=428, clip="cardR", grad="cardVioletBg", glow="glowVioletR",
    tileStroke="tileVioletStroke", iconCol="iconViolet", icon=ICON_SHIELD,
    accent="ownerViolet", linkCol="linkViolet", link="github.com/qubertuwu/shlyuz",
    dot="dotViolet", repo="shlyuz", stars="0",
    body=["Native desktop VPN & tunnel client for", "OpenCode — Cloudflare WARP &", "VLESS/Reality."],
    chips=[("PYTHON", True), ("CLOUDFLARE WARP", False), ("VLESS / REALITY", False)],
    lights=["violet", "teal", "gold", "pink", "teal", "violet", "gold", "red", "teal"],
    delay=240, glint="-4.6s", gw=880,
)


def card(p, c, rng):
    x0 = c["x"]
    y0 = CARD_Y
    s = []
    s.append('<g class="j-card" style="--d:%sms">' % c["delay"])
    # glass body clipped to the rounded card
    s.append('<g clip-path="url(#%s)">' % c["clip"])
    s.append('<rect x="%s" y="%s" width="%s" height="%s" fill="url(#%s)"/>' % (f(x0), f(y0), f(CARD_W), f(CARD_H), c["grad"]))
    s.append('<circle cx="%s" cy="%s" r="170" fill="url(#%s)" opacity=".85"/>' % (f(x0 + 54), f(y0 + 46), c["glow"]))
    # diagonal glass sheen: top-left triangle fade + thin lower reflection
    s.append('<path d="M%s %sH%sL%s %sZ" fill="url(#relSheen)"/>' % (f(x0), f(y0), f(x0 + 250), f(x0), f(y0 + 130)))
    s.append('<path d="M%s %sH%sL%s %sZ" fill="#FFFFFF" opacity=".04"/>' % (f(x0 + 210), f(y0 + CARD_H), f(x0 + CARD_W), f(y0 + CARD_H), f(y0 + 168)))
    # frost ferns in the corners (fine frozen detail)
    s.append(frost_fern(x0 + 11, y0 + CARD_H - 8, 19, 0.62, p["frost"], p["fernOp"] * 0.55, 0.9))
    s.append(frost_fern(x0 + CARD_W - 10, y0 + CARD_H - 8, 161, 0.56, p["frost"], p["fernOp"] * 0.45, 0.9))
    # glowing hairline on the inner top edge
    s.append('<path d="M%s %sH%s" stroke="%s" stroke-width="1" opacity=".35"/>' % (f(x0 + 22), f(y0 + 1.4), f(x0 + CARD_W - 22), p["rimA"]))
    # divider with a snow diamond in the middle
    dy = y0 + 177
    s.append('<path d="M%s %sH%sM%s %sH%s" stroke="%s" stroke-width="1" stroke-linecap="round" opacity="%s"/>' % (
        f(x0 + 22), f(dy), f(x0 + CARD_W / 2 - 12), f(x0 + CARD_W / 2 + 12), f(dy), f(x0 + CARD_W - 22), p["divider"], f(p["dividerOp"], 2)))
    s.append('<path d="M%s %sl3.2-2.8 3.2 2.8-3.2 2.8Z" fill="%s" opacity=".7"/>' % (f(x0 + CARD_W / 2 - 3.2), f(dy), p[c["dot"]]))
    s.append('</g>')
    # snow cap on the top edge (outside the content clip, clipped by its own card corner)
    s.append(snow_cap(x0, y0 - 2.4, CARD_W, 22, rng, depth=5.2, side=19, cd=c["delay"] + 60))

    # --- content -----------------------------------------------------------
    # icon tile
    tx = x0 + 20
    ty = y0 + 34
    s.append('<g class="j-pop" style="--d:%sms">' % (c["delay"] + 160))
    s.append('<rect x="%s" y="%s" width="48" height="48" rx="15" fill="url(#tileGlass)" stroke="%s" stroke-opacity="%s" stroke-width="1.3"/>' % (f(tx), f(ty), p[c["tileStroke"]], f(p["tileStrokeOp"], 2)))
    s.append('<g transform="translate(%s %s) scale(1.42)" fill="none" stroke="%s" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' % (f(tx + 12.4), f(ty + 12.4), p[c["iconCol"]]))
    s.append('<path d="%s"/>' % c["icon"])
    if c["icon"] == ICON_SHIELD:
        s.append('<path d="%s"/>' % ICON_CHECK)
    s.append('</g>')
    s.append(snow_cap(tx, ty - 2.2, 48, 15, rng, depth=2.6, side=8, lumps=False, cd=0, cls=None))
    s.append('<path d="%s" transform="translate(%s %s) scale(.62)" fill="%s" opacity=".95"/>' % (sparkle_d(10), f(tx + 44), f(ty + 5), p[c["iconCol"]]))
    s.append('</g>')
    # owner + repo name
    s.append(T("owner", "qubertuwu /", x0 + 82, y0 + 52, p[c["accent"]], op=0.95))
    s.append(T("repo", c["repo"], x0 + 82, y0 + 77, p["title"]))
    # star pill (top right)
    sw_ = 14 + 11 + 5 + tw("count", c["stars"]) + 13
    sx = x0 + CARD_W - 20 - sw_
    sy = y0 + 36
    s.append('<g class="j-pop" style="--d:%sms">' % (c["delay"] + 240))
    s.append('<rect x="%s" y="%s" width="%s" height="26" rx="13" fill="url(#chipBg)" stroke="%s" stroke-opacity="%s" stroke-width="1"/>' % (f(sx), f(sy), f(sw_), p[c["tileStroke"]], f(0.5 if p["theme"] == "dark" else 0.6, 2)))
    s.append('<path d="%s" transform="translate(%s %s)" fill="url(#starGrad)"/>' % (star_d(5.4, 0.46), f(sx + 14 + 5.4), f(sy + 13)))
    s.append(T("count", c["stars"], sx + 14 + 11 + 5, sy + 16.8, p["count"]))
    s.append('</g>')
    # body copy
    s.append('<g class="j-pop" style="--d:%sms">' % (c["delay"] + 300))
    for i, line in enumerate(c["body"]):
        s.append(T("body", line, x0 + 22, y0 + 122 + i * 19, p["body"]))
    s.append('</g>')
    # chips
    cx = x0 + 22
    cy = y0 + 192
    for i, (label, dot) in enumerate(c["chips"]):
        cw = tw("chip", label) + 14 + (10 if dot else 0)
        s.append('<g class="j-pop" style="--d:%sms">' % (c["delay"] + 380 + i * 55))
        s.append('<rect x="%s" y="%s" width="%s" height="24" rx="12" fill="url(#chipBg)" stroke="%s" stroke-opacity="%s" stroke-width="1"/>' % (f(cx), f(cy), f(cw), p["chipStroke"], f(p["chipStrokeOp"], 2)))
        if dot:
            s.append('<circle cx="%s" cy="%s" r="2" fill="%s"/>' % (f(cx + 9), f(cy + 12), p[c["dot"]]))
            s.append(T("chip", label, cx + 15, cy + 15.9, p["chipText"]))
        else:
            s.append(T("chip", label, cx + 7, cy + 15.9, p["chipText"]))
        s.append('</g>')
        cx += cw + 6
    # link row with a tiny external-link glyph
    ly = y0 + 244
    s.append('<g class="j-pop" style="--d:%sms">' % (c["delay"] + 620))
    s.append('<g transform="translate(%s %s) scale(.92)" fill="none" stroke="%s" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" opacity=".95"><path d="M5 9.4V4.2h5.2M10.4 3.6L4 10"/><path d="M8.6 6.2H4.2v5.6h5.6V7.6"/></g>' % (f(x0 + 22), f(ly - 9.6), p[c["linkCol"]]))
    s.append(T("link", c["link"], x0 + 40, ly, p[c["linkCol"]]))
    lw = tw("link", c["link"])
    s.append('<path d="M%s %sH%s" stroke="%s" stroke-width=".9" stroke-linecap="round" stroke-dasharray="1 2.6" opacity="%s"/>' % (f(x0 + 40), f(ly + 3.6), f(x0 + 40 + lw), p[c["linkCol"]], f(p["underlineOp"], 2)))
    s.append('</g>')
    # thin fairy-light swag under the snow cap
    wx0, wx1 = x0 + 70, x0 + 314
    wy = y0 + 15.5
    s.append('<path d="M%s %sQ%s %s %s %s" stroke="%s" stroke-width=".9" stroke-linecap="round" fill="none" opacity="%s"/>' % (
        f(wx0), f(wy), f(x0 + CARD_W / 2), f(wy + 10), f(wx1), f(wy), p["wire"], f(p["wireOp"], 2)))
    n = len(c["lights"])
    for i, col in enumerate(c["lights"]):
        t = (i + 0.5) / n
        px, py = qpt(wx0, wy, x0 + CARD_W / 2, wy + 10, wx1, wy, t)
        s.append('<g class="j-fairy" style="--td:%ss;--dl:%ss">' % (f(2.6 + (i % 4) * 0.45, 2), f(-(i % 5) * 0.5, 2)))
        s.append('<circle cx="%s" cy="%s" r="1.9" fill="url(#%s)"/>' % (f(px), f(py + 1.7), BULBS[col]))
        s.append('<circle cx="%s" cy="%s" r="5.2" fill="url(#bulbHalo)" opacity=".7"/>' % (f(px), f(py + 1.7)))
        s.append('<circle cx="%s" cy="%s" r=".7" fill="#FFFFFF" opacity=".8"/>' % (f(px - 0.6), f(py + 1.0)))
        s.append('</g>')
    # small static snowflakes on the glass
    for fx, fy, fr, op in ((x0 + CARD_W - 34, y0 + 98, 6.5, 0.2), (x0 + 340, y0 + 160, 5, 0.14), (x0 + 30, y0 + 142, 4.5, 0.14)):
        s.append('<g class="j-shim" style="--td:%ss;--dl:%ss"><path d="%s" transform="translate(%s %s)" stroke="%s" stroke-width=".9" stroke-linecap="round" fill="none" opacity="%s"/></g>' % (
            f(4.2 + fr * 0.2, 2), f(-fr * 0.3), flake_d(fr), f(fx), f(fy), p["frost"], f(op, 2)))
    # animated glint sweeping the glass
    s.append('<g clip-path="url(#%s)"><g class="j-glint" style="--gd:%s;--gw:%spx"><path d="M%s %sL%s %sL%s %sL%s %sZ" fill="url(#sheen)"/></g></g>' % (
        c["clip"], c["glint"], c["gw"], f(x0 - 34), f(y0 - 8), f(x0 + 2), f(y0 - 8), f(x0 - 46), f(y0 + CARD_H + 8), f(x0 - 82), f(y0 + CARD_H + 8)))
    s.append('</g>')
    return "".join(s)


# ---------------------------------------------------------------------------
# snowy village strip under the cards
# ---------------------------------------------------------------------------

def bulb_light(cx, cy, r, col, td=3.2, dl=0.0):
    return ('<g class="j-fairy" style="--td:%ss;--dl:%ss"><circle cx="%s" cy="%s" r="%s" fill="url(#%s)"/><circle cx="%s" cy="%s" r="%s" fill="url(#bulbHalo)" opacity=".6"/><circle cx="%s" cy="%s" r="%s" fill="#FFFFFF" opacity=".75"/></g>' % (
        f(td, 2), f(dl, 2), f(cx), f(cy), f(r), BULBS[col], f(cx), f(cy), f(r * 2.6), f(cx - r * 0.32), f(cy - r * 0.3), f(max(0.5, r * 0.3))))


def gift(cx, base_y, w, grad, p, ribbon=None):
    rb = ribbon or p["giftRibbon"]
    x = cx - w / 2
    yl = base_y - w * 0.98
    yb = yl + w * 0.24
    bh = base_y - yb
    s = '<ellipse cx="%s" cy="%s" rx="%s" ry="%s" fill="#0B2242" opacity=".22"/>' % (f(cx), f(base_y - 0.6), f(w * 0.62), f(max(1.6, w * 0.16)))
    s += '<rect x="%s" y="%s" width="%s" height="%s" rx="%s" fill="url(#%s)"/>' % (f(x), f(yb), f(w), f(bh), f(max(1.2, w * 0.1)), grad)
    s += '<rect x="%s" y="%s" width="%s" height="%s" rx="%s" fill="url(#%s)"/>' % (f(x - w * 0.07), f(yl), f(w * 1.14), f(w * 0.26), f(max(1.2, w * 0.08)), grad)
    s += '<rect x="%s" y="%s" width="%s" height="%s" fill="%s" opacity=".95"/>' % (f(cx - w * 0.085), f(yl), f(w * 0.17), f(base_y - yl), rb)
    s += '<rect x="%s" y="%s" width="%s" height="%s" fill="%s" opacity=".95"/>' % (f(x - w * 0.07), f(yl + w * 0.09), f(w * 1.14), f(w * 0.085), rb)
    s += '<ellipse cx="%s" cy="%s" rx="%s" ry="%s" fill="%s" transform="rotate(-24 %s %s)"/>' % (f(cx - w * 0.17), f(yl - w * 0.03), f(w * 0.2), f(w * 0.12), rb, f(cx - w * 0.17), f(yl - w * 0.03))
    s += '<ellipse cx="%s" cy="%s" rx="%s" ry="%s" fill="%s" transform="rotate(24 %s %s)"/>' % (f(cx + w * 0.17), f(yl - w * 0.03), f(w * 0.2), f(w * 0.12), rb, f(cx + w * 0.17), f(yl - w * 0.03))
    s += '<circle cx="%s" cy="%s" r="%s" fill="%s"/>' % (f(cx), f(yl - w * 0.02), f(max(1.5, w * 0.085)), rb)
    return s


def pine(cx, base_y, h, p, lights=True, shadow=True):
    top = base_y - h
    tro = max(1.6, h * 0.055)
    s = ""
    if shadow:
        s += '<ellipse cx="%s" cy="%s" rx="%s" ry="%s" fill="#0B2242" opacity=".20"/>' % (f(cx), f(base_y - 0.5), f(h * 0.27), f(max(1.6, h * 0.055)))
    s += '<rect x="%s" y="%s" width="%s" height="%s" rx="1" fill="%s"/>' % (f(cx - tro / 2), f(base_y - h * 0.13), f(tro), f(h * 0.13), p["trunk"])
    tiers = [(0.0, 0.36, 0.16), (0.22, 0.64, 0.25), (0.46, 0.98, 0.34)]
    snow_sw = max(1.8, h * 0.060)
    for ti, (ya, yb, hw) in enumerate(reversed(tiers)):
        ybb = top + h * yb
        yaa = top + h * ya
        hww = h * hw
        d = ("M%s %s C%s %s %s %s %s %s Q%s %s %s %s C%s %s %s %s %s %s Z" % (
            f(cx), f(yaa),
            f(cx + hww * 0.22), f(yaa + (ybb - yaa) * 0.30), f(cx + hww * 0.76), f(ybb - (ybb - yaa) * 0.16), f(cx + hww), f(ybb),
            f(cx), f(ybb + (ybb - yaa) * 0.10), f(cx - hww), f(ybb),
            f(cx - hww * 0.76), f(ybb - (ybb - yaa) * 0.16), f(cx - hww * 0.22), f(yaa + (ybb - yaa) * 0.30), f(cx), f(yaa)))
        s += '<path d="%s" fill="url(#pineGrad)" stroke="%s" stroke-width=".6" stroke-opacity=".5"/>' % (d, p["pineStroke"])
        lx = cx - hww * 0.80
        ly = yaa + (ybb - yaa) * 0.84
        rx = cx + hww * 0.80
        ry = yaa + (ybb - yaa) * 0.84
        s += '<path d="M%s %sL%s %sL%s %s" stroke="#FFFFFF" stroke-width="%s" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity=".95"/>' % (
            f(lx), f(ly), f(cx), f(yaa), f(rx), f(ry), f(snow_sw))
        s += '<circle cx="%s" cy="%s" r="%s" fill="#FFFFFF" opacity=".95"/>' % (f(cx - hww * 0.42), f(yaa + (ybb - yaa) * 0.62), f(max(1.0, h * 0.03)))
        s += '<circle cx="%s" cy="%s" r="%s" fill="#FFFFFF" opacity=".9"/>' % (f(cx + hww * 0.30), f(yaa + (ybb - yaa) * 0.72), f(max(0.9, h * 0.024)))
    if lights and h >= 30:
        dots = [(-0.13, 0.42, "gold"), (0.11, 0.54, "red"), (-0.17, 0.66, "teal"), (0.17, 0.78, "gold"), (-0.05, 0.86, "pink"), (0.06, 0.30, "teal")]
        for i, (dx, dy, col) in enumerate(dots):
            r = max(1.1, h * 0.024)
            s += '<g class="j-twinkle" style="--td:%ss;--dl:%ss"><circle cx="%s" cy="%s" r="%s" fill="url(#%s)"/></g>' % (
                f(2.4 + i * 0.37, 2), f(-i * 0.6, 2), f(cx + dx * h), f(top + dy * h), f(r), BULBS[col])
    return s


def house(cx, base_y, w, h, roof_h, p, smoke=True, icicles=True):
    x = cx - w / 2
    body_top = base_y - h
    apex = body_top - roof_h
    s = '<ellipse cx="%s" cy="%s" rx="%s" ry="%s" fill="url(#windowGlow)" opacity=".55"/>' % (f(cx), f(body_top + 18), f(w * 0.68), f(30))
    chx = x + w - 22
    s += '<rect x="%s" y="%s" width="8" height="%s" rx="1" fill="%s" stroke="%s" stroke-width=".7"/>' % (f(chx), f(apex + 5), f(roof_h + 8), p["houseB"], p["houseStroke"])
    s += '<ellipse cx="%s" cy="%s" rx="6" ry="2.2" fill="#FFFFFF"/>' % (f(chx + 4), f(apex + 5))
    if smoke:
        for i, (dx, dy, r, dl) in enumerate([(9, -2, 3.0, 0.0), (15, -10, 3.8, -1.7), (11, -18, 4.4, -3.3)]):
            s += '<g transform="translate(%s %s)"><circle class="j-steam" style="--dl:%ss" r="%s" fill="%s" opacity="%s"/></g>' % (f(chx + dx), f(apex + dy), f(dl, 2), f(r), p["smoke"], f(p["smokeOp"], 2))
    s += '<rect x="%s" y="%s" width="%s" height="%s" rx="2.6" fill="url(#houseGrad)" stroke="%s" stroke-width=".8"/>' % (f(x), f(body_top), f(w), f(h + 4), p["houseStroke"])
    dw, dh = 10, 16
    s += '<path d="M%s %sV%sA5 5 0 0 1 %s %sV%sZ" fill="%s" opacity=".92"/>' % (f(cx - dw / 2), f(base_y), f(base_y - dh + 5), f(cx + dw / 2), f(base_y - dh + 5), f(base_y), p["door"])
    s += '<circle cx="%s" cy="%s" r="1" fill="#FFE29A"/>' % (f(cx + 2.4), f(base_y - dh * 0.45))
    for wx in (x + 11, x + w - 25):
        wy = body_top + 13
        s += '<rect x="%s" y="%s" width="14" height="13" rx="2.4" fill="url(#windowGrad)" stroke="#8A5A18" stroke-width=".7"/>' % (f(wx), f(wy))
        s += '<path d="M%s %sV%sM%s %sH%s" stroke="#A8691A" stroke-width=".8" opacity=".9"/>' % (f(wx + 7), f(wy), f(wy + 13), f(wx), f(wy + 6.5), f(wx + 14))
        s += '<rect x="%s" y="%s" width="14" height="3" rx="1.5" fill="#FFFFFF" opacity=".9"/>' % (f(wx - 1), f(wy + 12.4))
        s += '<g class="j-glow" style="--td:3.4s;--dl:-1s"><circle cx="%s" cy="%s" r="15" fill="url(#windowGlow)" opacity=".5"/></g>' % (f(wx + 7), f(wy + 6.5))
    roof_d = ("M%s %s L%s %s Q%s %s %s %s L%s %s L%s %s Q%s %s %s %s Q%s %s %s %s Q%s %s %s %s Z" % (
        f(x - 6), f(body_top + 3), f(cx), f(apex + 1), f(cx + 3), f(apex), f(x + w + 6), f(body_top + 3),
        f(x + w + 5), f(body_top + 8), f(x - 5), f(body_top + 8),
        f(x + w * 0.72), f(body_top + 12), f(cx + w * 0.50), f(body_top + 9), f(cx + w * 0.28), f(body_top + 12), f(x - 2), f(body_top + 10),
        f(x - 4), f(body_top + 9), f(x - 5), f(body_top + 8)))
    s += '<path d="%s" fill="url(#snowGrad)" stroke="#FFFFFF" stroke-width=".8" stroke-linejoin="round"/>' % roof_d
    s += '<path d="M%s %s Q%s %s %s %s" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round" opacity=".95" fill="none"/>' % (f(x + 2), f(body_top + 2.2), f(cx), f(apex + 1.4), f(x + w - 2), f(body_top + 2.2))
    if icicles:
        s += icicle(x + 10, body_top + 9, 3.2, 5.5, 0.9) + icicle(x + 22, body_top + 10, 2.6, 4.2, 0.85)
        s += icicle(x + w - 20, body_top + 10, 3.0, 5.2, 0.9) + icicle(x + w - 11, body_top + 9, 2.6, 4.0, 0.85)
    return s


def lamp(x, base_y, h, p):
    top = base_y - h
    s = '<g class="j-glow" style="--td:3.6s;--dl:-.8s"><circle cx="%s" cy="%s" r="16" fill="url(#windowGlow)" opacity=".7"/></g>' % (f(x), f(top + 5))
    s += '<rect x="%s" y="%s" width="2.6" height="%s" rx="1.2" fill="%s"/>' % (f(x - 1.3), f(top + 6), f(h - 6), p["metal"])
    s += '<rect x="%s" y="%s" width="8" height="2.4" rx="1.2" fill="%s"/>' % (f(x - 4), f(top + 15), p["metal"])
    s += '<path d="M%s %sH%sL%s %sH%sZ" fill="%s"/>' % (f(x - 4.6), f(top + 4), f(x + 4.6), f(x + 2.6), f(top - 1), f(x - 2.6), p["metal"])
    s += '<circle cx="%s" cy="%s" r="3.8" fill="url(#windowGrad)" stroke="#FFF7DA" stroke-width=".7"/>' % (f(x), f(top + 5.4))
    s += '<path d="M%s %sQ%s %s %s %s" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" fill="none"/>' % (f(x - 4.4), f(top - 0.6), f(x), f(top - 3.4), f(x + 4.4), f(top - 0.6))
    s += '<ellipse cx="%s" cy="%s" rx="6" ry="2.2" fill="#FFFFFF" opacity=".95"/>' % (f(x), f(base_y - 0.5))
    return s


def snowman(cx, base_y, sc, p):
    s = '<g transform="translate(%s %s) scale(%s)">' % (f(cx), f(base_y), f(sc, 2))
    s += '<ellipse cx="0" cy="-.5" rx="17" ry="3.4" fill="#0B2242" opacity=".2"/>'
    s += '<ellipse cx="-7" cy="-31" rx="9.5" ry="4.4" fill="#1A3355" opacity=".85" transform="rotate(-32 -7 -31)"/>'
    s += '<ellipse cx="7" cy="-31" rx="9.5" ry="4.4" fill="#1A3355" opacity=".85" transform="rotate(32 7 -31)"/>'
    for (cy, r) in [(-10.5, 11), (-26, 8.6), (-39, 6.6)]:
        s += '<circle cx="0" cy="%s" r="%s" fill="url(#snowManGrad)" stroke="%s" stroke-width=".8"/>' % (f(cy), f(r), p["snowManB"])
        s += '<ellipse cx="%s" cy="%s" rx="%s" ry="%s" fill="#FFFFFF" opacity=".75"/>' % (f(-r * 0.34), f(cy - r * 0.3), f(r * 0.34), f(r * 0.46))
    s += '<path d="M-18 -35L-27 -41M-27 -41L-31 -46M-27 -41L-26 -34M18 -35L27 -41M27 -41L31 -46M27 -41L26 -34" stroke="%s" stroke-width="1.7" stroke-linecap="round" fill="none"/>' % p["bark"]
    s += '<circle cx="-2.3" cy="-41.5" r="1.05" fill="#16283E"/><circle cx="2.3" cy="-41.5" r="1.05" fill="#16283E"/>'
    s += '<path d="M0 -39.4L8.4 -37.4L0 -36Z" fill="#F28C28"/>'
    for bx, by in [(0, -35.6), (0, -32.2), (0, -28.6), (0, -23), (0, -18.6), (0, -14.2)]:
        s += '<circle cx="%s" cy="%s" r=".95" fill="#27405E" opacity=".8"/>' % (f(bx), f(by))
    s += '<path d="M-8 -33.4Q0 -30.6 8 -33.6L9.2 -29.2Q6 -28 4.6 -26.8L2.6 -28.4Q-2.6 -28.4 -7.2 -28.8Z" fill="url(#scarfGrad)"/>'
    s += '<path d="M5.4 -31.4L10 -25.4L7.4 -23.8L3.4 -29.6Z" fill="%s"/>' % p["scarfB"]
    s += '<ellipse cx="0" cy="-47.2" rx="8.4" ry="2.4" fill="%s"/><rect x="-5.6" y="-57" width="11.2" height="10.4" rx="2" fill="%s"/>' % (p["hat"], p["hat"])
    s += '<rect x="-5.8" y="-50.4" width="11.6" height="3" fill="%s"/>' % p["scarfB"]
    s += '<path d="M-4.6 -56Q-2.6 -59.6 0 -59.2Q2 -59.9 3.2 -56.6Z" fill="#FFFFFF"/>'
    return s + "</g>"


def cane(x, base_y, h, col="#E4572E"):
    s = h / 32.0
    return ('<g transform="translate(%s %s) scale(%s)">'
            '<ellipse cx="8" cy="-1" rx="8" ry="2.4" fill="#FFFFFF" opacity=".95"/>'
            '<path d="M6 -2V-24A5.2 5.2 0 0 1 16.2 -24V-16" stroke="#FFFFFF" stroke-width="4.6" stroke-linecap="round" fill="none"/>'
            '<path d="M6 -2V-24A5.2 5.2 0 0 1 16.2 -24V-16" stroke="%s" stroke-width="4.6" stroke-linecap="round" stroke-dasharray="3.4 3.8" fill="none"/>'
            '<path d="M4.6 -5V-23" stroke="#FFFFFF" stroke-width="1" stroke-linecap="round" opacity=".55" fill="none"/>'
            '</g>' % (f(x), f(base_y), f(s, 3), col))


def scene(p, rng):
    s = []
    s.append('<g class="j-scene">')
    # far ground + frontier snow banks
    s.append('<path d="M0 401C110 389 192 400 286 395C392 389 470 402 570 396C672 389 760 398 840 391V450H0Z" fill="url(#groundBack)" stroke="%s" stroke-width="1" stroke-opacity=".55"/>' % p["hillStroke"])
    s.append('<path d="M0 430C130 421 240 432 362 427C498 421 640 432 840 425V450H0Z" fill="url(#snowFront)"/>')
    # back pines and houses
    for cx, by, h in ((62, 438, 34), (124, 436, 26), (238, 440, 32), (398, 437, 24), (486, 438, 30), (596, 437, 26), (728, 436, 30), (794, 438, 36)):
        s.append(pine(cx, by, h, p, lights=(h >= 30), shadow=True))
    s.append(house(180, 442, 52, 23, 15, p, smoke=True))
    s.append(house(656, 443, 42, 19, 13, p, smoke=True))
    # village detail layer
    s.append(lamp(428, 444, 38, p))
    s.append(snowman(350, 443, 0.5, p))
    s.append(cane(92, 442, 21))
    s.append(cane(760, 442, 21))
    s.append(gift(280, 442, 12, "gift_gold", p))
    s.append(gift(512, 443, 13, "gift_red", p))
    s.append(gift(688, 443, 11, "gift_teal", p))
    s.append(pine(560, 442, 28, p, lights=False, shadow=True))
    # snow tufts along the front bank
    for i in range(9):
        x = rng.uniform(30, 810)
        s.append('<ellipse cx="%s" cy="%s" rx="%s" ry="%s" fill="#FFFFFF" opacity=".85"/>' % (f(x), f(rng.uniform(436, 446)), f(rng.uniform(10, 22), 1), f(rng.uniform(1.6, 3.2), 1)))
    s.append('</g>')
    return "".join(s)


# ---------------------------------------------------------------------------
# snow, sparkles, frame dressing
# ---------------------------------------------------------------------------

def snow_dots(n, rmin, rmax, omin, omax, p, rng, flakes=0.0):
    out = []
    for i in range(n):
        x = rng.uniform(4, 836)
        y = rng.uniform(12, 448)
        r = rng.uniform(rmin, rmax)
        op = rng.uniform(omin, omax)
        col = p["snowDot"] if i % 3 else p["snowDotAlt"]
        if flakes and i % max(2, int(1 / flakes)) == 0:
            out.append('<path d="%s" transform="translate(%s %s)" stroke="%s" stroke-width=".7" stroke-linecap="round" fill="none" opacity="%s"/>' % (flake_d(r * 2.2), f(x), f(y), col, f(op, 2)))
        else:
            out.append('<circle cx="%s" cy="%s" r="%s" fill="%s" opacity="%s"/>' % (f(x, 1), f(y, 1), f(r, 2), col, f(op, 2)))
    return "".join(out)


def snow_layers(p, rng):
    s = []
    s.append('<g class="j-snow-a">%s</g>' % snow_dots(22, 0.55, 1.25, 0.30, 0.70, p, rng, flakes=0.10))
    s.append('<g class="j-snow-b">%s</g>' % snow_dots(16, 0.7, 1.5, 0.30, 0.66, p, rng, flakes=0.08))
    s.append('<g class="j-snow-c">%s</g>' % snow_dots(12, 0.9, 1.8, 0.26, 0.6, p, rng, flakes=0.06))
    return "".join(s)


def front_flakes(p, rng):
    s = ['<g class="j-scene">']
    for i in range(9):
        x = rng.uniform(14, 826)
        y = rng.uniform(40, 440)
        r = rng.uniform(1.5, 2.6)
        fd = rng.uniform(9.5, 15.5)
        dl = -rng.uniform(0.0, 14.0)
        col = p["snowDot"] if i % 2 else p["flake"]
        if i % 3 == 0:
            s.append('<g transform="translate(%s %s)"><g class="j-fall" style="--fd:%ss;--dl:%ss"><path d="%s" transform="translate(%s 0)" stroke="%s" stroke-width="1" stroke-linecap="round" fill="none" opacity=".9"/></g></g>' % (
                f(x), f(y), f(fd, 2), f(dl, 2), flake_d(r * 1.45), f(-r * 1.45), col))
        else:
            s.append('<g transform="translate(%s %s)"><circle class="j-fall" style="--fd:%ss;--dl:%ss" r="%s" fill="%s" opacity=".9"/></g>' % (
                f(x), f(y), f(fd, 2), f(dl, 2), f(r, 2), col))
    s.append('</g>')
    return "".join(s)


def sparkles(p, rng):
    s = ['<g class="j-scene">']
    spots = [(36, 22), (120, 16), (470, 24), (560, 30), (664, 74), (770, 92), (818, 24), (14, 250), (830, 246), (214, 92), (500, 91), (96, 392), (300, 386), (562, 388), (716, 394), (402, 430)]
    for i, (x, y) in enumerate(spots):
        r = 3.2 + (i % 3) * 0.7
        col = p["sparkGold"] if i % 4 == 0 else p["spark"]
        cls = "j-tw" if i % 2 else "j-star"
        s.append('<g class="%s" style="--td:%ss;--dl:%ss"><path d="%s" transform="translate(%s %s)" fill="%s" opacity=".9"/></g>' % (
            cls, f(2.2 + (i % 5) * 0.45, 2), f(-(i % 4) * 0.6, 2), sparkle_d(r), f(x), f(y), col))
    # tiny ice crystals floating in the sky
    for i, (x, y, r) in enumerate(((70, 96, 7), (346, 40, 6), (610, 46, 6.5), (790, 130, 5.5), (150, 250, 6), (700, 300, 5), (60, 372, 5))):
        s.append('<g class="j-shim" style="--td:%ss;--dl:%ss"><path d="%s" transform="translate(%s %s)" stroke="%s" stroke-width="1" stroke-linecap="round" fill="none" opacity=".5"/></g>' % (
            f(4.6 + i * 0.3, 2), f(-i * 0.45, 2), flake_d(r), f(x), f(y), p["frost"]))
    s.append('</g>')
    return "".join(s)


def frame_dressing(p, rng):
    s = []
    # icicle clusters under the top rim (left and right) + a few along the very top
    for i, (x, y, w, ln, op) in enumerate(((24, 10.5, 7, 20, 0.95), (35, 11, 5, 12, 0.9), (46, 11, 8, 26, 0.95), (58, 11, 4.5, 10, 0.85), (70, 11, 6.5, 17, 0.9), (84, 11, 4, 9, 0.8), (96, 11, 5, 13, 0.85),
                                        (744, 11, 5, 12, 0.85), (756, 11, 7, 19, 0.9), (770, 11, 4.5, 10, 0.85), (781, 11, 8, 25, 0.95), (794, 11, 5, 13, 0.9), (806, 11, 6.5, 18, 0.95), (817, 11, 4.5, 9, 0.85))):
        s.append(icicle(x, y, w, ln, op))
    # frost ferns in the four corners of the window
    s.append(frost_fern(10, 20, 24, 0.92, p["frost"], p["fernOp"], 1.0))
    s.append(frost_fern(830, 20, 156, 0.92, p["frost"], p["fernOp"], 1.0))
    s.append(frost_fern(9, 440, -22, 0.78, p["frost"], p["fernOp"] * 0.85, 1.0))
    s.append(frost_fern(831, 440, 202, 0.78, p["frost"], p["fernOp"] * 0.85, 1.0))
    s.append(frost_fern(10, 116, 6, 0.5, p["frost"], p["fernOp"] * 0.5, 0.9))
    s.append(frost_fern(830, 116, 174, 0.5, p["frost"], p["fernOp"] * 0.5, 0.9))
    # top glass sheen + rim
    s.append('<path d="M28 12H812A26 26 0 0 1 838 38V22H2V38A26 26 0 0 1 28 12Z" fill="url(#topSheen)" opacity=".8"/>')
    s.append('<rect x="1" y="11" width="838" height="438" rx="27" fill="none" stroke="url(#rimGrad)" stroke-width="1.6"/>')
    s.append('<rect x="3.2" y="13.2" width="833.6" height="433.6" rx="25" fill="none" stroke="#FFFFFF" stroke-opacity=".08" stroke-width="1"/>')
    # tiny snow drifts sitting on the bottom rim corners
    s.append('<path d="M2 450V432C18 428 34 431 46 436C58 441 68 444 88 446C60 449 28 450 2 450Z" fill="url(#capGrad)" opacity=".95"/>')
    s.append('<path d="M838 450V432C822 428 806 431 794 436C782 441 772 444 752 446C780 449 812 450 838 450Z" fill="url(#capGrad)" opacity=".95"/>')
    return "".join(s)


# ---------------------------------------------------------------------------
# build
# ---------------------------------------------------------------------------

def build(theme):
    p = DARK if theme == "dark" else LIGHT
    rng = random.Random(20261225)
    parts = []
    parts.append('<svg xmlns="http://www.w3.org/2000/svg" width="840" height="450" viewBox="0 0 840 450" role="img" aria-labelledby="j-title j-desc">')
    parts.append('<title id="j-title">%s</title><desc id="j-desc">%s</desc>' % (TITLE, DESC))
    parts.append(defs(p))
    parts.append('<g clip-path="url(#frameClip)">')
    parts.append('<g class="j-bg">%s</g>' % backdrop(p, rng))
    parts.append(snow_layers(p, rng))
    parts.append(header(p, rng))
    parts.append(card(p, LEFT, rng))
    parts.append(card(p, RIGHT, rng))
    parts.append(scene(p, rng))
    parts.append(front_flakes(p, rng))
    parts.append(sparkles(p, rng))
    parts.append(frame_dressing(p, rng))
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
    block = ('<div align="center">\n'
             '<picture><source media="(prefers-color-scheme: light)" srcset="assets/projects-light-%s.svg">'
             '<img src="assets/projects-dark-%s.svg" width="100%%" align="top" alt="%s"></picture>\n</div>\n') % (VER, VER, ALT)
    dest = os.path.join(ROOT, "data/readme-projects.html")
    with open(dest, "w", encoding="utf-8") as fh:
        fh.write(block)
    print("wrote", dest)


if __name__ == "__main__":
    main()
