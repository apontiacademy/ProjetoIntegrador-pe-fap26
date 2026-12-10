import assert from 'node:assert';
import { Given, When, Then } from '@cucumber/cucumber';
import { CustomWorld } from '../support/world';
import { TurmasPage } from '../pages/TurmasPage';
import { FrequenciaPage } from '../pages/FrequenciaPage';
import { dadosTeste } from '../data/usuarios';

Given('acessou a tela de chamada de uma turma vinculada com alunos matriculados', async function (this: CustomWorld) {
  const turmasPage = new TurmasPage(this.page);
  await turmasPage.abrirFrequenciaDaTurma(dadosTeste.turmaValidaId);
});

Given('que existem alunos listados na sessão de aula sem marcação de presença ou falta', async function (this: CustomWorld) {
  const frequenciaPage = new FrequenciaPage(this.page);
  assert.ok((await frequenciaPage.contarAlunosExibidos()) > 0);
});

When('o professor tenta salvar a chamada sem preencher as marcações', async function (this: CustomWorld) {
  const frequenciaPage = new FrequenciaPage(this.page);
  await frequenciaPage.salvarChamada();
});

Then('o sistema deve tratar a chamada não preenchida conforme as regras de negócio', async function (this: CustomWorld) {
  const alerta = this.page.getByText(/obrigatório|selecione|preencha|atenção/i);
  assert.strictEqual(await alerta.isVisible(), true);
});

Given('que o professor marcou presença e falta para os alunos da turma', async function (this: CustomWorld) {
  const frequenciaPage = new FrequenciaPage(this.page);
  await frequenciaPage.marcarPresencaPrimeiroAluno();
});

Given('salvou o registro de frequência com sucesso', async function (this: CustomWorld) {
  const frequenciaPage = new FrequenciaPage(this.page);
  await frequenciaPage.salvarChamada();
});

When('o professor atualiza a página no navegador', async function (this: CustomWorld) {
  await this.page.reload({ waitUntil: 'networkidle' });
});

Then('os registros de frequência salvos devem permanecer exibidos corretamente', async function (this: CustomWorld) {
  const frequenciaPage = new FrequenciaPage(this.page);
  const marcado = frequenciaPage.linhasAlunos.first().locator('input:checked, [aria-checked="true"]');
  assert.strictEqual(await marcado.isVisible(), true);
});

Given('que existe um registro de frequência previamente salvo para a turma', async function (this: CustomWorld) {
  const frequenciaPage = new FrequenciaPage(this.page);
  assert.ok((await frequenciaPage.contarAlunosExibidos()) > 0);
});

When('o professor altera o status de presença ou falta de um aluno e salva novamente', async function (this: CustomWorld) {
  const frequenciaPage = new FrequenciaPage(this.page);
  await frequenciaPage.alternarStatusPrimeiroAluno();
  await frequenciaPage.salvarChamada();
});

Then('o sistema deve atualizar o registro respeitando as permissões e regras vigentes', async function (this: CustomWorld) {
  const feedbackSucesso = this.page.getByText(/sucesso|atualizado|salvo/i);
  assert.strictEqual(await feedbackSucesso.isVisible(), true);
});