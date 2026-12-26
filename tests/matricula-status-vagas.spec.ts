import { test, expect } from '../fixtures';
import {
  CLASSIFICATION_STATUS,
  ENROLLMENT_STATUS,
  findFirstCallIdWithInscriptions,
  getMutationTestConfig,
  ROUTES,
  SELECTORS,
} from '../helpers';

/**
 * Cenários de progressão de status, cancelamento, remanejamento e limite de vagas
 * (Grupo 01 – Matrícula).
 *
 * Seletores observado via MCP em 2026-12-21.
 * Cenários vinculados a PV-07, PV-09, PV-10 ou telas ainda não inspecionadas em chamada
 * "Período de Matrícula Iniciado" permanecem marcados com test.fixme (Regra Zero).
 */
test.describe('Status de Matrícula, Vagas e Remanejamento (Grupo 01 - Matrícula)', () => {
  test.fixme(
    'MAT-02 | [Positivo | Alta | RP-04] Progressão completa de status no fluxo Tradicional',
    async () => {
      // Pendente de validação oficial do PO/Coordenação:
      // - PV-07: Confirmar se o fluxo Tradicional permanece no escopo de Matrícula (G04 o trata como descontinuado).
      // - PV-09: Confirmar se "Aguardando Documentação -> Aguardando Assinatura" é manual ou gatilho externo (e função do ícone de funil).
      // - PV-10: Confirmar se existe regra diferente na efetivação entre Tradicional e Bootcamp.
    }
  );

  test.fixme(
    'MAT-03 | [Positivo | Alta | RP-04] Progressão completa de status no fluxo Bootcamp',
    async () => {
      // Pendente de validação oficial do PO/Coordenação:
      // - PV-09: Confirmar se a transição "Aguardando Documentação -> Aguardando Assinatura" é manual pelo Gestor ou gatilho externo.
      // - PV-10: Confirmar se existe regra diferente na efetivação entre Tradicional e Bootcamp.
      // Seletores já observados via MCP em 2026-12-21 para uso após resposta de PV-09/PV-10:
      // - Modal de documento: #manualDocumentUploadModal (#inscription_identity_document_type, #manual_document_upload_identity_document)
      // - Ação de efetivação: button.dropdown-item:has-text("Matricular")
    }
  );

  test('MAT-04 | [Positivo | Alta | RP-04] Cancelar matrícula ativa de usuário matriculado G01 e conferir contador Alocados/Vagas', async ({
    matricula,
    gestorPage,
  }) => {
    const config = getMutationTestConfig();
    test.skip(
      !config.enabled || !config.callId,
      'Requer TEST_CALL_ID (chamada reservada ao G01 - PV-08) e ALLOW_MUTATION_TESTS=true no .env.'
    );

    const callId = config.callId!;

    await matricula.openCallDetail(callId);
    const vacanciesBefore = await matricula.getAllocatedVacancies();

    await matricula.openCallInscriptions(callId);
    const cardsBefore = await matricula.getMatriculaCardCounts();

    await matricula.filterInscriptions({
      inscriptionStatus: ENROLLMENT_STATUS.registered.optionLabel,
      term: 'G01',
    });

    const firstRow = gestorPage.locator(SELECTORS.inscriptionsList.tableRows).first();
    if ((await firstRow.count()) === 0) {
      test.skip(true, 'Nenhum usuário matriculado fictício com prefixo G01 encontrado na chamada.');
    }

    await matricula.getRowActions(firstRow).edit.click();
    await gestorPage.locator(SELECTORS.inscriptionForm.registrationCanceledTrue).check();

    await Promise.all([
      gestorPage.waitForLoadState('domcontentloaded'),
      gestorPage.locator(SELECTORS.inscriptionForm.saveButton).click(),
    ]);

    await matricula.openCallDetail(callId);
    const vacanciesAfter = await matricula.getAllocatedVacancies();
    expect(vacanciesAfter.allocated).toBe(vacanciesBefore.allocated - 1);

    await matricula.openCallInscriptions(callId);
    const cardsAfter = await matricula.getMatriculaCardCounts();
    expect(cardsAfter.canceled).toBe(cardsBefore.canceled + 1);
  });

  test.fixme(
    'MAT-05 | [Positivo | Alta | RP-04] Remanejar usuário inscrito Em Reserva para vaga liberada',
    async () => {
      // [A CONFIRMAR COM O USUÁRIO / INSPECIONAR NO DOM]:
      // Campos internos da rota /inscription_call_course_units/{id}/relocations/new ainda não foram inspecionados.
      // Pré-condição: chamada reservada ao G01 (PV-08) em "Período de Matrícula Iniciado" com vaga liberada
      // e usuário inscrito fictício G01 com classificação "Em Reserva".
      // Seletores já observados via MCP em 2026-12-21:
      // - Link na edição: a[href*="/relocations/new"]
      // - Modal de convocação no detalhe: #confirmConvocacaoModal ("Confirmar Convocação")
    }
  );

  test.fixme(
    'MAT-08 | [Limite | Alta | RP-04] Matricular ou remanejar quando a turma já atingiu o limite de vagas',
    async () => {
      // [A CONFIRMAR COM O USUÁRIO / INSPECIONAR NO DOM]:
      // Pré-condição: turma com allocated === total na chamada reservada ao G01 (PV-08)
      // e inspeção da mensagem exata de bloqueio na tela de remanejamento/matrícula.
    }
  );

  test('MAT-11 | [Negativo | Alta | RP-04] Impedir pular etapa (Aguardando Documentação -> Matriculado)', async ({
    matricula,
    gestorPage,
  }) => {
    const config = getMutationTestConfig();
    test.skip(
      !config.enabled || !config.callId,
      'Requer TEST_CALL_ID (chamada reservada ao G01 - PV-08) e ALLOW_MUTATION_TESTS=true no .env.'
    );

    const callId = config.callId!;
    await gestorPage.goto(
      `${ROUTES.inscriptionsList(callId, 'call')}&inscription_status=${ENROLLMENT_STATUS.waitingRegistration.queryValue}`
    );

    const firstRow = gestorPage.locator(SELECTORS.inscriptionsList.tableRows).first();
    if ((await firstRow.count()) === 0) {
      test.skip(
        true,
        `Chamada ${callId} não possui usuário inscrito em "${ENROLLMENT_STATUS.waitingRegistration.label}".`
      );
    }

    await matricula.getRowActions(firstRow).view.click();
    await expect(gestorPage).toHaveURL(/\/inscriptions\/\d+$/);

    // O botão "Matricular" deve permanecer desabilitado enquanto não concluir "Aguardando Assinatura".
    const enrollButton = gestorPage.locator(SELECTORS.inscriptionDetail.enrollActionButton);
    await expect(enrollButton).toBeDisabled();
  });

  test('MAT-13 | [Positivo | Alta | RP-04] Cancelar matrícula em status intermediário e liberar vaga reservada', async ({
    matricula,
    gestorPage,
  }) => {
    const config = getMutationTestConfig();
    test.skip(
      !config.enabled || !config.callId,
      'Requer TEST_CALL_ID (chamada reservada ao G01 - PV-08) e ALLOW_MUTATION_TESTS=true no .env.'
    );

    const callId = config.callId!;
    await matricula.openCallDetail(callId);
    const vacanciesBefore = await matricula.getAllocatedVacancies();

    await gestorPage.goto(
      `${ROUTES.inscriptionsList(callId, 'call')}&inscription_status=${ENROLLMENT_STATUS.waitingRegistration.queryValue}`
    );
    await matricula.filterInscriptions({ term: 'G01' });

    const firstRow = gestorPage.locator(SELECTORS.inscriptionsList.tableRows).first();
    if ((await firstRow.count()) === 0) {
      test.skip(
        true,
        'Nenhum usuário inscrito fictício G01 em status intermediário (Aguardando Documentação) encontrado.'
      );
    }

    await matricula.getRowActions(firstRow).edit.click();
    await gestorPage.locator(SELECTORS.inscriptionForm.registrationCanceledTrue).check();

    await Promise.all([
      gestorPage.waitForLoadState('domcontentloaded'),
      gestorPage.locator(SELECTORS.inscriptionForm.saveButton).click(),
    ]);

    await matricula.openCallDetail(callId);
    const vacanciesAfter = await matricula.getAllocatedVacancies();
    expect(vacanciesAfter.allocated).toBeLessThanOrEqual(vacanciesBefore.allocated);
  });

  test('MAT-17 | [Limite | Média | RP-02/RP-04] Duplo clique rápido ao cancelar matrícula atualiza Alocados/Vagas apenas 1 vez', async ({
    matricula,
    gestorPage,
  }) => {
    const config = getMutationTestConfig();
    test.skip(
      !config.enabled || !config.callId,
      'Requer TEST_CALL_ID (chamada reservada ao G01 - PV-08) e ALLOW_MUTATION_TESTS=true no .env.'
    );

    const callId = config.callId!;
    await matricula.openCallDetail(callId);
    const vacanciesBefore = await matricula.getAllocatedVacancies();

    await matricula.openCallInscriptions(callId);
    await matricula.filterInscriptions({
      inscriptionStatus: ENROLLMENT_STATUS.registered.optionLabel,
      term: 'G01',
    });

    const firstRow = gestorPage.locator(SELECTORS.inscriptionsList.tableRows).first();
    if ((await firstRow.count()) === 0) {
      test.skip(true, 'Nenhum usuário matriculado fictício com prefixo G01 encontrado na chamada.');
    }

    await matricula.getRowActions(firstRow).edit.click();
    await gestorPage.locator(SELECTORS.inscriptionForm.registrationCanceledTrue).check();

    // Aciona duplo clique rápido no botão Salvar.
    await gestorPage.locator(SELECTORS.inscriptionForm.saveButton).dblclick();
    await gestorPage.waitForLoadState('domcontentloaded');

    await matricula.openCallDetail(callId);
    const vacanciesAfter = await matricula.getAllocatedVacancies();
    expect(vacanciesAfter.allocated).toBe(vacanciesBefore.allocated - 1);
  });

  test.fixme(
    'MAT-18 | [Positivo/Limite | Média | RP-04/RP-16] Alterar turma de usuário matriculado em chamada com múltiplas turmas',
    async () => {
      // [A CONFIRMAR COM O USUÁRIO / INSPECIONAR NO DOM]:
      // Requer chamada reservada ao G01 (PV-08) com múltiplas turmas e inspeção dos seletores
      // internos de escolha da turma de destino na rota /inscription_call_course_units/{id}/relocations/new.
    }
  );

  test('MAT-19 | [Negativo | Alta | RP-04] Ação Matricular indisponível para usuário inscrito Reprovado no ranking', async ({
    matricula,
    gestorPage,
  }) => {
    const callId =
      process.env.TEST_CALL_ID?.trim() || (await findFirstCallIdWithInscriptions(gestorPage));

    await gestorPage.goto(
      `${ROUTES.inscriptionsList(callId, 'call')}&classification_status=${CLASSIFICATION_STATUS.reproved.queryValue}`
    );

    const firstRow = gestorPage.locator(SELECTORS.inscriptionsList.tableRows).first();
    if ((await firstRow.count()) === 0) {
      test.skip(
        true,
        `Chamada ${callId} não possui usuários inscritos com classificação "${CLASSIFICATION_STATUS.reproved.label}".`
      );
    }

    await matricula.getRowActions(firstRow).view.click();
    await expect(gestorPage).toHaveURL(/\/inscriptions\/\d+$/);

    // Somente leitura: valida que o botão "Matricular" está desabilitado para quem não foi classificado.
    const enrollButton = gestorPage.locator(SELECTORS.inscriptionDetail.enrollActionButton);
    await expect(enrollButton).toBeDisabled();
  });
});
