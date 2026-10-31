import { defineConfig } from '@playwright/test';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// e2e dos filtros no endereço e da Ficha no celular: só o Next com PAINEL_MOCK=1 (sem Docker, sem API); as respostas de
// `/api/clients` vêm de `page.route` dentro do spec.
// Rodar: cd apps/painel && npx playwright test -c tests/e2e/playwright.clientes.config.ts
const PORTA = Number(process.env.PAINEL_CLIENTES_PORTA ?? 19651);

export default defineConfig({
  testDir: '.',
  testMatch: /clientes-filtros\.spec\.ts$/,
  timeout: 120_000,
  expect: { timeout: 30_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list']],
  outputDir: join(tmpdir(), 'painel-clientes-results'),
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
    locale: 'pt-BR',
    navigationTimeout: 90_000,
    ...(process.env.PAINEL_E2E_CHANNEL ? { channel: process.env.PAINEL_E2E_CHANNEL } : {}),
  },
});
