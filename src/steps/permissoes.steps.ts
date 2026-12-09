import assert from 'node:assert';
import { Given, When, Then } from '@cucumber/cucumber';
import { CustomWorld } from '../support/world';
import { TurmasPage } from '../pages/TurmasPage';
import { FrequenciaPage } from '../pages/FrequenciaPage';
import { dadosTeste } from '../data/usuarios';

Given('possui uma turma vinculada ao seu perfil', async function (this: CustomWorld) {
  assert.ok(dadosTeste.turmaValidaId);
});

When('o professor acessa o módulo de turmas e seleciona a frequência da turma vinculada', async function (this: CustomWorld) {
  const turmasPage = new TurmasPage(this.page);
  await turmasPage.abrirFrequenciaDaTurma(dadosTeste.turmaValidaId);
});

Then('o sistema deve permitir o acesso à interface de chamada da turma', async function (this: CustomWorld) {
  const frequenciaPage = new FrequenciaPage(this.page);
  assert.strictEqual(await frequenciaPage.botaoSalvarChamada.isVisible(), true);
});

When('o gestor acessa uma turma na plataforma', async function (this: CustomWorld) {
  const turmasPage = new TurmasPage(this.page);
  await turmasPage.acessarChamadasInscricaoComoGestor();
});

Then('o sistema deve impedir que o gestor registre, altere ou salve chamadas', async function (this: CustomWorld) {
  const frequenciaPage = new FrequenciaPage(this.page);
  assert.strictEqual(await frequenciaPage.botaoSalvarChamada.isVisible(), false);
});

When('o professor tenta acessar diretamente a frequência de uma turma não associada ao seu perfil', async function (this: CustomWorld) {
  const turmasPage = new TurmasPage(this.page);
  await turmasPage.acessarTurmaDiretamentePorUrl(dadosTeste.turmaNaoVinculadaId);
});

Then('o sistema deve bloquear o acesso à chamada da turma', async function (this: CustomWorld) {
  const bloqueado =
    (await this.page.getByText(/acesso negado|não autorizado|permissão|não encontrada/i).isVisible()) ||
    !this.page.url().includes(dadosTeste.turmaNaoVinculadaId);
  assert.strictEqual(bloqueado, true);
});