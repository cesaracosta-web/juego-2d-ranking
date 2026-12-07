// Prueba de extremo a extremo (E2E): la pantalla principal debe cargar en un navegador real.
// Ejecuta:  npm run test:e2e   (la primera vez: npx playwright install chromium)
import { expect, test } from '@playwright/test';

test('la pantalla principal de ArcadeRank carga', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('ArcadeRank');
  await expect(page.getByText('Sprint 2 · Base de datos y API')).toBeVisible();
});
