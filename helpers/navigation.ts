import { Locator, Page } from '@playwright/test';
import { ROUTES, SELECTORS } from './selectors';
import { selectVueMultiselectByHiddenId } from './ui';

/**
 * Helpers de navegação, filtros e paginação das telas de Matrícula
 * (seletores observado via MCP em 2026-12-21).
 */

export interface CallFilters {
  status?: string | RegExp;
  term?: string;
}

export interface InscriptionFilters {
  className?: string | RegExp;
  inscriptionStatus?: string | RegExp;
  term?: string;
  course?: string | RegExp;
  courseUnit?: string | RegExp;
  situation?: string | RegExp;
  classification?: string | RegExp;
  enrollmentStatus?: string | RegExp;
  surveyCompletion?: string | RegExp;
}

export interface PaginationInfo {
  total: number;
  currentPage: number;
  totalPages: number;
  prevDisabled: boolean;
  nextDisabled: boolean;
}

export interface InscriptionRowActions {
  resendAccessEmail: Locator;
  view: Locator;
  edit: Locator;
  remove: Locator;
}

/**
 * Navega para a listagem de Chamadas de Inscrição (/inscription_calls).
 * Contorna BUG-FRE-02 acessando pelo menu lateral quando visível ou via URL direta.
 * (observado via MCP em 2026-12-21).
 */
export async function goToInscriptionCalls(page: Page): Promise<void> {
  const sidebarLink = page.locator(SELECTORS.navigation.callsLink);
  if (await sidebarLink.isVisible()) {
    await Promise.all([
      page.waitForURL((url) => url.pathname === ROUTES.inscriptionCalls),
      sidebarLink.click(),
    ]);
  } else {
    await page.goto(ROUTES.inscriptionCalls);
  }
  await page.getByRole('heading', { name: SELECTORS.inscriptionCalls.heading }).waitFor({
    state: 'visible',
  });
}

/**
 * Aplica filtros de Status e/ou busca textual na listagem /inscription_calls.
 * (observado via MCP em 2026-12-21).
 */
export async function filterInscriptionCalls(
  page: Page,
  options: CallFilters
): Promise<void> {
  if (options.status !== undefined) {
    await selectVueMultiselectByHiddenId(
      page,
      SELECTORS.inscriptionCalls.statusHiddenInput,
      options.status
    );
  }

  if (options.term !== undefined) {
    await page.locator(SELECTORS.inscriptionCalls.searchInput).fill(options.term);
  }

  await Promise.all([
    page.waitForLoadState('domcontentloaded'),
    page.locator(SELECTORS.inscriptionCalls.searchButton).click(),
  ]);
}

/**
 * Abre a página de detalhe de uma chamada (/inscription_calls/{id})
 * e aguarda o painel de informações (#collapse-1).
 * (observado via MCP em 2026-12-21).
 */
export async function openCallDetail(page: Page, callId: number | string): Promise<void> {
  await page.goto(ROUTES.inscriptionCallDetail(callId));
  await page.locator(SELECTORS.callDetail.infoCollapse).waitFor({ state: 'visible' });
}

/**
 * Abre a Lista de Usuários Inscritos da chamada (/inscription_calls/{id}/inscriptions?context=call).
 * Quando já estiver no detalhe da chamada, utiliza o dropdown "Ver mais" (#dropdown05).
 * (observado via MCP em 2026-12-21).
 */
export async function openCallInscriptions(
  page: Page,
  callId: number | string
): Promise<void> {
  const currentPath = new URL(page.url()).pathname;
  if (currentPath === ROUTES.inscriptionCallDetail(callId)) {
    const verMais = page.locator(SELECTORS.callDetail.verMaisDropdown);
    if (await verMais.isVisible()) {
      await verMais.click();
      await Promise.all([
        page.waitForURL((url) =>
          url.pathname.startsWith(`/inscription_calls/${callId}/inscriptions`)
        ),
        page.locator(SELECTORS.callDetail.inscriptionsDropdownLink(callId)).click(),
      ]);
      await page.locator(SELECTORS.inscriptionsList.summaryMatriculaCard).waitFor({
        state: 'visible',
      });
      return;
    }
  }

  await page.goto(ROUTES.inscriptionsList(callId, 'call'));
  await page.locator(SELECTORS.inscriptionsList.summaryMatriculaCard).waitFor({
    state: 'visible',
  });
}

/**
 * Garante que o painel de Filtros avançados da lista de inscritos esteja expandido.
 * (observado via MCP em 2026-12-21).
 */
export async function ensureAdvancedFiltersOpen(page: Page): Promise<void> {
  const enrollmentFilterMultiselect = page
    .locator(SELECTORS.inscriptionsList.enrollmentStatusHiddenInput)
    .locator(
      'xpath=following-sibling::div[contains(@class,"multiselect")] | ..//div[contains(@class,"multiselect")]'
    )
    .first();

  if (!(await enrollmentFilterMultiselect.isVisible())) {
    await page.locator(SELECTORS.inscriptionsList.advancedFiltersToggle).click();
    await enrollmentFilterMultiselect.waitFor({ state: 'visible' });
  }
}

/**
 * Aplica filtros básicos e avançados na Lista de Usuários Inscritos.
 * (observado via MCP em 2026-12-21).
 */
export async function filterInscriptions(
  page: Page,
  filters: InscriptionFilters
): Promise<void> {
  if (filters.className !== undefined) {
    await selectVueMultiselectByHiddenId(
      page,
      SELECTORS.inscriptionsList.classHiddenInput,
      filters.className
    );
  }

  if (filters.inscriptionStatus !== undefined) {
    await selectVueMultiselectByHiddenId(
      page,
      SELECTORS.inscriptionsList.inscriptionStatusHiddenInput,
      filters.inscriptionStatus
    );
  }

  if (filters.term !== undefined) {
    await page.locator(SELECTORS.inscriptionsList.searchInput).fill(filters.term);
  }

  const hasAdvancedFilter =
    filters.course !== undefined ||
    filters.courseUnit !== undefined ||
    filters.situation !== undefined ||
    filters.classification !== undefined ||
    filters.enrollmentStatus !== undefined ||
    filters.surveyCompletion !== undefined;

  if (hasAdvancedFilter) {
    await ensureAdvancedFiltersOpen(page);
  }

  if (filters.course !== undefined) {
    await selectVueMultiselectByHiddenId(
      page,
      SELECTORS.inscriptionsList.courseHiddenInput,
      filters.course
    );
  }

  if (filters.courseUnit !== undefined) {
    await selectVueMultiselectByHiddenId(
      page,
      SELECTORS.inscriptionsList.courseUnitHiddenInput,
      filters.courseUnit
    );
  }

  if (filters.situation !== undefined) {
    await selectVueMultiselectByHiddenId(
      page,
      SELECTORS.inscriptionsList.situationHiddenInput,
      filters.situation
    );
  }

  if (filters.classification !== undefined) {
    await selectVueMultiselectByHiddenId(
      page,
      SELECTORS.inscriptionsList.classificationHiddenInput,
      filters.classification
    );
  }

  if (filters.enrollmentStatus !== undefined) {
    await selectVueMultiselectByHiddenId(
      page,
      SELECTORS.inscriptionsList.enrollmentStatusHiddenInput,
      filters.enrollmentStatus
    );
  }

  if (filters.surveyCompletion !== undefined) {
    await selectVueMultiselectByHiddenId(
      page,
      SELECTORS.inscriptionsList.surveyCompletionHiddenInput,
      filters.surveyCompletion
    );
  }

  await Promise.all([
    page.waitForLoadState('domcontentloaded'),
    page.locator(SELECTORS.inscriptionsList.searchButton).click(),
  ]);
}

/**
 * Lê informações de paginação da barra `.residences-pagination-bar`.
 * (observado via MCP em 2026-12-21).
 */
export async function getPaginationInfo(page: Page): Promise<PaginationInfo> {
  const bar = page.locator(SELECTORS.inscriptionsList.paginationBar).first();
  const totalRaw = await bar.locator(SELECTORS.inscriptionsList.paginationTotal).innerText();
  const textRaw = await bar.locator(SELECTORS.inscriptionsList.paginationText).innerText();

  const totalMatch = totalRaw.match(/(\d+)/);
  const pageMatch = textRaw.match(/(\d+)\s+de\s+(\d+)/i);

  const nav = bar.locator(SELECTORS.inscriptionsList.paginationNav);
  const prevLink = nav.getByRole('link', { name: SELECTORS.inscriptionsList.paginationPrevName });
  const nextLink = nav.getByRole('link', { name: SELECTORS.inscriptionsList.paginationNextName });

  const prevDisabled = (await prevLink.getAttribute('aria-disabled')) === 'true';
  const nextDisabled = (await nextLink.getAttribute('aria-disabled')) === 'true';

  return {
    total: totalMatch ? Number.parseInt(totalMatch[1], 10) : 0,
    currentPage: pageMatch ? Number.parseInt(pageMatch[1], 10) : 1,
    totalPages: pageMatch ? Number.parseInt(pageMatch[2], 10) : 1,
    prevDisabled,
    nextDisabled,
  };
}

export interface MutationTestConfig {
  callId: string | undefined;
  enabled: boolean;
}

/**
 * Lê a configuração de segurança para testes que criam ou alteram registros no ambiente compartilhado.
 * Evita mutação acidental em chamadas de outros grupos (PV-08).
 */
export function getMutationTestConfig(): MutationTestConfig {
  const callId = process.env.TEST_CALL_ID?.trim() || undefined;
  const enabled = process.env.ALLOW_MUTATION_TESTS === 'true';
  return { callId, enabled };
}

/**
 * Localiza na listagem /inscription_calls o ID da primeira chamada que possui Inscritos > 0.
 * Útil para testes somente leitura quando TEST_CALL_ID não foi definido.
 * Colunas observadas via MCP em 2026-12-21: ['', 'ID', 'Período', 'Inicio da chamada', 'Término da chamada', 'Inscritos', ...].
 */
export async function findFirstCallIdWithInscriptions(page: Page): Promise<string> {
  const currentUrl = page.url();
  if (!currentUrl || !currentUrl.includes(ROUTES.inscriptionCalls)) {
    await goToInscriptionCalls(page);
  }

  const rows = page.locator(SELECTORS.inscriptionCalls.tableRows);
  const rowCount = await rows.count();

  for (let i = 0; i < rowCount; i += 1) {
    const row = rows.nth(i);
    const inscritosText = (await row.locator('td').nth(5).innerText()).trim();
    const inscritosCount = Number.parseInt(inscritosText, 10);

    if (!Number.isNaN(inscritosCount) && inscritosCount > 0) {
      const viewHref = await row.locator(SELECTORS.inscriptionsList.rowViewAction).getAttribute('href');
      const match = viewHref?.match(/\/inscription_calls\/(\d+)/);
      if (match) {
        return match[1];
      }
    }
  }

  throw new Error(
    'Nenhuma chamada com usuários inscritos (> 0) foi encontrada na listagem /inscription_calls.'
  );
}

/**
 * Retorna os locators das ações disponíveis em uma linha da tabela de usuários inscritos.
 * (observado via MCP em 2026-12-21 — nota: ícone de funil não apareceu em chamada
 * já em Período de Residência Iniciado; confirmar em chamada em Período de Matrícula Iniciado se necessário).
 */
export function getInscriptionRowActions(row: Locator): InscriptionRowActions {
  return {
    resendAccessEmail: row.locator(SELECTORS.inscriptionsList.rowResendEmailAction),
    view: row.locator(SELECTORS.inscriptionsList.rowViewAction),
    edit: row.locator(SELECTORS.inscriptionsList.rowEditAction),
    remove: row.locator(SELECTORS.inscriptionsList.rowRemoveAction),
  };
}
