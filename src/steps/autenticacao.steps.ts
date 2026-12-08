import { Given } from '@cucumber/cucumber';
import { CustomWorld } from '../support/world';
import { LoginPage } from '../pages/LoginPage';

Given('que o usuário está autenticado na plataforma com perfil {string}', async function (this: CustomWorld, perfil: string) {
  const loginPage = new LoginPage(this.page);
  await loginPage.acessarPlataforma();
  await loginPage.autenticar();
  await loginPage.selecionarPerfil(perfil as 'Professor' | 'Gestor da Unidade');
});