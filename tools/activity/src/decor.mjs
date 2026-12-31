// Festive winter decor for the GitHub activity card: snow caps, garland, gifts, holly,
// candy cane, snowman, pines, snow drifts, glass baubles and snow pillows.
// Design iteration v3: thicker snow, more sparkle, richer ornaments.
import { n, rng, capPath, sparkle } from './util.mjs';

const LEAF = 'M0 0C3-9 11-12 17-9.5C21-12.5 29-12 37-3C39-1.5 39 1.5 37 3C29 12 21 12.5 17 9.5C11 12 3 9 0 0Z';

export function star5(cx, cy, r, rot, fill, stroke) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 ? r * 0.45 : r;
    const a = ((rot - 90 + i * 36) * Math.PI) / 180;
    pts.push(`${n(cx + Math.cos(a) * rr)} ${n(cy + Math.sin(a) * rr)}`);
  }
  return `<polygon points="${pts.join(' ')}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width=".6" stroke-linejoin="round"` : ''}/>`;
}

// Continuous snow blanket on a rounded panel. (x,y) is the panel top-left.
export function snowCap(T, x, y, w, r, o, kind = 'panel') {
  const d = capPath(w, r, o);
  const t = o.t || 12;
  let g = `<g transform="translate(${x} ${y})">`;
  if (kind === 'window') {
    // puffy snow pillows riding on top of the cap
    for (const [bx, brx, bry] of [[66, 26, 4.4], [144, 30, 4.8], [220, 22, 3.8], [298, 28, 4.6], [372, 24, 4.0], [452, 30, 4.8], [526, 24, 4.0], [604, 30, 4.8], [672, 22, 3.8], [736, 26, 4.2]]) {
      g += `<ellipse cx="${bx}" cy="-1.9" rx="${brx}" ry="${bry}" fill="${T.capTop}"/>`;
    }
    for (const [hx, hy, hrx] of [[96, -4.6, 8], [246, -4.4, 9], [404, -4.8, 8], [560, -4.6, 9], [696, -4.3, 8]]) {
      g += `<ellipse cx="${hx}" cy="${hy}" rx="${hrx}" ry="1.5" fill="rgba(255,255,255,.9)"/>`;
    }
  } else {
    g += `<ellipse cx="${n(w * 0.26)}" cy="-1.4" rx="${n(Math.min(18, w * 0.11))}" ry="2.8" fill="${T.capTop}"/><ellipse cx="${n(w * 0.52)}" cy="-1.8" rx="${n(Math.min(14, w * 0.085))}" ry="2.4" fill="${T.capTop}"/><ellipse cx="${n(w * 0.78)}" cy="-1.3" rx="${n(Math.min(16, w * 0.1))}" ry="2.6" fill="${T.capTop}"/>`;
  }
  g += `<path d="${d}" transform="translate(0 ${kind === 'window' ? 3 : 2.2})" fill="url(#qa-capShadow)" opacity="${kind === 'window' ? 1 : T.dark ? 0.85 : 0.8}"/>`;
  g += `<path d="${d}" fill="url(#qa-capFill)" stroke="${T.capStroke}" stroke-width="${kind === 'window' ? 1.1 : 1}"/>`;
  if (kind === 'window') {
    g += `<path d="M${r + 6} -0.2 H${w - r - 6}" stroke="rgba(255,255,255,.95)" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".92"/>`;
    g += `<path d="M${r + 28} ${n(t - 3.6)} Q${n(w * 0.32)} ${n(t + 1.0)} ${n(w * 0.5)} ${n(t - 3.0)} T${w - r - 28} ${n(t - 3.8)}" stroke="${T.capUnder}" stroke-width="1.6" fill="none" opacity=".62" stroke-linecap="round"/>`;
    g += `<path d="M${r + 48} ${n(t + 1.4)} Q${n(w * 0.4)} ${n(t + 3.6)} ${n(w * 0.62)} ${n(t + 1.2)} T${w - r - 44} ${n(t + 1.0)}" stroke="${T.capUnder}" stroke-width="1.1" fill="none" opacity=".36" stroke-linecap="round"/>`;
    for (const [px, py, pr] of [[118, 9, 1.7], [204, 15, 1.2], [264, 8, 1.4], [322, 14, 1.5], [420, 10, 1.3], [488, 16, 1.2], [544, 9, 1.5], [612, 15, 1.2], [682, 9, 1.5], [748, 14, 1.2], [782, 8, 1.3]]) {
      g += `<circle cx="${px}" cy="${py}" r="${pr}" fill="rgba(255,255,255,.88)"/>`;
    }
    // v5: glassy ice crust + hoarfrost glaze along the snow cap
    g += `<path data-qa="ice-crust" d="M${r + 8} ${n(t - 5.4)} Q${n(w * 0.22)} ${n(t - 0.2)} ${n(w * 0.42)} ${n(t - 4.6)} T${n(w * 0.68)} ${n(t - 5.2)} T${w - r - 10} ${n(t - 5.4)}" fill="none" stroke="url(#qa-iceCrust)" stroke-width="2.6" stroke-linecap="round" opacity=".82"/>`;
    g += `<path data-qa="ice-crust" d="M${r + 26} ${n(t - 8.4)} Q${n(w * 0.3)} ${n(t - 4.2)} ${n(w * 0.52)} ${n(t - 8.0)} T${w - r - 30} ${n(t - 8.2)}" fill="none" stroke="rgba(255,255,255,.9)" stroke-width="1.3" stroke-linecap="round" opacity=".62"/>`;
    for (const [cx, cy, cr] of [[r + 34, 4.6, 4.4], [w - r - 40, 5.6, 4.8], [w * 0.52, t - 7.2, 3.4]]) {
      g += `<path d="M${n(cx)} ${n(cy - cr)}L${n(cx + cr * 0.58)} ${n(cy)}L${n(cx)} ${n(cy + cr)}L${n(cx - cr * 0.58)} ${n(cy)}Z" fill="url(#qa-iceCrust)" stroke="${T.frostCrystalEdge}" stroke-width=".5" opacity=".9"/><path d="M${n(cx)} ${n(cy - cr * 0.55)}L${n(cx + cr * 0.3)} ${n(cy)}L${n(cx)} ${n(cy + cr * 0.55)}L${n(cx - cr * 0.3)} ${n(cy)}Z" fill="rgba(255,255,255,.82)"/>`;
    }
  } else {
    g += `<path d="M${r * 0.7} 0.2 H${w - r * 0.7}" stroke="rgba(255,255,255,.95)" stroke-width="1.5" stroke-linecap="round" fill="none" opacity=".88"/>`;
    // v5: frozen crust streak on every panel cap
    g += `<path data-qa="ice-crust" d="M${r + 4} ${n(t - 3.8)} Q${n(w * 0.28)} ${n(t - 0.8)} ${n(w * 0.54)} ${n(t - 3.4)} T${w - r - 4} ${n(t - 3.8)}" fill="none" stroke="url(#qa-iceCrust)" stroke-width="2" stroke-linecap="round" opacity=".82"/>`;
    g += `<path data-qa="ice-crust" d="M${n(w * 0.18)} ${n(t - 5.6)} Q${n(w * 0.36)} ${n(t - 2.6)} ${n(w * 0.56)} ${n(t - 5.2)}" fill="none" stroke="rgba(255,255,255,.9)" stroke-width="${kind === 'tile' ? 1 : 1.2}" stroke-linecap="round" opacity=".62"/>`;
  }
  g += '</g>';
  return g;
}

export function icicle(T, x, y, len, w = 3.2) {
  return `<g data-qa="icicle"><path d="M${n(x - w)} ${n(y)} H${n(x + w)} L${n(x + w * 0.25)} ${n(y + len)} Q${n(x)} ${n(y + len + 2.2)} ${n(x - w * 0.25)} ${n(y + len)} Z" fill="url(#qa-icicle)" stroke="${T.icicleEdge}" stroke-width=".6"/><path d="M${n(x - w * 0.45)} ${n(y + 1)} V${n(y + len * 0.62)}" stroke="rgba(255,255,255,.85)" stroke-width=".85" stroke-linecap="round"/><path d="M${n(x + w * 0.42)} ${n(y + 1.2)} V${n(y + len * 0.4)}" stroke="${T.capUnder}" stroke-width=".6" stroke-linecap="round" opacity=".7"/></g>`;
}

// Soft pillowy snow mound sitting on a panel edge. (x,y) = bottom-left, w = width, h = height.
export function snowPillow(T, x, y, w, h = 6) {
  const d = `M${n(x)} ${n(y)}C${n(x + w * 0.08)} ${n(y - h * 0.95)} ${n(x + w * 0.3)} ${n(y - h * 1.18)} ${n(x + w * 0.48)} ${n(y - h * 0.74)}C${n(x + w * 0.64)} ${n(y - h * 1.26)} ${n(x + w * 0.9)} ${n(y - h * 1.08)} ${n(x + w)} ${n(y)}Z`;
  return `<path d="${d}" fill="url(#qa-capFill)" stroke="${T.capStroke}" stroke-width=".8"/><path d="M${n(x + w * 0.16)} ${n(y - h * 0.38)}Q${n(x + w * 0.44)} ${n(y - h * 0.92)} ${n(x + w * 0.74)} ${n(y - h * 0.42)}" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="1" stroke-linecap="round"/>`;
}

export function drift(T) {
  let g = '<g id="qa-drift">';
  const hi = T.dark ? 'rgba(236,249,255,.62)' : 'rgba(255,255,255,.9)';
  // far rolling snow bank (translucent, behind the main drifts)
  g += `<path d="M0 450 C36 440 82 438 126 444 C168 434 220 446 268 445 C318 452 360 436 414 442 C466 448 506 439 554 443 C606 434 656 448 706 443 C752 438 804 449 840 441 L840 480 L0 480 Z" fill="url(#qa-driftBack)" opacity=".62"/>`;
  g += `<path d="M0 458 C42 447 86 446 130 452 C172 441 224 455 270 453 C322 462 362 444 412 450 C464 458 502 448 550 451 C602 441 652 458 702 452 C750 445 802 458 840 449 L840 480 L0 480 Z" fill="url(#qa-driftBack)"/>`;
  g += `<path d="M0 466 C48 455 96 465 148 459 C200 450 254 465 306 460 C360 469 404 454 458 458 C512 465 556 456 610 459 C664 449 720 465 772 458 C800 453 824 463 840 458 L840 480 L0 480 Z" fill="url(#qa-driftFront)"/>`;
  g += `<path d="M0 466 C48 455 96 465 148 459 C200 450 254 465 306 460 C360 469 404 454 458 458 C512 465 556 456 610 459 C664 449 720 465 772 458 C800 453 824 463 840 458" fill="none" stroke="rgba(255,255,255,.78)" stroke-width="1.7" stroke-linecap="round"/>`;
  g += `<path d="M0 458 C42 447 86 446 130 452 C172 441 224 455 270 453 C322 462 362 444 412 450 C464 458 502 448 550 451 C602 441 652 458 702 452 C750 445 802 458 840 449" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="1.3" stroke-linecap="round"/>`;
  // blowing snow: wind curls and streaks
  for (const [x, y, s, fl, op] of [[112, 448, 1, 1, 0.85], [346, 443, 0.9, -1, 0.8], [588, 447, 1, 1, 0.82], [742, 443, 0.85, -1, 0.75]]) {
    g += `<path d="M${n(x)} ${n(y)}c${n(18 * s * fl)} -3 ${n(30 * s * fl)} -1 ${n(34 * s * fl)} 2c${n(4 * s * fl)} 3 ${n(-2 * s * fl)} 6 ${n(-8 * s * fl)} 4c${n(-5 * s * fl)} -2 ${n(-3 * s * fl)} -6 ${n(2 * s * fl)} -5" fill="none" stroke="${hi}" stroke-width="${n(1.5 * s)}" stroke-linecap="round" opacity="${op}"/>`;
  }
  for (const [x, y, rx, rot, op] of [[182, 444, 9, -14, 0.7], [292, 438, 7, -10, 0.6], [468, 440, 10, -16, 0.65], [664, 442, 8, -12, 0.6], [786, 438, 7, -10, 0.6]]) {
    g += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="1.5" fill="rgba(255,255,255,${op})" transform="rotate(${rot} ${x} ${y})"/>`;
  }
  for (const [sx, sy, sr, oc] of [[110, 469, 2.8, T.sparkGold], [236, 466, 1.8, T.spark], [318, 470, 2.2, T.sparkIce], [420, 465, 3.0, T.sparkGold], [530, 470, 2.0, T.spark], [612, 466, 2.6, T.sparkIce], [700, 469, 2.8, T.sparkGold], [756, 465, 1.8, T.spark], [160, 473, 2.0, T.sparkIce], [476, 472, 2.2, T.sparkIce]]) {
    g += sparkle(sx, sy, sr, oc, 0.95);
  }
  g += '</g>';
  return g;
}

// Gift box with ribbon, bow, gloss and optional dotted pattern / tag.
export function giftBox(T, o) {
  const { x, y, w, h, grad, ribbon, dots = false, tag = false, rot = 0 } = o;
  const cx = x + w / 2, lidH = Math.max(5.2, h * 0.24), r = Math.max(2.2, Math.min(3.8, w * 0.11));
  const ribW = Math.max(3.0, w * 0.16), ribH = Math.max(3.0, h * 0.17), bw = w * 0.34, bh = Math.max(5.6, h * 0.3);
  let g = rot ? `<g transform="rotate(${rot} ${n(cx)} ${n(y + h / 2)})">` : '<g>';
  g += `<rect x="${n(x)}" y="${n(y + lidH * 0.5)}" width="${w}" height="${n(h - lidH * 0.5)}" rx="${n(r)}" fill="url(#qa-${grad})" stroke="${T.giftEdge}" stroke-width=".75"/>`;
  g += `<rect x="${n(x + 1.8)}" y="${n(y + lidH + 1.6)}" width="${n(Math.max(2.2, w * 0.16))}" height="${n(Math.max(3, h - lidH - 4))}" rx="${n(r * 0.6)}" fill="rgba(255,255,255,.2)"/>`;
  if (dots) {
    for (const [fx, fy] of [[0.24, 0.62], [0.76, 0.62], [0.24, 0.83], [0.76, 0.83]]) {
      g += `<circle cx="${n(x + w * fx)}" cy="${n(y + h * fy)}" r="${n(Math.max(1.05, w * 0.04))}" fill="rgba(255,255,255,.42)"/>`;
    }
  }
  g += `<rect x="${n(cx - ribW / 2)}" y="${n(y + lidH)}" width="${n(ribW)}" height="${n(h - lidH)}" fill="url(#qa-${ribbon})" stroke="${T.ribEdge}" stroke-width=".45"/>`;
  g += `<rect x="${x}" y="${n(y + h * 0.64 - ribH / 2)}" width="${w}" height="${n(ribH)}" fill="url(#qa-${ribbon})" stroke="${T.ribEdge}" stroke-width=".45"/>`;
  g += `<rect x="${n(x - 1.5)}" y="${y}" width="${n(w + 3)}" height="${n(lidH)}" rx="${n(r * 0.86)}" fill="url(#qa-${grad})" stroke="${T.giftEdge}" stroke-width=".75"/>`;
  g += `<rect x="${n(x - 0.2)}" y="${n(y + 1.1)}" width="${n(w + 0.4)}" height="${n(Math.min(2.6, lidH * 0.38))}" rx="${n(Math.min(1.3, lidH * 0.19))}" fill="rgba(255,255,255,.3)"/>`;
  g += `<rect x="${n(cx - ribW / 2)}" y="${n(y - 0.4)}" width="${n(ribW)}" height="${n(lidH + 0.4)}" fill="url(#qa-${ribbon})" stroke="${T.ribEdge}" stroke-width=".45"/>`;
  for (const s of [-1, 1]) {
    g += `<path d="M${n(cx)} ${n(y + 1.4)} C${n(cx + s * bw * 0.9)} ${n(y - bh)} ${n(cx + s * bw * 1.7)} ${n(y - bh * 0.15)} ${n(cx + s * bw * 1.35)} ${n(y + 2.3)} C${n(cx + s * bw * 0.8)} ${n(y + bh * 0.32)} ${n(cx + s * bw * 0.25)} ${n(y + 2.6)} ${n(cx)} ${n(y + 1.4)} Z" fill="url(#qa-${ribbon})" stroke="${T.ribEdge}" stroke-width=".55" stroke-linejoin="round"/>`;
    g += `<path d="M${n(cx + s * bw * 0.34)} ${n(y + 0.3)} C${n(cx + s * bw * 0.62)} ${n(y - bh * 0.35)} ${n(cx + s * bw * 0.9)} ${n(y - bh * 0.15)} ${n(cx + s * bw * 0.95)} ${n(y + 1.2)}" fill="none" stroke="rgba(255,255,255,.5)" stroke-width=".7" stroke-linecap="round"/>`;
  }
  g += `<circle cx="${n(cx)}" cy="${n(y + 1.8)}" r="${n(ribW * 0.62)}" fill="url(#qa-${ribbon})" stroke="${T.ribEdge}" stroke-width=".5"/>`;
  if (tag) {
    g += `<g transform="rotate(14 ${n(x + w - 6)} ${n(y + 13)})"><rect x="${n(x + w - 10)}" y="${n(y + 8)}" width="8.4" height="10.6" rx="1.7" fill="#F6FCFF" stroke="${T.giftEdge}" stroke-width=".5"/><circle cx="${n(x + w - 5.8)}" cy="${n(y + 10.4)}" r="1" fill="#E23A2E"/><path d="M${n(x + w - 8.2)} ${n(y + 13.4)} h4.6 M${n(x + w - 8.2)} ${n(y + 15.6)} h3.2" stroke="#3A5878" stroke-width=".8" stroke-linecap="round"/></g>`;
  }
  // snow dusting on lid
  g += `<path d="M${n(x + 1.4)} ${n(y + 0.2)} Q${n(x + w * 0.26)} ${n(y - 2.4)} ${n(x + w * 0.52)} ${n(y - 0.2)} T${n(x + w - 1)} ${n(y + 0.1)}" stroke="rgba(255,255,255,.9)" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".9"/>`;
  g += `<ellipse cx="${n(x + w * 0.2)}" cy="${n(y - 0.4)}" rx="${n(w * 0.12)}" ry="1.3" fill="#FFFFFF" opacity=".92"/>`;
  g += '</g>';
  return g;
}

export function holly(T, bx, by, leaves, berries, scale = 1) {
  let g = `<g transform="translate(${bx} ${by}) scale(${scale})">`;
  for (const [ang, sc] of leaves) {
    g += `<g transform="rotate(${ang}) scale(${sc})"><path d="${LEAF}" fill="${T.leaf}" stroke="${T.leafEdge}" stroke-width="${n(1.1 / sc)}"/><path d="M3 0L32 0" fill="none" stroke="${T.leafRib}" stroke-width="1.1" stroke-linecap="round"/><path d="M4-3C10-10 20-11 31-6.5" fill="none" stroke="${T.leafEdge}" stroke-width="1.1" stroke-linecap="round" opacity=".8"/></g>`;
  }
  for (const [dx, dy, r] of berries) {
    g += `<circle cx="${dx}" cy="${dy}" r="${r}" fill="url(#qa-berry)"/><circle cx="${n(dx - 0.35 * r)}" cy="${n(dy - 0.38 * r)}" r="${n(0.3 * r)}" fill="rgba(255,255,255,.8)"/>`;
  }
  g += '</g>';
  return g;
}

export function candyCane(T, x, y, s = 1, rot = 0) {
  const d = 'M2.2 26V9.4a5.4 5.4 0 0 1 10.8 0v1.8';
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="${d}" fill="none" stroke="rgba(3,9,20,.35)" stroke-width="5.8" stroke-linecap="round" transform="translate(0.9 1)"/><path d="${d}" fill="none" stroke="#F6FCFF" stroke-width="4.6" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#E23A2E" stroke-width="4.6" stroke-dasharray="2.1 3.3"/><path d="${d}" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1" stroke-linecap="round" stroke-dasharray="1.1 5" transform="translate(-1.1 0)"/></g>`;
}

export function snowman(T, cx, gy, s = 1) {
  const g = [];
  g.push(`<ellipse cx="${cx}" cy="${gy + 0.6}" rx="${18 * s}" ry="${4 * s}" fill="rgba(4,10,22,.35)" opacity=".55"/>`);
  g.push(`<g stroke="${T.twig}" stroke-width="${(2.1 * s).toFixed(2)}" stroke-linecap="round" fill="none"><path d="M${n(cx - 8.6 * s)} ${n(gy - 12 * s)} L${n(cx - 17 * s)} ${n(gy - 17.5 * s)} M${n(cx - 13.6 * s)} ${n(gy - 15.4 * s)} L${n(cx - 14.4 * s)} ${n(gy - 20 * s)}"/><path d="M${n(cx + 8.6 * s)} ${n(gy - 12 * s)} L${n(cx + 17 * s)} ${n(gy - 17 * s)} M${n(cx + 13.8 * s)} ${n(gy - 15 * s)} L${n(cx + 15.4 * s)} ${n(gy - 19.6 * s)}"/></g>`);
  g.push(`<circle cx="${cx}" cy="${n(gy - 10.2 * s)}" r="${n(10.4 * s)}" fill="url(#qa-snowman)"/>`);
  g.push(`<path d="M${n(cx + 4.4 * s)} ${n(gy - 19.8 * s)} A${n(10.4 * s)} ${n(10.4 * s)} 0 0 1 ${n(cx + 5.4 * s)} ${n(gy - 1.4 * s)} A${n(8.4 * s)} ${n(9.4 * s)} 0 0 0 ${n(cx + 4.4 * s)} ${n(gy - 19.8 * s)} Z" fill="${T.snowShade}" opacity=".6"/>`);
  g.push(`<circle cx="${cx}" cy="${n(gy - 26 * s)}" r="${n(7.1 * s)}" fill="url(#qa-snowman)"/>`);
  g.push(`<path d="M${n(cx - 7.4 * s)} ${n(gy - 20.8 * s)} Q${cx} ${n(gy - 18.2 * s)} ${n(cx + 7.4 * s)} ${n(gy - 21 * s)} L${n(cx + 7.6 * s)} ${n(gy - 18.6 * s)} Q${cx} ${n(gy - 15.8 * s)} ${n(cx - 7.6 * s)} ${n(gy - 18.4 * s)} Z" fill="url(#qa-gRed)" stroke="${T.giftEdge}" stroke-width="${(.5 * s).toFixed(2)}"/>`);
  g.push(`<path d="M${n(cx + 3.4 * s)} ${n(gy - 19.4 * s)} L${n(cx + 8.2 * s)} ${n(gy - 11.2 * s)} L${n(cx + 4.8 * s)} ${n(gy - 10.4 * s)} L${n(cx + 0.6 * s)} ${n(gy - 18.6 * s)} Z" fill="url(#qa-gRed)" stroke="${T.giftEdge}" stroke-width="${(.5 * s).toFixed(2)}"/>`);
  g.push(`<path d="M${n(cx + 1.9 * s)} ${n(gy - 17.9 * s)} L${n(cx + 5.9 * s)} ${n(gy - 18.8 * s)} M${n(cx + 3.3 * s)} ${n(gy - 15.2 * s)} L${n(cx + 7.2 * s)} ${n(gy - 16 * s)}" stroke="rgba(255,214,120,.9)" stroke-width="${(1.1 * s).toFixed(2)}" stroke-linecap="round"/>`);
  for (const [dy, r] of [[-13.2, 1.15], [-9.4, 1.25], [-5.6, 1.35]]) {
    g.push(`<circle cx="${cx}" cy="${n(gy + dy * s)}" r="${n(r * s)}" fill="${T.coal}"/><circle cx="${n(cx - 0.35 * s)}" cy="${n(gy + (dy - 0.35) * s)}" r="${n(0.4 * s)}" fill="rgba(255,255,255,.45)"/>`);
  }
  g.push(`<circle cx="${n(cx - 2.5 * s)}" cy="${n(gy - 27.6 * s)}" r="${n(0.95 * s)}" fill="${T.coal}"/><circle cx="${n(cx + 2.5 * s)}" cy="${n(gy - 27.6 * s)}" r="${n(0.95 * s)}" fill="${T.coal}"/>`);
  g.push(`<path d="M${n(cx - 3.6 * s)} ${n(gy - 24.2 * s)} Q${n(cx - 1.6 * s)} ${n(gy - 22.8 * s)} ${cx} ${n(gy - 24.3 * s)} Q${n(cx + 1.6 * s)} ${n(gy - 22.8 * s)} ${n(cx + 3.6 * s)} ${n(gy - 24.2 * s)}" fill="none" stroke="${T.coal}" stroke-width="${n(0.85 * s)}" stroke-linecap="round" stroke-dasharray="${n(0.9 * s)} ${n(1.3 * s)}"/>`);
  g.push(`<path d="M${n(cx + 0.2 * s)} ${n(gy - 26.6 * s)} L${n(cx + 8.8 * s)} ${n(gy - 25.2 * s)} L${n(cx + 0.6 * s)} ${n(gy - 24.2 * s)} Z" fill="url(#qa-carrot)" stroke="rgba(120,50,0,.4)" stroke-width="${(.4 * s).toFixed(2)}" stroke-linejoin="round"/>`);
  g.push(`<rect x="${n(cx - 9.2 * s)}" y="${n(gy - 34.6 * s)}" width="${n(18.4 * s)}" height="${n(3.2 * s)}" rx="${n(1.6 * s)}" fill="url(#qa-hatG)"/>`);
  g.push(`<path d="M${n(cx - 6.2 * s)} ${n(gy - 34.2 * s)} L${n(cx - 6.6 * s)} ${n(gy - 45.4 * s)} Q${n(cx - 6.6 * s)} ${n(gy - 46.6 * s)} ${n(cx - 5.2 * s)} ${n(gy - 46.6 * s)} L${n(cx + 5.4 * s)} ${n(gy - 46.6 * s)} Q${n(cx + 6.6 * s)} ${n(gy - 46.6 * s)} ${n(cx + 6.5 * s)} ${n(gy - 45.4 * s)} L${n(cx + 6.2 * s)} ${n(gy - 34.2 * s)} Z" fill="url(#qa-hatG)"/>`);
  g.push(`<path d="M${n(cx - 6.3 * s)} ${n(gy - 37.4 * s)} H${n(cx + 6.2 * s)}" stroke="#E4572E" stroke-width="${n(2.4 * s)}" opacity=".95"/>`);
  g.push(`<path d="M${n(cx - 4.4 * s)} ${n(gy - 44.8 * s)} L${n(cx - 4 * s)} ${n(gy - 36 * s)}" stroke="rgba(165,228,255,.35)" stroke-width="${n(1.1 * s)}" stroke-linecap="round"/>`);
  g.push(`<path d="M${n(cx - 7.6 * s)} ${n(gy - 34.4 * s)} Q${n(cx - 3 * s)} ${n(gy - 36 * s)} ${n(cx + 2 * s)} ${n(gy - 34.8 * s)}" stroke="rgba(255,255,255,.92)" stroke-width="${n(1.5 * s)}" stroke-linecap="round" fill="none"/>`);
  g.push(`<ellipse cx="${n(cx + 0.8 * s)}" cy="${n(gy - 35.9 * s)}" rx="${n(4.8 * s)}" ry="${n(1.4 * s)}" fill="#F8FDFF" opacity=".92"/>`);
  return `<g>${g.join('')}</g>`;
}

// Pine-needle garland swag with glowing lamps, snow clumps, crystal drops and a gold star.
export const SWAG = { x0: 432, y0: 33, x1: 730, y1: 33, qx: 582, qy: 92 };
export const swagPt = (t) => {
  const u = 1 - t, { x0, y0, x1, y1, qx, qy } = SWAG;
  return [u * u * x0 + 2 * u * t * qx + t * t * x1, u * u * y0 + 2 * u * t * qy + t * t * y1];
};
export const SWAG_BULBS = [0.08, 0.2, 0.32, 0.44, 0.56, 0.68, 0.8, 0.92];
export const SWAG_BULB_COLS = [0, 1, 2, 3, 1, 0, 2, 3];

export function garland(T, anim) {
  const { x0, y0, x1, y1, qx, qy } = SWAG;
  const pt = swagPt;
  const tan = (t) => { const u = 1 - t; const dx = 2 * u * (qx - x0) + 2 * t * (x1 - qx), dy = 2 * u * (qy - y0) + 2 * t * (y1 - qy); const l = Math.hypot(dx, dy); return [dx / l, dy / l]; };
  let g = '<g id="qa-garland">';
  const wire = `M${x0} ${y0}Q${qx} ${qy} ${x1} ${y1}`;
  // v7: the swag is hung from the card's frozen top edge instead of floating in mid-air.
  for (const hx of [x0, x1]) {
    g += `<path d="M${hx} 1.4V${y0}" stroke="rgba(8,20,34,.7)" stroke-width="1.2"/>`;
    g += `<circle cx="${hx}" cy="2.6" r="2.2" fill="url(#qa-crystal)" stroke="${T.icicleEdge}" stroke-width=".5"/>`;
  }
  g += `<path d="${wire}" fill="none" stroke="${T.dark ? 'rgba(2,8,18,.55)' : 'rgba(20,70,110,.28)'}" stroke-width="3.4" stroke-linecap="round" transform="translate(0 2.4)"/>`;
  g += `<path d="${wire}" fill="none" stroke="#143B2C" stroke-width="4.8" stroke-linecap="round"/>`;
  g += `<path d="${wire}" fill="none" stroke="#2F7E58" stroke-width="2.1" stroke-linecap="round"/>`;
  g += `<path d="${wire}" fill="none" stroke="rgba(170,240,205,.4)" stroke-width=".8" stroke-dasharray="1.5 6" stroke-linecap="round"/>`;
  const rnd = rng(4242);
  const N = 66;
  for (let i = 0; i <= N; i++) {
    const t = 0.02 + (0.96 * i) / N; const [x, y] = pt(t); const [, ty] = tan(t); const side = i % 2 ? 1 : -1;
    const base = Math.atan2(ty, tan(t)[0]);
    const col = ['#1C5A40', '#2A7A56', '#3E9A70', '#154A34'][i % 4];
    for (let j = 0; j < 2; j++) {
      const ang = base + (side + (j ? -0.5 : 0)) * (0.85 + rnd() * 0.6); const len = (4.6 + rnd() * 3.8) * (j ? 0.8 : 1);
      g += `<path d="M${n(x)} ${n(y)}L${n(x + Math.cos(ang) * len)} ${n(y + Math.sin(ang) * len)}" stroke="${col}" stroke-width="${j ? 1.05 : 1.4}" stroke-linecap="round"/>`;
    }
    if (i % 2 === 0) {
      const ang2 = base - side * (1.05 + rnd() * 0.45); const l2 = 3.2 + rnd() * 2.4;
      g += `<path d="M${n(x)} ${n(y)}L${n(x + Math.cos(ang2) * l2)} ${n(y + Math.sin(ang2) * l2)}" stroke="${col}" stroke-width="1.15" stroke-linecap="round"/>`;
    }
    if (i % 3 === 1) {
      const fa = base - side * (0.5 + rnd() * 0.4); const fl = 2.4 + rnd() * 2.0;
      g += `<path d="M${n(x)} ${n(y)}L${n(x + Math.cos(fa) * fl)} ${n(y + Math.sin(fa) * fl)}" stroke="rgba(238,251,255,.8)" stroke-width="1" stroke-linecap="round"/>`;
    }
  }
  // snow clumps resting on the needles
  for (const t of [0.05, 0.13, 0.21, 0.29, 0.37, 0.45, 0.55, 0.63, 0.71, 0.79, 0.87, 0.95]) {
    const [x, y] = pt(t);
    g += `<ellipse cx="${n(x)}" cy="${n(y - 1.8)}" rx="${n(2.4 + (t * 7 % 1.6))}" ry="1.6" fill="#F8FDFF" opacity=".92"/>`;
  }
  for (const [ax, ay] of [[x0, y0], [x1, y1]]) {
    g += `<circle cx="${ax}" cy="${ay}" r="4.2" fill="url(#qa-starG)" stroke="rgba(120,70,5,.55)" stroke-width=".6"/><circle cx="${ax - 1.1}" cy="${ay - 1.3}" r="1.25" fill="rgba(255,255,255,.85)"/>`;
  }
  for (const t of [0.14, 0.26, 0.38, 0.62, 0.74, 0.86]) {
    const [bx, by] = pt(t);
    g += `<circle cx="${n(bx)}" cy="${n(by + 3.4)}" r="2.1" fill="url(#qa-ornGold)" stroke="rgba(120,70,5,.5)" stroke-width=".4"/><circle cx="${n(bx - 0.6)}" cy="${n(by + 2.7)}" r=".65" fill="rgba(255,255,255,.85)"/>`;
  }
  // tiny ice beads
  for (const t of [0.17, 0.23, 0.35, 0.41, 0.59, 0.65, 0.77, 0.83]) {
    const [bx, by] = pt(t);
    g += `<circle cx="${n(bx)}" cy="${n(by + 2.8)}" r="1.35" fill="url(#qa-ornIce)" stroke="rgba(30,110,160,.35)" stroke-width=".3"/><circle cx="${n(bx - 0.35)}" cy="${n(by + 2.4)}" r=".45" fill="rgba(255,255,255,.9)"/>`;
  }
  // crystal drops hanging from the swag
  for (const t of [0.3, 0.7]) {
    const [cx, cy] = pt(t);
    g += `<path d="M${n(cx)} ${n(cy)}v5.4" stroke="rgba(8,20,34,.65)" stroke-width="1"/>`;
    g += `<g transform="translate(${n(cx)} ${n(cy + 5.4)})"><path d="M0 0L3.6 4.2L0 11L-3.6 4.2Z" fill="url(#qa-crystal)" stroke="${T.icicleEdge}" stroke-width=".5"/><path d="M-1.2 4.2L0 1.2L1.1 4.2L0 8.6Z" fill="rgba(255,255,255,.62)"/><circle cx="-1" cy="3.6" r=".8" fill="rgba(255,255,255,.9)"/></g>`;
  }
  SWAG_BULBS.forEach((t, i) => {
    const [x, y] = pt(t); const k = SWAG_BULB_COLS[i];
    const inner = `<circle cy="4.4" r="12.5" fill="url(#qa-bulbGlow${k})"/><rect x="-2.9" y="-.8" width="5.8" height="3.6" rx="1.2" fill="${T.dark ? '#D9B25C' : '#B98A2E'}" stroke="rgba(60,35,5,.5)" stroke-width=".45"/><ellipse data-qa="bulb" cy="6" rx="3.7" ry="5.3" fill="url(#qa-bulbLamp${k})" stroke="rgba(255,255,255,.35)" stroke-width=".5"/><ellipse cx="-1.15" cy="4" rx="1.05" ry="1.7" fill="rgba(255,255,255,.92)"/><path d="M-2.6 8.4Q0 11 2.6 8.4" fill="none" stroke="rgba(255,255,255,.45)" stroke-width=".7" stroke-linecap="round"/><path data-qa="frosted-bulb" d="M2.9 3.8Q3.6 8.6 .2 10.8" fill="none" stroke="rgba(236,252,255,.82)" stroke-width="1" stroke-linecap="round"/><ellipse cx=".3" cy=".9" rx="2.8" ry="1.25" fill="#F8FDFF" opacity=".94"/>`;
    g += `<path d="M${n(x)} ${n(y)}v2.4" stroke="rgba(8,20,34,.7)" stroke-width="1.1"/>`;
    g += `<g transform="translate(${n(x)} ${n(y + 2.4)})">${anim ? `<g class="qa-sway" style="--dl:-${n(i * 0.43, 2)}s"><g class="qa-tw" style="--dl:-${n(i * 0.37, 2)}s">${inner}</g></g>` : inner}</g>`;
  });
  const [sx, sy] = pt(0.5);
  g += `<path d="M${n(sx)} ${n(sy)}v3.2" stroke="rgba(8,20,34,.7)" stroke-width="1.1"/>`;
  const glow = `<circle cx="${n(sx)}" cy="${n(sy + 10.6)}" r="11" fill="url(#qa-bulbGlow0)" opacity=".7"/>${star5(sx, sy + 10.6, 6.2, 0, 'url(#qa-starG)', 'rgba(120,70,5,.55)')}`;
  g += anim ? `<g class="qa-sway" style="--dl:-1.1s"><g class="qa-tw" style="--dl:-1.9s">${glow}</g></g>` : glow;
  g += '</g>';
  return g;
}

// Bottom-left cluster (v5, compact below the window): pine, two gifts, candy cane, holly, snow piles.
export function clusterLeft(T) {
  let g = '<g id="qa-cluster-left">';
  g += `<path d="M8 472 C11 459 26 452 42 454 C58 449 70 458 74 472 Z" fill="url(#qa-mound)"/>`;
  g += `<use href="#qa-pine" transform="translate(23 472) scale(.60)"/>`;
  g += giftBox(T, { x: 31.5, y: 449, w: 22, h: 21, grad: 'gRed', ribbon: 'rGold', dots: true, rot: -2 });
  g += giftBox(T, { x: 45, y: 458, w: 15, h: 14, grad: 'gBlue', ribbon: 'rRed', rot: -1 });
  g += candyCane(T, 56, 443, 0.55, 9);
  g += holly(T, 60, 468, [[-150, 0.36], [-30, 0.32], [100, 0.24]], [[-2, -2.2, 1.8], [3.2, -1.4, 1.6], [0.4, 1.8, 1.4]]);
  g += `<path d="M10 470 C17 462 36 460 51 464 C63 461 72 465 76 472 Z" fill="url(#qa-capFill)" stroke="${T.capStroke}" stroke-width=".8"/>`;
  g += `<ellipse cx="22" cy="470.4" rx="9" ry="1.7" fill="rgba(255,255,255,.85)"/>`;
  g += sparkle(20, 444, 3.2, T.sparkGold, 0.95);
  g += sparkle(72, 443, 2.2, T.sparkIce, 0.9);
  g += sparkle(69, 454, 1.7, T.spark, 0.85);
  g += '</g>';
  return g;
}

// Bottom-right cluster (v5, compact below the window): snowman, decorated pine, gift, holly, snow piles.
export function clusterRight(T) {
  let g = '<g id="qa-cluster-right">';
  g += `<path d="M744 472 C747 459 764 452 783 454 C800 449 820 456 828 472 Z" fill="url(#qa-mound)"/>`;
  g += `<use href="#qa-pine" transform="translate(810 472.5) scale(.60)"/>`;
  g += giftBox(T, { x: 755, y: 459, w: 14, h: 12.5, grad: 'gRed', ribbon: 'rGold', rot: 4 });
  g += snowman(T, 787, 472.5, 0.62);
  g += holly(T, 773, 467, [[-158, 0.30], [-40, 0.26], [92, 0.22]], [[-1.4, -1.4, 1.5], [2.2, -1.0, 1.3]]);
  g += `<path d="M762 471 C768 463 790 461 803 465 C814 462 822 466 826 473 Z" fill="url(#qa-capFill)" stroke="${T.capStroke}" stroke-width=".8"/>`;
  g += `<ellipse cx="808" cy="471" rx="9" ry="1.6" fill="rgba(255,255,255,.85)"/>`;
  g += sparkle(821, 441, 2.8, T.sparkGold, 0.95);
  g += sparkle(752, 447, 2.0, T.spark, 0.9);
  g += sparkle(802, 456, 1.7, T.sparkIce, 0.85);
  g += '</g>';
  return g;
}

function bauble(T, o, anim) {
  const { x, cy, r, grad, glow, ring, topFrom, dl = '0s' } = o;
  const top = cy - r;
  const capW = r * 0.5, capH = Math.max(2.6, r * 0.34), capTop = top - capH;
  let g = '<g data-qa="hanging-ornament">';
  g += `<path d="M${n(x)} ${n(topFrom)}V${n(capTop - 0.5)}" stroke="${T.dark ? 'rgba(210,236,255,.72)' : 'rgba(50,110,160,.6)'}" stroke-width="1"/>`;
  let b = '';
  b += `<circle cx="${n(x)}" cy="${n(cy + 1)}" r="${n(r * 2.05)}" fill="url(#qa-${glow})" opacity=".5"/>`;
  b += `<circle cx="${n(x)}" cy="${n(cy)}" r="${n(r)}" fill="url(#qa-${grad})" stroke="${ring}" stroke-width=".85"/>`;
  b += `<ellipse cx="${n(x)}" cy="${n(cy + r * 0.46)}" rx="${n(r * 0.58)}" ry="${n(r * 0.25)}" fill="rgba(255,255,255,.26)"/>`;
  b += `<path d="M${n(x - r * 0.56)} ${n(cy - r * 0.26)}A${n(r * 0.64)} ${n(r * 0.64)} 0 0 1 ${n(x + r * 0.12)} ${n(cy - r * 0.64)}" fill="none" stroke="rgba(255,255,255,.88)" stroke-width="${n(Math.max(1, r * 0.17))}" stroke-linecap="round"/>`;
  b += `<circle cx="${n(x - r * 0.36)}" cy="${n(cy - r * 0.42)}" r="${n(Math.max(1, r * 0.16))}" fill="rgba(255,255,255,.94)"/>`;
  b += `<circle cx="${n(x + r * 0.34)}" cy="${n(cy + r * 0.34)}" r="${n(Math.max(0.9, r * 0.12))}" fill="rgba(255,255,255,.55)"/>`;
  b += `<rect x="${n(x - capW / 2)}" y="${n(capTop)}" width="${n(capW)}" height="${n(capH)}" rx="${n(capH * 0.32)}" fill="url(#qa-starG)" stroke="rgba(120,70,5,.5)" stroke-width=".4"/>`;
  b += `<ellipse cx="${n(x - capW * 0.08)}" cy="${n(capTop + 0.2)}" rx="${n(capW * 0.74)}" ry="${n(capH * 0.44)}" fill="${T.capTop}" opacity=".95"/>`;
  b += `<ellipse cx="${n(x - capW * 0.2)}" cy="${n(capTop - 0.5)}" rx="${n(capW * 0.42)}" ry="${n(capH * 0.26)}" fill="rgba(255,255,255,.95)"/>`;
  // v5: frozen lower-right crescent + rime bead on each glass bauble
  b += `<path data-qa="frosted-ornament" d="M${n(x - r * 0.56)} ${n(cy + r * 0.42)}A${n(r * 0.72)} ${n(r * 0.72)} 0 0 0 ${n(x + r * 0.5)} ${n(cy + r * 0.62)}" fill="none" stroke="rgba(236,252,255,.78)" stroke-width="${n(Math.max(.8, r * 0.15))}" stroke-linecap="round"/>`;
  b += `<path d="M${n(x + r * 0.62)} ${n(cy + r * 0.08)}l${n(r * 0.22)} ${n(r * 0.22)}l${n(-r * 0.22)} ${n(r * 0.22)}l${n(-r * 0.22)} ${n(-r * 0.22)}Z" fill="rgba(240,252,255,.82)"/>`;
  g += anim ? `<g class="qa-sway" style="--dl:${dl}">${b}</g>` : b;
  g += '</g>';
  return g;
}

// Hanging glass baubles: left gold, and a trio over the date pill on the right.
export function edgeOrnaments(T, anim) {
  let g = '<g id="qa-edge-orn">';
  const warmRing = T.dark ? 'rgba(255,240,200,.68)' : 'rgba(120,70,5,.48)';
  const iceRing = T.dark ? 'rgba(230,248,255,.75)' : 'rgba(30,110,160,.55)';
  g += bauble(T, { x: 46, cy: 61, r: 6.8, grad: 'ornGold', glow: 'bulbGlow0', ring: warmRing, topFrom: 1.4, dl: '-0.6s' }, anim);
  g += bauble(T, { x: 744, cy: 60, r: 7.4, grad: 'ornRed', glow: 'bulbGlow1', ring: T.dark ? 'rgba(255,225,215,.7)' : 'rgba(140,40,20,.45)', topFrom: 1.4, dl: '-1.4s' }, anim);
  g += bauble(T, { x: 772, cy: 61, r: 6.4, grad: 'ornGold', glow: 'bulbGlow0', ring: warmRing, topFrom: 1.4, dl: '-2.1s' }, anim);
  g += bauble(T, { x: 798.5, cy: 62, r: 6.8, grad: 'ornIce', glow: 'bulbGlow2', ring: iceRing, topFrom: 1.4, dl: '-2.8s' }, anim);
  g += '</g>';
  return g;
}
