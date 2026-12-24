import { test, expect } from '../fixtures';
import { getMutationTestConfig, ROUTES, SELECTORS } from '../helpers';

/**
 * Cenários de cadastro e edição de usuários inscritos (Grupo 01 – Matrícula).
 * Todos os testes deste arquivo realizam escrita no ambiente de testes e exigem:
 * - TEST_CALL_ID=<id da chamada reservada ao G01 (PV-08)>
 * - ALLOW_MUTATION_TESTS=true
 *
 * Massa de dados: exclusivamente fictícia com prefixo obrigatório G01.
 * Seletores observado via MCP em 2026-12-21.
 */
test.describe('Cadastro e Edição de Usuários Inscritos (Grupo 01 - Matrícula)', () => {
  test.beforeEach(() => {
    const config = getMutationTestConfig();
    test.skip(
      !config.enabled || !config.callId,
      'Requer TEST_CALL_ID (chamada reservada ao G01 - PV-08) e ALLOW_MUTATION_TESTS=true no .env.'
    );
  });

  test('MAT-01 | [Positivo | Média] Inserir usuário fictício G01 por + Adicionar Inscrição e conferir na aba Chamada', async ({
    matricula,
    gestorPage,
  }) => {
    const { callId } = getMutationTestConfig();
    const mockData = matricula.buildMockInscriptionData();

    await matricula.openCallInscriptions(callId!);
    await gestorPage.locator(SELECTORS.inscriptionsList.addInscriptionLink(callId!)).click();
    await expect(gestorPage).toHaveURL(new RegExp(`${ROUTES.newInscription(callId!)}$`));

    await gestorPage.locator(SELECTORS.inscriptionForm.name).fill(mockData.name);
    await gestorPage.locator(SELECTORS.inscriptionForm.cpf).fill(mockData.cpf);
    await gestorPage.locator(SELECTORS.inscriptionForm.rg).fill(mockData.rg);
    await gestorPage.locator(SELECTORS.inscriptionForm.birthdate).fill(mockData.birthdate);
    await gestorPage.locator(SELECTORS.inscriptionForm.email).fill(mockData.email);
    await gestorPage.locator(SELECTORS.inscriptionForm.phoneNumber).fill(mockData.phoneNumber);
    await gestorPage.locator(SELECTORS.inscriptionForm.zipCode).fill(mockData.zipCode);
    await gestorPage.locator(SELECTORS.inscriptionForm.address).fill(mockData.address);
    await gestorPage.locator(SELECTORS.inscriptionForm.addressNumber).fill(mockData.addressNumber);
    await gestorPage.locator(SELECTORS.inscriptionForm.neighborhood).fill(mockData.neighborhood);

    // [A CONFIRMAR COM O USUÁRIO / INSPECIONAR NO DOM]:
    // Os Vue Multiselects obrigatórios de Estado, Cidade, Sexo, Estado Civil, Cor/Etnia,
    // Grau de instrução, Ensino Médio, Curso, Unidade e Turma dependem das opções
    // cadastradas especificamente na chamada reservada ao G01 (TEST_CALL_ID).

    await Promise.all([
      gestorPage.waitForLoadState('domcontentloaded'),
      gestorPage.locator(SELECTORS.inscriptionForm.saveButton).click(),
    ]);

    await matricula.openCallInscriptions(callId!);
    await matricula.filterInscriptions({ term: mockData.name });
    await expect(gestorPage.getByText(mockData.name)).toBeVisible();
  });

  test('MAT-06 | [Positivo | Média] Editar dados cadastrais e de matrícula de um usuário inscrito G01 e validar persistência após F5', async ({
    matricula,
    gestorPage,
  }) => {
    const { callId } = getMutationTestConfig();
    const updatedNeighborhood = `Bairro Teste G01 Atualizado ${Date.now().toString().slice(-4)}`;

    await matricula.openCallInscriptions(callId!);
    await matricula.filterInscriptions({ term: 'G01' });

    const firstRow = gestorPage.locator(SELECTORS.inscriptionsList.tableRows).first();
    if ((await firstRow.count()) === 0) {
      test.skip(true, 'Nenhum usuário inscrito fictício com prefixo G01 encontrado na chamada.');
    }

    await matricula.getRowActions(firstRow).edit.click();
    await expect(gestorPage).toHaveURL(/\/inscriptions\/\d+\/edit$/);

    const neighborhoodInput = gestorPage.locator(SELECTORS.inscriptionForm.neighborhood);
    await neighborhoodInput.fill(updatedNeighborhood);

    await Promise.all([
      gestorPage.waitForLoadState('domcontentloaded'),
      gestorPage.locator(SELECTORS.inscriptionForm.saveButton).click(),
    ]);

    // Recarrega a página para confirmar persistência no backend.
    await gestorPage.reload({ waitUntil: 'domcontentloaded' });
    await expect(gestorPage.locator(SELECTORS.inscriptionForm.neighborhood)).toHaveValue(
      updatedNeighborhood
    );
  });

  test('MAT-09 | [Negativo | Média | RP-01/RP-18] Salvar edição com campos obrigatórios vazios ou inválidos', async ({
    matricula,
    gestorPage,
  }) => {
    const { callId } = getMutationTestConfig();

    await matricula.openCallInscriptions(callId!);
    await matricula.filterInscriptions({ term: 'G01' });

    const firstRow = gestorPage.locator(SELECTORS.inscriptionsList.tableRows).first();
    if ((await firstRow.count()) === 0) {
      test.skip(true, 'Nenhum usuário inscrito fictício com prefixo G01 encontrado na chamada.');
    }

    await matricula.getRowActions(firstRow).edit.click();
    const editUrl = gestorPage.url();
    await expect(gestorPage).toHaveURL(/\/inscriptions\/\d+\/edit$/);

    await gestorPage.locator(SELECTORS.inscriptionForm.name).fill('');
    await gestorPage.locator(SELECTORS.inscriptionForm.email).fill('email-invalido-g01');

    await gestorPage.locator(SELECTORS.inscriptionForm.saveButton).click();
    await gestorPage.waitForLoadState('domcontentloaded');

    // Salvamento deve ser bloqueado, permanecendo na tela de edição sem mensagem técnica exposta.
    await expect(gestorPage).toHaveURL(editUrl);
    await expect(gestorPage.locator('body')).not.toContainText(/ActiveRecord|NoMethodError|Traceback/i);

    // [A CONFIRMAR COM O USUÁRIO / INSPECIONAR NO DOM]:
    // Validar seletor exato e texto oficial da mensagem de erro inline por campo quando a validação disparar.
  });

  test('MAT-15 | [Negativo | Alta | RP-01/RP-02] Inserir usuário fictício G01 com CPF duplicado na mesma chamada', async ({
    matricula,
    gestorPage,
  }) => {
    const { callId } = getMutationTestConfig();

    await matricula.openCallInscriptions(callId!);
    const firstRow = gestorPage.locator(SELECTORS.inscriptionsList.tableRows).first();
    if ((await firstRow.count()) === 0) {
      test.skip(true, `Chamada ${callId} não possui usuários inscritos para testar duplicidade de CPF.`);
    }

    // Coluna CPF (índice 2 conforme cabeçalhos observados via MCP: ['', 'Nome', 'CPF', ...]).
    // Não registrar o valor capturado em log.
    const existingCpf = (await firstRow.locator('td').nth(2).innerText()).trim();
    const duplicateData = matricula.buildMockInscriptionData({ cpf: existingCpf });

    await gestorPage.locator(SELECTORS.inscriptionsList.addInscriptionLink(callId!)).click();
    await expect(gestorPage).toHaveURL(new RegExp(`${ROUTES.newInscription(callId!)}$`));

    await gestorPage.locator(SELECTORS.inscriptionForm.name).fill(duplicateData.name);
    await gestorPage.locator(SELECTORS.inscriptionForm.cpf).fill(duplicateData.cpf);
    await gestorPage.locator(SELECTORS.inscriptionForm.rg).fill(duplicateData.rg);
    await gestorPage.locator(SELECTORS.inscriptionForm.birthdate).fill(duplicateData.birthdate);
    await gestorPage.locator(SELECTORS.inscriptionForm.email).fill(duplicateData.email);
    await gestorPage.locator(SELECTORS.inscriptionForm.phoneNumber).fill(duplicateData.phoneNumber);

    await gestorPage.locator(SELECTORS.inscriptionForm.saveButton).click();
    await gestorPage.waitForLoadState('domcontentloaded');

    // Cadastro deve ser rejeitado sem criar duplicidade na aba Chamada.
    await expect(gestorPage).toHaveURL(new RegExp(`${ROUTES.newInscription(callId!)}$`));

    // [A CONFIRMAR COM O USUÁRIO / INSPECIONAR NO DOM]:
    // Confirmar texto/seletor exato da mensagem de rejeição para CPF duplicado e dados inválidos.
  });
});
