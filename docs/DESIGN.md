# Qubert OS — Ice Station · Design System

## 1. Positioning

Qubert is a developer who builds bots, websites, automations, presentations and Word documents, and sets up AI models. The work runs on Linux: console utilities and system programs written on NixOS and CachyOS, in C#, C++, CSS, Java, Rust and Python. The profile is not a CV page. It is one working OS window, "Qubert OS", running on a quiet ice station. Each block is a window, widget or dock inside that window. Visitors read it the way they would scan a desktop: who this is, what runs here, what has shipped. The tone is calm and exact. Every claim matches something real or a placeholder.

**Tagline options**

| # | Tagline | Chars |
|---|---|---|
| A | Bots, web and automation. Built Linux-first. | 44 |
| B | Declarative setup, fast output. | 31 |
| C | From chat bot to slide deck — one workstation. | 46 |

**Chosen: A.** It names three concrete deliverables and the platform with no adjectives, so the grade is not inflated.
At 44 monospace characters it fits the 4.85 s typewriter at 110 ms per character inside a 528 px line.

---

## 2. Layout

### 2.1 README — 840 px, one OS window

Concept: all SVGs share the same flat `night-900` ground and draw one continuous 1 px outer frame at x = 0.5 and x = 839.5. The frame only has 28 px corners at the very top (titlebar) and the very bottom (footer). Stacked, they read as a single window. Inner windows never span the full width. Each row has its own width, offset and asymmetry. That is what separates this from a stack of full-width panels.

Seam rule: GitHub inserts a gap of about 4 px between inline images on separate lines (`<br>`). Every file is designed to tolerate a 0–6 px gap. No inner element comes closer than 24 px to a file's top or bottom edge, so a seam always reads as a hairline divider in both dark and light GitHub themes.

```
README.md · content width 840 · all images in one centered <p>, separated by <br>

  y      0                                                          840
  0     ╭────────────────────────────────────────────────────────────╮
        │ ● ● ●      QUBERT OS — ICE STATION      ▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪  │ titlebar.svg     840×56
  56    ├╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌ seam ≈4 ╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌┤
  60    │  ╭───────────────────────────────────────────────────────╮ │
        │  │ QUBERT@ICE-STATION: ~                                  │ │
        │  │                                          ╭─────────╮   │ │
        │  │ Qubert                                   │    ✻    │   │ │ hero.svg         840×420
        │  │ Developer · bots, web, automation        │  flake  │   │ │ window 792×372 r28
        │  │ Bots, web and automation. Built Linux-f█ ╰─────────╯   │ │
        │  │ LINUX-NATIVE · NIXOS · CACHYOS                         │ │
        │  │ [tux] [nix] [cachy]                                    │ │
        │  ╰───────────────────────────────────────────────────────╯ │
  480   ├╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌┤
  484   │  ╭ ABOUT ─────────────────────────╮  ╭ WHOAMI ───────────╮ │
        │  │ 76 words, Golos 14/20           │  │ ROLE  Developer   │ │ about.svg        840×288
        │  │ …                               │  │ OS    NixOS·Cachy │ │ 480×240 + 288×240
        │  ╰─────────────────────────────────╯  ╰───────────────────╯ │
  772   ├╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌┤
  776   │                         STACK                              │
        │            ╭──[■][■][■][■][■][■] │ [▲][▲][▲]──╮            │ stack.svg        840×160
        │            C# · C++ · CSS · JAVA · RUST · PYTHON | …       │ dock 520×72 r28
  936   ├╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌┤
  940   │ ╭ PROJECT 01 ──────────────╮ ┆ ╭ PROJECT 02 ──────────────╮ │ project-1.svg ┆ project-2.svg
        │ │ title / desc / stack    │ ┆ │                          │ │ 416×184 each, linked
  1124  ├╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌┤
  1128  │ ╭ PROJECT 03 ──────────────╮ ┆ ╭ PROJECT 04 ──────────────╮ │ project-3.svg ┆ project-4.svg
  1312  ├╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌┤
  1316  │  ╭ SYSTEM MONITOR ───────────────────────────────────────╮ │
        │  │ [COMMITS] [STARS] [REPOS] [FOLLOWERS] │ TOP LANGUAGES ▮▮▮▮ │ │ monitor.svg      840×220
        │  │ ▁▂▃▅▂▁▃▆▂… 52 WEEKS                                    │ │ window 792×172
  1536  ├╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌┤
  1540  │      ╭ TOOLS ──────────────────────────────────────────╮    │
        │      │ AI   (ANTIGRAVITY)(OPENCODE)(GEMINI 4 NEON)(…)  │    │ tools.svg        840×152
        │      │ DEV  (GIT)(GITHUB ACTIONS)(FIGMA)(BLENDER)(…)   │    │ panel 712×104
  1692  ├╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌┤
  1696  │   *    .     *       .        *                 🎅64       │
        │▲▲▼▲▲▼▲▲▲▼▲▲▼▲▲▲▼▲ ice shelf ▲▲▼▲▲▲▼▲▲▼▲▲▲▼▲▲▼▲▲▲▼▲▲▲▼▲▲▼▲▲▲│ footer.svg       840×200
        │ ☃32 QUBERT OS                         {{BUILD_DATE}}   EN │ taskbar 48
  1896  ╰────────────────────────────────────────────────────────────╯
  1912    GitHub · Telegram · Email · Site        (markdown text links, 24)
  1936    total ≈ 1936 px (images 1872 + seams 28 + links row 36)
```

**Panel specs (README).** All coordinates are local to the file. All windows use Glass §4 unless marked otherwise.

| File | Size | Contents and geometry |
|---|---|---|
| titlebar | 840×56 | Top corners r28. Traffic lights: 3 circles Ø12 at x 24/44/64, y 28. Colours: close `moroz`, minimize `ice-300`, zoom `cyan-400`, each with a 1px `night-900` inner ring. Title: label style, `frost`, centered at x 420. Garland: 16 pixel bulbs 6×6, x 520–808, step 18, hung on a 1px `frost` 40% wire with 4 px sag. Bottom hairline `rgba(76,195,242,.18)`. |
| hero | 840×420 | Window x24 y24 792×372 r28. Header bar 40 tall with a label at x56. Content padding 32. Left column 544 wide. Name baseline y 136 (Unbounded 61/64, `snow`). Role y 152–184 (Golos 20/32, `frost`). Tagline y 208–236 (JetBrains Mono 500 20/28, `ice-300`, 528 px max). Cursor block 12×22 `ice-300`. Third line y 268 (label, `frost`). Platform icons 24×24 at y 308, gap 16. Right: glass disc Ø200 centered at (688, 210) holding the NixOS-form flake 160×160, `ice-300` 2px strokes. |
| about | 840×288 | ABOUT window x24 y24 480×240 r20: label at y 48, text block 416 wide from y 72, Golos 14/20 `snow`, max 9 lines. WHOAMI widget x528 y24 288×240 r20: 4 rows, 48 apart, key in label style `frost`, value Golos 14/20 `snow`. |
| stack | 840×160 | Label "STACK" centered at y 32. Dock x160 y48 520×72 r28, padding 16. 6 language tiles 40×40 r12 (`night-700` fill, 16px icon centered), gap 8. Divider 1px `frost` 30%, 16 px margins. 3 OS tiles 48×48 r12 (24px icon). Caption row at y 136, label style `frost`. |
| project-N | 416×184 | Window x16 y16 384×152 r20 (left card draws the outer frame line at x 0.5, right card at x 415.5). Header 32: label "PROJECT 0N" `frost` + title text in the header right? No: header holds the label only. Title Unbounded 20/28 `snow` at y 64. Description Golos 14/20 `frost`, 2 lines, max 96 chars. Stack chips: label style in pills h24 r999 at y 128. "OPEN ↗" label `ice-500` aligned right at y 136. |
| activity | 840×480 | Winter frosted liquid-glass activity card v6 (Banner v9.22–v9.23): outer full-card rounded clip r30 + double outer rim, deeper inset — window x33 y32 774×410 r34, 24 px content safe area (57..783 × 60..418). Multi-layer glass, double rims, gloss, droplets, thicker snow cap with ice crust/rime, 28 icicles, frost veil and corner frost branches. Header: icon badge (84,86.5), title `GitHub activity` Unbounded 600 33 px at x115, status pill `UPDATED 29.12.2026` right-aligned to x783. 2×2 rounder glass metric tiles 172×100 r26 at (57,124)/(241,124)/(57,236)/(241,236): value + label `Stars earned`, `Contributions this year`, `Public repos`, `Followers`. Right calendar panel x427–783 y124–338 r28 (`Last 21 days`, `13 DEC — 2 JAN`): weekday row S M T W T F S, 3×7 tiles 41×39 r14 (levels L0–L4, today outline, future dashed). Bottom language panel: segmented bar 726×16 r8 at x57 y374.5 and one-line legend to x783 (Rust 43%, TypeScript 31%, MDX 20%, QML 3%, JavaScript 2%, Other 1%). Seasonal decor: frosted bulbs on garland, hanging glass ornaments, bells, candles, tree stars, compact gift/pine/snowman/holly clusters below the window, dense snow, ice-crystal diamonds and swirls. 53 `<a>` hit zones per theme (banner, tiles, days, segments, legends, decor); in `docs/activity.html` they are HTML overlay anchors for htmlpreview compatibility. All type outlined from `tools/activity/` build (Unbounded 600, Golos Text, JetBrains Mono). |
| tools | 840×152 | Panel x64 y24 712×104 r20. Row label 40 wide ("AI" / "DEV"). Chips h32 r999, padding 12, label style `snow` on `night-700`, gap 8. Rows at y 40 and y 80. |
| footer | 840×200 | Bottom corners r28. Ice shelf: jagged polygon y 88–152, `night-700` fill, 2px `ice-300` top edge, icicles 4–12 px. Moroz 64×64 sits on the shelf at x 712 y 40. Taskbar y 152–200 `night-800`: snowman 32×32 at x 16 y 160, pixel text "QUBERT OS" (5×7 ×2), `{{BUILD_DATE}}` and "EN"/"RU" right-aligned at x 808. |

Language variants: hero, about and project-1…4 ship as `-en` and `-ru` files. titlebar, stack, tools, footer and activity are shared. Pixel text is Latin and digits only.

### 2.2 Site — home page

Grid: container 1120, 12 columns of 71.33, gutter 24. Section padding 96 desktop / 64 mobile.
Spans: 3 cols = 262, 4 = 357, 5 = 453, 6 = 548, 7 = 643.

```
DESKTOP ≥1200 (viewport 1440)
┌──────────────────────────────────────────────────────────────────────┐
│            ╭ nav 1120×56 r999 · fixed top 16 ────────────────────╮   │
│            │ ☃ QUBERT     About Services Stack Projects Contacts  EN|RU│
│            ╰─────────────────────────────────────────────────────╯   │
│ HERO  min-height 760 · snow canvas behind full section               │
│   cols 1–7 (643)                       cols 8–12 (453)               │
│   QUBERT@ICE-STATION: ~                ╭ glass window 453×420 r28 ╮ │
│   Qubert                 61/64         │      ✻  flake 200        │ │
│   Developer · bots…      20/32         │   [tux] [nix] [cachy]    │ │
│   Bots, web and auto█    mono 20/28    ╰──────────────────────────╯ │
│   LINUX-NATIVE · NIXOS · CACHYOS                                     │
│   [ View projects ]  [ Contact ]       buttons h48 r999              │
├──────────────────────────────────────────────────────────────────────┤
│ ABOUT  cols 1–5: Sculta render 453×453 r28 │ cols 6–12: heading 39,   │
│                                            │ body 16/24, pull line 25 │
├──────────────────────────────────────────────────────────────────────┤
│ SERVICES  heading                                                    │
│ [262×200][262×200][262×200][262×200]      row 1: 4 × 3 cols          │
│ [357×200      ][357×200      ][357×200      ]  row 2: 3 × 4 cols     │
├──────────────────────────────────────────────────────────────────────┤
│ STACK  dock 760×88 centered · AI + DEV chip rows below, 2 × h32      │
├──────────────────────────────────────────────────────────────────────┤
│ PROJECTS  [548×320 window][548×320 window]                           │
│           [548×320 window][548×320 window]                           │
├──────────────────────────────────────────────────────────────────────┤
│ CONTACTS  window cols 3–10 (738×280): 4 rows h56                     │
├──────────────────────────────────────────────────────────────────────┤
│ FOOTER  ice shelf 120 + Moroz 64 (2× = 128 rendered) + taskbar 48    │
└──────────────────────────────────────────────────────────────────────┘

MOBILE <768 (viewport 390 · margins 16 · content 358 · 4 cols · gutter 16)
┌──────────────────────────────┐
│ ╭ nav 358×48 r999 ─────────╮ │  ☃ QUBERT ·········· EN|RU [≡]
│ ╰──────────────────────────╯ │
│ HERO  pad 64                 │
│ Qubert            39/48      │
│ role              16/24      │
│ tagline█          mono 16/24 │  (wraps to 2 lines, typewriter off)
│ LINUX-NATIVE · NIXOS · CACHY │
│ [ View projects ]  h48 full  │
│ [ Contact ]        h48 full  │
│ ╭ glass 358×280 r20 ───────╮ │
│ ╰──────────────────────────╯ │
│ ABOUT render 358×358, text   │
│ SERVICES 7 × card 358×auto   │
│ STACK dock wraps 2 rows      │
│ PROJECTS 4 × 358×280         │
│ CONTACTS 4 rows h56          │
│ FOOTER shelf 80 + taskbar 48 │
└──────────────────────────────┘
TABLET 768–1199: 8 cols, gutter 24, margins 32; hero stacks; services 2-up; projects 2-up.
```

---

## 3. Tokens

### 3.1 Colour (contrast measured on night-900)

| Token | Hex | Role | Contrast |
|---|---|---|---|
| night-900 | #060B18 | Page and README ground | — |
| night-800 | #0B1226 | Window body fallback, taskbar | — |
| night-700 | #121C33 | Tiles, chips, tracks, ice shelf | — |
| snow | #F2FBFF | Primary text, headings | 18.7:1 (≈16.3:1 on night-700) |
| frost | #7C9CC4 | Secondary text, labels, captions | 6.9:1 (≈6.0:1 on night-700) |
| ice-300 | #A5E4FF | Tagline, emblem strokes, key accents | 14.2:1 |
| ice-500 | #4CC3F2 | Links, buttons, bars, interactive | 9.7:1 |
| cyan-400 | #22D3EE | Focus ring, glow, glints | ≈10.8:1 (computed) |
| moroz | #E4572E | Moroz's coat, close light, garland colour 4 | ≈5.3:1 (computed). Use only at ≥24 px or as non-text graphics. Max 5% of any composition. |

Ground gradient (site and README): night-900 flat, plus a radial `night-700` at 40% opacity (radius 60% of the width) behind the main window of each file or section.

### 3.2 Typography

| Role | Face | Weight | Size/line | Tracking | Case |
|---|---|---|---|---|---|
| display-xl | Unbounded | 600 | 61/64 | −0.02em | Sentence |
| display-l | Unbounded | 600 | 49/56 | −0.02em | Sentence |
| h1 | Unbounded | 600 | 39/48 | −0.02em | Sentence |
| h2 | Unbounded | 600 | 31/40 | −0.02em | Sentence |
| h3 | Unbounded | 600 | 25/32 | −0.02em | Sentence |
| title-s | Unbounded | 600 | 20/28 | −0.02em | Sentence |
| lead | Golos Text | 400 | 20/32 | 0 | Sentence |
| body | Golos Text | 400 | 16/24 | 0 | Sentence |
| body-strong | Golos Text | 500 | 16/24 | 0 | Sentence |
| small | Golos Text | 400 | 14/20 | 0 | Sentence |
| mono-type | JetBrains Mono | 500 | 20/28 (16/24 mobile) | 0 | As written |
| label | JetBrains Mono | 500 | 12/16 | 0.08em | UPPERCASE |
| pixel | Qubert 5×7 bitmap | — | 7 px cap, ×2 = 14 | 1 px gap | UPPERCASE |

- Mobile: display-xl → 39/48; h1 → 31/40; h2 → 25/32.
- README: every glyph is converted to outlines, pre-scaled to final px, with coordinates at 1 decimal. Each unique glyph is defined once in `<defs>` and placed with `<use>`. No `<text>` and no font files.
- Forbidden faces: Inter, Poppins, Montserrat, Space Grotesk, Roboto, Manrope, Playfair, Open Sans.

### 3.3 Spacing, radii, borders

- Spacing (8-grid): 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96.
- Radii: 8 = buttons-s, inputs. 12 = tiles, icon tiles. 20 = windows, cards. 28 = hero window, README outer corners, dock. 999 = pills, chips, nav, buttons.
- Border: always 1px. Glass edge per §4. Solid divider `rgba(124,156,196,.30)` (frost 30%).

### 3.4 Elevation

| Token | Value | Use |
|---|---|---|
| shadow-glass | 0 24px 60px rgba(0,0,0,.45) | Every glass window |
| shadow-chip | 0 8px 24px rgba(0,0,0,.35) | Hovered chips and buttons (site only) |
| glow-inner | inset 0 0 24px rgba(34,211,238,.12) | Glass L3 |
| focus | 2px solid cyan-400, offset 2px | All focusable elements |

---

## 4. Glass (Liquid Glass, ice tint)

Three layers, always in this order, bottom to top:

| Layer | Spec |
|---|---|
| L1 Body | Fill `rgba(165,228,255,.06)`. Backdrop blur 18 px (nav, chips), 20 px (cards), 24 px (hero window). Saturate 160%. Monochrome noise at 3% opacity, 128×128 tile. |
| L2 Edge | 1px inset stroke as a vertical gradient: 0% `rgba(242,251,255,.35)` → 40% transparent → 60% transparent → 100% `rgba(76,195,242,.18)`. Specular: a 160 px wide band (transparent → `rgba(242,251,255,.9)` → transparent) clipped to the top 1.5 px of the edge, sweeping every 7 s (MOTION §2). |
| L3 Depth | Inner glow `inset 0 0 24px rgba(34,211,238,.12)`. Drop shadow `0 24px 60px rgba(0,0,0,.45)`. |

**Site fallback chain**

1. **WebGL2 refraction.** Applies only to the hero window and the nav (max 2 canvases). Displacement lives in a 16 px edge band: 6 px offset at the edge, 0 at the inner end of the band. RGB split of 0.5 px (R out, B in). Center stays undistorted.
   Use it only when WebGL2 is present, `navigator.deviceMemory ≥ 4` (or unknown), there is no reduced-transparency preference, and measured fps stays ≥ 50.
2. **backdrop-filter.** L1–L3 as specified, without refraction. This is also the default for cards and chips.
3. **Solid.** Fill `rgba(11,18,38,.94)` (night-800 at 94%) with no blur. Keep L2 edge and L3 shadow.
   Use it when backdrop-filter is unsupported or `prefers-reduced-transparency: reduce` is set.

**README glass (SVG).** No backdrop exists in SVG, so it is faked statically:

- L1: a pre-blurred copy of the static ground under the window (feGaussianBlur stdDeviation 10, feColorMatrix saturate 1.6), plus the fill rgba and a feTurbulence noise rect (baseFrequency .9, numOctaves 2) at opacity .03.
- L2: gradient stroke.
- L3: a blurred 8 px stroke of glow colour clipped inside, plus feDropShadow dy 24, stdDeviation 30, opacity .45.
- Animated snow is never inside a filtered group.

---

## 5. Pixel layer

- **Grids:** 16×16 language icons, 24×24 platform icons, 32×32 snowman, 64×64 Moroz, 5×7 font. Render at integer scale only (×1, ×2). In SVG: integer coordinates, `shape-rendering: crispEdges`, merged rect runs as one path per colour. On the site: `image-rendering: pixelated`.
- **No anti-aliasing:** no half-pixels, no gradients, no alpha below 100% inside a sprite, no rotation except 90° steps.
- **Outline:** 1 px `night-900`, never black. Light comes from the top-left: a 1 px `snow` or `cyan-400` glint on top-left edges, `frost` shade on bottom-right.

**Sprite palette (indexed, tokens only)**

| Idx | Token | Use |
|---|---|---|
| 0 | transparent | — |
| 1 | night-900 | Outline, eyes, buttons |
| 2 | night-700 | Cast shadow |
| 3 | frost | Shade on snow and beard |
| 4 | ice-500 | Scarf, staff, mid-tones |
| 5 | ice-300 | Moroz face (ice-born station Moroz), highlights |
| 6 | snow | Snow body, beard, coat trim |
| 7 | cyan-400 | Glint (1–2 px), staff flake |
| 8 | moroz | Snowman nose (2 px), Moroz coat and hat, cheeks (1 px each) |

- **Snowman 32×32:** 3 stacked balls (Ø 10 / 12 / 14), `ice-500` scarf (2 rows), `moroz` nose 2×1, eyes 1×2 each. He sits at the left of the taskbar as the start button.
- **Moroz 64×64:** coat about 30% of the sprite, `snow` trim 2 px, beard 18 px tall, staff topped with a 7×7 NixOS-form flake in `cyan-400`.
- **Snowflake (NixOS form):** 6 rays at 60° with a hexagon hub. Ray length 3 units, hub = a hexagon of side 1 unit, ray tips forked at 1 unit. Sizes 6 / 10 / 14 px in motion, 160 px emblem. Strokes, never filled blobs.

---

## 6. 3D asset (Sculta render)

| Where | Output | Budget |
|---|---|---|
| OG / social preview | 1280×640 PNG (GitHub repo social preview) + 1200×630 crop for the site `og:image` | ≤ 300 KB each |
| Site About block | 912×912 (2× of 456) AVIF + WebP fallback, shown at 453×453 r28 | AVIF ≤ 100 KB, WebP ≤ 140 KB |
| README | Not used (budget) | — |

- **Scene:** a small hexagonal ice station module with a glass dome, a NixOS-form flake antenna, and the snowman (voxel version of the 32 px sprite) beside it on a snow plane. Isometric camera at 35°.
- **Palette lock:**
  - Ground `night-900`, snow `snow`, ice `ice-300` subsurface, glass `ice-500` transmission tint, emission `cyan-400` only on the antenna.
  - `moroz` only on the snowman's nose and scarf tip, ≤ 5% of pixels.
  - Lights: key `#A5E4FF`, rim `#22D3EE`. No warm light.
- **Post:** bloom ≤ 0.3, grain 3%, no text in the render. All copy is overlaid in HTML.

---

## 7. Iconography

Simplified glyphs built from tokens. They are not copies of official logos.
Languages are 16×16, 2 colours + outline, on a 40×40 `night-700` tile.
Platforms are 24×24, 3 colours + outline, on a 48×48 tile.

| Icon | Grid | Drawing |
|---|---|---|
| C# | 16 | Open "C" ring 10 px, `ice-300`; 4×4 "#" lattice at the right, `ice-500` |
| C++ | 16 | Open "C" ring 10 px, `ice-300`; two 3×3 plus signs stacked at the right, `ice-500` |
| CSS | 16 | Pair of curly braces "{ }" 12 px tall, `ice-500`, with a 2×2 `cyan-400` dot between them |
| Java | 16 | Cup 8×6, `ice-300`, with handle; two 1 px wavy steam lines, `frost` |
| Rust | 16 | 8-tooth gear ring 12 px, `ice-500`, with a pixel "R" inside, `snow` |
| Python | 16 | Two rounded 6×6 squares offset diagonally, overlapping 2 px: `ice-300` top-left, `ice-500` bottom-right, 1 px eye each |
| Linux (Tux) | 24 | Penguin silhouette: `night-900` back, `snow` belly oval, `ice-300` beak and feet (no orange) |
| NixOS | 24 | NixOS-form flake: 6 rays plus hexagon hub, alternating `ice-300` / `ice-500` rays |
| CachyOS | 24 | Open "C" arc 270°, `cyan-400`, with 3 trailing square particles of 3 / 2 / 1 px, `ice-300` |

---

## 8. Anti-patterns

1. Full-width panels with their own borders and radii stacked one under another.
2. Copying another profile's titlebar layout, typeface or block order.
3. Any forbidden face, or live `<text>` and webfonts inside README SVGs.
4. `moroz` used for text under 24 px, for UI states, or on more than 5% of an area.
5. Pure black (#000) or pure white (#FFF) anywhere.
6. Anti-aliased, rotated or alpha-blended pixel sprites, or non-integer scale.
7. Glass with no edge highlight or no shadow (flat frosted rectangles), or blur above 24 px.
8. Animating blur, filters, width/height, x/y, top/left, or `transition: all`.
9. Adjectives instead of facts ("passionate", "expert", "any task", "senior").
10. Official logos reproduced, or external images, scripts and fonts inside SVGs.

---

## Done when…

- [ ] Each of the 8 README files and 4 project cards can be drawn from §2.1 Panel specs alone, with the total height between 1600 and 2000 px.
- [ ] Every colour, size, radius and shadow used in a mockup is a token in §3, and every text pair meets its listed contrast.
- [ ] Glass is built from exactly 3 layers, with the 3-step site fallback and the static SVG variant.
- [ ] All 9 icons and both sprites use only the §5 palette at integer scale, with no anti-aliasing.
- [ ] No item from the 10 anti-patterns appears in any mockup.

---

## Appendix — Banner v2 (implemented, supersedes the hero spec above)

The profile hero is now the **Frozen-glass OS window**, generated by `tools/build-hero.mjs` into `assets/hero-{dark,light}.svg` (each ≤ 70 KB, 840×420) plus linked button images `assets/btn-{projects,contact}-{dark,light}.svg` (≤ 1.5 KB each) for README use.

- **Frame:** 1 px outer frame (`frameTop` → `frameBottom`), 20 px radius, 28 px titlebar strip with three glass dots (moroz / ice-500 / cyan-400), no title text. Vector frost grows from the four corners (`#q-frost`, reusable group).
- **Text column (left, x = 56, 8 px rhythm):**
  - `QUBERT` — pixel font scale 8 (56 px cap height), `snow`, on a glass name plate 312×80 r12 at (44, 56): gradient tint, top hairline, sheen polygon, inner glow.
  - `FULL-STACK DEVELOPER` — scale 3 (21 px), `ice-300` (dark) / `night-900` (light), y 152.
  - `SENIOR C# / RUST / C++ / PYTHON` — scale 2, `frost` / `night-700`, y 181.
  - Typed block (scale 3, y 219 and 247): `WEBSITES, BOTS` / `AND AUTOMATIONS.`; 30 characters, 6 px grid per char at scale 3, 4.85 s total from t = 600 ms.
  - `I USE NIXOS / CACHYOS FOR SPEED` — scale 2, `ice-500` / `night-700`, y 284.
  - Glass buttons at y 322, height 44: `VIEW PROJECTS` 196×44 at x 56, `CONTACT` 128×44 at x 268 (gap 16). Real `<a href>` links inside the SVG. For GitHub README (where `<img>` blocks inner links) buttons are exported as separate SVGs wrapped in `<a>`.
- **Right illustration (center x 668, y 190):** NixOS snowflake path (Simple Icons, CC0) scaled to 280 px, fill gradient `ice-300`→`ice-500` (light: `night-700`→`ice-500`), opacity .82, rotates 360° / 48 s. Halo radial Ø268 behind it.
- **Avatar:** GitHub avatar of `qubertuwu` (460×460 PNG source `assets/avatar-src.png`, optimized `assets/avatar.webp` ≈ 24 KB, embedded base64 in both hero files). Squircle 168×168 r32 at (584, 106), clipped; glass bezel 176×176 r36 (2 px gradient ring, fill `ice-300` .10 dark / white .55 light), drop shadow y+6, top-left sheen, frost on opposite corners. Floats ±5 px / 7 s.
- **Pixel fireplace (64×64 at x 704, y 320):** 16×16 base matrix scale 4 (night-900 outline, night-700 body, frost + ice-300 mantel trim, firebox opening), 3 flame frames 10×8 scale 4 (moroz, 2 snow core pixels) cycling every 0.6 s, 2 rising embers (moroz 4×4), warm radial glow r 92 (moroz .20 → 0), 2 logs in frost.
- **Ambient:** 10 custom 6-fold crystal snowflakes (far 4×8 px .35, mid 3×12 px .60, near 3×18 px .90), 4 twinkling diamonds `cyan-400`, aurora radial drift (±24 px / 40 s), specular band 160 px along the top edge every 7 s, 12/6 px snow pixel palette unchanged.
- **Light theme:** background `snow`, secondary text `night-700`, accents `night-900` / `ice-500`; all contrast ≥ 4.5:1. Fireplace and avatar identical except glow/alpha.

**Budgets:** hero 66.3 KB (limit 100), buttons 1.0–1.5 KB (limit 8), CSS animated nodes 51 (limit 60), no `<script>`, no external resources (only `<a href>` navigation), all colour values from `data/tokens.json`.


---

## Appendix — Banner v3 (implemented, supersedes Banner v2)

Borderless frozen-glass card, generated by `tools/build-hero.mjs` into `assets/hero-{dark,light}.svg` (840×420, ~82 KB, 45 animated nodes) and clickable button images `assets/btn-{projects,contact}-{dark,light}.svg` (4–6.5 KB).

- **No window frame, no titlebar, no fireplace, no squircle.** The card is a single rounded panel (rx 28) with a top-to-bottom edge gradient; frost is a soft edge mist (radial corner blooms + top/bottom gradients) and 24 fine ice-dust specks, not branchy corners.
- **Typography (no pixel font in the banner):** name `Qbert` — Cormorant Garamond SemiBold Italic 112 px, `snow` / `night-900`; role `FULL-STACK DEVELOPER` — Golos Text SemiBold 21 px, tracking 1.1, `ice-300` / `night-700`; titles `SENIOR C# · RUST · C++ · PYTHON` — JetBrains Mono Medium 12 px, tracking 0.8, `frost` / `night-700`; typed tagline `Websites, bots` / `and automations.` — Cormorant Garamond Italic 38 px, tracking 0.2; NixOS line `I use NixOS · CachyOS for speed` — JetBrains Mono Medium 12 px, `ice-500` dark / `night-700` light; button labels — Golos Text SemiBold 13 px, tracking 1.2.
- **Fonts as paths:** source variable TTFs in `assets/fonts/` with OFL licences; `tools/shape-texts.py` (fonttools + uharfbuzz, kerning on, ligatures off) writes shaped outlines, advances, cluster positions and char boundaries into `data/text-shapes.json` (commit). `data/banner-copy.json` holds the strings; `build-hero.mjs` emits one `<path>` per unique glyph in `<defs>` and `<use>` instances — no `<text>`, no external fonts.
- **Layout (optical left edge x = 64, 8 px rhythm):** name plate (40, 24) 278×112 rx 32; name baseline 122; role 178; titles 204; typed baselines 256 and 296; NixOS 330; buttons y 348 h 44 (`VIEW PROJECTS` 168 px, `CONTACT` 117 px, gap 14). All lines share the same optical left edge (per-glyph left bearing compensated).
- **Liquid glass:** name plate uses 3 layers — translucent gradient tint, gradient edge + inner hairline, sheen highlights + 9 s sweeping glint (`q-plate-sweep`). Buttons: 1.5 px gradient rim, inner hairline, top specular line, curved sheen, shadow; real `<a href>` links inside the hero SVG; standalone images for README (`<img>` blocks inner links). Avatars ring: 1.6 px gradient ring, inner hairline, top-left specular arc, bottom-right accent arc.
- **Right column:** round avatar Ø200, center (664, 210), 360 px WebP embedded base64 (12 KB), glass ring Ø218, subtle float ±5 px / 7 s; NixOS snowflake (Simple Icons path, CC0) 276 px behind it, gradient `ice-300`→`ice-500` (light: `night-700`→`ice-500`), rotates 48 s; halo Ø312 breathing 8 s.
- **Cursor:** 2×28 px rounded bar, 4 px gap after the last glyph, proportional x from shaped advances.


---

## Appendix — Banner v4 (implemented, supersedes Banner v3)

- **Copy (`data/banner-copy.json`):** name `Qbert` (Cormorant Garamond SemiBold Italic 112 px); role `FULL-STACK DEVELOPER` in the same display serif (36 px, tracking 0.5, `ice-300` dark / `night-700` light); typed tagline `Any whim —` / `for the right price.` (Cormorant 38 px, 26 chars, 4.85 s); `I use NixOS · CachyOS for speed` (JetBrains Mono 12 px, `ice-500`). The `SENIOR …` line is removed.
- **Language chips:** `C#`, `Rust`, `C++`, `Python`, `Java` as glass pills (30 px tall, 13 px Golos SemiBold, rx 15) in the bottom strip, each linking to `github.com/qubertuwu?tab=repositories&language=…` (`c%23`, `rust`, `c%2B%2B`, `python`, `java`).
- **Layout:** full figure 840×420 (rx 28); bottom control strip is 84 px tall (y 336–420): CTA buttons y 358 (height 44; `VIEW PROJECTS` 168 px, `CONTACT` 117 px, gap 14) then chips starting x 411 with 8 px gaps. Left optical edge x = 64; name plate (40, 24) 278×112 rx 32.
- **Right column:** round avatar Ø200 (image 184) centered (600, 190) in a glass ring Ø218, floating ±5 px / 7 s; main NixOS snowflake 240 px behind it (48 s spin); second NixOS snowflake 68 px at (756, 292) (36 s reverse spin); halo r 148 breathing 8 s.
- **Frost filigree:** `mandala()` produces lace rosettes (concentric rings, 8/6-petal petals, scalloped outer arc, beads) in `ice-300` @ 0.5 opacity dark / `ice-500` @ 0.62 light: 8-petal r 34 at (782, 66), 6-petal r 21 at (816, 228), r 13 at (742, 360), r 10 at (706, 44); curved stems, 7 diamond sparkles. Soft edge mist, 27 dust specks and 10 snowflakes retained.
- **Clickable buttons “inside” the banner:** `hero-{dark,light}.svg` are complete figures with 7 real `<a href>` links. GitHub renders README SVGs via `<img>`, which blocks inner links, so the README uses the metawka pattern: `assets/hero-top-{dark,light}.svg` (840×336, full artwork incl. title/avatar/ornaments, wrapped in a link to repositories) plus one seamless 84 px strip built from per-segment tiles `assets/strip-<segment>-{dark,light}.svg` (bg/gap tiles decorative; projects, contact, chip-csharp, chip-rust, chip-cpp, chip-python, chip-java wrapped in `<a>`). Tiles repeat the same full-figure SVG background (`bgContent`) with identical coordinates/viewBox, opaque base fill, and `align="top"` + `<br>` so rows meet with zero gap. HTML block is generated into `README.md` and `data/readme-banner.html` by `tools/build-hero.mjs`.
- **Budgets:** hero ≤ 98.9 KB (full), hero-top ≤ 88.7 KB, tiles 3.6–8.1 KB (CSS/code removed from tiles), 50 CSS-animated nodes in the full figure, valid XML, no scripts, no external resources except the GitHub links. Text outlines use 2-decimal coordinates to stay inside the budget; avatar WebP 280 px / 8.3 KB base64-embedded.


---

## Appendix — Banner v5 (implemented, supersedes Banner v4)

- **One typeface everywhere — Golos Text SemiBold (OFL), wght 600.** The v3 role face is restored as the single banner font: name `Qbert` 96 px (`snow` / `night-900`), role `FULL-STACK DEVELOPER` 30 px tracking 0.6 (`ice-300` / `night-700`), typed tagline `Any whim —` / `for the right price.` 34 px tracking 0.2, NixOS line `I use NixOS · CachyOS for speed` 13 px tracking 0.4 (`ice-500` / `night-700`), buttons and chips 13 px tracking 1.2. Cormorant Garamond and JetBrains Mono were removed from `assets/fonts/` and from `tools/shape-texts.py`; `data/text-shapes.json` now stores Golos shapes with per-string `lsb` (first-glyph left side bearing) so every line sits on the optical x = 64 edge.
- **Layout rescaled for the new widths:** name plate (40, 24) 313×112 rx 32, name baseline 114; role baseline 180; typed baselines 256 / 296; NixOS 326; full figure still 840×420 rx 28. Bottom strip unchanged: buttons y 358 h 44 (`VIEW PROJECTS` 168, `CONTACT` 117, gap 14); chips `C#` `Rust` `C++` `Python` `Java` 30 px tall, y 363, starting x 411 with 8 px gaps (56 px further right than v4's 13 px font / tracking bookkeeping).
- **Spinning language badges around the right column:** five 36 px glass discs with a 20 px Simple Icons glyph (CC0) filled with the `q-bigflake` gradient, each rotating at its own speed/phase/direction: C# (468, 104) 24 s, Rust (728, 78) 34 s delay −11 s, C++ (790, 196) 27 s reverse delay −7 s, Python (700, 312) 30 s reverse delay −17 s, Java (486, 304) 22 s delay −5 s. Second NixOS snowflake moved to (792, 292); lace mandalas repositioned to r 32 (780, 56), r 13 (820, 146), r 11 (520, 40), r 11 (640, 318) with matching stems/diamonds so nothing collides with the badges.
- **More snow:** 16 flakes (8 far 8 px fall-only, 4 mid 12 px fall+sway, 4 near 18 px fall+sway+spin) instead of 10; one twinkle converted to a static sparkle to keep the animated-node budget under 60 (59 in the full hero, 52 in the card).
- **README layout made GitHub-proof:** strip tiles and `hero-top` are gone. GitHub's README column is ~823 px at 1280 px viewport, which downscaled the 840 px tiles differently from the full-width strip and caused wrapping and a seam. The README now uses `assets/hero-card-{dark,light}.svg` (840×336, same artwork without the control strip, all four corners rx 28, wrapped in a link to repositories) followed by a centered `<p align="center">` row of seven standalone clickable pills `assets/pill-{projects,contact,csharp,rust,cpp,python,java}-{dark,light}.svg` (46 px tall, 2.2–5.4 KB each) separated by `&nbsp;&nbsp;` — total row width 629 px, fits the column without wrapping and links survive because each pill is its own `<a><picture>…</picture></a>`. `assets/hero-{dark,light}.svg` (840×420) keeps all 7 buttons inside the figure with real `<a href>` links for direct/site use. Block generated by `tools/build-hero.mjs` into `README.md` and `data/readme-banner.html`.
- **Budgets:** hero 84.3 KB (≤100 KB), hero-card 74.0 KB, pills 2.2–5.4 KB (14 SVG assets, ~350 KB total), 59 animated nodes (≤60), XML valid, no scripts/external resources, 7 `<a href>` in the full hero and 8 links in the README block. Avatar remains 280 px WebP 8.3 KB base64.


---

## Appendix — Banner v6 (implemented, supersedes Banner v5)

Redesigned as a **frozen window**: the full 840×420 figure is one piece of iced glass with frost growing inward from the frame, a snow rim on the top edge, and the controls living inside the artwork as a liquid-glass dock. Generator: `tools/build-hero.mjs` (procedural frost, no filters, no external images except the embedded avatar).

- **Canvas & split:** 840×420, rx 28, optical left edge x = 52. The figure is split horizontally at y = 336: `assets/hero-card-{dark,light}.svg` is the 840×336 top crop (rounded top corners, straight bottom edge), and the 84 px dock strip is exported as nine static crops `assets/strip-{bg-a,projects,contact,csharp,rust,cpp,python,java,bg-b}-{dark,light}.svg` (same artwork coordinates via `viewBox="x0 336 w 84"`, border drawn in full coordinates and clipped per tile). `assets/hero-{dark,light}.svg` renders both halves as one image.
- **Old v5 parts removed:** 5 spinning language discs, second large NixOS snowflakes, lace mandalas, name sticker plate, `pill-*.svg` assets and the separate README pill row.
- **Typography (Golos Text SemiBold, wght 600, shaped outlines):** `Qbert` 100 px baseline 148, vertical gradient `snow` → `ice-300` (light: `night-900` → `night-700`); `FULL-STACK DEVELOPER` 22 px, tracking 3.6, baseline 196, `ice-300` / `night-700`; typed tagline `Any whim —` / `for the right price.` 34 px, tracking 0.2, baselines 244 / 285, `snow` / `night-900`; `I use NixOS · CachyOS for speed` 13 px, tracking 0.45, baseline 320, `ice-300` @ .86 / `night-700`, preceded by a 14 px NixOS glyph (`ice-500`). Cursor 2×28 px, rx 1, 4 px gap after the last advance, `ice-300` / `night-700`.
- **Frozen window (background + foreground frost):**
  - flat `night-900` + diagonal linear gradient (`night-900` → `night-800` → `rgba(8,16,36,1)`; light `snow` → `ice-300` → `ice-500`), 22 px dust pattern, diagonal glass facets, aurora radial glow behind the avatar (drifts ±24 px / 40 s), and a soft dock glow at the bottom.
  - top `snowCap()`: wavy 6–20 px snow lip with a hairline edge, plus frost edge gradients and radial corner blooms (`frost-top`, `frost-bottom`, `frost-corner`); frame `q-edge` gradient stroke 1.5 px inset 0.75 (white top → ice bottom; light: white → `night-700` .26).
  - procedural `fern()` dendrites (3 stroke levels, deterministic seeds): 4 corner ferns (82–148 px), 1 top-centre fern, 16 short edge tufts; `crystalStar()` six-armed stars ×5 (r 9–16); 30 ice-dust specks. Colour `ice-300` dark / `ice-500` light.
  - 13 snowflakes (`q-flake` symbol): 6 far 8 px, 4 mid 12 px, 3 near 16 px; colours `frost` / `ice-300` / `snow` dark, `ice-500` / `ice-500` / `night-700` light.
  - 4 twinkle crosses (`cyan-400` dark, `ice-500` light).
- **Avatar column:** round GitHub avatar Ø176 (`avatar.webp` 8.3 KB base64) centered (632, 176) in a glass ring Ø184 (gradient frame + `q-avatar-ring` rim, inner hairline, top-left specular arc, bottom-right accent arc, two glints), drop shadow ellipse; primary NixOS snowflake 236 px behind it at opacity .22 / .26 (48 s spin), small secondary NixOS snowflake 44 px at (472, 86) (36 s reverse spin); halo r 146 breathing 8 s; avatar floats ±4 px / 7 s.
- **Dock (inside the window, y 345–401):** frozen glass tray 760×56 r 28 at (40, 345) — gradient fill `ice-300` .15 → `rgba(15,26,52,.55)` (light: white .88 → white .52), 1.5 px gradient rim, inner hairline, sheen line, soft shadow. One row, total width 723 px, centered (x 59–782):
  - CTA `VIEW PROJECTS` 164×40 at x 59 (primary: bright ice glass, `snow` text dark / `night-900` on `night-900` glass light); `CONTACT` 113×40 at x 235 (secondary glass); gap 12; then 22 px gap before the language chips.
  - chips `C#` 65 px, `Rust` 77, `C++` 71, `Python` 94, `Java` 77 (h 34, 16 px Simple Icons brand glyph + 13 px label, gaps 7) at x 370 / 442 / 526 / 604 / 705; fills and rims are glass tokens listed in `THEMES`.
  - Row is part of `hero-*.svg` with 7 real `<a href>` (targets as before: repositories / profile / repositories&language=…).
- **README (8 clickable targets):** GitHub `<img>` blocks inner links, so README tiles the artwork with **percentage widths** instead of fixed pixels. Row 1 is the full `hero-card` wrapped in an `<a>` (`width="100%"`); row 2 is the nine strip tiles in one unbroken line (`<br>` between rows, no whitespace/newlines between `<a>`/`<picture>`, `align="top"` on every `<img>`, no `height` attribute so height follows the shared aspect ratio). Widths in basis points sum to exactly 100.00%: 6.31 / 20.95 / 15.48 / 9.40 / 10.00 / 9.29 / 12.14 / 12.98 / 3.45 % (matches tile widths 53/176/130/79/84/78/102/109/29 px at 840). bg-a and bg-b are decorative (not linked); the 7 control tiles are each wrapped in their own `<a><picture>…</picture></a>`, yielding 8 anchors (card + 2 CTA + 5 languages). Because every tile scales with the same column factor, the split at y = 336 is seamless at any column width.
- **Theme switching:** `<picture><source media="(prefers-color-scheme: light)" srcset="...-light.svg"><img src="...-dark.svg" …></picture>` per tile, matching v5 convention (dark default, light override).
- **Docs note:** the typed string is 30 characters (`Any whim —` 10 + `for the right price.` 20); the v5 appendix's “26 characters” was inaccurate. v6 derives the timeline from the actual string lengths.
- **Budgets (measured):** `hero-dark.svg` 95.2 KB, `hero-light.svg` 95.2 KB (limit 100); `hero-card-*` 75.9 KB; strip tiles 7.1–13.4 KB each; README loads ≈167 KB per theme (≈334 KB both, ≤400 KB); valid XML; no `<script>`, `<foreignObject>`, `<text>`, external resources or `transition: all`; hex colours only from `data/tokens.json` (alpha values as `rgba()` literals in `THEMES`, same convention as v5); 51 animated nodes in the full hero (48 CSS + 3 SMIL, limit 60).


---

## Appendix — Banner v7 (implemented, supersedes Banner v6)

v6 frozen-window composition and README mechanics are kept; v7 turns the nickname into liquid glass and floats the language + NixOS logos in glass orbs over a slightly richer frost. Same generator (`tools/build-hero.mjs`), same 840×420 grid, same split at y = 336.

- **Liquid-glass `Qbert`:** Golos Text SemiBold 100 px outlines, baseline 148, optical left edge x = 52. Stack: aura ellipse behind (`q-name-aura`, rx 58% of width), drop shadow glyphs offset +5 px (`nameShadow` @ .42), fill gradient `q-name-g` (`snow` .90 → `ice-300` .52 → `ice-500` .38 dark; `night-900` .95 → `night-700` .84 → `night-700` .66 light). Inside the glyph clip `q-name-clip`: specular top band `q-name-spec` (`nameShine` .58 → 0 → `nameRimB` .4), one diagonal streak `nameStreak` (.14 dark / .26 light), soft bottom internal rim ellipse, two droplets. Outside: 1.6 px-equivalent gradient rim stroke (`q-name-rim`: `nameRimA` → .35 → `nameRimB`), plus a top-half inner highlight (clip `q-name-top`, `nameEdgeIn` @ .85); 11 s clipped glint sweep `q-name-glint`. No blur/filter — only gradients and alpha.
- **Glass orbs (6) with logos:** `<use href="#q-ico-*">` reuses the shared 24 px Simple Icons (CC0) paths; all six defs are emitted once in `heroDefs` (and only the needed one in each strip tile). Orbs float in different places, radii and directions:

  | Glyph | Center (x, y) | r | Drift (dx, dy) px | Duration / delay | Icon tint |
  |---|---|---|---|---|---|
  | C# | 470, 80 | 19 | +5, +6 | 9.6 s / −1 s | `orbIcon` |
  | Rust | 764, 74 | 21 | −5, +7 | 11.2 s / −3 s | `orbIcon2` |
  | NixOS | 786, 182 | 23 | −6, −5 | 10.4 s / −5 s | `orbIcon` |
  | C++ | 778, 268 | 18 | −5, −4 | 8.8 s / −2 s | `orbIcon2` |
  | Python | 674, 314 | 19 | +5, −3 | 10.8 s / −6 s | `orbIcon` |
  | Java | 548, 312 | 18 | −4, −4 | 9.2 s / −4 s | `orbIcon2` |

  Each orb: static drop-shadow ellipse below, then an animated group — radial body `q-orb-body` (`orbBodyA`→`orbBodyB`→`orbBodyC`), icon at 57% of radius (≈.94 opacity), radial shade `q-orb-shade`, outer rim stroke `q-orb-rim` (1.5 px, 1.7 px on the r 23 orb), inner hairline `orbInner`, bottom caustic arc `orbCaustic`, tilted glint ellipse `q-orb-glint`, one spark `orbSpark`. Dark theme: translucent ice-blue glass with `ice-300` / `snow` glyphs; light theme: milky white glass with `ice-500` / `night-700` glyphs. The v6 secondary NixOS snowflake at (472, 86) is gone — its spot is the C# orb; the main 236 px snowflake behind the avatar remains.
- **Background / freeze refinement:** ferns 5 → 7 (corner ferns lengthened to 92 / 156 / 122 / 146 px, top-centre 46 px, plus right-lower 54 px and left-middle 44 px), crystal stars 5 → 8 (added at 40,286 · 812,354 · 610,12), new `frostDust()` adds 40 tiny cross specks clustered near the edges, and `edgeHaze()` adds 38 px side frost gradients (`q-frost-left/right`, `frostSideA`). Corner blooms 170/180 → 176/188. Light theme calmed: `bgB` `rgba(165,228,255,.72)`, `bgC` `rgba(76,195,242,.55)`, facet alpha .13, softer `orbRimC`/`orbInner`.
- **Icon path budget:** `roundPath()` rewrites the logo path data to a 0.1 grid with an arc-aware tokenizer (arc flags kept as single digits) — Rust logo 4 164 → 2 397 chars, all six defs 8 539 → 5 402 chars; renders pixel-equivalent at chip/orb sizes (verified at 5× zoom).
- **Avatar:** recompressed to 196×196 WebP (5.68 KB, base64 7.57 KB; was 280 px / 8.3 KB) to fund the new artwork inside the 100 KB budget; still rendered at Ø176 in the same glass ring.
- **Unchanged from v6:** all copy, 30-char typing timeline, dock (2 CTA + 5 chips), 7 `<a href>` in hero-*.svg, README block (hero-card + 9 strip tiles, percentage widths summing to 100.00%, 8 clickable targets), theme switching, strip cropping/`viewBox` coordinates.
- **Budgets (measured):** `hero-dark.svg` 96 675 B, `hero-light.svg` 96 663 B (≤ 100 KB); `hero-card-*` 85.1 KB; strip tiles 7.6–14.5 KB; XML valid for all 22 SVGs; 0 forbidden constructs / non-token hex colours; 53 CSS-animated + 3 SMIL = 56 animated nodes in the full hero, 46 CSS + 3 SMIL = 49 in the card (limit 60).

---

## Appendix — Banner v8 (implemented, supersedes Banner v7)

v7 artwork, dock and README mechanics are kept; v8 adds a New Year layer (liquid-glass name plate, Santa hat, garland, snowman mascot), a metawka-style entrance, wandering glass orbs, gloss on every glass surface, extra background atmosphere and a stricter typing reveal. Same generator (`tools/build-hero.mjs`), same 840×420 grid and y = 336 split.

- **Nickname on a liquid-glass plate:** `PLATE = { x: 38, y: 62, w: 298, h: 102, rx: 30 }` sits behind the 100 px `Qbert` outlines. Layers: soft aura ellipse (`q-plate-aura`, rx 192 / ry 66), drop shadow rect offset +7 px, `q-glass` plate with `q-plate-f` (`plateFillA` → `plateFillB` @ .5 → `plateFillC`), clipped diagonal gloss streaks and droplets, bottom caustic ellipse, 1.5 px `q-plate-e` rim, inner hairline inset 2.5 px, top specular line (`q-plate-s`). The letters keep the v7 glass stack (shadow glyphs, `q-name-g` fill, clipped specular band + streaks + droplets, `q-name-rim` stroke, top-half inner highlight). The whole plate rises as one `.q-enter` node at 120 ms; an 12 s clipped `q-plate-glint` band sweeps across the plate above the letters.
- **Santa hat on the Q:** red `q-hat` gradient cap with fold highlight, fur brim (`q-brim`) with two fur balls, and a snow pom-pom. Sits tilted over the Q's top-left, overlapping the plate rim and first garland swag; drawn after the garland so it reads in front.
- **Garland:** three quadratic swags across the plate top (`x = 40 / 138 / 236 / 334`, `y0 = 59`, sag 10) on a `garlandWire` string, nine bulbs (three per swag) alternating `garland1` (`moroz`) / `garland2` (`gold`, `amber` in light) / `garland3` (`ice-300` / `ice-500`) / `garland4` (`cyan-400`), each with a soft glow, socket and specular dot, plus four gold beads at the swag ends. Bulbs are split into two `.q-garland` pulse groups (1.9 s opacity .45 → 1, second delayed −.95 s) so the string twinkles unevenly.
- **Snowman mascot (top-right, outside the clip):** drawn after `FRAME_BORDER`, so his twig arms and scarf overlap the rounded corner and he appears to hug the frame. Three snowballs (`q-sm` radial: `snowmanA/B/C`, hairline shade), coal eyes/buttons, carrot nose, smile, rosy cheeks, twig arms (left along the top edge, right wrapping the right edge), red scarf with tail and fringe, and a tilted black top hat with `gold` buckle. One `.q-snowman` node combines a 6.5 s / ±3 px bob with a −1.4° sway after a 1.2 s hold; an inner `.q-pop` at 460 ms handles the entrance. Fully inside the 840×420 viewBox; also visible in `hero-card`.
- **Wandering orbs:** the six logo orbs no longer shuttle on one vector. Each `.q-orb` runs a closed multi-waypoint loop (`--x1..--y1 … --x4..--y4`, five keyframe stops, `ease-in-out`, 25–32 s, negative delays), so every orb traces its own small orbit and the arrangement keeps changing. Orbs were re-placed to clear the snowman and the plate: C# (470, 78) r 19, Rust (704, 92) r 21, NixOS (786, 186) r 23, C++ (774, 268) r 18, Python (672, 312) r 19, Java (548, 312) r 18. The drop shadow now lives inside the animated group so it travels with the orb. Each orb also gained a short glint slash.
- **Gloss on all liquid glass:** diagonal gloss stripes clipped inside the tray, every button and every chip; a circular clipped gloss band across the avatar; a dedicated `q-tray-glint` band sweeping the dock every 10 s (2.4 s delay); the plate glint above; orbs keep rim/caustic/glint/spark. All are gradients/alpha only — no filters.
- **Background atmosphere:** two slow aurora ribbons (`q-rib1`, `q-rib2`, one `.q-ribbon` group drifting ±18 px / 28 s), two bokeh fields (10 soft circles, 19 s and 26 s counter-drift), a 160 px diagonal light beam crossing every 15 s (`q-beam`), and the existing frost ferns, tufts, crystal stars, dust and twinkles. Light theme background calmed (`bgB` `rgba(165,228,255,.52)`, `bgC` `rgba(76,195,242,.36)`) so the white glass plate and snowman stay legible.
- **Entrance (metawka-style, CSS only):** `.q-scene` fades and settles from scale 1.035 over 1000 ms `cubic-bezier(.05,.7,.1,1)`; content uses `.q-enter` (18 px rise + fade, 800 ms, same ease) and `.q-pop` (scale .6 → 1, 600 ms `cubic-bezier(.34,1.56,.64,1)`, `transform-box: fill-box`). Stagger: name plate 120 ms, role 220, typed 280, NixOS 380; snowman 460, avatar 540, orbs 620, CTAs 660 / 720, chips 800 + 35·i, tray glint 2.4 s. Reduced motion still disables all CSS animation and shows the static tagline.
- **Typing fix (strictly letter-by-letter):** the old clip width was `penX + 4 px`, which could expose 1–2 px of the next glyph's ink (Golos glyphs start 0.02–0.06 em after their pen position). `buildTyping()` now parses each glyph's ink bounds (`inkBounds()` for M/L/H/V/Q/C/S/T/Z) and sets each reveal width to `min(current ink right + 3, next glyph ink left − 0.6)`; space steps advance the cursor without changing the clip width, and the last character of each line still ends at the v6 width. Timeline is unchanged: 12 s cycle, 600 ms start, 4 850 ms over 30 characters, 2×28 px cursor 4 px after the pen.
- **Tokens:** `data/tokens.json` gains `gold #FFD166`, `carrot #F28C28`, `bark #8A5A3C`, `amber #E39A00`; plate, gloss, ribbon, beam, garland, hat and snowman tints live in `THEMES` as alpha variants, as before. Avatar recompressed to 176×176 WebP q66 (4.3 KB) to fund the new art.
- **Budgets (measured):** `hero-dark.svg` 99 731 B, `hero-light.svg` 99 709 B (≤ 100 KB); `hero-card-*` 88.9 KB; strip tiles 7.6–14.6 KB; XML valid for all 22 SVGs; 0 forbidden constructs / non-token hex colours / live `<text>`; **59 animated nodes** in the full hero (56 CSS + 3 SMIL, limit 60), 51 in the card. README block unchanged: 10 `<img>`, 8 clickable targets, 2 rows, no wrap at 846 / 823 / 640 / 390 / 358 px, 8/8 hit-tests; 7/7 links in `hero-*.svg`.

## Appendix — Banner v8.1 (layout polish + self-updating avatar)

- **Vertical rhythm:** `FULL-STACK DEVELOPER` baseline moved 190 → 196 (closer to the glass plate, +6 px); tagline baselines raised earlier to 244 / 285. Plate y 62–164, role cap ≈ 180–196, tagline line 1 cap top ≈ 217.5, NixOS line baseline 320.
- **Avatar refresh:** `tools/update-avatar.py` fetches `https://github.com/qubertuwu.png?size=460`, centre-fits it and writes `assets/avatar.webp` only when the bytes change. Because the banner embeds the avatar as base64 and the rest of the SVG is ~94.7 KB, the script now searches sizes 176 → 152 px and qualities 58 → 20 for the best result ≤ 3 950 B (current avatar: 176 px, WebP q24, 3 922 B) so the 100 KB hero budget holds for any future avatar. `.github/workflows/avatar.yml` runs it every 3 hours (`17 */3 * * *`), on push to `master` and via `workflow_dispatch`, rebuilds the banner with `node tools/build-hero.mjs`, and commits `assets/*` only if the SVG output changed (rebases before push). Verified locally and by Actions runs (avatar unchanged → clean exit).
- **Budget headroom for future avatars:** trimmed six tiny dust specks and shortened `<desc>`; avatar compressor is now adaptive (see above). Measured after rebuild with the 3 922 B avatar: `hero-dark.svg` 99 962 B, `hero-light.svg` 99 940 B (≤ 100 KB), `hero-card-*` 89.1 KB / 89.1 KB; XML valid for all 22 SVGs; animated-node count and links unchanged (59, 7/7 hero, 8/8 README).

---

## Appendix — Socials strip v9 (first block of README v9)

The full-profile README is built one block at a time. First after the hero banner is the 840×118 social bar (12 px transparent top gap + 840×96 art + 10 px transparent bottom pad; three clickable liquid-glass pills in one frost panel), generated by `tools/build-socials.mjs` from `data/profile.json`, `data/banner-copy.json` (`socialTelegram`, `socialChannel`, `socialDiscord`) and the shaped Golos outlines. Same palette, `<picture>` dark/light switching and tile mechanics as the banner.

- **Panel:** 840×96, rx 28; `s-bg` gradient (`night-900 → night-800 → night-700` dark; `snow → ice-300 .72 → ice-500 .34` light), centre glow (`s-glow`), 18 px top sheen, 86 px side frost haze (`s-left` / `s-right`, objectBoundingBox fades so tiles stay seamless), two soft low-alpha radial sheen ellipses (`s-sheen` radial gradient over `T.gloss`, upper-left at 168,22 rx 230 ry 36 opacity .6 and lower-right at 690,76 rx 200 ry 32 opacity .45, both rotated −4°), drifting bokeh field (`q-drift`, 5 soft circles), six edge ferns, twelve frost dust crosses, six crystal stars, two twinkling sparks, bottom vignette. `rimMarkup`: 0.75 inset rim 1.5 px (`s-rim`), inner hairline inset 3 px, top highlight line (`s-ptop`).
- **Pills (row 516 px, centred at x = 162):** pill height 44, rx 22, `PAD_L 13 · icon slot 28 · gap 8 · label 15 px Golos tracking .25 · PAD_R 20`. Widths computed from shaped labels: Telegram DM 166 px, Telegram Channel 204 px, Discord 126 px, 10 px gaps. Layer stack: two soft drop-shadow rects, `s-pill` glass fill, clipped gloss (soft radial `s-pillgloss` ellipse at x+30 % w, y PILL_Y+9.5, rx 27 % w / ry 9, a top ellipse and a bottom caustic arc — no skewed diagonal streaks), 1.3 px `s-prim` rim, inner hairline, top highlight, then the bare icon — **no circle, medallion or plate behind it** — inside `.q-medin` (entrance) and `.q-iconbob` (rocking). Labels use `#sgN` shaped `<use>` glyphs only — «Telegram DM», «Telegram Channel», «Discord» — and enter as `.q-labelin`.
- **Icons:** both Telegram pills draw the original Simple Icons paper-plane subpath (`#sg-tg`, `TG_PATH`) at `translate(-1.7 -3.9) scale(1.42)`; Discord draws Simple Icons `sg-discord` at `translate(1.76 1.76) scale(1.02)`. Both glyphs are **white** (`T.iconFill = snow #F2FBFF`) in both themes, with a soft offset drop shadow below (`T.iconShadow`) and a 0.5 px outline (`T.iconStroke`, stronger navy alpha .88 in light theme / subtle .45 in dark; shadow alpha .50 light / .55 dark) so they stay crisp on the frost pills; icons fit completely inside their pills and carry no snow.
- **Snow on the pill tops:** each pill wears a slim snow blanket wrapping over its top edge and rounded shoulders, built by `snowCapMarkup(T, x, w, i)` inside `pillSvg()` right after the top-highlight path. It accumulates gradually after the pill lands: wrapped in `.q-anim q-capgrow` with delay `650 + i·120 ms` (650 / 770 / 890 ms), growing `scaleY(0 → 1)` from the bottom edge over 5.6 s `cubic-bezier(.22,.8,.25,1)` with opacity reaching 1 by 10 %. It starts at the left shoulder (`x+5, PILL_Y+8`), rises over the corner into an organic snow crest with three soft mounds (peaks up to `PILL_Y−3.4`) and tapers down the right shoulder; the underside dips ~4–5 px onto the pill face in a gentle wave, so the snow visibly rests on and hugs the button without burying it. Rendered as a `1.1 px` down-shifted shadow copy (`T.snowShadow` @ .45), the main blanket filled `url(#s-snow)` (no all-around outline), a thin top-crest highlight (`T.snowEdge` .7 px @ .75) and two tiny snow crumbs on the face. It is a child of the pill, so it floats with the pill and appears identically in the full strip and every README tile.
- **Light shimmer, background motion & snow:** behind the pills the panel carries two soft radial aurora glows (`s-rib1` cyan `T.rib1`, `s-rib2` ice `T.rib2`, radial gradients) drawn as axis-aligned ellipses (300,30 rx 300 ry 34 and 560,66 rx 280 ry 30): `.q-rib1` / `.q-rib2` drift gently ((−18, 2) ↔ (20, −4) px over 16 s / (18, 3) ↔ (−18, −3) px over 20 s ease-in-out alternate). There are no diagonal prism/beam bands, slanted glint strips or skewed gloss streaks any more — they read as crooked; all light is soft radial gradients. The background snow is dense: three seamless repeat layers — `.q-snow-a` 11 small fast flakes (8.5 s), `.q-snow-b` 10 medium flakes (13 s), `.q-snow-c` 10 larger soft flakes (20 s) — each drawn once with an id group plus a `<use y="96">` copy and animated translateY(−96px → 0) with a small x-sway, giving ~31 flakes on screen (opacity .92 / .78 / .55, fill `T.flake`: snow in dark, ice-500 in light). At the bottom a wavy snow drift (`s-snow` gradient `snowTop → snowBot`, ~6–11 px tall, three gentle mounds centred under the pills at x ≈ 245 / 446 / 618, peaks y 84.8–85.6) **accumulates from zero**: the whole drift group `.q-driftgrow` scales Y 0 → 1 anchored at the bottom over 7 s `cubic-bezier(.22,.8,.25,1)` after a 200 ms delay (`both`, opacity .4 → 1 in the first 12 %, so it stays full), while its eleven `snowEdge`/snow specks in `.q-driftdots` fade in at 35–80 % of the same 7 s. Both background and snow are full-coordinate art rendered identically in every tile, so seams stay invisible. Dark pills are dark glass and light pills are white frost. No non-token hex colours: themes mix `C.*` and rgba.
- **README embedding:** the art is exported as a full `socials-{dark,light}.svg` with three real `<a href>` plus seven seamless vertical tiles (widths in basis points summing to 10 000: 1929 · 1976 · 119 · 2428 · 119 · 1500 · 1929 = bg-a | telegram | gap | channel | gap | discord | bg-b) as `socials-{name}-{theme}-v9.svg` (versioned filenames from `TILE_VER = 'v9'`; the build deletes older socials tile files). The outer bg-a / bg-b tile clip paths round both top and bottom corners, so the bottom rim and corners stay inside the frame in README too. `data/readme-socials.html` puts the three pills in `<a href><picture>…</picture></a>`, giving 3 clickable targets in one row; all gradients are userSpaceOnUse or local so tile seams vanish. **Both `buildFull()` and `buildTile()` embed the same `<style><![CDATA[${css()}]]></style>`**: tiles previously carried `q-*` classes without CSS rules and stayed static in README; tiles now animate exactly like the full strip. Tile URLs no longer use a `?v=` query string (GitHub failed to render images referenced with query strings, leaving the README blank); bumping `TILE_VER` renames the files and reliably busts GitHub camo's per-URL cache whenever tile art changes. The SVG canvas is 840×118: the 96 px panel is wrapped in `translate(0 12)` with 12 px transparent padding above and 10 px below, so the bottom rim and rounded corners always stay inside the frame and the strip gets a small breathing gap under the hero (≈ 11.8 px at 823 px, ≈ 5.6 px at 390 px) without any README spacer. README.md places the socials `<div align="center">` immediately after the banner's closing `</div>` with no blank line and no leading `<br>`; the `---` follows after a blank line.
- **Links:** `data/profile.json` holds `socials[]` (`id`, `labelKey`, `icon`, `href`, `alt`). Telegram DM and Telegram Channel are currently `https://t.me/` placeholders; Discord points to `https://discord.com/` as the requested placeholder. Replace `href` values and re-run `node tools/build-socials.mjs`. Changing a label needs editing `data/banner-copy.json` (`socialTelegram`, `socialChannel`) and re-running `tools/shape-texts.py`.
- **Budgets (measured):** `socials-dark.svg` 38 549 B, `socials-light.svg` 38 581 B (≤ 40 KB panel budget); pill tiles 26.8–28.1 KB, bg/gap tiles 17.6 KB (each includes the shared CSS block); 38 SVGs total all XML-valid, 0 forbidden constructs, 0 live `<text>`, all hex from tokens. **31 animated CSS nodes** in the full strip (verified with `getAnimations`): scene 1 + background entrance 1 + radial glows 2 + snow layers 3 + drift growth 1 + drift specks 1 + pills (pop/medallion/iconbob/label/float × 3 = 15) + cap growth 3 + vertical glint 1 + bokeh drift 1 + twinkles 2 (self-budget ≤ 32); a pill tile has 18 and a bg/gap tile has 12. Entrance is soft and short: scene fades over 520 ms, background zooms/fades from scale 1.02 over 560 ms `cubic-bezier(.22,.8,.24,1)`, pills rise `translateY(10px) scale(.94)` over 560 ms with delays 60 / 140 / 220 ms, bare icon groups scale `.55 → 1` over 460 ms with delays 200 / 280 / 360 ms, and labels slide 6 px in over 480 ms with delays 260 / 340 / 420 ms; then icons rock ±1.2 px / ±4°, dense snow falls, the bottom drift accumulates from zero over 7 s, each pill's snow cap grows in over 5.6 s staggered 650 / 770 / 890 ms, and the radial glows drift. The panel glint is a straight vertical 130×96 rect at 18 % opacity sweeping 0 → 1100 px every 10 s. README mock: 17 `<img>`, 11 anchors (8 banner + 3 social), 3/3 social hit-tests, one row, strip width equals column at 846 / 823 / 640 / 390 / 358 px, no wrap; reduced motion disables all animation (0 running).


---

## Appendix — Banner v8.2 (freeze effect)

- **Freeze-in frost:** all foreground frost artwork — `frostDust(T)`, the 22 `frostLayers(T)` ferns / tufts / crystal stars and `iceDust(T)` — now lives inside one `<g class="q-anim q-freeze">` group. CSS `.q-freeze` runs `q-freeze` 9 s ease-out (`M.easeOut`) with a 1100 ms delay, `infinite alternate both`, `transform-box: fill-box; transform-origin: center`; keyframes go from `opacity:0; scale(1.12)` to `opacity:1; scale(1)`. Starting after the scene fades in, frost creeps inward from the pane edges and settles over 9 s, then breathes back and forth; static background frost gradients, edge haze and the snow cap stay in place so the frame never looks bare and text stays readable. Both full banner and `hero-card` share the effect; strip tiles stay static.
- **README cache-busting:** GitHub camo caches images by URL, so the README-visible banner assets are written with the `README_VER = '-v82'` suffix (`hero-card-{dark,light}-v82.svg`, `strip-<name>-{dark,light}-v82.svg`); `readmeImg()` uses the same suffix. The full `hero-{dark,light}.svg` keeps its plain name. The build deletes the old unversioned README banner copies and stale strips, and `README.md` was re-synced from `data/readme-banner.html` (20 `-v82.svg` refs, 0 old refs) so GitHub fetches the frozen card immediately.
- **Budgets (measured):** `hero-dark.svg` 99 608 B, `hero-light.svg` 99 586 B (≤ 100 KB); `hero-card-dark.svg` 88 755 B, `hero-card-light.svg` 88 724 B; 38 SVGs total all XML-valid, 0 forbidden constructs, 0 live `<text>`, all hex from tokens; **60 animated nodes** in the full hero (57 CSS + 3 SMIL, at the ≤ 60 limit, +1 node for `q-freeze`), 52 in the card (49 CSS + 3 SMIL). Reduced motion shows full static frost (0 animations). README layout unchanged: 17 `<img>`, 11 anchors, 0 failed requests at 823 dark/light.


---

## Appendix — Banner v9 (implemented, supersedes Banner v8.2)

v9 is the New Year redesign: a Fredoka nickname (historical — replaced by Golos Text in v9.7, see appendix below), letter decor, a 20-orb language/application/OS constellation, a visible NixOS snowflake behind the avatar, refined dock controls with a glint, static holiday decor across the canvas and a size-optimisation pass. Same generator (`tools/build-hero.mjs`), same 840×420 grid, y = 336 split, palette rules and README tile mechanics.

- **Nickname typeface (historical, superseded by v9.7):** `Qbert` was set in **Fredoka SemiBold** (SIL OFL), pinning `wght=600, wdth=100` in `tools/shape-texts.py`; all other copy stayed Golos Text. In v9.7 the nickname switched to Golos Text SemiBold and the Fredoka font files/support were removed. `NAME_SIZE=100`, `NAME_X=50.2`, `NAME_W=272` (glyph boxes px: Q 50.2–129.4, b 129.4–185.7, e 185.7–239.4, r 239.4–281.1, t 281.1–322.2). Plate geometry `{38,62,298,102,30}` and the glass stack are unchanged. Outline glyphs are stored as centi-integer paths (×100, placed with `scale(.01)`), keeping 0.01 px precision while shrinking the glyph table.
- **Letter decor (`tools/hero-decor.mjs`):** Santa hat `santaHat(T,63,26,64,58)` on the Q, striped scarf `letterScarf(T,283,104,38,46,{tailDir:'left'})` on the stem of `t`, and the four-swag letter garland (x 42 / 140 / 238 / 336, y0 59, sag 10) in front of the plate.
- **Typing fix:** `buildTyping()` now computes the full ink box of every shaped line (`inkBounds()` including descenders) and sizes the SMIL clip rects by y-range, so the descender of `g` in `right` is fully revealed (no baseline-only clipping).
- **NixOS line:** copy is `I use NixOS btw`, set in Golos with a small inline NixOS snowflake; the previous “NixOS · CachyOS” wording is retired.
- **Big NixOS snowflake behind the avatar:** `BIGFLAKE = 292`, `translate(-146 -146) scale(12.1667)` around avatar centre (632,176), path filled by `q-bigflake` (`ice-300` → `ice-500`), opacity `bigFlakeOp` .27 dark / .42 light, rotating `.q-anim q-bigflake-spin` 48 s linear. At 292 px the 19.4×17.3-unit flake pokes ~26 px past the Ø184 glass ring and reads clearly in both themes. Only this one background flake is kept (the old secondary flake stays gone).
- **20 glass orbs with logos:** `ORBS` (x, y, r): html 376,58,17 · css 420,45,16 · javascript 464,64,18 · typescript 508,45,16 · lua 550,74,19 · go 620,44,17 · kotlin 690,58,19 · figma 420,128,18 · git 466,178,17 · csharp 518,212,18 · blender 432,246,19 · sql 552,264,17 · cpp 494,296,18 · rust 612,318,18 · java 552,316,19 · python 670,314,20 · cachyos 724,300,19 · linux 766,235,19 · nixos 806,170,21 · bash 750,123,20. Logos live in `data/icon-paths.json` (Simple Icons CC0 from `cdn.simpleicons.org`; csharp/rust/cpp/python/java reuse the rounded Simple Icons paths; 21 keys total, electron defined but unused). Each orb keeps its own small multi-waypoint drift; the static sphere back/front artwork is shared per radius in `orbDefs(T)` as `<g id="q-orb-b{r}">` / `<g id="q-orb-f{r}">` for radii 16–21 and instanced by `<use>`, saving ≈9 KB per SVG.
- **Dock controls:** 2 CTAs + 5 language chips stay in the same tray with the same seven `<a href>` targets. Each control gains `.q-ctl` (entrance + independent float) and a separate `.q-glint` sweep node; clip paths are `q-bpc`, `q-bsc`, `q-cpc-<name>`. `controlDefs(T)` + `<style><![CDATA[controlCss()]]></style>` are embedded in every non-bg strip tile, so the buttons animate inside README too.
- **Static New Year decor:** rendered in `<g class="q-decor">` after the avatar and before the orbs/tray; it adds **zero** animated nodes (no `DECOR_CSS` in the banner): top garland swag `garlandSwag(T,344,732,5,10,{n:7})` with two hanging baubles (gold 585,79 k .62; moroz 655,73 k .62) on thin strings; floating holly (272,226 k 1) in the gap right of line 1; mini tree on the left edge (24,334 k .62); bottom shelf above the dock — mini tree (200,334 k .6), red gift (243,315 k .68, −3°), gingerbread (281,311 k .72), ice gift (319,317 k .64, 4°), candy cane (357,314 k .65, 9°), bell (394,321 k .64), holly (424,323 k .66). Trees and holly share defs (`q-dec-tree`, `q-dec-holly`) via `<use>`. All art is token/rgba coloured; card crop at y 336 keeps the shelf intact.
- **Size optimisation:** `optimizeSvg()` merges identical gradient defs, rewrites `url(#…)` refs, prunes unreferenced defs/comments and strips whitespace outside the style block; glyph centi paths and orb frame groups reduce the SVG by tens of KB, leaving room for the extra icons and decor.
- **README cache busting:** `README_VER = '-v9'` → `hero-card-{dark,light}-v9.svg` and `strip-<name>-{dark,light}-v9.svg`; old `-v82` files deleted. `data/readme-banner.html` tile widths in basis points stay 631 / 2095 / 1548 / 940 / 1000 / 929 / 1214 / 1298 / 345. README now references 34 assets (hero card + 9 strip tiles ×2 themes, 7 social tiles ×2 themes), 11 anchors (8 banner + 3 socials), no `?v=`.
- **Budgets (measured):** `hero-dark.svg` 142 811 B, `hero-light.svg` 142 805 B (≤150 KB); `hero-card-dark-v9.svg` 128 883 B, `hero-card-light-v9.svg` 128 911 B (≤130 KB); strip tiles `-v9` 6 934–13 854 B each (≤20 KB); socials 43 381 / 43 359 B (≤44 KB); `data/tokens.json` budgets updated to `heroKb 150, cardKb 130, stripKb 20, panelKb 44, totalKb 500, maxAnimatedNodes 90, maxCardAnimatedNodes 75`. Motion: hero 87 CSS animations on 80 nodes + 3 SMIL = 90 (limit 90); card 65 CSS + 3 SMIL = 68 (limit 75); strip controls 3 animations / 2 nodes, bg tiles 0. All 38 `assets/*.svg` are valid XML, with 0 forbidden constructs, 0 live `<text>`, 0 external resources, all hex from `data/tokens.json`; reduced-motion gives 0 running animations.

---

## Appendix — Socials strip v10 (New Year decor)

v9 structure, pills, snow, glints and animations are unchanged; v10 adds static New Year decoration inside the wide background tiles only.

- **Decor module (in `tools/build-socials.mjs`):** symbol defs `s-gift`, `s-cane`, `s-ginger`, `s-bell`, `s-holly`, `s-ball`; two sagging garland arcs with three bulbs each in the upper corners; left composition (garland, hanging ball, gingerbread, bell, candy cane, holly, gift resting on the bottom drift) and a mirrored right composition without the gingerbread. New theme keys `decoGold`, `decoRed`, `decoLeaf`, `decoBark`, `decoBox`, `decoBoxEdge`, `decoLid`, `decoCord`, `decoGlow` are token/rgba variants only.
- **Placement & tiles:** decor is emitted only in the full SVG and in the wide tiles (`bg-a`, `gap-discord`), with all geometry inside each tile's x-range (left ≤158 < 162; right ≥682 > 678), so seams stay invisible and pill/10 px gap tiles are not inflated. Gifts sit partly behind the accumulating bottom drift. `TILE_VER = 'v10'`, 14 `socials-*-v10.svg` tiles generated, old v9 tiles removed, `data/readme-socials.html` points at `-v10.svg`.
- **Budgets (measured):** `socials-dark.svg` 43 381 B, `socials-light.svg` 43 359 B (≤44 KB panel budget; decor adds ≈4.9 KB); tiles 16.6–27.2 KB (pill tiles incl. shared CSS), bg-a 21.4 KB; 31 animated CSS nodes full, 18 per pill tile, 12 per bg/gap tile; static decor adds none; reduced motion 0 animations; XML valid, no live `<text>`, hex from tokens only.

---

## Appendix — Banner v9.1 polish (supersedes Banner v9 decoration and gloss details)

Targeted cleanup after review: the Nickname hat/garland/scarf are fixed, holiday clip-art icons are removed, and static gloss slashes are cleaned up everywhere.

- **Hat + plate garland:** `hatMarkup` now calls `santaHat(T, 58, 30, 66, 58)` so the brim sits on the top of the Q rather than on the plate rim. `garlandMarkup(T)` is a single swag from (122, 59) to (304, 59) with sag 9 and 6 bulbs, split into two alternating `.q-garland` groups plus two anchor dots; it is drawn under the hat so every bulb is visible. The old 3-swag / 9-bulb layout that ran behind the hat is retired.
- **Scarf on the t:** `letterScarf` in `tools/hero-decor.mjs` now takes the wrapped band box directly. The call is `letterScarf(T, 286, 118, 26, 11, { tailDir: 'right' })`: a compact striped band wrapped around the t stem just below the crossbar, knob on the right, short tails and fringes ending inside the plate (y ≤ ~154). The old 48 px band across the bottom of the letter is gone.
- **Icon decor removed:** the floating holly, left mini tree, hanging baubles/strings, bottom shelf (tree, gifts, gingerbread, candy cane, bell, holly) and the `q-dec-tree` / `q-dec-holly` defs are removed. `decorMarkup(T)` now emits only the static top garland swag `SWAG = { x0: 344, x1: 732, y: 5, sag: 10, n: 7 }`; no new animation nodes.
- **Gloss / glint cleanup:** static diagonal gloss stripes on buttons and chips, `plateStreak` bars inside the name plate, `nameStreak` bars across the nickname, tray gloss stripes and the two diagonal avatar overlay stripes are deleted. Soft top ellipse highlights, rims, avatar sheen and spherical orb highlights stay. Animated glints are narrower and subtler: button band 12 px, chip band 11 px, `.q-glint` peak opacity .5; `q-plate-glint` peak .55 with an 18 px band at .26; `q-tray-glint` peak .5 with a 20 px band at .2; `controlCss()` and `controlDefs()` keep the same behaviour inside strip tiles.
- **Cache-busting & sizes:** `README_VER = '-v91'`; old `-v9` banner copies are deleted. Measured: `hero-dark.svg` 124 407 B, `hero-light.svg` 124 375 B; `hero-card-dark-v91.svg` 111 304 B, `hero-card-light-v91.svg` 111 252 B; strip tiles 6 770–13 612 B (all within budgets). README references 34 existing assets (20 banner + 14 socials), 11 anchors, no `?v=`. Motion counts unchanged (hero 87 incl. 3 SMIL = 90, card 65, strips 3 / 0, socials 31); reduced motion 0 animations.

---

## Appendix — Socials strip v11 (icons removed, softer glint)

- **Decor removed:** all v10 New Year symbols (`s-gift`, `s-cane`, `s-ginger`, `s-bell`, `s-holly`, `s-ball`), garland arcs, `decorDefs` / `decorMarkup`, the `deco*` theme keys and the `decorSide` plumbing in `defs` / `bgMarkup` / `buildTile` are removed. The bar keeps its frost ferns, stars, specks, snow, bottom drift, pill gloss and sheen.
- **Softer sweep:** `glintMarkup()` now uses a 96 px wide band at opacity .12 and `q-pglint` peaks at .7 (was 130 px / .18, peak 1). Motion counts stay full 31, pill tile 18, bg tile 12.
- **Tiles & sizes:** `TILE_VER = 'v11'`, 14 tiles regenerated, v10 tiles deleted. Measured `socials-dark.svg` 37 597 B, `socials-light.svg` 37 629 B; tiles 16 652–27 176 B. XML valid, no live `<text>`, forbidden tags or external assets, all hex from tokens.

---

## Appendix — Banner v9.2 (hat off the plate, clean garland, visible freeze)

Follow-up polish after review: the hat is moved to the side and no longer intersects the nameplate, the name garland sits above the plate instead of over the letters, and the freeze-in frost effect is strong enough to read on both the full hero and the README card.

- **Hat:** `hatMarkup` calls `santaHat(T, 44, 5, 64, 53)`; the 64×53 hat sits on the top-left corner above the glass edge (brim y≈45–58, plate top y=62) and leaves the plate border and the Q untouched. It is drawn after the garland/before the scarf as before.
- **Garland:** `garlandMarkup(T)` is a single swag from (112, 47) to (306, 47) with sag 7 and 6 bulbs, plus two short tie cords from the anchors down to the plate rim (y≈61). Bulbs hang to y≈64 in the 14 px gap above the letters, start to the right of the hat, and keep the two alternating `.q-garland` groups (`--dl:-.95s` on the odd bulbs).
- **Freeze layer (banner + card):** inside the existing `<g class="q-anim q-freeze">` a new `freezeVeil(T)` is drawn under the frost artwork: a radial ice veil (`q-ice-veil`, new theme keys `freezeVeil` / `freezeRim`) plus top/bottom/left/right edge gradients (`q-ice-top/bottom/left/right`, `freezeEdge`). `frostLayers(T)` now has 10 ferns (added mid-left, mid-right and top-centre), 13 edge tufts and 9 crystal stars with slightly higher stroke widths/opacities, so the frost reads inside the 336 px README-card crop as well as the full 420 px hero.
- **Freeze timing:** `.q-freeze` now runs `q-freeze 12s ease-in-out 300ms infinite both` with keyframes `0%{opacity:.08;transform:scale(1.1)} 22%{opacity:1;transform:scale(1)} 74%{opacity:1;transform:scale(1)} 100%{opacity:.08;transform:scale(1.03)}`: the pane frosts over during the first ~2.6 s, holds frozen, then thaws and repeats. Under `prefers-reduced-motion` the animation is off and the group stays at its natural opacity 1 / scale 1 (full frost).
- **Cache-busting & measurements:** `README_VER = '-v92'`; old `-v91` hero-card/strip files removed, README resynced. `hero-dark.svg` 130 886 B, `hero-light.svg` 130 845 B; `hero-card-dark-v92.svg` 117 783 B, `hero-card-light-v92.svg` 117 722 B; strip tiles 6 899–14 057 B; socials v11 unchanged (`socials-dark.svg` 37 597 B, `socials-light.svg` 37 629 B; tiles 16 652–27 176 B). README references 34 existing SVGs (20 `-v92` + 14 `-v11`), 11 anchors, no `?v=`. Animation counts unchanged: hero 87 (80 CSS + 3 SMIL = 90), card 65 (65 CSS + 3 SMIL = 68), strips 3 / 0, socials 31; reduced motion 0.

---

## Appendix — Banner v9.3 + Socials v12 (decor back inside the plate and on both banners, calmer sides)

Follow-up visual polish after review: the hat and name garland are back inside the liquid-glass plate and tidy, the Santa hat is tilted askew on the Q, New Year toys are restored to the socials strip and a restrained set is added back to the hero, and the excess side frost is toned down.

- **Nameplate hat + garland:** `santaHat` in `tools/hero-decor.mjs` now takes `{ tilt }` (rotates around the box centre). `hatMarkup(T)` calls `santaHat(T, 62, 70, 40, 32, { tilt: -15 })` — a compact hat sitting tilted on the Q's top-left shoulder, fully inside the plate (x≈58–106, y≈65–107; plate x 38–336, y 62–164, rx 30). `garlandMarkup(T)` is a single swag from (190, 67.2) to (316, 67.2) with sag 4.4 and 5 smaller bulbs (halo r 5.8, bulb r 3.4, highlight r 1.0):
  - no tie cords poke outside the rim; two gold anchor dots at the ends;
  - the swag floats above `ert`, clear of the Q/b ascenders, the hat and the t crossbar, and stays inside the rounded plate corner;
  - bulbs keep the two alternating `.q-anim q-garland` groups (`--dl:-.95s` on the odd group), same node count; scarf on the t is unchanged.
- **Hero holiday decor restored (static):** the top swag `SWAG = { x0: 344, x1: 732, y: 5, sag: 10, n: 7 }` is joined by two hanging baubles (`gold` at 585,79 and `moroz` at 655,73, strings from the swag), a holly sprig after the tagline dash (272, 226), and a shelf above the card seam: mini tree (200, 329), red gift (243, 310), gingerbread (281, 306), ice gift (319, 312), candy cane (357, 309), bell (394, 316), holly (424, 318). The old far-left mini tree (24, 334) is intentionally not restored to keep the sides clean. Everything is static (no `DECOR_CSS`, no new animation nodes); all shelf items stay within y ≤ 336 so the README card crop shows them.
- **Side frost reduced (hero + card):** `frostLayers(T)` now has 6 ferns (four shortened corner ferns + two small top-centre ferns; all four mid-side ferns removed), 10 edge tufts (removed the extra left/right tufts; shortened top/bottom ones) and 7 crystal stars (removed the extra mid-side stars at 796,208 and 544,24; shortened the rest). Layer opacities softened to ferns `[.78,.62,.45]`, tufts `[.62,.5,.38]`, stars `.7`. `freezeVeil` keeps the radial + top/bottom veil and narrows the side gradients from 74 px to 60 px; the `.q-freeze` animation and 12 s cycle are unchanged, so the freeze still reads clearly on the full hero and the card.
- **Socials strip v12:** all v10 New Year symbols restored (`s-gift`, `s-cane`, `s-ginger`, `s-bell`, `s-holly`, `s-ball`), garland arcs, `decorDefs` / `decorMarkup`, `deco*` theme keys and the `decorSide` plumbing in `defs` / `bgMarkup` / `buildTile` (full SVG + wide bg/gap tiles). The v11 softer glint (96 px band at .12, peak .7) is kept. The background frost is slightly tidied: the two small mid-side ferns are removed (4 ferns instead of 6) and star opacity is .55. `TILE_VER = 'v12'`, 14 tiles regenerated and v11 tiles deleted.
- **Cache-busting & measurements:** `README_VER = '-v93'`. All 38 `assets/*.svg` are XML-valid, no forbidden constructs / live `<text>` / non-token hex colours / external resources, no `?v=`. `hero-dark.svg` 139 106 B, `hero-light.svg` 139 093 B (≤150 KB); `hero-card-dark-v93.svg` 126 008 B, `hero-card-light-v93.svg` 126 040 B (≤130 KB); strip tiles 6 506–12 458 B (≤20 KB); `socials-dark.svg` 42 575 B, `socials-light.svg` 42 553 B (≤44 KB); socials tiles 15 846–26 370 B. README visible payload 352.4 / 352.6 KiB per theme (≤500 KB). README references 34 existing image refs (17 `<picture>`: 10 banner + 7 socials tiles), 11 anchors, layout test passes at 846/823/640/390/358 px dark + light with 0 failed requests.

---

## Appendix — Banner v9.4 (opaque Santa hat, larger name garland; socials v12 unchanged)

Follow-up polish after review: the Santa hat on the `Q` was reading semi-transparent and the nameplate garland was too small.

- **Opaque hat:** `santaHat()` in `tools/hero-decor.mjs` now fills the red crown gradient, fur band gradient and pompon radial gradient with fully opaque stops (`T.hatRed` → `T.hatRedDark`, `T.hatFurA` → `T.hatFurB`; no alpha stops in shape fills). Both themes use `hatRedDark: 'rgb(150,42,18)'` and `hatFurB: 'rgb(165,228,255)'`. Only the rim/highlight strokes and small fur dots keep deliberate translucency. The hat still sits askew on the `Q` at `santaHat(T, 62, 70, 40, 32, { tilt: -15 })` inside the plate.
- **Bigger garland:** `garlandMarkup(T)` keeps the 5 bulbs and two alternating `.q-anim q-garland` groups (`--dl:-.95s` on odd), but the swag now runs (190, 65.2)→(316, 65.2) with sag 3.4, wire width 1.7, anchors r 2.9, bulb cap 3×3, glow r 7.8, bulb r 4.8 with rim + highlight + warm inner glint. Bulb bottoms stop at y≈78.8 and glows at y≈81.8, above the `t` crossbar (y≈82) and clear of the hat, scarf and plate edge. Same animation node count.
- **Cache-busting & measurements:** `README_VER = '-v94'`; old `-v93` files removed. `hero-dark.svg` 139 716 B, `hero-light.svg` 139 721 B (≤150 KB); `hero-card-dark-v94.svg` 126 618 B, `hero-card-light-v94.svg` 126 668 B (≤130 KB); 18 strip tiles 6 506–12 458 B (≤20 KB); socials v12 untouched: `socials-dark.svg` 42 575 B, `socials-light.svg` 42 553 B (≤44 KB), 14 tiles 15 846–26 370 B. README references 34 existing SVGs (20 `-v94` + 14 `-v12`), 11 anchors, no `?v=`; visible payload 353.0 / 353.2 KiB per theme (≤500 KB), layout OK at 846/823/640/390/358 px in both themes. All 38 assets XML-valid, no forbidden tags / live `<text>` / non-token hex / external resources.

### Figma mirror — editable layered frames

- The user's manual file `https://www.figma.com/design/Fefvo9BYvdkHYsUchDmerv` («Qubert Hero Banner — Editable») was left untouched: `last_edit_at = 2026-12-19T10:58:27Z` (after the previous import) proves the manual edits are still saved there.
- v9.4 and the socials strip were imported into the final clean file `https://www.figma.com/design/asfTzx5yXM0X6AMjMxiNVm` («Qubert Banners — Editable v2 (Hero + Fixed Socials)»):
  - `1:2` — hero dark + light combined (`Qubert-Hero-Banner-Dark-and-Light-v94-Editable.svg`, 1760×420; groups `Hero-Dark`/`Hero-Light`; 486 named layers per theme; avatar is an embedded PNG raster; backgrounds/nameplate/every letter/hat/scarf/garland bulbs/anchors/snowman/orbs/avatar/dock/buttons/chips are separate named vectors).
  - `1:2113` — socials strip dark + light combined (`Qubert-Socials-Banner-Dark-and-Light-v12-Fixed-Editable.svg`, 1680×118; groups `Socials-Dark`/`Socials-Light`; ~350 named layers per theme with each pill, gloss, snow cap, icon, label glyph and ornament separate). The first socials import emitted `stop-color-opacity` instead of `stop-opacity` on rgba gradient stops, so alpha stops were ignored; the cleaner now writes `stop-opacity` and the fixed strip matches the original reduced-motion render.
- Intermediate file `pj3ErB7e5IBuQAnbWV9ZxA` is obsolete (it contains the earlier socials import with the gradient-stop bug); use the final file above.
- Limitations: text stays editable vector outlines (not live TEXT nodes) because `use_figma` is paywalled on the Starter plan; page/frame names remain Figma defaults; each theme is a group inside one combined frame; Figma-side screenshot QA is unavailable (verified by local Chromium render of the same SVGs).

---

## Appendix — Banner v9.5 (sync of the user's dark Figma edit to both themes; socials v12 unchanged)

- **User edit identified:** in the user's Figma file, the dark hero had the bottom New Year shelf removed — mini tree, red gift, gingerbread, ice gift, candy cane, bell and holly — plus the holly sprig beside the tagline dash (`Any whim —`). The snowman, top garland swag, two hanging baubles, all orb logos, avatar, glass nameplate with tilted hat / 5-bulb garland / striped scarf, typed tagline, NixOS line, dock buttons and chips stayed unchanged (the Figma avatar placeholder is a known webp-import artifact, not a user edit). The light Figma group was not edited by the user and was left untouched.
- **Code:** `tools/build-hero.mjs` `decorMarkup(T)` now emits only the static top garland `garlandSwag(T, 344, 732, 5, 10, { n: 7 })` and the two hanging baubles (gold 585,79 / moroz 655,73). The shelf items, tagline holly and their `q-dec-tree` / `q-dec-holly` defs are removed; unused imports were trimmed. Applied identically to dark and light. `tools/hero-decor.mjs` exports stay for compatibility; `tools/build-socials.mjs` was not touched.
- **Cache-busting & measurements:** `README_VER = '-v95'`; all `-v94` card/strip files deleted. `hero-dark.svg` 126 829 B, `hero-light.svg` 126 802 B (≤150 KB); `hero-card-dark-v95.svg` 113 722 B, `hero-card-light-v95.svg` 113 679 B (≤130 KB); 18 strip tiles 6 506–12 458 B (≤20 KB); socials v12 unchanged: `socials-dark.svg` 42 575 B, `socials-light.svg` 42 553 B (≤44 KB), 14 tiles 15 846–26 370 B. README references 34 existing SVGs (20 `-v95` + 14 `-v12`), 11 anchors, no `?v=`; visible payload ≈ 340.4 KiB dark / 340.6 KiB light (≤500 KB), layout test passes at 846/823/640/390/358 px in both themes. All 38 assets XML-valid; no forbidden tags, live `<text>`, non-token hex or external resources.

---

## Appendix — Banner v9.6 (complete sync of the user's dark Figma edits to both themes; socials v12 unchanged)

Follow-up to v9.5: the user's actual edits in the dark Figma file (`Fefvo9BYvdkHYsUchDmerv`, read-only/export only, never modified) were the **enlarged/repositioned Santa hat, the plate garland with elliptical bulbs, the NixOS line (snowflake icon + non-uniformly scaled label) and the shifted role line**. All other elements matched v9.5 (bottom shelf and tagline holly were already removed in v9.5). Because the user's Figma file only contains `Hero-Dark`, the same edits are mirrored to the light theme through the generator and theme tokens.

- **Santa hat (`tools/hero-decor.mjs`):** `santaHat(T, 58, 38, 71, 62)` now returns the exact Figma-transferred paths, strokes and per-shape opacities in the 71×62 box (crown, shade highlight, fur band, fur highlight line, 3 fur dots, pompon, shine). Gradients match Figma: crown `#F2FBFF` α .25 @0 → `#E4572E` @.22 → `#060B18` α .42 @1; fur band and pompon stops end on `#A5E4FF` α .86. Both dark and light get the same geometry/relative styling from theme tokens; `hatMarkup` calls it at (58, 38). Hat geometry/bbox matches Figma to <0.01 px.
- **Plate garland (`garlandMarkup` in `tools/build-hero.mjs`):** cubic wire `M134 67.1C194.6667 73.7667 255.3333 73.7667 316 67.1` (1.15 px, round cap), gold anchors r 2.1 at (133.1,66.1) and (316,67.2), and 5 axis-aligned bulbs sorted left→right at `(138.3333,67.3)`, `(180.2222,69.4)`, `(213.5947,70.1)`, `(253.0221,69.4)`, `(288.856,67.3)` (heights 11.6; widths 17.322 / 16.7556). Each bulb is a glow ellipse (opacity .32), rounded cap rect (fill `T.garlandWire`, 2.2 high, rx .5), lamp ellipse (ry 3.4) and highlight ellipse (opacity .9, fill `T.plateShine`); no old circles/extra glints. Bulb colors follow `[garland1, garland2, garland3, garland4, garland1]`. The two alternating `.q-anim q-garland` groups (`--dl:-.95s` on odd) and animation node count are unchanged.
- **NixOS line:** new `NIXOS_ICON_LINE` is Figma's 21.68×18 snowflake path placed at `translate(49 308)` with `fill="${T.nixIcon}"`; the existing `NIXOS_PATH` / `data/icon-paths.json` nixos entry is left untouched for the avatar bigflake and orb icons. `textNode()` gained optional `sx` / `sy` non-uniform scale parameters; the label is generated from the same `text-shapes.json` glyphs at `x 79.4451, y 323.6019, size 13, tracking .45, sx 1.5358436735, sy 1.4765162922` (glyph bbox fit error ≤0.0002 px against Figma).
- **Role line:** `ROLE_BASE` 196 → 200.62 and the role text x offset shifts by −1.989 (`X - lsb - 1.989`), reproducing Figma's `translate(48.24 200.62) scale(.22)` with all 19 glyphs unchanged.
- **Cache-busting & measurements:** `README_VER = '-v96'`; all `-v95` hero-card/strip files removed, 18 new strip tiles and 2 new card files generated. All 38 `assets/*.svg` are XML-valid; no forbidden tags / live `<text>` / non-token hex / external resources / `?v=`. Measured: `hero-dark.svg` 129 139 B, `hero-light.svg` 129 096 B (≤150 KB); `hero-card-dark-v96.svg` 116 032 B, `hero-card-light-v96.svg` 115 973 B (≤130 KB); strip tiles 6 506–12 458 B (≤20 KB); socials v12 unchanged: `socials-dark.svg` 42 575 B, `socials-light.svg` 42 553 B (≤44 KB), 14 tiles 15 846–26 370 B. README references 34 existing SVGs (20 `-v96` + 14 `-v12`), 11 anchors, synced with `data/readme-banner.html`, visible payload ≈342.7 / 342.8 KiB dark/light (≤500 KB). Animation checks: hero 87 `getAnimations` (80 CSS nodes + 3 SMIL), card 65 `getAnimations` (65 CSS + 3 SMIL), strips 3 / 0, socials 31; `prefers-reduced-motion: reduce` gives 0 animations, full static typed text (193×32 px) and static full frost. Layout test passes at 846/823/640/390/358 px in both themes.

---

## Appendix — About block v2 (`About me` heading + winter fireplace banner)

Redesign of the About block after first-round feedback: the hero and socials strip (v9.6 / v12) are the visual reference. `tools/build-about.mjs` (Node only, reads `data/tokens.json`, `data/banner-copy.json`, `data/text-shapes.json`) generates `assets/about-dark-v3.svg` and `assets/about-light-v3.svg` (both **840×332**) and `data/readme-about.html`; `README.md` gets the single centered `<picture>` block directly after the socials strip. The v3 filename is a cache-busting rebuild of v2 with identical artwork: all text stays Golos Text SemiBold (wght 600) outlines, the same font/glyphs as the hero and socials banners (`data/text-shapes.json` unchanged). The generator deletes stale `about-*-v*.svg` files.

- **Harmonised backdrop (same language as hero/socials):** vertical gradient `night-900 → night-800 → night-700` (dark) / `snow → rgba(165,228,255,.72) → rgba(76,195,242,.34)` (light); radial top glow at cx 420, top band, side gradients, two soft sheen ellipses, 22×22 noise pattern, animated ribbons (`q-rib1` 16 s, `q-rib2` 20 s), three drifting snow-dot layers (`q-snow-a/b/c`, 9 / 14 / 21 s), animated bokeh (`q-drift`), four procedural corner ferns (`fern`/`fernSvg`), 19 cross sparkles, four crystal stars, bottom vignette. Small festive details are reused from the socials strip: top garland swag (`M212 7 → control 510 44 → 806 7`, 7 bulbs with glow, gold anchors, 2 hanging balls at x 282 / 740), left cluster (gingerbread, bell, gift, holly, candy cane at x 42–146 y 290–306) and right cluster (gift, cane, holly, bell, gingerbread at x 660–746), 3 twinkling stars. All hex colours are `data/tokens.json` tokens, other tints are `rgba()`.
- **Header (y 0–52):** new seal at (38, 26) — 12-petal scalloped badge (petals r 5.4 on radius 9.6 + inner circle r 12.6, `q-seal` gradient `snow → ice-300` dark / `night-800 → night-700` light, halo `q-sealglow`) with a **Q monogram cut-out** (ring r 5.6 + diagonal tail, `sealCut`) and an arc highlight. Title `About me` now in **Golos Text 600, 26 px** at x 62 baseline 35.1 (`q-tin` 120 ms), same family as every other README label; twinkle at (804, 26).
- **Raised layout:** header is 52 px tall; three glass buttons sit **12 px higher** than v1 at x 24, 480×64 rx 22, **y 54 / 130 / 206** (gap 12 px); fireplace plaque at **x 528, y 54**, 288×240 rx 28. Liquid glass built from hero/socials palette: glass fill gradient, rim gradient, diagonal sheen paths, ice reflection, bottom shadow, top/bottom rim light arcs, snow cap top-right (`CAP_BTN`, scale .6), snowflake glyph at (21, 32), twinkle at (460, 32).
- **Unified typography:** all four copy keys (`aboutTitle`, `aboutLine1..3`) are now `golos` in `data/banner-copy.json`; `data/text-shapes.json` regenerated (97 597 B, 34 unique glyphs ≈ 11.3 KB of path data). The three lines are all **17 px, weight 500, one colour/opacity per theme, no tracking, centred**: `18-year-old full-stack developer` (15.407 em ≈ 262 px), `Programs & utilities for Windows and Linux` (20.68 em ≈ 352 px), `Web design · 3D models · Automation · AI control` (23.51 em ≈ 400 px, 40 px clear on each side of the 480 px button).
- **Fireplace plaque artwork (287×240 + garland outside clip):** unchanged winter set — brick chimney/body with mortar, mantel, arched surround, firebox, hearth, logs; 5 flame layers; fire glow; 7 embers; 2 mantel candles; holly wreath with Q medallion; holly sprigs; red and blue stockings; 4 wrapped gifts; garland wire `M26 12C98 40 190 40 262 12` with 6 coloured bulbs (4 colour gradients) + gold anchors; hanging ornaments Gold (44,106 r 12) and Ice (244,105 r 10); snow caps TL/TR; 4 rotating snowflakes; 3 live twinkles + 4 static stars; dust specks.
- **Snow lies naturally:** the heavy three-layer snowbank from v1 is gone. A single socials-style **snow lip** hugs the bottom edge (`M0 309 … 840 312` wave, baseline y 309–322, ~10 px thick) with soft drop shadow, `q-snow` gradient, `snowEdge` crest stroke and 11 sparkle dots, growing in via `q-driftgrow` (7 s, origin bottom). No snow on the hearth/fireplace. Decor clusters sit on the snow line. Plus 3 background snow layers and 4 falling snowflake glyphs (`q-fall`, 9.6–12.4 s).
- **Animations (CSS only; 79 `getAnimations` in both themes, 0 page errors):** `q-bgin` .6 s backdrop fade/scale; `q-scenein` .55 s scene fade; `q-rib1/q-rib2` drifting ribbons; `q-snow-a/b/c` falling dot layers; `q-drift` bokeh drift; `q-pop` buttons 80/170/260 ms, plaque 150 ms, garland 200 ms, decor 480/560 ms; `q-medin` Q-seal pop; `q-tin` title slide-in; `q-tw` 7 live twinkles; `q-bglint` **per-button glint sweep** (clipped inside `q-btnclip`, 7.8 s, staggered −2.6 s, translateX 0→700 px, opacity 0→.9→0) and `q-pglint` plaque sweep (clipped in `q-plqclip`, 9 s, skew −18°, 0→540 px); `q-capgrow` snow caps (5 caps, 420–930 ms delays, 5.6 s grow from bottom); `q-pglint`/`q-bglint` verified visibly crossing the glass. Fireplace: `q-ignite` one-shot ignition 1.4 s delays .38–.62 s (verified opacity 0 @ 200 ms → .93–1 @ 900 ms) then infinite `q-flick` 5 groups; `q-fglow` fire glow 1.8 s; `q-ember` 7 embers 2.8 s; `q-cflame` 2 candles .8 s; `q-bglow` 6 bulbs 1.9 s + `q-blink` 6 lamps 2.6 s; `q-rot` 4 snowflakes 26 s; `q-fall` 4 flakes. **Freezing like the hero:** `q-freeze` (12 s ease-in-out infinite) wraps the ice veil/top/bottom/side gradients, 4 inner-corner frost ferns, 14 cross dust sparkles and 4 crystal stars, cycling opacity .08→1 (verified .08 @ 0 → 1 @ 4.2 s → .21 @ 13 s). Bottom lip `q-driftgrow` + `q-driftdots` verified 0→1 scaleY. `@media (prefers-reduced-motion: reduce)` sets `animation:none!important` on all `q-*` classes → **0 running animations**, full static artwork.
- **Budgets & checks (measured):** `about-dark-v3.svg` 98 396 B, `about-light-v3.svg` 98 595 B (79 animated nodes, ≤ 90; 34 glyph defs ≈ 11.3 KB, gradients/clips/CSS compacted, unused defs pruned). README visible payload **≈438.8 KiB dark / ≈439.1 KiB light** (≤ 500 KB). All three README SVGs blocks reference 36 existing assets (0 missing). SVG XML-valid; 0 forbidden constructs (`<script>`, `<foreignObject>`, live `<text>`, `<image>`, `xlink`, external resources, `?v=`, `transition: all`); all hex colours from `data/tokens.json`. README layout at 846/823/640/390/358 px, dark + light: 0 horizontal overflow, 18/18 images loaded (About 791×313 at 823 px). Visual QA screenshots (Playwright/Chromium 2×): `/tmp/opencode/ba/about-{dark,light}.png`, animation frames `/tmp/opencode/ba/anim-{dark,light}-{200,900,1800,4200,7000,13000}.png`, README previews `/tmp/opencode/ba/readme-preview-{dark,light}.png`. Figma recreation of the third banner (Golos Text vector outlines, same as hero/socials) imported as editable vector node trees via Figma MCP after loading the `figma-use` + `figma-generate-design` skills: nodes `2:70` (dark 840×332) and `2:1835` (light 840×332) in the main editable file `asfTzx5yXM0X6AMjMxiNVm`, and duplicates `5:70`/`5:1835` in `NozmcHmlq1AmOP1cbmLvDT`. The old HTML mock at `NozmcHmlq1AmOP1cbmLvDT` node `3:2` could not be removed because `use_figma` is blocked by the Starter-plan MCP call limit; the user file `Fefvo9BYvdkHYsUchDmerv` was left untouched.

---

## Appendix — Banner v9.7 (Golos Text everywhere, Fredoka removed; About v4 + smoother GitHub motion)

Final feedback pass: editable Figma layers, current hero in Figma, one typeface for all copy, richer About background and smoother animations on GitHub.

- **Single typeface everywhere:** `data/banner-copy.json` `name.font` changed `fredoka` → `golos`; all 19 keys now use **Golos Text SemiBold (wght 600)**. `tools/shape-texts.py` supports only `golos` (`assets/fonts/GolosText[wght].ttf`); `assets/fonts/Fredoka[wdth,wght].ttf` and `OFL-Fredoka.txt` deleted. Regenerated `data/text-shapes.json` (95 780 B) has one `golos` key, no Fredoka glyphs. `Qbert` is 2.764 em wide with lsb .0503 em: at `NAME_SIZE=100` ink runs x 46.97 → 323.37 inside the unchanged plate `{38,62,298,102,30}` (≈9 px left / 12.6 px right padding); `NAME_BASE=148`, hat/garland/scarf unchanged. `README_VER = '-v97'`; all `-v96` hero-card/strip files removed.
- **Hero measurements:** `hero-dark.svg` 127 095 B, `hero-light.svg` 127 052 B (≤150 KB); `hero-card-dark-v97.svg` 113 990 B, `hero-card-light-v97.svg` 113 931 B (≤130 KB); 18 strip tiles `-v97` 6 506–12 458 B (≤20 KB); socials v12 unchanged (31 animations, 14 tiles); README 36 existing refs (2 card v97 + 18 strip v97 + 14 socials v12 + 2 about v4), 0 missing, no `?v=`. Visible payload ≈453.1 KiB dark / 453.6 KiB light (≤500 KB). Layout OK at 846/823/640/390/358 px both themes; 18/18 images loaded; no overflow. Hero/card animation counts unchanged: 87 `getAnimations` hero (80 CSS nodes + 3 SMIL), 65 card (65 CSS + 3 SMIL), reduced motion 0; individual count breakdowns unchanged (no breaking motions).
- **About v4 (`assets/about-{dark,light}-v4.svg`, 840×332):** `tools/build-about.mjs` `VER='v4'`; deletes stale `about-*-v*.svg`; `README.md` About `<picture>` block rebuilt to v4 (`data/readme-about.html`).
  - **More background detail:** dark/light token-based moon at (704,35) with halo/craters; two constellations (faint lines + pinpoint stars); 12 sparkle stars (only 2 live); 35 pinpoint stars; 6 small crystal sky flakes; far mountain ridge with snow caps/shading strokes; rolling near snow hills; 29 procedural pines on the ridge; 10 snow tufts; two tiny lit cabins at (246,315) and (612,315) with snow roofs, log lines, warm windows/door, icicles and chimney smoke; extra hanging gold star and crystal flake charms on the top garland; static aurora ellipses instead of moving ribbons. All exact About copy unchanged, Golos Text 600 only.
  - **Smoother GitHub motion (structural, since local Chromium renders both versions at ~60 fps):** removed the huge-group `scale(1.1→1.03)` freeze transform (`q-freeze` now opacity-only on the frost group; ice veil static outside); removed button `q-bglint` and plaque `q-pglint` sweeps; removed all `q-rot` snowflake loops (4 → 2 live `q-blink` opacity-only flakes); removed `q-bglow` bulb glow transforms (bulb glows static, lamps group `q-blink`); grouped all 7 garland bulbs into 2 parity groups (`.q-anim q-blink`) instead of 7 nodes; aurora ribbons static; embers reduced 7 → 5; kept only opacity/translate for snow, bokeh drift, embers and twinkles; flames/candles keep small local scale/skew. Removed unused keyframes/classes.
  - **Counts/size:** 69 animated nodes in both themes (was 78/79; ≤90) — `q-tw` 11, `q-blink` 10, `q-pop` 7, `q-capgrow` 5, `q-ignite` 5, `q-flick` 5, `q-ember` 5, `q-fall` 4, `q-twinkle` 3, `q-cflame` 2, and one each of `q-bgin`, `q-scenein`, `q-medin`, `q-tin`, `q-fglow`, `q-freeze`, `q-driftgrow`, `q-driftdots`, `q-drift`, `q-snow-a/b/c`. `about-dark-v4.svg` 115 160 B, `about-light-v4.svg` 115 510 B. Reduced motion: 0 running animations. XML valid; no forbidden constructs/live text/external resources; all hex colours from tokens. Layout/screenshot QA both themes: `/tmp/opencode/ba/{shot,layout}.mjs`, PNGs `/tmp/opencode/ba/about-{dark,light}.png`.
- **Figma sync and editability limitation:** `upload_assets` (after `create_session`) imported vector trees into main editable file `asfTzx5yXM0X6AMjMxiNVm`: hero dark `Qubert-Hero-v9.7-Golos-Dark.svg` → node `12:139` (`b2b841235846c3174d34e764976d9a7a0f6a06d3`); hero light → node `12:3803` (`9b903c3594dd84bac9cf3faaaf8940c03d498d95`); About v4 dark → node `12:5380` (`e41afe2f73cfe1c5c39ef8c918252f82e6e81ae3`); About v4 light → node `12:1716` (`9b5526e718d159bf4852cca81adc58a0137827d2`). These are separate editable vector layers, but text remains outlines. True editable TEXT layers could not be generated: `tools.figma.use_figma` and `tools.figma.html_to_figma` (tested with fresh `promptId` in `NozmcHmlq1AmOP1cbmLvDT`) both return Figma Starter-plan MCP limit error; `generate_figma_design` only captures raster/outlines. Old nodes (hero `1:2`, About `2:70`/`2:1835`, socials `1:2113`; clean file `NozmcHmlq1AmOP1cbmLvDT` old mock `3:2`, capture `6:2`, duplicates `5:70`/`5:1835`) remain because deletion requires quota-blocked tools. User's original file `Fefvo9BYvdkHYsUchDmerv` was never modified.
- **Placeholder links:** `data/profile.json` still uses `https://t.me/` and `https://discord.com/` — replace with real handles when ready.

---

## Appendix — Projects banner v4 (animated winter scene, 840×450)

Feedback pass for the Projects slot: match the neighbouring winter/village banners, add many small snow details and a freezing effect, keep the icon language and typography of the earlier banners, and hang snow / tinsel on the tab-like chips.

- **Assets:** `assets/projects-dark-v4.svg` (262 274 B) and `assets/projects-light-v4.svg` (262 384 B), generated by `tools/build-projects.py` (`python3`, stdlib only) from shaped text in `data/projects-text-shapes.json`. `tools/shape-projects-text.py` (HarfBuzz/fontTools) regenerates the outlines: Unbounded 600 31 px title, Unbounded 600 19.5 px repo names, Golos Text 500 13.4 px descriptions, Golos Text chip/tile/pill labels, JetBrains Mono 400 9 px owner and 7.8 px links. README block: `data/readme-projects.html`, placed after About and before Tech stack.
- **Canvas:** 840×450 viewBox, window body `(0,10,840,440)` rx 28; top 10 px stays fully transparent (alpha trim reports `840x440+0+10` in both themes). No `<script>`, `<text>`, external URLs, @import or raster images; all copy is outline paths; CSS keyframes only.
- **Header:** frozen folder badge at (54,45) r20 with snow roof + icicles, `Projects` at x 84 baseline 57, moon at (600,48) r11.5 with animated halo; snow scallop roof with 15 icicles; tinsel garland over 6 spans (supports x −8,132,276,420,566,708,848, sag to y 27) with 18 bulbs, snowflake (282), gold star (360), candy cane (433), bell (520) and bauble (658) charms. Stat pill `2 REPOS · ★ 9` at (690,27,118,32) r16 with snow cap, icicle, two mini bulbs and pulsing star.
- **Repo cards:** `(28,94,384,264)` gold `whitelist` and `(428,94,384,264)` violet `shlyuz`, r22. Each card has a scalloped snow cap with 4 icicles, two tinsel swags (6 bulbs each) + star/snowflake charms, a 46 px rx-14 icon tile (snow cap, icicle, flag or shield-check glyph), mono owner, repo name, star pill (`★ 9` / `★ 0`) with its own snow cap, icicles and mini bulbs, three description lines, divider with snowflake, chips with snow caps (`HTML` + gold dot, `VLESS / VMESS`, `TCP CHECK`, `HOURLY`; `PYTHON` + violet dot, `CLOUDFLARE WARP`, `VLESS / REALITY`), mono repo link, a snow drift housing a miniature vignette (gift + pine; pine + snowman), a clipped periodic glint sweep, corner ice wedges with frost cracks, 25 frost specks, 5 frost ferns and 5 animated snowflakes per card.
- **Village scene (bottom 70–95 px):** two snow hills, distant tree line, two warm-windowed snow houses with chimneys, animated steam and icicles, 11 mid-ground pines (9 lit, 2 plain), two glowing lamp posts, a large foreground snowman at (348,434) and a small one at (774,438), 2 foreground pines at the corners, 6 wrapped gifts, 2 candy canes, 22 snow lumps and 10 twinkles.
- **Snow and freezing:** 4 static-drifting bokeh/snow layers (34 + 28 + 20 + 13 particles, 9/14/21/30 s loops) + 32 falling snowflakes/diamonds with depth-scaled size and drift (22 drawn flakes + 10 tiny diamonds) + frost ferns/crystals at all four window corners with pulsing `p-freeze` opacity (no scale transform).
- **Motion (CSS only, 240 animated nodes/theme):** `p-bg` 1, `p-card` 2, `p-chip` 7, `p-fairy` 34, `p-fall` 32, `p-freeze` 1, `p-glow` 7, `p-pop` 3, `p-shim` 21, `p-snow-a/b/c/d` 4, `p-star` 4, `p-steam` 6, `p-sway` 2, `p-twinkle` 116. The `prefers-reduced-motion` rule stops all of them and hides the glint.
- **OpenPencil sync:** static-importable copies (style/animation wrappers removed, glint sweep dropped) imported as editable vector frames `Projects — dark (v4)` id `2122380712:943` at (0,1150) and `Projects — light (v4)` id `2122380712:2582` at (920,1150) on page `README — banners` (`1483548565:4`) of `qubert-banners.fig` (tab-cc0974-2); exported PNGs at 840×450 match the resvg renders. Frame default fill is white, so the 10 px transparent top strip reads white inside the OpenPencil frame only; README assets keep it transparent.
- **Checks:** both files parse as XML; `resvg` renders without warnings except the expected `@media` skip; alpha trim `840x440+0+10`; text widths from the shaper fit every card/pill/chip (max description 335.8 px inside 340 px card text box, longest chip 81.5 px).

---

## Appendix — Hero banner fix (2026-12-25)

First-banner legibility fix (`Qbert` appeared clipped/garbled and the scarf sat on top of the final `t`).

- **Cause:** `NAME_SIZE = 100` produced a 272 px word inside the 298 px liquid-glass plate (38..336) with only 12 px side margin; `letterScarf(T, 286, 118, 26, 11)` overlapped the stem of `t`.
- **Fix in `tools/build-hero.mjs`:** `NAME_SIZE = 84`, `NAME_W ≈ 228.48`, `NAME_X = PLATE.x + (PLATE.w − NAME_W) / 2 ≈ 72.76` (ink 74.3..301.2, ~33 px plate padding, baseline 148 unchanged); Santa hat wrapped in `translate(64 46) scale(.82)`; scarf moved/resized to `letterScarf(T, 266, 122, 28, 12, { tailDir: 'right' })`.
- **Cache-bust & assets:** `CARD_VER = '-v99'` (`hero-card-dark-v99.svg` 132 308 B, `hero-card-light-v99.svg` 132 086 B); strip tiles remain `-v97`; full hero regenerated (`hero-dark.svg` 145 415 B, `hero-light.svg` 145 209 B). `README.md` and `data/readme-banner.html` reference the v99 cards.
- **Verified:** dark and light themes rendered in Chromium at 840×336 and via live GitHub layout — name fits with breathing room, scarf no longer hides `t`, hat proportionate, role/tagline/NixOS lines and avatar untouched.

---

## Appendix — Projects banner v5 (About-me style, Golos Text SemiBold 600, 840×450)

User pass: unify the Projects banner with the About me v5 / Tech stack v3 language — same typeface family, icy frozen-glass restraint, frost, snow and decorations — while keeping the two repository cards and the icon subjects (folder for whitelist, shield-check for shlyuz) in the icy outline style. README order is now About → Tech stack → Projects (Tech stack and Projects swapped).

- **Assets:** `assets/projects-dark-v5.svg` (178 778 B) and `assets/projects-light-v5.svg` (178 787 B), generated by `tools/build-projects.py` (`python3`, stdlib only) from `data/projects-text-shapes.json`; README block `data/readme-projects.html` (inserted **after** Tech stack, before nothing). Both files parse as XML; no `<text>`, `<script>`, `foreignObject`, external URLs/@import or raster images; all copy is outline paths; CSS keyframes only.
- **Typography (`tools/shape-projects-text.py`, HarfBuzz + fontTools, `/tmp/opencode/fontenv`):** **Golos Text SemiBold 600** for the heading `Projects` (31 px, width 124.3), repo names `whitelist` / `shlyuz` (20 px, 84.6 / 63.0), body lines (13.2 px, max 332.3 px in a 340 px text box) — Unbounded removed. JetBrains Mono kept only for small meta/labels, as in About/Tech stack: owner `qubertuwu /` 9 px 600 (64.9), pill `2 REPOS` 10.5 px 700 (49.5), counts `9`/`0` 11 px 700 (6.6), chips 8.2 px 600 (+0.55 tracking), links 7.8 px 500. `FONTS["golos"].wght` raised 500 → 600.
- **Canvas:** 840×450 viewBox, window `(0,10,840,440)` rx 28 (10 px top strip transparent, matching Tech stack v3); 1.6 px gradient rim inset 1 px + inner hairline; soft top glass sheen; restrained aurora ribbons; 14 icicles hanging from the top rim near both corners; 6 frost ferns (4 corners + 2 sides); snow drifts on the bottom corners. Sky: dark `#060B18→#0B1226→#121C33`, light `#F2FAFF→#D8EEFC→#BBDDF6`; gold only as tiny accent dots, star, toggle dots, tile strokes; violet likewise.
- **Header:** glass repo/book tile 48×48 r15 at (28,32) with snow cap; `Projects` at x 90 baseline 68 (soft offset shadow + three ice diamonds on a thin line at y 79.5); right pill `2 REPOS · ★ 9` (≈115×28 r14, x≈697 y 38) with snow cap, gradient star and count.
- **Repo cards:** `(28,104,384,272)` r22 gold `whitelist` and `(428,104,384,272)` r22 violet `shlyuz`. Each: gradient glass body `#142C4B→#0A1730` / `#1A2148→#0C1630` (light `#FFFFFF→#ECF6FF` / `#FFFFFF→#EDEBFF`) with a restrained accent glow and diagonal sheen, continuous snow cap hugging the rounded top corners with a wavy scalloped bottom (`j-cap`, depth 5.2, side 19), frost ferns in the bottom corners, inner hairline under the snow; 48 px glass icon tile r15 (folder / shield-check icy outline 1.8, accent stroke, snow cap, sparkle); mono owner; 20 px Golos repo name; star pill (★ 9 / ★ 0) with gradient star; three Golos 600 body lines; hairline divider at y 177 with snow diamond; four glass chips h24 (`HTML` + gold dot, `VLESS / VMESS`, `TCP CHECK`, `HOURLY`; `PYTHON` + violet dot, `CLOUDFLARE WARP`, `VLESS / REALITY`); repo link with external-link glyph and dotted underline; thin fairy-light swag under the snow cap (9 tiny bulbs per card, 18 total); 3 static snowflakes (`j-shim`); clipped glint sweep.
- **Village strip (y≈391–450):** back snow hill + front drift with hill stroke, 9 back pines + 1 foreground pine (pines h ≥ 30 carry tiny twinkle lights), two snow-roofed houses with warm windows/icicles/chimney steam, glowing lamp post, snowman, 2 candy canes, 3 small gifts, 9 snow tufts.
- **Snow / sparkles:** 3 drifting dot layers (22/16/12) + 9 foreground falling flakes (4 crystals + 5 dots), 16 sparkling stars (8 `j-tw` + 8 `j-star`), 7 floating ice crystals (`j-shim`), 3 bokeh glows.
- **Checks:** rendered with rsvg-convert (static) and Chromium via `<img>` (animations running, 840×450, naturalWidth 840) in both themes: `/tmp/opencode/shots/projects-{dark,light}-v5.png`, `projects-{dark,light}-v5-chromium.png`, `projects-{dark,light}-v5-reduced.png` (reduced-motion static frame). Contrast and hierarchy reviewed against About v5; text fits every card/pill/chip.
- **Motion:** 127 animated elements per theme, 17 `@keyframes` (`j-bg` 1, `j-scene` 3, `j-card` 2, `j-cap` 4, `j-pop` 15, `j-snow-a/b/c` 3, `j-fall` 9, `j-tw` 8, `j-twinkle` 30, `j-fairy` 18, `j-glow` 5, `j-star` 8, `j-steam` 6, `j-glint` 2, `j-shim` 13); `prefers-reduced-motion: reduce` disables all and hides glint.

---

## Appendix — Projects banner v6 (redesign in the About me v5 material language, 840×450)

Feedback pass: the v5 Projects cards read as flat/synthetic (near-black fill, thin floating caps, noisy per-card swags, clipped toy-like village). v6 borrows the actual About me v5 / Tech stack v3 material system and reuses About v5's village/decoration defs from the generated assets of the same theme.

- **Assets:** `assets/projects-dark-v6.svg` (192 954 B) and `assets/projects-light-v6.svg` (193 199 B), generated by `tools/build-projects.py` (`python3`, stdlib only) from `data/projects-text-shapes.json`; `data/readme-projects.html` regenerated. Old `projects-*-v5.svg` removed. Both files parse as XML; no `<text>`, `<script>`, `foreignObject`, `<animate>`, external URLs/@import or raster images; 56 ids / 50 refs all resolved; CSS keyframes only.
- **Typography (unchanged shapes, `tools/shape-projects-text.py`):** Golos Text SemiBold 600 — title 31 px (width 124.3), repo names 20.5 px (86.7 / 64.5), body 13.2 px 3 lines (max 332.3 px in the 384 px card with 22 px padding; 29.7 px right gap). JetBrains Mono — owner 9.3 px (+0.55 tracking), pill 10.5 px 700 (+0.9), counts 11 px 700, chips 8.6 px 600 (+0.55), links 8.4 px 500 (+0.25). Body size kept 13.2 after testing 12.8 (reverted; no reshape needed).
- **Backdrop (About v5 formula):** deep winter bg gradient (dark `#060B18→#0B1226→#121C33`; light `#F2FBFF→rgba(165,228,255,.72)→rgba(76,195,242,.34)`), radial glow at (420,52) 344×86, 20 px top band, 86 px left/right side sheens, two soft radial sheen ellipses ((168,34) rot −4 opacity .6; (690,86) opacity .45) using About's radial gloss (dark rgba(242,251,255,.10), light rgba(255,255,255,.24)) — replaces v5-iteration hard linear sheen bands/aurora ribbons, noise `j-noise` 22×22 dot pattern, two About-style radial aurora ellipses ((300,42) 300×40, (560,80) 280×38), one slow `j-glow` group of 9 bokeh circles (7 s), 15 static snow dots, plus-sign starfield (dark light strokes, light night strokes). Top-rim icicle clusters at both corners (10 each) and 4 frost ferns.
- **Header:** About-style circular seal at (45,48) r26 — 12 petals around a q-seal gradient disc r12.6, q-sealglow halo r27, cut-out folder glyph (FOLDER_SEAL, dark `#060B18` / light `#F2FBFF`), ice rim ring and specular arc; `Projects` at x=80 baseline 61.2 (soft offset shadow + main title color). Right glass pill `2 REPOS · ★ 9`: computed width from shaped text, 28 px tall r14 at x=812−pw, y=41, gradient `j-pill` + stroke, mono text, accent dot, gradient star, count, shadow, cap path `j-capPill` (capPath(pw,14,t=4.8,amp=1.2,waves=4,hang=10)) with shadow/edge/highlight/sheen arc. Hanging garland arc from (222,17) control (456,60) to (690,17): cord, gold endpoint beads, 8 alternating-colour tweens with halo, star, 2 golden q-bell charms, crystal q-flk charm, 2 glossy baubles.
- **Glass cards:** `(28,106,384,248)` gold `whitelist` and `(428,106,384,248)` violet `shlyuz`, r22. Each: soft offset shadow rect (+6 y), About-v5 plaque glass `j-card` (dark rgba(190,228,255,.26)→rgba(100,165,230,.16) 22%→rgba(32,62,110,.58) 55%→rgba(12,24,46,.88); light white `.98→.93→.88→.82`), clipped per-card accent radial tint (`j-tintGold` / `j-tintViolet`), About diagonal `j-sheenA`/`j-sheenB` highlights (two polygons), corner ice reflection, bottom inner cyan `j-bot` glow, 2 clipped corner frost ferns, 3 static glass snowflakes (`j-shim`) and 3 sparkles kept clear of copy, rim `j-rim` 1.2 px + inner white hairline .8 px, About `capPath(384,22,t=9.5,amp=2.2,waves=7,hang=20)` continuous snow cap (shadow copy + main q-cap gradient, capEdge stroke, highlight line, corner glint arcs, 4 icicle triangles, 5 snow dots, 2 droop strokes). Content: 46×46 r14 accent icon tile (folder / shield-check, stroke 1.78 scaled 1.4, snow sheen curve + sparkle), mono owner, 20.5 px repo name, star pill 26 px (star + count), 3 body lines at y+114/133/152, divider hairline at y+170 with diamond dot, chips h24 r12 (`j-chip`) — HTML + gold dot, VLESS / VMESS, TCP CHECK, HOURLY / PYTHON + violet dot, CLOUDFLARE WARP, VLESS / REALITY; link row at y+232 with external-link outline glyph, mono URL, dotted underline; clipped periodic glass glint sweep (`j-glint`).
- **Village strip:** reuses About v5 `q-horizon` + `q-bg-decor` + `q-snow`/`q-snowLip`-equivalent (extracted by balanced-element grab + transitive url(#)/href=\"#\" dependency resolution from `assets/about-{dark,light}-v5.svg`) placed with `translate(0 118)` (About 332 canvas → 450 canvas), own front snow lip (edge path at y≈427–441, V450, shadow edge, fill url(#q-snow), highlight line, 11 snow dots), two small snowmen at x≈352/572 base y≈438 (3 snowballs with highlight + outline, twig arms, coal eyes, carrot, coal buttons, red scarf + tail, hat + brim + snow tuft), and corner clusters gingerbread/cane/gifts/holly/bells/pines, matching About v5 exactly. Extracted defs include q-horizon, q-bg-decor, q-flk, q-ball, q-bell, q-snow, q-seal, q-sealglow and their gradients.
- **Snow/sparkles:** 3 seamless dot snow layers (`j-snow-a/b/c`, 11/10/10 dots), 6 falling flakes (`j-fall`, 9.2–13.6 s, scale .42–.58), 16 sparkle stars (`j-tw`/`j-star` alternating, some gold `#FFD166`) + 6 floating crystal flakes (`j-shim`) across title/sky/cards/village.
- **Motion:** 83 animated elements per theme, 16 `@keyframes` (`j-bg` 1, `j-scene` 4, `j-card` 2, `j-cap` 3, `j-pop` 19, `j-snow-a/b/c` 3, `j-fall` 6, `j-tw` 14, `j-fairy` 8, `j-glow` 1, `j-star` 8, `j-glint` 2, `j-shim` 12). Reduced-motion `animation:none!important` gives 0 running animations and a complete static frame; `.j-glint` stays hidden.
- **Checks:** rsvg-convert renders `/tmp/opencode/look/projects-{dark,light}-v6.png`; Chromium via SVG document in Playwright (normal 83 animations, reduced 0, `prefers-reduced-motion` true, `.j-pop` opacity 1, `.j-glint` 0) screenshots `/tmp/opencode/shots/projects-{dark,light}-v6-{chromium,reduced}.png`, visually reviewed against About v5 renders.
- **README:** order About → Tech stack → Projects (from v5); now references `hero-card-*-v100.svg` and `projects-*-v6.svg`; `data/readme-*.html` in sync.

---

## Appendix — Hero card title fill fix (`hero-card-*-v100`)

- **Cause:** dark-theme `Qbert` name was almost invisible. The name text `<use href="#q-nw" ... fill="url(#q-name-g)">` used translucent glass stops (`nameGlassTop/Mid/Bot`: dark rgba(242,251,255,.90)→rgba(165,228,255,.52)→rgba(76,195,242,.38)), which vanished over the dark plate; the light theme only looked fine because its glass stops were dark navy.
- **Fix (`tools/build-hero.mjs`):** `q-name-g` now uses opaque `T.nameA` at 0 and .55 → `T.nameB` at 1 (dark snow→ice-300 gradient, light night navy), and `CARD_VER = '-v100'` (old `hero-card-*-v99.svg` deleted, `hero-card-{dark,light}-v100.svg` 132 267 / 132 053 B generated along with `hero-{dark,light}.svg` and `data/readme-banner.html`). No layout/animation changes; README references updated to v100.

---

## Appendix — Hero card name restored to v98 size/glass (`hero-card-*-v101`) + Projects v7 (removed; superseded by v8)

- **Hero v101 (`tools/build-hero.mjs`):** restores the v98 nickname geometry and glass colour exactly as in the old Figma template / `figma-static/orig/hero-card-*-v98.svg`: `NAME_SIZE = 100`, `NAME_X = X - lsb('name', NAME_SIZE)` (x=52), `santaHat(T, 58, 38, 71, 62)`, `letterScarf(T, 286, 118, 26, 11, {tailDir:'right'})`, and `q-name-g` stops `T.nameGlassTop → T.nameGlassMid (.55) → T.nameGlassBot` (dark rgba(242,251,255,.90)→rgba(165,228,255,.52)→rgba(76,195,242,.38); light rgba(11,18,38,.95)→rgba(18,28,51,.84)→rgba(18,28,51,.66)). `CARD_VER = '-v101'`; old `hero-card-*-v100.svg` deleted; `assets/hero-card-{dark,light}-v101.svg` 132 267 / 132 045 B, `assets/hero-{dark,light}.svg`, `data/readme-banner.html` regenerated.
- **Projects v7 (`tools/build-projects.py`, `python3`, stdlib only; `data/projects-text-shapes.json`):** new concept **Orbital Mission Control / aerospace HUD** replacing the winter glass cards + village. `VER='v7'`, new `TITLE`/`ALT`/`DESC`; writes `assets/projects-{dark,light}-v7.svg` (129 503 / 129 462 B) and `data/readme-projects.html`; old v6 files removed.
- **Composition (840×450):** outer window `(0,10,840,440)` rx 28 with transparent 10 px top strip like every banner; background dark deep-space `#030711→#0B1D39` / light blueprint `#F5FBFF→#CBE6FC`; blueprint grid (minor 28 px, major 112 px), star field + 3 constellations (animated twinkles), orbit rings centred at (420,454) with satellites/arcs, planet horizon (planet center 420,700 r 302) with atmospheric rim glow, radar dial at bottom-left (centre ~ (48,414) r 34; sweep + rings), scanline/star glints, bottom telemetry bars, tiny satellite at bottom-right.
- **Header:** ringed planet emblem at (48,48) (orbit ellipse + 3 orbit nodes), `Projects` outlined title scaled 1.12 at x=86 baseline ~63.5 with accent underline bar; right HUD tag chamfered pill `2 REPOS ★ 9` at (688..814, 36..66) with cyan status dot, star, count; dot "LIVE" is inside tag.
- **Panels:** chamfered (cut-corner) telemetry panels `(28,108,384,270)` gold (`whitelist`) and `(428,108,384,270)` violet (`shlyuz`), cut corners 18 px, accent 1.2 px border + darker inner grid, corner brackets, clipped scan sweep and periodic glass glint; subtle inner vertical tick ruler and bottom telemetry bar chart (5 bars per card, animated scaleY `j-signal`); index markers `01` / `02` as seven-segment stroke glyphs at top-right; accent equalizer-like bars at bottom right of each panel.
- **Panel content:** icon tile 46×46 chamfer (folder for whitelist, shield-check for shlyuz) with corner accent + small "plate" glint, mono owner `qubertuwu /`, repo name outline (Golos 600, 20.5 px), star badge chamfer (star + count 9/0), 3-line body text (13.2 px Golos 600, unchanged copy), divider with center diamond tick, chips as chamfered outline tags (HTML / VLESS / VMESS, TCP CHECK, HOURLY; PYTHON, CLOUDFLARE WARP, VLESS / REALITY), link row with external-link glyph + mono URL + dotted underline. All text as outlines from `data/projects-text-shapes.json` (no `<text>`, `<script>`, SMIL, `<image>` or external URL); 21 ids / 18 refs, zero missing/duplicates; parses as XML; CSS keyframes only.
- **README:** references `hero-card-*-v101.svg` and `projects-*-v7.svg`; `data/readme-*.html` in sync.

---

## Appendix — Projects v8 (Winter showcase: wide glass panels, same About v5 winter language)

Feedback: Projects v7's orbital/blueprint concept was rejected — it must stay in the owner's winter New Year style with the same font, liquid glass and folder/shield icons, but be a different composition. v7 and its assets were removed from the repo/Figma/OpenPencil; Hero v101 is untouched.

- **Assets:** `assets/projects-dark-v8.svg` (180 271 B) and `assets/projects-light-v8.svg` (180 412 B) generated by `tools/build-projects.py` (`VER='v8'`, `python3`, stdlib only) from `data/projects-text-shapes.json` and the existing `about-{dark,light}-v5.svg` defs; `data/readme-projects.html` regenerated with a new winter-showcase `ALT`; `VER` in README updated to v8. v7 generator saved outside the repo as `/tmp/opencode/build-projects-v7.py`.
- **Concept:** two full-width horizontal glass "showcases" instead of two vertical cards: panels `(28, 98, 784, 134)` gold `whitelist` and `(28, 240, 784, 134)` violet `shlyuz`, r22; the same About v5 glass recipe (`j-card`, accent tints, sheenA/B, ice reflection, bottom cyan glow, rim + inner hairline, corner frost ferns, static glass flakes/sparkles), new wide snow cap `cap_path(784, 22, t=9.5, amp=2.2, waves=11, hang=20)` (`j-capWide`) with highlight line, 10 icicle triangles, 11 snow dots and 3 droop strokes; clips `j-panelL` / `j-panelR`; glass glint sweeps `--gw:960`.
- **Showcase content (single horizontal row):** 50×50 r15 icon tile at `(x0+24, y0+42)` (folder / shield-check, same `ICON_FOLDER` / `ICON_SHIELD` + check, scale 1.52, sparkle), mono owner at `(x0+90, y0+57)`, repo name baseline `y0+87`, star pill 26 px at top right (`x0+w-24-sw`, `y0+42`); vertical divider at `x0+234` with a gold/violet diamond at `y0+76`; body copy at `x0+252`, baselines `y0+47 / +65.5 / +84`; chips at `x0+252, y0+98` (same chips/labels); link row right-aligned `lx = x0+760-tw(link)`, baseline `y0+112.5` with external-link icon and dotted underline. Header, garland, backdrop, snow layers, falling flakes, sparkles, frame dressing and snowy village (horizon + snowmen + q-bg-decor + front snow lip) are reused unchanged from v6; the village sits below the panels.
- **Validation:** XML parses; 61 unique ids / 54 refs resolved, 0 missing, 0 duplicates (q-horizon/q-bg-decor excluded from defs duplicates since they are inserted in the body once); no `<text>/<script>/<foreignObject>/<image>/SMIL`/external URLs; 16 keyframes, CSS-only. Chromium direct-SVG: 85 running animations normal → 0 with `prefers-reduced-motion: reduce`; `.j-pop`/`.j-card`/`.j-bg` opacity 1; `.j-glint` 0. Renders `/tmp/opencode/projects-{dark,light}-v8.png`, screenshots `/tmp/opencode/shots/projects-{dark,light}-v8-{chromium,reduced}.png`; visually checked dark/light, all copy readable and clear of decorations.
- **README:** order unchanged (About → Tech stack → Projects); references `hero-card-*-v101.svg` and `projects-*-v8.svg`; `data/readme-*.html` in sync.

---

## Appendix — Projects v9 (Square glass cards side by side + freezing/rime + exCode)

Feedback: «супер только добавь эффект замерсания еще иния и сами работы вот плашки проктов переделай вообще сделай чтоб они были по горизонтали и квадратные а так же замены whitelist на exCode информацию возьми на гитхабе». v8's wide showcases were replaced by two square cards placed horizontally side by side; the repo `whitelist` was replaced by `exCode` (GitHub data) and a freezing/rime layer was added to cards and the window.

- **Assets:** `assets/projects-dark-v9.svg` (207 250 B) and `assets/projects-light-v9.svg` (207 402 B) generated by `tools/build-projects.py` (`VER='v9'`, stdlib only) from `data/projects-text-shapes.json` and `about-{dark,light}-v5.svg`; `projects-*-v8.svg` removed. Text outlines regenerated by `tools/shape-projects-text.py` (Golos Text 600 + JetBrains Mono; `exCode`, new body lines/chips/links, count `0`); `count|9`, `whitelist` strings dropped.
- **Cards (square, horizontal row):** `CARD = 320`; gold `exCode` at `(84, 84, 320, 320)` and violet `shlyuz` at `(436, 84, 320, 320)`, r22, 32 px gap, centred margins 84; clips `j-panelL` / `j-panelR`; square snow cap `cap_path(320, 22, t=9.5, amp=2.2, waves=4, hang=20)` (`j-capCard`), shadow rect +7 y, About v5 glass `j-card`, accent tints, sheenA/B polygons, corner ice reflection `j-iceRefl`, bottom cyan `j-bot` glow, rim `j-rim` 1.2 px + inner white hairline .8 px. Cap: highlight line, both corner gloss arcs, 7 icicles (36/82/130/176/222/266/294), 8 snow dots, 3 droop strokes.
- **Card content:** 54×54 r16 icon tile at `(x0+24, y0+38)` (folder for exCode, shield-check for shlyuz, scale 1.64, sheen + sparkle); mono owner `qubertuwu /` at `(x0+90, y0+56)`; repo name baseline `y0+86`; star pill 26 px at top-right `(x0+320-24-sw, y0+40)` with `★ 0` on both; horizontal divider at `y0+106` with centre snow diamond; Golos 600 body lines at `y0+131 + 20·i` (exCode 4 lines: «eXCode — desktop fork of OpenCode / rewritten in Rust + Rune with / Liquid Glass, Material You (M3) / and 34 built-in themes.»; shlyuz 3 lines unchanged); glass chips h24 r12 at `(x0+24, y0+210)` — exCode `RUST` (gold dot), `LIQUID GLASS`, `MATERIAL YOU`; shlyuz `PYTHON` (violet dot), `CLOUDFLARE WARP`, `VLESS / REALITY`; footer at `y0+286`: snowflake ornament + dotted leader left, external-link glyph + mono URL (`github.com/qubertuwu/exCode` / `…/shlyuz`) + dotted underline right-aligned; clipped glint sweep (`--gw:430px`).
- **Freezing effect (иней):** inside each clipped card a `.j-freeze` group (fade/scale-in, `--d: card+380 ms`) with edge frost rects on all four sides (`j-frostL/R/B`, 18 px; `j-rimeTop` band 48 px), wavy top rime glaze path (`rime_top()`, gradient `j-rimeTop`), bottom-corner rime drifts (`j-rimeBot`), 5 frost ferns in corners, 3 ice crystals (`flake_d`), 2 frozen cracks (top-left / bottom-right), 6 frozen droplets with highlights along the bottom inner edge. Global `freeze_overlay()` (`.j-freeze`, `--d:220 ms`) over the window: edge frost rects (left/right 28 px, top 24 px, bottom 20 px via `j-frostL/R/T/B`), 7 frost ferns in window corners/mid sides, 4 ice crystals, 4 frozen corner cracks, 26 ice speckles. Palette keys `frost`, `fernOp`, `iceBot`, `crack` added (dark frost `#E6F6FF`, light `#6FB4E4`); 17 `@keyframes` (new `j-freeze`), CSS only.
- **Header:** pill `2 REPOS ★ 0` (both repos 0 stars), title, seal, garland unchanged; village/snow/sparkles/frame dressing unchanged.
- **GitHub data for exCode (queried 2026-12-27):** `qubertuwu/exCode` — description «eXCode — Desktop fork of OpenCode (Rust + Rune)», language Rust, stars 0, forks 0, issues 0, topics [], created 2026-12-21, pushed 2026-12-26; latest release v0.9.0 «Material You (M3 Expressive) Connected UI, Fixed Mascot & AppImage/EXE» (2026-12-25), prior v0.8.0 optical Liquid Glass; `packages/desktop/README.md`: OpenCode Desktop rewritten in Rust on Rune, 10–100× faster/lighter, native macOS/Windows/Linux; 34 themes in `packages/cli-rs/crates/ui/src/theme/generated/themes.json`. shlyuz stays Python, 0 stars, copy/chips unchanged.
- **Validation:** XML parses; 67 unique ids / 60 refs resolved, 0 missing, 0 duplicates; no `<text>/<script>/<foreignObject>/<image>/SMIL`/external URLs; 17 keyframes; Chromium direct-SVG: 87 animations normal → 0 under `prefers-reduced-motion: reduce`, `.j-freeze` opacity 1, `.j-glint` 0. Renders `/tmp/opencode/projects-{dark,light}-v9.png`, Chromium shots `/tmp/opencode/shots/projects-{dark,light}-v9-{chromium,reduced}.png`.
- **README:** order unchanged (About → Tech stack → Projects); references `hero-card-*-v101.svg` and `projects-*-v9.svg`; `data/readme-projects.html` regenerated with new ALT (`exCode` Rust ★ 0, square cards side by side).

## Appendix — Projects v10 (festive winter cards: garlands, snowflakes, stronger gold/violet)

Feedback: «Переделай эти две карточки они мне не нравятся» → chosen direction «Сделать более „зимними“ и нарядными»: the two square cards side by side (exCode gold / shlyuz violet) stay, but get festive New Year dressing and stronger accent contrast.

- **Assets:** `assets/projects-dark-v10.svg` (226 123 B) and `assets/projects-light-v10.svg` (226 212 B) generated by `tools/build-projects.py` (`VER='v10'`, text shapes unchanged); `projects-*-v9.svg` removed.
- **Accent contrast:** stronger gold/violet tints (`j-tintGold` / `j-tintViolet`) plus a second accent pool glowing from the lower-right corner; outer accent halo stroke around the card; main card rim now accent gradient `j-rimGold` / `j-rimViolet` (1.9 px) with inner glass hairline + white hairline; dotted inner festive frame (inset 6.5 px, r17, 1.6/5.4 dash, accent gradient); bottom accent glow bar `j-barGold` / `j-barViolet` (inset 46 px, 2.2 px high); tile gets an accent halo disc r46; star pill and chip strokes tinted gold/violet.
- **Garland on each card:** cord `M(x0+14, y0+11) Q(x0+160, y0+38) (x0+306, y0+11)` drawn over the snow cap, 8 coloured bulbs (`j-fairy` twinkle) at t = .07/.165/.27/.37/.63/.73/.835/.93 with halo + specular, 2 hanging side baubles near the ends (gold card: red + gold; violet card: cyan + red), centre charm hanging at t=.5: golden star (`star_d(5.7)`) on exCode, crystal snowflake (`flake_d(6.2)`) on shlyuz (both `j-tw`).
- **Snowflakes & sparkles:** 4 bigger glass snowflakes via `j-shim` (r 11.5/6.0/8.5/5.5; accent-coloured + frost-coloured, opacities .20–.30), 5 twinkling `j-star` sparkle stars around the margins, 4 tiny static sparkles + 6 ice dots; snow cap gets 5 twinkling mini stars + 3 berry dots.
- **Frost:** added `frost_vine()` curling frost vines along both inner side edges (inside `.j-freeze`), keeping rime glaze, ferns, crystals, cracks and droplets; footer snowflake ornament enlarged to `flake_d(8.4)` in accent colour.
- **Motion:** no new keyframes (still 17); `j-fairy`, `j-tw`, `j-star`, `j-shim`, `j-freeze`, `j-pop`, `j-card`, `j-cap`, `j-glint` reused; Chromium direct-SVG: 129 animations normal → 0 with `prefers-reduced-motion: reduce` (static frame keeps bulbs, charms, flakes and frost visible).
- **Validation:** XML ok; 71 unique ids / refs resolved, 0 missing, 0 duplicates; no `<text>/<script>/<foreignObject>/<image>/SMIL`/external URLs; 17 keyframes. Renders `/tmp/opencode/projects-{dark,light}-v10.png`, Chromium shots `/tmp/opencode/shots/projects-{dark,light}-v10-{chromium,reduced}.png`.
- **README/data:** `data/readme-projects.html` and `README.md` now point to `projects-{dark,light}-v10.svg` with festive ALT.

## Appendix — Projects v11 (polish: side fairy lights, snowbank drift, rim sparkles, accent halos)

Feedback: «Чего то не хватает езе подделай». Polish pass over v10 without changing layout or copy.

- **Assets:** `assets/projects-{dark,light}-v11.svg` (235 550 / 235 631 B, `tools/build-projects.py` `VER='v11'`, text shapes unchanged); `projects-*-v10.svg` removed.
- **Side fairy lights:** on both card flanks a wavy cord runs from `y0+22` to `y0+256` at `x0+9` / `x0+w-9` with 5 glowing bulbs per side (`j-fairy`, r 2.4 + halo r 5.0), alternating red / gold / cyan / violet colours.
- **Snowbank drift:** full-width translucent snow drift across the bottom inside each card (built on `j-rimeBot`, 8–16 px humps) behind the corner drifts and droplets.
- **Rim sparkles:** 4 twinkling `j-star` sparkles sitting on each card's accent rim (left/right edges).
- **Accent halos:** new radial gradients `j-haloGold` / `j-haloViolet` + two slow `j-glow` ellipses behind the cards in `backdrop()` (gold on the left, violet on the right; stronger in light theme).
- **Snow:** two extra foreground falling flakes (`j-fall`) in front of the cards (8 total in `falling_snow()`).
- **Motion:** still 17 `@keyframes`; Chromium direct-SVG: 161 animations normal → 0 under `prefers-reduced-motion: reduce` (static frame keeps bulbs, charms, flakes, snowbank and frost).
- **README/data:** `data/readme-projects.html` and `README.md` point to `projects-{dark,light}-v11.svg` with festive ALT.

## Appendix — Projects v12 (micro details: beads, holly, drop charms, filigree, gap stars)

Feedback: «еще мелких деалей добавь». Micro-detail pass over v11; layout, copy and glass stay the same.

- **Assets:** `assets/projects-{dark,light}-v12.svg` (252 140 / 252 217 B, `VER='v12'`, text shapes unchanged); `projects-*-v11.svg` removed.
- **Garland & charms:** 6 tiny gold beads threaded on the garland cord between bulbs; 2 tiny holly sprigs (two green leaves + two red berries) tucked into each snow cap; gold bead + crystal drop tassel at both ends of the side light cords (left/right flanks), plus small bead caps at the cord tops.
- **Glass micro details:** 6 micro snowflakes (`flake_d` 2.1–3.0, accent/frost colours, opacity ~.5), 8 extra ice dots, 3 tiny diamond glints; a bead quartet + small diamond on the bottom accent bar; tiny scroll filigree flourish in each bottom corner (accent colour).
- **Backdrop:** tiny four-point star cluster in the 32 px gap between the cards (two animated `j-star`, one static sparkle), extra plus-sign stars near the header, 2 more static plus signs.
- **Motion:** still 17 `@keyframes`; Chromium direct-SVG check: 167 animations normal → 0 under `prefers-reduced-motion: reduce`, static frame keeps every micro detail.
- **Validation:** XML ok; 73 unique ids, 0 missing/duplicates; no forbidden tags/SMIL/external URLs.

## Appendix — Projects v13 (edge dressing: hanging ornaments, border fairy lights, snow pines, margin stars)

Feedback: «по краям как то пусто». Side margins around the two cards are now dressed; cards, copy and Hero v101 unchanged.

- **Assets:** `assets/projects-{dark,light}-v13.svg` (273 715 / 273 771 B, `VER='v13'`, text shapes unchanged); `projects-*-v12.svg` removed.
- **Hanging ornaments (top corners):** four baubles hanging on cords from y=12 (left red r6.6 at y112, gold r5.2 at y78; right cyan r6.6 at y118, gold r5.2 at y82), a crystal snowflake charm (`flake_d(8.6)`) on the left at (29,177) and a golden star charm (`star_d(7.4)`) on the right at (811,182); all `j-tw` with staggered delays.
- **Border fairy lights:** wavy cords run down both window borders (x≈8–12 / 828–832, y 44→414) with 8 glowing bulbs per side (`j-fairy`, r2.5 + halo r5.4) in red/gold/cyan/blue/violet.
- **Snow-laden firs:** `edge_pine()` — 4-tier curved firs with snow caps, trunks, tiny baubles and snow ellipses at the lower corners: left (33, base 439, h118, w22) + (59, 443, h76, w15), right (808, 439, h114, w21) + (781, 443, h72, w14); drawn before `snowy_village()` so village decor/snow lip stays in front.
- **Margin flakes & stars:** 6 frost snowflakes (`j-shim`; r 5.2–12.0) plus 8 twinkling `j-star` sparkles and 8 ice dots scattered in the side strips.
- **Motion:** still 17 `@keyframes`; Chromium direct-SVG: 203 animations normal → 0 under `prefers-reduced-motion: reduce`; static frame keeps every ornament.
- **Validation:** XML ok; 73 unique ids, 0 missing/duplicates; no forbidden tags/SMIL/external URLs.

## Appendix — Banner v9.19 (more snow everywhere, Tech stack glass/glints/chips, clickable Projects halves)

Feedback: «добавь больше снега на всех баннерах чтоб его прям много шло и еще чтоб снежинки шли потом в Tech stack там блики переливания кривые исправь их так же поправь там жидкуое стекло и сделай этим кнопкам анимацию как на втором баннере так же надо чтоб в проектах вот эти два проекта были полностью кликабельными и переносили на репозиторий проекта».

- **Version bumps:** Hero card `v102`, strip tiles `v98`, Socials `v13`, About `v6`, Tech stack `v4`, Projects `v14` (full + `-left`/`-right` halves). README blocks regenerated from `data/readme-*.html`; old assets removed.
- **Hero / Hero card (`tools/build-hero.mjs`):** `FLAKES` 9 → 32 (13 far, 11 mid, 8 near) plus 32 round snow dots in `snowNodes()`; dark-theme flake tokens changed from dark navy to visible ice (`#86CCF0`, `#C6EBFF`, `#F2FBFF`). Every strip tile now has its own snow: deterministic `STRIP_SNOW` = 40 crystal flakes + 56 soft dots across x 0..840 (`stripSnow(T, tile)`, `q-strip-fall`, 5–13 s), clipped by `q-tile`; `miniFlake()` symbol and CSS included in every tile. Hero card Chromium: 143 animations normal → 0 reduced; strip-projects 25 → 0, strip-bg-a 5 → 0.
- **Socials (`tools/build-socials.mjs`, v13):** dot layers 11/10/10 → 22/21/20 (63 dots) and 18 falling crystal flakes (`s-crystal` symbol + `q-crystal`, 6–12 s) in every tile; 49 animations → 0 reduced.
- **About (`tools/build-about.mjs`, v6):** dot layers 31 → 63 dots; falling crystals 4 → 20 (`fallingSnow`, opacity .62); 85 animations → 0 reduced.
- **Tech stack (`tools/build-techstack.py`, v4):**
  - Glass: panel overlays `panel_glass()` clipped to each panel — bottom cyan caustic ellipse (`q-pglass-bot`), top sheen (`q-pglass-top`), two vertical caustic strips (`q-pglass-caustic`) and gradient rim (`q-pglass-rim`); every chip gets a clipped `q-chipglass` vertical gloss/highlight to go with the existing fill/highlight/rim; light and dark palettes tuned separately.
  - Glints: the old single slanted 18 px band sweeping a whole row (`GLINT_ROWS` / `glint_row_geometry`) is removed. Each of the 19 chips now has its own straight soft vertical sheen (`chip_glint_geometry`, band 20 px, `q-chipclip-0..18`, horizontal transparent → white (dark) / `#62C6EE` (light) → transparent, `--gw` per chip, negative staggered delays, 6.9–8.4 s, peak .5).
  - Chip animation matches strip buttons: `q-ctl-in` (680 ms, `cubic-bezier(.34,1.56,.64,1)`, opacity 0 + translateY(12px) + scale(.92) → 1) and `q-ctl-float` (±1.4 px, 4.6–6.0 s alternate), per-chip delays 260 + 34·k ms. 22 `@keyframes`.
  - Snow: dot layers 26/18/10/7 → 48/32/20/14 (114 dots) and crystals 10 → 26; 143 animations → 0 reduced.
- **Projects (`tools/build-projects.py`, v14):** dot layers 26/25/25 = 76 dots, falling crystal snowflakes 8 → 30 (opacity .66); reads About v6. Outputs full `projects-{dark,light}-v14.svg` (840×450 for Figma/OpenPencil) plus `projects-{dark,light}-left-v14.svg` (420×450, `viewBox 0 0 420 450`) and `projects-{dark,light}-right-v14.svg` (420×450, `viewBox 420 0 420 450`). README `data/readme-projects.html` places the two halves with no whitespace between them, each wrapped in its own link — left `https://github.com/qubertuwu/exCode`, right `https://github.com/qubertuwu/shlyuz` — width 50% each so together they form the seamless 840×450 banner and each card is fully clickable. 225 animations per file → 0 reduced; hit-tests confirm points across each half open the matching repository.


### Banner v9.19.1 — игрушки в Hero card (28.12.2026)

Feedback: «вот эти игрушки поправь» (скриншот нижней части hero-card).

- **Hero card `v103`** (старый `v102` удалён; `CARD_VER='-v103'`): в `tools/build-hero.mjs` (`toysMarkup`) ёлка перенесена с (300,330) на (406,326) — в свободный промежуток между теглайном/курсором и пузырём C++, больше не перекрывает «for the right price.»; голубой подарок — (365,320,.66) рядом с ёлкой; левый кластер сдвинут внутрь кадра (candy cane 24,270; подарок 29,291; holly 14,313,.62), падуб больше не режется левым краем; правый кластер (колокольчик 774,310; подарок 807,316) отодвинут от края и выровнен. Удалены две статичные снежинки-звезды, пересекавшиеся с игрушками: (790,315) и (40,286) из массива `stars` в `frostLayers`.
- Полный hero (`hero-dark.svg`, `hero-light.svg`) перегенерирован из того же исходника; игрушки не пересекают док-панель (y≥345). `README.md` и `data/readme-banner.html` ссылаются на `hero-card-*-v103.svg`; `strip-java-*-v98.svg` изменились только в скрытой (вне `q-tile`) разметке удалённой звезды.
- Проверка: XML ok, 0 дублей id; Chromium — hero-card v103 143 анимации (0 при reduced-motion), hero 165 (0), strip-java 18 (0).

### Banner v9.20 — SYSTEM MONITOR (28.12.2026)

Новая карточка GitHub-активности в стиле зимней станции Qubert OS; README-порядок: Hero card → Socials → About → Tech stack → Projects → **SYSTEM MONITOR**.

- **Данные:** `data/stats.json` — снимок публичного профиля `qubertuwu` на 28.12.2026 (GitHub GraphQL `contributionsCollection` + профиль): 329 коммитов за 52 недели (316 за календарный 2026), 11 звёзд, 11 публичных репозиториев, 4 подписчика, 0 PR; 52 недельных значения, пик 72 (неделя 29), 17 активных недель; языки Rust 43%, TypeScript 30%, MDX 19%, QML 2%, JavaScript 2% с цветами токенов.
- **Генератор:** `tools/build-monitor.mjs` + `tools/monitor-src/{base,decor}.mjs` (портирован из макета субагента, стиль и декор общие с hero/about/socials); `tools/shape-monitor-text.py` → `data/monitor-text-shapes.json` (Golos Text 600; JetBrains Mono Medium 500 / SemiBold 600, шрифты и OFL добавлены в `assets/fonts/`). Текст полностью в кривых: 27 текстовых слоёв, `<text>` отсутствует.
- **Ассеты:** `assets/monitor-{dark,light}-v1.svg` (840×220, 99 999 / 100 001 Б, 97.7 KiB; тёмная и светлая темы). `data/readme-monitor.html` — блок README `<picture>` с alt-описанием; ссылки добавлены после Projects.
- **Композиция:** окно 24,24 792×172 r20 с матовым стеклом, снежной шапкой и инеевыми папоротниками; шапка с ЭКГ-бейджем, заголовком `SYSTEM MONITOR`, пульсирующей точкой статуса и `UPDATED 28.12.2026`; 4 стеклянные плитки метрик (56/192/328/464, 128×72 r12) с иконками commit/star/repo/users; правая колонка `TOP LANGUAGES` (5 строк, точки-маркеры, полосы 176×3.8) и легенда `PEAK WEEK 72` / `ACTIVE WEEKS 17`; график `52-WEEK ACTIVITY` (52 столбика 4×шаг 8, максимум 24 px, нулевые недели 2 px, пиковая искра, подпись `JAN — DEC 2026`); гирлянда с 7 лампочками и подвесками, подарки/падуб/ёлки/колокольчики в углах, плотный статичный снег и падающие кристаллы.
- **Контраст:** в светлой теме затемнены `label #2F445F`, `muted #3E5473`, `caption #2A3F5E` (читаемость подписей плиток, процентов и легенд на светлом стекле); строки языков раздвинуты с шагом 13.2, полосы подняты к базовой линии (base+1.6), чтобы не касаться следующей подписи.
- **Проверки:** XML ok, 169 уникальных id / 0 дублей, 0 отсутствующих ссылок, нет `<text>/<script>/<foreignObject>/SMIL` и внешних URL; Chromium: 30 CSS-анимаций в каждой теме → 0 при `prefers-reduced-motion: reduce`; статичный кадр сохраняет все цифры, подписи и декор; `README` — 44 ссылки на ассеты, все файлы существуют.

### Banner v9.21 — GitHub activity v4 (29.12.2026)

Фидбэк: «добавь больше эффектов и мелких деталей, сделай чтоб всё было кликабельное и чтоб само менялось 2 раза в день». Старый SYSTEM MONITOR v9.20 (840×220) полностью заменён; его ассеты и генератор удалены.

- **Данные и автообновление:** `tools/fetch-activity.mjs` (Node 20, без зависимостей) собирает публичный профиль `qubertuwu`: число звёзд по owned-репозиториям, публичные репо, подписчиков, вклад за год и 21-дневное окно из HTML `github.com/users/qubertuwu/contributions`, языки по байтам GitHub Languages API (топ-5 + Other, сумма ровно 100%). Результат — `tools/activity/data.json`. Workflow `.github/workflows/activity.yml` запускается по cron `43 5,17 * * *` (05:43 и 17:43 UTC, 12 ч) и вручную (`workflow_dispatch`): fetch → build → QA → публикация. Если данные не изменились, коммит не создаётся.
- **Генератор:** `tools/activity/build.mjs` + `src/{util,theme,layout,decor,scene,v4,hits,links}.mjs` + `outline-text.py` (uharfbuzz + fonttools, шрифты Unbounded/Golos Text/JetBrains Mono в `tools/activity/fonts/`). Сборка полностью data-driven: даты окна, заголовок, метрики, легенда, ссылки и уровни дней вычисляются из `data.json`; пятизначные значения автоматически уменьшаются. Текст — 55 текстовых прогонов на тему, всё в кривых, `<text>` отсутствует.
- **Ассеты:** `assets/activity-{dark,light}-v1.svg` (840×480, 309 212 / 309 214 Б ≈ 302 KiB каждый, бюджет 320 KiB), `docs/activity.html` (≈630 KB, self-contained интерактивная страница с обеими темами) и `docs/.nojekyll` — GitHub Pages из папки `/docs` (`https://qubertuwu.github.io/qubertuwu/activity.html`). README-блок `data/readme-monitor.html` / `README.md`: `<a href=...activity.html><picture>…</picture></a>`; язык разметки — тёмная/светлая тема через `prefers-color-scheme`, клик по баннеру в README открывает интерактивную страницу.
- **Композиция:** зимнее окно 840×480: снежная шапка, гирлянда, еловые ветви, стеклянные шары, снеговик, подарки, колокольчики, свечи, звёзды на ёлках, падуб, сосульки, капли, завихрения, плотный снег, иней и пузырьки. Заголовок `GitHub activity`, пилюля `UPDATED 29.12.2026`, 4 плитки метрик (Stars earned, Contributions this year, Public repos, Followers), панель `Last 21 days` с календарём 3×7 и `13 DEC — 2 JAN` (3 уровня активности, сегодняшний день обведён, будущие — пунктиром), нижняя панель `Languages across my repositories` с сегментной полосой 704×16 и легендой (Rust 43%, TypeScript 31%, MDX 20%, QML 3%, JavaScript 2%, Other 1%).
- **Интерактив:** 53 `<a>`-зоны на тему (заголовок, пилюля, 4 плитки, 21 день, 6 сегментов, 6 подписей легенды, декор) + hit-layer `qa-hits`. В SVG-ссылках: `?tab=stars`, `?tab=repositories`, `?tab=overview`, `?tab=repositories&language=…`, `contributions`, профиль `shlyuz` и др. В интерактивной странице `docs/activity.html`: hover-подъём и подсветка курсора, ripple + 14-частичный снежный взрыв по клику, тултипы, переключатель снега Off / Light 18 / Snow 42 / Blizzard 84, клавиатура Tab/Enter/Esc, `prefers-reduced-motion`.
- **Эффекты:** 19 `@keyframes` / 19 классов / 204 анимированных узла на тему (мерцание лампочек, статус-точка, дрейф снега, пульс искр, sheen и т. д.); `prefers-reduced-motion: reduce` отключает все анимации. QA: `python3 tools/activity/qa.py` — все проверки пройдены (контраст, отсутствие `<text>/<script>/<foreignObject>`, дублей id, битых ссылок; допускается одно предупреждение по антиалиасингу). `tools/activity-check.mjs` — 29 кликов, тултипы, ripple, снег, клавиатура, 0 ошибок консоли. Figma-источник: файл «Qubert — GitHub Activity Banner — v4 FINAL» (`NJAlpsoSE8LJ23lwquhW3Q`, узел `1-2`).
- **Прежняя версия v9.20:** исторический раздел ниже; `assets/monitor-*-v1.svg`, `tools/build-monitor.mjs`, `tools/monitor-src/`, `tools/shape-monitor-text.py`, `data/monitor-text-shapes.json`, `data/stats.json` удалены в v9.21.

### Banner v9.22 — GitHub activity v5: глубже отступ, больше мороза и скруглений (29.12.2026)

Обратная связь: «Отступ сделай как везде больше замораживанияи закругленность а так же вот это исправиль» + скриншот блокировки страницы Google Safe Browsing.

- **Отступ как у остальных баннеров:** внешнее поле 33 px по бокам и 32 px сверху (окно x33 y32 774×410 вместо x24 y26 792×428), внутренний safe-area 24 px (57..783 × 60..418), легенда языков заканчивается на x783, плитки 172×100, календарь 356×214; декор снизу компактнее и вынесен под окно. 28 сосулек по кромке.
- **Больше заморозки:** новые токены `frostVeil`, `frostVeilSoft`, `frostRime`, `frostRimeSoft`, `frostCrystal`, `frostCrystalEdge`, `frostShadow`, `frostGlaze` и градиенты `qa-frostVeil`, `qa-frostBand`, `qa-iceCrust`, `qa-rimeEdge`: ледяная корка и иней на шапке окна и всех панелях, кристаллы-ромбы, заиндевевшие лампочки гирлянды, морозная вуаль и ледяные ветви в углах.
- **Больше скруглений:** внешняя рамка r30, окно r34, плитки метрик r26, календарь r28, ячейки дней r14, зоны наведения повторяют скругления.
- **Актуальные ассеты:** `assets/activity-{dark,light}-v5.svg` (840×480, 314 661 / 314 649 Б ≈ 307 KiB; бюджет 320 KiB), `docs/activity.html` (618 796 Б), `index.html` (485 918 Б, для Figma-захвата). Старые `activity-*-v1.svg` удалены.
- **Исправление блокировки:** хост `qubertuwu.github.io` имеет статус Google Safe Browsing 2 с 22.09.2026 из-за другого Pages-проекта `qubertuwu/whitelist` (агрегатор VPN-конфигов); флаг хостовый и распространяется на все пути, включая `/qubertuwu/activity.html`. Профильный `docs/activity.html` остался на Pages, но README/`data/readme-monitor.html` теперь ведут на чистый зеркальный просмотрщик `https://htmlpreview.github.io/?https://raw.githubusercontent.com/qubertuwu/qubertuwu/master/docs/activity.html` (Transparency status 1). Чтобы htmlpreview работал, интерактивная страница кладёт 53 кликабельные зоны на тему как HTML-оверлеи `<a class="qa-hit">` поверх inline-SVG (в самих production-SVG ссылки остаются SVG `<a>`). Это обходит падение `replaceAssets()` htmlpreview на `SVGAnimatedString`. `whitelist` не изменялся.
- **Проверки:** `python3 tools/activity/qa.py` — ALL CHECKS PASSED (контраст: тёмная min 4.68, светлая min 5.14; future 3.89+/2.88+; снежная шапка без нейтрально-тёмных пикселей; 53 ссылки на тему, 19 `@keyframes` / 204 анимированных узла). Playwright локально и на htmlpreview: 106 HTML-якорей, hover-тултип, Blizzard → 84 снежинки, клик открывает GitHub, 0 ошибок. Workflow `activity.yml` обновлён на v5; прежние v9.21/v4 — историческая версия.
- **Figma:** файл «Qubert — GitHub Activity Banner — v5 FINAL», fileKey `hdlrSkwR73j5WPhsM7MJ6T`, узел `1-2` — https://www.figma.com/design/hdlrSkwR73j5WPhsM7MJ6T?node-id=1-2.

### Banner v9.23 — GitHub activity v6: реально скруглённая карточка и видимая рамка (29.12.2026)

Обратная связь: «где отступ и закругленность» + скриншот README на GitHub.

- **Причина:** `clipPath id="qa-cardclip"` с rx30 объявлялся в defs, но не применялся к содержимому; корневой `<rect width="840" height="480" fill="url(#qa-bg)"/>` и снег/ауры выходили за скругление, поэтому на GitHub внешние углы карточки оставались квадратными, а поле 33/32 px сливалось с тёмной страницей.
- **Исправление:** `compose()` в `tools/activity/src/scene.mjs` оборачивает все слои (backdrop, снег, окно, панели, декор, hit-layer) в `<g clip-path="url(#qa-cardclip)">`; поверх добавлены две замкнутые рамки `card-rim` (x.8 838.4×478.4 r29.2, 1.6 px; внутренняя 2.4 835.2×475.2 r27.6, 0.8 px) — тёмная тема `rgba(165,228,255,.30)` + `rgba(242,251,255,.10)`, светлая `rgba(24,92,150,.34)` + `rgba(255,255,255,.62)`. Теперь карточка читается как скруглённый фасад с явным отступом до окна на обеих темах GitHub.
- **Версии ассетов:** `assets/activity-{dark,light}-v6.svg` (315 412 / 315 398 Б), `docs/activity.html` (620 297 Б), `index.html` (486 561 Б), `dist/monitor-*-v6.svg`; старые `activity-*-v5.svg` удалены, README/`data/readme-monitor.html`, workflow `activity.yml`, `build.mjs` и `qa.py` переведены на v6 (чтобы GitHub camo не отдавал закэшированный v5).
- **Проверки:** `python3 tools/activity/qa.py` — ALL CHECKS PASSED (тёмная min 4.7, светлая min 5.1; future 3.89+/2.88+; cap shadow ok; 53 ссылки/тему, 19 `@keyframes`/204 узла). rsvg-рендер 1680×960 на фоне GitHub: углы прозрачные/скруглённые, рамка видна в тёмной и светлой темах. Локальный Playwright: 106 HTML-хитов, 0 SVG-ссылок, тултип, Blizzard → 84, клик открывает `?tab=stars`, 0 ошибок.
- **Validation:** XML ok, 53 unique links per theme, 0 duplicate ids / dangling refs, no `<text>/<script>/<foreignObject>/SMIL`; `python3 tools/activity/qa.py` passes all checks (one anti-alias edge warning allowed); build is deterministic; GitHub Actions workflow `.github/workflows/activity.yml` runs fetch → build → QA twice a day (05:43 / 17:43 UTC) and on `workflow_dispatch`.
- **Figma:** файл «Qubert — GitHub Activity Banner — v6 FINAL», fileKey `4wpDogi7qtVmbbWkbP1EHB`, узел `1-2` — https://www.figma.com/design/4wpDogi7qtVmbbWkbP1EHB?node-id=1-2.

### Banner v9.24 — GitHub activity v7: одна тема с Projects, стекло, игрушки, расписание (01.01.2027)

Обратная связь: «вот сравни нужен отступ между ними замерзание такое же шрифт такой же и справа снизу баг цвета пофиксить а так жеигрушки правильно размешать с гирляндой и жидкое стекло подправить и весь текс чтоб он не багался и ровно стоял» (уточнение: «Зазор между баннерами»).

- **Зазор в README:** перед блоком activity добавлен спейсер `<div align="center">&nbsp;</div>` (строка 16) — ровно 24 px между баннерами, как у остальных (коммит `b7a71a5`, замерено на живой странице).
- **Шрифт как в Projects:** title `golos600` 31 px ls 0 (был `unb600` 33 / −0.66), значения плиток `golos600` 34 px ls 0 (был `unb600` 34 / −0.68); `HEAD_SIZE` 33→31.
- **Ровные подписи:** `TILE_LABEL_SLOT = 144` (TW 172 − 2×14) + авто-shrink в `build.mjs` для `tile\d-label` (кап 11 px) и жёсткая проверка переполнения; `tile3-label` «Contributions this year» ужат с 153.9 до ≤144 px. QA проверяет `label.x + label.w ≤ tile.x + 158`.
- **Баг цвета справа снизу:** тёплое оранжевое пятно (`qa-warm`, `qa-winWarm`, тёплые концы `cardRim`/`qa-rimG`) перекрашено в холодное ледяное свечение в обеих темах — коричневое пятно на тёмной странице GitHub убрано.
- **Замерзание как в Projects:** новая `cardIcicles()` — 34 сосульки по внешнему верхнему краю карточки (y 1.2, шаг 24 px, под `qa-cardclip`), итого 62 `icicle` на тему; 6 усиленных морозных папоротников по углам (`outerFerns`, длины 50/44/34).
- **Игрушки и гирлянда:** гирлянда и шары подвешены к верхнему морозному краю карточки (`topFrom: 1.4` + крепления-кристаллы на y 2.6 в `decor.mjs`) вместо парения в воздухе; в нижней полосе — «деревня» по центру (2 мини-ёлочки + 2 подарка `gIce`/`gGold`), всего 4 `mini-gift` и 2 `tree-star`.
- **Жидкое стекло:** ярче градиентный рим окна (`stroke-width` 2.6), угловые блики-дуги `winSpecHi`, двойная внутренняя кромка `glassEdge`, верхние блики плиток 2 px и нижняя кромка 1.8 px.
- **Расписание (коммит `12a6d74`):** cron workflow `0 18,6 * * *` (= 00:00 и 12:00 Asia/Omsk), env `ACTIVITY_TZ: Asia/Omsk`, `fetch-activity.mjs` считает «today» через `Intl.DateTimeFormat('en-CA', {timeZone})` вместо UTC.
- **Актуальные ассеты:** `assets/activity-{dark,light}-v7.svg` (840×480, 324 422 / 324 376 Б ≈ 317 KiB, бюджет поднят до 330 KiB), `docs/activity.html` (638 327 Б), `index.html` (503 541 Б); старые `activity-*-v6.svg` удалены, README/workflow переведены на v7.
- **Проверки:** `python3 tools/activity/qa.py` — ALL CHECKS PASSED (icicles 62, flakes 103, sparks 67, mini-gifts 4, 53 ссылки/тему, 19 `@keyframes`/204 узла; единственный WARN — AA-край dark leg2-pct 2.19). Живой README: htmlpreview 200, raw v7 ассеты 200.
- **Figma:** захват v7 не выполнялся (лимит Starter); остаётся файл v6 `4wpDogi7qtVmbbWkbP1EHB`.

### Banner v9.25 — единая тема: hero v104 + strip v99, techstack v5, about v7, projects v15, socials v14 (01.01.2027)

Обратная связь: «Смотри главный первый баннер чуть преукрась а то он не похож на другие птом в теч стак все языки вот именно иконки с названиями анимировать как в первых двух баннерах ну и все баннеры в одну тему сделай чтоб не сильно различались и белую тему сделай чтоб она не сильно сливалась и ее видно было».

- **Единая светлая тема v9.25 (все баннеры):** фон-база градиент `#E4F4FF → #C4E8FF → #9FD9F8` (вместо почти-белых `#F2FBFF`/`#F8FDFF`); внешний контур `rgba(18,28,51,.34)` 1.6–2 px + внутренний белый блик `.92`; градиенты рамок `white .95 → rgba(18,28,51,.34)`; стекло панелей/карточек/чипов/пилюль `rgba(255,255,255,.82) → rgba(214,240,255,.72)` с обводкой `rgba(18,28,51,.26–.32)`; снег/шапки белые с краем/тенью `rgba(18,60,110,.28)`/`#6FB4E4`; мороз/иней `#4FA9D6`/`#6FB4E4` opacity ≥ .45. Тёмная палитра не менялась.
- **Hero card v104 + strip v99** (`tools/build-hero.mjs`): светлая тема по спеке; «жидкое стекло» рамки — двойной/тройной рим + угловые блики в `frameMarkup(T)` (общий для карточки и strip-тайлов); статичный ряд сосулек по всему внешнему верхнему краю (y≈0, шаг 22–26 px, длины 4–16 px) в дополнение к старым y14–33; в свободных зонах карточки — 4-лучевые искры, 2 ледяных кристалла, 2 подвески-бусины, усилены угловые папоротники; анимированные узлы не добавлялись (бюджет 141/149 уже превышал 75/90). Ассеты: `hero-card-{dark,light}-v104.svg` 149 565/149 322 Б (≤150 КБ), `hero-{dark,light}.svg` 162 672/161 714 Б, 9 strip-тайлов `strip-*-v99.svg` 8.9–18.0 КБ.
- **Tech stack v5** (`tools/build-techstack.py`): иконки чипов `K[s+4:e]` обёрнуты в `g.q-ico-anim` (keyframes `q-ico-bob`: rotate ±5° + translateY ±1 px, alternate, 3.2–4.8 s, индивидуальные фазы `--idel`); подписи `T[7+k]` — в `g.q-lbl-anim` (`q-lbl-in`: opacity 0→1, translateX −6→0, 420 мс, задержка чипа +80 мс; затем `q-lbl-breathe`: opacity .82→1, 3.8–5.2 s); `transform-box:fill-box`; reduced-motion покрывает новые классы; после правок 154 анимированных узла. Светлая тема ретинтится в `build()`: фон по спеке, стекло панелей `#DCF1FF .84 → #D6F0FF .72 → #C2E6FF .66` и чипов `#E0F2FF .86 → #D6F0FF .72 → #C4E8FF .68`, обводки navy `.28–.32`, контур рамки `.34`, иней `#6FB4E4 .50`/`#4FA9D6 .55`. Ассеты: `techstack-{dark,light}-v5.svg` 935 697/978 372 Б.
- **About v7 + Projects v15** (`tools/build-about.mjs`, `tools/build-projects.py`): светлая палитра по спеке (фон, стекло `.82→.72`, rim `white .95 → navy .34`, внешний контур `.34` 1.6 px + белый блик 1 px, capEdge `.30`, frost `#4FA9D6`); `build-projects.py` читает `about-*-v7.svg`. Ассеты: `about-{dark,light}-v7.svg` 128 242/128 475 Б; `projects-{dark,light}-v15.svg` 279 021/278 967 Б и `left/right` ~278 157–278 218 Б.
- **Socials v14** (`tools/build-socials.mjs`): светлый фон `#E4F4FF → #C4E8FF → #9FD9F8`; `rimA white .95 → rimM/rimB rgba(18,28,51,.34)`; `pillFillA rgba(255,255,255,.82) → pillFillB rgba(214,240,255,.72)`, `pillRim .26/.32`, `pillInner .10`, тень `rgba(18,60,110,.26)`; снег `snowTop #FFFFFF → snowBot #D6ECFF`, `snowEdge .28`, `snowShadow #6FB4E4`; иней `#4FA9D6`/`#6FB4E4`, нижний уровень fernSvg `.42 → .46`; тёмная тема без иных изменений. 14 тайлов `socials-*-v14.svg` (20.8–31.4 КБ).
- **Версии/ссылки:** старые `hero-card-*-v103`, `strip-*-v98`, `techstack-*-v4`, `about-*-v6`, `projects-*-v14`, `socials-*-v13` удалены; README.md (все блоки) и `data/readme-*.html` обновлены на v104/v99/v5/v7/v15/v14.
- **Проверки:** все 44 ассета README — XML well-formed, 0 дублей id, 0 пропавших файлов; hero-сборка детерминирована (повтор = одинаковые sha1); рендеры `rsvg-convert -b white` светлых тем на белом — карточки читаются как голубые ледяные с тёмным контуром, текст контрастен; тёмные темы не повреждены; рендер techstack в Firefox (paused-снимок) — иконки качаются вокруг своих центров, подписи после входа на местах; сшивка socials-тайлов без швов (PSNR 62.7 dB).

### Banner v9.26 — мобильный лайт-режим: на телефонах анимации отключены (02.01.2027)

Обратная связь: «Почему у меня профиль так лагает особенно когда с телефона смотрю».

- **Диагноз:** профиль грузит до 22 SVG-документов на тему (~2,3–2,4 МБ raw; ~0,5 МБ gzip), суммарно ~22 400 элементов и ~1388 одновременно анимированных узлов (projects 450 = 2×225, socials 228 = 7 тайлов, activity 204, techstack 154, hero 143, strip 124, about 85), у каждого документа свои бесконечные `@keyframes`; на телефоне (узкий экран, DPR 2–3) это постоянная нагрузка на композитор/растеризацию.
- **Решение:** в CSS каждого SVG добавлен `@media (max-width: Npx)` с `animation:none!important` — порог подобран по фактической ширине картинки в `<img>` (в SVG-as-image медиа-запрос считается от ширины картинки, проверено в Chromium):
  - hero-card v105 / hero full, techstack v6, about v8, activity v8 — `max-width:600px` (телефон ~340–430 px → статика; десктоп ~850 px не затронут); в hero на мобиле слоган переключается на статичный (`.q-type-anim` скрыт, `.q-type-static` показан, SMIL тоже не крутится);
  - projects v16 (половины 50%) — `max-width:300px`;
  - strip-тайлы v100 — `max-width:78px` (в `controlCss` и `stripSnowCss`); socials v15 — full 600px, тайлы 100px (`css(mobileW)`).
- **Версии:** `hero-card-{dark,light}-v105` (149 841/149 598 Б), `strip-*-v100`, `socials-*-v15`, `techstack-{dark,light}-v6` (935 785/978 460 Б), `about-{dark,light}-v8` (128 331/128 564 Б), `projects-*-v16` (~278–279 КБ), `activity-{dark,light}-v8` (325 849/325 812 Б) + `docs/activity.html` (641 199 Б), `index.html` (506 443 Б). Старые версии удалены; README, `data/readme-*.html`, workflow `activity.yml` и `data/readme-monitor.html` переведены на новые версии.
- **Проверки:** все 44 ассета README — XML well-formed, 0 дублей id, 0 пропавших; в каждом новом ассете присутствует `@media (max-width:…)`; activity QA — `ALL CHECKS PASSED` (v8; WARN dark leg2-pct 2.19 как прежде); десктопный вид не менялся.

### Banner v9.27 — fix desktop animations: calibrated mobile width thresholds (02.01.2027)

Обратная связь: «А у меня пропали анимации на компе».

- **Причина:** в v9.26 мобильные пороги (`max-width:600px` для полноширинных баннеров, `300px` для projects, `100px` для socials, `78px` для strip) были взяты с запасом. На живом профиле ширина картинок зависит от CSS-вьюпорта GitHub: при окне ≥1280 — 846px, при 1024 — 590px, при 1050 — 616px, при 1000 — 566px. На ноутбуках/окнах ≤~1035 CSS px (например, 1366 при масштабе 150%) полноширинные баннеры становились 530–590px < 600 → медиа-запрос ошибочно выключал анимации на десктопе. Проекты (2×295 при 1024 ≤300) и тайлы socials/strip тоже попадали под пороги.
- **Решение:** пороги откалиброваны по реальным замерам ширин картинок (Chromium, живой профиль) между телефоном (вьюпорт 460 CSS px) и минимальным десктопным расположением (вьюпорт 768 CSS px):
  - полноширинные hero-card/hero, techstack, about, activity: телефон 378px, десктоп минимум 398px → **`max-width:388px`**;
  - projects (половины 50%): телефон 189px, десктоп минимум 199px → **`max-width:194px`**;
  - socials — индивидуальный порог на тайл: bg-a / gap-discord **73.88px**, telegram **75.67px**, gap-telegram / gap-channel **4.555px**, channel **92.98px**, discord **57.44px**;
  - strip — индивидуальный порог на тайл: bg-a **24.16px**, bg-b **13.2px**, contact **59.28px**, cpp **35.57px**, csharp **36px**, java **49.71px**, projects **80.23px**, python **46.49px**, rust **38.3px**.
  - В Chromium ширина в media-query внутри SVG-картинки округляется до целого CSS px; пороги проверены с учётом округления.
- **Версии:** `hero-card-{dark,light}-v106` (149 842/149 599 Б), `strip-*-v101`, `socials-*-v16`, `about-{dark,light}-v9` (128 331/128 564 Б), `projects-*-v17` (~278–279 КБ), `techstack-{dark,light}-v7` (935 785/978 460 Б), `activity-{dark,light}-v9` (325 657/325 620 Б) + `docs/activity.html` (640 815 Б), `tools/activity/index.html` (506 443 Б). Старые версии удалены; README, `data/readme-*.html`, `data/readme-monitor.html` и `.github/workflows/activity.yml` обновлены. Свежий `data.json` из авто-коммита `2ef15e6` влит в пересборку.
- **Проверки:** все 44 ассета README — XML well-formed, 0 дублей id, 0 пропавших; probe-тест в Chromium на всех 22 light-ассетах: на телефонной ширине (460px-вьюпорта) media-правило срабатывает у всех, на десктопной (768px) — ни у одного; покадровое сравнение (1.5 с) реальных SVG: hero-card, techstack, activity, about, projects-left, socials-bg-a на телефоне статичны, на десктопе анимируются; activity QA — `ALL CHECKS PASSED` (WARN dark leg2-pct 2.19 как прежде).

### Banner v9.28 — Firefox blank banners fix: no `animation:none` in width media queries (02.01.2027)

Обратная связь: «ты мне так переделал что теперь вообще нету баннеров» (пустые стеклянные рамки без текста/контента в тёмной теме).

- **Причина:** баг Firefox при рендере SVG как `<img>`: если внутри `@media (max-width: …)` объявлено `animation:none` (или иное изменение `animation` / `animation-name` / `animation-play-state`) для анимируемых элементов, то в Firefox анимации замирают на первом ключевом кадре **даже когда медиа-запрос ложен** (десктопная ширина). Контент с intro-анимациями, начинающимися с `opacity:0`, оставался невидимым — видны были только рамка, снег и декор. В Chromium всё отображалось корректно. Ширинные пороги (v9.27) не виноваты и не менялись.
- **Решение:** во всех ширинных `@media`-блоках шести генераторов `animation:none!important` заменено на нейтрализацию лонгхендами: `animation-duration:0s!important;animation-delay:0s!important;animation-iteration-count:1!important;animation-fill-mode:none!important` (`tools/build-hero.mjs` — `controlCss`, `stripSnowCss`, full hero CSS; `tools/build-socials.mjs`; `tools/build-about.mjs`; `tools/build-projects.py`; `tools/build-techstack.py`; `tools/activity/src/scene.mjs`). На десктопе (media false) правило игнорируется — анимации идут как раньше; на телефоне (media true) длительность 0, одна итерация, без заполнения — элементы показываются в базовых стилях (статично, без бесконечных анимаций). Блоки `@media (prefers-reduced-motion:reduce)` оставлены с `animation:none!important` (не-ширинный media в Firefox безопасен; правило reduced-motion остаётся последним).
- **Версии:** `hero-card-{dark,light}-v107` (150 058/149 815 Б), `strip-*-v102`, `socials-*-v17`, `about-{dark,light}-v10` (128 440/128 673 Б), `projects-*-v18` (~278–279 КБ), `techstack-{dark,light}-v8` (935 894/978 569 Б), `activity-{dark,light}-v10` (325 766/325 729 Б) + `docs/activity.html` (641 035 Б), `tools/activity/index.html` (506 444 Б). Старые версии удалены (включая архивные projects v4/v15–v17), README, `data/readme-*.html`, `data/readme-monitor.html`, workflow `activity.yml` обновлены.
- **Проверки:** все 44 ассета README — XML well-formed, 0 дублей id, 0 пропавших; в ширинных `@media` нет `animation:none`, лонгхенды присутствуют; в Firefox реальные новые SVG (hero-card, about, activity, projects, techstack, socials, strip) на десктопных ширинах 398px/199px/тайлы показывают весь контент, на телефонных 348px/174px/тайлы — статичный контент (скриншоты); activity QA — `ALL CHECKS PASSED` (WARN dark leg2-pct 2.19 как прежде).
