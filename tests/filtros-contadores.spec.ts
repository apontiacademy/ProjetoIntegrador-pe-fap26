import { test, expect } from '../fixtures';
import {
  ENROLLMENT_STATUS,
  findFirstCallIdWithInscriptions,
  ROUTES,
  SELECTORS,
} from '../helpers';

/**
 * Cenários de consulta, filtros, paginação e conferência de contadores (Grupo 01 – Matrícula).
 * 100% somente leitura — seguros para execução no ambiente de testes compartilhado.
 * Seletores observado via MCP em 2026-12-21.
 */
test.describe('Filtros, Paginação e Cards Totalizadores (Grupo 01 - Matrícula)', () => {
  test('MAT-10 | [Positivo | Média | RP-04/RP-16/RP-18] Filtrar por Status da Matrícula e comparar com os cards totalizadores', async ({
    matricula,
    gestorPage,
  }) => {
    const callId =
      process.env.TEST_CALL_ID?.trim() || (await findFirstCallIdWithInscriptions(gestorPage));

    await test.step(`Conferir consistência básica de Alocados/Vagas no detalhe da chamada ${callId}`, async () => {
      await matricula.openCallDetail(callId);
      const vacancies = await matricula.getAllocatedVacancies();
      expect(vacancies.allocated).toBeGreaterThanOrEqual(0);
      expect(vacancies.total).toBeGreaterThanOrEqual(0);
      expect(vacancies.allocated).toBeLessThanOrEqual(vacancies.total);
    });

    await matricula.openCallInscriptions(callId);
    const cardCounts = await matricula.getMatriculaCardCounts();

    const checks = [
      { ...ENROLLMENT_STATUS.waitingRegistration, expected: cardCounts.waitingRegistration },
      { ...ENROLLMENT_STATUS.waitingSignature, expected: cardCounts.waitingSignature },
      { ...ENROLLMENT_STATUS.registered, expected: cardCounts.registered },
      { ...ENROLLMENT_STATUS.canceled, expected: cardCounts.canceled },
    ];

    for (const check of checks) {
      await test.step(`Comparar card "${check.label}" (${check.expected}) com listagem filtrada`, async () => {
        await gestorPage.goto(
          `${ROUTES.inscriptionsList(callId, 'call')}&inscription_status=${check.queryValue}`
        );

        const paginationBar = gestorPage.locator(SELECTORS.inscriptionsList.paginationBar).first();
        let filteredTotal = 0;

        if (await paginationBar.isVisible()) {
          const pagination = await matricula.getPaginationInfo();
          filteredTotal = pagination.total;
        } else {
          filteredTotal = await gestorPage.locator(SELECTORS.inscriptionsList.tableRows).count();
        }

        expect(
          filteredTotal,
          `Divergência entre card "${check.label}" (${check.expected}) e total filtrado (${filteredTotal}) na chamada ${callId}.`
        ).toBe(check.expected);
      });
    }
  });

  test('MAT-20 | [Positivo | Baixa | RP-16/RP-18] Combinar filtros avançados e manter critérios ao navegar na paginação', async ({
    matricula,
    gestorPage,
  }) => {
    const callId =
      process.env.TEST_CALL_ID?.trim() || (await findFirstCallIdWithInscriptions(gestorPage));

    await matricula.openCallInscriptions(callId);
    await matricula.ensureAdvancedFiltersOpen();

    // Aplica filtro de status via URL/formulário combinado com busca vazia para manter volume paginável.
    await matricula.filterInscriptions({
      inscriptionStatus: ENROLLMENT_STATUS.registered.optionLabel,
      term: '',
    });

    const filteredUrl = new URL(gestorPage.url());
    const paginationBar = gestorPage.locator(SELECTORS.inscriptionsList.paginationBar).first();

    if (!(await paginationBar.isVisible())) {
      test.skip(true, `Chamada ${callId} não possui barra de paginação visível após filtro.`);
    }

    const page1 = await matricula.getPaginationInfo();
    expect(page1.currentPage).toBe(1);

    if (page1.totalPages <= 1) {
      test.skip(
        true,
        `Chamada ${callId} possui apenas ${page1.totalPages} página(s) para o filtro aplicado; paginação não pode ser avançada.`
      );
    }

    const statusParamBefore = filteredUrl.searchParams.get('inscription_status');
    const nav = gestorPage.locator(SELECTORS.inscriptionsList.paginationNav).first();

    await test.step('Avançar para a página 2 e conferir permanência dos filtros na URL', async () => {
      await Promise.all([
        gestorPage.waitForLoadState('domcontentloaded'),
        nav.getByRole('link', { name: SELECTORS.inscriptionsList.paginationNextName }).click(),
      ]);

      const page2 = await matricula.getPaginationInfo();
      expect(page2.currentPage).toBe(2);

      const page2Url = new URL(gestorPage.url());
      if (statusParamBefore) {
        expect(page2Url.searchParams.get('inscription_status')).toBe(statusParamBefore);
      }
    });

    await test.step('Retornar para a página 1 e conferir permanência dos filtros', async () => {
      await Promise.all([
        gestorPage.waitForLoadState('domcontentloaded'),
        nav.getByRole('link', { name: SELECTORS.inscriptionsList.paginationPrevName }).click(),
      ]);

      const returned = await matricula.getPaginationInfo();
      expect(returned.currentPage).toBe(1);
    });
  });
});
