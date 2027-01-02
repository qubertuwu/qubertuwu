// Scene pieces: backdrop, liquid-glass window, metric tiles, calendar, language bar, header, snow scatter.
// Design iteration v4: adds CSS-only motion (sheens, drifting snow, swaying ornaments, halos, breathing
// glass edges, bar shimmer, today pulse, falling crystals), extra micro details, and the flat <a> hit layer.
import { n, fern, fernSvg, sparkle } from './util.mjs';
import { L, colCX, rowY } from './layout.mjs';
import { snowCap, icicle, snowPillow, drift, garland, clusterLeft, clusterRight, edgeOrnaments, SWAG_BULBS, SWAG_BULB_COLS, swagPt } from './decor.mjs';
import { v4Decor, v4Snow } from './v4.mjs';
import { hitLayer } from './hits.mjs';

export const OUT_FLAKES = [
  // top strip (outside the window frame)
  [22, 9, 3.4, 'f', 0.9], [40, 16, 1.5, 'd', 0.65], [56, 7, 1.8, 'F', 0.75], [74, 14, 2.6, 'f', 0.75], [92, 6, 1.1, 'd', 0.55],
  [110, 17, 1.6, 'd', 0.65], [128, 8, 3.0, 'f', 0.8], [146, 15, 1.2, 'd', 0.55], [166, 5, 1.8, 'F', 0.7], [186, 13, 2.4, 'd', 0.65],
  [206, 7, 3.2, 'f', 0.8], [228, 16, 1.4, 'd', 0.6], [246, 6, 2.0, 'd', 0.6], [268, 13, 2.8, 's', 0.85], [290, 8, 1.6, 'd', 0.6],
  [308, 17, 3.2, 'f', 0.8], [330, 5, 2.2, 'F', 0.7], [352, 14, 1.4, 'd', 0.6], [374, 8, 2.8, 'f', 0.8], [398, 15, 1.5, 'd', 0.6],
  [420, 6, 3.4, 'f', 0.85], [442, 13, 1.2, 'd', 0.55], [464, 8, 2.4, 'd', 0.65], [486, 17, 1.6, 'd', 0.6], [506, 6, 3.0, 's', 0.85],
  [528, 14, 2.2, 'd', 0.65], [548, 7, 1.8, 'F', 0.75], [570, 15, 1.4, 'd', 0.55], [592, 8, 3.0, 'f', 0.8], [614, 16, 1.6, 'd', 0.6],
  [636, 6, 2.4, 'd', 0.65], [656, 13, 3.2, 'f', 0.85], [678, 7, 1.4, 'd', 0.55], [700, 15, 2.4, 'F', 0.75], [720, 8, 1.6, 'd', 0.6],
  [742, 16, 2.8, 'f', 0.8], [762, 6, 1.4, 'd', 0.55], [784, 13, 3.4, 'f', 0.85], [806, 7, 1.8, 'd', 0.6], [824, 16, 2.6, 's', 0.85],
  // left / right strips (outside the window frame)
  [9, 54, 2.4, 'd', 0.7], [15, 96, 3.4, 'f', 0.82], [7, 140, 2.0, 'F', 0.7], [16, 188, 1.6, 'd', 0.6], [8, 236, 2.2, 'd', 0.7],
  [15, 292, 3.4, 'f', 0.82], [7, 346, 1.8, 'd', 0.6], [14, 400, 2.6, 'F', 0.75], [9, 436, 2.0, 'd', 0.65],
  [831, 48, 2.2, 'd', 0.7], [824, 98, 3.2, 'f', 0.82], [833, 150, 2.0, 'F', 0.7], [823, 204, 1.6, 'd', 0.6], [832, 256, 2.4, 'd', 0.7],
  [825, 312, 3.2, 'f', 0.82], [833, 362, 1.8, 'd', 0.6], [824, 414, 2.6, 'F', 0.75], [831, 442, 2.0, 'd', 0.65],
];
export const IN_FLAKES = [
  // left margin inside the window (window x=33, content starts x=57)
  [42, 74, 2.6, 'f', 0.5], [50, 100, 1.6, 'd', 0.45], [44, 128, 3.2, 'F', 0.42], [51, 160, 2.0, 'd', 0.45], [43, 194, 2.8, 'f', 0.42],
  [49, 226, 1.8, 'd', 0.4], [44, 264, 3.2, 'f', 0.42], [51, 298, 2.1, 'd', 0.45], [44, 332, 2.6, 'F', 0.4], [50, 366, 1.8, 'd', 0.4], [45, 404, 2.8, 's', 0.85],
  // right margin inside the window (content ends x=783, window ends x=807)
  [797, 76, 2.6, 'f', 0.5], [790, 104, 1.8, 'd', 0.45], [798, 136, 3.2, 'F', 0.42], [791, 178, 2.2, 'd', 0.45], [797, 218, 2.8, 'f', 0.42],
  [790, 256, 1.8, 'd', 0.4], [798, 296, 3.2, 'f', 0.42], [791, 332, 2.2, 'd', 0.45], [799, 370, 2.6, 'F', 0.4], [792, 404, 1.8, 'd', 0.4], [797, 428, 2.6, 's', 0.8],
  // vertical gap between metric tiles and calendar (x 413..427)
  [418.5, 136, 1.8, 'd', 0.4], [420, 166, 2.4, 'f', 0.42], [418.5, 200, 1.6, 'd', 0.38], [421, 232, 2.2, 'F', 0.4], [419, 266, 1.8, 'd', 0.4], [420.5, 300, 2.4, 'f', 0.4], [419, 330, 1.6, 'd', 0.38],
  // horizontal gap between the two metric rows (y 224..236)
  [72, 230.2, 1.8, 'd', 0.42], [118, 229.4, 2.4, 'f', 0.4], [164, 230.8, 1.6, 'd', 0.4], [214, 229.8, 2.2, 'F', 0.38], [262, 230.4, 1.8, 'd', 0.4], [310, 229.4, 2.4, 'f', 0.4], [358, 230.2, 1.6, 'd', 0.38], [392, 230.3, 2.0, 's', 0.8],
  // gap between the title and the garland
  [424.5, 68, 1.8, 'd', 0.42], [422.5, 88, 2.4, 'f', 0.4], [425, 108, 1.6, 'd', 0.4],
  // thin band below the legend (text ends ~y=417, window bottom 442)
  [150, 429.5, 1.6, 'd', 0.4], [346, 431.2, 1.8, 'f', 0.38], [470, 429, 1.5, 'd', 0.4], [650, 430.4, 1.8, 'f', 0.38], [720, 429.2, 1.4, 'd', 0.4],
];
// [x, y, r, tint, opacity] tint: gold | ice | snow
export const SPARKS = [
  [424.5, 70, 4.2, 'gold', 0.95], [45, 128, 2.8, 'ice', 0.85], [796, 66, 3.0, 'ice', 0.85], [799, 286, 2.6, 'snow', 0.8], [44, 318, 2.6, 'snow', 0.8],
  [640, 431, 3.0, 'gold', 0.9], [160, 430, 2.6, 'ice', 0.85], [300, 431, 2.2, 'gold', 0.75], [500, 431, 2.4, 'ice', 0.75], [793, 354, 2.8, 'ice', 0.8],
  [44, 352, 2.2, 'gold', 0.8], [300, 21, 2.6, 'snow', 0.9], [500, 19, 2.2, 'snow', 0.85], [680, 23, 2.4, 'snow', 0.9], [110, 20, 2.2, 'ice', 0.85],
  [252, 23, 2.0, 'ice', 0.8], [772, 22, 2.2, 'gold', 0.85], [15, 72, 2.4, 'gold', 0.8], [821, 292, 2.4, 'gold', 0.8],
  [452, 24, 2.2, 'snow', 0.85], [610, 22, 2.0, 'gold', 0.85], [738, 24, 2.2, 'ice', 0.85], [790, 28, 2.0, 'snow', 0.8], [431, 57, 2.2, 'gold', 0.9],
  [421, 118, 2.0, 'ice', 0.85], [790, 112, 2.2, 'ice', 0.85], [789, 240, 2.0, 'gold', 0.8], [422, 342, 2.0, 'ice', 0.8], [413, 302, 1.8, 'snow', 0.8],
  [40, 166, 2.2, 'snow', 0.8], [797, 162, 2.2, 'gold', 0.8], [40, 252, 1.8, 'ice', 0.8], [797, 338, 2.0, 'ice', 0.8], [140, 432.5, 2.0, 'ice', 0.8],
  [756, 432.6, 1.8, 'gold', 0.8], [224, 230.5, 1.8, 'snow', 0.8], [413, 229, 1.8, 'ice', 0.8],
];

const REFL = ['qa-reflWarm', 'qa-reflRed', 'qa-reflCyan', 'qa-reflGreen'];

export function flakeItem(T, x, y, r, type, op, anim, dl) {
  const col = type === 'f' || type === 'F' ? T.flake : T.dot;
  const tr = `translate(${n(x)} ${n(y)})`;
  const href = type === 'f' ? 'qa-flk' : type === 'F' ? 'qa-flk2' : type === 's' ? 'qa-spark' : '';
  const col2 = type === 's' ? T.sparkGold : col;
  if (type === 'd') {
    if (!anim || !dl) return `<circle data-qa="flake" cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${col}" opacity="${op}"/>`;
    return `<g data-qa="flake" transform="${tr}" opacity="${op}"><circle class="qa-fl" style="--dl:${dl}" r="${n(r)}" fill="${col}"/></g>`;
  }
  const core = `<use href="#${href}" transform="scale(${n(type === 's' ? r : r / 5)})" color="${col2}"/>`;
  if (!anim || !dl) return `<use data-qa="flake" href="#${href}" transform="${tr} scale(${n(type === 's' ? r : r / 5)})" color="${col2}" opacity="${op}"/>`;
  return `<g data-qa="flake" transform="${tr}" opacity="${op}"><g class="qa-fl" style="--dl:${dl}">${core}</g></g>`;
}

// Glass helpers: a spherical bubble and a teardrop condensation droplet.
function bubble(x, y, r, op = 1) {
  return `<g opacity="${op}"><circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="url(#qa-bubbleG)"/><circle cx="${n(x - r * 0.34)}" cy="${n(y - r * 0.36)}" r="${n(Math.max(0.6, r * 0.28))}" fill="rgba(255,255,255,.92)"/><path d="M${n(x + r * 0.52)} ${n(y + r * 0.16)}A${n(r * 0.62)} ${n(r * 0.62)} 0 0 1 ${n(x + r * 0.04)} ${n(y + r * 0.62)}" fill="none" stroke="rgba(255,255,255,.58)" stroke-width="${n(Math.max(0.5, r * 0.14))}" stroke-linecap="round"/></g>`;
}
function drop(T, x, y, s, rot = 0) {
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${rot}) scale(${s})"><path d="M0 0C1.6 2.2 3 4.4 3 6.4A3 3 0 1 1-3 6.4C-3 4.4-1.6 2.2 0 0Z" fill="${T.dropFill}" stroke="${T.dropEdge}" stroke-width=".6"/><circle cx="-1" cy="5.4" r=".9" fill="rgba(255,255,255,.86)"/></g>`;
}

function garlandReflections(T, yFixed, id) {
  let g = `<g id="${id}">`;
  SWAG_BULBS.forEach((t, i) => {
    const [bx, by] = swagPt(t);
    const cy = yFixed != null ? yFixed : by + 22;
    g += `<ellipse cx="${n(bx)}" cy="${n(cy)}" rx="${yFixed != null ? 24 : 25}" ry="${yFixed != null ? 9 : 12}" fill="url(#${REFL[SWAG_BULB_COLS[i]]})" opacity="${yFixed != null ? 0.72 : 0.82}"/>`;
  });
  g += '</g>';
  return g;
}

export function backdrop(T, anim) {
  let g = '<g id="qa-backdrop">';
  g += '<rect width="840" height="480" fill="url(#qa-bg)"/>';
  g += `<ellipse cx="70" cy="-10" rx="380" ry="190" fill="url(#qa-aur1)"${anim ? ' class="qa-aur"' : ''}/>`;
  g += `<ellipse cx="790" cy="-20" rx="310" ry="170" fill="url(#qa-aur2)"${anim ? ' class="qa-aur" style="animation-delay:-6s"' : ''}/>`;
  g += '<ellipse cx="820" cy="480" rx="330" ry="190" fill="url(#qa-warm)"/>';
  g += '<ellipse cx="40" cy="480" rx="260" ry="150" fill="url(#qa-cool)"/>';
  g += `<path d="M-40 120 C90 40 230 70 380 -20 L450 -20 C300 96 140 120 -40 190 Z" fill="${T.dark ? 'rgba(76,195,242,.10)' : 'rgba(255,255,255,.28)'}"/>`;
  g += `<path d="M420 -30 C560 40 690 30 880 -40 L880 10 C720 90 560 96 360 -10 Z" fill="${T.dark ? 'rgba(165,228,255,.07)' : 'rgba(255,255,255,.22)'}"/>`;
  // frosty corner air
  for (const [fx, fy] of [[22, 18], [818, 18], [22, 462], [818, 462]]) {
    g += `<ellipse cx="${fx}" cy="${fy}" rx="150" ry="104" fill="url(#qa-frost)" opacity=".6"/>`;
  }
  g += '</g>';
  return g;
}

export function outerFlakes(T, anim) {
  let g = '<g id="qa-outer-flakes">';
  OUT_FLAKES.forEach(([x, y, r, type, op], i) => {
    const dl = anim && i % 4 === 0 ? `-${n(i * 0.65, 1)}s` : '';
    g += flakeItem(T, x, y, r, type, op, anim, dl);
  });
  g += '</g>';
  return g;
}

export function outerFerns(T) {
  const fo = T.fernOut;
  let g = '<g id="qa-outer-ferns">';
  for (const [x, y, a, len, seed] of [[8, 62, -22, 50, 11], [832, 60, 202, 50, 23], [8, 444, -58, 44, 31], [832, 442, 238, 44, 47], [14, 34, -46, 34, 71], [826, 33, 226, 34, 83]]) {
    g += fernSvg(fern(x, y, a, len, seed), fo.c, fo.w * 1.05, fo.op);
  }
  g += '</g>';
  return g;
}

// v7: icicles hanging from the card's OUTER top edge (Projects-style frozen rim), full width.
// Tops start at y=1.2 so they tuck under the double card rim; the rounded card clip trims the
// corner-most ones naturally along the r30 arc.
export function cardIcicles(T) {
  let g = '<g id="qa-card-icicles">';
  const lens = [12, 6, 8.5, 5, 15, 7, 5.5, 10.5, 6.5, 13, 7.5, 5, 9, 6, 14, 7, 5.5, 11, 6.5, 8, 5, 12.5, 7, 5.5, 9.5, 6, 13.5, 7.5, 5, 10, 6.5, 8.5, 5.5, 12];
  for (let i = 0; i < lens.length; i++) {
    const x = 24 + i * 24;
    const len = lens[i];
    const w = 1.7 + (len / 15) * 1.5;
    const yb = 1.2 + len;
    g += `<path data-qa="icicle" d="M${n(x - w)} 1.2H${n(x + w)}L${n(x + w * 0.25)} ${n(yb)}Q${n(x)} ${n(yb + 2)} ${n(x - w * 0.25)} ${n(yb)}Z" fill="url(#qa-icicle)" stroke="${T.icicleEdge}" stroke-width=".55"/>`;
  }
  g += '</g>';
  return g;
}
export function innerFerns(T) {
  const fi = T.fernIn;
  let g = '';
  for (const [x, y, a, len, seed] of [[44, 84, -24, 54, 5], [796, 82, 204, 52, 17], [44, 392, -48, 42, 29], [797, 402, 232, 40, 41], [43, 58, 28, 32, 61], [796, 356, 152, 34, 67]]) {
    g += fernSvg(fern(x, y, a, len, seed), fi.c, fi.w, fi.op);
  }
  return g;
}

export function windowGlass(T, anim) {
  const { x, y, w, h, r } = L.WIN;
  let g = '';
  g += `<rect x="${x + 4}" y="${y + 8}" width="${w}" height="${h}" rx="${r}" fill="${T.winShadow}"/>`;
  g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="url(#qa-winFill)"/>`;
  g += `<g clip-path="url(#qa-winclip)">`;
  g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#qa-winGlow1)"/>`;
  g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#qa-winGlow2)"/>`;
  g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#qa-winWarm)"/>`;
  // glass thickness: deep top shade, icy bottom bounce
  g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#qa-winTopShade)"/>`;
  g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#qa-winBotGlow)"/>`;
  // diagonal glossy sheens
  g += `<path d="M58 ${y - 12} H212 L48 ${y + h + 12} H-106 Z" fill="url(#qa-sheenDiag)"/>`;
  g += `<path d="M256 ${y - 12} H278 L116 ${y + h + 12} H94 Z" fill="${T.dark ? 'rgba(242,251,255,.06)' : 'rgba(255,255,255,.36)'}"/>`;
  g += `<path d="M694 ${y - 12} H784 L622 ${y + h + 12} H532 Z" fill="${T.dark ? 'rgba(242,251,255,.045)' : 'rgba(255,255,255,.24)'}"/>`;
  g += `<path d="M482 ${y - 12} H496 L334 ${y + h + 12} H320 Z" fill="url(#qa-glossDiag)" opacity=".55"/>`;
  if (anim) g += `<rect class="qa-sheen" x="${x - 160}" y="${y}" width="140" height="${h}" fill="url(#qa-sheenBand)"/>`;
  // caustic light reflections of the garland lamps on the window glass
  g += garlandReflections(T, null, 'qa-garland-refl-win');
  // corner frost glows
  for (const [fx, fy, rx, ry] of [[x + 44, y + 38, 150, 100], [x + w - 42, y + 44, 140, 96], [x + 40, y + h - 34, 140, 94], [x + w - 38, y + h - 36, 136, 92]]) {
    g += `<ellipse cx="${fx}" cy="${fy}" rx="${rx}" ry="${ry}" fill="url(#qa-frost)"/>`;
  }
  g += innerFerns(T);
  // inner bottom shadow (thick glass base)
  g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#qa-innerShade)" opacity=".9"/>`;
  // condensation: bubbles + droplets on the window glass (margins / gaps only)
  for (const [bx, by, br, bo] of [[44, 132, 3.4, 1], [48, 300, 2.4, 0.9], [45, 372, 2.4, 0.9], [47, 210, 2.0, 0.85], [795, 114, 3.0, 0.95], [793, 350, 3.8, 0.95], [798, 228, 2.2, 0.85], [794, 400, 2.0, 0.85], [792, 146, 1.8, 0.8], [420, 232, 2.0, 0.85], [421, 185, 1.8, 0.82], [421, 276, 2.4, 0.85], [420, 122, 1.7, 0.8], [418, 340, 1.8, 0.82], [229, 230.6, 2.0, 0.85], [388, 230.4, 1.8, 0.8], [160, 231, 1.8, 0.82], [95, 431, 1.7, 0.8], [724, 432, 1.7, 0.8]]) g += bubble(bx, by, br, bo);
  for (const [dx, dy, ds, dr] of [[41, 184, 1.0, -8], [49, 258, 0.85, 4], [43, 122, 0.75, -5], [44, 342, 0.72, 0], [42, 410, 0.8, 2], [796, 170, 1.0, 6], [790, 318, 0.85, -4], [795, 282, 0.8, 4], [794, 390, 0.72, 5], [421, 152, 0.75, 0], [420, 316, 0.8, 0], [420, 296, 0.7, 3], [420, 118, 0.7, -3], [212, 230.8, 0.8, -3], [350, 230.5, 0.7, 4]]) g += drop(T, dx, dy, ds, dr);
  g += '</g>';
  // bottom + side ice rims
  g += `<path d="M${x + w - 3} ${y + 140} V${y + h - r + 2} A${r - 2.8} ${r - 2.8} 0 0 1 ${x + w - r + 2} ${y + h - 3} H${x + 420}" fill="none" stroke="${T.winRimBottom}" stroke-width="1.8" stroke-linecap="round" opacity="${T.winRimBottomOp}"/>`;
  g += `<path d="M${x + 3} ${y + 200} V${y + h - r + 2} A${r - 2.8} ${r - 2.8} 0 0 0 ${x + r - 2} ${y + h - 3} H${x + 150}" fill="none" stroke="${T.winRimBottom}" stroke-width="1.6" stroke-linecap="round" opacity="${T.winRimBottomOp * 0.75}"/>`;
  // bright gradient rim + specular edges (v7: stronger liquid-glass edge, like the Projects cards)
  g += `<rect x="${x + 1.2}" y="${y + 1.2}" width="${w - 2.4}" height="${h - 2.4}" rx="${r - 1.2}" fill="none" stroke="url(#qa-rimG)" stroke-width="2.6"/>`;
  g += `<path d="M${x + 4.2} ${y + 72} V${y + 146}" stroke="${T.winSpecHi}" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>`;
  g += `<path d="M${x + w - 4.2} ${y + 168} V${y + 292}" stroke="${T.winSpecHi}" stroke-width="1.5" stroke-linecap="round" opacity=".62"/>`;
  // v7: bright corner arcs where the snow cap does not cover the glass edge
  g += `<path d="M${x + 3.4} ${y + 66} V${y + r} A${r} ${r} 0 0 1 ${x + r} ${y + 3.4}" fill="none" stroke="${T.winSpecHi}" stroke-width="2" stroke-linecap="round" opacity=".85"/>`;
  g += `<path d="M${x + w - 3.4} ${y + 66} V${y + r} A${r} ${r} 0 0 0 ${x + w - r} ${y + 3.4}" fill="none" stroke="${T.winSpecHi}" stroke-width="1.8" stroke-linecap="round" opacity=".66"/>`;
  g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="none" stroke="url(#qa-winStroke)" stroke-width="1.8"/>`;
  g += `<rect x="${x + 1.6}" y="${y + 1.6}" width="${w - 3.2}" height="${h - 3.2}" rx="${r - 1.6}" fill="none" stroke="${T.dark ? 'rgba(6,11,24,.35)' : 'rgba(18,80,130,.16)'}" stroke-width="1"/>`;
  g += `<rect x="${x + 3.4}" y="${y + 3.4}" width="${w - 6.8}" height="${h - 6.8}" rx="${r - 3.4}" fill="none" stroke="${T.glassEdge}" stroke-width="1.1" opacity=".95"/>`;
  g += `<rect x="${x + 6.4}" y="${y + 6.4}" width="${w - 12.8}" height="${h - 12.8}" rx="${r - 6.4}" fill="none" stroke="${T.glassEdge}" stroke-width=".8" opacity=".45"/>`;
  if (anim) g += `<rect class="qa-breath" x="${x + 2.6}" y="${y + 2.6}" width="${w - 5.2}" height="${h - 5.2}" rx="${r - 2.6}" fill="none" stroke="${T.tileHi}" stroke-width="1.15"/>`;
  return g;
}

export function windowCap(T) {
  const { x, y, w, r } = L.WIN;
  let g = snowCap(T, x, y - 1.5, w, r, { t: 17, amp: 4.1, waves: 17, hang: 27 }, 'window');
  for (const [ix, iy, len, ww] of [[50, 49.0, 11, 3.4], [96, 49.6, 6, 2.5], [146, 48.8, 9, 3.0], [196, 49.6, 5.5, 2.4], [248, 48.8, 10, 3.0], [300, 49.6, 6, 2.4], [352, 48.8, 8, 2.6], [404, 49.6, 5, 2.2], [458, 48.8, 11, 3.0], [508, 49.6, 6, 2.4], [562, 48.8, 9, 2.8], [612, 49.6, 5.5, 2.3], [666, 48.8, 12, 3.1], [714, 49.6, 7, 2.6], [759, 48.8, 9, 2.8], [792, 49.6, 5.5, 2.3]]) {
    g += icicle(T, ix, iy, len, ww);
  }
  // v4/v5: extra short icicles between the long ones + melt drops under a few tips
  for (const [ix, iy, len, ww] of [[70, 49.1, 4.2, 1.8], [120, 49.4, 4.8, 1.9], [171, 49.3, 4.4, 1.8], [223, 49.4, 4.0, 1.7], [274, 49.2, 4.6, 1.8], [377, 49.4, 4.2, 1.7], [431, 49.2, 4.8, 1.9], [481, 49.4, 4.4, 1.8], [535, 49.2, 4.2, 1.7], [587, 49.4, 5.0, 1.9], [638, 49.3, 4.4, 1.8], [691, 49.4, 4.0, 1.7]]) {
    g += icicle(T, ix, iy, len, ww);
  }
  for (const [dx, dy, rr] of [[50, 61.8, 1.25], [146, 59.6, 1.15], [248, 60.6, 1.2], [458, 61.6, 1.2], [562, 59.6, 1.05], [666, 62.6, 1.25], [759, 59.6, 1.05], [96, 57.2, 0.95], [300, 57.4, 0.95]]) {
    g += `<circle data-qa="meltdrop" cx="${dx}" cy="${n(dy)}" r="${rr}" fill="url(#qa-crystal)" stroke="${T.icicleEdge}" stroke-width=".35" opacity=".9"/>`;
  }
  return g;
}

// ---------------------------------------------------------------- header
export function seal(T, cx, cy, icon) {
  const glyph = {
    activity: `<path d="M-9.2 .4H-4.8L-2.6 -6.6 .6 6.8 2.9 -2.4 4.4 .4H9.2" fill="none" stroke="${T.glyph}" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/>`,
    star: `<path d="M0 -8.6L2.45 -3 8.5 -2.35 3.95 1.75 5.25 7.7 0 4.55 -5.25 7.7 -3.95 1.75 -8.5 -2.35 -2.45 -3Z" fill="${T.glyph}" stroke="${T.glyph}" stroke-width="1.2" stroke-linejoin="round"/>`,
    repo: `<g fill="none" stroke="${T.glyph}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M-7.2 -7.6H4.9A2.6 2.6 0 0 1 7.5 -5V7.6H-4.6A2.6 2.6 0 0 1 -7.2 5Z"/><path d="M-7.2 5A2.6 2.6 0 0 1 -4.6 2.4H7.5"/><path d="M-2.4 -3.6H3.2"/></g>`,
    users: `<g fill="${T.glyph}"><circle cx="-2.6" cy="-4.6" r="3.3"/><path d="M-9.6 6.8C-9.6 1 -6.8 -1 -2.6 -1S4.4 1 4.4 6.8c0 .8-.6 1.4-1.4 1.4h-11.2c-.8 0-1.4-.6-1.4-1.4Z"/><circle cx="5.4" cy="-5.2" r="2.6"/></g><path d="M5.4 .8C7.9 .9 9.6 2.7 9.6 6.2" fill="none" stroke="${T.glyph}" stroke-width="2.1" stroke-linecap="round"/>`,
  }[icon];
  let g = `<g><circle cx="${cx}" cy="${cy}" r="27" fill="url(#qa-sealGlow)" class="qa-halo"/>`;
  g += `<use href="#qa-sealShape" transform="translate(${n(cx)} ${n(cy)})"/>`;
  g += `<circle cx="${cx}" cy="${cy}" r="14.4" fill="none" stroke="${T.sealRing}" stroke-width="1.1"/>`;
  g += `<path d="M${n(cx - 13.2)} ${n(cy - 3.4)}A14.2 14.2 0 0 1 ${n(cx + 2)} ${n(cy - 14)}" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>`;
  g += `<g transform="translate(${cx} ${cy})">${glyph}</g></g>`;
  return g;
}

export function headerBg(T, lay, anim) {
  let g = '';
  g += seal(T, L.SEAL.x, L.SEAL.y, 'activity');
  const { x: px, w: pw } = lay.PILL;
  g += `<rect x="${n(px)}" y="${L.PILL.y + 2.4}" width="${n(pw)}" height="${L.PILL.h}" rx="14" fill="${T.dark ? 'rgba(0,0,0,.38)' : 'rgba(24,88,142,.16)'}"/>`;
  g += `<rect data-qa="pill" x="${n(px)}" y="${L.PILL.y}" width="${n(pw)}" height="${L.PILL.h}" rx="14" fill="url(#qa-pillFill)" stroke="url(#qa-pillStroke)" stroke-width="1.2"/>`;
  g += `<rect x="${n(px + 2)}" y="${L.PILL.y + 1.2}" width="${n(pw - 4)}" height="${L.PILL.h - 2.4}" rx="12.8" fill="url(#qa-pillGloss)"/>`;
  if (anim) g += `<g clip-path="url(#qa-pillclip)"><rect class="qa-sheen" style="--sd:-2.2s" x="${n(px - 40)}" y="${L.PILL.y}" width="34" height="${L.PILL.h}" fill="url(#qa-sheenBand)"/></g>`;
  g += `<rect x="${n(px + 1.8)}" y="${L.PILL.y + 1.8}" width="${n(pw - 3.6)}" height="${L.PILL.h - 3.6}" rx="12.2" fill="none" stroke="${T.glassEdge}" stroke-width=".8" opacity=".75"/>`;
  g += `<path d="M${n(px + 14)} ${L.PILL.y + 2.6} H${n(px + pw - 26)}" stroke="${T.winSpecHi}" stroke-width="1.5" stroke-linecap="round" opacity=".8"/>`;
  g += `<path d="M${n(px + 12)} ${n(L.PILL.y + L.PILL.h - 3)} H${n(px + pw - 12)}" stroke="${T.dark ? 'rgba(125,233,255,.5)' : 'rgba(110,195,240,.72)'}" stroke-width="1.3" stroke-linecap="round" opacity=".8"/>`;
  g += bubble(px + pw - 7.6, L.PILL.y + 15.2, 2.2, 0.9);
  const dx = lay.PILL.dotX, dy = L.PILL.y + 14;
  g += `<circle cx="${n(dx)}" cy="${dy}" r="8.5" fill="url(#qa-dotGlow)"${anim ? ' class="qa-dot"' : ''}/>`;
  g += `<circle cx="${n(dx)}" cy="${dy}" r="3.2" fill="${T.dotFill}"/><circle cx="${n(dx - 0.9)}" cy="${dy - 1}" r="1" fill="rgba(255,255,255,.78)"/>`;
  g += `<path d="M${n(dx - 2.6)} ${dy + 2.4}A3.4 3.4 0 0 1 ${n(dx + 1.6)} ${dy - 2.4}" fill="none" stroke="rgba(255,255,255,.5)" stroke-width=".7" stroke-linecap="round"/>`;
  g += `<rect x="${L.SAFE.x0}" y="115.5" width="${L.SAFE.x1 - L.SAFE.x0}" height="1.2" fill="url(#qa-hair)"/>`;
  return g;
}

// ---------------------------------------------------------------- metric tiles
export function tilesBg(T, data, anim) {
  let g = '<g id="qa-tiles">';
  L.TILES.forEach((t, i) => {
    const { x, y } = t, w = L.TW, h = L.TH, r = L.TR;
    g += `<rect x="${x}" y="${y + 4.5}" width="${w}" height="${h}" rx="${r}" fill="${T.tileShadow}"/>`;
    g += `<rect data-qa="tile" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="url(#qa-tileFill)"/>`;
    g += `<g clip-path="url(#qa-tclip${i})">`;
    g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#qa-tileGlow)"/>`;
    g += `<ellipse cx="${x + w - 20}" cy="${y + 10}" rx="34" ry="20" fill="url(#qa-reflCyan)" opacity=".55"/>`;
    g += `<ellipse cx="${x + w - 16}" cy="${y + h - 12}" rx="30" ry="24" fill="url(#qa-reflWarm)" opacity=".5"/>`;
    g += `<path d="M${x + 104} ${y - 6} H${x + 152} L${x + 96} ${y + h + 6} H${x + 48} Z" fill="url(#qa-glossDiag)" opacity=".82"/>`;
    g += `<path d="M${x + 160} ${y - 6} H${x + 166} L${x + 110} ${y + h + 6} H${x + 104} Z" fill="${T.dark ? 'rgba(242,251,255,.07)' : 'rgba(255,255,255,.5)'}"/>`;
    g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#qa-innerShade)"/>`;
    if (anim) g += `<rect class="qa-sheen" style="--sd:-${n(i * 1.25, 2)}s" x="${x - 120}" y="${y}" width="86" height="${h}" fill="url(#qa-sheenBand)"/>`;
    g += '</g>';
    g += `<rect x="${x + 0.8}" y="${y + 0.8}" width="${w - 1.6}" height="${h - 1.6}" rx="${r - 0.8}" fill="none" stroke="url(#qa-tileStroke)" stroke-width="1.4"/>`;
    if (anim) g += `<rect class="qa-breath" style="--sd:-${n(i * 0.8, 2)}s" x="${x + 2.6}" y="${y + 2.6}" width="${w - 5.2}" height="${h - 5.2}" rx="${r - 2.6}" fill="none" stroke="${T.tileHi}" stroke-width=".9"/>`;
    g += `<rect x="${x + 2.4}" y="${y + 2.4}" width="${w - 4.8}" height="${h - 4.8}" rx="${r - 2.4}" fill="none" stroke="${T.glassEdge}" stroke-width=".8" opacity=".8"/>`;
    g += `<path d="M${x + 16} ${y + 3.4} H${x + w - 24}" stroke="${T.tileHi}" stroke-width="2" stroke-linecap="round" opacity="${T.tileHiOp}"/>`;
    g += `<path d="M${x + 18} ${y + h - 2.2} H${x + w - 30}" stroke="${T.winRimBottom}" stroke-width="1.8" stroke-linecap="round" opacity="${T.dark ? '.55' : '.85'}"/>`;
    g += snowCap(T, x, y, w, r, { t: 6.4, amp: 1.7, waves: 6, hang: 14 }, 'tile');
    g += seal(T, x + L.TILE_ICON.dx, y + L.TILE_ICON.dy, data.metrics[i].icon);
    g += snowPillow(T, x + w - 34, y + h - 1.6, 27, 6.4);
    g += bubble(x + w - 17, y + 21, 3.1, 0.92);
    g += drop(T, x + w - 10, y + 39, 0.8, 5);
    g += bubble(x + w - 10.5, y + 55, 1.9, 0.82);
    // v4 micro droplets + patterned glint triplets on the tile glass
    g += bubble(x + w - 8.6, y + 70, 1.4, 0.8);
    g += drop(T, x + w - 14.5, y + 85, 0.68, -4);
    for (const [gx, gy] of [[x + 16, y + 16], [x + 21, y + 16], [x + 26, y + 16]]) g += `<circle cx="${gx}" cy="${gy}" r="${gx === x + 21 ? 1.15 : 0.85}" fill="${T.glint}" opacity=".62"/>`;
    g += `<path d="M${x + w - 22} ${y + 10} l2.4 -2.4 l2.4 2.4 l-2.4 2.4 Z" fill="${T.glint}" opacity=".7"/><path d="M${x + w - 30} ${y + 12} l1.5 -1.5 l1.5 1.5 l-1.5 1.5 Z" fill="${T.glint}" opacity=".5"/>`;
  });
  g += '</g>';
  return g;
}

// ---------------------------------------------------------------- calendar
export function levelOf(d) {
  if (d.future) return null;
  const c = d.count ?? 0;
  if (c <= 0) return 0;
  if (c <= 3) return 1;
  if (c <= 7) return 2;
  if (c <= 12) return 3;
  return 4;
}

export function dayCell(T, i, d, anim) {
  const c = i % 7, r = Math.floor(i / 7);
  const x = L.GX0 + c * (L.DAYW + L.DGAPX), y = rowY(r);
  const cx = x + L.DAYW / 2, cy = y + L.DAYH / 2;
  const lvl = levelOf(d);
  if (d.future) {
    return `<g><rect data-qa="day" data-day="${d.date}" data-state="future" x="${n(x)}" y="${n(y)}" width="${L.DAYW}" height="${L.DAYH}" rx="${L.DR}" fill="${T.futureFill}" stroke="${T.futureStroke}" stroke-width="1.4" stroke-dasharray="4.2 3.6" stroke-linecap="round"/><path d="M${n(x + 9)} ${n(y + 4.2)} H${n(x + L.DAYW - 10)}" stroke="${T.glassEdge}" stroke-width="1.2" stroke-linecap="round" opacity=".55"/></g>`;
  }
  if (d.today) {
    let g = '';
    g += `<circle class="qa-today" cx="${n(cx)}" cy="${n(cy)}" r="35" fill="url(#qa-todayGlow)"/>`;
    g += `<rect x="${n(x)}" y="${n(y + 2.2)}" width="${L.DAYW}" height="${L.DAYH}" rx="${L.DR}" fill="${T.todayShadow}"/>`;
    g += `<rect data-qa="day" data-day="${d.date}" data-state="today" x="${n(x)}" y="${n(y)}" width="${L.DAYW}" height="${L.DAYH}" rx="${L.DR}" fill="url(#qa-todayBase)"/>`;
    g += `<rect x="${n(x)}" y="${n(y)}" width="${L.DAYW}" height="${L.DAYH}" rx="${L.DR}" fill="url(#qa-todayFill)"/>`;
    g += `<rect x="${n(x + 1)}" y="${n(y + 1)}" width="${L.DAYW - 2}" height="${L.DAYH - 2}" rx="${L.DR - 1}" fill="url(#qa-dayShade)"/>`;
    g += `<path d="M${n(x + 8.6)} ${n(y + 3.4)} H${n(x + L.DAYW - 11)}" stroke="${T.daySpec}" stroke-width="1.7" stroke-linecap="round" opacity=".85"/>`;
    g += `<path d="M${n(x + 9.5)} ${n(y + L.DAYH - 2.4)} H${n(x + L.DAYW - 9.5)}" stroke="${T.winRimBottom}" stroke-width="1.4" stroke-linecap="round" opacity=".6"/>`;
    g += `<rect x="${n(x + 2.4)}" y="${n(y + 2.4)}" width="${L.DAYW - 4.8}" height="${L.DAYH - 4.8}" rx="${L.DR - 2.2}" fill="none" stroke="${T.todayRing}" stroke-width="2.4"/>`;
    g += `<rect x="${n(x + 5.4)}" y="${n(y + 5.4)}" width="${L.DAYW - 10.8}" height="${L.DAYH - 10.8}" rx="${L.DR - 5.8}" fill="none" stroke="${T.todayInnerRing}" stroke-width="1"/>`;
    g += sparkle(cx + 14.5, y + 6.2, 4.8, T.sparkGold, 1, anim ? 'qa-sp' : '', '-.8s');
    g += sparkle(cx - 15, y + 35.4, 2.4, T.sparkIce, 0.9);
    return g;
  }
  let g = '';
  if (lvl === 4) g += `<circle${anim ? ` class="qa-halo" style="--dl:-${n((i % 5) * 0.7, 2)}s"` : ''} cx="${n(cx)}" cy="${n(cy)}" r="37" fill="url(#qa-peakGlow)"/>`;
  g += `<rect x="${n(x)}" y="${n(y + 2.2)}" width="${L.DAYW}" height="${L.DAYH}" rx="${L.DR}" fill="${T.dayShadow}"/>`;
  g += `<rect data-qa="day" data-day="${d.date}" data-level="${lvl}" x="${n(x)}" y="${n(y)}" width="${L.DAYW}" height="${L.DAYH}" rx="${L.DR}" fill="url(#qa-dayT${lvl})"/>`;
  // dark theme levels 3-4 use navy numerals on bright cyan, so no dark bottom shade there
  if (!(T.dark && lvl >= 3)) g += `<rect x="${n(x + 1)}" y="${n(y + 1)}" width="${L.DAYW - 2}" height="${L.DAYH - 2}" rx="${L.DR - 1}" fill="url(#qa-dayShade)"/>`;
  g += `<rect x="${n(x + 2)}" y="${n(y + 1.5)}" width="${L.DAYW - 4}" height="11.2" rx="9" fill="url(#qa-dayHi)"/>`;
  g += `<path d="M${n(x + 9)} ${n(y + 3.4)} H${n(x + L.DAYW - 10)}" stroke="${T.daySpec}" stroke-width="1.5" stroke-linecap="round" opacity="${lvl >= 3 ? '.8' : '.55'}"/>`;
  g += `<path d="M${n(x + 8.6)} ${n(y + L.DAYH - 2.3)} H${n(x + L.DAYW - 8.6)}" stroke="${T.winRimBottom}" stroke-width="1.3" stroke-linecap="round" opacity="${lvl >= 3 ? '.62' : '.4'}"/>`;
  g += `<rect x="${n(x)}" y="${n(y)}" width="${L.DAYW}" height="${L.DAYH}" rx="${L.DR}" fill="none" stroke="${T.dayStroke[lvl]}" stroke-width="${lvl >= 2 ? 1.3 : 1.1}"/>`;
  g += `<rect x="${n(x + 1.8)}" y="${n(y + 1.8)}" width="${L.DAYW - 3.6}" height="${L.DAYH - 3.6}" rx="${L.DR - 2.4}" fill="none" stroke="${T.dayRim[lvl]}" stroke-width=".8" opacity=".8"/>`;
  if (lvl === 4) g += sparkle(x + L.DAYW - 7.2, y + 7.2, 3.9, T.sparkGold, 1, anim ? 'qa-sp' : '', '-1.7s');
  return g;
}

export function calendarBg(T, data, lay, anim) {
  const { x, y, w, h, r } = L.CAL;
  let g = '<g id="qa-calendar">';
  g += `<rect x="${x}" y="${y + 4.5}" width="${w}" height="${h}" rx="${r}" fill="${T.calShadow}"/>`;
  g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="url(#qa-calFill)"/>`;
  g += '<g clip-path="url(#qa-cclip)">';
  g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#qa-calGlow)"/>`;
  g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#qa-winTopShade)" opacity=".55"/>`;
  g += `<ellipse cx="${x + w - 36}" cy="${y + 8}" rx="52" ry="20" fill="url(#qa-reflCyan)" opacity=".5"/>`;
  g += `<ellipse cx="${x + 26}" cy="${y + 12}" rx="46" ry="22" fill="url(#qa-reflWarm)" opacity=".5"/>`;
  g += `<ellipse cx="${x + w - 92}" cy="${y + 4}" rx="40" ry="16" fill="url(#qa-reflRed)" opacity=".45"/>`;
  g += `<ellipse cx="${x + 150}" cy="${y + 4}" rx="38" ry="15" fill="url(#qa-reflGreen)" opacity=".45"/>`;
  g += `<path d="M${x + 230} ${y - 10} H${x + 294} L${x + 160} ${y + h + 10} H${x + 96} Z" fill="url(#qa-glossDiag)" opacity=".78"/>`;
  g += `<path d="M${x + 312} ${y - 10} H${x + 320} L${x + 186} ${y + h + 10} H${x + 178} Z" fill="${T.dark ? 'rgba(242,251,255,.06)' : 'rgba(255,255,255,.34)'}"/>`;
  g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#qa-innerShade)"/>`;
  if (anim) g += `<rect class="qa-sheen" style="--sd:-3.4s" x="${x - 150}" y="${y}" width="118" height="${h}" fill="url(#qa-sheenBand)"/>`;
  g += '</g>';
  g += `<rect x="${x + 0.8}" y="${y + 0.8}" width="${w - 1.6}" height="${h - 1.6}" rx="${r - 0.8}" fill="none" stroke="url(#qa-calStroke)" stroke-width="1.4"/>`;
  if (anim) g += `<rect class="qa-breath" style="--sd:-1.7s" x="${x + 2.6}" y="${y + 2.6}" width="${w - 5.2}" height="${h - 5.2}" rx="${r - 2.6}" fill="none" stroke="${T.tileHi}" stroke-width=".9"/>`;
  g += `<rect x="${x + 2.4}" y="${y + 2.4}" width="${w - 4.8}" height="${h - 4.8}" rx="${r - 2.4}" fill="none" stroke="${T.glassEdge}" stroke-width=".8" opacity=".8"/>`;
  g += `<path d="M${x + 20} ${y + 3.4} H${x + w - 28}" stroke="${T.tileHi}" stroke-width="1.9" stroke-linecap="round" opacity="${T.tileHiOp}"/>`;
  g += `<path d="M${x + 3} ${y + 60} V${y + 118}" stroke="${T.winSpecHi}" stroke-width="1.4" stroke-linecap="round" opacity=".65"/>`;
  g += `<path d="M${x + w - 3} ${y + 56} V${y + 104}" stroke="${T.winSpecHi}" stroke-width="1.4" stroke-linecap="round" opacity=".65"/>`;
  g += `<path d="M${x + 24} ${y + h - 2.2} H${x + w - 44}" stroke="${T.winRimBottom}" stroke-width="1.5" stroke-linecap="round" opacity="${T.dark ? '.45' : '.8'}"/>`;
  g += snowCap(T, x, y, w, r, { t: 6.2, amp: 1.55, waves: 11, hang: 14 }, 'panel');
  g += '<g clip-path="url(#qa-cclip)">';
  data.days.forEach((d, i) => { g += dayCell(T, i, d, anim); });
  g += '</g>';
  // glass margin bubbles / droplets
  g += bubble(x + w - 6.2, y + 15, 2.4, 0.9);
  g += bubble(x + w - 6.2, y + 112, 2.8, 0.9);
  g += bubble(x + 6.5, y + 202, 2.2, 0.88);
  g += drop(T, x + w - 6.5, y + 168, 0.8, 4);
  g += drop(T, x + 6, y + 74, 0.75, -4);
  // v4 micro bubbles / droplets on the calendar glass margin + caustic glints
  g += bubble(x + w - 6.4, y + 56, 2.0, 0.88);
  g += bubble(x + 6.5, y + 146, 1.9, 0.85);
  g += bubble(x + w - 5.8, y + 194, 1.6, 0.82);
  g += drop(T, x + w - 6.0, y + 132, 0.72, -3);
  g += drop(T, x + 6.2, y + 112, 0.68, 5);
  g += drop(T, x + w - 5.8, y + 86, 0.64, 0);
  for (const [gx, gy, rr] of [[x + 12, y + 44, 1.5], [x + 17.4, y + 48.6, 1.1], [x + 24, y + 44.4, 0.95], [x + w - 16, y + 204, 1.4], [x + w - 21, y + 208.4, 1.05]]) {
    g += `<path d="M${gx} ${n(gy - rr)}L${n(gx + rr)} ${gy}L${gx} ${n(gy + rr)}L${n(gx - rr)} ${gy}Z" fill="${T.glint}" opacity=".62"/>`;
  }
  // intensity ramp chips (LESS [][][][][] MORE)
  for (let i = 0; i < 5; i++) {
    const cx = lay.chipsX + i * 12, cy = L.CAL_LEGEND_Y - 8.4;
    g += `<rect data-qa="chip" x="${n(cx)}" y="${cy}" width="9" height="9" rx="3" fill="url(#qa-dayT${i})" stroke="${T.dayStroke[i]}" stroke-width=".9"/>`;
    if (i >= 3) g += `<path d="M${n(cx + 1.8)} ${n(cy + 1.9)} H${n(cx + 7.2)}" stroke="rgba(255,255,255,.5)" stroke-width=".8" stroke-linecap="round"/>`;
  }
  g += snowPillow(T, x + w - 40, y + h - 1.6, 32, 6.8);
  g += '</g>';
  return g;
}

// ---------------------------------------------------------------- languages
export function langBar(T, langs, lay, anim) {
  const { x, y, w, h, r, gap } = L.BAR;
  let g = '<g id="qa-langbar">';
  g += `<rect x="${x}" y="${y + 2}" width="${w}" height="${h}" rx="${r}" fill="${T.dark ? 'rgba(0,0,0,.34)' : 'rgba(24,88,142,.16)'}"/>`;
  g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="url(#qa-trackFill)" stroke="url(#qa-trackStroke)" stroke-width="1"/>`;
  g += `<rect x="${x + 1}" y="${y + 1}" width="${w - 2}" height="${h - 2}" rx="${r - 1}" fill="url(#qa-trackTopShade)" opacity=".7"/>`;
  const inner = w - gap * (langs.length - 1);
  let cur = x;
  langs.forEach((l, i) => {
    const sw = (inner * l.pct) / 100;
    const srx = Math.min(r, sw / 2);
    g += `<rect x="${n(cur + 0.6)}" y="${n(y + 1.8)}" width="${n(sw)}" height="${h}" rx="${n(srx)}" fill="${T.segShadow}"/>`;
    g += `<rect data-qa="seg" data-lang="${l.name}" data-pct="${l.pct}" data-w="${n(sw, 2)}" x="${n(cur)}" y="${y}" width="${n(sw)}" height="${h}" rx="${n(srx)}" fill="url(#qa-seg${i})" stroke="${T.segStroke}" stroke-width=".8"/>`;
    g += `<rect x="${n(cur + 0.7)}" y="${n(y + 0.7)}" width="${n(sw - 1.4)}" height="${n(h - 1.4)}" rx="${n(Math.max(0.5, srx - 0.7))}" fill="url(#qa-segRim)" opacity=".9"/>`;
    if (sw > 24) {
      g += `<rect x="${n(cur + sw * 0.11)}" y="${n(y + 1.3)}" width="${n(Math.min(sw * 0.2, 22))}" height="${n(h - 2.6)}" rx="${n(Math.min(3, sw * 0.04))}" fill="url(#qa-glossDiag)" opacity=".6"/>`;
      g += `<path d="M${n(cur + 2.6)} ${n(y + 3.4)} V${n(y + h - 3.6)}" stroke="rgba(255,255,255,.5)" stroke-width="1" stroke-linecap="round"/>`;
    }
    g += `<rect x="${n(cur + 1.2)}" y="${y + 1.4}" width="${n(Math.max(0, sw - 2.4))}" height="${n(sw > 24 ? 4.2 : 3.4)}" rx="${n(Math.min(2.1, (sw - 2.4) / 2))}" fill="url(#qa-segHi)"/>`;
    g += `<rect x="${n(cur + 2)}" y="${n(y + h - 4.0)}" width="${n(Math.max(0, sw - 4))}" height="2.4" rx="1.2" fill="${T.segBottom}"/>`;
    if (sw > 24) g += `<ellipse cx="${n(cur + sw * 0.18)}" cy="${n(y + 5.2)}" rx="${n(sw * 0.085)}" ry="1.15" fill="rgba(255,255,255,.46)"/>`;
    if (anim) g += `<rect class="qa-shim" style="--dl:-${n(i * 0.52, 2)}s" x="${n(cur + 1.2)}" y="${y + 1.2}" width="${n(Math.max(0, sw - 2.4))}" height="${h - 2.4}" rx="${n(Math.max(0.6, srx - 1.2))}" fill="rgba(255,255,255,.34)"/>`;
    cur += sw + gap;
  });
  if (anim) g += `<g clip-path="url(#qa-barclip)"><rect class="qa-run" x="${x - 150}" y="${y}" width="128" height="${h}" fill="url(#qa-runG)"/></g>`;
  // glass tube rim drawn over the segments
  g += `<rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${h - 1}" rx="${r - 0.5}" fill="none" stroke="${T.trackHi}" stroke-width=".9" opacity=".75"/>`;
  langs.forEach((l, i) => {
    const cx = lay.leg.items[i].dotX + 4.5;
    g += `<circle cx="${n(cx)}" cy="${n(L.DOT_CY + 1)}" r="5.8" fill="${T.dark ? 'rgba(0,0,0,.38)' : 'rgba(24,88,142,.18)'}"/>`;
    g += `<circle data-qa="legdot" cx="${n(cx)}" cy="${L.DOT_CY}" r="4.8" fill="url(#qa-seg${i})" stroke="${T.dotStroke}" stroke-width=".9"/>`;
    g += `<ellipse cx="${n(cx - 1.2)}" cy="${n(L.DOT_CY - 1.8)}" rx="1.9" ry="1.15" fill="rgba(255,255,255,.68)"/>`;
    g += `<path d="M${n(cx - 3.4)} ${n(L.DOT_CY + 1.4)}A3.8 3.8 0 0 0 ${n(cx + 2.8)} ${n(L.DOT_CY + 2.2)}" fill="none" stroke="rgba(255,255,255,.35)" stroke-width=".7" stroke-linecap="round"/>`;
  });
  g += '</g>';
  return g;
}

// ---------------------------------------------------------------- misc decor in the safe zones
export function divider(T) {
  const y = L.DIVIDER_Y;
  let g = `<rect x="${L.SAFE.x0}" y="${y - 0.6}" width="338" height="1.2" fill="url(#qa-hair)"/>`;
  g += `<rect x="445" y="${y - 0.6}" width="338" height="1.2" fill="url(#qa-hair)"/>`;
  g += `<path d="M420 ${y - 5.2}L423.4 ${y}L420 ${y + 5.2}L416.6 ${y}Z" fill="url(#qa-crystal)" stroke="${T.icicleEdge}" stroke-width=".5"/><path d="M418.8 ${y - 0.2}L420 ${y - 3.4}L421.2 ${y - 0.2}L420 ${y + 3.2}Z" fill="rgba(255,255,255,.7)"/>`;
  g += sparkle(410, y, 2.2, T.sparkIce, 0.9);
  g += sparkle(430, y, 2.2, T.sparkIce, 0.9);
  return g;
}

export function snowScatter(T, anim) {
  let g = '<g id="qa-snow">';
  IN_FLAKES.forEach(([x, y, r, type, op], i) => {
    const dl = anim && i % 3 === 0 ? `-${n(i * 0.55 + 0.4, 1)}s` : '';
    g += flakeItem(T, x, y, r, type, op, anim, dl);
  });
  SPARKS.forEach(([x, y, r, tint, op], i) => {
    const col = tint === 'gold' ? T.sparkGold : tint === 'ice' ? T.sparkIce : T.spark;
    const dl = anim ? `-${n(i * 0.45, 2)}s` : '';
    g += sparkle(x, y, r, col, op, anim ? 'qa-sp' : '', dl);
  });
  g += '</g>';
  return g;
}

// Full graphics-only layer stack (no text). Order matters.
export function compose(T, anim, data, lay) {
  // v6: round the WHOLE card (background, aurora, snow, decor) through the outer
  // rounded clip. Without this wrapper the backdrop <rect> left square corners on GitHub.
  // v7: outer top-edge icicle rim (cardIcicles) + stronger glass edges + icy bottom-right glow.
  let g = '<g clip-path="url(#qa-cardclip)">';
  g += backdrop(T, anim);
  g += outerFlakes(T, anim);
  g += cardIcicles(T);
  g += outerFerns(T);
  g += windowGlass(T, anim);
  g += tilesBg(T, data, anim);
  g += calendarBg(T, data, lay, anim);
  g += divider(T);
  g += langBar(T, data.languages, lay, anim);
  g += headerBg(T, lay, anim);
  g += windowCap(T);
  g += drift(T);
  g += clusterLeft(T);
  g += clusterRight(T);
  g += edgeOrnaments(T, anim);
  g += garland(T, anim);
  g += v4Decor(T, anim);
  g += snowScatter(T, anim);
  g += v4Snow(T, anim);
  g += hitLayer(T, data, lay, anim);
  g += '</g>';
  // outer frame rim: makes the card edge and the 33/32px inset read clearly on
  // both GitHub themes, matching the 1px framed look of the other Qubert banners.
  const frostEdge = T.dark ? 'rgba(165,228,255,.30)' : 'rgba(24,92,150,.34)';
  const frostHi = T.dark ? 'rgba(242,251,255,.10)' : 'rgba(255,255,255,.62)';
  g += `<rect data-qa="card-rim" x=".8" y=".8" width="838.4" height="478.4" rx="29.2" fill="none" stroke="${frostEdge}" stroke-width="1.6"/>`;
  g += `<rect data-qa="card-rim" x="2.4" y="2.4" width="835.2" height="475.2" rx="27.6" fill="none" stroke="${frostHi}" stroke-width=".8"/>`;
  return g;
}

export const STYLE = `<style>
.qa-tw{animation:qa-tw 2.8s ease-in-out infinite;animation-delay:var(--dl,0s)}
@keyframes qa-tw{0%,100%{opacity:1}50%{opacity:.66}}
.qa-dot{animation:qa-dot 2.4s ease-in-out infinite}
@keyframes qa-dot{0%,100%{opacity:.6}50%{opacity:1}}
.qa-fl{animation:qa-fl 9s ease-in-out infinite;animation-delay:var(--dl,0s)}
@keyframes qa-fl{0%,100%{transform:translate(0,0)}50%{transform:translate(2.5px,4.5px)}}
.qa-fl2{animation:qa-fl2 6.5s ease-in-out infinite;animation-delay:var(--dl,0s)}
@keyframes qa-fl2{0%,100%{transform:translate(0,0)}50%{transform:translate(-2.2px,5.5px)}}
.qa-fl3{animation:qa-fl3 12s ease-in-out infinite;animation-delay:var(--dl,0s)}
@keyframes qa-fl3{0%,100%{transform:translate(0,0)}50%{transform:translate(3px,-3.5px)}}
.qa-sp{animation:qa-sp 3.8s ease-in-out infinite;animation-delay:var(--dl,0s)}
@keyframes qa-sp{0%,100%{opacity:1}50%{opacity:.38}}
.qa-sheen{animation:qa-sheen 6.8s linear infinite;animation-delay:var(--sd,0s)}
@keyframes qa-sheen{0%{transform:translateX(0)}100%{transform:translateX(980px)}}
.qa-run{animation:qa-run 5.6s linear infinite;animation-delay:var(--sd,0s)}
@keyframes qa-run{0%{transform:translateX(0)}100%{transform:translateX(900px)}}
.qa-shim{animation:qa-shim 3.4s ease-in-out infinite;animation-delay:var(--dl,0s)}
@keyframes qa-shim{0%,100%{opacity:0}50%{opacity:.5}}
.qa-swirl{animation:qa-swirl 10s ease-in-out infinite;animation-delay:var(--dl,0s)}
@keyframes qa-swirl{0%,100%{transform:translate(0,0);opacity:.35}50%{transform:translate(7px,4px);opacity:.9}}
.qa-fall{animation:qa-fall 6.2s linear infinite;animation-delay:var(--dl,0s)}
@keyframes qa-fall{0%{transform:translateY(-6px);opacity:0}18%{opacity:.95}82%{opacity:.85}100%{transform:translateY(22px);opacity:0}}
.qa-flick{animation:qa-flick 1.9s ease-in-out infinite;animation-delay:var(--dl,0s);transform-box:fill-box;transform-origin:50% 100%}
@keyframes qa-flick{0%,100%{opacity:1;transform:scale(1) rotate(-1.5deg)}35%{opacity:.82;transform:scale(.94,1.05) rotate(1.5deg)}65%{opacity:.94;transform:scale(1.03,.97) rotate(-1deg)}}
.qa-halo{animation:qa-halo 4.4s ease-in-out infinite;animation-delay:var(--sd,var(--dl,0s));transform-box:fill-box;transform-origin:center}
@keyframes qa-halo{0%,100%{opacity:.72;transform:scale(.94)}50%{opacity:1;transform:scale(1.08)}}
.qa-sway{animation:qa-sway 4.6s ease-in-out infinite;animation-delay:var(--dl,0s);transform-box:fill-box;transform-origin:50% 0}
@keyframes qa-sway{0%,100%{transform:rotate(-2.4deg)}50%{transform:rotate(2.4deg)}}
.qa-sway2{animation:qa-sway2 6.2s ease-in-out infinite;animation-delay:var(--dl,0s);transform-box:fill-box;transform-origin:50% 0}
@keyframes qa-sway2{0%,100%{transform:rotate(-4.2deg)}50%{transform:rotate(4.2deg)}}
.qa-breath{animation:qa-breath 5.8s ease-in-out infinite;animation-delay:var(--sd,0s)}
@keyframes qa-breath{0%,100%{opacity:.32}50%{opacity:.92}}
.qa-today{animation:qa-today 3.2s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes qa-today{0%,100%{opacity:.7;transform:scale(.9)}50%{opacity:1;transform:scale(1.12)}}
.qa-aur{animation:qa-aur 16s ease-in-out infinite}
@keyframes qa-aur{0%,100%{transform:translateX(0) scale(1)}50%{transform:translateX(14px) scale(1.04)}}
.qa-bubble{animation:qa-bubble 5.2s ease-in-out infinite;animation-delay:var(--dl,0s)}
@keyframes qa-bubble{0%,100%{transform:translate(0,0);opacity:.55}50%{transform:translate(1.6px,-5.5px);opacity:.95}}
.qa-hit{cursor:pointer;outline:none}
.qa-hit .qa-hov{opacity:0;transition:opacity .16s ease}
.qa-hit:hover .qa-hov,.qa-hit:active .qa-hov,.qa-hit:focus-visible .qa-hov{opacity:1}
.qa-hit:focus-visible .qa-hov{stroke-width:2.6}
.qa-hit:active .qa-hov{fill:rgba(255,255,255,.18)}
@media (max-width:388px){.qa-tw,.qa-dot,.qa-fl,.qa-fl2,.qa-fl3,.qa-sp,.qa-sheen,.qa-run,.qa-shim,.qa-swirl,.qa-fall,.qa-flick,.qa-halo,.qa-sway,.qa-sway2,.qa-breath,.qa-today,.qa-aur,.qa-bubble{animation-duration:0s!important;animation-delay:0s!important;animation-iteration-count:1!important;animation-fill-mode:none!important}}
@media (prefers-reduced-motion:reduce){.qa-tw,.qa-dot,.qa-fl,.qa-fl2,.qa-fl3,.qa-sp,.qa-sheen,.qa-run,.qa-shim,.qa-swirl,.qa-fall,.qa-flick,.qa-halo,.qa-sway,.qa-sway2,.qa-breath,.qa-today,.qa-aur,.qa-bubble{animation:none!important}}
</style>`;
