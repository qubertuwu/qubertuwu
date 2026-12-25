#!/usr/bin/env python3
"""Build the animated Projects README banner (dark + light, v4).

840x450 canvas with a 10px transparent strip on top (window body 840x440, r28),
matching Tech stack v3.  Two repo cards for the real repositories
qubertuwu/whitelist (gold) and qubertuwu/shlyuz (violet) sit over a winter night
scene: snow-capped glass cards with tinsel + bulbs, frozen corners with frost
ferns and glints, dense falling snow, garland, moon, pine village, snowman and
gifts.  Text is shaped to outlines (tools/shape-projects-text.py ->
data/projects-text-shapes.json) so the SVG needs no fonts, scripts or external
resources.  CSS animations only.

Writes assets/projects-{dark,light}-v4.svg and data/readme-projects.html.
"""
import json
import math
import os
import random

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, "assets")
VER = "v4"
TEXT = json.load(open(os.path.join(ROOT, "data/projects-text-shapes.json"), encoding="utf-8"))

TITLE = "Qubert — Projects"
ALT = ("Projects: qubertuwu/whitelist — HTML · ★ 9 — Проверенные VPN-конфиги vless/vmess/trojan/ss "
       "с TCP-проверкой и автообновлением каждый час. qubertuwu/shlyuz — Python · ★ 0 — Native desktop "
       "VPN & tunnel client for OpenCode — Cloudflare WARP & VLESS/Reality. Animated winter banner "
       "with snow, frost, tinsel and a snowy village.")
DESC = ("Animated Projects banner: two repositories — whitelist (HTML, 9 stars) and shlyuz (Python, 0 stars). "
        "Snow-capped glass cards with tinsel, frost crystals, glints and dense falling snow over a winter "
        "village with garland, moon, pines, houses, a snowman and gifts.")

FONT = {"display": "Unbounded, sans-serif", "body": "Golos Text, sans-serif", "mono": "JetBrains Mono, monospace"}

DARK = dict(
    theme="dark", snow="#FFFFFF", snowAlt="#C9ECFF", snowDot="#FFFFFF",
    bg0="#061020", bg1="#0C2347", bg2="#183C6A",
    frameA="#16345C", frameB="#08162E", frameStroke="#BFE2FF", frameStrokeOp=0.45,
    title="#F6FBFF", body="#D6E6F8", ownerGold="#FFE3A3", ownerViolet="#D9CDFF",
    repo="#F8FCFF", linkGold="#FFD98C", linkViolet="#C9BBFF",
    count="#FFF3D6", pillText="#F3E8CD", pillBgA="#122744", pillBgB="#1E3A64",
    pillStroke="#F3CE84",
    cardGoldA="#1E3359", cardGoldB="#0E203E", cardVioletA="#242A5C", cardVioletB="#121B3E",
    strokeGold="#F3CE84", strokeViolet="#C5B5FF",
    sheenOp=0.34, tileGoldA="#FFE08A", tileGoldB="#F5A623", tileVioletA="#D0BEFF", tileVioletB="#7C5CFF",
    tileFlagShadow="#9A5300", tileVioletDeep="#5B3DC4", tileGloss="#FFFFFF",
    frost="#FFFFFF", frostOp=0.62, fernsOp=0.50,
    chipBg="#FFFFFF", chipBgOp=0.08, chipStroke="#D7EAFF", chipStrokeOp=0.30, chipText="#E9F5FF",
    chipDotGold="#FFC24B", chipDotViolet="#B49CFF",
    dividerOp=0.32, watermarkGold="#FFD98C", watermarkViolet="#CDBFFF", watermarkOp=0.07,
    pineA="#2A7A76", pineB="#0C3D4B", pineStroke="#062A36", trunk="#6B4530",
    snowManA="#FFFFFF", snowManB="#CFE6F7", hat="#1B3152", scarfA="#FF9C8A", scarfB="#E4572E",
    groundBackA="#D7EEFD", groundBackB="#9FCBEA", groundMid="#C3E4F8", snowFrontA="#FFFFFF", snowFrontB="#CFEAFC",
    hillStroke="#8AB9DF", houseA="#4C72A2", houseB="#2B476E", houseStroke="#1A3355",
    windowA="#FFF3BD", windowB="#FFBE45", windowGlow="#FFC95A", door="#6B4226",
    metal="#2E4A6E", bark="#6B4530",
    giftRibbon="#FFF1C9", spark="#FFFFFF", sparkGold="#FFD166", twinkleLight="#BFE6FF",
    bokeh="#FFFFFF", flake="#FFFFFF", flakeOp=0.8,
)

LIGHT = dict(
    theme="light", snow="#FFFFFF", snowAlt="#8FC4EA", snowDot="#7FB6E2",
    bg0="#F1FAFF", bg1="#D1ECFC", bg2="#AEDAF3",
    frameA="#F4FBFF", frameB="#C4E6FB", frameStroke="#5E9ACD", frameStrokeOp=0.65,
    title="#0C2949", body="#25476B", ownerGold="#9A6508", ownerViolet="#5B3EC2",
    repo="#0E2A4C", linkGold="#9A6A10", linkViolet="#5B3EC2",
    count="#5B3B08", pillText="#284A70", pillBgA="#FFFFFF", pillBgB="#E1F2FF",
    pillStroke="#E0AC52",
    cardGoldA="#FFFFFF", cardGoldB="#E6F4FF", cardVioletA="#FFFFFF", cardVioletB="#ECE8FF",
    strokeGold="#E7B45A", strokeViolet="#9C84FF",
    sheenOp=0.5, tileGoldA="#FFD36B", tileGoldB="#E08A00", tileVioletA="#B49CFF", tileVioletB="#6C4BE0",
    tileFlagShadow="#A55A00", tileVioletDeep="#4E31BC", tileGloss="#FFFFFF",
    frost="#6FB0E4", frostOp=0.78, fernsOp=0.74,
    chipBg="#FFFFFF", chipBgOp=0.86, chipStroke="#8FB2D6", chipStrokeOp=0.55, chipText="#27496E",
    chipDotGold="#E08A00", chipDotViolet="#6C4BE0",
    dividerOp=0.42, watermarkGold="#D9A441", watermarkViolet="#8B6EFF", watermarkOp=0.08,
    pineA="#69B4B9", pineB="#2E7C8A", pineStroke="#1F5C69", trunk="#8A5A3C",
    snowManA="#FFFFFF", snowManB="#CFE7F8", hat="#27466E", scarfA="#FF8E7C", scarfB="#E4572E",
    groundBackA="#E6F4FE", groundBackB="#A9D2EF", groundMid="#D5ECFC", snowFrontA="#FFFFFF", snowFrontB="#BFE2F8",
    hillStroke="#7FB0D6", houseA="#F0F8FF", houseB="#BCD9F1", houseStroke="#6E9BC3",
    windowA="#FFF0B0", windowB="#FFB733", windowGlow="#FFC24B", door="#3B5F8A",
    metal="#3B5E88", bark="#8A5A3C",
    giftRibbon="#FFFFFF", spark="#FFFFFF", sparkGold="#F2B544", twinkleLight="#5E9FD6",
    bokeh="#FFFFFF", flake="#5C9FD8", flakeOp=0.72,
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


def snow_scallop(x0, x1, y_top, y_base, rng, depth=6.0, step=(16, 32)):
    x = x1
    d = ["M%s %sH%sV%s" % (f(x0), f(y_top), f(x1), f(y_base))]
    while x > x0 + 1:
        w = min(x - x0, rng.uniform(*step))
        xn = x - w
        dd = depth * rng.uniform(0.65, 1.35)
        yy = y_base + rng.uniform(-0.8, 0.8)
        d.append("C%s %s %s %s %s %s" % (
            f(x - w * 0.30), f(y_base + dd), f(xn + w * 0.30), f(y_base + dd), f(xn), f(yy)))
        x = xn
    d.append("L%s %sZ" % (f(x0), f(y_top)))
    return "".join(d)


def icicle(x, y, w, length, op=0.95):
    return ('<path d="M%s %sh%sL%s %sZ" fill="url(#iceGrad)" opacity="%s"/>' % (
        f(x - w / 2, 2), f(y), f(w, 2), f(x + w * 0.06, 2), f(y + length), f(op, 2)))


def qpt(xa, ya, cx, cy, xb, yb, t):
    u = 1 - t
    return (u * u * xa + 2 * u * t * cx + t * t * xb, u * u * ya + 2 * u * t * cy + t * t * yb)


CSS = (
    ".p-bg{animation:p-bgin .6s ease both}"
    ".p-scene{animation:p-scenein .75s ease both}"
    ".p-card{animation:p-card .7s cubic-bezier(.22,.8,.24,1) var(--d,0ms) both}"
    ".p-pop{animation:p-pop .62s cubic-bezier(.22,.8,.24,1) var(--d,0ms) both;transform-box:fill-box;transform-origin:50% 50%}"
    ".p-chip{animation:p-pop .58s cubic-bezier(.22,.8,.24,1) var(--d,0ms) both}"
    ".p-freeze{animation:p-freeze 9s ease-in-out 300ms infinite both}"
    ".p-snow-a{animation:p-snow-a 9s linear infinite}"
    ".p-snow-b{animation:p-snow-b 14s linear infinite}"
    ".p-snow-c{animation:p-snow-c 21s linear infinite}"
    ".p-snow-d{animation:p-snow-d 30s linear infinite}"
    ".p-snow-e{animation:p-snow-e 24s linear infinite}"
    ".p-fall{animation:p-fall var(--fd,12s) linear var(--dl,0s) infinite}"
    ".p-tw{animation:p-tw var(--td,2.8s) ease-in-out var(--dl,0s) infinite alternate}"
    ".p-twinkle{animation:p-twinkle var(--td,4.8s) ease-in-out var(--dl,0s) infinite alternate}"
    ".p-fairy{animation:p-fairy var(--td,3.2s) ease-in-out var(--dl,0s) infinite}"
    ".p-glow{animation:p-glow var(--td,3.8s) ease-in-out var(--dl,0s) infinite alternate}"
    ".p-sway{animation:p-sway var(--td,4.6s) ease-in-out var(--dl,0s) infinite alternate;transform-box:fill-box;transform-origin:50% 0%}"
    ".p-star{animation:p-star var(--td,2.6s) ease-in-out var(--dl,-.5s) infinite alternate;transform-box:fill-box;transform-origin:50% 50%}"
    ".p-float{animation:p-float var(--td,5.4s) ease-in-out var(--dl,0s) infinite alternate}"
    ".p-steam{animation:p-steam 5.4s ease-in-out var(--dl,0s) infinite;transform-box:fill-box;transform-origin:50% 50%}"
    ".p-glint{opacity:0;animation:p-glint 8.6s linear var(--gd,0s) infinite}"
    ".p-shim{animation:p-shim var(--td,5s) ease-in-out var(--dl,0s) infinite alternate}"
    "@keyframes p-bgin{from{opacity:0}to{opacity:1}}"
    "@keyframes p-scenein{from{opacity:0}to{opacity:1}}"
    "@keyframes p-card{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}"
    "@keyframes p-pop{from{opacity:0;transform:scale(.9)}to{opacity:1;transform:scale(1)}}"
    "@keyframes p-freeze{0%,100%{opacity:.45}30%,64%{opacity:1}}"
    "@keyframes p-snow-a{0%{transform:translate(0,-450px)}50%{transform:translate(-5px,-225px)}100%{transform:translate(0,0)}}"
    "@keyframes p-snow-b{0%{transform:translate(0,-450px)}50%{transform:translate(6px,-225px)}100%{transform:translate(0,0)}}"
    "@keyframes p-snow-c{0%{transform:translate(0,-450px)}50%{transform:translate(-7px,-225px)}100%{transform:translate(0,0)}}"
    "@keyframes p-snow-d{0%{transform:translate(0,-450px)}50%{transform:translate(4px,-225px)}100%{transform:translate(0,0)}}"
    "@keyframes p-snow-e{0%{transform:translate(0,-450px)}50%{transform:translate(-3px,-225px)}100%{transform:translate(0,0)}}"
    "@keyframes p-fall{0%{opacity:0;transform:translate(-8px,0)}8%{opacity:.9}50%{opacity:.72;transform:translate(8px,236px)}92%{opacity:.72}100%{opacity:0;transform:translate(-5px,474px)}}"
    "@keyframes p-tw{from{opacity:.28}to{opacity:1}}"
    "@keyframes p-twinkle{from{opacity:.12}to{opacity:.95}}"
    "@keyframes p-fairy{0%,100%{opacity:1}50%{opacity:.52}}"
    "@keyframes p-glow{from{opacity:.68}to{opacity:1}}"
    "@keyframes p-sway{from{transform:rotate(-2.4deg)}to{transform:rotate(2.4deg)}}"
    "@keyframes p-star{from{opacity:.72;transform:scale(.94)}to{opacity:1;transform:scale(1.08)}}"
    "@keyframes p-float{from{transform:translateY(0)}to{transform:translateY(-3px)}}"
    "@keyframes p-steam{0%{opacity:0;transform:translate(0,2px) scale(.7)}25%{opacity:.55}100%{opacity:0;transform:translate(5px,-15px) scale(1.25)}}"
    "@keyframes p-glint{0%{opacity:0;transform:translateX(0)}3%{opacity:.34}16%{opacity:.34;transform:translateX(var(--gw,360px))}22%,100%{opacity:0;transform:translateX(var(--gw,360px))}}"
    "@keyframes p-shim{from{opacity:.35}to{opacity:.9}}"
    "@media (prefers-reduced-motion:reduce){.p-bg,.p-scene,.p-card,.p-pop,.p-chip,.p-freeze,.p-snow-a,.p-snow-b,.p-snow-c,.p-snow-d,.p-snow-e,.p-fall,.p-tw,.p-twinkle,.p-fairy,.p-glow,.p-sway,.p-star,.p-float,.p-steam,.p-glint,.p-shim,[class^='p-'],[class*=' p-']{animation:none!important}.p-glint{opacity:0}}"
)


def defs(p):
    d = []
    a = d.append
    a('<style><![CDATA[%s]]></style>' % CSS)
    a('<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="%s"/><stop offset=".55" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % (p["bg0"], p["bg1"], p["bg2"]))
    a('<linearGradient id="frameBg" x1="0" y1="0" x2=".85" y2="1"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % (p["frameA"], p["frameB"]))
    a('<linearGradient id="snowGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="%s"/></linearGradient>' % p["snowManB"])
    a('<linearGradient id="iceGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="%s"/></linearGradient>' % ("#8CCDF4" if p["theme"] == "dark" else "#7FBDEC"))
    a('<linearGradient id="goldGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % (p["tileGoldA"], p["tileGoldB"]))
    a('<linearGradient id="violetGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % (p["tileVioletA"], p["tileVioletB"]))
    a('<linearGradient id="cardGoldBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % (p["cardGoldA"], p["cardGoldB"]))
    a('<linearGradient id="cardVioletBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % (p["cardVioletA"], p["cardVioletB"]))
    a('<linearGradient id="pillBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % (p["pillBgA"], p["pillBgB"]))
    a('<linearGradient id="iceFrost" x1="1" y1="0" x2=".1" y2="1"><stop offset="0" stop-color="%s" stop-opacity="%s"/><stop offset=".55" stop-color="%s" stop-opacity="%s"/><stop offset="1" stop-color="%s" stop-opacity="0"/></linearGradient>' % ("#E9F8FF" if p["theme"] == "dark" else "#BFE3FA", ".36" if p["theme"] == "dark" else ".62", "#E9F8FF" if p["theme"] == "dark" else "#CFEAFC", ".14" if p["theme"] == "dark" else ".3", "#E9F8FF" if p["theme"] == "dark" else "#CFEAFC"))
    a('<linearGradient id="iceFrostBL" x1="0" y1="1" x2=".9" y2="0"><stop offset="0" stop-color="%s" stop-opacity="%s"/><stop offset=".5" stop-color="%s" stop-opacity="%s"/><stop offset="1" stop-color="%s" stop-opacity="0"/></linearGradient>' % ("#E9F8FF" if p["theme"] == "dark" else "#BFE3FA", ".32" if p["theme"] == "dark" else ".58", "#E9F8FF" if p["theme"] == "dark" else "#CFEAFC", ".12" if p["theme"] == "dark" else ".26", "#E9F8FF" if p["theme"] == "dark" else "#CFEAFC"))
    a('<linearGradient id="sheen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0"/><stop offset=".5" stop-color="#FFFFFF" stop-opacity=".9"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>')
    a('<linearGradient id="gloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".65"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>')
    a('<radialGradient id="glowGoldR"><stop offset="0" stop-color="#FFC857" stop-opacity=".55"/><stop offset="1" stop-color="#FFC857" stop-opacity="0"/></radialGradient>')
    a('<radialGradient id="glowVioletR"><stop offset="0" stop-color="%s" stop-opacity=".55"/><stop offset="1" stop-color="%s" stop-opacity="0"/></radialGradient>' % ("#8B7CFF", "#8B7CFF"))
    a('<radialGradient id="glowTealR"><stop offset="0" stop-color="#38BDF8" stop-opacity=".34"/><stop offset="1" stop-color="#38BDF8" stop-opacity="0"/></radialGradient>')
    a('<radialGradient id="moonHalo"><stop offset="0" stop-color="#FFE9A8" stop-opacity=".55"/><stop offset=".55" stop-color="#FFE08A" stop-opacity=".2"/><stop offset="1" stop-color="#FFE08A" stop-opacity="0"/></radialGradient>')
    a('<radialGradient id="bokeh"><stop offset="0" stop-color="%s" stop-opacity=".55"/><stop offset="1" stop-color="%s" stop-opacity="0"/></radialGradient>' % (p["bokeh"], p["bokeh"]))
    a('<radialGradient id="windowGlow"><stop offset="0" stop-color="%s" stop-opacity=".62"/><stop offset="1" stop-color="%s" stop-opacity="0"/></radialGradient>' % (p["windowGlow"], p["windowGlow"]))
    a('<linearGradient id="pineGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % (p["pineA"], p["pineB"]))
    a('<linearGradient id="houseGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % (p["houseA"], p["houseB"]))
    a('<linearGradient id="windowGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % (p["windowA"], p["windowB"]))
    a('<linearGradient id="snowManGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % (p["snowManA"], p["snowManB"]))
    a('<linearGradient id="scarfGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % (p["scarfA"], p["scarfB"]))
    a('<linearGradient id="groundBack" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % (p["groundBackA"], p["groundBackB"]))
    a('<linearGradient id="snowFront" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % (p["snowFrontA"], p["snowFrontB"]))
    a('<linearGradient id="bulbGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE08A"/><stop offset="1" stop-color="#F59E0B"/></linearGradient>')
    a('<linearGradient id="bulbRed" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFA08F"/><stop offset="1" stop-color="#EF4444"/></linearGradient>')
    a('<linearGradient id="bulbTeal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8CF5FF"/><stop offset="1" stop-color="#06A9C9"/></linearGradient>')
    a('<linearGradient id="bulbViolet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D6C8FF"/><stop offset="1" stop-color="#7C5CFF"/></linearGradient>')
    a('<linearGradient id="bulbPink" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFC4E1"/><stop offset="1" stop-color="#EC4899"/></linearGradient>')
    a('<linearGradient id="giftGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFD36B"/><stop offset="1" stop-color="#E08A00"/></linearGradient>')
    a('<linearGradient id="giftRed" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF9C8A"/><stop offset="1" stop-color="#E4572E"/></linearGradient>')
    a('<linearGradient id="giftTeal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7DE8F5"/><stop offset="1" stop-color="#0E9FBE"/></linearGradient>')
    a('<linearGradient id="giftViolet" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#C9B6FF"/><stop offset="1" stop-color="#7555F0"/></linearGradient>')
    a('<linearGradient id="giftPink" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFC0DE"/><stop offset="1" stop-color="#EC4899"/></linearGradient>')
    a('<filter id="blur6" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="7"/></filter>')
    a('<filter id="blur2" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2"/></filter>')
    a('<clipPath id="frame"><rect x="0" y="10" width="840" height="440" rx="28"/></clipPath>')
    a('<clipPath id="cardL"><rect x="28" y="94" width="384" height="264" rx="22"/></clipPath>')
    a('<clipPath id="cardR"><rect x="428" y="94" width="384" height="264" rx="22"/></clipPath>')
    a('<clipPath id="tileL"><rect x="48" y="130" width="46" height="46" rx="14"/></clipPath>')
    a('<clipPath id="tileR"><rect x="448" y="130" width="46" height="46" rx="14"/></clipPath>')
    return "<defs>" + "".join(d) + "</defs>"


# ---------------------------------------------------------------------------
# decorative primitives
# ---------------------------------------------------------------------------
BULB_GRADS = {"gold": "bulbGold", "red": "bulbRed", "teal": "bulbTeal", "violet": "bulbViolet", "pink": "bulbPink"}


def bulb(cx, cy, r, col, td=3.0, dl=0.0, hang=None, cap=True):
    g = BULB_GRADS[col]
    out = ""
    if hang is not None:
        out += '<path d="M%s %sV%s" stroke="currentColor" stroke-width=".8" opacity=".55"/>' % (f(cx), f(hang), f(cy - r))
    out += '<g class="p-fairy" style="--td:%ss;--dl:%ss">' % (f(td, 2), f(dl, 2))
    out += '<circle cx="%s" cy="%s" r="%s" fill="url(#%s)"/>' % (f(cx), f(cy), f(r), g)
    if cap:
        out += '<rect x="%s" y="%s" width="%s" height="%s" rx=".7" fill="#FFF4D6" opacity=".85"/>' % (
            f(cx - r * 0.34), f(cy - r - 0.9), f(r * 0.68), f(max(1.2, r * 0.42)))
    out += '<circle cx="%s" cy="%s" r="%s" fill="#FFFFFF" opacity=".55"/>' % (f(cx - r * 0.32), f(cy - r * 0.28), f(max(0.6, r * 0.28)))
    out += "</g>"
    return out


def bauble(cx, y, r, col, td=4.4, dl=0.0, hang=8):
    g = BULB_GRADS[col]
    out = '<g transform="translate(%s %s)"><g class="p-sway" style="--td:%ss;--dl:%ss">' % (f(cx), f(y), f(td, 2), f(dl, 2))
    out += '<path d="M0 0V%s" stroke="%s" stroke-width=".9" opacity=".7"/>' % (f(hang), "#E7D5A8" if col in ("gold", "red") else "#CFE4FF")
    out += '<rect x="-2.3" y="%s" width="4.6" height="3.4" rx="1" fill="#FFF1C9"/>' % f(hang - 0.6)
    out += '<circle cx="0" cy="%s" r="%s" fill="url(#%s)" stroke="#FFFFFF" stroke-opacity=".35" stroke-width=".7"/>' % (f(hang + r), f(r), g)
    out += '<ellipse cx="%s" cy="%s" rx="%s" ry="%s" fill="#FFFFFF" opacity=".45" transform="rotate(-25 %s %s)"/>' % (
        f(-r * 0.33), f(hang + r * 1.05 - r * 0.3), f(r * 0.22), f(r * 0.36), f(-r * 0.33), f(hang + r * 1.05 - r * 0.3))
    out += "</g></g>"
    return out


def star_charm(cx, y, r, td=2.6, dl=-0.4, hue="gold"):
    fill = "#FFD166" if hue == "gold" else "#FFFFFF"
    s = '<g transform="translate(%s %s)"><g class="p-star" style="--td:%ss;--dl:%ss">' % (f(cx), f(y), f(td, 2), f(dl, 2))
    s += '<path d="%s" fill="%s" stroke="#FFF7DA" stroke-width=".6" stroke-linejoin="round"/>' % (star_d(r), fill)
    s += "</g></g>"
    return s


def snowflake_charm(cx, y, r, col, op=0.9, cls="p-shim", td=5.0, dl=0.0, sw=1.1):
    return ('<g transform="translate(%s %s) rotate(0)"><g class="%s" style="--td:%ss;--dl:%ss"><path d="%s" stroke="%s" stroke-width="%s" stroke-linecap="round" opacity="%s" fill="none"/></g></g>' % (
        f(cx), f(y), cls, f(td, 2), f(dl, 2), flake_d(r), col, f(sw, 2), f(op, 2)))


def cane(x, base_y, h, col="#E4572E"):
    s = h / 32.0
    return ('<g transform="translate(%s %s) scale(%s)">'
            '<ellipse cx="8" cy="-1" rx="8" ry="2.4" fill="#FFFFFF" opacity=".95"/>'
            '<path d="M6 -2V-24A5.2 5.2 0 0 1 16.2 -24V-16" stroke="#FFFFFF" stroke-width="4.6" stroke-linecap="round" fill="none"/>'
            '<path d="M6 -2V-24A5.2 5.2 0 0 1 16.2 -24V-16" stroke="%s" stroke-width="4.6" stroke-linecap="round" stroke-dasharray="3.4 3.8" fill="none"/>'
            '<path d="M4.6 -5V-23" stroke="#FFFFFF" stroke-width="1" stroke-linecap="round" opacity=".55" fill="none"/>'
            '</g>' % (f(x), f(base_y), f(s, 3), col))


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
    s += '<path d="M%s %sC%s %s %s %s %s %s" stroke="#FFFFFF" stroke-width="1" stroke-linecap="round" opacity=".55" fill="none"/>' % (
        f(x - w * 0.02), f(yl + w * 0.03), f(x + w * 0.06), f(yl + w * 0.015), f(x + w * 0.12), f(yl + w * 0.02), f(x + w * 0.13), f(yl + w * 0.035))
    return s


def pine(cx, base_y, h, p, lights=True, tone=0, shadow=True):
    top = base_y - h
    tro = max(1.6, h * 0.055)
    s = ""
    if shadow:
        s += '<ellipse cx="%s" cy="%s" rx="%s" ry="%s" fill="#0B2242" opacity=".22"/>' % (f(cx), f(base_y - 0.5), f(h * 0.27), f(max(1.6, h * 0.055)))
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
        s += '<path d="M%s %sL%s %sL%s %s" stroke="#FFFFFF" stroke-width="%s" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity=".96"/>' % (
            f(lx), f(ly), f(cx), f(yaa), f(rx), f(ry), f(snow_sw))
        s += '<circle cx="%s" cy="%s" r="%s" fill="#FFFFFF" opacity=".95"/>' % (f(cx - hww * 0.42), f(yaa + (ybb - yaa) * 0.62), f(max(1.0, h * 0.03)))
        s += '<circle cx="%s" cy="%s" r="%s" fill="#FFFFFF" opacity=".9"/>' % (f(cx + hww * 0.30), f(yaa + (ybb - yaa) * 0.72), f(max(0.9, h * 0.024)))
    if lights and h >= 36:
        dots = [(-0.13, 0.42, "gold"), (0.11, 0.54, "red"), (-0.17, 0.66, "teal"), (0.17, 0.78, "gold"), (-0.05, 0.86, "pink"), (0.06, 0.30, "teal")]
        for i, (dx, dy, col) in enumerate(dots):
            r = max(1.15, h * 0.026)
            s += '<g class="p-twinkle" style="--td:%ss;--dl:%ss"><circle cx="%s" cy="%s" r="%s" fill="url(#%s)"/><circle cx="%s" cy="%s" r="%s" fill="#FFFFFF" opacity=".55"/></g>' % (
                f(2.4 + i * 0.37, 2), f(-i * 0.6, 2), f(cx + dx * h), f(top + dy * h), f(r), BULB_GRADS[col], f(cx + dx * h - r * 0.3), f(top + dy * h - r * 0.3), f(r * 0.32))
    return s


def house(cx, base_y, w, h, roof_h, p, smoke=True, icicles=True):
    x = cx - w / 2
    body_top = base_y - h
    apex = body_top - roof_h
    s = '<ellipse cx="%s" cy="%s" rx="%s" ry="%s" fill="url(#windowGlow)" opacity=".55"/>' % (f(cx), f(body_top + 18), f(w * 0.68), f(30))
    # chimney
    chx = x + w - 22
    s += '<rect x="%s" y="%s" width="8" height="%s" rx="1" fill="%s" stroke="%s" stroke-width=".7"/>' % (f(chx), f(apex + 5), f(roof_h + 8), p["houseB"], p["houseStroke"])
    s += '<ellipse cx="%s" cy="%s" rx="6" ry="2.2" fill="#FFFFFF"/>' % (f(chx + 4), f(apex + 5))
    if smoke:
        for i, (dx, dy, r, dl) in enumerate([(9, -2, 3.0, 0.0), (15, -10, 3.8, -1.7), (11, -18, 4.4, -3.3)]):
            s += '<g transform="translate(%s %s)"><circle class="p-steam" style="--dl:%ss" r="%s" fill="#FFFFFF" opacity=".5"/></g>' % (f(chx + dx), f(apex + dy), f(dl, 2), f(r))
    # body
    s += '<rect x="%s" y="%s" width="%s" height="%s" rx="2.6" fill="url(#houseGrad)" stroke="%s" stroke-width=".8"/>' % (f(x), f(body_top), f(w), f(h + 4), p["houseStroke"])
    # door + windows
    dw, dh = 10, 16
    s += '<path d="M%s %sV%sA5 5 0 0 1 %s %sV%sZ" fill="%s" opacity=".92"/>' % (f(cx - dw / 2), f(base_y), f(base_y - dh + 5), f(cx + dw / 2), f(base_y - dh + 5), f(base_y), p["door"])
    s += '<circle cx="%s" cy="%s" r="1" fill="#FFE29A"/>' % (f(cx + 2.4), f(base_y - dh * 0.45))
    for wx in (x + 11, x + w - 25):
        wy = body_top + 13
        s += '<rect x="%s" y="%s" width="14" height="13" rx="2.4" fill="url(#windowGrad)" stroke="#8A5A18" stroke-width=".7"/>' % (f(wx), f(wy))
        s += '<path d="M%s %sV%sM%s %sH%s" stroke="#A8691A" stroke-width=".8" opacity=".9"/>' % (f(wx + 7), f(wy), f(wy + 13), f(wx), f(wy + 6.5), f(wx + 14))
        s += '<rect x="%s" y="%s" width="14" height="3" rx="1.5" fill="#FFFFFF" opacity=".9"/>' % (f(wx - 1), f(wy + 12.4))
        s += '<g class="p-glow" style="--td:3.4s;--dl:-1s"><circle cx="%s" cy="%s" r="15" fill="url(#windowGlow)" opacity=".5"/></g>' % (f(wx + 7), f(wy + 6.5))
    # snow roof
    roof_d = ("M%s %s L%s %s Q%s %s %s %s L%s %s L%s %s Q%s %s %s %s Q%s %s %s %s Q%s %s %s %s Z" % (
        f(x - 6), f(body_top + 3), f(cx), f(apex + 1), f(cx + 3), f(apex), f(x + w + 6), f(body_top + 3),
        f(x + w + 5), f(body_top + 8), f(x - 5), f(body_top + 8),
        f(x + w * 0.72), f(body_top + 12), f(cx + w * 0.50), f(body_top + 9), f(cx + w * 0.28), f(body_top + 12), f(x - 2), f(body_top + 10),
        f(x - 4), f(body_top + 9), f(x - 5), f(body_top + 8)))
    s += '<path d="%s" fill="url(#snowGrad)" stroke="#FFFFFF" stroke-width=".8" stroke-linejoin="round"/>' % roof_d
    s += '<path d="M%s %s Q%s %s %s %s" stroke="%s" stroke-width="1.2" opacity=".65" fill="none"/>' % (f(x - 2), f(body_top + 10.2), f(cx), f(body_top + 13.6), f(x + w + 2), f(body_top + 10.2), p["snowManB"])
    s += '<path d="M%s %s Q%s %s %s %s" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round" opacity=".95" fill="none"/>' % (f(x + 2), f(body_top + 2.2), f(cx), f(apex + 1.4), f(x + w - 2), f(body_top + 2.2))
    if icicles:
        s += icicle(x + 10, body_top + 9, 3.2, 5.5, 0.9) + icicle(x + 22, body_top + 10, 2.6, 4.2, 0.85)
        s += icicle(x + w - 20, body_top + 10, 3.0, 5.2, 0.9) + icicle(x + w - 11, body_top + 9, 2.6, 4.0, 0.85)
    return s


def lamp(x, base_y, h, p):
    top = base_y - h
    s = '<g class="p-glow" style="--td:3.6s;--dl:-.8s"><circle cx="%s" cy="%s" r="16" fill="url(#windowGlow)" opacity=".7"/></g>' % (f(x), f(top + 5))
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


def frost_fern(x, y, rot, s, col, op, sw=1.0):
    d = ("M0 0C10 2 22 1 36 -2M7 1L13 -7M13 1L12 8M15 1L22 -8M21 0L27 8M23 -0.5L30 -8M29 -1L34 5"
         "M2 1C-3 4 -7 8 -11 14M-2 4L-7 2M-5 7L-2 11M28 0C33 3 39 4 45 2M32 1L36 7")
    return ('<g transform="translate(%s %s) rotate(%s) scale(%s)" fill="none" stroke="%s" stroke-width="%s" stroke-linecap="round" opacity="%s">'
            '<path d="%s"/><path d="M0 0L36 -2" stroke-width="%s" opacity=".5"/><path d="%s"/></g>' % (
                f(x), f(y), f(rot), f(s, 2), col, f(sw, 2), f(op, 2), d, f(sw * 1.5, 2),
                "M4 2L8 -3M10 2L15 -4M19 1L25 -5M24 0L28 6"))


def snow_layer(cls, n, rmin, rmax, omin, omax, p, rng, shapes=True):
    items = []
    alt = p["snowAlt"]
    for i in range(n):
        x = rng.uniform(-4, 844)
        y = rng.uniform(10, 460)
        r = rng.uniform(rmin, rmax)
        op = rng.uniform(omin, omax)
        col = p["snow"] if i % 3 else alt
        if shapes and i % 9 == 4:
            a = rng.uniform(-18, 18)
            items.append('<rect x="%s" y="%s" width="%s" height="%s" rx=".6" fill="%s" opacity="%s" transform="rotate(%s %s %s)"/>' % (
                f(x, 1), f(y, 1), f(r * 1.5, 1), f(r * 1.1, 1), col, f(op, 2), f(a), f(x, 1), f(y, 1)))
        else:
            items.append('<circle cx="%s" cy="%s" r="%s" fill="%s" opacity="%s"/>' % (f(x, 1), f(y, 1), f(r, 2), col, f(op, 2)))
    for i in range(3 if n > 18 else 2):
        x = rng.uniform(10, 830)
        y = rng.uniform(10, 450)
        r = rng.uniform(5, 10)
        items.append('<circle cx="%s" cy="%s" r="%s" fill="url(#bokeh)" opacity="%s"/>' % (f(x), f(y), f(r), f(rng.uniform(0.22, 0.42), 2)))
    return '<g class="%s">%s</g>' % (cls, "".join(items))


ICON_FLAG = ("M6 2.6c.9 0 1.6.7 1.6 1.6V21a1.6 1.6 0 0 1-3.2 0V4.2c0-.9.7-1.6 1.6-1.6Z"
             "M8.4 5.6c2.8-1.5 5.2 1 8 .2 1.8-.5 3.5-.2 5 1v8.6c-1.7-1.2-3.5-1.4-5.5-.8-2.8.9-5.2-1.7-7.5-.4Z")
ICON_SHIELD = "M12 2.2L20 5.1v6.4c0 5.1-3.3 8.9-8 10.4-4.7-1.5-8-5.3-8-10.4V5.1Z"

CARD_Y0 = 94
CARD_H = 264
CARD_W = 384

LEFT = dict(x=28, side="left", clip="cardL", tileclip="tileL", grad="cardGoldBg", glow="glowGoldR", tile="goldGrad",
            icon="flag", stroke="strokeGold", borderAttr="strokeGold", accentText="ownerGold", linkCol="linkGold",
            watermark="watermarkGold", tileShadow="tileFlagShadow", tileDeep=None, tileRing="#FFF4D3",
            repo="whitelist", stars="9", link="github.com/qubertuwu/whitelist",
            desc=["Проверенные VPN-конфиги vless/vmess/trojan/ss", "с TCP-проверкой и автообновлением", "каждый час."],
            chips=[("HTML", "dot", "gold"), ("VLESS / VMESS", None, None), ("TCP CHECK", None, None), ("HOURLY", None, None)],
            swag=[["gold", "red", "teal"], ["pink", "gold", "teal"]], mini="pine", glint="-1.3s", delay="110ms", chipBase=260)
RIGHT = dict(x=428, side="right", clip="cardR", tileclip="tileR", grad="cardVioletBg", glow="glowVioletR", tile="violetGrad",
             icon="shield", stroke="strokeViolet", borderAttr="strokeViolet", accentText="ownerViolet", linkCol="linkViolet",
             watermark="watermarkViolet", tileShadow="tileVioletDeep", tileDeep="tileVioletDeep", tileRing="#EFE8FF",
             repo="shlyuz", stars="0", link="github.com/qubertuwu/shlyuz",
             desc=["Native desktop VPN & tunnel client for", "OpenCode — Cloudflare WARP &", "VLESS/Reality."],
             chips=[("PYTHON", "dot", "violet"), ("CLOUDFLARE WARP", None, None), ("VLESS / REALITY", None, None)],
             swag=[["violet", "gold", "teal"], ["pink", "teal", "gold"]], mini="snowman", glint="-4.2s", delay="230ms", chipBase=320)


def card(p, c):
    x0 = c["x"]
    y0 = CARD_Y0
    w = CARD_W
    h = CARD_H
    rng = random.Random(700 if c["side"] == "left" else 900)
    accentLine = p[c["borderAttr"]]
    tinsel = "#FFE6A6" if p["theme"] == "dark" else "#D6962C"
    tinsel_hi = "#FFFFFF" if p["theme"] == "dark" else "#FFE9B8"
    s = '<rect x="%s" y="%s" width="%s" height="%s" rx="22" fill="%s" opacity="%s" filter="url(#blur6)"/>' % (
        f(x0 + 2), f(y0 + 8), f(w), f(h), "#020812" if p["theme"] == "dark" else "#2C6A9E", ".55" if p["theme"] == "dark" else ".26")
    s += '<g class="p-card" style="--d:%s" clip-path="url(#%s)">' % (c["delay"], c["clip"])
    s += '<rect x="%s" y="%s" width="%s" height="%s" fill="url(#%s)"/>' % (f(x0), f(y0), f(w), f(h), c["grad"])
    s += '<ellipse cx="%s" cy="%s" rx="170" ry="128" fill="url(#%s)" opacity=".85"/>' % (f(x0 + 52), f(y0 + 26), c["glow"])
    s += '<path d="M%s %sL%s %sL%s %sL%s %sZ" fill="#FFFFFF" opacity="%s"/>' % (
        f(x0 + w * 0.56), f(y0), f(x0 + w * 0.86), f(y0), f(x0 + w * 0.62), f(y0 + h), f(x0 + w * 0.32), f(y0 + h),
        ".045" if p["theme"] == "dark" else ".26")
    s += '<path d="M%s %sL%s %sL%s %sL%s %sZ" fill="#FFFFFF" opacity="%s"/>' % (
        f(x0 + w * 0.92), f(y0), f(x0 + w * 0.975), f(y0), f(x0 + w * 0.79), f(y0 + h), f(x0 + w * 0.735), f(y0 + h),
        ".035" if p["theme"] == "dark" else ".2")
    s += '<g transform="translate(%s %s) rotate(-11) scale(4.4) translate(-12 -12)" opacity="%s"><path d="%s" fill="%s"/></g>' % (
        f(x0 + 296), f(y0 + 126), f(p["watermarkOp"], 2), ICON_FLAG if c["icon"] == "flag" else ICON_SHIELD, p[c["watermark"]])
    # frozen corners: translucent ice wedges + frost cracks
    s += '<path d="M%s %sL%s %sL%s %sZ" fill="url(#iceFrost)"/>' % (f(x0 + w), f(y0), f(x0 + w - 104), f(y0), f(x0 + w), f(y0 + 112))
    s += '<path d="M%s %sL%s %sL%s %sZ" fill="url(#iceFrostBL)"/>' % (f(x0), f(y0 + h), f(x0 + 100), f(y0 + h), f(x0), f(y0 + h - 88))
    s += '<path d="M%s %sL%s %sL%s %sM%s %sL%s %sM%s %sL%s %sL%s %sM%s %sL%s %s" stroke="%s" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity="%s"/>' % (
        f(x0 + w - 2), f(y0 + 118), f(x0 + w - 30), f(y0 + 96), f(x0 + w - 46), f(y0 + 102),
        f(x0 + w - 30), f(y0 + 96), f(x0 + w - 34), f(y0 + 76),
        f(x0 + 2), f(y0 + h - 96), f(x0 + 26), f(y0 + h - 76), f(x0 + 42), f(y0 + h - 82),
        f(x0 + 26), f(y0 + h - 76), f(x0 + 30), f(y0 + h - 58),
        p["frost"], ".5" if p["theme"] == "dark" else ".65")
    s += '<rect x="%s" y="%s" width="%s" height="%s" rx="19" fill="none" stroke="#FFFFFF" stroke-opacity="%s" stroke-width="1"/>' % (
        f(x0 + 3.5), f(y0 + 3.5), f(w - 7), f(h - 7), ".18" if p["theme"] == "dark" else ".68")
    # frozen corner ferns + frost specks
    fo = p["fernsOp"]
    s += frost_fern(x0 + w - 5, y0 + 70, 134, 0.80, p["frost"], fo, 1.05)
    s += frost_fern(x0 + 7, y0 + h - 26, -26, 0.76, p["frost"], fo * 0.95, 1.05)
    s += frost_fern(x0 + w - 9, y0 + h - 34, 206, 0.58, p["frost"], fo * 0.82, 0.95)
    s += frost_fern(x0 + 5, y0 + 162, 14, 0.58, p["frost"], fo * 0.72, 0.9)
    s += frost_fern(x0 + w - 4, y0 + 196, 170, 0.56, p["frost"], fo * 0.66, 0.9)
    s += snowflake_charm(x0 + w - 50, y0 + 222, 11.0, p["frost"], 0.26 if p["theme"] == "dark" else 0.36, "p-shim", 6.4, -1.7, 1.0)
    s += snowflake_charm(x0 + w - 40, y0 + 58, 4.4, p["frost"], 0.6 if p["theme"] == "dark" else 0.72, "p-shim", 5.0, -2.4, 0.8)
    for i in range(15):
        fx = x0 + w - rng.uniform(6, 18)
        fy = y0 + rng.uniform(84, 214)
        s += '<circle cx="%s" cy="%s" r="%s" fill="%s" opacity="%s"/>' % (f(fx), f(fy), f(rng.uniform(0.7, 1.8), 1), p["frost"], f(rng.uniform(0.25, 0.6) * (fo + 0.4), 2))
    for i in range(10):
        fx = x0 + rng.uniform(10, 110)
        fy = y0 + h - rng.uniform(22, 52)
        s += '<circle cx="%s" cy="%s" r="%s" fill="%s" opacity="%s"/>' % (f(fx), f(fy), f(rng.uniform(0.6, 1.6), 1), p["frost"], f(rng.uniform(0.25, 0.55) * (fo + 0.4), 2))
    s += snowflake_charm(x0 + w - 19, y0 + 96, 5.4, p["frost"], 0.55 if p["theme"] == "dark" else 0.7, "p-shim", 5.2, -0.8, 0.8)
    s += snowflake_charm(x0 + 20, y0 + h - 44, 4.8, p["frost"], 0.5 if p["theme"] == "dark" else 0.65, "p-shim", 6.0, -2.1, 0.75)
    s += snowflake_charm(x0 + 66, y0 + 52, 3.2, p["frost"], 0.32 if p["theme"] == "dark" else 0.45, "p-twinkle", 4.4, -0.6, 0.7)
    # snow cap on the card top
    cap = snow_scallop(x0 - 2, x0 + w + 2, y0 - 4, y0 + 4, rng, depth=6.6, step=(13, 25))
    s += '<path d="%s" fill="%s" opacity="%s" transform="translate(0 3)"/>' % (cap, p["snowManB"], ".65" if p["theme"] == "dark" else ".8")
    s += '<path d="%s" fill="url(#snowGrad)" %s/>' % (cap, "" if p["theme"] == "dark" else 'stroke="#86B7DF" stroke-opacity=".55" stroke-width=".8"')
    for dx, l in [(58, 6.2), (139, 4.4), (232, 6.8), (327, 5.0)]:
        s += icicle(x0 + dx, y0 + 8, 3.2, l, 0.9)
    s += '<path d="M%s %s C%s %s %s %s %s %s" stroke="%s" stroke-width="1.1" opacity=".55" fill="none"/>' % (
        f(x0 + 10), f(y0 + 11), f(x0 + 40), f(y0 + 15), f(x0 + 70), f(y0 + 12), f(x0 + 96), f(y0 + 11), p["snowManB"])
    # tinsel garland swags with bulbs + charms
    segs = [(x0 + 9, y0 + 4, x0 + 99, y0 + 34, x0 + 192, y0 + 4), (x0 + 192, y0 + 4, x0 + 285, y0 + 34, x0 + 375, y0 + 4)]
    wire = "M%s %sQ%s %s %s %sQ%s %s %s %s" % tuple(f(v) for v in segs[0] + segs[1][2:])
    s += '<path d="%s" stroke="%s" stroke-width="1.25" stroke-linecap="round" fill="none" opacity=".9"/>' % (wire, tinsel)
    s += '<path d="%s" stroke="%s" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="1 5.5" fill="none" opacity="%s"/>' % (wire, tinsel_hi, ".42" if p["theme"] == "dark" else ".65")
    bi = 0
    for si, (xa, ya, cx, cy, xb, yb) in enumerate(segs):
        for ti, t in enumerate((0.27, 0.5, 0.73)):
            px, py = qpt(xa, ya, cx, cy, xb, yb, t)
            col = c["swag"][si][ti]
            s += bulb(px, py + 2.2 + (4.0 if ti == 1 else 3.3), 3.7 if ti == 1 else 3.1, col, 2.5 + bi * 0.17, -bi * 0.43, hang=py + 2.4)
            bi += 1
    s += '<path d="M%s %sV%s" stroke="%s" stroke-width=".9" opacity=".8"/>' % (f(x0 + 192), f(y0 + 4), f(y0 + 14), tinsel)
    s += star_charm(x0 + 192, y0 + 20, 5.4, 2.5, -0.3)
    s += '<path d="M%s %sV%s" stroke="%s" stroke-width=".8" opacity=".7"/>' % (f(x0 + 24), f(y0 + 4), f(y0 + 10), tinsel)
    charm_c = tinsel_hi if p["theme"] == "dark" else "#D59530"
    s += snowflake_charm(x0 + 24, y0 + 14, 3.6, charm_c, 0.85, "p-shim", 4.8, -1.2, 0.9)
    s += '<path d="M%s %sV%s" stroke="%s" stroke-width=".8" opacity=".7"/>' % (f(x0 + 360), f(y0 + 4), f(y0 + 10), tinsel)
    s += snowflake_charm(x0 + 360, y0 + 14, 3.6, charm_c, 0.85, "p-shim", 5.4, -2.0, 0.9)
    # icon tile
    tx, ty = x0 + 20, y0 + 36
    cx, cy = tx + 23, ty + 23
    s += '<rect x="%s" y="%s" width="46" height="46" rx="14" fill="#061428" opacity=".42" filter="url(#blur2)"/>' % (f(tx + 1.5), f(ty + 4))
    s += '<g clip-path="url(#%s)">' % c["tileclip"]
    s += '<rect x="%s" y="%s" width="46" height="46" fill="url(#%s)"/>' % (f(tx), f(ty), c["tile"])
    s += '<ellipse cx="%s" cy="%s" rx="26" ry="17" fill="url(#gloss)" opacity=".8"/>' % (f(tx + 14), f(ty + 10))
    s += '<rect x="%s" y="%s" width="46" height="10" fill="#001028" opacity=".14"/>' % (f(tx), f(ty + 36))
    s += "</g>"
    s += '<rect x="%s" y="%s" width="45" height="45" rx="13.5" fill="none" stroke="%s" stroke-opacity=".85" stroke-width="1.2"/>' % (f(tx + 0.5), f(ty + 0.5), c["tileRing"])
    if c["icon"] == "flag":
        s += '<g transform="translate(%s %s) scale(1.6) translate(-12 -12)">' % (f(cx + 0.5), f(cy + 0.6))
        s += '<path d="%s" fill="%s" opacity=".42" transform="translate(.9 1.1)"/>' % (ICON_FLAG, p[c["tileShadow"]])
        s += '<path d="%s" fill="#FFFFFF"/>' % ICON_FLAG
        s += '<path d="%s" fill="#FFF7DE" opacity=".9" transform="translate(15.6 7.2) scale(.55)"/>' % sparkle_d(2.4)
        s += "</g>"
    else:
        s += '<g transform="translate(%s %s) scale(1.68) translate(-12 -12)">' % (f(cx + 0.5), f(cy + 0.5))
        s += '<path d="%s" fill="%s" opacity=".42" transform="translate(.9 1.1)"/>' % (ICON_SHIELD, p[c["tileShadow"]])
        s += '<path d="%s" fill="#FFFFFF"/>' % ICON_SHIELD
        s += '<path d="M8.5 11.8L11 14.3L15.9 9.1" stroke="%s" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' % p[c["tileDeep"]]
        s += '<path d="%s" fill="#FFFFFF" opacity=".9" transform="translate(15.8 5.8) scale(.5)"/>' % sparkle_d(2.4)
        s += "</g>"
    s += ('<path d="M%s %sC%s %s %s %s %s %sC%s %s %s %s %s %sC%s %s %s %s %s %sC%s %s %s %s %s %sZ" fill="url(#snowGrad)"/>' % (
        f(tx - 2), f(ty + 11), f(tx - 2), f(ty + 2), f(tx + 8), f(ty - 4), f(tx + 20), f(ty - 1),
        f(tx + 29), f(ty + 1), f(tx + 34), f(ty + 7), f(tx + 34), f(ty + 13),
        f(tx + 27), f(ty + 10), f(tx + 20), f(ty + 10), f(tx + 15), f(ty + 13),
        f(tx + 9), f(ty + 9), f(tx + 3), f(ty + 9), f(tx - 2), f(ty + 11)))
    s += icicle(tx + 36.5, ty + 4.5, 2.8, 7.2, 0.92) + icicle(tx + 7.5, ty + 5.5, 2.2, 5.0, 0.9)
    s += '<g class="p-twinkle" style="--td:3.1s;--dl:-.7s"><path d="%s" fill="%s" transform="translate(%s %s)"/></g>' % (
        sparkle_d(3.0), p["sparkGold"] if c["side"] == "left" else p["ownerViolet"], f(tx + 49), f(ty + 1))
    # owner + repo name + star pill
    s += T("owner", "qubertuwu /", x0 + 80, y0 + 48, p[c["accentText"]])
    s += T("repo", c["repo"], x0 + 80, y0 + 72, p["repo"])
    pill_x, pill_y, pw, ph = x0 + 306, y0 + 42, 58, 26
    s += '<rect x="%s" y="%s" width="%s" height="%s" rx="13" fill="%s" fill-opacity="%s" stroke="%s" stroke-opacity=".62" stroke-width="1"/>' % (
        f(pill_x), f(pill_y), f(pw), f(ph), "#08162E" if p["theme"] == "dark" else "#FFFFFF", ".62" if p["theme"] == "dark" else ".86", accentLine)
    s += '<path d="%s" fill="url(#snowGrad)"/>' % ("M%s %sC%s %s %s %s %s %sC%s %s %s %s %s %sZ" % (
        f(pill_x + 5), f(pill_y + 1.5), f(pill_x + 6), f(pill_y - 3), f(pill_x + 17), f(pill_y - 3.4), f(pill_x + 24), f(pill_y + 0.6),
        f(pill_x + 18), f(pill_y + 2.6), f(pill_x + 10), f(pill_y + 2.8), f(pill_x + 5), f(pill_y + 1.5)))
    s += '<path d="M%s %sQ%s %s %s %s" stroke="%s" stroke-width=".9" fill="none" opacity=".85"/>' % (
        f(pill_x + 31), f(pill_y - 0.4), f(pill_x + 41), f(pill_y - 5.2), f(pill_x + 52), f(pill_y - 0.6), tinsel)
    s += '<g class="p-fairy" style="--td:2.8s;--dl:-.4s"><circle cx="%s" cy="%s" r="1.7" fill="url(#bulbGold)"/></g>' % (f(pill_x + 37), f(pill_y - 2.6))
    s += '<g class="p-fairy" style="--td:3.3s;--dl:-1.5s"><circle cx="%s" cy="%s" r="1.7" fill="url(#bulbTeal)"/></g>' % (f(pill_x + 46), f(pill_y - 2.5))
    s += '<path d="%s" fill="%s" transform="translate(%s %s)"/>' % (star_d(5.2), p["sparkGold"], f(pill_x + 17.5), f(pill_y + 13.6))
    s += T("count", c["stars"], pill_x + 26.5, pill_y + 17.3, p["count"])
    # description
    for i, line in enumerate(c["desc"]):
        s += T("body", line, x0 + 22, y0 + 100 + i * 18, p["body"])
    # divider
    s += '<path d="M%s %sH%s" stroke="%s" stroke-width="1" opacity="%s"/>' % (f(x0 + 22), f(y0 + 152), f(x0 + 362), accentLine, f(p["dividerOp"], 2))
    s += '<circle cx="%s" cy="%s" r="1.7" fill="%s" opacity="%s"/><circle cx="%s" cy="%s" r="1.7" fill="%s" opacity="%s"/>' % (
        f(x0 + 22), f(y0 + 152), accentLine, f(p["dividerOp"], 2), f(x0 + 362), f(y0 + 152), accentLine, f(p["dividerOp"], 2))
    s += snowflake_charm(x0 + 192, y0 + 152, 3.4, accentLine, 0.75, "p-shim", 5.6, -1.4, 0.8)
    # chips with tiny snow caps
    cxx = x0 + 22
    cy0 = y0 + 164
    for i, (label, typ, col) in enumerate(c["chips"]):
        tw = TEXT["chip|" + label]["width"]
        if typ == "dot":
            cw = 19 + tw + 10
            tx0 = cxx + 19
            s += '<circle cx="%s" cy="%s" r="2.6" fill="%s"/>' % (f(cxx + 11.5), f(cy0 + 12), p["chipDotGold" if col == "gold" else "chipDotViolet"])
        else:
            cw = 11 + tw + 11
            tx0 = cxx + 11
        s += '<g class="p-chip" style="--d:%sms">' % f(c["chipBase"] + i * 45, 0)
        s += '<rect x="%s" y="%s" width="%s" height="24" rx="12" fill="%s" fill-opacity="%s" stroke="%s" stroke-opacity="%s" stroke-width="1"/>' % (
            f(cxx), f(cy0), f(cw, 1), p["chipBg"], f(p["chipBgOp"], 2), p["chipStroke"], f(p["chipStrokeOp"], 2))
        capw = min(20, cw - 14)
        mx = cxx + cw * 0.26
        s += '<path d="M%s %sC%s %s %s %s %s %sC%s %s %s %s %s %sZ" fill="url(#snowGrad)"/>' % (
            f(mx), f(cy0 + 0.8), f(mx + capw * 0.1), f(cy0 - 2.6), f(mx + capw * 0.85), f(cy0 - 2.9), f(mx + capw), f(cy0 + 0.6),
            f(mx + capw * 0.78), f(cy0 + 2.2), f(mx + capw * 0.25), f(cy0 + 2.2), f(mx), f(cy0 + 0.8))
        s += T("chip", label, tx0, cy0 + 15.0, p["chipText"])
        s += "</g>"
        cxx += cw + 6
    # repo link
    s += T("link", c["link"], x0 + 22, y0 + 212, p[c["linkCol"]], op=0.92)
    # snow drift inside the card + miniature winter vignette
    drift = ('M%s %sC%s %s %s %s %s %sC%s %s %s %s %s %s' % (
        f(x0), f(y0 + 232), f(x0 + 70), f(y0 + 222), f(x0 + 150), f(y0 + 234), f(x0 + 226), f(y0 + 228),
        f(x0 + 290), f(y0 + 223), f(x0 + 342), f(y0 + 229), f(x0 + w), f(y0 + 222)))
    s += '<path d="%s" stroke="%s" stroke-width="5" fill="none" opacity="%s" transform="translate(0 2.5)"/>' % (drift, p["snowManB"], ".6" if p["theme"] == "dark" else ".75")
    s += ('<path d="M%s %sC%s %s %s %s %s %sC%s %s %s %s %s %sL%s %sL%s %sZ" fill="url(#snowGrad)" opacity=".96"/>' % (
        f(x0), f(y0 + 232), f(x0 + 70), f(y0 + 222), f(x0 + 150), f(y0 + 234), f(x0 + 226), f(y0 + 228),
        f(x0 + 290), f(y0 + 223), f(x0 + 342), f(y0 + 229), f(x0 + w), f(y0 + 222),
        f(x0 + w), f(y0 + h), f(x0), f(y0 + h)))
    s += '<path d="M%s %sC%s %s %s %s %s %s" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round" opacity=".9" fill="none"/>' % (
        f(x0 + 8), f(y0 + 234), f(x0 + 74), f(y0 + 226), f(x0 + 146), f(y0 + 236), f(x0 + 222), f(y0 + 231))
    s += '<path d="M%s %sC%s %s %s %s %s %s" stroke="%s" stroke-width="1.1" stroke-linecap="round" opacity=".5" fill="none"/>' % (
        f(x0 + 16), f(y0 + 246), f(x0 + 80), f(y0 + 240), f(x0 + 150), f(y0 + 250), f(x0 + 228), f(y0 + 244), p["snowManB"])
    if c["mini"] == "pine":
        s += gift(x0 + 305, y0 + 262, 11, "giftRed", p, ribbon="#FFF1C9")
        s += pine(x0 + 342, y0 + 263, 29, p, lights=False, shadow=False)
        s += '<g class="p-twinkle" style="--td:3.4s;--dl:-.6s"><path d="%s" fill="%s" transform="translate(%s %s)"/></g>' % (sparkle_d(2.6), p["sparkGold"], f(x0 + 320), f(y0 + 240))
    else:
        s += pine(x0 + 314, y0 + 263, 24, p, lights=False, shadow=False)
        s += snowman(x0 + 346, y0 + 262, 0.5, p)
        s += '<g class="p-twinkle" style="--td:3.8s;--dl:-1.1s"><path d="%s" fill="%s" transform="translate(%s %s)"/></g>' % (sparkle_d(2.6), p["ownerViolet"], f(x0 + 328), f(y0 + 242))
    for k in range(5):
        s += '<circle cx="%s" cy="%s" r="%s" fill="%s" opacity=".8"/>' % (f(x0 + 250 + k * 11 + rng.uniform(-2, 2)), f(y0 + 252 + rng.uniform(-4, 4)), f(rng.uniform(0.7, 1.4), 1), p["snowAlt"])
    # glint sweep
    s += '<g transform="translate(%s %s)"><g class="p-glint" style="--gd:%s;--gw:420px"><path d="M-70 0L-26 0L-70 %sL-114 %sZ" fill="url(#sheen)" opacity="%s"/></g></g>' % (
        f(x0), f(y0), c["glint"], f(h), f(h), f(p["sheenOp"], 2))
    s += "</g>"  # end clip
    # accent border + fluffy snow lumps on top edge
    s += '<rect x="%s" y="%s" width="%s" height="%s" rx="22" fill="none" stroke="%s" stroke-width="1.35" stroke-opacity=".9"/>' % (
        f(x0 + 0.6), f(y0 + 0.6), f(w - 1.2), f(h - 1.2), accentLine)
    s += '<path d="M%s %sH%s" stroke="#FFFFFF" stroke-width="1.2" stroke-linecap="round" opacity="%s"/>' % (
        f(x0 + 22), f(y0 + 1.2), f(x0 + w - 22), ".38" if p["theme"] == "dark" else ".8")
    for lx, lrx, lry in [(x0 + 74, 11, 3.0), (x0 + 108, 5.5, 2.2), (x0 + w - 96, 12, 3.1), (x0 + w - 62, 6, 2.2)]:
        s += '<ellipse cx="%s" cy="%s" rx="%s" ry="%s" fill="url(#snowGrad)"/>' % (f(lx), f(y0 + 0.8), f(lrx), f(lry))
    return s


def header(p):
    rng = random.Random(4101)
    dark = p["theme"] == "dark"
    tinsel = "#FFE6A6" if dark else "#D6962C"
    tinsel_hi = "#FFFFFF" if dark else "#FFE9B8"
    s = ""
    # icicles under the snow roof (drawn before the cap so the cap hides their roots)
    for x, w, l in [(52, 4.2, 6.5), (104, 3.6, 5), (146, 4.6, 8), (196, 3.2, 5.5), (268, 4.4, 7.5), (318, 3.4, 5),
                    (382, 4.8, 6.5), (446, 3.6, 8.5), (502, 4.4, 5.5), (566, 3.4, 7), (640, 4.6, 6.5), (676, 3.2, 5),
                    (736, 4.4, 8), (786, 3.6, 5.5), (826, 4.2, 7)]:
        s += icicle(x, 18.5, w, l, 0.95)
    cap = snow_scallop(-6, 846, 8, 19, rng, depth=6.8, step=(16, 34))
    s += '<path d="%s" fill="url(#snowGrad)"/>' % cap
    s += '<path d="M8 22C60 28 110 24 160 26M420 26C470 29 510 25 560 26M704 26C744 28 786 24 832 25" stroke="%s" stroke-width="1.1" opacity=".55" fill="none" stroke-linecap="round"/>' % p["snowManB"]
    # garland wire
    xs = [-8, 132, 276, 420, 566, 708, 848]
    yb, yc = 13.0, 27.0
    wire = "M%s %s" % (f(xs[0]), f(yb))
    for i in range(len(xs) - 1):
        wire += "Q%s %s %s %s" % (f((xs[i] + xs[i + 1]) / 2), f(yc), f(xs[i + 1]), f(yb))
    s += '<path d="%s" stroke="%s" stroke-width="1.3" stroke-linecap="round" fill="none" opacity=".9"/>' % (wire, tinsel)
    s += '<path d="%s" stroke="%s" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="1 5.5" fill="none" opacity="%s"/>' % (wire, tinsel_hi, ".42" if dark else ".65")

    def wire_y(x):
        for i in range(len(xs) - 1):
            if xs[i] <= x <= xs[i + 1]:
                t = (x - xs[i]) / (xs[i + 1] - xs[i])
                return qpt(xs[i], yb, (xs[i] + xs[i + 1]) / 2, yc, xs[i + 1], yb, t)[1]
        return yb

    # bulbs across the header (kept clear of the badge, title, moon and stat pill)
    specs = [(96, 2.8, "teal"), (128, 4.4, "gold"), (164, 2.5, "red"), (194, 2.5, "violet"), (222, 2.8, "teal"),
             (246, 2.3, "pink"), (302, 3.0, "gold"), (332, 2.6, "pink"), (388, 3.0, "teal"), (414, 4.6, "red"),
             (468, 2.7, "gold"), (494, 4.8, "violet"), (546, 2.8, "teal"), (572, 2.5, "pink"), (630, 2.6, "red"),
             (642, 3.2, "gold"), (676, 2.6, "teal"), (828, 3.4, "violet")]
    for i, (x, r, col) in enumerate(specs):
        wy = wire_y(x)
        cy = wy + 2.2 + r
        s += '<path d="M%s %sV%s" stroke="%s" stroke-width=".85" opacity=".72"/>' % (f(x), f(wy), f(cy - r), tinsel)
        s += bulb(x, cy, r, col, 2.5 + (i % 5) * 0.27, -i * 0.37, hang=None)
    # hanging charms in the free zone between the title and the stat pill
    wy = wire_y(282)
    s += '<path d="M282 %sV30" stroke="%s" stroke-width=".9" opacity=".8"/>' % (f(wy), tinsel)
    s += snowflake_charm(282, 36.0, 6.2, tinsel_hi if dark else "#D59530", 0.95, "p-shim", 5.2, -0.9, 1.0)
    s += '<path d="M360 %sV30" stroke="%s" stroke-width=".9" opacity=".8"/>' % (f(wire_y(360)), tinsel)
    s += star_charm(360, 36.2, 6.4, 2.6, -0.4)
    s += '<path d="M440 %sV28" stroke="%s" stroke-width=".9" opacity=".8"/>' % (f(wire_y(440)), tinsel)
    s += cane(433, 43.0, 16.0, "#E4572E")
    s += '<path d="M520 %sV26" stroke="%s" stroke-width=".9" opacity=".8"/>' % (f(wire_y(520)), tinsel)
    s += ('<g transform="translate(520 34)"><g class="p-sway" style="--td:4.2s;--dl:-.5s">'
          '<path d="M-6.8 2C-6.8 -4.5 -4.2 -9.2 0 -9.2C4.2 -9.2 6.8 -4.5 6.8 2L9 5.2H-9Z" fill="url(#bulbGold)" stroke="#FFF3D6" stroke-width=".6" stroke-linejoin="round"/>'
          '<ellipse cx="0" cy="5.6" rx="2.3" ry="2.1" fill="#FFE08A" stroke="#FFF3D6" stroke-width=".5"/>'
          '<path d="M-4.4 -1.8C-4 -5 -2 -7 0.6 -7.2" stroke="#FFFFFF" stroke-width="1.1" stroke-linecap="round" opacity=".55" fill="none"/>'
          '<path d="M-4.6 -9.6Q-2 -12.6 0 -12.2Q2 -12.5 3 -9.6Z" fill="#FFFFFF"/></g></g>')
    s += '<path d="M658 %sV26" stroke="%s" stroke-width=".9" opacity=".8"/>' % (f(wire_y(658)), tinsel)
    s += bauble(658, 26.0, 5.8, "gold", 4.8, -0.9, hang=0.0).replace('V0.0"', 'V0"')
    # badge
    s += '<g transform="translate(54 45)"><g class="p-pop" style="--d:40ms">'
    s += '<circle cx="0" cy="0" r="20" fill="url(#pillBg)" stroke="#DDEEFF" stroke-opacity=".8" stroke-width="1.2"/>'
    s += '<circle cx="0" cy="0" r="16.4" fill="none" stroke="%s" stroke-opacity=".62" stroke-width="1"/>' % ("#FFE2A6" if dark else "#E2AE55")
    s += '<g transform="translate(0 1) scale(1.22)"><path d="M-12 -6.2a2.7 2.7 0 0 1 2.7-2.7h5.2l2.7 3h9.1a2.7 2.7 0 0 1 2.7 2.7v7.4a2.7 2.7 0 0 1-2.7 2.7h-17a2.7 2.7 0 0 1-2.7-2.7Z" fill="url(#goldGrad)" stroke="#FFF6DA" stroke-opacity=".8" stroke-width=".7"/>'
    s += '<path d="M-11 -1.2h22v1.6h-22Z" fill="#FFFFFF" opacity=".35"/>'
    s += '<path d="%s" fill="#FFFFFF" opacity=".9" transform="translate(3.2 -3.8) scale(.5)"/></g>' % sparkle_d(3.4)
    s += '<path d="M-20 -8C-17 -19 -6 -24 4 -22C14 -21 20 -14 20 -5C14 -11 8 -11 3 -9C-2 -12 -8 -12 -12 -9C-16 -8 -18 -6 -20 -8Z" fill="url(#snowGrad)"/>'
    s += icicle(14, 6, 2.8, 7.0, 0.92) + icicle(-10, 7, 2.2, 4.6, 0.9)
    s += '</g></g>'
    s += '<g class="p-twinkle" style="--td:3.2s;--dl:-.9s"><path d="%s" fill="%s" transform="translate(76 27)"/></g>' % (sparkle_d(3.2), p["sparkGold"])
    # title
    s += '<g class="p-pop" style="--d:80ms">' + T("title", "Projects", 84, 57, p["title"]) + '</g>'
    s += '<g class="p-twinkle" style="--td:4.1s;--dl:-1.7s"><path d="%s" fill="%s" transform="translate(255 39)"/></g>' % (sparkle_d(2.8), p["sparkGold"] if dark else p["twinkleLight"])
    # stat pill  "2 REPOS · ★ 9"
    px, py, pw, ph = 690, 27, 118, 32
    s += '<g class="p-pop" style="--d:140ms">'
    s += '<rect x="%s" y="%s" width="%s" height="%s" rx="16" fill="url(#pillBg)" stroke="%s" stroke-opacity=".78" stroke-width="1.2"/>' % (f(px), f(py), f(pw), f(ph), p["pillStroke"])
    s += '<rect x="%s" y="%s" width="%s" height="%s" rx="15" fill="none" stroke="#FFFFFF" stroke-opacity="%s" stroke-width="1"/>' % (f(px + 2.5), f(py + 2.5), f(pw - 5), f(ph - 5), ".14" if dark else ".7")
    s += '<path d="%s" fill="url(#snowGrad)"/>' % ("M%s %sC%s %s %s %s %s %sC%s %s %s %s %s %sC%s %s %s %s %s %sZ" % (
        f(px + 12), f(py + 2), f(px + 14), f(py - 3.4), f(px + 34), f(py - 3.8), f(px + 48), f(py + 1),
        f(px + 42), f(py + 3.4), f(px + 36), f(py + 1.6), f(px + 31), f(py + 4.2), f(px + 26), f(py + 1.8), f(px + 20), f(py + 3.6), f(px + 12), f(py + 2)))
    s += icicle(px + 41, py + 1.4, 2.6, 5.8, 0.92)
    s += '</g>'
    s += T("pill", "2 REPOS", px + 16, py + 20.0, p["pillText"])
    s += '<circle cx="%s" cy="%s" r="1.6" fill="%s" opacity=".55"/>' % (f(px + 72.5), f(py + 16), p["pillText"])
    s += '<g class="p-star" style="--td:2.7s;--dl:-.4s"><path d="%s" fill="%s" transform="translate(%s %s)"/></g>' % (star_d(5.4), p["sparkGold"], f(px + 83.4), f(py + 16.2))
    s += T("count", "9", px + 92.0, py + 20.2, p["pillText"])
    return s


def scene(p):
    rng = random.Random(5501)
    s = ""
    back = "M-4 392C60 382 110 396 170 390C240 382 300 398 370 390C440 383 500 396 570 388C650 380 720 396 790 388C812 386 832 388 844 390V454H-4Z"
    s += '<path d="%s" fill="url(#groundBack)"/>' % back
    # distant tree line silhouettes
    for x, hh in [(14, 11), (28, 8), (70, 10), (104, 8), (190, 9), (226, 12), (256, 8), (288, 10), (372, 9),
                  (398, 12), (438, 8), (462, 10), (560, 9), (590, 11), (618, 8), (650, 10), (682, 12), (706, 8), (728, 9)]:
        s += '<path d="M%s 397L%s %sL%s 397Z" fill="%s" opacity=".5"/>' % (f(x), f(x + 4), f(397 - hh), f(x + 8), p["hillStroke"])
    s += '<path d="M-4 392C60 382 110 396 170 390C240 382 300 398 370 390C440 383 500 396 570 388C650 380 720 396 790 388C812 386 832 388 844 390" stroke="#FFFFFF" stroke-width="1.3" opacity=".65" fill="none"/>'
    # warm window halos on the far snow
    s += '<ellipse cx="150" cy="404" rx="58" ry="18" fill="url(#windowGlow)" opacity=".35"/>'
    s += '<ellipse cx="510" cy="404" rx="62" ry="18" fill="url(#windowGlow)" opacity=".35"/>'
    # mid-ground objects (bases are later covered by the front drift)
    s += pine(54, 412, 58, p)
    s += pine(86, 406, 38, p)
    s += house(150, 412, 88, 38, 15, p)
    s += pine(212, 410, 44, p)
    s += pine(240, 408, 30, p, lights=False)
    s += lamp(266, 409, 46, p)
    s += pine(420, 409, 36, p, lights=False)
    s += house(510, 414, 94, 40, 16, p)
    s += pine(574, 409, 46, p)
    s += pine(602, 409, 30, p, lights=False)
    s += lamp(634, 412, 48, p)
    s += pine(668, 405, 34, p, lights=False)
    s += pine(714, 408, 42, p)
    s += pine(762, 409, 50, p)
    s += pine(798, 411, 40, p)
    # mid snowbank overlapping the bases
    mid = "M-4 413C60 405 120 419 190 414C260 409 310 421 380 416C450 411 520 422 590 416C660 410 730 421 790 415C812 413 832 414 844 416V454H-4Z"
    s += '<path d="%s" fill="%s" opacity=".9"/>' % (mid, p["groundMid"])
    s += '<path d="M-4 413C60 405 120 419 190 414C260 409 310 421 380 416C450 411 520 422 590 416C660 410 730 421 790 415C812 413 832 414 844 416" stroke="#FFFFFF" stroke-width="1.2" opacity=".7" fill="none"/>'
    # soft shadows under foreground objects
    for x, y, rx in [(288, 438, 18), (348, 437, 32), (398, 438, 18), (690, 438, 18), (774, 439, 20)]:
        s += '<ellipse cx="%s" cy="%s" rx="%s" ry="4" fill="#2C6A9E" opacity=".2"/>' % (f(x), f(y), f(rx))
    # foreground drift
    front = "M-4 427C50 417 112 431 178 427C244 423 284 434 348 429C414 424 472 435 538 429C602 423 666 435 732 429C782 425 818 431 844 427V454H-4Z"
    s += '<path d="%s" fill="url(#snowFront)"/>' % front
    s += '<path d="M-4 427C50 417 112 431 178 427C244 423 284 434 348 429C414 424 472 435 538 429C602 423 666 435 732 429C782 425 818 431 844 427" stroke="#FFFFFF" stroke-width="1.6" opacity=".9" fill="none"/>'
    s += '<path d="M18 440C86 433 150 444 232 439C312 435 372 445 452 441M486 443C548 438 606 446 668 442M700 440C744 436 786 443 826 439" stroke="%s" stroke-width="1.2" opacity=".5" fill="none" stroke-linecap="round"/>' % p["snowManB"]
    # foreground framing pines and props
    s += pine(22, 444, 64, p)
    s += pine(820, 444, 58, p)
    s += cane(104, 436, 25)
    s += gift(288, 435, 15, "giftGold", p)
    s += gift(307, 437, 11, "giftTeal", p)
    s += snowman(348, 434, 0.93, p)
    s += gift(398, 436, 14, "giftViolet", p)
    s += gift(417, 438, 10, "giftRed", p)
    s += gift(690, 436, 15, "giftTeal", p, ribbon="#FFF1C9" if p["theme"] == "dark" else "#FFFFFF")
    s += cane(712, 436, 25)
    s += gift(738, 436, 11, "giftPink", p)
    s += snowman(774, 438, 0.62, p)
    # snow lumps + sparkles
    for i in range(22):
        x = rng.uniform(14, 826)
        y = rng.uniform(420, 444)
        s += '<circle cx="%s" cy="%s" r="%s" fill="%s" opacity="%s"/>' % (f(x), f(y), f(rng.uniform(0.8, 1.9), 1), p["snowDot"], f(rng.uniform(0.45, 0.95), 2))
    for x, y, r, col, td, dl in [(36, 420, 2.4, p["sparkGold"], 3.4, -0.4), (120, 434, 1.8, p["spark"], 4.1, -1.2), (268, 442, 2.0, p["sparkGold"], 3.0, -0.8),
                                 (320, 426, 1.6, p["spark"], 4.6, -2.1), (456, 440, 2.2, p["spark"], 3.6, -1.5), (540, 418, 1.8, p["sparkGold"], 4.4, -0.2),
                                 (626, 442, 2.0, p["spark"], 3.2, -1.0), (676, 424, 1.7, p["sparkGold"], 4.8, -2.3), (752, 416, 2.2, p["spark"], 3.7, -0.6),
                                 (804, 434, 1.8, p["spark"], 4.0, -1.8)]:
        s += '<g class="p-twinkle" style="--td:%ss;--dl:%ss"><path d="%s" fill="%s" transform="translate(%s %s)"/></g>' % (f(td, 2), f(dl, 2), sparkle_d(r), col, f(x), f(y))
    return s


def falling_flakes(p):
    rng = random.Random(8801)
    items = []
    cols = [p["snow"], p["snowAlt"], p["snow"]]
    for i in range(22):
        x = rng.uniform(10, 830)
        r = rng.uniform(2.8, 5.8)
        dur = rng.uniform(10.5, 19.0)
        delay = -rng.uniform(0.2, dur)
        col = cols[i % 3]
        items.append('<g transform="translate(%s -16)"><g class="p-fall" style="--fd:%ss;--dl:%ss"><path d="%s" stroke="%s" stroke-width="%s" stroke-linecap="round" fill="none" opacity="%s"/></g></g>' % (
            f(x, 1), f(dur, 1), f(delay, 1), flake_d(r), col, f(rng.uniform(0.8, 1.15), 2), f(p["flakeOp"] * rng.uniform(0.75, 1.0), 2)))
    for i in range(10):
        x = rng.uniform(10, 830)
        r = rng.uniform(1.1, 2.1)
        dur = rng.uniform(9.0, 16.0)
        delay = -rng.uniform(0.2, dur)
        col = cols[(i + 1) % 3]
        items.append('<g transform="translate(%s -16)"><g class="p-fall" style="--fd:%ss;--dl:%ss"><path d="M0 %sL%s 0L0 %sL%s 0Z" fill="%s" opacity=".8"/></g></g>' % (
            f(x, 1), f(dur, 1), f(delay, 1), f(-r), f(r * 0.72), f(r), f(-r * 0.72), col))
    return '<g class="p-fallwrap">' + "".join(items) + "</g>"


def frost_edges(p):
    col = p["frost"]
    dark = p["theme"] == "dark"
    s = '<g class="p-freeze">'
    s += frost_fern(2, 208, -8, 0.84, col, 0.5 if dark else 0.68, 1.0)
    s += frost_fern(838, 258, 188, 0.82, col, 0.5 if dark else 0.68, 1.0)
    s += frost_fern(8, 430, -58, 0.8, col, 0.5 if dark else 0.7, 1.0)
    s += frost_fern(832, 428, 238, 0.8, col, 0.5 if dark else 0.7, 1.0)
    s += frost_fern(838, 24, 152, 0.55, col, 0.42 if dark else 0.58, 0.9)
    s += frost_fern(2, 24, 28, 0.55, col, 0.42 if dark else 0.58, 0.9)
    for x, y, r, td, dl in [(14, 142, 7.2, 5.4, -0.8), (826, 180, 7.6, 6.2, -2.1), (13, 318, 6.0, 4.8, -1.3), (827, 344, 6.4, 5.8, -3.0),
                            (18, 386, 4.6, 4.4, -0.4), (822, 398, 4.8, 5.0, -2.6)]:
        s += snowflake_charm(x, y, r, col, 0.62 if dark else 0.8, "p-shim", td, dl, 0.9)
    for i, (x, y) in enumerate([(10, 122), (16, 168), (8, 230), (18, 270), (11, 350), (16, 398), (830, 148), (822, 216),
                                (834, 282), (820, 312), (830, 366), (824, 418), (60, 432), (120, 442), (700, 438), (760, 446)]):
        s += '<g class="p-twinkle" style="--td:%ss;--dl:%ss"><path d="%s" fill="%s" opacity="%s" transform="translate(%s %s)"/></g>' % (
            f(3.2 + (i % 4) * 0.5, 2), f(-i * 0.43, 2), sparkle_d(1.5 + (i % 3) * 0.5), "#FFFFFF" if dark else p["spark"], ".8", f(x), f(y))
    s += "</g>"
    return s


def sparkles(p):
    dark = p["theme"] == "dark"
    w = "#FFFFFF" if dark else "#FFFFFF"
    g = p["sparkGold"]
    items = [(46, 112, 2.8, g, 3.2, -0.4), (176, 104, 1.7, w, 4.3, -1.4), (396, 106, 2.2, w, 3.6, -2.0),
             (446, 116, 2.6, g if dark else p["ownerViolet"], 3.0, -0.8), (560, 104, 1.7, w, 4.7, -1.7),
             (794, 122, 2.4, w, 3.8, -1.1), (420, 208, 2.2, g, 4.0, -2.4), (420, 300, 1.7, w, 3.4, -0.5),
             (306, 268, 1.6, g, 4.6, -1.9), (742, 246, 2.0, w, 3.9, -2.8), (60, 318, 1.7, g, 4.2, -1.2),
             (474, 322, 1.8, w, 4.8, -0.9), (806, 322, 1.8, g, 3.5, -2.2), (402, 84, 1.5, w, 4.4, -1.6),
             (262, 42, 2.0, g, 3.7, -0.7), (452, 42, 1.6, w, 4.5, -2.5)]
    s = ""
    for x, y, r, col, td, dl in items:
        s += '<g class="p-twinkle" style="--td:%ss;--dl:%ss"><path d="%s" fill="%s" transform="translate(%s %s)"/></g>' % (
            f(td, 2), f(dl, 2), sparkle_d(r), col, f(x), f(y))
    return s


def build(theme):
    p = DARK if theme == "dark" else LIGHT
    dark = theme == "dark"
    rng = random.Random(20261225)
    s = defs(p)
    s += '<g clip-path="url(#frame)">'
    s += '<rect x="0" y="10" width="840" height="440" fill="url(#bg)" class="p-bg"/>'
    # ambient color glows
    s += '<ellipse cx="120" cy="50" rx="260" ry="150" fill="url(#glowTealR)" opacity="%s"/>' % (".6" if dark else ".55")
    s += '<ellipse cx="720" cy="288" rx="240" ry="160" fill="url(#glowVioletR)" opacity="%s"/>' % (".6" if dark else ".5")
    s += '<ellipse cx="118" cy="300" rx="226" ry="172" fill="url(#glowGoldR)" opacity="%s"/>' % (".5" if dark else ".42")
    s += '<ellipse cx="420" cy="420" rx="360" ry="70" fill="url(#glowTealR)" opacity=".35"/>'
    # moon + halo
    s += '<g transform="translate(600 48)">'
    s += '<circle class="p-glow" style="--td:4.2s;--dl:-.6s" cx="0" cy="0" r="36" fill="url(#moonHalo)"/>'
    s += '<circle cx="0" cy="0" r="11.5" fill="%s" stroke="#FFFBE8" stroke-width=".8"/>' % ("#FFF2C6" if dark else "#FFE9A4")
    for cx, cy, cr in [(-3.2, -3.4, 2.5), (3.6, 2.6, 1.8), (1.6, -5.2, 1.1), (-4.4, 3.6, 1.3), (5.0, -1.6, 1.0)]:
        s += '<circle cx="%s" cy="%s" r="%s" fill="%s" opacity=".5"/>' % (f(cx), f(cy), f(cr), "#E5C27A" if dark else "#E8BC66")
    s += "</g>"
    # static distant snow / stars behind the cards
    for i in range(52):
        x = rng.uniform(0, 840)
        y = rng.uniform(12, 448)
        r = rng.uniform(0.5, 1.35)
        col = p["snow"] if i % 3 else p["snowAlt"]
        s += '<circle cx="%s" cy="%s" r="%s" fill="%s" opacity="%s"/>' % (f(x), f(y), f(r, 2), col, f(rng.uniform(0.22, 0.55), 2))
    # header stars
    for i, (x, y, r, gold) in enumerate([(276, 34, 2.0, False), (310, 66, 1.5, True), (342, 36, 1.7, False), (396, 62, 2.2, False),
                                         (452, 34, 1.5, True), (488, 74, 1.8, False), (536, 40, 2.0, False), (638, 36, 1.5, True),
                                         (664, 72, 1.4, False), (320, 82, 1.2, True), (432, 82, 1.3, False), (562, 74, 1.2, True)]):
        col = (p["sparkGold"] if dark else "#F0B03C") if gold else ("#FFFFFF" if dark else "#FFFFFF")
        s += '<g class="p-twinkle" style="--td:%ss;--dl:%ss"><path d="%s" fill="%s" opacity=".9" transform="translate(%s %s)"/></g>' % (
            f(3.2 + (i % 5) * 0.55, 2), f(-i * 0.61, 2), sparkle_d(r), col, f(x), f(y))
    s += header(p)
    s += card(p, LEFT)
    s += card(p, RIGHT)
    s += scene(p)
    # falling snow layers (in front of cards and scene)
    s += snow_layer("p-snow-a", 34, 0.55, 1.25, 0.4, 0.8, p, random.Random(901))
    s += snow_layer("p-snow-b", 28, 0.85, 1.65, 0.45, 0.85, p, random.Random(902))
    s += snow_layer("p-snow-c", 20, 1.05, 2.05, 0.5, 0.9, p, random.Random(903))
    s += snow_layer("p-snow-d", 13, 1.3, 2.6, 0.42, 0.85, p, random.Random(904))
    s += falling_flakes(p)
    s += frost_edges(p)
    s += sparkles(p)
    s += "</g>"
    # window outline + inner frost rim
    s += '<rect x="0.6" y="10.6" width="838.8" height="438.8" rx="27.4" fill="none" stroke="%s" stroke-opacity="%s" stroke-width="1.2"/>' % (p["frameStroke"], f(p["frameStrokeOp"], 2))
    s += '<path d="M28 11.4H812" stroke="#FFFFFF" stroke-width="1.2" stroke-linecap="round" opacity="%s"/>' % (".35" if dark else ".85")
    svg = ('<svg xmlns="http://www.w3.org/2000/svg" width="840" height="450" viewBox="0 0 840 450" fill="none" role="img" aria-labelledby="q-title q-desc">'
           '<title id="q-title">%s</title><desc id="q-desc">%s</desc>%s</svg>\n') % (TITLE, DESC, s)
    return svg


def main():
    os.makedirs(OUT, exist_ok=True)
    for theme in ("dark", "light"):
        svg = build(theme)
        path = os.path.join(OUT, "projects-%s-%s.svg" % (theme, VER))
        with open(path, "w", encoding="utf-8") as fh:
            fh.write(svg)
        print("wrote", path, len(svg.encode("utf-8")), "bytes")
    block = ('<div align="center">\n<picture><source media="(prefers-color-scheme: light)" srcset="assets/projects-light-%s.svg">'
             '<img src="assets/projects-dark-%s.svg" width="100%%" align="top" alt="%s"></picture>\n</div>\n') % (VER, VER, ALT)
    dest = os.path.join(ROOT, "data/readme-projects.html")
    with open(dest, "w", encoding="utf-8") as fh:
        fh.write(block)
    print("wrote", dest, len(block.encode("utf-8")), "bytes")


if __name__ == "__main__":
    main()
