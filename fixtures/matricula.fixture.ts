import { Locator, Page } from '@playwright/test';
import { test as authTest, expect, AuthFixtures } from './auth.fixture';
import {
  AllocatedVacancies,
  buildG01InscriptionData,
  CallFilters,
  ensureAdvancedFiltersOpen,
  FictionalInscriptionData,
  filterInscriptionCalls,
  filterInscriptions,
  getAllMatriculaCardCounts,
  getCallDetailInfoValue,
  getInscriptionRowActions,
  getPaginationInfo,
  getSummaryCardCount,
  goToInscriptionCalls,
  InscriptionFilters,
  InscriptionRowActions,
  MatriculaCardCounts,
  openCallDetail,
  openCallInscriptions,
  PaginationInfo,
  parseAllocatedVacancies,
  SELECTORS,
} from '../helpers';

/**
 * Facade do módulo de Matrícula vinculada à `gestorPage`.
 * Todos os seletores subjacentes foram observado via MCP em 2026-12-21.
 */
export interface MatriculaHelper {
  page: Page;
  goToCalls: () => Promise<void>;
  filterCalls: (options: CallFilters) => Promise<void>;
  openCallDetail: (callId: number | string) => Promise<void>;
  openCallInscriptions: (callId: number | string) => Promise<void>;
  ensureAdvancedFiltersOpen: () => Promise<void>;
  filterInscriptions: (filters: InscriptionFilters) => Promise<void>;
  getPaginationInfo: () => Promise<PaginationInfo>;
  getSummaryCardCount: (groupSelector: string, label: string) => Promise<number>;
  getMatriculaCardCounts: () => Promise<MatriculaCardCounts>;
  getCallInfoValue: (labelPrefix: string) => Promise<string>;
  getAllocatedVacancies: () => Promise<AllocatedVacancies>;
  getRowActions: (row: Locator) => InscriptionRowActions;
  buildMockInscriptionData: (
    overrides?: Partial<FictionalInscriptionData>
  ) => FictionalInscriptionData;
}

export interface MatriculaFixtures extends AuthFixtures {
  matricula: MatriculaHelper;
}

export const test = authTest.extend<MatriculaFixtures>({
  matricula: async ({ gestorPage }, use) => {
    const helper: MatriculaHelper = {
      page: gestorPage,
      goToCalls: () => goToInscriptionCalls(gestorPage),
      filterCalls: (options) => filterInscriptionCalls(gestorPage, options),
      openCallDetail: (callId) => openCallDetail(gestorPage, callId),
      openCallInscriptions: (callId) => openCallInscriptions(gestorPage, callId),
      ensureAdvancedFiltersOpen: () => ensureAdvancedFiltersOpen(gestorPage),
      filterInscriptions: (filters) => filterInscriptions(gestorPage, filters),
      getPaginationInfo: () => getPaginationInfo(gestorPage),
      getSummaryCardCount: (groupSelector, label) =>
        getSummaryCardCount(gestorPage, groupSelector, label),
      getMatriculaCardCounts: () => getAllMatriculaCardCounts(gestorPage),
      getCallInfoValue: (labelPrefix) => getCallDetailInfoValue(gestorPage, labelPrefix),
      getAllocatedVacancies: async () => {
        const raw = await getCallDetailInfoValue(gestorPage, 'Alocados/Vagas');
        return parseAllocatedVacancies(raw);
      },
      getRowActions: (row) => getInscriptionRowActions(row),
      buildMockInscriptionData: (overrides) => buildG01InscriptionData(overrides),
    };

    // Referência explícita para facilitar inspeção de seletores a partir dos specs.
    void SELECTORS;

    await use(helper);
  },
});

export { expect };
