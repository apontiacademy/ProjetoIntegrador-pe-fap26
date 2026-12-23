import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';
import { CustomWorld } from '../support/world';
import { configAmbiente } from '../data/usuarios';

function exigirTotalEsperado(): void {
  assert.ok(
    configAmbiente.totalAlunosEsperado > 0,
    'Configure TOTAL_ALUNOS_TURMA (> 0) no arquivo .env.'
  );
}

async function conferirTotalExibido(world: CustomWorld): Promise<void> {
  exigirTotalEsperado();
  await world.frequenciaPage.linhasAlunos.first().waitFor({ state: 'visible', timeout: 10000 });

  assert.equal(
    await world.frequenciaPage.contarAlunosExibidos(),
    configAmbiente.totalAlunosEsperado,
    'A quantidade de alunos exibidos difere do total esperado.'
  );
}

Given('que o professor possui uma turma vinculada com alunos matriculados e elegíveis', async function (this: CustomWorld) {
  assert.ok(configAmbiente.turmaValidaId, 'Configure TURMA_VALIDA_ID no arquivo .env.');
});

// A massa de dados (elegíveis e não elegíveis) precisa existir previamente no ambiente
Given('que a turma vinculada possui alunos elegíveis e não elegíveis para a chamada', async function (this: CustomWorld) {
  assert.ok(configAmbiente.turmaValidaId, 'Configure TURMA_VALIDA_ID no arquivo .env.');
  exigirTotalEsperado();
});

Given('que a turma vinculada possui uma quantidade conhecida de alunos elegíveis', async function (this: CustomWorld) {
  exigirTotalEsperado();
});

Given('que o professor possui uma turma vinculada sem alunos matriculados', async function (this: CustomWorld) {
  assert.ok(configAmbiente.turmaSemAlunosId, 'Configure TURMA_VAZIA_ID no arquivo .env.');
});

When('o professor acessa a tela de chamada da turma vinculada', async function (this: CustomWorld) {
  await this.turmasPage.abrirFrequenciaDaTurma(configAmbiente.turmaValidaId);
});

When('o professor acessa a tela de chamada da turma sem alunos', async function (this: CustomWorld) {
  await this.turmasPage.abrirFrequenciaDaTurma(configAmbiente.turmaSemAlunosId);
});

Then('todos os alunos esperados devem ser exibidos na lista de chamada', async function (this: CustomWorld) {
  await conferirTotalExibido(this);
});

Then('somente os alunos elegíveis devem ser exibidos na lista de chamada', async function (this: CustomWorld) {
  await conferirTotalExibido(this);
});

Then('a quantidade de alunos exibidos deve corresponder ao total esperado', async function (this: CustomWorld) {
  await conferirTotalExibido(this);
});

Then('o sistema deve informar que não existem alunos disponíveis para a chamada', async function (this: CustomWorld) {
  await this.frequenciaPage.mensagemSemAlunos.waitFor({ state: 'visible', timeout: 10000 });
  assert.equal(await this.frequenciaPage.mensagemSemAlunos.isVisible(), true);
});