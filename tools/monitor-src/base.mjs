// Shared low-level helpers + palette for SYSTEM MONITOR banner (dark/light).
// Colors come from the Qubert token set (read-only reference): night-900/800/700,
// snow, frost, ice-300, ice-500, cyan-400, moroz, gold, amber, carrot.
export const C = {
  'night-900': '#060B18',
  'night-800': '#0B1226',
  'night-700': '#121C33',
  snow: '#F2FBFF',
  frost: '#7C9CC4',
  'ice-300': '#A5E4FF',
  'ice-500': '#4CC3F2',
  'cyan-400': '#22D3EE',
  moroz: '#E4572E',
  gold: '#FFD166',
  amber: '#E39A00',
  carrot: '#F47B20',
  bark: '#B9794F',
};

export const f = (v, d = 1) => {
  const s = Number(v).toFixed(d).replace(/0+$/, '').replace(/\.$/, '');
  return s === '-0' ? '0' : s;
};
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
export const rgbL = (hex, k) => {
  const n = parseInt(hex.replace('#', ''), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(k >= 0 ? v + (255 - v) * k : v * (1 + k)));
  return `rgb(${ch.join(',')})`;
};
export const R = (hex, a = 1) => {
  const n = parseInt(hex.replace('#', ''), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};
export const stops = (list) => list.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a !== undefined && a !== 1 ? ` stop-opacity="${a}"` : ''}/>`).join('');
export const lin = (id, list, x1 = 0, y1 = 0, x2 = 1, y2 = 1) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops(list)}</linearGradient>`;
export const rad = (id, list, cx = 0.5, cy = 0.5, r = 0.5) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops(list)}</radialGradient>`;
export const urad = (id, list, cx, cy, r) => `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}">${stops(list)}</radialGradient>`;

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Palette for the two themes. Geometry never changes between dark and light.
export function palette(mode) {
  const d = mode === 'dark';
  return {
    dark: d,
    bg0: d ? C['night-900'] : C.snow,
    bg: d ? [[0, C['night-900']], [0.55, C['night-800']], [1, C['night-700']]]
          : [[0, C.snow], [0.55, 'rgb(219,241,255)'], [1, 'rgb(173,224,252)']],
    glowA: d ? 'rgba(76,195,242,.24)' : 'rgba(255,255,255,.9)',
    glowB: d ? 'rgba(34,211,238,.10)' : 'rgba(76,195,242,.16)',
    rib1: d ? [[0, C['cyan-400'], 0.20], [0.55, C['cyan-400'], 0.10], [1, C['cyan-400'], 0]]
          : [[0, C['ice-500'], 0.20], [0.55, C['ice-500'], 0.10], [1, C['ice-500'], 0]],
    rib2: d ? [[0, C['ice-300'], 0.16], [0.55, C['ice-300'], 0.09], [1, C['ice-300'], 0]]
          : [[0, C['ice-500'], 0.14], [0.55, C['ice-500'], 0.08], [1, C['ice-500'], 0]],
    bokeh: d ? [[0, C['ice-300'], 0.20], [1, C['ice-300'], 0]] : [[0, C.snow, 0.65], [1, C.snow, 0]],
    snowTop: d ? C.snow : 'rgb(255,255,255)',
    snowBot: d ? 'rgba(165,228,255,.82)' : 'rgba(186,233,255,.96)',
    snowEdge: d ? 'rgba(242,251,255,.62)' : 'rgba(46,150,205,.62)',
    snowShadow: d ? 'rgba(4,10,22,.45)' : 'rgba(34,135,190,.36)',
    // frosted glass window
    winFill: d
      ? [[0, 'rgba(190,228,255,.20)'], [0.18, 'rgba(110,170,230,.13)'], [0.52, 'rgba(30,56,102,.74)'], [0.8, 'rgba(13,25,48,.93)'], [1, 'rgba(7,13,27,.97)']]
      : [[0, 'rgba(255,255,255,.96)'], [0.3, 'rgba(246,252,255,.92)'], [0.64, 'rgba(226,244,255,.86)'], [1, 'rgba(203,234,252,.82)']],
    winShadow: d ? 'rgba(0,0,0,.5)' : 'rgba(18,28,51,.16)',
    winInner: d ? 'rgba(6,11,24,.35)' : 'rgba(18,28,51,.08)',
    winRim: d
      ? [[0, 'rgba(242,251,255,.86)'], [0.2, 'rgba(200,236,255,.48)'], [0.46, 'rgba(76,195,242,.28)'], [0.72, 'rgba(76,195,242,.4)'], [1, 'rgba(165,228,255,.7)']]
      : [[0, 'rgba(255,255,255,1)'], [0.2, 'rgba(242,251,255,.95)'], [0.46, 'rgba(124,180,220,.46)'], [0.72, 'rgba(76,195,242,.46)'], [1, 'rgba(18,28,51,.24)']],
    sheenA: d ? [[0, 'rgba(242,251,255,.16)'], [0.62, 'rgba(242,251,255,.04)'], [1, 'rgba(242,251,255,0)']]
              : [[0, 'rgba(255,255,255,.9)'], [0.62, 'rgba(255,255,255,.22)'], [1, 'rgba(255,255,255,0)']],
    sheenB: d ? [[0, 'rgba(242,251,255,.075)'], [1, 'rgba(242,251,255,0)']] : [[0, 'rgba(255,255,255,.5)'], [1, 'rgba(255,255,255,0)']],
    iceRefl: [[0, C['ice-500'], d ? 0.20 : 0.16], [1, C['ice-500'], 0]],
    topGloss: d ? 'rgba(242,251,255,.14)' : 'rgba(255,255,255,.62)',
    botGlow: d ? 'rgba(34,211,238,.16)' : 'rgba(76,195,242,.16)',
    // sub-cards / tiles
    tileFill: d
      ? [[0, 'rgba(165,228,255,.12)'], [0.55, 'rgba(76,195,242,.055)'], [1, 'rgba(6,11,24,.18)']]
      : [[0, 'rgba(255,255,255,.88)'], [0.55, 'rgba(255,255,255,.6)'], [1, 'rgba(214,240,255,.55)']],
    tileStroke: d ? 'rgba(165,228,255,.22)' : 'rgba(18,28,51,.10)',
    tileHi: d ? 'rgba(242,251,255,.16)' : 'rgba(255,255,255,.9)',
    tileShadow: d ? 'rgba(0,0,0,.22)' : 'rgba(40,110,160,.12)',
    track: d ? 'rgba(165,228,255,.12)' : 'rgba(18,28,51,.09)',
    // typography
    title: d ? C.snow : C['night-900'],
    value: d ? C.snow : C['night-900'],
    label: d ? '#A9C6E4' : '#2F445F',
    muted: d ? '#7C9CC4' : '#3E5473',
    caption: d ? C['ice-300'] : '#2A3F5E',
    accent: d ? C['cyan-400'] : C['ice-500'],
    accentText: d ? C['cyan-400'] : '#176E8F',
    dot: d ? C['cyan-400'] : C['ice-500'],
    dotGlow: [[0, C['cyan-400'], 0.55], [1, C['cyan-400'], 0]],
    // bars
    barZero: d ? 'rgba(124,156,196,.32)' : 'rgba(76,110,150,.28)',
    barLow: d ? 'rgba(76,195,242,.62)' : 'rgba(76,195,242,.72)',
    barMid: d ? 'rgba(165,228,255,.88)' : 'rgba(46,160,214,.9)',
    barHigh: C['cyan-400'],
    // decorative winter pieces (same vocabulary as other Qubert banners)
    cap: [[0, 'rgba(242,251,255,.98)'], [0.5, 'rgba(242,251,255,.92)'], [1, 'rgba(196,230,250,.8)']],
    capShadow: d ? [[0, 'rgba(6,11,24,.55)'], [0.55, 'rgba(6,11,24,.25)'], [1, 'rgba(6,11,24,0)']]
                  : [[0, 'rgba(18,28,51,.24)'], [0.55, 'rgba(18,28,51,.10)'], [1, 'rgba(18,28,51,0)']],
    capEdge: d ? 'rgba(165,228,255,.64)' : 'rgba(76,195,242,.5)',
    capHi: d ? 'rgba(255,255,255,.84)' : 'rgba(255,255,255,.96)',
    flake: d ? C.snow : 'rgb(56,150,205)',
    flakeAlt: d ? C['ice-300'] : C['frost'],
    flakeSoft: d ? 'rgba(242,251,255,.55)' : 'rgba(76,195,242,.55)',
    snowDot: d ? 'rgba(242,251,255,.86)' : 'rgba(255,255,255,.95)',
    snowDotBack: d ? 'rgba(242,251,255,.6)' : 'rgba(76,195,242,.38)',
    fern: d ? C['ice-300'] : C['ice-500'],
    fernOp: d ? [0.46, 0.36, 0.26] : [0.42, 0.32, 0.24],
    star: d ? C['ice-300'] : C['ice-500'],
    tw: d ? C['cyan-400'] : C['ice-500'],
    twGlow: [[0, d ? C['cyan-400'] : C['ice-500'], 0.42], [0.45, d ? C['cyan-400'] : C['ice-500'], 0.15], [1, d ? C['cyan-400'] : C['ice-500'], 0]],
    speck: d ? C.snow : C['night-700'],
    // ornaments
    wire: d ? 'rgba(242,251,255,.6)' : 'rgba(18,28,51,.42)',
    anchor: C.gold,
    anchorHi: 'rgb(255,246,216)',
    bulbCap: d ? 'rgba(242,251,255,.5)' : 'rgba(18,28,51,.45)',
    bulbs: d ? [C.moroz, C.gold, C['ice-300'], C['cyan-400']] : [C.moroz, C.amber, C['ice-500'], C['cyan-400']],
    ornG: [[0, 'rgb(255,248,216)'], [0.36, 'rgb(255,224,122)'], [0.76, C.gold], [1, 'rgb(179,122,14)']],
    ornI: [[0, 'rgb(230,250,255)'], [0.36, 'rgb(140,230,247)'], [0.76, C['ice-500']], [1, 'rgb(13,94,124)']],
    goldcap: [[0, 'rgb(255,244,200)'], [0.5, C.gold], [1, 'rgb(201,138,18)']],
    berry: [[0, 'rgb(255,142,116)'], [0.45, C.moroz], [1, 'rgb(156,46,22)']],
    leaf1: d ? 'rgb(79,169,139)' : 'rgb(89,184,155)',
    leaf2: d ? 'rgb(46,127,114)' : 'rgb(58,155,127)',
    leaf1Hi: d ? 'rgb(104,189,159)' : 'rgb(119,203,175)',
    leaf2Hi: d ? 'rgb(74,156,141)' : 'rgb(85,179,148)',
    leafStroke: d ? 'rgba(10,46,44,.55)' : 'rgba(18,72,60,.5)',
    midrib: d ? 'rgba(10,46,44,.45)' : 'rgba(18,72,60,.4)',
    giftEdge: 'rgba(60,24,16,.45)',
    ribEdge: 'rgba(90,22,12,.35)',
    ribEdge2: 'rgba(90,22,12,.5)',
    knot: 'rgb(255,142,94)',
    giftTag: d ? 'rgb(255,244,214)' : 'rgb(255,253,245)',
    gift1: [[0, 'rgb(244,122,79)'], [0.45, C.moroz], [1, 'rgb(168,58,27)']],
    gift2: [[0, 'rgb(140,230,247)'], [0.45, C['cyan-400']], [1, 'rgb(14,131,160)']],
    gift3: [[0, 'rgb(255,244,200)'], [0.5, C.gold], [1, 'rgb(190,130,20)']],
    gift4: [[0, 'rgb(230,250,255)'], [0.5, C['ice-300']], [1, 'rgb(70,160,205)']],
    gift1Rib: C.gold,
    gift2Rib: C.snow,
    gift3Rib: C.moroz,
    gift4Rib: C.gold,
    gshadow: d ? [[0, C['night-900'], 0.55], [0.55, C['night-900'], 0.28], [1, C['night-900'], 0]]
                 : [[0, C.frost, 0.38], [0.55, C.frost, 0.18], [1, C.frost, 0]],
    // small decor symbol tokens
    decoBark: C.bark,
    decoBox: d ? 'rgba(165,228,255,.22)' : 'rgba(255,255,255,.8)',
    decoBoxEdge: d ? 'rgba(242,251,255,.6)' : 'rgba(18,28,51,.3)',
    decoGold: C.gold,
    decoLeaf: C['ice-500'],
    decoLid: d ? 'rgba(76,195,242,.34)' : 'rgba(76,195,242,.24)',
    decoCord: d ? 'rgba(242,251,255,.38)' : 'rgba(18,28,51,.28)',
    decoRed: C.moroz,
    decoGlow: d ? 'rgba(255,209,102,.30)' : 'rgba(227,154,0,.20)',
    pine: d ? [[0, 'rgb(48,112,126)'], [0.5, 'rgb(24,66,86)'], [1, 'rgb(10,30,48)']]
            : [[0, 'rgb(86,168,186)'], [0.5, 'rgb(46,128,156)'], [1, 'rgb(20,74,104)']],
    pineSnow: d ? 'rgba(242,251,255,.86)' : 'rgba(255,255,255,.94)',
    trunk: d ? 'rgb(74,48,38)' : 'rgb(107,72,34)',
    sillFill: d ? [[0, 'rgba(242,251,255,.98)'], [0.5, 'rgba(220,242,255,.94)'], [1, 'rgba(165,228,255,.86)']]
                : [[0, 'rgba(255,255,255,1)'], [0.55, 'rgba(236,248,255,.98)'], [1, 'rgba(186,233,255,.96)']],
  };
}
