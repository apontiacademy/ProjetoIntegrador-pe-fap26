import { test as base } from '@playwright/test';
import { FormularioResidenciaPage } from '../pages/FormularioResidenciaPage';
import { ResidenciasPage } from '../pages/ResidenciasPage';

export { expect } from '@playwright/test';

export const test = base.extend<{
  ambiente: { url: string; chamada: string };
  residencias: ResidenciasPage;
  formulario: FormularioResidenciaPage;
}>({
  storageState: process.env.FAP_STORAGE_STATE,

  ambiente: async ({}, use, testInfo) => {
    const url = process.env.FAP_RESIDENCIAS_URL?.trim();
    const chamada = process.env.FAP_CHAMADA?.trim();
    if (!url || !chamada || !process.env.FAP_STORAGE_STATE) {
      testInfo.skip(true, 'Informe FAP_RESIDENCIAS_URL, FAP_CHAMADA e FAP_STORAGE_STATE para usar a sessão de Gestor.');
      return;
    }
    await use({ url, chamada });
  },

  residencias: async ({ ambiente, page }, use) => {
    const residencias = new ResidenciasPage(page);
    await residencias.abrir(ambiente.url);
    await residencias.selecionarChamada(ambiente.chamada);
    await use(residencias);
  },

  formulario: async ({ residencias, page }, use) => {
    await residencias.abrirCadastro();
    await use(new FormularioResidenciaPage(page));
  },
});
