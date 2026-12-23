
import assert from 'node:assert/strict';
import { Then, When } from '@cucumber/cucumber';
import { CustomWorld } from '../support/world';
import { configAmbiente } from '../data/usuarios';

When('o professor acessa diretamente a frequência da sessão de aula vinculada', async function (this: CustomWorld) {
  assert.ok(
    configAmbiente.sessaoAulaVinculadaId,
    'Configure SESSAO_AULA_VINCULADA_ID no arquivo .env.'
  );

  await this.turmasPage.acessarSessaoDiretamentePorUrl(
    configAmbiente.sessaoAulaVinculadaId
  );
});

Then('o sistema deve permitir o acesso à interface de chamada da turma', async function (this: CustomWorld) {
  await this.frequenciaPage.botaoSalvarChamada.waitFor({
    state: 'visible',
    timeout: 10000,
  });

  assert.equal(
    await this.frequenciaPage.botaoSalvarChamada.isVisible(),
    true,
    'A interface de chamada não apresentou o botão de salvar frequência.'
  );
});

When('o gestor acessa o módulo de chamadas de inscrição', async function (this: CustomWorld) {
  await this.turmasPage.acessarChamadasInscricaoComoGestor();
});

Then('o sistema deve impedir que o gestor registre, altere ou salve chamadas', async function (this: CustomWorld) {
  await this.page
    .locator('main, [role="main"], body')
    .first()
    .waitFor({ state: 'visible', timeout: 10000 });

  assert.equal(
    await this.frequenciaPage.botaoSalvarChamada.isVisible(),
    false,
    'Gestor da Unidade não deveria visualizar ação de salvar chamada.'
  );
});

When('o professor tenta acessar diretamente a frequência de uma turma não vinculada', async function (this: CustomWorld) {
  assert.ok(
    configAmbiente.sessaoAulaNaoVinculadaId,
    'Configure SESSAO_AULA_NAO_VINCULADA_ID no arquivo .env.'
  );

  await this.turmasPage.acessarSessaoDiretamentePorUrl(
    configAmbiente.sessaoAulaNaoVinculadaId
  );
});

Then('o sistema deve bloquear o acesso à chamada da turma', async function (this: CustomWorld) {
  const avisoBloqueio = this.page
    .getByText(/acesso negado|não autorizado|permissão|não encontrada/i)
    .first();

  const exibiuAviso = await avisoBloqueio
    .waitFor({ state: 'visible', timeout: 5000 })
    .then(() => true)
    .catch(() => false);

  const urlAtual = this.page.url();
  const redirecionou = !urlAtual.includes(configAmbiente.sessaoAulaNaoVinculadaId);
  const semBotaoSalvar = !(await this.frequenciaPage.botaoSalvarChamada.isVisible());

  const titulo = await this.page.title().catch(() => '');
  const trechoTexto = (await this.page.locator('body').innerText().catch(() => ''))
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 350);

  assert.equal(
    (exibiuAviso || redirecionou) && semBotaoSalvar,
    true,
    [
      'Sistema permitiu acesso indevido ou exibiu bloqueio não reconhecido.',
      `URL atual: ${urlAtual}`,
      `Título: ${titulo}`,
      `exibiuAviso=${exibiuAviso} | redirecionou=${redirecionou} | semBotaoSalvar=${semBotaoSalvar}`,
      `Texto visível: ${trechoTexto}`,
    ].join('\n')
  );
});
