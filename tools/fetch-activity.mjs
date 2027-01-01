#!/usr/bin/env node
// Fetches live GitHub activity data for qubertuwu and writes the JSON consumed by build.mjs.
// Zero dependencies. Node 20+ (global fetch).
//
// Usage: node tools/fetch-activity.mjs [--out data/activity.json] [--login qubertuwu]
// Env:   GITHUB_TOKEN (optional; strongly recommended in Actions to avoid low anonymous limits)
//        ACTIVITY_LOGIN (alternative to --login), ACTIVITY_OUT (alternative to --out)
//        ACTIVITY_TZ (IANA zone for the "today"/UPDATED date, default: OS timezone; Actions uses UTC)
//
// Data sources:
//   - REST /users/{login}                              -> followers, public_repos
//   - REST /users/{login}/repos?type=owner             -> public repos + stars earned
//   - REST /repos/{login}/{repo}/languages             -> language byte totals
//   - HTML https://github.com/users/{login}/contributions -> "N contributions in the last year",
//                                                          per-day count & level for the calendar
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const args = process.argv.slice(2);
function arg(name, fallback) {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
}
const LOGIN = arg('login', process.env.ACTIVITY_LOGIN || 'qubertuwu');
const OUT = resolve(arg('out', process.env.ACTIVITY_OUT || 'data/activity.json'));
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';
const UA = 'qubert-activity-banner/1.0 (+https://github.com/qubertuwu)';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function request(url, { headers = {}, tries = 4, label = url } = {}) {
  let lastErr;
  for (let attempt = 1; attempt <= tries; attempt++) {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 30000);
      const res = await fetch(url, {
        signal: ctrl.signal,
        headers: { 'User-Agent': UA, Accept: 'application/vnd.github+json', ...headers },
      });
      clearTimeout(timer);
      if (res.ok) return res;
      const body = await res.text().catch(() => '');
      const retryAfter = Number(res.headers.get('retry-after'));
      const rateLeft = res.headers.get('x-ratelimit-remaining');
      const err = new Error(`${label}: HTTP ${res.status} ${res.statusText}${body ? ` — ${body.slice(0, 160).replace(/\s+/g, ' ')}` : ''}`);
      err.status = res.status;
      const retryable =
        res.status === 429 ||
        res.status >= 500 ||
        (res.status === 403 && (rateLeft === '0' || (Number.isFinite(retryAfter) && retryAfter > 0) || /rate limit/i.test(body)));
      if (!retryable) {
        err.noRetry = true;
        throw err;
      }
      lastErr = err;
      const wait = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 900 * 2 ** (attempt - 1);
      if (attempt < tries) await sleep(wait);
    } catch (e) {
      if (e.noRetry) throw e;
      lastErr = e;
      if (attempt < tries) await sleep(900 * 2 ** (attempt - 1));
    }
  }
  throw lastErr;
}

async function getJson(url, opts = {}) {
  const res = await request(url, opts);
  return res.json();
}

function apiHeaders(extra = {}) {
  const h = { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...extra };
  if (TOKEN) h.Authorization = `Bearer ${TOKEN}`;
  return h;
}

const MONTHS_SHORT = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const pad2 = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
const display = (d) => `${pad2(d.getUTCDate())}.${pad2(d.getUTCMonth() + 1)}.${d.getUTCFullYear()}`;
const addDays = (d, n) => new Date(d.getTime() + n * 86400000);

// ------------------------------------------------------------------ colour map
// Top-5 languages + Other keep the Ice Station / festive palette used by the banner.
const KNOWN = {
  Rust: { color: '#E4572E', seg: '#FF8A5B -> #E4572E' },
  TypeScript: { color: '#4CC3F2', seg: '#7AD8FF -> #3BB4E8' },
  MDX: { color: '#22D3EE', seg: '#67E8F9 -> #22D3EE' },
  QML: { color: '#F5B942', seg: '#FFD978 -> #F5B942' },
  JavaScript: { color: '#A5E4FF', seg: '#C5EEFF -> #8FD6F8' },
  Python: { color: '#FFD166', seg: '#FFE39B -> #F0B93A' },
  CSS: { color: '#60A5FA', seg: '#93C5FD -> #4A8DE8' },
  HTML: { color: '#FB923C', seg: '#FDBA74 -> #F97316' },
  Shell: { color: '#86EFAC', seg: '#A7F3C8 -> #5FD08B' },
  Kotlin: { color: '#A78BFA', seg: '#C4B5FD -> #8B5CF6' },
  'C#': { color: '#A78BFA', seg: '#C4B5FD -> #8B5CF6' },
  'C++': { color: '#F472B6', seg: '#F9A8D4 -> #EC4899' },
  C: { color: '#94A3B8', seg: '#CBD5E1 -> #7C8DA5' },
  Java: { color: '#F59E0B', seg: '#FCD34D -> #E08A00' },
  Lua: { color: '#818CF8', seg: '#A5B4FC -> #6366F1' },
  Nix: { color: '#7DD3FC', seg: '#BAE6FD -> #56B7E8' },
};
const FALLBACK = [
  { color: '#F472B6', seg: '#F9A8D4 -> #EC4899' },
  { color: '#A78BFA', seg: '#C4B5FD -> #8B5CF6' },
  { color: '#86EFAC', seg: '#A7F3C8 -> #5FD08B' },
  { color: '#FFD166', seg: '#FFE39B -> #F0B93A' },
  { color: '#60A5FA', seg: '#93C5FD -> #4A8DE8' },
];
const OTHER = { name: 'Other', color: '#7C9CC4', seg: '#93A9C9 -> #6B81A3' };

// ------------------------------------------------------------------ fetch GitHub API
console.log(`[fetch-activity] login=${LOGIN} token=${TOKEN ? 'yes' : 'no'} out=${OUT}`);
const user = await getJson(`https://api.github.com/users/${encodeURIComponent(LOGIN)}`, { headers: apiHeaders() });
if (!user || user.login === undefined) throw new Error('GitHub user response is malformed');

const repos = [];
for (let page = 1; page <= 10; page++) {
  const batch = await getJson(
    `https://api.github.com/users/${encodeURIComponent(LOGIN)}/repos?per_page=100&type=owner&sort=updated&page=${page}`,
    { headers: apiHeaders() },
  );
  if (!Array.isArray(batch)) throw new Error('GitHub repos response is not an array');
  repos.push(...batch);
  if (batch.length < 100) break;
}
const publicOwned = repos.filter((r) => !r.private);
console.log(`[fetch-activity] repos=${publicOwned.length} public_repos=${user.public_repos} followers=${user.followers}`);

// Stars earned: sum of stargazers over all public repos owned by the user (same idea as profile widgets).
const stars = publicOwned.reduce((sum, r) => sum + (Number(r.stargazers_count) || 0), 0);

// Languages: sum bytes across owned public repos (forks included if owned; GitHub computes them too).
const langBytes = new Map();
async function fetchLanguages(repo) {
  const data = await getJson(
    `https://api.github.com/repos/${encodeURIComponent(LOGIN)}/${encodeURIComponent(repo.name)}/languages`,
    { headers: apiHeaders() },
  );
  if (!data || typeof data !== 'object') throw new Error(`languages for ${repo.name}: malformed response`);
  for (const [name, bytes] of Object.entries(data)) {
    if (Number.isFinite(bytes) && bytes > 0) langBytes.set(name, (langBytes.get(name) || 0) + bytes);
  }
}
let nextRepo = 0;
async function worker() {
  while (nextRepo < publicOwned.length) {
    const repo = publicOwned[nextRepo++];
    await fetchLanguages(repo);
  }
}
await Promise.all([worker(), worker(), worker(), worker()]);
const totalBytes = [...langBytes.values()].reduce((a, b) => a + b, 0);
if (!(totalBytes > 0)) throw new Error('No language bytes fetched');

const sorted = [...langBytes.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
const top = sorted.slice(0, 5);
// Largest-remainder rounding for top-5, reserving 1% for "Other" when more languages exist,
// so the 6 rows always total exactly 100%.
const pctTop = top.map(([, bytes]) => {
  const exact = (bytes / totalBytes) * 100;
  return { pct: Math.floor(exact), frac: exact - Math.floor(exact) };
});
const hasOther = sorted.length > 5;
const maxTopSum = hasOther ? 99 : 100;
const order = pctTop.map((x, i) => ({ ...x, i })).sort((a, b) => b.frac - a.frac || a.i - b.i);
let topSum = pctTop.reduce((s, x) => s + x.pct, 0);
for (const o of order) {
  if (topSum >= maxTopSum) break;
  pctTop[o.i].pct += 1;
  topSum += 1;
}
const languages = top.map(([name], i) => {
  const known = KNOWN[name] || FALLBACK[i % FALLBACK.length];
  return { name, pct: pctTop[i].pct, color: known.color, seg: known.seg };
});
languages.push({ name: OTHER.name, pct: 100 - topSum, color: OTHER.color, seg: OTHER.seg });
if (languages.reduce((s, l) => s + l.pct, 0) !== 100) throw new Error('language percentages do not sum to 100');
console.log('[fetch-activity] languages:', languages.map((l) => `${l.name} ${l.pct}%`).join(', '));

// ------------------------------------------------------------------ contributions HTML
const contribUrl = `https://github.com/users/${encodeURIComponent(LOGIN)}/contributions`;
const contribRes = await request(contribUrl, { headers: { Accept: 'text/html,application/xhtml+xml' }, label: 'contributions' });
const html = await contribRes.text();
const totalMatch =
  html.match(/<h2[^>]*id="js-contribution-activity-description"[^>]*>\s*([\d,]+)\s*contributions?\s+in\s+the\s+last\s+year/i) ||
  html.match(/([\d,]+)\s*<\/span>\s*contributions\s+in\s+the\s+last\s+year/i) ||
  html.match(/>\s*([\d,]+)\s+contributions?\s+in\s+the\s+last\s+year/i);
if (!totalMatch) throw new Error('Could not parse "N contributions in the last year" from GitHub contributions page');
const contributions = Number(totalMatch[1].replace(/,/g, ''));
if (!Number.isFinite(contributions)) throw new Error('Parsed contributions total is not a number');

const unescapeHtml = (s) =>
  s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'").replace(/&quot;/g, '"');
const cleanText = (s) => unescapeHtml(s.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

// Map tooltip text to calendar cells: tooltips reference cell ids via for="...".
const tips = new Map();
for (const m of html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>([\s\S]*?)<\/tool-tip>/g)) {
  tips.set(m[1], cleanText(m[2]));
}
const byDate = new Map();
for (const m of html.matchAll(/<td\b[^>]*\bdata-date="(\d{4}-\d{2}-\d{2})"[^>]*>/g)) {
  const tag = m[0];
  const id = tag.match(/\bid="([^"]+)"/);
  const lvl = tag.match(/\bdata-level="(\d+)"/);
  const tip = id ? tips.get(id[1]) || '' : '';
  let count = null;
  const num = tip.match(/^([\d,]+)\s+contributions?\b/i);
  if (num) count = Number(num[1].replace(/,/g, ''));
  else if (/^no contributions\b/i.test(tip)) count = 0;
  byDate.set(m[1], { count, level: lvl ? Number(lvl[1]) : null, tip });
}
if (byDate.size < 300) throw new Error(`Contribution calendar parse looks incomplete (${byDate.size} cells)`);
console.log(`[fetch-activity] contributions=${contributions} cells=${byDate.size}`);

// ------------------------------------------------------------------ 21-day window (3 full Sun..Sat weeks ending with the current week)
// v7.1: "today" is resolved in the banner's display timezone (ACTIVITY_TZ, e.g. Asia/Omsk)
// instead of UTC, so the UPDATED pill and the today-marker flip at the user's local midnight,
// not at 00:00 UTC. Falls back to the OS timezone when ACTIVITY_TZ is unset.
const now = new Date();
const TZ = process.env.ACTIVITY_TZ || undefined;
const todayIso = new Intl.DateTimeFormat('en-CA', {
  timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit',
}).format(now);
const todayUtc = new Date(`${todayIso}T00:00:00Z`);
// JS: Sunday=0. Window starts on Sunday two weeks before the current week's Sunday.
const start = addDays(todayUtc, -todayUtc.getUTCDay() - 14);
const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const days = [];
let missingPast = 0;
for (let i = 0; i < 21; i++) {
  const d = addDays(start, i);
  const ds = iso(d);
  const future = ds > todayIso;
  const today = ds === todayIso;
  const cell = byDate.get(ds);
  let count = null;
  let level = null;
  if (!future) {
    if (cell && Number.isFinite(cell.count)) {
      count = cell.count;
      level = cell.level;
    } else {
      count = 0; // GitHub omits future/never cells; a past date without a count is treated as zero
      level = 0;
      if (cell === undefined) missingPast++;
    }
  }
  days.push({
    date: ds,
    day: d.getUTCDate(),
    month: d.getUTCMonth() + 1,
    weekday: (d.getUTCDay() + 6) % 7, // Monday=0 .. Sunday=6 (same convention as v3 data)
    count,
    level,
    future,
    today,
  });
}
if (missingPast > 0) console.warn(`[fetch-activity] warning: ${missingPast} past day(s) had no calendar cell (treated as 0)`);
const windowEnd = iso(addDays(start, 20));
console.log(`[fetch-activity] window=${iso(start)}..${windowEnd} today=${todayIso}`);

// Optional legacy fields kept so the schema stays compatible with v3 consumers.
let legacy = {};
if (existsSync(OUT)) {
  try {
    const prev = JSON.parse(readFileSync(OUT, 'utf8'));
    for (const k of ['commits', 'activeWeeks', 'peakWeek']) if (prev[k] !== undefined) legacy[k] = prev[k];
  } catch {}
}

const out = {
  login: LOGIN,
  updated: todayIso,
  displayDate: display(todayUtc),
  collected: todayIso,
  year: todayUtc.getUTCFullYear(),
  metrics: [
    { value: String(stars), label: 'Stars earned', icon: 'star' },
    { value: String(contributions), label: 'Contributions this year', icon: 'activity' },
    { value: String(user.public_repos), label: 'Public repos', icon: 'repo' },
    { value: String(user.followers), label: 'Followers', icon: 'users' },
  ],
  ...legacy,
  contributions,
  days,
  weekdays: WEEKDAYS,
  languages,
  source: `GitHub profile, repositories, repository languages and contributions calendar collected ${todayIso}`,
};
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(out, null, 2) + '\n');
console.log(`[fetch-activity] wrote ${OUT} (${days.length} days, updated ${out.displayDate})`);
