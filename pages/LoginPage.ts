import { Page, expect } from '@playwright/test';

export class LoginPage {
  constructor(private readonly page: Page) {}

  async entrar(email: string, senha: string) {
    await this.page.goto(process.env.LOGIN_PATH ?? '/entrar');
    await this.page.getByRole('textbox', { name: 'Digite o e-mail' }).fill(email);
    await this.page.getByRole('textbox', { name: 'Digite a senha' }).fill(senha);
    await this.page.getByRole('button', { name: 'Entrar' }).click();

    // toHaveURL consulta a URL repetidamente (não espera o evento "load", que demora
    // quando o ambiente de testes está lento ou com várias execuções ao mesmo tempo).
    try {
      await expect(this.page).toHaveURL(/dashboard/, { timeout: 60_000 });
    } catch {
      const aviso = await this.page.locator('.alert, .flash, [role="alert"]').allInnerTexts();
      throw new Error(
        `Login não concluiu (URL: ${this.page.url()}). Mensagem do site: ${aviso.map((t) => t.trim()).join(' | ') || '(nenhuma)'}`
      );
    }
  }
}
