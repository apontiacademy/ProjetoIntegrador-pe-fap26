
import type { Page } from 'playwright';

export type RegistroFrequencia = {
  aluno: string;
  status: string;
};

export class FrequenciaPage {
  constructor(private readonly page: Page) {}

  get linhasAlunos() {
    return this.page.locator('table tbody tr, [data-testid="aluno-chamada"]');
  }

  get botaoSalvarChamada() {
    return this.page.getByRole('button', {
      name: /Salvar|Registrar Frequência|Gravar/i,
    }).first();
  }

  get mensagemSemAlunos() {
    return this.page
      .getByText(/nenhum aluno|não existem alunos|sem alunos/i)
      .first();
  }

  get mensagemSucesso() {
    return this.page
      .getByText(/frequência salva|salvo com sucesso|registrado com sucesso/i)
      .first();
  }

  get mensagemAlertaObrigatorio() {
    return this.page
      .getByRole('alert')
      .filter({ hasText: /selecione|preencha|marcação|presença|falta/i })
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
    return this.linhasAlunos.evaluateAll((linhas) =>
      linhas.map((linha) => {
        const nome = linha.querySelector('td')?.textContent?.trim() ?? '';

        const marcado = linha.querySelector<HTMLInputElement>(
          'input[type="radio"]:checked'
        );

        return {
          aluno: nome,
          status: marcado?.value ?? '',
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

    const opcao = linha.locator(
      `input[type="radio"][value="${status}"]`
    );

    await opcao.check();
  }

  async verificarStatusAluno(
    indice: number,
    statusEsperado: 'presente' | 'falta'
  ): Promise<boolean> {
    const linha = this.linhasAlunos.nth(indice);

    const opcao = linha.locator(
      `input[type="radio"][value="${statusEsperado}"]`
    );

    return opcao.isChecked();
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
