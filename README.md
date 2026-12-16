# Qubert OS — Ice Station

> **Work in progress.** This is the private staging repo for the Qubert portfolio (GitHub profile + site).
> Stages **T0** (design direction) and **T1** (pixel & animation engine) are done. The final profile README will replace this file after stages T2–T5.

## What is inside

| File | What it is |
|---|---|
| [`docs/DESIGN.md`](docs/DESIGN.md) | Design system: positioning, README/site layout (ASCII maps), tokens, glass, pixel layer, 3D asset, iconography, anti-patterns |
| [`docs/MOTION.md`](docs/MOTION.md) | Motion system: tokens, 0–12 s hero storyboard, README animation table, site behaviour, reduced motion, budgets |
| [`docs/CONTENT.md`](docs/CONTENT.md) | All copy in EN + RU: hero, about, 7 services, stack, projects (placeholders), contacts, microcopy |
| [`data/tokens.json`](data/tokens.json) | Single source of truth for colours, glass, type, spacing, radii, motion, pixel palette, budgets |
| [`tools/pixelfont.mjs`](tools/pixelfont.mjs) | Custom 5×7 bitmap font → SVG paths (66 glyphs, `crispEdges`) |
| [`tools/pixel.mjs`](tools/pixel.mjs) | Sprite engine: digit matrix 0–8 → merged SVG rects/paths |
| [`tools/animate.mjs`](tools/animate.mjs) | CSS animation generators: typewriter, snow, garland, specular, blink, reduced-motion |

## Direction in one screen

**Concept.** The profile is one OS window — *Qubert OS* on an ice station: titlebar → hero window → About widget → Stack dock → project windows → System Monitor → Tools → ice-shelf footer. Liquid glass (tint → refraction → specular), a snowman mascot, Santa as a footer cameo, NixOS-form snowflakes. Not a copy of metawka: no stacked full-width panels, no borrowed titlebar or typeface.

**Tagline (chosen by T0):** `Bots, web and automation. Built Linux-first.` · RU: `Боты, веб и автоматизация. Linux в основе.`

**Palette**

| Token | Hex | Role |
|---|---|---|
| night-900 | `#060B18` | ground |
| night-800 | `#0B1226` | window fallback, taskbar |
| night-700 | `#121C33` | tiles, chips, shelf |
| snow | `#F2FBFF` | primary text |
| frost | `#7C9CC4` | secondary text, labels |
| ice-300 | `#A5E4FF` | tagline, accents |
| ice-500 | `#4CC3F2` | links, interactive |
| cyan-400 | `#22D3EE` | focus ring, glints |
| moroz | `#E4572E` | Santa's coat only, ≤5% |

**Type.** Unbounded 600 (display) · Golos Text 400/500 (body) · JetBrains Mono 500 (labels) · custom 5×7 pixel font. No Inter/Poppins/Montserrat/Roboto/etc.

**Motion.** 120/180/280/420/600 ms, ease-out `cubic-bezier(.22,1,.36,1)`, only transform/opacity/fill. Hero cycle 12 s; every asset has a static frame for `prefers-reduced-motion`.

## Stage status

| Stage | Model | Status |
|---|---|---|
| T0 Direction — docs | Opus 5.5 (Antigravity) | done |
| T1 Engine — pixelfont, pixel, animate | DeepSeek 1214 | done |
| T2 Sprites & icons (snowman, Santa, 6 languages, 3 OS, AI/tool badges) | DeepSeek 1214 | next |
| T2b Optional 3D snowman (Sculta) | DeepSeek 1214 | optional |
| T3 Hero SVG (dark/light) + OG | Opus 5.5 / DeepSeek | — |
| T4 README panels ×2 themes | DeepSeek 1214 | — |
| T5 README EN/RU + Actions | DeepSeek 1214 | — |
| T6 Astro site + GitHub Pages | DeepSeek 1214 | — |
| T7 Audit | DeepSeek 1214 | — |
| T8 Release | DeepSeek 1214 | — |

## Checks already green

- `node --check` on all three modules.
- XML parse of composed hero, titlebar and footer SVG — OK.
- Animated nodes: hero **46** (≤46), titlebar **6**, footer **15** (≤60 per file).
- No hex literals in `tools/*.mjs` (all colours come from `data/tokens.json`).
- No `<script>`, external links, `transition: all` or blur/filter/width animations in generated output.
