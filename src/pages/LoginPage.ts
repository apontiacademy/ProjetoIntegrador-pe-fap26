import { Page } from 'playwright';
import { dadosTeste } from '../data/usuarios';

export class LoginPage {
  constructor(private page: Page) {}

  async acessarPlataforma() {
    await this.page.goto(`${dadosTeste.baseUrl}/users/sign_in`);
  }

  async autenticar(email = dadosTeste.email, senha = dadosTeste.senha) {
    await this.page.getByLabel('E-mail').fill(email);
    await this.page.getByLabel('Senha').fill(senha);
    await this.page.getByRole('button', { name: 'Entrar' }).click();
    await this.page.waitForLoadState('networkidle');
  }

  async selecionarPerfil(perfil: 'Professor' | 'Gestor da Unidade') {
    const perfilAtual = this.page.getByText(`Logado como: ${perfil}`);
    if (await perfilAtual.isVisible()) {
      return;
    }

    await this.page.getByText(/Logado como:/i).click();
    await this.page.getByRole('button', { name: perfil }).or(this.page.getByText(perfil, { exact: true })).last().click();
    await this.page.waitForLoadState('networkidle');
  }
}