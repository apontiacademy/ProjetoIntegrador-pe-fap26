import { test, expect } from './fixtures';
import { gerarCandidato } from '../utils/dados';

test.describe('@acesso Controle de acesso e permissões', () => {
  test('BDD09 @seguranca candidato não acessa tela administrativa', async ({ page, loginPage }) => {
    const { CANDIDATO_EMAIL, CANDIDATO_SENHA } = process.env;
    test.skip(!CANDIDATO_EMAIL || !CANDIDATO_SENHA, 'Defina CANDIDATO_EMAIL/CANDIDATO_SENHA no .env');

    await loginPage.entrar(CANDIDATO_EMAIL!, CANDIDATO_SENHA!);
    // TODO: confirmar a URL administrativa real no Catálogo de permissões.
    await page.goto(process.env.ADMIN_PATH ?? '/admin/gestao-inscricoes');

    await expect(page.getByText(/403|não autorizado|acesso negado/i).first()).toBeVisible();
    // O registro no log de auditoria não é verificável pela UI.
  });

  test('BDD10 @permissao perfil Gestão vê o painel de inscritos', async ({ page, loginPage }) => {
    const { GESTAO_EMAIL, GESTAO_SENHA } = process.env;
    test.skip(!GESTAO_EMAIL || !GESTAO_SENHA, 'Defina GESTAO_EMAIL/GESTAO_SENHA no .env');

    await loginPage.entrar(GESTAO_EMAIL!, GESTAO_SENHA!);
    await page.goto(process.env.FORM_PATH ?? '/inscription_calls/198/inscriptions');

    // TODO: confirmar se a lista é <table> e quais filtros existem.
    await expect(page.getByRole('table')).toBeVisible();
  });

  // Espera real de 15 min: só roda com RUN_SLOW=1 (npm run test:slow)
  // Sem RUN_SLOW o teste é pulado ANTES de fazer login (não gasta tempo nem sessão).
  const testeLento = process.env.RUN_SLOW ? test : test.skip;
  testeLento('BDD11 @sessao @borda @lento sessão expira após 15 min de inatividade', async ({ page, inscricao }) => {
    test.setTimeout(20 * 60_000);

    await inscricao.preencher(gerarCandidato());
    await page.waitForTimeout(15 * 60_000 + 15_000);
    await inscricao.salvar();

    await expect(page.getByText(/sessão expirou|expirou por inatividade/i).first()).toBeVisible();
  });
});
