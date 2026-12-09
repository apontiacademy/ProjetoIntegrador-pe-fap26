import assert from 'node:assert';
import { Given, When, Then } from '@cucumber/cucumber';
import { CustomWorld } from '../support/world';
import { TurmasPage } from '../pages/TurmasPage';
import { FrequenciaPage } from '../pages/FrequenciaPage';
import { dadosTeste } from '../data/usuarios';

Given('que o professor possui uma turma vinculada com alunos matriculados e elegíveis', async function (this: CustomWorld) {
  assert.ok(dadosTeste.turmaValidaId, 'TURMA_VALIDA_ID deve estar configurado no .env');
});

Given('que a turma vinculada possui uma quantidade conhecida de alunos matriculados e elegíveis', async function (this: CustomWorld) {
  assert.ok(dadosTeste.totalAlunosEsperado > 0, 'TOTAL_ALUNOS_TURMA deve ser maior que zero no .env');
});

Given('que o professor possui uma turma vinculada sem nenhum aluno matriculado', async function (this: CustomWorld) {
  assert.ok(dadosTeste.turmaSemAlunosId, 'TURMA_VAZIA_ID deve estar configurado no .env');
});

When('o professor acessa a tela de chamada da turma vinculada', async function (this: CustomWorld) {
  const turmasPage = new TurmasPage(this.page);
  await turmasPage.abrirFrequenciaDaTurma(dadosTeste.turmaValidaId);
});

When('o professor acessa a tela de chamada dessa turma', async function (this: CustomWorld) {
  const turmasPage = new TurmasPage(this.page);
  await turmasPage.abrirFrequenciaDaTurma(dadosTeste.turmaValidaId);
});

When('o professor acessa a funcionalidade de frequência dessa turma', async function (this: CustomWorld) {
  const turmasPage = new TurmasPage(this.page);
  await turmasPage.abrirFrequenciaDaTurma(dadosTeste.turmaSemAlunosId);
});

Then('todos os alunos matriculados e elegíveis devem ser exibidos corretamente na lista de chamada', async function (this: CustomWorld) {
  const frequenciaPage = new FrequenciaPage(this.page);
  const total = await frequenciaPage.contarAlunosExibidos();
  assert.ok(total > 0, 'Nenhum aluno matriculado foi exibido na lista de chamada');
});

Then('a quantidade de alunos exibidos na chamada deve corresponder exatamente ao total de alunos matriculados e elegíveis', async function (this: CustomWorld) {
  const frequenciaPage = new FrequenciaPage(this.page);
  const totalExibido = await frequenciaPage.contarAlunosExibidos();
  assert.strictEqual(totalExibido, dadosTeste.totalAlunosEsperado);
});

Then('o sistema deve exibir uma mensagem informando que não existem alunos disponíveis para a chamada', async function (this: CustomWorld) {
  const mensagem = this.page.getByText(/nenhum aluno|não existem alunos|sem alunos/i);
  assert.strictEqual(await mensagem.isVisible(), true);
});