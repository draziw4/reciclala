import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { entrarComo } from './apoio';

const TELAS: [string, RegExp][] = [
  ['', /^Reciclalá · A próxima fase/],
  ['entrar', /^Entrar ·/],
  ['escolas', /^Para escolas ·/],
  ['cadastro', /^Cadastrar turma ·/],
  ['trilha', /^Trilha ·/],
  ['coletas', /^Coletas ·/],
  ['caixa', /^Caixa da turma ·/],
  ['alunos', /^Alunos ·/],
  ['armario', /^Guarda-roupa ·/],
  ['conquistas', /^Conquistas ·/],
];

for (const [rota, titulo] of TELAS) {
  test(`tela "${rota || 'abertura'}": título, largura, erros e acessibilidade`, async ({ page }) => {
    const erros: string[] = [];
    const externos: string[] = [];
    page.on('pageerror', e => erros.push(e.message));
    page.on('request', r => { if (/^https?:/.test(r.url()) && !r.url().startsWith('http://localhost:4175')) externos.push(r.url()); });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    if (rota !== 'entrar') await entrarComo(page, 'Caio');
    await page.goto(`/#/${rota}`);
    await expect(page).toHaveTitle(titulo);
    await expect(page.locator('h1')).toBeVisible();
    await page.waitForTimeout(700); // fim do carregamento simulado
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).join(' | ')}`)).toEqual([]);
    expect(erros).toEqual([]);
    expect(externos).toEqual([]);
  });
}
