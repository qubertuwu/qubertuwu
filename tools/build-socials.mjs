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
const PAD_L = 13;
const ICON = 28;
const MED_GAP = 8;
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
function fernSvg(levels, color, width, opacities = [0.72, 0.56, 0.46]) {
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

// ---- New Year decor (static, shared symbols; colours come from THEMES) ----
function decorDefs(T, side = 'both') {
  const ginger = side === 'right' ? '' : `<g id="s-ginger">
<circle cx="6" cy="3.4" r="3.1" fill="${T.decoBark}"/>
<path d="M6 6.2c-2.8 0-3.6 2-3.6 3.9v3c0 1.3.8 2 1.9 2h3.4c1.1 0 1.9-.7 1.9-2v-3c0-1.9-.8-3.9-3.6-3.9Z" fill="${T.decoBark}"/>
<path d="M2.9 8.1.5 10.4M9.1 8.1l2.4 2.3M4.4 15.1 3.3 19M7.6 15.1l1.1 3.9" stroke="${T.decoBark}" stroke-width="2.4" stroke-linecap="round"/>
<circle cx="4.9" cy="3.1" r=".62" fill="${T.snowTop}"/><circle cx="7.1" cy="3.1" r=".62" fill="${T.snowTop}"/>
<path d="M4.9 4.4c.7.6 1.5.6 2.2 0" stroke="${T.snowTop}" stroke-width=".55" fill="none" stroke-linecap="round"/>
<circle cx="6" cy="9.7" r=".7" fill="${T.decoGold}"/><circle cx="6" cy="12.2" r=".7" fill="${T.decoGold}"/>
<path d="M2.1 7.9.9 8.7M9.9 7.9l1.2.8" stroke="${T.snowTop}" stroke-width=".55" opacity=".6" stroke-linecap="round"/>
</g>`;
  return `<g id="s-gift">
<rect x="1.4" y="4.4" width="13.2" height="9.6" rx="1.5" fill="${T.decoBox}" stroke="${T.decoBoxEdge}" stroke-width=".7"/>
<rect x="0" y="1" width="16" height="4.2" rx="1.3" fill="${T.decoLid}" stroke="${T.decoBoxEdge}" stroke-width=".7"/>
<path d="M8 1v13" stroke="${T.decoGold}" stroke-width="1.8"/>
<path d="M.9 3.1h14.2" stroke="${T.decoGold}" stroke-width="1" opacity=".75"/>
<path d="M8 1.2C6.1-1.6 3.2-.7 4.1 1.1 4.8 2.3 6.8 1.7 8 1.2Z" fill="${T.decoGold}"/>
<path d="M8 1.2C9.9-1.6 12.8-.7 11.9 1.1 11.2 2.3 9.2 1.7 8 1.2Z" fill="${T.decoGold}"/>
<path d="M2.4 5.4h3" stroke="${T.snowTop}" stroke-width=".7" opacity=".55" stroke-linecap="round"/>
</g>
<g id="s-cane" fill="none" stroke-linecap="round">
<path d="M2.2 23V8.2a5 5 0 0 1 10 0v1.6" stroke="${T.snowTop}" stroke-width="3.4"/>
<path d="M2.2 23V8.2a5 5 0 0 1 10 0v1.6" stroke="${T.decoRed}" stroke-width="3.4" stroke-dasharray="1.6 3.2"/>
<path d="M1.1 21.6V8.8" stroke="${T.snowTop}" stroke-width=".7" opacity=".5"/>
</g>
${ginger}
<g id="s-bell">
<path d="M-4.2 4.4C-4.2-.6-2.3-3.4 0-3.4S4.2-.6 4.2 4.4l1.3 1.7H-5.5Z" fill="${T.decoGold}" stroke="${T.decoBoxEdge}" stroke-width=".5"/>
<path d="M-4.9 5.4h9.8" stroke="${T.decoBoxEdge}" stroke-width=".5" opacity=".7"/>
<rect x="-1.5" y="-5" width="3" height="1.8" rx=".9" fill="${T.decoGold}"/>
<circle cx="0" cy="7" r="1.4" fill="${T.decoGold}" stroke="${T.decoBoxEdge}" stroke-width=".4"/>
<path d="M-3.1 2.6C-3.1-.6-1.7-2.4 0-2.4" stroke="${T.snowTop}" stroke-width=".75" opacity=".55" fill="none" stroke-linecap="round"/>
</g>
<g id="s-holly">
<g fill="${T.decoLeaf}" stroke="${T.snowTop}" stroke-width=".4" stroke-opacity=".45">
<path d="M0 0C2-2.6 5-2.4 8.4 0 5 2.4 2 2.6 0 0Z" transform="translate(0 2.4) rotate(-152)"/>
<path d="M0 0C2-2.6 5-2.4 8.4 0 5 2.4 2 2.6 0 0Z" transform="translate(0 2.4) rotate(152)"/>
<path d="M0 0C2-2.6 5-2.4 8.4 0 5 2.4 2 2.6 0 0Z" transform="translate(0 2.4) rotate(-90)"/>
</g>
<path d="M0 5.6 1.4 7.8" stroke="${T.decoLeaf}" stroke-width="1" stroke-linecap="round"/>
<circle cx="-1.5" cy="2.7" r="1.6" fill="${T.decoRed}"/><circle cx="1.5" cy="2.7" r="1.6" fill="${T.decoRed}"/>
<circle cx="0" cy="4.4" r="1.45" fill="${T.decoRed}"/>
<circle cx="-2" cy="2.2" r=".45" fill="${T.snowTop}" opacity=".6"/>
</g>
<g id="s-ball">
<path d="M0-28v21" stroke="${T.decoCord}" stroke-width=".8"/>
<rect x="-1.5" y="-6.6" width="3" height="2.4" rx=".6" fill="${T.decoGold}"/>
<circle cy="1.6" r="5.6" fill="${T.twinkle}"/>
<path d="M0-3.9v11" stroke="${T.decoGold}" stroke-width=".9" opacity=".4"/>
<path d="M-5-.1a5.6 5.6 0 0 1 2.1-4.6" stroke="${T.snowTop}" stroke-width="1" opacity=".55" fill="none" stroke-linecap="round"/>
<circle cx="-2.4" cy="-1.2" r="1" fill="${T.snowTop}" opacity=".8"/>
</g>`;
}
function garland(x0, y0, cx, cy, x1, y1, ts, T) {
  const pt = (t) => {
    const u = 1 - t;
    return [u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1];
  };
  const bulbs = ts
    .map((t, i) => {
      const [x, y] = pt(t);
      const n = (v) => fnum(v, 1);
      return `<path d="M${n(x)} ${n(y + 0.4)}v1.5" stroke="${T.decoCord}" stroke-width=".7"/>`
        + `<circle cx="${n(x)}" cy="${n(y + 3.2)}" r="3.5" fill="${T.decoGlow}"/>`
        + `<circle cx="${n(x)}" cy="${n(y + 3.2)}" r="1.85" fill="${i % 2 ? T.twinkle : T.decoGold}"/>`
        + `<circle cx="${n(x - 0.55)}" cy="${n(y + 2.6)}" r=".55" fill="${T.snowTop}" opacity=".85"/>`;
    })
    .join('');
  return `<path d="M${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}" fill="none" stroke="${T.decoCord}" stroke-width=".8" stroke-linecap="round"/>${bulbs}`;
}
function decorMarkup(T, side = 'both') {
  const left = `<g>
${garland(62, 6, 108, 25, 158, 8, [0.12, 0.4, 0.68], T)}
<use href="#s-ball" transform="translate(152 30)"/>
<use href="#s-ginger" transform="translate(72 38) scale(1.1)"/>
<use href="#s-bell" transform="translate(60 54) scale(1.2)"/>
<use href="#s-cane" transform="translate(94 52)"/>
<use href="#s-holly" transform="translate(136 60)"/>
<use href="#s-gift" transform="translate(113 75)"/>
</g>`;
  const right = `<g>
${garland(682, 7, 730, 26, 778, 6, [0.14, 0.42, 0.7], T)}
<use href="#s-ball" transform="translate(710 30)"/>
<use href="#s-bell" transform="translate(694 47) scale(1.2)"/>
<use href="#s-holly" transform="translate(736 52)"/>
<use href="#s-cane" transform="translate(750 54)"/>
<use href="#s-gift" transform="translate(766 75)"/>
</g>`;
  return side === 'left' ? left : side === 'right' ? right : `${left}${right}`;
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
    iconFill: C['snow'],
    iconShadow: 'rgba(6,11,24,.55)',
    iconStroke: 'rgba(6,11,24,.45)',
    snowShade: 'rgba(165,228,255,.95)',
    snowShadow: 'rgba(76,195,242,.42)',
    glint: 'rgba(242,251,255,.55)',
    rib1: 'rgba(34,211,238,.24)',
    rib2: 'rgba(165,228,255,.22)',
    snowTop: C['snow'],
    snowBot: 'rgba(165,228,255,.82)',
    snowEdge: 'rgba(242,251,255,.60)',
    flake: C['snow'],
    decoGold: C['gold'],
    decoRed: C['moroz'],
    decoLeaf: C['ice-500'],
    decoBark: C['bark'],
    decoBox: 'rgba(165,228,255,.20)',
    decoBoxEdge: 'rgba(242,251,255,.58)',
    decoLid: 'rgba(76,195,242,.34)',
    decoCord: 'rgba(242,251,255,.34)',
    decoGlow: 'rgba(255,209,102,.30)',
  },
  light: {
    bg0: '#E4F4FF',
    bg1: '#C4E8FF',
    bg2: '#9FD9F8',
    glowA: 'rgba(255,255,255,.55)',
    glowB: 'rgba(111,180,228,.18)',
    vign: 'rgba(18,60,110,.10)',
    rimA: 'rgba(255,255,255,.95)',
    rimM: 'rgba(18,28,51,.34)',
    rimB: 'rgba(18,28,51,.34)',
    inner: 'rgba(255,255,255,.92)',
    top: 'rgba(255,255,255,.96)',
    topBand: 'rgba(255,255,255,.42)',
    side: 'rgba(255,255,255,.58)',
    gloss: 'rgba(255,255,255,.24)',
    fern: '#4FA9D6',
    star: '#4FA9D6',
    speck: C['night-700'],
    twinkle: '#6FB4E4',
    bokeh: 'rgba(255,255,255,.60)',
    pillFillA: 'rgba(255,255,255,.82)',
    pillFillB: 'rgba(214,240,255,.72)',
    pillRimA: 'rgba(18,28,51,.26)',
    pillRimB: 'rgba(18,28,51,.32)',
    pillInner: 'rgba(18,28,51,.10)',
    pillShadow: 'rgba(18,60,110,.26)',
    pillGloss: 'rgba(255,255,255,.55)',
    pillGloss2: 'rgba(255,255,255,.32)',
    pillTop: 'rgba(255,255,255,.98)',
    pillText: C['night-900'],
    iconFill: C['snow'],
    iconShadow: 'rgba(18,28,51,.50)',
    iconStroke: 'rgba(18,28,51,.88)',
    snowShade: '#6FB4E4',
    snowShadow: '#6FB4E4',
    glint: 'rgba(255,255,255,.82)',
    rib1: 'rgba(76,195,242,.22)',
    rib2: 'rgba(255,255,255,.85)',
    snowTop: '#FFFFFF',
    snowBot: '#D6ECFF',
    snowEdge: 'rgba(18,60,110,.28)',
    flake: '#FFFFFF',
    decoGold: C['amber'],
    decoRed: C['moroz'],
    decoLeaf: C['ice-500'],
    decoBark: C['bark'],
    decoBox: 'rgba(255,255,255,.76)',
    decoBoxEdge: 'rgba(18,28,51,.30)',
    decoLid: 'rgba(76,195,242,.24)',
    decoCord: 'rgba(18,28,51,.26)',
    decoGlow: 'rgba(227,154,0,.20)',
  },
};

// ---- socials config ----
const SOCIALS = PROFILE.socials.map((s) => {
  const labelW = textW(s.label, LABEL_SIZE, LABEL_TRACK);
  return { ...s, labelW, w: Math.round(PAD_L + ICON + MED_GAP + labelW + PAD_R) };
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
// Per-tile mobile cutoff (CSS px of the rendered image). Measured live: phones
// <=460 CSS px stay below the threshold, desktop >=768 CSS px stay above it.
const TILE_MOBILE_PX = {
  'bg-a': 73.88,
  telegram: 75.67,
  'gap-telegram': 4.555,
  channel: 92.98,
  'gap-channel': 4.555,
  discord: 57.44,
  'gap-discord': 73.88,
  'bg-b': 73.88
};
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
  const tg = name === 'telegram' || name === 'channel';
  if (tg) {
    return `<g transform="translate(-0.8 -1.9) scale(1.42)" opacity=".78"><use href="#sg-tg" fill="${T.iconShadow}"/></g><g transform="translate(-1.7 -3.9) scale(1.42)"><use href="#sg-tg" fill="${T.iconFill}" stroke="${T.iconStroke}" stroke-width=".5" paint-order="stroke fill"/></g>`;
  }
  return `<g transform="translate(2.76 3.66) scale(1.02)" opacity=".78"><use href="#sg-discord" fill="${T.iconShadow}"/></g><g transform="translate(1.76 1.76) scale(1.02)"><use href="#sg-discord" fill="${T.iconFill}" stroke="${T.iconStroke}" stroke-width=".5" paint-order="stroke fill"/></g>`;
}
function snowCapMarkup(T, x, w, i) {
  const y = PILL_Y;
  const p = (t) => x + w * t;
  const n = (v) => fnum(v, 2);
  // Slim snow blanket wrapping over the pill's top edge and shoulders.
  const crest = `M${n(x + 5)} ${n(y + 8)}`
    + `C${n(x + 3.6)} ${n(y + 4.6)} ${n(x + 7.6)} ${n(y + 1.8)} ${n(x + 14)} ${n(y + 1.0)}`
    + `C${n(x + 19)} ${n(y - 0.8)} ${n(x + 25)} ${n(y - 1.2)} ${n(x + 30)} ${n(y - 0.4)}`
    + `C${n(p(.24))} ${n(y - 2.8)} ${n(p(.31))} ${n(y - 3.2)} ${n(p(.36))} ${n(y - 1.4)}`
    + `C${n(p(.39))} ${n(y - 0.2)} ${n(p(.42))} ${n(y + 0.2)} ${n(p(.45))} ${n(y - 0.2)}`
    + `C${n(p(.48))} ${n(y - 2.6)} ${n(p(.55))} ${n(y - 3.4)} ${n(p(.60))} ${n(y - 1.6)}`
    + `C${n(p(.63))} ${n(y - 0.2)} ${n(p(.66))} ${n(y + 0.2)} ${n(p(.69))} ${n(y - 0.4)}`
    + `C${n(p(.72))} ${n(y - 2.2)} ${n(p(.79))} ${n(y - 2.4)} ${n(p(.84))} ${n(y - 0.8)}`
    + `C${n(x + w - 14)} ${n(y + 0.2)} ${n(x + w - 7.4)} ${n(y + 2.6)} ${n(x + w - 5)} ${n(y + 8)}`;
  const base = `C${n(x + w - 16)} ${n(y + 7.4)} ${n(p(.84))} ${n(y + 4.8)} ${n(p(.71))} ${n(y + 4.2)}`
    + `C${n(p(.60))} ${n(y + 5.0)} ${n(p(.50))} ${n(y + 4.0)} ${n(p(.39))} ${n(y + 4.4)}`
    + `C${n(p(.27))} ${n(y + 5.0)} ${n(x + 15)} ${n(y + 7.2)} ${n(x + 5)} ${n(y + 8)}`;
  const cap = `${crest}${base}Z`;
  const crumbs = [[x + 24, y + 5.6, .65], [x + w - 22, y + 5.5, .6]]
    .map(([cx, cy, r]) => `<circle cx="${n(cx)}" cy="${n(cy)}" r="${r}" fill="${T.snowTop}" opacity=".8"/>`)
    .join('');
  return `<g class="q-anim q-capgrow" style="--cd:${650 + i * 120}ms"><g><path d="${cap}" transform="translate(0 1.1)" fill="${T.snowShadow}" opacity=".45"/>`
    + `<path d="${cap}" fill="url(#s-snow)"/>`
    + `<path d="${crest}" fill="none" stroke="${T.snowEdge}" stroke-width=".7" opacity=".75" stroke-linecap="round"/>`
    + crumbs + `</g></g>`;
}
function defs(T, keys, social = null, withPills = false, decorSide = 'both') {
  const pillDefs = (withPills || social)
    ? `<linearGradient id="s-pill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.pillFillA}"/><stop offset="1" stop-color="${T.pillFillB}"/></linearGradient><linearGradient id="s-prim" x1="0" y1="0" x2="0.25" y2="1"><stop offset="0" stop-color="${T.pillRimA}"/><stop offset=".55" stop-color="${T.pillRimA}" stop-opacity=".32"/><stop offset="1" stop-color="${T.pillRimB}"/></linearGradient><linearGradient id="s-ptop" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${T.pillTop}" stop-opacity="0"/><stop offset=".5" stop-color="${T.pillTop}"/><stop offset="1" stop-color="${T.pillTop}" stop-opacity="0"/></linearGradient>${ICON_DEFS}`
    : '';
  return `<linearGradient id="s-bg" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${H}"><stop offset="0" stop-color="${T.bg0}"/><stop offset=".58" stop-color="${T.bg1}"/><stop offset="1" stop-color="${T.bg2}"/></linearGradient>
<radialGradient id="s-glow" gradientUnits="userSpaceOnUse" cx="420" cy="48" r="330"><stop offset="0" stop-color="${T.glowA}"/><stop offset=".62" stop-color="${T.glowB}"/><stop offset="1" stop-color="${T.glowB}" stop-opacity="0"/></radialGradient>
<radialGradient id="s-vign" gradientUnits="userSpaceOnUse" cx="420" cy="96" r="420"><stop offset=".55" stop-color="${T.vign}" stop-opacity="0"/><stop offset="1" stop-color="${T.vign}"/></radialGradient>
<linearGradient id="s-rim" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0.55" y2="1"><stop offset="0" stop-color="${T.rimA}"/><stop offset=".5" stop-color="${T.rimM}"/><stop offset="1" stop-color="${T.rimB}"/></linearGradient>
<linearGradient id="s-top" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="18"><stop offset="0" stop-color="${T.topBand}"/><stop offset="1" stop-color="${T.topBand}" stop-opacity="0"/></linearGradient>
<linearGradient id="s-left" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${T.side}"/><stop offset="1" stop-color="${T.side}" stop-opacity="0"/></linearGradient>
<linearGradient id="s-right" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="${T.side}"/><stop offset="1" stop-color="${T.side}" stop-opacity="0"/></linearGradient>
<linearGradient id="s-gloss" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.gloss}"/><stop offset=".65" stop-color="${T.gloss}" stop-opacity="0"/></linearGradient>
<radialGradient id="s-sheen" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${T.gloss}"/><stop offset=".55" stop-color="${T.gloss}" stop-opacity=".55"/><stop offset="1" stop-color="${T.gloss}" stop-opacity="0"/></radialGradient>
<linearGradient id="s-glint" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${T.glint}" stop-opacity="0"/><stop offset=".5" stop-color="${T.glint}"/><stop offset="1" stop-color="${T.glint}" stop-opacity="0"/></linearGradient>
<radialGradient id="s-bokeh" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${T.bokeh}"/><stop offset="1" stop-color="${T.bokeh}" stop-opacity="0"/></radialGradient>
<radialGradient id="s-rib1" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${T.rib1}"/><stop offset=".55" stop-color="${T.rib1}" stop-opacity=".55"/><stop offset="1" stop-color="${T.rib1}" stop-opacity="0"/></radialGradient>
<radialGradient id="s-rib2" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${T.rib2}"/><stop offset=".55" stop-color="${T.rib2}" stop-opacity=".55"/><stop offset="1" stop-color="${T.rib2}" stop-opacity="0"/></radialGradient>
<radialGradient id="s-pillgloss" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${T.pillGloss}"/><stop offset=".55" stop-color="${T.pillGloss}" stop-opacity=".6"/><stop offset="1" stop-color="${T.pillGloss}" stop-opacity="0"/></radialGradient>
<linearGradient id="s-snow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.snowTop}"/><stop offset="1" stop-color="${T.snowBot}"/></linearGradient>
${pillDefs}
<clipPath id="s-card"><rect x="0" y="0" width="${W}" height="${H}" rx="${RX}"/></clipPath>
<symbol id="s-crystal" viewBox="-8 -8 16 16"><g fill="none" stroke="currentColor" stroke-width="1.15" stroke-linecap="round"><path d="M0-7V7M-6.06-3.5L6.06 3.5M-6.06 3.5L6.06-3.5M0-3.4L-1.7-5.4M0-3.4L1.7-5.4M0 3.4L-1.7 5.4M0 3.4L1.7 5.4M-2.94-1.7L-5.3-2.1M-2.94 1.7L-5.3 2.1M2.94-1.7L5.3-2.1M2.94 1.7L5.3 2.1"/><circle r="1"/></g></symbol>
${(withPills ? SOCIALS : social ? [social] : []).map((q) => `<clipPath id="s-pc-${q.id}"><rect x="${q.x}" y="${PILL_Y}" width="${q.w}" height="${PH}" rx="${PR}"/></clipPath>`).join('')}
${decorSide ? decorDefs(T, decorSide) : ''}
${glyphDefsFor(keys)}`;
}

// ---- snow ----
function snowFallMarkup(T) {
  const layers = [
    ['a', .92, [[34, 12, 1.1], [118, 58, 1.4], [186, 31, .9], [264, 78, 1.3], [338, 17, 1.0], [412, 52, 1.5], [498, 24, .95], [586, 70, 1.2], [672, 38, 1.3], [748, 14, 1.0], [812, 62, 1.1], [16, 42, 1.0], [92, 90, 1.2], [154, 14, .9], [222, 62, 1.3], [294, 42, 1.0], [362, 80, 1.2], [434, 18, 1.1], [514, 68, 1.3], [598, 46, .95], [688, 80, 1.2], [774, 44, 1.0]]],
    ['b', .78, [[68, 44, 1.7], [152, 84, 1.5], [226, 22, 1.9], [306, 65, 1.4], [382, 88, 1.6], [456, 36, 1.8], [542, 76, 1.5], [624, 18, 1.7], [708, 56, 1.9], [778, 84, 1.5], [26, 86, 1.6], [106, 28, 1.8], [176, 52, 1.5], [254, 88, 1.7], [330, 30, 1.6], [404, 68, 1.9], [486, 46, 1.5], [568, 12, 1.8], [650, 62, 1.6], [730, 24, 1.7], [800, 60, 1.5]]],
    ['c', .55, [[52, 74, 2.4], [138, 20, 2.0], [248, 48, 2.6], [322, 8, 2.1], [438, 66, 2.3], [518, 40, 2.7], [604, 86, 2.0], [694, 30, 2.4], [764, 68, 2.2], [826, 22, 2.5], [14, 18, 2.2], [102, 60, 2.6], [182, 84, 2.1], [288, 70, 2.5], [374, 26, 2.3], [466, 88, 2.4], [556, 58, 2.2], [642, 34, 2.6], [736, 86, 2.1], [808, 46, 2.5]]],
  ];
  const crystals = [
    [26, 18, 11, 7.2, -0.4], [84, 62, 8, 9.4, -3.1], [140, 30, 13, 8.1, -5.6], [196, 74, 9, 10.2, -1.8], [252, 16, 11, 7.8, -6.8],
    [306, 58, 14, 8.8, -2.6], [362, 34, 8, 9.8, -4.4], [414, 78, 12, 7.5, -0.9], [470, 22, 10, 10.6, -6.1], [524, 64, 13, 8.3, -3.7],
    [580, 38, 9, 9.1, -7.5], [634, 76, 11, 7.4, -2.2], [688, 20, 14, 8.6, -5.0], [744, 60, 8, 9.9, -1.2], [796, 32, 12, 7.9, -6.4],
    [820, 80, 9, 10.8, -4.0], [56, 86, 10, 8.9, -7.9], [548, 8, 8, 9.6, -3.3],
  ];
  const cr = crystals.map(([x, y, size, d, dl]) => `<g transform="translate(${x} ${y})"><g class="q-anim q-crystal" style="--fd:${d}s;--dl:${dl}s"><use href="#s-crystal" x="${-size / 2}" y="${-size / 2}" width="${size}" height="${size}" color="${T.flake}" opacity=".82"/></g></g>`).join('');
  return layers
    .map(([name, op, flakes]) => {
      const id = `s-flake-${name}`;
      const circles = flakes.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('');
      return `<g class="q-anim q-snow q-snow-${name}" fill="${T.flake}" opacity="${op}"><g id="${id}">${circles}</g><use href="#${id}" y="${H}"/></g>`;
    })
    .join('') + `<g id="s-crystals">${cr}</g>`;
}

function snowLipMarkup(T) {
  const edge = 'M0 90.4C26 89.4 44 91 70 90.5C98 89.9 118 88.6 146 89.4C170 90.1 190 85.2 245 85.2C296 85.2 310 90.6 344 89.9C372 89.3 392 89.8 414 88C424 87 430 84.6 446 84.8C464 85 474 88.6 496 89.6C516 90.5 536 89.6 558 88.4C572 87.6 594 85.6 618 85.6C642 85.6 654 90 684 89.8C712 89.6 734 90.6 766 89.7C792 88.9 818 89.6 840 90';
  const d = `${edge}V96H0Z`;
  const dots = [[82, 89.4, 1.05], [168, 88.8, .95], [214, 87.1, .8], [292, 87, .85], [370, 89, .95], [462, 87.9, .8], [532, 88.8, .95], [584, 87.4, .8], [666, 89, .9], [744, 89.2, .95], [806, 89.2, .8]]
    .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${T.snowTop}" opacity=".86"/>`)
    .join('');
  return `<g class="q-anim q-driftgrow"><path d="${d}" fill="url(#s-snow)" opacity=".96"/><path d="${edge}" fill="none" stroke="${T.snowEdge}" stroke-width=".85" opacity=".7"/><g class="q-driftdots">${dots}</g></g>`;
}

function bgMarkup(T, decorSide = 'both') {
  const ferns = [
    [1, 50, 4, 36, 11, 1.15],
    [2, 4, 47, 26, 17, 1.0],
    [839, 48, 176, 36, 23, 1.15],
    [838, 4, 133, 27, 31, 1.0],
  ];
  const stars = [
    [64, 24, 6.5, 8, 3, 0.95],
    [772, 25, 5.5, 14, 7, 0.95],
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
<ellipse cx="168" cy="22" rx="230" ry="36" fill="url(#s-sheen)" opacity=".6" transform="rotate(-4 168 22)"/>
<ellipse cx="690" cy="76" rx="200" ry="32" fill="url(#s-sheen)" opacity=".45" transform="rotate(-4 690 76)"/>
<g class="q-anim q-rib q-rib1"><ellipse cx="300" cy="30" rx="300" ry="34" fill="url(#s-rib1)"/></g>
<g class="q-anim q-rib q-rib2"><ellipse cx="560" cy="66" rx="280" ry="30" fill="url(#s-rib2)"/></g>
${snowFallMarkup(T)}
<g class="q-anim q-drift">${[[142, 62, 15], [92, 26, 9], [704, 28, 11], [762, 66, 16], [186, 84, 7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#s-bokeh)"/>`).join('')}</g>
${ferns.map(([x, y, a, len, seed, w]) => fernSvg(fern(x, y, a, len, seed), T.fern, w)).join('')}
<path d="${speckPath}" fill="none" stroke="${T.speck}" stroke-width=".8" stroke-linecap="round" opacity=".38"/>
<g stroke="${T.star}" fill="none" stroke-width=".9" opacity=".55">${stars.map(([x, y, r, rot, seed, w]) => `<g transform="translate(${x} ${y}) scale(${w}) translate(${-x} ${-y})">${crystalStar(x, y, r, rot, seed)}</g>`).join('')}</g>
${decorSide ? decorMarkup(T, decorSide) : ''}
<g fill="${T.twinkle}"><path class="q-anim q-twinkle" style="--td:4.8s;--dl:0s" d="M114 18l1.2 3.8 3.8 1.2-3.8 1.2-1.2 3.8-1.2-3.8-3.8-1.2 3.8-1.2Z"/><path class="q-anim q-twinkle" style="--td:5.6s;--dl:-2s" d="M726 70l1 3.2 3.2 1-3.2 1-1 3.2-1-3.2-3.2-1 3.2-1Z"/></g>
<ellipse cx="420" cy="${H - 1}" rx="300" ry="18" fill="url(#s-vign)"/>`;
}

function rimMarkup(T) {
  return `<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="${RX - 0.75}" fill="none" stroke="url(#s-rim)" stroke-width="1.5"/>
<rect x="3" y="3" width="${W - 6}" height="${H - 6}" rx="${RX - 3}" fill="none" stroke="${T.inner}" stroke-width="1"/>
<path d="M30 2.4H${W - 30}" fill="none" stroke="url(#s-ptop)" stroke-width="1.6" opacity=".9"/>`;
}

function glintMarkup() {
  return `<g class="q-anim q-pglint" opacity="0"><rect x="-96" y="0" width="96" height="${H}" fill="url(#s-glint)" opacity=".12"/></g>`;
}

function pillSvg(T, s, i) {
  const { x, w } = s;
  const cx = x + PAD_L + ICON / 2;
  const cy = PILL_Y + PH / 2;
  const lx = x + PAD_L + ICON + MED_GAP;
  return `<g>
<rect x="${x + 1}" y="${PILL_Y + 3.5}" width="${w - 2}" height="${PH}" rx="${PR}" fill="${T.pillShadow}" opacity=".52"/>
<rect x="${x + 4}" y="${PILL_Y + 5.5}" width="${w - 8}" height="${PH - 3}" rx="${PR - 4}" fill="${T.pillShadow}" opacity=".18"/>
<rect x="${x}" y="${PILL_Y}" width="${w}" height="${PH}" rx="${PR}" fill="url(#s-pill)"/>
<g clip-path="url(#s-pc-${s.id})">
<ellipse cx="${x + w * 0.30}" cy="${PILL_Y + 9.5}" rx="${Math.round(w * 0.27)}" ry="9" fill="url(#s-pillgloss)" opacity=".95"/>
<ellipse cx="${cx + 2}" cy="${PILL_Y + 8.5}" rx="${Math.round(w * 0.3)}" ry="5.5" fill="${T.pillTop}" opacity=".18"/>
<path d="M${x + 24} ${PILL_Y + PH - 5}Q${x + w / 2} ${PILL_Y + PH - 1} ${x + w - 24} ${PILL_Y + PH - 5}" fill="none" stroke="${T.pillGloss2}" stroke-width="1.2" opacity=".7"/>
</g>
<rect x="${x + 0.75}" y="${PILL_Y + 0.75}" width="${w - 1.5}" height="${PH - 1.5}" rx="${PR - 0.75}" fill="none" stroke="url(#s-prim)" stroke-width="1.3"/>
<rect x="${x + 2.8}" y="${PILL_Y + 2.8}" width="${w - 5.6}" height="${PH - 5.6}" rx="${PR - 2.8}" fill="none" stroke="${T.pillInner}" stroke-width=".9"/>
<path d="M${x + 18} ${PILL_Y + 2.6}H${x + w - 18}" fill="none" stroke="url(#s-ptop)" stroke-width="1.4" opacity=".9"/>
${snowCapMarkup(T, x, w, i)}
<g class="q-anim q-medin" style="--d:${200 + i * 80}ms">
<g transform="translate(${cx} ${cy})"><g class="q-anim q-iconbob" style="--wd:${(2.6 + i * 0.45).toFixed(2)}s;--wl:${(-i * 0.6).toFixed(2)}s"><g transform="translate(-14 -14)">${iconMarkup(T, s.icon)}</g></g></g>
</g>
<g class="q-anim q-labelin" style="--d:${260 + i * 80}ms"><g transform="translate(${fnum(lx, 2)} ${fnum(PILL_Y + BASE, 2)}) scale(${LABEL_SIZE})" fill="${T.pillText}">${textUses(s.label, LABEL_SIZE, LABEL_TRACK)}</g></g>
</g>`;
}

function animatedPill(T, s, i) {
  const inner = `<g class="q-anim q-float" style="--fd:${(4.8 + i * 0.6).toFixed(1)}s;--fl:${(-i * 0.9).toFixed(1)}s">${pillSvg(T, s, i)}</g>`;
  const pop = `<g class="q-anim q-pop" style="--d:${60 + i * 80}ms">${inner}</g>`;
  return { pop, inner };
}

// ---- SVG builders ----
const css = (mobileW = 388) => `
.q-scene{animation:q-scenein 520ms ease both}
.q-pop{animation:q-pop 560ms cubic-bezier(.22,.8,.24,1) both;animation-delay:var(--d,0ms);transform-box:fill-box;transform-origin:center}
.q-medin{animation:q-medin 460ms cubic-bezier(.22,.8,.24,1) both;animation-delay:var(--d,0ms);transform-box:fill-box;transform-origin:center}
.q-labelin{animation:q-labelin 480ms cubic-bezier(.22,.8,.24,1) both;animation-delay:var(--d,0ms)}
.q-float{animation:q-float var(--fd,5s) ease-in-out var(--fl,0s) infinite alternate}
.q-drift{animation:q-drift var(--bd,18s) ease-in-out infinite alternate}
.q-twinkle{animation:q-twinkle var(--td,4.8s) ease-in-out var(--dl,0s) infinite alternate}
.q-pglint{animation:q-pglint 10s linear infinite}
.q-bg{animation:q-bgin 560ms cubic-bezier(.22,.8,.24,1) both;transform-box:fill-box;transform-origin:center}
.q-rib1{animation:q-rib1 16s ease-in-out infinite alternate}
.q-rib2{animation:q-rib2 20s ease-in-out infinite alternate}
.q-snow-a{animation:q-snow-a 8.5s linear infinite}
.q-snow-b{animation:q-snow-b 13s linear infinite}
.q-snow-c{animation:q-snow-a 20s linear infinite}
.q-crystal{animation:q-crystal var(--fd,8s) linear infinite;animation-delay:var(--dl,0s)}
.q-capgrow{animation:q-capgrow 5.6s cubic-bezier(.22,.8,.25,1) var(--cd,0ms) both;transform-box:fill-box;transform-origin:center bottom}
.q-driftgrow{animation:q-driftgrow 7s cubic-bezier(.22,.8,.25,1) .2s both;transform-box:fill-box;transform-origin:center bottom}
.q-driftdots{animation:q-driftdots 7s ease both}
.q-iconbob{animation:q-iconbob var(--wd,3.1s) ease-in-out var(--wl,0s) infinite alternate;transform-box:fill-box;transform-origin:center}
@keyframes q-scenein{from{opacity:0}to{opacity:1}}
@keyframes q-bgin{from{opacity:0;transform:scale(1.02)}to{opacity:1;transform:scale(1)}}
@keyframes q-rib1{from{transform:translate(-18px,2px)}to{transform:translate(20px,-4px)}}
@keyframes q-rib2{from{transform:translate(18px,3px)}to{transform:translate(-18px,-3px)}}
@keyframes q-snow-a{0%{transform:translate(0,-96px)}50%{transform:translate(4px,-48px)}100%{transform:translate(0,0)}}
@keyframes q-snow-b{0%{transform:translate(0,-96px)}50%{transform:translate(-4px,-48px)}100%{transform:translate(0,0)}}
@keyframes q-crystal{from{transform:translateY(-18px)}to{transform:translateY(114px)}}
@keyframes q-capgrow{0%{transform:scaleY(0);opacity:0}10%{opacity:1}100%{transform:scaleY(1);opacity:1}}
@keyframes q-driftgrow{0%{transform:scaleY(0);opacity:.4}12%{opacity:1}100%{transform:scaleY(1)}}
@keyframes q-driftdots{0%,35%{opacity:0}80%,100%{opacity:1}}
@keyframes q-iconbob{from{transform:translateY(-1.2px) rotate(-4deg)}to{transform:translateY(1.2px) rotate(4deg)}}
@keyframes q-pop{from{opacity:0;transform:translateY(10px) scale(.94)}to{opacity:1;transform:translateY(0) scale(1)}}
@keyframes q-medin{from{opacity:0;transform:scale(.55)}to{opacity:1;transform:scale(1)}}
@keyframes q-labelin{from{opacity:0;transform:translateX(-6px)}to{opacity:1;transform:translateX(0)}}
@keyframes q-float{from{transform:translateY(-2.2px)}to{transform:translateY(2.2px)}}
@keyframes q-drift{from{transform:translate(0,0)}to{transform:translate(12px,-7px)}}
@keyframes q-twinkle{from{opacity:.15}to{opacity:.9}}
@keyframes q-pglint{0%{transform:translateX(0);opacity:0}7%{opacity:.7}22%{transform:translateX(1100px);opacity:.7}31%,100%{transform:translateX(1100px);opacity:0}}
@media (max-width:${mobileW}px){.q-anim,[class^="q-"],[class*=" q-"]{animation-duration:0s!important;animation-delay:0s!important;animation-iteration-count:1!important;animation-fill-mode:none!important}}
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
${snowLipMarkup(T)}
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
  const decorSide = tile.kind === 'bg' && tile.x1 - tile.x0 >= 100 ? (tile.x0 < W / 2 ? 'left' : 'right') : null;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${FH}" viewBox="${tile.x0} 0 ${w} ${FH}"${label ? ` role="img" aria-label="${esc(label)}"` : ' aria-hidden="true"'}>
<defs><clipPath id="s-tile">${tileClip(tile)}</clipPath>${defs(T, social ? [social.label] : [], social, false, decorSide)}<style><![CDATA[${css(TILE_MOBILE_PX[tile.name] ?? 100)}]]></style></defs>
<g transform="translate(0 ${PAD_TOP})"><g clip-path="url(#s-tile)">
<g class="q-anim q-bg">${bgMarkup(T, decorSide)}</g>
${social ? `<g class="q-anim q-pop" style="--d:${60 + idx * 80}ms"><g class="q-anim q-float" style="--fd:${(4.8 + idx * 0.6).toFixed(1)}s;--fl:${(-idx * 0.9).toFixed(1)}s">${pillSvg(T, social, idx)}</g></g>` : ''}
${snowLipMarkup(T)}
${glintMarkup()}
${rimMarkup(T)}
</g></g>
</svg>`;
}

const TILE_VER = 'v17';

function readmeImg(name, pct, alt) {
  return `<picture><source media="(prefers-color-scheme: light)" srcset="assets/${name}-light-${TILE_VER}.svg"><img src="assets/${name}-dark-${TILE_VER}.svg" width="${pct}" align="top" alt="${esc(alt)}"></picture>`;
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
    writeFileSync(`${ROOT}assets/socials-${tile.name}-${key}-${TILE_VER}.svg`, compact(buildTile(T, tile)));
  }
}
const keep = new Set([
  'socials-dark.svg',
  'socials-light.svg',
  ...TILES.flatMap((t) => [`socials-${t.name}-dark-${TILE_VER}.svg`, `socials-${t.name}-light-${TILE_VER}.svg`])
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
