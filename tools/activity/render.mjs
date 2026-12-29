#!/usr/bin/env node
// Renders index.html with Playwright Chromium (reducedMotion: reduce) into preview PNGs.
// Usage: node render.mjs            -> preview-dark.png / preview-light.png / preview-2x.png (+ @2x)
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PW = process.env.PLAYWRIGHT_MODULE || '/home/qubert/teamwork_projects/yandex_game/node_modules/playwright/index.mjs';
const CHROME = process.env.CHROME_BIN || '/home/qubert/.cache/ms-playwright/chromium-1254/chrome-linux64/chrome';
const { chromium } = await import(PW);

const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--force-color-profile=srgb', '--font-render-hinting=none'] });

async function shoot(scale) {
  const ctx = await browser.newContext({ viewport: { width: 888, height: 1036 }, deviceScaleFactor: scale, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(pathToFileURL(path.join(ROOT, 'index.html')).href, { waitUntil: 'load' });
  await page.waitForFunction(() => document.documentElement.dataset.fonts === 'ready', null, { timeout: 30000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(250);
  const sfx = scale === 1 ? '' : '@2x';
  await page.locator('#banner-dark').screenshot({ path: path.join(ROOT, `preview-dark${sfx}.png`) });
  await page.locator('#banner-light').screenshot({ path: path.join(ROOT, `preview-light${sfx}.png`) });
  if (scale === 1) await page.screenshot({ path: path.join(ROOT, 'preview-page.png'), fullPage: true });
  const info = await page.evaluate(() => ({
    banners: [...document.querySelectorAll('.banner')].map((b) => { const r = b.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }),
    texts: document.querySelectorAll('.banner .t').length,
    missing: [...document.fonts].filter((f) => f.status !== 'loaded').map((f) => `${f.family} ${f.weight} ${f.status}`),
  }));
  await ctx.close();
  return info;
}

const i1 = await shoot(1);
const i2 = await shoot(2);
console.log(JSON.stringify(i1), JSON.stringify(i2));
await browser.close();

// Montage: dark above, light below, 16px gutter on #0e1116
execFileSync(process.env.PIL_PY || 'python3', ['-c', `
from PIL import Image
d = Image.open(${JSON.stringify(path.join(ROOT, 'preview-dark@2x.png'))}).convert('RGB')
l = Image.open(${JSON.stringify(path.join(ROOT, 'preview-light@2x.png'))}).convert('RGB')
W = max(d.width, l.width); g = 32
out = Image.new('RGB', (W, d.height + l.height + g), '#0e1116')
out.paste(d, ((W - d.width)//2, 0)); out.paste(l, ((W - l.width)//2, d.height + g))
out.save(${JSON.stringify(path.join(ROOT, 'preview-2x.png'))}, optimize=True)
print('montage', out.size)
`], { stdio: 'inherit' });
