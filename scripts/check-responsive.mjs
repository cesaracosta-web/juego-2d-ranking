// Verificación rápida de responsive y accesibilidad básica en las 3 pantallas del clon.
// Uso: node scripts/check-responsive.mjs (requiere el servidor local en :4173).
import { chromium } from '@playwright/test';

const pages = ['index', 'listado', 'detalle'];
const browser = await chromium.launch({ headless: true });
const results = [];
for (const name of pages) {
  for (const width of [375, 1280]) {
    const ctx = await browser.newContext({ viewport: { width, height: width === 375 ? 812 : 800 } });
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 160)); });
    page.on('pageerror', e => errors.push(String(e).slice(0, 160)));
    await page.goto(`http://localhost:4173/clon/${name}.html`, { waitUntil: 'load' });
    const metrics = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      overflowing: [...document.querySelectorAll('body *')].filter(e => !e.closest('.table-scroll') && e.getBoundingClientRect().right > innerWidth + 2 && getComputedStyle(e).position !== 'fixed').length,
      landmarks: {
        header: document.querySelectorAll('header').length,
        nav: document.querySelectorAll('nav').length,
        main: document.querySelectorAll('main').length,
        footer: document.querySelectorAll('footer').length,
      },
      unlabeled: [...document.querySelectorAll('input,select')].filter(e => !document.querySelector(`label[for="${e.id}"]`) && !e.getAttribute('aria-label')).length,
      skipLink: !!document.querySelector('.skip-link'),
    }));
    let play = null;
    if (name === 'detalle') {
      await page.click('#btn-play');
      play = await page.evaluate(() => {
        const f = document.querySelector('#game-embed iframe');
        return f ? { title: f.title, src: f.getAttribute('src'), stored: localStorage.getItem('arcaderank_last_played') !== null } : null;
      });
    }
    results.push({ page: name, width, ...metrics, errors, play });
    await ctx.close();
  }
}
await browser.close();
console.log(JSON.stringify(results, null, 2));
