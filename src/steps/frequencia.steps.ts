import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';
import { CustomWorld } from '../support/world';
import { configAmbiente } from '../data/usuarios';
import { FrequenciaPage, type RegistroFrequencia } from '../pages/FrequenciaPage';

const registrosAntesDaAtualizacao = new WeakMap<
  CustomWorld,
  RegistroFrequencia[]
>();

const urlsDaChamada = new WeakMap<CustomWorld, string>();

async function salvarEGuardarUrl(world: CustomWorld): Promise<string> {
  const url = world.page.url();
  urlsDaChamada.set(world, url);
  await world.frequenciaPage.completarESalvarChamada();
  return url;
}

// O sistema pode redirecionar após salvar
async function voltarParaChamada(world: CustomWorld): Promise<void> {
  const url = urlsDaChamada.get(world);
  assert.ok(url, 'A chamada ainda não foi salva neste cenário.');
  await world.page.goto(url, { waitUntil: 'domcontentloaded' });
}

// Cria os registros pela própria interface e confirma que persistiram
async function registrarPelaTela(
  world: CustomWorld,
  marcacoes: Array<'presente' | 'falta'>
): Promise<void> {
  for (const [indice, status] of marcacoes.entries()) {
    await world.frequenciaPage.selecionarStatusAluno(indice, status);
  }

  await salvarEGuardarUrl(world);
  await voltarParaChamada(world);

  for (const [indice, status] of marcacoes.entries()) {
    assert.equal(
      await world.frequenciaPage.verificarStatusAluno(indice, status),
      true,
      `O registro "${status}" do aluno ${indice + 1} não persistiu após salvar.`
    );
  }
}

Given(
  'acessou a tela de chamada de uma turma vinculada com alunos matriculados',
  async function (this: CustomWorld) {
    await this.turmasPage.abrirFrequenciaDaTurma(
      configAmbiente.turmaValidaId
    );
  }
);

Given(
  'que existem alunos na lista de chamada',
  async function (this: CustomWorld) {
    const total = await this.frequenciaPage.contarAlunosExibidos();

    assert.ok(
      total >= 2,
      'São necessários pelo menos dois alunos para testar presença e falta.'
    );
  }
);

// Massa preparada antes: aula criada na turma do histórico e chamada salva
Given(
  'que a turma do histórico possui uma chamada salva',
  async function (this: CustomWorld) {
    await this.frequenciaPage.abrirRelatorioFrequencias(configAmbiente.turmaHistoricoId);
  }
);

Given(
  'que todos os alunos da sessão estão sem marcação de frequência',
  async function (this: CustomWorld) {
    // Usa uma sessão própria, na qual nenhum outro cenário salva
    if (!configAmbiente.useMock) {
      assert.ok(
        configAmbiente.sessaoAulaSemRegistroId,
        'Configure SESSAO_AULA_SEM_REGISTRO_ID no arquivo .env.'
      );

      await this.turmasPage.acessarSessaoDiretamentePorUrl(
        configAmbiente.sessaoAulaSemRegistroId
      );
      await this.frequenciaPage.linhasAlunos.first().waitFor({ state: 'visible', timeout: 10000 });
    }

    const registros = await this.frequenciaPage.obterRegistros();

    assert.ok(registros.length > 0, 'Nenhum aluno foi encontrado na chamada.');

    assert.ok(
      registros.every((registro) => registro.status === ''),
      'A sessão já possui marcações. Este cenário precisa de uma sessão de aula sem registros.'
    );
  }
);

Given(
  'que existem registros de frequência salvos para a turma',
  async function (this: CustomWorld) {
    await registrarPelaTela(this, ['presente', 'falta']);
  }
);

Given(
  'que existe um aluno com frequência já registrada',
  async function (this: CustomWorld) {
    await registrarPelaTela(this, ['presente']);
  }
);

When(
  'o professor registra presença para um aluno e falta para outro',
  async function (this: CustomWorld) {
    await this.frequenciaPage.selecionarStatusAluno(0, 'presente');
    await this.frequenciaPage.selecionarStatusAluno(1, 'falta');
  }
);

When(
  'salva a chamada',
  async function (this: CustomWorld) {
    await salvarEGuardarUrl(this);
  }
);

When(
  'o professor acessa o histórico de frequência da turma',
  async function (this: CustomWorld) {
    await this.frequenciaPage.abrirHistoricoFrequencia(configAmbiente.mesHistorico);
  }
);

When(
  'o professor tenta salvar a chamada sem preencher as marcações',
  async function (this: CustomWorld) {
    await this.frequenciaPage.salvarChamada();
  }
);

When(
  'o professor registra a frequência dos alunos',
  async function (this: CustomWorld) {
    await this.frequenciaPage.marcarPresencaPrimeiroAluno();
  }
);

When(
  'atualiza a página no navegador',
  async function (this: CustomWorld) {
    await voltarParaChamada(this);
    const registros = await this.frequenciaPage.obterRegistros();

    registrosAntesDaAtualizacao.set(this, registros);

    await this.page.reload({
      waitUntil: 'domcontentloaded',
    });
  }
);

When(
  'o professor altera o status de frequência desse aluno',
  async function (this: CustomWorld) {
    await this.frequenciaPage.selecionarStatusAluno(0, 'falta');
  }
);

Then(
  'os registros de presença e falta devem ser salvos corretamente',
  async function (this: CustomWorld) {
    const url = urlsDaChamada.get(this);
    assert.ok(url && this.context, 'A chamada ainda não foi salva neste cenário.');

    // Relê do servidor em outra aba, para não perder a mensagem exibida na atual
    const aba = await this.context.newPage();
    try {
      await aba.goto(url, { waitUntil: 'domcontentloaded' });
      const registros = await new FrequenciaPage(aba).obterRegistros();

      assert.equal(registros[0]?.status, 'presente', 'A presença do aluno 1 não foi salva.');
      assert.equal(registros[1]?.status, 'falta', 'A falta do aluno 2 não foi salva.');
    } finally {
      await aba.close();
    }
  }
);

Then(
  'o sistema deve exibir uma confirmação de salvamento',
  async function (this: CustomWorld) {
    await this.frequenciaPage.mensagemSucesso.waitFor({
      state: 'visible',
      timeout: 10000,
    });

    assert.equal(
      await this.frequenciaPage.mensagemSucesso.isVisible(),
      true
    );
  }
);

Then(
  'o histórico do mês da aula deve apresentar as frequências registradas',
  async function (this: CustomWorld) {
    const vazio = await this.frequenciaPage.mensagemHistoricoVazio
      .waitFor({ state: 'visible', timeout: 5000 })
      .then(() => true, () => false);

    assert.equal(
      vazio,
      false,
      `O histórico de ${configAmbiente.mesHistorico} está vazio, apesar da chamada salva.`
    );
  }
);

Then(
  'o sistema deve impedir o salvamento',
  async function (this: CustomWorld) {
    await this.frequenciaPage.mensagemAlertaObrigatorio.waitFor({
      state: 'visible',
      timeout: 10000,
    });

    assert.equal(
      await this.frequenciaPage.mensagemAlertaObrigatorio.isVisible(),
      true
    );
  }
);

Then(
  'deve exibir uma mensagem informando que existem marcações pendentes',
  async function (this: CustomWorld) {
    const mensagem =
      await this.frequenciaPage.mensagemAlertaObrigatorio.textContent();

    assert.match(
      mensagem ?? '',
      /registros\s+de\s+frequência\s+devem\s+ser\s+informados|selecione\s+a\s+presença\s+ou\s+falta/i,
      'A mensagem apresentada não informa que existem marcações pendentes.'
    );
  }
);

Then(
  'os mesmos registros de frequência devem continuar exibidos',
  async function (this: CustomWorld) {
    const registrosAntes = registrosAntesDaAtualizacao.get(this);

    assert.ok(
      registrosAntes,
      'Não foi possível recuperar os registros anteriores à atualização.'
    );

    const registrosDepois = await this.frequenciaPage.obterRegistros();

    assert.deepEqual(
      registrosDepois,
      registrosAntes,
      'Os registros de frequência foram alterados após atualizar a página.'
    );
  }
);

Then(
  'o novo status deve ser exibido para o aluno',
  async function (this: CustomWorld) {
    await voltarParaChamada(this);
    const registros = await this.frequenciaPage.obterRegistros();

    assert.equal(
      registros[0]?.status,
      'falta',
      'O status do primeiro aluno não foi alterado para falta.'
    );
  }
);

Then(
  'a alteração deve permanecer salva após atualizar a página',
  async function (this: CustomWorld) {
    const registrosAntes = await this.frequenciaPage.obterRegistros();

    await this.page.reload({
      waitUntil: 'domcontentloaded',
    });

    const registrosDepois = await this.frequenciaPage.obterRegistros();

    assert.deepEqual(
      registrosDepois,
      registrosAntes,
      'A alteração de frequência não permaneceu salva após atualizar a página.'
    );

    assert.equal(
      registrosDepois[0]?.status,
      'falta',
      'O primeiro aluno não permaneceu com status de falta.'
    );
  }
);