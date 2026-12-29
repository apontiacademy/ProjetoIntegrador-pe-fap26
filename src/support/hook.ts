import 'dotenv/config';
import { After, Before, Status, setDefaultTimeout } from '@cucumber/cucumber';
import { CustomWorld } from './world';
import { iniciarNavegador } from './browser';
import { LoginPage } from '../pages/LoginPage';
import { TurmasPage } from '../pages/TurmasPage';
import { FrequenciaPage } from '../pages/FrequenciaPage';
import { configAmbiente } from '../data/usuarios';
import { instalarMockAmbiente } from './mockAmbiente';

setDefaultTimeout(45 * 1000);

// Cenários que dependem de dados opcionais do .env: sem o valor, são pulados
const dadosExigidos: Record<string, string | number | boolean> = {
  '@CT-04': configAmbiente.totalAlunosEsperado,
  '@CT-09': configAmbiente.totalAlunosEsperado,
  '@CT-10': configAmbiente.totalAlunosEsperado,
  '@CT-13': configAmbiente.sessaoAulaNaoVinculadaId,
  '@CT-14': configAmbiente.turmaSemAlunosId,
  '@CT-15': configAmbiente.useMock || configAmbiente.sessaoAulaSemRegistroId,
};

Before(async function (this: CustomWorld, { pickle }): Promise<string | void> {
  if (pickle.tags.some(({ name }) => name in dadosExigidos && !dadosExigidos[name])) {
    return 'skipped';
  }

  this.browser = await iniciarNavegador();
  this.context = await this.browser.newContext();

  if (configAmbiente.useMock) {
    await instalarMockAmbiente(this.context);
  }

  this.page = await this.context.newPage();

  this.loginPage = new LoginPage(this.page);
  this.turmasPage = new TurmasPage(this.page);
  this.frequenciaPage = new FrequenciaPage(this.page);
});

After(async function (this: CustomWorld, scenario) {
  try {
    if (scenario.result?.status === Status.FAILED && this.page && !this.page.isClosed()) {
      const screenshot = await this.page.screenshot({ fullPage: true });
      await this.attach(screenshot, 'image/png');
    }
  } finally {
    await this.page?.close().catch(() => undefined);
    await this.context?.close().catch(() => undefined);
    await this.browser?.close().catch(() => undefined);
  }
});