import { test as base, expect, Page } from '@playwright/test';
import { loginWithCredentials, ROUTES, switchRole } from '../helpers';

/**
 * Fixtures de autenticação e troca de perfil para o Grupo 01 (Matrícula).
 * Seletores de login e troca de perfil (#dropdownRoles) observado via MCP em 2026-12-21.
 *
 * Credenciais são lidas apenas em tempo de execução via process.env.EMAIL / process.env.PASSWORD.
 */
export interface AuthFixtures {
  /** Página autenticada com o perfil "Gestor da Unidade". */
  gestorPage: Page;
  /** Página autenticada com o perfil "Supervisor" (retorna automaticamente para Gestor ao final). */
  supervisorPage: Page;
}

export const test = base.extend<AuthFixtures>({
  gestorPage: async ({ page }, use) => {
    await loginWithCredentials(page);
    await switchRole(page, 'Gestor da Unidade');
    await use(page);
  },

  supervisorPage: async ({ page }, use) => {
    await loginWithCredentials(page);
    await switchRole(page, 'Supervisor');
    try {
      await use(page);
    } finally {
      // Garante que a conta compartilhada não fique no perfil Supervisor após o teste.
      try {
        await page.goto(ROUTES.dashboard);
        await switchRole(page, 'Gestor da Unidade');
      } catch {
        // Ignora falhas de restauração caso a aba/contexto já tenha sido encerrado.
      }
    }
  },
});

export { expect };
