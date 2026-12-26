import { Page } from '@playwright/test';
import { ENROLLMENT_STATUS, SELECTORS } from './selectors';

/**
 * Helpers genéricos de UI para componentes Vue Multiselect, contadores
 * e indicadores da plataforma FAP (seletores observado via MCP em 2026-12-21).
 */

export interface AllocatedVacancies {
  allocated: number;
  total: number;
}

export interface MatriculaCardCounts {
  waitingRegistration: number;
  waitingSignature: number;
  registered: number;
  canceled: number;
}

/**
 * Seleciona uma opção em um componente Vue Multiselect associado a um input hidden.
 * Estrutura observada via MCP em 2026-12-21 nos filtros de /inscription_calls e /inscriptions.
 */
export async function selectVueMultiselectByHiddenId(
  page: Page,
  hiddenInputSelector: string,
  optionText: string | RegExp
): Promise<void> {
  const hiddenInput = page.locator(hiddenInputSelector);
  const multiselect = hiddenInput
    .locator(
      'xpath=following-sibling::div[contains(@class,"multiselect")] | ..//div[contains(@class,"multiselect")]'
    )
    .first();

  await multiselect.locator(SELECTORS.multiselect.tags).click();
  const listbox = multiselect.locator(SELECTORS.multiselect.listbox);
  await listbox.waitFor({ state: 'visible' });
  await listbox.locator(SELECTORS.multiselect.option, { hasText: optionText }).first().click();
}

/**
 * Seleciona uma opção em um componente Vue Multiselect localizado pelo placeholder do input interno.
 * Estrutura observada via MCP em 2026-12-21.
 */
export async function selectVueMultiselectByPlaceholder(
  page: Page,
  placeholder: string,
  optionText: string | RegExp
): Promise<void> {
  const multiselect = page
    .locator(SELECTORS.multiselect.container)
    .filter({ has: page.locator(`input[placeholder="${placeholder}"]`) })
    .first();

  await multiselect.locator(SELECTORS.multiselect.tags).click();
  const listbox = multiselect.locator(SELECTORS.multiselect.listbox);
  await listbox.waitFor({ state: 'visible' });
  await listbox.locator(SELECTORS.multiselect.option, { hasText: optionText }).first().click();
}

/**
 * Converte string no formato "53/60" (indicador Alocados/Vagas) em números.
 * Formato observado via MCP em 2026-12-21 em /inscription_calls/{id}.
 */
export function parseAllocatedVacancies(raw: string): AllocatedVacancies {
  const match = raw.trim().match(/^(\d+)\s*\/\s*(\d+)$/);
  if (!match) {
    throw new Error(`Formato inválido para Alocados/Vagas: "${raw}"`);
  }
  return {
    allocated: Number.parseInt(match[1], 10),
    total: Number.parseInt(match[2], 10),
  };
}

/**
 * Lê o texto de `.info-value` dentro do painel `#collapse-1` (Informações)
 * da tela de detalhe da chamada (/inscription_calls/{id}).
 * Seletores observado via MCP em 2026-12-21.
 */
export async function getCallDetailInfoValue(
  page: Page,
  labelPrefix: string
): Promise<string> {
  const item = page
    .locator(SELECTORS.callDetail.infoItem)
    .filter({ has: page.locator(SELECTORS.callDetail.infoLabel, { hasText: labelPrefix }) })
    .first();

  const rawValue = await item.locator(SELECTORS.callDetail.infoValue).innerText();
  return rawValue.trim();
}

/**
 * Lê o contador inteiro de uma linha `.stat-row` em um dos cards totalizadores
 * da lista de usuários inscritos.
 * Seletores observado via MCP em 2026-12-21.
 */
export async function getSummaryCardCount(
  page: Page,
  groupSelector: string,
  label: string
): Promise<number> {
  const group = page.locator(groupSelector);
  const rows = group.locator(SELECTORS.inscriptionsList.statRow);
  const count = await rows.count();

  for (let i = 0; i < count; i += 1) {
    const row = rows.nth(i);
    const currentLabel = (await row.locator(SELECTORS.inscriptionsList.statLabel).innerText()).trim();
    if (currentLabel === label) {
      const valueText = (await row.locator(SELECTORS.inscriptionsList.statValue).innerText()).trim();
      const parsed = Number.parseInt(valueText, 10);
      if (Number.isNaN(parsed)) {
        throw new Error(`Valor não numérico para o card "${label}": "${valueText}"`);
      }
      return parsed;
    }
  }

  throw new Error(`Indicador "${label}" não encontrado no card "${groupSelector}".`);
}

/**
 * Retorna todos os 4 contadores do card "Matrícula" (.stat-group-card.group-resume).
 * Seletores observado via MCP em 2026-12-21.
 */
export async function getAllMatriculaCardCounts(page: Page): Promise<MatriculaCardCounts> {
  const group = SELECTORS.inscriptionsList.summaryMatriculaCard;
  const [waitingRegistration, waitingSignature, registered, canceled] = await Promise.all([
    getSummaryCardCount(page, group, ENROLLMENT_STATUS.waitingRegistration.label),
    getSummaryCardCount(page, group, ENROLLMENT_STATUS.waitingSignature.label),
    getSummaryCardCount(page, group, ENROLLMENT_STATUS.registered.label),
    getSummaryCardCount(page, group, ENROLLMENT_STATUS.canceled.label),
  ]);

  return {
    waitingRegistration,
    waitingSignature,
    registered,
    canceled,
  };
}
