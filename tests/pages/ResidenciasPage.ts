import type { Locator, Page } from '@playwright/test';

export class ResidenciasPage {
  private readonly chamada: Locator;
  private readonly status: Locator;
  private readonly busca: Locator;
  readonly tabela: Locator;
  readonly linhas: Locator;

  constructor(private readonly page: Page) {
    // Os nomes acessíveis e os controles nativos precisam ser conferidos na tela do gestor.
    this.chamada = page.getByRole('combobox', { name: /chamada/i });
    this.status = page.getByRole('combobox', { name: /status|situação/i });
    this.busca = page.getByRole('searchbox').or(
      page.getByRole('textbox', { name: /pesquis|busca/i }),
    );
    this.tabela = page.getByRole('table').filter({
      has: page.getByRole('columnheader', { name: /status|situação/i }),
    });
    this.linhas = this.tabela.getByRole('row').filter({ has: page.getByRole('cell') });
  }

  async abrir(url: string) {
    await this.page.goto(url);
  }

  async selecionarChamada(referencia: string) {
    await this.chamada.selectOption({ label: referencia });
  }

  get chamadaSelecionada() {
    return this.chamada.locator('option:checked');
  }

  linhaPorTitulo(titulo: string) {
    return this.linhas.filter({
      has: this.page.getByRole('cell', { name: titulo, exact: true }),
    });
  }

  linhasSemStatus(status: string) {
    return this.linhas.filter({
      hasNot: this.page.getByRole('cell', { name: status, exact: true }),
    });
  }

  async abrirCadastro() {
    const name = /^(adicionar|cadastrar)( (nova )?residência)?$|^nova residência$/i;
    await this.page.getByRole('button', { name }).or(this.page.getByRole('link', { name })).click();
  }

  async pesquisar(titulo: string) {
    await this.busca.fill(titulo);
    await this.busca.press('Enter');
  }

  async filtrarPorStatus(status: string) {
    await this.status.selectOption({ label: status });
  }

  async abrirEdicao(titulo: string) {
    const linha = this.linhaPorTitulo(titulo);
    const name = /editar/i;
    await linha.getByRole('button', { name }).or(linha.getByRole('link', { name })).click();
  }
}
