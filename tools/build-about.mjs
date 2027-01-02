import { readFileSync, writeFileSync, readdirSync, unlinkSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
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
          : [[0, '#E4F4FF'], [0.55, '#C4E8FF'], [1, '#9FD9F8']],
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
            : [[0, 'rgba(255,255,255,.95)'], [0.5, 'rgba(18,28,51,.16)'], [1, 'rgba(18,28,51,.34)']],
    rule: d ? [[0, C['ice-300'], 0.5], [1, C['ice-300'], 0]] : [[0, C['ice-500'], 0.5], [1, C['ice-500'], 0]],
    sealA: d ? C.snow : C['night-800'],
    sealB: d ? C['ice-300'] : C['night-700'],
    sealCut: d ? C['night-900'] : C.snow,
    sealEdge: d ? 'rgba(76,195,242,.55)' : 'rgba(76,195,242,.5)',
    sealGlow: [[0, C['ice-500'], d ? 0.32 : 0.26], [1, C['ice-500'], 0]],
    title: d ? C.snow : C['night-900'],
    btnFill: d ? [[0, 'rgba(190,228,255,.26)'], [0.22, 'rgba(100,165,230,.16)'], [0.55, 'rgba(32,62,110,.58)'], [1, 'rgba(12,24,46,.88)']]
              : [[0, 'rgba(255,255,255,.82)'], [0.32, 'rgba(240,250,255,.80)'], [0.68, 'rgba(224,243,255,.76)'], [1, 'rgba(214,240,255,.72)']],
    rim: d ? [[0, 'rgba(242,251,255,.82)'], [0.2, 'rgba(200,236,255,.46)'], [0.46, 'rgba(76,195,242,.28)'], [0.72, 'rgba(76,195,242,.38)'], [1, 'rgba(165,228,255,.68)']]
            : [[0, 'rgba(255,255,255,.95)'], [0.2, 'rgba(214,240,255,.82)'], [0.46, 'rgba(76,140,200,.5)'], [0.72, 'rgba(18,28,51,.28)'], [1, 'rgba(18,28,51,.34)']],
    sheenA: d ? [[0, 'rgba(242,251,255,.17)'], [0.62, 'rgba(242,251,255,.045)'], [1, 'rgba(242,251,255,0)']]
             : [[0, 'rgba(255,255,255,.9)'], [0.62, 'rgba(255,255,255,.2)'], [1, 'rgba(255,255,255,0)']],
    sheenB: d ? [[0, 'rgba(242,251,255,.08)'], [1, 'rgba(242,251,255,0)']] : [[0, 'rgba(255,255,255,.45)'], [1, 'rgba(255,255,255,0)']],
    iceRefl: [[0, C['ice-500'], d ? 0.18 : 0.16], [1, C['ice-500'], 0]],
    arcL: d ? [[0, 'rgba(242,251,255,.88)'], [1, 'rgba(242,251,255,0)']] : [[0, 'rgba(255,255,255,.98)'], [1, 'rgba(255,255,255,0)']],
    arcR: d ? [[0, 'rgba(242,251,255,0)'], [1, 'rgba(242,251,255,.88)']] : [[0, 'rgba(255,255,255,0)'], [1, 'rgba(255,255,255,.98)']],
    bot: [[0, C['ice-500'], 0], [0.5, C['ice-500'], d ? 0.55 : 0.42], [1, C['ice-500'], 0]],
    btnShadow: d ? 'rgba(0,0,0,.46)' : 'rgba(18,28,51,.22)',
    btnBotShadow: d ? 'rgba(4,8,18,.55)' : 'rgba(18,60,110,.22)',
    btnGlow: d ? 'rgba(34,211,238,.16)' : 'rgba(76,195,242,.14)',
    cap: d ? [[0, 'rgba(242,251,255,.98)'], [0.5, 'rgba(242,251,255,.9)'], [1, 'rgba(196,230,250,.72)']]
            : [[0, 'rgb(255,255,255)'], [0.5, 'rgba(255,255,255,.96)'], [1, 'rgba(214,240,255,.9)']],
    capShadow: d ? [[0, 'rgba(6,11,24,.55)'], [0.55, 'rgba(6,11,24,.25)'], [1, 'rgba(6,11,24,0)']] : [[0, 'rgba(18,60,110,.28)'], [0.55, 'rgba(18,60,110,.12)'], [1, 'rgba(18,60,110,0)']],
    capEdge: d ? 'rgba(165,228,255,.62)' : 'rgba(18,60,110,.30)',
    capHi: d ? 'rgba(255,255,255,.82)' : 'rgba(255,255,255,.95)',
    flake: d ? C.snow : '#4FA9D6',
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
              : [[0, 'rgba(255,255,255,.82)'], [0.32, 'rgba(240,250,255,.80)'], [0.64, 'rgba(224,243,255,.76)'], [1, 'rgba(214,240,255,.72)']],
    plqShadow: d ? 'rgba(0,0,0,.5)' : 'rgba(18,28,51,.22)',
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
    // ---- v2: unified with hero/socials night palette ----
    bg0: d ? C['night-900'] : '#E4F4FF',
    bg: d ? [[0, C['night-900']], [0.58, C['night-800']], [1, C['night-700']]] : [[0, '#E4F4FF'], [0.55, '#C4E8FF'], [1, '#9FD9F8']],
    glowA: d ? 'rgba(76,195,242,.22)' : 'rgba(255,255,255,.5)',
    glowB: d ? 'rgba(34,211,238,.10)' : 'rgba(76,195,242,.14)',
    vign: d ? 'rgba(6,11,24,.35)' : 'rgba(76,195,242,.10)',
    topBand: d ? 'rgba(242,251,255,.16)' : 'rgba(255,255,255,.42)',
    side: d ? 'rgba(165,228,255,.16)' : 'rgba(255,255,255,.58)',
    gloss: d ? 'rgba(242,251,255,.10)' : 'rgba(255,255,255,.24)',
    rib1: d ? [[0, C['cyan-400'], 0.24], [0.55, C['cyan-400'], 0.13], [1, C['cyan-400'], 0]] : [[0, C['ice-500'], 0.18], [0.55, C['ice-500'], 0.10], [1, C['ice-500'], 0]],
    rib2: d ? [[0, C['ice-300'], 0.22], [0.55, C['ice-300'], 0.12], [1, C['ice-300'], 0]] : [[0, C['ice-500'], 0.14], [0.55, C['ice-500'], 0.08], [1, C['ice-500'], 0]],
    snowTop: d ? C.snow : 'rgb(255,255,255)',
    snowBot: d ? 'rgba(165,228,255,.82)' : 'rgba(214,240,255,.98)',
    snowEdge: d ? 'rgba(242,251,255,.60)' : 'rgba(79,169,214,.8)',
    snowShadow: d ? 'rgba(4,10,22,.45)' : 'rgba(18,60,110,.28)',
    outer: d ? 'rgba(242,251,255,.32)' : 'rgba(18,28,51,.34)',
    frameA: d ? 'rgba(242,251,255,.58)' : 'rgba(255,255,255,.95)',
    frameM: d ? 'rgba(242,251,255,.14)' : 'rgba(18,28,51,.16)',
    frameB: d ? 'rgba(76,195,242,.48)' : 'rgba(18,28,51,.34)',
    inner: d ? 'rgba(242,251,255,.08)' : 'rgba(255,255,255,.92)',
    glintC: d ? 'rgba(242,251,255,.85)' : 'rgba(255,255,255,.95)',
    tw: d ? C['cyan-400'] : C['ice-500'],
    twinkle: d ? C['cyan-400'] : C['ice-500'],
    fern: d ? C['ice-300'] : '#4FA9D6',
    star: d ? C['ice-300'] : C['ice-500'],
    speck: d ? C.snow : C['night-700'],
    bokeh: d ? [[0, C['ice-300'], 0.20], [1, C['ice-300'], 0]] : [[0, C.snow, 0.60], [1, C.snow, 0]],
    freezeVeil: d ? 'rgba(165,228,255,.12)' : 'rgba(255,255,255,.22)',
    freezeRim: d ? 'rgba(215,243,255,.42)' : 'rgba(255,255,255,.72)',
    freezeEdge: d ? 'rgba(165,228,255,.28)' : 'rgba(79,169,214,.42)',
    noise: d ? 'rgba(242,251,255,.14)' : 'rgba(18,28,51,.06)',
    decoBark: C.bark,
    decoBox: d ? 'rgba(165,228,255,.20)' : 'rgba(255,255,255,.76)',
    decoBoxEdge: d ? 'rgba(242,251,255,.58)' : 'rgba(18,28,51,.30)',
    decoGold: C.gold,
    decoLeaf: C['ice-500'],
    decoLid: d ? 'rgba(76,195,242,.34)' : 'rgba(76,195,242,.24)',
    decoCord: d ? 'rgba(242,251,255,.34)' : 'rgba(18,28,51,.26)',
    decoRed: C.moroz,
    decoGlow: d ? 'rgba(255,209,102,.30)' : 'rgba(227,154,0,.20)',
    // ---- v4: richer winter-night backdrop (moon, starfield, mountains, village, pines) ----
    moonA: d ? 'rgb(255,248,232)' : 'rgb(255,255,255)',
    moonB: d ? C.gold : 'rgb(242,251,255)',
    moonC: d ? C.amber : C['ice-300'],
    moonCrater: d ? 'rgba(227,154,0,.32)' : 'rgba(76,195,242,.22)',
    moonHalo: [[0, C['ice-300'], d ? 0.30 : 0.55], [0.55, C['ice-300'], d ? 0.10 : 0.22], [1, C['ice-300'], 0]],
    constel: d ? 'rgba(165,228,255,.26)' : 'rgba(76,195,242,.30)',
    mtnFar: d ? [[0, 'rgb(31,54,92)'], [0.55, 'rgb(22,41,74)'], [1, 'rgb(12,23,45)']]
              : [[0, 'rgb(124,180,220)'], [0.5, 'rgb(165,228,255)'], [1, 'rgb(222,244,255)']],
    mtnNear: d ? [[0, 'rgb(18,34,62)'], [0.5, 'rgb(11,21,42)'], [1, C['night-900']]]
               : [[0, C.snow], [0.48, 'rgb(232,246,255)'], [1, 'rgb(184,229,252)']],
    mtnSnow: d ? 'rgba(242,251,255,.86)' : 'rgba(255,255,255,.95)',
    mtnSnowShade: d ? 'rgba(165,228,255,.38)' : 'rgba(18,60,110,.24)',
    mtnEdge: d ? 'rgba(165,228,255,.30)' : 'rgba(18,60,110,.30)',
    pine: d ? [[0, 'rgb(48,112,126)'], [0.5, 'rgb(24,66,86)'], [1, 'rgb(10,30,48)']]
            : [[0, 'rgb(86,168,186)'], [0.5, 'rgb(46,128,156)'], [1, 'rgb(20,74,104)']],
    trunk: d ? 'rgb(74,48,38)' : 'rgb(107,72,34)',
    pineSnow: d ? 'rgba(242,251,255,.86)' : 'rgba(255,255,255,.94)',
    cabinWall: d ? [[0, 'rgb(120,78,54)'], [0.55, 'rgb(84,51,39)'], [1, 'rgb(48,28,28)']]
                 : [[0, 'rgb(232,170,118)'], [0.55, 'rgb(206,134,88)'], [1, 'rgb(156,90,62)']],
    cabinLog: d ? 'rgba(255,170,124,.22)' : 'rgba(255,232,200,.34)',
    cabinRoof: d ? [[0, 'rgb(242,251,255)'], [0.55, 'rgb(200,236,255)'], [1, 'rgb(124,180,220)']]
                 : [[0, 'rgb(255,255,255)'], [0.55, 'rgb(232,246,255)'], [1, 'rgb(165,228,255)']],
    cabinWindow: d ? C.gold : 'rgb(255,214,110)',
    cabinWindowEdge: d ? C.amber : 'rgb(186,120,24)',
    cabinDoor: d ? 'rgb(38,24,26)' : 'rgb(104,62,38)',
    cabinGlow: [[0, C.gold, d ? 0.55 : 0.5], [0.45, C.carrot, d ? 0.22 : 0.18], [1, C.carrot, 0]],
    smoke: d ? 'rgba(242,251,255,.34)' : 'rgba(255,255,255,.72)',
    starGold: C.gold,
  };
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
    const dl = f(-i * 0.36, 1);
    bulbs += `<g transform="translate(${f(x, 1)} ${f(y, 1)})"><rect x="-2.8" y="-.9" width="5.6" height="3.8" rx="1.1" fill="${T.bulbCap}"/><g class="q-anim q-blink" style="--dl:${dl}s"><circle cy="7" r="16" fill="url(#q-glow${k})"/><ellipse cy="6.8" rx="3.6" ry="5.1" fill="url(#q-lamp${k})"/><ellipse cx="-1.1" cy="5" rx="1.05" ry="1.6" fill="rgba(255,255,255,.9)"/></g></g>`;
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
  const embers = [[126, 171, 1.35], [163, 166, 1.5], [134, 154, 1.15], [155, 150, 1.3], [146, 138, 1]];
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

// ---- frost helpers (same language as hero/socials) ----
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
  const line = (lvl, x1, y1, x2, y2) => levels[lvl].push(`M${Math.round(x1)} ${Math.round(y1)}L${Math.round(x2)} ${Math.round(y2)}`);
  const grow = (px, py, ang, L, lvl, stem) => {
    if (L < 3 || lvl > depth) return;
    const pieces = stem ? 3 : L > 12 ? 2 : 1;
    const bend = (rnd() - 0.5) * (stem ? 8 : 10);
    const pts = [[px, py]];
    let a = ang, cx = px, cy = py;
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
      const ff = fp - i0;
      const bx = pts[i0][0] + (pts[i0 + 1][0] - pts[i0][0]) * ff;
      const by = pts[i0][1] + (pts[i0 + 1][1] - pts[i0][1]) * ff;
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
        ? `<path d="${segs.join('')}" fill="none" stroke="${color}" stroke-width="${f(width * [1, 0.7, 0.5][i], 2)}" stroke-linecap="round" stroke-linejoin="round" opacity="${opacities[i]}"/>`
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
    for (const t of [0.4, 0.68]) {
      const bx = cx + Math.cos((a * Math.PI) / 180) * r * t;
      const by = cy + Math.sin((a * Math.PI) / 180) * r * t;
      for (const s of [-1, 1]) {
        const bl = r * 0.26 * (1.25 - t) * (0.9 + rnd() * 0.3);
        const ba = a + s * 60;
        d += `M${Math.round(bx)} ${Math.round(by)}L${Math.round(bx + Math.cos((ba * Math.PI) / 180) * bl)} ${Math.round(by + Math.sin((ba * Math.PI) / 180) * bl)}`;
      }
    }
  }
  const hub = [];
  for (let k = 0; k < 6; k++) {
    const ha = ((rot + k * 60) * Math.PI) / 180;
    hub.push(`${Math.round(cx + Math.cos(ha) * r * 0.2)},${Math.round(cy + Math.sin(ha) * r * 0.2)}`);
  }
  return `<path d="${d}" fill="none"/><polygon points="${hub.join(' ')}" fill="none"/>`;
}
const urad = (id, list, cx, cy, r) => `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}">${stops(list)}</radialGradient>`;

// ---- New Year decor symbols (shared with the socials banner language) ----
function decorDefs(T) {
  return `<g id="q-ginger"><circle cx="6" cy="3.4" r="3.1" fill="${T.decoBark}"/><path d="M6 6.2c-2.8 0-3.6 2-3.6 3.9v3c0 1.3.8 2 1.9 2h3.4c1.1 0 1.9-.7 1.9-2v-3c0-1.9-.8-3.9-3.6-3.9Z" fill="${T.decoBark}"/><path d="M2.9 8.1.5 10.4M9.1 8.1l2.4 2.3M4.4 15.1 3.3 19M7.6 15.1l1.1 3.9" stroke="${T.decoBark}" stroke-width="2.4" stroke-linecap="round"/><circle cx="4.9" cy="3.1" r=".62" fill="${T.snowTop}"/><circle cx="7.1" cy="3.1" r=".62" fill="${T.snowTop}"/><path d="M4.9 4.4c.7.6 1.5.6 2.2 0" stroke="${T.snowTop}" stroke-width=".55" fill="none" stroke-linecap="round"/><circle cx="6" cy="9.7" r=".7" fill="${T.decoGold}"/><circle cx="6" cy="12.2" r=".7" fill="${T.decoGold}"/></g>
<g id="q-gift"><rect x="1.4" y="4.4" width="13.2" height="9.6" rx="1.5" fill="${T.decoBox}" stroke="${T.decoBoxEdge}" stroke-width=".7"/><rect x="0" y="1" width="16" height="4.2" rx="1.3" fill="${T.decoLid}" stroke="${T.decoBoxEdge}" stroke-width=".7"/><path d="M8 1v13" stroke="${T.decoGold}" stroke-width="1.8"/><path d="M.9 3.1h14.2" stroke="${T.decoGold}" stroke-width="1" opacity=".75"/><path d="M8 1.2C6.1-1.6 3.2-.7 4.1 1.1 4.8 2.3 6.8 1.7 8 1.2Z" fill="${T.decoGold}"/><path d="M8 1.2C9.9-1.6 12.8-.7 11.9 1.1 11.2 2.3 9.2 1.7 8 1.2Z" fill="${T.decoGold}"/></g>
<g id="q-cane" fill="none" stroke-linecap="round"><path d="M2.2 23V8.2a5 5 0 0 1 10 0v1.6" stroke="${T.snowTop}" stroke-width="3.4"/><path d="M2.2 23V8.2a5 5 0 0 1 10 0v1.6" stroke="${T.decoRed}" stroke-width="3.4" stroke-dasharray="1.6 3.2"/></g>
<g id="q-bell"><path d="M-4.2 4.4C-4.2-.6-2.3-3.4 0-3.4S4.2-.6 4.2 4.4l1.3 1.7H-5.5Z" fill="${T.decoGold}" stroke="${T.decoBoxEdge}" stroke-width=".5"/><path d="M-4.9 5.4h9.8" stroke="${T.decoBoxEdge}" stroke-width=".5" opacity=".7"/><rect x="-1.5" y="-5" width="3" height="1.8" rx=".9" fill="${T.decoGold}"/><circle cx="0" cy="7" r="1.4" fill="${T.decoGold}" stroke="${T.decoBoxEdge}" stroke-width=".4"/><path d="M-3.1 2.6C-3.1-.6-1.7-2.4 0-2.4" stroke="${T.snowTop}" stroke-width=".75" opacity=".55" fill="none" stroke-linecap="round"/></g>
<g id="q-holly"><g fill="${T.decoLeaf}" stroke="${T.snowTop}" stroke-width=".4" stroke-opacity=".45"><path d="M0 0C2-2.6 5-2.4 8.4 0 5 2.4 2 2.6 0 0Z" transform="translate(0 2.4) rotate(-152)"/><path d="M0 0C2-2.6 5-2.4 8.4 0 5 2.4 2 2.6 0 0Z" transform="translate(0 2.4) rotate(152)"/><path d="M0 0C2-2.6 5-2.4 8.4 0 5 2.4 2 2.6 0 0Z" transform="translate(0 2.4) rotate(-90)"/></g><circle cx="-1.5" cy="2.7" r="1.6" fill="${T.decoRed}"/><circle cx="1.5" cy="2.7" r="1.6" fill="${T.decoRed}"/><circle cx="0" cy="4.4" r="1.45" fill="${T.decoRed}"/></g>
<g id="q-ball"><path d="M0-28v21" stroke="${T.decoCord}" stroke-width=".8"/><rect x="-1.5" y="-6.6" width="3" height="2.4" rx=".6" fill="${T.decoGold}"/><circle cy="1.6" r="5.6" fill="${T.twinkle}"/><path d="M0-3.9v11" stroke="${T.decoGold}" stroke-width=".9" opacity=".4"/><path d="M-5-.1a5.6 5.6 0 0 1 2.1-4.6" stroke="${T.snowTop}" stroke-width="1" opacity=".55" fill="none" stroke-linecap="round"/><circle cx="-2.4" cy="-1.2" r="1" fill="${T.snowTop}" opacity=".8"/></g>
<g id="q-pine"><rect x="-1.4" y="-3" width="2.8" height="6" rx=".8" fill="${T.trunk}"/><path d="M0-26L-7.2-14H7.2Z" fill="url(#q-pineGrad)"/><path d="M0-26L-4.2-19.4Q0-17.6 4.2-19.4Z" fill="${T.pineSnow}" opacity=".9"/><path d="M0-19L-9.4-5H9.4Z" fill="url(#q-pineGrad)"/><path d="M0-19L-5.2-11.6Q0-9.6 5.2-11.6Z" fill="${T.pineSnow}" opacity=".82"/><path d="M0-11L-12 4H12Z" fill="url(#q-pineGrad)"/><path d="M0-11L-6.2-3.2Q0-1.2 6.2-3.2Z" fill="${T.pineSnow}" opacity=".78"/><path d="M-2.2-14.6L-1.2-13.2M2.4-6.4L1.2-4.6M-2.6-1.2L-1.4.4" stroke="${T.snowTop}" stroke-width=".65" stroke-linecap="round" opacity=".65"/></g>`;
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
  out.push(urad('q-glow', [[0, T.glowA], [0.6, T.glowB], [1, T.glowB, 0]], 420, 42, 360));
  out.push(urad('q-vign', [[0.55, T.vign, 0], [1, T.vign]], 420, 170, 470));
  out.push(rad('q-bokeh', T.bokeh));
  out.push(rad('q-twg', T.twGlow));
  out.push(lin('q-rim', T.rim, 0, 0, 1, 1));
  out.push(lin('q-fr', [[0, T.frameA], [0.5, T.frameM], [1, T.frameB]], 0, 0, 0.55, 1));
  out.push(lin('q-ptop', [[0, T.snowTop, 0], [0.5, T.snowTop, 0.9], [1, T.snowTop, 0]], 0, 0, 1, 0));
  out.push(lin('q-top', [[0, T.topBand], [1, T.topBand, 0]], 0, 0, 0, 1));
  out.push(lin('q-left', [[0, T.side], [1, T.side, 0]], 0, 0, 1, 0));
  out.push(lin('q-right', [[0, T.side], [1, T.side, 0]], 1, 0, 0, 0));
  out.push(rad('q-sheen', [[0, T.gloss], [0.55, T.gloss, 0.55], [1, T.gloss, 0]], 0.5, 0.5, 0.5));
  out.push(rad('q-rib1', T.rib1, 0.5, 0.5, 0.5));
  out.push(rad('q-rib2', T.rib2, 0.5, 0.5, 0.5));
  out.push(lin('q-snow', [[0, T.snowTop], [1, T.snowBot]], 0, 0, 0, 1));
  out.push(lin('q-glint', [[0, T.glintC, 0], [0.5, T.glintC, 1], [1, T.glintC, 0]], 0, 0, 1, 0));
  out.push(lin('q-seal', [[0, T.sealA], [0.55, T.sealA], [1, T.sealB]], 0.2, 0, 0.8, 1));
  out.push(rad('q-sealglow', T.sealGlow));
  out.push(lin('q-bfill', T.btnFill, 0, 0, 0.86, 1));
  out.push(lin('q-pfill', T.plqFill, 0.1, 0, 0.86, 1));
  out.push(lin('q-sheenA', T.sheenA, 0, 0, 1, 1));
  out.push(lin('q-sheenB', T.sheenB, 0, 0, 1, 1));
  out.push(lin('q-iceRefl', T.iceRefl, 1, 0.55, 0, 1));
  out.push(lin('q-arcL', T.arcL, 0, 0, 1, 0));
  out.push(lin('q-arcR', T.arcR, 0, 0, 1, 0));
  out.push(lin('q-bot', T.bot, 0, 0, 1, 0));
  out.push(lin('q-cap', T.cap, 0, 0, 0, 1));
  out.push(lin('q-capsh', T.capShadow, 0, 0, 0, 1));
  out.push(lin('q-brick', T.brick, 0, 0, 0, 1));
  out.push(lin('q-mantel', T.mantel, 0, 0, 0, 1));
  out.push(lin('q-hearth', T.hearth, 0, 0, 0, 1));
  out.push(lin('q-firebox', T.firebox, 0, 0, 0, 1));
  out.push(lin('q-flO', T.flameO, 0, 1, 0, 0));
  out.push(lin('q-flM', T.flameM, 0, 1, 0, 0));
  out.push(lin('q-flC', T.flameC, 0, 1, 0, 0));
  out.push(rad('q-flameGlow', T.fireGlow, 0.5, 0.6, 0.5));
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
  out.push(rad('q-moon', [[0, T.moonA], [0.55, T.moonB], [1, T.moonC]], 0.36, 0.32, 0.76));
  out.push(rad('q-moonhalo', T.moonHalo));
  out.push(lin('q-mtnFar', T.mtnFar, 0, 0, 0, 1));
  out.push(lin('q-mtnNear', T.mtnNear, 0, 0, 0, 1));
  out.push(lin('q-capSnow', [[0, '#ffffff'], [0.55, T.dark ? 'rgba(240,250,255,.97)' : 'rgba(255,255,255,.99)'], [1, T.dark ? 'rgba(174,224,255,.94)' : 'rgba(214,240,255,.97)']], 0, 0, 0, 1));
  // NB: id must differ from the <g id="q-pine"> symbol — a duplicate id made
  // <use href="#q-pine"> resolve to this gradient and the whole pine forest vanish in browsers.
  out.push(lin('q-pineGrad', T.pine, 0, 0, 0, 1));
  out.push(lin('q-cabinWall', T.cabinWall, 0, 0, 0, 1));
  out.push(lin('q-cabinRoof', T.cabinRoof, 0, 0, 0, 1));
  out.push(rad('q-cabinGlow', T.cabinGlow));
  out.push(rad('q-ice-veil', [[0.46, T.freezeEdge, 0], [0.82, T.freezeVeil, 0.85], [1, T.freezeRim, 0.9]], 0.5, 0.46, 0.74));
  out.push(lin('q-ice-top', [[0, T.freezeVeil, 1], [1, T.freezeVeil, 0]], 0, 0, 0, 1));
  out.push(lin('q-ice-bot', [[0, T.freezeVeil, 0], [1, T.freezeVeil, 1]], 0, 0, 0, 1));
  out.push(lin('q-ice-left', [[0, T.freezeVeil, 1], [1, T.freezeVeil, 0]], 0, 0, 1, 0));
  out.push(lin('q-ice-right', [[0, T.freezeVeil, 0], [1, T.freezeVeil, 1]], 0, 0, 1, 0));
  out.push(`<pattern id="q-noise" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="4" cy="5" r=".7" fill="${T.noise}"/><circle cx="15" cy="16" r=".5" fill="${T.noise}"/></pattern>`);
  out.push(`<clipPath id="q-chimclip"><rect x="103" y="56" width="82" height="42" rx="4"/></clipPath>`);
  out.push(`<clipPath id="q-bodyclip"><rect x="86" y="103" width="116" height="103" rx="5"/></clipPath>`);
  out.push(`<clipPath id="q-btnclip"><rect width="480" height="64" rx="22"/></clipPath>`);
  out.push(`<clipPath id="q-plqclip"><rect width="288" height="240" rx="28"/></clipPath>`);
  out.push(`<clipPath id="q-frameclip"><rect width="840" height="332" rx="28"/></clipPath>`);
  out.push(`<path id="q-snowbtn" d="${SNOW_BTN}"/><path id="q-snowcard" d="${SNOW_CARD}"/>`);
  out.push(decorDefs(T));
  out.push(flakeDef());
  out.push(glyphDefs());
  return out.join('');
}

const CSS = `
.q-anim{will-change:auto}
.q-bg{animation:q-bgin .6s ease both}
@keyframes q-bgin{from{opacity:0}to{opacity:1}}
.q-scene{animation:q-scenein .55s ease both}
@keyframes q-scenein{from{opacity:0}to{opacity:1}}
.q-drift{animation:q-drift 18s ease-in-out infinite alternate}
@keyframes q-drift{from{transform:translate(0,0)}to{transform:translate(10px,-6px)}}
.q-snow-a{animation:q-snow-a 9s linear infinite}
.q-snow-b{animation:q-snow-b 14s linear infinite}
.q-snow-c{animation:q-snow-a 21s linear infinite}
@keyframes q-snow-a{0%{transform:translate(0,-332px)}50%{transform:translate(4px,-166px)}100%{transform:translate(0,0)}}
@keyframes q-snow-b{0%{transform:translate(0,-332px)}50%{transform:translate(-4px,-166px)}100%{transform:translate(0,0)}}
.q-fall{transform-box:fill-box;transform-origin:0 0;animation:q-fall var(--fd,13s) linear infinite;animation-delay:var(--dl,0s)}
@keyframes q-fall{0%{transform:translate(-8px,-24px);opacity:0}10%{opacity:.85}50%{transform:translate(8px,150px)}90%{opacity:.75}100%{transform:translate(-5px,340px);opacity:0}}
.q-freeze{animation:q-freeze 12s ease-in-out 300ms infinite both}
@keyframes q-freeze{0%,100%{opacity:.16}30%,62%{opacity:1}}
.q-pop{transform-box:fill-box;transform-origin:center;animation:q-pop .62s cubic-bezier(.22,.8,.24,1) both;animation-delay:var(--d,0ms)}
@keyframes q-pop{from{opacity:0;transform:translateY(10px) scale(.96)}to{opacity:1;transform:translateY(0) scale(1)}}
.q-medin{transform-box:fill-box;transform-origin:center;animation:q-medin .5s cubic-bezier(.22,.8,.24,1) 40ms both}
@keyframes q-medin{from{opacity:0;transform:scale(.55)}to{opacity:1;transform:scale(1)}}
.q-tin{animation:q-tin .5s ease-out both;animation-delay:var(--d,0ms)}
@keyframes q-tin{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}
.q-tw{animation:q-tw var(--td,2.8s) ease-in-out var(--dl,0s) infinite alternate}
@keyframes q-tw{from{opacity:.32}to{opacity:1}}
.q-twinkle{animation:q-twinkle var(--td,4.8s) ease-in-out var(--dl,0s) infinite alternate}
@keyframes q-twinkle{from{opacity:.15}to{opacity:.9}}
.q-capgrow{transform-box:fill-box;transform-origin:center bottom;animation:q-capgrow 5.6s cubic-bezier(.22,.8,.25,1) var(--cd,0ms) both}
@keyframes q-capgrow{0%{transform:scaleY(0);opacity:0}10%{opacity:1}100%{transform:scaleY(1);opacity:1}}
.q-driftgrow{transform-box:fill-box;transform-origin:center bottom;animation:q-driftgrow 7s cubic-bezier(.22,.8,.25,1) .2s both}
@keyframes q-driftgrow{0%{transform:scaleY(0);opacity:.4}12%{opacity:1}100%{transform:scaleY(1);opacity:1}}
.q-driftdots{animation:q-driftdots 7s ease both}
@keyframes q-driftdots{0%,35%{opacity:0}80%,100%{opacity:1}}
.q-blink{animation:q-blink 2.9s ease-in-out var(--dl,0s) infinite}
@keyframes q-blink{0%,100%{opacity:.95}50%{opacity:.58}}
.q-ignite{transform-box:fill-box;transform-origin:50% 100%;animation:q-ignite 1.4s cubic-bezier(.22,1,.36,1) .55s both}
@keyframes q-ignite{0%{opacity:0;transform:scale(.1) translateY(8px)}45%{opacity:1;transform:scale(1.08)}68%{transform:scale(.97)}100%{opacity:1;transform:scale(1)}}
.q-flick{transform-box:fill-box;transform-origin:50% 100%;animation:q-flick 1.1s ease-in-out infinite alternate}
@keyframes q-flick{0%{transform:scale(1,1) skewX(0deg)}25%{transform:scale(.96,1.08) skewX(-2deg)}55%{transform:scale(1.04,.93) skewX(1.5deg)}100%{transform:scale(.99,1.05) skewX(-1deg)}}
.q-fglow{animation:q-fglow 1.8s ease-in-out infinite alternate}
@keyframes q-fglow{0%{opacity:.55}100%{opacity:1}}
.q-cflame{transform-box:fill-box;transform-origin:50% 100%;animation:q-cflame .8s ease-in-out infinite alternate}
@keyframes q-cflame{0%{transform:scaleY(1) skewX(0deg)}100%{transform:scaleY(1.14) skewX(3deg)}}
.q-ember{animation:q-ember 2.8s linear infinite}
@keyframes q-ember{0%{transform:translate(0,0);opacity:0}12%{opacity:.95}70%{opacity:.75}100%{transform:translate(-4px,-34px);opacity:0}}
@media (max-width:388px){.q-anim,[class^="q-"],[class*=" q-"]{animation-duration:0s!important;animation-delay:0s!important;animation-iteration-count:1!important;animation-fill-mode:none!important}}
@media (prefers-reduced-motion:reduce){.q-anim,[class^="q-"],[class*=" q-"]{animation:none!important}}
`;

// ---- header, backdrop, buttons ----
const CAP_DRIP = 'rgba(214,240,255,.82)';

// v2.1: a continuous snow blanket hugging the whole top edge of a rounded panel
// (top line + rounded corners + wavy lower edge), so it no longer looks pasted on.
function capPath(w, r, { t = 9, amp = 2.2, waves = 8, hang = null } = {}) {
  const H = hang == null ? r * 0.8 : hang;
  const R = r + 2, k = 0.5523 * R;
  let d = `M-2 ${f(H,1)}V${f(r - 2,1)}C-2 ${f(r - 2 - k,1)} ${f(r - 2 - k,1)} -2 ${f(r - 2,1)} -2H${f(w - r + 2,1)}C${f(w - r + 2 + k,1)} -2 ${f(w + 2,1)} ${f(r - 2 - k,1)} ${f(w + 2,1)} ${f(r - 2,1)}V${f(H,1)}`;
  const xa = w - r * 0.55, xb = r * 0.55, n = waves, step = (xa - xb) / n;
  d += `C${f(w - 2,1)} ${f(H + 2.4,1)} ${f(xa + 6,1)} ${f(t + 3,1)} ${f(xa,1)} ${f(t + 2,1)}`;
  for (let i = 0; i < n; i++) {
    const sx = xa - i * step, ex = xa - (i + 1) * step, mx = (sx + ex) / 2;
    const dip = i % 2 ? t - amp * 0.6 : t + amp * 0.5;
    const ctl = i % 2 ? t - amp * 2.1 : t + amp * 2.3;
    d += `Q${f(mx,1)} ${f(ctl,1)} ${f(ex,1)} ${f(dip,1)}`;
  }
  d += `C${f(xb - 6,1)} ${f(t + 3,1)} 2 ${f(H + 2.4,1)} -2 ${f(H,1)}Z`;
  return d;
}
const SNOW_BTN = capPath(480, 22, { t: 9, amp: 2.2, waves: 8, hang: 18 });
const SNOW_CARD = capPath(288, 28, { t: 10, amp: 2.4, waves: 5, hang: 24 });

function snowLayers(T) {
  const layers = [
    ['a', 0.9, [[34, 14, 1.1], [118, 58, 1.4], [186, 31, 0.9], [264, 78, 1.3], [338, 17, 1], [412, 52, 1.5], [498, 24, 0.95], [586, 70, 1.2], [672, 38, 1.3], [748, 14, 1], [812, 62, 1.1], [16, 44, 1], [92, 92, 1.2], [150, 12, 0.9], [214, 60, 1.3], [290, 40, 1], [366, 76, 1.2], [440, 18, 1.1], [520, 66, 1.3], [602, 44, 0.95], [690, 78, 1.2], [782, 42, 1]]],
    ['b', 0.75, [[68, 44, 1.7], [152, 84, 1.5], [226, 22, 1.9], [306, 65, 1.4], [382, 88, 1.6], [456, 36, 1.8], [542, 76, 1.5], [624, 18, 1.7], [708, 56, 1.9], [778, 84, 1.5], [28, 88, 1.6], [104, 30, 1.8], [176, 52, 1.5], [250, 90, 1.7], [330, 30, 1.6], [408, 68, 1.9], [488, 46, 1.5], [570, 12, 1.8], [648, 62, 1.6], [728, 24, 1.7], [796, 60, 1.5]]],
    ['c', 0.5, [[52, 74, 2.4], [138, 20, 2], [248, 48, 2.6], [322, 8, 2.1], [438, 66, 2.3], [518, 40, 2.7], [604, 86, 2], [694, 30, 2.4], [764, 68, 2.2], [826, 22, 2.5], [12, 18, 2.2], [98, 62, 2.6], [178, 86, 2.1], [286, 70, 2.5], [372, 26, 2.3], [466, 90, 2.4], [556, 58, 2.2], [642, 36, 2.6], [734, 88, 2.1], [808, 48, 2.5]]],
  ];
  return layers
    .map(([name, op, flakes]) => {
      const id = `q-flk-${name}`;
      const circles = flakes.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('');
      return `<g class="q-anim q-snow-${name}" fill="${T.snowTop}" opacity="${op}"><g id="${id}">${circles}</g><use href="#${id}" y="332"/></g>`;
    })
    .join('');
}

function bgGarland(T) {
  const x0 = 212, y0 = 7, cx = 510, cy = 44, x1 = 806, y1 = 7;
  const ts = [0.08, 0.2, 0.33, 0.47, 0.6, 0.74, 0.88];
  const pt = (t) => {
    const u = 1 - t;
    return [u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1];
  };
  let g = `<g id="q-bg-garland"><path d="M${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}" fill="none" stroke="${T.decoCord}" stroke-width="1"/><circle cx="${x0}" cy="${y0}" r="2.6" fill="${T.decoGold}"/><circle cx="${x1}" cy="${y1}" r="2.6" fill="${T.decoGold}"/>`;
  const bulbGroups = ['', ''];
  ts.forEach((t, i) => {
    const [x, y] = pt(t), xr = f(x, 1), yr = f(y, 1);
    g += `<path d="M${xr} ${yr}v1.4" stroke="${T.decoCord}" stroke-width=".7"/>`;
    // all bulbs share two group-level opacity loops instead of seven individual animations
    bulbGroups[i % 2] += `<g transform="translate(${xr} ${yr})"><circle cy="3.1" r="3.4" fill="${T.decoGlow}"/><circle cy="3.1" r="1.85" fill="${i % 2 ? T.twinkle : T.decoGold}"/><circle cx="-.5" cy="2.5" r=".55" fill="${T.snowTop}" opacity=".85"/></g>`;
  });
  g += `<g class="q-anim q-blink" style="--dl:-.2s">${bulbGroups[0]}</g><g class="q-anim q-blink" style="--dl:-1.5s">${bulbGroups[1]}</g>`;
  // extra hanging charms: a gold star and a crystal snowflake (free spots between bulbs)
  g += `<path d="M361 20.9v8.4" stroke="${T.decoCord}" stroke-width=".8" fill="none"/><g class="q-anim q-tw" style="--td:3.6s;--dl:-.8s"><circle cx="361" cy="35.4" r="6.2" fill="${T.decoGlow}"/><path d="M361 28.6l1.9 4.6 4.9.4-3.7 3.3 1.1 4.8-4.2-2.6-4.2 2.6 1.1-4.8-3.7-3.3 4.9-.4Z" fill="${T.starGold}" stroke="${T.decoBoxEdge}" stroke-width=".45" stroke-linejoin="round"/></g>`;
  g += `<path d="M607 23.6v10.4" stroke="${T.decoCord}" stroke-width=".8" fill="none"/><g class="q-anim q-tw" style="--td:4.4s;--dl:-2.1s"><circle cx="607" cy="40" r="6.4" fill="${T.decoGlow}"/><use href="#q-flk" transform="translate(607 40) scale(1.45)" color="${T.snowTop}" opacity=".92"/></g>`;
  g += `<use href="#q-ball" transform="translate(282 43)"/><use href="#q-ball" transform="translate(740 43)"/>`;
  // v2: a pair of golden bells in the centre of the arc
  g += `<path d="M466 23.4v9M552 23.4v9" stroke="${T.decoCord}" stroke-width=".8" fill="none"/><g class="q-anim q-tw" style="--td:5s;--dl:-1.4s"><circle cx="466" cy="37.4" r="6.4" fill="${T.decoGlow}"/><use href="#q-bell" transform="translate(466 37.4) scale(1.15)"/><circle cx="552" cy="37.4" r="6.4" fill="${T.decoGlow}"/><use href="#q-bell" transform="translate(552 37.4) scale(1.15)"/></g></g>`;
  return g;
}

function bgClusters(T) {
  const L = `<g class="q-anim q-pop" style="--d:480ms"><use href="#q-ginger" transform="translate(42 292)"/><use href="#q-bell" transform="translate(64 304) scale(1.05)"/><use href="#q-gift" transform="translate(83 303) scale(1.1)"/><use href="#q-holly" transform="translate(116 306) scale(.95)"/><use href="#q-cane" transform="translate(132 290) scale(.95)"/><use href="#q-pine" transform="translate(162 306) scale(1.05)"/></g>`;
  const R = `<g class="q-anim q-pop" style="--d:560ms"><use href="#q-gift" transform="translate(660 304) scale(1.05)"/><use href="#q-cane" transform="translate(680 291) scale(.95)"/><use href="#q-holly" transform="translate(704 306) scale(.95)"/><use href="#q-bell" transform="translate(724 304) scale(1.05)"/><use href="#q-ginger" transform="translate(746 294) scale(.95)"/><use href="#q-pine" transform="translate(632 306) scale(1)"/></g>`;
  return `<g id="q-bg-decor">${L}${R}</g>`;
}

function starD(s) {
  const q = s * 0.18;
  return `M0-${s}Q${q}-${q} ${s} 0Q${q} ${q} 0 ${s}Q-${q} ${q}-${s} 0Q-${q}-${q} 0-${s}Z`;
}

// ---- richer winter-night sky: moon, starfield, constellations, crystal flakes ----
function skyDetails(T) {
  const mx = 704, my = 35;
  let out = `<g id="q-sky">`;
  out += `<circle cx="${mx}" cy="${my}" r="38" fill="url(#q-moonhalo)"/>`;
  out += `<circle cx="${mx}" cy="${my}" r="11.5" fill="url(#q-moon)" stroke="${T.capEdge}" stroke-width=".7"/>`;
  out += `<circle cx="${mx - 3.6}" cy="${my - 2.6}" r="2.6" fill="${T.moonCrater}"/><circle cx="${mx + 3.4}" cy="${my + 1.6}" r="1.9" fill="${T.moonCrater}"/><circle cx="${mx - 1.2}" cy="${my + 4.4}" r="1.3" fill="${T.moonCrater}" opacity=".8"/>`;
  // constellations (very faint thin lines + pinpoint stars)
  const con = [
    [[318, 14], [348, 29], [384, 18], [410, 37]],
    [[752, 14], [778, 28], [805, 18], [826, 32]],
  ];
  con.forEach((pts) => {
    out += `<path d="M${pts.map((p) => p.join(' ')).join('L')}" fill="none" stroke="${T.constel}" stroke-width=".7" stroke-linecap="round" stroke-linejoin="round"/>`;
    pts.forEach(([x, y], i) => {
      out += `<circle cx="${x}" cy="${y}" r="${f(1 + (i % 2) * 0.3, 1)}" fill="${T.star}" opacity=".8"/>`;
    });
  });
  // sparkle stars (some twinkle via opacity only)
  const sparkles = [
    [238, 24, 2.4, 0], [290, 44, 1.8, 1], [332, 34, 2.2, 0], [398, 12, 1.7, 0],
    [438, 34, 2.6, 0], [486, 14, 1.8, 0], [540, 40, 2.2, 0], [596, 14, 1.7, 0],
    [642, 39, 2.5, 0], [762, 43, 2.0, 1], [792, 26, 2.3, 0], [822, 24, 1.8, 0],
    [180, 22, 2.0, 0], [500, 56, 2.1, 0], [578, 30, 1.7, 0], [710, 20, 2.0, 0],
  ];
  sparkles.forEach(([x, y, s, live], i) => {
    const d = starD(s);
    if (live) {
      out += `<g transform="translate(${x} ${y})"><g class="q-anim q-tw" style="--td:${f(3.2 + (i % 4) * 0.7, 1)}s;--dl:${f(-i * 0.6, 1)}s"><circle r="${f(s * 2.2, 1)}" fill="url(#q-twg)"/><path d="${d}" fill="${i % 2 ? T.star : T.tw}"/></g></g>`;
    } else {
      out += `<g transform="translate(${x} ${y})" opacity=".78"><path d="${d}" fill="${i % 2 ? T.star : T.tw}"/></g>`;
    }
  });
  // pinpoint stars
  const dots = [
    [226, 12, 0.9], [252, 40, 0.7], [270, 16, 1.0], [304, 28, 0.7], [322, 46, 0.8],
    [354, 14, 0.7], [370, 40, 1.0], [414, 22, 0.7], [428, 44, 0.8], [462, 8, 0.9],
    [478, 36, 0.7], [504, 30, 0.8], [524, 12, 0.7], [558, 22, 0.9], [574, 44, 0.7],
    [612, 10, 0.8], [628, 28, 0.7], [664, 12, 0.9], [676, 44, 0.7], [682, 24, 0.8],
    [736, 38, 0.8], [746, 8, 0.7], [772, 8, 0.9], [786, 46, 0.7], [814, 12, 0.8],
    [832, 40, 0.9], [12, 112, 0.9], [8, 196, 0.8], [14, 250, 0.9], [828, 128, 0.8],
    [834, 196, 0.9], [826, 250, 0.8], [836, 274, 0.7], [6, 276, 0.8],
  ];
  dots.forEach(([x, y, r], i) => {
    out += `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 3 ? T.star : T.tw}" opacity="${f(0.45 + (i % 4) * 0.12, 2)}"/>`;
  });
  // small drifting crystal snowflakes in the sky
  const flakes = [
    [256, 42, 1.25, 0, 0.34], [444, 10, 0.95, 1, 0.3], [556, 46, 1.35, 0, 0.32],
    [820, 16, 0.9, 1, 0.36], [12, 154, 1.15, 0, 0.34], [830, 166, 1.2, 1, 0.36],
    [168, 30, 0.9, 0, 0.3], [504, 60, 1.0, 1, 0.28],
  ];
  flakes.forEach(([x, y, s, alt, op]) => {
    out += `<use href="#q-flk" transform="translate(${x} ${y}) scale(${s})" color="${alt ? T.flakeAlt : T.flake}" opacity="${op}"/>`;
  });
  out += `</g>`;
  return out;
}

function cabin(T, x, y, s) {
  const icicles = [-12.5, -8.5, -4, 3.5, 8.5, 12.5]
    .map((ix, i) => `<path d="M${ix} -13.2l${i % 2 ? 1.1 : 1.4} ${i % 3 ? 3.2 : 4.2} ${i % 2 ? 1.1 : -1.4} -${i % 3 ? 3.2 : 4.2}Z" fill="${T.mtnSnow}" opacity=".78"/>`)
    .join('');
  return `<g transform="translate(${x} ${y}) scale(${s})">
<ellipse cx="0" cy="1" rx="25" ry="3.6" fill="${T.gshadow}" opacity=".7"/>
<circle cx="0" cy="-11" r="32" fill="url(#q-cabinGlow)"/>
<rect x="7" y="-32" width="5.4" height="12" rx="1.1" fill="url(#q-cabinWall)" stroke="${T.capEdge}" stroke-width=".5"/>
<rect x="6" y="-33.6" width="7.4" height="2.8" rx="1.1" fill="${T.mtnSnow}"/>
<path d="M9.7-35C7.8-38.4 12.4-40.2 10.6-43.8 9.2-46.6 12.8-48 11.6-51" fill="none" stroke="${T.smoke}" stroke-width="1.4" stroke-linecap="round" opacity=".62"/>
<rect x="-13" y="-17" width="26" height="17" rx="1.5" fill="url(#q-cabinWall)" stroke="${T.capEdge}" stroke-width=".55"/>
<path d="M-12-12H12M-12-7H12M-12-2H12" fill="none" stroke="${T.cabinLog}" stroke-width=".65"/>
<rect x="-4" y="-9.2" width="7.6" height="9.2" rx="1.5" fill="${T.cabinDoor}"/>
<circle cx="1.8" cy="-4.6" r=".55" fill="${T.cabinWindow}"/>
<rect x="-10.8" y="-13.8" width="5.6" height="5.6" rx="1.1" fill="${T.cabinWindow}" stroke="${T.cabinWindowEdge}" stroke-width=".5"/>
<rect x="5.2" y="-13.8" width="5.6" height="5.6" rx="1.1" fill="${T.cabinWindow}" stroke="${T.cabinWindowEdge}" stroke-width=".5"/>
<path d="M-8-13.8V-8.2M-10.8-11H-5.2M8-13.8V-8.2M5.2-11H10.8" fill="none" stroke="${T.cabinDoor}" stroke-width=".45" opacity=".55"/>
<path d="M-19-15L0-30.5L19-15L16.4-12.4H-16.4Z" fill="url(#q-cabinRoof)" stroke="${T.capEdge}" stroke-width=".6" stroke-linejoin="round"/>
<path d="M-15-16.2L0-27.6L15-16.2" fill="none" stroke="${T.mtnSnow}" stroke-width="1.1" stroke-linecap="round" opacity=".78"/>
<circle cx="0" cy="-21.8" r="2.8" fill="${T.cabinWindow}" stroke="${T.cabinWindowEdge}" stroke-width=".5"/>
<path d="M-2.8-21.8H2.8M0-24.6V-19" fill="none" stroke="${T.cabinDoor}" stroke-width=".45" opacity=".6"/>
${icicles}
</g>`;
}

// ---- distant snowy ridges, pine forest and two tiny lit cabins (below the glass cards) ----
// ridge polyline shared by the far mountain fill, its edge and the snow caps
const FAR = [
  [0, 310], [28, 298], [52, 304], [78, 292], [100, 281], [124, 296], [146, 291], [172, 304],
  [198, 295], [224, 276], [246, 289], [270, 300], [296, 290], [322, 302], [346, 283], [370, 292],
  [396, 304], [420, 292], [444, 285], [470, 301], [494, 293], [520, 304], [548, 292], [574, 279],
  [600, 292], [628, 282], [654, 300], [680, 292], [706, 303], [730, 294], [756, 304], [780, 287],
  [802, 296], [824, 285], [840, 294],
];
const ridgeD = FAR.map(([x, y], i) => (i ? `L${x} ${y}` : `M${x} ${y}`)).join('');

// A snow cap hugs the ridge: up one side to the peak, down the other, closed
// with a scalloped drift edge so it reads as settled snow, not a paper triangle.
function capShape(px, py, lx, ly, rx, ry, t) {
  const Lx = px + (lx - px) * t, Ly = py + (ly - py) * t;
  const Rx = px + (rx - px) * t, Ry = py + (ry - py) * t;
  const dx = Rx - Lx;
  const prom = Math.min(ly - py, ry - py);
  const dip = t * prom * 0.72 + 1.1;
  const base = Math.max(Ly, Ry);
  const m1x = Lx + dx * 0.55, m1y = base + dip;
  const bottom =
    `C${f(Rx - dx * 0.17)} ${f(Ry + dip * 0.95)} ${f(Rx - dx * 0.36)} ${f(m1y)} ${f(m1x)} ${f(m1y)}` +
    `C${f(Lx + dx * 0.35)} ${f(m1y)} ${f(Lx + dx * 0.15)} ${f(Ly + dip * 0.8)} ${f(Lx)} ${f(Ly)}`;
  const top = `M${f(Lx)} ${f(Ly)}L${px} ${py}L${f(Rx)} ${f(Ry)}`;
  return { d: `${top}${bottom}Z`, edge: `M${f(Rx)} ${f(Ry)}${bottom}`, top, Lx, Ly, Rx, Ry, prom, t, dip };
}

// nearer hills: crest as cubic segments (start point is 0,316)
const HILL = [
  [28, 310, 56, 314, 84, 311], [118, 307, 148, 315, 176, 316], [208, 317, 232, 308, 262, 307],
  [294, 306, 320, 316, 350, 317], [382, 318, 408, 308, 438, 306], [468, 304, 496, 312, 524, 314],
  [556, 316, 580, 309, 610, 310], [642, 311, 668, 320, 700, 318], [730, 316, 756, 310, 784, 308],
  [806, 307, 824, 312, 840, 314],
];
const nearEdge = `M0 316${HILL.map((s) => `C${s[0]} ${s[1]} ${s[2]} ${s[3]} ${s[4]} ${s[5]}`).join('')}`;
// snow drift sitting on top of the crest (reads as white against the dark ridge)
const driftH = (x) => 2.6 + 2.1 * (0.5 + 0.5 * Math.sin(x / 95 + 1.2));
function driftBand() {
  let top = `M0 ${f(316 - driftH(0))}`;
  for (const s of HILL) {
    top += `C${f(s[0])} ${f(s[1] - driftH(s[0]))} ${f(s[2])} ${f(s[3] - driftH(s[2]))} ${f(s[4])} ${f(s[5] - driftH(s[4]))}`;
  }
  let back = '';
  for (let i = HILL.length - 1; i >= 0; i--) {
    const s = HILL[i];
    const sx = i === 0 ? 0 : HILL[i - 1][4];
    const sy = i === 0 ? 316 : HILL[i - 1][5];
    back += `C${s[2]} ${s[3]} ${s[0]} ${s[1]} ${sx} ${sy}`;
  }
  return `${top}L840 314${back}Z`;
}

function horizon(T) {
  let out = `<g id="q-horizon">`;
  out += `<path d="${ridgeD}L840 332L0 332Z" fill="url(#q-mtnFar)" opacity=".96"/>`;
  out += `<path d="${ridgeD}" fill="none" stroke="${T.mtnEdge}" stroke-width=".9" stroke-linejoin="round" opacity=".65"/>`;
  // snow caps on every prominent peak, hugging the ridge with a drifted edge
  for (let i = 1; i < FAR.length - 1; i++) {
    const [px, py] = FAR[i];
    const [lx, ly] = FAR[i - 1];
    const [rx, ry] = FAR[i + 1];
    if (!(py < ly && py < ry)) continue;
    const prom = Math.min(ly - py, ry - py);
    if (prom < 9) continue;
    const cap = capShape(px, py, lx, ly, rx, ry, 0.47 + (i % 3) * 0.045);
    out += `<path d="${cap.d}" fill="url(#q-capSnow)"/>`;
    out += `<path d="${cap.edge}" fill="none" stroke="${T.mtnSnowShade}" stroke-width="1" stroke-linecap="round" opacity=".55"/>`;
    out += `<path d="${cap.top}" fill="none" stroke="rgba(255,255,255,.92)" stroke-width=".9" stroke-linecap="round" stroke-linejoin="round"/>`;
    // two short crevasse strokes running parallel to the ridge
    const off = cap.t * cap.prom * 0.42;
    for (const [sx, sy] of [[cap.Lx, cap.Ly], [cap.Rx, cap.Ry]]) {
      const ax = sx + (px - sx) * 0.4, ay = sy + (py - sy) * 0.4 + off;
      out += `<path d="M${f(ax)} ${f(ay)}L${f(ax + (px - sx) * 0.34)} ${f(ay + (py - sy) * 0.34)}" fill="none" stroke="${T.mtnSnowShade}" stroke-width=".9" stroke-linecap="round" opacity=".5"/>`;
    }
  }
  // nearer snow hills
  out += `<path d="${nearEdge}L840 332H0Z" fill="url(#q-mtnNear)"/>`;
  out += `<path d="${driftBand()}" fill="${T.mtnSnow}" opacity=".92"/>`;
  out += `<path d="${driftBand()}" fill="none" stroke="rgba(255,255,255,.85)" stroke-width=".7" stroke-linejoin="round"/>`;
  out += `<path d="${nearEdge}" fill="none" stroke="${T.mtnSnow}" stroke-width="1.25" stroke-linecap="round" opacity=".82"/>`;
  // pine forest along the ridge
  const pines = [
    [16, 316, 0.62], [38, 315, 0.8], [72, 317, 0.68], [118, 315, 0.74], [150, 316, 0.6],
    [172, 315, 0.9], [196, 317, 0.7], [214, 316, 0.55], [282, 316, 0.7], [300, 315, 0.58],
    [326, 317, 0.84], [352, 315, 0.62], [378, 317, 0.74], [406, 316, 0.58], [438, 315, 0.8],
    [468, 317, 0.66], [500, 316, 0.55], [522, 315, 0.72], [548, 316, 0.6], [568, 315, 0.85],
    [590, 317, 0.68], [640, 316, 0.78], [666, 315, 0.6], [696, 317, 0.74], [728, 315, 0.56],
    [752, 316, 0.82], [780, 317, 0.64], [806, 315, 0.72], [830, 316, 0.58],
  ];
  out += pines.map(([x, y, s]) => `<use href="#q-pine" transform="translate(${x} ${y}) scale(${s})"/>`).join('');
  // scattered snow tufts on the hills
  const tufts = [[60, 313, 1.1], [138, 315, 1.4], [228, 313, 1.2], [310, 313, 1.3], [398, 312, 1.2], [480, 313, 1.4], [552, 314, 1.1], [670, 316, 1.3], [730, 316, 1.1], [798, 312, 1.2]];
  out += `<g fill="${T.mtnSnow}" opacity=".75">${tufts.map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r * 2.4}" ry="${r * 0.55}"/>`).join('')}</g>`;
  // tiny cabins with warm windows + chimney smoke
  out += cabin(T, 246, 315, 0.95) + cabin(T, 612, 315, 0.88);
  out += `</g>`;
  return out;
}

function backdrop(T) {
  let out = `<rect width="840" height="332" fill="${T.bg0}"/><rect width="840" height="332" fill="url(#q-bg)"/><ellipse cx="420" cy="42" rx="340" ry="78" fill="url(#q-glow)"/><rect width="840" height="20" fill="url(#q-top)"/><rect width="86" height="332" fill="url(#q-left)"/><rect x="754" width="86" height="332" fill="url(#q-right)"/><ellipse cx="168" cy="22" rx="230" ry="36" fill="url(#q-sheen)" opacity=".6" transform="rotate(-4 168 22)"/><ellipse cx="690" cy="76" rx="200" ry="32" fill="url(#q-sheen)" opacity=".45" transform="rotate(-4 690 76)"/><rect width="840" height="332" fill="url(#q-noise)"/>`;
  out += `<g><ellipse cx="300" cy="30" rx="300" ry="34" fill="url(#q-rib1)"/></g><g><ellipse cx="560" cy="68" rx="280" ry="32" fill="url(#q-rib2)"/></g>`;
  out += skyDetails(T);
  out += snowLayers(T);
  out += `<g class="q-anim q-drift">${[[142, 70, 15], [92, 26, 9], [704, 28, 11], [762, 72, 16], [186, 96, 7], [524, 30, 10], [20, 190, 12], [824, 150, 13]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#q-bokeh)"/>`).join('')}</g>`;
  out += horizon(T);
  const ferns = [[1, 50, 4, 34, 11, 1.1], [1, 330, 318, 32, 17, 1.0], [839, 48, 176, 34, 23, 1.1], [839, 330, 222, 30, 31, 1.0]];
  out += ferns.map(([x, y, a, len, seed, w]) => fernSvg(fern(x, y, a, len, seed), T.fern, w, [0.62, 0.5, 0.38])).join('');
  const specks = [[22, 34], [47, 68], [78, 18], [118, 42], [154, 26], [188, 62], [604, 18], [650, 32], [690, 60], [728, 26], [768, 54], [800, 72], [826, 92], [16, 142], [14, 238], [826, 182], [828, 270], [300, 312], [560, 312]];
  const sp = specks.map(([x, y]) => { const s = 2 + ((x * 7 + y) % 5) * 0.45; return `M${f(x - s, 1)} ${y}H${f(x + s, 1)}M${x} ${f(y - s, 1)}V${f(y + s, 1)}`; }).join('');
  out += `<path d="${sp}" fill="none" stroke="${T.speck}" stroke-width=".8" stroke-linecap="round" opacity=".35"/>`;
  const stars = [[64, 24, 6, 8, 3, 0.9], [776, 22, 5.5, 14, 7, 0.9], [33, 82, 4, 12, 13, 0.7], [808, 86, 4, 10, 15, 0.7]];
  out += `<g stroke="${T.star}" fill="none" stroke-width=".9" opacity=".5">${stars.map(([x, y, r, rot, seed, w]) => `<g transform="translate(${x} ${y}) scale(${w}) translate(${-x} ${-y})">${crystalStar(x, y, r, rot, seed)}</g>`).join('')}</g>`;
  out += bgGarland(T) + bgClusters(T);
  out += `<g fill="${T.twinkle}"><path class="q-anim q-twinkle" style="--td:4.8s;--dl:0s" d="M114 18l1.2 3.8 3.8 1.2-3.8 1.2-1.2 3.8-1.2-3.8-3.8-1.2 3.8-1.2Z"/><path class="q-anim q-twinkle" style="--td:5.6s;--dl:-2s" d="M726 70l1 3.2 3.2 1-3.2 1-1 3.2-1-3.2-3.2-1 3.2-1Z"/><path class="q-anim q-twinkle" style="--td:6.2s;--dl:-1.1s" d="M330 300l1 3.2 3.2 1-3.2 1-1 3.2-1-3.2-3.2-1 3.2-1Z"/></g>`;
  out += `<ellipse cx="420" cy="328" rx="320" ry="20" fill="url(#q-vign)"/>`;
  return `<g id="q-backdrop">${out}</g>`;
}

function header(T) {
  let petals = '';
  for (let k = 0; k < 12; k++) {
    const a = (k * Math.PI) / 6;
    petals += `<circle cx="${f(38 + Math.cos(a) * 9.6)}" cy="${f(26 + Math.sin(a) * 9.6)}" r="5.4"/>`;
  }
  // v4.1: heading nudged right/down (user's Figma edit) so the seal clears the
  // rounded top-left corner and sits on the same optical line as the plaques.
  return `<g id="q-heading"><g transform="translate(11 4)">
<circle cx="38" cy="26" r="26" fill="url(#q-sealglow)"/>
<g class="q-anim q-medin">
<g fill="url(#q-seal)">${petals}<circle cx="38" cy="26" r="12.6"/></g>
<circle cx="38" cy="26" r="12.6" fill="none" stroke="${T.sealEdge}" stroke-width=".9"/>
<circle cx="36.8" cy="24.8" r="5.6" fill="none" stroke="${T.sealCut}" stroke-width="2.6"/>
<path d="M40.8 28.8L44.8 32.8" fill="none" stroke="${T.sealCut}" stroke-width="2.6" stroke-linecap="round"/>
<path d="M28.6 21.2A11 11 0 0 1 37.4 15.2" fill="none" stroke="${T.sealHi}" stroke-width="1.1" stroke-linecap="round" opacity=".8"/>
</g>
<g transform="translate(62 ${f(26 + 0.35 * 26, 1)}) scale(26)"><g class="q-anim q-tin" style="--d:120ms" fill="${T.title}">${textUses(TITLE, 26)}</g></g>
</g>
<g transform="translate(804 26)"><path class="q-anim q-tw" style="--dl:-.3s" d="M0-3.6Q.4-.4 3.6 0Q.4.4 0 3.6Q-.4.4-3.6 0Q-.4-.4 0-3.6Z" fill="${T.tw}"/></g>
</g>`;
}

function button(T, i, key, size) {
  const y = [54,130,206][i];
  const w = textW(key, size);
  const tx = (480 - w) / 2;
  const base = 32 + 0.35 * size;
  const arcTop = T.dark ? 'rgba(242,251,255,.78)' : 'rgba(255,255,255,.98)';
  const arcBot = T.dark ? 'rgba(76,195,242,.5)' : 'rgba(76,195,242,.35)';
  return `<g transform="translate(24 ${y})"><g class="q-anim q-pop" style="--d:${80 + i * 90}ms">
<rect y="5" width="480" height="64" rx="22" fill="${T.btnShadow}" opacity=".55"/>
<rect width="480" height="64" rx="22" fill="url(#q-bfill)"/>
<g clip-path="url(#q-btnclip)">
<path d="M0 25L150 0H232L0 57Z" fill="url(#q-sheenA)"/>
<path d="M0 58L312 0H342L0 63Z" fill="url(#q-sheenB)"/>
<path d="M358 64L480 12V64Z" fill="url(#q-iceRefl)"/>
<path d="M0 56C70 64 160 64 240 62C330 60 410 63 480 55V64H0Z" fill="${T.btnBotShadow}" opacity=".4"/>
</g>
<rect x=".6" y=".6" width="478.8" height="62.8" rx="21.5" fill="none" stroke="url(#q-rim)" stroke-width="1.4"/>
<path d="M42 61.8H438" fill="none" stroke="${arcBot}" stroke-width="1.2" stroke-linecap="round"/>
<g class="q-anim q-capgrow" style="--cd:${650 + i * 140}ms"><use href="#q-snowbtn" transform="translate(0 3)" fill="url(#q-capsh)" opacity=".55"/><use href="#q-snowbtn" fill="url(#q-cap)" stroke="${T.capEdge}" stroke-width="1.1"/><path d="M22 3.2H458" fill="none" stroke="${T.capHi}" stroke-width="1.5" stroke-linecap="round" opacity=".78"/><path d="M8 9.8C8 6.8 12 4.6 17 4.2" fill="none" stroke="${T.capHi}" stroke-width="1.3" stroke-linecap="round" opacity=".65"/><path d="M102 11.2l2 6.4 2.2-6.6M238 12l2 7.2 2.2-7.2M372 11.4l2 6.2 2.2-6.4" fill="url(#q-cap)" stroke="${T.capEdge}" stroke-width=".7" stroke-linejoin="round"/><circle cx="54" cy="5.4" r="1" fill="${T.capHi}" opacity=".85"/><circle cx="176" cy="4.2" r=".9" fill="${T.capHi}" opacity=".75"/><circle cx="306" cy="4.6" r="1" fill="${T.capHi}" opacity=".8"/><circle cx="428" cy="5.6" r=".9" fill="${T.capHi}" opacity=".75"/><path d="M60 11.6Q64 18 72 19M420 11.2Q414 17 405 17.6" fill="none" stroke="${CAP_DRIP}" stroke-width="2" stroke-linecap="round" opacity=".8"/></g>
<use href="#q-flk" transform="translate(21 32) scale(.9)" color="${T.flake}" opacity=".85"/>
<circle cx="460" cy="32" r="9" fill="url(#q-twg)"/>
<g transform="translate(460 32)"><path class="q-anim q-tw" style="--dl:${f(i * 0.5, 1)}s" d="M0-4.2Q.4-.4 4.2 0Q.4.4 0 4.2Q-.4.4-4.2 0Q-.4-.4 0-4.2Z" fill="${T.tw}"/></g>
<g transform="translate(${f(tx, 2)} ${f(base, 2)}) scale(${size})" fill="${T.text}">${textUses(key, size)}</g>
</g></g>`;
}

function plaque(T) {
  const { wire, bulbs } = garland(T);
  const aG = bez([[26, 12], [98, 40], [190, 40], [262, 12]], 0.07);
  const aI = bez([[26, 12], [98, 40], [190, 40], [262, 12]], 0.93);
  const capSnow = `<g class="q-anim q-capgrow" style="--cd:420ms"><use href="#q-snowcard" transform="translate(0 3)" fill="url(#q-capsh)" opacity=".55"/><use href="#q-snowcard" fill="url(#q-cap)" stroke="${T.capEdge}" stroke-width="1"/><path d="M30 3.6H258" fill="none" stroke="${T.capHi}" stroke-width="1.6" stroke-linecap="round" opacity=".8"/><path d="M12 10.6C12 7.4 17 5.2 23 4.8" fill="none" stroke="${T.capHi}" stroke-width="1.4" stroke-linecap="round" opacity=".65"/><path d="M70 12.2l2.1 6.6 2.3-6.8M146 13l2.2 7.6 2.4-7.6M218 12.4l2.1 6.4 2.3-6.6" fill="url(#q-cap)" stroke="${T.capEdge}" stroke-width=".7" stroke-linejoin="round"/><circle cx="56" cy="5.6" r="1.1" fill="${T.capHi}" opacity=".85"/><circle cx="112" cy="4.2" r="1" fill="${T.capHi}" opacity=".75"/><circle cx="176" cy="4.4" r="1.1" fill="${T.capHi}" opacity=".8"/><circle cx="236" cy="5.4" r="1" fill="${T.capHi}" opacity=".75"/><path d="M38 12.4Q43 19 52 20M252 12Q247 18 238 18.6" fill="none" stroke="${CAP_DRIP}" stroke-width="2.1" stroke-linecap="round" opacity=".8"/></g>`;
  const flk = [[270, 60, 7.5, 0.82, 0], [22, 88, 6.2, 0.72, 1], [266, 164, 6.8, 0.75, 0], [28, 172, 5.2, 0.65, 1]];
  const twR = [[60, 44, 3.2, 0.85, 0], [224, 48, 3.6, 0.88, 0], [82, 160, 2.8, 0.7, 1], [216, 168, 3.2, 0.8, 1], [22, 132, 2.4, 0.6, 0], [268, 118, 2.8, 0.68, 1], [244, 38, 2.4, 0.6, 1], [144, 32, 2.6, 0.72, 1], [106, 44, 2, 0.6, 0]];
  const dust = [[30, 60, 1.2, 0.35], [258, 84, 1.4, 0.35], [282, 46, 1.2, 0.3], [14, 148, 1, 0.3], [272, 188, 1.5, 0.4], [44, 170, 1.1, 0.3], [260, 224, 1.2, 0.35], [74, 64, 1, 0.28], [100, 28, 1.1, 0.3], [186, 28, 1.2, 0.3], [128, 52, 1, 0.28], [248, 62, 1.1, 0.3]];
  const sheen = `<path d="M0 104L126 0H180L0 142Z" fill="url(#q-sheenA)"/><path d="M0 168L214 0H228L0 185Z" fill="url(#q-sheenB)"/><path d="M180 240L288 176V240Z" fill="url(#q-iceRefl)"/>`;
  const rim = `<rect x=".55" y=".55" width="286.9" height="238.9" rx="27.5" fill="none" stroke="url(#q-rim)" stroke-width="1.3"/><path d="M104 3.4H184" fill="none" stroke="url(#q-arcL)" stroke-width="1.4" stroke-linecap="round"/><path d="M56 236.6H232" fill="none" stroke="url(#q-bot)" stroke-width="1.3" stroke-linecap="round"/>`;
  // v4.1: the glass card was scaled down ~0.94 and re-anchored (user's Figma edit)
  // to open up margins on the right and bottom edges; content scales with it.
  let out = `<g transform="translate(526 49) scale(0.9425)"><g class="q-anim q-pop" style="--d:150ms"><rect y="6" width="288" height="240" rx="28" fill="${T.plqShadow}" opacity=".5"/><rect width="288" height="240" rx="28" fill="url(#q-pfill)"/><g clip-path="url(#q-plqclip)">${sheen}${fireplace(T)}</g>${rim}</g>`;
  out += `<g class="q-anim q-pop" style="--d:200ms">${wire}${bulbs}</g>`;
  out += ornament(T, 44, 106, 12, aG, 'ornG') + ornament(T, 244, 105, 10, aI, 'ornI');
  // snow caps sit on the card's top edge and overhang it upwards (user's Figma edit)
  out += capSnow;
  let fl = '';
  flk.forEach(([x, y, r, op, alt], i) => {
    const sc = f(r / 5.2, 2);
    const live = i === 0 || i === 2;
    const den = alt ? T.flakeAlt : T.flake;
    fl += `<g transform="translate(${x} ${y}) scale(${sc})"><use${live ? ` class="q-anim q-blink" style="--dl:${f(-i * 0.8, 1)}s"` : ''} href="#q-flk" color="${den}" opacity="${op}"/></g>`;
  });
  out += fl;
  twR.forEach(([x, y, s, op, alt], i) => {
    const star = `M0-${s}Q.4-.4 ${s} 0Q.4.4 0 ${s}Q-.4.4-${s} 0Q-.4-.4 0-${s}Z`;
    const live = i === 0 || i === 1 || i === 3;
    out += `<g transform="translate(${x} ${y})"><circle r="${f(s * 2.6, 1)}" fill="url(#q-twg)"/>${live ? `<g class="q-anim q-tw" style="--dl:${f(-i * 0.55, 1)}s;--td:${f(2.4 + (i % 3) * 0.5, 1)}s"><path d="${star}" fill="${alt ? T.tw : T.twMain}" opacity="${op}"/></g>` : `<path d="${star}" fill="${alt ? T.tw : T.twMain}" opacity="${f(op * 0.85, 2)}"/>`}</g>`;
  });
  dust.forEach(([x, y, r, a]) => { out += `<circle cx="${x}" cy="${y}" r="${r}" fill="${a ? R(T.dustHex, a) : T.dust}"/>`; });
  out += '</g>';
  return out;
}

// ---- falling snow, frost cycle, bottom snow lip ----
function fallingSnow(T) {
  const flk = [
    [86, 9.6, 0.5, -1.4, 0], [258, 11.8, 0.42, -5.2, 1], [548, 10.4, 0.46, -3.4, 0], [716, 12.4, 0.5, -8.1, 1],
    [24, 8.8, 0.62, -2.2, 1], [120, 10.9, 0.54, -6.8, 0], [168, 9.2, 0.44, -0.6, 1], [214, 12.6, 0.58, -9.4, 0],
    [306, 10.1, 0.5, -4.1, 1], [350, 11.4, 0.64, -7.7, 0], [402, 8.9, 0.42, -3.0, 1], [452, 12.9, 0.56, -10.6, 0],
    [498, 10.7, 0.48, -5.8, 1], [592, 9.4, 0.6, -1.9, 0], [634, 11.6, 0.46, -8.9, 1], [682, 12.1, 0.56, -4.6, 0],
    [756, 9.9, 0.62, -6.2, 1], [802, 11.2, 0.5, -2.8, 0], [826, 13.4, 0.42, -11.2, 1], [62, 13.8, 0.6, -9.8, 0],
  ];
  let out = '';
  flk.forEach(([x, dur, sc, dl, alt]) => {
    out += `<g transform="translate(${x} 0)"><g class="q-anim q-fall" style="--fd:${dur}s;--dl:${dl}s"><use href="#q-flk" transform="scale(${sc})" color="${alt ? T.flakeAlt : T.flake}" opacity=".62"/></g></g>`;
  });
  return `<g id="q-falling-snow">${out}</g>`;
}

function freezeLayer(T) {
  const veil = `<rect width="840" height="332" fill="url(#q-ice-veil)"/><rect width="840" height="62" fill="url(#q-ice-top)"/><rect y="250" width="840" height="82" fill="url(#q-ice-bot)"/><rect width="52" height="332" fill="url(#q-ice-left)"/><rect x="788" width="52" height="332" fill="url(#q-ice-right)"/>`;
  const ferns = [[1, 330, 318, 32, 17, 1.1], [839, 330, 222, 34, 23, 1.1], [1, 52, 4, 28, 11, 1.0], [839, 50, 176, 28, 31, 1.0]];
  let dust = '';
  [[16, 18, 2.6], [34, 44, 2.1], [62, 10, 1.8], [824, 20, 2.6], [800, 38, 2.1], [820, 66, 1.6], [16, 292, 2.4], [30, 274, 1.8], [826, 300, 2.4], [808, 284, 1.8], [52, 324, 1.8], [786, 326, 1.8], [430, 8, 1.6], [410, 324, 1.6]].forEach(([x, y, s]) => {
    dust += `M${f(x - s, 1)} ${y}H${f(x + s, 1)}M${x} ${f(y - s, 1)}V${f(y + s, 1)}`;
  });
  const stars = [[62, 20, 5, 10, 3], [776, 22, 4.5, 18, 7], [30, 300, 4, 14, 13], [812, 302, 4, 9, 15]];
  const frost = `${ferns.map(([x, y, a, len, seed, w]) => fernSvg(fern(x, y, a, len, seed), T.fern, w, [0.78, 0.62, 0.46])).join('')}<path d="${dust}" fill="none" stroke="${T.freezeRim}" stroke-width="1.1" stroke-linecap="round" opacity=".8"/><g stroke="${T.freezeRim}" fill="none" stroke-width=".85" opacity=".7">${stars.map(([x, y, r, rot, seed]) => crystalStar(x, y, r, rot, seed)).join('')}</g>`;
  return `<g id="q-freeze-veil">${veil}</g><g class="q-anim q-freeze">${frost}</g>`;
}

function snowLip(T) {
  const edge = 'M0 309C22 307 42 311 66 315C90 318 112 316 138 317C160 318 172 311 196 308C220 305 240 314 268 318C300 322 336 320 372 321C408 322 444 321 480 320C516 319 548 317 582 318C606 318 624 322 650 321C674 320 692 311 718 309C742 307 764 314 790 316C812 318 828 315 840 312';
  const d = `${edge}V332H0Z`;
  const dots = [[40, 314, 1.1], [104, 320, 0.9], [170, 316, 1], [232, 314, 0.85], [318, 323, 1.05], [430, 323.4, 0.9], [536, 322, 0.95], [616, 323, 1], [684, 317, 0.9], [756, 313, 1.05], [818, 317.4, 0.85]];
  const dstr = dots.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${T.snowTop}" opacity=".9"/>`).join('');
  return `<g class="q-anim q-driftgrow"><path d="${edge}" transform="translate(0 3)" fill="none" stroke="${T.snowShadow}" stroke-width="4" opacity=".55" stroke-linecap="round"/><path d="${d}" fill="url(#q-snow)" opacity=".98"/><path d="${edge}" fill="none" stroke="${T.snowEdge}" stroke-width="1.15" opacity=".95" stroke-linecap="round"/><g class="q-driftdots">${dstr}</g></g>`;
}

// ---- assemble ----
function build(T) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="332" viewBox="0 0 840 332" role="img" aria-labelledby="q-title q-desc"><title id="q-title">About Qubert — About me</title><desc id="q-desc">${esc(T.desc)}</desc><defs><style><![CDATA[${CSS}]]></style>${defs(T)}</defs><g clip-path="url(#q-frameclip)"><g class="q-anim q-bg">${backdrop(T)}</g><g class="q-anim q-scene">${header(T)}${button(T, 0, LINES[0], 17)}${button(T, 1, LINES[1], 17)}${button(T, 2, LINES[2], 17)}${plaque(T)}</g>${fallingSnow(T)}${freezeLayer(T)}${snowLip(T)}</g><rect x=".9" y=".9" width="838.2" height="330.2" rx="27.1" fill="none" stroke="${T.outer}" stroke-width="1.6"/><rect x="2.3" y="2.3" width="835.4" height="327.4" rx="25.7" fill="none" stroke="url(#q-fr)" stroke-width="1.2"/><rect x="3.5" y="3.5" width="833" height="325" rx="24.5" fill="none" stroke="${T.inner}" stroke-width="1"/><path d="M30 2.4H810" fill="none" stroke="url(#q-ptop)" stroke-width="1.6" opacity=".9"/></svg>`;
}

const THEMES = {
  dark: { ...palette('dark'), desc: 'About me: 18-year-old full-stack developer. Programs and utilities for Windows and Linux. Web design, 3D models, automation and AI control.' },
  light: { ...palette('light'), desc: 'About me: 18-year-old full-stack developer. Programs and utilities for Windows and Linux. Web design, 3D models, automation and AI control.' },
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

const VER = 'v10';
const ALT = 'About me: 18-year-old full-stack developer. Programs and utilities for Windows and Linux. Web design, 3D models, automation and AI control.';
const outDir = `${ROOT}assets/`;
for (const [name, T] of Object.entries(THEMES)) {
  const svg = pruneDefs(compact(build(T)));
  writeFileSync(`${outDir}about-${name}-${VER}.svg`, svg);
  console.log(`about-${name}-${VER}.svg`, Buffer.byteLength(svg), 'bytes');
}
try {
  for (const f of readdirSync(outDir)) {
    const m = /^about-(dark|light)-(v\d+)\.svg$/.exec(f);
    if (m && m[2] !== VER) unlinkSync(`${outDir}${f}`);
  }
} catch {}
const readme = `<div align="center">\n<picture><source media="(prefers-color-scheme: light)" srcset="assets/about-light-${VER}.svg"><img src="assets/about-dark-${VER}.svg" width="100%" align="top" alt="${esc(ALT)}"></picture>\n</div>`;
writeFileSync(`${ROOT}data/readme-about.html`, readme + '\n');
console.log('wrote data/readme-about.html');
