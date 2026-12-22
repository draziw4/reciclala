import { expect, test, type Page } from '@playwright/test';

const la = (page: Page) => page.locator('.la-corredor');
const centro = async (page: Page) => {
  const c = (await la(page).boundingBox())!;
  return c.x + c.width / 2;
};

test('Lá corre atrás do mouse, para ao lado dele e pode ser escondido', async ({ page, isMobile }) => {
  test.skip(isMobile, 'só existe com mouse');
  await page.goto('/#/escolas'); // sem a cena 3D, que é lenta em máquina sem placa de vídeo
  await expect(la(page)).toBeVisible();
  await page.mouse.move(1000, 300);
  await expect.poll(() => centro(page), { timeout: 10_000 }).toBeCloseTo(928, 0);
  await page.mouse.move(300, 300);
  await expect.poll(() => centro(page), { timeout: 10_000 }).toBeCloseTo(372, 0);
  await expect(la(page).locator('.sprite')).toHaveCSS('--face', '-1');

  await page.getByRole('button', { name: 'Esconder o Lá que segue o mouse' }).click();
  await expect(la(page)).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Mostrar o Lá que segue o mouse' })).toBeVisible();
  await expect(la(page)).toHaveCount(0);
});

test('Lá corredor não aparece com movimento reduzido nem no toque', async ({ page, isMobile }) => {
  if (!isMobile) await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('#titulo-pagina')).toBeVisible();
  await expect(la(page)).toHaveCount(0);
});
