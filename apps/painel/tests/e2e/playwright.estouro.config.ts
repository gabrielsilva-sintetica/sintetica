import { defineConfig } from '@playwright/test';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// Medição de estouro de largura: só o Next com PAINEL_MOCK=1 (sem Docker, sem API, sem global-setup da pilha).
// Rodar: cd apps/painel && npx playwright test -c tests/e2e/playwright.estouro.config.ts
const PORTA = Number(process.env.PAINEL_ESTOURO_PORTA ?? 19650);

export default defineConfig({
  testDir: '.',
  testMatch: /estouro\.spec\.ts$/,
  timeout: 120_000,
  expect: { timeout: 30_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list']],
  outputDir: join(tmpdir(), 'painel-estouro-results'),
  webServer: {
    command: `npx next dev -H 127.0.0.1 -p ${PORTA}`,
    cwd: '../..',
    url: `http://127.0.0.1:${PORTA}/login`,
    reuseExistingServer: true,
    timeout: 180_000,
    env: { PAINEL_MOCK: '1', NEXT_TELEMETRY_DISABLED: '1' },
  },
  use: {
    baseURL: `http://127.0.0.1:${PORTA}`,
    headless: true,
    navigationTimeout: 90_000,
    locale: 'pt-BR',
    ...(process.env.PAINEL_E2E_CHANNEL ? { channel: process.env.PAINEL_E2E_CHANNEL } : {}),
  },
});
