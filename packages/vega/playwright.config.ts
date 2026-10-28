// Teste de navegador da página Vega (B8-4, B8-5, B8-6, B8-9). Sobe o painel já construído em modo de demonstração.
// Rodar da raiz: npm run build -w painel-web && npx playwright test -c packages/vega/playwright.config.ts
import path from 'node:path';
import { defineConfig } from '@playwright/test';

const PORTA = 3118;
const RAIZ = path.resolve(import.meta.dirname, '..', '..');

export default defineConfig({
  testDir: './test/e2e',
  outputDir: './test-results',
  timeout: 60_000,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:${PORTA}`,
    colorScheme: 'dark',
  },
  webServer: {
    command: `npm run start -w painel-web -- -p ${PORTA}`,
    cwd: RAIZ,
    url: `http://localhost:${PORTA}/login`,
    env: { PAINEL_MOCK: '1' },
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
