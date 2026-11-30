// Capturas de evidencia del Sprint 1 a 375 px y 1280 px.
// Uso: node scripts/capture-screenshots.mjs (requiere el servidor local en :4173).
import { chromium } from '@playwright/test';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs/promises';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'docs', 'img');
await fs.mkdir(outDir, { recursive: true });

const targets = [
  ['clon-index', 'http://localhost:4173/clon/index.html'],
  ['clon-listado', 'http://localhost:4173/clon/listado.html'],
  ['clon-detalle', 'http://localhost:4173/clon/detalle.html'],
  ['ref-detalle', 'https://slecornu.itch.io/paper-plane'],
  ['ref-perfil', 'https://slecornu.itch.io/'],
  ['ref-tag2d', 'https://itch.io/games/tag-2d'],
];

const browser = await chromium.launch({ headless: true });
const results = [];
for (const [name, url] of targets) {
  for (const width of [375, 1280]) {
    const height = width === 375 ? 812 : 800;
    const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    try {
      await page.goto(url, { waitUntil: 'load', timeout: 40000 });
      await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
      const body = (await page.locator('body').innerText().catch(() => '')).slice(0, 90).replace(/\s+/g, ' ');
      const blocked = /just a moment|challenge|verif/i.test(body) && !/paper plane|rank|arcade/i.test(body);
      const file = path.join(outDir, `${name}-${width}.png`);
      await page.screenshot({ path: file, fullPage: false });
      const stat = await fs.stat(file);
      results.push({ file: path.basename(file), bytes: stat.size, blocked, body });
    } catch (e) {
      results.push({ file: `${name}-${width}.png`, error: String(e).slice(0, 180) });
    }
    await ctx.close();
  }
}
await browser.close();
console.log(JSON.stringify(results, null, 2));
