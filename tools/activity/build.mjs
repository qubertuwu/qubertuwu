#!/usr/bin/env node
// GitHub activity banner v10 for qubertuwu — Qubert OS / Ice Station, frosted liquid glass.
// Deterministic build: data.json -> graphics-only SVG (incl. CSS animations + flat <a> hit layer + v10 frost) + text manifest
// -> outline-text.py -> dist/monitor-{dark,light}-v10.svg (outlined text, primary)
//    + dist/activity.html (interactive, self-contained: outlined SVGs inline + JS tooltips/ripple/snow)
//    + index.html (static capture page with live HTML text for Figma; v4/v3/v2 SVGs remain as older artifacts).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

import { n, esc } from './src/util.mjs';
import { L, colCX, rowY } from './src/layout.mjs';
import { makeTheme, defsFor } from './src/theme.mjs';
import { compose, STYLE, levelOf } from './src/scene.mjs';
import { makeLinks, MONTHS_UP, dayInfo } from './src/links.mjs';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PY = process.env.FONTENV_PY || '/tmp/opencode/fontenv/bin/python';
const BUILD = path.join(ROOT, '.build');
fs.mkdirSync(BUILD, { recursive: true });
fs.mkdirSync(path.join(ROOT, 'dist'), { recursive: true });

const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data.json'), 'utf8'));

// ---------------------------------------------------------------- data-driven strings
if (!Array.isArray(data.days) || data.days.length !== 21) throw new Error(`data.days must contain 21 day tiles (got ${data.days && data.days.length})`);
if (!Array.isArray(data.languages) || data.languages.length !== 6) throw new Error(`data.languages must contain 6 entries (top-5 + Other), got ${data.languages && data.languages.length}`);
const DAYS = data.days;
const firstDay = dayInfo(DAYS[0]), lastDay = dayInfo(DAYS[DAYS.length - 1]);
const RANGE_TEXT = `${firstDay.day} ${MONTHS_UP[firstDay.month - 1]} — ${lastDay.day} ${MONTHS_UP[lastDay.month - 1]}`;
const CAL_HEAD = `Last ${DAYS.length} days`;
const TODAY = DAYS.find((d) => d.today);

// ---------------------------------------------------------------- python bridge
function runPy(args) {
  const r = spawnSync(PY, [path.join(ROOT, 'outline-text.py'), ...args], { cwd: ROOT, encoding: 'utf8' });
  if (r.status !== 0) {
    console.error(r.stdout, r.stderr);
    throw new Error(`outline-text.py ${args[0]} failed`);
  }
  return r.stdout.trim();
}

// ---------------------------------------------------------------- measure
const legendNames = data.languages.map((l, i) => ({ k: `leg${i}.name`, font: 'golos600', text: l.name, size: 12.5 }));
const legendPcts = data.languages.map((l, i) => ({ k: `leg${i}.pct`, font: 'golos500', text: `${l.pct}%`, size: 12.5 }));
const measReq = [
  ...legendNames,
  ...legendPcts,
  { k: 'title', font: 'golos600', text: 'GitHub activity', size: 31, ls: 0 },
  { k: 'pill', font: 'mono600', text: `UPDATED ${data.displayDate}`, size: 10.5, ls: 0.84 },
  { k: 'scale-less', font: 'mono500', text: 'LESS', size: 9.2, ls: 0.7 },
  { k: 'scale-more', font: 'mono500', text: 'MORE', size: 9.2, ls: 0.7 },
  { k: 'cal-head', font: 'golos600', text: CAL_HEAD, size: 18 },
  { k: 'cal-range', font: 'mono500', text: RANGE_TEXT, size: 9.5, ls: 0.76 },
  { k: 'lang-head', font: 'golos600', text: 'Languages across my repositories', size: 16 },
];
fs.writeFileSync(path.join(BUILD, 'measure-req.json'), JSON.stringify(measReq, null, 1));
runPy(['measure', path.join(BUILD, 'measure-req.json'), path.join(BUILD, 'measure-res.json')]);
const meas = JSON.parse(fs.readFileSync(path.join(BUILD, 'measure-res.json'), 'utf8'));
const W = meas.widths;

// ---------------------------------------------------------------- derived layout
const pillW = Math.ceil(W.pill + 13.3 + 30); // 13.3 right pad, 30 left (dot + gaps)
const PILL_RIGHT = L.SAFE.x1; // 783: 24px inner padding from the window right edge (807)
const PILL = { x: PILL_RIGHT - pillW, y: L.PILL.y, w: pillW, h: L.PILL.h, dotX: PILL_RIGHT - pillW + 17 };

const items = data.languages.map((l, i) => ({
  ...l,
  nameW: W[`leg${i}.name`],
  pctW: W[`leg${i}.pct`],
}));
const DOT_D = 9, DOT_GAP = 6, NAME_GAP = 4;
const itemWidths = items.map((it) => DOT_D + DOT_GAP + it.nameW + NAME_GAP + it.pctW);
const legendLeft = L.BAR.x, legendRight = L.BAR.x + L.BAR.w;
const itemGap = (legendRight - legendLeft - itemWidths.reduce((a, b) => a + b, 0)) / (items.length - 1);
{
  let cur = legendLeft;
  items.forEach((it, i) => {
    it.dotX = cur;
    it.nameX = cur + DOT_D + DOT_GAP;
    it.pctX = it.nameX + it.nameW + NAME_GAP;
    it.endX = it.pctX + it.pctW;
    cur = it.endX + itemGap;
  });
}

// Chips row: LESS [][][][][] MORE, sitting under the grid at x=444.., baseline y=337
const chipSize = 9, chipGap = 3, chipStep = chipSize + chipGap;
const chipsX = L.CAL_HEAD_X + W['scale-less'] + 7;
const moreX = chipsX + 5 * chipSize + 4 * chipGap + 6;

const lay = {
  PILL,
  chipsX,
  moreX,
  titleW: W.title,
  leg: { items, itemGap, left: legendLeft, right: legendRight },
};

// ---------------------------------------------------------------- text runs
function buildRuns(T) {
  const runs = [];
  const add = (o) => runs.push(o);

  // header (v10: Golos Text SemiBold 600, matching the Projects banner)
  add({ id: 'title', font: 'golos600', text: 'GitHub activity', size: 31, ls: 0, x: L.HEAD_X, y: L.HEAD_Y, anchor: 'start', fill: T.title });
  add({ id: 'pill', font: 'mono600', text: `UPDATED ${data.displayDate}`, size: 10.5, ls: 0.84, x: Number(n(PILL.x + 30)), y: Number(n(PILL.y + 18)), anchor: 'start', fill: T.pillText });

  // metric tiles
  L.TILES.forEach((t, i) => {
    const m = data.metrics[i];
    add({ id: `tile${i}-value`, font: 'golos600', text: String(m.value), size: 34, ls: 0, x: t.x + L.TILE_VALUE.dx, y: t.y + L.TILE_VALUE.dy, anchor: 'start', fill: T.tileNum });
    add({ id: `tile${i}-label`, font: 'golos500', text: m.label, size: 14, x: t.x + L.TILE_LABEL.dx, y: t.y + L.TILE_LABEL.dy, anchor: 'start', fill: T.tileLabel });
  });

  // calendar
  add({ id: 'cal-head', font: 'golos600', text: CAL_HEAD, size: 18, x: L.CAL_HEAD_X, y: L.CAL_HEAD_Y, anchor: 'start', fill: T.calHead });
  add({ id: 'cal-range', font: 'mono500', text: RANGE_TEXT, size: 9.5, ls: 0.76, x: L.CAL_RANGE_X, y: L.CAL_RANGE_Y, anchor: 'end', fill: T.calRange });
  data.weekdays.forEach((wd, i) => {
    add({ id: `wd${i}`, font: 'mono500', text: wd, size: 10, x: n(colCX(i)), y: L.WEEKDAY_Y, anchor: 'middle', fill: T.weekday });
  });
  data.days.forEach((d, i) => {
    const c = i % 7, r = Math.floor(i / 7);
    let fill = T.dayText[levelOf(d) ?? 0], opacity = 1;
    if (d.future) { fill = T.futureText; opacity = T.futureOpacity; }
    else if (d.today) { fill = T.todayText; }
    const run = { id: `day${i}`, font: 'golos600', text: String(d.day), size: 16, x: n(colCX(c)), y: n(rowY(r) + 25.2), anchor: 'middle', fill };
    if (opacity !== 1) run.opacity = opacity;
    add(run);
  });
  add({ id: 'scale-less', font: 'mono500', text: 'LESS', size: 9.2, ls: 0.7, x: L.CAL_HEAD_X, y: L.CAL_LEGEND_Y, anchor: 'start', fill: T.scaleText });
  add({ id: 'scale-more', font: 'mono500', text: 'MORE', size: 9.2, ls: 0.7, x: n(moreX), y: L.CAL_LEGEND_Y, anchor: 'start', fill: T.scaleText });

  // languages
  add({ id: 'lang-head', font: 'golos600', text: 'Languages across my repositories', size: 16, x: L.LANG_HEAD_X, y: L.LANG_HEAD_Y, anchor: 'start', fill: T.langHead });
  items.forEach((it, i) => {
    add({ id: `leg${i}-name`, font: 'golos600', text: it.name, size: 12.5, x: n(it.nameX), y: L.LEGEND_BASE, anchor: 'start', fill: T.legName });
    add({ id: `leg${i}-pct`, font: 'golos500', text: `${it.pct}%`, size: 12.5, x: n(it.pctX), y: L.LEGEND_BASE, anchor: 'start', fill: T.legPct });
  });
  return runs;
}

// ---------------------------------------------------------------- theme extras (segment gradients)
const SEG_DARK = [
  ['#FF8A5B', '#E4572E'], ['#7AD8FF', '#3BB4E8'], ['#67E8F9', '#22D3EE'],
  ['#FFD978', '#F5B942'], ['#C5EEFF', '#8FD6F8'], ['#93A9C9', '#6B81A3'],
];
const SEG_LIGHT = [
  ['#FF7F4F', '#D9471F'], ['#6AD2FF', '#2A9FD8'], ['#4FDFF5', '#13B2CF'],
  ['#FFD25A', '#E9A524'], ['#A9E6FF', '#6FBEEA'], ['#8FA6C8', '#5E7697'],
];
function segDefs(dark) {
  const src = dark ? SEG_DARK : SEG_LIGHT;
  return src.map(([a, b], i) => `<linearGradient id="qa-seg${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`).join('\n');
}

const ARIA = `GitHub activity banner for ${data.login}, updated ${data.displayDate}. `
  + data.metrics.map((m) => `${m.value} ${m.label.toLowerCase()}`).join(', ')
  + `. ${CAL_HEAD} calendar from ${firstDay.longYear} to ${lastDay.longYear}`
  + (TODAY ? `, today is ${dayInfo(TODAY).longYear}` : '') + '. Languages across repositories: '
  + data.languages.map((l) => `${l.name} ${l.pct}%`).join(', ') + '.';

function assertClean(str, label) {
  const m = str.match(/undefined|\bNaN\b|Infinity/g);
  if (m) throw new Error(`${label}: invalid token(s) ${[...new Set(m)].join(', ')} in generated markup`);
  return str;
}

function gfxSvg(T, anim) {
  const defs = defsFor(T, L, lay) + '\n' + segDefs(T.dark);
  const body = compose(T, anim, data, lay);
  return assertClean(`<svg xmlns="http://www.w3.org/2000/svg" width="840" height="480" viewBox="0 0 840 480">\n<defs>\n${defs}\n</defs>\n${body}\n${anim ? STYLE + '\n' : ''}<!--QA-TEXT-->\n</svg>\n`, `gfx-${T.mode}`);
}

// ---------------------------------------------------------------- build both themes (v10 primary)
const themes = {};
for (const mode of ['dark', 'light']) {
  const T = makeTheme(mode);
  const gfxPath = path.join(BUILD, `monitor-${mode}-gfx.svg`);
  fs.writeFileSync(gfxPath, gfxSvg(T, true));
  const runs = buildRuns(T).map((r) => ({ ...r, x: Number(r.x), y: Number(r.y) }));
  themes[mode] = { gfx: `.build/monitor-${mode}-gfx.svg`, out: `dist/monitor-${mode}-v10.svg`, runs };
}
// Measure every text run once (both themes share strings) so QA can compute exact text boxes.
function measureRuns(req) {
  fs.writeFileSync(path.join(BUILD, 'measure-all-req.json'), JSON.stringify(req));
  runPy(['measure', path.join(BUILD, 'measure-all-req.json'), path.join(BUILD, 'measure-all-res.json')]);
  return JSON.parse(fs.readFileSync(path.join(BUILD, 'measure-all-res.json'), 'utf8')).widths;
}
const allReq = themes.dark.runs.map((r) => ({ k: r.id, font: r.font, text: r.text, size: r.size, ls: r.ls || 0 }));
let allW = measureRuns(allReq);
// Auto-fit oversized metric values (e.g. 5-digit numbers in the smoke test): shrink the numeral size to fit
// the 98px value slot without moving the tile grid or changing sizes for short values.
// v10: the same treatment for tile labels -> 144px slot (TW 172 - 2*14 padding).
const resized = [];
for (const mode of ['dark', 'light']) {
  for (const r of themes[mode].runs) {
    r.w = allW[r.id];
    const slot = /^tile\d-value$/.test(r.id) ? L.TILE_VALUE_SLOT
      : /^tile\d-label$/.test(r.id) ? L.TILE_LABEL_SLOT : 0;
    if (slot && r.w > slot) {
      const fit = Math.max(11, Math.floor((r.size * slot / r.w) * 100) / 100);
      if (fit < r.size) { resized.push({ r, size: fit }); r.size = fit; }
    }
  }
}
if (resized.length) {
  const req2 = resized.map(({ r }) => ({ k: r.id, font: r.font, text: r.text, size: r.size, ls: r.ls || 0 }));
  const w2 = measureRuns(req2);
  for (const { r } of resized) r.w = w2[r.id];
}
// Hard guarantee: nothing overflows its slot (defeats font metric drift).
for (const mode of ['dark', 'light']) {
  for (const r of themes[mode].runs) {
    const slot = /^tile\d-value$/.test(r.id) ? L.TILE_VALUE_SLOT
      : /^tile\d-label$/.test(r.id) ? L.TILE_LABEL_SLOT : 0;
    if (slot && r.w > slot) throw new Error(`${mode}/${r.id}: width ${r.w.toFixed(1)} exceeds slot ${slot} ("${r.text}")`);
  }
}

const manifest = { themes };
fs.writeFileSync(path.join(ROOT, 'text-manifest.json'), JSON.stringify(manifest, null, 1));
console.log(runPy(['outline', path.join(ROOT, 'text-manifest.json')]));

// Post-process: add role/aria-label to production v10 roots. Older SVGs stay on disk untouched.
const OUTLINED = {};
for (const mode of ['dark', 'light']) {
  const dest = path.join(ROOT, 'dist', `monitor-${mode}-v10.svg`);
  let svg = fs.readFileSync(dest, 'utf8');
  svg = svg.replace('<svg xmlns="http://www.w3.org/2000/svg" width="840" height="480" viewBox="0 0 840 480">',
    `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="480" viewBox="0 0 840 480" role="img" aria-label="${esc(ARIA)}">`);
  fs.writeFileSync(dest, svg);
  OUTLINED[mode] = svg;
}

// ---------------------------------------------------------------- index.html (live text for Figma capture)
const FONT_FAMILY = { unb600: "'Unbounded'", golos500: "'Golos Text'", golos600: "'Golos Text'", mono500: "'JetBrains Mono'", mono600: "'JetBrains Mono'" };
const FONT_WEIGHT = { unb600: 600, golos500: 500, golos600: 600, mono500: 500, mono600: 600 };
const BASELINE = { unb: 0.875, golos: 0.88, mono: 0.86 };
function baselineOffset(font) { return font.startsWith('unb') ? BASELINE.unb : font.startsWith('golos') ? BASELINE.golos : BASELINE.mono; }

function htmlText(T, runs) {
  return runs.map((r) => {
    const off = baselineOffset(r.font);
    const top = r.y - r.size * off + 1.2;
    const tf = r.anchor === 'middle' ? 'translateX(-50%)' : r.anchor === 'end' ? 'translateX(-100%)' : 'none';
    const st = [
      `left:${r.x}px`, `top:${n(top, 3)}px`, `font-family:${FONT_FAMILY[r.font]}`, `font-weight:${FONT_WEIGHT[r.font]}`,
      `font-size:${r.size}px`, r.ls ? `letter-spacing:${r.ls}px` : '', `color:${r.fill}`, r.opacity !== undefined ? `opacity:${r.opacity}` : '',
      tf !== 'none' ? `transform:${tf}` : '',
    ].filter(Boolean).join(';');
    return `<div class="t" data-run="${r.id}" style="${st}">${esc(r.text)}</div>`;
  }).join('\n');
}

function stage(mode, T) {
  const gfx = gfxSvg(T, false);
  let inline = gfx.replace(/^<svg xmlns="http:\/\/www.w3.org\/2000\/svg" width="840" height="480" viewBox="0 0 840 480">/, '<svg xmlns="http://www.w3.org/2000/svg" width="840" height="480" viewBox="0 0 840 480" aria-hidden="true" focusable="false">');
  // Both inline SVGs share one HTML document: give the second copy its own id namespace.
  if (mode !== 'dark') {
    const p = mode === 'light' ? 'l' : mode[0];
    inline = inline.replaceAll('id="qa-', `id="${p}qa-`).replaceAll('url(#qa-', `url(#${p}qa-`).replaceAll('href="#qa-', `href="#${p}qa-`);
  }
  return `<section class="banner" id="banner-${mode}" role="img" aria-label="${esc(ARIA)}">\n${inline}\n<div class="text-layer" aria-hidden="true">\n${htmlText(T, themes[mode].runs)}\n</div>\n</section>`;
}

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=888">
<title>${esc(data.login)} — GitHub activity banner v10 (dark + light)</title>
<style>
@font-face{font-family:'Unbounded';src:url('fonts/Unbounded-var.ttf') format('truetype');font-weight:200 900;font-style:normal;font-display:block}
@font-face{font-family:'Golos Text';src:url('fonts/GolosText-var.ttf') format('truetype');font-weight:400 900;font-style:normal;font-display:block}
@font-face{font-family:'JetBrains Mono';src:url('fonts/JetBrainsMono-Medium.ttf') format('truetype');font-weight:500;font-style:normal;font-display:block}
@font-face{font-family:'JetBrains Mono';src:url('fonts/JetBrainsMono-SemiBold.ttf') format('truetype');font-weight:600;font-style:normal;font-display:block}
*{box-sizing:border-box}
html,body{margin:0;padding:0;background:#0e1116}
body{width:888px;padding:24px;font-synthesis:none;-webkit-font-smoothing:antialiased;text-rendering:geometricPrecision}
.page{width:840px;display:flex;flex-direction:column;gap:28px}
.banner{position:relative;width:840px;height:480px;border-radius:30px;overflow:hidden;background:#0e1116}
.banner>svg{display:block;width:840px;height:480px}
.text-layer{position:absolute;inset:0;pointer-events:none}
.t{position:absolute;margin:0;padding:0;white-space:pre;line-height:1;font-kerning:normal;font-variant-ligatures:none;font-feature-settings:"kern" 1,"liga" 0,"clig" 0,"calt" 0;font-synthesis:none}
</style>
</head>
<body>
<div class="page" id="figma-root">
${stage('dark', makeTheme('dark'))}
${stage('light', makeTheme('light'))}
</div>
<script>
(async () => {
  try {
    await document.fonts.ready;
    await Promise.all(['600 31px "Golos Text"', '600 34px "Golos Text"', '500 14px "Golos Text"', '600 16px "Golos Text"', '500 10px "JetBrains Mono"', '600 10px "JetBrains Mono"'].map((f) => document.fonts.load(f)));
    await document.fonts.ready;
  } catch (e) {}
  document.documentElement.dataset.fonts = 'ready';
})();
</script>
<script async src="https://mcp.figma.com/mcp/html-to-design/capture.js"></script>
</body>
</html>
`;
fs.writeFileSync(path.join(ROOT, 'index.html'), assertClean(html, 'index.html'));

// ---------------------------------------------------------------- activity.html (self-contained interactive page)
// htmlpreview.github.io (the safe-browsing-clean mirror used for docs/activity.html) iterates HTML
// anchors and crashes on SVG anchors (their .href is an SVGAnimatedString). For the interactive page we
// therefore strip the SVG hit layer and render the same 53 zones as HTML <a> overlays, positioned in %.
function overlayHitsFromSvg(svg) {
  const gm = svg.match(/<g id="qa-hits"[^>]*>([\s\S]*?)<\/g>/);
  if (!gm) throw new Error('qa-hits layer not found');
  const anchors = [...gm[1].matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)];
  return anchors.map((m) => {
    const src = m[1];
    const get = (name) => { const r = src.match(new RegExp(`\\b${name}="([^"]*)"`)); return r ? r[1] : ''; };
    const k = get('data-k'), kind = get('data-kind'), tip = get('data-tip'), sub = get('data-tip-sub'), href = get('href');
    const inner = m[2];
    const r = inner.match(/<rect pointer-events="all" x="([\d.\-]+)" y="([\d.\-]+)" width="([\d.\-]+)" height="([\d.\-]+)"(?: rx="([\d.\-]+)")?/);
    const c = inner.match(/<circle pointer-events="all" cx="([\d.\-]+)" cy="([\d.\-]+)" r="([\d.\-]+)"/);
    let style;
    if (r) {
      const [x, y, w, h] = r.slice(1, 5).map(Number); const rx = Number(r[5] || 0);
      style = `left:${(x / 840 * 100).toFixed(4)}%;top:${(y / 480 * 100).toFixed(4)}%;width:${(w / 840 * 100).toFixed(4)}%;height:${(h / 480 * 100).toFixed(4)}%;border-radius:${rx ? ((rx / w * 100).toFixed(2) + '% / ' + (rx / h * 100).toFixed(2) + '%') : '0'}`;
    } else if (c) {
      const [cx, cy, rad] = c.slice(1, 4).map(Number);
      style = `left:${((cx - rad) / 840 * 100).toFixed(4)}%;top:${((cy - rad) / 480 * 100).toFixed(4)}%;width:${(2 * rad / 840 * 100).toFixed(4)}%;height:${(2 * rad / 480 * 100).toFixed(4)}%;border-radius:50%`;
    } else throw new Error(`no hit shape for ${k}`);
    return `<a class="qa-hit" data-k="${k}" data-kind="${kind}" data-tip="${tip}" data-tip-sub="${sub}" href="${href}" target="_blank" rel="noopener" aria-label="${tip} — ${sub}" style="${style}"></a>`;
  }).join('');
}
function stripSvgHits(svg) {
  const out = svg.replace(/<g id="qa-hits"[^>]*>[\s\S]*?<\/g>/, '');
  if (/<a\b/.test(out)) throw new Error('SVG still has <a> elements after stripping qa-hits');
  return out;
}
function inlineOutlined(svg, prefix) {
  // Inline outlined v10 SVG without its hit layer (HTML overlay anchors are added by showcase()).
  let s = stripSvgHits(svg);
  s = s.replace('<svg xmlns="http://www.w3.org/2000/svg" width="840" height="480" viewBox="0 0 840 480" role="img"',
    '<svg xmlns="http://www.w3.org/2000/svg" width="840" height="480" viewBox="0 0 840 480" role="group"');
  if (prefix) s = s.replaceAll('id="qa-', `id="${prefix}qa-`).replaceAll('url(#qa-', `url(#${prefix}qa-`).replaceAll('href="#qa-', `href="#${prefix}qa-`);
  return s;
}
function showcase(mode, title, hint) {
  const raw = OUTLINED[mode];
  const svg = inlineOutlined(raw, mode === 'dark' ? '' : 'l');
  const hits = overlayHitsFromSvg(raw);
  return `<section class="showcase" aria-labelledby="h-${mode}">
<div class="bar"><h2 id="h-${mode}">${title}</h2><span class="hint">${hint}</span></div>
<div class="card" data-mode="${mode}">
${svg}
${hits}
</div>
</section>`;
}
const ACTIVITY_CSS = `
*{box-sizing:border-box}
html,body{margin:0;padding:0}
body{min-height:100vh;background:radial-gradient(1100px 640px at 18% -8%,#173456 0,#0c1726 55%,#070c13 100%);color:#eaf4ff;font-family:ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;padding:26px 24px 56px;-webkit-font-smoothing:antialiased}
.wrap{max-width:900px;margin:0 auto}
.top{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:14px 18px;margin-bottom:24px}
h1{font-size:23px;line-height:1.15;margin:0 0 6px;letter-spacing:-.02em;font-weight:700}
.sub{margin:0;color:#9fb8d4;font-size:13px}
.controls{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.controls .lbl{font-size:11px;letter-spacing:.09em;text-transform:uppercase;color:#9fb8d4;margin-right:2px}
.snowbtn{appearance:none;border:1px solid rgba(160,220,255,.28);background:rgba(18,36,58,.72);color:#d6e9fb;font:inherit;font-size:12.5px;padding:6px 11px;border-radius:999px;cursor:pointer;transition:background .15s ease,border-color .15s ease,color .15s ease}
.snowbtn:hover{background:rgba(32,62,94,.9);border-color:rgba(160,220,255,.55)}
.snowbtn[aria-pressed="true"]{background:linear-gradient(180deg,#bfeeff,#7fd3ff);color:#062036;border-color:rgba(255,255,255,.7);font-weight:650}
.snowbtn:focus-visible,.card:focus-visible,a:focus-visible{outline:2px solid #9fe3ff;outline-offset:3px}
.showcase{margin:0 0 34px}
.bar{display:flex;align-items:baseline;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:12px}
h2{font-size:15px;margin:0;font-weight:650;letter-spacing:.01em}
.hint{font-size:12px;color:#8fa9c6}
.card{position:relative;width:840px;max-width:100%;aspect-ratio:840/480;border-radius:30px;overflow:hidden;background:#0e1116;box-shadow:0 18px 42px rgba(0,0,0,.38);transition:transform .22s ease,box-shadow .22s ease;isolation:isolate}
.card>svg{display:block;width:100%;height:auto}
.card .qa-hit{position:absolute;z-index:3;display:block;text-decoration:none;background:transparent;transition:background .16s ease,box-shadow .16s ease;-webkit-tap-highlight-color:transparent}
.card .qa-hit:hover,.card .qa-hit:focus-visible{background:rgba(255,255,255,.10);box-shadow:inset 0 0 0 1.6px rgba(200,242,255,.92),0 0 16px rgba(130,215,255,.28);outline:none}
.card[data-mode="light"] .qa-hit:hover,.card[data-mode="light"] .qa-hit:focus-visible{background:rgba(255,255,255,.34);box-shadow:inset 0 0 0 1.6px rgba(20,95,150,.72),0 0 14px rgba(60,150,220,.22)}
.card::after{content:"";position:absolute;inset:0;border-radius:30px;pointer-events:none;z-index:4;opacity:0;transition:opacity .2s ease;background:radial-gradient(320px circle at var(--mx,50%) var(--my,40%),rgba(255,255,255,.20),rgba(255,255,255,0) 66%)}
.card:hover,.card:focus-within{transform:translateY(-4px);box-shadow:0 28px 58px rgba(0,0,0,.52),0 0 0 1px rgba(165,225,255,.30)}
.card:hover::after,.card:focus-within::after{opacity:1}
.ripple{position:absolute;border-radius:50%;pointer-events:none;z-index:5;border:2px solid rgba(255,255,255,.75);background:radial-gradient(circle,rgba(255,255,255,.38),rgba(255,255,255,0) 70%);transform:translate(-50%,-50%) scale(.12);animation:qa-ripple .62s ease-out forwards}
@keyframes qa-ripple{to{transform:translate(-50%,-50%) scale(1.25);opacity:0}}
.burst{position:absolute;width:7px;height:7px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff,rgba(210,240,255,.75) 65%,rgba(210,240,255,0));pointer-events:none;z-index:6;transform:translate(-50%,-50%);animation:qa-burst .72s cubic-bezier(.2,.7,.3,1) forwards}
@keyframes qa-burst{0%{opacity:1;transform:translate(-50%,-50%) scale(1)}100%{opacity:0;transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy))) scale(.2) rotate(150deg)}}
#tip{position:fixed;left:0;top:0;z-index:80;pointer-events:none;max-width:290px;padding:8px 11px;border-radius:10px;background:rgba(7,15,27,.95);border:1px solid rgba(160,220,255,.36);box-shadow:0 12px 30px rgba(0,0,0,.48);font-size:12.5px;line-height:1.36;opacity:0;transform:translateY(4px);transition:opacity .12s ease,transform .12s ease}
#tip.on{opacity:1;transform:translateY(0)}
#tip b{display:block;font-size:13px;color:#fff;font-weight:650;margin-bottom:2px}
#tip span{color:#a9c8e6}
#snowfield{position:fixed;inset:0;z-index:40;pointer-events:none;overflow:hidden}
.sf{position:absolute;top:-6vh;left:var(--x,0);width:var(--s,4px);height:var(--s,4px);border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff,rgba(255,255,255,.6) 58%,rgba(255,255,255,0) 72%);opacity:var(--o,.8);animation:qa-snowfall var(--d,12s) linear var(--dl,0s) infinite}
@keyframes qa-snowfall{0%{transform:translate3d(0,-8vh,0) rotate(0)}100%{transform:translate3d(var(--w,0),106vh,0) rotate(220deg)}}
.foot{margin-top:8px;color:#819bb8;font-size:12px;line-height:1.55}
.foot code{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11.5px;color:#b9d8f3}
@media (max-width:889px){body{padding:20px 14px 44px}.card{border-radius:22px}.card::after{border-radius:22px}}
@media (prefers-reduced-motion:reduce){.card{transition:none}.card:hover,.card:focus-within{transform:none}.card::after,#tip{transition:none}.sf,.ripple,.burst{display:none}}
`;
const ACTIVITY_JS = `
(function(){
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var field = document.getElementById('snowfield');
  var tip = document.getElementById('tip');
  var tipB = tip.querySelector('b'), tipS = tip.querySelector('span');
  var cards = Array.prototype.slice.call(document.querySelectorAll('.card'));
  var btns = Array.prototype.slice.call(document.querySelectorAll('.snowbtn'));
  function placeTip(x, y){
    var pad = 14, tw = tip.offsetWidth, th = tip.offsetHeight;
    var nx = x + pad, ny = y + pad;
    if (nx + tw > window.innerWidth - 8) nx = x - tw - pad;
    if (ny + th > window.innerHeight - 8) ny = y - th - pad;
    tip.style.left = Math.max(8, nx) + 'px';
    tip.style.top = Math.max(8, ny) + 'px';
  }
  function showTip(a, x, y){
    tipB.textContent = a.getAttribute('data-tip') || '';
    tipS.textContent = a.getAttribute('data-tip-sub') || '';
    tip.classList.add('on');
    placeTip(x, y);
  }
  function hideTip(){ tip.classList.remove('on'); }
  function spawnFX(card, x, y, scale){
    if (reduce.matches) return;
    var rp = document.createElement('span');
    rp.className = 'ripple';
    var d = Math.max(220, Math.round(300 * scale));
    rp.style.left = x + 'px'; rp.style.top = y + 'px'; rp.style.width = d + 'px'; rp.style.height = d + 'px';
    card.appendChild(rp);
    rp.addEventListener('animationend', function(){ rp.remove(); });
    var total = 14;
    for (var i = 0; i < total; i++) {
      var b = document.createElement('span');
      b.className = 'burst';
      var ang = (Math.PI * 2 * i) / total + Math.random() * 0.5;
      var dist = 46 + Math.random() * 70;
      b.style.left = x + 'px'; b.style.top = y + 'px';
      b.style.setProperty('--dx', (Math.cos(ang) * dist).toFixed(1) + 'px');
      b.style.setProperty('--dy', (Math.sin(ang) * dist - 12).toFixed(1) + 'px');
      var sz = (4 + Math.random() * 5).toFixed(1) + 'px';
      b.style.width = sz; b.style.height = sz;
      b.style.animationDelay = (Math.random() * 0.06).toFixed(2) + 's';
      card.appendChild(b);
      b.addEventListener('animationend', function(){ this.remove(); });
    }
  }
  cards.forEach(function(card){
    card.addEventListener('pointermove', function(e){
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      var a = e.target && e.target.closest ? e.target.closest('a.qa-hit') : null;
      if (a) showTip(a, e.clientX, e.clientY); else hideTip();
    });
    card.addEventListener('pointerleave', hideTip);
    card.addEventListener('click', function(e){
      if (!e.detail) return;
      var r = card.getBoundingClientRect();
      spawnFX(card, e.clientX - r.left, e.clientY - r.top, r.width / 840);
    });
    card.addEventListener('focusin', function(e){
      var a = e.target && e.target.closest ? e.target.closest('a.qa-hit') : null;
      if (!a) return;
      var ar = a.getBoundingClientRect();
      showTip(a, ar.left + ar.width / 2, ar.bottom + 6);
    });
    card.addEventListener('focusout', hideTip);
    card.addEventListener('keydown', function(e){ if (e.key === 'Escape') hideTip(); });
  });
  function setSnow(n){
    if (reduce.matches) n = 0;
    field.innerHTML = '';
    for (var i = 0; i < n; i++) {
      var f = document.createElement('span');
      f.className = 'sf';
      f.style.setProperty('--x', (Math.random() * 100).toFixed(2) + 'vw');
      f.style.setProperty('--s', (2.2 + Math.random() * 4.4).toFixed(1) + 'px');
      f.style.setProperty('--o', (0.42 + Math.random() * 0.5).toFixed(2));
      f.style.setProperty('--d', (8 + Math.random() * 10).toFixed(1) + 's');
      f.style.setProperty('--dl', (-Math.random() * 18).toFixed(1) + 's');
      f.style.setProperty('--w', (Math.random() * 16 - 8).toFixed(1) + 'vw');
      field.appendChild(f);
    }
    btns.forEach(function(b){ b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-n')) === n)); });
  }
  btns.forEach(function(b){ b.addEventListener('click', function(){ setSnow(Number(b.getAttribute('data-n'))); }); });
  if (reduce.matches) document.documentElement.setAttribute('data-reduced-motion', '1');
  setSnow(reduce.matches ? 0 : 42);
  if (reduce.addEventListener) reduce.addEventListener('change', function(){ setSnow(reduce.matches ? 0 : 42); });
  else if (reduce.addListener) reduce.addListener(function(){ setSnow(reduce.matches ? 0 : 42); });
})();
`;
const LINK_COUNT = (OUTLINED.dark.match(/<a /g) || []).length;
const ACTIVITY = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(data.login)} — GitHub activity banner v10</title>
<style>${ACTIVITY_CSS}</style>
</head>
<body data-login="${esc(data.login)}">
<div id="snowfield" aria-hidden="true"></div>
<div id="tip" role="tooltip" aria-hidden="true"><b></b><span></span></div>
<div class="wrap">
<header class="top">
<div><h1>${esc(data.login)} · GitHub activity banner <span style="color:#8fd8ff">v10</span></h1>
<p class="sub">Two themes, inline SVG, CSS-only motion. Hover or focus a zone for details; click to open GitHub in a new tab.</p></div>
<div class="controls" role="group" aria-label="Snowfall intensity">
<span class="lbl">Snowfall</span>
<button type="button" class="snowbtn" data-n="0" aria-pressed="false">Off</button>
<button type="button" class="snowbtn" data-n="18" aria-pressed="false">Light</button>
<button type="button" class="snowbtn" data-n="42" aria-pressed="true">Snow</button>
<button type="button" class="snowbtn" data-n="84" aria-pressed="false">Blizzard</button>
</div>
</header>
<main>
${showcase('dark', 'Dark theme', 'Liquid glass · aurora')}
${showcase('light', 'Light theme', 'Frosted snowfield')}
<p class="foot">Generated from <code>data.json</code> by <code>build.mjs</code>; no external dependencies. All ${LINK_COUNT} links per theme open on GitHub in a new tab with <code>target="_blank" rel="noopener"</code>. Motion is CSS-only and stops under <code>prefers-reduced-motion</code>; click a banner for a ripple and snow burst.</p>
</main>
</div>
<script>${ACTIVITY_JS}</script>
</body>
</html>
`;
fs.writeFileSync(path.join(ROOT, 'dist', 'activity.html'), assertClean(ACTIVITY, 'activity.html'));

console.log('legend item gap', n(itemGap), 'pill', JSON.stringify(PILL));
console.log('widths', JSON.stringify({ title: W.title, pill: W.pill, calHead: W['cal-head'], calRange: W['cal-range'], langHead: W['lang-head'], less: W['scale-less'], more: W['scale-more'] }));
console.log('wrote index.html', fs.statSync(path.join(ROOT, 'index.html')).size, 'bytes');
console.log('wrote dist/activity.html', fs.statSync(path.join(ROOT, 'dist', 'activity.html')).size, 'bytes');
console.log('range', RANGE_TEXT, '| head', CAL_HEAD, '| v10 svg bytes', ['dark','light'].map((m)=>fs.statSync(path.join(ROOT, 'dist', `monitor-${m}-v10.svg`)).size).join('/'));
