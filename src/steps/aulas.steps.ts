import assert from 'node:assert/strict';
import { Then, When } from '@cucumber/cucumber';
import { CustomWorld } from '../support/world';
import { configAmbiente, formatarDataBr } from '../data/usuarios';

When('o professor adiciona uma nova aula informando uma data válida', async function (this: CustomWorld) {
  await this.frequenciaPage.adicionarNovaAula(configAmbiente.dataAulaValida);
});

When('o professor adiciona uma nova aula informando uma data inválida', async function (this: CustomWorld) {
  await this.frequenciaPage.adicionarNovaAula(configAmbiente.dataAulaInvalida);
});

When('confirma o cadastro da aula', async function (this: CustomWorld) {
  await this.frequenciaPage.confirmarCadastroAula();
});

Then('a nova sessão de frequência deve ser criada e exibida na turma', async function (this: CustomWorld) {
  const dataBr = formatarDataBr(configAmbiente.dataAulaValida);
  const confirmacao = this.page
    .getByText(new RegExp(`${dataBr}|${configAmbiente.dataAulaValida}|sucesso`, 'i'))
    .first();
  await confirmacao.waitFor({ state: 'visible', timeout: 10000 });
  assert.equal(await confirmacao.isVisible(), true);
});

Then('o sistema deve impedir o cadastro da aula e exibir uma mensagem de validação', async function (this: CustomWorld) {
  const erroVisivel = await this.frequenciaPage.mensagemErroData
    .waitFor({ state: 'visible', timeout: 5000 })
    .then(() => true)
    .catch(() => false);

  const campoData = this.page.locator('input[type="date"], input[name*="data"]').first();
  const erroNativo =
    (await campoData.count()) > 0
      ? await campoData.evaluate((el) => (el as HTMLInputElement).validationMessage)
      : '';

  assert.equal(
    erroVisivel || erroNativo.length > 0,
    true,
    'Sistema não exibiu erro de validação nem bloqueio nativo para data inválida.'
  );
});