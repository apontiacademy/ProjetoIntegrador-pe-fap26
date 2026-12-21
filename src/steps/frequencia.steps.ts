import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';
import { CustomWorld } from '../support/world';
import { configAmbiente } from '../data/usuarios';

Given('acessou a tela de chamada de uma turma vinculada com alunos matriculados', async function (this: CustomWorld) {
  await this.turmasPage.abrirFrequenciaDaTurma(configAmbiente.turmaValidaId);
});

Given('que existem registros de frequência salvos para a turma', async function (this: CustomWorld) {
  const total = await this.frequenciaPage.contarAlunosExibidos();
  assert.ok(total > 0, 'Nenhum aluno encontrado para validar registros de frequência.');
});

Given('que existem alunos na sessão de aula sem marcação de presença ou falta', async function (this: CustomWorld) {
  const total = await this.frequenciaPage.contarAlunosExibidos();
  assert.ok(total > 0, 'Nenhum aluno listado na sessão de aula.');
});

When('o professor marca a presença ou falta dos alunos listados', async function (this: CustomWorld) {
  await this.frequenciaPage.marcarPresencaPrimeiroAluno();
});

When('salva a chamada', async function (this: CustomWorld) {
  await this.frequenciaPage.salvarChamada();
});

When('o professor acessa o histórico de frequência da turma', async function (this: CustomWorld) {
  await this.frequenciaPage.abrirHistoricoFrequencia();
});

When('o professor salva a chamada sem preencher as marcações', async function (this: CustomWorld) {
  await this.frequenciaPage.salvarChamada();
});

When('atualiza a página no navegador', async function (this: CustomWorld) {
  await this.page.reload({ waitUntil: 'domcontentloaded' });
});

When('o professor altera o status de presença ou falta de um aluno', async function (this: CustomWorld) {
  await this.frequenciaPage.alternarStatusPrimeiroAluno();
});

Then('o sistema deve confirmar o salvamento dos registros de frequência', async function (this: CustomWorld) {
  await this.frequenciaPage.mensagemSucesso.waitFor({ state: 'visible', timeout: 10000 });
  assert.equal(await this.frequenciaPage.mensagemSucesso.isVisible(), true);
});

Then('o sistema deve exibir o histórico consolidado de presenças e faltas', async function (this: CustomWorld) {
  const indicadorHistorico = this.page.getByText(/presença|falta|histórico|frequência/i).first();
  await indicadorHistorico.waitFor({ state: 'visible', timeout: 10000 });
  assert.equal(await indicadorHistorico.isVisible(), true);
});

Then('o sistema deve tratar a chamada não preenchida conforme as regras de negócio', async function (this: CustomWorld) {
  await this.frequenciaPage.mensagemAlertaObrigatorio.waitFor({ state: 'visible', timeout: 10000 });
  assert.equal(await this.frequenciaPage.mensagemAlertaObrigatorio.isVisible(), true);
});

Then('os registros de frequência salvos devem permanecer exibidos', async function (this: CustomWorld) {
  assert.equal(await this.frequenciaPage.possuiMarcacaoVisivelNaPrimeiraLinha(), true);
});

Then('o sistema deve confirmar a atualização dos registros de frequência', async function (this: CustomWorld) {
  await this.frequenciaPage.mensagemSucesso.waitFor({ state: 'visible', timeout: 10000 });
  assert.equal(await this.frequenciaPage.mensagemSucesso.isVisible(), true);
  await this.page.reload({ waitUntil: 'domcontentloaded' });
  assert.equal(
    await this.frequenciaPage.possuiMarcacaoVisivelNaPrimeiraLinha(),
    true,
    'Alteração de frequência não permaneceu salva após recarregar a página.'
  );
});