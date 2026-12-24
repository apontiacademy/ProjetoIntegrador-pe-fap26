import type { Page } from 'playwright';

export type RegistroFrequencia = {
  aluno: string;
  status: string;
};

// Valores dos radios: ambiente real (1, 2) e mock (presente, falta)
const RADIO_STATUS = {
  presente: 'input[type="radio"][value="1"], input[type="radio"][value="presente"]',
  falta: 'input[type="radio"][value="2"], input[type="radio"][value="falta"]',
};

export class FrequenciaPage {
  constructor(private readonly page: Page) {}

  get linhasAlunos() {
    return this.page
      .locator('table tbody tr')
      .filter({ has: this.page.locator(RADIO_STATUS.presente) });
  }

  get botaoSalvarChamada() {
    return this.page.getByRole('button', {
      name: /Salvar|Registrar Frequência|Gravar/i,
    }).first();
  }

  get mensagemSemAlunos() {
    return this.page
      .getByText(/nenhum aluno|não existem (alunos|estudantes)|sem alunos/i)
      .first();
  }

  get mensagemSucesso() {
    return this.page
      .getByText(/frequência (salva|atualizada)|salvo com sucesso|registrado com sucesso/i)
      .first();
  }

  get mensagemAlertaObrigatorio() {
    return this.page
      .getByText(/registros de frequência devem ser informados|selecione a presença ou falta/i)
      .filter({ visible: true })
      .first();
  }

  get mensagemErroData() {
    return this.page
      .getByRole('alert')
      .filter({ hasText: /data inválida|data não permitida/i })
      .first();
  }

  async contarAlunosExibidos(): Promise<number> {
    return this.linhasAlunos.count();
  }

  async obterRegistros(): Promise<RegistroFrequencia[]> {
    await this.linhasAlunos.first().waitFor({ state: 'visible', timeout: 10000 });

    return this.linhasAlunos.evaluateAll((linhas) =>
      linhas.map((linha) => {
        const celulaNome = linha.querySelector('td.text-start') ?? linha.querySelector('td');
        const valor =
          linha.querySelector<HTMLInputElement>('input[type="radio"]:checked')?.value ?? '';

        return {
          aluno: celulaNome?.textContent?.trim() ?? '',
          status:
            valor === '1' || valor === 'presente'
              ? 'presente'
              : valor === '2' || valor === 'falta'
                ? 'falta'
                : '',
        };
      })
    );
  }

  async selecionarStatusAluno(
    indice: number,
    status: 'presente' | 'falta'
  ): Promise<void> {
    const linha = this.linhasAlunos.nth(indice);

    await linha.waitFor({
      state: 'visible',
      timeout: 10000,
    });

    const opcao = linha.locator(RADIO_STATUS[status]);
    // Os radios são estilizados (oculto ou sobreposto ao ícone): o clique vai direto no input,
    // o que dispara os mesmos eventos sem depender do layout
    await opcao.dispatchEvent('click');

    if (!(await opcao.isChecked())) {
      throw new Error(`Não foi possível marcar "${status}" para o aluno ${indice + 1}.`);
    }
  }

  async verificarStatusAluno(
    indice: number,
    statusEsperado: 'presente' | 'falta'
  ): Promise<boolean> {
    return this.linhasAlunos.nth(indice).locator(RADIO_STATUS[statusEsperado]).isChecked();
  }

  async marcarPresencaPrimeiroAluno(): Promise<void> {
    await this.selecionarStatusAluno(0, 'presente');
  }

  async alternarStatusPrimeiroAluno(): Promise<void> {
    await this.selecionarStatusAluno(0, 'falta');
  }

  async possuiMarcacaoVisivelNaPrimeiraLinha(): Promise<boolean> {
    const marcado = this.linhasAlunos
      .first()
      .locator('input[type="radio"]:checked');

    return marcado.isVisible();
  }

  async salvarChamada(): Promise<void> {
    await this.botaoSalvarChamada.waitFor({
      state: 'visible',
      timeout: 10000,
    });

    await this.botaoSalvarChamada.click();
  }

  // O sistema só salva com a disciplina escolhida e todos os alunos marcados
  async completarESalvarChamada(): Promise<void> {
    const disciplina = this.page.locator('.multiselect').first();

    // O mock não tem disciplina nem essa validação
    if ((await disciplina.count()) === 0) {
      await this.salvarChamada();
      return;
    }

    if (await disciplina.locator('.multiselect__placeholder').isVisible()) {
      await disciplina.click();
      await disciplina.locator('li[role="option"] .multiselect__option').first().click();
    }

    const registros = await this.obterRegistros();
    for (const [indice, registro] of registros.entries()) {
      if (registro.status === '') {
        await this.selecionarStatusAluno(indice, 'presente');
      }
    }

    const [resposta] = await Promise.all([
      this.page.waitForResponse(
        (r) => r.url().includes('/update_attendance') && r.request().method() === 'POST',
        { timeout: 20000 }
      ),
      this.salvarChamada(),
    ]);

    if (resposta.status() >= 400) {
      throw new Error(`O servidor recusou o salvamento (HTTP ${resposta.status()}).`);
    }

    await this.page.waitForLoadState('load');
  }

  async abrirHistoricoFrequencia(): Promise<void> {
    const linkHistorico = this.page
      .getByRole('link', {
        name: /histórico de frequência|histórico/i,
      })
      .or(
        this.page.getByRole('tab', {
          name: /histórico de frequência|histórico/i,
        })
      )
      .first();

    await linkHistorico.waitFor({
      state: 'visible',
      timeout: 10000,
    });

    await linkHistorico.click();
  }

  async adicionarNovaAula(dataAula: string): Promise<void> {
    const botaoNovaAula = this.page
      .getByRole('button', {
        name: /Adicionar Aula|Nova Aula|Nova Sessão/i,
      })
      .first();

    await botaoNovaAula.waitFor({
      state: 'visible',
      timeout: 10000,
    });

    await botaoNovaAula.click();

    const campoData = this.page
      .locator(
        'input[type="date"], input[name*="data"], input[placeholder*="data" i]'
      )
      .first();

    await campoData.waitFor({
      state: 'visible',
      timeout: 10000,
    });

    await campoData.fill(dataAula);
  }

  async confirmarCadastroAula(): Promise<void> {
    await this.page
      .getByRole('button', {
        name: /Confirmar|Salvar|Criar/i,
      })
      .last()
      .click();
  }
}