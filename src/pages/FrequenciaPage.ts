import { Page } from 'playwright';

export class FrequenciaPage {
  constructor(private readonly page: Page) {}

  get linhasAlunos() {
    return this.page.locator('table tbody tr, [data-testid="aluno-chamada"]');
  }

  get botaoSalvarChamada() {
    return this.page.getByRole('button', { name: /Salvar|Registrar Frequência|Gravar/i }).first();
  }

  get mensagemSemAlunos() {
    return this.page.getByText(/nenhum aluno|não existem alunos|sem alunos/i).first();
  }

  get mensagemSucesso() {
    return this.page.getByText(/sucesso|atualizado|salvo|registrado/i).first();
  }

  get mensagemAlertaObrigatorio() {
    return this.page.getByText(/obrigatório|selecione|preencha|atenção/i).first();
  }

  get mensagemErroData() {
    return this.page.getByText(/data inválida|inválido|erro|não permitida/i).first();
  }

  async contarAlunosExibidos(): Promise<number> {
    await this.page.waitForLoadState('domcontentloaded');
    return this.linhasAlunos.count();
  }

  async marcarPresencaPrimeiroAluno(): Promise<void> {
    const primeiraLinha = this.linhasAlunos.first();
    await primeiraLinha.waitFor({ state: 'visible', timeout: 10000 });
    await primeiraLinha.locator('input[type="radio"], input[type="checkbox"], button').first().click();
  }

  async alternarStatusPrimeiroAluno(): Promise<void> {
    const primeiraLinha = this.linhasAlunos.first();
    await primeiraLinha.waitFor({ state: 'visible', timeout: 10000 });
    const opcoes = primeiraLinha.locator('input[type="radio"], input[type="checkbox"], button');
    if ((await opcoes.count()) > 1) {
      await opcoes.nth(1).click();
    } else {
      await opcoes.first().click();
    }
  }

  async possuiMarcacaoVisivelNaPrimeiraLinha(): Promise<boolean> {
    const marcado = this.linhasAlunos.first().locator('input:checked, [aria-checked="true"]').first();
    await marcado.waitFor({ state: 'visible', timeout: 10000 });
    return marcado.isVisible();
  }

  async salvarChamada(): Promise<void> {
    await this.botaoSalvarChamada.waitFor({ state: 'visible', timeout: 10000 });
    await this.botaoSalvarChamada.click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  async abrirHistoricoFrequencia(): Promise<void> {
    const linkHistorico = this.page
      .getByRole('link', { name: /histórico|frequência|resumo/i })
      .or(this.page.getByRole('tab', { name: /histórico|frequência|resumo/i }))
      .first();
    await linkHistorico.waitFor({ state: 'visible', timeout: 10000 });
    await linkHistorico.click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  async adicionarNovaAula(dataAula: string): Promise<void> {
    const botaoNovaAula = this.page.getByRole('button', { name: /Adicionar Aula|Nova Aula|Nova Sessão/i }).first();
    await botaoNovaAula.waitFor({ state: 'visible', timeout: 10000 });
    await botaoNovaAula.click();

    const campoData = this.page.locator('input[type="date"], input[name*="data"], input[placeholder*="data" i]').first();
    await campoData.waitFor({ state: 'visible', timeout: 10000 });
    await campoData.fill(dataAula);
  }

  async confirmarCadastroAula(): Promise<void> {
    await this.page.getByRole('button', { name: /Confirmar|Salvar|Criar/i }).last().click();
    await this.page.waitForLoadState('domcontentloaded');
  }
}