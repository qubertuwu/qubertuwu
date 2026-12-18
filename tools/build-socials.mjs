import { readFileSync, writeFileSync, readdirSync, unlinkSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const read = (p) => readFileSync(`${ROOT}${p}`, 'utf8');
const readJson = (p) => JSON.parse(read(p));
const compact = (svg) =>
  svg
    .split(/(<style><!\[CDATA\[[\s\S]*?\]\]><\/style>)/)
    .map((part) => (part.startsWith('<style>') ? part : part.replace(/\n/g, '')))
    .join('');

const TOKENS = readJson('data/tokens.json');
const SHAPES = readJson('data/text-shapes.json');
const COPY = readJson('data/banner-copy.json');
const PROFILE = readJson('data/profile.json');
const C = TOKENS.colors;

// ---- geometry ----
const W = 840;
const H = 96;
const PAD_TOP = 12; // transparent top padding inside the art: breathes below the hero banner
const PAD_BOT = 10; // keeps the bottom rim and rounded corners inside the canvas
const FH = H + PAD_TOP + PAD_BOT;
const RX = 28;
const PH = 44; // pill height
const PR = PH / 2;
const PAD_L = 9;
const MED = 30;
const MED_GAP = 10;
const PAD_R = 20;
const ROW_GAP = 10;
const LABEL_SIZE = 15;
const LABEL_TRACK = 0.25;
const BASE = 27.6; // label baseline inside a pill

const fnum = (n, p = 3) => {
  const s = Number(n).toFixed(p).replace(/0+$/, '').replace(/\.$/, '');
  return s === '-0' ? '0' : s;
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const textW = (key, size, tracking = 0) => {
  const c = COPY[key];
  const s = SHAPES[c.font].shapes[c.text];
  return s.width * size + (c.text.length - 1) * tracking;
};

// ---- text shaping helpers (Golos outlines only, no live <text>) ----
const GLYPHS = new Map();
const GLYPH_LIST = [];
function glyphId(font, d) {
  const key = `${font}|${d}`;
  let id = GLYPHS.get(key);
  if (id) return id;
  id = `sg${GLYPH_LIST.length}`;
  GLYPHS.set(key, id);
  GLYPH_LIST.push({ id, d });
  return id;
}
for (const key of Object.keys(COPY)) {
  const c = COPY[key];
  for (const g of SHAPES[c.font].shapes[c.text].glyphs) if (g.d) glyphId(c.font, g.d);
}
function textUses(key, size, tracking = 0) {
  const c = COPY[key];
  const s = SHAPES[c.font].shapes[c.text];
  let uses = '';
  for (const g of s.glyphs) {
    if (!g.d) continue;
    const xe = g.x + (g.c * tracking) / size;
    uses += `<use href="#${glyphId(c.font, g.d)}" transform="translate(${fnum(xe, 4)} 0)"/>`;
  }
  return uses;
}
function glyphDefsFor(keys) {
  const m = new Map();
  for (const key of keys) {
    const c = COPY[key];
    for (const g of SHAPES[c.font].shapes[c.text].glyphs) {
      if (g.d) m.set(glyphId(c.font, g.d), g.d);
    }
  }
  return [...m].map(([id, d]) => `<path id="${id}" d="${d}"/>`).join('');
}

// ---- deterministic frost decor ----
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function fern(x, y, angle, len, seed, depth = 2) {
  const rnd = rng(seed);
  const levels = [[], [], []];
  const line = (lvl, x1, y1, x2, y2) =>
    levels[lvl].push(`M${Math.round(x1)} ${Math.round(y1)}L${Math.round(x2)} ${Math.round(y2)}`);
  const grow = (px, py, ang, L, lvl, stem) => {
    if (L < 3 || lvl > depth) return;
    const pieces = stem ? 3 : L > 12 ? 2 : 1;
    const bend = (rnd() - 0.5) * (stem ? 8 : 10);
    const pts = [[px, py]];
    let a = ang;
    let cx = px;
    let cy = py;
    for (let i = 0; i < pieces; i++) {
      a += bend / pieces;
      cx += Math.cos((a * Math.PI) / 180) * (L / pieces);
      cy += Math.sin((a * Math.PI) / 180) * (L / pieces);
      pts.push([cx, cy]);
      line(lvl, pts[i][0], pts[i][1], cx, cy);
    }
    if (lvl === depth) return;
    const nodes = stem ? Math.max(2, Math.round(L / 11)) : 1;
    for (let k = 1; k <= nodes; k++) {
      const t = k / (nodes + 0.5);
      const fp = t * pieces;
      const i0 = Math.min(pieces - 1, Math.floor(fp));
      const f = fp - i0;
      const bx = pts[i0][0] + (pts[i0 + 1][0] - pts[i0][0]) * f;
      const by = pts[i0][1] + (pts[i0 + 1][1] - pts[i0][1]) * f;
      const baseA = stem ? a - bend * (1 - t) : ang + bend * t;
      const sides = stem ? [-1, 1] : [k % 2 ? 1 : -1];
      for (const side of sides) {
        const spread = (stem ? 56 : 50) + (rnd() - 0.5) * 8;
        const bl = L * (stem ? 0.32 : 0.3) * (1 - t * 0.6) * (0.85 + rnd() * 0.3);
        if (bl < 3.2) continue;
        grow(bx, by, baseA + side * spread, bl, lvl + 1, false);
      }
    }
  };
  grow(x, y, angle, len, 0, true);
  return levels;
}
function fernSvg(levels, color, width, opacities = [0.72, 0.56, 0.42]) {
  return levels
    .map((segs, i) =>
      segs.length
        ? `<path d="${segs.join('')}" fill="none" stroke="${color}" stroke-width="${fnum(width * [1, 0.7, 0.5][i], 2)}" stroke-linecap="round" stroke-linejoin="round" opacity="${opacities[i]}"/>`
        : ''
    )
    .join('');
}
function crystalStar(cx, cy, r, rot, seed) {
  const rnd = rng(seed);
  let d = '';
  for (let k = 0; k < 6; k++) {
    const a = rot + k * 60;
    const ex = cx + Math.cos((a * Math.PI) / 180) * r;
    const ey = cy + Math.sin((a * Math.PI) / 180) * r;
    d += `M${Math.round(cx)} ${Math.round(cy)}L${Math.round(ex)} ${Math.round(ey)}`;
    for (const t of [0.42, 0.7]) {
      const bx = cx + Math.cos((a * Math.PI) / 180) * r * t;
      const by = cy + Math.sin((a * Math.PI) / 180) * r * t;
      for (const s of [-1, 1]) {
        const bl = r * 0.25 * (1.25 - t) * (0.9 + rnd() * 0.3);
        const ba = a + s * 60;
        d += `M${Math.round(bx)} ${Math.round(by)}L${Math.round(bx + Math.cos((ba * Math.PI) / 180) * bl)} ${Math.round(by + Math.sin((ba * Math.PI) / 180) * bl)}`;
      }
    }
  }
  return `<path d="${d}" fill="none"/>`;
}

// ---- theme tokens ----
const THEMES = {
  dark: {
    bg0: C['night-900'],
    bg1: C['night-800'],
    bg2: C['night-700'],
    glowA: 'rgba(76,195,242,.22)',
    glowB: 'rgba(34,211,238,.10)',
    vign: 'rgba(6,11,24,.35)',
    rimA: 'rgba(242,251,255,.58)',
    rimM: 'rgba(242,251,255,.14)',
    rimB: 'rgba(76,195,242,.48)',
    inner: 'rgba(242,251,255,.08)',
    top: 'rgba(242,251,255,.62)',
    topBand: 'rgba(242,251,255,.16)',
    side: 'rgba(165,228,255,.16)',
    gloss: 'rgba(242,251,255,.10)',
    fern: C['ice-300'],
    star: C['ice-300'],
    speck: C['snow'],
    twinkle: C['cyan-400'],
    bokeh: 'rgba(165,228,255,.20)',
    pillFillA: 'rgba(165,228,255,.24)',
    pillFillB: 'rgba(11,18,38,.50)',
    pillRimA: 'rgba(242,251,255,.66)',
    pillRimB: 'rgba(76,195,242,.34)',
    pillInner: 'rgba(242,251,255,.11)',
    pillShadow: 'rgba(0,0,0,.52)',
    pillGloss: 'rgba(242,251,255,.16)',
    pillGloss2: 'rgba(242,251,255,.08)',
    pillTop: 'rgba(242,251,255,.55)',
    pillText: C['snow'],
    medTelegramA: C.tgLight,
    medTelegramB: C.tg,
    medTelegramC: C.tg,
    medChannelA: C.tgLight,
    medChannelB: C.tg,
    medChannelC: C.tg,
    medDiscordA: 'rgba(124,156,196,.50)',
    medDiscordB: 'rgba(11,18,38,.42)',
    medC: 'rgba(6,11,24,.30)',
    medRim: 'rgba(242,251,255,.64)',
    medInner: 'rgba(242,251,255,.24)',
    medGlyph: C['snow'],
    medShine: 'rgba(242,251,255,.70)',
    glint: 'rgba(242,251,255,.55)',
    rib1: 'rgba(34,211,238,.24)',
    rib2: 'rgba(165,228,255,.22)',
    prism: 'rgba(255,209,102,.16)',
    beam: 'rgba(242,251,255,.34)',
    snowTop: C['snow'],
    snowBot: 'rgba(165,228,255,.82)',
    snowEdge: 'rgba(242,251,255,.60)',
    flake: C['snow'],
  },
  light: {
    bg0: C['snow'],
    bg1: 'rgba(165,228,255,.72)',
    bg2: 'rgba(76,195,242,.34)',
    glowA: 'rgba(255,255,255,.85)',
    glowB: 'rgba(76,195,242,.14)',
    vign: 'rgba(76,195,242,.10)',
    rimA: 'rgba(255,255,255,1)',
    rimM: 'rgba(18,28,51,.10)',
    rimB: 'rgba(18,28,51,.24)',
    inner: 'rgba(18,28,51,.06)',
    top: 'rgba(255,255,255,.96)',
    topBand: 'rgba(255,255,255,.42)',
    side: 'rgba(255,255,255,.58)',
    gloss: 'rgba(255,255,255,.24)',
    fern: C['ice-500'],
    star: C['ice-500'],
    speck: C['night-700'],
    twinkle: C['ice-500'],
    bokeh: 'rgba(255,255,255,.60)',
    pillFillA: 'rgba(255,255,255,.94)',
    pillFillB: 'rgba(255,255,255,.58)',
    pillRimA: 'rgba(255,255,255,1)',
    pillRimB: 'rgba(18,28,51,.20)',
    pillInner: 'rgba(18,28,51,.07)',
    pillShadow: 'rgba(18,28,51,.20)',
    pillGloss: 'rgba(255,255,255,.55)',
    pillGloss2: 'rgba(255,255,255,.32)',
    pillTop: 'rgba(255,255,255,.98)',
    pillText: C['night-900'],
    medTelegramA: C.tgLight,
    medTelegramB: C.tg,
    medTelegramC: C.tg,
    medChannelA: C.tgLight,
    medChannelB: C.tg,
    medChannelC: C.tg,
    medDiscordA: C['night-800'],
    medDiscordB: C['night-700'],
    medC: C['night-900'],
    medRim: 'rgba(255,255,255,.72)',
    medInner: 'rgba(255,255,255,.18)',
    medGlyph: C['snow'],
    medShine: 'rgba(255,255,255,.60)',
    glint: 'rgba(255,255,255,.82)',
    rib1: 'rgba(76,195,242,.22)',
    rib2: 'rgba(255,255,255,.85)',
    prism: 'rgba(255,209,102,.20)',
    beam: 'rgba(255,255,255,.85)',
    snowTop: C['snow'],
    snowBot: 'rgba(165,228,255,.88)',
    snowEdge: 'rgba(76,195,242,.42)',
    flake: C['ice-500'],
  },
};

// ---- socials config ----
const SOCIALS = PROFILE.socials.map((s) => {
  const labelW = textW(s.label, LABEL_SIZE, LABEL_TRACK);
  return { ...s, labelW, w: Math.round(PAD_L + MED + MED_GAP + labelW + PAD_R) };
});
const ROW_W = SOCIALS.reduce((a, s) => a + s.w, 0) + ROW_GAP * (SOCIALS.length - 1);
const ROW_X = Math.round((W - ROW_W) / 2);
const PILL_Y = Math.round((H - PH) / 2);
let cursor = ROW_X;
for (const s of SOCIALS) {
  s.x = cursor;
  cursor += s.w + ROW_GAP;
}

// ---- tiles ----
const TILES = [];
{
  let prev = 0;
  TILES.push({ name: 'bg-a', x0: 0, x1: SOCIALS[0].x, kind: 'bg' });
  SOCIALS.forEach((s, i) => {
    TILES.push({ name: s.id, x0: s.x, x1: s.x + s.w, kind: 'social', social: s });
    const next = i === SOCIALS.length - 1 ? W : SOCIALS[i + 1].x;
    if (next > s.x + s.w) TILES.push({ name: `gap-${s.id}`, x0: s.x + s.w, x1: next, kind: 'bg' });
    prev = next;
  });
  if (prev < W) TILES.push({ name: 'bg-b', x0: prev, x1: W, kind: 'bg' });
}
function tileWidthsBp() {
  const raw = TILES.map((t) => ((t.x1 - t.x0) / W) * 10000);
  const bp = raw.map((v) => Math.floor(v));
  let rest = 10000 - bp.reduce((a, b) => a + b, 0);
  const order = raw.map((v, i) => [v - bp[i], i]).sort((a, b) => b[0] - a[0]);
  for (let k = 0; rest > 0; k++, rest--) bp[order[k % order.length][1]]++;
  return bp;
}
const TILE_BP = tileWidthsBp();
const bpToPct = (bp) => `${Math.floor(bp / 100)}.${String(bp % 100).padStart(2, '0')}%`;

function tileClip(tile) {
  const { x0, x1 } = tile;
  if (x0 === 0) return `<path d="M${RX} 0H${x1}V${H}H${RX}A${RX} ${RX} 0 0 1 0 ${H - RX}V${RX}A${RX} ${RX} 0 0 1 ${RX} 0Z"/>`;
  if (x1 === W) return `<path d="M${x0} 0H${W - RX}A${RX} ${RX} 0 0 1 ${W} ${RX}V${H - RX}A${RX} ${RX} 0 0 1 ${W - RX} ${H}H${x0}Z"/>`;
  return `<rect x="${x0}" y="0" width="${x1 - x0}" height="${H}"/>`;
}

// ---- icons ----
// Telegram paper plane (Simple Icons, 24×24 plane subpath).
const TG_PATH =
  'M16.906 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z';
// Discord (Simple Icons, 24×24).
const DISCORD_PATH =
  'M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z';
const ICON_DEFS = `<path id="sg-tg" d="${TG_PATH}"/><path id="sg-discord" d="${DISCORD_PATH}"/>`;

function iconMarkup(T, name) {
  if (name === 'telegram' || name === 'channel')
    return `<g transform="translate(1.4 1.9) scale(.88)"><use href="#sg-tg" fill="${T.medGlyph}"/></g>`;
  return `<g transform="translate(1.68 1.68) scale(.86)"><use href="#sg-discord" fill="${T.medGlyph}"/></g>`;
}

// ---- defs ----
function defs(T, keys, social = null, withPills = false) {
  const meds = ['telegram', 'channel', 'discord'];
  const medDefs = meds
    .map((name, i) => {
      const key = name[0].toUpperCase() + name.slice(1);
      return `<linearGradient id="s-med-${name}" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="${T[`med${key}A`]}"/><stop offset=".55" stop-color="${T[`med${key}B`]}"/><stop offset="1" stop-color="${T[`med${key}C`] ?? T.medC}"/></linearGradient>`;
    })
    .join('');
  const pillDefs = (withPills || social)
    ? `${medDefs}<radialGradient id="s-mshine" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${T.medShine}"/><stop offset="1" stop-color="${T.medShine}" stop-opacity="0"/></radialGradient><linearGradient id="s-pill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.pillFillA}"/><stop offset="1" stop-color="${T.pillFillB}"/></linearGradient><linearGradient id="s-prim" x1="0" y1="0" x2="0.25" y2="1"><stop offset="0" stop-color="${T.pillRimA}"/><stop offset=".55" stop-color="${T.pillRimA}" stop-opacity=".32"/><stop offset="1" stop-color="${T.pillRimB}"/></linearGradient><linearGradient id="s-ptop" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${T.pillTop}" stop-opacity="0"/><stop offset=".5" stop-color="${T.pillTop}"/><stop offset="1" stop-color="${T.pillTop}" stop-opacity="0"/></linearGradient>${ICON_DEFS}`
    : '';
  return `<linearGradient id="s-bg" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${H}"><stop offset="0" stop-color="${T.bg0}"/><stop offset=".58" stop-color="${T.bg1}"/><stop offset="1" stop-color="${T.bg2}"/></linearGradient>
<radialGradient id="s-glow" gradientUnits="userSpaceOnUse" cx="420" cy="48" r="330"><stop offset="0" stop-color="${T.glowA}"/><stop offset=".62" stop-color="${T.glowB}"/><stop offset="1" stop-color="${T.glowB}" stop-opacity="0"/></radialGradient>
<radialGradient id="s-vign" gradientUnits="userSpaceOnUse" cx="420" cy="96" r="420"><stop offset=".55" stop-color="${T.vign}" stop-opacity="0"/><stop offset="1" stop-color="${T.vign}"/></radialGradient>
<linearGradient id="s-rim" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0.55" y2="1"><stop offset="0" stop-color="${T.rimA}"/><stop offset=".5" stop-color="${T.rimM}"/><stop offset="1" stop-color="${T.rimB}"/></linearGradient>
<linearGradient id="s-top" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="18"><stop offset="0" stop-color="${T.topBand}"/><stop offset="1" stop-color="${T.topBand}" stop-opacity="0"/></linearGradient>
<linearGradient id="s-left" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${T.side}"/><stop offset="1" stop-color="${T.side}" stop-opacity="0"/></linearGradient>
<linearGradient id="s-right" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="${T.side}"/><stop offset="1" stop-color="${T.side}" stop-opacity="0"/></linearGradient>
<linearGradient id="s-gloss" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.gloss}"/><stop offset=".65" stop-color="${T.gloss}" stop-opacity="0"/></linearGradient>
<linearGradient id="s-sheen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${T.gloss}" stop-opacity="0"/><stop offset=".5" stop-color="${T.gloss}"/><stop offset="1" stop-color="${T.gloss}" stop-opacity="0"/></linearGradient>
<linearGradient id="s-glint" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${T.glint}" stop-opacity="0"/><stop offset=".5" stop-color="${T.glint}"/><stop offset="1" stop-color="${T.glint}" stop-opacity="0"/></linearGradient>
<radialGradient id="s-bokeh" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${T.bokeh}"/><stop offset="1" stop-color="${T.bokeh}" stop-opacity="0"/></radialGradient>
<linearGradient id="s-rib1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${T.rib1}" stop-opacity="0"/><stop offset=".5" stop-color="${T.rib1}"/><stop offset="1" stop-color="${T.rib1}" stop-opacity="0"/></linearGradient>
<linearGradient id="s-rib2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${T.rib2}" stop-opacity="0"/><stop offset=".5" stop-color="${T.rib2}"/><stop offset="1" stop-color="${T.rib2}" stop-opacity="0"/></linearGradient>
<linearGradient id="s-prism" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${T.rib1}" stop-opacity="0"/><stop offset=".32" stop-color="${T.rib1}" stop-opacity=".8"/><stop offset=".58" stop-color="${T.prism}"/><stop offset=".82" stop-color="${T.rib2}" stop-opacity=".8"/><stop offset="1" stop-color="${T.rib2}" stop-opacity="0"/></linearGradient>
<linearGradient id="s-beam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${T.beam}" stop-opacity="0"/><stop offset=".5" stop-color="${T.beam}"/><stop offset="1" stop-color="${T.beam}" stop-opacity="0"/></linearGradient>
<linearGradient id="s-snow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.snowTop}"/><stop offset="1" stop-color="${T.snowBot}"/></linearGradient>
${pillDefs}
<clipPath id="s-card"><rect x="0" y="0" width="${W}" height="${H}" rx="${RX}"/></clipPath>
${(withPills ? SOCIALS : social ? [social] : []).map((q) => `<clipPath id="s-pc-${q.id}"><rect x="${q.x}" y="${PILL_Y}" width="${q.w}" height="${PH}" rx="${PR}"/></clipPath>`).join('')}
${glyphDefsFor(keys)}`;
}

// ---- snow ----
function snowFallMarkup(T) {
  const layers = [
    ['a', [[64, 8, 1.3, .8], [138, 43, 1.6, .9], [228, 72, 1.1, .65], [312, 18, 1.4, .8], [404, 55, 1.7, .9], [486, 28, 1.2, .7], [568, 76, 1.5, .85], [642, 12, 1.3, .8], [724, 48, 1.6, .9], [806, 66, 1.1, .65]]],
    ['b', [[98, 62, 2.2, .55], [182, 20, 1.8, .5], [268, 40, 2.1, .55], [352, 82, 1.7, .45], [444, 14, 2.2, .55], [530, 64, 1.8, .5], [608, 32, 2.1, .55], [690, 86, 1.7, .45], [772, 24, 2.2, .55], [820, 52, 1.8, .5]]],
  ];
  return layers
    .map(([name, flakes]) => {
      const circles = flakes
        .flatMap(([x, y, r, o]) => [y, y + H].map((yy) => `<circle cx="${x}" cy="${fnum(yy, 1)}" r="${r}" fill="${T.flake}" opacity="${o}"/>`))
        .join('');
      return `<g class="q-anim q-snow q-snow-${name}">${circles}</g>`;
    })
    .join('');
}

function snowFrontMarkup(T) {
  const yb = PILL_Y + PH;
  const drift = `M0 ${H}V84C36 80 62 86 94 86.5C130 87 156 81 194 80.5C232 80 258 85.5 292 86C330 86.5 352 80 390 79.5C430 79 454 85 492 85.5C530 86 554 80.5 592 80.5C630 80.5 650 86 688 86C724 86 750 80.5 786 81C808 81.3 824 83 840 85V${H}Z`;
  const puffs = SOCIALS.map((s) => {
    const cx = s.x + s.w / 2;
    const half = Math.min(s.w * 0.34, 72);
    const mc = s.x + PAD_L + MED / 2;
    const wave = `M${fnum(cx - half, 1)} ${H}C${fnum(cx - half, 1)} ${yb + 5} ${fnum(cx - half * 0.58, 1)} ${fnum(yb - 3.2, 1)} ${fnum(cx, 1)} ${fnum(yb - 3.4, 1)}C${fnum(cx + half * 0.58, 1)} ${fnum(yb - 3.2, 1)} ${fnum(cx + half, 1)} ${yb + 5} ${fnum(cx + half, 1)} ${H}Z`;
    const puff = `M${fnum(mc - 25, 1)} ${H}C${fnum(mc - 25, 1)} 76 ${fnum(mc - 12, 1)} 64 ${fnum(mc, 1)} 63.4C${fnum(mc + 12, 1)} 64 ${fnum(mc + 25, 1)} 76 ${fnum(mc + 25, 1)} ${H}Z`;
    return `<path d="${wave}" fill="url(#s-snow)"/><path d="${puff}" fill="url(#s-snow)"/>`;
  }).join('');
  const dots = [[58, 88, 1.1], [150, 89, .9], [246, 90, 1.2], [452, 89, 1], [636, 90, 1.1], [780, 88, .9]]
    .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${T.snowTop}" opacity=".75"/>`)
    .join('');
  return `<g><path d="${drift}" fill="url(#s-snow)"/>${puffs}<path d="M20 86.4C90 82.8 160 84 230 83.4C330 82.6 420 83.8 520 83.2C620 82.6 730 84.2 820 86.2" fill="none" stroke="${T.snowEdge}" stroke-width=".8" opacity=".7"/>${dots}</g>`;
}

// ---- background ----
function bgMarkup(T) {
  const ferns = [
    [1, 50, 4, 42, 11, 1.2],
    [2, 4, 47, 29, 17, 1.05],
    [839, 48, 176, 40, 23, 1.2],
    [838, 4, 133, 30, 31, 1.05],
    [3, 95, -47, 24, 41, 0.95],
    [837, 95, -133, 24, 47, 0.95],
  ];
  const stars = [
    [64, 24, 6.5, 8, 3, 0.95],
    [95, 74, 4.5, 20, 5, 0.8],
    [772, 25, 6.5, 14, 7, 0.95],
    [746, 73, 4.5, 5, 9, 0.8],
    [33, 76, 4, 12, 13, 0.75],
    [809, 77, 4, 10, 15, 0.75],
  ];
  const specks = [
    [22, 34], [47, 68], [78, 18], [118, 82], [154, 38], [188, 64],
    [652, 30], [686, 78], [718, 46], [758, 18], [790, 58], [820, 88],
  ];
  const speckPath = specks
    .map(([x, y]) => {
      const s = 2.2 + ((x * 7 + y) % 5) * 0.5;
      return `M${x - s} ${y}H${x + s}M${x} ${y - s}V${y + s}`;
    })
    .join('');
  return `<rect width="${W}" height="${H}" rx="${RX}" fill="url(#s-bg)"/>
<ellipse cx="420" cy="46" rx="330" ry="70" fill="url(#s-glow)"/>
<rect width="${W}" height="18" fill="url(#s-top)"/>
<rect x="0" y="0" width="86" height="${H}" fill="url(#s-left)"/>
<rect x="${W - 86}" y="0" width="86" height="${H}" fill="url(#s-right)"/>
<ellipse cx="168" cy="22" rx="215" ry="33" fill="url(#s-sheen)" opacity=".55" transform="rotate(-5 168 22)"/>
<ellipse cx="690" cy="76" rx="185" ry="29" fill="url(#s-sheen)" opacity=".4" transform="rotate(-5 690 76)"/>
<g class="q-anim q-rib q-rib1"><ellipse cx="300" cy="30" rx="300" ry="25" transform="rotate(-11 300 30)" fill="url(#s-rib1)"/></g>
<g class="q-anim q-rib q-rib2"><ellipse cx="560" cy="70" rx="280" ry="22" transform="rotate(-8 560 70)" fill="url(#s-rib2)"/></g>
<g class="q-anim q-prism" opacity=".55"><path d="M-240 -12H-60L-220 ${H + 12}H-400Z" fill="url(#s-prism)"/></g>
<g class="q-anim q-beam" opacity="0"><path d="M-150 -10H30L-60 ${H + 10}H-240Z" fill="url(#s-beam)"/></g>
${snowFallMarkup(T)}
<g class="q-anim q-drift">${[[142, 62, 15], [92, 26, 9], [704, 28, 11], [762, 66, 16], [186, 84, 7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#s-bokeh)"/>`).join('')}</g>
${ferns.map(([x, y, a, len, seed, w]) => fernSvg(fern(x, y, a, len, seed), T.fern, w)).join('')}
<path d="${speckPath}" fill="none" stroke="${T.speck}" stroke-width=".8" stroke-linecap="round" opacity=".38"/>
<g stroke="${T.star}" fill="none" stroke-width=".9" opacity=".62">${stars.map(([x, y, r, rot, seed, w]) => `<g transform="translate(${x} ${y}) scale(${w}) translate(${-x} ${-y})">${crystalStar(x, y, r, rot, seed)}</g>`).join('')}</g>
<g fill="${T.twinkle}"><path class="q-anim q-twinkle" style="--td:4.8s;--dl:0s" d="M114 18l1.2 3.8 3.8 1.2-3.8 1.2-1.2 3.8-1.2-3.8-3.8-1.2 3.8-1.2Z"/><path class="q-anim q-twinkle" style="--td:5.6s;--dl:-2s" d="M726 70l1 3.2 3.2 1-3.2 1-1 3.2-1-3.2-3.2-1 3.2-1Z"/></g>
<ellipse cx="420" cy="${H - 1}" rx="300" ry="18" fill="url(#s-vign)"/>`;
}

function rimMarkup(T) {
  return `<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="${RX - 0.75}" fill="none" stroke="url(#s-rim)" stroke-width="1.5"/>
<rect x="3" y="3" width="${W - 6}" height="${H - 6}" rx="${RX - 3}" fill="none" stroke="${T.inner}" stroke-width="1"/>
<path d="M30 2.4H${W - 30}" fill="none" stroke="url(#s-ptop)" stroke-width="1.6" opacity=".9"/>`;
}

function glintMarkup() {
  return `<g class="q-anim q-pglint" opacity="0"><path d="M-206 -4H-84L-130 ${H + 4}H-252Z" fill="url(#s-glint)" opacity=".22"/></g>`;
}

function pillSvg(T, s, i) {
  const { x, w } = s;
  const cx = x + PAD_L + MED / 2;
  const cy = PILL_Y + PH / 2;
  const lx = x + PAD_L + MED + MED_GAP;
  return `<g>
<rect x="${x + 1}" y="${PILL_Y + 3.5}" width="${w - 2}" height="${PH}" rx="${PR}" fill="${T.pillShadow}" opacity=".52"/>
<rect x="${x + 4}" y="${PILL_Y + 5.5}" width="${w - 8}" height="${PH - 3}" rx="${PR - 4}" fill="${T.pillShadow}" opacity=".18"/>
<rect x="${x}" y="${PILL_Y}" width="${w}" height="${PH}" rx="${PR}" fill="url(#s-pill)"/>
<g clip-path="url(#s-pc-${s.id})">
<path d="M${x + 20} ${PILL_Y - 8}L${x + 50} ${PILL_Y - 8}L${x + 16} ${PILL_Y + PH + 8}L${x - 14} ${PILL_Y + PH + 8}Z" fill="${T.pillGloss}" opacity=".55"/>
<path d="M${x + 78} ${PILL_Y - 8}L${x + 92} ${PILL_Y - 8}L${x + 58} ${PILL_Y + PH + 8}L${x + 44} ${PILL_Y + PH + 8}Z" fill="${T.pillGloss2}" opacity=".7"/>
<ellipse cx="${cx + 2}" cy="${PILL_Y + 8.5}" rx="${Math.round(w * 0.3)}" ry="6" fill="${T.pillTop}" opacity=".20"/>
<path d="M${x + 24} ${PILL_Y + PH - 5}Q${x + w / 2} ${PILL_Y + PH - 1} ${x + w - 24} ${PILL_Y + PH - 5}" fill="none" stroke="${T.pillGloss2}" stroke-width="1.2" opacity=".7"/>
</g>
<rect x="${x + 0.75}" y="${PILL_Y + 0.75}" width="${w - 1.5}" height="${PH - 1.5}" rx="${PR - 0.75}" fill="none" stroke="url(#s-prim)" stroke-width="1.3"/>
<rect x="${x + 2.8}" y="${PILL_Y + 2.8}" width="${w - 5.6}" height="${PH - 5.6}" rx="${PR - 2.8}" fill="none" stroke="${T.pillInner}" stroke-width=".9"/>
<path d="M${x + 18} ${PILL_Y + 2.6}H${x + w - 18}" fill="none" stroke="url(#s-ptop)" stroke-width="1.4" opacity=".9"/>
<g class="q-anim q-medin" style="--d:${260 + i * 110}ms">
<circle cx="${cx}" cy="${cy}" r="${MED / 2}" fill="url(#s-med-${s.icon})"/>
<circle cx="${cx}" cy="${cy}" r="${MED / 2 - 0.65}" fill="none" stroke="${T.medRim}" stroke-width="1.2"/>
<circle cx="${cx}" cy="${cy}" r="${MED / 2 - 3.2}" fill="none" stroke="${T.medInner}" stroke-width=".8"/>
<ellipse cx="${cx - 5}" cy="${cy - 6.5}" rx="7.5" ry="4" transform="rotate(-24 ${cx - 5} ${cy - 6.5})" fill="url(#s-mshine)" opacity=".5"/>
<g transform="translate(${cx} ${cy})"><g class="q-anim q-iconbob" style="--wd:${(3.6 + i * 0.5).toFixed(1)}s;--wl:${(-i * 0.7).toFixed(1)}s"><g transform="translate(-12 -12)">${iconMarkup(T, s.icon)}</g></g></g>
</g>
<g class="q-anim q-labelin" style="--d:${340 + i * 110}ms"><g transform="translate(${fnum(lx, 2)} ${fnum(PILL_Y + BASE, 2)}) scale(${LABEL_SIZE})" fill="${T.pillText}">${textUses(s.label, LABEL_SIZE, LABEL_TRACK)}</g></g>
</g>`;
}

function animatedPill(T, s, i) {
  const inner = `<g class="q-anim q-float" style="--fd:${(5.4 + i * 0.7).toFixed(1)}s;--fl:${(-i * 0.9).toFixed(1)}s">${pillSvg(T, s, i)}</g>`;
  const pop = `<g class="q-anim q-pop" style="--d:${80 + i * 110}ms">${inner}</g>`;
  return { pop, inner };
}

// ---- SVG builders ----
const css = () => `
.q-scene{animation:q-scenein 620ms ease both}
.q-pop{animation:q-pop 760ms cubic-bezier(.34,1.56,.64,1) both;animation-delay:var(--d,0ms);transform-box:fill-box;transform-origin:center}
.q-medin{animation:q-medin 640ms cubic-bezier(.34,1.56,.64,1) both;animation-delay:var(--d,0ms);transform-box:fill-box;transform-origin:center}
.q-labelin{animation:q-labelin 560ms cubic-bezier(.05,.7,.1,1) both;animation-delay:var(--d,0ms)}
.q-float{animation:q-float var(--fd,5.6s) ease-in-out var(--fl,0s) infinite alternate}
.q-drift{animation:q-drift var(--bd,24s) ease-in-out infinite alternate}
.q-twinkle{animation:q-twinkle var(--td,5s) ease-in-out var(--dl,0s) infinite alternate}
.q-pglint{animation:q-pglint 13s linear infinite}
.q-bg{animation:q-bgin 760ms cubic-bezier(.05,.7,.1,1) both;transform-box:fill-box;transform-origin:center}
.q-rib1{animation:q-rib1 17s ease-in-out infinite alternate}
.q-rib2{animation:q-rib2 21s ease-in-out infinite alternate}
.q-prism{animation:q-prism 24s ease-in-out infinite alternate}
.q-beam{animation:q-beam 15s linear infinite}
.q-snow-a{animation:q-snow 17s linear infinite}
.q-snow-b{animation:q-snow 25s linear infinite}
.q-iconbob{animation:q-iconbob var(--wd,3.8s) ease-in-out var(--wl,0s) infinite alternate;transform-box:fill-box;transform-origin:center}
@keyframes q-scenein{from{opacity:0}to{opacity:1}}
@keyframes q-bgin{from{opacity:0;transform:scale(1.035)}to{opacity:1;transform:scale(1)}}
@keyframes q-rib1{from{transform:translate(-16px,2px)}to{transform:translate(22px,-5px)}}
@keyframes q-rib2{from{transform:translate(18px,4px)}to{transform:translate(-20px,-4px)}}
@keyframes q-prism{from{transform:translate(0,0)}to{transform:translate(1260px,0)}}
@keyframes q-beam{0%{transform:translateX(-80px);opacity:0}10%{opacity:.9}55%{transform:translateX(980px);opacity:.9}70%,100%{transform:translateX(1050px);opacity:0}}
@keyframes q-snow{from{transform:translateY(-96px)}to{transform:translateY(0)}}
@keyframes q-iconbob{from{transform:translateY(-.8px) rotate(-4deg)}to{transform:translateY(.8px) rotate(4deg)}}
@keyframes q-pop{from{opacity:0;transform:translateY(16px) scale(.72)}to{opacity:1;transform:translateY(0) scale(1)}}
@keyframes q-medin{from{opacity:0;transform:scale(.25)}to{opacity:1;transform:scale(1)}}
@keyframes q-labelin{from{opacity:0;transform:translateX(-8px)}to{opacity:1;transform:translateX(0)}}
@keyframes q-float{from{transform:translateY(-2.2px)}to{transform:translateY(2.2px)}}
@keyframes q-drift{from{transform:translate(0,0)}to{transform:translate(12px,-7px)}}
@keyframes q-twinkle{from{opacity:.15}to{opacity:.9}}
@keyframes q-pglint{0%{transform:translateX(0);opacity:0}4%{opacity:1}18%{transform:translateX(1080px);opacity:1}24%,100%{transform:translateX(1080px);opacity:0}}
@media (prefers-reduced-motion:reduce){.q-anim,[class^="q-"],[class*=" q-"]{animation:none!important}}
@media (prefers-reduced-transparency:reduce){.q-glass{fill-opacity:1}}
`;

function buildFull(T, key) {
  const links = SOCIALS.map((s, i) => {
    const { pop } = animatedPill(T, s, i);
    return `<a href="${esc(s.href)}" target="_blank" rel="noopener" aria-label="${esc(s.alt)}">${pop}</a>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${FH}" viewBox="0 0 ${W} ${FH}" role="img" aria-labelledby="s-title s-desc">
<title id="s-title">Qbert — social links</title>
<desc id="s-desc">Frozen glass social bar with Telegram DM, Telegram Channel and Discord.</desc>
<defs>${defs(T, SOCIALS.map((s) => s.label), null, true)}<style><![CDATA[${css()}]]></style></defs>
<g transform="translate(0 ${PAD_TOP})"><g clip-path="url(#s-card)"><g class="q-anim q-scene">
<g class="q-anim q-bg">${bgMarkup(T)}</g>
${links}
${snowFrontMarkup(T)}
${glintMarkup()}
${rimMarkup(T)}
</g></g></g>
</svg>`;
}

function buildTile(T, tile) {
  const social = tile.kind === 'social' ? tile.social : null;
  const label = social ? social.alt : '';
  const w = tile.x1 - tile.x0;
  const idx = social ? SOCIALS.indexOf(social) : 0;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${FH}" viewBox="${tile.x0} 0 ${w} ${FH}"${label ? ` role="img" aria-label="${esc(label)}"` : ' aria-hidden="true"'}>
<defs><clipPath id="s-tile">${tileClip(tile)}</clipPath>${defs(T, social ? [social.label] : [], social)}</defs>
<g transform="translate(0 ${PAD_TOP})"><g clip-path="url(#s-tile)">
<g class="q-anim q-bg">${bgMarkup(T)}</g>
${social ? `<g class="q-anim q-pop" style="--d:${80 + idx * 110}ms"><g class="q-anim q-float" style="--fd:${(5.4 + idx * 0.7).toFixed(1)}s;--fl:${(-idx * 0.9).toFixed(1)}s">${pillSvg(T, social, idx)}</g></g>` : ''}
${snowFrontMarkup(T)}
${glintMarkup()}
${rimMarkup(T)}
</g></g>
</svg>`;
}

function readmeImg(name, pct, alt) {
  return `<picture><source media="(prefers-color-scheme: light)" srcset="assets/${name}-light.svg"><img src="assets/${name}-dark.svg" width="${pct}" align="top" alt="${esc(alt)}"></picture>`;
}

function buildReadme() {
  const tiles = TILES.map((tile, i) => {
    const alt = tile.kind === 'social' ? tile.social.alt : '';
    const img = readmeImg(`socials-${tile.name}`, bpToPct(TILE_BP[i]), alt);
    return tile.kind === 'social'
      ? `<a href="${esc(tile.social.href)}" target="_blank" rel="noopener">${img}</a>`
      : img;
  }).join('');
  return `<div align="center">\n${tiles}\n</div>`;
}

// ---- write assets ----
for (const [key, T] of Object.entries(THEMES)) {
  writeFileSync(`${ROOT}assets/socials-${key}.svg`, compact(buildFull(T, key)));
  for (const tile of TILES) {
    writeFileSync(`${ROOT}assets/socials-${tile.name}-${key}.svg`, compact(buildTile(T, tile)));
  }
}
const keep = new Set([
  'socials-dark.svg',
  'socials-light.svg',
  ...TILES.flatMap((t) => [`socials-${t.name}-dark.svg`, `socials-${t.name}-light.svg`])
]);
for (const f of readdirSync(`${ROOT}assets`)) {
  if (f.startsWith('socials-') && f.endsWith('.svg') && !keep.has(f)) unlinkSync(`${ROOT}assets/${f}`);
}
const block = buildReadme();
writeFileSync(`${ROOT}data/readme-socials.html`, block + '\n');
console.log(
  `socials: row ${ROW_W}px @ ${ROW_X}; tiles ${TILES.length}; widths bp ${TILE_BP.join(',')}; block ${block.length} chars`
);
for (const [key] of Object.entries(THEMES)) {
  const full = readFileSync(`${ROOT}assets/socials-${key}.svg`);
  console.log(`socials-${key}.svg ${full.length} B`);
}
