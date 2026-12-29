// v4: clickable hit layer. Every outbound link lives in ONE flat layer (no nested <a>):
// transparent hit shape + hidden hover/focus overlay + <title>. The outlined text layer is painted
// above with pointer-events="none", so clicks land on these shapes. All positions come from data/lay.
import { n } from './util.mjs';
import { L, colX, rowY } from './layout.mjs';
import { makeLinks, anchor, hovRect, hovCircle, dayInfo, MONTHS_UP, MONTHS_LONG } from './links.mjs';

const hitRect = (x, y, w, h, rx) => `<rect pointer-events="all" x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${rx ? ` rx="${n(rx)}"` : ''} fill="#000" fill-opacity="0"/>`;
const hitCircle = (cx, cy, r) => `<circle pointer-events="all" cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="#000" fill-opacity="0"/>`;

function tileHit(links, T, o) {
  return anchor(links, { k: o.k, kind: 'tile', hit: 'rect', href: o.href, tip: o.tip, sub: o.sub, title: `${o.tip} — ${o.sub}`, inner: hitRect(o.x, o.y, o.w, o.h, o.rx) + hovRect(o.x, o.y, o.w, o.h, o.rx, T) });
}

function circleHit(links, T, o) {
  return anchor(links, { k: o.k, kind: o.kind, hit: 'circle', href: o.href, tip: o.tip, sub: o.sub, title: o.title || `${o.tip} · ${o.sub}`, inner: hitCircle(o.cx, o.cy, o.r) + hovCircle(o.cx, o.cy, o.r + 1.5, T) });
}

export function hitLayer(T, data, lay, anim) {
  const links = makeLinks(data);
  const A = [];
  // 1) title + seal -> profile overview
  const tx = 48, ty = 52, tw = (L.HEAD_X + lay.titleW + 4) - tx, th = 58;
  A.push(tileHit(links, T, { k: 'title', href: links.overview, tip: 'GitHub activity', sub: `@${data.login} · open profile`, x: tx, y: ty, w: tw, h: th, rx: 16 }));
  // 2) UPDATED pill -> contribution calendar
  const P = lay.PILL;
  A.push(tileHit(links, T, { k: 'pill', href: links.contributions, tip: `UPDATED ${data.displayDate}`, sub: 'Open contribution calendar', x: P.x, y: L.PILL.y, w: P.w, h: L.PILL.h, rx: 14 }));
  // 3) metric tiles
  L.TILES.forEach((t, i) => {
    const m = data.metrics[i];
    A.push(tileHit(links, T, { k: `tile${i}`, href: links.tileHref(m.label), tip: m.label, sub: `${m.value} · open on GitHub`, x: t.x, y: t.y, w: L.TW, h: L.TH, rx: L.TR }));
  });
  // 4) 21 day tiles
  data.days.forEach((d, i) => {
    const c = i % 7, r = Math.floor(i / 7), x = colX(c), y = rowY(r);
    const info = dayInfo(d);
    const cnt = d.count ?? 0;
    const sub = d.future ? 'Future day · not yet active' : `${cnt} contribution${cnt === 1 ? '' : 's'}${d.today ? ' · today' : ''}`;
    A.push(tileHit(links, T, { k: `day${i}`, href: links.dayHref(d), tip: info.longYear, sub, x, y, w: L.DAYW, h: L.DAYH, rx: 12 }));
  });
  // 5) language segments + 6) legend rows
  const { x: bx, y: by, w: bw, h: bh, r: br, gap } = L.BAR;
  const inner = bw - gap * (data.languages.length - 1);
  let cur = bx;
  data.languages.forEach((l, i) => {
    const sw = (inner * l.pct) / 100;
    const srx = Math.min(br, sw / 2);
    A.push(tileHit(links, T, { k: `seg${i}`, href: links.langHref(l.name), tip: `${l.name} ${l.pct}%`, sub: `Repositories with ${l.name}`, x: cur, y: by, w: sw, h: bh, rx: srx }));
    cur += sw + gap;
    const it = lay.leg.items[i];
    const rx0 = it.dotX - 1, rw = it.endX - it.dotX + 2, ry0 = 410.5, rh = 22;
    A.push(tileHit(links, T, { k: `leg${i}`, href: links.langHref(l.name), tip: `${l.name} ${l.pct}%`, sub: `Open ${l.name} repositories`, x: rx0, y: ry0, w: rw, h: rh, rx: 8 }));
  });
  // 7) decor links (zones clear of tiles, text, pill and each other)
  A.push(circleHit(links, T, { k: 'ornL', kind: 'decor', href: links.stars, tip: 'Glass bauble', sub: 'Open starred repositories', cx: 37, cy: 59.5, r: 9.5 }));
  [[743, 57.8, 'ornR1'], [772, 58.8, 'ornR2'], [804, 59.8, 'ornR3']].forEach(([cx, cy, k]) => {
    A.push(circleHit(links, T, { k, kind: 'decor', href: links.stars, tip: 'Glass bauble', sub: 'Open starred repositories', cx, cy, r: 9.5 }));
  });
  [[492.1, 59.2, 'gar1'], [581.5, 69.4, 'garStar'], [670.7, 60.5, 'gar2']].forEach(([cx, cy, k]) => {
    A.push(circleHit(links, T, { k, kind: 'decor', href: links.stars, tip: k === 'garStar' ? 'Garland star' : 'Garland lamp', sub: 'Open starred repositories', cx, cy, r: 10.5 }));
  });
  A.push(circleHit(links, T, { k: 'bell1', kind: 'decor', href: links.stars, tip: 'Jingle bell', sub: 'Open starred repositories', cx: 536.8, cy: 71.6, r: 7.2 }));
  A.push(circleHit(links, T, { k: 'bell2', kind: 'decor', href: links.stars, tip: 'Jingle bell', sub: 'Open starred repositories', cx: 611.3, cy: 72.8, r: 7.2 }));
  A.push(circleHit(links, T, { k: 'snowman', kind: 'decor', href: links.exCode, tip: 'Snowman', sub: 'Open qubertuwu/exCode', cx: 786.5, cy: 443, r: 11 }));
  A.push(tileHit(links, T, { k: 'giftL', href: links.shlyuz, tip: 'Gift boxes', sub: 'Open qubertuwu/shlyuz', x: 20, y: 431, w: 44, h: 31, rx: 8 }));
  A.push(tileHit(links, T, { k: 'giftR', href: links.shlyuz, tip: 'Gift box', sub: 'Open qubertuwu/shlyuz', x: 798.5, y: 442, w: 20, h: 21, rx: 6 }));
  A.push(circleHit(links, T, { k: 'pineL', kind: 'decor', href: links.repos, tip: 'Pine tree', sub: 'Open public repositories', cx: 29, cy: 421, r: 9 }));
  A.push(circleHit(links, T, { k: 'pineR', kind: 'decor', href: links.repos, tip: 'Pine tree', sub: 'Open public repositories', cx: 808.5, cy: 425.5, r: 9 }));
  return `<g id="qa-hits"${anim ? '' : ' data-static="1"'}>${A.join('')}</g>`;
}
