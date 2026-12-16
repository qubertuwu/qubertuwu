import { readFileSync } from 'node:fs';

const TOKENS = JSON.parse(readFileSync(new URL('../data/tokens.json', import.meta.url), 'utf8'));

const paletteEntries = Object.entries(TOKENS.pixelPalette || {});
export const SPRITE_PALETTE = Object.freeze(
  paletteEntries
    .map(([idx, token]) => [Number(idx), token])
    .sort((a, b) => a[0] - b[0])
    .map(([, token]) => token)
);

function fail(message) {
  throw new Error(`pixel: ${message}`);
}

export function validateSprite(matrix) {
  if (!Array.isArray(matrix)) fail('sprite matrix must be an array of strings');
  if (matrix.length === 0) fail('sprite matrix must not be empty');
  const width = typeof matrix[0] === 'string' ? matrix[0].length : -1;
  if (width <= 0) fail(`row 0 must be a non-empty string`);
  for (let r = 0; r < matrix.length; r++) {
    const row = matrix[r];
    if (typeof row !== 'string') fail(`row ${r} is not a string`);
    if (row.length !== width) {
      fail(`row ${r} has length ${row.length}, expected ${width}`);
    }
    for (let c = 0; c < row.length; c++) {
      const ch = row[c];
      if (ch < '0' || ch > '8') {
        fail(`invalid colour index ${JSON.stringify(ch)} at row ${r}, column ${c} (allowed 0-8)`);
      }
    }
  }
  return true;
}

function resolveToken(idx, palette) {
  if (Array.isArray(palette)) return palette[idx];
  if (palette && typeof palette === 'object') return palette[String(idx)];
  return SPRITE_PALETTE[idx];
}

function cloneMatrix(matrix) {
  return matrix.map((row) => row);
}

export function emptyMatrix(w, h) {
  if (!Number.isInteger(w) || w <= 0) fail(`emptyMatrix width must be a positive integer, got ${w}`);
  if (!Number.isInteger(h) || h <= 0) fail(`emptyMatrix height must be a positive integer, got ${h}`);
  return Array.from({ length: h }, () => '0'.repeat(w));
}

export function countPixels(matrix) {
  validateSprite(matrix);
  let count = 0;
  for (const row of matrix) {
    for (const ch of row) if (ch !== '0') count++;
  }
  return count;
}

export function flipX(matrix) {
  validateSprite(matrix);
  return matrix.map((row) => row.split('').reverse().join(''));
}

export function rotate90(matrix) {
  validateSprite(matrix);
  const h = matrix.length;
  const w = matrix[0].length;
  const out = [];
  for (let r = 0; r < w; r++) {
    let line = '';
    for (let c = 0; c < h; c++) line += matrix[h - 1 - c][r];
    out.push(line);
  }
  return out;
}

export function translate(matrix, dx, dy) {
  validateSprite(matrix);
  if (!Number.isInteger(dx) || !Number.isInteger(dy)) fail('translate offsets must be integers');
  const h = matrix.length;
  const w = matrix[0].length;
  const newW = w + Math.abs(dx);
  const newH = h + Math.abs(dy);
  const offX = dx > 0 ? dx : 0;
  const offY = dy > 0 ? dy : 0;
  const out = Array.from({ length: newH }, () => Array(newW).fill('0'));
  for (let r = 0; r < h; r++) {
    for (let c = 0; c < w; c++) {
      out[r + offY][c + offX] = matrix[r][c];
    }
  }
  return out.map((row) => row.join(''));
}

function mergeRuns(cells) {
  const byRow = new Map();
  for (const [x, y] of cells) {
    if (!byRow.has(y)) byRow.set(y, []);
    byRow.get(y).push(x);
  }
  const rects = [];
  let active = new Map();
  const ys = [...byRow.keys()].sort((a, b) => a - b);
  for (const y of ys) {
    const xs = [...new Set(byRow.get(y))].sort((a, b) => a - b);
    const runs = [];
    let start = xs[0];
    let prev = xs[0];
    for (let i = 1; i < xs.length; i++) {
      if (xs[i] === prev + 1) {
        prev = xs[i];
      } else {
        runs.push([start, prev - start + 1]);
        start = xs[i];
        prev = xs[i];
      }
    }
    if (xs.length) runs.push([start, prev - start + 1]);

    const nextActive = new Map();
    for (const [rx, rw] of runs) {
      const key = `${rx}:${rw}`;
      if (active.has(key)) {
        const rect = active.get(key);
        rect.h += 1;
        nextActive.set(key, rect);
      } else {
        const rect = { x: rx, y, w: rw, h: 1 };
        rects.push(rect);
        nextActive.set(key, rect);
      }
    }
    active = nextActive;
  }
  return rects;
}

export function spriteRects(matrix, { x = 0, y = 0, scale = 1, palette } = {}) {
  validateSprite(matrix);
  if (!Number.isInteger(scale) || scale <= 0) fail('scale must be a positive integer');
  if (!Number.isInteger(x) || !Number.isInteger(y)) fail('x and y must be integers');
  const effectivePalette = palette === undefined ? SPRITE_PALETTE : palette;
  const byColour = new Map();
  for (let r = 0; r < matrix.length; r++) {
    for (let c = 0; c < matrix[r].length; c++) {
      const idx = Number(matrix[r][c]);
      if (idx === 0) continue;
      if (!byColour.has(idx)) byColour.set(idx, []);
      byColour.get(idx).push([c, r]);
    }
  }
  const rects = [];
  for (const idx of [...byColour.keys()].sort((a, b) => a - b)) {
    const token = resolveToken(idx, effectivePalette);
    if (token === undefined || token === 'transparent') {
      fail(`palette has no token for colour index ${idx}`);
    }
    const merged = mergeRuns(byColour.get(idx));
    for (const rect of merged) {
      rects.push({
        token,
        x: x + rect.x * scale,
        y: y + rect.y * scale,
        w: rect.w * scale,
        h: rect.h * scale
      });
    }
  }
  return rects;
}

function fmt(n) {
  const value = Math.round(n * 10) / 10;
  return String(Object.is(value, -0) ? 0 : value);
}

export function rectsToPath(rects) {
  if (!Array.isArray(rects)) fail('rectsToPath expects an array of rectangles');
  const parts = [];
  for (const rect of rects) {
    const { x, y, w, h } = rect;
    if (![x, y, w, h].every((v) => typeof v === 'number' && Number.isFinite(v))) {
      fail('rectangle must have finite numeric x, y, w, h');
    }
    if (w <= 0 || h <= 0) continue;
    parts.push(`M${fmt(x)} ${fmt(y)}h${fmt(w)}v${fmt(h)}h${fmt(-w)}z`);
  }
  return parts.join('');
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function spriteSvg(matrix, { x = 0, y = 0, scale = 1, label = '', palette } = {}) {
  const rects = spriteRects(matrix, { x, y, scale, ...(palette === undefined ? {} : { palette }) });
  const groups = new Map();
  for (const rect of rects) {
    if (!groups.has(rect.token)) groups.set(rect.token, []);
    groups.get(rect.token).push(rect);
  }
  let paths = '';
  for (const [token, tokenRects] of groups) {
    const fill = TOKENS.colors[token];
    if (!fill) fail(`unknown colour token ${JSON.stringify(token)}`);
    paths += `<path d="${rectsToPath(tokenRects)}" fill="${escapeXml(fill)}"/>`;
  }
  const labelAttr = label ? ` role="img" aria-label="${escapeXml(label)}"` : '';
  return `<g shape-rendering="crispEdges"${labelAttr}>${paths}</g>`;
}
