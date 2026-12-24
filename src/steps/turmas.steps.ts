import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';
import { CustomWorld } from '../support/world';
import { configAmbiente } from '../data/usuarios';

Given('possui uma turma vinculada ao seu perfil', async function (this: CustomWorld) {
  assert.ok(configAmbiente.turmaValidaId, 'Configure TURMA_VALIDA_ID no arquivo .env.');
});

When('o professor acessa a área de turmas', async function (this: CustomWorld) {
  await this.turmasPage.acessarAreaTurmas();
});

Then('o sistema deve exibir as turmas associadas ao seu perfil', async function (this: CustomWorld) {
  const semTurmas = await this.turmasPage.mensagemSemTurmas.isVisible();
  assert.equal(semTurmas, false, 'Nenhuma turma vinculada ao perfil Professor (bloqueado por BUG-03).');
  const totalTurmas = await this.turmasPage.linksTurmas.count();
  assert.ok(totalTurmas > 0, 'A listagem de turmas está vazia.');
});

When('o gestor seleciona uma turma e tenta associar um professor', async function (this: CustomWorld) {
  await this.turmasPage.abrirDetalhesTurma();
  await this.turmasPage.acionarAssociacaoProfessor();
  this.professorVinculado = await this.turmasPage.vincularProfessor();
});

Then('o professor deve ser associado à turma com sucesso', async function (this: CustomWorld) {
  assert.equal(
    await this.turmasPage.possuiErroFatalServidor(),
    false,
    'Erro fatal no servidor ao associar professor à turma (BUG-03 / NoMethodError).'
  );
  assert.ok(this.professorVinculado, 'Nenhum professor foi selecionado.');
  const linha = this.turmasPage.linhaProfessor(this.professorVinculado);
  await linha.waitFor({ state: 'visible', timeout: 10000 });
});

When('o gestor acessa os detalhes de uma turma', async function (this: CustomWorld) {
  await this.turmasPage.abrirDetalhesTurma();
});

Then('deve visualizar as informações do professor associado', async function (this: CustomWorld) {
  assert.equal(
    await this.turmasPage.possuiErroFatalServidor(),
    false,
    'Erro fatal ao exibir detalhes da turma (BUG-03).'
  );
  // Só o conteúdo principal e visível: ignora o item "Professor" do menu de perfil
  const secaoProfessor = this.page
    .locator('main')
    .getByText(/professor/i)
    .filter({ visible: true })
    .first();
  await secaoProfessor.waitFor({ state: 'visible', timeout: 10000 });
  assert.equal(await secaoProfessor.isVisible(), true);
});

Then('deve disponibilizar a opção de associação docente quando necessário', async function (this: CustomWorld) {
  assert.equal(
    await this.turmasPage.botaoAssociarProfessor.isVisible(),
    true,
    'Opção de associar professor não está disponível na tela de detalhes da turma.'
  );
});