import type { Locator, Page } from '@playwright/test';

export class FormularioResidenciaPage {
  readonly nomeEmpresa: Locator;
  readonly emailResponsavelEmpresa: Locator;
  readonly titulosProjeto: Locator;

  constructor(private readonly page: Page) {
    this.nomeEmpresa = page.getByRole('group', { name: /^(dados da )?empresa$/i })
      .getByLabel(/nome/i);
    this.emailResponsavelEmpresa = page.getByRole('group', { name: /responsável (da|pela) empresa/i })
      .getByLabel(/e-?mail/i);
    this.titulosProjeto = page.getByLabel(/título do projeto/i);
  }

  tituloProjeto(indice = 0): Locator {
    return this.titulosProjeto.nth(indice);
  }

  vagasProjeto(indice = 0): Locator {
    return this.page.getByLabel(/(?:quantidade|número) de vagas/i).nth(indice);
  }

  async preencherProjeto(titulo: string, vagas: number, indice = 0) {
    await this.tituloProjeto(indice).fill(titulo);
    await this.vagasProjeto(indice).fill(String(vagas));
  }

  async adicionarProjeto() {
    await this.page.getByRole('button', { name: /adicionar.*residência/i }).click();
  }

  async reutilizarContatosDaEmpresa(indice = 0) {
    await this.page.getByRole('checkbox', { name: /responsável (da|pela) empresa/i }).nth(indice).check();
  }

  emailResponsavelProjeto(indice = 0): Locator {
    return this.page.getByRole('group', { name: /responsável (do|pelo) projeto/i }).nth(indice)
      .getByLabel(/e-?mail/i);
  }
}
