import { defineConfig } from '@playwright/test';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// e2e contra a PILHA REAL local (Postgres Docker + painel-api + agente falso + next dev).
// O global-setup sobe tudo em portas altas livres e derruba no fim; as URLs chegam aos testes por variável de ambiente.
// Rodar: npm run test:e2e -w apps/painel   (precisa de Docker e do Node 24)
// Navegador: o Chromium do Playwright; PAINEL_E2E_CHANNEL=msedge|chrome usa o instalado na máquina.
export default defineConfig({
  testDir: '.',
  testMatch: /.*\.spec\.ts$/,
  timeout: 120_000,
  expect: { timeout: 20_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list']],
  outputDir: join(tmpdir(), 'painel-e2e-results'),
  globalSetup: './global-setup.mjs',
  use: {
    headless: true,
    viewport: { width: 1440, height: 900 },
    navigationTimeout: 90_000,
    actionTimeout: 20_000,
    locale: 'pt-BR',
    ...(process.env.PAINEL_E2E_CHANNEL ? { channel: process.env.PAINEL_E2E_CHANNEL } : {}),
  },
});
