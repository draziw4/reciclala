import { expect, type Page } from '@playwright/test';

export async function entrarComo(page: Page, nome: 'Bia' | 'Caio' | 'Nina') {
  await page.goto('/#/entrar');
  await page.getByRole('button', { name: `Entrar como ${nome}` }).click();
  await expect(page).toHaveURL(/#\/$/);
}

export async function sair(page: Page) {
  await page.goto('/#/coletas');
  await page.getByRole('button', { name: 'Sair', exact: true }).click();
  await expect(page).toHaveURL(/#\/$/); // no celular, o link Entrar fica dentro do Menu
}

export async function registrar(page: Page, peso: string) {
  await page.goto('/#/coletas');
  await page.getByLabel('Peso líquido (kg)').fill(peso);
  await page.getByRole('button', { name: 'Registrar coleta' }).click();
}
