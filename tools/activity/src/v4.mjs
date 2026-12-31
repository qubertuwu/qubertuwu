// v4 additions: extra winter micro-details (bells, candles, tree stars, mini gifts, berries, snow tracks,
// embroidered snow stitches, patterned glints, trickles) and extra animated snow crystals / swirls.
// Everything sits in free margins, gaps or on the snow drifts so text contrast is unchanged from v3.
import { n, sparkle } from './util.mjs';
import { swagPt, star5 } from './decor.mjs';

const ANIM = (anim, cls, style = '') => (anim ? ` class="${cls}"${style ? ` style="${style}"` : ''}` : '');

function bell(T, x, y, s, anim, delay) {
  // y = swag point; string + glossy golden bell with clapper and a tiny holly bow.
  const b = 8.4 * s;
  const inner = `<path d="M${n(x)} ${n(y + 2)}V${n(y + 5.6)}" stroke="${T.dark ? 'rgba(240,225,190,.8)' : 'rgba(120,70,5,.7)'}" stroke-width="1.1"/>`
    + `<circle cx="${n(x)}" cy="${n(y + 6.4)}" r="2" fill="url(#qa-ornRed)" stroke="rgba(90,20,10,.45)" stroke-width=".4"/>`
    + `<circle cx="${n(x + 2.6)}" cy="${n(y + 6.2)}" r="1.8" fill="url(#qa-ornRed)" stroke="rgba(90,20,10,.45)" stroke-width=".4"/>`
    + `<path d="M${n(x - b * 0.62)} ${n(y + 5.4 + b)} C${n(x - b * 0.7)} ${n(y + 5.4 + b * 0.3)} ${n(x - b * 0.34)} ${n(y + 5.2)} ${n(x)} ${n(y + 5.2)} C${n(x + b * 0.34)} ${n(y + 5.2)} ${n(x + b * 0.7)} ${n(y + 5.4 + b * 0.3)} ${n(x + b * 0.62)} ${n(y + 5.4 + b)} Z" fill="url(#qa-bellG)" stroke="${T.bellEdge}" stroke-width=".6" stroke-linejoin="round"/>`
    + `<ellipse cx="${n(x)}" cy="${n(y + 5.4 + b)}" rx="${n(b * 0.74)}" ry="${n(b * 0.24)}" fill="url(#qa-starG)" stroke="${T.bellEdge}" stroke-width=".55"/>`
    + `<circle cx="${n(x)}" cy="${n(y + 5.4 + b + b * 0.3)}" r="${n(b * 0.25)}" fill="#7A4A08" stroke="rgba(255,240,200,.5)" stroke-width=".35"/>`
    + `<path d="M${n(x - b * 0.42)} ${n(y + 5.4 + b * 0.72)} Q${n(x - b * 0.44)} ${n(y + 5.4 + b * 0.36)} ${n(x - b * 0.14)} ${n(y + 5.3 + b * 0.2)}" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="${n(Math.max(.6, s))}" stroke-linecap="round" opacity=".85"/>`
    + `<circle cx="${n(x - b * 0.26)}" cy="${n(y + 5.4 + b * 0.52)}" r="${n(Math.max(.7, s * 0.75))}" fill="rgba(255,255,255,.9)"/>`;
  return anim ? `<g data-qa="bell" class="qa-sway" style="--dl:${delay}">${inner}</g>` : `<g data-qa="bell">${inner}</g>`;
}

function candle(T, x, y, s, anim, delay) {
  const glow = `<ellipse cx="${n(x)}" cy="${n(y - 10 * s)}" rx="${n(7 * s)}" ry="${n(6 * s)}" fill="url(#qa-bulbGlow0)" opacity=".55"/>`;
  const flame = `<g${ANIM(anim, 'qa-flick', `--dl:${delay}`)}><path d="M${n(x)} ${n(y - 14.4 * s)} C${n(x + 2.6 * s)} ${n(y - 11.4 * s)} ${n(x + 2.2 * s)} ${n(y - 8.4 * s)} ${n(x)} ${n(y - 8.2 * s)} C${n(x - 2.2 * s)} ${n(y - 8.4 * s)} ${n(x - 2.6 * s)} ${n(y - 11.4 * s)} ${n(x)} ${n(y - 14.4 * s)} Z" fill="#FFD36A" stroke="rgba(200,110,10,.55)" stroke-width=".5"/><path d="M${n(x)} ${n(y - 12.6 * s)} C${n(x + 1.2 * s)} ${n(y - 11 * s)} ${n(x + 1 * s)} ${n(y - 9.4 * s)} ${n(x)} ${n(y - 9.2 * s)} C${n(x - 1 * s)} ${n(y - 9.4 * s)} ${n(x - 1.2 * s)} ${n(y - 11 * s)} ${n(x)} ${n(y - 12.6 * s)} Z" fill="#FFF6D8"/></g>`;
  return `<g data-qa="candle">${glow}<path d="M${n(x)} ${n(y - 8.2 * s)}v-1.6" stroke="#4A2E1A" stroke-width=".9" stroke-linecap="round"/><rect x="${n(x - 2.5 * s)}" y="${n(y - 8.4 * s)}" width="${n(5 * s)}" height="${n(9 * s)}" rx="${n(1.8 * s)}" fill="#FFF7EA" stroke="rgba(120,90,50,.5)" stroke-width=".5"/><path d="M${n(x - 2.2 * s)} ${n(y - 5.2 * s)}h${n(4.4 * s)}M${n(x - 2.2 * s)} ${n(y - 2.2 * s)}h${n(4.4 * s)}" stroke="#E4572E" stroke-width="${n(.9 * s)}" opacity=".8"/>${flame}<ellipse cx="${n(x)}" cy="${n(y + 0.8 * s)}" rx="${n(6 * s)}" ry="${n(1.9 * s)}" fill="#F8FDFF" opacity=".94"/></g>`;
}

function miniGift(T, x, y, w, h, grad, ribbon) {
  return `<g data-qa="mini-gift"><rect x="${n(x + 0.8)}" y="${n(y + 1.2)}" width="${n(w)}" height="${n(h)}" rx="2.2" fill="rgba(4,10,22,.28)"/>`
    + `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="2.2" fill="url(#qa-${grad})" stroke="${T.giftEdge}" stroke-width=".55"/>`
    + `<rect x="${n(x + w * 0.43)}" y="${n(y)}" width="${n(w * 0.14)}" height="${n(h)}" fill="url(#qa-${ribbon})"/>`
    + `<rect x="${n(x)}" y="${n(y + h * 0.38)}" width="${n(w)}" height="${n(h * 0.16)}" fill="url(#qa-${ribbon})"/>`
    + `<path d="M${n(x + w * 0.5)} ${n(y + 0.6)}c${n(-w * 0.34)} ${n(-h * 0.44)} ${n(-w * 0.42)} ${n(h * 0.1)} ${n(-w * 0.12)} ${n(h * 0.18)}M${n(x + w * 0.5)} ${n(y + 0.6)}c${n(w * 0.34)} ${n(-h * 0.44)} ${n(w * 0.42)} ${n(h * 0.1)} ${n(w * 0.12)} ${n(h * 0.18)}" fill="url(#qa-${ribbon})" stroke="${T.ribEdge}" stroke-width=".4"/>`
    + `<path d="M${n(x + 1)} ${n(y + 0.4)}Q${n(x + w * 0.45)} ${n(y - h * 0.24)} ${n(x + w - 1)} ${n(y + 0.4)}" fill="none" stroke="rgba(255,255,255,.92)" stroke-width="1.1" stroke-linecap="round"/></g>`;
}

function hollySprig(T, bx, by, s, flip, anim, delay) {
  let g = `<g data-qa="holly-sprig" transform="translate(${bx} ${by}) scale(${flip ? -s : s} ${s})">`;
  for (const [ang, sc] of [[-150, 0.46], [-30, 0.4], [100, 0.3]]) {
    g += `<g transform="rotate(${ang}) scale(${sc})"><path d="M0 0C3-9 11-12 17-9.5C21-12.5 29-12 37-3C39-1.5 39 1.5 37 3C29 12 21 12.5 17 9.5C11 12 3 9 0 0Z" fill="${T.leaf}" stroke="${T.leafEdge}" stroke-width="1.1"/><path d="M3 0L32 0" stroke="${T.leafRib}" stroke-width="1.2" stroke-linecap="round"/></g>`;
  }
  for (const [dx, dy, r] of [[-2.2, -2.4, 2.3], [3.4, -1.8, 2.1], [0.6, 2.2, 1.9]]) {
    g += `<circle cx="${dx}" cy="${dy}" r="${r}" fill="url(#qa-berry)"/><circle cx="${n(dx - 0.35 * r)}" cy="${n(dy - 0.38 * r)}" r="${n(0.3 * r)}" fill="rgba(255,255,255,.85)"/>`;
  }
  g += `</g>`;
  return anim ? `<g${ANIM(anim, 'qa-sway2', `--dl:${delay}`)}>${g}</g>` : g;
}

export function v4Decor(T, anim) {
  let g = '<g id="qa-v4-decor">';
  // Bells hanging from the garland (anchors bell1 / bell2 in the hit layer).
  const [b1x, b1y] = swagPt(0.35), [b2x, b2y] = swagPt(0.6);
  g += bell(T, b1x, b1y - 2, 1, anim, '-.9s');
  g += bell(T, b2x, b2y - 2, 0.92, anim, '-2.3s');
  // Tree stars on the two decorated pines.
  const s1 = star5(30, 422.8, 4.4, 8, 'url(#qa-starG)', 'rgba(120,70,5,.55)');
  const s2 = star5(808.5, 422.6, 4.6, -8, 'url(#qa-starG)', 'rgba(120,70,5,.55)');
  g += `<g data-qa="tree-star"${ANIM(anim, 'qa-tw', '--dl:-1.1s')}>${s1}<circle cx="28.8" cy="421.6" r="1.1" fill="rgba(255,255,255,.85)"/></g>`;
  g += `<g data-qa="tree-star"${ANIM(anim, 'qa-tw', '--dl:-2.2s')}>${s2}<circle cx="807.2" cy="421.4" r="1.15" fill="rgba(255,255,255,.85)"/></g>`;
  // Tiny candles + mini gifts + berries on the snow drift (all below the legend row / outside text).
  g += candle(T, 96, 463, 1, anim, '-.4s');
  g += candle(T, 751, 462.5, 0.95, anim, '-1.6s');
  g += miniGift(T, 113, 458.5, 12, 10.5, 'gGold', 'rRed');
  g += miniGift(T, 724, 459.5, 11.5, 10, 'gBlue', 'rGold');
  // v7: bottom-centre village — tiny pines + gift pair so the whole drift reads as one
  // scene below the garland instead of two clusters glued to the corners.
  g += `<use href="#qa-pine" transform="translate(356 471.5) scale(.33)"/>`;
  g += miniGift(T, 408, 461, 10.5, 9.5, 'gIce', 'rRed');
  g += miniGift(T, 437, 462.5, 9, 8, 'gGold', 'rIce');
  g += `<use href="#qa-pine" transform="translate(492 471) scale(.29)"/>`;
  g += hollySprig(T, 276, 466, 0.42, false, anim, '-1.2s');
  g += hollySprig(T, 548, 466.5, 0.4, true, anim, '-2.6s');
  // Snow tracks (tiny footprints) on the drift.
  for (const [x, y, dir] of [[178, 469, 1], [650, 469, -1]]) {
    for (let i = 0; i < 6; i++) {
      const px = x + dir * i * 7.4, py = y + (i % 2 ? -1.5 : 0.8) - i * 0.35;
      g += `<ellipse cx="${n(px)}" cy="${n(py)}" rx="1.7" ry="1.05" fill="${T.track}" transform="rotate(${dir * (i % 2 ? -18 : 14)} ${n(px)} ${n(py)})"/>`;
    }
  }
  // Mini snow curls (wind-blown tracks) + embroidered dotted snow stitches.
  for (const [x, y, s, f] of [[206, 461, 1, 1], [332, 472, 0.9, -1], [500, 471, 0.95, 1], [618, 461, 0.85, -1]]) {
    g += `<path d="M${n(x)} ${n(y)}c${n(8 * s * f)} -3.4 ${n(16 * s * f)} -1 ${n(17 * s * f)} 2.2c${n(.8 * s * f)} 3 -4 ${n(4.6 * s)} ${n(-7.4 * s)} 2.2c${n(-2.6 * s * f)} -1.8 ${n(-1.4 * s * f)} -5 ${n(1.8 * s * f)} -4.2" fill="none" stroke="rgba(255,255,255,.74)" stroke-width="${n(1.2 * s)}" stroke-linecap="round" opacity=".8"/>`;
  }
  for (const [x, y0, w, y1] of [[64, 474.6, 60, 472.4], [394, 473.4, 54, 475], [692, 474.4, 66, 472.2]]) {
    g += `<path d="M${x} ${y0}Q${n(x + w * 0.3)} ${n(y1 - 2)} ${n(x + w * 0.55)} ${n(y0 - 1.4)}T${n(x + w)} ${n(y1 - 0.6)}" fill="none" stroke="rgba(255,255,255,.82)" stroke-width="1.1" stroke-linecap="round" stroke-dasharray="1.4 3.4" opacity=".8"/>`;
  }
  // Thin embroidered snow stitch on the outer top strip (outside the window).
  g += `<path d="M236 19.2q8 -3.4 16 0t16 0M566 19.4q8 -3.2 16 0t16 0" fill="none" stroke="${T.stitch}" stroke-width="1" stroke-linecap="round" stroke-dasharray="1.2 2.8" opacity=".8"/>`;
  // Snow trickles/drips at the bottom corners of the glass panels (tiny, outside text boxes).
  for (const [x, y, s] of [[438, 345.6, 1], [782, 345.8, 0.9], [52, 227.6, 0.85], [410, 227.4, 0.8]]) {
    g += `<g data-qa="snow-trickle" transform="translate(${x} ${y}) scale(${s})"><path d="M0 0c-.6 2.8 .8 4.6 2.6 4.8 1.8 .2 3 -1.2 2.6 -3.4 -.3 -1.6 -1.7 -1.6 -1.8 -.2" fill="none" stroke="rgba(255,255,255,.86)" stroke-width="1.15" stroke-linecap="round"/><circle cx="3.3" cy="3.1" r=".8" fill="rgba(255,255,255,.9)"/></g>`;
  }
  // Patterned glints (little sparkle triptychs) in the vertical gap and free corners of the glass.
  for (const [gx, gy, dir] of [[421, 130, 1], [421, 358, -1], [30, 264, 1], [810, 214, -1]]) {
    for (let i = 0; i < 3; i++) {
      const yy = gy + dir * i * 6.6, r = i === 1 ? 1.7 : 1.1;
      g += `<path d="M${gx} ${n(yy - r)}L${n(gx + r)} ${yy}L${gx} ${n(yy + r)}L${n(gx - r)} ${yy}Z" fill="${T.glint}" opacity="${i === 1 ? 0.9 : 0.62}"/>`;
    }
  }
  // Tiny holly leaves + berries tucked at the base of the snowman and the left gift stack.
  g += `<g transform="translate(768.5 461) scale(.34)"><path d="M0 0C3-9 11-12 17-9.5C21-12.5 29-12 37-3C39-1.5 39 1.5 37 3C29 12 21 12.5 17 9.5C11 12 3 9 0 0Z" fill="${T.leaf}" stroke="${T.leafEdge}" stroke-width="1.6" transform="rotate(-160)"/><circle cx="-1.8" cy="-2" r="2.6" fill="url(#qa-berry)"/><circle cx="2.6" cy="-2.8" r="2.3" fill="url(#qa-berry)"/></g>`;
  // Snow dusting on the toys: extra caps on the candle bases and mini gift lids.
  g += `<ellipse cx="96" cy="463.4" rx="6.4" ry="2" fill="#F8FDFF" opacity=".95"/><ellipse cx="751" cy="462.9" rx="6" ry="1.9" fill="#F8FDFF" opacity=".95"/>`;
  // Patterned glint sequence on the pill/glass hairline (subtle dots between header and tile row, x 50..215 gap y 118).
  for (const x of [56, 63, 70]) g += `<circle cx="${x}" cy="118.6" r="${x === 63 ? 1.2 : 0.9}" fill="${T.glint}" opacity=".7"/>`;
  g += '</g>';
  return g;
}

// Extra drifting micro-snow, swirls and falling crystals. Free zones only.
export function v4Snow(T, anim) {
  let g = '<g id="qa-v4-snow">';
  // micro snowflakes/dots (hand placed in top strip, margins, gaps, below legend)
  const MICRO = [
    [16, 38, 1.0, 0.6], [26, 120, 1.1, 0.55], [12, 214, 0.9, 0.55], [22, 330, 1.0, 0.58], [12, 414, 0.95, 0.55],
    [826, 72, 1.0, 0.6], [818, 170, 0.9, 0.55], [828, 238, 1.1, 0.58], [820, 386, 0.95, 0.55], [827, 428, 1.0, 0.58],
    [424, 120, 0.9, 0.5], [417.5, 150, 0.9, 0.48], [424.5, 190, 0.85, 0.48], [417.5, 226, 0.9, 0.46], [424, 262, 0.9, 0.48], [418, 300, 0.85, 0.46], [424.5, 326, 0.9, 0.48],
    [60, 232.5, 0.9, 0.5], [102, 240.5, 0.85, 0.48], [152, 233, 0.9, 0.48], [196, 240, 0.85, 0.46], [246, 232.5, 0.9, 0.5], [290, 240.6, 0.85, 0.46], [338, 233.4, 0.9, 0.48], [380, 240.2, 0.85, 0.46],
    [60, 374, 0.9, 0.5], [180, 371, 0.8, 0.45], [330, 372.5, 0.85, 0.46], [460, 371, 0.8, 0.45], [600, 373, 0.85, 0.46], [740, 371, 0.8, 0.45],
    [82, 439.5, 0.9, 0.5], [252, 442, 0.85, 0.48], [410, 439, 0.8, 0.46], [516, 441.6, 0.85, 0.48], [696, 439.4, 0.85, 0.48], [778, 442, 0.85, 0.48],
    [342, 10, 0.9, 0.55], [640, 11, 0.85, 0.55],
  ];
  MICRO.forEach(([x, y, r, op], i) => {
    const cls = ['qa-fl2', 'qa-fl3'][i % 2];
    if (anim) g += `<circle data-qa="micro-flake"${ANIM(anim, cls, `--dl:-${n(i * 0.43, 2)}s`)} cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${T.dot}" opacity="${op}"/>`;
    else g += `<circle data-qa="micro-flake" cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${T.dot}" opacity="${op}"/>`;
  });
  // micro 4-point glints in gaps
  const GL = [[421, 114, 2.2, 'ice'], [421, 344, 2.2, 'gold'], [36, 412, 2.0, 'snow'], [804, 410, 2.0, 'snow'], [286, 236, 1.8, 'gold'], [558, 236, 1.8, 'ice'], [578, 439, 1.8, 'snow'], [206, 440, 1.8, 'gold']];
  GL.forEach(([x, y, r, c], i) => {
    const col = c === 'gold' ? T.sparkGold : c === 'ice' ? T.sparkIce : T.spark;
    g += sparkle(x, y, r, col, 0.85, anim ? 'qa-sp' : '', `-${n(i * 0.6, 2)}s`);
  });
  // snow swirls / curls drifting slowly
  const SWIRL = [[244, 12, 1.0, 1], [486, 12.5, 0.9, -1], [668, 16, 0.95, 1], [13, 250, 0.85, 1], [828, 282, 0.85, -1], [414, 404, 0.8, -1], [360, 470, 0.9, 1], [640, 472, 0.9, -1]];
  SWIRL.forEach(([x, y, s, f], i) => {
    const curl = f > 0
      ? `M${n(x)} ${n(y)}c4.4-3.2 9.6-1.2 9.6 2.8 0 3.2-4.4 4.2-6 1.8-1.4-2.2 .2-4.4 2.8-4.2`
      : `M${n(x)} ${n(y)}c-4.4-3.2-9.6-1.2-9.6 2.8 0 3.2 4.4 4.2 6 1.8 1.4-2.2-.2-4.4-2.8-4.2`;
    if (anim) g += `<g${ANIM(anim, 'qa-swirl', `--dl:-${n(i * 1.3, 2)}s`)}><path d="${curl}" fill="none" stroke="${T.dark ? 'rgba(225,246,255,.52)' : 'rgba(70,130,180,.42)'}" stroke-width="${n(1.1 * s)}" stroke-linecap="round"/></g>`;
    else g += `<path d="${curl}" fill="none" stroke="${T.dark ? 'rgba(225,246,255,.52)' : 'rgba(70,130,180,.42)'}" stroke-width="${n(1.1 * s)}" stroke-linecap="round"/>`;
  });
  // falling crystals (diamonds) along the outer strips, staggered; CSS translateY + fade.
  const FALL = [[64, 12, 2.4, 0], [150, 14, 1.9, 1], [238, 9, 2.2, 2], [318, 15, 1.8, 3], [402, 10, 2.4, 4], [520, 13, 2.0, 5], [598, 9, 1.8, 6], [704, 14, 2.2, 7], [788, 10, 1.9, 8], [11, 112, 2.0, 9], [11, 304, 1.8, 10], [829, 132, 1.9, 11], [829, 340, 2.1, 12]];
  FALL.forEach(([x, y, r, i], idx) => {
    const dia = `<path d="M0 ${-r}L${n(r * 0.72)} 0L0 ${r}L${n(-r * 0.72)} 0Z" fill="url(#qa-crystal)" stroke="${T.icicleEdge}" stroke-width=".45"/><path d="M0 ${-r * 0.5}L${n(r * 0.3)} 0L0 ${r * 0.5}L${n(-r * 0.3)} 0Z" fill="rgba(255,255,255,.72)"/>`;
    if (anim) g += `<g data-qa="fall-spark" transform="translate(${x} ${y})"><g${ANIM(anim, 'qa-fall', `--dl:-${n(idx * 0.58, 2)}s`)}>${dia}</g></g>`;
    else g += `<g data-qa="fall-spark" transform="translate(${x} ${y})">${dia}</g>`;
  });
  // tiny rising bubbles on the glass margins (decorative)
  for (const [x, y, r, i] of [[42, 348, 1.5, 0], [801, 240, 1.4, 1], [420, 178, 1.3, 2], [420, 314, 1.4, 3], [808, 390, 1.3, 4]]) {
    if (anim) g += `<g transform="translate(${x} ${y})"><g${ANIM(anim, 'qa-bubble', `--dl:-${n(i * 0.9, 2)}s`)}><circle r="${r}" fill="rgba(255,255,255,.12)" stroke="${T.dropEdge}" stroke-width=".55"/><circle cx="${n(-r * 0.3)}" cy="${n(-r * 0.34)}" r="${n(r * 0.3)}" fill="rgba(255,255,255,.85)"/></g></g>`;
    else g += `<g transform="translate(${x} ${y})"><circle r="${r}" fill="rgba(255,255,255,.12)" stroke="${T.dropEdge}" stroke-width=".55"/><circle cx="${n(-r * 0.3)}" cy="${n(-r * 0.34)}" r="${n(r * 0.3)}" fill="rgba(255,255,255,.85)"/></g>`;
  }
  g += '</g>';
  return g;
}
