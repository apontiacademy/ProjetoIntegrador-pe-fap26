import path from 'path';
import dotenv from 'dotenv';
import { Page } from '@playwright/test';
import { ROUTES, SELECTORS } from './selectors';

dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

/**
 * Perfis disponíveis no seletor #dropdownRoles do cabeçalho
 * (observado via MCP em 2026-12-21).
 */
export type UserRole = 'Gestor da Unidade' | 'Supervisor';

export interface Credentials {
  email: string;
  password: string;
}

/**
 * Obtém as credenciais de teste a partir das variáveis de ambiente carregadas do `.env`.
 * Nunca imprime ou registra em log os valores lidos.
 */
export function getCredentialsFromEnv(): Credentials {
  const email = process.env.EMAIL?.trim();
  const password = process.env.PASSWORD?.trim();

  if (!email || !password) {
    throw new Error(
      'Credenciais ausentes no ambiente. Configure o arquivo .env usando o formato EMAIL=... e PASSWORD=... (com sinal de "=" exigido pelo dotenv).'
    );
  }

  return { email, password };
}

/**
 * Realiza login na tela /entrar usando os seletores reais
 * (observado via MCP em 2026-12-21).
 */
export async function loginWithCredentials(
  page: Page,
  credentials: Credentials = getCredentialsFromEnv()
): Promise<void> {
  await page.goto(ROUTES.login);
  await page.locator(SELECTORS.login.emailInput).fill(credentials.email);
  await page.locator(SELECTORS.login.passwordInput).fill(credentials.password);
  await page.getByRole('button', { name: SELECTORS.login.submitButtonName }).click();
  await page.waitForURL((url) => !url.pathname.startsWith(ROUTES.login));
}

/**
 * Lê o perfil atualmente ativo no dropdown #dropdownRoles
 * (observado via MCP em 2026-12-21).
 */
export async function getActiveRole(page: Page): Promise<string> {
  const roleToggle = page.locator(SELECTORS.navigation.rolesDropdown);
  await roleToggle.waitFor({ state: 'visible' });
  return (await roleToggle.innerText()).trim();
}

/**
 * Alterna o perfil ativo usando o seletor #dropdownRoles do cabeçalho
 * (observado via MCP em 2026-12-21 — útil para cenários de permissão como MAT-07).
 */
export async function switchRole(page: Page, targetRole: UserRole): Promise<void> {
  const currentRole = await getActiveRole(page);
  if (currentRole.includes(targetRole)) {
    return;
  }

  await page.locator(SELECTORS.navigation.rolesDropdown).click();
  const roleButton = page
    .locator('button[type="submit"].dropdown-item')
    .filter({ hasText: targetRole })
    .first();

  await Promise.all([
    page.waitForLoadState('domcontentloaded'),
    roleButton.click(),
  ]);

  const updatedRole = await getActiveRole(page);
  if (!updatedRole.includes(targetRole)) {
    throw new Error(`Falha ao alternar perfil para "${targetRole}". Perfil ativo: "${updatedRole}".`);
  }
}

/**
 * Encerra a sessão pelo dropdown do usuário (#dropdownUser) -> link "Sair"
 * (observado via MCP em 2026-12-21).
 */
export async function logout(page: Page): Promise<void> {
  await page.locator(SELECTORS.navigation.userDropdown).click();
  await page.locator(SELECTORS.navigation.signOutLink).click();
  await page.waitForURL((url) => url.pathname === ROUTES.login || url.pathname === '/');
}
