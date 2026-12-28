#!/usr/bin/env node
// SYSTEM MONITOR — Qubert OS / Ice Station banner (840×220), dark + light.
// Generates: assets/monitor-{dark,light}-v1.svg (self-contained vector art,
//            typography outlined from data/monitor-text-shapes.json),
//            data/readme-monitor.html (README block).
// Reads data/stats.json + data/monitor-text-shapes.json (committed).
// All decorative logic is drawn from Qubert's existing winter banner language.
import { readFileSync, writeFileSync, readdirSync, unlinkSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { C, f, rgbL, lin, rad, urad, rng, palette } from './monitor-src/base.mjs';
import {
  fern, fernSvg, crystalStar, flakeDef, miniFlakeDef, capPath, defs as decorDefs,
  topGarland, decorLeft, decorRight,
} from './monitor-src/decor.mjs';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const STATS = JSON.parse(readFileSync(join(ROOT, 'data/stats.json'), 'utf8'));
const SHAPES = JSON.parse(readFileSync(join(ROOT, 'data/monitor-text-shapes.json'), 'utf8'));
const WEEKS = STATS.weeks;
if (!Array.isArray(WEEKS) || WEEKS.length !== 52) throw new Error(`expected 52 weeks, got ${WEEKS.length}`);
const TOTAL = WEEKS.reduce((a, b) => a + b, 0);
const MAXW = Math.max(...WEEKS);
const ACTIVE = WEEKS.filter((v) => v > 0).length;
const YEAR = STATS.year;
const DISPLAY_DATE = STATS.displayDate;
const METRICS = [
  { key: 'commits', value: String(STATS.commits), label: `COMMITS · ${YEAR}`, icon: 'commit' },
  { key: 'stars', value: String(STATS.stars), label: 'STARS', icon: 'star' },
  { key: 'repos', value: String(STATS.publicRepos), label: 'PUBLIC REPOS', icon: 'repo' },
  { key: 'followers', value: String(STATS.followers), label: 'FOLLOWERS', icon: 'users' },
];
const LANGS = STATS.languages.map((l) => ({ name: l.name, pct: l.pct, hex: C[l.color] || l.color }));
const TOP_LANG = LANGS[0];
const VERSION = 'v1';
const SVG_NAME = `monitor-${VERSION}`;

// ---------------------------------------------------------------- outlined type
const GLYPH_DEFS = new Map();
const GLYPH_LIST = [];
function glyphRef(font, d) {
  const key = `${font}|${d}`;
  if (!GLYPH_DEFS.has(key)) {
    const id = `mg${GLYPH_LIST.length}`;
    GLYPH_DEFS.set(key, id);
    GLYPH_LIST.push(`<path id="${id}" d="${d}"/>`);
  }
  return GLYPH_DEFS.get(key);
}
function shapeFor(font, text) {
  const s = SHAPES[font] && SHAPES[font].shapes[text];
  if (!s) throw new Error(`missing outlined text: ${font} / ${text}`);
  return s;
}
function glyphDefs() {
  if (!GLYPH_LIST.length) throw new Error('no glyphs registered');
  return GLYPH_LIST.join('');
}

// ---------------------------------------------------------------- layout constants
const W = 840, H = 220;
const WIN = { x: 24, y: 24, w: 792, h: 172, r: 20 };
const TILE = { x0: 56, y: 64, w: 128, h: 72, gap: 8 };
const tileX = (i) => TILE.x0 + i * (TILE.w + TILE.gap);
const LANG = { x: 616, w: 176, top: 88, pitch: 13.2 };
const GRAPH = { x: 56, w: 412, bar: 4, gap: 4, base: 182, maxH: 24 };
const capD = capPath(WIN.w, WIN.r, { t: 8.6, amp: 2.0, waves: 15, hang: 16 });

// ---------------------------------------------------------------- svg helpers
function starPath(cx, cy, r, inner = 0.45, points = 5) {
  const pts = [];
  for (let i = 0; i < points * 2; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / points;
    const rr = i % 2 ? r * inner : r;
    pts.push(`${f(cx + Math.cos(a) * rr, 2)} ${f(cy + Math.sin(a) * rr, 2)}`);
  }
  return `M${pts.join('L')}Z`;
}
function sparkle(x, y, s) {
  return `M${x} ${f(y - s, 2)}Q${f(x + s * 0.16, 2)} ${f(y - s * 0.16, 2)} ${f(x + s, 2)} ${y}Q${f(x + s * 0.16, 2)} ${f(y + s * 0.16, 2)} ${x} ${f(y + s, 2)}Q${f(x - s * 0.16, 2)} ${f(y + s * 0.16, 2)} ${f(x - s, 2)} ${y}Q${f(x - s * 0.16, 2)} ${f(y - s * 0.16, 2)} ${x} ${f(y - s, 2)}Z`;
}

// deterministic snow dots outside the window (3 depth layers across the margins)
function marginDots(seed, n, rMin, rMax, boxes) {
  const rnd = rng(seed), out = [];
  let guard = 0;
  while (out.length < n && guard++ < 2000) {
    const b = boxes[Math.floor(rnd() * boxes.length)];
    out.push([b[0] + rnd() * (b[2] - b[0]), b[1] + rnd() * (b[3] - b[1]), rMin + rnd() * (rMax - rMin)]);
  }
  return out;
}
const MARGIN_BOXES = [[6, 3, 834, 18], [4, 24, 19, 214], [821, 24, 836, 214], [32, 205, 808, 217]];
const DOTS_A = marginDots(20261228, 34, 0.65, 1.15, MARGIN_BOXES);
const DOTS_B = marginDots(20261229, 24, 1.1, 1.75, MARGIN_BOXES);
const DOTS_C = marginDots(20261230, 14, 1.6, 2.35, MARGIN_BOXES);
// dots sitting ON the front snow (top cap / bottom sill / window side padding)
function frontDots(seed, n, rMin, rMax, boxes) {
  const rnd = rng(seed), out = [];
  for (let i = 0; i < n; i++) {
    const b = boxes[Math.floor(rnd() * boxes.length)];
    out.push([b[0] + rnd() * (b[2] - b[0]), b[1] + rnd() * (b[3] - b[1]), rMin + rnd() * (rMax - rMin)]);
  }
  return out;
}
const FRONT_DOTS_A = frontDots(4101, 16, 0.55, 0.95, [[38, 23, 802, 32], [28, 189, 812, 200], [27, 62, 52, 186], [790, 86, 813, 186]]);
const FRONT_DOTS_B = frontDots(4102, 10, 0.85, 1.35, [[30, 23, 810, 31], [48, 192, 792, 203], [27, 88, 50, 178], [794, 100, 812, 182]]);

// crystal flakes (static): [x, y, scale, altColor, opacity]
const FLAKES = [
  [118, 11, 0.78, 0, 0.82], [286, 9, 0.92, 1, 0.72], [424, 10, 0.7, 0, 0.72], [598, 10, 0.82, 1, 0.8],
  [742, 11, 1.0, 0, 0.86], [806, 6, 0.72, 1, 0.7],
  [11, 64, 1.12, 0, 0.82], [10, 104, 0.78, 1, 0.68], [13, 166, 1.2, 0, 0.84], [10, 194, 0.82, 1, 0.7],
  [829, 54, 1.05, 1, 0.8], [831, 92, 0.8, 0, 0.7], [827, 156, 1.25, 0, 0.86], [829, 194, 0.85, 1, 0.72],
  [35, 42, 0.68, 0, 0.72], [806, 41, 0.68, 1, 0.72], [32, 112, 0.62, 1, 0.58], [809, 114, 0.62, 0, 0.58],
  [1, 34, 1.85, 1, 0.6], [839, 72, 1.8, 0, 0.6], [838, 188, 1.65, 1, 0.62], [2, 180, 1.55, 0, 0.58],
  [388, 197, 0.78, 0, 0.78], [662, 196, 0.66, 1, 0.72],
];
const SPARKLES = [
  [70, 9, 2.3, 0.82], [212, 8, 1.5, 0.62], [352, 9, 2.0, 0.78], [528, 7, 1.5, 0.6],
  [566, 9, 2.5, 0.86], [704, 8, 1.5, 0.62], [800, 9, 2.1, 0.8], [78, 212, 1.5, 0.5], [762, 214, 1.6, 0.5],
];
const STARS = [
  [22, 13, 0.9], [46, 7, 0.7], [94, 15, 0.8], [168, 9, 0.85], [236, 15, 0.7], [312, 7, 0.8],
  [402, 14, 0.85], [476, 7, 0.7], [614, 14, 0.8], [682, 7, 0.85], [786, 15, 0.8], [826, 8, 1.0],
  [9, 46, 0.8], [14, 86, 0.7], [7, 132, 0.95], [16, 172, 0.75], [6, 206, 0.7],
  [831, 40, 0.85], [825, 98, 0.75], [833, 140, 0.7], [821, 178, 0.85], [832, 208, 0.7],
  [120, 211, 0.75], [268, 214, 0.65], [428, 212, 0.75], [586, 214, 0.65], [722, 212, 0.75],
];

// ---------------------------------------------------------------- svg sections
function iconGlyph(kind, cx, cy, T) {
  const st = `fill="none" stroke="${T.accentText}" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round" opacity=".85"`;
  if (kind === 'commit') {
    return `<g ${st}><circle cx="${cx}" cy="${cy}" r="2.5"/><path d="M${f(cx - 6.3, 2)} ${cy}H${f(cx - 2.5, 2)}M${f(cx + 2.5, 2)} ${cy}H${f(cx + 6.3, 2)}"/></g>`;
  }
  if (kind === 'star') {
    return `<path d="${starPath(cx, cy + 0.2, 4.2, 0.44)}" fill="${T.accentText}" opacity=".88"/>`;
  }
  if (kind === 'repo') {
    return `<g ${st}><rect x="${f(cx - 4, 2)}" y="${f(cy - 4.6, 2)}" width="8" height="9.2" rx="1.7"/><path d="M${f(cx - 1.6, 2)} ${f(cy - 4.6, 2)}V${f(cy + 4.6, 2)}" opacity=".8"/><path d="M${f(cx - 0.1, 2)} ${f(cy - 2.1, 2)}H${f(cx + 2.3, 2)}M${f(cx - 0.1, 2)} ${f(cy + 0.3, 2)}H${f(cx + 2.3, 2)}" opacity=".7"/></g>`;
  }
  return `<g ${st}><circle cx="${f(cx - 1.8, 2)}" cy="${f(cy - 1.7, 2)}" r="2.1"/><path d="M${f(cx - 5.5, 2)} ${f(cy + 3.9, 2)}C${f(cx - 5.1, 2)} ${f(cy + 1.3, 2)} ${f(cx - 3.5, 2)} ${f(cy + 0.9, 2)} ${f(cx - 1.8, 2)} ${f(cy + 0.9, 2)}C${f(cx - 0.1, 2)} ${f(cy + 0.9, 2)} ${f(cx + 1.5, 2)} ${f(cy + 1.3, 2)} ${f(cx + 1.9, 2)} ${f(cy + 3.9, 2)}"/><circle cx="${f(cx + 3.1, 2)}" cy="${f(cy - 1.0, 2)}" r="1.5"/><path d="M${f(cx + 2.4, 2)} ${f(cy + 0.9, 2)}C${f(cx + 4.3, 2)} ${f(cy + 1.1, 2)} ${f(cx + 5.3, 2)} ${f(cy + 2.1, 2)} ${f(cx + 5.5, 2)} ${f(cy + 3.6, 2)}"/></g>`;
}

function themeDefs(T) {
  const out = [];
  out.push(lin('q-bg', T.bg, 0, 0, 0, 1));
  out.push(urad('q-glow', [[0, T.glowA], [0.6, T.glowB], [1, T.glowB, 0]], 420, 22, 430));
  out.push(lin('q-rib1', T.rib1, 0, 0, 1, 1));
  out.push(lin('q-rib2', T.rib2, 0, 0, 1, 1));
  out.push(rad('q-bokeh', T.bokeh, 0.5, 0.5, 0.5));
  out.push(lin('q-win', T.winFill, 0, 0, 0.84, 1));
  out.push(lin('q-winrim', T.winRim, 0, 0, 1, 1));
  out.push(lin('q-sheenA', T.sheenA, 0, 0, 1, 1));
  out.push(lin('q-sheenB', T.sheenB, 0, 0, 1, 1));
  out.push(lin('q-iceRefl', T.iceRefl, 1, 0.55, 0, 1));
  out.push(lin('q-tilefill', T.tileFill, 0.1, 0, 0.86, 1));
  out.push(lin('q-cap', T.cap, 0, 0, 0, 1));
  out.push(lin('q-capsh', T.capShadow, 0, 0, 0, 1));
  out.push(lin('q-snow', [[0, T.snowTop], [1, T.snowBot]], 0, 0, 0, 1));
  out.push(lin('q-capSnow', [[0, '#ffffff'], [0.55, T.dark ? 'rgba(240,250,255,.97)' : 'rgba(255,255,255,.99)'], [1, T.dark ? 'rgba(174,224,255,.94)' : 'rgba(214,240,255,.97)']], 0, 0, 0, 1));
  out.push(lin('q-sill', T.sillFill, 0, 0, 0, 1));
  out.push(lin('q-bank', T.dark
    ? [[0, 'rgba(242,251,255,.98)'], [0.55, 'rgba(220,242,255,.94)'], [1, 'rgba(165,228,255,.82)']]
    : [[0, '#ffffff'], [0.55, 'rgba(244,252,255,.99)'], [1, 'rgba(190,234,255,.96)']], 0, 0, 0, 1));
  out.push(lin('q-outer', T.dark
    ? [[0, 'rgba(242,251,255,.58)'], [0.5, 'rgba(242,251,255,.14)'], [1, 'rgba(76,195,242,.46)']]
    : [[0, 'rgba(255,255,255,1)'], [0.5, 'rgba(18,28,51,.12)'], [1, 'rgba(18,28,51,.24)']], 0, 0, 1, 1));
  out.push(lin('q-ptop', [[0, T.dark ? 'rgba(242,251,255,0)' : 'rgba(255,255,255,0)'], [0.5, T.dark ? 'rgba(242,251,255,.85)' : 'rgba(255,255,255,.95)'], [1, T.dark ? 'rgba(242,251,255,0)' : 'rgba(255,255,255,0)']], 0, 0, 1, 0));
  const ruleC = T.dark ? C['ice-300'] : C['night-900'];
  out.push(lin('q-rule', [[0, ruleC, 0], [0.12, ruleC, T.dark ? 0.42 : 0.2], [0.88, ruleC, T.dark ? 0.42 : 0.2], [1, ruleC, 0]], 0, 0, 1, 0));
  out.push(lin('q-vrule', [[0, ruleC, 0], [0.2, ruleC, T.dark ? 0.3 : 0.14], [0.8, ruleC, T.dark ? 0.3 : 0.14], [1, ruleC, 0]], 0, 0, 0, 1));
  out.push(rad('q-dotglow', T.dotGlow, 0.5, 0.5, 0.5));
  out.push(rad('q-twg', T.twGlow, 0.5, 0.5, 0.5));
  out.push(lin('q-tilehi', [[0, T.tileHi, 0], [0.5, T.tileHi, 0.9], [1, T.tileHi, 0]], 0, 0, 1, 0));
  LANGS.forEach((l, i) => out.push(lin(`q-lang${i}`, [[0, rgbL(l.hex, 0.32)], [0.45, l.hex], [1, rgbL(l.hex, -0.18)]], 0, 0, 1, 0)));
  out.push(urad('q-botglow', [[0, T.botGlow], [0.55, T.botGlow, 0.45], [1, T.botGlow, 0]], 470, 198, 330));
  out.push(lin('q-capEdgeFade', [[0, T.capEdge, 0.1], [0.5, T.capEdge, 0.9], [1, T.capEdge, 0.1]], 0, 0, 1, 0));
  out.push(lin('q-sweep', [[0, '#ffffff', 0], [0.5, '#ffffff', T.dark ? 0.2 : 0.55], [1, '#ffffff', 0]], 0, 0, 1, 0));
  out.push(lin('q-scanline', [[0, C['cyan-400'], 0], [0.5, C['cyan-400'], T.dark ? 0.55 : 0.4], [1, C['cyan-400'], 0]], 0, 0, 0, 1));
  out.push(`<clipPath id="q-graphclip"><rect x="54" y="154" width="414" height="29"/></clipPath>`);
  out.push(`<path id="q-capwin" d="${capD}"/>`);
  out.push(`<pattern id="q-noise" width="19" height="19" patternUnits="userSpaceOnUse"><circle cx="4" cy="5" r=".6" fill="${T.dark ? 'rgba(242,251,255,.14)' : 'rgba(18,28,51,.055)'}"/><circle cx="13" cy="14" r=".45" fill="${T.dark ? 'rgba(242,251,255,.14)' : 'rgba(18,28,51,.055)'}"/></pattern>`);
  out.push(decorDefs(T));
  out.push(flakeDef());
  out.push(miniFlakeDef());
  out.push(glyphDefs());
  return out.join('');
}

function backdropSvg(T) {
  let s = `<g id="bg">`;
  s += `<rect width="${W}" height="${H}" fill="${T.bg0}"/>`;
  s += `<rect width="${W}" height="${H}" fill="url(#q-bg)"/>`;
  s += `<ellipse cx="420" cy="20" rx="390" ry="72" fill="url(#q-glow)"/>`;
  s += `<g opacity=".85"><ellipse cx="268" cy="20" rx="250" ry="28" fill="url(#q-rib1)"/><ellipse cx="566" cy="38" rx="250" ry="26" fill="url(#q-rib2)"/></g>`;
  s += `<rect width="${W}" height="${H}" fill="url(#q-noise)"/>`;
  // bokeh in the two upper corners
  s += `<circle cx="34" cy="8" r="20" fill="url(#q-bokeh)"/><circle cx="806" cy="10" r="22" fill="url(#q-bokeh)"/><circle cx="8" cy="116" r="14" fill="url(#q-bokeh)"/><circle cx="834" cy="122" r="14" fill="url(#q-bokeh)"/>`;
  // starfield + sparkles in the margins (alternating sparkles twinkle)
  s += `<g fill="${T.star}">${STARS.map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" opacity="${f(0.5 + (i % 3) * 0.16, 2)}"/>`).join('')}</g>`;
  s += `<g fill="${T.tw}">${SPARKLES.map(([x, y, sz, op], i) =>
    i % 2 === 0
      ? `<g class="q-anim q-twinkle" style="--td:${f(3.6 + i * 0.37, 2)}s;--dl:-${f(i * 0.41, 2)}s"><path d="${sparkle(x, y, sz)}" opacity="${op}"/></g>`
      : `<path d="${sparkle(x, y, sz)}" opacity="${op}"/>`
  ).join('')}</g>`;
  // snow banks peeking under the window along the bottom edge
  s += `<g id="bg-snow-bank">`;
  s += `<path d="M0 211C34 202 72 210 112 210C154 210 180 204 214 207V220H0Z" fill="url(#q-bank)" opacity=".96"/>`;
  s += `<path d="M626 207C662 203 702 211 746 210C786 209 812 202 840 210V220H626Z" fill="url(#q-bank)" opacity=".96"/>`;
  s += `<path d="M0 214C150 208 310 217 470 213C620 210 742 216 840 212V220H0Z" fill="url(#q-bank)" opacity=".92"/>`;
  s += `<path d="M0 214C150 208 310 217 470 213C620 210 742 216 840 212" fill="none" stroke="${T.snowEdge}" stroke-width=".9" opacity=".7"/>`;
  s += `</g></g>`;
  return s;
}

function backSnowSvg(T) {
  const dots = (list, r, op, fill) => `<g fill="${fill}" opacity="${op}">${list.map(([x, y, rr]) => `<circle cx="${f(x, 1)}" cy="${f(y, 1)}" r="${f(r ? r : rr, 2)}"/>`).join('')}</g>`;
  let s = `<g id="snow-back">`;
  s += dots(DOTS_C, 2.3, 0.35, T.snowDotBack);
  s += dots(DOTS_B, 1.45, 0.55, T.snowDotBack);
  s += dots(DOTS_A, 0.9, 0.8, T.snowDotBack);
  // crisp larger flakes in the outer margins
  s += `<g fill="${T.snowDot}" opacity=".9">${DOTS_C.slice(0, 7).map(([x, y, rr]) => `<circle cx="${f(x, 1)}" cy="${f(y, 1)}" r="${f(rr * 0.55, 2)}"/>`).join('')}</g>`;
  s += `</g>`;
  return s;
}

function windowSvg(T) {
  let s = `<g id="window">`;
  // drop shadow + glass body
  s += `<rect x="${WIN.x}" y="${WIN.y + 3}" width="${WIN.w}" height="${WIN.h}" rx="${WIN.r}" fill="${T.winShadow}" opacity=".6"/>`;
  s += `<rect x="${WIN.x}" y="${WIN.y}" width="${WIN.w}" height="${WIN.h}" rx="${WIN.r}" fill="url(#q-win)"/>`;
  // clipped glass reflections
  s += `<g clip-path="url(#q-winclip)">`;
  s += `<path d="M46 212L338 30H452L162 212Z" fill="url(#q-sheenA)"/>`;
  s += `<path d="M196 212L470 30H500L226 212Z" fill="url(#q-sheenB)"/>`;
  s += `<g class="q-anim q-sheen" opacity="0"><path d="M-80 212L120 30H182L-18 212Z" fill="url(#q-sweep)" opacity=".8"/></g>`;
  s += `<path d="M622 204L816 104V204Z" fill="url(#q-iceRefl)"/>`;
  s += `<ellipse cx="470" cy="198" rx="330" ry="30" fill="url(#q-botglow)"/>`;
  s += `<path d="M30 24H810" stroke="${T.topGloss}" stroke-width="10" opacity=".5" stroke-linecap="round"/>`;
  s += `</g>`;
  // frosty rim, inner hairline, bottom arc
  s += `<rect x="${WIN.x + 0.6}" y="${WIN.y + 0.6}" width="${WIN.w - 1.2}" height="${WIN.h - 1.2}" rx="${WIN.r - 0.6}" fill="none" stroke="url(#q-winrim)" stroke-width="1.2"/>`;
  s += `<rect x="${WIN.x + 2.4}" y="${WIN.y + 2.4}" width="${WIN.w - 4.8}" height="${WIN.h - 4.8}" rx="${WIN.r - 2.4}" fill="none" stroke="${T.winInner}" stroke-width="1"/>`;
  s += `<path d="M70 194.2H770" fill="none" stroke="${T.capEdge}" stroke-width="1" opacity=".5" stroke-linecap="round"/>`;
  s += `</g>`;
  return s;
}

function headerSvg(T) {
  let s = `<g id="header">`;
  // monitor badge with an ECG trace
  s += `<g id="header-icon">`;
  s += `<rect x="56" y="35.2" width="20" height="14" rx="3.6" fill="url(#q-tilefill)" stroke="${T.tileStroke}" stroke-width="1"/>`;
  s += `<path class="q-anim q-ecg" d="M60.3 42.4H63.1L64.8 38.7L66.9 46.1L68.6 41.5L69.6 42.4H71.9" fill="none" stroke="${T.accentText}" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += `<path d="M64.4 49.2V51.4M60.7 51.8H71.3" fill="none" stroke="${T.accentText}" stroke-width="1.35" stroke-linecap="round" opacity=".85"/>`;
  s += `</g>`;
  // status dot before the caption
  s += `<g id="status-dot"><circle class="q-anim q-pulse" style="--pd:2.6s;--dl:-.5s" cx="670" cy="44.4" r="7.5" fill="url(#q-dotglow)"/><circle cx="670" cy="44.4" r="2.1" fill="${T.dot}"/></g>`;
  s += `<path d="M56 59.4H792" fill="none" stroke="url(#q-rule)" stroke-width="1"/>`;
  s += `</g>`;
  return s;
}

function tilesSvg(T) {
  let s = `<g id="metric-tiles">`;
  METRICS.forEach((m, i) => {
    const x = tileX(i), y = TILE.y, w = TILE.w, h = TILE.h;
    s += `<g id="tile-${m.key}">`;
    s += `<rect x="${x}" y="${y + 2}" width="${w}" height="${h}" rx="12" fill="${T.tileShadow}" opacity=".55"/>`;
    s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="url(#q-tilefill)"/>`;
    s += `<rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${h - 1}" rx="11.5" fill="none" stroke="${T.tileStroke}" stroke-width="1"/>`;
    s += `<path d="M${x + 13} ${y + 1.2}H${x + w - 13}" fill="none" stroke="url(#q-tilehi)" stroke-width="1.1" opacity=".9"/>`;
    s += iconGlyph(m.icon, x + w - 17.5, y + 14.2, T);
    // small accent tick at the top-left of each tile
    s += `<rect x="${x + 12.5}" y="${y + 11.2}" width="2" height="9" rx="1" fill="${T.accentText}" opacity=".8"/>`;
    s += `</g>`;
  });
  s += `</g>`;
  return s;
}

function languagesSvg(T) {
  let s = `<g id="top-languages">`;
  LANGS.forEach((l, i) => {
    const base = LANG.top + i * LANG.pitch;
    const barY = base + 1.6, h = 3.8, bw = LANG.w * (l.pct / 100);
    const col = l.hex;
    s += `<g id="lang-${l.name.toLowerCase()}">`;
    s += `<circle cx="620.2" cy="${f(base - 2.6, 1)}" r="2.3" fill="${col}"/><circle cx="619.5" cy="${f(base - 3.3, 1)}" r=".75" fill="rgba(255,255,255,.72)"/>`;
    s += `<rect x="${LANG.x}" y="${f(barY, 1)}" width="${LANG.w}" height="${h}" rx="${h / 2}" fill="${T.track}"/>`;
    s += `<rect x="${LANG.x}" y="${f(barY, 1)}" width="${f(bw, 2)}" height="${h}" rx="${h / 2}" fill="url(#q-lang${i})"/>`;
    s += `<rect x="${LANG.x + 1.2}" y="${f(barY + 0.7, 2)}" width="${f(Math.max(0, bw - 2.4), 2)}" height="1" rx=".5" fill="rgba(255,255,255,.38)"/>`;
    s += `</g>`;
  });
  s += `</g>`;
  return s;
}

function graphSvg(T) {
  let s = `<g id="activity-graph">`;
  const { x: gx, bar, gap, base, maxH } = GRAPH;
  // faint vertical guides at quarters
  s += `<g stroke="${T.tileStroke}" stroke-width=".8" opacity=".8">`;
  for (const k of [13, 26, 39]) s += `<path d="M${gx + k * (bar + gap) - gap / 2} 156V182.5" fill="none"/>`;
  s += `</g>`;
  // baseline hairline
  s += `<path d="M54.5 182.8H469.5" fill="none" stroke="${T.tileStroke}" stroke-width="1" opacity=".9"/>`;
  s += `<g id="activity-bars">`;
  WEEKS.forEach((v, i) => {
    const x = gx + i * (bar + gap);
    const h = v === 0 ? 2 : Math.max(3.4, Math.min(maxH, (maxH * v) / MAXW));
    const y = base - h;
    const fill = v === 0 ? T.barZero : v < 10 ? T.barLow : v < 30 ? T.barMid : T.barHigh;
    const rx = Math.min(2, h / 2);
    s += `<rect x="${x}" y="${f(y, 2)}" width="${bar}" height="${f(h, 2)}" rx="${f(rx, 2)}" fill="${fill}"/>`;
  });
  s += `</g>`;
  // slow telemetry scan across the 52-week chart
  s += `<g clip-path="url(#q-graphclip)"><g class="q-anim q-scan" opacity="0"><rect x="54" y="156" width="1.2" height="27" fill="url(#q-scanline)"/></g></g>`;
  // peak marker: small sparkle above the tallest week
  const peakIdx = WEEKS.indexOf(MAXW);
  const px = gx + peakIdx * (bar + gap) + bar / 2;
  const py = base - maxH - 4.2;
  s += `<g class="q-anim q-twinkle" style="--td:3.4s;--dl:-.9s"><path d="${sparkle(px, py, 2.6)}" fill="${T.tw}" opacity=".9"/></g>`;
  // mini stats divider
  s += `<path d="M616 156.4H792" fill="none" stroke="url(#q-rule)" stroke-width=".9" opacity=".8"/>`;
  s += `<circle cx="620.2" cy="162.2" r="2" fill="${T.barHigh}"/>`;
  s += `<circle cx="620.2" cy="178" r="2" fill="${C.gold}"/>`;
  s += `</g>`;
  return s;
}

function snowCapSvg(T) {
  let s = `<g id="snow-cap">`;
  // soft shadow under the snow blanket
  s += `<use href="#q-capwin" transform="translate(24 27)" fill="url(#q-capsh)" opacity=".6"/>`;
  s += `<use href="#q-capwin" transform="translate(24 23)" fill="url(#q-cap)" stroke="${T.capEdge}" stroke-width="1.05"/>`;
  // highlight along the top edge
  s += `<path d="M50 24.6H790" fill="none" stroke="${T.capHi}" stroke-width="1.5" stroke-linecap="round" opacity=".85"/>`;
  s += `<path d="M31 32.2C30.4 28.6 33.6 25.8 38 25.2M809 32.2C809.6 28.6 806.4 25.8 802 25.2" fill="none" stroke="${T.capHi}" stroke-width="1.3" stroke-linecap="round" opacity=".7"/>`;
  // icicle drips on the lower edge of the waves (kept short so title/caption stay clear)
  const icicles = [[131.7, 2.6], [235.3, 2.2], [339, 2.8], [442.7, 2.4], [546.4, 3], [650, 2.4], [753.7, 2.5]];
  for (const [x, len] of icicles) {
    s += `<path d="M${f(x - 2.1, 1)} 32.1H${f(x + 2.1, 1)}L${f(x, 1)} ${f(32.1 + len, 1)}Z" fill="url(#q-snow)" stroke="${T.capEdge}" stroke-width=".55" stroke-linejoin="round"/>`;
  }
  // two long drips near the center (outside text columns)
  s += `<path d="M392 32.4Q394 38.6 400 40.2M532 32.4Q530 37.8 523 39.2" fill="none" stroke="${T.capEdge}" stroke-width="1.8" stroke-linecap="round" opacity=".55"/>`;
  // specks on the snow
  s += `<g fill="${T.capHi}" opacity=".85"><circle cx="76" cy="27.2" r="1"/><circle cx="164" cy="28.8" r=".85"/><circle cx="318" cy="26.4" r=".95"/><circle cx="500" cy="28.2" r=".9"/><circle cx="688" cy="27" r="1"/><circle cx="772" cy="29" r=".85"/></g>`;
  // sparkles on snow
  s += `<g fill="${T.capHi}"><path d="${sparkle(106, 27, 2.4)}" opacity=".95"/><path d="${sparkle(288, 28, 1.7)}" opacity=".8"/><path d="${sparkle(642, 27.4, 2.2)}" opacity=".9"/><path d="${sparkle(804, 28, 1.6)}" opacity=".75"/></g>`;
  s += `</g>`;
  return s;
}

function sillSvg(T) {
  const top = 'M22 197C36 192 52 191 68 193C86 195 100 199 118 198C138 197 150 190 170 190C190 190 204 197 224 197C244 197 260 190 282 190C306 190 324 197 350 197C380 197 404 191 432 191C460 191 486 198 514 198C542 198 566 191 592 191C618 191 642 198 668 198C692 198 712 191 734 191C756 191 774 197 792 198C804 199 814 197 818 194';
  const bottom = 'L818 198C810 203 792 204 774 204C754 204 738 202 720 203C696 204 676 206 652 206C628 206 608 203 582 203C552 203 530 206 502 206C474 206 448 204 420 204C392 204 366 206 340 206C314 206 286 203 258 203C232 203 208 206 184 206C160 206 136 204 112 204C88 204 66 203 46 202C34 201 26 199 22 197Z';
  let s = `<g id="snow-sill">`;
  s += `<path d="${top}" fill="none" stroke="${T.snowShadow}" stroke-width="5" opacity=".55" stroke-linecap="round" transform="translate(0 -2.2)"/>`;
  s += `<path d="${top}${bottom}" fill="url(#q-sill)" opacity=".985"/>`;
  s += `<path d="${top}" fill="none" stroke="${T.snowEdge}" stroke-width="1.15" stroke-linecap="round" opacity=".95"/>`;
  s += `<path d="M70 193.6C86 194.4 98 196.2 112 196.2M170 190.6H270M432 192.6C452 192.2 470 195.2 498 195.8M592 190.8H660M734 191.4C750 191.2 766 194.2 786 196" fill="none" stroke="${T.capHi}" stroke-width="1.25" stroke-linecap="round" opacity=".8"/>`;
  // tiny drifts + specks on the snow
  const dots = [[44, 196, .9], [104, 201.2, .8], [176, 201.4, .95], [256, 199.2, .75], [318, 202.6, .95], [388, 200.2, .8], [462, 201.6, .95], [540, 201.8, .8], [612, 202.4, .9], [684, 201.4, .8], [760, 200.2, .95], [802, 198.8, .8]];
  s += `<g fill="${T.snowTop}" opacity=".9">${dots.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;
  s += `</g>`;
  return s;
}

function fernsSvg(T) {
  // [x, y, angle, len, seed, width, opacityScale]
  const ferns = [
    [2, 3, 10, 36, 11, 1.05, 1], [838, 3, 170, 38, 17, 1.05, 1],
    [2, 128, 8, 27, 23, 0.95, 0.85], [838, 124, 172, 27, 29, 0.95, 0.85],
    [2, 214, -12, 34, 31, 1.0, 0.95], [838, 213, 192, 34, 37, 1.0, 0.95],
  ];
  let s = `<g id="frost-ferns">`;
  for (const [x, y, a, len, seed, w, k] of ferns) {
    s += fernSvg(fern(x, y, a, len, seed), T.fern, w, T.fernOp.map((o) => f(o * k, 2)));
  }
  // thin crystal stars tucked in the corners
  const stars = [[17, 20, 5.6, 8, 3], [823, 19, 5.2, 14, 7], [16, 199, 4.4, 12, 13], [824, 200, 4.6, 9, 15]];
  s += `<g stroke="${T.star}" fill="none" stroke-width=".8" opacity=".55">${stars.map(([x, y, r, rot, seed]) => `<g transform="translate(${x} ${y}) scale(.95) translate(${-x} ${-y})">${crystalStar(x, y, r, rot, seed)}</g>`).join('')}</g>`;
  s += `</g>`;
  return s;
}

function frontSnowSvg(T) {
  let s = `<g id="snow-front">`;
  s += `<g fill="${T.snowDot}" opacity=".7">${FRONT_DOTS_A.map(([x, y, r]) => `<circle cx="${f(x, 1)}" cy="${f(y, 1)}" r="${f(r, 2)}"/>`).join('')}</g>`;
  s += `<g fill="${T.snowDot}" opacity=".92">${FRONT_DOTS_B.map(([x, y, r]) => `<circle cx="${f(x, 1)}" cy="${f(y, 1)}" r="${f(r, 2)}"/>`).join('')}</g>`;
  for (const [x, y, sc, alt, op] of FLAKES) {
    s += `<use href="#q-flk" transform="translate(${x} ${y}) scale(${sc})" color="${alt ? T.flakeAlt : T.flake}" opacity="${op}"/>`;
  }
  s += `</g>`;
  return s;
}

// Slow falling crystals in front of the frame — [x, baseY, scale, alt, opacity, dur, delay]
const FALLING = [
  [62, 24, 0.62, 0, 0.72, 8.6, -1.2],
  [142, 86, 0.52, 1, 0.65, 10.4, -5.3],
  [224, 38, 0.72, 0, 0.74, 7.8, -2.7],
  [316, 122, 0.56, 1, 0.6, 9.6, -7.1],
  [406, 52, 0.78, 0, 0.76, 8.2, -3.9],
  [506, 102, 0.58, 1, 0.62, 11.2, -8.4],
  [604, 44, 0.7, 0, 0.72, 8.9, -1.8],
  [702, 118, 0.54, 1, 0.6, 10.6, -6.2],
  [786, 62, 0.66, 0, 0.72, 9.3, -4.4],
];
function fallingSnowSvg(T) {
  let s = `<g id="snow-falling">`;
  for (const [x, y, sc, alt, op, dur, dl] of FALLING) {
    s += `<g transform="translate(${x} 0)"><g class="q-anim q-fall" style="--fd:${dur}s;--dl:${dl}s"><use href="#q-flk" transform="translate(0 ${y}) scale(${sc})" color="${alt ? T.flakeAlt : T.flake}" opacity="${op}"/></g></g>`;
  }
  s += `</g>`;
  return s;
}

const CSS = `
.q-anim{will-change:auto}
.q-bg{animation:q-bgin .6s ease both}
@keyframes q-bgin{from{opacity:0}to{opacity:1}}
.q-scene{animation:q-scenein .55s ease both}
@keyframes q-scenein{from{opacity:0}to{opacity:1}}
.q-fall{transform-box:fill-box;transform-origin:0 0;animation:q-fall var(--fd,9s) linear infinite;animation-delay:var(--dl,0s)}
@keyframes q-fall{0%{transform:translate(-4px,-18px);opacity:0}10%{opacity:.85}50%{transform:translate(5px,112px)}90%{opacity:.7}100%{transform:translate(-3px,238px);opacity:0}}
.q-twinkle{animation:q-twinkle var(--td,4.8s) ease-in-out var(--dl,0s) infinite alternate}
@keyframes q-twinkle{from{opacity:.15}to{opacity:.9}}
.q-pulse{animation:q-pulse var(--pd,2.6s) ease-in-out var(--dl,0s) infinite alternate}
@keyframes q-pulse{from{opacity:.4}to{opacity:1}}
.q-ecg{animation:q-ecg 2.4s ease-in-out infinite}
@keyframes q-ecg{0%,100%{opacity:1}45%{opacity:.45}55%{opacity:.9}}
.q-bulb{animation:q-bulb 2.6s ease-in-out var(--dl,0s) infinite alternate}
@keyframes q-bulb{from{opacity:.6}to{opacity:1}}
.q-sheen{animation:q-sheen 7.8s cubic-bezier(.3,.1,.3,1) infinite}
@keyframes q-sheen{0%{transform:translateX(-200px);opacity:0}4%{opacity:1}50%{opacity:1}55%,100%{transform:translateX(980px);opacity:0}}
.q-scan{animation:q-scan 8.4s linear infinite}
@keyframes q-scan{0%{transform:translateX(0);opacity:0}8%{opacity:1}90%{opacity:1}100%{transform:translateX(412px);opacity:0}}
@media (prefers-reduced-motion:reduce){.q-anim,[class^="q-"],[class*=" q-"]{animation:none!important}}
`;

function compact(svg) {
  const m = svg.match(/<style><!\[CDATA\[[\s\S]*?\]\]><\/style>/);
  const mark = '\u0000STYLE\u0000';
  let s = m ? svg.replace(m[0], mark) : svg;
  s = s.replace(/>\s+</g, '><').replace(/\s+/g, ' ').trim();
  return m ? s.replace(mark, m[0]) : s;
}

function buildSvg(T) {
  const texts = textSpecs(T).map(textMarkup).join('');
  const alt = `GitHub activity for ${STATS.login}: ${STATS.commits} commits in ${YEAR}, ${STATS.publicRepos} public repos, ${STATS.stars} stars, ${STATS.followers} followers; top language ${TOP_LANG.name}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${alt}">
<defs><style><![CDATA[${CSS}]]></style>${themeDefs(T)}</defs>
<g clip-path="url(#q-frameclip)">
<g class="q-anim q-bg">
${backdropSvg(T)}
${backSnowSvg(T)}
</g>
<g class="q-anim q-scene">
${windowSvg(T)}
${headerSvg(T)}
${tilesSvg(T)}
${languagesSvg(T)}
${graphSvg(T)}
<g id="monitor-type">${texts}</g>
${snowCapSvg(T)}
<g id="garland">${topGarland(T)}</g>
${sillSvg(T)}
${decorLeft(T)}
${decorRight(T)}
${fernsSvg(T)}
${frontSnowSvg(T)}
${fallingSnowSvg(T)}
</g>
</g>
<rect x=".65" y=".65" width="${W - 1.3}" height="${H - 1.3}" rx="23.4" fill="none" stroke="url(#q-outer)" stroke-width="1.3"/>
<rect x="2.2" y="2.2" width="${W - 4.4}" height="${H - 4.4}" rx="22" fill="none" stroke="${T.winInner}" stroke-width="1" opacity=".6"/>
<path d="M28 1.6H812" fill="none" stroke="url(#q-ptop)" stroke-width="1.6" opacity=".9"/>
</svg>`;
}

// ---------------------------------------------------------------- outlined text specs
function textSpecs(T) {
  const t = [];
  const add = (o) => t.push(o);
  add({ key: 'title', text: 'SYSTEM MONITOR', font: 'golos', size: 18.5, ls: 0.55, color: T.title, x: 84, y: 48.4 });
  add({ key: 'caption', text: `UPDATED ${DISPLAY_DATE}`, font: 'mono500', size: 8.4, ls: 0.95, color: T.caption, right: 792, y: 47.8 });
  METRICS.forEach((m, i) => {
    const x = tileX(i) + 13;
    add({ key: `metric-${m.key}-value`, text: m.value, font: 'golos', size: 25.5, ls: 0, color: T.value, x, y: 97.6 });
    add({ key: `metric-${m.key}-label`, text: m.label, font: 'mono500', size: 7.4, ls: 0.85, color: T.label, x, y: 118.2 });
  });
  add({ key: 'langs-heading', text: 'TOP LANGUAGES', font: 'mono600', size: 8.4, ls: 1.05, color: T.label, x: LANG.x, y: 74.5 });
  LANGS.forEach((l, i) => {
    const y = LANG.top + i * LANG.pitch;
    add({ key: `lang-${l.name.toLowerCase()}-name`, text: l.name, font: 'golos', size: 9.7, ls: 0.05, color: T.value, x: 627.5, y });
    add({ key: `lang-${l.name.toLowerCase()}-pct`, text: `${l.pct}%`, font: 'mono500', size: 8.3, ls: 0.1, color: T.label, right: 792, y });
  });
  add({ key: 'graph-title', text: '52-WEEK ACTIVITY', font: 'mono600', size: 8.4, ls: 1.0, color: T.label, x: 56, y: 152 });
  add({ key: 'graph-dates', text: `JAN — DEC ${YEAR}`, font: 'mono500', size: 7.4, ls: 0.7, color: T.muted, right: 468, y: 151.6 });
  add({ key: 'peak-label', text: 'PEAK WEEK', font: 'mono500', size: 7.4, ls: 0.8, color: T.muted, x: 627, y: 165 });
  add({ key: 'peak-value', text: String(MAXW), font: 'golos', size: 12.5, ls: 0, color: T.value, right: 791, y: 165.4 });
  add({ key: 'active-label', text: 'ACTIVE WEEKS', font: 'mono500', size: 7.4, ls: 0.8, color: T.muted, x: 627, y: 180.6 });
  add({ key: 'active-value', text: String(ACTIVE), font: 'golos', size: 12.5, ls: 0, color: T.value, right: 791, y: 181 });
  return t;
}

function textMarkup(t) {
  const shape = shapeFor(t.font, t.text);
  const gap = t.ls || 0;
  const width = shape.width * t.size + Math.max(0, t.text.length - 1) * gap;
  const x = t.right !== undefined ? t.right - width : t.x;
  let glyphs = '';
  for (const g of shape.glyphs) {
    if (!g.d) continue;
    const gx = g.x + (gap * g.c) / t.size;
    glyphs += `<use href="#${glyphRef(t.font, g.d)}" transform="translate(${f(gx, 4)} 0)"/>`;
  }
  return `<g transform="translate(${f(x, 2)} ${f(t.y, 2)}) scale(${t.size})" fill="${t.color}">${glyphs}</g>`;
}

// Remove defs that nothing references (keeps Figma layers clean).
function dedupDefs(defs) {
  const seen = new Set();
  return defs.replace(/<(linearGradient|radialGradient|clipPath|pattern|path|g)\b[^>]*\bid="([^"]+)"[^>]*?(?:\/>|>[\s\S]*?<\/\1>)/g, (full, tag, id) => {
    if (seen.has(id)) return '';
    seen.add(id);
    return full;
  });
}

function pruneDefs(svg) {
  const m = svg.match(/<defs>([\s\S]*?)<\/defs>/);
  if (!m) return svg;
  let defs = dedupDefs(m[1]);
  const rest = svg.replace(m[0], '');
  const re = /<(linearGradient|radialGradient|clipPath|pattern) id="([^"]+)"[^>]*>[\s\S]*?<\/\1>/g;
  const drop = [];
  defs.replace(re, (full, tag, id) => {
    if (!rest.includes(`url(#${id})`) && !defs.replace(full, '').includes(`url(#${id})`)) drop.push(full);
    return full;
  });
  for (const d of drop) defs = defs.replace(d, '');
  return svg.replace(m[0], `<defs>${defs}</defs>`);
}

// ---------------------------------------------------------------- main
const THEMES = { dark: palette('dark'), light: palette('light') };
const ASSETS_DIR = join(ROOT, 'assets');
const ALT = `GitHub activity for ${STATS.login}: ${STATS.commits} commits in ${YEAR}, ${STATS.publicRepos} public repos, ${STATS.stars} stars, ${STATS.followers} followers; top language ${TOP_LANG.name}`;
const README_BLOCK = `<div align="center">
<picture><source media="(prefers-color-scheme: light)" srcset="assets/monitor-light-${VERSION}.svg"><img src="assets/monitor-dark-${VERSION}.svg" width="100%" align="top" alt="${ALT}"></picture>
</div>
`;

const written = new Set();
for (const [mode, T] of Object.entries(THEMES)) {
  const svg = compact(pruneDefs(buildSvg(T)));
  const name = `monitor-${mode}-${VERSION}.svg`;
  writeFileSync(join(ASSETS_DIR, name), svg);
  written.add(name);
  const layers = textSpecs(T).length;
  const animated = (svg.match(/class="q-anim/g) || []).length;
  console.log(`${name} ${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB, outlined text layers ${layers}, animated groups ${animated}`);
}
for (const f of readdirSync(ASSETS_DIR)) {
  if (/^monitor-(dark|light)-v\d+\.svg$/.test(f) && !written.has(f)) unlinkSync(join(ASSETS_DIR, f));
}
writeFileSync(join(ROOT, 'data/readme-monitor.html'), README_BLOCK);
console.log(`stats weeks=${WEEKS.length} total=${TOTAL} maxWeek=${MAXW} activeWeeks=${ACTIVE} updated=${DISPLAY_DATE}`);
console.log('weeks:', JSON.stringify(WEEKS));
