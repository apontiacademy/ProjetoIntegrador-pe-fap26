import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';
import { CustomWorld } from '../support/world';
import { configAmbiente, formatarDataBr } from '../data/usuarios';

Given('abriu o cadastro de aula de uma turma com estudantes matriculados', async function (this: CustomWorld) {
  await this.frequenciaPage.abrirCadastroAula(configAmbiente.turmaAulasId);
});

When('o gestor adiciona uma nova aula informando uma data válida', async function (this: CustomWorld) {
  await this.frequenciaPage.preencherNovaAula(configAmbiente.dataAulaValida);
});

When('o gestor adiciona uma nova aula informando uma data inválida', async function (this: CustomWorld) {
  await this.frequenciaPage.preencherNovaAula(configAmbiente.dataAulaInvalida);
});

When('confirma o cadastro da aula', async function (this: CustomWorld) {
  await this.frequenciaPage.confirmarCadastroAula();
});

Then('a nova sessão de frequência deve ser criada e exibida na turma', async function (this: CustomWorld) {
  await this.page.waitForURL((url) => !url.pathname.endsWith('/class_sessions/new'), { timeout: 15000 });

  const dataBr = formatarDataBr(configAmbiente.dataAulaValida);
  await this.page.getByText(dataBr).first().waitFor({ state: 'visible', timeout: 10000 });
});

Then('o sistema deve impedir o cadastro da aula e exibir uma mensagem de validação', async function (this: CustomWorld) {
  const erroVisivel = await this.frequenciaPage.mensagemErroData
    .waitFor({ state: 'visible', timeout: 5000 })
    .then(() => true, () => false);

  const campo = this.frequenciaPage.campoDataAula;
  const erroNativo =
    (await campo.count()) > 0
      ? await campo.evaluate((el) => (el as HTMLInputElement).validationMessage)
      : '';

  assert.ok(
    erroVisivel || erroNativo,
    'Sistema não exibiu erro de validação da data nem bloqueio nativo do campo.'
  );
});