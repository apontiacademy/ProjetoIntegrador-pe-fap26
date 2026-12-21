import { test as base } from '@playwright/test';
import { InscricaoPage } from '../pages/InscricaoPage';
import { LoginPage } from '../pages/LoginPage';

type Fixtures = {
  /** Contexto do BDD: usuário autenticado, com o formulário "Criar inscrição" aberto. */
  inscricao: InscricaoPage;
  loginPage: LoginPage;
};

export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),

  inscricao: async ({ page, loginPage }, use) => {
    const { CANDIDATO_EMAIL, CANDIDATO_SENHA } = process.env;
    base.skip(!CANDIDATO_EMAIL || !CANDIDATO_SENHA, 'Defina CANDIDATO_EMAIL/CANDIDATO_SENHA no .env');
    await loginPage.entrar(CANDIDATO_EMAIL!, CANDIDATO_SENHA!);
    const inscricao = new InscricaoPage(page);
    await inscricao.abrir();
    await use(inscricao);
  },
});

export { expect } from '@playwright/test';
