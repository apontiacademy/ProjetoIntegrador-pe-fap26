
import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';
import { CustomWorld } from '../support/world';
import { configAmbiente } from '../data/usuarios';
import type { RegistroFrequencia } from '../pages/FrequenciaPage';

const registrosAntesDaAtualizacao = new WeakMap<
  CustomWorld,
  RegistroFrequencia[]
>();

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

Given(
  'que existem registros de presença e falta salvos para a turma',
  async function (this: CustomWorld) {
    const chave = `mock_frequencia_${configAmbiente.turmaValidaId}`;

    await this.page.evaluate((storageKey) => {
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          'aluno-1': 'presente',
          'aluno-2': 'falta',
        })
      );
    }, chave);

    await this.page.reload({
      waitUntil: 'domcontentloaded',
    });

    const registros = await this.frequenciaPage.obterRegistros();

    assert.ok(
      registros.some((registro) => registro.status === 'presente'),
      'Não foi encontrado registro de presença.'
    );

    assert.ok(
      registros.some((registro) => registro.status === 'falta'),
      'Não foi encontrado registro de falta.'
    );
  }
);

Given(
  'que todos os alunos da sessão estão sem marcação de frequência',
  async function (this: CustomWorld) {
    const chave = `mock_frequencia_${configAmbiente.turmaValidaId}`;

    await this.page.evaluate((storageKey) => {
      localStorage.removeItem(storageKey);
    }, chave);

    await this.page.reload({
      waitUntil: 'domcontentloaded',
    });

    const registros = await this.frequenciaPage.obterRegistros();

    assert.ok(
      registros.length > 0,
      'Nenhum aluno foi encontrado na chamada.'
    );

    assert.ok(
      registros.every((registro) => registro.status === ''),
      'Existem alunos com frequência marcada antes do teste.'
    );
  }
);

Given(
  'que existem registros de frequência salvos para a turma',
  async function (this: CustomWorld) {
    const chave = `mock_frequencia_${configAmbiente.turmaValidaId}`;

    await this.page.evaluate((storageKey) => {
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          'aluno-1': 'presente',
          'aluno-2': 'falta',
        })
      );
    }, chave);

    await this.page.reload({
      waitUntil: 'domcontentloaded',
    });

    const registros = await this.frequenciaPage.obterRegistros();

    assert.ok(
      registros.some((registro) => registro.status !== ''),
      'Não existem registros de frequência previamente salvos.'
    );
  }
);

Given(
  'que existe um aluno com frequência já registrada',
  async function (this: CustomWorld) {
    const chave = `mock_frequencia_${configAmbiente.turmaValidaId}`;

    await this.page.evaluate((storageKey) => {
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          'aluno-1': 'presente',
        })
      );
    }, chave);

    await this.page.reload({
      waitUntil: 'domcontentloaded',
    });

    const registros = await this.frequenciaPage.obterRegistros();

    assert.equal(
      registros[0]?.status,
      'presente',
      'O primeiro aluno deveria possuir presença registrada antes da alteração.'
    );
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
    await this.frequenciaPage.salvarChamada();
  }
);

When(
  'o professor acessa o histórico de frequência da turma',
  async function (this: CustomWorld) {
    await this.frequenciaPage.abrirHistoricoFrequencia();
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
    const registros = await this.frequenciaPage.obterRegistros();

    assert.ok(
      registros.some((registro) => registro.status === 'presente'),
      'Nenhum aluno foi marcado como presente.'
    );

    assert.ok(
      registros.some((registro) => registro.status === 'falta'),
      'Nenhum aluno foi marcado como falta.'
    );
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
  'o sistema deve exibir os alunos e seus respectivos status de frequência',
  async function (this: CustomWorld) {
    const registros = await this.frequenciaPage.obterRegistros();

    assert.ok(
      registros.length > 0,
      'O histórico não apresenta alunos.'
    );

    assert.ok(
      registros.every(
        (registro) => registro.aluno.trim() !== '' && registro.status !== ''
      ),
      'Existem alunos sem identificação ou sem status de frequência.'
    );
  }
);

Then(
  'deve apresentar os registros associados à sessão de aula correspondente',
  async function (this: CustomWorld) {
    const identificacaoSessao = this.page.getByText(
      /sessão de aula|aula em|data da aula/i
    );

    assert.ok(
      await identificacaoSessao.count() > 0,
      'Não foi identificada a sessão de aula correspondente.'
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
      /selecione|preencha|marcação|presença|falta/i,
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
