import { expect, test } from '@playwright/test';
import { entrarComo, registrar, sair } from './apoio';

const pontos = (page: import('@playwright/test').Page) => page.locator('main');

test('a coleta só pontua depois da conferência e libera a fase', async ({ page }) => {
  await entrarComo(page, 'Caio');
  await registrar(page, '5');
  await expect(page.locator('li.coleta')).toContainText('Em conferência');
  await expect(pontos(page)).toContainText('0 pontos');
  await expect(page.getByRole('button', { name: /^Confirmar/ })).toHaveCount(0);

  await sair(page);
  await entrarComo(page, 'Nina');
  await page.goto('/#/coletas');
  await expect(page.getByRole('button', { name: 'Registrar coleta' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Confirmar 5,000 kg' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('li.coleta')).toContainText('Confirmada');
  await expect(page.locator('li.coleta')).toBeFocused();
  await expect(pontos(page)).toContainText('50 pontos');

  await page.reload();
  await expect(pontos(page)).toContainText('50 pontos');
});

test('peso inválido mostra o erro no campo e preserva o valor', async ({ page }) => {
  await entrarComo(page, 'Caio');
  await registrar(page, '1,2345');
  const campo = page.getByLabel('Peso líquido (kg)');
  await expect(campo).toHaveValue('1,2345');
  await expect(campo).toBeFocused();
  await expect(campo).toHaveAccessibleDescription(/até três casas decimais/);
  await expect(page.locator('li.coleta')).toHaveCount(0);
});

test('aluno novo entra com a senha gerada, e a senha errada é recusada', async ({ page }) => {
  await entrarComo(page, 'Caio');
  await page.goto('/#/alunos');
  await page.getByLabel('Apelido do aluno').fill('Teo Teste');
  await page.getByRole('button', { name: 'Cadastrar e gerar acesso' }).click();
  await expect(page.getByRole('heading', { name: 'Acesso de Teo Teste gerado' })).toBeFocused();
  const [usuario, senha] = await page.locator('.acesso-gerado code').allTextContents();
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain(senha);

  await sair(page);
  await page.goto('/#/entrar');
  await page.getByLabel('Usuário').fill(usuario);
  await page.getByLabel('Senha').fill('errada');
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await expect(page.getByRole('alert')).toHaveText('Usuário ou senha incorretos.');
  await expect(page.getByLabel('Usuário')).toHaveValue(usuario);

  await page.getByLabel('Senha').fill(senha);
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await expect(page).toHaveURL(/#\/$/);
  await page.goto('/#/coletas');
  await expect(page.getByText(/Teo Teste\s*·\s*Estudante/)).toBeVisible();
});

test('com movimento reduzido, a trilha chega à fase sem travessia', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await entrarComo(page, 'Caio');
  await registrar(page, '50');
  await expect(page.locator('li.coleta')).toContainText('Em conferência');
  await sair(page);
  await entrarComo(page, 'Nina');
  await expect(page.locator('canvas')).toHaveCount(0); // pose estática no lugar do 3D
  await page.goto('/#/trilha');
  await page.getByRole('button', { name: /^Confirmar/ }).first().click();
  await expect(page.locator('main')).toContainText('Trilha concluída', { timeout: 2500 });
});
