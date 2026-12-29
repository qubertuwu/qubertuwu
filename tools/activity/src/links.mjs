// v4: data-driven outbound links, accessible hit metadata and tooltip strings.
import { esc, n } from './util.mjs';

export const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const MONTHS_UP = MONTHS_SHORT.map((s) => s.toUpperCase());

// Parse a YYYY-MM-DD calendar date (UTC, no timezone surprises).
export function parseIso(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso));
  if (!m) return { y: 1970, m: 1, d: 1 };
  return { y: Number(m[1]), m: Number(m[2]), d: Number(m[3]) };
}

export function dayInfo(d) {
  const { y, m, d: dd } = parseIso(d.date);
  const day = d.day ?? dd;
  const month = d.month ?? m;
  return {
    day, month, year: y,
    short: `${day} ${MONTHS_SHORT[month - 1]} ${y}`,
    long: `${day} ${MONTHS_LONG[month - 1]}`,
    longYear: `${day} ${MONTHS_LONG[month - 1]} ${y}`,
  };
}

export function makeLinks(data) {
  const login = data.login;
  const G = `https://github.com/${login}`;
  const overview = `${G}?tab=overview`;
  const links = {
    login, github: G, overview,
    stars: `${G}?tab=stars`,
    repos: `${G}?tab=repositories`,
    followers: `${G}?tab=followers`,
    contributions: `https://github.com/users/${login}/contributions`,
    exCode: `${G}/exCode`,
    shlyuz: `${G}/shlyuz`,
    dayHref(d) {
      return d.future ? overview : `${G}?tab=overview&from=${d.date}&to=${d.date}`;
    },
    langHref(name) {
      const slug = String(name).toLowerCase();
      return slug === 'other' ? `${G}?tab=repositories` : `${G}?tab=repositories&language=${encodeURIComponent(slug)}`;
    },
    tileHref(label) {
      const l = String(label).toLowerCase();
      if (l.includes('star')) return links.stars;
      if (l.includes('repo')) return links.repos;
      if (l.includes('follower')) return links.followers;
      return overview; // contributions / activity / default
    },
    tileTip(label) {
      const l = String(label).toLowerCase();
      if (l.includes('star')) return 'Open starred repositories on GitHub';
      if (l.includes('repo')) return 'Open public repositories on GitHub';
      if (l.includes('follower')) return 'Open followers on GitHub';
      return 'Open contribution overview on GitHub';
    },
  };
  return links;
}

// Clickable SVG group with <title> (native tooltip) + data-tip* for activity.html + QA hit metadata.
export function anchor(links, o) {
  const attrs = [
    `class="qa-hit${o.cls ? ' ' + o.cls : ''}"`,
    `data-k="${esc(o.k)}"`,
    `data-kind="${esc(o.kind)}"`,
    `data-hit="${esc(o.hit)}"`,
    `data-tip="${esc(o.tip)}"`,
    o.sub ? `data-tip-sub="${esc(o.sub)}"` : '',
    `href="${esc(o.href)}"`,
    'target="_blank"',
    'rel="noopener"',
    'tabindex="0"',
  ].filter(Boolean).join(' ');
  return `<a ${attrs}><title>${esc(o.title || o.tip)}</title>${o.inner}</a>`;
}

// Hover/focus-visible overlay (kept hidden by default with opacity="0"; CSS reveals it on hover/focus).
export function hovRect(x, y, w, h, rx, T, extra = '') {
  return `<rect class="qa-hov" pointer-events="none" opacity="0" x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${n(rx)}" fill="${T.hovFill}" stroke="${T.hovStroke}" stroke-width="1.6"${extra}/>`;
}

export function hovCircle(cx, cy, r, T) {
  return `<circle class="qa-hov" pointer-events="none" opacity="0" cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="none" stroke="${T.hovStroke}" stroke-width="1.8"/>`;
}
