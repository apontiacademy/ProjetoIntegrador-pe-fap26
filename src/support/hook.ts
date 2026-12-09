import 'dotenv/config';
import { Before, After, setDefaultTimeout } from '@cucumber/cucumber';
import { CustomWorld } from './world';
import { iniciarNavegador } from './browser';

setDefaultTimeout(30 * 1000);

Before(async function (this: CustomWorld) {
  this.browser = await iniciarNavegador();
  this.context = await this.browser.newContext();
  this.page = await this.context.newPage();
});

After(async function (this: CustomWorld) {
  await this.page?.close();
  await this.context?.close();
  await this.browser?.close();
});