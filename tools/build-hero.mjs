import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { textSvg, textWidth } from './pixelfont.mjs';
import { spriteSvg } from './pixel.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const TOKENS = JSON.parse(readFileSync(`${ROOT}data/tokens.json`, 'utf8'));
const C = TOKENS.colors;
const M = TOKENS.motion;
const EASE = M.easeOut;
const POP = 'cubic-bezier(.34,1.56,.64,1)';
const AVATAR = `data:image/webp;base64,${readFileSync(`${ROOT}assets/avatar.webp`).toString('base64')}`;
const NIXOS_PATH = 'M7.352 1.592l-1.364.002L5.32 2.75l1.557 2.713-3.137-.008-1.32 2.34H14.11l-1.353-2.332-3.192-.006-2.214-3.865zm6.175 0l-2.687.025 5.846 10.127 1.341-2.34-1.59-2.765 2.24-3.85-.683-1.182h-1.336l-1.57 2.705-1.56-2.72zm6.887 4.195l-5.846 10.125 2.696-.008 1.601-2.76 4.453.016.682-1.183-.666-1.157-3.13-.008L21.778 8.1l-1.365-2.313zM9.432 8.086l-2.696.008-1.601 2.76-4.453-.016L0 12.02l.666 1.157 3.13.008-1.575 2.71 1.365 2.315L9.432 8.086zM7.33 12.25l-.006.01-.002-.004-1.342 2.34 1.59 2.765-2.24 3.85.684 1.182H7.35l.004-.006h.001l1.567-2.698 1.558 2.72 2.688-.026-.004-.006h.01L7.33 12.25zm2.55 3.93l1.354 2.332 3.192.006 2.215 3.865 1.363-.002.668-1.156-1.557-2.713 3.137.008 1.32-2.34H9.881Z';

const W = 840;
const H = 420;
const TITLEBAR = 28;

// ---- copy & layout ----
const NAME = 'QUBERT';
const ROLE = 'FULL-STACK DEVELOPER';
const TITLES = 'SENIOR C# / RUST / C++ / PYTHON';
const LINE1 = 'WEBSITES, BOTS';
const LINE2 = 'AND AUTOMATIONS.';
const NIX = 'I USE NIXOS / CACHYOS FOR SPEED';

const X = 56;
const NAME_SCALE = 8;
const ROLE_SCALE = 3;
const TYPED_SCALE = 3;
const SMALL_SCALE = 2;
const NAME_Y = 68;
const ROLE_Y = 152;
const TITLES_Y = 181;
const TYPED_Y1 = 219;
const TYPED_Y2 = 247;
const NIX_Y = 284;
const BTN_Y = 322;
const BTN_H = 44;
const BTN1_W = 196;
const BTN2_W = 128;
const BTN2_X = X + BTN1_W + 16;

const W1 = textWidth(LINE1, TYPED_SCALE, 1);
const W2 = textWidth(LINE2, TYPED_SCALE, 1);
const CURSOR_W = TYPED_SCALE * 2;
const CURSOR_H = 7 * TYPED_SCALE;
const CURSOR_GAP = 6;

// ---- timeline ----
const CYCLE = 12000;
const PRE = 600;
const TYPE = 4850;
const T1 = PRE + TYPE * (LINE1.length / (LINE1.length + LINE2.length));
const TEND = PRE + TYPE;
const REST_END = TEND + 6000;
const HOLD_END = REST_END + 130;
const pct = (ms) => `${Math.round((ms / CYCLE) * 100 * 10000) / 10000}%`;
const P_PRE = pct(PRE);
const P_T1 = pct(T1);
const P_END = pct(TEND);
const P_HOLD = pct(HOLD_END);

function blinkKeyframes(sel) {
  const stops = [];
  stops.push([0, 1]);
  stops.push([TEND, 1]);
  const half = 500;
  for (let k = 1; k <= 12; k++) {
    stops.push([TEND + k * half, k % 2 === 1 ? 0 : 1]);
  }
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
.q-sway{transform-box:fill-box;animation:q-snoval-sway var(--sd,2.5s) ${M.easeSway} infinite alternate}
@keyframes q-snoval-sway{from{transform:translateX(calc(var(--sw,12px) * -1))}to{transform:translateX(var(--sw,12px))}}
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
.q-ember{animation:q-ember 3s linear infinite;animation-delay:var(--dl,0s)}
@keyframes q-ember{0%{transform:translateY(0);opacity:0}15%{opacity:.9}100%{transform:translateY(-26px);opacity:0}}
.q-fireglow{animation:q-fireglow 4s ease-in-out infinite alternate}
@keyframes q-fireglow{from{opacity:.55}to{opacity:1}}
.q-flame{animation:q-flame-a .6s step-end infinite}
.q-flame-2{animation-name:q-flame-b}
.q-flame-3{animation-name:q-flame-c}
@keyframes q-flame-a{0%,32%{opacity:1}33%,100%{opacity:0}}
@keyframes q-flame-b{0%,32%{opacity:0}33%,65%{opacity:1}66%,100%{opacity:0}}
@keyframes q-flame-c{0%,65%{opacity:0}66%,100%{opacity:1}}

.q-spec{animation:q-spec-x 7s linear infinite}
@keyframes q-spec-x{0%{transform:translateX(-160px);animation-timing-function:${EASE}}20%{transform:translateX(952px)}100%{transform:translateX(952px)}}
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

// ---- custom snowflake symbol (6-fold crystal) ----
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

// ---- frost corner ----
function frostCorner(id, stroke) {
  const f = (n) => String(Math.round(n * 10) / 10);
  const polar = (r, deg) => {
    const a = (deg * Math.PI) / 180;
    return [r * Math.cos(a), r * Math.sin(a)];
  };
  let d = '';
  const rays = [8, 18, 30, 42, 54, 66, 76];
  for (const deg of rays) {
    const len = 58 + ((deg * 37) % 63);
    const [x, y] = polar(len, deg);
    d += `M0 0L${f(x)} ${f(y)}`;
    for (const fr of [0.34, 0.56, 0.78]) {
      const [bx, by] = polar(len * fr, deg);
      const bl = len * 0.16;
      const [lx, ly] = polar(bl, deg + 32);
      const [rx, ry] = polar(bl, deg - 32);
      d += `M${f(bx)} ${f(by)}L${f(bx + lx)} ${f(by + ly)}M${f(bx)} ${f(by)}L${f(bx + rx)} ${f(by + ry)}`;
    }
  }
  return `<g id="${id}" fill="none" stroke="${stroke}" stroke-width="1" stroke-linecap="round">${`<path d="${d}"/>`}</g>`;
}

// ---- snow ----
const FLAKES = [
  { l: 'far', x: 64, y: 92, d: 0, sw: 8, sx: 3, dl: 0 },
  { l: 'far', x: 214, y: 318, d: 18, sw: 8, sx: 3, dl: -2.25 },
  { l: 'far', x: 432, y: 176, d: 18, sw: 8, sx: 3, dl: -4.5 },
  { l: 'far', x: 712, y: 74, d: 18, sw: 8, sx: 3, dl: -6.75 },
  { l: 'mid', x: 148, y: 248, d: 13, sw: 12, sx: 2.5, dl: 0 },
  { l: 'mid', x: 372, y: 122, d: 13, sw: 12, sx: 2.5, dl: -2.17 },
  { l: 'mid', x: 590, y: 336, d: 13, sw: 12, sx: 2.5, dl: -4.33 },
  { l: 'near', x: 268, y: 164, d: 9, sw: 16, sx: 2, dl: 0 },
  { l: 'near', x: 486, y: 302, d: 9, sw: 16, sx: 2, dl: -2.25 },
  { l: 'near', x: 664, y: 44, d: 9, sw: 16, sx: 2, dl: -4.5 }
];
const LAYER = {
  far: { size: 8, opacity: 0.35 },
  mid: { size: 12, opacity: 0.6 },
  near: { size: 18, opacity: 0.9 }
};

function snowNodes(theme) {
  const colors = { far: theme.flakeFar, mid: theme.flakeMid, near: theme.flakeNear };
  const out = [];
  for (const fl of FLAKES) {
    const p = LAYER[fl.l];
    const use = `<use href="#q-flake" x="${-p.size / 2}" y="${-p.size / 2}" width="${p.size}" height="${p.size}" color="${colors[fl.l]}" opacity="${p.opacity}"/>`;
    const inner = fl.l === 'near' ? `<g class="q-anim q-flake-spin" style="--dl:${fl.dl}s">${use}</g>` : use;
    out.push(`<g transform="translate(${fl.x} 0)"><g class="q-anim q-fall" style="--fd:${fl.d}s;--dl:${fl.dl}s" transform="translate(0 ${fl.y})"><g class="q-anim q-sway" style="--sd:${fl.sx}s;--sw:${fl.sw}px;--dl:${(fl.dl % 2).toFixed(2)}s">${inner}</g></g></g>`);
  }
  return out.join('');
}

// ---- pixel fireplace ----
const FIRE_BASE = [
  '1111111111111111',
  '1555555555555551',
  '1333333333333331',
  '1222222222222221',
  '1221111111111221',
  '1221111111111221',
  '1221111111111221',
  '1221111111111221',
  '1221111111111221',
  '1221111111111221',
  '1221111111111221',
  '1221111111111221',
  '1221111111111221',
  '1221111111111221',
  '1221111111111221',
  '1111111111111111'
];

const FLAME_A = [
  '....8.....',
  '...88.....',
  '..888..8..',
  '..888.88..',
  '.8888888..',
  '.88668888.',
  '..886688..',
  '...8888...'
];
const FLAME_B = [
  '.....8....',
  '....88....',
  '..8.888...',
  '..88.88...',
  '.8888888..',
  '.88668888.',
  '.8866888..',
  '..88888...'
];
const FLAME_C = [
  '....8.....',
  '...888....',
  '...888.8..',
  '..888888..',
  '..888888..',
  '.88668888.',
  '..886688..',
  '...8888...'
];

// ---- theme ----
const THEMES = {
  dark: {
    id: 'dark',
    bg: C['night-900'],
    bgHint: C['night-800'],
    text: C.snow,
    role: C['ice-300'],
    secondary: C.frost,
    accent: C['ice-500'],
    accent2: C['cyan-400'],
    frameTop: `rgba(242,251,255,.38)`,
    frameBottom: `rgba(76,195,242,.22)`,
    frameStroke: 'url(#q-frame)',
    titlebarFill: 'rgba(242,251,255,.035)',
    titlebarLine: 'rgba(242,251,255,.12)',
    glassFill: 'rgba(165,228,255,.08)',
    glassFill2: 'rgba(34,211,238,.04)',
    glassEdge: 'rgba(242,251,255,.40)',
    glassEdgeBottom: 'rgba(76,195,242,.22)',
    glassGlow: 'rgba(34,211,238,.12)',
    plateSheen: 'rgba(242,251,255,.10)',
    frost: C['ice-300'],
    frostOpacity: 0.34,
    flakeFar: C.frost,
    flakeMid: C['ice-300'],
    flakeNear: C.snow,
    bigFlakeA: C['ice-300'],
    bigFlakeB: C['ice-500'],
    avatarRingTop: 'rgba(242,251,255,.65)',
    avatarRingBottom: 'rgba(76,195,242,.35)',
    avatarFrameFill: 'rgba(165,228,255,.10)',
    halo: 'rgba(76,195,242,.30)',
    haloMid: 'rgba(34,211,238,.10)',
    aurora: 'rgba(34,211,238,.14)',
    btn1Fill: 'rgba(165,228,255,.20)',
    btn1Edge: 'rgba(242,251,255,.48)',
    btn1EdgeBottom: 'rgba(76,195,242,.30)',
    btn1Text: C.snow,
    btn2Fill: 'rgba(124,156,196,.12)',
    btn2Edge: 'rgba(242,251,255,.30)',
    btn2Text: C.snow,
    shadow: 'rgba(0,0,0,.45)',
    fireGlow: 'rgba(228,87,46,.20)',
    fireGlowMid: 'rgba(228,87,46,.08)',
    twinkle: C['cyan-400'],
    btnGlassOpacity: 1
  },
  light: {
    id: 'light',
    bg: C.snow,
    bgHint: C['ice-300'],
    text: C['night-900'],
    role: C['night-900'],
    secondary: C['night-700'],
    accent: C['ice-500'],
    accent2: C['cyan-400'],
    frameTop: 'rgba(6,11,24,.25)',
    frameBottom: 'rgba(76,195,242,.55)',
    frameStroke: 'url(#q-frame)',
    titlebarFill: 'rgba(6,11,24,.035)',
    titlebarLine: 'rgba(6,11,24,.12)',
    glassFill: 'rgba(255,255,255,.60)',
    glassFill2: 'rgba(165,228,255,.20)',
    glassEdge: 'rgba(255,255,255,.95)',
    glassEdgeBottom: 'rgba(76,195,242,.45)',
    glassGlow: 'rgba(34,211,238,.10)',
    plateSheen: 'rgba(255,255,255,.55)',
    frost: C['ice-500'],
    frostOpacity: 0.28,
    flakeFar: C['ice-500'],
    flakeMid: C['ice-500'],
    flakeNear: C['night-700'],
    bigFlakeA: C['night-700'],
    bigFlakeB: C['ice-500'],
    avatarRingTop: 'rgba(255,255,255,.95)',
    avatarRingBottom: 'rgba(76,195,242,.65)',
    avatarFrameFill: 'rgba(255,255,255,.55)',
    halo: 'rgba(76,195,242,.28)',
    haloMid: 'rgba(34,211,238,.12)',
    aurora: 'rgba(76,195,242,.14)',
    btn1Fill: C['night-900'],
    btn1Edge: 'rgba(6,11,24,.35)',
    btn1EdgeBottom: 'rgba(6,11,24,.2)',
    btn1Text: C.snow,
    btn2Fill: 'rgba(255,255,255,.62)',
    btn2Edge: 'rgba(6,11,24,.35)',
    btn2Text: C['night-900'],
    shadow: 'rgba(6,11,24,.16)',
    fireGlow: 'rgba(228,87,46,.16)',
    fireGlowMid: 'rgba(228,87,46,.06)',
    twinkle: C['cyan-400'],
    btnGlassOpacity: 1
  }
};

function button(w, h, label, theme, x, y, primary) {
  const s = 2;
  const tw = textWidth(label, s, 1);
  const tx = Math.round((w - tw) / 2);
  const ty = Math.round((h - 7 * s) / 2);
  const fill = primary ? theme.btn1Fill : theme.btn2Fill;
  const edgeTop = primary ? theme.btn1Edge : theme.btn2Edge;
  const edgeBottom = primary ? theme.btn1EdgeBottom : theme.btn2EdgeBottom;
  const text = primary ? theme.btn1Text : theme.btn2Text;
  const id = `q-btn-${primary ? 'p' : 's'}-${theme.id}`;
  return `<g transform="translate(${x} ${y})">
<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${edgeTop}"/><stop offset="1" stop-color="${edgeBottom}"/></linearGradient></defs>
<rect x="0" y="0" width="${w}" height="${h}" rx="10" fill="${fill}"/>
<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="9.5" fill="none" stroke="url(#${id})" stroke-width="1"/>
<rect x="4" y="3" width="${w - 8}" height="1" rx="0.5" fill="${theme.plateSheen}" opacity=".8"/>
${textSvg(label, { x: tx, y: ty, scale: s, tracking: 1, fill: text })}
</g>`;
}

function flameSvg(matrix, x, y, scale, cls) {
  const grid = matrix.map((r) => r.replace(/\./g, '0'));
  return `<g class="q-anim ${cls}" opacity="0">${spriteSvg(grid, { x, y, scale })}</g>`;
}


// ---- SMIL typing timeline ----
function buildTyping() {
  const step = TYPE / (LINE1.length + LINE2.length);
  const charW = 6 * TYPED_SCALE;
  const events = [];
  events.push({ t: 0, w1: 0, w2: 0, cx: X, cy: TYPED_Y1 });
  events.push({ t: PRE, w1: 0, w2: 0, cx: X, cy: TYPED_Y1 });
  for (let k = 1; k <= LINE1.length; k++) {
    events.push({ t: PRE + k * step, w1: k * charW, w2: 0, cx: X + k * 6 * TYPED_SCALE + 2, cy: TYPED_Y1 });
  }
  for (let j = 1; j <= LINE2.length; j++) {
    events.push({
      t: PRE + (LINE1.length + j) * step,
      w1: LINE1.length * charW,
      w2: j * charW,
      cx: X + j * 6 * TYPED_SCALE + 2,
      cy: TYPED_Y2
    });
  }
  events.push({ t: TEND + 400, w1: LINE1.length * charW, w2: LINE2.length * charW, cx: X + LINE2.length * 6 * TYPED_SCALE + 2, cy: TYPED_Y2 });
  const keyTimes = events.map((e) => (e.t / CYCLE).toFixed(5)).join(';');
  const v1 = events.map((e) => e.w1).join(';');
  const v2 = events.map((e) => e.w2).join(';');
  const cv = events.map((e) => `${e.cx} ${e.cy}`).join(';');
  const anim = (attr, values) => `<animate attributeName="${attr}" calcMode="discrete" dur="${CYCLE}ms" repeatCount="indefinite" keyTimes="${keyTimes}" values="${values}"/>`;
  return { keyTimes, v1, v2, cv, anim };
}
const TYPING = buildTyping();
const fullW2 = LINE2.length * 6 * TYPED_SCALE;
const endCursorX = X + fullW2 + 2;

function buildHero(theme) {
  const T = theme;
  const bigFlake = `translate(668 190) scale(${(280 / 24).toFixed(4)}) translate(-12 -12)`;

  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="q-title q-desc">
<title id="q-title">Qubert — Full-stack developer. Websites, bots and automations.</title>
<desc id="q-desc">Frozen-glass OS window: QUBERT on a glass plate, Full-stack developer, senior C#, Rust, C++, Python titles, typed tagline websites, bots and automations, NixOS user, glass buttons, GitHub avatar with rotating NixOS snowflake and a small animated fireplace.</desc>
<defs>
<clipPath id="q-card"><rect x="0" y="0" width="${W}" height="${H}" rx="20"/></clipPath>
<clipPath id="q-avatar-clip"><rect x="0" y="0" width="168" height="168" rx="32"/></clipPath>
<clipPath id="q-spec-clip"><rect x="0" y="0" width="${W}" height="2"/></clipPath>
<linearGradient id="q-frame" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.frameTop}"/><stop offset="1" stop-color="${T.frameBottom}"/></linearGradient>
<linearGradient id="q-tint" x1="0" y1="0" x2="0.7" y2="1"><stop offset="0" stop-color="${T.glassFill}"/><stop offset="0.6" stop-color="${T.glassFill2}"/><stop offset="1" stop-color="${T.glassGlow}"/></linearGradient>
<linearGradient id="q-plate" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.glassEdge}" stop-opacity=".55"/><stop offset="1" stop-color="${T.glassEdgeBottom}"/></linearGradient>
<linearGradient id="q-avatar-ring" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.avatarRingTop}"/><stop offset="1" stop-color="${T.avatarRingBottom}"/></linearGradient>
<linearGradient id="q-bigflake" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${T.bigFlakeA}"/><stop offset="1" stop-color="${T.bigFlakeB}"/></linearGradient>
<radialGradient id="q-halo-g" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${T.halo}"/><stop offset="0.55" stop-color="${T.haloMid}"/><stop offset="1" stop-color="${T.halo}" stop-opacity="0"/></radialGradient>
<radialGradient id="q-aurora-g" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${T.aurora}"/><stop offset="1" stop-color="${T.aurora}" stop-opacity="0"/></radialGradient>
<radialGradient id="q-fire-g" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${T.fireGlow}"/><stop offset="0.5" stop-color="${T.fireGlowMid}"/><stop offset="1" stop-color="${T.fireGlow}" stop-opacity="0"/></radialGradient>
<linearGradient id="q-spec-g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.snow}" stop-opacity="0"/><stop offset="0.5" stop-color="${C.snow}" stop-opacity=".85"/><stop offset="1" stop-color="${C.snow}" stop-opacity="0"/></linearGradient>
<linearGradient id="q-avatar-sheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.snow}" stop-opacity=".30"/><stop offset="0.45" stop-color="${C.snow}" stop-opacity="0"/></linearGradient>
${miniFlake()}
${frostCorner('q-frost', T.frost)}
<style><![CDATA[${css()}]]></style>
</defs>
<rect x="0" y="0" width="${W}" height="${H}" rx="20" fill="${C['night-900']}" opacity="${T.id === 'dark' ? 0.0 : 0.0}"/>
<g clip-path="url(#q-card)">
<rect x="0" y="0" width="${W}" height="${H}" fill="${T.bg}"/>
<rect x="0" y="0" width="${W}" height="${H}" fill="url(#q-tint)"/>
<g class="q-anim q-aurora"><ellipse cx="500" cy="150" rx="330" ry="150" fill="url(#q-aurora-g)"/></g>
<g class="q-anim q-twinkle" style="--td:5s;--dl:0s"><path d="M512 58l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="${T.twinkle}"/></g>
<g class="q-anim q-twinkle" style="--td:6s;--dl:-2s"><path d="M790 300l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="${T.twinkle}"/></g>
<g class="q-anim q-twinkle" style="--td:5.5s;--dl:-3.5s"><path d="M496 340l1.5 5 5 1.5-5 1.5-1.5 5-1.5-5-5-1.5 5-1.5z" fill="${T.twinkle}"/></g>
<g class="q-anim q-twinkle" style="--td:4.5s;--dl:-1s"><path d="M790 56l1.5 5 5 1.5-5 1.5-1.5 5-1.5-5-5-1.5 5-1.5z" fill="${T.twinkle}"/></g>
${snowNodes(T)}

<g class="q-anim q-fadein" style="--d:0ms">
<g opacity="${T.frostOpacity}"><use href="#q-frost" transform="translate(0 28)"/><use href="#q-frost" transform="translate(${W} 28) scale(-1 1)"/><use href="#q-frost" transform="translate(0 ${H}) scale(1 -1)"/><use href="#q-frost" transform="translate(${W} ${H}) scale(-1 -1)"/></g>
</g>
<rect x="0" y="0" width="${W}" height="${TITLEBAR}" fill="${T.titlebarFill}"/>
<rect x="0" y="${TITLEBAR - 0.5}" width="${W}" height="1" fill="${T.titlebarLine}"/>
<g>
<circle cx="22" cy="14" r="4.5" fill="${C.moroz}"/><circle cx="21" cy="13" r="1.2" fill="${C.snow}" opacity=".45"/>
<circle cx="38" cy="14" r="4.5" fill="${C['ice-500']}"/><circle cx="37" cy="13" r="1.2" fill="${C.snow}" opacity=".55"/>
<circle cx="54" cy="14" r="4.5" fill="${C['cyan-400']}"/><circle cx="53" cy="13" r="1.2" fill="${C.snow}" opacity=".55"/>
</g>

<g transform="translate(44 56)">
<g class="q-anim q-enter" style="--d:40ms">
<rect class="q-glass" x="0" y="0" width="312" height="80" rx="12" fill="${T.btnGlassOpacity ? 'url(#q-plate)' : T.glassFill}" opacity=".22"/>
<rect x="0" y="0" width="312" height="80" rx="12" fill="${T.glassFill}"/>
<path d="M12 0H300A12 12 0 0 1 312 12" fill="none" stroke="${T.glassEdge}" stroke-width="1"/>
<path d="M0 68A12 12 0 0 0 12 80H300A12 12 0 0 0 312 68" fill="none" stroke="${T.glassEdgeBottom}" stroke-width="1"/>
<path d="M4 12A8 8 0 0 1 12 4H120L96 76H12A8 8 0 0 1 4 68Z" fill="${T.plateSheen}" opacity=".55"/>
<rect x="4" y="3" width="304" height="1" rx=".5" fill="${T.glassEdge}" opacity=".9"/>
${textSvg(NAME, { x: 12, y: 12, scale: NAME_SCALE, tracking: 1, fill: T.text })}
</g>
</g>

<g class="q-anim q-enter" style="--d:120ms">
${textSvg(ROLE, { x: X, y: ROLE_Y, scale: ROLE_SCALE, tracking: 1, fill: T.role })}
</g>
<g class="q-anim q-enter" style="--d:160ms">
${textSvg(TITLES, { x: X, y: TITLES_Y, scale: SMALL_SCALE, tracking: 1, fill: T.secondary })}
</g>

<g class="q-anim q-enter" style="--d:200ms">
${textSvg(NIX, { x: X, y: NIX_Y, scale: SMALL_SCALE, tracking: 1, fill: T.accent })}
</g>

<defs>
<clipPath id="q-clip1"><rect x="${X}" y="${TYPED_Y1}" width="${W1}" height="${CURSOR_H}">${TYPING.anim('width', TYPING.v1)}</rect></clipPath>
<clipPath id="q-clip2"><rect x="${X}" y="${TYPED_Y2}" width="${W2}" height="${CURSOR_H}">${TYPING.anim('width', TYPING.v2)}</rect></clipPath>
</defs>
<g class="q-anim q-typed-fade">
<g class="q-type-anim">
<g clip-path="url(#q-clip1)">${textSvg(LINE1, { x: X, y: TYPED_Y1, scale: TYPED_SCALE, tracking: 1, fill: T.text })}</g>
<g clip-path="url(#q-clip2)">${textSvg(LINE2, { x: X, y: TYPED_Y2, scale: TYPED_SCALE, tracking: 1, fill: T.text })}</g>
<g><animateTransform attributeName="transform" type="translate" calcMode="discrete" dur="${CYCLE}ms" repeatCount="indefinite" keyTimes="${TYPING.keyTimes}" values="${TYPING.cv}"/>
<g class="q-anim q-blink"><rect x="0" y="0" width="${CURSOR_W}" height="${CURSOR_H}" fill="${T.role}"/></g></g>
</g>
<g class="q-type-static">
${textSvg(LINE1, { x: X, y: TYPED_Y1, scale: TYPED_SCALE, tracking: 1, fill: T.text })}
${textSvg(LINE2, { x: X, y: TYPED_Y2, scale: TYPED_SCALE, tracking: 1, fill: T.text })}
<rect x="${endCursorX}" y="${TYPED_Y2}" width="${CURSOR_W}" height="${CURSOR_H}" fill="${T.role}"/>
</g>
</g>

<a href="https://github.com/qubertuwu?tab=repositories" target="_blank" rel="noopener" aria-label="View projects">
<g class="q-anim q-pop" style="--d:240ms">${button(BTN1_W, BTN_H, 'VIEW PROJECTS', T, X, BTN_Y, true)}</g>
</a>
<a href="https://github.com/qubertuwu" target="_blank" rel="noopener" aria-label="Contact Qubert">
<g class="q-anim q-pop" style="--d:280ms">${button(BTN2_W, BTN_H, 'CONTACT', T, BTN2_X, BTN_Y, false)}</g>
</a>

<!-- right illustration -->
<g transform="translate(668 190)">
<circle class="q-anim q-halo" r="134" fill="url(#q-halo-g)"/>
<g class="q-anim q-spinin" style="--d:320ms"><g class="q-anim q-bigflake-spin"><path d="${NIXOS_PATH}" transform="${bigFlake.replace('translate(668 190) ', '')}" fill="url(#q-bigflake)" opacity=".82"/></g></g>
</g>

<g transform="translate(584 106)">
<g class="q-anim q-pop" style="--d:280ms"><g class="q-anim q-float">
<rect x="0" y="6" width="168" height="168" rx="32" fill="${T.shadow}" opacity=".55"/>
<rect class="q-glass" x="-4" y="-4" width="176" height="176" rx="36" fill="${T.avatarFrameFill}"/>
<rect x="-4" y="-4" width="176" height="176" rx="36" fill="none" stroke="url(#q-avatar-ring)" stroke-width="2"/>
<g clip-path="url(#q-avatar-clip)"><image href="${AVATAR}" x="0" y="0" width="168" height="168" preserveAspectRatio="xMidYMid slice"/><rect x="0" y="0" width="168" height="168" fill="url(#q-avatar-sheen)" opacity=".35"/><path d="M0 30A30 30 0 0 1 30 0H140" fill="none" stroke="${T.avatarRingTop}" stroke-width="2" opacity=".7"/></g>
<g opacity="${T.frostOpacity + 0.08}" transform="translate(168 0) scale(-1 0.75)"><use href="#q-frost"/></g>
<g opacity="${(T.frostOpacity + 0.08) * 0.8}" transform="translate(168 168) scale(-1 -1)"><use href="#q-frost"/></g>
</g></g>
</g>

<ellipse class="q-anim q-fireglow" cx="736" cy="360" rx="92" ry="70" fill="url(#q-fire-g)"/>
<g transform="translate(704 320)">
<g class="q-anim q-enter" style="--d:400ms">
${spriteSvg(FIRE_BASE, { x: 0, y: 0, scale: 4, label: 'Pixel fireplace' })}
${flameSvg(FLAME_A, 12, 22, 4, 'q-flame q-flame-1')}
${flameSvg(FLAME_B, 12, 22, 4, 'q-flame q-flame-2')}
${flameSvg(FLAME_C, 12, 22, 4, 'q-flame q-flame-3')}
<rect x="14" y="52" width="14" height="4" fill="${C.frost}" opacity=".8"/>
<rect x="36" y="52" width="14" height="4" fill="${C.frost}" opacity=".8"/>
</g>
<g class="q-anim q-ember" style="--dl:0s"><rect x="26" y="44" width="4" height="4" fill="${C.moroz}"/></g>
<g class="q-anim q-ember" style="--dl:-1.5s"><rect x="36" y="40" width="4" height="4" fill="${C.moroz}"/></g>
</g>

<g class="q-anim q-spec-op" clip-path="url(#q-spec-clip)"><g class="q-anim q-spec"><rect x="0" y="0" width="160" height="2" fill="url(#q-spec-g)"/></g></g>
</g>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="19.5" fill="none" stroke="${T.frameStroke}" stroke-width="1"/>
</svg>
`;
}

function buildButtonFile(label, theme, primary, w) {
  const h = 44;
  const s = 2;
  const tw = textWidth(label, s, 1);
  const tx = Math.round((w - tw) / 2);
  const ty = Math.round((h - 7 * s) / 2);
  const fill = primary ? theme.btn1Fill : theme.btn2Fill;
  const edgeTop = primary ? theme.btn1Edge : theme.btn2Edge;
  const edgeBottom = primary ? theme.btn1EdgeBottom : theme.btn2EdgeBottom;
  const text = primary ? theme.btn1Text : theme.btn2Text;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">
<defs><linearGradient id="e" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${edgeTop}"/><stop offset="1" stop-color="${edgeBottom}"/></linearGradient></defs>
<rect x="0" y="0" width="${w}" height="${h}" rx="10" fill="${fill}"/>
<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="9.5" fill="none" stroke="url(#e)"/>
<rect x="4" y="3" width="${w - 8}" height="1" fill="${theme.plateSheen}" opacity=".8"/>
${textSvg(label, { x: tx, y: ty, scale: s, tracking: 1, fill: text })}
</svg>
`;
}

for (const key of ['dark', 'light']) {
  const theme = THEMES[key];
  const svg = buildHero(theme);
  writeFileSync(`${ROOT}assets/hero-${key}.svg`, svg);
  writeFileSync(`${ROOT}assets/btn-projects-${key}.svg`, buildButtonFile('VIEW PROJECTS', theme, true, BTN1_W));
  writeFileSync(`${ROOT}assets/btn-contact-${key}.svg`, buildButtonFile('CONTACT', theme, false, BTN2_W));
  console.log(`hero-${key}.svg`, Buffer.byteLength(svg), 'bytes');
}
