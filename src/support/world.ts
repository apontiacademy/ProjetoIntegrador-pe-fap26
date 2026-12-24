import { IWorldOptions, setWorldConstructor, World } from '@cucumber/cucumber';
import { Browser, BrowserContext, Page } from 'playwright';
import { LoginPage } from '../pages/LoginPage';
import { TurmasPage } from '../pages/TurmasPage';
import { FrequenciaPage } from '../pages/FrequenciaPage';

export class CustomWorld extends World {
  browser?: Browser;
  context?: BrowserContext;
  page!: Page;
  loginPage!: LoginPage;
  turmasPage!: TurmasPage;
  frequenciaPage!: FrequenciaPage;
  professorVinculado?: string;

  constructor(options: IWorldOptions) {
    super(options);
  }
}

setWorldConstructor(CustomWorld);