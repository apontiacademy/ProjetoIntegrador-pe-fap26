import { randomUUID } from 'node:crypto';
import { expect, test } from './fixtures';

const titulo = process.env.FAP_RESIDENCIA_TITULO?.trim() ?? '';
const status = process.env.FAP_RESIDENCIA_STATUS?.trim() ?? '';

test('CT-01 | consultar as residências da chamada selecionada', async ({ ambiente, residencias }) => {
  test.skip(!titulo, 'Informe em FAP_RESIDENCIA_TITULO uma residência fictícia vinculada à chamada.');

  await expect(residencias.chamadaSelecionada).toHaveText(ambiente.chamada);
  await expect(residencias.linhaPorTitulo(titulo)).toBeVisible();
});

test('CT-07 | pesquisar uma residência e filtrar os resultados por status', async ({ residencias }) => {
  test.skip(!titulo || !status, 'Informe FAP_RESIDENCIA_TITULO e FAP_RESIDENCIA_STATUS da mesma residência fictícia.');

  await residencias.filtrarPorStatus(status);
  await expect(residencias.linhaPorTitulo(titulo)).toBeVisible();
  await expect(residencias.linhasSemStatus(status)).toHaveCount(0);

  await residencias.pesquisar(`CT-07-${randomUUID()}`);
  await expect(residencias.linhaPorTitulo(titulo)).toBeHidden();
  await residencias.pesquisar(titulo);
  await expect(residencias.linhaPorTitulo(titulo)).toBeVisible();
  await expect(residencias.linhasSemStatus(status)).toHaveCount(0);
});
