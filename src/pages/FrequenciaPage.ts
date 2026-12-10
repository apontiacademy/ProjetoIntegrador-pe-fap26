import { Page } from 'playwright';

export class FrequenciaPage {
  constructor(private page: Page) {}

  get linhasAlunos() {
    return this.page.locator('table tbody tr, [data-testid="aluno-chamada"]');
  }

  get botaoSalvarChamada() {
    return this.page.getByRole('button', { name: /Salvar|Registrar Frequência/i });
  }

  async contarAlunosExibidos(): Promise<number> {
    return await this.linhasAlunos.count();
  }

  async marcarPresencaPrimeiroAluno() {
    const primeiraLinha = this.linhasAlunos.first();
    await primeiraLinha.locator('input[type="radio"], input[type="checkbox"], button').first().click();
  }

  async alternarStatusPrimeiroAluno() {
    const primeiraLinha = this.linhasAlunos.first();
    const opcoes = primeiraLinha.locator('input[type="radio"], input[type="checkbox"], button');
    if ((await opcoes.count()) > 1) {
      await opcoes.nth(1).click();
    } else {
      await opcoes.first().click();
    }
  }

  async salvarChamada() {
    await this.botaoSalvarChamada.click();
    await this.page.waitForLoadState('networkidle');
  }

  async adicionarNovaAula(dataAula: string) {
    await this.page.getByRole('button', { name: /Adicionar Aula|Nova Aula|Nova Sessão/i }).click();
    const campoData = this.page.locator('input[type="date"], input[name*="data"], input[placeholder*="data" i]').first();
    await campoData.fill(dataAula);
  }

  async confirmarCadastroAula() {
    await this.page.getByRole('button', { name: /Confirmar|Salvar|Criar/i }).last().click();
    await this.page.waitForLoadState('networkidle');
  }
}