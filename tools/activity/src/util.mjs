// Low-level SVG helpers shared by the activity-v2 build.
export const n = (v, d = 1) => {
  const s = Number(v).toFixed(d).replace(/0+$/, '').replace(/\.$/, '');
  return s === '-0' ? '0' : s;
};
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const hexRgb = (hex) => {
  const h = hex.replace('#', '');
  const v = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  return [parseInt(v.slice(0, 2), 16), parseInt(v.slice(2, 4), 16), parseInt(v.slice(4, 6), 16)];
};
export const rgba = (hex, a) => { const [r, g, b] = hexRgb(hex); return `rgba(${r},${g},${b},${a})`; };
export const mix = (a, b, t) => {
  const A = hexRgb(a), B = hexRgb(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
};
export const lum = (hex) => {
  const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const [r, g, b] = hexRgb(hex);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
export const contrast = (a, b) => { const la = lum(a), lb = lum(b); return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05); };

export const stops = (list) => list.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a !== undefined && a !== 1 ? ` stop-opacity="${a}"` : ''}/>`).join('');
export const lin = (id, list, x1 = 0, y1 = 0, x2 = 1, y2 = 1) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops(list)}</linearGradient>`;
export const rad = (id, list, cx = 0.5, cy = 0.5, r = 0.5) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops(list)}</radialGradient>`;
export const urad = (id, list, cx, cy, r) => `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}">${stops(list)}</radialGradient>`;

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Continuous snow blanket hugging the top edge of a rounded panel (adapted from the Qubert siblings).
export function capPath(w, r, { t = 9, amp = 2.2, waves = 8, hang = null } = {}) {
  const H = hang == null ? r * 0.8 : hang;
  const Rr = r + 2, k = 0.5523 * Rr;
  let d = `M-2 ${n(H)}V${n(r - 2)}C-2 ${n(r - 2 - k)} ${n(r - 2 - k)} -2 ${n(r - 2)} -2H${n(w - r + 2)}C${n(w - r + 2 + k)} -2 ${n(w + 2)} ${n(r - 2 - k)} ${n(w + 2)} ${n(r - 2)}V${n(H)}`;
  const xa = w - r * 0.55, xb = r * 0.55, step = (xa - xb) / waves;
  d += `C${n(w - 2)} ${n(H + 2.4)} ${n(xa + 6)} ${n(t + 3)} ${n(xa)} ${n(t + 2)}`;
  for (let i = 0; i < waves; i++) {
    const sx = xa - i * step, ex = xa - (i + 1) * step, mx = (sx + ex) / 2;
    const dip = i % 2 ? t - amp * 0.6 : t + amp * 0.5;
    const ctl = i % 2 ? t - amp * 2.1 : t + amp * 2.3;
    d += `Q${n(mx)} ${n(ctl)} ${n(ex)} ${n(dip)}`;
  }
  d += `C${n(xb - 6)} ${n(t + 3)} 2 ${n(H + 2.4)} -2 ${n(H)}Z`;
  return d;
}

// Frost fern (3 levels), same motif as the Qubert winter cards.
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
      const t = k / (nodes + 0.5), fp = t * pieces;
      const i0 = Math.min(pieces - 1, Math.floor(fp)), ff = fp - i0;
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
  return levels.map((segs, i) => segs.length
    ? `<path d="${segs.join('')}" fill="none" stroke="${color}" stroke-width="${n(width * [1, 0.7, 0.5][i])}" stroke-linecap="round" stroke-linejoin="round" opacity="${opacities[i]}"/>`
    : '').join('');
}

// 6-arm snowflake symbol (stroke = currentColor).
export function flakeSym(id, R = 5, sw = 0.95) {
  let d = '';
  for (let k = 0; k < 6; k++) {
    const a = (k * Math.PI) / 3, c = Math.cos(a), s = Math.sin(a);
    d += `M0 0L${n(R * c)} ${n(R * s)}`;
    for (const t of [0.46, 0.74]) {
      const bx = R * t * c, by = R * t * s, bl = R * 0.3 * (1.2 - t * 0.6);
      for (const sg of [-1, 1]) {
        const ba = a + (sg * Math.PI) / 3;
        d += `M${n(bx)} ${n(by)}L${n(bx + bl * Math.cos(ba))} ${n(by + bl * Math.sin(ba))}`;
      }
    }
  }
  return `<g id="${id}" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round"><path d="${d}"/></g>`;
}

// Second, richer 6-arm snowflake symbol (stroke = currentColor) for larger / denser snowfall.
export function flakeSym2(id, R = 5, sw = 0.8) {
  let d = '';
  for (let k = 0; k < 6; k++) {
    const a = (k * Math.PI) / 3, c = Math.cos(a), s = Math.sin(a);
    d += `M0 0L${n(R * c)} ${n(R * s)}`;
    for (const t of [0.48, 0.76]) {
      const bx = R * t * c, by = R * t * s, bl = R * 0.27 * (1.15 - t * 0.5);
      for (const sg of [-1, 1]) {
        const ba = a + (sg * Math.PI) / 2.6;
        d += `M${n(bx)} ${n(by)}L${n(bx + bl * Math.cos(ba))} ${n(by + bl * Math.sin(ba))}`;
      }
    }
    const tx = R * 0.94 * c, ty = R * 0.94 * s;
    for (const sg of [-1, 1]) {
      const ba = a + (sg * Math.PI) / 2;
      d += `M${n(tx)} ${n(ty)}l${n(R * 0.1 * Math.cos(ba))} ${n(R * 0.1 * Math.sin(ba))}`;
    }
  }
  const hp = [];
  for (let k = 0; k < 6; k++) { const a = (k * Math.PI) / 3 + Math.PI / 6; hp.push(`${n(R * 0.15 * Math.cos(a))} ${n(R * 0.15 * Math.sin(a))}`); }
  d += `M${hp.join('L')}Z`;
  return `<g id="${id}" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></g>`;
}

// 4-point sparkle (unit radius, fill = currentColor).
export function sparkSym(id) {
  const d = 'M0-1Q.14-.14 1 0Q.14.14 0 1Q-.14.14-1 0Q-.14-.14 0-1Z';
  return `<path id="${id}" d="${d}" fill="currentColor"/>`;
}

export function sparkle(x, y, r, color, opacity = 1, cls = '', dl = '') {
  const a = `${cls ? ` class="${cls}"` : ''}${dl ? ` style="--dl:${dl}"` : ''}`;
  return `<use data-qa="spark"${a} href="#qa-spark" transform="translate(${n(x)} ${n(y)}) scale(${n(r)})" color="${color}" opacity="${opacity}"/>`;
}
