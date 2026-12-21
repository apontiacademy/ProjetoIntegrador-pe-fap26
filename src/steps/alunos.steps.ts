import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';
import { CustomWorld } from '../support/world';
import { configAmbiente } from '../data/usuarios';

Given('que o professor possui uma turma vinculada com alunos matriculados e elegíveis', async function (this: CustomWorld) {
  assert.ok(configAmbiente.turmaValidaId, 'Configure TURMA_VALIDA_ID no arquivo .env.');
});

Given('que a turma vinculada possui uma quantidade conhecida de alunos matriculados e elegíveis', async function (this: CustomWorld) {
  assert.ok(configAmbiente.totalAlunosEsperado > 0, 'Configure TOTAL_ALUNOS_TURMA (> 0) no arquivo .env.');
});

Given('que o professor possui uma turma vinculada sem nenhum aluno matriculado', async function (this: CustomWorld) {
  assert.ok(configAmbiente.turmaSemAlunosId, 'Configure TURMA_VAZIA_ID no arquivo .env.');
});

When('o professor acessa a tela de chamada da turma vinculada', async function (this: CustomWorld) {
  await this.turmasPage.abrirFrequenciaDaTurma(configAmbiente.turmaValidaId);
});

When('o professor acessa a tela de chamada da turma sem alunos', async function (this: CustomWorld) {
  await this.turmasPage.abrirFrequenciaDaTurma(configAmbiente.turmaSemAlunosId);
});

Then('todos os alunos matriculados e elegíveis devem ser exibidos na lista de chamada', async function (this: CustomWorld) {
  const total = await this.frequenciaPage.contarAlunosExibidos();
  assert.ok(total > 0, 'Nenhum aluno matriculado foi exibido na lista de chamada.');
});

Then('a quantidade de alunos exibidos deve corresponder ao total de alunos matriculados e elegíveis', async function (this: CustomWorld) {
  const totalExibido = await this.frequenciaPage.contarAlunosExibidos();
  assert.equal(totalExibido, configAmbiente.totalAlunosEsperado);
});

Then('o sistema deve informar que não existem alunos disponíveis para a chamada', async function (this: CustomWorld) {
  await this.frequenciaPage.mensagemSemAlunos.waitFor({ state: 'visible', timeout: 10000 });
  assert.equal(await this.frequenciaPage.mensagemSemAlunos.isVisible(), true);
});