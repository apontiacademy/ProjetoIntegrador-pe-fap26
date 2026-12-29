import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';
import { CustomWorld } from '../support/world';
import { PerfilUsuario } from '../data/usuarios';

const PERFIS_VALIDOS: PerfilUsuario[] = ['Professor', 'Gestor da Unidade'];

Given('que o usuário está na página de login', async function (this: CustomWorld) {
  await this.loginPage.acessarPaginaLogin();
});

When('informa suas credenciais válidas e confirma o acesso', async function (this: CustomWorld) {
  await this.loginPage.autenticar();
});

Then('o sistema deve autenticar o usuário e exibir o Dashboard', async function (this: CustomWorld) {
  assert.equal(this.page.url().includes('/sign_in'), false, 'Usuário permaneceu na tela de login.');
  assert.equal(await this.loginPage.indicadorDashboard.isVisible(), true, 'Dashboard não foi exibido após login.');
});

Given('que o usuário realizou login com credenciais válidas', async function (this: CustomWorld) {
  await this.loginPage.acessarPaginaLogin();
  await this.loginPage.autenticar();
});

When('acessa o Dashboard', async function (this: CustomWorld) {
  await this.loginPage.acessarDashboard();
});

Then('o Dashboard deve estar disponível para navegação', async function (this: CustomWorld) {
  assert.equal(this.page.url().includes('/sign_in'), false, 'Sessão redirecionou para login.');
  assert.equal(await this.loginPage.indicadorDashboard.isVisible(), true, 'Dashboard não está visível.');
});

Given('que o usuário está autenticado na plataforma com perfil {string}', async function (this: CustomWorld, perfil: string) {
  assert.ok(
    PERFIS_VALIDOS.includes(perfil as PerfilUsuario),
    `Perfil inválido informado no cenário: "${perfil}". Use "Professor" ou "Gestor da Unidade".`
  );
  await this.loginPage.acessarPaginaLogin();
  await this.loginPage.autenticar();
  await this.loginPage.selecionarPerfil(perfil as PerfilUsuario);
});