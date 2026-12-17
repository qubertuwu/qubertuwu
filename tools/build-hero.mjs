import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const readJson = (p) => JSON.parse(readFileSync(`${ROOT}${p}`, 'utf8'));
const TOKENS = readJson('data/tokens.json');
const SHAPES = readJson('data/text-shapes.json');
const COPY = readJson('data/banner-copy.json');
const C = TOKENS.colors;
const M = TOKENS.motion;
const EASE = M.easeOut;
const POP = 'cubic-bezier(.34,1.56,.64,1)';
const AVATAR = `data:image/webp;base64,${readFileSync(`${ROOT}assets/avatar.webp`).toString('base64')}`;
const NIXOS_PATH =
  'M7.352 1.592l-1.364.002L5.32 2.75l1.557 2.713-3.137-.008-1.32 2.34H14.11l-1.353-2.332-3.192-.006-2.214-3.865zm6.175 0l-2.687.025 5.846 10.127 1.341-2.34-1.59-2.765 2.24-3.85-.683-1.182h-1.336l-1.57 2.705-1.56-2.72zm6.887 4.195l-5.846 10.125 2.696-.008 1.601-2.76 4.453.016.682-1.183-.666-1.157-3.13-.008L21.778 8.1l-1.365-2.313zM9.432 8.086l-2.696.008-1.601 2.76-4.453-.016L0 12.02l.666 1.157 3.13.008-1.575 2.71 1.365 2.315L9.432 8.086zM7.33 12.25l-.006.01-.002-.004-1.342 2.34 1.59 2.765-2.24 3.85.684 1.182H7.35l.004-.006h.001l1.567-2.698 1.558 2.72 2.688-.026-.004-.006h.01L7.33 12.25zm2.55 3.93l1.354 2.332 3.192.006 2.215 3.865 1.363-.002.668-1.156-1.557-2.713 3.137.008 1.32-2.34H9.881Z';

const W = 840;
const H = 420;
const RX = 28;

// ---- copy & layout ----
const X = 64;
const NAME_SIZE = 112;
const ROLE_SIZE = 21;
const ROLE_TRACK = 1.1;
const TITLES_SIZE = 12;
const TITLES_TRACK = 0.8;
const TYPED_SIZE = 38;
const TYPED_TRACK = 0.2;
const NIX_SIZE = 12;
const NIX_TRACK = 0.8;
const BTN_SIZE = 13;
const BTN_TRACK = 1.2;
const BTN_H = 44;
const BTN_PAD = 24;
const BTN_GAP = 14;

const NAME_BASE = 122;
const ROLE_BASE = 178;
const TITLES_BASE = 204;
const TYPED_BASE1 = 256;
const TYPED_BASE2 = 296;
const NIX_BASE = 330;
const BTN_Y = 348;

// left side bearings (em) measured from the fonts for optical left alignment
const BEARING = { name: 0.056, role: 0.081, titles: 0.065, line1: 0.07, line2: 0.017, nixos: 0.098 };
const ASC = { name: 0.726, typed: 0.726 };

const shape = (key) => { const c = COPY[key]; return { ...SHAPES[c.font].shapes[c.text], text: c.text, font: c.font }; };
const textW = (key, size, tracking = 0) => {
  const s = shape(key);
  return s.width * size + (s.text.length - 1) * tracking;
};

const LINE1 = COPY.line1.text;
const LINE2 = COPY.line2.text;
const NAME_PLATE_W = Math.round((2.108 - 0.056) * NAME_SIZE + 48);
const NAME_PLATE_X = X - 24;
const NAME_PLATE_Y = 24;
const NAME_PLATE_H = 112;

const BTN1_W = Math.round(textW('btnProjects', BTN_SIZE, BTN_TRACK) + BTN_PAD * 2);
const BTN2_W = Math.round(textW('btnContact', BTN_SIZE, BTN_TRACK) + BTN_PAD * 2);
const BTN2_X = X + BTN1_W + BTN_GAP;

const CURSOR_W = 2;
const CURSOR_H = 28;
const CURSOR_GAP = 4;
const TYPED_X = (key) => X - BEARING[key] * TYPED_SIZE;

// ---- glyph defs from shaped outlines ----
const GLYPHS = new Map();
const GLYPH_LIST = [];
function glyphId(font, d) {
  const key = `${font}:${d}`;
  let id = GLYPHS.get(key);
  if (!id) {
    id = `g${GLYPH_LIST.length}`;
    GLYPHS.set(key, id);
    GLYPH_LIST.push({ id, d });
  }
  return id;
}
for (const key of Object.keys(COPY)) {
  const c = COPY[key];
  for (const g of SHAPES[c.font].shapes[c.text].glyphs) {
    if (g.d) glyphId(c.font, g.d);
  }
}
function fnum(n, p = 3) {
  const s = Number(n).toFixed(p).replace(/0+$/, '').replace(/\.$/, '');
  return s === '-0' ? '0' : s;
}
function textNode(key, { x, y, size, tracking = 0, fill, opacity = '' }) {
  const c = COPY[key];
  const s = SHAPES[c.font].shapes[c.text];
  let uses = '';
  for (const g of s.glyphs) {
    if (!g.d) continue;
    const xe = g.x + (g.c * tracking) / size;
    uses += `<use href="#${glyphId(c.font, g.d)}" transform="translate(${fnum(xe, 4)} 0)"/>`;
  }
  return `<g transform="translate(${fnum(x)} ${fnum(y)}) scale(${fnum(size, 2)})" fill="${fill}"${opacity ? ` opacity="${opacity}"` : ''}>${uses}</g>`;
}

// ---- timeline ----
const CYCLE = 12000;
const PRE = 600;
const TYPE = 4850;
const TOTAL_CHARS = LINE1.length + LINE2.length;
const T1 = PRE + TYPE * (LINE1.length / TOTAL_CHARS);
const TEND = PRE + TYPE;
const REST_END = TEND + 6000;
const HOLD_END = REST_END + 130;
const pct = (ms) => `${Math.round((ms / CYCLE) * 100 * 10000) / 10000}%`;
const P_HOLD = pct(HOLD_END);

function blinkKeyframes(sel) {
  const stops = [];
  stops.push([0, 1]);
  stops.push([TEND, 1]);
  for (let k = 1; k <= 12; k++) stops.push([TEND + k * 500, k % 2 === 1 ? 0 : 1]);
  stops.push([HOLD_END, 0]);
  stops.push([CYCLE, 0]);
  const map = new Map();
  for (const [t, v] of stops) map.set(t, v);
  const frames = [...map.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([t, v]) => `${t === CYCLE ? '100%' : pct(t)}{opacity:${v}}`)
    .join('');
  return `@keyframes ${sel}{${frames}}`;
}

function css() {
  return `
.q-enter{animation:q-rise 420ms ${EASE} both;animation-delay:var(--d,0ms)}
.q-pop{animation:q-pop 420ms ${POP} both;animation-delay:var(--d,0ms);transform-box:fill-box;transform-origin:center}
.q-fadein{animation:q-fade 280ms ${EASE} both;animation-delay:var(--d,0ms)}
.q-spinin{animation:q-spin-in 600ms ${EASE} both;animation-delay:var(--d,0ms);transform-box:fill-box;transform-origin:center}
@keyframes q-rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
@keyframes q-pop{from{opacity:0;transform:scale(.94)}to{opacity:1;transform:scale(1)}}
@keyframes q-fade{from{opacity:0}to{opacity:1}}
@keyframes q-spin-in{from{opacity:0;transform:rotate(-30deg) scale(.9)}to{opacity:1;transform:rotate(0deg) scale(1)}}

.q-fall{transform-box:fill-box;transform-origin:0 0;animation:q-snow-fall var(--fd,13s) linear infinite;animation-delay:var(--dl,0s)}
@keyframes q-snow-fall{from{transform:translateY(-16px)}to{transform:translateY(440px)}}
.q-sway{transform-box:fill-box;animation:q-snow-sway var(--sd,2.5s) ${M.easeSway} infinite alternate}
@keyframes q-snow-sway{from{transform:translateX(calc(var(--sw,12px) * -1))}to{transform:translateX(var(--sw,12px))}}
.q-flake-spin{transform-box:fill-box;transform-origin:center;animation:q-snow-spin 9s linear infinite;animation-delay:var(--dl,0s)}
@keyframes q-snow-spin{from{transform:rotate(0deg)}to{transform:rotate(60deg)}}

.q-bigflake-spin{transform-box:fill-box;transform-origin:center;animation:q-big-spin 48s linear infinite}
@keyframes q-big-spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
.q-float{animation:q-float 7s ease-in-out infinite alternate}
@keyframes q-float{from{transform:translateY(-5px)}to{transform:translateY(5px)}}
.q-halo{animation:q-halo 8s ease-in-out infinite alternate}
@keyframes q-halo{from{opacity:.55}to{opacity:1}}
.q-aurora{animation:q-aurora 40s ease-in-out infinite alternate}
@keyframes q-aurora{from{transform:translateX(-24px)}to{transform:translateX(24px)}}
.q-twinkle{animation:q-twinkle var(--td,5s) ease-in-out infinite alternate;animation-delay:var(--dl,0s)}
@keyframes q-twinkle{from{opacity:.15}to{opacity:.9}}

.q-plate-sweep{animation:q-plate-sweep 9s ${EASE} infinite}
@keyframes q-plate-sweep{0%,70%{transform:translateX(-140px)}100%{transform:translateX(360px)}}

.q-spec{animation:q-spec-x 7s linear infinite}
@keyframes q-spec-x{0%{transform:translateX(-160px);animation-timing-function:${EASE}}20%{transform:translateX(940px)}100%{transform:translateX(940px)}}
.q-spec-op{animation:q-spec-op 7s linear infinite}
@keyframes q-spec-op{0%{opacity:0}3%{opacity:1}17%{opacity:1}20%{opacity:0}100%{opacity:0}}

.q-typed-fade{animation:q-typed-fade ${CYCLE}ms linear infinite}
@keyframes q-typed-fade{0%{opacity:1}${P_HOLD}{opacity:1;animation-timing-function:${EASE}}100%{opacity:0}}
.q-blink{animation:q-blink ${CYCLE}ms step-end infinite}
${blinkKeyframes('q-blink')}
.q-type-static{display:none}

@media (prefers-reduced-motion:reduce){
  .q-anim,[class^="q-"],[class*=" q-"]{animation:none !important}
  .q-type-anim{display:none !important}
  .q-type-static{display:inline !important}
}
@media (prefers-reduced-transparency:reduce){
  .q-glass{fill-opacity:1}
}`;
}

// ---- small snowflake symbol (6-fold crystal, stroke) ----
function miniFlake() {
  const f = (n) => String(Math.round(n * 100) / 100);
  const polar = (r, deg) => {
    const a = (deg * Math.PI) / 180;
    return [r * Math.cos(a), r * Math.sin(a)];
  };
  let d = '';
  for (let k = 0; k < 6; k++) {
    const a = k * 60;
    const [x1, y1] = polar(1.2, a);
    const [x2, y2] = polar(7, a);
    const [bx, by] = polar(3.2, a);
    const [l1x, l1y] = polar(5, a - 24);
    const [r1x, r1y] = polar(5, a + 24);
    const [l2x, l2y] = polar(5.9, a - 20);
    const [r2x, r2y] = polar(5.9, a + 20);
    d += `M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}M${f(bx)} ${f(by)}L${f(l1x)} ${f(l1y)}M${f(bx)} ${f(by)}L${f(r1x)} ${f(r1y)}M${f(x2)} ${f(y2)}L${f(l2x)} ${f(l2y)}M${f(x2)} ${f(y2)}L${f(r2x)} ${f(r2y)}`;
  }
  const hub = [];
  for (let k = 0; k < 6; k++) {
    const [x, y] = polar(2.1, k * 60);
    hub.push(`${f(x)},${f(y)}`);
  }
  return `<symbol id="q-flake" viewBox="-8 -8 16 16"><g fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/><polygon points="${hub.join(' ')}"/></g></symbol>`;
}

// ---- snow ----
const FLAKES = [
  { l: 'far', x: 40, y: 92, d: 0, sw: 8, sx: 3, dl: 0 },
  { l: 'far', x: 214, y: 318, d: 18, sw: 8, sx: 3, dl: -2.25 },
  { l: 'far', x: 432, y: 176, d: 18, sw: 8, sx: 3, dl: -4.5 },
  { l: 'far', x: 712, y: 74, d: 18, sw: 8, sx: 3, dl: -6.75 },
  { l: 'mid', x: 148, y: 248, d: 13, sw: 12, sx: 2.5, dl: 0 },
  { l: 'mid', x: 372, y: 122, d: 13, sw: 12, sx: 2.5, dl: -2.17 },
  { l: 'mid', x: 520, y: 336, d: 13, sw: 12, sx: 2.5, dl: -4.33 },
  { l: 'near', x: 268, y: 164, d: 9, sw: 16, sx: 2, dl: 0 },
  { l: 'near', x: 486, y: 302, d: 9, sw: 16, sx: 2, dl: -2.25 },
  { l: 'near', x: 800, y: 44, d: 9, sw: 16, sx: 2, dl: -4.5 }
];
const LAYER = {
  far: { size: 8, opacity: 0.35 },
  mid: { size: 12, opacity: 0.6 },
  near: { size: 18, opacity: 0.9 }
};
function snowNodes(theme) {
  const colors = { far: theme.flakeFar, mid: theme.flakeMid, near: theme.flakeNear };
  return FLAKES.map((fl) => {
    const p = LAYER[fl.l];
    const use = `<use href="#q-flake" x="${-p.size / 2}" y="${-p.size / 2}" width="${p.size}" height="${p.size}" color="${colors[fl.l]}" opacity="${p.opacity}"/>`;
    const inner = fl.l === 'near' ? `<g class="q-anim q-flake-spin" style="--dl:${fl.dl}s">${use}</g>` : use;
    return `<g transform="translate(${fl.x} 0)"><g class="q-anim q-fall" style="--fd:${fl.d}s;--dl:${fl.dl}s" transform="translate(0 ${fl.y})"><g class="q-anim q-sway" style="--sd:${fl.sx}s;--sw:${fl.sw}px;--dl:${(fl.dl % 2).toFixed(2)}s">${inner}</g></g></g>`;
  }).join('');
}

// ---- fine ice dust (static) ----
const SPECKS = [
  [28, 58, 1.2], [52, 14, 1], [118, 6, 1.4], [206, 30, 0.9], [312, 12, 1.3],
  [402, 34, 0.9], [470, 8, 1.2], [806, 78, 1.1], [826, 168, 1.4], [812, 288, 1],
  [790, 388, 1.3], [742, 408, 0.9], [650, 414, 1.1], [520, 402, 1.2], [420, 384, 0.8],
  [336, 408, 1.1], [220, 400, 0.9], [86, 398, 1.3], [24, 312, 1.1], [12, 206, 0.9],
  [18, 128, 1.3], [340, 182, 0.8], [452, 70, 0.8], [500, 372, 0.9]
];
function iceDust(color, opacity) {
  return `<g fill="${color}" opacity="${opacity}">${SPECKS.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;
}

// ---- themes ----
const THEMES = {
  dark: {
    id: 'dark',
    bg: C['night-900'],
    bg2: C['night-800'],
    baseFill: C['night-900'],
    text: C.snow,
    name: C.snow,
    role: C['ice-300'],
    secondary: C.frost,
    accent: C['ice-500'],
    accent2: C['cyan-400'],
    edgeTop: 'rgba(242,251,255,.42)',
    edgeBottom: 'rgba(76,195,242,.26)',
    innerEdge: 'rgba(242,251,255,.10)',
    glassFill: 'rgba(165,228,255,.10)',
    glassFill2: 'rgba(34,211,238,.05)',
    glassDeep: 'rgba(6,11,24,.30)',
    glassStrokeTop: 'rgba(242,251,255,.55)',
    glassStrokeBottom: 'rgba(76,195,242,.30)',
    glassGlow: 'rgba(34,211,238,.14)',
    sheen: 'rgba(242,251,255,.20)',
    sheenSoft: 'rgba(242,251,255,.10)',
    frostWhite: 'rgba(242,251,255,1)',
    frostIce: C['ice-300'],
    dust: C.snow,
    flakeFar: C.frost,
    flakeMid: C['ice-300'],
    flakeNear: C.snow,
    bigFlakeA: C['ice-300'],
    bigFlakeB: C['ice-500'],
    halo: 'rgba(76,195,242,.34)',
    haloMid: 'rgba(34,211,238,.10)',
    aurora: 'rgba(34,211,238,.16)',
    aurora2: 'rgba(76,195,242,.12)',
    avatarShadow: 'rgba(0,0,0,.55)',
    avatarFrame: 'rgba(165,228,255,.12)',
    avatarRingA: 'rgba(242,251,255,.85)',
    avatarRingB: 'rgba(76,195,242,.35)',
    avatarInner: 'rgba(242,251,255,.18)',
    btn1FillTop: 'rgba(165,228,255,.30)',
    btn1FillBot: 'rgba(76,195,242,.14)',
    btn1EdgeTop: 'rgba(242,251,255,.75)',
    btn1EdgeBot: 'rgba(76,195,242,.40)',
    btn1Text: C.snow,
    btn2FillTop: 'rgba(124,156,196,.18)',
    btn2FillBot: 'rgba(124,156,196,.06)',
    btn2EdgeTop: 'rgba(242,251,255,.40)',
    btn2EdgeBot: 'rgba(76,195,242,.22)',
    btn2Text: C.snow,
    btnSheen: 'rgba(242,251,255,.55)',
    btnShadow: 'rgba(0,0,0,.40)',
    noise: C.snow,
    noiseOp: 0.16,
    twinkle: C['cyan-400'],
    specG: C.snow
  },
  light: {
    id: 'light',
    bg: C.snow,
    bg2: 'rgba(165,228,255,.55)',
    baseFill: C.snow,
    text: C['night-900'],
    name: C['night-900'],
    role: C['night-700'],
    secondary: C['night-700'],
    accent: C['night-700'],
    accent2: C['ice-500'],
    edgeTop: 'rgba(255,255,255,.95)',
    edgeBottom: 'rgba(6,11,24,.22)',
    innerEdge: 'rgba(6,11,24,.06)',
    glassFill: 'rgba(255,255,255,.72)',
    glassFill2: 'rgba(165,228,255,.28)',
    glassDeep: 'rgba(6,11,24,.06)',
    glassStrokeTop: 'rgba(255,255,255,.98)',
    glassStrokeBottom: 'rgba(6,11,24,.18)',
    glassGlow: 'rgba(76,195,242,.14)',
    sheen: 'rgba(255,255,255,.75)',
    sheenSoft: 'rgba(255,255,255,.35)',
    frostWhite: 'rgba(255,255,255,1)',
    frostIce: C['ice-300'],
    dust: C['night-700'],
    flakeFar: C['ice-500'],
    flakeMid: C['ice-500'],
    flakeNear: C['night-700'],
    bigFlakeA: C['night-700'],
    bigFlakeB: C['ice-500'],
    halo: 'rgba(76,195,242,.30)',
    haloMid: 'rgba(34,211,238,.12)',
    aurora: 'rgba(76,195,242,.18)',
    aurora2: 'rgba(165,228,255,.35)',
    avatarShadow: 'rgba(6,11,24,.20)',
    avatarFrame: 'rgba(255,255,255,.75)',
    avatarRingA: 'rgba(255,255,255,1)',
    avatarRingB: 'rgba(6,11,24,.22)',
    avatarInner: 'rgba(6,11,24,.10)',
    btn1FillTop: 'rgba(6,11,24,.94)',
    btn1FillBot: 'rgba(6,11,24,.86)',
    btn1EdgeTop: 'rgba(6,11,24,.55)',
    btn1EdgeBot: 'rgba(76,195,242,.35)',
    btn1Text: C.snow,
    btn2FillTop: 'rgba(255,255,255,.85)',
    btn2FillBot: 'rgba(255,255,255,.55)',
    btn2EdgeTop: 'rgba(6,11,24,.32)',
    btn2EdgeBot: 'rgba(6,11,24,.14)',
    btn2Text: C['night-900'],
    btnSheen: 'rgba(255,255,255,.85)',
    btnShadow: 'rgba(6,11,24,.14)',
    noise: C['night-900'],
    noiseOp: 0.07,
    twinkle: C['ice-500'],
    specG: C.snow
  }
};

// ---- glass button ----
function buttonSvg(labelKey, w, theme, primary, idSuffix = '') {
  const id = `q-b${primary ? 'p' : 's'}${idSuffix}`;
  const fillTop = primary ? theme.btn1FillTop : theme.btn2FillTop;
  const fillBot = primary ? theme.btn1FillBot : theme.btn2FillBot;
  const edgeTop = primary ? theme.btn1EdgeTop : theme.btn2EdgeTop;
  const edgeBot = primary ? theme.btn1EdgeBot : theme.btn2EdgeBot;
  const textFill = primary ? theme.btn1Text : theme.btn2Text;
  const tw = textW(labelKey, BTN_SIZE, BTN_TRACK);
  const tx = (w - tw) / 2;
  const cap = 0.712 * BTN_SIZE;
  const ty = (BTN_H + cap) / 2;
  return `<defs>
<linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${fillTop}"/><stop offset="1" stop-color="${fillBot}"/></linearGradient>
<linearGradient id="${id}e" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${edgeTop}"/><stop offset="1" stop-color="${edgeBot}"/></linearGradient>
<linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${theme.btnSheen}" stop-opacity="0"/><stop offset=".5" stop-color="${theme.btnSheen}"/><stop offset="1" stop-color="${theme.btnSheen}" stop-opacity="0"/></linearGradient>
</defs>
<rect x="0" y="2" width="${w}" height="${BTN_H}" rx="14" fill="${theme.btnShadow}" opacity=".55"/>
<rect class="q-glass" x="0" y="0" width="${w}" height="${BTN_H}" rx="14" fill="url(#${id}f)"/>
<rect x=".75" y=".75" width="${w - 1.5}" height="${BTN_H - 1.5}" rx="13.25" fill="none" stroke="url(#${id}e)" stroke-width="1.5"/>
<rect x="2.5" y="2.5" width="${w - 5}" height="${BTN_H - 5}" rx="11.5" fill="none" stroke="${theme.innerEdge}" stroke-width="1"/>
<path d="M10 1.6 H${w - 10}" stroke="url(#${id}s)" stroke-width="1.4" stroke-linecap="round" opacity=".9"/>
<path d="M5 5.5 Q5 3.5 7 3.5 H${w - 7} Q${w - 5} 3.5 ${w - 5} 5.5" fill="none" stroke="${theme.btnSheen}" stroke-width=".8" opacity=".35"/>
${textNode(labelKey, { x: tx, y: ty, size: BTN_SIZE, tracking: BTN_TRACK, fill: textFill })}
<circle cx="5.5" cy="${BTN_H - 9}" r="1.2" fill="${theme.accent2}" opacity=".55"/>`;
}

// ---- SMIL typing timeline (proportional shaping) ----
function buildTyping() {
  const s1 = shape('line1');
  const s2 = shape('line2');
  const step = TYPE / TOTAL_CHARS;
  const x1px = (k) => s1.charX[k] * TYPED_SIZE + k * TYPED_TRACK;
  const x2px = (k) => s2.charX[k] * TYPED_SIZE + k * TYPED_TRACK;
  const end1 = x1px(LINE1.length) + 3;
  const end2 = x2px(LINE2.length) + 3;
  const top1 = TYPED_BASE1 - ASC.typed * TYPED_SIZE;
  const top2 = TYPED_BASE2 - ASC.typed * TYPED_SIZE;
  const events = [];
  const pad = 4;
  events.push({ t: 0, w1: 0, w2: 0, cx: TYPED_X('line1'), cy: top1 });
  events.push({ t: PRE, w1: 0, w2: 0, cx: TYPED_X('line1'), cy: top1 });
  for (let k = 1; k <= LINE1.length; k++) {
    const w = k === LINE1.length ? end1 : x1px(k) + pad;
    events.push({ t: PRE + k * step, w1: w, w2: 0, cx: TYPED_X('line1') + x1px(k) + CURSOR_GAP, cy: top1 });
  }
  for (let j = 1; j <= LINE2.length; j++) {
    const w = j === LINE2.length ? end2 : x2px(j) + pad;
    events.push({
      t: PRE + (LINE1.length + j) * step,
      w1: end1,
      w2: w,
      cx: TYPED_X('line2') + x2px(j) + CURSOR_GAP,
      cy: top2
    });
  }
  events.push({ t: TEND + 400, w1: end1, w2: end2, cx: TYPED_X('line2') + x2px(LINE2.length) + CURSOR_GAP, cy: top2 });
  const keyTimes = events.map((e) => (e.t / CYCLE).toFixed(5)).join(';');
  const v1 = events.map((e) => fnum(e.w1, 2)).join(';');
  const v2 = events.map((e) => fnum(e.w2, 2)).join(';');
  const cv = events.map((e) => `${fnum(e.cx, 2)} ${fnum(e.cy, 2)}`).join(';');
  const anim = (attr, values) => `<animate attributeName="${attr}" calcMode="discrete" dur="${CYCLE}ms" repeatCount="indefinite" keyTimes="${keyTimes}" values="${values}"/>`;
  return { keyTimes, v1, v2, cv, anim, top1, top2, end1, end2, endCursorX: TYPED_X('line2') + x2px(LINE2.length) + CURSOR_GAP };
}
const TYPING = buildTyping();

function buildHero(theme) {
  const T = theme;
  const AV = { x: 664, y: 210 };
  const bigFlakeScale = 276 / 24;
  const bigFlakeT = `translate(${-bigFlakeScale * 12} ${-bigFlakeScale * 12}) scale(${bigFlakeScale.toFixed(4)})`;

  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="q-title q-desc">
<title id="q-title">Qbert — Full-stack developer. Websites, bots and automations.</title>
<desc id="q-desc">Frozen-glass portfolio banner: Qbert in italic serif on a liquid-glass nameplate, Full-stack developer, Senior C#, Rust, C++, Python titles, typed line websites, bots and automations, NixOS and CachyOS line, glass buttons, round GitHub avatar with a rotating NixOS snowflake behind it.</desc>
<defs>
<clipPath id="q-card"><rect x="0" y="0" width="${W}" height="${H}" rx="${RX}"/></clipPath>
<clipPath id="q-avatar-clip"><circle cx="0" cy="0" r="100"/></clipPath>
<clipPath id="q-plate-clip"><rect x="0" y="0" width="${NAME_PLATE_W}" height="${NAME_PLATE_H}" rx="32"/></clipPath>
<clipPath id="q-spec-clip"><rect x="0" y="0" width="${W}" height="2"/></clipPath>
<linearGradient id="q-bg" x1="0" y1="0" x2="0.8" y2="1"><stop offset="0" stop-color="${T.bg}"/><stop offset="0.55" stop-color="${T.bg}"/><stop offset="1" stop-color="${T.bg2}"/></linearGradient>
<linearGradient id="q-tint" x1="0" y1="0" x2="0.65" y2="1"><stop offset="0" stop-color="${T.glassFill}"/><stop offset="0.55" stop-color="${T.glassFill2}"/><stop offset="1" stop-color="${T.glassGlow}"/></linearGradient>
<linearGradient id="q-edge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.edgeTop}"/><stop offset="0.5" stop-color="${T.innerEdge}"/><stop offset="1" stop-color="${T.edgeBottom}"/></linearGradient>
<linearGradient id="q-plate" x1="0" y1="0" x2="0.9" y2="1"><stop offset="0" stop-color="${T.sheenSoft}"/><stop offset="0.45" stop-color="${T.glassFill}"/><stop offset="1" stop-color="${T.glassFill2}"/></linearGradient>
<linearGradient id="q-plate-edge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.glassStrokeTop}"/><stop offset="1" stop-color="${T.glassStrokeBottom}"/></linearGradient>
<linearGradient id="q-sweep" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${T.sheen}" stop-opacity="0"/><stop offset="0.5" stop-color="${T.sheen}"/><stop offset="1" stop-color="${T.sheen}" stop-opacity="0"/></linearGradient>
<linearGradient id="q-avatar-ring" x1="0" y1="0" x2="0.6" y2="1"><stop offset="0" stop-color="${T.avatarRingA}"/><stop offset="1" stop-color="${T.avatarRingB}"/></linearGradient>
<linearGradient id="q-avatar-frame" x1="0" y1="0" x2="0.8" y2="1"><stop offset="0" stop-color="${T.avatarFrame}"/><stop offset="0.6" stop-color="${T.glassFill2}"/><stop offset="1" stop-color="${T.glassDeep}"/></linearGradient>
<linearGradient id="q-avatar-sheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.snow}" stop-opacity=".26"/><stop offset="0.42" stop-color="${C.snow}" stop-opacity="0"/></linearGradient>
<linearGradient id="q-bigflake" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${T.bigFlakeA}"/><stop offset="1" stop-color="${T.bigFlakeB}"/></linearGradient>
<radialGradient id="q-halo-g" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${T.halo}"/><stop offset="0.55" stop-color="${T.haloMid}"/><stop offset="1" stop-color="${T.halo}" stop-opacity="0"/></radialGradient>
<radialGradient id="q-aurora-g" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${T.aurora}"/><stop offset="1" stop-color="${T.aurora}" stop-opacity="0"/></radialGradient>
<radialGradient id="q-aurora2-g" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${T.aurora2}"/><stop offset="1" stop-color="${T.aurora2}" stop-opacity="0"/></radialGradient>
<radialGradient id="q-frost-corner" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${T.frostWhite}" stop-opacity=".26"/><stop offset="0.55" stop-color="${T.frostIce}" stop-opacity=".10"/><stop offset="1" stop-color="${T.frostIce}" stop-opacity="0"/></radialGradient>
<linearGradient id="q-frost-top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.frostWhite}" stop-opacity=".16"/><stop offset="1" stop-color="${T.frostWhite}" stop-opacity="0"/></linearGradient>
<linearGradient id="q-frost-bottom" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.frostIce}" stop-opacity="0"/><stop offset="1" stop-color="${T.frostIce}" stop-opacity=".16"/></linearGradient>
<linearGradient id="q-sheen-diag" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${T.frostWhite}" stop-opacity=".10"/><stop offset="0.35" stop-color="${T.frostWhite}" stop-opacity="0"/></linearGradient>
<linearGradient id="q-spec-g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${T.specG}" stop-opacity="0"/><stop offset="0.5" stop-color="${T.specG}" stop-opacity=".85"/><stop offset="1" stop-color="${T.specG}" stop-opacity="0"/></linearGradient>
<radialGradient id="q-avatar-shadow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${T.avatarShadow}"/><stop offset="1" stop-color="${T.avatarShadow}" stop-opacity="0"/></radialGradient>
<pattern id="q-noise" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="4" cy="5" r=".7" fill="${T.noise}"/><circle cx="15" cy="16" r=".5" fill="${T.noise}"/></pattern>
${miniFlake()}
${GLYPH_LIST.map((g) => `<path id="${g.id}" d="${g.d}"/>`).join('\n')}
<style><![CDATA[${css()}]]></style>
</defs>

<g clip-path="url(#q-card)">
<rect x="0" y="0" width="${W}" height="${H}" fill="url(#q-bg)"/>
<g class="q-anim q-aurora"><ellipse cx="520" cy="170" rx="340" ry="170" fill="url(#q-aurora-g)"/></g>
<ellipse cx="740" cy="330" rx="220" ry="140" fill="url(#q-aurora2-g)"/>
<rect x="0" y="0" width="${W}" height="${H}" fill="url(#q-sheen-diag)"/>
<rect x="0" y="0" width="${W}" height="${H}" fill="url(#q-tint)" opacity=".65"/>
<rect x="0" y="0" width="${W}" height="${H}" fill="url(#q-noise)" opacity="${T.noiseOp}"/>

<g class="q-anim q-twinkle" style="--td:5s;--dl:0s"><path d="M470 56l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="${T.twinkle}"/></g>
<g class="q-anim q-twinkle" style="--td:6s;--dl:-2s"><path d="M812 236l1.8 5 5 1.8-5 1.8-1.8 5-1.8-5-5-1.8 5-1.8z" fill="${T.twinkle}"/></g>
<g class="q-anim q-twinkle" style="--td:5.5s;--dl:-3.5s"><path d="M506 358l1.5 5 5 1.5-5 1.5-1.5 5-1.5-5-5-1.5 5-1.5z" fill="${T.twinkle}"/></g>
<g class="q-anim q-twinkle" style="--td:4.5s;--dl:-1s"><path d="M770 48l1.5 5 5 1.5-5 1.5-1.5 5-1.5-5-5-1.5 5-1.5z" fill="${T.twinkle}"/></g>
${snowNodes(T)}

<!-- frosted glass: soft edge mist + ice dust -->
<g class="q-anim q-fadein" style="--d:0ms">
<rect x="0" y="0" width="${W}" height="96" fill="url(#q-frost-top)"/>
<rect x="0" y="${H - 110}" width="${W}" height="110" fill="url(#q-frost-bottom)"/>
<circle cx="0" cy="0" r="180" fill="url(#q-frost-corner)"/>
<circle cx="${W}" cy="0" r="170" fill="url(#q-frost-corner)"/>
<circle cx="0" cy="${H}" r="170" fill="url(#q-frost-corner)"/>
<circle cx="${W}" cy="${H}" r="180" fill="url(#q-frost-corner)"/>
${iceDust(T.dust, 0.28)}
</g>

<!-- liquid-glass nameplate -->
<g transform="translate(${NAME_PLATE_X} ${NAME_PLATE_Y})">
<g class="q-anim q-enter" style="--d:40ms">
<rect x="0" y="4" width="${NAME_PLATE_W}" height="${NAME_PLATE_H}" rx="32" fill="${T.avatarShadow}" opacity=".35"/>
<rect class="q-glass" x="0" y="0" width="${NAME_PLATE_W}" height="${NAME_PLATE_H}" rx="32" fill="url(#q-plate)"/>
<rect x="0.75" y="0.75" width="${NAME_PLATE_W - 1.5}" height="${NAME_PLATE_H - 1.5}" rx="31.25" fill="none" stroke="url(#q-plate-edge)" stroke-width="1.5"/>
<rect x="3" y="3" width="${NAME_PLATE_W - 6}" height="${NAME_PLATE_H - 6}" rx="29" fill="none" stroke="${T.innerEdge}" stroke-width="1"/>
<path d="M34 2 H${NAME_PLATE_W - 34}" stroke="${T.glassStrokeTop}" stroke-width="1.6" stroke-linecap="round" opacity=".85"/>
<path d="M38 6 Q30 6 28 14" fill="none" stroke="${T.sheen}" stroke-width="1.2" stroke-linecap="round" opacity=".55"/>
<ellipse cx="70" cy="20" rx="46" ry="18" fill="${T.sheenSoft}" opacity=".55"/>
<circle cx="${NAME_PLATE_W - 24}" cy="${NAME_PLATE_H - 18}" r="2" fill="${T.accent2}" opacity=".5"/>
${textNode('name', { x: (X - NAME_PLATE_X) - BEARING.name * NAME_SIZE, y: NAME_BASE - NAME_PLATE_Y, size: NAME_SIZE, fill: T.name })}
</g>
<g clip-path="url(#q-plate-clip)"><g class="q-anim q-plate-sweep"><rect x="0" y="0" width="88" height="${NAME_PLATE_H}" fill="url(#q-sweep)" transform="skewX(-20)"/></g></g>
</g>

<!-- text stack -->
<g class="q-anim q-enter" style="--d:100ms">
${textNode('role', { x: X - BEARING.role * ROLE_SIZE, y: ROLE_BASE, size: ROLE_SIZE, tracking: ROLE_TRACK, fill: T.role })}
</g>
<g class="q-anim q-enter" style="--d:140ms">
${textNode('titles', { x: X - BEARING.titles * TITLES_SIZE, y: TITLES_BASE, size: TITLES_SIZE, tracking: TITLES_TRACK, fill: T.secondary })}
</g>

<!-- typed tagline -->
<g class="q-anim q-enter" style="--d:180ms">
<g class="q-typed-fade">
<g class="q-type-anim">
<defs>
<clipPath id="q-clip1"><rect x="${fnum(TYPED_X('line1'), 2)}" y="${fnum(TYPING.top1 - 2, 2)}" width="0" height="${CURSOR_H + 6}">${TYPING.anim('width', TYPING.v1)}</rect></clipPath>
<clipPath id="q-clip2"><rect x="${fnum(TYPED_X('line2'), 2)}" y="${fnum(TYPING.top2 - 2, 2)}" width="0" height="${CURSOR_H + 6}">${TYPING.anim('width', TYPING.v2)}</rect></clipPath>
</defs>
<g clip-path="url(#q-clip1)">${textNode('line1', { x: TYPED_X('line1'), y: TYPED_BASE1, size: TYPED_SIZE, tracking: TYPED_TRACK, fill: T.text })}</g>
<g clip-path="url(#q-clip2)">${textNode('line2', { x: TYPED_X('line2'), y: TYPED_BASE2, size: TYPED_SIZE, tracking: TYPED_TRACK, fill: T.text })}</g>
<g><animateTransform attributeName="transform" type="translate" calcMode="discrete" dur="${CYCLE}ms" repeatCount="indefinite" keyTimes="${TYPING.keyTimes}" values="${TYPING.cv}"/>
<g class="q-anim q-blink"><rect x="0" y="0" width="${CURSOR_W}" height="${CURSOR_H}" rx="1" fill="${T.role}"/></g></g>
</g>
<g class="q-type-static">
${textNode('line1', { x: TYPED_X('line1'), y: TYPED_BASE1, size: TYPED_SIZE, tracking: TYPED_TRACK, fill: T.text })}
${textNode('line2', { x: TYPED_X('line2'), y: TYPED_BASE2, size: TYPED_SIZE, tracking: TYPED_TRACK, fill: T.text })}
<rect x="${fnum(TYPING.endCursorX, 2)}" y="${fnum(TYPING.top2, 2)}" width="${CURSOR_W}" height="${CURSOR_H}" rx="1" fill="${T.role}"/>
</g>
</g>
</g>

<g class="q-anim q-enter" style="--d:220ms">
${textNode('nixos', { x: X - BEARING.nixos * NIX_SIZE, y: NIX_BASE, size: NIX_SIZE, tracking: NIX_TRACK, fill: T.accent })}
</g>

<!-- clickable liquid-glass buttons -->
<a href="https://github.com/qubertuwu?tab=repositories" target="_blank" rel="noopener" aria-label="View projects">
<g transform="translate(${X} ${BTN_Y})"><g class="q-anim q-pop" style="--d:260ms">${buttonSvg('btnProjects', BTN1_W, T, true)}</g></g>
</a>
<a href="https://github.com/qubertuwu" target="_blank" rel="noopener" aria-label="Contact Qbert">
<g transform="translate(${BTN2_X} ${BTN_Y})"><g class="q-anim q-pop" style="--d:300ms">${buttonSvg('btnContact', BTN2_W, T, false)}</g></g>
</a>

<!-- right: rotating NixOS snowflake behind a round avatar -->
<g transform="translate(${AV.x} ${AV.y})">
<circle class="q-anim q-halo" r="156" fill="url(#q-halo-g)"/>
<g class="q-anim q-spinin" style="--d:320ms"><g class="q-anim q-bigflake-spin"><path d="${NIXOS_PATH}" transform="${bigFlakeT}" fill="url(#q-bigflake)" opacity=".78"/></g></g>
<ellipse cx="0" cy="122" rx="84" ry="14" fill="url(#q-avatar-shadow)" opacity=".8"/>
<g class="q-anim q-pop" style="--d:280ms"><g class="q-anim q-float">
<circle class="q-glass" r="109" fill="url(#q-avatar-frame)"/>
<circle r="109" fill="none" stroke="url(#q-avatar-ring)" stroke-width="1.6"/>
<circle r="103.5" fill="none" stroke="${T.innerEdge}" stroke-width="1"/>
<g clip-path="url(#q-avatar-clip)">
<image href="${AVATAR}" x="-100" y="-100" width="200" height="200" preserveAspectRatio="xMidYMid slice"/>
<rect x="-100" y="-100" width="200" height="200" fill="url(#q-avatar-sheen)" opacity=".3"/>
<circle cx="0" cy="0" r="99.2" fill="none" stroke="${T.avatarInner}" stroke-width="1.6"/>
</g>
<path d="M-79 -73 A108 108 0 0 1 34 -102" fill="none" stroke="${T.avatarRingA}" stroke-width="2" stroke-linecap="round" opacity=".8"/>
<path d="M82 70 A108 108 0 0 0 96 49" fill="none" stroke="${T.accent2}" stroke-width="1.6" stroke-linecap="round" opacity=".55"/>
<circle cx="-74" cy="-79" r="2.4" fill="${T.frostWhite}" opacity=".9"/>
<circle cx="-63" cy="-86" r="1.3" fill="${T.frostWhite}" opacity=".65"/>
</g></g>
</g>

<!-- top-edge specular sweep -->
<g class="q-anim q-spec-op" clip-path="url(#q-spec-clip)"><g class="q-anim q-spec"><rect x="0" y="0" width="160" height="2" fill="url(#q-spec-g)"/></g></g>
</g>
<rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="${RX - 0.75}" fill="none" stroke="url(#q-edge)" stroke-width="1.5"/>
</svg>
`;
}

// ---- standalone clickable buttons for README (linked via <a><img>) ----
function buildButtonFile(labelKey, w, theme, primary) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${BTN_H}" viewBox="0 0 ${w} ${BTN_H}" role="img" aria-label="${COPY[labelKey].text}">
<defs>
<clipPath id="q-card"><rect x="0" y="0" width="${w}" height="${BTN_H}" rx="14"/></clipPath>
${buttonSvg(labelKey, w, theme, primary, '-file').match(/<defs>([\s\S]*?)<\/defs>/)[1]}
${(() => { const c = COPY[labelKey]; const m = new Map(); for (const g of SHAPES[c.font].shapes[c.text].glyphs) if (g.d) m.set(glyphId(c.font, g.d), g.d); return [...m].map(([id, d]) => `<path id="${id}" d="${d}"/>`).join('\n'); })()}
</defs>
${buttonSvg(labelKey, w, theme, primary, '-file').replace(/^<defs>[\s\S]*?<\/defs>\n?/, '')}
</svg>
`;
}

for (const key of ['dark', 'light']) {
  const theme = THEMES[key];
  const svg = buildHero(theme);
  writeFileSync(`${ROOT}assets/hero-${key}.svg`, svg);
  writeFileSync(`${ROOT}assets/btn-projects-${key}.svg`, buildButtonFile('btnProjects', BTN1_W, theme, true));
  writeFileSync(`${ROOT}assets/btn-contact-${key}.svg`, buildButtonFile('btnContact', BTN2_W, theme, false));
  console.log(`hero-${key}.svg`, Buffer.byteLength(svg), 'bytes', '| buttons', BTN1_W, BTN2_W);
}
