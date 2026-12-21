import { Page } from 'playwright';
import { configAmbiente, PerfilUsuario, validarCredenciais } from '../data/usuarios';

export class LoginPage {
  constructor(private readonly page: Page) {}

  get campoEmail() {
    return this.page.locator('input[name="user[email]"]');
  }

  get campoSenha() {
    return this.page.locator('input[name="user[password]"]');
  }

  get botaoEntrar() {
    return this.page.getByRole('button', { name: 'Entrar' });
  }

  get indicadorDashboard() {
    return this.page.getByRole('link', { name: /Dashboard/i }).or(this.page.getByText(/Dashboard/i)).first();
  }

  async acessarPaginaLogin(): Promise<void> {
    await this.page.goto(configAmbiente.loginUrl, { waitUntil: 'domcontentloaded' });
    await this.campoEmail.waitFor({ state: 'visible', timeout: 15000 });
  }

  async autenticar(email = configAmbiente.email, senha = configAmbiente.senha): Promise<void> {
    validarCredenciais();
    await this.campoEmail.fill(email);
    await this.campoSenha.fill(senha);
    await this.botaoEntrar.click();
    await this.aguardarDashboard();
  }

  async aguardarDashboard(): Promise<void> {
    await this.page.waitForURL((url) => !url.pathname.includes('/sign_in'), { timeout: 15000 });
    await this.indicadorDashboard.waitFor({ state: 'visible', timeout: 15000 });
  }

  async acessarDashboard(): Promise<void> {
    if (await this.indicadorDashboard.isVisible()) {
      await this.indicadorDashboard.click();
    }
    await this.aguardarDashboard();
  }

  async selecionarPerfil(perfil: PerfilUsuario): Promise<void> {
    const perfilAtual = this.page.getByText(`Logado como: ${perfil}`);
    if (await perfilAtual.isVisible()) {
      return;
    }

    await this.page.getByText(/Logado como:/i).click();
    await this.page
      .getByRole('button', { name: perfil })
      .or(this.page.getByText(perfil, { exact: true }))
      .last()
      .click();
    await this.page.waitForLoadState('domcontentloaded');
    await perfilAtual.waitFor({ state: 'visible', timeout: 10000 });
  }
}