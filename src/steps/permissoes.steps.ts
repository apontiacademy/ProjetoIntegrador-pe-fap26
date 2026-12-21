import assert from 'node:assert/strict';
import { Then, When } from '@cucumber/cucumber';
import { CustomWorld } from '../support/world';
import { configAmbiente } from '../data/usuarios';

When('o professor acessa a frequência da turma vinculada pelo módulo de turmas', async function (this: CustomWorld) {
  await this.turmasPage.abrirFrequenciaDaTurma(configAmbiente.turmaValidaId);
});

Then('o sistema deve permitir o acesso à interface de chamada da turma', async function (this: CustomWorld) {
  await this.frequenciaPage.botaoSalvarChamada.waitFor({ state: 'visible', timeout: 10000 });
  assert.equal(await this.frequenciaPage.botaoSalvarChamada.isVisible(), true);
});

When('o gestor acessa o módulo de chamadas de inscrição', async function (this: CustomWorld) {
  await this.turmasPage.acessarChamadasInscricaoComoGestor();
});

Then('o sistema deve impedir que o gestor registre, altere ou salve chamadas', async function (this: CustomWorld) {
  await this.page.locator('main').waitFor({ state: 'visible', timeout: 10000 });
  assert.equal(
    await this.frequenciaPage.botaoSalvarChamada.isVisible(),
    false,
    'Gestor da Unidade não deveria visualizar ação de salvar chamada.'
  );
});

When('o professor tenta acessar diretamente a frequência de uma turma não vinculada', async function (this: CustomWorld) {
  assert.ok(configAmbiente.turmaNaoVinculadaId, 'Configure TURMA_NAO_VINCULADA_ID no arquivo .env.');
  await this.turmasPage.acessarTurmaDiretamentePorUrl(configAmbiente.turmaNaoVinculadaId);
});

Then('o sistema deve bloquear o acesso à chamada da turma', async function (this: CustomWorld) {
  const avisoBloqueio = this.page.getByText(/acesso negado|não autorizado|permissão|não encontrada/i).first();
  const bloqueado =
    (await avisoBloqueio.isVisible()) || !this.page.url().includes(configAmbiente.turmaNaoVinculadaId);
  assert.equal(bloqueado, true, 'Sistema permitiu acesso indevido a turma não vinculada.');
});