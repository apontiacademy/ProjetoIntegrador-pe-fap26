import assert from 'node:assert';
import { Given, When, Then } from '@cucumber/cucumber';
import { CustomWorld } from '../support/world';
import { TurmasPage } from '../pages/TurmasPage';
import { FrequenciaPage } from '../pages/FrequenciaPage';
import { dadosTeste } from '../data/usuarios';

Given('está na área de gestão de frequência de uma turma vinculada', async function (this: CustomWorld) {
  const turmasPage = new TurmasPage(this.page);
  await turmasPage.abrirFrequenciaDaTurma(dadosTeste.turmaValidaId);
});

When('o professor aciona a opção de adicionar uma nova aula informando uma data válida', async function (this: CustomWorld) {
  const frequenciaPage = new FrequenciaPage(this.page);
  await frequenciaPage.adicionarNovaAula('2026-12-07');
});

When('confirma o cadastro da sessão', async function (this: CustomWorld) {
  const frequenciaPage = new FrequenciaPage(this.page);
  await frequenciaPage.confirmarCadastroAula();
});

Then('a nova sessão de frequência deve ser criada e disponibilizada na turma', async function (this: CustomWorld) {
  const aulaCriada = this.page.getByText(/07\/12\/2026|2026-12-07|sucesso/i);
  assert.strictEqual(await aulaCriada.isVisible(), true);
});

When('o professor tenta cadastrar uma nova aula informando uma data inválida', async function (this: CustomWorld) {
  const frequenciaPage = new FrequenciaPage(this.page);
  await frequenciaPage.adicionarNovaAula('1800-01-01');
  await frequenciaPage.confirmarCadastroAula();
});

Then('o sistema deve impedir o cadastro da sessão e exibir uma mensagem de validação', async function (this: CustomWorld) {
  const erroData = this.page.getByText(/data inválida|inválido|erro|não permitida/i);
  assert.strictEqual(await erroData.isVisible(), true);
});