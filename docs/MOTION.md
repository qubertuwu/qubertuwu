# Qubert OS — Motion

## 1. Motion tokens

| Token | Value | Use |
|---|---|---|
| dur-1 | 120 ms | Press, focus ring fade-in, snowman blink close/open |
| dur-2 | 180 ms | Hover (lift, glow), language crossfade |
| dur-3 | 280 ms | Nav glass assembly, mobile menu open |
| dur-4 | 420 ms | Card specular sweep, tagline erase, spring settle |
| dur-5 | 600 ms | Hero entry per element |
| ease-out | cubic-bezier(.22,1,.36,1) | Every UI transition, hero entry, specular |
| spring | stiffness 180, damping 26, mass 1 | Hero emblem, nav pill scale. ζ ≈ 0.97 (no overshoot), settles in ≈ 420 ms. CSS fallback: dur-4 + ease-out |
| ease-sway | cubic-bezier(.45,0,.55,1) | Loop-only: snow horizontal sway. Never used for UI |
| linear | linear | Snow fall, rotation |
| steps | steps(N, end) | Typewriter (N = character count) |
| stagger | 40 ms | Between siblings in any sequence |

- Animatable properties: `transform`, `opacity`, `fill`. Nothing else.
- Always list properties explicitly. Never `transition: all`.
- All SVG transforms use `transform-box: fill-box` with the origin stated in each row.

---

## 2. Hero storyboard (README hero.svg, master cycle 12 s, infinite)

The static frame is defined by the element attributes: full tagline visible, cursor solid at the end of the line, flakes at their static y, specular hidden. Animations only override it. Name, role, third line, icons, window and emblem never animate.

**Phases:** 0.00–0.60 pre-roll · 0.60–5.45 typing (4.85 s) · 5.45–11.45 rest, cursor blinks 6 × 1 s · 11.45–11.58 hold · 11.58–12.00 erase (420 ms).

| Time (s) | Keyframe % | Layer | Property | Values | Duration | Delay | Easing |
|---|---|---|---|---|---|---|---|
| 0.00–0.60 | 0 → 5 | tagline-clip (rect 528×28) | transform | translateX(−528px) hold | 600 ms | 0 | — |
| 0.60–5.45 | 5 → 45.4167 | tagline-clip | transform | translateX(−528px) → translateX(0) | 4850 ms | 600 ms | steps(44, end) = 110.2 ms/char |
| 5.45–12.00 | 45.4167 → 100 | tagline-clip | transform | translateX(0) hold; jumps to −528 at loop restart | 6550 ms | — | — |
| 0.00–0.60 | 0 → 5 | cursor-x (group) | transform | translateX(0) hold | 600 ms | 0 | — |
| 0.60–5.45 | 5 → 45.4167 | cursor-x | transform | translateX(0) → translateX(528px) | 4850 ms | 600 ms | steps(44, end) |
| 5.45–12.00 | 45.4167 → 100 | cursor-x | transform | 528 hold; jumps to 0 at restart | — | — | — |
| 0.00–5.45 | 0 → 45.4167 | cursor-blink (rect 12×22) | opacity | 1 (solid while typing) | 5450 ms | 0 | step-end |
| 5.45–11.45 | 45.4167 → 95.4167 | cursor-blink | opacity | 1 at 45.4167 · 0 at 49.5833 · 1 at 53.75 · 0 at 57.9167 · 1 at 62.0833 · 0 at 66.25 · 1 at 70.4167 · 0 at 74.5833 · 1 at 78.75 · 0 at 82.9167 · 1 at 87.0833 · 0 at 91.25 · 1 at 95.4167 | 6 × 1000 ms | 5450 ms | step-end |
| 11.45–11.58 | 95.4167 → 96.5 | cursor-blink | opacity | 1 (hold) | 130 ms | — | step-end |
| 11.58–12.00 | 96.5 → 100 | cursor-blink | opacity | 0 | 420 ms | — | step-end |
| 0.00–11.58 | 0 → 96.5 | tagline (group) | opacity | 1 | — | — | — |
| 11.58–12.00 | 96.5 → 100 | tagline | opacity | 1 → 0 | 420 ms | 11580 ms | ease-out |
| 0.00–1.40 | spec 0 → 20 (own 7 s cycle) | specular-x | transform | translateX(−160px) → translateX(952px) | 1400 ms | 0 | ease-out |
| 0.00–1.40 | spec 0/3/17/20 | specular-op (parent) | opacity | 0 → 1 (3%) → 1 (17%) → 0 (20%) | 1400 ms | 0 | linear |
| 1.40–7.00 | spec 20 → 100 | specular | — | rest (hidden at 952) | 5600 ms | — | — |
| 7.00–8.40 | next spec cycle | specular | same as 0.00–1.40 | — | 1400 ms | 7000 ms | ease-out |
| 0–12 continuous | — | snow far/mid/near | transform | per table below (own 18/13/9 s loops) | 9–18 s | negative | linear + ease-sway |

RU hero: steps(42, end), clip from −504px, cursor to 504px (42 × 12 px). All times stay the same (115.5 ms/char).

**Snow (hero), 3 depth layers, 18 flakes, NixOS-form sprite via `<use>`**

Per flake there are two nodes:
- outer `<g>` animates the fall: `translateY(−24px) → translateY(444px)`, linear, infinite.
- inner `<g>` animates the sway: `translateX(−d) → translateX(+d)`, ease-sway, alternate, infinite, delay −(index × 0.75 s).

Near layer only: the inner sprite also rotates 0 → 60deg (linear, over the fall duration, origin center). The flake is 6-fold symmetric, so the loop is seamless.

| Layer | Size | Colour / opacity | Fall | Sway d / half-period | Z |
|---|---|---|---|---|---|
| far F1–F8 | 6 px | frost / .35 | 18 s | 8 px / 3 s | behind window |
| mid M1–M6 | 10 px | ice-300 / .60 | 13 s | 12 px / 2.5 s | behind window |
| near N1–N4 | 14 px | snow / .90 | 9 s | 16 px / 2 s | in front of window |

| Flake | x | Fall delay | Static y | Flake | x | Fall delay | Static y |
|---|---|---|---|---|---|---|---|
| F1 | 40 | 0 s | 60 | M1 | 90 | 0 s | 180 |
| F2 | 150 | −2.25 s | 300 | M2 | 228 | −2.17 s | 70 |
| F3 | 262 | −4.50 s | 140 | M3 | 366 | −4.33 s | 260 |
| F4 | 371 | −6.75 s | 380 | M4 | 504 | −6.50 s | 350 |
| F5 | 488 | −9.00 s | 40 | M5 | 642 | −8.67 s | 130 |
| F6 | 596 | −11.25 s | 220 | M6 | 780 | −10.83 s | 240 |
| F7 | 705 | −13.50 s | 330 | N1 | 120 | 0 s | 90 |
| F8 | 800 | −15.75 s | 110 | N2 | 330 | −2.25 s | 310 |
| | | | | N3 | 560 | −4.50 s | 200 |
| | | | | N4 | 760 | −6.75 s | 40 |

---

## 3. README — what moves and why

| File | Animated | Nodes | Static (why) |
|---|---|---|---|
| titlebar | Garland: 16 bulbs in 4 groups A/B/C/D (ABCD repeating). Fill keyframes over 1.2 s, step-end: 0% ice-300, 25% ice-500, 50% cyan-400, 75% moroz. Delays A 0, B −0.3 s, C −0.6 s, D −0.9 s. Specular sweep along the top edge every 7 s (as in §2, 840 + 160 px travel). | 6 | Traffic lights and title: identity, must read instantly |
| hero | Typewriter, cursor, snow 18, specular | 46 | Name, role, third line, emblem: the first frame GitHub caches must be complete |
| about | none | 0 | 76 words of reading; motion would compete |
| stack | none | 0 | Icons are reference data |
| project-1…4 | none | 0 | Clickable cards. GitHub shows no hover on images, so motion would suggest interaction that doesn't exist |
| activity | 19 CSS `@keyframes` / 19 classes / 204 animated nodes per theme: garland bulbs and hanging ornaments, status dot, snow drift, 39 micro-flakes, 13 falling sparks, 30 icicles glint, glass sheen, caustic bulb reflections, bubbles/droplets, swirls, aurora, snow caps, ripple. Reduced motion disables all animations. | 204 (per theme) | All numbers, tile labels, calendar dates, language legend and decoration stay readable/static; motion is decorative |
| tools | none | 0 | List data |
| footer | Snowman blink, 6 s cycle, eyes group scaleY (origin center): 0–98% 1, 98–99% 1 → 0.1 (60 ms), 99–100% 0.1 → 1 (60 ms) = one 120 ms blink at 5.88–6.00 s. 6 flakes (mid layer params, fall 0 → 120 px onto the shelf, 13 s, delays 0/−2.17/−4.33/−6.5/−8.67/−10.83 s, x 96/232/368/504/600/680). Specular on the shelf's top edge every 7 s. | 15 | Moroz is a static cameo: one living character (the snowman) is enough |

**Reduced motion (inside every SVG):** `@media (prefers-reduced-motion: reduce)` sets `animation: none` on all nodes. The static frame is then:
- full tagline, cursor solid at x 528 (504 RU)
- flakes at their static y
- garland fixed as A ice-300 · B ice-500 · C cyan-400 · D moroz
- eyes open, specular hidden

---

## 4. Site

### 4.1 Hero entry (on first paint, once)

Each element goes opacity 0 → 1 and translateY(16px) → 0 over 600 ms, ease-out.

| Order | Element | Delay | Extra |
|---|---|---|---|
| 1 | nav | 0 | translateY(−16px) → 0 instead |
| 2 | window label | 40 ms | — |
| 3 | name | 80 ms | — |
| 4 | role | 120 ms | — |
| 5 | tagline line (empty) + cursor | 160 ms | Typing starts at 760 ms: 4.85 s steps(44), then blink 1 s, infinite. No erase loop on the site |
| 6 | third line | 200 ms | — |
| 7 | CTA buttons | 240 ms, 280 ms | — |
| 8 | glass window | 280 ms | scale(.96) → 1 with the spring, opacity over 420 ms |
| 9 | snow canvas | 320 ms | opacity 0 → 1, 600 ms |

Entry finishes by 880 ms.

### 4.2 Glass nav assembly on scroll

Threshold-triggered, not scroll-linked. Enters state B at scrollY ≥ 64, returns to state A at scrollY < 32 (hysteresis).

| Step | Layer | Property | A → B | Duration | Delay |
|---|---|---|---|---|---|
| 1 | glass body (L1) | opacity | 0 → 1 | 280 ms | 0 |
| 2 | pill | transform | scale(.98) → scale(1) | spring (≈420 ms) | 0 |
| 3 | edge (L2) | opacity | 0 → 1 | 280 ms | 40 ms |
| 4 | shadow + glow (L3) | opacity | 0 → 1 | 280 ms | 80 ms |
| 5 | nav items | transform, opacity | translateY(−4px) → 0, .8 → 1 | 180 ms | 120 ms + 40 ms stagger |

B → A plays steps 5 → 1 in reverse, 180 ms each, no stagger.

### 4.3 Card hover (services, projects)

| Trigger | Property | Values | Duration | Easing |
|---|---|---|---|---|
| hover in | transform | translateY(0) → translateY(−4px) | 180 ms | ease-out |
| hover in | glow layer opacity | 0 → 1 (layer = inset 0 0 24px rgba(34,211,238,.24)) | 180 ms | ease-out |
| hover in | specular band transform | translateX(−100%) → translateX(100%), once | 420 ms | ease-out |
| hover out | transform, glow | back to rest | 180 ms | ease-out |
| press | transform | scale(.98) | 120 ms | ease-out |
| focus-visible | ring opacity | 0 → 1 | 120 ms | ease-out |

### 4.4 Snow canvas

- One `<canvas>` behind the hero only, with 60 particles in 3 layers: far 24 / mid 20 / near 16.
- Sizes 2 / 3 / 5 px. The near layer uses the pre-rendered NixOS-form sprite; far and mid are squares.
- Fall time per viewport height: 18 / 13 / 9 s.
- Sway: sine with amplitude 8 / 12 / 16 px and period 6 / 5 / 4 s.
- Opacity: .35 / .60 / .90.
- Colours: frost / ice-300 / snow.
- Resolution: DPR capped at 2. Sized from clientWidth/clientHeight, redrawn on ResizeObserver.
- Pauses when the hero leaves the viewport (IntersectionObserver, threshold 0) and when `document.visibilityState` is hidden. Resumes from the stored state with no jump.

### 4.5 Other

- Language switch: content crossfade, opacity 1 → 0 → 1, 180 + 180 ms.
- Mobile menu: panel opacity plus translateY(−8px) → 0 over 280 ms, items staggered 40 ms.
- Anchor scroll: native smooth scroll, disabled under reduced motion.

---

## 5. Reduced motion and transparency

| Preference | Result |
|---|---|
| prefers-reduced-motion: reduce | No entry animation (final state shown). Typewriter replaced by full text with a static cursor. Snow canvas draws 1 static frame of 60 particles, then stops. Card hover: glow opacity only, no lift, no sweep. Nav switches A ↔ B instantly. README SVGs show their static frames (§3). |
| prefers-reduced-transparency: reduce | Glass falls back to the solid fill `rgba(11,18,38,.94)` with edge and shadow kept. WebGL refraction disabled. |
| prefers-contrast: more | Glass edges become 1px snow at 60%. Frost text becomes snow. Noise removed. |
| Mobile < 768 | Typewriter off (wrapped line), WebGL off, snow 30 particles. |

---

## 6. Performance budget

| Asset | Max KB | Target KB | Animated nodes (max 60) |
|---|---|---|---|
| titlebar (shared) | 40 | 10 | 6 |
| hero ×2 (EN, RU) | 100 each | 64 each | 46 |
| about ×2 | 40 each | 34 each | 0 |
| stack (shared) | 40 | 20 | 0 |
| project-1…4 ×2 | 40 each | 10 each | 0 |
| activity ×2 | 320 each | 310 each | 204 |
| tools (shared) | 40 | 18 | 0 |
| footer (shared) | 40 | 32 | 15 |
| **All README assets, both languages** | **400** | **396** | — |

- **README:** no `<script>`, no external `href`, no fonts. Glyphs via `<defs>` and `<use>` at 1-decimal coordinates. Animations are CSS `@keyframes` inside `<style>`.
- **Site:**
  - JS ≤ 50 KB gzip.
  - Fonts ≤ 150 KB (Unbounded 600, Golos 400/500, JetBrains Mono 500; woff2, Latin + Cyrillic subsets).
  - LCP ≤ 2.0 s, CLS ≤ 0.05.
  - 60 fps target, WebGL glass ≤ 4 ms per frame. If fps < 50 for 2 s, drop to the backdrop-filter tier.
- **Forbidden:**
  - animating `filter`, `backdrop-filter` or blur radius
  - animating width, height, top, left, margin, padding, SVG x/y/r attributes
  - `transition: all`
  - filters on groups that contain animated nodes
  - more than 2 backdrop-filter layers stacked in one viewport area

---

## Done when…

- [ ] The hero keyframes for clip, cursor-x, cursor-blink, tagline and specular can be typed straight from §2, with all percentages as given.
- [ ] Every animated node in the README is listed in §3, and no file exceeds 60.
- [ ] Every site transition uses a token duration, ease-out or the spring, and only transform, opacity or fill.
- [ ] Each animated asset has a defined static frame that appears under reduced motion.
- [ ] Measured file sizes stay within the §6 table and the README total stays ≤ 400 KB.

---

## Appendix — Banner v2 motion (implemented in `tools/build-hero.mjs`)

Cycle 12 000 ms; typing starts at 600 ms and lasts 4 850 ms across 30 characters (`steps` are SMIL `calcMode="discrete"` on clip-rect `width` and cursor `transform` — one timeline, 161.7 ms/char). Line 1 = 14 chars (252 px clip), line 2 = 16 chars (288 px clip), cursor 6×21 px `ice-300` / `night-900`, snaps to x = 56 + 18·k + 2 on each character, moves to line 2 at t = 2 863 ms, blinks 1 s during rest (5.45–11.45 s), hold 130 ms, block fades out ease-out 420 ms.

| Element | Animation | Timing |
|---|---|---|
| Frame, frost overlay | fade-in | 280 ms, delay 0 |
| Name plate + QUBERT | rise (translateY 10→0, opacity 0→1) | 420 ms, delay 40 ms |
| Role, titles, NixOS line | rise | 420 ms, delays 120 / 160 / 200 ms |
| Buttons | pop (scale .94→1, overshoot easing) | 420 ms, delays 240 / 280 ms |
| Avatar squircle | pop entry + float ±5 px | 420 ms delay 280 ms; float 7 s alternate |
| NixOS snowflake | spin-in (−30°, .9→1) + 360° spin | 600 ms delay 320 ms; 48 s linear |
| Halo | opacity .55→1 | 8 s alternate |
| Fireplace | rise 420 ms delay 400 ms; 3 flame frames; embers up 26 px; glow opacity | flames .6 s step-end; embers 3 s linear (delays 0 / −1.5 s); glow 4 s alternate |
| Snowflakes 10 | fall translateY −16→440 px linear + sway ±8/12/16 px + rotate 60° (near) | 18 / 13 / 9 s; sway 3 / 2.5 / 2 s; delays 0…−6.75 s |
| Twinkles ×4 | opacity .15→.9 | 4.5–6 s alternate, negative delays |
| Aurora | translateX −24→24 px | 40 s alternate |
| Specular | band translateX −160→952 px + opacity 0→1→0 | 7 s, 1.4 s sweep |

**Reduced motion:** all CSS animations off; `.q-type-anim` hidden and `.q-type-static` shown (both lines complete + cursor after line 2); flame frame 1 visible; snow placed at static y. Verified via Chromium `--force-prefers-reduced-motion` in dark and light.

**Node budget:** 51 CSS-animated nodes (limit 60); SMIL timeline is one shared keyTime/values table repeated for 5 nodes. No layout properties, no blur/filter animations.


---

## Appendix — Banner v3 motion (implemented)

- **Timeline:** 12 000 ms cycle; entrance 0–600 ms; SMIL typing 600–5450 ms over 30 characters (14 + 16) at shaped proportional positions; rest with 1 s cursor blink until 11 450 ms; hold 130 ms; fade 420 ms ease-out. Cursor is a 2×28 px bar positioned per character from `charX` in `data/text-shapes.json`.
- **SMIL:** `<animate attributeName="width" calcMode="discrete">` on two clip rects and `<animateTransform type="translate">` on the cursor share one keyTimes/values table.
- **Entrance (CSS, ease-out `.22,1,.36,1`; pop `.34,1.56,.64,1`):** plate + name rise 420 ms delay 40 ms; role 100 ms; titles 140 ms; typed block 180 ms; NixOS 220 ms; buttons pop 260/300 ms; avatar pop 280 ms; snowflake spin-in 320 ms.
- **Ambient:** snow 10 flakes (4 far 8 px / 3 mid 12 px / 3 near 18 px; fall 18/13/9 s, sway 8/12/16 px, near spin 60°); 4 twinkles 4.5–6 s; aurora ellipse ±24 px / 40 s; halo opacity .55–1 / 8 s; avatar float ±5 px / 7 s; snowflake 360° / 48 s; name-plate glint sweep 9 s; top-edge specular sweep 7 s; 45 CSS-animated nodes (limit 60).
- **Reduced motion:** all CSS animations off; `.q-type-anim` hidden, `.q-type-static` shows both complete lines + cursor at the end; static snow, static snowflake, no glint. Verified with Chromium `--force-prefers-reduced-motion`.
- **No fireplace, no flames, no embers, no ember/fireglow keyframes.**


---

## Appendix — Banner v4 motion

- Entrance/ambient choreography is unchanged from v3 (45 → 50 animated nodes after adding the second snowflake, ornaments are static, 8 chip/button pops in full figure). Timing: plate+name 40 ms, role 100, typed 160, NixOS 200, buttons 250/290, avatar 280, snowflake 320, second snowflake 380 (spin-in), chips 330–450 ms in 30 ms steps.
- SMIL typing: 26 characters total across `Any whim —` (11) and `for the right price.` (15), 4.85 s from 600 ms; proportional `charX` cursor positions; static fallback shows both lines + trailing cursor.
- README strip tiles are static stills (no CSS animation) and visually match the animated top at rest; the top starts animating shortly after the strip is already visible (acceptable trade-off for GitHub `<img>` isolation).


---

## Appendix — Banner v5 motion

- **Nodes (full hero 59, card 52, limit 60):** entrance pops for plate/name, role, typed block, NixOS line, 7 controls, avatar, main snowflake, second snowflake; 5 language badges (one node each); 16 flakes (8 far = 1 node fall, 4 mid = fall+sway, 4 near = fall+sway+spin); halo, aurora, glint sweep, top-edge sweep, float, big snowflake spins, twinkles.
- **Language badges:** `q-logo-rot` linear 360° loop on `.q-logo-spin` (`transform-box: view-box`, `transform-origin` at badge centre), durations 22–34 s with negative delays so badges start at different angles: C# 24 s, Rust 34 s −11 s, C++ 27 s reverse −7 s, Python 30 s reverse −17 s, Java 22 s −5 s. Entrance delay: same wave as neighbouring snow (330–450 ms).
- **Snow:** 16 flakes — far 8 px fall 26 s / sway 8, mid 12 px fall 20 s / sway 12, near 18 px fall 14 s / sway 16 + 60° spin; shared `q-snow-fall`, `q-snow-sway`, `q-snow-spin` keyframes with negative delays so they are decorrelated on load.
- **Typing:** unchanged 12 s SMIL cycle, start 600 ms, 4.85 s for 26 characters (`Any whim —` 11, `for the right price.` 15) with 34 px Golos advances; static fallback shows both lines with trailing cursor.
- **README:** `hero-card` and pills are still SVG stills of the same design; card animates its entrance/typing/snow when loaded (within the `<img>`), pills are static (no motion). No CSS animations are required for layout correctness, so reduced-motion users see the complete tagline and all controls.


---

## Appendix — Banner v6 motion

- **Cycle unchanged:** 12 000 ms loop. Typing starts at 600 ms, lasts 4 850 ms across **30 characters** (`Any whim —` 10 + `for the right price.` 20, 161.67 ms/char; the earlier appendices said 26 — corrected here); rest 600 ms blink dwell to 11 450 ms, hold 130 ms, `.q-typed-fade` fades the typed block out ease-out to 12 000 ms.
- **SMIL timeline (3 nodes, shared table):** `<animate attributeName="width" calcMode="discrete">` on two `<clipPath>` rects (`q-clip1`, `q-clip2`) and `<animateTransform type="translate">` on the cursor group; positions come from the shaped advances in `data/text-shapes.json`; cursor is a 2×28 px bar 4 px after the last advance. `.q-type-static` holds both complete lines and the end cursor.
- **Reduced motion:** `@media (prefers-reduced-motion: reduce)` disables every CSS animation (`animation:none !important` on all `q-*` classes), hides `.q-type-anim` (so the SMIL timeline is never shown) and shows `.q-type-static` with the whole tagline and the cursor at the end. Verified in Chromium: 0 active CSS animations, static text/cursor visible in dark and light.
- **Entrance (load once; ease-out `cubic-bezier(.22,1,.36,1)`, pop `cubic-bezier(.34,1.56,.64,1)`):** name rise 440 ms @ 40 ms, role 440 ms @ 110 ms, typed block 440 ms @ 170 ms, NixOS line 440 ms @ 230 ms; avatar pop 440 ms @ 280 ms (with nested float); dock controls pop 440 ms @ 260 / 300 ms (CTAs) and 330–450 ms in 30 ms steps (chips). Tray is static.
- **Ambient:**
  - snow 13 flakes, shared `q-snow-fall` / `q-snow-sway` / `q-flake-spin`: far 6 × 8 px fall only (22–27 s), mid 4 × 12 px fall 17–20 s + sway 10 px 2–3 s alternate, near 3 × 16 px fall 12–14 s + sway 14 px 2.4 s + 60° spin 9 s; negative delays decorrelate them.
  - 4 twinkles opacity .15→.9 (4.7–6.1 s alternate, staggered).
  - aurora glow translates ±24 px / 40 s alternate; halo opacity .55→1 / 8 s alternate; avatar float ±4 px / 7 s alternate.
  - main NixOS snowflake rotates 360° / 48 s linear; secondary snowflake −360° / 36 s linear.
  - top-edge specular sweep (`q-spec-op` + `q-spec`): 160 px band crosses the 2 px top clip every 7 s cycle (0 → 20%, opacity 0→1→0).
- **README strip tiles:** static stills cropped from the same artwork coordinates — no CSS animations inside `strip-*.svg`. The `hero-card` tile still animates its own entrance/typing/snow inside its `<img>`; reduced-motion users see the complete card and all dock controls in both.
- **Node count (full hero):** 48 CSS-animated elements (1 aurora + 23 snow + 4 twinkles + 6 text [4 rise, typed fade, cursor blink] + 5 avatar [halo, 2 snowflake spins, pop, float] + 7 dock pops + 2 sweep) + 3 SMIL = 51 ≤ 60. Card crop: 41 CSS (the same minus the 7 dock pops) + 3 SMIL. No layout or filter animations; only transform, opacity and clip-rect width (SMIL) are animated.
- **Verified:** `prefers-reduced-motion: reduce` via context emulation for direct SVG and `--force-prefers-reduced-motion` for SVG-as-`<img>` (README mock); live Chromium computed-style probe confirms 0 running animations and `.q-type-static` visible.


---

## Appendix — Banner v7 motion

v6 timeline (12 s SMIL cycle, 600 ms start, 4 850 ms over 30 chars) and all v6 ambient motion are unchanged. v7 adds two CSS-only motion layers:

- **Floating orbs (6 nodes, `.q-orb`):** `q-orb` keyframes `translate(0,0)` → `translate(var(--dx), var(--dy))`, `ease-in-out` alternate infinite. Durations 9.6 / 11.2 / 10.4 / 8.8 / 10.8 / 9.2 s with negative delays −1 / −3 / −5 / −2 / −6 / −4 s; displacement (5,6) / (−5,7) / (−6,−5) / (−5,−4) / (5,−3) / (−4,−4) px for C# / Rust / NixOS / C++ / Python / Java. Each orb drifts on its own vector, period and phase; the shadow ellipse stays put so the orb reads as hovering. Transform only.
- **Name glint (`q-name-glint`):** 11 s linear infinite, clipped to the `Qbert` outlines: 0% x = 0 opacity 0 → 6% opacity .9 → 32% x = NAME_W + 180 px opacity .9 → 38–100% parked at NAME_W + 180 px, opacity 0. Same timing family as the v6 name-plate sweep, now sweeping the glass glyphs themselves.
- **Node count (full hero):** 53 CSS + 3 SMIL = 56 (limit 60) — v6's 48 CSS + 3 SMIL plus 6 orbs and 1 glint. Card crop: 46 CSS + 3 SMIL = 49. Orbs and glint live in the card region, so the README card animates them; strip tiles stay static stills of the rest pose.
- **Reduced motion:** `@media (prefers-reduced-motion: reduce)` still disables every CSS animation — orbs rest at their base coordinates (all six logos and the NixOS snowflake visible), glint stays at opacity 0, typing shows the full tagline with the end cursor. Verified in Chromium: 0 active CSS animations in dark and light, direct SVG and README mock; 8/8 README anchors hit, no wrapping at 846 / 823 / 640 / 390 / 358 px.

---

## Appendix — Banner v8 motion

v7 typing cycle (12 s SMIL, 600 ms start, 4 850 ms / 30 chars) is unchanged; v8 re-choreographs the entrance, makes the orbs wander, and adds the New Year pulse.

- **Entrance:** `.q-scene` wrapper fades/zooms 1.035 → 1 over 1000 ms `cubic-bezier(.05,.7,.1,1)`. Content `.q-enter` rises 18 px + fades over 800 ms with the same ease; `.q-pop` scales .6 → 1 over 600 ms `cubic-bezier(.34,1.56,.64,1)` (`transform-box: fill-box`, centre origin). Stagger: name plate 120 ms, role 220, typed block 280, NixOS 380, snowman 460, avatar 540, orbs 620, CTAs 660 / 720, chips 800 + 35 ms each. All `both`, so nothing flashes before its turn.
- **Wandering orbs:** each `.q-orb` uses a closed 5-stop keyframe loop (0 / 20 / 40 / 60 / 80 / 100 %) over its own `--x1..4`, `--y1..4` waypoints, `ease-in-out`, infinite, negative delay. Durations 27 / 32 / 30 / 25 / 29 / 26 s for C# / Rust / NixOS / C++ / Python / Java; waypoint radii 18–34 px. One animated node per orb (6); the shadow moves with the group.
- **Garland:** two `.q-garland` groups pulse opacity .45 → 1 over 1.9 s alternate; the second starts at −.95 s, so neighbouring bulbs breathe out of phase. Wire, sockets and beads are static.
- **Plate glint:** `q-plate-glint` 12 s linear, clipped to the plate: 0 → 6 % opacity, 32 % at `NAME_W + 180 px`, then parked and transparent. The old glyph-level glint was retired — the plate now carries the highlight.
- **Dock glint:** `q-tray-glint` 10 s linear, 2.4 s delay, clipped to the tray rounded rect, a 150 px slanted band at opacity .3.
- **Snowman:** inner `.q-pop` at 460 ms; outer `.q-snowman` holds 1.2 s, then bobs ±3 px and sways −1.4° over 6.5 s ease-in-out alternate.
- **Background:** `.q-ribbon` drifts ±18 px / 28 s alternate; `.q-bokeh-a` / `.q-bokeh-b` counter-drift (18,−22) / (−20,16) over 19 / 26 s; `.q-beam` crosses −150 → 900 px with a 3–17 % opacity window every 15 s; aurora, snow, twinkles, halo and avatar float keep v7 timings (snow reduced to 9 flakes: 4 far / 3 mid / 2 near).
- **Typing:** `buildTyping()` now computes per-character clip widths from glyph ink bounds, so a character never leaks a sliver of the next; spaces move the cursor with no ink change. Same keyTimes, cursor path and 12 s loop. Static fallback unchanged.
- **Node count:** full hero 56 CSS + 3 SMIL = **59** (limit 60): scene 1, aurora 1, ribbon 1, bokeh 2, beam 1, snow 16, twinkles 3, name/role/typed/NixOS 4, plate glint 1, garland 2, avatar 3, orb wrapper 1 + orbs 6, controls 7, tray glint 1, top sweep 2, snowman 2, typed fade + cursor blink 2. Card 51 (same minus 7 dock controls and the tray glint). Reduced motion: 0 CSS animations, static tagline + end cursor, all orbs/plate/hat/garland/snowman at rest.

---

## Appendix — Socials strip v9 motion

The socials bar enters layer by layer (panel, background, pills, bare icons, labels), then keeps moving gently: soft radial light glows drift over the glass, bare icons bob and rock, dense snow falls in the background and a wavy snow drift accumulates from zero at the bottom. All motion is CSS transform/opacity only; no SMIL. The SVG canvas is 840×118 (12 px transparent padding above + 840×96 art + 10 px below); the padding is static, and the 96 px panel contains the full scene including the wavy bottom snow drift. The same `<style>` block is embedded in `socials-{dark,light}.svg` and in every tile, so README displays the identical motion. Tile filenames carry the `-v9` suffix (`TILE_VER = 'v9'`) instead of a `?v=` query string: no query strings are used (GitHub failed to load images with them), and renaming the files busts GitHub camo's per-URL cache.

- **Scene + background entrance:** `.q-scene` opacity 0 → 1 over 520 ms ease as the panel loads; the inner `.q-bg` group also fades in while scaling 1.02 → 1 over 560 ms `cubic-bezier(.22,.8,.24,1)` (clipped, identical transform on every tile so seams never shift).
- **Backdrop light ("переливание"):** two soft radial aurora glows (`.q-rib1` / `.q-rib2`, axis-aligned ellipses filled with radial `s-rib1` / `s-rib2`) drift gently: (−18, 2) ↔ (20, −4) px over 16 s and (18, 3) ↔ (−18, −3) px over 20 s, ease-in-out alternate. The old prism/beam bands are gone.
- **Pill entrance:** outer `.q-pop` per pill, 560 ms `cubic-bezier(.22,.8,.24,1)` both, delays 60 / 140 / 220 ms; keyframes rise from `opacity:0; translateY(10px) scale(.94)` to `opacity:1; translateY(0) scale(1)` (transform-box fill-box, origin center).
- **Icon entrance:** `.q-medin` inside each pill, 460 ms `cubic-bezier(.22,.8,.24,1)`, delays 200 / 280 / 360 ms; from `opacity:0; scale(.55)` to full size. It wraps the bare white icon (no medallion circle) so the logo eases into place; no rotation.
- **Icon bob:** inside `.q-medin` the white icon sits in `.q-iconbob` (2.6 / 3.05 / 3.5 s ease-in-out infinite alternate, delays 0 / −0.6 / −1.2 s): translateY ±1.2 px with rotate ±4° around fill-box center, so the Telegram plane and Discord mark keep rocking gently after landing. The icons carry no snow; the snow caps belong to the pills, grow in after the pill lands and float with it.
- **Label entrance:** `.q-labelin`, 480 ms `cubic-bezier(.22,.8,.24,1)` both, delays 260 / 340 / 420 ms; slides 6 px in from the left while fading up.
- **Float:** inner `.q-float` (±2.2 px vertical bob, alternate infinite; durations 4.8 / 5.4 / 6.0 s, negative delays 0 / −0.9 / −1.8 s so the pills never bounce in sync).
- **Panel glint:** `.q-pglint` is a straight vertical 130×96 rect filled with `s-glint` at opacity .18 (no slanted band), 10 s linear infinite; keyframes: 0 % translateX(0) opacity 0, 6 % opacity 1, 22 % translateX(1100px) opacity 1, 30–100 % parked at 1100 px opacity 0.
- **Snowfall:** dense background snow in three layers — `.q-snow-a` (11 small flakes, 8.5 s linear, ±4 px sway), `.q-snow-b` (10 medium flakes, 13 s linear, ∓4 px sway) and `.q-snow-c` (10 larger soft flakes, 20 s linear reusing the `q-snow-a` sway) — each drawn once plus a `<use y="96">` duplicate and animated `translateY(−96px → 0)`, so loops wrap seamlessly (~31 flakes on screen; opacities .92 / .78 / .55).
- **Drift accumulation:** the bottom snow drift group `.q-driftgrow` starts at `scaleY(0)` (zero accumulation) with `transform-box: fill-box; transform-origin: center bottom`, then grows to `scaleY(1)` over 7 s `cubic-bezier(.22,.8,.25,1)` after a 200 ms delay (`both`, opacity .4 → 1 in the first 12 %), revealing the wavy bank and its three mounds bottom-up. Its eleven specks in `.q-driftdots` are hidden until 35 % of the same 7 s and fade to full by 80 %.
- **Snow cap accumulation:** each pill's top snow blanket (`snowCapMarkup`) is wrapped in `.q-capgrow`, starting after the pill has landed: delay `650 + i·120 ms` (650 / 770 / 890 ms for the three pills), then 5.6 s `cubic-bezier(.22,.8,.25,1)` both, growing `scaleY(0 → 1)` from `transform-origin: center bottom` (`transform-box: fill-box`) with opacity 0 → 1 in the first 10 %, so the snow builds up from the pill's top edge. Because the cap stays inside `pillSvg()`, it still floats with the pill afterwards.
- **Ambient:** `.q-drift` moves the bokeh field `(12, −7) px` over 18 s ease-in-out alternate; two `.q-twinkle` sparkles fade opacity .15 → .9 over 4.8 s and 5.6 s (second delayed −2 s). Ferns, stars, dust, snow drift and rim highlights are static; sheen ellipses (radial, rotated −4°) are static.
- **Reduced motion:** the `prefers-reduced-motion: reduce` rule disables every `q-*` animation, leaving all pills, icons, labels, glows, snow and background in their final static layout; verified 0 running animations in full SVGs and tiles (direct navigation). `prefers-reduced-transparency` rule kept for parity with the banner.
- **Node count:** 31 animated CSS nodes in `socials-{dark,light}.svg` (verified via `getAnimations`) — scene 1, background entrance 1, glows 2, snow layers 3, drift growth 1, drift specks 1, per pill pop + medallion + iconbob + label + float (5 × 3 = 15), cap growth 3, glint 1, drift 1, twinkles 2 (self-budget ≤ 32 per widget). Each pill tile carries 18; bg/gap tiles carry 12. Reduced motion leaves 0 running animations in full SVGs and tiles.


---

## Appendix — Banner v8.2 freeze motion

README-visible banner files carry the `-v82` suffix (`README_VER = '-v82'`) so GitHub's URL-keyed image cache picks up the new card with the freeze animation immediately; the full `hero-{dark,light}.svg` keeps its plain name.

- **Frost group:** `frostDust(T)` + all 22 `frostLayers(T)` ferns/tufts/crystal stars + `iceDust(T)` are wrapped in `<g class="q-anim q-freeze">`, placed after snow nodes and twinkles and before `snowCap(T)` inside the scene (same for full hero and `hero-card`).
- **Freeze cycle:** `.q-freeze{animation:q-freeze 9s ease-out 1100ms infinite alternate both;transform-box:fill-box;transform-origin:center}`; `@keyframes q-freeze{0%{opacity:0;transform:scale(1.12)}100%{opacity:1;transform:scale(1)}}`. The 1.1 s delay lets the scene entrance land; frost then builds from the edges inward over 9 s (opacity 0 → 1 while scale settles 1.12 → 1) and reverses on alternate cycles, creating a slow freeze/thaw breathing. Background frost gradients, edge haze, top snow cap, snowflakes and twinkles keep their own timing; copy, avatar, plate, orbs and dock are outside the group so nothing overlaps text.
- **Reduced motion:** the existing `prefers-reduced-motion: reduce` rule sets `animation: none !important` on all `q-*` classes, so `.q-freeze` stays at its natural static state `opacity:1; scale(1)` (full frost visible), verified 0 running animations.
- **Counts:** +1 CSS node (`q-freeze`). Full `hero-{dark,light}.svg`: 60 animated nodes (57 CSS + 3 SMIL, budget ≤ 60); `hero-card-{dark,light}.svg`: 52 (49 CSS + 3 SMIL); strip tiles remain static crops.


---

## Appendix — Banner v9 motion

The v8 typing cycle, freeze motion, entrance choreography, snow/aurora/ribbon/beam/snowman ambience and reduced-motion contract are kept. v9 adds the Fredoka nickname decor (historical — nick switched to Golos Text in v9.7), 20 orb loops, a refactored dock control rhythm and embedded strip CSS.

- **Typing & freeze:** unchanged 12 s SMIL loop (start 600 ms, 4 850 ms across 30 characters, 2×28 px cursor); clip widths are now computed from each line's full ink box, so the descender of `g` in `right` is not clipped. `q-freeze` remains 9 s ease-out with 1 100 ms delay, `infinite alternate both`; reduced motion shows the static full tagline (`q-type-static`) and full frost with 0 running animations.
- **Orbs (20 nodes):** each `.q-orb` keeps a closed multi-waypoint drift loop (5 stops, 25–32 s, negative delays) around its v9 coordinates; shadows travel with the orb. The new orb logo layer adds no additional nodes. The big NixOS snowflake `.q-bigflake-spin` rotates 48 s linear (1 node).
- **Dock controls (7 controls = 2 CTAs + 5 chips):** each control wrapper `.q-ctl` runs two CSS animations on one node: `q-ctl-in` 680 ms entrance (`transform`/opacity, per-control delay) and `q-ctl-float` gentle float using the independent CSS `translate` property; a separate `.q-glint` node sweeps the highlight. That is 14 CSS animations across 14 nodes for the 7 controls. `controlCss()` and `controlDefs()` are embedded in every non-bg strip tile, so controls keep their entrance/float/glint when loaded as README tiles.
- **Static decor:** the holiday garland, baubles, holly, trees, gifts, gingerbread, candy cane and bell are static (no `DECOR_CSS`, no new nodes) to stay within the animation budget.
- **Counts (measured via `getAnimations` + SMIL):** full hero 87 CSS animations on 80 CSS-animated nodes (7 `.q-ctl` nodes carry two animations each) + 3 SMIL = **90** (limit 90); card 65 CSS + 3 SMIL = **68** (limit 75); `strip-projects` 3 animations on 2 nodes, `strip-bg-a` 0. Only transform/opacity/clip widths animate; no filters or layout properties.
- **Reduced motion:** `prefers-reduced-motion: reduce` disables every CSS animation, hides `.q-type-anim`, shows `.q-type-static`, sets `.q-glint` opacity 0 and leaves `q-freeze` static; verified 0 running animations in hero/card dark+light, strips and socials.

---

## Appendix — Socials strip v10 motion

All v9 social motion is unchanged (scene/background intro, two drifting radial glows, three snowfall layers, accumulating bottom drift, per-pill pop/float/icon bob/label slide, pill snow-cap growth, vertical glint, bokeh drift, two twinkles): **31** animated CSS nodes in full SVGs, **18** per pill tile, **12** per bg/gap tile. The New Year decorations added in v10 are completely static, so node counts do not change. Tile version bumped to `-v10`; reduced-motion still yields 0 running animations in full SVGs and all tiles.

---

## Appendix — Banner v9.1 and Socials v11 motion

- **Counts unchanged:** Banner v9.1 keeps 87 CSS animations on 80 nodes + 3 SMIL = 90 (hero) and 65 + 3 = 68 (card); strip controls remain 3 animations on 2 nodes and bg tiles 0; socials v11 remains 31 CSS animations full, 18 per pill tile and 12 per bg tile. Icon removal and static-band removal added no animations.
- **Glints:** `.q-glint` sweep is unchanged in timing (7.4 s linear loop, clipped to each control, 12 px button band / 11 px chip band) but peaks at opacity .5 from a -30 px start. `q-plate-glint` and `q-tray-glint` keep their 12 s / 10 s loops with narrower bands and lower peaks (.55 / .5). Socials `q-pglint` keeps the 10 s sweep with a 96 px band at opacity .12 and keyframe peak .7.
- **New Year items:** nameplate garland bulbs still use the two `.q-garland` twinkle groups; hat, scarf and the top banner swag are static. Reduced-motion still disables every CSS animation and shows the static full tagline/frost; verified 0 running animations in hero, card, strips and socials (dark + light).

---

## Appendix — Banner v9.2 freeze motion

- **Freeze cycle:** `.q-freeze` keyframes were retimed from the 9 s fade between 0↔1 with a 1.1 s delay to `q-freeze 12s ease-in-out 300ms infinite both`: `0%` opacity .08 / `scale(1.1)` → `22%` opacity 1 / `scale(1)` → `74%` opacity 1 / `scale(1)` → `100%` opacity .08 / `scale(1.03)`. The frost group (ice veil + edge gradients + 10 ferns / 13 tufts / 9 stars + dust) visibly builds in over about 2.6 s, holds fully frozen for ~6 s, then thaws smoothly and loops.
- **Measured states (Chromium):** normal motion at ~0.4 s opacity .08 and matrix scale 1.10; at ~2.8 s opacity 1 and scale 1; at ~9 s opacity .96–1. `prefers-reduced-motion: reduce` leaves `.q-freeze` at opacity 1 / transform none and reports 0 running animations across hero/card/strips/socials.
- **Counts unchanged:** no new animated nodes were added — hero 87 animations on 80 CSS nodes + 3 SMIL (= 90 limit), card 65 CSS + 3 SMIL (= 68), strips 3 (controls) / 0 (bg), socials v11 31 full / 18 pill tile / 12 bg tile.

---

## Appendix — Banner v9.3 + Socials v12 motion

- **Counts unchanged:** no animations were added for the restored decor, the repositioned hat/garland or the calmer frost. Hero: 87 `getAnimations` results = 80 CSS-animated nodes + 3 SMIL (limit 90); card: 65 CSS nodes + 3 SMIL (limit 75); strip controls: 3 animations on 2 nodes, bg tiles 0; socials: 31 CSS nodes full, 18 per pill tile, 12 per bg/gap tile. The restored hero baubles, holly, tree, gifts, gingerbread, candy cane and bell and the restored socials symbols/garlands are static.
- **Nameplate:** the 5-bulb swag still uses the two `.q-anim q-garland` groups (even/odd, odd delayed −.95 s), so the twinkle stays uneven; the tilted hat and anchor dots are static.
- **Freeze intact:** `.q-freeze` keeps `q-freeze 12s ease-in-out 300ms infinite both` (`0%` opacity .08/scale 1.1 → `22%` 1/1 → `74%` 1/1 → `100%` .08/scale 1.03). The group is lighter (6 ferns, 10 tufts, 7 stars, side veil 60 px) but measured states are unchanged in Chromium: ~0.4 s opacity .08 / scale 1.10, ~2.8 s opacity 1 / scale 1, ~9 s opacity 1; reduced motion leaves it at opacity 1 / transform none.
- **Reduced motion:** verified 0 running animations in hero/card dark + light, strips and socials; `.q-type-anim` hides and `.q-type-static` shows the full tagline; glints stay hidden.
- **Socials v12:** the restored v10 decor is static; full SVG keeps 31 CSS animations, pill tiles 18, bg/gap tiles 12. Softer `q-pglint` (96 px band, peak .7) unchanged from v11.

---

## Appendix — Banner v9.4 motion (no count change; socials v12 unchanged)

- **Counts unchanged:** opaque Santa hat fills and the larger name garland added no animated nodes. Hero: 87 `getAnimations` = 80 CSS nodes + 3 SMIL (limit 90); card: 65 CSS + 3 SMIL = 68 (limit 75); controls strips: 3 animations on 2 nodes; bg strips 0; socials v12: 31 full / 18 pill tile / 12 bg tile. The garland still uses the two alternating `.q-garland` twinkle groups (`--dl:-.95s` odd) with 5 bulbs.
- **Reduced motion:** unchanged — verified 0 running animations in hero/card dark + light, strips and socials, with `.q-type-static` shown and the freeze layer at opacity 1 / transform none.

---

## Appendix — Banner v9.5 motion (static cleanup, counts unchanged; socials v12 unchanged)

- **Removed decor was static:** deleting the bottom shelf (tree, gifts, gingerbread, candy cane, bell, holly) and tagline holly added no animation in either direction. Top garland swag, hanging baubles, snowman, hat, scarf, name garland, orbs and freeze remain intact in dark and light.
- **Counts unchanged:** hero 87 `getAnimations` = 80 CSS-animated nodes + 3 SMIL (limit 90); card 65 CSS nodes + 3 SMIL = 68 (limit 75); strip controls 3 animations on 2 nodes, bg strips 0; socials v12 31 full / 18 pill tile / 12 bg/gap tile. Typing/cursor SMIL, snow, aurora, freeze (`q-freeze 12s ease-in-out 300ms infinite both`), glints, glint sweeps and all hover/entrance pulses are untouched.
- **Reduced motion:** verified 0 running animations in hero/card dark + light, strips and socials; `.q-type-anim` hides, `.q-type-static` shows the full tagline, freeze rests at opacity 1 / transform none. Chromium timing check on hero dark confirmed freeze ramps ~0.08 → 1 and returns, and cursor/typing cycle still advances.

---

## Appendix — Banner v9.7 motion (typography-only change; counts unchanged)

- **Only glyph outlines changed:** `Qbert` switched from Fredoka to Golos Text 600 (same font as every other string). No timeline, keyframe or animated node changed; `README_VER='-v97'`.
- **Counts unchanged:** hero 87 animations = 80 CSS-animated nodes + 3 SMIL (limit 90); card 65 CSS + 3 SMIL = 68 (limit 75); strip controls 3 animations on 2 nodes, bg tiles 0; socials v12 31 full / 18 pill tile / 12 bg tile. Reduced motion 0 running animations.

---

## Appendix — About v4 motion (richer background, lighter GitHub animation)

- **GitHub smoothness:** the previous version relied on scaling a huge complex frost group (`q-freeze` scale 1.1→1.03), long clipped glints (`q-bglint` 0→700 px ×3, `q-pglint` 0→540 px), moving large gradient aurora ribbons (`q-rib1/2`), rotating snowflakes (`q-rot` ×4) and per-bulb glow scale loops (`q-bglow`). v4 removes all of those: `q-freeze` animates only opacity (.16 ↔ 1, 12 s ease-in-out, 300 ms delay) on the frost group; ice veil is static; aurora/gradient sheen and bulb glows are static; no glint sweeps; only 2 crystal flakes use opacity `q-blink` (rest static); 7 garland bulbs grouped into 2 parity `.q-anim q-blink` groups; embers 7 → 5 using translate/opacity. Remaining infinite loops are cheap opacity/translate on small elements (snow layers, bokeh drift, twinkles, twinkle stars, blink bulbs/live flakes, embers) plus localized `q-flick` (5 flames), `q-cflame` (2 candles), `q-fglow`; entrance eases stay one-shot (`q-bgin`, `q-scenein`, `q-pop` ×7, `q-medin`, `q-tin`, `q-capgrow` ×5, `q-ignite` ×5, `q-driftgrow`, `q-driftdots`).
- **Counts:** 69 animated nodes both themes (was 78/79; limit 90). Breakdown: q-tw 11, q-blink 10, q-pop 7, q-capgrow 5, q-ignite 5, q-flick 5, q-ember 5, q-fall 4, q-twinkle 3, q-cflame 2; q-bgin/q-scenein/q-medin/q-tin/q-fglow/q-freeze/q-driftgrow/q-driftdots/q-drift/q-snow-a/q-snow-b/q-snow-c each 1. `prefers-reduced-motion: reduce` → 0 running animations, full static artwork.
- **New background details are static** (except 2 live sky sparkles and 2 live twinkle charms + garland bulb blink groups): moon/halo/craters, constellations/starfield, crystal sky flakes, mountain ridges/snow caps, near hills, 29 pines, snow tufts, two cabins with smoke/icicles/warm windows, garland star/flake charms. Local Playwright timing: ~60.3 fps for both old and new (headless Chromium 2×, 1× and 6× CPU throttle), so validation is structural + visual, not an fps delta.

---

## Appendix — Tech stack v3 motion (animated README banner)

- **Assets:** `assets/techstack-dark-v3.svg` (913 KB) and `assets/techstack-light-v3.svg` (956 KB), generated by `tools/build-techstack.py` from the fern-free approved artwork and frost overlay cached in `tools/techstack-src/`; the README block lives in `data/readme-techstack.html` and sits directly after About (no `<br>`); the top 10 px of the 840×450 canvas is transparent, matching the built-in transparent gap after the socials row (10 px) so the vertical rhythm equals the first three blocks. Cache-busting uses the `-v3` filename suffix (supersedes v2).
- **Structure:** standalone SVG, frame 840×440 inside an 840×450 canvas (10 px transparent top gap), inline `<style><![CDATA[...]]></style>` CSS only, no `<script>`, no live `<text>`, no external resources, no `<image>`/`<filter>`. Text is vector outlines; backdrop art is integer-rounded, while text glyphs, chip pills/icons, ornaments, icicles and frost keep 2-decimal coordinates so small contours stay crisp. **87 animated nodes / 114 running CSS animations / 21 keyframes** per theme.
- **Entrance:** `q-bg` + `q-scene` fade (`.6s`/`.55s`), badge group `q-pop` at 120 ms, title/labels `q-tin` at 240/330/410 ms, tree group `q-medin` from 80 ms, and all 19 chips `q-chip` pop staggered 200 + 38k ms. Overall reveal completes in about 3 s.
- **Chips / buttons:** each chip group carries `q-pop` plus `q-chipfloat` (0 → −1.4 px, 4.8–6.4 s alternate after entrance). Six row-scoped diagonal glints `q-glint` (7.4 s linear, peak opacity .42, staggered `--gd` 0/−1.15/…/−5.75 s) sweep a 34 px soft slanted band across the chip pills; each row has its own `clip-path` (`q-glintclip-0…5`) covering only the rounded chip shapes, so the gleam stays a clean diagonal streak on the glass (blue-tinted `#62C6EE` on the light theme, white on dark).
- **Snow and frost:** four drifting layers `q-snow-a/b/c/d` (11/16/24/32 s linear, `translateY(−440px → 0)` = falling downward with ±3–6 px sway, seamless via duplicated dots at y+440); ten `q-fall` crystal flakes (11–18 s linear, staggered negative delays) fall diagonally top→bottom with fade in/out. Frost overlay `q-freeze` breathes opacity .4 ↔ 1 over 12 s ease-in-out.
- **Ornaments and star:** 3 garland-bulb parity groups `q-blink` (1 ↔ .55, 2.7–3.5 s); 8 hanging baubles use one `q-bauble` wrapper combining sway (`q-sway` ±2.2° from the cap, 4.4–6.0 s alternate) and orb glow pulse (`q-glow` .72 ↔ 1, 3.0–4.1 s); 3 pendant charms `q-tw`; 5 tree-ornament chunks `q-tw` (.32 ↔ 1); 5 fairy-light rows `q-fairy` (1 ↔ .62); 2 hanging star charms `q-tw`; tree star `q-star` (opacity .72 ↔ 1, scale .94 ↔ 1.07, 2.6 s alternate); 5 sparkles `q-twinkle`; 6 snowflake ornaments in 3 `q-tw` chunks (4.2/4.6/5.0 s); tree radial glow `q-halo` (4.4 s); 3 village window halos `q-halo` (2.9 s); two icicle-row glimmers `q-glow` (4.8/5.6 s); moon halo `q-glow` (4.2 s); two sky-star fields `q-twinkle` (4.2/5.1 s); 12 badge dots `q-twinkle` (2.4 s). All loops use negative delays for organic desync.
- **Reduced motion:** `@media (prefers-reduced-motion:reduce){.q-anim,[class^="q-"],[class*=" q-"]{animation:none!important}}` — verified 0 running animations and a complete static frame (full text, chips, frost, ornaments, star; glints remain hidden at opacity 0) in inline SVG for both themes. Checked in Chromium; light/dark share identical classes and timings.

---

## Appendix — Projects banner v5 motion (About-me restraint, CSS only)

- **Assets:** `assets/projects-{dark,light}-v5.svg` (840×450, 178 778 / 178 787 B, `tools/build-projects.py`); 17 `@keyframes` with `j-` prefix. No SMIL, no `<script>`, no filters animating; only opacity/transform on small nodes plus short entrance eases.
- **Animated elements per theme (127):** `j-bg` 1 (fade-in .6 s), `j-scene` 3 (fade-in .7 s), `j-card` 2 (rise .7 s, 110/240 ms delays), `j-cap` 4 (snow cap scaleY grow 5.6 s one-shot, staggered 60/120/180/300 ms), `j-pop` 15 (icon tiles, star pills, body groups, chips, links: .6 s pop staggered), `j-snow-a/b/c` 3 (dot layers 9/14/21 s linear loops), `j-fall` 9 (foreground flakes/crystals 9.5–15.5 s loops, negative delays, drift ±8 px), `j-tw` 8 (opacity .3↔1 twinkle), `j-twinkle` 30 (tiny pine lights .15↔.95), `j-fairy` 18 (thin swag bulbs 1↔.52), `j-glow` 5 (window/lamp glow), `j-star` 8 (scale .94↔1.08 + opacity), `j-steam` 6 (chimney puffs translate/opacity), `j-glint` 2 (9.4 s card glass sweep, hidden by default), `j-shim` 13 (static glass snowflakes / floating crystals opacity .38↔.92).
- **Reduced motion:** `@media (prefers-reduced-motion: reduce)` sets `animation:none!important` on every `j-*` element and hides `.j-glint`; the canonical static frame keeps all content (cards, snow caps, village, snow) visible. Chromium check: `/tmp/opencode/shots/projects-{dark,light}-v5-reduced.png`.
- **Perf:** no animated filters, no layout properties, no long clipped sweeps except the two small card glints; snow dots are plain circles; the heavy work is isolated to the 4 snow-cap grow-ins on first paint.

---

## Appendix — Projects banner v6 motion (About-me restraint + About village, CSS only)

- **Assets:** `assets/projects-{dark,light}-v6.svg` (840×450, 192 954 / 193 199 B, `tools/build-projects.py`); 16 `@keyframes` with `j-` prefix; no SMIL, no `<script>`, no animated filters/clip/mask, only opacity and transform on small nodes; all `prefers-reduced-motion` handling via one media query.
- **Animated elements per theme (83):** `j-bg` 1 (fade .6 s), `j-scene` 4 (fade .7 s: garland+header, village, falling snow, sparkles), `j-card` 2 (rise 12 px + fade .7 s, delays 120/260 ms), `j-cap` 3 (snow cap scaleY grow 5.4 s cubic-bezier(.22,.8,.25,1), delays 180/180/320 ms; shadow + fill + icicles/dots move together), `j-pop` 19 (.6 s pop from scale .9; seal, header pill, per-card tile / owner+repo / star pill / body / chips / link with staggered negative delays), `j-snow-a/b/c` 3 (seamless dot layers, 9/14/21 s linear loops, ±5–7 px sway, duplicated at y+440), `j-fall` 6 (flakes 9.2–13.6 s linear, diagonal drift ±8 px, fade in/out), `j-tw` 14 (star/bell/flake/bauble charms and sparkles opacity .3↔1, 2.8–5.2 s alternate), `j-fairy` 8 (garland bulbs opacity 1↔.52, 2.8–4.3 s), `j-glow` 1 (9-circle bokeh group opacity .66↔1, 7 s alternate), `j-star` 8 (sparkle scale .94↔1.08 + opacity .74↔1, 2.4–4.2 s alternate), `j-glint` 2 (card glass sweep 9.4 s linear, staggered, `opacity:0` by default, custom `--gw` 480/880 px), `j-shim` 12 (static glass snowflakes / floating crystals opacity .38↔.92, 4.6–6.4 s alternate). `j-twinkle` remains defined in CSS but has no elements.
- **Reduced motion:** `@media (prefers-reduced-motion:reduce){.j-bg,.j-scene,.j-card,.j-cap,.j-pop,.j-snow-a,.j-snow-b,.j-snow-c,.j-fall,.j-tw,.j-twinkle,.j-fairy,.j-glow,.j-star,.j-glint,.j-shim,[class^='j-'],[class*=' j-']{animation:none!important}.j-glint{opacity:0}}`. Chromium check (SVG loaded directly, context `reducedMotion:'reduce'`): `getAnimations()` 83 normal → 0 reduced; `prefers-reduced-motion` true; `.j-pop`/`.j-card`/`.j-bg` opacity 1; `.j-glint` 0. Screenshots: `/tmp/opencode/shots/projects-{dark,light}-v6-{chromium,reduced}.png`.
- **Hero (v100):** title-fill gradient change only; no animated nodes added or removed (hero 90, card 68 unchanged). Reduced motion unchanged.

---

## Appendix — Projects banner v7 motion (Orbital Mission Control, CSS only)

- **Assets:** `assets/projects-{dark,light}-v7.svg` (840×450, 129 503 / 129 462 B, `tools/build-projects.py`); 14 `@keyframes` with `j-` prefix; CSS-only, no SMIL/`<script>`, no animated filters; only opacity/transform on small nodes and two dashed orbit rings with stroke-dashoffset.
- **Animated elements per theme (65 total via Web Animations API):** `j-bg` 1 fade, `j-scene` group fades 2, `j-panel` 2 (rise 10 px + fade .75 s, delays 0/120 ms), `j-pop` staggered entrance for emblem/header/tag/panel blocks/chips/links, `j-orbit` + `j-orbit-r` satellites orbiting centre (420,454) via CSS vars `--od` (18–34 s linear), `j-sweep`/`j-sweep2` radar sweep wedges (9/12 s, one reverse, plus emblems), `j-tw` star/constellation twinkles (opacity .25↔1, 2.2–5.6 s alternate), `j-blink` status LED / telemetry dots (steps(1) 2.4 s), `j-signal` bottom bar-chart scaleY .35↔1 (1.8–2.6 s alternate), `j-scan` clipped card scanline sweeps (6–9 s, translateX -380→390 px + opacity), `j-glint` card glass glints (10 s, hidden by default), `j-dash` dashed orbit ring dashoffset rotation (12–16 s), `j-float` satellite/radar idle bob (7–8 s alternate ±1.6–1.8 px).
- **Reduced motion:** `@media (prefers-reduced-motion:reduce){.j-bg,.j-scene,.j-panel,.j-pop,.j-orbit,.j-orbit-r,.j-sweep,.j-sweep2,.j-tw,.j-blink,.j-signal,.j-scan,.j-glint,.j-dash,.j-float,[class^='j-'],[class*=' j-']{animation:none!important}.j-glint{opacity:0}}`. Chromium direct-SVG check: normal 65 animations; reducedMotion `'reduce'` → 0 animations, `prefers-reduced-motion` true, `.j-pop`/`.j-panel`/`.j-bg` opacity 1, `.j-glint` 0. Screenshots: `/tmp/opencode/shots/projects-{dark,light}-v7-{chromium,reduced}.png`.
- **Hero (v101):** nickname geometry and gradient restored to v98; same animation set as v99/v100 (no animated node count change).

---

## Appendix — Projects banner v8 motion (Winter showcase, CSS only)

- **Assets:** `assets/projects-{dark,light}-v8.svg` (840×450, 180 271 / 180 412 B, `tools/build-projects.py`); same 16 `@keyframes` / class system as v6, no SMIL/`<script>`/animated filters; only opacity/transform.
- **Animated elements per theme (85 via Web Animations API):** `j-bg` 1 fade, `j-scene` 4 (garland+header, village, falling snow, sparkles), `j-card` 2 wide panels (rise 12 px + fade, delays 120/260 ms), `j-cap` 3 (header pill + two wide snow caps scaleY grow 5.4 s), `j-pop` 21 (header, 2 tiles, 2 owner/repo groups, 2 star pills, 2 body groups, 12 chips, 2 link rows), `j-snow-a/b/c` 3 seamless dot layers, `j-fall` 6 flakes, `j-tw` 14, `j-fairy` 8, `j-glow` 1, `j-star` 8, `j-glint` 2 wide-panel glass sweeps (9.4 s, `--gw:960`), `j-shim` 12.
- **Reduced motion:** same media query disables all `j-*` animations and hides `.j-glint`; Chromium direct-SVG check: 85 normal → 0 reduced, `prefers-reduced-motion` true, `.j-pop`/`.j-card`/`.j-bg` opacity 1, `.j-glint` 0.
- **Hero (v101):** unchanged motion set (no changes since v101).

---

## Appendix — Projects banner v9 motion (square cards + freeze-in, CSS only)

- **Assets:** `assets/projects-{dark,light}-v9.svg` (840×450, 207 250 / 207 402 B, `tools/build-projects.py`); 17 `@keyframes` with `j-` prefix, CSS-only, no SMIL/`<script>`/animated filters; only opacity/transform.
- **Animated elements per theme (87 via Web Animations API):** same as v8 (85) plus 2 new `.j-freeze` animations: a per-card freeze-in group (delay card + 380 ms, fades/scales in the edge rime, ferns, crystals, cracks and droplets) and the global window frost overlay (delay 220 ms). `j-card` still rises 12 px + fades for the two square cards (delays 120/260 ms); caps `j-cap` 3 (pill + 2 square snow caps), `j-pop` staggered identity/star/body/chips/link, `j-fall` 6 flakes, `j-tw`/`j-twinkle`/`j-fairy`/`j-glow`/`j-star`/`j-shim`/`j-glint` unchanged.
- **Reduced motion:** same media query disables all `j-*` animations and hides `.j-glint`; Chromium direct-SVG check: 87 normal → 0 reduced, `prefers-reduced-motion` true, `.j-pop`/`.j-card`/`.j-bg`/`.j-freeze` opacity 1, `.j-glint` 0.
- **Hero (v101):** unchanged motion set (no changes since v101).

---

## Appendix — Projects banner v10 motion (festive cards, CSS only)

- **Assets:** `assets/projects-{dark,light}-v10.svg` (840×450, 226 123 / 226 212 B, `tools/build-projects.py`); same 17 `@keyframes` (`j-` prefix), CSS-only, only opacity/transform.
- **Added animated elements per theme (129 via Web Animations API, up from 87):** per card 8 garland bulbs `.j-fairy` + 2 side baubles `.j-tw` + 1 centre charm `.j-tw` (star / snowflake), cap 5 mini stars `.j-tw`, glass 5 sparkles `.j-star`, 4 big snowflakes `.j-shim` (−1 static twinkle count each) — i.e. 25 extra animated nodes per card, plus unchanged header garland, snow, frost `.j-freeze` groups, caps, pops, glints.
- **Reduced motion:** same media query disables every `j-*` animation and hides `.j-glint`; Chromium direct-SVG check: 129 normal → 0 reduced, `.j-pop`/`.j-card`/`.j-bg`/`.j-freeze` opacity 1, `.j-glint` 0; bulbs, charms, snowflakes and frost remain visible in the static frame.

---

## Appendix — Projects banner v11 motion (polish, CSS only)

- **Assets:** `assets/projects-{dark,light}-v11.svg` (840×450, 235 550 / 235 631 B); same 17 `@keyframes`, CSS-only, opacity/transform only.
- **Added animated elements per theme (161 via Web Animations API, up from 129):** per card 10 side-string bulbs `.j-fairy` + 4 rim sparkles `.j-star`; 2 slow accent halo ellipses `.j-glow` in the backdrop; 2 extra foreground `.j-fall` flakes.
- **Reduced motion:** same media query disables all `j-*` animations; Chromium direct-SVG check: 161 normal → 0 reduced, static frame keeps every bulb, charm, snowflake, snowbank and frost detail visible.

---

## Appendix — Projects banner v12 motion (micro details, CSS only)

- **Assets:** `assets/projects-{dark,light}-v12.svg` (840×450, 252 140 / 252 217 B); same 17 `@keyframes`, CSS-only.
- **Added animated elements per theme (167 via Web Animations API, up from 161):** 2 tiny `j-star` stars twinkling in the gap between the cards + 2 per card `j-tw` drop charms; all beads, holly, filigree, micro snowflakes and ice dots are static.
- **Reduced motion:** same media query disables all `j-*` animations; Chromium direct-SVG check: 167 normal → 0 reduced, static frame keeps all micro details visible.

---

## Appendix — Projects banner v13 motion (edge dressing, CSS only)

- **Assets:** `assets/projects-{dark,light}-v13.svg` (840×450, 273 715 / 273 771 B); same 17 `@keyframes`, CSS-only.
- **Added animated elements per theme (203 via Web Animations API, up from 167):** 4 hanging ornament charms/baubles `j-tw` + 16 border fairy bulbs `j-fairy` + 6 margin snowflakes `j-shim` + 8 margin sparkle stars `j-star`.
- **Reduced motion:** same media query disables all `j-*` animations; Chromium direct-SVG check: 203 normal → 0 reduced; ornaments, bulbs, pines and stars stay visible in the static frame.

---

## Appendix — Banner v9.19 motion (dense snow everywhere, Tech stack chips/glints, Projects halves)

- **Snow added:** Hero card v102 32 crystals + 32 dots in hero, and every strip tile 40 crystals + 56 dots (`q-strip-fall`); Socials v13 63 dots + 18 crystals (`q-crystal`); About v6 63 dots + 20 crystals; Tech stack v4 114 dots + 26 crystals; Projects v14 76 dots + 30 crystals. All CSS-only, staggered negative delays; `prefers-reduced-motion` leaves static snow visible.
- **Tech stack v4:** chips now animate like strip buttons — `q-ctl-in` (680 ms pop, 260 + 34·k ms stagger) and `q-ctl-float` (±1.4 px, 4.6–6.0 s alternate); 19 per-chip straight glints `q-glint` clipped by `q-chipclip-k` (band 20 px, horizontal soft gradient, peak .5, 6.9–8.4 s); old row-wide slanted glint removed. 22 keyframes (added `q-ctl-in`, `q-ctl-float`; removed `q-chipfloat`).
- **Projects v14 clickability:** left/right halves are separate SVG roots with identical defs and timings (`viewBox 0 0 420 450` / `420 0 420 450`, `width=420 height=450`), wrapped by `<a href>` links to exCode/shlyuz in README. Animations stay in sync; seam at x=420 is invisible.
- **Animation counts (Chromium direct SVG):** hero-card v102 143 → 0 reduced; strip-projects 25 → 0; strip-bg-a 5 → 0; socials 49 → 0; socials tile 36 → 0; about v6 85 → 0; techstack v4 143 → 0; projects v14 full/left/right 225 → 0.


### Banner v9.19.1 motion — игрушки (28.12.2026)

- Игрушки и удалённые статичные звёзды — статика: набор `@keyframes` и тайминги не менялись; hero-card v103 — 143 анимации → 0 при `prefers-reduced-motion: reduce`; полный hero — 165 → 0; затронутые `strip-java-*-v98.svg` — 18 → 0.

---

## Appendix — Banner v9.20 motion — SYSTEM MONITOR v1

- **Assets:** `assets/monitor-{dark,light}-v1.svg` (840×220, 99 999 / 100 001 B; 97.7 KiB each); CSS-only animations inside `<style><![CDATA[...]]></style>`, no scripts.
- **Animated elements per theme (30 via Web Animations API in Chromium):** `.q-bg` backdrop+back snow fade (1, 600 ms), `.q-scene` window/scene fade (1, 550 ms), falling crystals `.q-fall` (9, 7.8–11.2 s, negative delays), margin sparkle twinkles `.q-twinkle` (5 in backdrop + 2 garland charms + 1 peak sparkle = 8 total), garland bulbs `.q-bulb` (7, alternating 2.6 s, staggered −0.37·i s), status glow `.q-pulse` (1, 2.6 s), ECG trace `.q-ecg` (1, 2.4 s), glass sheen `.q-sheen` (1, 7.8 s sweep clipped to window), activity scanline `.q-scan` (1, 8.4 s clipped to chart). No animation on metric values, labels, language bars or dates; `opacity="0"` on sheen/scan groups keeps them hidden in static fallback.
- **Reduced motion:** `@media (prefers-reduced-motion: reduce)` sets `animation:none!important` for `.q-anim` and all `q-*` classes — Chromium reports 30 animations normal → 0 reduced in both themes; static frame still shows all numbers, outlined labels, garland bulbs, snow and decor.
- **Validation:** XML ok; 169 unique ids per theme, 0 duplicates; 0 missing `href`/`url(#…)` targets; 0 `<text>`, `<script>`, `<foreignObject>`, SMIL or external URLs; SVG rendered at 840×220 with no console errors.

---

## Appendix — Banner v9.21 motion — GitHub activity v4

- **Assets:** `assets/activity-{dark,light}-v1.svg` (840×480, 309 212 / 309 214 B; CSS-only animation in `<style><![CDATA[...]]></style>`, no scripts, no external URLs); interactive page `docs/activity.html` (self-contained JS, 0 dependencies).
- **Animations per theme:** 19 `@keyframes`, 19 classes, 204 animated nodes (Web Animations API in Chromium): garland bulb flicker, hanging glass ornaments, status dot pulse, snow drift, 39 micro-flakes, 13 falling sparks, icicle glints, glass sheen sweeps, caustic bulb reflections, bubbles/droplets, snow swirls, aurora, melting drops, snow caps and ripple-style highlights. Values, labels, dates, legend and the whole static frame remain complete.
- **Reduced motion:** `@media (prefers-reduced-motion: reduce)` disables all animations; both themes report 0 running animations.
- **Interactive page (`docs/activity.html`):** inline both outlined SVGs; 53 clickable `<a>` zones per theme with `<title>` tooltips (title, date pill, 4 metric tiles, 21 day cells, 6 language segments, 6 legend items, seasonal decor). JS adds hover lift + cursor glow, click ripple and 14-particle snow burst, snowfall intensity Off / Light 18 / Snow 42 / Blizzard 84 (Snow default), keyboard Tab/Enter/Esc, reduced-motion support; 0 console errors in Playwright (29 link clicks tested).
- **Validation:** XML ok, 53 unique links per theme, 0 duplicate ids / dangling refs, no `<text>/<script>/<foreignObject>/SMIL`; `python3 tools/activity/qa.py` passes all checks (one anti-alias edge warning allowed); build is deterministic; GitHub Actions workflow `.github/workflows/activity.yml` runs fetch → build → QA twice a day (05:43 / 17:43 UTC) and on `workflow_dispatch`.
- **Previous version v9.20:** historical appendix below; old SYSTEM MONITOR assets/generator (`monitor-*-v1.svg`, `build-monitor.mjs`, `monitor-src/`, `shape-monitor-text.py`, `monitor-text-shapes.json`, `stats.json`) removed in v9.21.

## Appendix — Banner v9.22 motion — GitHub activity v5

- **Assets:** `assets/activity-{dark,light}-v5.svg` (840×480, 314 661 / 314 649 Б; CSS-only animations in `<style><![CDATA[...]]></style>`, no scripts); `docs/activity.html` (618 796 Б, self-contained interactive page); `index.html` (485 918 Б, Figma capture page).
- **Motion unchanged from v4:** 19 `@keyframes` / 19 classes / 204 animated nodes per theme; `@media (prefers-reduced-motion: reduce)` disables all. New frost layers, ice crust, rime, frosted bulbs and ice crystals are static; 28 icicles still glint.
- **Interactive page & htmlpreview:** the 53 clickable zones per theme are HTML overlay anchors (`<a class="qa-hit">`, 106 total) positioned in % over the inline SVGs; standalone SVGs keep SVG `<a>` links. This makes `docs/activity.html` work through `htmlpreview.github.io` (its `replaceAssets()` cannot handle SVG anchors), verified live in Playwright: hover tooltip, snowfall Off/Light/Snow/Blizzard (18/42/84), ripple + snow burst, keyboard, real link click opens GitHub, 0 errors.
- **Checks:** XML ok, 53 links/theme, 128 unique ids per SVG, 0 dup / dangling refs, no `<text>/<script>/<foreignObject>/SMIL`; `python3 tools/activity/qa.py` ALL CHECKS PASSED (contrast dark min 4.68 / light min 5.14; snow-cap shadow check unchanged).
- **Figma:** «Qubert — GitHub Activity Banner — v5 FINAL», fileKey `hdlrSkwR73j5WPhsM7MJ6T`, node `1-2`.
- **Previous v9.21/v9.20:** historical appendices below.

## Appendix — Banner v9.23 motion — GitHub activity v6

- **Assets:** `assets/activity-{dark,light}-v6.svg` (840×480, 315 412 / 315 398 Б); `docs/activity.html` 620 297 Б; `index.html` 486 561 Б.
- **Motion unchanged from v5:** 19 `@keyframes` / 204 animated nodes per theme; `prefers-reduced-motion: reduce` disables all. `compose()` wraps every layer in `<g clip-path="url(#qa-cardclip)">` and adds static `card-rim` frames above the clipped content.
- **Interactive page:** htmlpreview-compatible HTML overlay anchors (`<a class="qa-hit">`, 106 total) unchanged; live checks after deploy: tooltip, Blizzard → 84 snowflakes, real click opens GitHub, 0 errors.
- **Figma:** «Qubert — GitHub Activity Banner — v6 FINAL», fileKey `4wpDogi7qtVmbbWkbP1EHB`, node `1-2` — https://www.figma.com/design/4wpDogi7qtVmbbWkbP1EHB?node-id=1-2.

## Appendix — Banner v9.24 motion — GitHub activity v7

- **Assets:** `assets/activity-{dark,light}-v7.svg` (840×480, 324 422 / 324 376 Б); `docs/activity.html` 638 327 Б; `index.html` 503 541 Б.
- **Motion unchanged from v6:** 19 `@keyframes` / 204 animated nodes per theme, `prefers-reduced-motion: reduce` disables all. The hanging ornaments/swag are now attached to the frozen top edge (static `topFrom: 1.4` strings + crystal hooks at y 2.6); the 34 outer card-edge icicles (`cardIcicles`) and the 6 outer ferns are static.
- **Interactive page:** htmlpreview-compatible HTML overlay anchors (106 total) unchanged; 53 links per theme.
- **Schedule:** `.github/workflows/activity.yml` runs at `0 18,6 * * *` UTC = 00:00 / 12:00 Asia/Omsk with `ACTIVITY_TZ: Asia/Omsk`.

## Appendix — Banner v9.25 motion — unified theme (hero v104 / strip v99, techstack v5, about v7, projects v15, socials v14)

- **Hero card v104 + strip v99:** motion unchanged from v103/v98 (28 keyframes in the card; strip snow + control glints). The new icicle rim, sparkles, crystals and bead pendants are static; no animated nodes were added (existing 141/149 nodes already exceed the 75/90 budget).
- **Tech stack v5:** new keyframes `q-ico-bob` (icon groups `g.q-ico-anim`: rotate −5°…5°, translateY −1…1 px, alternate, 3.2–4.8 s, staggered `--idel`), `q-lbl-in` (label groups `g.q-lbl-anim`: opacity 0→1, translateX −6→0 px, 420 ms, delay chip+80 ms) and `q-lbl-breathe` (opacity .82→1, alternate, 3.8–5.2 s, `--bph`); 19 icon + 19 label groups per theme, `transform-box: fill-box`, reduced-motion blanket rule still disables every `q-*` class; 154 animated nodes.
- **About v7, Projects v15, Socials v14:** motion unchanged (about 21 keyframes, projects 17 `j-*` keyframes, socials 18 keyframes).
- **Assets:** `hero-card-*-v104.svg`, `strip-*-v99.svg`, `techstack-*-v5.svg`, `about-*-v7.svg`, `projects-*-v15.svg`, `socials-*-v14.svg`; README/data readme blocks updated.

## Appendix — Banner v9.26 motion — mobile lite mode

- Every README SVG now carries a `@media (max-width: Npx)` block that disables animations (`animation:none!important`) below phone width: 600px for full-width banners (hero-card/hero, techstack v6, about v8, activity v8), 300px for projects v16 halves, 100px for socials v15 tiles, 78px for strip v100 tiles. Hero also swaps the SMIL typewriter for the static slogan under 600px.
- Desktop motion is unchanged (hero 28 keyframes/143 nodes, techstack 25/154, about 22/85, projects 17/225 per half, activity 19/204, socials 19 per document, strip snow + control); `prefers-reduced-motion` rules unchanged.

## Appendix — Banner v9.27 motion — desktop restored, calibrated phone cutoffs

- v9.26 cutoffs were too aggressive: GitHub's README content column shrinks to 530–590px at desktop windows ≤~1035 CSS px, so `max-width:600px` / `300px` cut animation on real desktops. Recalibrated against live widths between phone (460px viewport: full banners 378px, project halves 189px) and the narrowest desktop layout (768px viewport: full 398px, halves 199px).
- New cutoffs (CSS px of the rendered image): full banners (hero-card/hero, about, techstack, activity) **388**; projects halves **194**; socials tiles — bg-a/gap-discord 73.88, telegram 75.67, gap-telegram/gap-channel 4.555, channel 92.98, discord 57.44; strip tiles — bg-a 24.16, bg-b 13.2, contact 59.28, cpp 35.57, csharp 36, java 49.71, projects 80.23, python 46.49, rust 38.3.
- Chromium rounds the image viewport width used by media queries to whole CSS px; all phone cases still match and all desktop cases stay above the cutoffs (verified with per-asset probes and frame-diff runs). Desktop keyframes/animations are unchanged; `prefers-reduced-motion` rules unchanged.
- Assets: hero-card v106, strip v101, socials v16, about v9, projects v17, techstack v7, activity v9.

## Appendix — Banner v9.28 motion — Firefox-safe mobile pause

- Firefox bug: `animation:none` (or animation-name/play-state changes) inside a false width-based `@media (max-width:…)` in an SVG-as-image freezes CSS animations at their first keyframe, hiding intro elements that start at `opacity:0`.
- All six generators now neutralize animations inside width media queries with longhands instead: `animation-duration:0s!important;animation-delay:0s!important;animation-iteration-count:1!important;animation-fill-mode:none!important`. Desktop (query false) keeps full motion; phone (query true) renders base styles statically with all content visible. Hero's static slogan swap rules remain. `prefers-reduced-motion` blocks keep `animation:none!important` and stay last.
- Assets: hero-card v107, strip v102, socials v17, about v10, projects v18, techstack v8, activity v10. Thresholds unchanged from v9.27 (388/194/per-tile).
