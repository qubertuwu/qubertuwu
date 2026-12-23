#!/usr/bin/env python3
"""Build animated Tech stack README assets (techstack-dark/light-v1.svg).

Source artwork: the fern-free, text-outlined export of the approved Figma
frame "Qubert Tech stack — Figma draft v7" (840x440, frame-space coords),
stored compressed in tools/techstack-src/ together with the approved frost
overlay.  The script regroups the scene into semantic layers, adds drifting
and falling snow, staggered chip entrance + rim glints, blinking garland and
tree lights, a burning tree star, twinkling ornaments and an animated
entrance, then optimises the result (number rounding, gradient dedupe, defs
pruning), writes versioned assets to assets/ and the README block to
data/readme-techstack.html (then also paste that block into README.md).
"""
import copy
import gzip
import math
import os
import re
import xml.etree.ElementTree as ET

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SRC_DIR = os.path.join(HERE, 'techstack-src')
OUT_DIR = os.path.join(ROOT, 'assets')
NS = 'http://www.w3.org/2000/svg'
N = '{' + NS + '}'
ET.register_namespace('', NS)

VER = 'v3'
ALT = ('Tech stack: C#, C++, Python, Rust, Java; Electron, Lua, CSS, Bash; Linux, CachyOS, NixOS; '
       'Gemini 4 Neon, Carbon, Helium; Git, GitHub Actions, Figma, Blender. '
       'Animated winter banner with falling snow, glowing ornaments and a shining tree star.')
ROUND_DIGITS = 0  # integer coordinates: visually indistinguishable at 840x440, ~19% smaller


def load_src(name):
    with gzip.open(os.path.join(SRC_DIR, name), 'rt', encoding='utf-8') as fh:
        return fh.read()

# ---------------------------------------------------------------------------
# geometry helpers (frame-space coordinates, 840x440 local + (40, 40) or (928, 40))
# ---------------------------------------------------------------------------
CHIP_RECTS = [
    # frame-space x, y, w, h (dark; light = x + 888)
    (138.0, 148.0, 56.25, 28.0), (201.2, 148.0, 62.0, 28.0),
    (270.2, 148.0, 82.8, 28.0), (360.0, 148.0, 66.7, 28.0),
    (433.7, 148.0, 67.4, 28.0),
    (138.0, 180.0, 89.9, 28.0), (234.9, 180.0, 60.6, 28.0),
    (302.5, 180.0, 64.2, 28.0), (373.7, 180.0, 69.1, 28.0),
    (86.0, 236.0, 71.6, 28.0),
    (138.0, 268.0, 85.9, 26.0), (231.9, 268.0, 69.7, 26.0),
    (86.0, 324.0, 126.5, 28.0), (219.5, 324.0, 138.2, 28.0),
    (364.7, 324.0, 137.3, 28.0),
    (86.0, 378.0, 56.4, 28.0), (149.4, 378.0, 130.0, 28.0),
    (286.5, 378.0, 75.6, 28.0), (369.1, 378.0, 86.1, 28.0),
]
CHIP_STARTS = [348, 353, 358, 363, 368, 373, 378, 383, 388, 393, 398, 403, 408, 414, 420, 426, 431, 436, 441]
CHIP_NEXT = 446

TITLE = 'Qubert — Tech stack'
DESC = ('Animated Tech stack banner: C#, C++, Python, Rust and Java; Electron, Lua, CSS and Bash; '
        'Linux, CachyOS and NixOS; Gemini 4 Neon, Carbon and Helium; Git, GitHub Actions, Figma and Blender. '
        'Winter village, decorated tree, glowing ornaments and falling snow.')


def q(tag, attrib=None, children=None, text=None):
    e = ET.Element(N + tag, attrib or {})
    if text is not None:
        e.text = text
    if children:
        for c in children:
            e.append(c)
    return e


def grp(children, **attrs):
    a = {}
    for k, v in attrs.items():
        if v is not None:
            a[k.replace('_', '-')] = str(v)
    return q('g', a, children)


def fnum(v, digits=2):
    s = ('%.*f' % (digits, v)).rstrip('0').rstrip('.')
    return '0' if s in ('-0', '') else s


def rr_path(x, y, w, h, r):
    r = min(r, w / 2, h / 2)
    if r <= 0:
        return 'M%s %sH%sV%sH%sZ' % (fnum(x, 2), fnum(y, 2), fnum(x + w, 2), fnum(y + h, 2), fnum(x, 2))
    return ('M%s %sH%sA%s %s 0 0 1 %s %sV%sA%s %s 0 0 1 %s %sH%sA%s %s 0 0 1 %s %sV%sA%s %s 0 0 1 %s %sZ' % (
        fnum(x + r, 2), fnum(y, 2), fnum(x + w - r, 2),
        fnum(r, 2), fnum(r, 2), fnum(x + w, 2), fnum(y + r, 2),
        fnum(y + h - r, 2),
        fnum(r, 2), fnum(r, 2), fnum(x + w - r, 2), fnum(y + h, 2),
        fnum(x + r, 2),
        fnum(r, 2), fnum(r, 2), fnum(x, 2), fnum(y + h - r, 2),
        fnum(y + r, 2),
        fnum(r, 2), fnum(r, 2), fnum(x + r, 2), fnum(y, 2),
    ))


GLINT_ROWS = [
    ([0, 1, 2, 3, 4], '0s'),
    ([5, 6, 7, 8], '-1.15s'),
    ([9], '-2.3s'),
    ([10, 11], '-3.45s'),
    ([12, 13, 14], '-4.6s'),
    ([15, 16, 17, 18], '-5.75s'),
]


def glint_row_geometry(ox, idxs):
    """Return clip path, slanted gleam path and travel distance for a chip row."""
    rects = [CHIP_RECTS[k] for k in idxs]
    xs = [x + ox for x, y, w, h in rects]
    ys = [y for x, y, w, h in rects]
    x0 = min(xs)
    x1 = max(x + w for (x, y, w, h), x in zip(rects, xs))
    y0 = min(ys) - 2
    y1 = max(y + h for x, y, w, h in rects) + 2
    clip_d = ''.join(rr_path(x + ox, y, w, h, h / 2) for x, y, w, h in rects)
    bx = x0 - 34
    # wider slanted parallelogram: a 34px gradient span gives a soft diagonal sheen
    band = 'M%s %sH%sL%s %sH%sZ' % (
        fnum(bx, 1), fnum(y0, 1), fnum(bx + 18, 1),
        fnum(bx + 2, 1), fnum(y1, 1), fnum(bx - 16, 1))
    return clip_d, band, int(math.ceil(x1 - x0 + 52))


def flake_path():
    """Six-armed crystal snowflake, 10px tip-to-tip, centred on (0,0)."""
    parts = []
    for k in range(6):
        a = math.radians(k * 60)
        dx, dy = math.cos(a), math.sin(a)
        px, py = -dy, dx
        tipx, tipy = 5 * dx, 5 * dy
        parts.append('M0 0L%s %s' % (fnum(tipx, 2), fnum(tipy, 2)))
        for s in (-1, 1):
            bx, by = 3.0 * dx, 3.0 * dy
            ang = math.radians(52) * s
            bx2 = bx + 2.0 * (dx * math.cos(ang) - dy * math.sin(ang))
            by2 = by + 2.0 * (dx * math.sin(ang) + dy * math.cos(ang))
            parts.append('M%s %sL%s %s' % (fnum(bx, 2), fnum(by, 2), fnum(bx2, 2), fnum(by2, 2)))
    return ''.join(parts)


def mulberry(seed):
    a = seed & 0xFFFFFFFF

    def rnd():
        nonlocal a
        a = (a + 0x6D2B79F5) & 0xFFFFFFFF
        t = a
        t = ((t ^ (t >> 15)) * (1 | t)) & 0xFFFFFFFF
        t = (t + (((t ^ (t >> 7)) * (61 | t)) & 0xFFFFFFFF)) ^ t
        t &= 0xFFFFFFFF
        return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296.0
    return rnd


# ---------------------------------------------------------------------------
# CSS
# ---------------------------------------------------------------------------
CSS = (
    '.q-anim{will-change:auto}'
    '.q-bg{animation:q-bgin .6s ease both}'
    '.q-scene{animation:q-scenein .55s ease both}'
    '.q-freeze{animation:q-freeze 12s ease-in-out 300ms infinite both}'
    '.q-snow-a{animation:q-snow-a 11s linear infinite}'
    '.q-snow-b{animation:q-snow-b 16s linear infinite}'
    '.q-snow-c{animation:q-snow-c 24s linear infinite}'
    '.q-snow-d{animation:q-snow-d 32s linear infinite}'
    '.q-fall{animation:q-fall var(--fd,12s) linear var(--dl,0s) infinite}'
    '.q-pop{animation:q-pop .62s cubic-bezier(.22,.8,.24,1) var(--d,0ms) both}'
    '.q-tin{animation:q-tin .5s ease-out var(--d,0ms) both}'
    '.q-medin{animation:q-medin .55s cubic-bezier(.22,.8,.24,1) 80ms both;transform-box:fill-box;transform-origin:50% 100%}'
    '.q-chip{animation:q-pop .62s cubic-bezier(.22,.8,.24,1) var(--d,0ms) both,q-chipfloat var(--ff,5.4s) ease-in-out calc(var(--d,0ms) + .9s) infinite alternate;transform-box:fill-box;transform-origin:50% 50%}'
    '.q-glint{opacity:0;animation:q-glint 7.4s linear var(--gs,0s) infinite;animation-delay:var(--gd,0s)}'
    '.q-bauble{animation:q-sway var(--td,4.6s) ease-in-out var(--dl,0s) infinite alternate,q-glow var(--gd,3.8s) ease-in-out var(--gl,0s) infinite alternate;transform-box:fill-box;transform-origin:50% 0%}'
    '.q-tw{animation:q-tw var(--td,2.8s) ease-in-out var(--dl,0s) infinite alternate}'
    '.q-twinkle{animation:q-twinkle var(--td,4.8s) ease-in-out var(--dl,0s) infinite alternate}'
    '.q-blink{animation:q-blink var(--td,2.9s) ease-in-out var(--dl,0s) infinite}'
    '.q-fairy{animation:q-fairy var(--td,3.4s) ease-in-out var(--dl,0s) infinite}'
    '.q-glow{animation:q-glow var(--td,3.8s) ease-in-out var(--dl,0s) infinite alternate}'
    '.q-halo{animation:q-halo var(--td,2.9s) ease-in-out var(--dl,0s) infinite alternate}'
    '.q-star{animation:q-star var(--td,2.6s) ease-in-out var(--dl,-.5s) infinite alternate;transform-box:fill-box;transform-origin:50% 50%}'
    '@keyframes q-bgin{from{opacity:0}to{opacity:1}}'
    '@keyframes q-scenein{from{opacity:0}to{opacity:1}}'
    '@keyframes q-freeze{0%,100%{opacity:.4}30%,62%{opacity:1}}'
    '@keyframes q-snow-a{0%{transform:translate(0,-440px)}50%{transform:translate(-4px,-220px)}100%{transform:translate(0,0)}}'
    '@keyframes q-snow-b{0%{transform:translate(0,-440px)}50%{transform:translate(5px,-220px)}100%{transform:translate(0,0)}}'
    '@keyframes q-snow-c{0%{transform:translate(0,-440px)}50%{transform:translate(-3px,-220px)}100%{transform:translate(0,0)}}'
    '@keyframes q-snow-d{0%{transform:translate(0,-440px)}50%{transform:translate(-6px,-220px)}100%{transform:translate(0,0)}}'
    '@keyframes q-fall{0%{opacity:0;transform:translate(-8px,0)}8%{opacity:.85}50%{opacity:.7;transform:translate(8px,236px)}92%{opacity:.7}100%{opacity:0;transform:translate(-5px,470px)}}'
    '@keyframes q-pop{from{opacity:0;transform:translateY(10px) scale(.96)}to{opacity:1;transform:translateY(0) scale(1)}}'
    '@keyframes q-chipfloat{from{transform:translateY(0)}to{transform:translateY(-1.4px)}}'
    '@keyframes q-glint{0%{opacity:0;transform:translateX(0)}4%{opacity:.42}18%{opacity:.42;transform:translateX(var(--gw,300px))}24%,100%{opacity:0;transform:translateX(var(--gw,300px))}}'
    '@keyframes q-medin{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:scale(1)}}'
    '@keyframes q-tin{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}'
    '@keyframes q-tw{from{opacity:.32}to{opacity:1}}'
    '@keyframes q-twinkle{from{opacity:.15}to{opacity:.95}}'
    '@keyframes q-blink{0%,100%{opacity:1}50%{opacity:.55}}'
    '@keyframes q-fairy{0%,100%{opacity:1}50%{opacity:.62}}'
    '@keyframes q-glow{from{opacity:.72}to{opacity:1}}'
    '@keyframes q-halo{from{opacity:.45}to{opacity:1}}'
    '@keyframes q-sway{from{transform:rotate(-2.2deg)}to{transform:rotate(2.2deg)}}'
    '@keyframes q-star{from{opacity:.72;transform:scale(.94)}to{opacity:1;transform:scale(1.07)}}'
    '@media (prefers-reduced-motion:reduce){.q-anim,[class^="q-"],[class*=" q-"]{animation:none!important}}'
)


# ---------------------------------------------------------------------------
# build one theme
# ---------------------------------------------------------------------------
def build(theme):
    dark = theme == 'dark'
    ox = 40 if dark else 928
    base = ET.fromstring(load_src('base-%s.svg.gz' % theme))
    bdefs = base.find(N + 'defs')
    bframe = [g for g in base if g.tag == N + 'g'][0]
    bscene = [g for g in bframe if g.get('id') == 'q-scene'][0]
    btexts = [g for g in bframe if g.get('id') == 'text-outlines'][0]
    K = list(bscene)
    T = list(btexts)
    assert len(K) == 1373 and len(T) == 26, (len(K), len(T))

    # sanity checks on the landmark indices
    assert K[0].get('fill', '').startswith('url(#paint')
    assert K[166].tag == N + 'path' and K[166].get('stroke')
    assert K[168].tag == N + 'path' and K[242].tag == N + 'path'
    assert K[347].tag == N + 'path' and K[348].tag == N + 'path' and K[352].tag == N + 'path'
    assert K[445].tag == N + 'path' and K[446].tag == N + 'path'
    assert K[1003].tag == N + 'g' and K[1008].tag == N + 'g'
    assert K[1045].get('fill', '').startswith('url(#')
    assert K[1372].tag == N + 'path'

    frost = ET.fromstring(load_src('frost-%s.svg.gz' % theme))
    fdefs = frost.find(N + 'defs')
    fg = [g for g in frost if g.tag == N + 'g' and g.get('clip-path')][0]
    fg_children = list(fg)

    # Detailed elements (text glyphs, chip pills/icons, ornaments, frost) keep
    # 2-decimal coordinates so small contours stay smooth; large backdrop art
    # is rounded to integers.  The temporary attribute survives deep copies.
    def protect(el):
        for x in el.iter():
            x.set('data-keep', '2')
    for t in T:
        protect(t)
    for idx in (list(range(283, 313)) + list(range(348, 446)) + list(range(607, 727)) +
                list(range(730, 1009)) + list(range(1262, 1333)) + list(range(1334, 1373))):
        protect(K[idx])
    keep_frost = []
    for c in fg_children:
        cc = copy.deepcopy(c)
        protect(cc)
        keep_frost.append(cc)

    def anim(cls, children, style=None, **attrs):
        a = {'class': 'q-anim ' + cls}
        if style:
            a['style'] = style
        a.update(attrs)
        return q('g', a, children)

    # ------------------------------------------------------------------ defs
    defs = q('defs')
    style_el = q('style', text='__QCSS__')
    defs.append(style_el)

    # copy base defs (will be pruned later)
    for d in list(bdefs):
        if d.tag == N + 'clipPath' and d.get('id') == 'q-frameclip':
            continue  # re-added below with exact frame clip
        defs.append(copy.deepcopy(d))
    # ensure a single frame clip
    defs.append(q('clipPath', {'id': 'q-frameclip'}, [
        q('rect', {'x': fnum(ox, 1), 'y': '40', 'width': '840', 'height': '440', 'rx': '28'})
    ]))
    # frost defs (gradients)
    for d in list(fdefs):
        if d.tag == N + 'clipPath':
            continue
        defs.append(copy.deepcopy(d))
    # snowflake symbol
    defs.append(q('g', {'id': 'q-flk', 'fill': 'none', 'stroke': 'currentColor',
                        'stroke-width': '.95', 'stroke-linecap': 'round'}, [
        q('path', {'d': flake_path()})
    ]))
    # diagonal glint gradient + one pill-union clip path per chip row
    glint_col = '#fff' if dark else '#62C6EE'
    defs.append(q('linearGradient', {'id': 'q-glint-g', 'x1': '0', 'y1': '0', 'x2': '1', 'y2': '0'}, [
        q('stop', {'offset': '0', 'stop-color': glint_col, 'stop-opacity': '0'}),
        q('stop', {'offset': '.5', 'stop-color': glint_col, 'stop-opacity': '1'}),
        q('stop', {'offset': '1', 'stop-color': glint_col, 'stop-opacity': '0'}),
    ]))
    for r, (idxs, _gd) in enumerate(GLINT_ROWS):
        clip_d, _band, _gw = glint_row_geometry(ox, idxs)
        defs.append(q('clipPath', {'id': 'q-glintclip-%d' % r, 'clipPathUnits': 'userSpaceOnUse'}, [
            q('path', {'d': clip_d, 'data-keep': '2'})
        ]))

    # ------------------------------------------------------------- root
    # 10px transparent strip above the frame gives the README the same
    # breathing gap as the built-in transparent margins of the first banners.
    root = ET.Element(N + 'svg', {
        'width': '840', 'height': '450',
        'viewBox': '%d 30 840 450' % ox,
        'fill': 'none', 'role': 'img', 'aria-labelledby': 'q-title q-desc',
    })
    root.append(q('title', {'id': 'q-title'}, text=TITLE))
    root.append(q('desc', {'id': 'q-desc'}, text=DESC))
    root.append(defs)

    frame = q('g', {'clip-path': 'url(#q-frameclip)'})
    root.append(frame)

    # 1) background
    frame.append(anim('q-bg', [copy.deepcopy(K[i]) for i in range(0, 4)]))

    # 2) scene layer
    scene_children = []

    # 2a) sky: moon halo glow, twinkling star fields; rest static up to the garland
    for i in range(4, 10):
        scene_children.append(K[i])
    K[10].set('class', 'q-anim q-glow')
    K[10].set('style', '--td:4.2s;--dl:-.9s')
    for i in range(11, 15):
        scene_children.append(K[i])
    scene_children.append(anim('q-twinkle', [K[i] for i in range(15, 23)], '--td:4.2s;--dl:-.4s'))
    scene_children.append(anim('q-twinkle', [K[i] for i in range(23, 31)], '--td:5.1s;--dl:-1.7s'))
    for i in range(31, 168):
        scene_children.append(K[i])

    # 2b) garland bulbs grouped by every third bulb (three blink groups)
    for phase in range(3):
        bulb_children = []
        for k in range(phase, 15, 3):
            s = 168 + 5 * k
            for j in range(s, s + 5):
                bulb_children.append(K[j])
        dl = ['-.2s', '-.9s', '-1.5s'][phase]
        td = ['3.1s', '2.7s', '3.5s'][phase]
        scene_children.append(anim('q-blink', bulb_children, '--dl:%s;--td:%s' % (dl, td)))

    # 2c) hanging baubles 243..282: one wrapper combining sway + glow pulse
    for k in range(8):
        s = 243 + 5 * k
        sw_td = fnum(4.2 + (k % 4) * 0.38, 2) + 's'
        sw_dl = '-' + fnum(0.3 + k * 0.57, 2) + 's'
        gl_td = fnum(3.0 + (k % 4) * 0.35, 2) + 's'
        gl_dl = '-' + fnum(0.2 + k * 0.43, 2) + 's'
        scene_children.append(anim('q-bauble', [K[j] for j in range(s, s + 5)],
                                   '--td:%s;--dl:%s;--gd:%s;--gl:%s' % (sw_td, sw_dl, gl_td, gl_dl)))

    # 2d) candy canes & pendants
    for i in range(283, 289):
        scene_children.append(K[i])
    scene_children.append(anim('q-tw', [K[i] for i in range(289, 291)], '--td:3.3s;--dl:-.8s'))
    scene_children.append(anim('q-tw', [K[i] for i in range(291, 293)], '--td:2.9s;--dl:-1.6s'))
    scene_children.append(anim('q-tw', [K[i] for i in range(293, 295)], '--td:3.7s;--dl:-2.1s'))
    scene_children.append(anim('q-pop', [
        anim('q-twinkle', [K[i] for i in range(295, 307)], '--td:2.4s;--dl:-.2s')
    ] + [K[i] for i in range(307, 312)], '--d:120ms'))
    scene_children.append(anim('q-tw', [K[312]], '--td:3.0s;--dl:-.5s'))
    for i in range(313, 348):
        scene_children.append(K[i])

    # 2e) tree (446..1008) wrapped in q-medin; inner animation groups
    tree_children = []

    def push_tree_range(a, b):
        for i in range(a, b + 1):
            tree_children.append(K[i])

    push_tree_range(446, 606)
    # tree ornaments: chunks of 6 ornaments x 4 paths = 24 elements
    orn_styles = ['--td:2.6s;--dl:-.4s', '--td:3.1s;--dl:-1.3s', '--td:2.9s;--dl:-2.0s',
                  '--td:3.4s;--dl:-.9s', '--td:2.7s;--dl:-1.7s']
    for gidx in range(5):
        a = 607 + gidx * 24
        tree_children.append(anim('q-tw', [K[i] for i in range(a, a + 24)], orn_styles[gidx]))
    push_tree_range(727, 761)
    # fairy-light rows
    rows = [(762, 806), (807, 842), (843, 887), (888, 944), (945, 989)]
    row_styles = ['--td:3.2s;--dl:-.3s', '--td:2.8s;--dl:-1.1s', '--td:3.5s;--dl:-1.9s',
                  '--td:3.0s;--dl:-.7s', '--td:3.8s;--dl:-1.5s']
    for (a, b), st in zip(rows, row_styles):
        tree_children.append(anim('q-fairy', [K[i] for i in range(a, b + 1)], st))
    # hanging star ornaments
    tree_children.append(anim('q-tw', [K[i] for i in range(990, 992)], '--td:3.1s;--dl:-1.2s'))
    tree_children.append(anim('q-tw', [K[i] for i in range(992, 994)], '--td:2.6s;--dl:-.6s'))
    # burning tree star (glow + ring + star + inner star)
    tree_children.append(anim('q-star', [K[i] for i in range(994, 998)], '--td:2.6s;--dl:-.5s'))
    # star sparkles
    tree_children.append(anim('q-twinkle', [K[i] for i in range(998, 1003)], '--td:3.8s;--dl:-1.1s'))
    # snowflake ornaments
    for (a, b), st in [((1003, 1005), '--td:4.2s;--dl:-.8s'),
                       ((1005, 1007), '--td:4.6s;--dl:-2.4s'),
                       ((1007, 1009), '--td:5.0s;--dl:-1.5s')]:
        tree_children.append(anim('q-tw', [K[i] for i in range(a, b)], st))
    scene_children.append(anim('q-medin', tree_children))

    # 2f) rest of scene; window halos glow, icicle rows shimmer in two halves
    halo_dl = {'1045': '-.4s', '1062': '-1.5s', '1079': '-2.3s'}
    i = 1009
    while i < 1373:
        if i == 1262:
            scene_children.append(anim('q-glow', [K[j] for j in range(1262, 1298)], '--td:4.8s;--dl:-1.1s'))
            scene_children.append(anim('q-glow', [K[j] for j in range(1298, 1332)], '--td:5.6s;--dl:-2.9s'))
            i = 1332
            continue
        el = K[i]
        if str(i) in halo_dl:
            el.set('class', 'q-anim q-halo')
            el.set('style', '--dl:%s;--td:2.9s' % halo_dl[str(i)])
        scene_children.append(el)
        i += 1

    # 2g) approved v7 frost overlay appended inside the scene (under text/chips)
    freeze_children = keep_frost
    scene_children.append(q('g', {'transform': 'translate(%d 40)' % ox}, [
        anim('q-freeze', freeze_children)
    ]))

    frame.append(anim('q-scene', scene_children))

    # 3) snow: drifting dust layers + falling crystal flakes
    snow_fill = '#F2FBFF' if dark else '#FFFFFF'
    snow_flake_cols = ['#F2FBFF', '#A5E4FF', '#4CC3F2', '#7C9CC4', '#F2FBFF', '#E8FAFF'] if dark else \
                      ['#FFFFFF', '#4FA9D6', '#2E8DB8', '#6FDCFF', '#FFFFFF', '#BEEBFF']
    snow_dots = []
    for layer, (seed, n, rmin, rmax, op0, op1, cls, dur) in enumerate([
            (4101 if dark else 4201, 26, 0.7, 1.4, 0.3, 0.68, 'q-snow-a', '11s'),
            (4102 if dark else 4202, 18, 1.1, 2.0, 0.26, 0.58, 'q-snow-b', '16s'),
            (4103 if dark else 4203, 10, 1.7, 2.8, 0.2, 0.46, 'q-snow-c', '24s'),
            (4104 if dark else 4204, 7, 2.2, 3.4, 0.14, 0.30, 'q-snow-d', '32s')]):
        rnd = mulberry(seed)
        dots = []
        for i in range(n):
            x = ox + 6 + rnd() * 828
            y = 44 + rnd() * 432
            r = rmin + rnd() * (rmax - rmin)
            op = op0 + rnd() * (op1 - op0)
            dots.append(q('circle', {'cx': fnum(x, 1), 'cy': fnum(y, 1), 'r': fnum(r, 2),
                                     'fill': snow_fill, 'opacity': fnum(op, 2)}))
            dots.append(q('circle', {'cx': fnum(x, 1), 'cy': fnum(y + 440, 1), 'r': fnum(r, 2),
                                     'fill': snow_fill, 'opacity': fnum(op, 2)}))
        dl = ['0s', '-6s', '-13s', '-22s'][layer]
        snow_dots.append(anim(cls, dots, '--dl:%s' % dl))
    # falling crystals
    flake_specs = [
        (ox + 16, 1.35, '11s', '-1.2s', 0),
        (ox + 474, 1.0, '14s', '-6.5s', 1),
        (ox + 576, 1.15, '12s', '-3.4s', 2),
        (ox + 650, 0.9, '17s', '-9.2s', 3),
        (ox + 720, 1.25, '15s', '-5.0s', 4),
        (ox + 824, 1.05, '13s', '-8.1s', 5),
        (ox + 96, 0.95, '12.5s', '-7.3s', 3),
        (ox + 340, 1.1, '16s', '-10.4s', 2),
        (ox + 436, 0.85, '13.5s', '-2.1s', 5),
        (ox + 790, 1.3, '18s', '-12.6s', 0),
    ]
    for (fx, sc, fd, dl, ci) in flake_specs:
        use = q('use', {'href': '#q-flk', 'transform': 'scale(%s)' % fnum(sc, 2),
                        'color': snow_flake_cols[ci], 'opacity': '.78'})
        snow_dots.append(q('g', {'transform': 'translate(%s 0)' % fnum(fx, 1)}, [
            anim('q-fall', [use], '--fd:%s;--dl:%s' % (fd, dl))
        ]))
    frame.append(q('g', {'id': 'q-snow'}, snow_dots))

    # 4) chips: each chip + its outlined label in one pop/float group
    chips_group = q('g', {'id': 'q-chips'})
    for k in range(19):
        s = CHIP_STARTS[k]
        e = CHIP_STARTS[k + 1] if k + 1 < 19 else CHIP_NEXT
        items = [K[i] for i in range(s, e)]
        items.append(T[7 + k])
        delay = 200 + k * 38
        ff = fnum(4.8 + (k % 5) * 0.4, 1) + 's'
        chips_group.append(anim('q-chip', items, '--d:%dms;--ff:%s' % (delay, ff)))
    frame.append(chips_group)

    # 4b) diagonal glint sweeps: one slanted gleam per chip row, staggered, clipped to pills
    for r, (idxs, gd) in enumerate(GLINT_ROWS):
        clip_d, band, gw = glint_row_geometry(ox, idxs)
        frame.append(q('g', {'clip-path': 'url(#q-glintclip-%d)' % r}, [
            anim('q-glint', [q('path', {'d': band, 'fill': 'url(#q-glint-g)'})],
                 '--gw:%dpx;--gd:%s' % (gw, gd))
        ]))

    # 5) header text (outlined): title + labels with staggered rise
    frame.append(anim('q-tin', [T[0]], '--d:240ms'))
    frame.append(anim('q-tin', [T[i] for i in range(1, 5)], '--d:330ms'))
    frame.append(anim('q-tin', [T[i] for i in range(5, 7)], '--d:410ms'))

    # ------------------------------------------------------------------ optimize
    # flatten defs: dedupe identical gradients, prune unused defs
    def canon(e):
        e2 = copy.deepcopy(e)
        e2.attrib.pop('id', None)
        return ET.tostring(e2, encoding='unicode')

    # dedupe gradients (only identical definitions, independent gradients)
    removed = {}
    seen = {}
    for d in list(defs):
        if d.tag not in (N + 'linearGradient', N + 'radialGradient'):
            continue
        key = canon(d)
        if key in seen:
            removed[d.get('id')] = seen[key]
            defs.remove(d)
        else:
            seen[key] = d.get('id')
    if removed:
        pat = re.compile(r'url\(#([^)]+)\)')
        for el in root.iter():
            for k, v in list(el.attrib.items()):
                if 'url(#' in v:
                    el.attrib[k] = pat.sub(lambda m: 'url(#%s)' % removed.get(m.group(1), m.group(1)), v)

    # prune defs iteratively
    def collect_refs():
        refs = set()
        pat = re.compile(r'url\(#([^)]+)\)')
        for el in root.iter():
            if el.tag == N + 'defs':
                continue
            for k, v in el.attrib.items():
                if k == 'id':
                    continue
                refs.update(pat.findall(v))
                if k == 'href' and v.startswith('#'):
                    refs.add(v[1:])
                if k == 'aria-labelledby':
                    refs.update(v.split())
        return refs

    changed = True
    while changed:
        changed = False
        refs = collect_refs()
        for d in list(defs):
            if d.tag == N + 'style':
                continue
            if d.get('id') not in refs:
                defs.remove(d)
                changed = True

    # round path data: integers for backdrop art, 2 decimals for protected detail
    num_re = re.compile(r'-?(?:\d+\.\d+|\d+|\.\d+)')
    def round_str(d, digits):
        def rnum(m):
            v = round(float(m.group(0)), digits)
            if v == 0:
                return '0'
            if v == int(v):
                return str(int(v))
            return ('%.*f' % (digits, v)).rstrip('0').rstrip('.')
        return num_re.sub(rnum, d)

    for el in root.iter():
        if el.tag == N + 'path' and 'd' in el.attrib:
            el.set('d', round_str(el.get('d'), int(el.attrib.get('data-keep', ROUND_DIGITS))))
    for el in root.iter():
        el.attrib.pop('data-keep', None)

    # serialize, inject CDATA style
    xml = ET.tostring(root, encoding='unicode', short_empty_elements=True)
    xml = xml.replace('<style>__QCSS__</style>', '<style><![CDATA[' + CSS + ']]></style>')
    if xml.startswith('<svg'):
        pass
    assert '<style><![CDATA[' in xml
    return xml


def count_nodes(xml):
    # animated nodes: elements with q-anim class or class containing q- animation hooks
    return len(re.findall(r'class="q-anim ', xml))


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    for theme in ('dark', 'light'):
        xml = build(theme)
        fn = os.path.join(OUT_DIR, 'techstack-%s-%s.svg' % (theme, VER))
        with open(fn, 'w', encoding='utf-8') as fh:
            fh.write(xml)
        # drop superseded versions so only the referenced file is shipped
        for name in os.listdir(OUT_DIR):
            m = re.fullmatch(r'techstack-%s-(v\d+)\.svg' % theme, name)
            if m and m.group(1) != VER:
                os.unlink(os.path.join(OUT_DIR, name))
        stats = {
            'bytes': len(xml.encode('utf-8')),
            'animated_nodes': count_nodes(xml),
            'animations_decl': len(re.findall(r'class="q-anim ([^"]+)"', xml)),
            'paths': len(re.findall(r'<path\b', xml)),
            'gradients': len(re.findall(r'<(?:linearGradient|radialGradient)\b', xml)),
            'stops': len(re.findall(r'<stop\b', xml)),
            'uses': len(re.findall(r'<use\b', xml)),
        }
        print(theme, stats, fn)
    readme = (
        '<div align="center">\n'
        '<picture><source media="(prefers-color-scheme: light)" srcset="assets/techstack-light-%s.svg">'
        '<img src="assets/techstack-dark-%s.svg" width="100%%" align="top" alt="%s"></picture>\n'
        '</div>\n'
    ) % (VER, VER, ALT.replace('"', '&quot;'))
    with open(os.path.join(ROOT, 'data', 'readme-techstack.html'), 'w', encoding='utf-8') as fh:
        fh.write(readme)
    print('wrote data/readme-techstack.html')


if __name__ == '__main__':
    main()
