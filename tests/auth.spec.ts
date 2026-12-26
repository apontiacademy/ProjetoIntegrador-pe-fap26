import { test, expect } from '../fixtures';
import { goToInscriptionCalls, ROUTES, SELECTORS } from '../helpers';

/**
 * Smoke tests e controle de acesso por perfil (Grupo 01 – Matrícula).
 * Execução: npm run test:auth (100% somente leitura).
 * Seletores observado via MCP em 2026-12-21.
 */
test.describe('Smoke e Controle de Acesso (Grupo 01 - Matrícula)', () => {
  test('SMOKE-01 | Login como Gestor da Unidade e navegação para Chamadas de Inscrição pelo menu lateral', async ({
    gestorPage,
  }) => {
    // Contorno para BUG-FRE-02: navegar diretamente pelo menu lateral.
    await goToInscriptionCalls(gestorPage);

    await expect(gestorPage).toHaveURL(new RegExp(`${ROUTES.inscriptionCalls}$`));
    await expect(
      gestorPage.getByRole('heading', { name: SELECTORS.inscriptionCalls.heading })
    ).toBeVisible();
    await expect(gestorPage.locator(SELECTORS.inscriptionCalls.tableRows).first()).toBeVisible();
  });

  test('SMOKE-02 | Acesso não autenticado a /inscription_calls redireciona para tela de login', async ({
    page,
  }) => {
    await page.goto(ROUTES.inscriptionCalls);

    const currentPath = new URL(page.url()).pathname;
    expect(
      currentPath.startsWith(ROUTES.usersSignIn) || currentPath.startsWith(ROUTES.login),
      `Esperava redirecionamento para login, mas recebeu: ${currentPath}`
    ).toBeTruthy();

    await expect(page.locator(SELECTORS.login.emailInput)).toBeVisible();
    await expect(page.locator(SELECTORS.inscriptionCalls.tableRows)).toHaveCount(0);
  });

  test('SMOKE-03 | Modal Entenda o Fluxo exibe abas Tradicional e Bootcamp', async ({
    gestorPage,
  }) => {
    await goToInscriptionCalls(gestorPage);

    await gestorPage.locator(SELECTORS.inscriptionCalls.understandFlowButton).click();
    const modal = gestorPage.locator(SELECTORS.inscriptionCalls.understandFlowModal);
    await expect(modal).toBeVisible();
    await expect(modal.locator(SELECTORS.inscriptionCalls.traditionalTab)).toBeVisible();
    await expect(modal.locator(SELECTORS.inscriptionCalls.bootcampTab)).toBeVisible();
  });

  test('MAT-07 | [Negativo | Alta | RP-03] Acessar rotas de Chamadas de Inscrição por URL com perfil Supervisor', async ({
    supervisorPage,
  }) => {
    const callId = process.env.TEST_CALL_ID?.trim() || '1';

    await test.step('Confirmar que o menu lateral não exibe Chamadas de Inscrição para Supervisor', async () => {
      await expect(supervisorPage.locator(SELECTORS.navigation.callsLink)).toBeHidden();
    });

    const restrictedRoutes = [
      ROUTES.inscriptionCalls,
      ROUTES.inscriptionCallDetail(callId),
      ROUTES.inscriptionsList(callId, 'call'),
    ];

    for (const route of restrictedRoutes) {
      await test.step(`Validar bloqueio em URL direta: ${route}`, async () => {
        const response = await supervisorPage.goto(route);
        const status = response?.status() ?? 0;
        const currentPath = new URL(supervisorPage.url()).pathname;

        const blockedByHttp = status === 401 || status === 403;
        const redirectedAway = !currentPath.startsWith(ROUTES.inscriptionCalls);

        expect(
          blockedByHttp || redirectedAway,
          `Perfil Supervisor não foi bloqueado na rota "${route}" (HTTP ${status}, URL final: ${currentPath}).`
        ).toBeTruthy();

        // Garante ausência de vazamento de dados de chamadas ou matrículas.
        await expect(
          supervisorPage.getByRole('heading', { name: SELECTORS.inscriptionCalls.heading })
        ).toBeHidden();
        await expect(
          supervisorPage.locator(SELECTORS.inscriptionsList.summaryMatriculaCard)
        ).toBeHidden();
      });
    }
  });
});
