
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
    return this.page
      .getByRole('link', { name: /Dashboard/i })
      .or(this.page.getByText(/Dashboard/i))
      .first();
  }

  get seletorPerfil() {
    return this.page.locator('#dropdownRoles');
  }

  get menuPerfis() {
    return this.page.locator(
      'ul.dropdown-menu[aria-labelledby="dropdownRoles"]'
    );
  }

  async acessarPaginaLogin(): Promise<void> {
    await this.page.goto(configAmbiente.loginUrl, {
      waitUntil: 'domcontentloaded'
    });

    await this.campoEmail.waitFor({
      state: 'visible',
      timeout: 15000
    });
  }

  async autenticar(
    email = configAmbiente.email,
    senha = configAmbiente.senha
  ): Promise<void> {
    validarCredenciais();

    await this.campoEmail.fill(email);
    await this.campoSenha.fill(senha);
    await this.botaoEntrar.click();

    await this.aguardarDashboard();
  }

  async aguardarDashboard(): Promise<void> {
    await this.page.waitForURL(
      (url) => !url.pathname.includes('/sign_in'),
      { timeout: 15000 }
    );

    await this.indicadorDashboard.waitFor({
      state: 'visible',
      timeout: 15000
    });
  }

  async acessarDashboard(): Promise<void> {
    if (await this.indicadorDashboard.isVisible()) {
      await this.indicadorDashboard.click();
    }

    await this.aguardarDashboard();
  }

  async selecionarPerfil(perfil: PerfilUsuario): Promise<void> {
    const perfilAtual = this.seletorPerfil.getByText(perfil, {
      exact: true
    });

    if (await perfilAtual.isVisible().catch(() => false)) {
      return;
    }

    await this.seletorPerfil.click();

    await this.menuPerfis.waitFor({
      state: 'visible',
      timeout: 10000
    });

    const opcaoPerfil = this.menuPerfis.getByRole('button', {
      name: perfil,
      exact: true
    });

    await opcaoPerfil.waitFor({
      state: 'visible',
      timeout: 10000
    });

    await opcaoPerfil.click();

    await perfilAtual.waitFor({
      state: 'visible',
      timeout: 15000
    });
  }
}
