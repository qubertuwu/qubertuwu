import { readFileSync, writeFileSync, readdirSync, unlinkSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { bauble, garlandSwag, letterScarf, santaHat } from './hero-decor.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const read = (p) => readFileSync(`${ROOT}${p}`, 'utf8');
const readJson = (p) => JSON.parse(read(p));
const compact = (svg) => optimizeSvg(svg.split(/(<style><!\[CDATA\[[\s\S]*?\]\]><\/style>)/).map((part) => (part.startsWith('<style>') ? part : part.replace(/\n/g, ''))).join(''));

// ---- post-build optimisation: merge identical gradients, drop unused defs/comments ----
function dedupeGradients(svg) {
  const re = /<(linearGradient|radialGradient)\b([^>]*)>([\s\S]*?)<\/\1>/g;
  const seen = new Map();
  const aliases = new Map();
  const drops = [];
  for (const g of svg.matchAll(re)) {
    const idm = g[2].match(/\bid="([^"]+)"/);
    if (!idm || /<\/?(?!stop\b)[A-Za-z]/.test(g[3])) continue;
    const id = idm[1];
    const norm = `<${g[1]}${g[2].replace(/\bid="[^"]+"/, '')}>${g[3]}</${g[1]}>`;
    if (seen.has(norm)) {
      aliases.set(id, seen.get(norm));
      drops.push(g[0]);
    } else seen.set(norm, id);
  }
  let out = svg;
  for (const [oldId, newId] of aliases) out = out.split(`url(#${oldId})`).join(`url(#${newId})`);
  for (const d of drops) out = out.replace(d, '');
  return out;
}

function splitDefsChildren(inner) {
  const items = [];
  const re = /<(\/?)([A-Za-z][\w:-]*)([^>]*?)(\/?)>/g;
  let depth = 0;
  let start = 0;
  let m;
  while ((m = re.exec(inner))) {
    const [, close, , , selfc] = m;
    if (close) {
      depth--;
      if (depth === 0) {
        items.push(inner.slice(start, re.lastIndex));
        start = re.lastIndex;
      }
    } else {
      if (depth === 0) start = m.index;
      if (selfc) {
        if (depth === 0) {
          items.push(inner.slice(start, re.lastIndex));
          start = re.lastIndex;
        }
      } else depth++;
    }
  }
  return items.filter((x) => x.trim());
}

function pruneDefs(svg) {
  const defsRe = /<defs>([\s\S]*?)<\/defs>/g;
  const outside = svg.replace(defsRe, '');
  const blocks = [...svg.matchAll(defsRe)];
  if (!blocks.length) return svg;
  const items = [];
  blocks.forEach((b, bi) => {
    for (const txt of splitDefsChildren(b[1])) items.push({ txt, bi, id: (txt.match(/\bid="([^"]+)"/) || [])[1] || '' });
  });
  const kept = new Set(items.keys());
  for (let pass = 0; pass < 12; pass++) {
    const corpus = outside + [...kept].map((i) => items[i].txt).join('');
    const used = new Set();
    for (const m of corpus.matchAll(/url\(#([^)]+)\)|href="#([^"]+)"/g)) used.add(m[1] || m[2]);
    for (const m of corpus.matchAll(/aria-labelledby="([^"]+)"/g)) m[1].split(/\s+/).forEach((x) => used.add(x));
    let changed = false;
    for (const i of [...kept]) {
      const it = items[i];
      if (it.id && !used.has(it.id)) {
        kept.delete(i);
        changed = true;
      }
    }
    if (!changed) break;
  }
  let bi = -1;
  return svg.replace(defsRe, () => {
    bi++;
    const inner = items
      .filter((it, i) => it.bi === bi && kept.has(i))
      .map((it) => it.txt)
      .join('');
    return inner ? `<defs>${inner}</defs>` : '';
  });
}

function optimizeSvg(svg) {
  let out = dedupeGradients(svg);
  out = pruneDefs(out);
  out = out.replace(/<!--[\s\S]*?-->/g, '');
  return out;
}
const TOKENS = readJson('data/tokens.json');
const SHAPES = readJson('data/text-shapes.json');
const COPY = readJson('data/banner-copy.json');
const ICON_PATHS = readJson('data/icon-paths.json').icons;
const C = TOKENS.colors;
const M = TOKENS.motion;
const EASE = M.easeOut;
const SWAY = M.easeSway;
const POP = 'cubic-bezier(.34,1.56,.64,1)';
const AVATAR = `data:image/webp;base64,${readFileSync(`${ROOT}assets/avatar.webp`).toString('base64')}`;
const NIXOS_PATH =
  'M7.352 1.592l-1.364.002L5.32 2.75l1.557 2.713-3.137-.008-1.32 2.34H14.11l-1.353-2.332-3.192-.006-2.214-3.865zm6.175 0l-2.687.025 5.846 10.127 1.341-2.34-1.59-2.765 2.24-3.85-.683-1.182h-1.336l-1.57 2.705-1.56-2.72zm6.887 4.195l-5.846 10.125 2.696-.008 1.601-2.76 4.453.016.682-1.183-.666-1.157-3.13-.008L21.778 8.1l-1.365-2.313zM9.432 8.086l-2.696.008-1.601 2.76-4.453-.016L0 12.02l.666 1.157 3.13.008-1.575 2.71 1.365 2.315L9.432 8.086zM7.33 12.25l-.006.01-.002-.004-1.342 2.34 1.59 2.765-2.24 3.85.684 1.182H7.35l.004-.006h.001l1.567-2.698 1.558 2.72 2.688-.026-.004-.006h.01L7.33 12.25zm2.55 3.93l1.354 2.332 3.192.006 2.215 3.865 1.363-.002.668-1.156-1.557-2.713 3.137.008 1.32-2.34H9.881Z';
const NIXOS_ICON_LINE =
  'M6.629348 0L5.375147 0L4.748047 1.033493L6.181419 3.358852L3.40426 3.358852L2.239645 5.339713L12.631596 5.339713L11.377394 3.358852L8.510649 3.358852L6.539762 0L6.629348 0Zm5.554319 0L9.76485 0L14.960826 8.698564L16.125441 6.717703L14.692068 4.30622L16.662956 1.033493L16.035855 0L14.87124 0L13.437867 2.325359L12.004494 0L12.183667 0Zm6.181419 3.617225L13.16911 12.315789L15.587926 12.315789L17.021299 9.904306L21.052659 9.904306L21.67976 8.870813L21.052659 7.83732L18.275499 7.83732L19.5297 5.598087L18.275499 3.617225L18.365085 3.617225Zm-9.944022 2.980863L6.002247 5.598087L4.568875 8.009569L0.537515 8.009569L0 8.956938L0.6271 9.99043L3.40426 9.99043L1.970887 12.315789L3.225088 14.296651L8.421063 5.598087Zm-1.881301 3.617225L5.375147 11.196172L6.808519 13.607655L4.837632 16.966507L5.464733 18L6.629348 18L8.06272 15.67464L9.496093 18L11.914909 18L6.539762 9.215311Zm2.32923 3.358852L10.123194 14.555024L12.989938 14.555024L14.960826 17.913875L16.215027 17.913875L16.842126 16.880383L15.408755 14.555024L18.185913 14.555024L19.350529 12.574163L8.868992 12.574163Z';

// ---- geometry ----
const W = 840;
const H = 420;
const RX = 28;
const SPLIT = 336; // README card | strip seam (hero-card 840×336 + 84 px dock strip)
const STRIP_H = H - SPLIT;

// left column (optical left edge x = X)
const X = 52;
const NAME_SIZE = 100;
const ROLE_SIZE = 22;
const ROLE_TRACK = 3.6;
const TYPED_SIZE = 34;
const TYPED_TRACK = 0.2;
const NIX_SIZE = 13;
const NIX_TRACK = 0.45;
const NIX_ICON = 14;
const NIX_ICON_GAP = 7;
const NAME_BASE = 148;
const ROLE_BASE = 200.62;
const TYPED_BASE1 = 244;
const TYPED_BASE2 = 285;
const NIX_BASE = 320;

// frozen glass dock inside the window (bottom bar; split seam sits above it)
const TRAY = { x: 40, y: 345, w: W - 80, h: 56, r: 28 };
const BTN_SIZE = 13;
const BTN_TRACK = 1.2;
const BTN_H = 40;
const BTN_PAD = 22;
const BTN_GAP = 12;
const CHIP_SIZE = 13;
const CHIP_TRACK = 0.3;
const CHIP_H = 34;
const CHIP_ICON = 16;
const CHIP_PAD_L = 12;
const CHIP_ICON_GAP = 6;
const CHIP_PAD_R = 13;
const CHIP_GAP = 7;
const GAP_AFTER_CTA = 22;
const BTN_Y = TRAY.y + Math.round((TRAY.h - BTN_H) / 2);
const CHIP_Y = TRAY.y + Math.round((TRAY.h - CHIP_H) / 2);

// avatar
const AX = 632;
const AY = 176;
const AR = 88; // image radius; ring radius AR + 4
const BIGFLAKE = 292;

const lsb = (key, size) => (SHAPES[COPY[key].font].shapes[COPY[key].text].lsb || 0) * size;
const ASC = { typed: 0.78 };

const shape = (key) => {
  const c = COPY[key];
  return { ...SHAPES[c.font].shapes[c.text], text: c.text, font: c.font };
};
const textW = (key, size, tracking = 0) => {
  const s = shape(key);
  return s.width * size + (s.text.length - 1) * tracking;
};
const PLATE = { x: 38, y: 62, w: 298, h: 102, rx: 30 };
const NAME_W = textW('name', NAME_SIZE);
const NAME_X = X - lsb('name', NAME_SIZE);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const fnum = (n, p = 3) => {
  const s = Number(n).toFixed(p).replace(/0+$/, '').replace(/\.$/, '');
  return s === '-0' ? '0' : s;
};
const polar = (r, deg) => {
  const a = (deg * Math.PI) / 180;
  return [r * Math.cos(a), r * Math.sin(a)];
};
const pt = (r, deg) => polar(r, deg).map((v) => fnum(v, 2)).join(' ');

// deterministic PRNG so the frost artwork is stable between builds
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

// ---- procedural frost: dendrite ferns, edge tufts, crystal stars ----
// Grows a frost fern (stem + alternating branches + twigs) from (x, y) inward.
// Returns path data grouped by stroke level: [stems, branches, twigs].
function fern(x, y, angle, len, seed, depth = 2) {
  const rnd = rng(seed);
  const levels = [[], [], []];
  const line = (lvl, x1, y1, x2, y2) => levels[lvl].push(`M${Math.round(x1)} ${Math.round(y1)}L${Math.round(x2)} ${Math.round(y2)}`);
  const grow = (px, py, ang, L, lvl, stem) => {
    if (L < 3.4 || lvl > depth) return;
    const pieces = stem ? 3 : L > 14 ? 2 : 1;
    const bend = (rnd() - 0.5) * (stem ? 9 : 12);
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
    const nodes = stem ? Math.max(3, Math.round(L / 10)) : Math.max(1, Math.round(L / 9));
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
        const major = stem && (k % 2 === 0) === (side === 1);
        const spread = (stem ? 58 : 52) + (rnd() - 0.5) * 6;
        const lenF = stem ? (major ? 0.36 : 0.25) : 0.34;
        const bl = L * lenF * (1 - t * 0.62) * (0.85 + rnd() * 0.3);
        if (bl < 3.6) continue;
        grow(bx, by, baseA + side * spread, bl, lvl + 1, false);
      }
    }
  };
  grow(x, y, angle, len, 0, true);
  return levels;
}
function fernSvg(levels, color, width, opacities = [0.7, 0.58, 0.46]) {
  return levels
    .map((segs, i) =>
      segs.length
        ? `<path d="${segs.join('')}" fill="none" stroke="${color}" stroke-width="${fnum(width * [1, 0.72, 0.5][i], 2)}" stroke-linecap="round" stroke-linejoin="round" opacity="${opacities[i]}"/>`
        : ''
    )
    .join('');
}

// six-armed ice crystal star with side barbs and a hexagonal hub
function crystalStar(cx, cy, r, rot, seed) {
  const rnd = rng(seed);
  let d = '';
  for (let k = 0; k < 6; k++) {
    const a = rot + k * 60;
    const [ex, ey] = [cx + Math.cos((a * Math.PI) / 180) * r, cy + Math.sin((a * Math.PI) / 180) * r];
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
    const [hx, hy] = polar(r * 0.2, rot + k * 60);
    hub.push(`${Math.round(cx + hx)},${Math.round(cy + hy)}`);
  }
  return `<path d="${d}" fill="none"/><polygon points="${hub.join(' ')}" fill="none"/>`;
}

// ---- themes ----
const THEMES = {
  dark: {
    id: 'dark',
    bg0: C['night-900'],
    bgA: C['night-900'],
    bgB: C['night-800'],
    bgC: 'rgba(8,16,36,1)',
    glowCore: 'rgba(34,211,238,.19)',
    glowMain: 'rgba(76,195,242,.13)',
    dockGlow: 'rgba(34,211,238,.10)',
    tintA: 'rgba(165,228,255,.10)',
    tintB: 'rgba(76,195,242,.03)',
    sheenA: 'rgba(242,251,255,.10)',
    facet: 'rgba(242,251,255,.03)',
    frostCornerA: 'rgba(242,251,255,.30)',
    frostCornerB: 'rgba(165,228,255,.12)',
    frostTopA: 'rgba(242,251,255,.18)',
    frostBotA: 'rgba(76,195,242,.20)',
    frostSideA: 'rgba(165,228,255,.10)',
    freezeVeil: 'rgba(165,228,255,.12)',
    freezeRim: 'rgba(215,243,255,.42)',
    freezeEdge: 'rgba(165,228,255,.28)',
    snowCapA: 'rgba(242,251,255,.94)',
    snowCapB: 'rgba(242,251,255,.58)',
    snowCapEdge: 'rgba(165,228,255,.50)',
    snowCapShadow: 'rgba(0,0,0,.38)',
    icicleTop: 'rgba(242,251,255,.95)',
    icicleBot: 'rgba(165,228,255,.72)',
    icicleEdge: 'rgba(76,195,242,.35)',
    fern: C['ice-300'],
    fernOp: [0.78, 0.62, 0.45],
    tuftOp: [0.62, 0.5, 0.38],
    starOp: 0.7,
    frostDustOp: 0.4,
    dust: C.snow,
    dustOp: 0.3,
    noiseOp: 0.14,
    frameA: 'rgba(242,251,255,.62)',
    frameM: 'rgba(242,251,255,.14)',
    frameB: 'rgba(76,195,242,.40)',
    rimInner: 'rgba(242,251,255,.34)',
    rimHair: 'rgba(6,11,24,.55)',
    rimGlint: 'rgba(242,251,255,.75)',
    innerEdge: 'rgba(242,251,255,.09)',
    nameA: C.snow,
    nameB: C['ice-300'],
    nameShadow: 'rgba(0,0,0,.55)',
    nameGlassTop: 'rgba(242,251,255,.90)',
    nameGlassMid: 'rgba(165,228,255,.52)',
    nameGlassBot: 'rgba(76,195,242,.38)',
    nameRimA: 'rgba(242,251,255,.98)',
    nameRimB: 'rgba(76,195,242,.55)',
    nameEdgeIn: 'rgba(242,251,255,.85)',
    nameAura: 'rgba(76,195,242,.20)',
    nameShine: 'rgba(242,251,255,.92)',
    nameStreak: 'rgba(242,251,255,.14)',
    orbBodyA: 'rgba(242,251,255,.30)',
    orbBodyB: 'rgba(165,228,255,.12)',
    orbBodyC: 'rgba(11,18,38,.42)',
    orbRimA: 'rgba(242,251,255,.95)',
    orbRimB: 'rgba(165,228,255,.30)',
    orbRimC: 'rgba(76,195,242,.72)',
    orbInner: 'rgba(242,251,255,.16)',
    orbShadow: 'rgba(0,0,0,.52)',
    orbGlint: 'rgba(242,251,255,.80)',
    orbIcon: C['ice-300'],
    orbIcon2: C.snow,
    orbSpark: 'rgba(242,251,255,.9)',
    orbCaustic: 'rgba(76,195,242,.55)',
    role: C['ice-300'],
    typed: C.snow,
    nixos: 'rgba(165,228,255,.86)',
    nixIcon: C['ice-500'],
    halo: 'rgba(76,195,242,.34)',
    haloMid: 'rgba(34,211,238,.12)',
    avatarShadow: 'rgba(0,0,0,.55)',
    avatarFrameA: 'rgba(165,228,255,.18)',
    avatarFrameB: 'rgba(76,195,242,.05)',
    avatarRingA: 'rgba(242,251,255,.90)',
    avatarRingB: 'rgba(76,195,242,.40)',
    avatarInner: 'rgba(242,251,255,.18)',
    avatarSheen: 'rgba(242,251,255,.20)',
    bigFlakeA: C['ice-300'],
    bigFlakeB: C['ice-500'],
    bigFlakeOp: 0.27,
    smallFlakeOp: 0.42,
    trayFillA: 'rgba(165,228,255,.15)',
    trayFillB: 'rgba(15,26,52,.55)',
    trayRimA: 'rgba(242,251,255,.52)',
    trayRimB: 'rgba(76,195,242,.30)',
    traySheen: 'rgba(242,251,255,.24)',
    trayShadow: 'rgba(0,0,0,.45)',
    trayInner: 'rgba(242,251,255,.07)',
    btnPFillA: 'rgba(165,228,255,.36)',
    btnPFillB: 'rgba(34,211,238,.16)',
    btnPRimA: 'rgba(242,251,255,.90)',
    btnPRimB: 'rgba(76,195,242,.55)',
    btnPText: C.snow,
    btnSFillA: 'rgba(124,156,196,.22)',
    btnSFillB: 'rgba(124,156,196,.08)',
    btnSRimA: 'rgba(242,251,255,.48)',
    btnSRimB: 'rgba(76,195,242,.24)',
    btnSText: C.snow,
    chipFillA: 'rgba(165,228,255,.14)',
    chipFillB: 'rgba(76,195,242,.05)',
    chipRimA: 'rgba(242,251,255,.40)',
    chipRimB: 'rgba(76,195,242,.22)',
    chipText: C.snow,
    chipIcon: C['ice-300'],
    ctrlSheen: 'rgba(242,251,255,.55)',
    ctrlInner: 'rgba(242,251,255,.08)',
    ctrlShadow: 'rgba(0,0,0,.42)',
    flakeFar: '#86CCF0',
    flakeMid: '#C6EBFF',
    flakeNear: '#F2FBFF',
    twinkle: C['cyan-400'],
    specG: C.snow,
    plateShadow: 'rgba(0,0,0,.52)',
    plateFillA: 'rgba(242,251,255,.26)',
    plateFillB: 'rgba(165,228,255,.10)',
    plateFillC: 'rgba(8,16,36,.68)',
    plateRimA: 'rgba(242,251,255,.92)',
    plateRimB: 'rgba(76,195,242,.42)',
    plateInner: 'rgba(242,251,255,.12)',
    plateStreak: 'rgba(242,251,255,.14)',
    plateShine: 'rgba(242,251,255,.95)',
    plateSpec: 'rgba(76,195,242,.30)',
    gloss: 'rgba(242,251,255,.9)',
    trayGlint: 'rgba(242,251,255,.85)',
    beam: 'rgba(242,251,255,.14)',
    ribbonA: 'rgba(34,211,238,.16)',
    ribbonB: 'rgba(76,195,242,.06)',
    ribbonC: 'rgba(165,228,255,.13)',
    bokeh: 'rgba(165,228,255,.6)',
    garlandWire: 'rgba(242,251,255,.55)',
    garland1: C.moroz,
    garland2: C.gold,
    garland3: C['ice-300'],
    garland4: C['cyan-400'],
    garlandPine: 'rgb(14,74,58)',
    garlandPineHi: 'rgb(72,170,128)',
    garlandCap: 'rgb(150,104,36)',
    hatRed: C.moroz,
    hatRedDark: 'rgb(150,42,18)',
    hatFurA: C.snow,
    hatFurB: 'rgb(165,228,255)',
    snowmanA: 'rgba(242,251,255,.98)',
    snowmanB: 'rgba(198,236,255,.92)',
    snowmanC: 'rgba(124,196,236,.82)',
    snowmanRim: 'rgba(242,251,255,.9)',
    snowmanShade: 'rgba(76,140,190,.30)',
    coal: C['night-900'],
    scarf: C.moroz,
    scarfDark: 'rgba(150,42,18,.9)',
    twig: C.bark,
    carrot: C.carrot,
    cheek: 'rgba(228,87,46,.35)'
  },
  light: {
    id: 'light',
    bg0: '#E4F4FF',
    bgA: '#E4F4FF',
    bgB: '#C4E8FF',
    bgC: '#9FD9F8',
    glowCore: 'rgba(255,255,255,.85)',
    glowMain: 'rgba(76,195,242,.16)',
    dockGlow: 'rgba(76,195,242,.14)',
    tintA: 'rgba(255,255,255,.55)',
    tintB: 'rgba(165,228,255,.25)',
    sheenA: 'rgba(255,255,255,.55)',
    facet: 'rgba(255,255,255,.13)',
    frostCornerA: 'rgba(255,255,255,.85)',
    frostCornerB: 'rgba(76,195,242,.18)',
    frostTopA: 'rgba(255,255,255,.70)',
    frostBotA: 'rgba(76,195,242,.18)',
    frostSideA: 'rgba(255,255,255,.52)',
    freezeVeil: 'rgba(255,255,255,.22)',
    freezeRim: 'rgba(255,255,255,.72)',
    freezeEdge: 'rgba(76,195,242,.22)',
    snowCapA: 'rgba(255,255,255,.98)',
    snowCapB: 'rgba(255,255,255,.86)',
    snowCapEdge: '#6FB4E4',
    snowCapShadow: 'rgba(18,60,110,.28)',
    icicleTop: 'rgba(255,255,255,.95)',
    icicleBot: '#6FB4E4',
    icicleEdge: 'rgba(18,60,110,.28)',
    fern: '#4FA9D6',
    fernOp: [0.86, 0.72, 0.52],
    tuftOp: [0.74, 0.6, 0.48],
    starOp: 0.85,
    frostDustOp: 0.52,
    dust: C['night-700'],
    dustOp: 0.2,
    noiseOp: 0.06,
    frameA: 'rgba(255,255,255,.95)',
    frameM: 'rgba(18,28,51,.20)',
    frameB: 'rgba(18,28,51,.34)',
    rimInner: 'rgba(255,255,255,.92)',
    rimHair: 'rgba(18,28,51,.26)',
    rimGlint: 'rgba(255,255,255,.96)',
    innerEdge: 'rgba(18,28,51,.10)',
    nameA: C['night-900'],
    nameB: C['night-700'],
    nameShadow: 'rgba(255,255,255,.7)',
    nameGlassTop: 'rgba(11,18,38,.95)',
    nameGlassMid: 'rgba(18,28,51,.84)',
    nameGlassBot: 'rgba(18,28,51,.66)',
    nameRimA: 'rgba(255,255,255,1)',
    nameRimB: 'rgba(18,28,51,.42)',
    nameEdgeIn: 'rgba(255,255,255,.92)',
    nameAura: 'rgba(255,255,255,.72)',
    nameShine: 'rgba(255,255,255,.95)',
    nameStreak: 'rgba(255,255,255,.26)',
    orbBodyA: 'rgba(255,255,255,.86)',
    orbBodyB: 'rgba(235,247,255,.76)',
    orbBodyC: 'rgba(214,240,255,.72)',
    orbRimA: 'rgba(255,255,255,.98)',
    orbRimB: 'rgba(214,240,255,.62)',
    orbRimC: 'rgba(18,28,51,.30)',
    orbInner: 'rgba(18,28,51,.10)',
    orbShadow: 'rgba(18,28,51,.24)',
    orbGlint: 'rgba(255,255,255,.98)',
    orbIcon: C['ice-500'],
    orbIcon2: C['night-700'],
    orbSpark: 'rgba(255,255,255,.95)',
    orbCaustic: 'rgba(76,195,242,.55)',
    role: C['night-700'],
    typed: C['night-900'],
    nixos: 'rgba(18,28,51,.78)',
    nixIcon: C['ice-500'],
    halo: 'rgba(76,195,242,.24)',
    haloMid: 'rgba(34,211,238,.10)',
    avatarShadow: 'rgba(18,28,51,.22)',
    avatarFrameA: 'rgba(255,255,255,.86)',
    avatarFrameB: 'rgba(214,240,255,.72)',
    avatarRingA: 'rgba(255,255,255,1)',
    avatarRingB: 'rgba(18,28,51,.30)',
    avatarInner: 'rgba(18,28,51,.10)',
    avatarSheen: 'rgba(255,255,255,.35)',
    bigFlakeA: C['ice-500'],
    bigFlakeB: C['ice-300'],
    bigFlakeOp: 0.42,
    smallFlakeOp: 0.42,
    trayFillA: 'rgba(255,255,255,.82)',
    trayFillB: 'rgba(214,240,255,.72)',
    trayRimA: 'rgba(255,255,255,1)',
    trayRimB: 'rgba(18,28,51,.28)',
    traySheen: 'rgba(255,255,255,.9)',
    trayShadow: 'rgba(18,28,51,.22)',
    trayInner: 'rgba(18,28,51,.09)',
    btnPFillA: 'rgba(6,11,24,.95)',
    btnPFillB: 'rgba(18,28,51,.88)',
    btnPRimA: 'rgba(18,28,51,.60)',
    btnPRimB: 'rgba(76,195,242,.42)',
    btnPText: C.snow,
    btnSFillA: 'rgba(255,255,255,.82)',
    btnSFillB: 'rgba(214,240,255,.72)',
    btnSRimA: 'rgba(255,255,255,1)',
    btnSRimB: 'rgba(18,28,51,.28)',
    btnSText: C['night-900'],
    chipFillA: 'rgba(255,255,255,.82)',
    chipFillB: 'rgba(214,240,255,.72)',
    chipRimA: 'rgba(255,255,255,1)',
    chipRimB: 'rgba(18,28,51,.28)',
    chipText: C['night-900'],
    chipIcon: C['ice-500'],
    ctrlSheen: 'rgba(255,255,255,.85)',
    ctrlInner: 'rgba(18,28,51,.07)',
    ctrlShadow: 'rgba(18,28,51,.16)',
    flakeFar: C['ice-500'],
    flakeMid: C['ice-500'],
    flakeNear: C['night-700'],
    twinkle: C['ice-500'],
    specG: C.snow,
    plateShadow: 'rgba(18,28,51,.18)',
    plateFillA: 'rgba(255,255,255,.82)',
    plateFillB: 'rgba(236,248,255,.78)',
    plateFillC: 'rgba(214,240,255,.72)',
    plateRimA: 'rgba(255,255,255,.98)',
    plateRimB: 'rgba(18,28,51,.28)',
    plateInner: 'rgba(18,28,51,.10)',
    plateStreak: 'rgba(255,255,255,.62)',
    plateShine: 'rgba(255,255,255,.98)',
    plateSpec: 'rgba(76,195,242,.24)',
    gloss: 'rgba(255,255,255,.95)',
    trayGlint: 'rgba(255,255,255,.95)',
    beam: 'rgba(76,195,242,.15)',
    ribbonA: 'rgba(76,195,242,.14)',
    ribbonB: 'rgba(165,228,255,.06)',
    ribbonC: 'rgba(34,211,238,.10)',
    bokeh: 'rgba(165,228,255,.7)',
    garlandWire: 'rgba(18,28,51,.42)',
    garland1: C.moroz,
    garland2: C.amber,
    garland3: C['ice-500'],
    garland4: C['cyan-400'],
    garlandPine: 'rgb(20,104,80)',
    garlandPineHi: 'rgb(104,186,150)',
    garlandCap: 'rgb(158,106,28)',
    hatRed: C.moroz,
    hatRedDark: 'rgb(150,42,18)',
    hatFurA: C.snow,
    hatFurB: 'rgb(165,228,255)',
    snowmanA: 'rgba(255,255,255,1)',
    snowmanB: 'rgba(232,247,255,.98)',
    snowmanC: 'rgba(165,220,250,.94)',
    snowmanRim: 'rgba(255,255,255,1)',
    snowmanShade: 'rgba(18,60,110,.28)',
    coal: C['night-900'],
    scarf: C.moroz,
    scarfDark: 'rgba(150,42,18,.9)',
    twig: C.bark,
    carrot: C.carrot,
    cheek: 'rgba(228,87,46,.32)'
  }
};

// ---- icon glyphs (Simple Icons, CC0-1.0; see data/icon-paths.json) ----
const ICONS = {
  csharp: ICON_PATHS.csharp,
  rust: ICON_PATHS.rust,
  cpp: ICON_PATHS.cpp,
  python: ICON_PATHS.python,
  java: ICON_PATHS.java
};

// ---- copy widths & dock layout ----
const BTN1_W = Math.round(textW('btnProjects', BTN_SIZE, BTN_TRACK) + BTN_PAD * 2);
const BTN2_W = Math.round(textW('btnContact', BTN_SIZE, BTN_TRACK) + BTN_PAD * 2);
const CHIPS = [
  { key: 'chipCsharp', name: 'csharp', label: 'C#', lang: 'c%23', icon: ICONS.csharp },
  { key: 'chipRust', name: 'rust', label: 'Rust', lang: 'rust', icon: ICONS.rust },
  { key: 'chipCpp', name: 'cpp', label: 'C++', lang: 'c%2B%2B', icon: ICONS.cpp },
  { key: 'chipPython', name: 'python', label: 'Python', lang: 'python', icon: ICONS.python },
  { key: 'chipJava', name: 'java', label: 'Java', lang: 'java', icon: ICONS.java }
].map((c) => ({ ...c, w: Math.round(textW(c.key, CHIP_SIZE, CHIP_TRACK) + CHIP_PAD_L + CHIP_ICON + CHIP_ICON_GAP + CHIP_PAD_R) }));
const CHIP_ROW_W = CHIPS.reduce((a, c) => a + c.w, 0) + CHIP_GAP * (CHIPS.length - 1);
const DOCK_W = BTN1_W + BTN_GAP + BTN2_W + GAP_AFTER_CTA + CHIP_ROW_W;
const DOCK_X = Math.round((W - DOCK_W) / 2);
const BTN1_X = DOCK_X;
const BTN2_X = BTN1_X + BTN1_W + BTN_GAP;
{
  let cx = BTN2_X + BTN2_W + GAP_AFTER_CTA;
  for (const chip of CHIPS) {
    chip.x = cx;
    cx += chip.w + CHIP_GAP;
  }
}
const ORBS = [
  { icon: 'html', x: 376, y: 58, r: 17, dur: 25, dl: -3, tint: 0, pts: [[6, -4], [12, 4], [5, 12], [-6, 8]] },
  { icon: 'css', x: 420, y: 45, r: 16, dur: 29, dl: -11, tint: 1, pts: [[-5, -5], [-9, 5], [-2, 10], [6, 5]] },
  { icon: 'javascript', x: 464, y: 64, r: 18, dur: 33, dl: -17, tint: 0, pts: [[8, -5], [15, 5], [6, 14], [-8, 9]] },
  { icon: 'typescript', x: 508, y: 45, r: 16, dur: 27, dl: -7, tint: 1, pts: [[-6, -4], [-11, 5], [-3, 12], [7, 6]] },
  { icon: 'lua', x: 550, y: 74, r: 19, dur: 31, dl: -21, tint: 0, pts: [[7, -6], [14, 5], [5, 14], [-8, 10]] },
  { icon: 'go', x: 620, y: 44, r: 17, dur: 26, dl: -13, tint: 1, pts: [[-6, -4], [-11, 4], [-3, 10], [6, 6]] },
  { icon: 'kotlin', x: 690, y: 58, r: 19, dur: 34, dl: -19, tint: 0, pts: [[7, -4], [13, 6], [4, 12], [-7, 7]] },
  { icon: 'bash', x: 750, y: 123, r: 20, dur: 30, dl: -5, tint: 1, pts: [[-6, -5], [-11, 5], [-4, 11], [6, 7]] },
  { icon: 'nixos', x: 806, y: 170, r: 21, dur: 32, dl: -15, tint: 0, pts: [[-5, -6], [-9, 5], [-2, 10], [5, 5]] },
  { icon: 'linux', x: 766, y: 235, r: 19, dur: 28, dl: -9, tint: 1, pts: [[-6, -5], [-10, 4], [-3, 10], [5, 6]] },
  { icon: 'cachyos', x: 724, y: 300, r: 19, dur: 36, dl: -23, tint: 0, pts: [[6, -4], [11, 4], [4, 8], [-7, 5]] },
  { icon: 'python', x: 670, y: 314, r: 20, dur: 29, dl: -18, tint: 1, pts: [[4, -4], [9, 3], [4, 7], [-6, 4]] },
  { icon: 'rust', x: 612, y: 318, r: 18, dur: 26, dl: -12, tint: 0, pts: [[5, -4], [10, 3], [3, 6], [-6, 4]] },
  { icon: 'java', x: 552, y: 316, r: 19, dur: 35, dl: -8, tint: 1, pts: [[6, -4], [11, 3], [4, 7], [-7, 4]] },
  { icon: 'sql', x: 552, y: 264, r: 17, dur: 27, dl: -14, tint: 0, pts: [[-5, -4], [-9, 4], [-3, 8], [6, 5]] },
  { icon: 'cpp', x: 494, y: 296, r: 18, dur: 31, dl: -6, tint: 1, pts: [[-5, -4], [-9, 4], [-2, 8], [6, 5]] },
  { icon: 'csharp', x: 518, y: 212, r: 18, dur: 25, dl: -3, tint: 0, pts: [[6, -5], [11, 4], [4, 9], [-6, 6]] },
  { icon: 'blender', x: 432, y: 246, r: 19, dur: 33, dl: -16, tint: 1, pts: [[-6, -5], [-10, 4], [-3, 9], [6, 6]] },
  { icon: 'figma', x: 420, y: 128, r: 18, dur: 28, dl: -10, tint: 0, pts: [[6, -5], [11, 4], [3, 9], [-6, 5]] },
  { icon: 'git', x: 466, y: 178, r: 17, dur: 30, dl: -20, tint: 1, pts: [[-5, -4], [-9, 4], [-3, 8], [6, 5]] }
];
const ALL_ICONS = Object.entries(ICON_PATHS)
  .filter(([name]) => name !== 'electron')
  .map(([name, d]) => ({ name, d }));
const roundPath = (d, nd = 1) => {
  const f = 10 ** nd;
  const arity = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
  const numRe = /^[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/;
  let i = 0;
  let cmd = '';
  let argi = 0;
  let out = '';
  let lastTok = '';
  let lastWasCmd = true;
  const emit = (str) => {
    if (!lastWasCmd) {
      const safe = str[0] === '-' || (str[0] === '.' && lastTok.includes('.'));
      if (!safe) out += ' ';
    }
    out += str;
    lastTok = str;
    lastWasCmd = false;
  };
  while (i < d.length) {
    const ch = d[i];
    if (/[a-zA-Z]/.test(ch)) {
      cmd = ch;
      argi = 0;
      i++;
      out += ch;
      lastTok = ch;
      lastWasCmd = true;
      continue;
    }
    if (/[\s,]/.test(ch)) {
      i++;
      continue;
    }
    const isArc = cmd.toUpperCase() === 'A';
    const idx = isArc ? argi % 7 : argi % (arity[cmd.toUpperCase()] || 1);
    if (isArc && (idx === 3 || idx === 4)) {
      emit(ch === '1' ? '1' : '0');
      i++;
      argi++;
      continue;
    }
    const m = d.slice(i).match(numRe);
    if (!m) {
      i++;
      continue;
    }
    i += m[0].length;
    argi++;
    const r = Math.round(parseFloat(m[0]) * f) / f;
    let str = Number.isInteger(r) ? String(r === 0 ? 0 : r) : r.toFixed(nd).replace(/0+$/, '').replace(/\.$/, '');
    if (str.startsWith('0.')) str = str.slice(1);
    else if (str.startsWith('-0.')) str = '-' + str.slice(2);
    emit(str);
  }
  return out;
};
const iconDefs = (names) =>
  ALL_ICONS.filter((i) => names.includes(i.name))
    .map((i) => `<path id="q-ico-${i.name}" d="${roundPath(i.d)}"/>`)
    .join('\n');
const HREF = {
  projects: 'https://github.com/qubertuwu?tab=repositories',
  contact: 'https://github.com/qubertuwu',
  chip: (lang) => `https://github.com/qubertuwu?tab=repositories&language=${lang}`
};

// ---- glyph defs from shaped outlines ----
const GLYPHS = new Map();
const GLYPH_LIST = [];
const glyphCenti = (d) => d.replace(/-?(?:\d+\.?\d*|\.\d+)/g, (m) => String(Math.round(parseFloat(m) * 100)));
function glyphId(font, d) {
  const key = `${font}:${d}`;
  let id = GLYPHS.get(key);
  if (!id) {
    id = `g${GLYPH_LIST.length}`;
    GLYPHS.set(key, id);
    GLYPH_LIST.push({ id, d: glyphCenti(d) });
  }
  return id;
}
for (const key of Object.keys(COPY)) {
  const c = COPY[key];
  for (const g of SHAPES[c.font].shapes[c.text].glyphs) {
    if (g.d) glyphId(c.font, g.d);
  }
}
function glyphUses(key, { x = 0, y = 0, size = 1, tracking = 0 }) {
  const c = COPY[key];
  const s = SHAPES[c.font].shapes[c.text];
  let uses = '';
  for (const g of s.glyphs) {
    if (!g.d) continue;
    const xe = g.x + (g.c * tracking) / size;
    uses += `<use href="#${glyphId(c.font, g.d)}" transform="translate(${fnum(xe * 100, 2)} 0)"/>`;
  }
  return { uses, transform: `translate(${fnum(x)} ${fnum(y)}) scale(${fnum(size * 0.01, 4)})` };
}
function glyphDefsFor(keys) {
  const m = new Map();
  for (const key of keys) {
    const c = COPY[key];
    for (const g of SHAPES[c.font].shapes[c.text].glyphs) {
      if (g.d) m.set(glyphId(c.font, g.d), glyphCenti(g.d));
    }
  }
  return [...m].map(([id, d]) => `<path id="${id}" d="${d}"/>`).join('\n');
}
function textNode(key, { x, y, size, tracking = 0, fill, opacity = '', sx = 1, sy = 1 }) {
  const c = COPY[key];
  const s = SHAPES[c.font].shapes[c.text];
  let uses = '';
  for (const g of s.glyphs) {
    if (!g.d) continue;
    const xe = g.x + (g.c * tracking) / size;
    uses += `<use href="#${glyphId(c.font, g.d)}" transform="translate(${fnum(xe * 100, 2)} 0)"/>`;
  }
  const uniform = sx === 1 && sy === 1;
  const sc = uniform ? `scale(${fnum(size * 0.01, 4)})` : `scale(${fnum(size * 0.01 * sx, 4)} ${fnum(size * 0.01 * sy, 4)})`;
  const p = uniform ? 3 : 4;
  return `<g transform="translate(${fnum(x, p)} ${fnum(y, p)}) ${sc}" fill="${fill}"${opacity ? ` opacity="${opacity}"` : ''}>${uses}</g>`;
}

// ---- typing timeline ----
const CYCLE = 12000;
const PRE = 600;
const TYPE = 4850;
const LINE1 = COPY.line1.text;
const LINE2 = COPY.line2.text;
const TOTAL_CHARS = LINE1.length + LINE2.length;
const TEND = PRE + TYPE;
const REST_END = TEND + 6000;
const HOLD_END = REST_END + 130;
const pct = (ms) => `${Math.round((ms / CYCLE) * 100 * 10000) / 10000}%`;
const P_HOLD = pct(HOLD_END);
const CURSOR_W = 2;
const CURSOR_H = 28;
const CURSOR_GAP = 4;
const TYPED_X = (key) => X - lsb(key, TYPED_SIZE);

function blinkKeyframes(sel) {
  const stops = [[0, 1], [TEND, 1]];
  for (let k = 1; k <= 12; k++) stops.push([TEND + k * 500, k % 2 === 1 ? 0 : 1]);
  stops.push([HOLD_END, 0], [CYCLE, 0]);
  const map = new Map();
  for (const [t, v] of stops) map.set(t, v);
  const frames = [...map.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([t, v]) => `${t === CYCLE ? '100%' : pct(t)}{opacity:${v}}`)
    .join('');
  return `@keyframes ${sel}{${frames}}`;
}

// controls share the socials' language: soft pop-in, gentle idle bob, periodic glass glint sweep
const controlCss = (mobileW = 388) => `.q-ctl{transform-box:fill-box;transform-origin:center;animation:q-ctl-in 680ms ${POP} both,q-ctl-float var(--fdur,4.8s) ease-in-out infinite alternate;animation-delay:var(--d,0ms),calc(var(--d,0ms) + 720ms)}
@keyframes q-ctl-in{from{opacity:0;transform:translateY(12px) scale(.92)}to{opacity:1;transform:translateY(0) scale(1)}}
@keyframes q-ctl-float{from{translate:0 -1.4px}to{translate:0 1.4px}}
.q-glint{opacity:0;animation:q-glint var(--gs,7.4s) linear infinite;animation-delay:var(--gd,0s)}
@keyframes q-glint{0%{transform:translateX(-30px);opacity:0}5%{opacity:.5}16%{transform:translateX(var(--gw,240px));opacity:.5}22%,100%{transform:translateX(var(--gw,240px));opacity:0}}
@media (prefers-reduced-motion:reduce){.q-ctl,.q-glint{animation:none !important}.q-glint{opacity:0 !important}}
@media (max-width:${mobileW}px){.q-ctl,.q-glint{animation-duration:0s!important;animation-delay:0s!important;animation-iteration-count:1!important;animation-fill-mode:none!important}.q-glint{opacity:0 !important}}
`;

function css() {
  return `
.q-scene{animation:q-scene 1000ms cubic-bezier(.05,.7,.1,1) both;transform-box:fill-box;transform-origin:center}
@keyframes q-scene{from{opacity:0;transform:scale(1.035)}to{opacity:1;transform:scale(1)}}
.q-enter{animation:q-rise 800ms cubic-bezier(.05,.7,.1,1) both;animation-delay:var(--d,0ms)}
.q-pop{animation:q-pop 600ms ${POP} both;animation-delay:var(--d,0ms);transform-box:fill-box;transform-origin:center}
@keyframes q-rise{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}
@keyframes q-pop{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:scale(1)}}
.q-fall{transform-box:fill-box;transform-origin:0 0;animation:q-snow-fall var(--fd,13s) linear infinite;animation-delay:var(--dl,0s)}
@keyframes q-snow-fall{from{transform:translateY(-16px)}to{transform:translateY(440px)}}
.q-sway{transform-box:fill-box;animation:q-snow-sway var(--sd,2.5s) ${SWAY} infinite alternate}
@keyframes q-snow-sway{from{transform:translateX(calc(var(--sw,12px) * -1))}to{transform:translateX(var(--sw,12px))}}
.q-flake-spin{transform-box:fill-box;transform-origin:center;animation:q-snow-spin 9s linear infinite;animation-delay:var(--dl,0s)}
@keyframes q-snow-spin{from{transform:rotate(0deg)}to{transform:rotate(60deg)}}
.q-float{animation:q-float 7s ease-in-out infinite alternate}
@keyframes q-float{from{transform:translateY(-4px)}to{transform:translateY(4px)}}
.q-bigflake-spin{transform-box:fill-box;transform-origin:center;animation:q-big-spin 48s linear infinite}
@keyframes q-big-spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
.q-halo{animation:q-halo 8s ease-in-out infinite alternate}
@keyframes q-halo{from{opacity:.55}to{opacity:1}}
.q-aurora{animation:q-aurora 40s ease-in-out infinite alternate}
@keyframes q-aurora{from{transform:translateX(-24px)}to{transform:translateX(24px)}}
.q-ribbon{animation:q-ribbon 28s ease-in-out infinite alternate}
@keyframes q-ribbon{from{transform:translateX(-18px)}to{transform:translateX(18px)}}
.q-bokeh-a{animation:q-bokeh-a 19s ease-in-out infinite alternate}
@keyframes q-bokeh-a{from{transform:translate(0,0)}to{transform:translate(18px,-22px)}}
.q-bokeh-b{animation:q-bokeh-b 26s ease-in-out infinite alternate}
@keyframes q-bokeh-b{from{transform:translate(0,0)}to{transform:translate(-20px,16px)}}
.q-beam{animation:q-beam 15s ease-in-out infinite}
@keyframes q-beam{0%{transform:translateX(-150px);opacity:0}10%{opacity:.75}55%{opacity:.75}64%,100%{transform:translateX(900px);opacity:0}}
.q-twinkle{animation:q-twinkle var(--td,5s) ease-in-out infinite alternate;animation-delay:var(--dl,0s)}
@keyframes q-twinkle{from{opacity:.15}to{opacity:.9}}
.q-orb{animation:q-orb var(--od,26s) ease-in-out infinite;animation-delay:var(--dl,0s)}
@keyframes q-orb{0%,100%{transform:translate(0,0)}20%{transform:translate(var(--x1,4px),var(--y1,4px))}40%{transform:translate(var(--x2,4px),var(--y2,-4px))}60%{transform:translate(var(--x3,-4px),var(--y3,-4px))}80%{transform:translate(var(--x4,-4px),var(--y4,4px))}}
.q-plate-glint{animation:q-plate-glint 12s linear infinite}
@keyframes q-plate-glint{0%{transform:translateX(0);opacity:0}8%{opacity:.55}36%{transform:translateX(${Math.round(NAME_W + 180)}px);opacity:.55}45%,100%{transform:translateX(${Math.round(NAME_W + 180)}px);opacity:0}}
.q-tray-glint{animation:q-tray-glint 10s linear infinite;animation-delay:2.4s}
@keyframes q-tray-glint{0%{transform:translateX(0);opacity:0}7%{opacity:.5}34%{transform:translateX(${TRAY.w + 150}px);opacity:.5}43%,100%{transform:translateX(${TRAY.w + 150}px);opacity:0}}
.q-garland{animation:q-garland 1.9s ease-in-out infinite alternate;animation-delay:var(--dl,0s)}
@keyframes q-garland{from{opacity:.45}to{opacity:1}}
.q-snowman{transform-box:fill-box;transform-origin:50% 100%;animation:q-bob 6.5s ease-in-out 1200ms infinite alternate}
@keyframes q-bob{from{transform:translateY(0) rotate(0)}to{transform:translateY(3px) rotate(-1.4deg)}}

.q-spec{animation:q-spec-x 7s linear infinite}
@keyframes q-spec-x{0%{transform:translateX(-160px);animation-timing-function:${EASE}}20%{transform:translateX(940px)}100%{transform:translateX(940px)}}
.q-spec-op{animation:q-spec-op 7s linear infinite}
@keyframes q-spec-op{0%{opacity:0}3%{opacity:1}17%{opacity:1}20%{opacity:0}100%{opacity:0}}

.q-typed-fade{animation:q-typed-fade ${CYCLE}ms linear infinite}
@keyframes q-typed-fade{0%{opacity:1}${P_HOLD}{opacity:1;animation-timing-function:${EASE}}100%{opacity:0}}
.q-blink{animation:q-blink ${CYCLE}ms step-end infinite}
${blinkKeyframes('q-blink')}
.q-type-static{display:none}
${controlCss()}

.q-freeze{animation:q-freeze 12s ease-in-out 300ms infinite both;transform-box:fill-box;transform-origin:center}
@keyframes q-freeze{0%{opacity:.08;transform:scale(1.1)}22%{opacity:1;transform:scale(1)}74%{opacity:1;transform:scale(1)}100%{opacity:.08;transform:scale(1.03)}}

@media (max-width:388px){
  .q-anim,[class^="q-"],[class*=" q-"]{animation-duration:0s!important;animation-delay:0s!important;animation-iteration-count:1!important;animation-fill-mode:none!important}
  .q-type-anim{display:none !important}
  .q-type-static{display:inline !important}
}
@media (prefers-reduced-motion:reduce){
  .q-anim,[class^="q-"],[class*=" q-"]{animation:none !important}
  .q-type-anim{display:none !important}
  .q-type-static{display:inline !important}
}
@media (prefers-reduced-transparency:reduce){
  .q-glass{fill-opacity:1}
}`;
}

// ---- snow ----
function miniFlake() {
  const f = (n) => String(Math.round(n * 100) / 100);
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

function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const FLAKES = [
  { l: 'far', x: 120, y: 30, d: 24, dl: 0 },
  { l: 'far', x: 430, y: 54, d: 22, dl: -10 },
  { l: 'far', x: 816, y: 250, d: 23, dl: -20 },
  { l: 'far', x: 34, y: 232, d: 25, dl: -12 },
  { l: 'far', x: 76, y: 96, d: 21, dl: -5 },
  { l: 'far', x: 188, y: 172, d: 23.5, dl: -16 },
  { l: 'far', x: 264, y: 62, d: 20.5, dl: -3 },
  { l: 'far', x: 352, y: 148, d: 24.5, dl: -19 },
  { l: 'far', x: 540, y: 36, d: 21.5, dl: -8 },
  { l: 'far', x: 628, y: 122, d: 22.5, dl: -14 },
  { l: 'far', x: 700, y: 210, d: 25, dl: -6 },
  { l: 'far', x: 768, y: 64, d: 20, dl: -17 },
  { l: 'mid', x: 468, y: 210, d: 19, sw: 10, sx: 3, dl: -4.5 },
  { l: 'mid', x: 776, y: 224, d: 17, sw: 10, sx: 3, dl: -9 },
  { l: 'mid', x: 386, y: 250, d: 20, sw: 10, sx: 3, dl: -13.5 },
  { l: 'mid', x: 52, y: 158, d: 18, sw: 9, sx: 2.8, dl: -2 },
  { l: 'mid', x: 142, y: 248, d: 17.5, sw: 11, sx: 3.2, dl: -11 },
  { l: 'mid', x: 236, y: 134, d: 19.5, sw: 10, sx: 2.6, dl: -7 },
  { l: 'mid', x: 316, y: 46, d: 18.5, sw: 9, sx: 3.1, dl: -15 },
  { l: 'mid', x: 588, y: 168, d: 20.5, sw: 11, sx: 2.7, dl: -1.5 },
  { l: 'mid', x: 674, y: 262, d: 17, sw: 10, sx: 3.3, dl: -12.5 },
  { l: 'mid', x: 742, y: 118, d: 19, sw: 9, sx: 2.9, dl: -6.5 },
  { l: 'near', x: 370, y: 116, d: 13, sw: 14, sx: 2.4, dl: 0 },
  { l: 'near', x: 420, y: 296, d: 12, sw: 14, sx: 2.4, dl: -8.6 },
  { l: 'near', x: 28, y: 198, d: 12.5, sw: 13, sx: 2.3, dl: -3.2 },
  { l: 'near', x: 104, y: 60, d: 11.5, sw: 15, sx: 2.6, dl: -6.8 },
  { l: 'near', x: 200, y: 286, d: 12.8, sw: 14, sx: 2.2, dl: -1.6 },
  { l: 'near', x: 286, y: 188, d: 11.2, sw: 13, sx: 2.5, dl: -9.4 },
  { l: 'near', x: 520, y: 82, d: 12.2, sw: 15, sx: 2.3, dl: -5.2 },
  { l: 'near', x: 604, y: 232, d: 13.2, sw: 14, sx: 2.6, dl: -10.6 },
  { l: 'near', x: 692, y: 48, d: 11.8, sw: 13, sx: 2.4, dl: -2.8 },
  { l: 'near', x: 808, y: 150, d: 12.6, sw: 15, sx: 2.2, dl: -7.7 }
];
const SNOW_DOTS = [
  [20, 1.1, 11, -1], [58, 1.5, 13, -5], [92, 0.9, 10, -3], [126, 1.8, 14, -8], [160, 1.2, 12, -6], [194, 1.6, 15, -2],
  [228, 1.0, 10.5, -9], [262, 1.9, 13.5, -4], [298, 1.3, 11.5, -7], [334, 1.5, 14.5, -1.5], [368, 1.1, 12.5, -8.5], [402, 2.0, 15.5, -3.5],
  [436, 1.4, 11, -6.5], [470, 1.0, 13, -0.5], [504, 1.7, 14, -9.5], [540, 1.2, 10.5, -4.5], [574, 1.8, 15, -7.5], [608, 1.1, 12, -2.5],
  [642, 1.6, 13.5, -8], [676, 1.3, 11.5, -5.5], [710, 1.9, 14.5, -1], [744, 1.0, 12.5, -6], [778, 1.5, 13, -9], [812, 1.2, 11, -3.5],
  [44, 1.3, 16, -7], [112, 1.6, 17, -2], [210, 1.1, 15, -9], [318, 1.7, 18, -5], [456, 1.3, 16.5, -1], [562, 1.5, 17.5, -6], [658, 1.2, 15.5, -4], [762, 1.6, 16, -8]
];
const LAYER = {
  far: { size: 8, opacity: 0.42 },
  mid: { size: 12, opacity: 0.62 },
  near: { size: 16, opacity: 0.88 }
};
function snowNodes(T) {
  const colors = { far: T.flakeFar, mid: T.flakeMid, near: T.flakeNear };
  return FLAKES.map((fl) => {
    const p = LAYER[fl.l];
    const use = `<use href="#q-flake" x="${-p.size / 2}" y="${-p.size / 2}" width="${p.size}" height="${p.size}" color="${colors[fl.l]}" opacity="${p.opacity}"/>`;
    if (fl.l === 'far') {
      return `<g transform="translate(${fl.x} 0)"><g class="q-anim q-fall" style="--fd:${fl.d}s;--dl:${fl.dl}s" transform="translate(0 ${fl.y})">${use}</g></g>`;
    }
    const inner = fl.l === 'near' ? `<g class="q-anim q-flake-spin" style="--dl:${fl.dl}s">${use}</g>` : use;
    return `<g transform="translate(${fl.x} 0)"><g class="q-anim q-fall" style="--fd:${fl.d}s;--dl:${fl.dl}s" transform="translate(0 ${fl.y})"><g class="q-anim q-sway" style="--sd:${fl.sx}s;--sw:${fl.sw}px;--dl:${(fl.dl % 2).toFixed(2)}s">${inner}</g></g></g>`;
  }).join('') + SNOW_DOTS.map(([x, r, d, dl], i) => `<g transform="translate(${x} 0)"><g class="q-anim q-fall" style="--fd:${d}s;--dl:${dl}s"><circle r="${r}" fill="${[T.flakeFar, T.flakeMid, T.flakeNear][i % 3]}" opacity="${[0.5, 0.66, 0.82][i % 3]}"/></g></g>`).join('');
}

// ---- frost layer list (ferns, tufts, crystal stars) ----
function frostLayers(T) {
  const layers = [];
  const add = (x0, x1, y0, y1, svg) => layers.push({ x0, x1, y0, y1, svg });
  // corner + top ferns growing inward from the pane corners (sides kept clean)
  const ferns = [
    { x: 5, y: 5, a: 52, len: 98, seed: 11, w: 1.45 },
    { x: 835, y: 5, a: 129, len: 126, seed: 23, w: 1.45 },
    { x: 5, y: 415, a: 310, len: 108, seed: 37, w: 1.3 },
    { x: 835, y: 415, a: 229, len: 114, seed: 53, w: 1.35 },
    { x: 556, y: 2, a: 98, len: 46, seed: 61, w: 1.2 },
    { x: 420, y: 3, a: 88, len: 36, seed: 83, w: 1.1 }
  ];
  for (const f of ferns) {
    const lv = fern(f.x, f.y, f.a, f.len, f.seed, 2);
    const r = f.len * 1.1;
    add(f.x - r, f.x + r, f.y - r, f.y + r, fernSvg(lv, T.fern, f.w, T.fernOp));
  }
  // short frost tufts along the edges (иней от краёв)
  const tufts = [
    [138, 3, 90, 20, 201], [232, 3, 80, 22, 202], [668, 3, 96, 22, 205],
    [3, 112, 4, 18, 207], [3, 286, 6, 20, 209],
    [837, 208, 184, 18, 211],
    [168, 417, 262, 18, 213], [300, 417, 266, 16, 214], [600, 417, 266, 18, 215], [714, 417, 260, 20, 216]
  ];
  for (const [x, y, a, len, seed] of tufts) {
    const lv = fern(x, y, a, len, seed, 1);
    const r = len * 1.4;
    add(x - r, x + r, y - r, y + r, fernSvg(lv, T.fern, 1.0, T.tuftOp));
  }
  // six-armed crystal stars (static; twinkles are layered separately)
  const stars = [
    { x: 822, y: 138, r: 7, rot: 20, seed: 9, w: .8 },
    { x: 462, y: 296, r: 10, rot: 5, seed: 17, w: .95 },
    { x: 438, y: 66, r: 8, rot: 14, seed: 29, w: .85 },
    { x: 812, y: 354, r: 6, rot: 4, seed: 59, w: .75 },
    { x: 610, y: 12, r: 6, rot: 12, seed: 63, w: .75 }
  ];
  for (const s of stars) {
    add(s.x - s.r, s.x + s.r, s.y - s.r, s.y + s.r, `<g transform="translate(0 0)" stroke="${T.fern}" stroke-width="${s.w}" stroke-linecap="round" opacity="${T.starOp}">${crystalStar(s.x, s.y, s.r, s.rot, s.seed)}</g>`);
  }
  return layers;
}
const FROST_LAYERS = {};
const frostLayerList = (T) => (FROST_LAYERS[T.id] ||= frostLayers(T));

// ---- fine ice dust ----
const SPECKS = [
  [30, 56, 1.2, 0], [176, 22, 1.3, 0], [610, 20, 1.1, 0], [822, 62, 1.3, 0],
  [826, 168, 1.1, 0], [820, 286, 1.2, 0], [762, 410, 1.2, 0], [552, 408, 1.1, 0],
  [352, 410, 1, 0], [14, 318, 1.2, 0],
  [22, 128, 1.3, 0], [452, 78, 0.8, 0], [396, 306, 0.9, 0], [778, 152, 1, 0],
  [836, 262, 1.1, 0], [666, 332, 0.9, 0]
];
function iceDust(T, filter = () => true) {
  const pts = SPECKS.filter(filter).map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('');
  return `<g fill="${T.dust}" opacity="${T.dustOp}">${pts}</g>`;
}
// ---- fine frost dust / crystal specks clustered toward the pane edges ----
function frostDust(T) {
  const rnd = rng(91);
  const parts = [];
  const clusters = [
    [0, 0, 170, 120], [840, 0, 190, 150], [0, 420, 160, 110], [840, 420, 190, 130],
    [380, 420, 340, 42], [430, 0, 260, 34]
  ];
  for (const [cx, cy, w, h] of clusters) {
    for (let i = 0; i < 3; i++) {
      const x = cx + (rnd() - 0.5) * w;
      const y = cy + (rnd() - 0.5) * h;
      if (x < 8 || x > W - 8 || y < 12 || y > H - 8) continue;
      const s = 1.6 + rnd() * 2.6;
      parts.push(`M${fnum(x - s, 1)} ${fnum(y, 1)}L${fnum(x + s, 1)} ${fnum(y, 1)}M${fnum(x, 1)} ${fnum(y - s, 1)}L${fnum(x, 1)} ${fnum(y + s, 1)}`);
    }
  }
  return `<path d="${parts.join('')}" fill="none" stroke="${T.fern}" stroke-width=".85" stroke-linecap="round" opacity="${T.frostDustOp}"/>`;
}

// ---- gradient & pattern defs (full 840×420 user space so card + strip tiles align) ----
function bgDefs(T) {
  return `<linearGradient id="q-bg" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="${T.bgA}"/><stop offset="0.5" stop-color="${T.bgB}"/><stop offset="1" stop-color="${T.bgC}"/></linearGradient>
<radialGradient id="q-glow-g" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${T.glowCore}"/><stop offset="0.55" stop-color="${T.glowMain}"/><stop offset="1" stop-color="${T.glowMain}" stop-opacity="0"/></radialGradient>
<radialGradient id="q-dock-g" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${T.dockGlow}"/><stop offset="1" stop-color="${T.dockGlow}" stop-opacity="0"/></radialGradient>
<linearGradient id="q-tint" x1="0" y1="0" x2="0.65" y2="1"><stop offset="0" stop-color="${T.tintA}"/><stop offset="0.5" stop-color="${T.tintB}"/><stop offset="1" stop-color="${T.tintB}" stop-opacity="0"/></linearGradient>
<linearGradient id="q-sheen-diag" x1="0" y1="0" x2="0.8" y2="1"><stop offset="0" stop-color="${T.sheenA}"/><stop offset="0.4" stop-color="${T.sheenA}" stop-opacity="0"/><stop offset="1" stop-color="${T.sheenA}" stop-opacity="0"/></linearGradient>
<radialGradient id="q-frost-corner" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${T.frostCornerA}"/><stop offset="0.5" stop-color="${T.frostCornerB}"/><stop offset="1" stop-color="${T.frostCornerB}" stop-opacity="0"/></radialGradient>
<linearGradient id="q-frost-top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.frostTopA}"/><stop offset="1" stop-color="${T.frostTopA}" stop-opacity="0"/></linearGradient>
<linearGradient id="q-frost-bottom" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.frostBotA}" stop-opacity="0"/><stop offset="1" stop-color="${T.frostBotA}"/></linearGradient>
<radialGradient id="q-ice-veil" cx="0.5" cy="0.46" r="0.74"><stop offset="0.46" stop-color="${T.freezeVeil}" stop-opacity="0"/><stop offset="0.82" stop-color="${T.freezeVeil}"/><stop offset="1" stop-color="${T.freezeRim}"/></radialGradient>
<linearGradient id="q-ice-top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.freezeRim}"/><stop offset="0.45" stop-color="${T.freezeVeil}" stop-opacity=".45"/><stop offset="1" stop-color="${T.freezeVeil}" stop-opacity="0"/></linearGradient>
<linearGradient id="q-ice-bottom" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.freezeEdge}" stop-opacity="0"/><stop offset="1" stop-color="${T.freezeEdge}"/></linearGradient>
<linearGradient id="q-ice-left" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${T.freezeEdge}"/><stop offset="1" stop-color="${T.freezeEdge}" stop-opacity="0"/></linearGradient>
<linearGradient id="q-ice-right" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="${T.freezeEdge}"/><stop offset="1" stop-color="${T.freezeEdge}" stop-opacity="0"/></linearGradient>
<linearGradient id="q-snowcap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.snowCapA}"/><stop offset="0.5" stop-color="${T.snowCapB}"/><stop offset="1" stop-color="${T.snowCapB}" stop-opacity="0"/></linearGradient>
<linearGradient id="q-edge" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${H}"><stop offset="0" stop-color="${T.frameA}"/><stop offset="0.5" stop-color="${T.frameM}"/><stop offset="1" stop-color="${T.frameB}"/></linearGradient>
<linearGradient id="q-icicle" x1="0" y1="0" x2="0.2" y2="1"><stop offset="0" stop-color="${T.icicleTop}"/><stop offset="1" stop-color="${T.icicleBot}"/></linearGradient>
<linearGradient id="q-frost-left" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${T.frostSideA}"/><stop offset="1" stop-color="${T.frostSideA}" stop-opacity="0"/></linearGradient>
<linearGradient id="q-frost-right" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="${T.frostSideA}"/><stop offset="1" stop-color="${T.frostSideA}" stop-opacity="0"/></linearGradient>
<linearGradient id="q-rib1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.ribbonA}"/><stop offset="1" stop-color="${T.ribbonB}"/></linearGradient>
<linearGradient id="q-rib2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${T.ribbonC}"/><stop offset="1" stop-color="${T.ribbonB}"/></linearGradient>
<radialGradient id="q-bokeh" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${T.bokeh}"/><stop offset="0.5" stop-color="${T.bokeh}" stop-opacity=".35"/><stop offset="1" stop-color="${T.bokeh}" stop-opacity="0"/></radialGradient>
<radialGradient id="q-bead" cx="0.34" cy="0.28" r="0.8"><stop offset="0" stop-color="${T.orbBodyA}"/><stop offset="1" stop-color="${T.orbBodyC}"/></radialGradient>
<linearGradient id="q-beam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${T.beam}" stop-opacity="0"/><stop offset="0.5" stop-color="${T.beam}"/><stop offset="1" stop-color="${T.beam}" stop-opacity="0"/></linearGradient>
<pattern id="q-noise" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="4" cy="5" r=".7" fill="${T.dust}"/><circle cx="15" cy="16" r=".5" fill="${T.dust}"/></pattern>`;
}

// ---- frozen window background ----
function snowCap(T) {
  const rnd = rng(7);
  const pts = [];
  let x = W;
  while (x > 0) {
    const corner = x > W - 130 ? (x - (W - 130)) / 130 : x < 130 ? (130 - x) / 130 : 0;
    const yEdge = 6 + rnd() * 6 + corner * corner * (7 + rnd() * 7);
    pts.push([x, yEdge]);
    x -= 15 + rnd() * 17;
  }
  pts.push([0, pts[pts.length - 1][1] + 1]);
  let d = `M0 0H${W}V${fnum(pts[0][1], 1)}`;
  let edge = `M${W} ${fnum(pts[0][1], 1)}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const mx = (x0 + x1) / 2;
    const my = (y0 + y1) / 2;
    const seg = `Q${fnum(x0, 1)} ${fnum(y0, 1)} ${fnum(mx, 1)} ${fnum(my, 1)}`;
    d += seg;
    edge += seg;
  }
  d += `L0 ${fnum(pts[pts.length - 1][1], 1)}Z`;
  edge += `L0 ${fnum(pts[pts.length - 1][1], 1)}`;
  return `<path d="${edge}" transform="translate(0 2.6)" fill="none" stroke="${T.snowCapShadow}" stroke-width="3" stroke-linecap="round" opacity=".6"/>
<path d="${d}" fill="url(#q-snowcap)"/><path d="${edge}" fill="none" stroke="${T.snowCapEdge}" stroke-width="1.1" stroke-linecap="round" opacity=".85"/>`;
}

const bgBase = (T) => `<rect width="${W}" height="${H}" fill="${T.bg0}"/>
<rect width="${W}" height="${H}" fill="url(#q-bg)"/>
<ellipse cx="420" cy="404" rx="330" ry="90" fill="url(#q-dock-g)"/>
<rect width="${W}" height="${H}" fill="url(#q-tint)"/>
<rect width="${W}" height="${H}" fill="url(#q-sheen-diag)"/>
<rect width="${W}" height="${H}" fill="url(#q-noise)" opacity="${T.noiseOp}"/>`;

const edgeHaze = (T) => `<rect x="0" y="0" width="38" height="${H}" fill="url(#q-frost-left)"/><rect x="${W - 38}" y="0" width="38" height="${H}" fill="url(#q-frost-right)"/>`;

const frostBottomBloom = (T) => `<rect x="0" y="${H - 110}" width="${W}" height="110" fill="url(#q-frost-bottom)"/>
<circle cx="0" cy="${H}" r="180" fill="url(#q-frost-corner)"/>
<circle cx="${W}" cy="${H}" r="190" fill="url(#q-frost-corner)"/>`;

const freezeVeil = (T) => `<rect width="${W}" height="${H}" fill="url(#q-ice-veil)"/>
<rect width="${W}" height="108" fill="url(#q-ice-top)"/>
<rect y="${H - 104}" width="${W}" height="104" fill="url(#q-ice-bottom)"/>
<rect width="60" height="${H}" fill="url(#q-ice-left)"/>
<rect x="${W - 60}" width="60" height="${H}" fill="url(#q-ice-right)"/>`;

function bgStrip(T, x0, x1) {
  const layers = frostLayerList(T)
    .filter((l) => l.y1 >= SPLIT - 8 && l.x1 >= x0 - 6 && l.x0 <= x1 + 6)
    .map((l) => l.svg)
    .join('');
  return `${bgBase(T)}
${edgeHaze(T)}
${frostBottomBloom(T)}
${frostDust(T)}
${layers}
${iceDust(T, ([x, y]) => y >= SPLIT - 4 && x >= x0 - 6 && x <= x1 + 6)}`;
}

// ---- frozen glass dock tray ----
function traySvg(T) {
  const w = TRAY.w;
  const h = TRAY.h;
  const r = TRAY.r;
  return `<g transform="translate(${TRAY.x} ${TRAY.y})">
<defs>
<linearGradient id="q-tray-f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.trayFillA}"/><stop offset="1" stop-color="${T.trayFillB}"/></linearGradient>
<linearGradient id="q-tray-e" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.trayRimA}"/><stop offset="1" stop-color="${T.trayRimB}"/></linearGradient>
<linearGradient id="q-tray-s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${T.traySheen}" stop-opacity="0"/><stop offset=".5" stop-color="${T.traySheen}"/><stop offset="1" stop-color="${T.traySheen}" stop-opacity="0"/></linearGradient>
<clipPath id="q-tray-c"><rect width="${w}" height="${h}" rx="${r}"/></clipPath>
</defs>
<rect x="0" y="5" width="${w}" height="${h}" rx="${r}" fill="${T.trayShadow}" opacity=".6"/>
<rect class="q-glass" x="0" y="0" width="${w}" height="${h}" rx="${r}" fill="url(#q-tray-f)"/>
<g clip-path="url(#q-tray-c)"><ellipse cx="${w / 2}" cy="0" rx="190" ry="10" fill="${T.gloss}" opacity=".07"/></g>
<rect x=".75" y=".75" width="${w - 1.5}" height="${h - 1.5}" rx="${r - 0.75}" fill="none" stroke="url(#q-tray-e)" stroke-width="1.5"/>
<rect x="2.5" y="2.5" width="${w - 5}" height="${h - 5}" rx="${r - 2.5}" fill="none" stroke="${T.trayInner}" stroke-width="1"/>
<path d="M${r} 2.6H${w - r}" stroke="url(#q-tray-s)" stroke-width="1.6" stroke-linecap="round" opacity=".9"/>
<ellipse cx="${r + 8}" cy="9" rx="50" ry="10" fill="${T.traySheen}" opacity=".26"/>
</g>`;
}

// ---- liquid-glass controls ----
function buttonSvg(labelKey, w, T, primary = false, glint = {}) {
  const id = primary ? 'q-bp' : 'q-bs';
  const fA = primary ? T.btnPFillA : T.btnSFillA;
  const fB = primary ? T.btnPFillB : T.btnSFillB;
  const eA = primary ? T.btnPRimA : T.btnSRimA;
  const eB = primary ? T.btnPRimB : T.btnSRimB;
  const textFill = primary ? T.btnPText : T.btnSText;
  const tw = textW(labelKey, BTN_SIZE, BTN_TRACK);
  const tx = (w - tw) / 2 + 1.2;
  const ty = (BTN_H + 0.7 * BTN_SIZE) / 2;
  const r = BTN_H / 2;
  const gid = primary ? 'q-bpc' : 'q-bsc';
  return `<defs>
<linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${fA}"/><stop offset="1" stop-color="${fB}"/></linearGradient>
<linearGradient id="${id}e" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${eA}"/><stop offset="1" stop-color="${eB}"/></linearGradient>
<linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${T.ctrlSheen}" stop-opacity="0"/><stop offset=".5" stop-color="${T.ctrlSheen}"/><stop offset="1" stop-color="${T.ctrlSheen}" stop-opacity="0"/></linearGradient>
</defs>
<rect x="0" y="2" width="${w}" height="${BTN_H}" rx="${r}" fill="${T.ctrlShadow}" opacity=".55"/>
<rect class="q-glass" x="0" y="0" width="${w}" height="${BTN_H}" rx="${r}" fill="url(#${id}f)"/>
<rect x=".75" y=".75" width="${w - 1.5}" height="${BTN_H - 1.5}" rx="${r - 0.75}" fill="none" stroke="url(#${id}e)" stroke-width="1.5"/>
<rect x="2.5" y="2.5" width="${w - 5}" height="${BTN_H - 5}" rx="${r - 2.5}" fill="none" stroke="${T.ctrlInner}" stroke-width="1"/>
<path d="M${fnum(r * 0.82, 1)} 4H${fnum(w - r * 0.82, 1)}" stroke="url(#${id}s)" stroke-width="1.3" stroke-linecap="round" opacity=".85"/>
${textNode(labelKey, { x: tx, y: ty, size: BTN_SIZE, tracking: BTN_TRACK, fill: textFill })}
<g clip-path="url(#${gid})"><g class="q-glint" style="--gw:${w + 80}px;--gd:${glint.gd ?? '0s'};--gs:${glint.gs ?? '7.4s'}"><path d="M-8 0H4L-6 ${BTN_H}H-18Z" fill="url(#q-glint-g)"/></g></g>`;
}

const chipDefs = (T) => `<linearGradient id="q-cf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.chipFillA}"/><stop offset="1" stop-color="${T.chipFillB}"/></linearGradient>
<linearGradient id="q-ce" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.chipRimA}"/><stop offset="1" stop-color="${T.chipRimB}"/></linearGradient>`;
function chipSvg(c, T, glint = {}) {
  const w = c.w;
  const r = CHIP_H / 2;
  const ix = CHIP_PAD_L;
  const iy = (CHIP_H - CHIP_ICON) / 2;
  const tx = CHIP_PAD_L + CHIP_ICON + CHIP_ICON_GAP;
  const ty = (CHIP_H + 0.7 * CHIP_SIZE) / 2;
  const sc = CHIP_ICON / 24;
  return `<rect x="0" y="1.5" width="${w}" height="${CHIP_H}" rx="${r}" fill="${T.ctrlShadow}" opacity=".45"/>
<rect class="q-glass" x="0" y="0" width="${w}" height="${CHIP_H}" rx="${r}" fill="url(#q-cf)"/>
<rect x=".6" y=".6" width="${w - 1.2}" height="${CHIP_H - 1.2}" rx="${r - 0.6}" fill="none" stroke="url(#q-ce)" stroke-width="1.2"/>
<path d="M${fnum(r * 0.8, 1)} 3.4H${fnum(w - r * 0.8, 1)}" stroke="${T.ctrlSheen}" stroke-width="1" stroke-linecap="round" opacity=".5"/>
<use href="#q-ico-${c.name}" transform="translate(${fnum(ix, 2)} ${fnum(iy, 2)}) scale(${sc.toFixed(4)})" fill="${T.chipIcon}"/>
${textNode(c.key, { x: tx, y: ty, size: CHIP_SIZE, tracking: CHIP_TRACK, fill: T.chipText })}
<g clip-path="url(#q-cpc-${c.name})"><g class="q-glint" style="--gw:${w + 84}px;--gd:${glint.gd ?? '0s'};--gs:${glint.gs ?? '7.4s'}"><path d="M-6 0H5L-5 ${CHIP_H}H-16Z" fill="url(#q-glint-g)"/></g></g>`;
}

// ---- floating glass orbs with language / NixOS glyphs ----
function orbDefs(T) {
  const R = (v) => Math.round(v);
  const radii = [...new Set(ORBS.map((o) => o.r))].sort((a, b) => a - b);
  return radii.map((r) => {
    const gx = R(-r * 0.3);
    const gy = R(-r * 0.46);
    const back = `<g id="q-orb-b${r}"><ellipse cy="${R(r * 0.86)}" rx="${R(r * 0.74)}" ry="${R(r * 0.2)}" fill="${T.orbShadow}" opacity=".5"/><circle r="${r}" fill="url(#q-orb-body)"/></g>`;
    const front = `<g id="q-orb-f${r}"><circle r="${r}" fill="url(#q-orb-shade)"/><circle r="${(r - 0.8).toFixed(1)}" fill="none" stroke="url(#q-orb-rim)" stroke-width="${r > 21 ? 1.7 : 1.5}"/><circle r="${(r - 3.6).toFixed(1)}" fill="none" stroke="${T.orbInner}" stroke-width=".9"/><path d="M${R(-r * 0.64)} ${R(r * 0.42)}A${R(r * 0.78)} ${R(r * 0.78)} 0 0 0 ${R(r * 0.52)} ${R(r * 0.62)}" fill="none" stroke="${T.orbCaustic}" stroke-width="1.5" stroke-linecap="round" opacity=".75"/><path d="M${R(-r * 0.56)} ${R(-r * 0.08)}l${R(r * 0.2)} ${R(-r * 0.34)}" fill="none" stroke="${T.orbGlint}" stroke-width="1.3" stroke-linecap="round" opacity=".6"/><ellipse cx="${gx}" cy="${gy}" rx="${R(r * 0.44)}" ry="${R(r * 0.2)}" transform="rotate(-28 ${gx} ${gy})" fill="url(#q-orb-glint)"/><circle cx="${R(r * 0.4)}" cy="${R(r * 0.42)}" r="${fnum(r * 0.075, 1)}" fill="${T.orbSpark}" opacity=".85"/></g>`;
    return back + front;
  }).join('');
}
function orbSvg(T, o) {
  const { r } = o;
  const ir = r * 0.57;
  const tint = o.tint ? T.orbIcon2 : T.orbIcon;
  const sc = (ir / 12).toFixed(3);
  const vars = `--od:${o.dur}s;--dl:${o.dl}s;` + o.pts.map((p, i) => `--x${i + 1}:${p[0]}px;--y${i + 1}:${p[1]}px`).join(';');
  return `<g transform="translate(${o.x} ${o.y})"><g class="q-anim q-orb" style="${vars}"><use href="#q-orb-b${r}"/><use href="#q-ico-${o.icon}" transform="translate(${fnum(-ir, 1)} ${fnum(-ir, 1)}) scale(${sc})" fill="${tint}" opacity=".94"/><use href="#q-orb-f${r}"/></g></g>`;
}
function orbsMarkup(T) {
  return ORBS.map((o) => orbSvg(T, o)).join('');
}

const CTL = {
  btnProjects: { d: 660, fdur: '5.4s', gd: '-2.2s', gs: '7.2s' },
  btnContact: { d: 720, fdur: '4.9s', gd: '-4.8s', gs: '7.8s' },
  chips: [
    { d: 800, fdur: '4.6s', gd: '-1.1s', gs: '6.9s' },
    { d: 835, fdur: '5.1s', gd: '-2.9s', gs: '7.4s' },
    { d: 870, fdur: '4.4s', gd: '-4.3s', gs: '8.0s' },
    { d: 905, fdur: '4.8s', gd: '-5.7s', gs: '7.1s' },
    { d: 940, fdur: '5.3s', gd: '-3.6s', gs: '7.6s' }
  ]
};
const controlDefs = (T) => `<linearGradient id="q-glint-g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${T.gloss}" stop-opacity="0"/><stop offset=".5" stop-color="${T.gloss}"/><stop offset="1" stop-color="${T.gloss}" stop-opacity="0"/></linearGradient>
<clipPath id="q-bpc"><rect width="${BTN1_W}" height="${BTN_H}" rx="${BTN_H / 2}"/></clipPath>
<clipPath id="q-bsc"><rect width="${BTN2_W}" height="${BTN_H}" rx="${BTN_H / 2}"/></clipPath>
${CHIPS.map((c) => `<clipPath id="q-cpc-${c.name}"><rect width="${c.w}" height="${CHIP_H}" rx="${CHIP_H / 2}"/></clipPath>`).join('')}`;

function controlsMarkup(T, withLinks = true) {
  const link = (href, inner, label) =>
    withLinks ? `<a href="${esc(href)}" target="_blank" rel="noopener" aria-label="${esc(label)}">${inner}</a>` : inner;
  const btns = [
    { x: BTN1_X, w: BTN1_W, key: 'btnProjects', primary: true, href: HREF.projects, label: 'View projects' },
    { x: BTN2_X, w: BTN2_W, key: 'btnContact', primary: false, href: HREF.contact, label: 'Contact Qbert' }
  ]
    .map((b) => {
      const c = CTL[b.key];
      return link(b.href, `<g transform="translate(${b.x} ${BTN_Y})"><g class="q-anim q-ctl" style="--d:${c.d}ms;--fdur:${c.fdur}">${buttonSvg(b.key, b.w, T, b.primary, { gd: c.gd, gs: c.gs })}</g></g>`, b.label);
    })
    .join('');
  const chips = CHIPS.map((c, i) => {
    const k = CTL.chips[i];
    return link(HREF.chip(c.lang), `<g transform="translate(${c.x} ${CHIP_Y})"><g class="q-anim q-ctl" style="--d:${k.d}ms;--fdur:${k.fdur}">${chipSvg(c, T, { gd: k.gd, gs: k.gs })}</g></g>`, c.label);
  }).join('');
  return btns + chips;
}

// one animated control for README strip tiles (same entrance / bob / glint as the full banner)
function controlTile(T, seg) {
  if (seg.kind === 'btnProjects' || seg.kind === 'btnContact') {
    const primary = seg.kind === 'btnProjects';
    const x = primary ? BTN1_X : BTN2_X;
    const w = primary ? BTN1_W : BTN2_W;
    const c = CTL[seg.kind];
    return `<g transform="translate(${x} ${BTN_Y})"><g class="q-anim q-ctl" style="--d:${c.d}ms;--fdur:${c.fdur}">${buttonSvg(seg.kind, w, T, primary, { gd: c.gd, gs: c.gs })}</g></g>`;
  }
  const idx = CHIPS.findIndex((v) => v.name === seg.chip);
  const c = CHIPS[idx];
  const k = CTL.chips[idx];
  return `<g transform="translate(${c.x} ${CHIP_Y})"><g class="q-anim q-ctl" style="--d:${k.d}ms;--fdur:${k.fdur}">${chipSvg(c, T, { gd: k.gd, gs: k.gs })}</g></g>`;
}

// ---- SMIL typing timeline (proportional shaping) ----
function inkBounds(d) {
  const tok = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g) || [];
  let i = 0, x = 0, y = 0, sx = 0, sy = 0, cmd = '', px = 0, py = 0;
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  const add = (ax, ay) => {
    if (ax < x0) x0 = ax;
    if (ax > x1) x1 = ax;
    if (ay < y0) y0 = ay;
    if (ay > y1) y1 = ay;
  };
  while (i < tok.length) {
    if (/[a-zA-Z]/.test(tok[i])) cmd = tok[i++];
    const rel = cmd === cmd.toLowerCase();
    const c = cmd.toUpperCase();
    if (c === 'Z') { x = sx; y = sy; continue; }
    const n = c === 'M' || c === 'L' || c === 'T' ? 2 : c === 'H' || c === 'V' ? 1 : c === 'Q' || c === 'S' ? 4 : 6;
    const a = tok.slice(i, i + n).map(Number);
    i += n;
    const ox = rel ? x : 0, oy = rel ? y : 0;
    if (c === 'H') { x = rel ? x + a[0] : a[0]; add(x, y); }
    else if (c === 'V') { y = rel ? y + a[0] : a[0]; add(x, y); }
    else if (c === 'M' || c === 'L') { x = ox + a[0]; y = oy + a[1]; if (c === 'M') { sx = x; sy = y; } add(x, y); }
    else if (c === 'Q') { add(ox + a[0], oy + a[1]); px = ox + a[0]; py = oy + a[1]; x = ox + a[2]; y = oy + a[3]; add(x, y); }
    else if (c === 'T') { const cx = 2 * x - px, cy = 2 * y - py; add(cx, cy); px = cx; py = cy; x = ox + a[0]; y = oy + a[1]; add(x, y); }
    else if (c === 'S') { const cx = 2 * x - px; add(cx, oy + a[1]); add(ox + a[0], oy + a[1]); px = ox + a[0]; py = oy + a[1]; x = ox + a[2]; y = oy + a[3]; add(x, y); }
    else if (c === 'C') { add(ox + a[0], oy + a[1]); add(ox + a[2], oy + a[3]); px = ox + a[2]; py = oy + a[3]; x = ox + a[4]; y = oy + a[5]; add(x, y); }
    else throw new Error(`inkBounds: unsupported command ${cmd}`);
  }
  return { x0, x1, y0, y1 };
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
  // per-character reveal width: clip past the current glyph's ink, stopping just before the next glyph's ink
  const reveal = (sh, xpx, end) => {
    const out = [0];
    const ink = sh.glyphs.map((g) => (g.d ? inkBounds(g.d) : null));
    for (let k = 1; k <= sh.glyphs.length; k++) {
      const cur = ink[k - 1];
      if (!cur) { out[k] = out[k - 1]; continue; }
      const right = xpx(k - 1) + cur.x1 * TYPED_SIZE;
      let nextLeft = null;
      for (let j = k; j < ink.length; j++) {
        if (ink[j]) { nextLeft = xpx(j) + ink[j].x0 * TYPED_SIZE; break; }
      }
      out[k] = k === sh.glyphs.length || nextLeft === null ? end : Math.min(right + 3, nextLeft - 0.6);
    }
    return out;
  };
  const w1 = reveal(s1, x1px, end1);
  const w2 = reveal(s2, x2px, end2);
  // full ink box per line (descenders like the g in "right" must stay inside the reveal clip)
  const inkBox = (sh, base) => {
    let top = Infinity, bot = -Infinity;
    for (const g of sh.glyphs) {
      if (!g.d) continue;
      const b = inkBounds(g.d);
      top = Math.min(top, base + b.y0 * TYPED_SIZE);
      bot = Math.max(bot, base + b.y1 * TYPED_SIZE);
    }
    return { y: top - 2, h: bot - top + 4 };
  };
  const clip1 = inkBox(s1, TYPED_BASE1);
  const clip2 = inkBox(s2, TYPED_BASE2);
  const events = [];
  events.push({ t: 0, w1: 0, w2: 0, cx: TYPED_X('line1'), cy: top1 });
  events.push({ t: PRE, w1: 0, w2: 0, cx: TYPED_X('line1'), cy: top1 });
  for (let k = 1; k <= LINE1.length; k++) {
    events.push({ t: PRE + k * step, w1: w1[k], w2: 0, cx: TYPED_X('line1') + x1px(k) + CURSOR_GAP, cy: top1 });
  }
  for (let j = 1; j <= LINE2.length; j++) {
    events.push({ t: PRE + (LINE1.length + j) * step, w1: end1, w2: w2[j], cx: TYPED_X('line2') + x2px(j) + CURSOR_GAP, cy: top2 });
  }
  events.push({ t: TEND + 400, w1: end1, w2: end2, cx: TYPED_X('line2') + x2px(LINE2.length) + CURSOR_GAP, cy: top2 });
  const keyTimes = events.map((e) => (e.t / CYCLE).toFixed(5)).join(';');
  const v1 = events.map((e) => fnum(e.w1, 2)).join(';');
  const v2 = events.map((e) => fnum(e.w2, 2)).join(';');
  const cv = events.map((e) => `${fnum(e.cx, 2)} ${fnum(e.cy, 2)}`).join(';');
  const anim = (attr, values) => `<animate attributeName="${attr}" calcMode="discrete" dur="${CYCLE}ms" repeatCount="indefinite" keyTimes="${keyTimes}" values="${values}"/>`;
  return { keyTimes, v1, v2, cv, anim, top1, top2, clip1, clip2, end1, end2, endCursorX: TYPED_X('line2') + x2px(LINE2.length) + CURSOR_GAP };
}

// ---- defs shared by hero / card ----
function heroDefs(T) {
  return `${bgDefs(T)}
<clipPath id="q-avatar-clip"><circle r="${AR}"/></clipPath>
${iconDefs(ALL_ICONS.map((i) => i.name))}${chipDefs(T)}${controlDefs(T)}${orbDefs(T)}
<clipPath id="q-plate-clip"><rect x="${PLATE.x}" y="${PLATE.y}" width="${PLATE.w}" height="${PLATE.h}" rx="${PLATE.rx}"/></clipPath>
<clipPath id="q-tray-clip"><rect x="${TRAY.x}" y="${TRAY.y}" width="${TRAY.w}" height="${TRAY.h}" rx="${TRAY.r}"/></clipPath>
<linearGradient id="q-plate-f" x1="0" y1="0" x2="0.12" y2="1"><stop offset="0" stop-color="${T.plateFillA}"/><stop offset=".5" stop-color="${T.plateFillB}"/><stop offset="1" stop-color="${T.plateFillC}"/></linearGradient>
<linearGradient id="q-plate-e" x1="0" y1="0" x2="0.15" y2="1"><stop offset="0" stop-color="${T.plateRimA}"/><stop offset=".55" stop-color="${T.plateRimA}" stop-opacity=".35"/><stop offset="1" stop-color="${T.plateRimB}"/></linearGradient>
<linearGradient id="q-plate-s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${T.plateShine}" stop-opacity="0"/><stop offset=".5" stop-color="${T.plateShine}"/><stop offset="1" stop-color="${T.plateShine}" stop-opacity="0"/></linearGradient>
<radialGradient id="q-plate-aura" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${T.plateSpec}"/><stop offset="1" stop-color="${T.plateSpec}" stop-opacity="0"/></radialGradient>
<linearGradient id="q-name-g" x1="0" y1="0" x2="0.18" y2="1"><stop offset="0" stop-color="${T.nameGlassTop}"/><stop offset="0.55" stop-color="${T.nameGlassMid}"/><stop offset="1" stop-color="${T.nameGlassBot}"/></linearGradient>
<linearGradient id="q-name-rim" x1="0" y1="0" x2="0.2" y2="1"><stop offset="0" stop-color="${T.nameRimA}"/><stop offset="0.55" stop-color="${T.nameRimA}" stop-opacity=".35"/><stop offset="1" stop-color="${T.nameRimB}"/></linearGradient>
<linearGradient id="q-name-spec" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.nameShine}" stop-opacity=".58"/><stop offset="0.45" stop-color="${T.nameShine}" stop-opacity="0"/><stop offset="0.78" stop-color="${T.nameShine}" stop-opacity="0"/><stop offset="1" stop-color="${T.nameRimB}" stop-opacity=".4"/></linearGradient>
<radialGradient id="q-sm" cx="0.35" cy="0.28" r="0.8"><stop offset="0" stop-color="${T.snowmanA}"/><stop offset=".6" stop-color="${T.snowmanB}"/><stop offset="1" stop-color="${T.snowmanC}"/></radialGradient>
<linearGradient id="q-hat" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="${T.hatRed}"/><stop offset="1" stop-color="${T.hatRedDark}"/></linearGradient>
<linearGradient id="q-brim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.hatFurA}"/><stop offset="1" stop-color="${T.hatFurB}"/></linearGradient>
<radialGradient id="q-orb-body" cx="0.34" cy="0.28" r="0.78"><stop offset="0" stop-color="${T.orbBodyA}"/><stop offset="0.55" stop-color="${T.orbBodyB}"/><stop offset="1" stop-color="${T.orbBodyC}"/></radialGradient>
<linearGradient id="q-orb-rim" x1="0" y1="0" x2="0.65" y2="1"><stop offset="0" stop-color="${T.orbRimA}"/><stop offset="0.5" stop-color="${T.orbRimB}"/><stop offset="1" stop-color="${T.orbRimC}"/></linearGradient>
<radialGradient id="q-orb-glint" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${T.orbGlint}"/><stop offset="1" stop-color="${T.orbGlint}" stop-opacity="0"/></radialGradient>
<radialGradient id="q-orb-shade" cx="0.5" cy="0.62" r="0.68"><stop offset="0.62" stop-color="${T.orbBodyC}" stop-opacity="0"/><stop offset="1" stop-color="${T.orbBodyC}"/></radialGradient>
<linearGradient id="q-avatar-frame" x1="0" y1="0" x2="0.8" y2="1"><stop offset="0" stop-color="${T.avatarFrameA}"/><stop offset="1" stop-color="${T.avatarFrameB}"/></linearGradient>
<linearGradient id="q-avatar-ring" x1="0" y1="0" x2="0.6" y2="1"><stop offset="0" stop-color="${T.avatarRingA}"/><stop offset="1" stop-color="${T.avatarRingB}"/></linearGradient>
<radialGradient id="q-halo-g" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${T.halo}"/><stop offset="0.55" stop-color="${T.haloMid}"/><stop offset="1" stop-color="${T.halo}" stop-opacity="0"/></radialGradient>
<radialGradient id="q-avatar-shadow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${T.avatarShadow}"/><stop offset="1" stop-color="${T.avatarShadow}" stop-opacity="0"/></radialGradient>
<linearGradient id="q-bigflake" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${T.bigFlakeA}"/><stop offset="1" stop-color="${T.bigFlakeB}"/></linearGradient>
<linearGradient id="q-spec-g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${T.specG}" stop-opacity="0"/><stop offset="0.5" stop-color="${T.specG}" stop-opacity=".85"/><stop offset="1" stop-color="${T.specG}" stop-opacity="0"/></linearGradient>
<clipPath id="q-spec-clip"><rect x="0" y="0" width="${W}" height="2"/></clipPath>
${(() => { const g = glyphUses('name', { x: NAME_X, y: NAME_BASE, size: NAME_SIZE }); return `<g id="q-nw">${g.uses}</g><clipPath id="q-name-clip"><g transform="${g.transform}">${g.uses}</g></clipPath><clipPath id="q-name-top"><rect x="${fnum(NAME_X - 6, 1)}" y="64" width="${fnum(NAME_W + 18, 1)}" height="48"/></clipPath>`; })()}
${miniFlake()}
${GLYPH_LIST.map((g) => `<path id="${g.id}" d="${g.d}"/>`).join('\n')}
<g id="q-txt1">${textNode('line1', { x: TYPED_X('line1'), y: TYPED_BASE1, size: TYPED_SIZE, tracking: TYPED_TRACK, fill: T.typed })}</g>
<g id="q-txt2">${textNode('line2', { x: TYPED_X('line2'), y: TYPED_BASE2, size: TYPED_SIZE, tracking: TYPED_TRACK, fill: T.typed })}</g>
<style><![CDATA[${css()}]]></style>`;
}

// ---- avatar: round photo in a frozen glass ring, rotating NixOS snowflakes ----
function avatarMarkup(T) {
  const ring = AR + 4;
  return `<g transform="translate(${AX} ${AY})">
<circle class="q-anim q-halo" r="138" fill="url(#q-halo-g)"/>
<ellipse cx="0" cy="98" rx="72" ry="12" fill="url(#q-avatar-shadow)" opacity=".75"/>
<g class="q-anim q-pop" style="--d:540ms"><g class="q-anim q-float">
<g class="q-anim q-bigflake-spin" opacity="${T.bigFlakeOp}"><path d="${NIXOS_PATH}" transform="translate(${-BIGFLAKE / 2} ${-BIGFLAKE / 2}) scale(${fnum(BIGFLAKE / 24, 4)})" fill="url(#q-bigflake)"/></g>
<circle class="q-glass" r="${ring}" fill="url(#q-avatar-frame)"/>
<circle r="${ring}" fill="none" stroke="url(#q-avatar-ring)" stroke-width="1.6"/>
<circle r="${ring - 5}" fill="none" stroke="${T.innerEdge}" stroke-width="1"/>
<g clip-path="url(#q-avatar-clip)">
<image href="${AVATAR}" x="${-AR}" y="${-AR}" width="${AR * 2}" height="${AR * 2}" preserveAspectRatio="xMidYMid slice"/>
<rect x="${-AR}" y="${-AR}" width="${AR * 2}" height="${AR * 2}" fill="${T.avatarSheen}" opacity=".16"/>
<circle r="${AR - 0.9}" fill="none" stroke="${T.avatarInner}" stroke-width="1.8"/>
</g>
<path d="M${fnum(-ring * 0.71, 1)} ${fnum(-ring * 0.67, 1)} A${ring - 1} ${ring - 1} 0 0 1 ${fnum(ring * 0.3, 1)} ${fnum(-ring * 0.94, 1)}" fill="none" stroke="${T.avatarRingA}" stroke-width="2" stroke-linecap="round" opacity=".85"/>
<path d="M${fnum(ring * 0.72, 1)} ${fnum(ring * 0.66, 1)} A${ring - 1} ${ring - 1} 0 0 0 ${fnum(ring * 0.87, 1)} ${fnum(ring * 0.4, 1)}" fill="none" stroke="${T.bigFlakeB}" stroke-width="1.5" stroke-linecap="round" opacity=".6"/>
<circle cx="${fnum(-ring * 0.66, 1)}" cy="${fnum(-ring * 0.72, 1)}" r="2.1" fill="${T.specG}" opacity=".9"/>
<circle cx="${fnum(-ring * 0.56, 1)}" cy="${fnum(-ring * 0.8, 1)}" r="1.1" fill="${T.specG}" opacity=".65"/>
</g></g>
</g>`;
}

// ---- New Year garland inside the name plate (top edge, clear of the hat) ----
// v2: evergreen rope swag with needle tufts, snow dust, gold/berry beads and five
// glowing teardrop lamps. Only the two lamp groups keep .q-anim (same 2 animated nodes).
function garlandMarkup(T) {
  const x0 = 134, y0 = 64.5, cx = 222, cy = 70.6, x1 = 310, y1 = 64.5;
  const pt = (t) => {
    const u = 1 - t;
    return [u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1];
  };
  const tan = (t) => {
    const dx = 2 * (1 - t) * (cx - x0) + 2 * t * (x1 - cx);
    const dy = 2 * (1 - t) * (cy - y0) + 2 * t * (y1 - cy);
    return (Math.atan2(dy, dx) * 180) / Math.PI;
  };
  // pine rope (dark base + soft highlight + shadow lip)
  let pine = `<path d="M${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}" transform="translate(0 1.5)" fill="none" stroke="${T.scarfDark || '#3a1208'}" stroke-width="4.6" stroke-linecap="round" opacity=".28"/>` +
    `<path d="M${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}" fill="none" stroke="${T.garlandPine}" stroke-width="4.4" stroke-linecap="round"/>` +
    `<path d="M${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}" transform="translate(0 -1.1)" fill="none" stroke="${T.garlandPineHi}" stroke-width="1.2" stroke-linecap="round" opacity=".72"/>`;
  // needle sprigs along the rope (alternating up/down, static)
  let needles = '', snowDust = '';
  const N = 28;
  for (let i = 0; i < N; i++) {
    const t = (i + 0.5) / N;
    const [px, py] = pt(t), a = tan(t);
    const dir = i % 2 ? 1 : -1;
    const len = 3.6 + ((i * 7) % 5) * 0.32;
    const spread = (i % 3 - 1) * 5 + dir * 24;
    const col = i % 3 === 0 ? T.garlandPineHi : T.garlandPine;
    needles += `<path d="M${px.toFixed(1)} ${py.toFixed(1)}l${(Math.cos((a + spread) * Math.PI / 180) * len).toFixed(1)} ${(Math.sin((a + spread) * Math.PI / 180) * len).toFixed(1)}" stroke="${col}" stroke-width="1.15" stroke-linecap="round" opacity="${i % 3 === 0 ? '.62' : '.95'}"/>`;
    if (i % 5 === 2) snowDust += `<circle cx="${(px - 0.4).toFixed(1)}" cy="${(py - 1.5).toFixed(1)}" r="0.85" fill="${T.plateShine}" opacity=".82"/>`;
  }
  // bulbs: red at both ends, gold and cyan inside, ice in the centre
  const cols = [T.garland1, T.garland2, T.garland3, T.garland4];
  const bulbDef = [[0.09, 0], [0.28, 1], [0.5, 2], [0.72, 3], [0.91, 0]];
  let odd = '', even = '';
  bulbDef.forEach(([t, ci], i) => {
    const [px, py] = pt(t);
    const x = +px.toFixed(2), y = +py.toFixed(2);
    const col = cols[ci];
    const capY = y + 0.9, lc = y + 6.7;
    const lamp = `<ellipse cx="${x}" cy="${lc}" rx="11" ry="8.6" fill="${col}" opacity=".14"/>` +
      `<ellipse cx="${x}" cy="${lc}" rx="7.4" ry="6.2" fill="${col}" opacity=".2"/>` +
      `<rect x="${(x - 2.1).toFixed(2)}" y="${capY}" width="4.2" height="3.2" rx="1" fill="${T.garlandCap}"/>` +
      `<rect x="${(x - 1.6).toFixed(2)}" y="${(capY + 0.5).toFixed(2)}" width="1.2" height="2.2" rx=".6" fill="${T.plateShine}" opacity=".55"/>` +
      `<path d="M${x} ${(lc - 4.6).toFixed(2)}C${(x + 3.1).toFixed(2)} ${(lc - 3.4).toFixed(2)} ${(x + 4.1).toFixed(2)} ${(lc - 0.4).toFixed(2)} ${(x + 3.6).toFixed(2)} ${(lc + 2.2).toFixed(2)}C${(x + 3).toFixed(2)} ${(lc + 4.6).toFixed(2)} ${(x + 1.4).toFixed(2)} ${(lc + 5.6).toFixed(2)} ${x} ${(lc + 5.6).toFixed(2)}C${(x - 1.4).toFixed(2)} ${(lc + 5.6).toFixed(2)} ${(x - 3).toFixed(2)} ${(lc + 4.6).toFixed(2)} ${(x - 3.6).toFixed(2)} ${(lc + 2.2).toFixed(2)}C${(x - 4.1).toFixed(2)} ${(lc - 0.4).toFixed(2)} ${(x - 3.1).toFixed(2)} ${(lc - 3.4).toFixed(2)} ${x} ${(lc - 4.6).toFixed(2)}Z" fill="${col}"/>` +
      `<ellipse cx="${(x - 1.3).toFixed(2)}" cy="${(lc - 1.5).toFixed(2)}" rx="1.05" ry="1.9" transform="rotate(-24 ${(x - 1.3).toFixed(2)} ${(lc - 1.5).toFixed(2)})" fill="${T.plateShine}" opacity=".88"/>` +
      `<circle cx="${(x + 1.5).toFixed(2)}" cy="${(lc + 2.2).toFixed(2)}" r=".7" fill="${T.plateShine}" opacity=".45"/>`;
    if (i % 2) odd += lamp;
    else even += lamp;
  });
  // beads between lamps: gold and berry alternating
  let beads = '';
  [0.185, 0.39, 0.61, 0.815].forEach((t, i) => {
    const [px, py] = pt(t);
    const c = i % 2 ? T.garland1 : T.garland2;
    beads += `<circle cx="${px.toFixed(1)}" cy="${(py + 0.5).toFixed(1)}" r="1.85" fill="${c}" stroke="${T.garlandCap}" stroke-width=".45"/><circle cx="${(px - 0.55).toFixed(1)}" cy="${(py - 0.1).toFixed(1)}" r=".6" fill="${T.plateShine}" opacity=".8"/>`;
  });
  const anchors = `<circle cx="${x0 - 0.6}" cy="${y0 - 0.2}" r="2.5" fill="${T.garland2}" stroke="${T.garlandCap}" stroke-width=".5"/><circle cx="${x1 + 0.4}" cy="${y1 - 0.2}" r="2.5" fill="${T.garland2}" stroke="${T.garlandCap}" stroke-width=".5"/>`;
  const spark4 = (x, y, r, c, o) => `<path d="M${x} ${y - r}Q${(x + r * 0.2).toFixed(2)} ${(y - r * 0.2).toFixed(2)} ${x + r} ${y}Q${(x + r * 0.2).toFixed(2)} ${(y + r * 0.2).toFixed(2)} ${x} ${y + r}Q${(x - r * 0.2).toFixed(2)} ${(y + r * 0.2).toFixed(2)} ${x - r} ${y}Q${(x - r * 0.2).toFixed(2)} ${(y - r * 0.2).toFixed(2)} ${x} ${y - r}Z" fill="${c}" opacity="${o}"/>`;
  const smallFlakes = spark4(139, 50, 3.2, T.garland2, '.9') + spark4(307, 52, 3.6, T.garland3, '.85') + spark4(224, 57, 2.1, T.plateShine, '.6');
  return `${smallFlakes}<g class="q-decor-name-garland">${pine}${needles}<g class="q-anim q-garland">${even}</g><g class="q-anim q-garland" style="--dl:-.95s">${odd}</g>${beads}${snowDust}${anchors}</g>`;
}

// ---- Santa hat perched askew on the Q, striped scarf wrapped around the t ----
function hatMarkup(T) {
  return santaHat(T, 58, 38, 71, 62);
}
function scarfMarkup(T) {
  return letterScarf(T, 286, 118, 26, 11, { tailDir: 'right' });
}

// ---- liquid-glass nickname plate ----
function nameMarkup(T) {
  const g = glyphUses('name', { x: NAME_X, y: NAME_BASE, size: NAME_SIZE });
  const sh = glyphUses('name', { x: NAME_X, y: NAME_BASE + 5, size: NAME_SIZE });
  const { x, y, w, h, rx } = PLATE;
  const cx = x + w / 2;
  const e = 0.75;
  return `<!-- Qbert: liquid-glass plate, Santa hat, garland and scarf -->
<g class="q-anim q-enter" style="--d:120ms">
<ellipse cx="${cx}" cy="118" rx="192" ry="66" fill="url(#q-plate-aura)" opacity=".9"/>
<rect x="${x}" y="${y + 7}" width="${w}" height="${h}" rx="${rx}" fill="${T.plateShadow}" opacity=".72"/>
<rect class="q-glass" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="url(#q-plate-f)"/>
<g clip-path="url(#q-plate-clip)">
<ellipse cx="${cx + 40}" cy="${y + h - 6}" rx="112" ry="12" fill="${T.plateSpec}" opacity=".5"/>
<ellipse cx="${x + 56}" cy="${y + 9}" rx="70" ry="12" fill="${T.plateStreak}"/>
<circle cx="${x + 26}" cy="${y + 34}" r="3.4" fill="${T.plateShine}" opacity=".6"/>
<circle cx="${x + w - 30}" cy="${y + 24}" r="2.2" fill="${T.plateShine}" opacity=".55"/>
<circle cx="${x + w - 20}" cy="${y + 62}" r="1.5" fill="${T.plateShine}" opacity=".45"/>
<path d="M${x + 12} ${y + h - 14}Q${x + 10} ${y + 12} ${x + 46} ${y + 7}" fill="none" stroke="${T.plateShine}" stroke-width="2.2" stroke-linecap="round" opacity=".5"/>
<path d="M${x + w - 16} ${y + 16}Q${x + w - 10} ${y + 22} ${x + w - 18} ${y + 30}" fill="none" stroke="${T.plateShine}" stroke-width="1.5" stroke-linecap="round" opacity=".45"/>
</g>
<rect x="${x + e}" y="${y + e}" width="${w - 2 * e}" height="${h - 2 * e}" rx="${rx - e}" fill="none" stroke="url(#q-plate-e)" stroke-width="1.5"/>
<rect x="${x + 2.5}" y="${y + 2.5}" width="${w - 5}" height="${h - 5}" rx="${rx - 2.5}" fill="none" stroke="${T.plateInner}" stroke-width="1"/>
<path d="M${x + rx} ${y + 2.6}H${x + w - rx}" stroke="url(#q-plate-s)" stroke-width="1.8" stroke-linecap="round" opacity=".95"/>
<use href="#q-nw" transform="${sh.transform}" fill="${T.nameShadow}" opacity=".42"/>
<use href="#q-nw" transform="${g.transform}" fill="url(#q-name-g)"/>
<g clip-path="url(#q-name-clip)">
<rect x="${fnum(NAME_X - 8, 1)}" y="62" width="${fnum(NAME_W + 16, 1)}" height="102" fill="url(#q-name-spec)"/>
<ellipse cx="${fnum(NAME_X + NAME_W * 0.56, 1)}" cy="154" rx="${fnum(NAME_W * 0.44, 1)}" ry="9" fill="${T.nameRimB}" opacity=".38"/>
<circle cx="${fnum(NAME_X + 24, 1)}" cy="100" r="3.2" fill="${T.nameShine}" opacity=".55"/>
<circle cx="${fnum(NAME_X + 148, 1)}" cy="92" r="2.2" fill="${T.nameShine}" opacity=".5"/>
</g>
<use href="#q-nw" transform="${g.transform}" fill="none" stroke="url(#q-name-rim)" stroke-width=".016" stroke-linejoin="round"/>
<g clip-path="url(#q-name-top)"><use href="#q-nw" transform="${g.transform}" fill="none" stroke="${T.nameEdgeIn}" stroke-width=".018" stroke-linejoin="round" opacity=".85"/></g>
${garlandMarkup(T)}
${hatMarkup(T)}
${scarfMarkup(T)}
<g clip-path="url(#q-plate-clip)"><g opacity="0" class="q-anim q-plate-glint"><path d="M${x - 46} ${y + h + 6}L${x + 28} ${y - 6}H${x + 46}L${x - 28} ${y + h + 6}Z" fill="url(#q-plate-s)" opacity=".26"/></g></g>
</g>`;
}

// ---- left column copy ----
function copyMarkup(T) {
  const TYPING = buildTyping();
  return `<!-- Qbert in liquid glass -->
${nameMarkup(T)}
<!-- FULL-STACK DEVELOPER -->
<g class="q-anim q-enter" style="--d:220ms">
${textNode('role', { x: X - lsb('role', ROLE_SIZE) - 1.989, y: ROLE_BASE, size: ROLE_SIZE, tracking: ROLE_TRACK, fill: T.role })}
</g>
<!-- typed tagline -->
<g class="q-anim q-enter" style="--d:280ms">
<g class="q-typed-fade">
<g class="q-type-anim">
<defs>
<clipPath id="q-clip1"><rect x="${fnum(TYPED_X('line1'), 2)}" y="${fnum(TYPING.clip1.y, 2)}" width="0" height="${fnum(TYPING.clip1.h, 2)}">${TYPING.anim('width', TYPING.v1)}</rect></clipPath>
<clipPath id="q-clip2"><rect x="${fnum(TYPED_X('line2'), 2)}" y="${fnum(TYPING.clip2.y, 2)}" width="0" height="${fnum(TYPING.clip2.h, 2)}">${TYPING.anim('width', TYPING.v2)}</rect></clipPath>
</defs>
<g clip-path="url(#q-clip1)"><use href="#q-txt1"/></g>
<g clip-path="url(#q-clip2)"><use href="#q-txt2"/></g>
<g><animateTransform attributeName="transform" type="translate" calcMode="discrete" dur="${CYCLE}ms" repeatCount="indefinite" keyTimes="${TYPING.keyTimes}" values="${TYPING.cv}"/>
<g class="q-anim q-blink"><rect x="0" y="0" width="${CURSOR_W}" height="${CURSOR_H}" rx="1" fill="${T.role}"/></g></g>
</g>
<g class="q-type-static">
<use href="#q-txt1"/>
<use href="#q-txt2"/>
<rect x="${fnum(TYPING.endCursorX, 2)}" y="${fnum(TYPING.top2, 2)}" width="${CURSOR_W}" height="${CURSOR_H}" rx="1" fill="${T.role}"/>
</g>
</g>
</g>
<!-- I use NixOS btw -->
<g class="q-anim q-enter" style="--d:380ms">
<path d="${NIXOS_ICON_LINE}" transform="translate(49 308)" fill="${T.nixIcon}"/>
${textNode('nixos', { x: 79.4451, y: 323.6019, size: NIX_SIZE, tracking: NIX_TRACK, fill: T.nixos, sx: 1.5358436735, sy: 1.4765162922 })}
</g>`;
}

// ---- foreground twinkle crosses (4) ----
const TWINKLES = [
  [468, 40, 6, 5.2, 0],
  [790, 248, 5.5, 6.1, -1.9],
  [500, 304, 5, 4.7, -3.3]
];
function twinklesMarkup(T) {
  return TWINKLES.map(([x, y, s, td, dl]) => {
    const k = s / 6;
    const d = `M${x} ${fnum(y - 6 * k, 1)}l${fnum(1.8 * k, 2)} ${fnum(4.2 * k, 2)} ${fnum(4.2 * k, 2)} ${fnum(1.8 * k, 2)}-${fnum(4.2 * k, 2)} ${fnum(1.8 * k, 2)}-${fnum(1.8 * k, 2)} ${fnum(4.2 * k, 2)}-${fnum(1.8 * k, 2)}-${fnum(4.2 * k, 2)}-${fnum(4.2 * k, 2)}-${fnum(1.8 * k, 2)} ${fnum(4.2 * k, 2)}-${fnum(1.8 * k, 2)}z`;
    return `<g class="q-anim q-twinkle" style="--td:${td}s;--dl:${dl}s"><path d="${d}" fill="${T.twinkle}"/></g>`;
  }).join('');
}

// ---- v8 background extras: aurora ribbons + drifting bokeh ----
function bgExtras(T) {
  const ribbons = `<g class="q-anim q-ribbon"><path d="M-40 148C130 66 300 132 470 86S740 38 880 92V122C742 72 610 128 468 116S150 176 -40 172Z" fill="url(#q-rib1)"/><path d="M-40 330C140 286 240 336 410 306S700 250 880 300V326C720 282 560 336 402 330S150 368 -40 352Z" fill="url(#q-rib2)"/></g>`;
  const bokehA = `<g class="q-anim q-bokeh-a"><circle cx="468" cy="32" r="17" fill="url(#q-bokeh)"/><circle cx="522" cy="112" r="10" fill="url(#q-bokeh)"/><circle cx="742" cy="48" r="14" fill="url(#q-bokeh)"/><circle cx="822" cy="302" r="19" fill="url(#q-bokeh)"/><circle cx="404" cy="316" r="13" fill="url(#q-bokeh)"/></g>`;
  const bokehB = `<g class="q-anim q-bokeh-b"><circle cx="438" cy="196" r="11" fill="url(#q-bokeh)"/><circle cx="374" cy="64" r="13" fill="url(#q-bokeh)"/><circle cx="760" cy="324" r="12" fill="url(#q-bokeh)"/><circle cx="38" cy="304" r="15" fill="url(#q-bokeh)"/><circle cx="648" cy="20" r="9" fill="url(#q-bokeh)"/></g>`;
  return ribbons + bokehA + bokehB;
}

// ---- v2 static background details: icicles under the snow cap, star sparks, snow dust, soft bokeh ----
function bgDetails(T) {
  const lt = T.id === 'light';
  const iceFill = lt ? '#6FB4E4' : T.snowCapA;
  const iceOp = lt ? '.72' : '.78';
  // icicles hanging from the top snow cap (left of the snowman, clear of the plate and hat)
  const ICICLES = [[12, 9, 4.2], [23, 15, 5.2], [35, 8, 4], [47, 12, 4.6], [138, 10, 4.8], [153, 19, 5.6], [170, 8, 4.2], [188, 16, 5.4], [205, 11, 4.6], [241, 9, 4.4], [277, 12, 4.8], [311, 9, 4.4]];
  const icicles = ICICLES.map(([x, len, w]) =>
    `<path d="M${x} 14h${w}l-${(w / 2).toFixed(1)} ${len}Z" fill="${iceFill}" opacity="${iceOp}"/><path d="M${(x + 1).toFixed(1)} 15v${Math.max(2, len - 5).toFixed(1)}" stroke="${T.plateShine}" stroke-width=".8" stroke-linecap="round" opacity=".7"/>`
  ).join('');
  // 4-point star sparks
  const SPARKS = [[392, 88, 3], [548, 84, 2.6], [566, 288, 3], [826, 128, 2.6], [14, 132, 2.8], [822, 288, 3]];
  const sparks = SPARKS.map(([x, y, r]) =>
    `<path d="M${x} ${y - r}Q${(x + r * 0.18).toFixed(2)} ${(y - r * 0.18).toFixed(2)} ${x + r} ${y}Q${(x + r * 0.18).toFixed(2)} ${(y + r * 0.18).toFixed(2)} ${x} ${y + r}Q${(x - r * 0.18).toFixed(2)} ${(y + r * 0.18).toFixed(2)} ${x - r} ${y}Q${(x - r * 0.18).toFixed(2)} ${(y - r * 0.18).toFixed(2)} ${x} ${y - r}Z" fill="${T.fern}" opacity=".72"/>`
  ).join('');
  // faint static snowflakes in the free corners
  const FLAKES_BG = [[28, 180, 18, 0.5], [820, 104, 16, 0.55]];
  const flakes = FLAKES_BG.map(([x, y, s, op]) =>
    `<use href="#q-flake" x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" color="${T.fern}" opacity="${op}"/>`
  ).join('');
  // snow dust specks (deterministic scatter, away from the warm copy zone)
  const DUST = [[352, 64, 1], [372, 178, 1.2], [526, 170, 1.1], [794, 94, 0.9], [822, 220, 1.1], [646, 296, 1], [22, 152, 1], [586, 30, 0.9]];
  const dust = DUST.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${T.fern}" opacity="${lt ? '.55' : '.45'}"/>`).join('');
  return `<g class="q-bg-details"><g class="q-icicles">${icicles}</g>${flakes}${sparks}${dust}</g>`;
}

// ---- v9.25 outer icicle row across the whole top edge (y≈0, static) ----
function outerIcicles(T) {
  const rnd = rng(881);
  let d = '', hl = '', x = 7;
  while (x < W - 8) {
    const w = 3 + rnd() * 2.6;
    const len = 4 + rnd() * 12;
    const tip = x + w / 2 + (rnd() - 0.5) * 1.6;
    d += `M${fnum(x, 1)} 0h${fnum(w, 1)}L${fnum(tip, 1)} ${fnum(len, 1)}Z`;
    hl += `M${fnum(x + w * 0.42, 1)} 1v${fnum(Math.max(2, len * 0.55), 1)}`;
    x += 22 + rnd() * 4;
  }
  return `<g class="q-icicles-outer"><path d="${d}" fill="url(#q-icicle)" stroke="${T.icicleEdge}" stroke-width=".55" stroke-linejoin="round"/><path d="${hl}" fill="none" stroke="#fff" stroke-width=".7" stroke-linecap="round" opacity=".78"/></g>`;
}

// ---- v9.25 static ornaments in the free zones of the 840×336 card ----
function cardOrnaments(T) {
  const star4 = (x, y, r, o = '.85') =>
    `M${x} ${fnum(y - r, 1)}Q${fnum(x + r * 0.18, 2)} ${fnum(y - r * 0.18, 2)} ${x + r} ${y}Q${fnum(x + r * 0.18, 2)} ${fnum(y + r * 0.18, 2)} ${x} ${fnum(y + r, 1)}Q${fnum(x - r * 0.18, 2)} ${fnum(y + r * 0.18, 2)} ${x - r} ${y}Q${fnum(x - r * 0.18, 2)} ${fnum(y - r * 0.18, 2)} ${x} ${fnum(y - r, 1)}Z`;
  const sparks = [[386, 150, 5], [452, 96, 3.2], [368, 136, 2.6], [508, 132, 3.4], [366, 280, 3.2], [740, 184, 3.6], [756, 266, 3], [19, 232, 3.4], [346, 118, 2.8]];
  const starPaths = sparks.map(([x, y, r]) => star4(x, y, r)).join('');
  const crystals = [[482, 116, 6.5, 12, 31], [382, 238, 7.5, 6, 47]];
  const crystalSvg = crystals.map(([x, y, r, rot, seed]) =>
    `<g stroke="${T.fern}" stroke-width=".95" stroke-linecap="round" opacity="${T.starOp}">${crystalStar(x, y, r, rot, seed)}</g>`
  ).join('');
  const bead = (x, cy, r, tip) =>
    `<path d="M${x} 6V${cy - r}" stroke="${T.garlandWire}" stroke-width=".9" opacity=".85"/>` +
    `<circle cx="${x}" cy="${cy}" r="${r}" fill="url(#q-bead)" stroke="rgba(18,28,51,.28)" stroke-width=".6"/><circle cx="${x - r * 0.32}" cy="${cy - r * 0.34}" r="${fnum(r * 0.3, 1)}" fill="#fff" opacity=".85"/>` +
    `<path d="M${x} ${cy + r}l${tip} ${tip * 1.5}-${tip} ${tip * 1.6}-${tip}-${tip * 1.6}Z" fill="${T.icicleBot}" stroke="${T.icicleEdge}" stroke-width=".4" opacity=".9"/>`;
  const pendants = bead(15, 34, 4.2, 3.2) + bead(344, 26, 3.4, 2.6);
  return `<g class="q-card-ornaments">
<path d="${starPaths}" fill="${T.fern}" opacity=".82"/>
${crystalSvg}
${pendants}
<circle cx="388" cy="154" r="1.1" fill="${T.fern}" opacity=".7"/><circle cx="494" cy="122" r="1.2" fill="${T.fern}" opacity=".7"/><circle cx="378" cy="243" r="1.2" fill="${T.fern}" opacity=".65"/><circle cx="744" cy="188" r="1" fill="${T.fern}" opacity=".7"/>
</g>`;
}

// ---- v9.25 liquid-glass double rim + corner glints ----
function frameMarkup(T) {
  const lt = T.id === 'light';
  const ring = (i, sw, stroke) => `<rect x="${i}" y="${i}" width="${fnum(W - 2 * i, 2)}" height="${fnum(H - 2 * i, 2)}" rx="${fnum(RX - i, 2)}" fill="none" stroke="${stroke}" stroke-width="${sw}"/>`;
  const glint = (d) => `<path d="${d}" fill="none" stroke="${T.rimGlint}" stroke-width="1.6" stroke-linecap="round"/>`;
  const lp = 5.4, r = 24;
  return `<g class="q-frame">
${ring(1, 2, lt ? 'rgba(18,28,51,.34)' : 'url(#q-edge)')}
${ring(2.7, 1, lt ? 'url(#q-edge)' : T.rimInner)}
${ring(4.2, lt ? 0.9 : 0.7, T.rimHair)}
${glint(`M${lp} ${lp + r}Q${lp} ${lp} ${lp + r} ${lp}`)}
${glint(`M${W - lp - r} ${lp}Q${W - lp} ${lp} ${W - lp} ${lp + r}`)}
${glint(`M${W - lp} ${H - lp - r}Q${W - lp} ${H - lp} ${W - lp - r} ${H - lp}`)}
${glint(`M${lp + r} ${H - lp}Q${lp} ${H - lp} ${lp} ${H - lp - r}`)}
<circle cx="30.5" cy="6.2" r="1.2" fill="${T.rimGlint}" opacity=".9"/><circle cx="${W - 30.5}" cy="6.2" r="1.2" fill="${T.rimGlint}" opacity=".9"/>
</g>`;
}

function beamMarkup() {
  return `<g transform="rotate(-16 420 210)"><g class="q-anim q-beam"><rect x="-150" y="-340" width="150" height="680" fill="url(#q-beam)"/></g></g>`;
}

function trayGlintMarkup(T) {
  const { x, y, w, h } = TRAY;
  return `<g clip-path="url(#q-tray-clip)"><g opacity="0" class="q-anim q-tray-glint"><path d="M${x - 58} ${y + h + 8}L${x + 4} ${y - 8}H${x + 24}L${x - 38} ${y + h + 8}Z" fill="${T.trayGlint}" opacity=".2"/></g></g>`;
}

// ---- snowman mascot hugging the top-right frame corner ----
function snowmanMarkup(T) {
  return `<g class="q-anim q-snowman"><g class="q-anim q-pop" style="--d:460ms">
<ellipse cx="806" cy="111" rx="24" ry="5" fill="${T.orbShadow}" opacity=".5"/>
<path d="M783 61Q763 50 745 45M757 48L749 38M764 51L761 62M812 58Q828 61 836 74M830 65L837 54M832 70L822 78" fill="none" stroke="${T.twig}" stroke-width="2.6" stroke-linecap="round"/>
<circle cx="806" cy="88" r="24" fill="url(#q-sm)" stroke="${T.snowmanShade}" stroke-width=".9"/>
<circle cx="801" cy="62" r="18.5" fill="url(#q-sm)" stroke="${T.snowmanShade}" stroke-width=".9"/>
<circle cx="792" cy="37" r="15.5" fill="url(#q-sm)" stroke="${T.snowmanShade}" stroke-width=".9"/>
<path d="M790 73Q795 67 803 66M786 50Q789 46 795 44" fill="none" stroke="${T.plateShine}" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>
<path d="M779 51Q791 58 810 50L811 58Q792 66 778 58Z" fill="${T.scarf}" stroke="${T.scarfDark}" stroke-width=".7"/>
<path d="M806 56Q818 59 823 70L818 83Q814 68 802 63Z" fill="${T.scarf}" stroke="${T.scarfDark}" stroke-width=".7"/>
<path d="M814 74L819 78M817 71L821 75" stroke="${T.scarfDark}" stroke-width="1" stroke-linecap="round"/>
<circle cx="803" cy="71" r="2.1" fill="${T.coal}"/><circle cx="806" cy="81" r="2.4" fill="${T.coal}"/><circle cx="808" cy="92" r="2.7" fill="${T.coal}"/>
<circle cx="787" cy="35" r="1.9" fill="${T.coal}"/><circle cx="796" cy="34" r="1.9" fill="${T.coal}"/><circle cx="786.4" cy="34.3" r=".55" fill="${T.plateShine}"/><circle cx="795.4" cy="33.3" r=".55" fill="${T.plateShine}"/>
<circle cx="784" cy="42" r="3" fill="${T.cheek}"/><circle cx="800" cy="41" r="2.6" fill="${T.cheek}"/>
<path d="M789 39L773 42L789 44Z" fill="${T.carrot}" stroke="${T.scarfDark}" stroke-width=".5"/>
<path d="M783 46Q789 50 796 45" fill="none" stroke="${T.coal}" stroke-width="1.2" stroke-linecap="round"/>
<g transform="rotate(-12 793 25)"><ellipse cx="793" cy="24" rx="18" ry="4.5" fill="${T.coal}"/><path d="M782 23V10Q782 6 786 6H800Q804 6 804 10V23Z" fill="${T.coal}"/><rect x="782" y="17" width="22" height="5" fill="${T.scarf}"/><rect x="790.5" y="17.8" width="5" height="3.4" fill="none" stroke="${T.garland2}" stroke-width="1.2"/><path d="M785.5 9V15" stroke="${T.plateShine}" stroke-width="1.2" stroke-linecap="round" opacity=".35"/></g>
</g></g>`;
}

// ---- New Year decor: garland across the top + hanging baubles (v9.5: shelf & tagline holly removed) ----
const SWAG = { x0: 344, x1: 732, y: 5, sag: 10, n: 7 };
function swagY(x) {
  const t = (x - SWAG.x0) / (SWAG.x1 - SWAG.x0);
  return SWAG.y + 4 * SWAG.sag * t * (1 - t);
}
function decorMarkup(T) {
  const hang = [[502, 77, 0.62, 'gold'], [574, 77, 0.62, 'moroz']];
  const strings = hang.map(([x, cy, k]) => {
    const top = cy - 27 * k + 3;
    return `<path d="M${x} ${fnum(swagY(x), 1)}V${fnum(top + 4, 1)}" stroke="${T.garlandWire}" stroke-width=".9" opacity=".8"/>`;
  }).join('');
  const baubles = hang.map(([x, cy, k, color]) => bauble(T, x, cy, k, { color })).join('');
  return `<!-- New Year decor: top garland + hanging baubles -->
<g class="q-decor">
${garlandSwag(T, SWAG.x0, SWAG.x1, SWAG.y, SWAG.sag, { n: SWAG.n })}
${strings}${baubles}
</g>`;
}

// ---- v2.1 festive toys in the free bottom corners (static, visible on card + hero) ----
function toysMarkup(T) {
  const g1 = T.garland1, g2 = T.garland2, g3 = T.garland3;
  const pine = T.garlandPine, pineHi = T.garlandPineHi, cap = T.garlandCap, sh = T.plateShine;
  const gift = (x, y, k, body, rib) => `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cy="15" rx="18" ry="3.6" fill="${T.orbShadow}" opacity=".5"/><rect x="-14" y="-9" width="28" height="24" rx="2.6" fill="${body}"/><rect x="-16" y="-15" width="32" height="7.4" rx="2.2" fill="${body}"/><path d="M-3-15h6v30h-6z" fill="${rib}"/><path d="M-16-5.4h32v4.4h-32z" fill="${rib}"/><path d="M0-15c-3-9-12-8.4-10.4-2.6C-9.4-14-3-14.6 0-15Zm0 0c3-9 12-8.4 10.4-2.6C9.4-14 3-14.6 0-15Z" fill="${rib}"/><circle cy="-16" r="2.3" fill="${g2}"/><path d="M-11-7v17" stroke="${sh}" stroke-width="1.2" opacity=".3"/></g>`;
  const cane = (x, y, k, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -k : k} ${k})"><path d="M0 20V-8a8 8 0 0 1 16 0v9" fill="none" stroke="${sh}" stroke-width="7.6" opacity=".9"/><path d="M0 20V-8a8 8 0 0 1 16 0v9" fill="none" stroke="${g1}" stroke-width="6.4"/><path d="M0 20V-8a8 8 0 0 1 16 0v9" fill="none" stroke="${sh}" stroke-width="6.4" stroke-dasharray="3 6"/></g>`;
  const holly = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0C-6-2-11-7-11-17-7-15-4-12-2-9-3-13-1-16 0-20 1-16 3-13 2-9 4-12 7-15 11-17 11-7 6-2 0 0Z" fill="${pineHi}"/><circle cx="0" cy="4" r="3.2" fill="${g1}"/><circle cx="-6" cy="3" r="2.8" fill="${g1}"/><circle cx="6" cy="3" r="2.8" fill="${g1}"/><circle cx="-2" cy="3" r=".9" fill="${sh}" opacity=".7"/></g>`;
  const bell = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0-14C7-14 10-6 11 2L14 8H-14L-11 2C-10-6-7-14 0-14Z" fill="${g2}" stroke="${cap}" stroke-width=".8"/><rect x="-15" y="8" width="30" height="4" rx="2" fill="${g2}"/><circle cy="15" r="3" fill="${g1}"/><path d="M-6-8C-8-3-9 2-9 5" stroke="${sh}" stroke-width="1.4" opacity=".55"/><circle cx="-4" cy="-9" r="1" fill="${sh}" opacity=".8"/><path d="M0-14c-3-7-10-7-9.4-1.4C-9-12-4-13 0-14Zm0 0c3-7 10-7 9.4-1.4C9-12 4-13 0-14Z" fill="${g1}"/></g>`;
  const tree = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cy="4" rx="24" ry="4.4" fill="${T.orbShadow}" opacity=".5"/><rect x="-2.4" y="-5" width="4.8" height="9" rx="1" fill="${T.twig}"/><path d="M0-58L19-30Q0-24-19-30Z" fill="${pine}"/><path d="M0-44L16-18Q0-13-16-18Z" fill="${pine}"/><path d="M0-30L13-7Q0-2-13-7Z" fill="${pine}"/><path d="M0-58L15-34Q0-29-15-34Z" fill="${pineHi}" opacity=".28"/><path d="M-17-30Q0-25 17-30" stroke="${sh}" stroke-width="1.6" fill="none" opacity=".85"/><path d="M-14-18Q0-14 14-18" stroke="${sh}" stroke-width="1.4" fill="none" opacity=".8"/><path d="M-11-7Q0-4 11-7" stroke="${sh}" stroke-width="1.2" fill="none" opacity=".75"/><circle cx="-7" cy="-33" r="1.8" fill="${g1}"/><circle cx="6" cy="-26" r="1.8" fill="${g2}"/><circle cx="-4" cy="-16" r="1.7" fill="${g3}"/><circle cx="7" cy="-11" r="1.6" fill="${g1}"/><path d="M0-64l1.6 5 5 1.6-5 1.6-1.6 5-1.6-5-5-1.6 5-1.6Z" fill="${g2}"/></g>`;
  const ball = (x, cy, k, c) => {
    const top = cy - 24 * k;
    return `<path d="M${x} ${fnum(swagY(x), 1)}V${fnum(top, 1)}" stroke="${T.garlandWire}" stroke-width=".9" opacity=".8"/><g transform="translate(${x} ${cy}) scale(${k})"><rect x="-3" y="-20" width="6" height="4" rx="1.2" fill="${g2}"/><circle r="9.5" fill="${c}"/><circle r="9.5" fill="none" stroke="${sh}" stroke-width=".8" opacity=".4"/><ellipse cx="-3.4" cy="-3.6" rx="3" ry="1.6" transform="rotate(-34 -3.4 -3.6)" fill="${sh}" opacity=".65"/><circle cx="-2" cy="-6" r=".8" fill="${sh}" opacity=".9"/></g>`;
  };
  return `<!-- v2.1 toys: gifts, tree, candy canes, bell, holly, hanging baubles -->
<g class="q-toys">
${cane(24, 270, .85, false)}${gift(29, 291, .9, g1, g2)}${holly(14, 313, .62)}
${tree(406, 326, .92)}${gift(365, 320, .66, g3, g1)}
${bell(774, 310, .72)}${gift(807, 316, .82, g1, g2)}
${ball(350, 54, .85, g2)}${ball(726, 50, .8, g3)}
</g>`;
}

// ---- full hero / README card ----
function buildHero(T, mode) {
  const full = mode === 'full';
  const vbH = full ? H : SPLIT;
  const clipEl = full
    ? `<rect x="0" y="0" width="${W}" height="${H}" rx="${RX}"/>`
    : `<path d="M${RX} 0H${W - RX}A${RX} ${RX} 0 0 1 ${W} ${RX}V${SPLIT}H0V${RX}A${RX} ${RX} 0 0 1 ${RX} 0Z"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${vbH}" viewBox="0 0 ${W} ${vbH}" role="img" aria-labelledby="q-title q-desc">
<title id="q-title">Qbert — Full-stack developer. Any whim — for the right price.</title>
<desc id="q-desc">New Year frozen-window banner: frosted frame, aurora ribbons, snowman hugging the top-right corner, Qbert on a liquid-glass plate with Santa hat and glowing garland, FULL-STACK DEVELOPER, typed tagline, NixOS line, avatar, floating glass logo orbs and dock with C#, Rust, C++, Python, Java.</desc>
<defs>
<clipPath id="q-card">${clipEl}</clipPath>
${heroDefs(T)}
</defs>
<g clip-path="url(#q-card)">
<g class="q-anim q-scene">
${bgBase(T)}
<g class="q-anim q-aurora"><ellipse cx="600" cy="150" rx="300" ry="168" fill="url(#q-glow-g)"/></g>
${bgExtras(T)}
${bgDetails(T)}
<g fill="${T.facet}"><path d="M420 0L640 0L840 190L840 250Z"/><path d="M0 210L150 0L210 0L0 290Z"/><path d="M520 336L840 96L840 130L560 336Z"/></g>
<rect x="0" y="0" width="${W}" height="96" fill="url(#q-frost-top)"/>
<circle cx="0" cy="0" r="176" fill="url(#q-frost-corner)"/>
<circle cx="${W}" cy="0" r="188" fill="url(#q-frost-corner)"/>
${edgeHaze(T)}
${frostBottomBloom(T)}
${snowNodes(T)}
${twinklesMarkup(T)}
<g class="q-anim q-freeze">
${freezeVeil(T)}
${frostDust(T)}
${frostLayerList(T).map((l) => l.svg).join('')}
${iceDust(T)}
</g>
${snowCap(T)}
${outerIcicles(T)}
${cardOrnaments(T)}
${copyMarkup(T)}
${avatarMarkup(T)}
${decorMarkup(T)}
${toysMarkup(T)}
<g class="q-anim q-pop" style="--d:620ms">${orbsMarkup(T)}</g>
${full ? traySvg(T) + controlsMarkup(T, true) + trayGlintMarkup(T) : ''}
<g class="q-anim q-spec-op" clip-path="url(#q-spec-clip)"><g class="q-anim q-spec"><rect x="0" y="0" width="160" height="2" fill="url(#q-spec-g)"/></g></g>
${beamMarkup()}
</g>
</g>
${frameMarkup(T)}
${snowmanMarkup(T)}
</svg>
`;
}

// ---- README strip tiles (static crops of the same 840×420 artwork) ----
const TILES = [
  { name: 'bg-a', x0: 0, x1: 53, kind: 'bg', mobileW: 24.16 },
  { name: 'projects', x0: 53, x1: 229, kind: 'btnProjects', mobileW: 80.23 },
  { name: 'contact', x0: 229, x1: 359, kind: 'btnContact', mobileW: 59.28 },
  { name: 'csharp', x0: 359, x1: 438, kind: 'chip', chip: 'csharp', mobileW: 36 },
  { name: 'rust', x0: 438, x1: 522, kind: 'chip', chip: 'rust', mobileW: 38.3 },
  { name: 'cpp', x0: 522, x1: 600, kind: 'chip', chip: 'cpp', mobileW: 35.57 },
  { name: 'python', x0: 600, x1: 702, kind: 'chip', chip: 'python', mobileW: 46.49 },
  { name: 'java', x0: 702, x1: 811, kind: 'chip', chip: 'java', mobileW: 49.71 },
  { name: 'bg-b', x0: 811, x1: 840, kind: 'bg', mobileW: 13.2 }
];
// integer percent widths ×100 that sum to exactly 10000 (basis points)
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
  if (x0 === 0) return `<path d="M0 ${SPLIT}H${x1}V${H}H${RX}A${RX} ${RX} 0 0 1 0 ${H - RX}Z"/>`;
  if (x1 === W) return `<path d="M${x0} ${SPLIT}H${W}V${H - RX}A${RX} ${RX} 0 0 1 ${W - RX} ${H}H${x0}Z"/>`;
  return `<rect x="${x0}" y="${SPLIT}" width="${x1 - x0}" height="${STRIP_H}"/>`;
}

// dense snow inside the README strip tiles (coordinates are the bottom 84 px of the hero grid)
const STRIP_SNOW = (() => {
  const rng = mulberry32(7713);
  const out = [];
  // 40 crystal flakes across 0..840
  for (let i = 0; i < 40; i++) {
    const x = 8 + rng() * 824;
    const size = [8, 10, 12, 14, 16][Math.floor(rng() * 5)];
    const y = 344 + rng() * 68;
    const d = (6 + rng() * 7).toFixed(1);
    const dl = (-rng() * 12).toFixed(1);
    const layer = size <= 8 ? 'far' : size <= 12 ? 'mid' : 'near';
    out.push({ x, y, size, d, dl, layer, crystal: true });
  }
  // 56 soft round snow dots
  for (let i = 0; i < 56; i++) {
    const x = 4 + rng() * 832;
    const r = [0.8, 1.1, 1.4, 1.8, 2.2][Math.floor(rng() * 5)];
    const y = 342 + rng() * 74;
    const d = (5 + rng() * 8).toFixed(1);
    const dl = (-rng() * 12).toFixed(1);
    const layer = r <= 1.1 ? 'far' : r <= 1.8 ? 'mid' : 'near';
    out.push({ x, y, size: r, d, dl, layer, crystal: false });
  }
  return out;
})();
const stripSnowCss = (mobileW = 388) => `.q-strip-fall{animation:q-strip-fall var(--fd,9s) linear infinite;animation-delay:var(--dl,0s)}
@keyframes q-strip-fall{from{transform:translateY(-32px)}to{transform:translateY(104px)}}
@media (prefers-reduced-motion:reduce){.q-anim{animation:none !important}}
@media (max-width:${mobileW}px){.q-anim{animation-duration:0s!important;animation-delay:0s!important;animation-iteration-count:1!important;animation-fill-mode:none!important}}`;
function stripSnow(T, tile) {
  const colors = { far: T.flakeFar, mid: T.flakeMid, near: T.flakeNear };
  const op = { far: 0.46, mid: 0.68, near: 0.9 };
  return STRIP_SNOW.filter((f) => f.x >= tile.x0 - 10 && f.x <= tile.x1 + 10).map((f) => {
    const inner = f.crystal
      ? `<use href="#q-flake" x="${-f.size / 2}" y="${-f.size / 2}" width="${f.size}" height="${f.size}" color="${colors[f.layer]}" opacity="${op[f.layer]}"/>`
      : `<circle r="${f.size}" fill="${colors[f.layer]}" opacity="${op[f.layer] * 0.85}"/>`;
    return `<g transform="translate(${f.x.toFixed(1)} ${f.y.toFixed(1)})"><g class="q-anim q-strip-fall" style="--fd:${f.d}s;--dl:${f.dl}s">${inner}</g></g>`;
  }).join('');
}

function buildStripTile(T, tile, label) {
  const w = tile.x1 - tile.x0;
  const keys = tile.kind === 'btnProjects' ? ['btnProjects'] : tile.kind === 'btnContact' ? ['btnContact'] : tile.kind === 'chip' ? [CHIPS.find((c) => c.name === tile.chip).key] : [];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${STRIP_H}" viewBox="${tile.x0} ${SPLIT} ${w} ${STRIP_H}" role="img"${label ? ` aria-label="${esc(label)}"` : ' aria-hidden="true"'}>
<defs>
<clipPath id="q-tile">${tileClip(tile)}</clipPath>
${bgDefs(T)}
${keys.length ? keys.map((k) => glyphDefsFor([k])).join('') : ''}
${tile.kind === 'chip' ? iconDefs([tile.chip]) + chipDefs(T) : ''}
${miniFlake()}
${tile.kind !== 'bg' ? controlDefs(T) : ''}
<style><![CDATA[${tile.kind !== 'bg' ? controlCss(tile.mobileW) : ''}${stripSnowCss(tile.mobileW)}]]></style>
</defs>
<g clip-path="url(#q-tile)">
${bgStrip(T, tile.x0, tile.x1)}
${traySvg(T)}
${tile.kind !== 'bg' ? controlTile(T, tile) : ''}
<g id="q-strip-snow">${stripSnow(T, tile)}</g>
${frameMarkup(T)}
</g>
</svg>
`;
}

// ---- README block ----
const ALT_CARD = 'Qbert — Full-stack developer. Any whim — for the right price.';
const README_VER = '-v102';
const CARD_VER = '-v107';  // cache-bust: v9.27 calibrated mobile width threshold (388px) — desktop unaffected
function readmeImg(name, widthAttr, alt, ver = README_VER) {
  return `<picture><source media="(prefers-color-scheme: light)" srcset="assets/${name}-light${ver}.svg"><img src="assets/${name}-dark${ver}.svg" width="${widthAttr}" align="top"${alt ? ` alt="${alt}"` : ' alt=""'}></picture>`;
}
function buildReadmeBlock() {
  const card = `<a href="${esc(HREF.projects)}">${readmeImg('hero-card', '100%', ALT_CARD, CARD_VER)}</a>`;
  const tiles = TILES.map((tile, i) => {
    const label = tile.kind === 'btnProjects' ? 'View projects' : tile.kind === 'btnContact' ? 'Contact Qbert' : tile.kind === 'chip' ? CHIPS.find((c) => c.name === tile.chip).label : '';
    const img = readmeImg(`strip-${tile.name}`, bpToPct(TILE_BP[i]), label);
    const href = tile.kind === 'btnProjects' ? HREF.projects : tile.kind === 'btnContact' ? HREF.contact : tile.kind === 'chip' ? HREF.chip(CHIPS.find((c) => c.name === tile.chip).lang) : '';
    return href ? `<a href="${esc(href)}">${img}</a>` : img;
  }).join('');
  return `<div align="center">
${card}<br>${tiles}
</div>`;
}

// ---- write everything ----
for (const key of ['dark', 'light']) {
  const T = THEMES[key];
  for (const [name, mode] of [['hero', 'full'], ['hero-card', 'card']]) {
    const svg = compact(buildHero(T, mode));
    const suffix = name === 'hero-card' ? CARD_VER : '';
    writeFileSync(`${ROOT}assets/${name}-${key}${suffix}.svg`, svg);
    console.log(`${name}-${key}${suffix}.svg`, Buffer.byteLength(svg));
  }
  for (const tile of TILES) {
    const label = tile.kind === 'btnProjects' ? 'View projects' : tile.kind === 'btnContact' ? 'Contact Qbert' : tile.kind === 'chip' ? CHIPS.find((c) => c.name === tile.chip).label : '';
    const svg = compact(buildStripTile(T, tile, label));
    writeFileSync(`${ROOT}assets/strip-${tile.name}-${key}${README_VER}.svg`, svg);
  }
}
// drop obsolete v5 pill assets, unversioned README banner files and stale strips
const keep = new Set(TILES.flatMap((t) => [`strip-${t.name}-dark${README_VER}.svg`, `strip-${t.name}-light${README_VER}.svg`]));
for (const f of readdirSync(`${ROOT}assets`)) {
  if (/^pill-.*\.svg$/.test(f) || /^strip-.*\.svg$/.test(f) && !keep.has(f) || /^hero-card-.*\.svg$/.test(f) && !f.includes(CARD_VER)) unlinkSync(`${ROOT}assets/${f}`);
}
const block = buildReadmeBlock();
writeFileSync(`${ROOT}data/readme-banner.html`, block + '\n');
console.log('readme block chars', block.length, 'tile widths bp', TILE_BP.join(','));
