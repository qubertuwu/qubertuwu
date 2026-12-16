import { readFileSync } from 'node:fs';
import { SPRITE_PALETTE } from './pixel.mjs';

const TOKENS = JSON.parse(readFileSync(new URL('../data/tokens.json', import.meta.url), 'utf8'));
const COLORS = TOKENS.colors;
const M = TOKENS.motion;

export const MOTION = Object.freeze(JSON.parse(JSON.stringify(M)));

function colour(token) {
  const value = COLORS[token];
  if (!value) throw new Error(`animate: unknown colour token ${JSON.stringify(token)}`);
  return value;
}

function hexToRgba(hex, alpha) {
  const raw = hex.replace('#', '');
  const r = parseInt(raw.slice(0, 2), 16);
  const g = parseInt(raw.slice(2, 4), 16);
  const b = parseInt(raw.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function seconds(msOrSeconds, isMs = true) {
  const value = isMs ? msOrSeconds / 1000 : msOrSeconds;
  return `${Number(value.toFixed(3))}s`;
}

function delay(value) {
  if (value === 0) return '0s';
  return `${value}s`;
}

function pct(ms, cycleMs) {
  const value = Math.round((ms / cycleMs) * 100 * 10000) / 10000;
  return `${value}%`;
}

const ICE_300 = colour('ice-300');
const ICE_500 = colour('ice-500');
const CYAN_400 = colour('cyan-400');
const MOROZ = colour('moroz');
const SNOW = colour('snow');
const FROST = colour('frost');

const FLAKE_COLOURS = {
  far: colour(SPRITE_PALETTE[3]),
  mid: colour(SPRITE_PALETTE[5]),
  near: colour(SPRITE_PALETTE[6])
};

function flakeSymbol() {
  const f = (n) => String(Math.round(n * 1000) / 1000);
  const polar = (r, deg) => {
    const a = (deg * Math.PI) / 180;
    return [r * Math.cos(a), r * Math.sin(a)];
  };
  const hub = [];
  for (let k = 0; k < 6; k++) {
    const [x, y] = polar(1, k * 60);
    hub.push(`${f(x)},${f(y)}`);
  }
  let rays = '';
  for (let k = 0; k < 6; k++) {
    const a = k * 60;
    const [ix, iy] = polar(1, a);
    const [ox, oy] = polar(4, a);
    const [fx, fy] = polar(3, a);
    const [lx, ly] = polar(4, a - 32);
    const [rx, ry] = polar(4, a + 32);
    rays += `<path d="M${f(ix)} ${f(iy)}L${f(ox)} ${f(oy)}M${f(fx)} ${f(fy)}L${f(lx)} ${f(ly)}M${f(fx)} ${f(fy)}L${f(rx)} ${f(ry)}"/>`;
  }
  return `<symbol id="q-flake" viewBox="-4.5 -4.5 9 9"><g fill="none" stroke="currentColor" stroke-width="0.4" stroke-linecap="square" stroke-linejoin="miter"><polygon points="${hub.join(' ')}"/>${rays}</g></symbol>`;
}

const FLAKE_SYMBOL = flakeSymbol();

function snowHeroCSS() {
  return `.q-fall{transform-box:fill-box;transform-origin:0 0;animation-name:q-snow-fall;animation-timing-function:linear;animation-iteration-count:infinite}
.q-fall-far{animation-duration:18s}
.q-fall-mid{animation-duration:13s}
.q-fall-near{animation-duration:9s}
@keyframes q-snow-fall{0%{transform:translateY(-24px)}100%{transform:translateY(444px)}}
.q-sway{transform-box:fill-box;animation-timing-function:${M.easeSway};animation-direction:alternate;animation-iteration-count:infinite}
.q-sway-far{animation-name:q-snow-sway-far;animation-duration:3s}
.q-sway-mid{animation-name:q-snow-sway-mid;animation-duration:2.5s}
.q-sway-near{animation-name:q-snow-sway-near;animation-duration:2s}
@keyframes q-snow-sway-far{0%{transform:translateX(-8px)}100%{transform:translateX(8px)}}
@keyframes q-snow-sway-mid{0%{transform:translateX(-12px)}100%{transform:translateX(12px)}}
@keyframes q-snow-sway-near{0%{transform:translateX(-16px)}100%{transform:translateX(16px)}}
.q-rotate{transform-box:fill-box;transform-origin:center;animation-name:q-snow-spin;animation-duration:9s;animation-timing-function:linear;animation-iteration-count:infinite}
@keyframes q-snow-spin{0%{transform:rotate(0deg)}100%{transform:rotate(60deg)}}`;
}

const HERO_SNOW = [
  { name: 'F1', layer: 'far', x: 40, delay: 0, y: 60 },
  { name: 'F2', layer: 'far', x: 150, delay: -2.25, y: 300 },
  { name: 'F3', layer: 'far', x: 262, delay: -4.5, y: 140 },
  { name: 'F4', layer: 'far', x: 371, delay: -6.75, y: 380 },
  { name: 'F5', layer: 'far', x: 488, delay: -9, y: 40 },
  { name: 'F6', layer: 'far', x: 596, delay: -11.25, y: 220 },
  { name: 'F7', layer: 'far', x: 705, delay: -13.5, y: 330 },
  { name: 'F8', layer: 'far', x: 800, delay: -15.75, y: 110 },
  { name: 'M1', layer: 'mid', x: 90, delay: 0, y: 180 },
  { name: 'M2', layer: 'mid', x: 228, delay: -2.17, y: 70 },
  { name: 'M3', layer: 'mid', x: 366, delay: -4.33, y: 260 },
  { name: 'M4', layer: 'mid', x: 504, delay: -6.5, y: 350 },
  { name: 'M5', layer: 'mid', x: 642, delay: -8.67, y: 130 },
  { name: 'M6', layer: 'mid', x: 780, delay: -10.83, y: 240 },
  { name: 'N1', layer: 'near', x: 120, delay: 0, y: 90 },
  { name: 'N2', layer: 'near', x: 330, delay: -2.25, y: 310 },
  { name: 'N3', layer: 'near', x: 560, delay: -4.5, y: 200 },
  { name: 'N4', layer: 'near', x: 760, delay: -6.75, y: 40 }
];

const LAYER_PARAMS = {
  far: { size: 6, opacity: 0.35 },
  mid: { size: 10, opacity: 0.6 },
  near: { size: 14, opacity: 0.9 }
};

export function snowHero({ seed = 1 } = {}) {
  if (!Number.isFinite(seed)) throw new Error('animate: seed must be a finite number');
  const byLayer = { far: [], mid: [], near: [] };
  HERO_SNOW.forEach((flake, index) => {
    const params = LAYER_PARAMS[flake.layer];
    const size = params.size;
    const swayDelay = delay(-index * 0.75);
    const fallDelay = delay(flake.delay);
    const symbolUse = `<use href="#q-flake" x="${-size / 2}" y="${-size / 2}" width="${size}" height="${size}" color="${FLAKE_COLOURS[flake.layer]}" opacity="${params.opacity}"/>`;
    const rotate = flake.layer === 'near'
      ? `<g class="q-anim q-rotate" style="animation-delay:${fallDelay}">${symbolUse}</g>`
      : symbolUse;
    const node = `<g transform="translate(${flake.x} 0)"><g class="q-anim q-fall q-fall-${flake.layer}" data-flake="${flake.name}" transform="translate(0 ${flake.y})" style="animation-delay:${fallDelay}"><g class="q-anim q-sway q-sway-${flake.layer}" style="animation-delay:${swayDelay}">${rotate}</g></g></g>`;
    byLayer[flake.layer].push(node);
  });
  const nodes = `<g class="q-snow-hero" data-seed="${escapeXml(seed)}"><g class="q-snow-far">${byLayer.far.join('')}</g><g class="q-snow-mid">${byLayer.mid.join('')}</g><g class="q-snow-near">${byLayer.near.join('')}</g></g>`;
  return { css: snowHeroCSS(), defs: FLAKE_SYMBOL, nodes, symbol: FLAKE_SYMBOL };
}

export function heroTypewriter({ variant = 'en' } = {}) {
  if (variant !== 'en' && variant !== 'ru') {
    throw new Error(`animate: unknown hero variant ${JSON.stringify(variant)}`);
  }
  const isRu = variant === 'ru';
  const width = isRu ? 504 : 528;
  const steps = isRu ? 42 : 44;
  const cycle = 12000;
  const pre = 600;
  const typing = M.typewriterMs;
  const blinkTotal = 6 * M.cursorBlinkMs;
  const restEnd = pre + typing + blinkTotal;
  const holdEnd = restEnd + 130;
  const pPre = pct(pre, cycle);
  const pTypeEnd = pct(pre + typing, cycle);
  const pRestEnd = pct(restEnd, cycle);
  const pHoldEnd = pct(holdEnd, cycle);
  const easeOut = M.easeOut;

  const clipCss = `.q-tagline-clip{transform-box:fill-box;transform-origin:0 0;animation-name:q-tagline-clip;animation-duration:${seconds(cycle)};animation-timing-function:linear;animation-iteration-count:infinite}
@keyframes q-tagline-clip{0%{transform:translateX(-${width}px)}${pPre}{transform:translateX(-${width}px);animation-timing-function:steps(${steps}, end)}${pTypeEnd}{transform:translateX(0)}100%{transform:translateX(0)}}`;

  const cursorCss = `.q-cursor-x{transform-box:fill-box;transform-origin:0 0;animation-name:q-cursor-x;animation-duration:${seconds(cycle)};animation-timing-function:linear;animation-iteration-count:infinite}
@keyframes q-cursor-x{0%{transform:translateX(0)}${pPre}{transform:translateX(0);animation-timing-function:steps(${steps}, end)}${pTypeEnd}{transform:translateX(${width}px)}100%{transform:translateX(${width}px)}}`;

  const blinkStops = [];
  blinkStops.push([0, 1]);
  blinkStops.push([pre + typing, 1]);
  const half = M.cursorBlinkMs / 2;
  for (let k = 1; k <= 12; k++) {
    const value = k % 2 === 1 ? 0 : 1;
    blinkStops.push([pre + typing + k * half, value]);
  }
  blinkStops.push([holdEnd, 0]);
  blinkStops.push([cycle, 0]);
  const uniqueBlink = new Map();
  for (const [time, value] of blinkStops) uniqueBlink.set(time, value);
  const blinkKeyframes = [...uniqueBlink.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([time, value]) => `${time === cycle ? '100%' : pct(time, cycle)}{opacity:${value}}`)
    .join('');
  const blinkCss = `.q-cursor-blink{animation-name:q-cursor-blink;animation-duration:${seconds(cycle)};animation-timing-function:step-end;animation-iteration-count:infinite}
@keyframes q-cursor-blink{${blinkKeyframes}}`;

  const taglineCss = `.q-tagline{animation-name:q-tagline-fade;animation-duration:${seconds(cycle)};animation-timing-function:linear;animation-iteration-count:infinite}
@keyframes q-tagline-fade{0%{opacity:1}${pHoldEnd}{opacity:1;animation-timing-function:${easeOut}}100%{opacity:0}}`;

  const css = `${clipCss}\n${cursorCss}\n${blinkCss}\n${taglineCss}`;
  const defs = `<clipPath id="q-tagline-clip"><rect class="q-anim q-tagline-clip" x="0" y="0" width="${width}" height="28" transform="translate(0 0)"/></clipPath>`;
  const nodes = `<g class="q-anim q-tagline" opacity="1"><g clip-path="url(#q-tagline-clip)"><g class="q-tagline-content"></g></g><g class="q-anim q-cursor-x" transform="translate(${width} 0)"><rect class="q-anim q-cursor-blink" x="0" y="3" width="12" height="22" fill="${ICE_300}" opacity="1"/></g></g>`;
  return { css, defs, nodes };
}

export function specular({ width = 840, band = 160 } = {}) {
  if (!Number.isFinite(width) || width <= 0) throw new Error('animate: specular width must be positive');
  if (!Number.isFinite(band) || band <= 0) throw new Error('animate: specular band must be positive');
  const travel = width + 112;
  const cycleMs = M.specularMs;
  const snowSoft = hexToRgba(SNOW, 0.9);
  const css = `.q-specular-op{animation-name:q-specular-op;animation-duration:${seconds(cycleMs)};animation-timing-function:linear;animation-iteration-count:infinite}
@keyframes q-specular-op{0%{opacity:0}3%{opacity:1}17%{opacity:1}20%{opacity:0}100%{opacity:0}}
.q-specular-x{transform-box:fill-box;transform-origin:0 0;animation-name:q-specular-x;animation-duration:${seconds(cycleMs)};animation-timing-function:linear;animation-iteration-count:infinite}
@keyframes q-specular-x{0%{transform:translateX(-${band}px);animation-timing-function:${M.easeOut}}20%{transform:translateX(${travel}px)}100%{transform:translateX(${travel}px)}}`;
  const defs = `<linearGradient id="q-specular-band" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${SNOW}" stop-opacity="0"/><stop offset="0.5" stop-color="${snowSoft}"/><stop offset="1" stop-color="${SNOW}" stop-opacity="0"/></linearGradient><clipPath id="q-specular-clip"><rect x="0" y="0" width="${width}" height="1.5"/></clipPath>`;
  const nodes = `<g class="q-specular" clip-path="url(#q-specular-clip)"><g class="q-anim q-specular-op" opacity="0"><g class="q-anim q-specular-x" transform="translate(${travel} 0)"><rect x="0" y="0" width="${band}" height="1.5" fill="url(#q-specular-band)"/></g></g></g>`;
  return { css, defs, nodes };
}

export function garland() {
  const width = 840;
  const letters = ['A', 'B', 'C', 'D'];
  const delays = { A: '0s', B: '-0.3s', C: '-0.6s', D: '-0.9s' };
  const staticFill = { A: ICE_300, B: ICE_500, C: CYAN_400, D: MOROZ };
  const buckets = { A: [], B: [], C: [], D: [] };
  for (let i = 0; i < 16; i++) {
    const x = 520 + i * 18;
    const group = letters[i % 4];
    buckets[group].push(`<rect x="${x}" y="20" width="6" height="6"/>`);
  }
  const groups = letters
    .map((letter) => `<g class="q-anim q-garland q-garland-${letter}" fill="${staticFill[letter]}" style="animation-delay:${delays[letter]}">${buckets[letter].join('')}</g>`)
    .join('');
  const wire = `<path d="M520 14Q664 22 808 14" fill="none" stroke="${FROST}" stroke-opacity="0.4" stroke-width="1"/>`;
  const lightsCss = `.q-garland{animation-name:q-garland-fill;animation-duration:${seconds(M.garlandMs)};animation-timing-function:step-end;animation-iteration-count:infinite}
@keyframes q-garland-fill{0%{fill:${ICE_300}}25%{fill:${ICE_500}}50%{fill:${CYAN_400}}75%{fill:${MOROZ}}100%{fill:${ICE_300}}}`;
  const shine = specular({ width, band: 160 });
  return {
    css: `${lightsCss}\n${shine.css}`,
    defs: shine.defs,
    nodes: `<g class="q-garland-scene">${wire}${groups}</g>${shine.nodes}`
  };
}

const FOOTER_SNOW = [
  { x: 96, delay: 0 },
  { x: 232, delay: -2.17 },
  { x: 368, delay: -4.33 },
  { x: 504, delay: -6.5 },
  { x: 600, delay: -8.67 },
  { x: 680, delay: -10.83 }
];

export function snowFooter() {
  const size = 10;
  const css = `.q-footer-fall{transform-box:fill-box;transform-origin:0 0;animation-name:q-footer-fall;animation-duration:13s;animation-timing-function:linear;animation-iteration-count:infinite}
@keyframes q-footer-fall{0%{transform:translateY(0px)}100%{transform:translateY(120px)}}
.q-footer-sway{transform-box:fill-box;animation-name:q-footer-sway;animation-duration:2.5s;animation-timing-function:${M.easeSway};animation-direction:alternate;animation-iteration-count:infinite}
@keyframes q-footer-sway{0%{transform:translateX(-12px)}100%{transform:translateX(12px)}}`;
  const flakes = FOOTER_SNOW.map((flake, index) => {
    const use = `<use href="#q-flake" x="${-size / 2}" y="${-size / 2}" width="${size}" height="${size}" color="${FLAKE_COLOURS.mid}" opacity="0.6"/>`;
    return `<g transform="translate(${flake.x} 0)"><g class="q-anim q-footer-fall" transform="translate(0 0)" style="animation-delay:${delay(flake.delay)}"><g class="q-anim q-footer-sway" style="animation-delay:${delay(-index * 0.75)}">${use}</g></g></g>`;
  }).join('');
  const nodes = `<g class="q-snow-footer">${flakes}</g>`;
  return { css, defs: FLAKE_SYMBOL, nodes, symbol: FLAKE_SYMBOL };
}

export function snowmanBlink() {
  const duration = seconds(M.snowmanBlinkMs);
  const css = `.q-snowman-eyes{transform-box:fill-box;transform-origin:center;animation-name:q-snowman-eyes;animation-duration:${duration};animation-timing-function:linear;animation-iteration-count:infinite}
@keyframes q-snowman-eyes{0%,98%{transform:scaleY(1)}99%{transform:scaleY(0.1)}100%{transform:scaleY(1)}}`;
  const nodes = `<g class="q-anim q-snowman-eyes" transform="scale(1 1)"></g>`;
  return { css, defs: '', nodes };
}

export function reducedMotionCss() {
  return `@media (prefers-reduced-motion: reduce){.q-anim,[class^="q-"],[class*=" q-"]{animation:none !important}}`;
}

export function countAnimatedNodes(html) {
  if (typeof html !== 'string') throw new Error('animate: countAnimatedNodes expects a string');
  const tagRe = /<[A-Za-z][\w:.-]*(?:\s[^<>]*?)?>/g;
  let count = 0;
  let match;
  while ((match = tagRe.exec(html))) {
    const classMatch = /\bclass\s*=\s*(?:"([^"]*)"|'([^']*)')/.exec(match[0]);
    if (!classMatch) continue;
    const classes = (classMatch[1] ?? classMatch[2]).trim().split(/\s+/);
    if (classes.includes('q-anim')) count++;
  }
  return count;
}
