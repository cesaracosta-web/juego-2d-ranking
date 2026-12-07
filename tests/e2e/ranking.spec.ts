// Prueba de extremo a extremo (E2E): una persona usa el dashboard real en Chromium.
// Ejecuta:  npm run test:e2e   (la primera vez: npx playwright install chromium)
import { expect, test } from '@playwright/test';

test('registra un jugador y guarda su puntaje en el ranking', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('ArcadeRank');

  const username = `e2e_${Date.now()}`;
  await page.locator('#player-username').fill(username);
  await page.locator('#player-form button[type="submit"]').click();
  await expect(page.locator('#player-list')).toContainText(username);
  await expect(page.locator('#score-player option', { hasText: username })).toHaveCount(1);

  await page.locator('#score-player').selectOption({ label: username });
  await page.locator('#score-mode').selectOption({ label: 'Clásico' });
  await page.locator('#score-points').fill('1000000');
  await page.locator('#score-duration').fill('5000');
  await page.locator('#score-device').selectOption('gamepad');
  await page.locator('#score-form button[type="submit"]').click();

  const row = page.locator('#ranking-body tr').filter({ hasText: username }).first();
  await expect(row).toBeVisible();
  await expect(row).toContainText('1.000.000');
  await expect(row).toContainText('Mando');
  await expect(row).toContainText('Clásico');
});

test('muestra un error cuando el alias tiene espacios', async ({ page }) => {
  await page.goto('/');
  await page.locator('#player-username').fill('ana acosta');
  await page.locator('#player-form button[type="submit"]').click();
  await expect(page.locator('#player-error')).toHaveText('Solo letras, números, guion y guion bajo');
});
