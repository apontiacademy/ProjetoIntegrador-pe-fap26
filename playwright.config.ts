import { defineConfig, devices } from '@playwright/test';
import 'dotenv/config';

export default defineConfig({
  testDir: './tests',
  timeout: 90_000,
  expect: { timeout: 7_000 },
  fullyParallel: true,
  // O ambiente de testes é compartilhado e lento: poucos testes ao mesmo tempo.
  workers: process.env.WORKERS ? Number(process.env.WORKERS) : 2,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env.BASE_URL ?? 'https://test-fap.softexpe.org.br',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    locale: 'pt-BR',
    navigationTimeout: 60_000,
  },
  // Plano de testes: Chrome e Firefox (desktop) + navegador mobile
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'mobile', use: { ...devices['Pixel 5'] } },
  ],
});
