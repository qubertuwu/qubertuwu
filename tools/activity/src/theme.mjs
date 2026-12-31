// Theme tokens (dark / light) for the GitHub activity banner v2. Geometry is identical
// in both themes; only colour and opacity change.
import { n, lin, rad, urad, stops, rgba, mix, capPath, flakeSym, flakeSym2, sparkSym } from './util.mjs';

export const BULBS = ['#FFD36A', '#FF5A4E', '#7DE9FF', '#7DF0B0'];
export const BULB_RGB = ['#FFD36A', '#FF5A4E', '#7DE9FF', '#7DF0B0'];

export function makeTheme(mode) {
  const d = mode === 'dark';
  const T = {
    mode, dark: d,
    title: d ? '#F4FBFF' : '#061224',
    pillText: d ? '#EAF7FF' : '#0D3658',
    tileNum: d ? '#F5FBFF' : '#07182D',
    tileLabel: d ? '#C6DDF4' : '#284461',
    calHead: d ? '#F2FBFF' : '#07182D',
    calRange: d ? '#9FE0FF' : '#14567F',
    weekday: d ? '#9CBFE4' : '#33587C',
    scaleText: d ? '#8FB2D6' : '#335272',
    langHead: d ? '#F2FBFF' : '#07182D',
    legName: d ? '#EAF6FF' : '#0D2742',
    legPct: d ? '#B2D1EC' : '#315274',
    todayText: d ? '#F6FCFF' : '#062036',
    futureText: d ? '#B9D2EC' : '#2A4E73',
    futureOpacity: d ? 0.58 : 0.62,
    dayText: d ? ['#C4DAF0', '#E8F6FF', '#F6FCFF', '#04203A', '#04203A'] : ['#3B5876', '#113654', '#082A45', '#FFFFFF', '#FFFFFF'],
    dayStroke: d
      ? ['rgba(165,228,255,.18)', 'rgba(125,216,255,.44)', 'rgba(125,216,255,.62)', 'rgba(210,245,255,.85)', '#FFFFFF']
      : ['rgba(92,152,196,.36)', 'rgba(72,160,214,.55)', 'rgba(40,140,196,.55)', 'rgba(10,70,110,.40)', '#22D3EE'],
    dayGrads: d
      ? [
          [[0, 'rgba(190,228,255,.11)'], [1, 'rgba(165,228,255,.04)']],
          [[0, '#1F4C78'], [1, '#183A60']],
          [[0, '#2469A2'], [1, '#184A7C']],
          [[0, '#39B9E8'], [1, '#1D93CC']],
          [[0, '#D7F7FF'], [1, '#62D6F6']],
        ]
      : [
          [[0, 'rgba(255,255,255,.84)'], [1, 'rgba(236,248,255,.70)']],
          [[0, '#DDF4FF'], [1, '#C2E8FC']],
          [[0, '#9ADBF8'], [1, '#69C4EF']],
          [[0, '#156A9F'], [1, '#0F4E7E']],
          [[0, '#0A5E96'], [1, '#07416D']],
        ],
    dayShadow: d ? 'rgba(0,0,0,.28)' : 'rgba(24,90,145,.16)',
    todayRing: d ? '#F2FBFF' : '#0A78B4',
    todayInnerRing: d ? 'rgba(125,233,255,.85)' : 'rgba(10,120,180,.6)',
    todayShadow: d ? 'rgba(0,0,0,.30)' : 'rgba(20,95,150,.25)',
    todayGlowCol: d ? '#36E3FF' : '#22BEEB',
    todayGlowA: d ? 0.62 : 0.55,
    peakGlowCol: d ? '#7DE9FF' : '#22BEEB',
    peakGlowA: d ? 0.55 : 0.50,
    futureFill: d ? 'rgba(124,156,196,.05)' : 'rgba(255,255,255,.30)',
    futureStroke: d ? 'rgba(140,176,214,.62)' : 'rgba(70,125,175,.62)',

    // v3 liquid-glass tokens
    winSpecHi: d ? 'rgba(242,251,255,.72)' : 'rgba(255,255,255,.95)',
    winSpecMid: d ? 'rgba(190,236,255,.34)' : 'rgba(255,255,255,.62)',
    glassEdge: d ? 'rgba(255,255,255,.16)' : 'rgba(255,255,255,.82)',
    glassEdgeDark: d ? 'rgba(0,6,18,.30)' : 'rgba(24,88,145,.16)',
    daySpec: d ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.92)',
    dayRim: d
      ? ['rgba(165,228,255,.32)', 'rgba(180,235,255,.45)', 'rgba(205,242,255,.58)', 'rgba(255,255,255,.66)', 'rgba(255,255,255,.82)']
      : ['rgba(255,255,255,.95)', 'rgba(255,255,255,.9)', 'rgba(255,255,255,.85)', 'rgba(200,238,255,.55)', 'rgba(200,240,255,.66)'],
    segRim: d ? 'rgba(255,255,255,.36)' : 'rgba(255,255,255,.62)',
    segShadow: d ? 'rgba(0,8,20,.30)' : 'rgba(0,34,66,.18)',
    trackHi: d ? 'rgba(165,228,255,.20)' : 'rgba(255,255,255,.75)',
    dropFill: d ? 'rgba(210,240,255,.16)' : 'rgba(255,255,255,.46)',
    dropEdge: d ? 'rgba(225,246,255,.42)' : 'rgba(70,145,200,.4)',

    // v5 frost/rime tokens
    frostVeil: d ? 'rgba(198,238,255,.46)' : 'rgba(255,255,255,.88)',
    frostVeilSoft: d ? 'rgba(165,228,255,.18)' : 'rgba(255,255,255,.40)',
    frostRime: d ? 'rgba(222,247,255,.62)' : 'rgba(255,255,255,.94)',
    frostRimeSoft: d ? 'rgba(165,228,255,.34)' : 'rgba(86,164,214,.32)',
    frostCrystal: d ? '#DFF8FF' : '#F8FDFF',
    frostCrystalEdge: d ? 'rgba(120,216,255,.65)' : 'rgba(54,144,200,.55)',
    frostShadow: d ? 'rgba(30,105,165,.46)' : 'rgba(74,154,210,.40)',
    frostGlaze: d ? 'rgba(188,235,255,.22)' : 'rgba(255,255,255,.64)',

    // v4 interactive + detail tokens
    hovFill: d ? 'rgba(255,255,255,.10)' : 'rgba(8,86,140,.10)',
    hovStroke: d ? 'rgba(200,242,255,.92)' : 'rgba(8,104,160,.9)',
    stitch: d ? 'rgba(225,246,255,.55)' : 'rgba(255,255,255,.88)',
    glint: d ? 'rgba(255,255,255,.8)' : 'rgba(255,255,255,.95)',
    track: d ? 'rgba(64,124,180,.42)' : 'rgba(104,160,210,.4)',
    bellEdge: 'rgba(120,70,5,.55)',
    caustic: d ? 'rgba(125,233,255,.42)' : 'rgba(255,255,255,.85)',

    // glass
    winShadow: d ? 'rgba(0,0,0,.45)' : 'rgba(18,74,122,.22)',
    tileShadow: d ? 'rgba(0,0,0,.30)' : 'rgba(24,88,142,.16)',
    calShadow: d ? 'rgba(0,0,0,.24)' : 'rgba(24,88,142,.13)',
    capStroke: d ? 'rgba(242,251,255,.55)' : 'rgba(255,255,255,.95)',
    capUnder: d ? 'rgba(76,160,235,.50)' : 'rgba(60,142,200,.52)',
    capTop: d ? '#F8FDFF' : '#FFFFFF',
    tileHi: d ? 'rgba(242,251,255,.5)' : 'rgba(255,255,255,.9)',
    tileHiOp: 0.85,
    winRimBottom: d ? '#22D3EE' : '#FFFFFF',
    winRimBottomOp: d ? 0.42 : 0.85,
    cardRim: d
      ? [[0, 'rgba(242,251,255,.7)'], [0.3, 'rgba(165,228,255,.28)'], [0.72, 'rgba(76,195,242,.26)'], [1, 'rgba(165,228,255,.5)']]
      : [[0, '#FFFFFF'], [0.35, 'rgba(255,255,255,.7)'], [0.72, 'rgba(76,160,215,.42)'], [1, 'rgba(60,150,210,.42)']],

    // decoration
    flake: d ? '#CFEAFF' : '#2F78AE',
    dot: d ? '#C9E6FF' : '#3B7FB5',
    spark: d ? '#F2FBFF' : '#2276AC',
    sparkGold: d ? '#FFD36A' : '#E39A00',
    sparkIce: d ? '#A5E4FF' : '#1C86BF',
    fernIn: { c: d ? '#C8EEFF' : '#2A80B8', op: d ? [0.30, 0.22, 0.16] : [0.32, 0.23, 0.16], w: 1.35 },
    fernOut: { c: d ? '#A5E4FF' : '#2A78AC', op: d ? [0.42, 0.30, 0.22] : [0.40, 0.29, 0.2], w: 1.35 },
    pineG: d ? [[0, '#48B092'], [0.5, '#1E6E5A'], [1, '#0C3B3F']] : [[0, '#5BC2A0'], [0.5, '#2A826C'], [1, '#145A4E']],
    mound: d ? [[0, '#FFFFFF'], [0.6, '#D6EFFF'], [1, '#8CC8EE']] : [[0, '#FFFFFF'], [0.6, '#F2FBFF'], [1, '#BCE3FA']],
    driftBack: d ? [[0, '#9CCFEF'], [1, '#3F72A8']] : [[0, '#C6E8FC'], [1, '#8BC4EC']],
    driftFront: d ? [[0, '#F8FDFF'], [0.5, '#D4EEFF'], [1, '#A2D4F3']] : [[0, '#FFFFFF'], [0.55, '#EAF8FF'], [1, '#C2E6FB']],
    giftEdge: d ? 'rgba(6,11,24,.55)' : 'rgba(22,55,90,.42)',
    ribEdge: 'rgba(60,30,10,.32)',
    leaf: d ? '#1E7A55' : '#2D8F6B',
    leafEdge: d ? 'rgba(200,245,228,.55)' : 'rgba(255,255,255,.75)',
    leafRib: d ? 'rgba(8,45,35,.55)' : 'rgba(8,55,42,.45)',
    snowShade: d ? 'rgba(60,120,180,.45)' : 'rgba(88,155,205,.35)',
    hatG: [[0, '#2C3E5C'], [1, '#0B1526']],
    coal: '#0B1526',
    twig: '#7A5237',
    sealStroke: d ? 'rgba(242,251,255,.85)' : 'rgba(34,126,180,.55)',
    sealRing: d ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.9)',
    glyph: d ? '#07233F' : '#0A4975',
    dotFill: d ? '#36E3FF' : '#0FA8D8',
    segHi: d ? 0.34 : 0.38,
    segStroke: d ? 'rgba(6,11,24,.35)' : 'rgba(10,40,70,.22)',
    segBottom: d ? 'rgba(0,0,0,.20)' : 'rgba(0,30,60,.14)',
    dotStroke: d ? 'rgba(6,11,24,.45)' : 'rgba(255,255,255,.6)',
    barSheen: d ? 'rgba(255,255,255,.10)' : 'rgba(255,255,255,.35)',
    hair: d ? 'rgba(165,228,255,.26)' : 'rgba(30,110,170,.24)',
    icicle: d ? ['rgba(240,252,255,.92)', 'rgba(150,214,250,.82)'] : ['rgba(255,255,255,.98)', 'rgba(150,212,248,.9)'],
    icicleEdge: d ? 'rgba(242,251,255,.55)' : 'rgba(70,150,205,.45)',
  };
  return T;
}

// Gradients + clip paths. Segment gradients are appended in build.mjs from data.json.
export function defsFor(T, W, lay) {
  const d = T.dark;
  const out = [];
  const { x, y, w, h, r } = W.WIN;
  const out0 = [];
  // backdrop
  out.push(lin('qa-bg', d
    ? [[0, '#050A16'], [0.5, '#0A152B'], [1, '#111C34']]
    : [[0, '#9BD2FA'], [0.45, '#B0DDFC'], [0.82, '#C2E7FF'], [1, '#CFEDFF']], 0, 0, 0.35, 1));
  out.push(rad('qa-aur1', d ? [[0, 'rgba(34,211,238,.50)'], [0.55, 'rgba(40,150,220,.22)'], [1, 'rgba(40,150,220,0)']] : [[0, 'rgba(255,255,255,.42)'], [0.6, 'rgba(255,255,255,.15)'], [1, 'rgba(255,255,255,0)']]));
  out.push(rad('qa-aur2', d ? [[0, 'rgba(76,195,242,.36)'], [1, 'rgba(76,195,242,0)']] : [[0, 'rgba(255,255,255,.42)'], [1, 'rgba(255,255,255,0)']]));
  // v7: the bottom-right glow used to be warm orange (a dirty brown patch on GitHub's dark
  // page); it is now icy cyan/white so the corner matches the rest of the Ice Station palette.
  out.push(rad('qa-warm', d ? [[0, 'rgba(146,214,255,.30)'], [0.5, 'rgba(84,166,240,.14)'], [1, 'rgba(84,166,240,0)']] : [[0, 'rgba(255,255,255,.58)'], [0.6, 'rgba(216,241,255,.26)'], [1, 'rgba(216,241,255,0)']]));
  out.push(rad('qa-cool', d ? [[0, 'rgba(34,211,238,.22)'], [1, 'rgba(34,211,238,0)']] : [[0, 'rgba(120,200,245,.4)'], [1, 'rgba(120,200,245,0)']]));
  // window glass
  out.push(lin('qa-winFill', d
    ? [[0, 'rgba(176,228,255,.24)'], [0.10, 'rgba(72,130,195,.18)'], [0.34, 'rgba(17,36,72,.78)'], [0.70, 'rgba(10,21,44,.90)'], [1, 'rgba(5,10,22,.95)']]
    : [[0, 'rgba(255,255,255,.95)'], [0.26, 'rgba(248,253,255,.90)'], [0.6, 'rgba(226,245,255,.86)'], [1, 'rgba(198,233,253,.86)']], 0, 0, 0.42, 1));
  out.push(lin('qa-winStroke', d
    ? [[0, 'rgba(242,251,255,.92)'], [0.22, 'rgba(190,232,255,.5)'], [0.5, 'rgba(76,195,242,.26)'], [0.78, 'rgba(76,195,242,.34)'], [1, 'rgba(165,228,255,.62)']]
    : [[0, '#FFFFFF'], [0.25, 'rgba(255,255,255,.88)'], [0.55, 'rgba(76,160,215,.46)'], [0.8, 'rgba(76,195,242,.5)'], [1, 'rgba(14,90,140,.32)']], 0, 0, 1, 1));
  out.push(urad('qa-winGlow1', d ? [[0, 'rgba(76,195,242,.24)'], [0.6, 'rgba(34,170,230,.08)'], [1, 'rgba(34,170,230,0)']] : [[0, 'rgba(255,255,255,.75)'], [0.55, 'rgba(180,232,255,.28)'], [1, 'rgba(180,232,255,0)']], x + 130, y + 60, 360));
  out.push(urad('qa-winGlow2', d ? [[0, 'rgba(34,211,238,.16)'], [1, 'rgba(34,211,238,0)']] : [[0, 'rgba(76,195,242,.16)'], [1, 'rgba(76,195,242,0)']], x + 80, y + h - 30, 320));
  out.push(urad('qa-winWarm', d ? [[0, 'rgba(150,222,255,.16)'], [0.5, 'rgba(76,195,242,.08)'], [1, 'rgba(76,195,242,0)']] : [[0, 'rgba(226,246,255,.42)'], [0.6, 'rgba(198,234,255,.16)'], [1, 'rgba(198,234,255,0)']], x + w - 90, y + h - 50, 330));
  out.push(lin('qa-sheenDiag', d ? [[0, 'rgba(242,251,255,.15)'], [0.55, 'rgba(242,251,255,.05)'], [1, 'rgba(242,251,255,0)']] : [[0, 'rgba(255,255,255,.62)'], [0.55, 'rgba(255,255,255,.2)'], [1, 'rgba(255,255,255,0)']], 0, 0, 1, 0));
  // snow caps
  out.push(lin('qa-capFill', d ? [[0, '#FFFFFF'], [0.52, '#F0FAFF'], [1, '#B4E2FB']] : [[0, '#FFFFFF'], [0.5, '#F8FDFF'], [1, '#BDE3FA']], 0, 0, 0, 1));
  out.push(lin('qa-capShadow', d
    ? [[0, 'rgba(2,8,20,.62)'], [0.55, 'rgba(3,10,24,.58)'], [1, 'rgba(4,14,32,.34)']]
    : [[0, 'rgba(18,82,138,.30)'], [0.5, 'rgba(22,94,154,.36)'], [1, 'rgba(32,110,170,.24)']], 0, 0, 0, 1));
  out.push(lin('qa-icicle', [[0, T.icicle[0]], [1, T.icicle[1]]], 0, 0, 0, 1));
  // tiles & panels
  out.push(lin('qa-tileFill', d
    ? [[0, 'rgba(185,235,255,.22)'], [0.34, 'rgba(70,140,205,.08)'], [0.72, 'rgba(8,18,38,.22)'], [1, 'rgba(4,10,24,.38)']]
    : [[0, 'rgba(255,255,255,.94)'], [0.5, 'rgba(255,255,255,.70)'], [1, 'rgba(204,236,255,.58)']], 0.1, 0, 0.86, 1));
  out.push(lin('qa-tileStroke', d
    ? [[0, 'rgba(242,251,255,.68)'], [0.4, 'rgba(165,228,255,.28)'], [1, 'rgba(76,195,242,.32)']]
    : [[0, '#FFFFFF'], [0.5, 'rgba(120,190,232,.55)'], [1, 'rgba(52,140,196,.36)']], 0, 0, 1, 1));
  out.push(rad('qa-tileGlow', d ? [[0, 'rgba(76,195,242,.22)'], [0.6, 'rgba(76,195,242,.06)'], [1, 'rgba(76,195,242,0)']] : [[0, 'rgba(120,205,250,.20)'], [1, 'rgba(120,205,250,0)']], 0.12, 0.1, 0.85));
  out.push(lin('qa-tileSheen', d ? [[0, 'rgba(242,251,255,.12)'], [1, 'rgba(242,251,255,0)']] : [[0, 'rgba(255,255,255,.6)'], [1, 'rgba(255,255,255,0)']], 0, 0, 1, 0));
  out.push(lin('qa-calFill', d ? [[0, 'rgba(9,22,48,.40)'], [0.5, 'rgba(6,14,32,.47)'], [1, 'rgba(4,10,24,.56)']] : [[0, 'rgba(255,255,255,.68)'], [0.55, 'rgba(246,252,255,.56)'], [1, 'rgba(226,245,255,.46)']], 0, 0, 0.4, 1));
  out.push(lin('qa-calStroke', d ? [[0, 'rgba(190,232,255,.48)'], [0.5, 'rgba(165,228,255,.16)'], [1, 'rgba(76,195,242,.28)']] : [[0, '#FFFFFF'], [0.5, 'rgba(118,190,232,.44)'], [1, 'rgba(52,140,196,.3)']], 0, 0, 1, 1));
  out.push(rad('qa-calGlow', d ? [[0, 'rgba(76,195,242,.14)'], [1, 'rgba(76,195,242,0)']] : [[0, 'rgba(120,205,250,.20)'], [1, 'rgba(120,205,250,0)']], 0.1, 0.08, 0.8));
  // header
  out.push(lin('qa-sealFill', d ? [[0, '#F6FDFF'], [0.45, '#A9E4FF'], [1, '#4DA9DE']] : [[0, '#FFFFFF'], [0.5, '#C7EEFF'], [1, '#7CCBEF']], 0.2, 0, 0.8, 1));
  out.push(rad('qa-sealGlow', d ? [[0, 'rgba(76,195,242,.55)'], [0.55, 'rgba(34,211,238,.2)'], [1, 'rgba(34,211,238,0)']] : [[0, 'rgba(76,195,242,.42)'], [0.6, 'rgba(76,195,242,.14)'], [1, 'rgba(76,195,242,0)']]));
  out.push(lin('qa-pillFill', d ? [[0, 'rgba(18,40,74,.74)'], [1, 'rgba(5,13,28,.58)']] : [[0, 'rgba(255,255,255,.86)'], [1, 'rgba(234,247,255,.70)']], 0, 0, 0.2, 1));
  out.push(lin('qa-pillStroke', d ? [[0, 'rgba(200,238,255,.6)'], [1, 'rgba(76,195,242,.28)']] : [[0, '#FFFFFF'], [1, 'rgba(38,128,186,.42)']], 0, 0, 1, 1));
  out.push(rad('qa-dotGlow', [[0, T.dotFill, 0.75], [0.45, T.dotFill, 0.32], [1, T.dotFill, 0]]));
  // day tiles
  T.dayGrads.forEach((g, i) => out.push(lin(`qa-dayT${i}`, g, 0, 0, 0.25, 1)));
  out.push(lin('qa-dayHi', [[0, d ? 'rgba(255,255,255,.38)' : 'rgba(255,255,255,.5)'], [1, 'rgba(255,255,255,0)']], 0, 0, 0, 1));
  out.push(rad('qa-peakGlow', [[0, T.peakGlowCol, T.peakGlowA], [0.5, T.peakGlowCol, Math.round(T.peakGlowA * 42) / 100], [1, T.peakGlowCol, 0]]));
  out.push(rad('qa-todayGlow', [[0, T.todayGlowCol, T.todayGlowA], [0.5, T.todayGlowCol, Math.round(T.todayGlowA * 42) / 100], [1, T.todayGlowCol, 0]]));
  out.push(rad('qa-todayFill', [[0, d ? 'rgba(76,200,250,.26)' : 'rgba(76,195,242,.22)'], [0.7, 'rgba(76,195,242,.06)'], [1, 'rgba(76,195,242,0)']]));
  out.push(lin('qa-todayBase', d ? [[0, '#234B73'], [1, '#122A4C']] : [[0, 'rgba(255,255,255,.94)'], [1, 'rgba(212,239,255,.9)']], 0, 0, 0.25, 1));
  // language bar
  out.push(lin('qa-trackFill', d ? [[0, 'rgba(2,8,20,.68)'], [0.5, 'rgba(6,16,36,.50)'], [1, 'rgba(12,28,56,.38)']] : [[0, 'rgba(186,224,247,.76)'], [0.5, 'rgba(228,244,255,.56)'], [1, 'rgba(255,255,255,.62)']], 0, 0, 0, 1));
  out.push(lin('qa-trackStroke', d ? [[0, 'rgba(165,228,255,.28)'], [1, 'rgba(76,195,242,.16)']] : [[0, 'rgba(255,255,255,.95)'], [1, 'rgba(60,140,195,.32)']], 0, 0, 1, 1));
  out.push(lin('qa-segHi', [[0, `rgba(255,255,255,${T.segHi})`], [1, 'rgba(255,255,255,0)']], 0, 0, 0, 1));
  // bulbs
  BULBS.forEach((c, i) => {
    out.push(rad(`qa-bulbGlow${i}`, [[0, c, d ? 0.62 : 0.5], [0.42, c, d ? 0.26 : 0.2], [1, c, 0]]));
    out.push(rad(`qa-bulbLamp${i}`, [[0, mix(c, '#ffffff', 0.75)], [0.5, c], [1, mix(c, '#000000', 0.38)]], 0.5, 0.32, 0.66));
  });
  // v3 liquid-glass gradients
  out.push(lin('qa-winTopShade', d
    ? [[0, 'rgba(2,8,20,.58)'], [0.32, 'rgba(3,10,24,.28)'], [0.62, 'rgba(3,10,24,0)'], [1, 'rgba(3,10,24,0)']]
    : [[0, 'rgba(20,84,145,.14)'], [0.32, 'rgba(30,100,160,.05)'], [0.62, 'rgba(30,100,160,0)'], [1, 'rgba(30,100,160,0)']], 0, 0, 0, 1));
  out.push(lin('qa-winBotGlow', d
    ? [[0, 'rgba(34,211,238,0)'], [0.6, 'rgba(56,200,240,.10)'], [1, 'rgba(125,233,255,.30)']]
    : [[0, 'rgba(120,205,250,0)'], [0.62, 'rgba(120,205,250,.10)'], [1, 'rgba(150,220,255,.24)']], 0, 0, 0, 1));
  out.push(lin('qa-rimG', d
    ? [[0, 'rgba(125,233,255,0)'], [0.28, 'rgba(125,233,255,.55)'], [0.62, 'rgba(230,248,255,.66)'], [1, 'rgba(165,228,255,.55)']]
    : [[0, 'rgba(255,255,255,0)'], [0.28, 'rgba(255,255,255,.92)'], [0.62, 'rgba(205,240,255,.9)'], [1, 'rgba(140,210,250,.6)']], 0, 0, 1, 0));
  out.push(rad('qa-bubbleG', d
    ? [[0, 'rgba(255,255,255,.66)'], [0.55, 'rgba(200,238,255,.14)'], [1, 'rgba(120,205,250,.38)']]
    : [[0, 'rgba(255,255,255,.96)'], [0.55, 'rgba(255,255,255,.32)'], [1, 'rgba(70,150,205,.36)']], 0.35, 0.3, 0.75));
  out.push(rad('qa-reflWarm', [[0, '#FFD36A', d ? 0.5 : 0.42], [0.5, '#FFD36A', d ? 0.2 : 0.16], [1, '#FFD36A', 0]]));
  out.push(rad('qa-reflCyan', [[0, '#7DE9FF', d ? 0.46 : 0.4], [0.5, '#7DE9FF', d ? 0.18 : 0.15], [1, '#7DE9FF', 0]]));
  out.push(rad('qa-reflRed', [[0, '#FF7A66', d ? 0.42 : 0.34], [0.5, '#FF7A66', d ? 0.16 : 0.12], [1, '#FF7A66', 0]]));
  out.push(rad('qa-reflGreen', [[0, '#8CF3C4', d ? 0.4 : 0.32], [0.5, '#8CF3C4', d ? 0.15 : 0.11], [1, '#8CF3C4', 0]]));
  out.push(lin('qa-innerShade', d
    ? [[0, 'rgba(0,4,14,0)'], [0.55, 'rgba(0,4,14,.09)'], [1, 'rgba(0,4,14,.40)']]
    : [[0, 'rgba(24,88,145,0)'], [0.55, 'rgba(24,88,145,.02)'], [1, 'rgba(24,88,145,.075)']], 0, 0, 0, 1));
  out.push(lin('qa-dayShade', d
    ? [[0, 'rgba(0,6,18,0)'], [0.55, 'rgba(0,6,18,.10)'], [1, 'rgba(0,6,18,.34)']]
    : [[0, 'rgba(18,76,124,0)'], [0.55, 'rgba(18,76,124,.03)'], [1, 'rgba(18,76,124,.13)']], 0, 0, 0, 1));
  out.push(rad('qa-frost', [[0, d ? 'rgba(190,235,255,.28)' : 'rgba(255,255,255,.8)'], [0.55, d ? 'rgba(165,228,255,.1)' : 'rgba(255,255,255,.34)'], [1, 'rgba(255,255,255,0)']]));
  out.push(lin('qa-trackTopShade', d
    ? [[0, 'rgba(0,4,14,.66)'], [1, 'rgba(0,4,14,0)']]
    : [[0, 'rgba(30,95,150,.32)'], [1, 'rgba(30,95,150,0)']], 0, 0, 0, 1));
  out.push(lin('qa-glossDiag', [[0, 'rgba(255,255,255,0)'], [0.34, d ? 'rgba(242,251,255,.20)' : 'rgba(255,255,255,.68)'], [0.6, d ? 'rgba(242,251,255,.07)' : 'rgba(255,255,255,.22)'], [1, 'rgba(255,255,255,0)']], 0, 0, 1, 0));
  out.push(lin('qa-segRim', [[0, 'rgba(255,255,255,0)'], [1, d ? 'rgba(255,255,255,.44)' : 'rgba(255,255,255,.7)']], 0, 1, 0, 0));
  out.push(lin('qa-pillGloss', [[0, 'rgba(255,255,255,0)'], [0.4, d ? 'rgba(242,251,255,.16)' : 'rgba(255,255,255,.75)'], [0.7, d ? 'rgba(242,251,255,.04)' : 'rgba(255,255,255,.15)'], [1, 'rgba(255,255,255,0)']], 0, 0, 1, 0));
  out.push(rad('qa-crystal', [[0, '#FFFFFF'], [0.55, d ? '#A5E4FF' : '#C7EEFF'], [1, d ? '#3EA9DD' : '#5FB8E8']], 0.35, 0.3, 0.8));
  // v4 animated glass sheen + bar runner + bells + snow trail dots
  out.push(lin('qa-sheenBand', [[0, 'rgba(255,255,255,0)'], [0.45, d ? 'rgba(242,251,255,.20)' : 'rgba(255,255,255,.52)'], [0.55, d ? 'rgba(242,251,255,.20)' : 'rgba(255,255,255,.52)'], [1, 'rgba(255,255,255,0)']], 0, 0, 1, 0));
  out.push(lin('qa-runG', [[0, 'rgba(255,255,255,0)'], [0.5, 'rgba(255,255,255,.72)'], [1, 'rgba(255,255,255,0)']], 0, 0, 1, 0));
  out.push(lin('qa-bellG', [[0, '#FFE9A3'], [0.45, '#F5B942'], [1, '#C98212']], 0.2, 0, 0.8, 1));

  // decor gradients
  out.push(lin('qa-starG', [[0, '#FFF0B8'], [0.5, '#F5B942'], [1, '#E39A00']], 0.2, 0, 0.8, 1));
  out.push(rad('qa-ornGold', [[0, '#FFF3C4'], [0.55, '#FFD36A'], [1, '#D98E0C']], 0.35, 0.3, 0.8));
  out.push(rad('qa-ornRed', [[0, '#FFB4A8'], [0.55, '#FF5A4E'], [1, '#B92C1C']], 0.35, 0.3, 0.8));
  out.push(rad('qa-ornIce', [[0, '#FFFFFF'], [0.55, '#A5E4FF'], [1, '#2E8FC8']], 0.35, 0.3, 0.8));
  out.push(rad('qa-berry', [[0, '#FFA192'], [0.55, '#E23A2E'], [1, '#9E1E18']], 0.35, 0.3, 0.72));
  out.push(lin('qa-gRed', [[0, '#FF8A62'], [1, '#D8432A']], 0, 0, 0.9, 1));
  out.push(lin('qa-gGold', [[0, '#FFE08A'], [1, '#EFA62A']], 0, 0, 0.9, 1));
  out.push(lin('qa-gBlue', [[0, '#C9F2FF'], [1, '#3FB2E8']], 0, 0, 0.9, 1));
  out.push(lin('qa-gIce', [[0, '#F4FCFF'], [1, '#8FD6F8']], 0, 0, 0.9, 1));
  out.push(lin('qa-rGold', [[0, '#FFE58F'], [1, '#F5B942']], 0, 0, 0, 1));
  out.push(lin('qa-rRed', [[0, '#FF7A66'], [1, '#E23A2E']], 0, 0, 0, 1));
  out.push(lin('qa-rIce', [[0, '#F2FCFF'], [1, '#A5E4FF']], 0, 0, 0, 1));
  out.push(lin('qa-pineG', T.pineG, 0, 0, 0, 1));
  out.push(lin('qa-mound', T.mound, 0, 0, 0, 1));
  out.push(lin('qa-driftBack', T.driftBack, 0, 0, 0, 1));
  out.push(lin('qa-driftFront', T.driftFront, 0, 0, 0, 1));
  out.push(rad('qa-snowman', [[0, '#FFFFFF'], [0.58, '#EDF9FF'], [1, d ? '#9CCDEC' : '#B7DFF7']], 0.35, 0.3, 0.82));
  out.push(lin('qa-hatG', T.hatG, 0.2, 0, 0.8, 1));
  out.push(lin('qa-carrot', [[0, '#FFB25C'], [1, '#F47B20']], 0, 0, 1, 0));
  out.push(lin('qa-cardRim', T.cardRim, 0, 0, 1, 1));
  out.push(lin('qa-hair', [[0, 'rgba(0,0,0,0)'], [0.5, T.hair], [1, 'rgba(0,0,0,0)']], 0, 0, 1, 0));
  // v5 frost / rime gradients
  out.push(rad('qa-frostVeil', [[0, T.frostVeil], [0.48, T.frostVeilSoft], [1, 'rgba(255,255,255,0)']]));
  out.push(lin('qa-frostBand', [[0, 'rgba(255,255,255,0)'], [0.45, T.frostVeil], [0.72, T.frostRimeSoft], [1, 'rgba(255,255,255,0)']], 0, 0, 1, 0));
  out.push(lin('qa-iceCrust', d
    ? [[0, 'rgba(255,255,255,.92)'], [0.42, 'rgba(214,244,255,.74)'], [0.78, 'rgba(136,214,250,.52)'], [1, 'rgba(80,180,232,.22)']]
    : [[0, '#FFFFFF'], [0.44, 'rgba(244,253,255,.95)'], [0.78, 'rgba(168,224,250,.74)'], [1, 'rgba(120,198,240,.40)']], 0, 0, 0, 1));
  out.push(lin('qa-rimeEdge', [[0, 'rgba(255,255,255,0)'], [0.36, T.frostRime], [0.64, T.frostRimeSoft], [1, 'rgba(255,255,255,0)']], 0, 0, 1, 0));
  // clips
  out.push(`<clipPath id="qa-cardclip"><rect x="0" y="0" width="840" height="480" rx="${W.CARD_R || 30}"/></clipPath>`);
  out.push(`<clipPath id="qa-winclip"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/></clipPath>`);
  W.TILES.forEach((t, i) => out.push(`<clipPath id="qa-tclip${i}"><rect x="${t.x}" y="${t.y}" width="${W.TW}" height="${W.TH}" rx="${W.TR}"/></clipPath>`));
  out.push(`<clipPath id="qa-cclip"><rect x="${W.CAL.x}" y="${W.CAL.y}" width="${W.CAL.w}" height="${W.CAL.h}" rx="${W.CAL.r}"/></clipPath>`);
  if (lay && lay.PILL) out.push(`<clipPath id="qa-pillclip"><rect x="${lay.PILL.x}" y="${W.PILL.y}" width="${lay.PILL.w}" height="${W.PILL.h}" rx="14"/></clipPath>`);
  out.push(`<clipPath id="qa-barclip"><rect x="${W.BAR.x}" y="${W.BAR.y}" width="${W.BAR.w}" height="${W.BAR.h}" rx="${W.BAR.r}"/></clipPath>`);
  // snow symbols
  out.push(flakeSym('qa-flk', 5, 0.95));
  out.push(flakeSym2('qa-flk2', 5, 0.82));
  out.push(sparkSym('qa-spark'));
  out.push(`<g id="qa-pine">
    <rect x="-1.7" y="-6" width="3.4" height="7.5" rx="1" fill="#5B3A2A"/>
    <path d="M0-40L-8.5-23H8.5Z" fill="url(#qa-pineG)"/>
    <path d="M0-40L-4.8-31Q0-28.8 4.8-31Z" fill="#F4FBFF" opacity=".92"/>
    <path d="M0-30L-11-13H11Z" fill="url(#qa-pineG)"/>
    <path d="M0-30L-6-19.6Q0-17.4 6-19.6Z" fill="#F4FBFF" opacity=".85"/>
    <path d="M0-19L-13.5-1H13.5Z" fill="url(#qa-pineG)"/>
    <path d="M0-19L-7.5-8Q0-5.6 7.5-8Z" fill="#F4FBFF" opacity=".8"/>
    <ellipse cx="0" cy="-39.2" rx="2.6" ry="1.7" fill="#F8FDFF"/><path d="M-9.4-17.5Q-5-15 0-16.4M9.6-8Q5-6 0-7.2" fill="none" stroke="#F8FDFF" stroke-width="1.4" stroke-linecap="round" opacity=".85"/>
    <circle cx="-3" cy="-13" r="1.4" fill="#FFD36A"/><circle cx="3.6" cy="-22" r="1.4" fill="#FF5A4E"/><circle cx="-2.2" cy="-28" r="1.2" fill="#7DE9FF"/><circle cx="2" cy="-9.5" r="1.2" fill="#7DF0B0"/><circle cx="-6.8" cy="-4.6" r="1.1" fill="#FFD36A"/><circle cx="6.4" cy="-17.2" r="1" fill="#FFFFFF" opacity=".9"/>
  </g>`);
  // v3 reusable seal silhouette (shared by header + 4 metric tiles -> saves ~3.5 KB)
  const sealPts = [];
  const SN = 72;
  for (let i = 0; i < SN; i++) { const th = (i / SN) * Math.PI * 2; const rr = 17.75 + 1.42 * Math.cos(12 * th); sealPts.push(`${n(rr * Math.cos(th))} ${n(rr * Math.sin(th))}`); }
  out.push(`<g id="qa-sealShape"><path d="M${sealPts.join('L')}Z" fill="url(#qa-sealFill)" stroke="${T.sealStroke}" stroke-width="1.1" stroke-linejoin="round"/></g>`);
  return out.join('\n');
}
