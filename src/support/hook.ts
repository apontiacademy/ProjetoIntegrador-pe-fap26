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

Before(async function (this: CustomWorld) {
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