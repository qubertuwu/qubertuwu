// Reusable Qubert winter decor (same visual language as about/hero/socials).
import { C, f, R, rgbL, lin, rad, urad, rng, stops } from './base.mjs';

// ---------------------------------------------------------------- frost ferns
export function fern(x, y, angle, len, seed, depth = 2) {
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

export function fernSvg(levels, color, width, opacities = [0.7, 0.54, 0.4]) {
  return levels
    .map((segs, i) =>
      segs.length
        ? `<path d="${segs.join('')}" fill="none" stroke="${color}" stroke-width="${f(width * [1, 0.7, 0.5][i], 2)}" stroke-linecap="round" stroke-linejoin="round" opacity="${opacities[i]}"/>`
        : ''
    )
    .join('');
}

export function crystalStar(cx, cy, r, rot, seed) {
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

// ---------------------------------------------------------------- snow symbols
export function flakeDef() {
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

// A tiny 8-point crystal for the winter toy symbols (same motif as v9.19).
export function miniFlakeDef() {
  return `<g id="q-mini-flk" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round"><path d="M0 -4V4M-3.5 -2L3.5 2M-3.5 2L3.5 -2M-1.8 -3.4L0 -2L1.8 -3.4M-1.8 3.4L0 2L1.8 3.4"/></g>`;
}

// Continuous snow blanket hugging the top edge of a rounded panel.
export function capPath(w, r, { t = 9, amp = 2.2, waves = 8, hang = null } = {}) {
  const H = hang == null ? r * 0.8 : hang;
  const Rr = r + 2, k = 0.5523 * Rr;
  let d = `M-2 ${f(H, 1)}V${f(r - 2, 1)}C-2 ${f(r - 2 - k, 1)} ${f(r - 2 - k, 1)} -2 ${f(r - 2, 1)} -2H${f(w - r + 2, 1)}C${f(w - r + 2 + k, 1)} -2 ${f(w + 2, 1)} ${f(r - 2 - k, 1)} ${f(w + 2, 1)} ${f(r - 2, 1)}V${f(H, 1)}`;
  const xa = w - r * 0.55, xb = r * 0.55, n = waves, step = (xa - xb) / n;
  d += `C${f(w - 2, 1)} ${f(H + 2.4, 1)} ${f(xa + 6, 1)} ${f(t + 3, 1)} ${f(xa, 1)} ${f(t + 2, 1)}`;
  for (let i = 0; i < n; i++) {
    const sx = xa - i * step, ex = xa - (i + 1) * step, mx = (sx + ex) / 2;
    const dip = i % 2 ? t - amp * 0.6 : t + amp * 0.5;
    const ctl = i % 2 ? t - amp * 2.1 : t + amp * 2.3;
    d += `Q${f(mx, 1)} ${f(ctl, 1)} ${f(ex, 1)} ${f(dip, 1)}`;
  }
  d += `C${f(xb - 6, 1)} ${f(t + 3, 1)} 2 ${f(H + 2.4, 1)} -2 ${f(H, 1)}Z`;
  return d;
}

// Small New Year decor symbols (gingerbread, gift, cane, bell, holly, ball, pine).
export function decorDefs(T) {
  return `<g id="q-ginger"><circle cx="6" cy="3.4" r="3.1" fill="${T.decoBark}"/><path d="M6 6.2c-2.8 0-3.6 2-3.6 3.9v3c0 1.3.8 2 1.9 2h3.4c1.1 0 1.9-.7 1.9-2v-3c0-1.9-.8-3.9-3.6-3.9Z" fill="${T.decoBark}"/><path d="M2.9 8.1.5 10.4M9.1 8.1l2.4 2.3M4.4 15.1 3.3 19M7.6 15.1l1.1 3.9" stroke="${T.decoBark}" stroke-width="2.4" stroke-linecap="round"/><circle cx="4.9" cy="3.1" r=".62" fill="${T.snowTop}"/><circle cx="7.1" cy="3.1" r=".62" fill="${T.snowTop}"/><path d="M4.9 4.4c.7.6 1.5.6 2.2 0" stroke="${T.snowTop}" stroke-width=".55" fill="none" stroke-linecap="round"/><circle cx="6" cy="9.7" r=".7" fill="${T.decoGold}"/><circle cx="6" cy="12.2" r=".7" fill="${T.decoGold}"/></g>
<g id="q-gift"><rect x="1.4" y="4.4" width="13.2" height="9.6" rx="1.5" fill="${T.decoBox}" stroke="${T.decoBoxEdge}" stroke-width=".7"/><rect x="0" y="1" width="16" height="4.2" rx="1.3" fill="${T.decoLid}" stroke="${T.decoBoxEdge}" stroke-width=".7"/><path d="M8 1v13" stroke="${T.decoGold}" stroke-width="1.8"/><path d="M.9 3.1h14.2" stroke="${T.decoGold}" stroke-width="1" opacity=".75"/><path d="M8 1.2C6.1-1.6 3.2-.7 4.1 1.1 4.8 2.3 6.8 1.7 8 1.2Z" fill="${T.decoGold}"/><path d="M8 1.2C9.9-1.6 12.8-.7 11.9 1.1 11.2 2.3 9.2 1.7 8 1.2Z" fill="${T.decoGold}"/></g>
<g id="q-cane" fill="none" stroke-linecap="round"><path d="M2.2 23V8.2a5 5 0 0 1 10 0v1.6" stroke="${T.snowTop}" stroke-width="3.4"/><path d="M2.2 23V8.2a5 5 0 0 1 10 0v1.6" stroke="${T.decoRed}" stroke-width="3.4" stroke-dasharray="1.6 3.2"/></g>
<g id="q-bell"><path d="M-4.2 4.4C-4.2-.6-2.3-3.4 0-3.4S4.2-.6 4.2 4.4l1.3 1.7H-5.5Z" fill="${T.decoGold}" stroke="${T.decoBoxEdge}" stroke-width=".5"/><path d="M-4.9 5.4h9.8" stroke="${T.decoBoxEdge}" stroke-width=".5" opacity=".7"/><rect x="-1.5" y="-5" width="3" height="1.8" rx=".9" fill="${T.decoGold}"/><circle cx="0" cy="7" r="1.4" fill="${T.decoGold}" stroke="${T.decoBoxEdge}" stroke-width=".4"/><path d="M-3.1 2.6C-3.1-.6-1.7-2.4 0-2.4" stroke="${T.snowTop}" stroke-width=".75" opacity=".55" fill="none" stroke-linecap="round"/></g>
<g id="q-holly"><g fill="${T.decoLeaf}" stroke="${T.snowTop}" stroke-width=".4" stroke-opacity=".45"><path d="M0 0C2-2.6 5-2.4 8.4 0 5 2.4 2 2.6 0 0Z" transform="translate(0 2.4) rotate(-152)"/><path d="M0 0C2-2.6 5-2.4 8.4 0 5 2.4 2 2.6 0 0Z" transform="translate(0 2.4) rotate(152)"/><path d="M0 0C2-2.6 5-2.4 8.4 0 5 2.4 2 2.6 0 0Z" transform="translate(0 2.4) rotate(-90)"/></g><circle cx="-1.5" cy="2.7" r="1.6" fill="${T.decoRed}"/><circle cx="1.5" cy="2.7" r="1.6" fill="${T.decoRed}"/><circle cx="0" cy="4.4" r="1.45" fill="${T.decoRed}"/></g>
<g id="q-pine"><rect x="-1.4" y="-3" width="2.8" height="6" rx=".8" fill="${T.trunk || 'rgb(74,48,38)'}"/><path d="M0-26L-7.2-14H7.2Z" fill="url(#q-pineGrad)"/><path d="M0-26L-4.2-19.4Q0-17.6 4.2-19.4Z" fill="${T.pineSnow}" opacity=".9"/><path d="M0-19L-9.4-5H9.4Z" fill="url(#q-pineGrad)"/><path d="M0-19L-5.2-11.6Q0-9.6 5.2-11.6Z" fill="${T.pineSnow}" opacity=".82"/><path d="M0-11L-12 4H12Z" fill="url(#q-pineGrad)"/><path d="M0-11L-6.2-3.2Q0-1.2 6.2-3.2Z" fill="${T.pineSnow}" opacity=".78"/><path d="M-2.2-14.6L-1.2-13.2M2.4-6.4L1.2-4.6M-2.6-1.2L-1.4.4" stroke="${T.snowTop}" stroke-width=".65" stroke-linecap="round" opacity=".65"/></g>`;
}

// Detailed gift box (gradient fill, ribbon, bow, optional dots/tag).
export function gift(T, x, y, w, h, grad, ribbon, dots, note) {
  const cx = x + w / 2, lidH = Math.max(5.5, h * 0.22);
  let g = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3.2" fill="url(#q-${grad})" stroke="${T.giftEdge}" stroke-width=".7"/><rect x="${x - 1.5}" y="${y}" width="${w + 3}" height="${f(lidH, 1)}" rx="2.6" fill="url(#q-${grad})" stroke="${T.giftEdge}" stroke-width=".7"/><rect x="${x - 0.5}" y="${y + 1.2}" width="${w + 1}" height="2.2" rx="1.1" fill="rgba(255,255,255,.24)"/>`;
  if (dots) for (const dx of [-w * 0.28, -w * 0.17, w * 0.17, w * 0.28]) g += `<circle cx="${f(cx + dx, 1)}" cy="${f(y + h * 0.62, 1)}" r="1.35" fill="rgba(255,255,255,.42)"/><circle cx="${f(cx + dx * 0.8, 1)}" cy="${f(y + h * 0.42, 1)}" r="1.05" fill="rgba(255,255,255,.34)"/>`;
  g += `<rect x="${f(cx - 2.2, 1)}" y="${y}" width="4.4" height="${h}" fill="${ribbon}" stroke="${T.ribEdge}" stroke-width=".4"/><rect x="${x}" y="${f(y + h * 0.44, 1)}" width="${w}" height="4.2" fill="${ribbon}" stroke="${T.ribEdge}" stroke-width=".4"/><path d="M${f(cx, 1)} ${y + 1.5}C${cx - 12} ${y - 8.5} ${cx - 15.5} ${y + 2} ${cx - 1} ${y + 3.3}ZM${f(cx, 1)} ${y + 1.5}C${cx + 12} ${y - 8.5} ${cx + 15.5} ${y + 2} ${cx + 1} ${y + 3.3}Z" fill="${ribbon}" stroke="${T.ribEdge2}" stroke-width=".5" stroke-linejoin="round"/><circle cx="${f(cx, 1)}" cy="${y + 2.4}" r="2.7" fill="${T.knot}" stroke="${T.ribEdge2}" stroke-width=".5"/>`;
  if (note) g += `<g transform="rotate(13 ${x + w - 7} ${y + 14})"><rect x="${f(x + w - 10.5, 1)}" y="${y + 10}" width="8" height="10.5" rx="1.6" fill="${T.giftTag}" stroke="${T.giftEdge}" stroke-width=".5"/><circle cx="${f(x + w - 6.5, 1)}" cy="${y + 12}" r="1" fill="${T.decoRed}"/><path d="M${f(x + w - 9, 1)} ${y + 15}H${f(x + w - 4, 1)}M${f(x + w - 9, 1)} ${y + 17}H${f(x + w - 5, 1)}" stroke="${T.ribEdge}" stroke-width=".8" stroke-linecap="round"/></g>`;
  return g;
}

const LEAF = 'M0 0C3-9 11-12 17-9.5C21-12.5 29-12 37-3C39-1.5 39 1.5 37 3C29 12 21 12.5 17 9.5C11 12 3 9 0 0Z';
export function holly(T, bx, by, leaves, berries) {
  let g = '';
  for (const [ang, sc] of leaves) {
    g += `<g transform="translate(${bx} ${by}) rotate(${ang}) scale(${sc})"><path d="${LEAF}" fill="${T.leaf1}" stroke="${T.leafStroke}" stroke-width="${f(1.1 / sc, 2)}"/><path d="M3 0L32 0" fill="none" stroke="${T.midrib}" stroke-width="1.1" stroke-linecap="round"/><path d="M4-3C10-10 20-11 31-6.5" fill="none" stroke="${T.leafStroke}" stroke-width="1.2" stroke-linecap="round" opacity=".85"/></g>`;
  }
  for (const [dx, dy, r] of berries) g += `<circle cx="${f(bx + dx, 1)}" cy="${f(by + dy, 1)}" r="${r}" fill="url(#q-berry)"/><circle cx="${f(bx + dx - 0.38 * r, 1)}" cy="${f(by + dy - 0.4 * r, 1)}" r="${f(0.28 * r, 1)}" fill="rgba(255,255,255,.8)"/>`;
  return g;
}

// ---------------------------------------------------------------- top garland
// A compact swag over the window header (x 338..614), clear of title and caption.
export function topGarland(T) {
  const x0 = 338, y0 = 21, qx = 476, qy = 72, x1 = 614, y1 = 21;
  // quadratic bezier y at t: (1-t)^2 y0 + 2(1-t)t qy + t^2 y1
  const pt = (t) => {
    const u = 1 - t;
    return [u * u * x0 + 2 * u * t * qx + t * t * x1, u * u * y0 + 2 * u * t * qy + t * t * y1];
  };
  const ts = [0.09, 0.22, 0.36, 0.5, 0.64, 0.78, 0.91];
  let g = `<g id="q-top-garland">`;
  g += `<path d="M${x0} ${y0}Q${qx} ${qy} ${x1} ${y1}" fill="none" stroke="rgba(4,10,22,.28)" stroke-width="2.2" stroke-linecap="round" transform="translate(0 1.2)"/>`;
  g += `<path d="M${x0} ${y0}Q${qx} ${qy} ${x1} ${y1}" fill="none" stroke="${T.wire}" stroke-width="1.15" stroke-linecap="round"/>`;
  for (const [ax, ay] of [[x0, y0], [x1, y1]]) {
    g += `<circle cx="${ax}" cy="${ay}" r="2.7" fill="${T.anchor}" stroke="${T.ribEdge2}" stroke-width=".45"/><circle cx="${f(ax - 0.8)}" cy="${f(ay - 0.85)}" r=".95" fill="${T.anchorHi}"/>`;
  }
  ts.forEach((t, i) => {
    const [x, y] = pt(t), k = i % 4;
    g += `<path d="M${f(x, 1)} ${f(y, 1)}v1.6" stroke="${T.decoCord}" stroke-width=".8"/>`;
    g += `<g class="q-anim q-bulb" style="--dl:-${f(i * 0.37, 2)}s" transform="translate(${f(x, 1)} ${f(y + 1.6, 1)})"><circle cy="4.6" r="10.5" fill="url(#q-glow${k})"/><rect x="-2.6" y="-.6" width="5.2" height="3.4" rx="1.1" fill="${T.bulbCap}"/><ellipse cy="5.4" rx="3.35" ry="4.8" fill="url(#q-lamp${k})"/><ellipse cx="-1.05" cy="3.8" rx="1" ry="1.5" fill="rgba(255,255,255,.9)"/></g>`;
  });
  // hanging crystal flake and gold star as extra charms between bulbs
  const [fx, fy] = pt(0.43);
  g += `<path d="M${f(fx, 1)} ${f(fy, 1)}v2.6" stroke="${T.decoCord}" stroke-width=".8"/>`;
  g += `<g class="q-anim q-twinkle" style="--td:3.8s;--dl:-1.2s" transform="translate(${f(fx, 1)} ${f(fy + 7.2, 1)})"><circle r="6" fill="${T.decoGlow}"/><use href="#q-flk" transform="scale(.95)" color="${T.capHi}" opacity=".95"/></g>`;
  const [sx, sy] = pt(0.57);
  g += `<path d="M${f(sx, 1)} ${f(sy, 1)}v2.4" stroke="${T.decoCord}" stroke-width=".8"/>`;
  g += `<g class="q-anim q-twinkle" style="--td:4.4s;--dl:-2.1s" transform="translate(${f(sx, 1)} ${f(sy + 6.6, 1)})"><circle r="5.4" fill="${T.decoGlow}"/><path d="M0-3.8L1.1-1.2 3.8-.8 1.8 1 2.4 3.6 0 2.2-2.4 3.6-1.8 1-3.8-.8-1.1-1.2Z" fill="${T.decoGold}" stroke="${T.decoBoxEdge}" stroke-width=".35" stroke-linejoin="round"/></g>`;
  // small gold bead pair
  for (const t of [0.285, 0.715]) {
    const [bx, by] = pt(t);
    g += `<circle cx="${f(bx, 1)}" cy="${f(by + 3.2, 1)}" r="1.7" fill="${T.decoGold}" stroke="${T.ribEdge2}" stroke-width=".35"/><circle cx="${f(bx - 0.5, 1)}" cy="${f(by + 2.7, 1)}" r=".5" fill="rgba(255,255,255,.85)"/>`;
  }
  g += `</g>`;
  return g;
}

// ---------------------------------------------------------------- bottom clusters
export function decorLeft(T) {
  let g = `<g id="q-decor-left">`;
  g += `<ellipse cx="57" cy="207" rx="38" ry="4.6" fill="url(#q-gshadow)"/>`;
  // candy cane standing in the far-left margin (above the gift)
  g += `<use href="#q-cane" transform="translate(28 178) scale(.86)"/>`;
  // small pine peeking from the left corner
  g += `<use href="#q-pine" transform="translate(37 207) scale(.92)"/>`;
  // gifts sitting on the snow sill
  g += gift(T, 46, 185, 27, 21, 'gift2', T.gift2Rib, true, false);
  g += gift(T, 65, 188, 30, 23, 'gift1', T.gift1Rib, true, true);
  // holly spray on the right of the cluster
  g += holly(T, 96, 191, [[-24, 0.5], [22, 0.44], [64, 0.4]], [[6, -3, 2.5], [11, 1, 2.2], [2, 2.4, 2]]);
  // tiny bells + crystal flake
  g += `<use href="#q-bell" transform="translate(91 206) scale(.95)"/>`;
  g += `<use href="#q-flk" transform="translate(45 180) scale(.72)" color="${T.capHi}" opacity=".9"/>`;
  g += `</g>`;
  return g;
}

export function decorRight(T) {
  let g = `<g id="q-decor-right">`;
  g += `<ellipse cx="784" cy="207" rx="38" ry="4.6" fill="url(#q-gshadow)"/>`;
  // pine at the far right
  g += `<use href="#q-pine" transform="translate(804 207) scale(.92)"/>`;
  // gifts
  g += gift(T, 768, 187, 28, 22, 'gift3', T.gift3Rib, true, false);
  g += gift(T, 749, 190, 24, 20, 'gift4', T.gift4Rib, true, false);
  // holly spray on the left of the cluster
  g += holly(T, 743, 190, [[-158, 0.48], [-204, 0.42], [-116, 0.4]], [[-6, -3, 2.4], [-11, 1, 2.1], [-2, 2.4, 1.9]]);
  // gold bauble sitting in front + bell
  g += `<use href="#q-bell" transform="translate(794 205) scale(.95)"/>`;
  g += `<use href="#q-cane" transform="translate(798 180) scale(-.86 .86)"/>`;
  g += `<use href="#q-flk" transform="translate(796 183) scale(.72)" color="${T.capHi}" opacity=".9"/>`;
  g += `</g>`;
  return g;
}

// ---------------------------------------------------------------- defs
export function defs(T) {
  const out = [];
  out.push(lin('q-bg', T.bg, 0, 0, 0, 1));
  out.push(urad('q-glow', [[0, T.glowA], [0.6, T.glowB], [1, T.glowB, 0]], 420, 26, 420));
  out.push(lin('q-rib1', T.rib1, 0, 0, 1, 1));
  out.push(lin('q-rib2', T.rib2, 0, 0, 1, 1));
  out.push(rad('q-bokeh', T.bokeh));
  out.push(lin('q-win', T.winFill, 0, 0, 0.82, 1));
  out.push(lin('q-winrim', T.winRim, 0, 0, 1, 1));
  out.push(lin('q-sheenA', T.sheenA, 0, 0, 1, 1));
  out.push(lin('q-sheenB', T.sheenB, 0, 0, 1, 1));
  out.push(lin('q-iceRefl', T.iceRefl, 1, 0.55, 0, 1));
  out.push(lin('q-tilefill', T.tileFill, 0.1, 0, 0.86, 1));
  out.push(lin('q-cap', T.cap, 0, 0, 0, 1));
  out.push(lin('q-capsh', T.capShadow, 0, 0, 0, 1));
  out.push(lin('q-snow', [[0, T.snowTop], [1, T.snowBot]], 0, 0, 0, 1));
  out.push(lin('q-capSnow', [[0, '#ffffff'], [0.55, T.dark ? 'rgba(240,250,255,.97)' : 'rgba(255,255,255,.99)'], [1, T.dark ? 'rgba(174,224,255,.94)' : 'rgba(214,240,255,.97)']], 0, 0, 0, 1));
  out.push(lin('q-sill', T.sillFill || [[0, T.snowTop], [0.55, T.snowBot], [1, T.snowTop]], 0, 0, 0, 1));
  out.push(rad('q-dotglow', T.dotGlow));
  out.push(rad('q-twg', T.twGlow));
  out.push(rad('q-berry', T.berry, 0.35, 0.3, 0.72));
  out.push(lin('q-goldcap', T.goldcap, 0, 0, 0, 1));
  out.push(rad('q-ornG', T.ornG, 0.36, 0.28, 0.78));
  out.push(rad('q-ornI', T.ornI, 0.36, 0.28, 0.78));
  T.bulbs.forEach((c, i) => {
    out.push(rad(`q-glow${i}`, [[0, c, T.dark ? 0.6 : 0.52], [0.42, c, T.dark ? 0.26 : 0.22], [1, c, 0]]));
    out.push(rad(`q-lamp${i}`, [[0, rgbL(c, 0.8)], [0.52, c], [1, rgbL(c, -0.4)]], 0.5, 0.34, 0.66));
  });
  ['gift1', 'gift2', 'gift3', 'gift4'].forEach((g) => out.push(lin(`q-${g}`, T[g], 0, 0, 0.9, 1)));
  ['stockA', 'stockB'].forEach(() => {});
  out.push(lin('q-giftBlue', T.gift2, 0, 0, 0.9, 1));
  out.push(rad('q-gshadow', T.gshadow));
  out.push(lin('q-pineGrad', T.pine || [[0, 'rgb(48,112,126)'], [0.5, 'rgb(24,66,86)'], [1, 'rgb(10,30,48)']], 0, 0, 0, 1));
  out.push(lin('q-froststar', [[0, T.star], [1, T.fern]], 0, 0, 1, 1));
  // clips
  out.push(`<clipPath id="q-frameclip"><rect width="840" height="220" rx="24"/></clipPath>`);
  out.push(`<clipPath id="q-winclip"><rect x="24" y="24" width="792" height="172" rx="20"/></clipPath>`);
  // snow shapes
  out.push(`<path id="q-capwin" d="${capPath(792, 20, { t: 8.6, amp: 2.0, waves: 15, hang: 16 })}"/>`);
  // language bar gradients (subtle top-light to base)
  const langs = langColors(T);
  langs.forEach((col, i) => {
    out.push(lin(`q-lang${i}`, [[0, rgbL(col.hex, 0.32)], [0.45, col.hex], [1, rgbL(col.hex, -0.18)]], 0, 0, 1, 0));
  });
  out.push(lin('q-activity-fill', [[0, rgbL(T.barHigh, 0.25)], [1, T.barMid]], 0, 0, 1, 0));
  out.push(decorDefs(T));
  out.push(flakeDef());
  out.push(miniFlakeDef());
  return out.join('');
}

export function langColors(T) {
  return [
    { name: 'Rust', pct: 43, hex: C.moroz },
    { name: 'TypeScript', pct: 30, hex: C['ice-500'] },
    { name: 'MDX', pct: 19, hex: C['cyan-400'] },
    { name: 'QML', pct: 2, hex: C.gold },
    { name: 'JavaScript', pct: 2, hex: C['ice-300'] },
  ];
}
