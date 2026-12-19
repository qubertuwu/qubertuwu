import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = "/home/qubert/Документы/Qubert-Portfolio/profile/";
const read = (p) => readFileSync(`${ROOT}${p}`, 'utf8');
const readJson = (p) => JSON.parse(read(p));
const compact = (svg) => svg.split(/(<style><!\[CDATA\[[\s\S]*?\]\]><\/style>)/).map((p) => (p.startsWith('<style>') ? p : p.replace(/\n/g, ''))).join('');

const TOKENS = readJson('data/tokens.json');
const SHAPES = readJson('data/text-shapes.json');
const COPY = readJson('data/banner-copy.json');
const C = TOKENS.colors;

const f = (v, d = 1) => {
  const s = Number(v).toFixed(d).replace(/0+$/, '').replace(/\.$/, '');
  return s === '-0' ? '0' : s;
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const rgbL = (hex, k) => {
  const n = parseInt(hex.replace('#', ''), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(k >= 0 ? v + (255 - v) * k : v * (1 + k)));
  return `rgb(${ch.join(',')})`;
};
const R = (hex, a = 1) => {
  const n = parseInt(hex.replace('#', ''), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};
const stops = (list) => list.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a !== undefined && a !== 1 ? ` stop-opacity="${a}"` : ''}/>`).join('');
const lin = (id, list, x1 = 0, y1 = 0, x2 = 1, y2 = 1) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops(list)}</linearGradient>`;
const rad = (id, list, cx = 0.5, cy = 0.5, r = 0.5) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops(list)}</radialGradient>`;
const bez = (P, t) => {
  const u = 1 - t; const [a, b, c, d] = P;
  const w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [a[0] * w[0] + b[0] * w[1] + c[0] * w[2] + d[0] * w[3], a[1] * w[0] + b[1] * w[1] + c[1] * w[2] + d[1] * w[3]];
};

// ---- shaped text ----
const TITLE = 'aboutTitle';
const LINES = ['aboutLine1', 'aboutLine2', 'aboutLine3'];
const GLYPHS = new Map();
const GLYPH_LIST = [];
function glyphId(font, d) {
  const key = `${font}|${d}`;
  let id = GLYPHS.get(key);
  if (!id) { id = `sg${GLYPH_LIST.length}`; GLYPHS.set(key, id); GLYPH_LIST.push({ id, d }); }
  return id;
}
for (const key of [TITLE, ...LINES]) {
  const c = COPY[key];
  for (const g of SHAPES[c.font].shapes[c.text].glyphs) if (g.d) glyphId(c.font, g.d);
}
function textUses(key, size, track = 0) {
  const c = COPY[key];
  const s = SHAPES[c.font].shapes[c.text];
  let out = '';
  for (const g of s.glyphs) if (g.d) out += `<use href="#${glyphId(c.font, g.d)}" transform="translate(${f(g.x + (g.c * track) / size, 4)} 0)"/>`;
  return out;
}
function glyphDefs() {
  return GLYPH_LIST.map((g) => `<path id="${g.id}" d="${g.d}"/>`).join('');
}
function textW(key, size, track = 0) {
  const c = COPY[key];
  const s = SHAPES[c.font].shapes[c.text];
  return s.width * size + (c.text.length - 1) * track;
}

// ---- theme palettes (hex only from tokens; all other tints as rgba) ----
function palette(mode) {
  const d = mode === 'dark';
  const rgb = R;
  return {
    dark: d,
    bg: d ? [[0, C['night-900']], [0.46, C['night-800']], [1, C['night-900']]]
          : [[0, C.snow], [0.48, C['ice-300'], 0.38], [1, C['ice-500'], 0.36]],
    aur1: d ? [[0, C['cyan-400'], 0.24], [0.42, C['cyan-400'], 0.08], [1, C['cyan-400'], 0]] : [[0, C.snow, 0.9], [0.42, C.snow, 0.35], [1, C.snow, 0]],
    aur2: [[0, C['ice-500'], d ? 0.2 : 0.24], [1, C['ice-500'], 0]],
    aur3: [[0, C['ice-300'], d ? 0.14 : 0.4], [1, C['ice-300'], 0]],
    aur4: [[0, C.gold, d ? 0.1 : 0.12], [1, C.gold, 0]],
    bokeh: [[0, C.snow, d ? 0.22 : 0.6], [1, C.snow, 0]],
    dot: d ? C.snow : 'rgba(255,255,255,.9)',
    dotDim: d ? 'rgba(242,251,255,.4)' : 'rgba(76,195,242,.4)',
    tw: d ? C['cyan-400'] : C['ice-500'],
    twGlow: [[0, d ? C['cyan-400'] : C['ice-500'], 0.42], [0.45, d ? C['cyan-400'] : C['ice-500'], 0.15], [1, d ? C['cyan-400'] : C['ice-500'], 0]],
    edge: d ? [[0, 'rgba(242,251,255,.62)'], [0.5, 'rgba(242,251,255,.14)'], [1, 'rgba(76,195,242,.4)']]
            : [[0, 'rgba(255,255,255,1)'], [0.5, 'rgba(18,28,51,.12)'], [1, 'rgba(18,28,51,.24)']],
    rule: d ? [[0, C['ice-300'], 0.5], [1, C['ice-300'], 0]] : [[0, C['ice-500'], 0.5], [1, C['ice-500'], 0]],
    sealA: d ? C.snow : C['night-800'],
    sealB: d ? C['ice-300'] : C['night-700'],
    sealCut: d ? C['night-900'] : C.snow,
    sealEdge: d ? 'rgba(76,195,242,.55)' : 'rgba(76,195,242,.5)',
    sealGlow: [[0, C['ice-500'], d ? 0.32 : 0.26], [1, C['ice-500'], 0]],
    title: d ? C.snow : C['night-900'],
    btnFill: d ? [[0, 'rgba(190,228,255,.26)'], [0.22, 'rgba(100,165,230,.16)'], [0.55, 'rgba(32,62,110,.58)'], [1, 'rgba(12,24,46,.88)']]
              : [[0, 'rgba(255,255,255,.98)'], [0.3, 'rgba(246,252,255,.93)'], [0.68, 'rgba(226,244,255,.88)'], [1, 'rgba(204,235,252,.82)']],
    rim: d ? [[0, 'rgba(242,251,255,.82)'], [0.2, 'rgba(200,236,255,.46)'], [0.46, 'rgba(76,195,242,.28)'], [0.72, 'rgba(76,195,242,.38)'], [1, 'rgba(165,228,255,.68)']]
            : [[0, 'rgba(255,255,255,1)'], [0.2, 'rgba(242,251,255,.9)'], [0.46, 'rgba(124,180,220,.42)'], [0.72, 'rgba(76,195,242,.42)'], [1, 'rgba(18,28,51,.22)']],
    sheenA: d ? [[0, 'rgba(242,251,255,.17)'], [0.62, 'rgba(242,251,255,.045)'], [1, 'rgba(242,251,255,0)']]
             : [[0, 'rgba(255,255,255,.9)'], [0.62, 'rgba(255,255,255,.2)'], [1, 'rgba(255,255,255,0)']],
    sheenB: d ? [[0, 'rgba(242,251,255,.08)'], [1, 'rgba(242,251,255,0)']] : [[0, 'rgba(255,255,255,.45)'], [1, 'rgba(255,255,255,0)']],
    iceRefl: [[0, C['ice-500'], d ? 0.18 : 0.16], [1, C['ice-500'], 0]],
    arcL: d ? [[0, 'rgba(242,251,255,.88)'], [1, 'rgba(242,251,255,0)']] : [[0, 'rgba(255,255,255,.98)'], [1, 'rgba(255,255,255,0)']],
    arcR: d ? [[0, 'rgba(242,251,255,0)'], [1, 'rgba(242,251,255,.88)']] : [[0, 'rgba(255,255,255,0)'], [1, 'rgba(255,255,255,.98)']],
    bot: [[0, C['ice-500'], 0], [0.5, C['ice-500'], d ? 0.55 : 0.42], [1, C['ice-500'], 0]],
    btnShadow: d ? 'rgba(0,0,0,.46)' : 'rgba(18,28,51,.16)',
    btnBotShadow: d ? 'rgba(4,8,18,.55)' : 'rgba(124,170,215,.32)',
    btnGlow: d ? 'rgba(34,211,238,.16)' : 'rgba(76,195,242,.14)',
    cap: [[0, 'rgba(242,251,255,.98)'], [0.5, 'rgba(242,251,255,.9)'], [1, 'rgba(196,230,250,.72)']],
    capShadow: d ? [[0, 'rgba(6,11,24,.55)'], [0.55, 'rgba(6,11,24,.25)'], [1, 'rgba(6,11,24,0)']] : [[0, 'rgba(18,28,51,.22)'], [0.55, 'rgba(18,28,51,.09)'], [1, 'rgba(18,28,51,0)']],
    capEdge: d ? 'rgba(165,228,255,.62)' : 'rgba(76,195,242,.45)',
    capHi: d ? 'rgba(255,255,255,.82)' : 'rgba(255,255,255,.95)',
    flake: d ? C.snow : C['ice-500'],
    flakeAlt: d ? C['ice-300'] : C.frost,
    text: d ? C.snow : C['night-900'],
    glint: [[0, 'rgba(242,251,255,0)'], [0.5, d ? 'rgba(242,251,255,.34)' : 'rgba(255,255,255,.6)'], [1, 'rgba(242,251,255,0)']],
    bank1: d ? [[0, C.snow, 0.98], [0.55, 'rgba(220,242,255,.94)'], [1, C['ice-300'], 0.72]] : [[0, C.snow, 1], [0.5, 'rgba(226,244,255,.98)'], [1, C['ice-500'], 0.42]],
    bank2: d ? [[0, C.snow, 1], [0.5, 'rgba(232,246,255,.98)'], [1, C['ice-500'], 0.62]] : [[0, C.snow, 1], [0.48, C.snow, 1], [1, C['ice-300'], 0.94]],
    bankEdge: d ? 'rgba(76,195,242,.62)' : 'rgba(76,195,242,.6)',
    bankShadow: d ? 'rgba(4,10,22,.42)' : 'rgba(40,110,160,.32)',
    bankHi: 'rgba(255,255,255,.9)',
    snowDot: d ? C.snow : C['ice-500'],
    plqFill: d ? [[0, 'rgba(190,228,255,.22)'], [0.2, 'rgba(120,180,235,.14)'], [0.52, 'rgba(40,72,120,.58)'], [0.78, 'rgba(16,30,56,.9)'], [1, 'rgba(8,14,28,.95)']]
              : [[0, 'rgba(255,255,255,.97)'], [0.3, 'rgba(246,252,255,.93)'], [0.62, 'rgba(228,245,255,.88)'], [1, 'rgba(206,236,253,.82)']],
    plqShadow: d ? 'rgba(0,0,0,.5)' : 'rgba(18,28,51,.15)',
    brick: d ? [[0, rgb('#93554A')], [0.52, rgb('#65373A')], [1, rgb('#382130')]] : [[0, rgb('#F1B29A')], [0.5, rgb('#D88D77')], [1, rgb('#B46256')]],
    mortar: d ? 'rgba(21,11,19,.38)' : 'rgba(255,255,255,.38)',
    brickHi: d ? 'rgba(255,217,182,.16)' : 'rgba(255,255,255,.28)',
    mantel: d ? [[0, rgb('#C08357')], [0.45, rgb('#8A553A')], [1, rgb('#482821')]] : [[0, rgb('#E4B488')], [0.45, rgb('#C28659')], [1, rgb('#8A5639')]],
    mantelHi: d ? 'rgba(255,221,182,.58)' : 'rgba(255,246,232,.82)',
    mantelDark: d ? 'rgba(18,9,13,.58)' : 'rgba(90,51,36,.42)',
    hearth: d ? [[0, rgb('#806777')], [0.48, rgb('#4C384B')], [1, rgb('#241825')]] : [[0, rgb('#F8EFEA')], [0.5, rgb('#D9C6C0')], [1, rgb('#AC8E88')]],
    hearthHi: d ? 'rgba(242,251,255,.36)' : 'rgba(255,255,255,.82)',
    firebox: d ? [[0, rgb('#0B050E')], [0.6, rgb('#190A11')], [1, rgb('#2B1115')]] : [[0, rgb('#180B12')], [0.58, rgb('#2A1218')], [1, rgb('#3B181A')]],
    fireboxEdge: d ? 'rgba(242,251,255,.16)' : 'rgba(255,255,255,.2)',
    flameO: [[0, C.gold], [0.38, C.carrot], [1, C.moroz]],
    flameM: [[0, rgb('#FFF4C2')], [0.46, C.gold], [1, C.carrot]],
    flameC: [[0, C.snow], [0.58, rgb('#FFF4C2')], [1, C.gold]],
    fireGlow: [[0, rgb('#FFB347'), d ? 0.62 : 0.55], [0.42, rgb('#FF8A3D'), d ? 0.3 : 0.26], [1, rgb('#FF7A2E'), 0]],
    log: d ? [[0, rgb('#C08357')], [0.45, rgb('#7D4A30')], [1, rgb('#3A2018')]] : [[0, rgb('#CE9468')], [0.45, rgb('#905D3E')], [1, rgb('#4B2B1D')]],
    cuff: [[0, C.snow], [0.65, C.snow], [1, rgb('#BCDCF3')]],
    stockA: [[0, rgb('#F47A4F')], [0.45, C.moroz], [1, rgb('#A83A1B')]],
    stockB: [[0, rgb('#8CE6F7')], [0.45, C['cyan-400']], [1, rgb('#0E83A0')]],
    candle: d ? [[0, rgb('#FFF8EA')], [0.55, rgb('#F7E3C4')], [1, rgb('#D7B890')]] : [[0, rgb('#FFFDF7')], [0.55, rgb('#FCEBD3')], [1, rgb('#E0C29D')]],
    gshadow: d ? [[0, C['night-900'], 0.55], [0.55, C['night-900'], 0.28], [1, C['night-900'], 0]] : [[0, C.frost, 0.38], [0.55, C.frost, 0.18], [1, C.frost, 0]],
    berry: [[0, rgb('#FF8E74')], [0.45, C.moroz], [1, rgb('#9C2E16')]],
    goldcap: [[0, rgb('#FFF4C8')], [0.5, C.gold], [1, rgb('#C98A12')]],
    wreath: d ? [[0, rgb('#4FA98B')], [0.55, rgb('#2E7F72')], [1, rgb('#1C5751')]] : [[0, rgb('#69C4A8')], [0.55, rgb('#3A9B7F')], [1, rgb('#1C5751')]],
    emb: [[0, C.snow], [0.5, C['ice-300']], [1, C['ice-500']]],
    ornG: [[0, rgb('#FFF8D8')], [0.36, rgb('#FFE07A')], [0.76, C.gold], [1, rgb('#B37A0E')]],
    ornI: [[0, rgb('#E6FAFF')], [0.36, rgb('#8CE6F7')], [0.76, C['ice-500']], [1, rgb('#0D5E7C')]],
    qring: C['night-900'],
    bulbGlow: [[0, rgb('#FFE9AA'), d ? 0.62 : 0.6], [0.4, C.gold, 0.26], [1, C.gold, 0]],
    bulbs: d ? [C.moroz, C.gold, C['ice-300'], C['cyan-400']] : [C.moroz, C.amber, C['ice-500'], C['cyan-400']],
    wire: d ? 'rgba(242,251,255,.55)' : 'rgba(18,28,51,.38)',
    anchor: d ? C.gold : C.amber,
    anchorHi: rgb('#FFF6D8'),
    dust: d ? 'rgba(242,251,255,.35)' : 'rgba(76,195,242,.42)',
    ink: d ? C['night-900'] : rgb('#5B2418'),
    sealHi: 'rgba(255,255,255,.82)',
    hiOp: d ? 0.14 : 0.28,
    mortar: d ? 'rgba(21,11,19,.38)' : 'rgba(255,255,255,.38)',
    mantelHi: d ? 'rgba(255,221,182,.58)' : 'rgba(255,246,232,.82)',
    mantelGroove: d ? 'rgba(74,42,19,.28)' : 'rgba(107,72,34,.28)',
    hearthHi: d ? 'rgba(242,251,255,.36)' : 'rgba(255,255,255,.82)',
    archHi: d ? 0.42 : 0.65,
    fireboxEdge: d ? 'rgba(242,251,255,.16)' : 'rgba(255,255,255,.2)',
    logEdge: d ? 'rgba(44,23,17,.55)' : 'rgba(75,43,29,.55)',
    logEnd: d ? rgb('#B07A57') : rgb('#D8A47A'),
    ember: 'rgba(255,138,61,.9)',
    emberHi: 'rgba(255,179,71,.95)',
    anchorEdge: rgb('#9C7010'),
    candleEdge: d ? 'rgba(155,123,88,.45)' : 'rgba(155,123,88,.45)',
    candleCore: rgb('#FFF8D8'),
    wreathHi: d ? 0.38 : 0.6,
    leaf1: d ? rgb('#4FA98B') : rgb('#59B89B'),
    leaf2: d ? rgb('#2E7F72') : rgb('#3A9B7F'),
    leaf1Hi: d ? rgb('#68BD9F') : rgb('#77CBAF'),
    leaf2Hi: d ? rgb('#4A9C8D') : rgb('#55B394'),
    leafStroke: d ? 'rgba(10,46,44,.55)' : 'rgba(18,72,60,.5)',
    midrib: d ? 'rgba(10,46,44,.45)' : 'rgba(18,72,60,.4)',
    embRim: d ? 'rgba(165,228,255,.7)' : 'rgba(76,195,242,.65)',
    qring: C['night-900'],
    ribbonRed: C.moroz,
    ribEdge: 'rgba(90,22,12,.35)',
    ribEdge2: 'rgba(90,22,12,.5)',
    knot: rgb('#FF8E5E'),
    giftEdge: 'rgba(60,24,16,.45)',
    giftTag: d ? rgb('#FFF4D6') : rgb('#FFFDF5'),
    gift1Rib: C.gold,
    gift2Rib: C.snow,
    gift3Rib: C.moroz,
    gift4Rib: C.gold,
    stockEdge: d ? 'rgba(91,36,24,.55)' : 'rgba(91,36,24,.45)',
    bulbCap: d ? 'rgba(242,251,255,.45)' : 'rgba(18,28,51,.4)',
    twMain: d ? C['cyan-400'] : C['ice-500'],
    dustHex: d ? C.snow : C['ice-500'],
    glintP: [[0, 'rgba(242,251,255,0)'], [0.5, d ? 'rgba(242,251,255,.24)' : 'rgba(255,255,255,.5)'], [1, 'rgba(242,251,255,0)']],
  };
}

// ---- defs + css ----
function flakeDef() {
  let d = '';
  for (let k = 0; k < 6; k++) {
    const a = (k * Math.PI) / 3, c = Math.cos(a), s = Math.sin(a);
    d += `M0 0L${f(5 * c)} ${f(5 * s)}`;
    const bx = 3.1 * c, by = 3.1 * s;
    for (const sg of [-1, 1]) {
      const ba = a + (sg * Math.PI) / 3;
      d += `M${f(bx)} ${f(by)}L${f(bx + 1.7 * Math.cos(ba))} ${f(by + 1.7 * Math.sin(ba))}`;
    }
  }
  return `<g id="q-flk" fill="none" stroke="currentColor" stroke-width=".95" stroke-linecap="round"><path d="${d}"/></g>`;
}

function defs(T) {
  const out = [];
  out.push(lin('q-bg', T.bg, 0, 0, 0, 1));
  out.push(rad('q-aur1', T.aur1, 0.18, 0.08, 0.62));
  out.push(rad('q-aur2', T.aur2, 0.86, 0.94, 0.6));
  out.push(rad('q-aur3', T.aur3, 0.52, 1, 0.5));
  out.push(rad('q-aur4', T.aur4, 0.68, 0.72, 0.34));
  out.push(rad('q-bokeh', T.bokeh));
  out.push(rad('q-twg', T.twGlow));
  out.push(lin('q-edge', T.edge, 0, 0, 0.35, 1));
  out.push(lin('q-rule', T.rule, 0, 0, 1, 0));
  out.push(lin('q-seal', [[0, T.sealA], [0.55, T.sealA], [1, T.sealB]], 0.2, 0, 0.8, 1));
  out.push(rad('q-sealglow', T.sealGlow));
  out.push(lin('q-rim', T.rim, 0, 0, 1, 1));
  out.push(lin('q-bfill', T.btnFill, 0, 0, 0.86, 1));
  out.push(lin('q-pfill', T.plqFill, 0.1, 0, 0.86, 1));
  out.push(lin('q-sheenA', T.sheenA, 0, 0, 1, 1));
  out.push(lin('q-sheenB', T.sheenB, 0, 0, 1, 1));
  out.push(lin('q-iceRefl', T.iceRefl, 1, 0.55, 0, 1));
  out.push(lin('q-arcL', T.arcL, 0, 0, 1, 0));
  out.push(lin('q-arcR', T.arcR, 0, 0, 1, 0));
  out.push(lin('q-bot', T.bot, 0, 0, 1, 0));
  out.push(lin('q-glint', T.glint, 0, 0, 1, 0));
  out.push(lin('q-cap', T.cap, 0, 0, 0, 1));
  out.push(lin('q-capsh', T.capShadow, 0, 0, 0, 1));
  out.push(lin('q-bank1', T.bank1, 0, 0, 0, 1));
  out.push(lin('q-bank2', T.bank2, 0, 0, 0, 1));
  out.push(lin('q-brick', T.brick, 0, 0, 0, 1));
  out.push(lin('q-mantel', T.mantel, 0, 0, 0, 1));
  out.push(lin('q-hearth', T.hearth, 0, 0, 0, 1));
  out.push(lin('q-firebox', T.firebox, 0, 0, 0, 1));
  out.push(lin('q-flO', T.flameO, 0, 1, 0, 0));
  out.push(lin('q-flM', T.flameM, 0, 1, 0, 0));
  out.push(lin('q-flC', T.flameC, 0, 1, 0, 0));
  out.push(rad('q-fglow', T.fireGlow, 0.5, 0.6, 0.5));
  out.push(lin('q-log', T.log, 0, 0, 0, 1));
  out.push(lin('q-cuff', T.cuff, 0, 0, 0, 1));
  out.push(lin('q-stockA', T.stockA, 0, 0, 1, 1));
  out.push(lin('q-stockB', T.stockB, 0, 0, 1, 1));
  out.push(lin('q-candle', T.candle, 0, 0, 1, 0));
  out.push(rad('q-gshadow', T.gshadow));
  out.push(rad('q-berry', T.berry, 0.35, 0.3, 0.72));
  out.push(lin('q-goldcap', T.goldcap, 0, 0, 0, 1));
  out.push(lin('q-wreath', T.wreath, 0, 0, 1, 1));
  out.push(rad('q-emb', T.emb, 0.34, 0.26, 0.84));
  out.push(rad('q-ornG', T.ornG, 0.36, 0.28, 0.78));
  out.push(rad('q-ornI', T.ornI, 0.36, 0.28, 0.78));
  out.push(rad('q-bglow', T.bulbGlow));
  T.bulbs.forEach((c, i) => {
    out.push(rad(`q-glow${i}`, [[0, c, T.dark ? 0.62 : 0.55], [0.42, c, T.dark ? 0.26 : 0.23], [1, c, 0]]));
    out.push(rad(`q-lamp${i}`, [[0, rgbL(c, 0.8)], [0.52, c], [1, rgbL(c, -0.4)]], 0.5, 0.34, 0.66));
  });
  out.push(rad('q-embDisc', [[0, C.snow], [0.36, C['ice-300']], [0.76, C['ice-500']], [1, rgbL(C['ice-500'], -0.5)]], 0.34, 0.26, 0.84));
  out.push(lin('q-glintP', T.glintP, 0, 0, 1, 0));
  out.push(`<clipPath id="q-chimclip"><rect x="103" y="56" width="82" height="42" rx="4"/></clipPath>`);
  out.push(`<clipPath id="q-bodyclip"><rect x="86" y="103" width="116" height="103" rx="5"/></clipPath>`);
  out.push(`<clipPath id="q-btnclip"><rect width="480" height="64" rx="22"/></clipPath>`);
  out.push(`<clipPath id="q-plqclip"><rect width="288" height="240" rx="28"/></clipPath>`);
  out.push(`<clipPath id="q-frameclip"><rect width="840" height="352" rx="28"/></clipPath>`);
  out.push(flakeDef());
  out.push(glyphDefs());
  return out.join('');
}

const CSS = `
.q-anim{will-change:auto}
.q-pop{transform-box:fill-box;transform-origin:center;animation:q-pop .7s cubic-bezier(.34,1.56,.64,1) both}
@keyframes q-pop{0%{opacity:0;transform:translateY(10px) scale(.96)}100%{opacity:1;transform:none}}
.q-tin{animation:q-tin .55s ease-out both}
@keyframes q-tin{0%{opacity:0;transform:translateY(5px)}100%{opacity:1;transform:none}}
.q-capfade{transform-box:fill-box;transform-origin:center;animation:q-capfade .75s cubic-bezier(.34,1.56,.64,1) both}
@keyframes q-capfade{0%{opacity:0;transform:translateY(-4px) scale(.7)}100%{opacity:1;transform:none}}
.q-tw{transform-box:fill-box;transform-origin:center;animation:q-tw 2.8s ease-in-out infinite}
@keyframes q-tw{0%,100%{opacity:.25;transform:scale(.7)}50%{opacity:1;transform:scale(1.15)}}
.q-glint{animation:q-glintx 6.6s cubic-bezier(.22,1,.36,1) infinite}
@keyframes q-glintx{0%{transform:translateX(-150px)}26%{transform:translateX(var(--gw,600px))}100%{transform:translateX(var(--gw,600px))}}
.q-bglow{transform-box:fill-box;transform-origin:center;animation:q-bglow 1.9s ease-in-out infinite}
@keyframes q-bglow{0%,100%{opacity:.4;transform:scale(.82)}50%{opacity:1;transform:scale(1.28)}}
.q-blink{transform-box:fill-box;transform-origin:center;animation:q-blink 2.6s ease-in-out infinite}
@keyframes q-blink{0%,100%{opacity:.95}50%{opacity:.55}}
.q-ignite{transform-box:fill-box;transform-origin:50% 100%;animation:q-ignite 1.3s cubic-bezier(.22,1,.36,1) .5s both}
@keyframes q-ignite{0%{opacity:0;transform:scale(.12) translateY(8px)}45%{opacity:1;transform:scale(1.08)}68%{transform:scale(.97)}100%{opacity:1;transform:scale(1)}}
.q-flick{transform-box:fill-box;transform-origin:50% 100%;animation:q-flick 1.1s ease-in-out infinite alternate}
@keyframes q-flick{0%{transform:scale(1,1) skewX(0deg)}25%{transform:scale(.96,1.08) skewX(-2deg)}55%{transform:scale(1.04,.93) skewX(1.5deg)}100%{transform:scale(.99,1.05) skewX(-1deg)}}
.q-fglow{transform-box:fill-box;transform-origin:50% 70%;animation:q-fglow 1.8s ease-in-out infinite alternate}
@keyframes q-fglow{0%{opacity:.72;transform:scale(.94)}100%{opacity:1;transform:scale(1.08)}}
.q-cflame{transform-box:fill-box;transform-origin:50% 100%;animation:q-cflame .8s ease-in-out infinite alternate}
@keyframes q-cflame{0%{transform:scaleY(1) skewX(0deg)}100%{transform:scaleY(1.14) skewX(3deg)}}
.q-ember{animation:q-ember 2.8s linear infinite}
@keyframes q-ember{0%{transform:translate(0,0);opacity:0}12%{opacity:.95}70%{opacity:.75}100%{transform:translate(-4px,-34px);opacity:0}}
.q-driftgrow{transform-box:fill-box;transform-origin:50% 100%;animation:q-driftgrow 1s cubic-bezier(.22,1,.36,1) both}
@keyframes q-driftgrow{0%{opacity:0;transform:translateY(14px) scaleY(.2)}60%{opacity:1;transform:translateY(-2px) scaleY(1.04)}100%{opacity:1;transform:none}}
.q-fall{transform-box:fill-box;transform-origin:0 0;animation:q-fall 13s linear infinite}
@keyframes q-fall{0%{transform:translate(-8px,-30px);opacity:0}10%{opacity:.9}50%{transform:translate(8px,170px)}90%{opacity:.8}100%{transform:translate(-5px,370px);opacity:0}}
.q-rot{transform-box:fill-box;transform-origin:center;animation:q-rot 26s linear infinite}
@keyframes q-rot{100%{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.q-anim,[class^="q-"],[class*=" q-"]{animation:none!important}}
`;

// ---- header, backdrop, buttons ----
const CAP_BTN = 'M0 7C0 3.2 5 1.2 13 .9C28-.1 46 .3 60 1.5C70 2.4 77 4.2 80 6.8C74 8.9 64 8.3 55 8.8C45 9.4 36 7.4 27 8.4C18 9.4 9 9 3 9.5C0 9.6-1 9 0 7Z';
const CAP_TL_R = 'M-2 15C-2 8 5 3 16 2C34 0 56 1 72 3C83 4 90 7 93 11C88 14 78 13 70 14C58 16 46 13 34 15C23 16 13 16 7 17C3 18 0 18-2 15Z';

function backdrop(T) {
  let seed = 19;
  const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  let dots = '', flakes = '';
  for (let i = 0; i < 30; i++) {
    const x = f(rnd() * 836 + 2), y = f(rnd() * 342 + 4), r = f(rnd() * 1.3 + 0.7, 2), o = f(rnd() * 0.55 + 0.2, 2);
    dots += `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 3 ? T.dot : T.dotDim}" opacity="${o}"/>`;
  }
  const bokeh = [[34, 326, 24], [512, 322, 16], [822, 306, 20], [16, 58, 13], [826, 52, 15]];
  for (const [x, y, r] of bokeh) flakes += `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#q-bokeh)"/>`;
  const stars = [[18, 112, 3.6], [822, 118, 3.2], [500, 320, 3.0], [141, 338, 2.6], [702, 26, 2.4]];
  let tw = '';
  stars.forEach(([x, y, s], i) => {
    tw += `<g transform="translate(${x} ${y})"><circle r="${f(s * 2.6, 1)}" fill="url(#q-twg)"/><path class="q-anim q-tw" style="animation-delay:${f(-i * 0.6, 1)}s" d="M0-${s}Q.4-.4 ${s} 0Q.4.4 0 ${s}Q-.4.4-${s} 0Q-.4-.4 0-${s}Z" fill="${T.tw}"/></g>`;
  });
  return `<g id="q-backdrop"><rect width="840" height="352" fill="url(#q-bg)"/><rect width="840" height="352" fill="url(#q-aur1)"/><rect width="840" height="352" fill="url(#q-aur2)"/><rect width="840" height="352" fill="url(#q-aur3)"/><rect width="840" height="352" fill="url(#q-aur4)"/>${flakes}<g id="q-snow-dots">${dots}</g>${tw}</g>`;
}

function header(T) {
  let petals = '';
  for (let k = 0; k < 12; k++) {
    const a = (k * Math.PI) / 6;
    petals += `<circle cx="${f(42 + Math.cos(a) * 11.2)}" cy="${f(32 + Math.sin(a) * 11.2)}" r="6.2"/>`;
  }
  const flame = 'M42 23.2C45 27 48.2 28.6 46.6 34.2C46 37.2 44.1 39.6 42 39.6C39.9 39.6 38 37.2 37.4 34.2C36.7 31.6 38.5 29.8 39.2 27.6C40.6 28.8 41.3 28 42 23.2Z';
  const base = 32 + 0.35 * 26;
  return `<g id="q-heading">
<circle cx="42" cy="32" r="29" fill="url(#q-sealglow)"/>
<g class="q-anim q-pop" style="animation-delay:40ms">
<g fill="url(#q-seal)">${petals}<circle cx="42" cy="32" r="14.2"/></g>
<circle cx="42" cy="32" r="13.4" fill="none" stroke="${T.sealEdge}" stroke-width="1"/>
<path d="${flame}" fill="${T.sealCut}"/>
<path d="M38 32.4C38.4 30.6 39.4 29.2 41 28.2" fill="none" stroke="${T.sealHi}" stroke-width="1.1" stroke-linecap="round" opacity=".75"/>
</g>
<g transform="translate(68 ${f(base, 2)}) scale(26)"><g class="q-anim q-tin" style="animation-delay:120ms" fill="${T.title}">${textUses(TITLE, 26)}</g></g>
<path d="M198 32H812" fill="none" stroke="url(#q-rule)" stroke-width="1" stroke-linecap="round"/>
<circle cx="198" cy="32" r="2.2" fill="${T.tw}" opacity=".8"/>
<g transform="translate(816 32)"><path class="q-anim q-tw" style="animation-delay:-.3s" d="M0-3.6Q.4-.4 3.6 0Q.4.4 0 3.6Q-.4.4-3.6 0Q-.4-.4 0-3.6Z" fill="${T.tw}"/></g>
</g>`;
}

function button(T, i, key, size, track = 0) {
  const y = [98, 176, 254][i];
  const w = textW(key, size, track);
  const tx = (480 - w) / 2;
  const base = 32 + 0.35 * size;
  const arcTop = T.dark ? 'rgba(242,251,255,.78)' : 'rgba(255,255,255,.98)';
  const arcBot = T.dark ? 'rgba(76,195,242,.5)' : 'rgba(76,195,242,.35)';
  return `<g transform="translate(24 ${y})"><g class="q-anim q-pop" style="animation-delay:${80 + i * 90}ms">
<rect y="5" width="480" height="64" rx="22" fill="${T.btnShadow}" opacity=".55"/>
<rect width="480" height="64" rx="22" fill="url(#q-bfill)"/>
<rect x=".6" y=".6" width="478.8" height="62.8" rx="21.5" fill="none" stroke="url(#q-rim)" stroke-width="1.2"/>
<g clip-path="url(#q-btnclip)">
<path d="M0 25L150 0H232L0 57Z" fill="url(#q-sheenA)"/>
<path d="M0 58L312 0H342L0 63Z" fill="url(#q-sheenB)"/>
<path d="M358 64L480 12V64Z" fill="url(#q-iceRefl)"/>
<path d="M10 64C16 57 28 55 42 57C50 58 56 61 62 64Z" fill="url(#q-cap)" opacity=".92"/>
<path d="M0 56C70 64 160 64 240 62C330 60 410 63 480 55V64H0Z" fill="${T.btnBotShadow}" opacity=".4"/>
</g>
<path d="M26 2.2H154" fill="none" stroke="${arcTop}" stroke-width="1.4" stroke-linecap="round"/>
<path d="M326 2.2H454" fill="none" stroke="${arcTop}" stroke-width="1.4" stroke-linecap="round"/>
<path d="M42 61.8H438" fill="none" stroke="${arcBot}" stroke-width="1.2" stroke-linecap="round"/>
<g transform="translate(391 -1) scale(.6)">
<path d="${CAP_BTN}" transform="translate(0 2)" fill="url(#q-capsh)" opacity=".8"/>
<path class="q-anim q-capfade" style="animation-delay:${380 + i * 90}ms" d="${CAP_BTN}" fill="url(#q-cap)" stroke="${T.capEdge}" stroke-width="1.2"/>
<path d="M12 4.6C26 1.8 46 1.8 62 3.4" fill="none" stroke="${T.capHi}" stroke-width="1.5" stroke-linecap="round" opacity=".82"/>
</g>
<use href="#q-flk" transform="translate(30 32)" color="${T.flake}" opacity=".82"/>
<circle cx="452" cy="32" r="9" fill="url(#q-twg)"/>
<g transform="translate(452 32)"><path class="q-anim q-tw" style="animation-delay:${f(i * 0.5, 1)}s" d="M0-4.2Q.4-.4 4.2 0Q.4.4 0 4.2Q-.4.4-4.2 0Q-.4-.4 0-4.2Z" fill="${T.tw}"/></g>
<g clip-path="url(#q-btnclip)"><g class="q-anim q-glint" style="animation-delay:${f(-i * 2.2, 1)}s"><rect x="-40" y="0" width="120" height="64" fill="url(#q-glint)" transform="skewX(-22)"/></g></g>
<g transform="translate(${f(tx, 2)} ${f(base, 2)}) scale(${size})"><g class="q-anim q-tin" style="animation-delay:${220 + i * 100}ms" fill="${T.text}">${textUses(key, size, track)}</g></g>
</g></g>`;
}

// ---- right plaque art ----
function brickD(x, y, w, h, row = 11, col = 18) {
  let d = '', yy = y + row, r = 0;
  while (yy < y + h) {
    d += `M${x} ${f(yy, 1)}H${x + w}`;
    let xx = x + (r % 2 ? col / 2 : 0);
    while (xx < x + w) { if (xx > x) d += `M${f(xx, 1)} ${f(yy - row, 1)}V${f(yy, 1)}`; xx += col; }
    yy += row; r++;
  }
  return d;
}

function garland(T) {
  const P = [[26, 12], [98, 40], [190, 40], [262, 12]];
  const ts = [0.14, 0.28, 0.42, 0.57, 0.72, 0.87];
  let wire = `<path d="M26 12C98 40 190 40 262 12" fill="none" stroke="${T.wire}" stroke-width="1.5" stroke-linecap="round"/>`;
  for (const [ax, ay] of [P[0], P[3]]) wire += `<circle cx="${ax}" cy="${ay}" r="2.9" fill="${T.anchor}"/><circle cx="${f(ax - 0.8)}" cy="${f(ay - 0.9)}" r="1.05" fill="${T.anchorHi}"/>`;
  let bulbs = '';
  ts.forEach((t, i) => {
    const [x, y] = bez(P, t), k = i % 4;
    const dl = f(i * 0.32, 1), dl2 = f(-i * 0.27, 1);
    bulbs += `<g transform="translate(${f(x, 1)} ${f(y, 1)})"><g class="q-anim q-bglow" style="animation-delay:${dl}s"><circle cy="7" r="16" fill="url(#q-glow${k})"/></g><rect x="-2.8" y="-.9" width="5.6" height="3.8" rx="1.1" fill="${T.bulbCap}"/><g class="q-anim q-blink" style="animation-delay:${dl2}s"><ellipse cy="6.8" rx="3.6" ry="5.1" fill="url(#q-lamp${k})"/><ellipse x="-1.1" cy="5" rx="1.05" ry="1.6" fill="rgba(255,255,255,.9)"/></g></g>`;
  });
  return { wire, bulbs };
}

function ornament(T, cx, cy, r, att, grad) {
  const top = cy - r - 11.4;
  return `<path d="M${f(att[0], 1)} ${f(att[1], 1)}L${cx} ${f(top, 1)}" fill="none" stroke="${T.wire}" stroke-width="1.1" stroke-linecap="round"/><circle cx="${cx}" cy="${f(top - 2.4, 1)}" r="2.4" fill="none" stroke="${T.anchor}" stroke-width="1.5"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#q-${grad})"/><ellipse cx="${f(cx - r * 0.1, 1)}" cy="${f(cy + r * 0.62, 1)}" rx="${f(r * 0.5, 1)}" ry="${f(r * 0.16, 1)}" fill="rgba(255,255,255,.16)"/><ellipse cx="${f(cx - r * 0.36, 1)}" cy="${f(cy - r * 0.4, 1)}" rx="${f(r * 0.2, 1)}" ry="${f(r * 0.36, 1)}" transform="rotate(-28 ${f(cx - r * 0.36, 1)} ${f(cy - r * 0.4, 1)})" fill="rgba(255,255,255,.84)"/><circle cx="${f(cx - r * 0.1, 1)}" cy="${f(cy - r * 0.62, 1)}" r="${f(r * 0.085, 1)}" fill="rgba(255,255,255,.74)"/><path d="M${f(cx - r * 0.94, 1)} ${f(cy - r * 0.34, 1)}A${r} ${r} 0 0 1 ${f(cx - r * 0.14, 1)} ${f(cy - r * 0.99, 1)}" fill="none" stroke="rgba(255,255,255,.9)" stroke-width="${f(r * 0.2, 1)}" stroke-linecap="round"/><rect x="${cx - 4.2}" y="${f(cy - r - 5.5, 1)}" width="8.4" height="6.2" rx="1.8" fill="url(#q-goldcap)"/><rect x="${cx - 2.9}" y="${f(cy - r - 4.5, 1)}" width="1.5" height="4.4" rx=".7" fill="rgba(255,255,255,.55)"/>`;
}

const LEAF = 'M0 0C3-9 11-12 17-9.5C21-12.5 29-12 37-3C39-1.5 39 1.5 37 3C29 12 21 12.5 17 9.5C11 12 3 9 0 0Z';
function holly(T, bx, by, leaves, berries) {
  let g = '';
  for (const [ang, sc] of leaves) {
    g += `<g transform="translate(${bx} ${by}) rotate(${ang}) scale(${sc})"><path d="${LEAF}" fill="${T.leaf1}" stroke="${T.leafStroke}" stroke-width="${f(1.1 / sc, 2)}"/><path d="M3 0L32 0" fill="none" stroke="${T.midrib}" stroke-width="1.1" stroke-linecap="round"/><path d="M4-3C10-10 20-11 31-6.5" fill="none" stroke="${T.leafStroke}" stroke-width="1.2" stroke-linecap="round" opacity=".85"/></g>`;
  }
  for (const [dx, dy, r] of berries) g += `<circle cx="${f(bx + dx, 1)}" cy="${f(by + dy, 1)}" r="${r}" fill="url(#q-berry)"/><circle cx="${f(bx + dx - 0.38 * r, 1)}" cy="${f(by + dy - 0.4 * r, 1)}" r="${f(0.28 * r, 1)}" fill="rgba(255,255,255,.8)"/>`;
  return g;
}

function gift(T, x, y, w, h, grad, ribbon, dots, note) {
  const cx = x + w / 2, lidH = Math.max(5.5, h * 0.22);
  let g = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3.2" fill="url(#q-${grad})" stroke="${T.giftEdge}" stroke-width=".7"/><rect x="${x - 1.5}" y="${y}" width="${w + 3}" height="${f(lidH, 1)}" rx="2.6" fill="url(#q-${grad})" stroke="${T.giftEdge}" stroke-width=".7"/><rect x="${x - 0.5}" y="${y + 1.2}" width="${w + 1}" height="2.2" rx="1.1" fill="rgba(255,255,255,.24)"/>`;
  if (dots) for (const dx of [-w * 0.28, -w * 0.17, w * 0.17, w * 0.28]) g += `<circle cx="${f(cx + dx, 1)}" cy="${f(y + h * 0.62, 1)}" r="1.35" fill="rgba(255,255,255,.42)"/><circle cx="${f(cx + dx * 0.8, 1)}" cy="${f(y + h * 0.42, 1)}" r="1.05" fill="rgba(255,255,255,.34)"/>`;
  g += `<rect x="${f(cx - 2.2, 1)}" y="${y}" width="4.4" height="${h}" fill="${ribbon}" stroke="${T.ribEdge}" stroke-width=".4"/><rect x="${x}" y="${f(y + h * 0.44, 1)}" width="${w}" height="4.2" fill="${ribbon}" stroke="${T.ribEdge}" stroke-width=".4"/><path d="M${f(cx, 1)} ${y + 1.5}C${cx - 12} ${y - 8.5} ${cx - 15.5} ${y + 2} ${cx - 1} ${y + 3.3}ZM${f(cx, 1)} ${y + 1.5}C${cx + 12} ${y - 8.5} ${cx + 15.5} ${y + 2} ${cx + 1} ${y + 3.3}Z" fill="${ribbon}" stroke="${T.ribEdge2}" stroke-width=".5" stroke-linejoin="round"/><circle cx="${f(cx, 1)}" cy="${y + 2.4}" r="2.7" fill="${T.knot}" stroke="${T.ribEdge2}" stroke-width=".5"/>`;
  if (note) g += `<g transform="rotate(13 ${x + w - 7} ${y + 14})"><rect x="${f(x + w - 10.5, 1)}" y="${y + 10}" width="8" height="10.5" rx="1.6" fill="${T.giftTag}" stroke="${T.giftEdge}" stroke-width=".5"/><circle cx="${f(x + w - 6.5, 1)}" cy="${y + 12}" r="1" fill="${T.ribbonRed}"/><path d="M${f(x + w - 9, 1)} ${y + 15}H${f(x + w - 4, 1)}M${f(x + w - 9, 1)} ${y + 17}H${f(x + w - 5, 1)}" stroke="${T.ribEdge}" stroke-width=".8" stroke-linecap="round"/></g>`;
  return g;
}

function stocking(T, mirror, grad) {
  const d = 'M92 108H110V128C110 133 107 136 102 136H85C79 136 76 131 79 127C81 124.8 84 124.5 88 124.5H92Z';
  let g = `<path d="${d}" fill="url(#q-${grad})" stroke="${T.stockEdge}" stroke-width=".7"/><path d="M101 109V126" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="1.4" stroke-linecap="round"/><path d="M90 125C84 124.5 79.5 128 80.5 132.5C84 135.5 90 134.5 93 131Z" fill="${T.gold}"/><path d="M110 127C106 129 104 132.5 104 136C107.5 134.5 109.5 131 110 127Z" fill="${T.gold}"/><use href="#q-flk" transform="translate(101 116.5) scale(.66)" color="${T.capHi}" opacity=".86"/><rect x="87.5" y="102.6" width="27" height="7.8" rx="3" fill="url(#q-cuff)" stroke="${T.capEdge}" stroke-width=".7"/><path d="M91 105.6H111" stroke="rgba(255,255,255,.8)" stroke-width="1.4" stroke-linecap="round"/><path d="M91 102.8C91 99.8 96 99.8 96 102.8" fill="none" stroke="${T.anchor}" stroke-width="1.5" stroke-linecap="round"/>`;
  return mirror ? `<g transform="translate(288 0) scale(-1 1)">${g}</g>` : g;
}

function fireplace(T) {
  let g = `<ellipse cx="144" cy="218" rx="72" ry="7" fill="url(#q-gshadow)"/><ellipse cx="70" cy="227" rx="38" ry="4.5" fill="url(#q-gshadow)"/><ellipse cx="236" cy="227" rx="35" ry="4.5" fill="url(#q-gshadow)"/>`;
  // chimney
  g += `<rect x="103" y="56" width="82" height="42" rx="4" fill="url(#q-brick)" stroke="${T.capEdge}" stroke-width=".7"/><path d="${brickD(103, 56, 82, 42)}" fill="none" stroke="${T.mortar}" stroke-width=".8" clip-path="url(#q-chimclip)"/><rect x="105.5" y="59" width="2.2" height="36" rx="1.1" fill="rgba(255,255,255,${T.hiOp})"/>`;
  // body
  g += `<rect x="86" y="103" width="116" height="103" rx="5" fill="url(#q-brick)" stroke="${T.capEdge}" stroke-width=".7"/><path d="${brickD(86, 103, 116, 103)}" fill="none" stroke="${T.mortar}" stroke-width=".8" clip-path="url(#q-bodyclip)"/><rect x="88.5" y="106" width="2.4" height="94" rx="1.2" fill="rgba(255,255,255,${f(T.hiOp - 0.01, 2)})"/><rect x="197" y="106" width="2" height="94" rx="1" fill="${T.mantelDark}" opacity=".28"/>`;
  // mantel
  g += `<rect x="74" y="103" width="140" height="7" rx="3.5" fill="${T.mantelDark}" opacity=".3"/><rect x="63" y="91.5" width="162" height="11.5" rx="4.6" fill="url(#q-mantel)" stroke="${T.capEdge}" stroke-width=".8"/><path d="M71 94.2H217" fill="none" stroke="${T.mantelHi}" stroke-width="1.5" stroke-linecap="round"/><path d="M82 98.2H206" fill="none" stroke="${T.mantelGroove}" stroke-width="1" stroke-linecap="round"/><rect x="67" y="100.5" width="154" height="1.6" rx=".8" fill="${T.mantelDark}" opacity=".35"/>`;
  // arch + firebox
  g += `<path d="M104 206L104 151C104 126 121 112 144 112C167 112 184 126 184 151L184 206Z" fill="url(#q-hearth)" stroke="${T.hearthHi}" stroke-width="1.2"/><path d="M110 150C110 130 124 118 144 118" fill="none" stroke="rgba(255,255,255,${T.archHi})" stroke-width="1.4" stroke-linecap="round"/><path d="M114 204L114 151C114 132 127 121 144 121C161 121 174 132 174 151L174 204Z" fill="url(#q-firebox)" stroke="${T.fireboxEdge}" stroke-width="1"/>`;
  // hearth
  g += `<rect x="76" y="203.5" width="136" height="12" rx="4.2" fill="url(#q-hearth)" stroke="${T.hearthHi}" stroke-width=".9" stroke-opacity=".75"/><path d="M84 206H204" fill="none" stroke="${T.hearthHi}" stroke-width="1.3" stroke-linecap="round"/><rect x="84" y="212.2" width="120" height="1.5" rx=".75" fill="${T.mantelDark}" opacity=".25"/>`;
  // logs
  g += `<g stroke="${T.logEdge}" stroke-width=".6"><rect x="122" y="191" width="43" height="7" rx="3.5" fill="url(#q-log)"/><rect x="128" y="197" width="39" height="7.2" rx="3.6" fill="url(#q-log)" transform="rotate(-2 147.5 200.6)"/></g><circle cx="162" cy="194.5" r="3.1" fill="${T.logEnd}" stroke="${T.logEdge}" stroke-width=".5"/><circle cx="131.5" cy="200.6" r="3.1" fill="${T.logEnd}" stroke="${T.logEdge}" stroke-width=".5"/><ellipse cx="144" cy="201" rx="17" ry="2.4" fill="${T.ember}" opacity=".32"/>`;
  // fire: glow + 5 flame groups; ignition one-shot then flicker loops
  const flames = [
    ['q-flick', 0, 'q-fglow', 0, `<ellipse cx="144" cy="176" rx="37" ry="32" fill="url(#q-flameGlow)"/>`],
    ['q-flick', -0.12, 'q-ignite', 0.55, `<path d="M132 199C124.5 194.5 124 186.5 128 179C130.2 183.2 133.2 183 134.2 177C137.2 184 139.4 190.5 137 195C139 198 136.2 199.6 132 199Z" fill="url(#q-flO)" opacity=".92"/>`],
    ['q-flick', -0.34, 'q-ignite', 0.62, `<path d="M156 199C151 194.5 151.2 187.5 154.2 181.5C156.2 185.2 158.2 183.2 159.2 177.4C163 183.4 164 190 161 194.2C163 197.6 160.2 199.6 156 199Z" fill="url(#q-flO)" opacity=".92"/>`],
    ['q-flick', -0.5, 'q-ignite', 0.38, `<path d="M144 199.5C130.5 191 127.5 177 133.8 163.5C137 170 141 170.4 141.2 159.5C146.2 165 148 157.5 149.2 148.5C155.2 161 160.5 172 158.2 182C164.2 174.5 164.2 166 164.2 166C170 178.5 163.8 193.5 144 199.5Z" fill="url(#q-flO)"/>`],
    ['q-flick', -0.22, 'q-ignite', 0.46, `<path d="M144 198.5C135 192.5 133.8 181 138.2 171.2C141 175.2 143.2 172.3 145 164.8C149.5 172 153 179 152.2 185.2C156.2 180 157.2 176 157.2 176C161.2 184 157.2 194 144 198.5Z" fill="url(#q-flM)"/>`],
    ['q-flick', -0.72, 'q-ignite', 0.5, `<path d="M144 197.5C139 193.4 138.8 186.4 142.2 180.2C143.6 183.2 145.2 181.2 146.2 175.2C149.2 181 152 186.2 150.2 190.2C153 187.2 154 184.2 154 184.2C156.2 189.2 153.2 195.2 144 197.5Z" fill="url(#q-flC)"/>`],
  ];
  g += `<g class="q-anim">`;
  // glow ellipse animated on inner group to avoid transform conflict with ignite of flames
  g += `<g class="q-anim q-fglow"><ellipse cx="144" cy="176" rx="37" ry="32" fill="url(#q-flameGlow)"/></g>`;
  flames.slice(1).forEach(([, fdelay, , idelay, shape], i) => {
    g += `<g class="q-anim q-ignite" style="animation-delay:${idelay}s"><g class="q-anim q-flick" style="animation-delay:${fdelay}s">${shape}</g></g>`;
  });
  const embers = [[126, 171, 1.35], [163, 166, 1.5], [134, 154, 1.15], [155, 150, 1.3], [168, 181, 1.1], [121, 157, 1.05], [146, 138, 1]];
  embers.forEach(([ex, ey, er], i) => {
    g += `<circle class="q-anim q-ember" style="animation-delay:${f(-i * 0.4, 1)}s;animation-duration:${f(2.4 + (i % 3) * 0.35, 2)}s" cx="${ex}" cy="${ey}" r="${er}" fill="${i % 2 ? T.emberHi : T.gold}"/>`;
  });
  g += '</g>';
  // candles
  for (const cx of [72, 216]) {
    g += `<ellipse cx="${cx}" cy="91.6" rx="6.4" ry="1.9" fill="${T.anchor}" stroke="${T.anchorEdge}" stroke-width=".5"/><rect x="${cx - 2.6}" y="78.5" width="5.2" height="12.8" rx="2.2" fill="url(#q-candle)" stroke="${T.candleEdge}" stroke-width=".5"/><path d="M${cx - 1.2} 81C${cx - 2.4} 84 ${cx - 0.8} 84.6 ${cx - 1.6} 87" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.1" stroke-linecap="round"/><g class="q-anim q-cflame" style="animation-delay:${cx === 72 ? -0.2 : -0.55}s"><path d="M${cx} 78.2C${cx - 2.9} 75.3 ${cx - 1.6} 72.3 ${cx} 70.2C${cx + 1.6} 72.3 ${cx + 2.9} 75.3 ${cx} 78.2Z" fill="url(#q-flM)" stroke="${T.gold}" stroke-width=".4"/><path d="M${cx} 77.2C${cx - 1.1} 75.4 ${cx - 0.6} 73.8 ${cx} 72.6C${cx + 0.6} 73.8 ${cx + 1.1} 75.4 ${cx} 77.2Z" fill="${T.candleCore}"/></g>`;
  }
  // wreath
  g += `<circle cx="144" cy="71" r="12.6" fill="none" stroke="url(#q-wreath)" stroke-width="6.8"/><path d="M133.8 64.5A12.6 12.6 0 0 1 147.2 58.8" fill="none" stroke="rgba(255,255,255,${T.wreathHi})" stroke-width="1.25" stroke-linecap="round"/>`;
  for (let i = 0; i < 12; i++) g += `<ellipse cx="144" cy="58" rx="5.3" ry="2.65" transform="rotate(${i * 30} 144 71)" fill="${i % 2 ? T.leaf2 : T.leaf1}" opacity=".96"/><ellipse cx="144" cy="59.2" rx="3.6" ry="1.8" transform="rotate(${i * 30 + 15} 144 71)" fill="${i % 2 ? T.leaf2Hi : T.leaf1Hi}" opacity=".85"/>`;
  for (const a of [45, 135, 225, 315]) {
    const bx = 144 + 13.3 * Math.cos((a * Math.PI) / 180), by = 71 + 13.3 * Math.sin((a * Math.PI) / 180);
    for (const [dx, dy, rr] of [[-1.9, -1.1, 1.85], [1.8, -1.2, 1.75], [0, 1.8, 1.8]]) g += `<circle cx="${f(bx + dx, 1)}" cy="${f(by + dy, 1)}" r="${rr}" fill="url(#q-berry)"/><circle cx="${f(bx + dx - 0.6, 1)}" cy="${f(by + dy - 0.65, 1)}" r=".5" fill="rgba(255,255,255,.8)"/>`;
  }
  g += `<circle cx="144" cy="71" r="8.4" fill="url(#q-embDisc)" stroke="${T.embRim}" stroke-width=".9"/><circle cx="142.8" cy="70" r="3.6" fill="none" stroke="${T.qring}" stroke-width="2.1"/><path d="M145.9 73.2L149.2 76.4" fill="none" stroke="${T.qring}" stroke-width="2.1" stroke-linecap="round"/><path d="M139.8 67.6A3.6 3.6 0 0 1 143.2 66.4" fill="none" stroke="rgba(255,255,255,.8)" stroke-width=".8" stroke-linecap="round"/>`;
  // holly + stockings + gifts
  g += holly(T, 72, 101.5, [[-18, 0.4], [24, 0.36], [66, 0.34]], [[7, -3, 2.3], [12, 1, 2]]);
  g += holly(T, 216, 101.5, [[-162, 0.4], [-204, 0.36], [-114, 0.34]], [[-7, -3, 2.3], [-12, 1, 2]]);
  g += stocking(T, false, 'stockA') + stocking(T, true, 'stockB');
  g += gift(T, 42, 195, 44, 31, 'gift1', T.gift1Rib, true, true);
  g += gift(T, 57, 174, 27, 21, 'gift2', T.gift2Rib, false, false);
  g += gift(T, 206, 196, 42, 30, 'gift3', T.gift3Rib, true, false);
  g += gift(T, 238, 203, 27, 23, 'gift4', T.gift4Rib, false, false);
  return g;
}

function plaque(T) {
  const { wire, bulbs } = garland(T);
  const aG = bez([[26, 12], [98, 40], [190, 40], [262, 12]], 0.07);
  const aI = bez([[26, 12], [98, 40], [190, 40], [262, 12]], 0.93);
  const capS = `<path d="${CAP_TL_R}" transform="translate(0 4)" fill="url(#q-capsh)"/><path d="${CAP_TL_R}" fill="url(#q-cap)" stroke="${T.capEdge}" stroke-width="1"/><path d="M10 8C24 4.5 44 4.2 62 6" fill="none" stroke="rgba(255,255,255,.8)" stroke-width="1.5" stroke-linecap="round"/>`;
  const flk = [[270, 60, 7.5, 0.82, 0], [22, 88, 6.2, 0.72, 1], [266, 164, 6.8, 0.75, 0], [28, 172, 5.2, 0.65, 1]];
  const twR = [[60, 44, 3.2, 0.85, 0], [224, 48, 3.6, 0.88, 0], [82, 160, 2.8, 0.7, 1], [216, 168, 3.2, 0.8, 1], [22, 132, 2.4, 0.6, 0], [268, 118, 2.8, 0.68, 1], [244, 38, 2.4, 0.6, 1]];
  const dust = [[30, 60, 1.2, 0.35], [258, 84, 1.4, 0.35], [282, 46, 1.2, 0.3], [14, 148, 1, 0.3], [272, 188, 1.5, 0.4], [44, 170, 1.1, 0.3], [260, 224, 1.2, 0.35], [74, 64, 1, 0.28]];
  const sheen = `<path d="M0 104L126 0H180L0 142Z" fill="url(#q-sheenA)"/><path d="M0 168L214 0H228L0 185Z" fill="url(#q-sheenB)"/><path d="M180 240L288 176V240Z" fill="url(#q-iceRefl)"/>`;
  const rim = `<rect x=".55" y=".55" width="286.9" height="238.9" rx="27.5" fill="none" stroke="url(#q-rim)" stroke-width="1.1"/><path d="M104 3.4H184" fill="none" stroke="url(#q-arcL)" stroke-width="1.4" stroke-linecap="round"/><path d="M56 236.6H232" fill="none" stroke="url(#q-bot)" stroke-width="1.3" stroke-linecap="round"/>`;
  let out = `<g transform="translate(528 88)"><g class="q-anim q-pop" style="animation-delay:150ms"><rect y="6" width="288" height="240" rx="28" fill="${T.plqShadow}" opacity=".5"/><rect width="288" height="240" rx="28" fill="url(#q-pfill)"/><g clip-path="url(#q-plqclip)">${sheen}${fireplace(T)}</g>${rim}<g class="q-anim q-glint" style="animation-delay:-3.2s;--gw:340px"><rect x="-70" y="0" width="110" height="240" fill="url(#q-glintP)" transform="skewX(-18)"/></g></g>`;
  out += `<g class="q-anim q-pop" style="animation-delay:200ms">${wire.replace('<path', '<path')}${bulbs}</g>`;
  // ornaments
  out += ornament(T, 44, 106, 12, aG, 'ornG') + ornament(T, 244, 105, 10, aI, 'ornI');
  // snow caps TL/TR (animated appearance)
  out += `<g class="q-anim q-capgrow" style="animation-delay:420ms">${capS}</g><g transform="translate(288 0) scale(-1 1)"><g class="q-anim q-capgrow" style="animation-delay:500ms">${capS}</g></g>`;
  // snowflakes
  let fl = '';
  flk.forEach(([x, y, r, op, alt], i) => {
    const sc = f(r / 5.2, 2);
    fl += `<g transform="translate(${x} ${y}) scale(${sc})"><use class="q-anim q-rot" style="animation-delay:${f(-i * 2.1, 1)}s" href="#q-flk" color="${alt ? T.flakeAlt : T.flake}" opacity="${op}"/></g>`;
  });
  out += fl;
  // twinkles
  twR.forEach(([x, y, s, op, alt], i) => {
    const star = `M0-${s}Q.4-.4 ${s} 0Q.4.4 0 ${s}Q-.4.4-${s} 0Q-.4-.4 0-${s}Z`;
    const live = i === 0 || i === 1 || i === 3;
    out += `<g transform="translate(${x} ${y})"><circle r="${f(s * 2.6, 1)}" fill="url(#q-twg)"/>${live ? `<g class="q-anim q-tw" style="animation-delay:${f(-i * 0.55, 1)}s;animation-duration:${f(2.4 + (i % 3) * 0.5, 1)}s"><path d="${star}" fill="${alt ? T.tw : T.twMain}" opacity="${op}"/></g>` : `<path d="${star}" fill="${alt ? T.tw : T.twMain}" opacity="${f(op * 0.85, 2)}"/>`}</g>`;
  });
  dust.forEach(([x, y, r, a]) => { out += `<circle cx="${x}" cy="${y}" r="${r}" fill="${a ? R(T.dustHex, a) : T.dust}"/>`; });
  out += '</g>';
  return out;
}

// ---- falling snow + bottom snowbanks ----
function fallingSnow(T) {
  const items = [
    [62, -10, 1.8, 13.5, -1.2, 0.6], [148, -30, 1.4, 15.2, -4.4, 0.5], [232, -52, 2.1, 16.4, -7.1, 0.7],
    [318, -18, 1.5, 14.1, -9.3, 0.45], [402, -40, 1.9, 17.2, -2.7, 0.55], [488, -8, 1.4, 13.8, -11.0, 0.5],
    [574, -34, 2.0, 15.6, -5.6, 0.55], [658, -16, 1.5, 14.6, -8.2, 0.5], [736, -46, 1.8, 16.9, -3.4, 0.6],
    [804, -24, 1.4, 13.2, -12.4, 0.45],
  ];
  let out = '';
  for (const [x, , r, dur, delay, op] of items) {
    out += `<circle class="q-anim q-fall" cx="${x}" cy="0" r="${r}" fill="${T.snowDot}" opacity="${op}" style="animation-duration:${dur}s;animation-delay:${delay}s"/>`;
  }
  const flk = [[110, 16, 0.9, -3.2], [276, 15, 0.8, -8.6], [540, 17, 0.9, -6.0], [700, 16, 0.85, -10.6]];
  for (const [x, dur, sc, delay] of flk) {
    out += `<g transform="translate(${x} 0) scale(${sc})"><use class="q-anim q-fall" href="#q-flk" color="${T.flakeAlt}" opacity=".7" style="animation-duration:${dur}s;animation-delay:${delay}s"/></g>`;
  }
  return `<g id="q-falling-snow">${out}</g>`;
}

function snowBanks(T) {
  const back = 'M0 318C30 311 62 318 96 315C128 312 150 322 186 321C222 320 246 329 288 328C332 327 362 334 408 331C470 327 506 335 556 331C604 327 640 333 688 329C730 325 760 331 800 325C816 322 830 324 840 320V352H0Z';
  const mid = 'M0 329C42 322 86 332 132 329C188 325 228 338 290 336C348 334 388 341 448 337C508 333 550 341 610 338C664 334 704 341 756 335C788 331 816 335 840 328V352H0Z';
  const front = 'M0 338C36 332 78 340 124 337C164 335 192 344 240 342C294 340 330 346 386 344C436 342 470 348 524 345C578 342 618 349 672 345C716 342 754 348 792 343C812 341 828 342 840 339V352H0Z';
  const hiBack = 'M6 319C32 312 62 318 96 315C126 313 150 321 186 321C222 320 246 328 288 328C332 327 362 333 408 331C470 327 506 334 556 331C604 327 640 332 688 329C730 325 760 330 800 325C814 323 828 324 836 321';
  const hiFront = 'M8 338C38 333 78 340 124 337C162 335 192 343 240 342C292 340 330 346 386 344C436 342 470 347 524 345C578 342 618 348 672 345C714 342 754 347 792 343C810 341 826 342 836 340';
  const bump = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#q-bank2)"/>`;
  const bumpsA = bump(58, 336, 44, 13) + bump(176, 342, 38, 10) + bump(404, 344, 46, 10) + bump(628, 342, 40, 11) + bump(766, 338, 44, 14);
  let dots = '';
  const ds = [[36, 340, 1.6], [98, 336, 1.2], [164, 344, 1.8], [246, 341, 1.1], [322, 346, 1.5], [404, 343, 1.2], [472, 347, 1.7], [552, 342, 1.3], [628, 347, 1.6], [704, 341, 1.2], [768, 345, 1.5], [814, 341, 1.2], [130, 331, 1.0], [584, 332, 1.1], [690, 329, 0.9], [26, 330, 0.9], [352, 331, 0.8]];
  for (const [x, y, r] of ds) dots += `<circle cx="${x}" cy="${y}" r="${r}" fill="rgba(255,255,255,${T.dark ? 0.78 : 0.92})"/>`;
  return `<g id="q-bottom-snow">
<g class="q-anim q-driftgrow" style="animation-delay:220ms"><path d="${back}" transform="translate(0 1.6)" fill="${T.bankShadow}" opacity=".68"/><path d="${back}" fill="url(#q-bank1)" opacity=".74"/><path d="${hiBack}" fill="none" stroke="${T.bankHi}" stroke-width="1.15" stroke-linecap="round" opacity=".6"/></g>
<g class="q-anim q-driftgrow" style="animation-delay:380ms"><path d="${mid}" transform="translate(0 1.6)" fill="${T.bankShadow}"/><path d="${mid}" fill="url(#q-bank1)" opacity=".92"/><path d="M4 329C44 323 86 331 132 329C186 326 228 337 290 336C348 334 388 340 448 337C508 334 550 340 610 338C664 335 704 340 756 335C788 332 814 335 836 330" fill="none" stroke="${T.bankEdge}" stroke-width="1" stroke-linecap="round" opacity=".55"/></g>
<g class="q-anim q-driftgrow" style="animation-delay:540ms"><g fill="url(#q-bank1)" opacity=".9">${bumpsA}</g><path d="${front}" transform="translate(0 1.8)" fill="${T.bankShadow}"/><path d="${front}" fill="url(#q-bank2)"/><path d="${hiFront}" fill="none" stroke="${T.bankHi}" stroke-width="1.4" stroke-linecap="round" opacity=".88"/><path d="${hiFront}" transform="translate(0 2.6)" fill="none" stroke="${T.bankEdge}" stroke-width="1" stroke-linecap="round" opacity=".5"/><g>${dots}</g></g>
</g>`;
}

// ---- assemble ----
function build(T) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="352" viewBox="0 0 840 352" role="img" aria-labelledby="q-title q-desc"><title id="q-title">About Qubert</title><desc id="q-desc">${esc(T.desc)}</desc><defs><style><![CDATA[${CSS}]]></style>${defs(T)}</defs><g clip-path="url(#q-frameclip)">${backdrop(T)}${fallingSnow(T)}<g class="q-anim q-scene">${header(T)}${button(T, 0, LINES[0], 28, -0.02 * 28)}${button(T, 1, LINES[1], 19)}${button(T, 2, LINES[2], 16.5)}${plaque(T)}${snowBanks(T)}</g></g><rect x=".75" y=".75" width="838.5" height="350.5" rx="27.25" fill="none" stroke="url(#q-edge)" stroke-width="1.5"/></svg>`;
}

const THEMES = {
  dark: { ...palette('dark'), desc: 'About Qubert: 18-year-old full-stack developer. Programs and utilities for Windows and Linux. Web design, 3D models, automation and AI control.' },
  light: { ...palette('light'), desc: 'About Qubert: 18-year-old full-stack developer. Programs and utilities for Windows and Linux. Web design, 3D models, automation and AI control.' },
};

function pruneDefs(svg) {
  const m = svg.match(/<defs>([\s\S]*?)<\/defs>/);
  let defs = m[1];
  const rest = svg.replace(m[0], '');
  const re = /<(linearGradient|radialGradient|clipPath) id="([^"]+)"[^>]*>[\s\S]*?<\/\1>/g;
  const drop = [];
  defs.replace(re, (full, tag, id) => {
    if (!rest.includes(`url(#${id})`) && !defs.replace(full, '').includes(`url(#${id})`)) drop.push(full);
    return full;
  });
  for (const d of drop) defs = defs.replace(d, '');
  return svg.replace(m[0], `<defs>${defs}</defs>`);
}

const VER = 'v1';
const ALT = 'About me: 18-year-old full-stack developer. Programs and utilities for Windows and Linux. Web design, 3D models, automation and AI control.';
const outDir = `${ROOT}assets/`;
for (const [name, T] of Object.entries(THEMES)) {
  const svg = pruneDefs(compact(build(T)));
  writeFileSync(`${outDir}about-${name}-${VER}.svg`, svg);
  console.log(`about-${name}-${VER}.svg`, Buffer.byteLength(svg), 'bytes');
}
const readme = `<div align="center">\n<picture><source media="(prefers-color-scheme: light)" srcset="assets/about-light-${VER}.svg"><img src="assets/about-dark-${VER}.svg" width="100%" align="top" alt="${esc(ALT)}"></picture>\n</div>`;
writeFileSync(`${ROOT}data/readme-about.html`, readme + '\n');
console.log('wrote data/readme-about.html');

